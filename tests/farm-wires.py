"""An offline phone, forty people in the picture, and one click home."""
import os
import runpy
from pathlib import Path
from ways import reveal, desk_drawer, follow_home_note, journey
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def run(browser):
    p,errors=farm["household"](browser,13,40)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    p.set_viewport_size({"width":340,"height":720})
    p.emulate_media(reduced_motion="no-preference")
    def check():
        assert not errors,errors
        issue=p.evaluate("""()=>modal.open&&(modal.innerText.includes('undefined')||
          modal.scrollWidth>modal.clientWidth+2||
          [...modal.querySelectorAll('button')].some(q=>q.scrollWidth>q.clientWidth+3))""")
        assert not issue,p.evaluate("""()=>[modal.scrollWidth,modal.clientWidth,modal.innerText,[...modal.querySelectorAll('button')].filter(b=>b.scrollWidth>b.clientWidth+3).map(b=>b.innerText)]""")
    def tap(selector):
        btn=p.locator('#modal '+selector)
        assert btn.count()==1,(selector,p.evaluate("modal.innerText"),errors)
        reveal(p, btn)
        btn.evaluate("b=>b.scrollIntoView({block:'center',behavior:'instant'})")
        r=btn.bounding_box()
        p.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
        p.clock.run_for(83)
        check()
    def pick(*keys):
        for k in keys:tap(f'[data-choice="{k}"]')
    def ui(*names):
        for name in names:tap(f'[data-wire="{name}"]')
    def conversation(n):
        tap(f'[data-conversation="{n}"]')
    def check_area():
        return p.evaluate('FarmGame.inspect().area')
    def act(s):
        p.evaluate("()=>{"+s+"}")
        p.clock.run_for(83)
        check()
    def saved():return p.evaluate("FarmWireLife.get()")
    def thread():return p.evaluate("modal.innerText")
    def assist():
        tap('details.wire-cue summary')
        ui('assist')
        assert 'In focus' in thread(),thread()
    # Tiny portrait, touch navigation. No access to network, SMS or camera.
    desk_drawer(p, farm['walk'])
    tap('button[data-app=people]')
    pick('still-up')
    conversation(0)
    assert 'breezy send me' in thread()
    ui('advance','skip')
    pick('reply2','camera')
    p.clock.run_for(382)
    ui('play','right','prev','left','next')
    assist()
    ui('shutter')
    pick('retake')
    assert 'In focus' in thread()
    ui('shutter')
    pick('send')
    assert saved()['rows']['0']['selected']==2
    pick('thread','drafts','draft0','draft1','thread','inbox')
    p.emulate_media(reduced_motion="reduce")
    for n in range(1,10):
        conversation(n)
        pick('reply'+str(n%3),'street')
        assert check_area()==p.evaluate(f'FarmWireLife.root({n})')
        farm['walk'](p,'look','still-camera','modal',24000)
        check()
        assist()
        ui('shutter')
        pick('send')
        if n==3:
            pick('typing','wait','say0','agree')
        if n!=9:pick('inbox')
    pick('final','choose','with2','snap','forward','faces')
    assert saved()['end'] and saved()['together']==2 and saved()['call']==1
    ui('next','prev','before','after','none')
    pick('edges')
    tap('[data-detail="0"]')
    ui('zoom','zoom','prev','next')
    pick('album')
    tap('[data-stack="0"]')
    tap('[data-shot="0"]')
    ui('shutter')
    pick('send','camera')
    ui('shutter')
    assert 'replace' in thread()
    pick('retain','thread','street')
    assert check_area()=='row-wash'
    farm['walk'](p,'look','still-camera','modal',24000)
    pick('final','present')
    assert check_area()=='rabbit'
    assert p.evaluate('FarmWireLife.rare()')==10
    act("FarmRow.route('debbie')")
    pick('wire','inbox')
    assert p.evaluate('FarmWires.map().places.length')==11
    # Every photograph can be taken with either thumb. All 400 pairings
    # point to the actual people in the game, including from the back row.
    act("""const L=FarmWireLife,F=FarmWireFilm,G=FarmWireGroup;
      if(new Set(L.nights.flatMap(n=>n.cast)).size!==40)throw Error('cast');
      for(let n=0;n<10;n++){
        const spots=G.seats(n);
        if(new Set(spots.map(p=>p.key)).size!==40)throw Error('seating');
        for(const p of spots){
          if(!FarmWires.offer(p.key)||G.pick(n,p.x,p.y-23)?.key!==p.key||
             !FarmWireCrowd.pencil[p.key])throw Error('missing '+p.key);
        }
        for(const x of [0,128])L.shoot(n,{x,f:1});
        if(L.shoot(n,{x:129,f:1})||L.shoot(n,{x:0,f:24})||L.pick(n,0))throw Error('bounds');
      }
      if(L.extent()!==30)throw Error('roll');
      FarmWireCrowd.portrait(1,'kara');
    """)
    assert 'i rode here' in thread()
    pick('thread','roll','album')
    p.set_viewport_size({"width":770,"height":372})
    act("""const F=FarmWireFigures,L=FarmWireLife;
      const ages=FarmSkyHands.keys.map(k=>F.byKey(k,3).age);
      const copy=() => { const c=document.createElement('canvas'); c.width=208;c.height=120;
        const draw=FarmWireFilm.make();
        return L.nights.map((_,n)=>{draw(c.getContext('2d'),n,L.frames(n)[2]);return c.toDataURL()});
      };
      const p=copy();
      for(const age of [5,8,15,28]){
        FarmLife.set('age',age);
        if(FarmSkyHands.keys.some((k,i)=>F.byKey(k,3).age!==ages[i]))throw Error('aging');
        if(copy().some((v,i)=>v!==p[i]))throw Error('moving negative');
      }
      FarmLife.set('age',3);
    """)
    journey(p,'luna 28')
    desk_drawer(p, farm['walk'])
    pick('still-up')
    conversation(7)
    pick('roll')
    tap('[data-shot="2"]')
    assert "two pages" in thread()
    pick('present')
    follow_home_note(p)
    assert p.evaluate('FarmYears.age()===3&&!FarmDay.time().preview')
    assert check_area()=='rabbit'
    data=saved()
    p.reload(timeout=30000)
    p.clock.run_for(420)
    assert saved()==data and not errors,errors
    desk_drawer(p, farm['walk'])
    tap('button[data-app=map]')
    pick('still-up','final')
    assert 'The second one' in thread()
    p.close()


if __name__=="__main__":
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),args=["--no-sandbox"]) as browser:
            run(browser)
    print("PASS ten streets and chats, 30 shots, forty voices, five ages, group prints, touch and reload.")
