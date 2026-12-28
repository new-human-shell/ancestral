"""Walk through the library to the half bath and check weekly bin pickup."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('farm_day', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def date(page, day):
    farm.click(page, '#farm-clock')
    page.locator('#farm-preview-date').evaluate('(input,d) => input.value=d', day)
    farm.click(page, '#farm-apply-date')


def fixtures(page):
    return [b['key'] for b in farm.data(page)['blocks']]


def inspect(page, key, text, room='Garage'):
    farm.walk(page, 'look', key, 'modal')
    assert page.locator('#farm-place').inner_text() == room
    assert text in page.locator('#modal').inner_text()
    farm.click(page, '#modal .close')


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
    p, errors = farm.household(browser, 11, 0)
    date(p, '2026-12-30')
    assert 'garage' in fixtures(p) and 'wheelie' not in fixtures(p)
    date(p, '2026-12-31')
    assert fixtures(p).count('wheelie') == 2
    # Even with bins at the curb the normal route into town stays clear.
    p.keyboard.down('ArrowRight')
    p.clock.run_for(4800)
    p.keyboard.up('ArrowRight')
    assert farm.data(p)['area'] == 'town'
    farm.walk(p, 'portal', 'lane', 'outside', 30000)
    farm.walk(p, 'door', 'home', 'rabbit')
    assert not {'trash-bin', 'recycle-bin'}.intersection(fixtures(p))
    inspect(p, 'powder-sink', 'hands', 'Downstairs bathroom')
    inspect(p, 'powder-toilet', 'half bath', 'Downstairs bathroom')
    inspect(p, 'garage-storage', 'MISC')
    inspect(p, 'garage-tools', 'screwdrivers')
    inspect(p, 'trash-day', 'at the curb')
    date(p, '2027-01-01')
    assert {'trash-bin', 'recycle-bin'}.issubset(fixtures(p))
    inspect(p, 'trash-bin', 'Green trash bin')
    inspect(p, 'recycle-bin', 'Blue recycling bin')
    date(p, '2027-01-06')
    inspect(p, 'trash-day', 'tomorrow')
    assert not errors, errors
    browser.close()
    print('PASS garage, half bath, Thursday pickup and Friday return')
