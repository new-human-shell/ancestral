"""Tap Luna in both January 2 cars and cabins, then check a terminal visit."""
from datetime import datetime
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    screen = p.locator('#modal [data-travel-tablet]')
    switch = p.locator('[data-choice=tablet-switch]')

    def tap_luna(stamp, area, role):
        p.clock.set_system_time(datetime.fromisoformat('2027-01-02T' + stamp))
        if p.evaluate('FarmLife.role') != role:
            p.evaluate('role => FarmKin.start(role)', role)
        assert p.evaluate('FarmSpaceTime.resetAt()')
        p.clock.run_for(200)
        state = farm['data'](p)
        assert state['area'] == area and p.evaluate('FarmLife.role') == role
        luna = next(a for a in state['actors'] if a['role'] == 'luna')
        cam = state['camera']
        box = p.locator('#farm-canvas').bounding_box()
        if os.getenv('SNAPS'):
            p.screenshot(path=Path(os.environ['SNAPS'])/(area+'.png'))
        p.touchscreen.tap(box['x'] + (luna['x'] - cam['x']) * box['width'] / cam['w'],
                          box['y'] + (luna['y'] - 10 - cam['y']) * box['height'] / cam['h'])
        p.clock.run_for(180)
        assert not errors, errors
        return state['player']

    def check(app, line):
        assert screen.is_visible() and screen.get_attribute('data-travel-tablet') == app
        dialogue = p.locator('#modal').inner_text()
        name = 'LuTube' if app == 'lutube' else 'ABC House'
        assert screen.get_attribute('aria-label') == name, dialogue
        brand = screen.locator('.lt-brand' if app == 'lutube' else '.lt-abc')
        assert brand.is_visible() and brand.text_content() == name, dialogue
        assert switch.inner_text() == ('Play ABC House' if app == 'lutube' else 'Watch LuTube'), dialogue
        assert line in dialogue, dialogue
        assert screen.evaluate('el => el.getBoundingClientRect().right <= innerWidth && el.getBoundingClientRect().left >= 0')

    for stamp, area, role, parent in [
        ('13:50-05:00', 'return-to-ilm', 'jason', 'Daddy'),
        ('16:15-05:00', 'return-aa6089', 'jason', 'Daddy'),
        ('19:15-05:00', 'return-aa1847', 'mei', 'Mommy'),
        ('21:50-06:00', 'return-explorer', 'ramya', 'Ramya'),
    ]:
        before = tap_luna(stamp, area, role)
        check('lutube', parent + ', I love LuTube')
        if os.getenv('SNAPS'):
            p.screenshot(path=Path(os.environ['SNAPS'])/(area+'-movie.png'))
        if role=='jason':
            video=p.locator('.lt-picture')
            assert video.get_attribute('aria-label').startswith('Pause ')
            video.tap()
            assert video.get_attribute('aria-label').startswith('Play ')
            name=p.locator('.lt-next span').inner_text()
            p.locator('.lt-next').tap()
            assert p.locator('.lt-next span').inner_text()!=name
        switch.tap()
        check('abc', parent + ', Luna, game time!')
        if os.getenv('SNAPS'):
            p.screenshot(path=Path(os.environ['SNAPS'])/(area+'-abc.png'))
        p.locator('[data-friend=luna]').tap()
        assert 'Find '+parent in p.locator('.lt-question').inner_text()
        p.locator('[data-friend='+role+']').tap()
        assert 'You found '+parent in p.locator('.lt-question').inner_text()
        switch.tap()
        check('lutube', parent + ', I love LuTube')
        p.locator('#modal .close').tap()
        p.clock.run_for(120)
        after = farm['data'](p)
        assert after['area'] == area and not p.evaluate('modal.open')
        assert all(before[k] == after['player'][k] for k in ('x', 'y'))

    # A jump back to the connection restores Luna’s ordinary interaction.
    tap_luna('18:00-05:00', 'airport', 'jason')
    p.clock.run_for(1000)
    assert not screen.is_visible() and not switch.is_visible()
    assert not p.locator('[aria-label="Look at Luna’s tablet"]').is_visible()
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS Luna’s travel tablet, family dialogue, app switching and terminal exclusion')
