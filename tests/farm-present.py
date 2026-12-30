"""Terminal travel should take the person, household, location and clock home."""
import os, importlib.util
from pathlib import Path
from ways import journey, reveal
from playwright.sync_api import sync_playwright

spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p,errors=farm.household(browser,1,14)
    p.set_default_navigation_timeout(20000)
    p.set_default_timeout(2800)
    def tap(sel):
        item=p.locator(sel).first
        assert item.count(),(sel,errors)
        reveal(p, item)
        item.scroll_into_view_if_needed()
        b=item.bounding_box()
        assert b and b['x']>=0 and b['x']+b['width']<=p.viewport_size['width']+.1,(sel,b)
        p.touchscreen.tap(b['x']+b['width']/2,b['y']+b['height']/2)
        p.clock.run_for(170)
        assert not errors,errors
    def pick(key):
        tap('[data-choice="'+key+'"]')
    def away(age):
        journey(p,'luna '+str(age))
        assert farm.data(p)['yearAge']==age
        assert p.locator('#farm-now').is_visible()
    def here():
        s=farm.data(p)
        assert s['yearAge']==3 and s['viewpoint']=='jason' and s['area']=='rabbit', (s['area'],s['yearAge'],s['viewpoint'])
        assert s['time']['minutes']==74 and not s['time']['preview'] and s['time']['day']==14 and s['time']['year']==2026
        assert not p.locator('#farm-now').is_visible()
        assert p.evaluate("FarmLife.get('proof')")==['untouched']
        assert not p.evaluate('modal.open')
        assert 'luna' in farm.actors(p) or p.evaluate('FarmDay.location("luna","rabbit",FarmDay.time())')!='rabbit'
    p.evaluate("FarmLife.set('proof',['untouched'])")
    for age,width,height in [(28,390,844),(8,320,640),(15,736,365),(5,355,705)]:
        p.set_viewport_size({'width':width,'height':height})
        p.clock.run_for(140)
        if os.environ.get('PRESENT_SHOTS'):p.screenshot(path='/tmp/home-%s.png'%age)
        tap('#farm-chart')
        assert p.locator('#modal-title').inner_text()=='Map' and p.locator('.ow-route').is_visible()
        tap('#modal .close')
        away(age)
        p.evaluate("FarmDay.previewMoment(Date.UTC(2033,5,20)/60000)")
        p.evaluate("FarmGame.visitPlace('santabarbara')")
        assert farm.data(p)['time']['preview']
        if os.environ.get('PRESENT_SHOTS'):p.screenshot(path='/tmp/now-%s.png'%age)
        tap('#farm-chart')
        assert p.locator('#modal-title').inner_text()=='Map' and p.locator('.ow-route').is_visible()
        tap('#modal .close')
        journey(p,'home')
        here()
    p.set_viewport_size({'width':390,'height':844})
    # Former time controls may point to an outlet, but never change
    # the year directly. A local wait still advances the clock normally.
    away(28)
    tap('#farm-clock')
    assert not p.locator('#farm-present,#life-years,[data-hour=""]').count()
    tap('#life-later')
    pick('half')
    p.evaluate("FarmGame.visitPlace('carolina')")
    for route in ["FarmDay.present()","FarmDay.previewDay('2016-12-10')",
                  "FarmLife.open('era',3)","FarmYears.years()"]:
        p.evaluate(route)
        if route=='FarmYears.years()':pick('present')
        assert 'time travel' in p.locator('#modal').inner_text()
        assert farm.data(p)['yearAge']==28 and farm.data(p)['time']['preview']
        tap('#modal .close')
    tap('#farm-now')
    assert farm.data(p)['yearAge']==28 and farm.data(p)['area']=='panera'
    journey(p,'home')
    here()
    journey(p,'2016-12-10')
    assert farm.data(p)['time']['year']==2016
    journey(p,'home')
    here()
    away(28)
    p.reload()
    p.clock.run_for(350)
    assert farm.data(p)['viewpoint']=='luna'
    journey(p,'home')
    here()
    p.reload()
    p.clock.run_for(350)
    assert farm.data(p)['yearAge']==3 and not p.locator('#farm-now').is_visible()
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as playwright:
        with playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('Present restores family, local date, hour and home only through Terminal.')
