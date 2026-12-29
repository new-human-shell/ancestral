"""Tap the market sign, order kiosk and powered seats at phone scale."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def tap(page, x, y, result):
    info = farm['data'](page)
    camera = info['camera']
    box = page.locator('#farm-canvas').bounding_box()
    sx = box['x'] + (x-camera['x'])*box['width']/info['width']
    sy = box['y'] + (y-camera['y'])*box['height']/info['height']
    assert 0 < sx < page.viewport_size['width'] and 0 < sy < page.viewport_size['height']
    page.touchscreen.tap(sx, sy)
    for _ in range(24):
        page.clock.run_for(250)
        state = page.evaluate("()=>{const f=FarmGame.inspect();return modal.open?'modal':f.sitting||f.area}")
        if state == result:
            return
    raise AssertionError((x, y, result, state, farm['data'](page)['near']))


def run(browser):
    page, errors = farm['household'](browser, 14, 11)
    page.evaluate("FarmGame.visitPlace('heb')")
    page.clock.run_for(200)
    tap(page, 64, 71, 'bbq')
    # The entrance faces both powered seats. Each chair uses its own outlet.
    for x in (114, 172):
        tap(page, x+19, 162, 'work')
        assert farm['data'](page)['player']['x'] == x
        farm['click'](page, '#farm-action')
        assert 'H-E-B BBQ' in page.locator('.pixel-laptop-top').inner_text()
        farm['click'](page, '#modal .close')
        farm['back'](page)
    tap(page, 168, 49, 'modal')
    assert page.locator('[data-order]').count()
    farm['click'](page, '#modal .close')
    farm['walk'](page, 'look', 'booth', 'modal')
    assert page.locator('[data-order]').count()
    farm['click'](page, '#modal .close')
    farm['walk'](page, 'portal', 'exit', 'heb')
    # On the way back, use the arrows rather than the sign.
    tap(page, 51, 149, 'bbq')
    farm['back'](page)
    page.clock.run_for(500)
    page.keyboard.down('ArrowUp')
    page.clock.run_for(350)
    page.keyboard.up('ArrowUp')
    assert farm['data'](page)['area'] == 'bbq'
    farm['preview_date'](page, '2026-12-23')
    farm['preview'](page, 18*60)
    guests = farm['actors'](page)
    assert sum(a['label'].startswith('Team') for a in guests.values()) == 3
    left, right = guests['walk:Window regular'], guests['walk:Booth regular']
    assert [left['label'], right['label']] == ['Omar', 'Karima']
    assert left['y'] == right['y'] and 0 < right['x'] - left['x'] < 32
    farm['walk'](page, 'look', 'trivia', 'modal')
    assert page.locator('[data-answer]').count()
    assert not errors, errors
    page.close()
    print('PASS BBQ sign, walking entrance, arrows, outlets, kiosk, table and trivia')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
        run(browser)
        browser.close()
