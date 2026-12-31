"""Trace ㅐ by touch in the Vowels lesson and the Scripts & quizzes library."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def exercise(page, app, age):
    page.tap(f'#abc-ages [data-age="{age}"]')
    page.tap('[data-visit=trace]')
    page.tap('#abc-cards')
    if app == 'abcHouse':
        page.tap('#abc-scripts')
        page.tap('[data-script=Hangul]')
        page.tap('#as-trace')
    page.locator('.abc-picks button').filter(has=page.get_by_text('ㅐ', exact=True)).first.tap()
    assert page.inner_text('#abc-character') == 'ㅐ'
    touch = page.context.new_cdp_session(page)
    canvas = page.locator('#abc-ink')
    erase = page.locator('#abc-erase')
    start = int(page.inner_text('#abc-total'))

    def dispatch(kind, *points):
        touch.send('Input.dispatchTouchEvent', dict(type=kind, touchPoints=points))

    def eraser():
        button = erase.bounding_box()
        return dict(x=button['x'] + button['width']/2, y=button['y'] + button['height']/2, id=2)

    def finger(*points, erase_during=False):
        box = canvas.bounding_box()
        for i, (x, y) in enumerate(points):
            pt = dict(x=box['x'] + x*box['width']/112, y=box['y'] + y*box['height']/112, id=3)
            dispatch('touchMove' if i else 'touchStart', pt)
        if erase_during:
            # CDP lifts touches in ID order. Lift the erasing finger first.
            dispatch('touchStart', pt, eraser())
        dispatch('touchEnd')

    def check(won=False):
        state = (int(page.inner_text('#abc-total')), page.inner_text('#abc-submit-label'))
        expected = (start + 3, 'Continue') if won else (start, 'Submit')
        assert state == expected, (app, age, state, expected)
        assert page.inner_text('#abc-character') == 'ㅐ'

    def blank():
        check()
        assert page.locator('#abc-progress').evaluate('p=>p.value') == 0
        assert canvas.evaluate('c=>!c.getContext("2d").getImageData(0,0,c.width,c.height).data.some(Boolean)')

    left = [(44, 16), (45, 35), (43, 69), (44, 94)]
    right = [(67, 14), (69, 30), (68, 66), (67, 97)]
    # Both uprights are close enough to cover the short bar in the old
    # scorer. Waiting or asking for an explicit check must not earn tickets.
    finger(*left)
    finger(*right)
    page.clock.fast_forward(2000)
    check()
    page.tap('#abc-submit')
    check()

    erase.tap()
    # A compatibility mouse click following a touch is still the same tap.
    erase.evaluate("""b=>b.dispatchEvent(new PointerEvent('click',
        {pointerType:'mouse',detail:1,bubbles:true}))""")
    blank()
    assert page.inner_text('#abc-again') == 'Undo'
    erase.tap()
    assert page.locator('#abc-progress').evaluate('p=>p.value') > 0
    check()
    # A finger drifting within the Erase button shouldn't pan the page.
    button = eraser()
    dispatch('touchStart', button)
    for dx in (5, 10, 15, 20):
        dispatch('touchMove', dict(button, x=button['x']+dx))
    dispatch('touchEnd')
    blank()

    # A zigzag confined to the narrow letter can cover the entire guide.
    finger((44, 15), (66, 93), (52, 18), (45, 95), (70, 12), (63, 96),
           (41, 20), (56, 97), (67, 15), (46, 93))
    check()
    page.tap('#abc-submit')
    check()
    erase.tap()
    blank()

    # Erase with another finger while drawing. Releasing the old finger
    # must not leave ink or make the next stroke continue the previous one.
    finger(*left)
    finger((44, 50), (68, 51))
    finger(*right, erase_during=True)
    blank()
    finger(*right)
    finger(*left)
    check()
    finger((66, 52), (57, 49), (46, 53))
    check(won=True)
    assert page.inner_text('#abc-again') == 'Again'
    erase.tap()
    start += 3
    blank()
    touch.detach()


def run(browser):
    page, errors = farm['household'](browser, 10, 0)
    page.context.set_offline(True)
    for app in ('btsHouse', 'abcHouse'):
        for age in (3, 4):
            page.evaluate('app=>ABCHouse.open(app)', app)
            exercise(page, app, age)
            page.evaluate('ABCHouse.close()')
            assert not errors, errors
            print('PASS', app, age, 'ㅐ crossbar, scribbles, Erase, Undo and Again')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
