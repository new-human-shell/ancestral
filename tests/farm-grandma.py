"""Ask Grandma in person and hear the rest over dinner a few days later."""
import importlib.util
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('farm_day', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def test(browser):
    p, errors = farm.household(browser, 10, 15)
    p.evaluate("FarmGame.visitPlace('grandma')")
    farm.walk(p, 'person', 'past:grandma', 'modal')
    farm.click(p, '[data-away="2"]')

    def choose(key):
        farm.click(p, f'[data-choice="{key}"]')

    def dinner(date):
        p.evaluate("d=>{FarmDay.previewDay(d);FarmLife.open('table')}", date)
        choose('grandma')

    first = p.locator('#modal-content').inner_text()
    assert 'When in doubt' in first
    assert p.locator('[data-choice="idea2"]').count() == 0
    choose('ask')
    choose('idea2')
    assert 'tomorrow' in p.locator('#modal-content').inner_text()
    p.reload()
    p.clock.run_for(250)
    dinner('2026-12-29')
    choose('drawer')
    farm.click(p, '[data-choice^="slip"]')
    assert 'The next day' in p.locator('#modal-content').inner_text()
    assert 'Three days later' not in p.locator('#modal-content').inner_text()
    dinner('2026-12-31')
    choose('drawer')
    farm.click(p, '[data-choice^="slip"]')
    assert 'Three days later' in p.locator('#modal-content').inner_text()
    choose('table')
    choose('idea0')
    dinner('2026-12-31')
    assert len(p.evaluate("FarmLife.get('grandmaSlips')")) == 2
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        test(browser)
        browser.close()
    print('Grandma’s kitchen and later follow-ups passed.')
