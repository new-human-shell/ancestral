"""Wilmington's last porch, two visits, and Scott's changing gait."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 10, 30)
    p.set_viewport_size({'width': 320, 'height': 640})
    p.emulate_media(reduced_motion='reduce')
    p.set_default_timeout(4000)
    p.evaluate("FarmTowns.walk('wilmington')")

    def walk(kind, key, expected='modal'):
        farm['walk'](p, kind, key, expected, 24000)
        assert not errors, errors
        if expected == 'modal':
            p.clock.run_for(1100)
            assert p.evaluate("modal.scrollWidth<=modal.clientWidth+2")
            return p.locator('#modal').inner_text()

    def choose(key):
        p.locator(f'#modal [data-choice="{key}"]').tap()
        p.clock.run_for(190)
        assert not errors, errors

    walk('portal', 'neighbor-street', 'neighbor-street')
    walk('portal', 'scott', 'neighbor-scott')
    people = farm['actors'](p)
    assert set(people) == {'past:neighbor-scott', 'past:neighbor-sheila'}
    p.clock.run_for(2600)
    current = farm['actors'](p)
    assert all(a['x'] != current[k]['x'] or a['y'] != current[k]['y'] for k, a in people.items())
    assert p.evaluate("""() => [2015, 2026].map(year =>
      FarmElsewhere.locals('neighbor-scott', {...FarmDay.time(),year})[0].appearance.cane)""") == [False, True]
    if os.getenv('SCOTT_SHOTS'):
        p.screenshot(path='/tmp/visit-scott.png')
    assert 'daddy' in walk('person', 'past:neighbor-sheila')
    choose('pour')
    choose('done')
    assert 'son' in walk('person', 'past:neighbor-scott')
    choose('sit')
    choose('walk')
    choose('done')
    assert p.evaluate("FarmNeighbors.read().tea===FarmNeighbors.day() && FarmNeighbors.read().stayed===FarmNeighbors.day()")
    assert 'stepmom' in walk('look', 'family-frame')
    choose('done')
    walk('portal', 'exit', 'neighbor-street')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS Scott and Sheila, the family picture, tea and two rocking chairs')
