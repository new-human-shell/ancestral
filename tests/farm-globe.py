"""Offline navigation, globe rotation, handset layout and curbside rides."""
import os, runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
def run(browser):
    page,errors=farm['household'](browser,10,0)
    page.context.set_offline(True)
    page.set_default_timeout(2800)
    ev=page.evaluate
    def step(t=120):
        page.clock.run_for(t)
        assert not errors,errors
    def click(selector):
        ev('s=>document.querySelector(s).click()',selector)
        step()
    for width,height in [(320,568),(740,340),(390,844)]:
        page.set_viewport_size({'width':width,'height':height})
        ev("FarmLife.open('phone')")
        step()
        assert page.locator('.pocket-apps button').count()>=24
        assert page.locator('.pocket-apps [data-shortcut=globe]').count()==1
        for scene in ['phone','roads','switch','cars']:
            if scene=='roads':click('[data-app=roads]')
            elif scene=='switch':click('[data-geo=switch]')
            elif scene=='cars':click('[data-choice=cars]')
            assert ev("modal.scrollWidth<=modal.clientWidth+1 && modal.scrollHeight<=modal.clientHeight+1"), (width,scene)
    ev("FarmGlobe.open()")
    step()
    img="document.querySelector('.geo canvas').toDataURL()"
    old=ev(img)
    page.locator('.geo canvas').press('ArrowRight')
    assert ev(img)!=old
    click('[data-geo=switch]')
    # Select Edmonton at its real lat/lon on the regional sheet.
    rect=page.locator('.geo canvas').bounding_box()
    page.touchscreen.tap(rect['x']+rect['width']*(132-113.49)/69,rect['y']+rect['height']*(56-53.55)/35)
    step()
    assert page.locator('.geo select').input_value()=='edmonton'
    click('[data-choice=guide]')
    assert ev("!modal.open && FarmTowns.guiding==='edmonton' && FarmTowns.key==='austin'")
    ev("FarmGlobe.usa()")
    click('[data-geo=local]')
    assert page.locator('.ow-tools input[type=search]').count()==1
    click('[data-map=usa]')
    click('[data-choice=cars]')
    click('[data-choice=ride]')
    ev('closeModal()')
    step(1900)
    assert ev("FarmGame.inspect().area!=='airport'")
    for ride in range(4):
        ev('FarmTowns.walk("austin")')
        step(260)
        ev("FarmGlobe.cars()")
        for _ in range(ride):click('[data-geo=next]')
        click('[data-choice=ride]')
        step(530)
        assert ev('modal.open')
        step(1300)
        assert ev("!modal.open && FarmGame.inspect().area==='airport' && FarmTowns.key==='austin'")
    ev("FarmTowns.walk('boone')")
    step(300)
    page.emulate_media(reduced_motion='reduce')
    ev('FarmGlobe.cars()')
    click('[data-choice=ride]')
    assert ev("!modal.open && FarmGame.inspect().area==='airport' && FarmTowns.key==='charlotte'")
    page.close()
if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:run(browser)
    print('PASS phone shortcuts, offline globe, local search, directions, four rides, cancellation, reduced motion')
