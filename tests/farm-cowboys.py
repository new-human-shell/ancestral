"""Walk the gym, play all three exercises and open the shared Walkies log."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 15, 30)
    p.set_default_timeout(4000)
    p.set_viewport_size({'width': 320, 'height': 650})
    p.evaluate("FarmGame.visitPlace('cowboys')")
    p.clock.run_for(250)
    assert not errors, errors
    assert {'walk:Avery', 'walk:Jordan', 'ramya'} <= set(farm['actors'](p))

    def tap(key):
        p.locator(f'[data-choice="{key}"]').tap()
        p.clock.run_for(120)
        assert not errors, errors

    def walk(key):
        farm['walk'](p, 'look', key, 'modal', 16000)
        assert not errors, errors

    walk('checkin')
    tap('squats')
    p.clock.run_for(4200)
    for key, n in [('squats', 8), ('run', 5), ('row', 10)]:
        if key != 'squats':
            walk(key)
        for _ in range(n):
            tap('rep')
        tap('finish')
        assert p.evaluate("id=>FarmRamyaApp.total(id)", key) == n
        assert p.evaluate('modal.scrollWidth<=modal.clientWidth+2')
        tap('done')
    walk('water')
    tap('drink')
    assert p.evaluate("FarmRamyaApp.total('water')") == 1
    tap('walkies')
    assert p.locator('#wk').count() == 1
    p.locator('[data-walkies=back]').tap()
    p.evaluate("closeModal()")
    walk('bench')
    tap('done')
    farm['walk'](p, 'portal', 'exit', 'town')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS Cowboys Fit staff, workouts, water, Walkies, bench and exit')
