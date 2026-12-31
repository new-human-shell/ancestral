"""Follow the active arrow, using the same walk targets as touch controls."""
import runpy, os
from pathlib import Path
from playwright.sync_api import sync_playwright
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,10,0)
    p.context.set_offline(True)
    ev=p.evaluate
    def at():return ev("[FarmTowns.key,FarmGame.inspect().area||'outside']")
    def trace(dest,stop=''):
        ev("([dest,stop])=>FarmTowns.guide(dest,stop)",[dest,stop])
        steps=[]
        for _ in range(17):
            start=at()
            if start==[dest,stop or 'crossroads']:
                assert ev("FarmTowns.guiding")=='' or not ev("FarmTowns.waypoint(FarmGame.inspect().targets,FarmGame.inspect().area)")
                print('PASS',dest,stop,steps,flush=True)
                return
            target=ev("FarmTowns.waypoint(FarmGame.inspect().targets,FarmGame.inspect().area)")
            assert target,(start,dest,stop,steps)
            steps.append(target['id'])
            ev("t=>FarmGame.walkTo({id:t.id,kind:t.kind})",target)
            for _ in range(90):
                p.clock.run_for(350)
                assert not errors,errors
                if start!=at():break
            else:raise AssertionError((start,target,steps,farm['data'](p)['player']))
        raise AssertionError((at(),steps))
    trace('wilmington','parents-loft')
    trace('wilmington','neighbor-scott')
    trace('edmonton','ualberta-cab')
    trace('santabarbara','iv-plaza')
    trace('escondido','cherokee-bar')
    trace('escondido','safari-park')
    trace('sandiego','san-diego-friends')
    trace('sandiego','san-diego-city')
    trace('lajolla','la-jolla-aventine')
    trace('lajolla','la-jolla-market')
    trace('lajolla','la-jolla-aicadium')
    trace('carlsbad','carlsbad-patio')
    trace('carlsbad','carlsbad-trails')
    trace('escondido','cherokee-lane')
    trace('austin','bbq')
    trace('boone','boone-walker')
    trace('charlotte','grandma')
    p.close()

if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:run(browser)
