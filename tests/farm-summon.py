"""Call YHWH from the phone without committing any travel choices."""
import os, runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
from space_access import linked

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,10,7)
    linked(p)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    ev=p.evaluate
    def step(ms=120):
        p.clock.run_for(ms)
        assert not errors,errors
    for width,height,place in [(390,844,"FarmLondon.travel('moorgate')"),
                              (320,568,"FarmGame.visitPlace('beijing-home')"),
                              (740,340,"FarmGame.goHome()")]:
        p.set_viewport_size(dict(width=width,height=height))
        ev(place)
        step()
        where='[FarmDay.position().map,FarmTowns.key,FarmDay.time().year,FarmDay.time().minutes]'
        before=ev(where)
        ev("FarmLife.open('phone')")
        step()
        p.tap('[data-shortcut=spacetime]')
        step()
        p.tap('[data-st-tab=skills]')
        step()
        button=p.get_by_role('button',name='Summon YHWH here')
        assert button.bounding_box()['height']>=44
        assert ev('modal.scrollWidth<=modal.clientWidth+1')
        assert button.locator('img').evaluate('el=>el.naturalWidth')==48
        if os.getenv('SNAPS'):
            p.screenshot(path=Path(os.environ['SNAPS'])/f'cloud-button-{width}.png')
        p.tap('[data-st-tab=space]')
        p.locator('#st [type=date]').fill('1999-11-30')
        p.tap('[data-st=globe]')
        step()
        p.tap('[data-st-tab=skills]')
        step()
        button.tap()
        step(330)
        assert ev('!modal.open&&!!FarmWeather.cloud()'),(width,ev('[modal.open,modal.dataset.kind,FarmWeather.cloud(),FarmGame.inspect().area]'))
        assert before==ev(where)
        if os.getenv('SNAPS'):
            p.screenshot(path=Path(os.environ['SNAPS'])/f'cloud-call-{width}.png')
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS Space Time summon on streets and inside homes without applying pending date or destination')
