"""Ramya's long way home. The clock, directions and the room must agree."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright
from ways import reveal

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
preview, data, walk = [farm[k] for k in ('preview', 'data', 'walk')]


def run(browser, vacation):
    p, errors = farm['household'](browser, 12, 1, vacation=vacation)
    p.set_default_timeout(4000)
    p.context.set_offline(True)
    ev = p.evaluate

    def find():
        return [a for a in data(p)['actors'] if a['role'] == 'ramya']

    def state():
        cast = find()
        assert len(cast) == 1, (cast, errors)
        return cast[0]

    def nearby(key):
        ev('FarmDay.showClock()')
        label = p.locator('#modal').inner_text()
        assert key in label, label
        button = p.locator('#life-find-walkies')
        reveal(p, button)
        button.tap()
        p.clock.run_for(120)

    def follow(key, area):
        assert ev("""()=>{
          const s=FarmGame.inspect();
          return FarmTowns.waypoint(s.targets,s.area)?.id;
        }""") == key
        walk(p, 'portal', key, area, limit=26000)
        assert not errors, errors

    def moving():
        x = state()['x']
        p.clock.run_for(1300)
        assert abs(x - state()['x']) > 10, state()
        assert ev("FarmGame.routineFor('ramya').activity") == 'Out for walkies'

    def talk():
        walk(p, 'person', state()['id'], 'modal', limit=30000)
        reply = p.locator('#modal').inner_text()
        farm['click'](p, '#modal .close')
        assert not errors, errors
        return reply

    if vacation:
        ev('FarmGame.visitParents()')
        preview(p, 930)
        assert not find()
        nearby('Market Street')
        follow('side-street', 'neighbor-street')
        follow('food', 'food-row')
        follow('food-downtown', 'food-downtown')
        moving()
        assert 'bookshop' in talk()
        preview(p, 960)
        assert not find()
        nearby('Cape Fear Riverwalk')
        follow('riverwalk', 'food-riverwalk')
        moving()
        for _ in range(24):
            p.clock.run_for(550)
            player = data(p)['camera']
            x = state()['x']
            assert 243 <= x <= 393
            assert player['x'] < x < player['x']+player['w']
        assert 'ship' in talk()
        preview(p, 1020)
        assert not find()
        ev("FarmGame.visitPlace('food-row')")
        moving()
        assert 'Food' in talk()
        preview(p, 1050)
        assert not find()
        ev("FarmGame.visitPlace('neighbor-street')")
        assert state()['id'] == 'ramya'
        preview(p, 1070)
        assert not find()
        ev('FarmGame.visitParents()')
        assert state()['id'] == 'ramya'
    else:
        preview(p, 810)
        moving()
        preview(p, 840)
        assert not find()
        nearby('Main Street')
        follow('town', 'town')
        moving()
        assert 'Cowboys Fit' in talk()
        preview(p, 870)
        assert not find()
        preview(p, 990)
        moving()
        assert state()['x'] > 830
        preview(p, 1020)
        assert not find()
        for d in ['2002-01-25', '2012-01-26', '2023-10-31', '2024-02-25']:
            farm['preview_date'](p, d)
            preview(p, 840)
            assert not find() and not ev('FarmWalkies.schedule(FarmDay.time())')
    assert not errors, errors
    p.context.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser, True)
            run(browser, False)
    print('PASS scheduled town walks, riverside loop, route hints, dialogue and past addresses')
