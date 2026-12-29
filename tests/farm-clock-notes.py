"""Bedtime labels are local, readable, and disappear on read."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright
farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser,20,29,day=14)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    ev=p.evaluate
    watch=p.locator('#farm-clock')
    notes=p.locator('.clock-bedtime')
    new=watch.locator('small')

    def tick(ms=160):
        p.clock.run_for(ms)
        assert not errors, errors

    def shot(name):
        if os.getenv('CLOCK_SHOTS'):
            p.screenshot(path=f'/tmp/clock-{name}.png')

    def close():
        p.tap('#modal .close')
        tick()

    def jump(iso):
        p.clock.set_system_time(iso)
        tick(1500)

    def check(label):
        assert new.text_content()==label, (new.text_content(),label,ev('FarmGame.inspect().area'),watch.inner_text())
        assert watch.evaluate("e=>getComputedStyle(e,'::after').content==='none'")
        assert watch.evaluate("e=>e.clientWidth+1>=e.scrollWidth&&e.closest('.farm-head').scrollWidth<=innerWidth+1")

    farm['walk'](p,'door','home','rabbit')
    check('')
    jump('2026-12-14T20:30:03Z')
    assert 'Bunny' not in p.locator('#farm-context').inner_text()
    for w,h in ((740,340),(390,844),(320,568)):
        p.set_viewport_size(dict(width=w,height=h))
        tick()
        check('Bedtime note')
        shot(str(w))
    assert 'read bedtime note' in watch.get_attribute('aria-label').lower()
    watch.tap()
    tick()
    shot('open')
    assert notes.evaluate('el=>el.open')
    assert 'game writes' in notes.inner_text()
    assert 'Mei' in notes.inner_text() and 'Ramya' not in notes.inner_text()
    assert p.locator('.evening-text').count()==1
    close()
    check('')
    watch.tap()
    tick()
    assert not notes.evaluate('el=>el.open')
    notes.locator('summary').tap()
    assert 'Bunny' in notes.inner_text()
    close()
    jump('2026-12-14T20:40:03Z')
    check('Bedtime note')
    farm['preview'](p,1245)
    check('')
    watch.tap()
    tick()
    assert notes.count()==0
    close()
    farm['preview'](p,'')
    check('Bedtime note')
    ev("FarmLondon.travel('bank')")
    tick()
    check('')
    watch.tap()
    tick()
    assert notes.count()==0
    close()
    # Following an actual notification still works while out of the house.
    ev('showBedtimeTexts()')
    tick()
    assert notes.evaluate('el=>el.open')
    assert p.locator('.evening-text').count()==2 and 'Ramya' in notes.inner_text()
    close()
    ev("FarmLife.open('phone');showBedtimeTexts()")
    assert p.locator('.pocket-phone').is_visible()
    close()
    watch.tap()
    tick()
    assert notes.evaluate('el=>el.open')
    close()
    assert ev("calls.every(c=>c[0]==='sync')")
    p.reload(timeout=15000)
    tick(450)
    if ev("FarmGame.inspect().area!=='rabbit'"):
        ev("FarmGame.goHome()")
        tick()
    if ev("FarmGame.inspect().area!=='rabbit'"):
        farm['walk'](p,'door','home','rabbit')
    check('')
    jump('2026-12-15T00:30:00Z')
    check('')
    jump('2026-12-15T20:41:00Z')
    check('Bedtime notes')
    shot('two')
    ev("localStorage.setItem(Homestead.storyKey,'file:mei');Homestead.open();FarmGame.goHome()")
    tick()
    assert ev("FarmLife.role")== 'mei'
    check('')
    watch.tap()
    tick()
    assert notes.count()==0
    close()
    ev("localStorage.removeItem(Homestead.storyKey);Homestead.open();FarmGame.goHome()")
    tick()
    check('Bedtime notes')
    ev('BedtimeAlerts.goodnight()')
    tick()
    check('')
    assert ev("calls.at(-1)[0]==='goodnight'")
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None) as browser:
            run(browser)
    print('PASS clock labels, separate read receipts, travel, previews, native handoff, overnight reload and quiet mode')
