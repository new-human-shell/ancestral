"""One flight up, the walk in both directions, and an entire neighborhood in a window."""
import os
import runpy
from pathlib import Path
from ways import reveal
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def run(browser):
    p,errors=farm["household"](browser,13,40)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    p.set_viewport_size({"width":340,"height":720})
    p.emulate_media(reduced_motion="reduce")
    def check():
        assert not errors,errors
        issue=p.evaluate("""()=>modal.open&&(modal.innerText.includes('undefined')||
          modal.scrollWidth>modal.clientWidth+2||
          [...modal.querySelectorAll('button')].some(q=>q.scrollWidth>q.clientWidth+3))""")
        assert not issue,p.evaluate("modal.innerText")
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
    def row(*keys):
        for k in keys:tap(f'[data-row="{k}"]')
    def state():return p.evaluate("FarmFlatLife.state()")
    def area():return p.evaluate("FarmGame.inspect().area")
    def act(s):
        p.evaluate("()=>{"+s+"}")
        p.clock.run_for(85)
        check()
    def walk(k,place='modal'):
        farm['walk'](p,'look' if place=='modal' else 'portal',k,place,25000)
        check()
    farm['walk'](p,'door','home','rabbit')
    p.tap('#farm-clock')
    tap('#life-drawer')
    tap('button[data-app=map]')
    pick('one-flight','court0','stairs')
    assert area()=='flat-court0'
    walk('note-debbie')
    pick('enter','object','do0','years','later','later','later','later')
    assert state()['visitors']['debbie']['years']==31
    assert p.evaluate("FarmYears.age()===3&&!FarmDay.time().preview")
    pick('talk','sofa','wait','exit')
    assert area()=='flat-court0'
    assert p.evaluate("Math.abs(FarmGame.inspect().player.x-FarmFlatStreet.xy('debbie').x)<20")
    farm['walk'](p,'look','door-debbie','flat-debbie',25000)
    assert not p.evaluate('modal.open') and state()['visitors']['debbie']['times']==2
    walk('sofa')
    assert p.evaluate("modal.innerText.includes(FarmFlatDoor.couch.debbie[2])")
    pick('leave')
    walk('object')
    pick('do1','leave')
    walk('view')
    pick('later','leave')
    walk('shelf')
    pick('talk','plant','take','go','hand')
    assert state()['roots']=={'breezy':'debbie'}
    pick('on')
    assert state()['vine']['from']=='breezy'
    pick('go','hand','box','leaf-breezy','landings','court0','stairs')
    walk('right','flat-court1')
    walk('right','flat-court2')
    walk('right','flat-court3')
    walk('right','flat-court0')
    walk('exit','row-square')
    walk('upstairs-flat','flat-court0')
    walk('notes')
    pick('knock-sakura','enter','leave')
    farm['walk'](p,'person','flat:sakura','modal',25000)
    pick('object','do1','sofa','wait','leave')
    walk('exit','flat-court0')
    for n in range(4):
        act("FarmLife.open(FarmFlatLife.courts["+str(n)+"][2])")
        walk('upstairs-flat','flat-court'+str(n))
        walk('exit',p.evaluate("FarmFlatLife.courts["+str(n)+"][2]"))
    # All visits reach the right owner. The last handoff is visible after reloading.
    check()
    p.set_viewport_size({"width":772,"height":372})
    for k in p.evaluate("FarmFlatLife.keys"):
        act("FarmFlatLife.visit('"+k+"'); FarmFlatDoor.object('"+k+"')")
        assert area()=='flat-'+k
        pick('do1','talk','shelf','leave')
        assert p.evaluate("FarmGame.inspect().actors.some(a=>a.id==='flat:"+k+"')")
    act("""const P=FarmFlatParcel,L=FarmFlatLife;
      for(const k of P.loop){
        const to=P.next(k);
        L.update({vine:{from:k,to}});
        P.hand(to);
        if(!P.rooted(to)||P.vine())throw Error(k);
      }
      P.garden();""")
    assert len(state()['roots'])==40
    pick('next','prev','present')
    assert area()=='rabbit'
    p.set_viewport_size({"width":340,"height":720})
    act("FarmRow.route('debbie')")
    pick('flat-door','enter','leave')
    p.tap('#farm-clock')
    tap('#life-drawer')
    pick('sofa','present')
    assert area()=='rabbit'
    saved=state()
    p.reload()
    p.clock.run_for(400)
    assert state()==saved and not errors,errors
    p.close()


if __name__=="__main__":
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),args=["--no-sandbox"]) as browser:
            run(browser)
    print("PASS forty homes, four galleries, return appointments, growing windows, actual stairs and a phone reload.")
