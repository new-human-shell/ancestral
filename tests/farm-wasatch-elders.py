"""Walk up to both Wasatch Walk missionaries and check local cast separation."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 12, 15)
    p.context.set_offline(True)
    p.evaluate("FarmTowns.walk('saltlake')")
    farm['walk'](p, 'portal', 'saltlake-street', 'saltlake-street')
    actors = farm['actors'](p)
    pair = {k: a['label'] for k, a in actors.items() if a['label'].startswith('Elder ')}
    assert len(pair) == 2, pair
    assert p.evaluate("""() => {
        const t=FarmDay.time();
        const people=[...FarmDay.locals('panera',t),...FarmElsewhere.locals('la-jolla-nobel',t),
                      ...FarmElsewhere.locals('saltlake-street',t)].filter(p=>p.mission);
        return new Set(people.map(p=>p.id)).size===8 && new Set(people.map(p=>p.name)).size===8 &&
          !FarmElsewhere.locals('saltlake-home',t).some(p=>p.mission);
    }""")
    p.clock.run_for(3500)
    later = farm['actors'](p)
    assert any(later[k]['x'] != actors[k]['x'] for k in pair)
    for key, name in pair.items():
        farm['walk'](p, 'person', key, 'modal')
        opening = p.inner_text("#modal")
        assert name in opening and "mountains" in opening
        farm['click'](p, '[data-choice=next]')
        assert next(n for n in pair.values() if n != name) in p.inner_text('#modal')
        farm['click'](p, '[data-choice=leave]')
    farm['walk'](p, 'look', 'shop', 'modal')
    assert 'cocoa' in p.inner_text('#modal').lower()
    farm['click'](p, '[data-choice=leave]')
    farm['preview'](p, 21 * 60)
    assert not pair.keys() & farm['actors'](p).keys()
    farm['walk'](p, 'portal', 'saltlake-home', 'saltlake-home')
    assert 'past:judy' in farm['actors'](p)
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS Wasatch Walk companions, café, sunset and Judy’s home')
