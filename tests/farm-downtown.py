"""Through historic downtown Wilmington and out to the riverfront overlook."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, runpy

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 17, 35)
    p.context.set_offline(True)
    p.evaluate("FarmTowns.walk('wilmington')")
    p.clock.run_for(280)

    def door(key, area):
        farm['walk'](p, 'portal', key, area)
        assert not errors, errors

    def visit(key):
        farm['walk'](p, 'look', key, 'modal')
        assert p.locator('.life-pixel').is_visible()
        if key == 'ship':
            for expected in ['The bow', 'The signal flags', 'The stern', 'Battleship North Carolina']:
                farm['click'](p, '[data-choice=next]')
                assert expected in p.locator('#modal-title').inner_text()
        else:
            farm['click'](p, '[data-choice=try]')
        assert not errors, (key, errors)
        p.evaluate('closeModal()')
        p.clock.run_for(150)

    door('food-row', 'food-row')
    door('food-downtown', 'food-downtown')
    for sight in ['books', 'thalian', 'market', 'cotton']:
        visit(sight)
    door('riverwalk', 'food-riverwalk')
    for sight in ['ship', 'cruise', 'scope', 'cafe']:
        visit(sight)
    door('exit', 'food-downtown')
    door('exit', 'food-row')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS historic downtown, Riverwalk, eight stops, four ship views, both returns')
