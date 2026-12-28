"""Walk next door to Campbell, then check Hayes's birthday and the pocket map."""
from pathlib import Path
import os
import runpy

from playwright.sync_api import sync_playwright
from ways import reveal

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 10, 30, day=14)
    p.context.set_offline(True)
    p.set_viewport_size({'width': 320, 'height': 640})
    p.set_default_timeout(3500)
    p.emulate_media(reduced_motion='reduce')

    def tap(*keys):
        for key in keys:
            button = p.locator(f'#modal [data-choice="{key}"]')
            reveal(p, button)
            button.tap()
            p.clock.run_for(120)
            assert not errors, errors
            assert p.evaluate('!modal.open || modal.scrollWidth<=modal.clientWidth+2')

    def local(key):
        farm['walk'](p, 'person', 'past:neighbor-' + key, 'modal')
        assert not errors, errors
        return p.locator('#modal').inner_text()

    def date(iso):
        farm['preview_date'](p, iso)
        return p.evaluate("FarmElsewhere.locals('neighbor-nash',FarmDay.time())")

    p.evaluate("FarmTowns.walk('wilmington');FarmLife.open('neighbor-street')")
    farm['walk'](p, 'portal', 'nash', 'neighbor-nash', 24000)
    assert set(farm['actors'](p)) == {'past:neighbor-' + k for k in ('nash', 'taylor', 'hayes')}
    assert 'wife Taylor' in local('nash')
    tap('mobile', 'moon', 'again', 'bird', 'done')
    assert 'Nash' in local('taylor')
    tap('done')
    assert '3 months old' in local('hayes')
    tap('card')
    assert 'August 22, 2026' in p.locator('#modal').inner_text()
    tap('done')
    for key in ['quilt', 'card', 'mobile']:
        farm['walk'](p, 'look', key, 'modal')
        tap('done')
    assert len(date('2026-08-21')) == 2
    born = date('2026-08-22')[-1]
    assert born['birthday'] == '2026-08-22' and born['name'] == 'Baby Hayes'
    assert born['age'] == born['appearance']['visualAge'] == 0
    assert date('2027-08-21')[-1]['age'] == 0
    assert date('2027-08-22')[-1]['age'] == 1
    farm['preview'](p, '')
    p.evaluate("FarmGame.returnHomeNow();FarmLife.open('overworld')")
    search = p.locator('.ow-tools input')
    for name in ('Nash', 'Taylor', 'Baby Hayes'):
        search.fill(name)
        p.clock.run_for(160)
        assert p.locator(f'[data-person="{name}"]').count() == 1
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS Nash, Taylor and Baby Hayes, side street, age, birthday and map.')
