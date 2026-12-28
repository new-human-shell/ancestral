"""Direct front-door walks between the Wilmington homes and reversible guest dates."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def test(browser):
    page, errors = farm['household'](browser, 10, 30, vacation=True)
    page.set_viewport_size({'width': 360, 'height': 740})
    page.context.set_offline(True)

    def travel(key, to):
        farm['walk'](page, 'portal', key, to, 18000)
        assert not errors, errors
        assert page.evaluate('FarmTowns.key') == 'wilmington'

    def route(to):
        return page.evaluate("""to=>{
          FarmTowns.guide('wilmington',to);
          const {targets,area}=FarmGame.inspect();
          return FarmTowns.waypoint(targets,area)?.id;
        }""", to)

    def shot(name):
        if os.getenv('STREET_SHOTS'):
            page.screenshot(path=os.environ['STREET_SHOTS'] + '/street-' + name + '.png')

    page.evaluate("FarmTowns.walk('wilmington')")
    travel('family-nc', 'neighbor-street')
    travel('family-nc', 'parents')
    shot('door')
    assert route('neighbor-gage') == 'side-street'
    travel('side-street', 'neighbor-street')
    shot('front')
    state = farm['data'](page)
    porches = {t['id']: t['x'] for t in state['targets'] if t['kind'] == 'portal'}
    assert state['player']['x'] == porches['family-nc']
    assert 'campbell' not in porches
    row = [porches[k] for k in ('gage', 'family-nc', 'nash')]
    assert all(0 < b-a < 112 for a, b in zip(row, row[1:])), row
    assert route('neighbor-gage') == 'gage'
    assert route('neighbor-campbell') == 'gage'
    for key in ('gage', 'nash'):
        travel(key, 'neighbor-' + key)
        assert 'past:neighbor-' + key in farm['actors'](page)
        if key == 'gage':
            assert 'past:neighbor-campbell' in farm['actors'](page)
            assert route('neighbor-campbell') == 'campbell'
            assert any(t['id'] == 'belt' for t in farm['data'](page)['targets'])
            travel('campbell', 'neighbor-campbell')
            assert any(t['id'] == 'film' for t in farm['data'](page)['targets'])
            assert route('neighbor-street') == 'exit'
            travel('exit', 'neighbor-gage')
        if key == 'nash':
            assert set(farm['actors'](page)) == {'past:neighbor-' + n for n in ('nash', 'taylor', 'hayes')}
            farm['preview_date'](page, '2026-08-21')
            assert 'past:neighbor-hayes' not in farm['actors'](page)
            farm['preview_date'](page, '2026-08-22')
            assert 'past:neighbor-hayes' in farm['actors'](page)
        travel('exit', 'neighbor-street')
        assert farm['data'](page)['player']['x'] == porches[key]
        shot(key)
    assert route('parents-up') == 'family-nc'
    travel('family-nc', 'parents')
    travel('exit', 'neighbor-street')
    outside = farm['data'](page)
    door = next(t for t in outside['targets'] if t['id'] == 'family-nc')
    assert outside['player']['x'] == door['x'] and abs(outside['player']['y'] - door['y']) < 26, outside['player']

    page.evaluate("FarmNeighbors.write({pavement:[1], plusOne:'Dipper and company'})")
    for stamp, alive in [('2016-05-09', False), ('2026-12-28', True), ('2060-01-01', False), ('2026-12-28', True)]:
        farm['preview_date'](page, stamp)
        assert page.evaluate("!!FarmNeighbors.walk()") == alive
        assert page.evaluate("""FarmElsewhere.locals('neighbor-screening',FarmDay.time())
          .some(p=>p.guestKey==='Dipper and company')""") == alive
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium')) as browser:
            test(browser)
    print('PASS Wilmington family doors, path guidance, Hayes and Dipper dates')
