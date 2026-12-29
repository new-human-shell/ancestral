"""Check every city pair and physically walk both ways along every trail."""
from pathlib import Path
import math, os, runpy
from playwright.sync_api import sync_playwright
farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 10, 0)
    ev = page.evaluate
    cities = {c['id']: c for c in ev("FarmTowns.all")}
    expected = {'edmonton': {'S': 'santabarbara', 'SE': 'austin', 'SW': 'seattle'},
                'sandiego': {'N': 'escondido'},
                'escondido': {'NW': 'losangeles', 'E': 'austin', 'S': 'sandiego'},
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
    # Test actual sign rectangles against the other hitboxes and the HUD.
    for width,height in [(320,568),(390,844),(740,340)]:
        page.set_viewport_size({'width':width, 'height':height})
        for start in cities:
            ev("id=>FarmTowns.walk(id)",start)
            page.clock.run_for(140)
            collisions = ev("""()=>{
              const a=FarmTowns.make('crossroads',FarmDay.time()),bad=[];
              const camera=FarmGame.inspect().camera,canvas=document.querySelector('#farm-canvas');
              const rect=canvas.getBoundingClientRect(),scale=rect.width/camera.w;
              const screen=(x,y)=>[rect.left+(x-camera.x)*scale,rect.top+(y-camera.y)*scale];
              for(const q of a.targets.filter(t=>t.next)){
                const {x,y,w,h}=q.hitbox;
                const sx=q.post.x-a.spawn.x,sy=q.post.y-a.spawn.y;
                for(const z of a.targets.filter(t=>t.next||t.id==='airport')){
                  const dx=z.x-a.spawn.x,dy=z.y-a.spawn.y;
                  if(sx*dx+sy*dy>0&&Math.abs(sx*dy-sy*dx)/Math.hypot(dx,dy)<11)
                    bad.push(q.id+' signpost in '+z.id+' path');
                }
                for(const other of a.targets){
                  if(q===other)continue;
                  const b=other.hitbox;
                  if(x<b.x+b.w&&x+w>b.x&&y<b.y+b.h&&y+h>b.y)bad.push(q.id+' overlaps '+other.id);
                }
                const [l,t]=screen(x,y),[r,b]=screen(x+w,y+h-7);
                if(l<rect.left||t<rect.top||r>rect.right||b>rect.bottom)bad.push(q.id+' off canvas');
                for(const it of document.querySelectorAll('.yard-belt,.farm-era,.farm-context,.farm-deck button')){
                  const o=it.getBoundingClientRect();
                  if(l<o.right&&r>o.left&&t<o.bottom&&b>o.top)bad.push(q.id+' overlaps '+it.className);
                }
              }
              return bad;
            }""")
            assert not collisions, (start,width,collisions)
        # Tap the route preview and then the actual sign. In particular,
        # neither the airport nor the tool belt can steal the north/south tap.
        for start,end in [('edmonton','santabarbara'),('santabarbara','edmonton'),('austin','boone')]:
            ev("([a,b])=>{FarmTowns.walk(a);FarmGlobe.usa(b)}",[start,end])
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
        ev("id=>FarmTowns.walk(id)",start)
        page.clock.run_for(550)
        keys = []
        if leg['dx']: keys.append('ArrowLeft' if leg['dx']<0 else 'ArrowRight')
        if leg['dy']: keys.append('ArrowUp' if leg['dy']<0 else 'ArrowDown')
        for key in keys: page.keyboard.down(key)
        page.clock.run_for(1400)
        for key in keys: page.keyboard.up(key)
        assert ev('FarmTowns.key')==end, (start,end,keys,ev('FarmGame.inspect().player'))
        assert not errors,errors
    page.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:run(browser)
    print('PASS compass routes, touch rectangles, landscape and portrait, keyboard walking')
