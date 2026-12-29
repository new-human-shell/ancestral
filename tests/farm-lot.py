"""One market year. Build, swap, upgrade, trade, deliver, walk and take the last train."""
import os
import runpy
from pathlib import Path
from ways import journey, reveal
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
        for name in names:tap(f'[data-lot="{name}"]')
    def act(s):
        p.evaluate("()=>{"+s+"}")
        p.clock.run_for(90)
        check()
    def saved():return p.evaluate("FarmLotBuild.state()")
    def walk(kind,key,expected):
        farm['walk'](p,kind,key,expected,27000)
        check()
    act("FarmGame.goHome();FarmLife.open('phone')")
    tap('button[data-app=roads]')
    p.locator('.ow-tools input').fill('Station lot')
    tap('[data-place=station-lot]')
    tap('[data-begin="0"]')
    assert saved()['sites'][7]['type']=='pear'
    ui('light','light')
    tap('[data-plot="17"]')
    pick('build')
    tap('[data-site="tea"]')
    pick('confirm','lot-home','ads','ask-debbie','bring')
    assert 'debbie' in saved()['help']
    pick('wall','tag-debbie','lot-home','paper','comic','paper','lot-home')
    ui('sell')
    old=saved()
    tap('[data-buy="wood"]')
    tap('[data-sell="wood"]')
    assert saved()['coins']==old['coins']-1
    pick('plan')
    tap('[data-plot="7"]')
    pick('manage','upgrade')
    tap('[data-color="5"]')
    pick('pause')
    assert saved()['sites'][7]['closed']
    pick('pause','move')
    tap('[data-plot="6"]')
    a=saved()['sites']
    assert not a[7] and a[6]['level']==2 and a[6]['color']==5 and not a[6]['closed']
    pick('move')
    tap('[data-plot="7"]')
    pick('bell','ledger','bell','open','lot-home','name')
    p.locator('#lot-name').fill('  The   <Moon> & Stars  ')
    pick('paint')
    assert saved()['title']=='The <Moon> & Stars' and not p.locator('.little-life moon').count()
    ui('walk')
    assert p.evaluate('FarmGame.inspect().area')=='lot-market'
    walk('look','lot7','modal')
    pick('close')
    walk('portal','office','lot-hall')
    walk('look','wall','modal')
    pick('lot-home','walk')
    walk('portal','landing','lot-pier')
    walk('look','fair','modal')
    pick('game0','round0','hint')
    assert p.locator('.lot-hint').get_attribute('data-lot')=='m1'
    # Tap the arrow over the second walker, rather than the move button.
    board=p.locator('.lot-page canvas').bounding_box()
    p.touchscreen.tap(board['x']+61*board['width']/208, board['y']+17*board['height']/108)
    p.clock.run_for(100)
    assert '1 move' in p.inner_text('.lot-strip') and '1 moves' not in p.inner_text('.lot-strip')
    assert not p.locator('.lot-hint').count()
    assert saved()['fair']['0']==[1]
    pick('fair','game0','round0','undo')
    assert not saved()['fair']['0']
    pick('lot-home','street')
    walk('portal','market-lot','lot-market')
    act("FarmLot.phone()")
    pick('switch')
    assert 'dusk' in saved()
    # Advance only by ringing the market bell. Open tabs elsewhere
    # in the world do not acquire a date in the future.
    act("""
      const B=FarmLotBuild,M=FarmLotMarket,G=FarmLotGoods,T=FarmLotTown,H=FarmLotFolk;
      function ok(v,k){if(!v)throw Error(k);}
      ok(!B.start(1)&&!M.advance(0)&&!B.build(7,'mill'),'double tap');
      ok(!M.buy('wood',-100)&&!M.buy('pie',1234567),'credit');
      ok(!B.rename('  ')&&B.clean('v'.repeat(36)).length===32,'title');
      ok(H.keys.length===40&&new Set(Array.from({length:8},(_,i)=>H.shift(i)).flat()).size===40,'rotation');
      for(let t=1;t<=11;t++){
        const r=M.run();
        ok(M.advance(t)&&B.state().coins===r.coins&&JSON.stringify(B.state().stock)===JSON.stringify(r.stock),'bell');
        FarmLotPaper.read();FarmLotPaper.comic(t);FarmLotLetters.project(t);
      }
      ok(B.state().photo.sites[7].level===2,'photo');ok(B.remove(7),'refund');
      ok(B.state().photo.sites[7].level===2,'first December');
      for(let i=0;i<20;i++)if(B.site(i))ok(B.remove(i),'refund');
      for(let i=0;i<12;i++)ok(B.build(Math.floor(i/4)*5+i%4,G.keys[i]),'build');
      for(let n=0;n<24;n++){ok(M.advance(B.state().day),'Saturday');}
      const fill=o=>{let short=G.short(o,B.state().stock);for(let k of G.rows(short))ok(M.buy(k,short[k]),'import')};
      for(let k of H.keys){
        fill(H.gift(k));
        if(!B.has(k))ok(B.grant(k),k);
        ok(!B.grant(k),'duplicate');FarmLotLetters.ask(k);
      }
      for(let m=0;m<12;m++){
        fill(T.plan(m)[1]);ok(B.project(m,m%2)&&!B.project(m,1),'projects');
      }
      FarmLotDay.home();
    """)
    pick('park','work0','invest','park','fair','game1','round0','hint')
    ui('m2')
    pick('restart','fair')
    act("""
      const B=FarmLotBuild,K=FarmLotBank,R=FarmLotGames;
      for(let n=0;n<6;n++)for(let l=0;l<3;l++){
        const route=R.route(n,l,R.start(n,l));
        const won=R.game(n,l,route),before=B.state().coins;
        if(!won.end||!R.save(won)||!R.save(won)||B.state().coins!==before+5*(l+1))throw Error('fair '+n+' '+l);
        FarmLotFair.play(n,l,won.path);
      }
      for(let n=1;n<6;n++)if(!K.invest(n)||K.invest(n))throw Error('bank '+n);
      if(!FarmLotNight.complete())throw Error('missing');
      FarmLotNight.start();
    """)
    pick('choose','guest-breezy','year','luna','print','swap','ride')
    ui('go','prev')
    p.set_viewport_size({"width":770,"height":372})
    act("""
      for(let i=2;i<20;i++)FarmLotNight.ride(i);
    """)
    pick('other','ride','lights')
    act("FarmLife.set('age',28);FarmLotNight.end()")
    pick('luna')
    assert 'I get it now.' in p.evaluate('modal.innerText')
    pick('present')
    assert 'time travel home' in p.inner_text('#modal')
    journey(p,'home')
    assert p.evaluate("FarmYears.age()===3&&!FarmDay.time().preview&&FarmGame.inspect().area==='rabbit'")
    q=saved()
    p.reload()
    p.clock.run_for(420)
    assert saved()==q and not errors,errors
    act("FarmLife.open('station-lot')")
    assert q['title'] in p.evaluate('modal.innerText')
    p.close()


if __name__=="__main__":
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),args=["--no-sandbox"]) as browser:
            run(browser)
    print("PASS stall building and touch, river, fair, forty errands and twenty stops, a whole year of Saturdays.")
