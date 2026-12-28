"""Sit alone or together. Neither a clock change nor a new walking party."""
from pathlib import Path
import os
import runpy

from playwright.sync_api import sync_playwright
from ways import reveal

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 10, 30, day=7)
    p.context.set_offline(True)
    p.set_viewport_size({'width': 320, 'height': 640})
    p.emulate_media(reduced_motion='reduce')
    p.set_default_timeout(5000)

    def tap(*keys):
        for key in keys:
            button = p.locator(f'#modal [data-choice="{key}"]')
            reveal(p, button)
            button.tap()
            p.clock.run_for(120)
            assert not errors, errors
            assert p.evaluate('!modal.open || modal.scrollWidth<=modal.clientWidth+2')

    def picture():
        return p.evaluate("modal.querySelector('canvas').toDataURL()")

    p.evaluate("FarmLife.set('yard',{built:true})")
    bench = next(t['id'] for t in farm['data'](p)['targets'] if t.get('resource') == 'bench')
    farm['walk'](p, 'yard', bench, 'modal')
    assert p.locator('[data-choice=sit-luna]').count() == 0  # Preschool
    alone = picture()
    tap('quiet', 'wait', 'room', 'sit-mei')
    assert alone != picture()
    tap('talk', 'quiet')
    bird = picture()
    p.clock.run_for(670)
    assert picture() == bird
    if os.getenv('YARD_SHOTS'):
        p.screenshot(path='/tmp/yard-side-by-side.png')
    tap('wait')
    assert bird != picture()
    tap('stand')
    assert not p.evaluate("FarmDay.time().preview")
    p.evaluate("FarmAlongLife.start(['debbie','breezy'])")
    p.clock.run_for(350)  # Let the walk register Homestead Lane before sitting.
    before = p.evaluate("FarmLife.copy()")
    p.evaluate("FarmBench.sit()")
    tap('sit-row:debbie', 'quiet', 'stand')
    assert p.evaluate("FarmLife.copy()") == before
    farm['preview'](p, 1080)
    p.evaluate("FarmBench.sit()")
    tap('sit-luna', 'talk', 'quiet', 'stand')
    farm['preview'](p, 1350)
    p.evaluate("FarmBench.sit()")
    assert p.locator('[data-choice=sit-luna]').count() == 0  # Bedtime
    assert p.locator('[data-choice=sit-mei]').count() == 0
    assert picture() != alone
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS the handmade bench, alone, beside a friend and with family.')
