"""One touch should take the person, household, location and clock home."""
import os, importlib.util
from pathlib import Path
from ways import reveal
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
        tap('#farm-clock')
        tap('#life-years');pick('clocks');pick('marks')
        pick('age'+str(age))
        tap('#modal .close')
        assert farm.data(p)['yearAge']==age
        assert p.locator('#farm-now').is_visible()
    def here():
        s=farm.data(p)
        assert s['yearAge']==3 and s['viewpoint']=='jason' and s['area']=='rabbit', (s['area'],s['yearAge'],s['viewpoint'])
        assert s['time']['minutes']==74 and not s['time']['preview'] and s['time']['day']==28 and s['time']['year']==2026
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
        assert 'Pocket map' in p.locator('#modal').inner_text()
        tap('#modal .close')
        away(age)
        p.evaluate("FarmDay.previewDay('2033-06-20')")
        p.evaluate("FarmGame.visitPlace('santabarbara')")
        assert farm.data(p)['time']['preview']
        if os.environ.get('PRESENT_SHOTS'):p.screenshot(path='/tmp/now-%s.png'%age)
        tap('#farm-chart')
        assert 'Pocket map' in p.locator('#modal').inner_text()
        tap('#modal .close')
        tap('#farm-now')
        here()
    p.set_viewport_size({'width':390,'height':844})
    for route in ['main','clock','calendar','hour','marks','old']:
        away(28)
        tap('#farm-clock')
        tap('#life-later')
        pick('half')
        p.evaluate("FarmGame.visitPlace('carolina')")
        tap('#farm-clock')
        if route=='main':tap('#farm-present')
        elif route=='clock':
            tap('#life-later')
            pick('present')
        elif route=='calendar':
            tap('#life-season')
            pick('local')
        elif route=='hour':tap('[data-hour=""]')
        else:
            tap('#life-years');pick('clocks');pick('marks')
            if route=='marks':pick('present')
            else:
                pick('age3')
                pick('stay')
        here()
    p.evaluate("FarmGame.visitPlace('edmonton')")
    tap('#farm-now')
    here()
    p.evaluate("FarmDay.previewDay('2016-12-10')")
    tap('#farm-now')
    here()
    away(28)
    p.reload()
    p.clock.run_for(350)
    assert farm.data(p)['viewpoint']=='luna'
    tap('#farm-now')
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
    print('Present restores family, local date, hour and home from every return control.')
