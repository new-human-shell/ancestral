"""Visit downtown CFCC on foot, attend class, carry lunch to the dock and leave."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 12, 11)
    p.context.set_offline(True)
    p.set_default_timeout(3000)
    ev = p.evaluate
    ev("""()=>{
      FarmTowns.walk('wilmington');
      FarmGame.visitPlace('food-downtown');
      FarmTowns.guide('wilmington','cfcc','CFCC');
      window.meal=()=>[state.farm?.coins??1000,(state.farm?.pantry||[]).filter(k=>k==='Grilled cheese').length];
      window.before=JSON.stringify(FarmLife.get('sixFeetApart'));
      const build=FarmSixCollegeArt.build;
      FarmSixCollegeArt.build=(...args)=>{
        const map=build(...args),draw=map.draw;
        return {...map,draw(d,t,smoke,walkers){
          if(smoke!==null||walkers?.length)throw Error('Quest NPCs in the main timeline');
          window.painted=true;
          draw(d,t,smoke,walkers);
        }};
      };
    }""")
    p.clock.run_for(200)

    def shot(name):
        if os.getenv('CFCC_SHOTS'):
            p.screenshot(path='/tmp/cfcc-'+name+'.png')

    def choice(key):
        farm['click'](p, '[data-choice="'+key+'"]')
        assert not errors, errors

    def go(kind='look',key='',dest='modal'):
        if key:
            ev('([kind,id])=>FarmGame.walkTo({kind,id})',[kind,key])
        for _ in range(40):
            p.clock.run_for(500)
            assert not errors,errors
            if p.locator('.street-editor').count():
                farm['click'](p, '[data-change=leave]')
                if key:
                    ev('([kind,id])=>FarmGame.walkTo({kind,id})',[kind,key])
                continue
            current=ev("modal.open?'modal':FarmGame.inspect().area")
            if current==dest:
                return
        raise AssertionError((kind,key,dest,current,ev('FarmGame.inspect().player')))

    shot('downtown')
    go('portal','cfcc','cfcc')
    assert ev('painted')
    shot('campus')
    go(key='cfcc-class')
    choice('class')
    shot('class')
    choice('thirty')
    choice('four')
    choice('pier')
    go()
    assert 'Cape Fear overlook' in p.locator('#modal-title').inner_text()
    funds,n=ev('meal()')
    choice('cafe')
    go()
    shot('lunch')
    choice('order')
    assert ev('meal()')==[funds-3,n+1]
    choice('pier')
    go()
    choice('eat')
    shot('dock')
    assert ev('meal()')==[funds-3,n]
    choice('leave')
    for key in ('cfcc-east','cfcc-west'):
        go(key=key)
        choice('leave')
    go('portal','exit','food-downtown')
    assert ev("JSON.stringify(FarmLife.get('sixFeetApart'))===before")
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS Wilmington to CFCC, class, café, packed lunch at the dock, radios and return')
