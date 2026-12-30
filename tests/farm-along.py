"""Take friends out of the phone and along the real streets of the town."""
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
    def state():return p.evaluate("FarmAlongLife.read()")
    def live():return p.evaluate("FarmGame.inspect().walk")
    def act(js):
        p.evaluate("()=>{"+js+"}")
        p.clock.run_for(106)
        check()
    def along():act("FarmLife.open('walk-with-me')")
    desk_drawer(p, farm['walk'])
    tap('button[data-app=people]')
    pick('along','both','begin')
    pick('corner-0')
    assert live()['area']=='row-square'
    assert all(a['here'] for a in live()['people'])
    p.keyboard.down('ArrowLeft')
    p.clock.run_for(640)
    p.keyboard.up('ArrowLeft')
    p.clock.run_for(300)
    assert live()['steps']>0,(live(),farm['data'](p)['player'])
    assert [q['key'] for q in live()['people']]==['debbie','breezy']
    for who in live()['people']:
        assert not any(r['x']<=who['x']<r['x']+r['w'] and r['y']<=who['y']<r['y']+r['h'] for r in farm['data'](p)['blocks'])
    # Tap a walking companion on the street for the dialogue menu.
    x,y=p.evaluate("""()=>{
      const m=FarmGame.inspect(),r=document.querySelector('#farm-canvas').getBoundingClientRect();
      const who=m.walk.people.find(a=>a.here&&!a.regular);
      return [r.left+(who.x-m.camera.x)*r.width/m.width,r.top+(who.y-14-m.camera.y)*r.height/m.height];
    }""")
    p.touchscreen.tap(x,y)
    p.clock.run_for(120)
    pick('along','pair')
    assert 'five minutes with you' in p.evaluate('modal.innerText')
    pick('along','talk-debbie','water')
    assert 'turtle' in p.evaluate('modal.innerText')
    pick('along','puddles')
    assert p.locator('#modal .longway').count()==1
    pick('along','here','look','choose1')
    assert state()['found']['0']['choice']==1
    pick('tray','thing-0','along','tour')
    for i in range(1,16):
        pick('stop-'+str(i))
        a=live()
        assert a and a['index']==i and a['point'],(i,a,errors)
        assert len(a['people'])==2 and all(b['here'] for b in a['people'])
        if i==1:
            p.evaluate("""()=>{const m=FarmGame.inspect(),c=document.getElementById('farm-canvas'),
              r=c.getBoundingClientRect(),p=m.walk.point;
              c.dispatchEvent(new PointerEvent('pointerdown',{button:0,bubbles:true,
                clientX:r.left+(p.x-m.camera.x)*r.width/m.width,
                clientY:r.top+(p.y-m.camera.y-6)*r.height/m.height}))}""")
        if not p.locator('[data-choice=choose0]').count():
            along()
            pick('here','look')
        pick('choose'+str(i%2))
        if i<15:pick('along','tour')
    pick('finish','page','page','page','tray')
    assert state()['lit'] and len(state()['found'])==16
    pick('along','goodnight','log','past','past-0','along','friends')
    tap('[data-district="4"]')
    assert p.locator('[data-invite]').count()==40
    tap('[data-invite=avery]')
    pick('second')
    tap('[data-invite=isha]')
    pick('begin','tour','stop-0')
    assert [a['key'] for a in live()['people']]==['avery','isha']
    act("""const L=FarmAlongLife;
      if(L.P.length!==100||L.H.keys.some(k=>!L.have(k)))throw Error('cast');
      for(const p of L.P)for(const keys of [[p.a,p.b],[p.b,p.a]]){
        if(L.pair(keys)!==p||p.lines.length!==4)throw Error('pair');
      }
    """)
    journey(p,'luna 28')
    assert not p.evaluate('FarmAlongLife.live()')
    act("FarmAlongTalk.begin(['breezy'])")
    pick('present')
    follow_home_note(p)
    assert p.evaluate('FarmAlongLife.title()')=='Avery & Isha'
    p.reload()
    p.clock.run_for(410)
    assert p.evaluate('FarmAlongLife.title()')=='Avery & Isha'
    act("FarmGame.visitPlace('row-river')")
    assert live() and live()['area']=='row-river'
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),args=["--no-sandbox"]) as browser:
            run(browser)
    print('PASS walking together, forty friends, a hundred pairs, sixteen streets, separate trips by age and reload.')
