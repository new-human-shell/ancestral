"""Build every block puzzle offline with a finger, taps or a keyboard."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()


def run(browser):
    p = browser.new_page(viewport={'width': 320, 'height': 568}, is_mobile=True, has_touch=True)
    p.set_default_timeout(120000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));""")
    p.context.set_offline(True)
    p.goto(URL)
    p.tap('[data-tablet=luna]')
    p.tap('[data-choice=luna-play]')
    p.tap('#abc-shortcut')
    p.tap('[data-visit=build]')
    touch = p.context.new_cdp_session(p)
    blocks = p.locator('.abc-bin button')
    slots = p.locator('.abc-mat button')
    finish = p.locator('[data-game=build] .abc-finish button')

    def snapshot(name):
        if 'SNAPS' in os.environ:
            folder = Path(os.environ['SNAPS'])
            folder.mkdir(parents=True, exist_ok=True)
            p.screenshot(path=folder / ('build-' + name + '.png'))

    def tickets():
        return int(p.inner_text('#abc-total'))

    def layout(w, h):
        p.set_viewport_size({'width': w, 'height': h})
        clipped = p.evaluate("""() => [...document.querySelectorAll(
          '[data-game=build] button,.abc-postcard,.abc-finish span')].flatMap(b=>{
            const r=b.getBoundingClientRect();
            return r.width && (r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1||
              b.clientHeight+2<b.scrollHeight||b.clientWidth+2<b.scrollWidth||
              (b.tagName==='BUTTON'&&(r.width<44||r.height<40)))
              ? [[b.getAttribute('aria-label')||b.innerText,r]]:[];
        })""")
        assert not clipped, (p.viewport_size, clipped)

    def drag(i, j, cancel=False, snap=False):
        def event(kind, x, y):
            points = [] if kind in ('touchEnd', 'touchCancel') else [{'x': x, 'y': y}]
            touch.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': points})

        def center(el):
            box = el.bounding_box()
            return box['x'] + box['width'] / 2, box['y'] + box['height'] / 2

        a, b = center(blocks.nth(i))
        x, y = center(slots.nth(j))
        if snap:
            x = slots.nth(j).bounding_box()['x'] - 8
        event('touchStart', a, b)
        event('touchMove', (a + x) / 2, (b + y) / 2)
        event('touchMove', x, y)
        assert p.locator('.abc-floating').is_visible()
        if snap:
            # Chromium can dispatch the final move on the next frame.
            # Check for the preview before lifting the finger.
            p.locator('.abc-snap').wait_for(state='visible', timeout=2000)
        event('touchCancel' if cancel else 'touchEnd', x, y)
        assert not p.locator('.abc-floating').count()

    three = [('Boat', 4), ('House', 4), ('Truck', 5), ('Rocket', 5), ('Yay Yay Yay House', 6),
             ('Castle', 4), ('Car', 4), ('Barn', 5), ('Mark and Susie’s House', 6), ('Train', 6)]
    for n, (name, count) in enumerate(three):
        assert p.inner_text('.abc-postcard span') == name
        assert p.locator('.abc-postcard canvas').is_visible()
        assert slots.count() == blocks.count() == count
        for w, h in [(320, 568), (568, 320), (1024, 675), (390, 844)]:
            layout(w, h)
            if w in (320, 568):
                snapshot(name + '-' + str(w))
        layout(*((568, 320) if n % 2 else (320, 568)))
        if n == 0:
            slots.first.tap()
            assert not p.locator('.abc-mat :disabled').count()
            drag(1, 1, cancel=True)
            drag(1, 2)
            assert blocks.nth(1).is_enabled() and tickets() == 0
            drag(2, 2, snap=True)
            assert slots.nth(2).is_disabled()
            p.tap('[data-room=count]')
            p.tap('[data-room=build]')
            assert blocks.nth(2).is_disabled()
            blocks.nth(1).tap()
            slots.first.tap()
            assert slots.first.is_enabled() and slots.nth(1).is_enabled()
            slots.nth(1).tap()
            assert slots.nth(1).is_disabled() and tickets() == 0
            drag(0, 0)
            assert tickets() == 0 and blocks.nth(3).get_attribute('aria-label') == 'Pink pig'
            drag(3, 3)
        elif n == 1:
            p.emulate_media(reduced_motion='reduce')
            blocks.first.focus()
            for i in range(count):
                p.keyboard.press('Space')
                assert slots.nth(i).evaluate('e=>e===document.activeElement')
                p.keyboard.press('Enter')
                assert slots.nth(i).is_disabled()
            assert finish.evaluate('e=>e===document.activeElement')
        elif n == 2:
            # Both wheels are interchangeable.
            for i, j in [(4, 1), (1, 4), (2, 2), (3, 3), (0, 0)]:
                blocks.nth(i).tap()
                slots.nth(j).tap()
                assert blocks.nth(i).is_disabled() and slots.nth(j).is_disabled()
        else:
            if n == 4:
                p.tap('#abc-helper')
                p.tap('[data-family=turns]')
                p.tap('#abc-helper')
                p.tap('[data-family=hint]')
                assert p.locator('.abc-bin [aria-pressed=true]').count() == 1
                assert p.locator('.abc-fit').count() == 1
                slots.nth(1).tap()
                assert p.locator('#abc-helper.af-child').count() == 1 and tickets() == 12
            for i in reversed(range(count)):
                drag(i, i)
                if n == 4:
                    assert p.locator('#abc-helper.af-child').count() == 1-(i%2)
        assert p.locator('.abc-mat button:disabled').count() == count
        assert p.locator('.abc-bin button:disabled').count() == count
        assert p.locator('.abc-filled').count() == count
        assert p.locator('[data-game=build].abc-happy').is_visible()
        blocks.first.evaluate('e=>e.click()')
        assert tickets() == (n + 1) * 3
        snapshot(name + '-complete')
        if n == 2:
            p.tap('#abc-exit')
            assert p.locator('[data-game=count]').is_visible()
            p.tap('#abc-exit')
            assert p.locator('[data-game=build].abc-happy').is_visible()
            p.tap('#abc-exit')
            p.tap('#abc-exit')
            p.tap('#abc-shortcut')
            p.tap('[data-visit=build]')
        else:
            finish.tap()
    assert p.inner_text('.abc-postcard span') == 'Boat'
    assert tickets() == 30
    blocks.first.tap()
    assert not p.locator('.abc-fit').count()
    slots.nth(1).tap()
    assert p.locator('.abc-fit').count() == 1 and tickets() == 30
    finish.tap()
    assert p.inner_text('.abc-postcard span') == 'House'
    assert tickets() == 30 and not errors, errors

    # A child can browse without losing the current project, even after
    # choosing a different project by mistake and going back with Undo.
    blocks.nth(1).tap()
    slots.nth(1).tap()
    p.tap('.abc-postcard')
    assert set(p.locator('[data-model]').evaluate_all('bs=>bs.map(b=>b.dataset.model)')) == dict(three).keys()
    for size in [(390, 844), (568, 320), (320, 568)]:
        layout(*size)
    p.tap('[aria-label="Back to my model"]')
    assert slots.nth(1).is_disabled()
    p.tap('.abc-postcard')
    p.tap('[data-model="Barn"]')
    assert p.inner_text('.abc-postcard span') == 'Barn'
    p.tap('[data-game=build] .ad-undo')
    assert slots.nth(1).is_disabled() and p.inner_text('.abc-postcard span') == 'House'
    assert tickets() == 30
    p.tap('#abc-exit')
    p.tap('#abc-ages [data-age="4"]')
    p.tap('[data-visit=build]')
    for i, name in enumerate(['Barn', 'Car', 'Yay Yay Yay House', 'Mark and Susie’s House', 'Boat', 'Castle']):
        p.tap('.abc-postcard')
        p.tap(f'[data-model="{name}"]')
        assert p.inner_text('.abc-postcard span') == name
        assert slots.count() == blocks.count() > dict(three)[name]
        for size in [(320, 568), (568, 320), (390, 844)]:
            layout(*size)
        for j in range(blocks.count()):
            blocks.nth(j).tap()
            assert not p.locator('.abc-fit').count()
            slots.nth(j).tap()
        assert tickets() == 3*(i+1)
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
            print('PASS offline ABC block puzzles, touch drag, tap, keyboard, rotation and saved rewards')
