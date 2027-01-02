"""A January 2 time jump goes straight to the family's playable cabin."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def set_time(page, stamp, flight):
    page.locator('#farm-select').tap()
    page.locator('#st [type=date]').fill('2027-01-02')
    page.locator('#st [type=time]').fill(stamp)
    assert 'Eastern' in page.locator('[data-trip-zone]').inner_text()
    assert flight.upper() in page.locator('#st .st-trip strong').inner_text()
    page.locator('#st [data-st=go]').tap()
    page.clock.run_for(200)
    state = farm['data'](page)
    assert state['area'] == 'return-' + flight, state['area']
    assert state['near']['id'] == 'seatback'
    seats = page.evaluate('id => FarmReturnCabins.spots(id)', state['area'])
    cast = {actor['role']: actor for actor in state['actors']}
    cast['jason'] = state['player']
    camera = state['camera']
    for person in ('jason', 'mei', 'luna', 'ramya'):
        x, y = cast[person]['x'], cast[person]['y']
        assert (x, y) == (seats[person]['x'], seats[person]['y']), (person, x, y)
        assert camera['x'] + 12 <= x <= camera['x'] + camera['w'] - 12
        assert camera['y'] + 26 <= y <= camera['y'] + camera['h'] - 48


def cart_y(page):
    return next(t['y'] for t in farm['data'](page)['targets'] if t['id'] == 'cart')


def run(browser):
    page, errors = farm['household'](browser)
    page.context.set_offline(True)
    page.set_default_timeout(5000)
    set_time(page, '16:15', 'aa6089')
    # A works immediately from the seat. Walking away never strands the cart.
    page.locator('#farm-action').tap()
    page.locator('[data-choice=film-play]').tap()
    page.clock.run_for(240)
    assert 'Pause' in page.locator('[data-choice=film-play]').inner_text()
    page.locator('[data-choice=film-other]').tap()
    assert 'Night Train' in page.locator('[data-choice=film-play]').inner_text()
    page.locator('#modal .close').tap()
    old_y = cart_y(page)
    page.clock.run_for(500)
    assert cart_y(page) != old_y
    farm['walk'](page, 'look', 'cart', 'modal')
    page.locator('[data-choice=snack-0]').tap()
    farm['walk'](page, 'look', 'seatback', 'modal')
    assert 'Eat pretzels' in page.locator('[data-choice=tray]').inner_text()
    page.locator('[data-choice=tray]').tap()
    page.locator('[data-choice=seat-map]').tap()
    assert page.locator('[data-seat]').count() == 50
    page.locator('[data-choice=seat-done]').tap()
    farm['walk'](page, 'restroom', 'lavatory', 'restroom', 20000)
    assert farm['data'](page)['player']['face'] == 'up'
    page.locator('#farm-cancel').tap()
    assert not farm['data'](page).get('sitting')
    set_time(page, '19:15', 'aa1847')
    page.locator('#farm-action').tap()
    assert 'Snacks and drinks' in page.locator('[data-choice=tray]').inner_text()
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
            run(b)
    print('PASS cabin time jumps, family seating, cart, movies and lavatory')
