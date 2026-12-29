"""Holiday visitors and every stair and door at Susie and Mark's house."""
import importlib.util
import os
from datetime import datetime, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('farm_day', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p, errors = farm.household(browser, 23, 40, vacation=True)
    assert p.evaluate("FarmTowns.vacation(FarmDay.time())")
    assert not any(d['id'] == 'kin:susie' for d in farm.data(p)['doors'])

    def travel(key, expected):
        farm.walk(p, 'portal', key, expected, 20000)
        assert not errors, errors

    def inspect(key):
        farm.walk(p, 'look', key, 'modal', 22000)
        assert not errors, errors
        p.evaluate('closeModal()')
        p.clock.run_for(150)

    def sleeping(*names):
        people = farm.actors(p)
        assert set(people) == set(names), people
        assert all(a['bed'] and a['asleep'] for a in people.values()), people

    p.evaluate("FarmTowns.walk('wilmington')")
    travel('family-nc', 'neighbor-street')
    travel('family-nc', 'parents')
    assert not farm.actors(p)
    inspect('piano')
    travel('loft', 'parents-loft')
    sleeping('luna')
    inspect('wilm-nook')
    travel('loft', 'parents')
    assert farm.data(p)['player']['x'] == 198
    inspect('wilm-wash')
    travel('garage', 'parents-yard')
    assert farm.data(p)['player']['x'] == 223
    inspect('wilm-kayaks')
    inspect('wilm-bins')
    travel('patio', 'parents')
    assert farm.data(p)['player']['x'] == 441
    inspect('wilm-tv')
    travel('stairs', 'parents-up')
    sleeping('mei', 'ramya', 'susie', 'mark')
    inspect('wilm-print')
    inspect('wilm-suitcases')
    farm.walk(p, 'look', 'tiny-laptop', 'modal')
    assert p.locator('#modal .dx-little canvas').count() == 1
    p.evaluate('closeModal()')
    p.clock.run_for(150)
    inspect('wilm-cans')
    farm.walk(p, 'bed', 'wilm-queen', 'bed')
    people = farm.actors(p)
    assert people['mei']['x'] < farm.data(p)['player']['x'] < people['ramya']['x'] < people['susie']['x']
    farm.back(p)
    travel('stairs', 'parents')
    travel('exit', 'neighbor-street')
    outside = farm.data(p)
    door = next(t for t in outside['targets'] if t['id'] == 'family-nc')
    assert outside['player']['x'] == door['x'] and abs(outside['player']['y'] - door['y']) < 26, outside['player']
    assert p.evaluate("FarmTowns.key") == 'wilmington'

    # The rooms and the second staircase stay after the family flies back.
    farm.preview_date(p, '2027-01-03')
    assert not p.evaluate("FarmTowns.vacation(FarmDay.time())")
    travel('family-nc', 'parents')
    travel('stairs', 'parents-up')
    assert 'susie' in farm.actors(p) and farm.actors(p)['susie']['asleep']
    assert not {'luna', 'mei', 'ramya'} & set(farm.actors(p))
    travel('stairs', 'parents')
    travel('loft', 'parents-loft')
    assert not farm.actors(p)
    travel('loft', 'parents')
    travel('patio', 'parents-yard')
    assert farm.data(p)['player']['x'] == 421
    travel('garage', 'parents')
    assert farm.data(p)['player']['x'] == 94
    assert not errors, errors
    p.close()


def ramya_at_desk(browser):
    p = browser.new_page(viewport={'width':390, 'height':844}, is_mobile=True, has_touch=True, timezone_id='UTC')
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    afternoon = datetime(2026, 12, 28, 14, 0, 0, tzinfo=timezone.utc)
    p.clock.install(time=afternoon)
    p.clock.pause_at(afternoon.replace(second=2))
    p.add_init_script("""if(!localStorage.getItem('ancestral.family-device.v1')){
      localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
      localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
    }""")
    p.context.set_offline(True)
    p.goto(farm.URL)
    p.clock.run_for(500)
    p.locator('[data-player=ramya]').tap(timeout=4000)
    p.clock.run_for(250)
    assert farm.data(p)['role'] == 'ramya'
    assert farm.data(p)['area'] == 'parents'
    farm.walk(p, 'portal', 'stairs', 'parents-up', 20000)
    jason = farm.actors(p)['story:jason']
    assert (jason['x'], jason['y'], jason['face']) == (156, 66, 'up'), jason
    assert not jason['walking'] and not jason['asleep']
    farm.walk(p, 'person', jason['id'], 'modal', 18000)
    assert 'Jason' in p.locator('#modal').inner_text()
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            ramya_at_desk(browser)
            run(browser)
    print('PASS Wilmington loop, separate loft, both backyard doors, bedroom laptop and holiday beds')
