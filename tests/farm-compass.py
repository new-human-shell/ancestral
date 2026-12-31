"""Check every city pair and physically walk both ways along every trail."""
from pathlib import Path
import math, os, runpy
from playwright.sync_api import sync_playwright
farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 10, 0)
    ev = page.evaluate
    cities = {c['id']: c for c in ev("FarmTowns.all")}
    expected = {'pyongyang': {'N': 'changchun'}, 'edmonton': {'S': 'santabarbara', 'SE': 'austin', 'SW': 'seattle'},
                'sandiego': {'N': 'escondido', 'NW': 'lajolla'},
                'lajolla': {'SE': 'sandiego', 'N': 'carlsbad'},
                'carlsbad': {'S': 'lajolla', 'E': 'escondido'},
                'escondido': {'NW': 'losangeles', 'E': 'austin', 'S': 'sandiego', 'W': 'carlsbad'},
                'austin': {'NW': 'edmonton', 'W': 'escondido', 'NE': 'boone'}}
    trails = {}
    for start, city in cities.items():
        roads = {}
        for end in cities:
            if start == end:
                continue
            path = ev("([a,b])=>FarmTowns.route(a,b)", [start, end])
            assert path and path[-1]['to']['id'] == end
            assert len(set([start]+[t['to']['id'] for t in path])) == len(path)+1
            if len(path) != 1:
                continue
            leg = path[0]
            assert leg['abbr'] not in roads
            roads[leg['abbr']] = end
            dest = cities[end]
            east = (dest['lon']-city['lon'])*math.cos(math.radians((dest['lat']+city['lat'])/2))
            north = dest['lat']-city['lat']
            cross = math.atan2(east,north)-math.atan2(leg['dx'],-leg['dy'])
            assert math.cos(cross)>=math.cos(math.pi/8), (start,end)
            trails[start,end] = leg
        if start in expected:
            assert roads == expected[start], roads
    # Streets now span several screens. Approach each edge marker at its
    # actual arrival, then check the whole tap rectangle against the HUD.
    def approach(start, end):
        return ev("""([start,end])=>{
          FarmTowns.walk(start);
          const a=FarmTowns.make('crossroads',FarmDay.time());
          const q=a.targets.find(t=>t.next===end);
          const {x,y}=q.arrival;
          if(!FarmGame.standWhere({scene:'inside',map:'crossroads',townId:start,x,y,face:q.dir}))
            throw Error('Missing approach '+q.id);
          const state=FarmGame.inspect(), camera=state.camera;
          if(state.player.x!==x||state.player.y!==y)throw Error('Blocked approach '+q.id);
          const canvas=document.querySelector('#farm-canvas'),rect=canvas.getBoundingClientRect();
          const b=q.hitbox;
          if(b.x<0||b.y<0||b.x+b.w>a.w||b.y+b.h>a.h)throw Error('Outside map '+q.id);
          for(const other of a.targets){
            if(q===other)continue;
            const c=other.hitbox;
            if(b.x<c.x+c.w&&b.x+b.w>c.x&&b.y<c.y+c.h&&b.y+b.h>c.y)
              throw Error(q.id+' overlaps '+other.id);
          }
          const l=rect.left+(b.x-camera.x)*rect.width/camera.w;
          const t=rect.top+(b.y-camera.y)*rect.height/camera.h;
          const r=l+b.w*rect.width/camera.w, bottom=t+b.h*rect.height/camera.h;
          if(l<rect.left||t<rect.top||r>rect.right||bottom>rect.bottom)
            throw Error('Off canvas '+q.id);
          for(const it of document.querySelectorAll('.yard-belt,.farm-era,.farm-context,.farm-deck button')){
            const o=it.getBoundingClientRect();
            if(l<o.right&&r>o.left&&t<o.bottom&&bottom>o.top)throw Error(q.id+' overlaps '+it.className);
          }
          const tap=[(l+r)/2,(t+bottom)/2];
          if(document.elementFromPoint(...tap)!==canvas)throw Error('Covered marker '+q.id);
          return tap;
        }""",[start,end])

    for width,height in [(320,568),(390,844),(740,340)]:
        page.set_viewport_size({'width':width, 'height':height})
        page.clock.run_for(140)
        for start,end in trails:
            approach(start,end)
        # Tap the route preview and then the actual sign. In particular,
        # neither the airport nor the tool belt can steal the north/south tap.
        for start,end in [('edmonton','santabarbara'),('santabarbara','edmonton'),('austin','boone')]:
            approach(start,end)
            ev("id=>FarmGlobe.usa(id)",end)
            page.clock.run_for(200)
            guide=page.locator('[data-choice=guide]')
            assert trails[start,end]['abbr'] in guide.inner_text()
            guide.tap()
            page.clock.run_for(250)
            tap=ev("""()=>{
              const {targets,camera,area}=FarmGame.inspect();
              const q=FarmTowns.waypoint(targets,area);
              const rect=document.querySelector('#farm-canvas').getBoundingClientRect();
              const b=FarmTowns.make(area,FarmDay.time()).targets.find(t=>t.id===q.id).hitbox;
              return [rect.left+(b.x+b.w/2-camera.x)*rect.width/camera.w,
                      rect.top+(b.y+b.h/2-camera.y)*rect.height/camera.h];
            }""")
            page.touchscreen.tap(*tap)
            page.clock.run_for(1350)
            assert ev('FarmTowns.key')==end, (width,start,end,tap)
            assert not errors,errors
    # A held diagonal should work exactly as a touched destination does.
    page.set_viewport_size({'width':390,'height':844})
    for (start,end),leg in trails.items():
        approach(start,end)
        page.clock.run_for(550)
        keys = []
        if leg['dx']: keys.append('ArrowLeft' if leg['dx']<0 else 'ArrowRight')
        if leg['dy']: keys.append('ArrowUp' if leg['dy']<0 else 'ArrowDown')
        for key in keys: page.keyboard.down(key)
        page.clock.run_for(1400)
        for key in keys: page.keyboard.up(key)
        # A sign on either side of the Yalu leads to the bridge itself.
        if {start,end} == {'changchun','pyongyang'}:
            assert ev('FarmGame.inspect().area') == 'pyongyang-yalu'
            place = 'changchun-city' if end == 'changchun' else 'pyongyang-square'
            portal = ev("place=>FarmGame.inspect().targets.find(t=>t.to===place).id",place)
            farm['walk'](page,'portal',portal,place)
        assert ev('FarmTowns.key')==end, (start,end,keys,ev('FarmGame.inspect().player'))
        assert not errors,errors
    page.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:run(browser)
    print('PASS compass routes, touch rectangles, landscape and portrait, keyboard walking')
