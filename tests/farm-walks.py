"""Walk from every terminal, pause at the landmark, and walk back."""
import os,runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,10,15)
    p.context.set_offline(True)
    ev=p.evaluate
    walk=lambda k,v,d:farm['walk'](p,k,v,d)
    for c in ev('FarmTowns.all'):
        city=c['id']
        if city=='boone':ev('FarmTowns.coach()')
        else:
            ev('id=>FarmTowns.arrive(id)',city)
            ev('id=>FarmTowns.guide(id)',city)
            walk('portal','exit','town-walk')
        assert not errors,errors
        assert ev("FarmGame.inspect().player.x")<80
        if city!='boone':assert ev("FarmTowns.waypoint(FarmGame.inspect().targets,'town-walk').id")=='town'
        walk('look','view','modal')
        p.locator('[data-choice="walk-town"]').tap()
        p.clock.run_for(3300)
        assert ev('FarmGame.inspect().area')=='crossroads',(city,errors)
        ev("id=>FarmTowns.guide(id,'airport')",city)
        walk('portal','airport','town-walk')
        assert ev("FarmGame.inspect().player.x")>200
        assert ev("FarmTowns.waypoint(FarmGame.inspect().targets,'town-walk').id")=='exit'
        walk('portal','exit','airport')
        assert ev("FarmTowns.key")==('charlotte' if city=='boone' else city)
        assert not errors,errors
        print('PASS',city,flush=True)
    p.close()

if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:run(browser)
