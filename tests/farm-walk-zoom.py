"""Zoom the live walk without opening a map or changing the player's position."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 10, 0)
    page.context.set_offline(True)
    page.set_default_timeout(3500)
    ev = page.evaluate
    lens = page.locator('#farm-zoom')
    client = page.context.new_cdp_session(page)

    def step(ms=110):
        page.clock.run_for(ms)
        assert not errors, errors
        return farm['data'](page)

    def touch(event, *points):
        client.send('Input.dispatchTouchEvent', dict(type='touch'+event,
            touchPoints=[dict(id=i+1,x=x,y=y) for i,(x,y) in enumerate(points)]))
        return step()

    def level():
        return int(lens.inner_text().strip('%'))

    def world_pixel(x, y):
        c = page.locator('#farm-canvas').bounding_box()
        a = ev("FarmGame.inspect().camera")
        return c['x']+(x-a['x'])*c['width']/a['w'], c['y']+(y-a['y'])*c['height']/a['h']

    initial = step()
    assert initial['width'] == 195 and level() == 100
    assert ev("!document.querySelector('#farm-zoom.confirm')")
    lens.tap()
    far = step()
    assert far['player'] == initial['player'] and far['width'] > initial['width']
    assert 0 < level() < 100 and ev('!modal.open')
    # A single touch still walks to the correct point on the scaled canvas.
    page.touchscreen.tap(*world_pixel(69, 161))
    moved = step(2050)
    assert abs(moved['player']['x']-69) < 5 and abs(moved['player']['y']-161) < 5, moved['player']
    assert moved['camera'] == far['camera']
    lens.tap()
    close = step()
    assert close['width'] == initial['width'] and close['height'] == initial['height']
    assert close['player'] == moved['player'] and level() == 100, (close['player'],moved['player'],level())
    assert lens.evaluate("e=>e.classList.contains('confirm')")
    step(1800)
    assert not lens.evaluate("e=>e.classList.contains('confirm')")

    ev("FarmLondon.travel('westminster')")
    before = step()
    lens.tap()
    for width, height in [(320,568), (740,340), (1024,768), (390,844)]:
        page.set_viewport_size(dict(width=width, height=height))
        overview = step()
        assert overview['area'] == 'london-city' and level() < 100
        assert (overview['width'], overview['height']) == (2540,1360), overview['camera']
        assert page.locator('.farm-player-pin').is_visible()
        assert lens.evaluate("""e=>{const r=e.getBoundingClientRect();
            return e.contains(document.elementFromPoint(r.x+r.width/2, r.y+r.height/2))}""")
    # The normal controller remains active with the whole city in sight.
    r = page.locator('#farm-right').bounding_box()
    touch('Start', (r['x']+r['width']/2, r['y']+r['height']/2))
    step(350)
    after = touch('End')
    assert after['player']['x'] > before['player']['x']+10 and after['camera']==overview['camera']
    page.keyboard.press('0')
    assert step()['width'] == initial['width'] and level() == 100
    page.keyboard.press('-')
    assert level() == 80
    page.keyboard.press('+')
    assert level() == 100

    # One finger starts on an actual ABC tablet. A pinch shouldn't open
    # its game or send the player walking as the two fingers lift.
    ev('FarmGame.goHome()')
    room = step()
    tag = page.locator('[data-tablet=abc-rug]')
    r = tag.bounding_box()
    x, y = r['x']+r['width']/2, r['y']+r['height']/2
    touch('Start', (x,y), (x+190,y))
    touch('Move', (x+48,y), (x+142,y))
    touch('End')
    assert 45 < level() < 55 and step(500)['player']==room['player']
    assert not ev('document.querySelector("dialog[open]")')
    tag.tap()
    step()
    page.tap('[data-choice=abc-play]')
    step()
    assert page.locator('#abc-house[open]').count() == 1
    ev('ABCHouse.back()')
    step()
    lens.tap()
    assert level() == 100 and step()['player']==room['player']
    touch('Start', (120,280), (260,280))
    touch('Move', (175,280), (205,280))
    touch('Cancel')
    assert level() < 100
    touch('Start', (165,280), (215,280))
    touch('Move', (40,280), (340,280))
    touch('End')
    assert level()==100 and step()['player']==room['player']
    client.detach()
    page.close()


if __name__ == '__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS live walk zoom, tap navigation, London, rotation, controller, pinch, ABC House and 100% reset')
