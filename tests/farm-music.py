"""Touch playback, seeking, favorites, original pixel covers and phone layouts."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 14, 0)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    p.clock.resume()

    def tap(key):
        p.locator(f'[data-choice="score-{key}"]').tap()
        assert not errors, errors

    def track(key):
        p.wait_for_function("id=>FarmScore.inspect().track===id", arg=key)

    def cover():
        return p.locator('.mix-art').evaluate('el=>el.toDataURL()')

    def fits(width, height):
        p.set_viewport_size(dict(width=width, height=height))
        assert p.locator('#modal').evaluate('''modal =>
          modal.scrollWidth <= modal.clientWidth + 1 &&
          modal.querySelector('.mix-transport').getBoundingClientRect().bottom < innerHeight
        '''), (width, height)

    p.evaluate("FarmLife.open('phone')")
    p.locator('[data-shortcut=score]').tap()
    assert p.locator('.mix-library').is_visible()
    assert p.locator('[data-choice=score-all][aria-pressed=true]').is_visible()
    tap('now')
    assert p.get_by_role('button', name='Play', exact=True).is_visible()
    tap('switch')
    track('road')
    fits(320, 568)
    fits(736, 380)
    fits(390, 844)
    road = cover()
    tap('heart')
    tap('next')
    track('hook')
    assert cover() != road
    tap('previous')
    track('road')
    assert cover() == road
    seek = p.get_by_label('Playback position')
    seek.tap(position={'x': seek.bounding_box()['width'] * 0.65, 'y': 15})
    p.wait_for_function("FarmScore.inspect().position > 130")
    tap('switch')
    track(None)
    assert float(seek.input_value()) > 30
    tap('switch')
    track('road')
    assert p.evaluate('FarmScore.inspect().position > 130')
    tap('list')
    tap('liked')
    assert p.locator('.mix-row').count() == 1
    tap('all')
    query = p.get_by_label('Find music by title or place')
    query.fill('Edmonton')
    assert p.locator('[data-choice=cue-snow]').is_visible()
    query.fill('flute')
    assert p.locator('[data-choice=cue-snow]').is_visible()
    p.locator('[data-choice=cue-snow]').tap()
    track('snow')
    tap('repeat')
    end = """el=>{el.value=el.max; el.dispatchEvent(new Event('input'));
                  el.dispatchEvent(new Event('change'))}"""
    seek.evaluate(end)
    p.wait_for_function("FarmScore.inspect().position < 10")
    track('snow')
    tap('repeat')
    seek.evaluate(end)
    track('west')
    tap('auto')
    track('road')
    tap('list')
    tap('toggle')
    track(None)
    tap('now')
    assert p.get_by_role('button', name='Play', exact=True).is_visible()
    p.reload()
    p.wait_for_function("FarmLife.role === 'jason'")
    p.evaluate("FarmLife.open('score')")
    tap('list')
    tap('liked')
    assert p.locator('[data-choice=cue-road]').is_visible()
    p.locator('.mix-like').tap()
    assert p.locator('.mix-row').count() == 0
    assert not errors, errors
    p.context.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium')) as browser:
            run(browser)
    print('Music controls, search, favorites, covers, repeat and phone layouts passed')
