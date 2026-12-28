"""The Upstairs Ocean on a small offline phone, from the first drop to the last light."""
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
    def state():return p.evaluate("FarmSky.state()")
    def area():return p.evaluate("FarmGame.inspect().area")
    def act(s):
        p.evaluate("()=>{"+s+"}")
        p.clock.run_for(85)
        check()
    def walk(k,place='modal'):
        farm['walk'](p,'look' if place=='modal' else 'portal',k,place,25000)
        check()
    def detail(n):
        item=p.evaluate("n=>FarmSkyHands.byPort(n)[0]",n)
        walk('deep','sky-deep'+str(n))
        walk('item-'+item)
        pick('left','leave')
        assert state()['objects'][item]==0
        walk('exit','sky-dock'+str(n))
    def race(n):
        pick('start')
        if n==0:
            row('trick0')
            row('undo','hint','guide')
            old=state()['crossings']['0']
            row('present')
            assert area()=='rabbit'
            p.reload()
            p.clock.run_for(320)
            assert old==state()['crossings']['0']
            act("FarmLife.open('phone')")
            tap('button[data-app=map]')
            pick('upstairs-ocean','resume0','continue')
        if n==4:p.set_viewport_size({"width":804,"height":398})
        for _ in range(16):
            if p.locator('[data-choice=ashore]').count():break
            row('hint','guide')
        if n==4:p.set_viewport_size({"width":340,"height":720})
        assert str(n) in state()['best'],state()['crossings']
        pick('ashore')
    act("FarmLife.open('phone')")
    tap("button[data-app=map]")
    pick('upstairs-ocean')
    assert 'raining up' in p.evaluate("modal.innerText")
    pick(*(['forward']*5))
    pick('leave')
    assert area()=='sky-dock0'
    walk('upper','sky-upper0')
    walk('work1')
    pick('hint','tug1','undo','leave')
    walk('exit','sky-dock0')
    for n in range(8):
        assert area()=='sky-dock'+str(n)
        if n:pick('leave')
        if n in [0,2,5,7]:detail(n)
        walk('light')
        pick('cross')
        race(n)
        if n==0:
            pick('log','again')
            assert 'sheet' in p.evaluate("modal.innerText")
        pick('left' if n%2==0 else 'right')
        assert state()['ports'][str(n)]==(1 if n%2==0 else 2)
        if n<7:pick('next')
    pick('machine','clock')
    race(8)
    pick('more','more','more','tide0','again','tide1','keep','homeward','more','more','home')
    assert state()['ending']==2 and area()=='rabbit'
    # All 40 outcomes use real choice buttons. Finish the radio,
    # changing crews and paying a visit to each person's part of town.
    act("""const S=FarmSky,H=FarmSkyHands,C=FarmSkyCrew;
      const tap=id=>{
        const b=document.querySelector('[data-choice="'+id+'"]');
        if(!b)throw Error('No '+id+' in '+modal.innerText);
        b.click();
      };
      for(let [i,k] of H.keys.entries()){
        if(!S.found(k)){C.find(k);tap(i%2?'left':'right');}
        C.join(k);
        if(S.crew()[0]!==k||new Set(S.crew()).size!==3)throw Error(k);
        tap('ready');
        if(!FarmSkyTown.offer(k))throw Error(k+' missing offer');
      }
      FarmSkyTale.rain();tap('all');""")
    assert len(state()['objects'])==40
    assert state()['delivery']
    pick('log','pick','seat0','group0','hand-debbie')
    if p.locator('[data-choice=more]').count():pick('more')
    pick('ready','present')
    act("""const H=FarmSkyHands;
      for(let id of new Set(H.keys.map(k=>H.home(k)))){
        FarmGame.visitPlace(id);
        const p=FarmGame.inspect().targets.find(t=>t.id==='sky-parcel');
        if(!p)throw Error('Nothing came home to '+id);
      }
      FarmGame.visitPlace('row-wash');""")
    walk('sky-parcel')
    pick('water','act','leave')
    assert state()['postlude']
    act("FarmGame.visitPlace('sky-dock7');FarmLife.open('phone');")
    pick("lost","prev","next","log","present")
    act("""const L=FarmSkyLoft,A=FarmSkyAir;
      const tap=(...ids)=>ids.forEach(id=>{
        const b=document.querySelector('[data-choice="'+id+'"]');
        if(!b)throw Error('Missing option '+id+' in '+modal.innerText);
        b.click();
      });
      L.play(0);
      for(let j=0;j<3;j++){
        const q=A.roofs[j],r=A.route(q,q.from,0);
        r.forEach(d=>tap('hint','tug'+(d+1)));
        if(j<2)tap('next');
      }
      L.play(1);
      for(let row of A.signals){for(let j of row)tap('note'+j);tap('next');}
      tap('note1','note0','note1','note2','send','report');
      L.play(2);tap('first','cut4','second','cut1','project','next','next','next','lights');
      for(let i=0;i<6;i++){
        if(!i)L.play(3);else tap('sow');
        tap('crop'+i);
        FarmSkyReel.seeds[i][1].forEach((amount,j)=>{
          for(let h=0;h<amount;h++)tap('day'+[1,0,2][j]);
        });
        tap('send');
      }
      if(Object.keys(FarmSky.state().greenhouse).length!==6)throw Error('Empty shelf');
      L.play(4);
      for(let j=0;j<6&& !document.querySelector('[data-choice="done"]');j++){
        const order=FarmSky.state().bench[4]?.order||[3,1,2,5,0,4],goal=[0,4,5,1,3,2];
        const k=order.findIndex((v,t)=>v!==goal[t]);
        if(k>=0)tap('desk'+k,'desk'+order.indexOf(goal[k]));
      }
      tap('done');
      L.play(5);tap('counter','paper1','next','shape0','snip0','shape2','snip5','launch','fly');
      L.play(6);
      for(let j=0;j<2;j++){
        for(const [k] of FarmSkySalt.volumes[j][3])tap('leaf'+k);
        tap(j===0?'next':'done');
      }
      L.play(7);tap('dish1','ruth','table3','done');
      if(L.count()!==8)throw Error('Missing news');
      for(let j=0;j<8;j++){L.postcard(j);tap('pass');}
      FarmGame.visitPlace('row-signal');""")
    walk("sky-parcel")
    pick("forecast","show",*(["next"]*8))
    assert state()["signoff"]
    pick('home')
    act("FarmGame.visitPlace('row-cinema');")
    walk("sky-parcel")
    pick("film","next","next","next","lights")
    check()
    p.emulate_media(reduced_motion="no-preference")
    act("FarmLife.open('ocean-log');")
    pick('board')
    p.clock.run_for(1100)
    assert area()=='sky-dock7'
    check()
    saved=state()
    p.reload()
    p.clock.run_for(400)
    assert state()==saved and not errors,errors
    p.close()


if __name__=="__main__":
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),args=["--no-sandbox"]) as browser:
            run(browser)
    print("PASS nine crossings, forty homecomings, the eight workshops, the radio, reload and return.")
