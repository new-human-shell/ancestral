"""Drive the same web export with a laptop, a Linux touchscreen and a phone."""
import functools
import os
from pathlib import Path
import runpy
import tempfile
import threading
from http.server import ThreadingHTTPServer

from playwright.sync_api import expect, sync_playwright
import farm

web = runpy.run_path(str(Path(__file__).with_name('ios-web.py')))


def open_game(browser, url, errors, **options):
    page = browser.new_page(service_workers='block', **options)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(8000)
    page.route('**/*', lambda route: route.continue_() if route.request.url.startswith(url) else route.abort())
    page.goto(url)
    field = page.get_by_label('Email or phone', exact=True)
    expect(field).to_be_visible()
    field.press_sequentially('wasd.pmi')
    expect(field).to_have_value('wasd.pmi')
    # Same local host and accepted test player as the Home Screen regression.
    page.evaluate("""config => {
        localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
        AncestralNative.save(JSON.stringify(config));
    }""", farm.FAMILY)
    page.reload()
    expect(page.locator('#farm-canvas')).to_be_visible()
    return page


def desktop(page):
    press = page.keyboard.press
    deck, canvas = page.locator('.farm-deck'), page.locator('#farm-canvas')
    expect(deck).to_be_hidden()
    assert canvas.bounding_box()['height'] >= 700
    assert canvas.bounding_box()['width'] >= 1366
    press('p')
    apps = page.locator('.pocket-dock button')
    expect(apps.first).to_be_focused()
    press('ArrowRight')
    expect(apps.nth(1)).to_be_focused()
    press('ArrowDown')
    assert page.evaluate("document.activeElement.dataset.app && document.activeElement!==document.querySelector('.pocket-dock').children[1]")
    press('Escape')
    expect(canvas).to_be_focused()
    page.mouse.click(590, 320, button='right')
    expect(page.locator('.pocket-main')).to_be_visible()
    press('Escape')
    press('1')
    assert page.evaluate('FarmYard.selected') == 'axe'
    press(']')
    assert page.evaluate('FarmYard.selected') == 'pick'
    page.mouse.wheel(0, -150)
    page.wait_for_function('FarmGame.zoom > 1')
    assert page.evaluate('FarmYard.selected') == 'pick'
    press('0')
    press('0')
    assert page.evaluate('[FarmGame.zoom,FarmYard.selected]') == [1, 'pick']
    press('h')
    assert page.evaluate('FarmYard.selected') == 'hoe'
    press('i')
    expect(page.locator('#kit-panel')).to_be_visible()
    press('Escape')
    press('?')
    page.check('#desktop-pad')
    press('Escape')
    expect(deck).to_be_visible()
    page.click('#desktop-keys')
    page.uncheck('#desktop-pad')
    press('Escape')
    expect(deck).to_be_hidden()
    page.click('[data-tool=can]')
    expect(canvas).to_be_focused()
    press('e')
    page.wait_for_function("FarmGame.inspect().scene==='inside'")
    press('Escape')
    page.wait_for_function("FarmGame.inspect().scene==='outside'")
    x = page.evaluate('FarmGame.inspect().player.x')
    press('d')
    page.wait_for_function('x=>FarmGame.inspect().player.x>x', arg=x)
    # Resizing must not recreate the world or leave an invisible controller.
    for width, height in [(640,400),(1440,900),(1920,1080)]:
        page.set_viewport_size({'width':width,'height':height})
        expect(deck).to_be_hidden()
        assert page.evaluate("""() => {
            const rect = s=>document.querySelector(s).getBoundingClientRect();
            const belt=rect('.yard-belt');
            return rect('#desktop-act').right <= belt.left && rect('#desktop-use').left >= belt.right &&
                rect('.farm-head').bottom <= 65 && rect('.farm-stage').bottom === innerHeight;
        }""")
    assert page.evaluate('FarmYard.selected') == 'can'
    page.set_viewport_size({'width':390,'height':844})
    expect(deck).to_be_visible()
    page.set_viewport_size({'width':1366,'height':768})
    expect(deck).to_be_hidden()
    assert page.locator('#desktop-keys').count() == 1
    page.close()


def run():
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        web['webbuild'].build(Path(tmp)/'yhwh/ios/ancestral')
        host = functools.partial(web['Host'], directory=tmp)
        server = ThreadingHTTPServer(('127.0.0.1',0),host)
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url = f'http://127.0.0.1:{server.server_port}/yhwh/ios/ancestral/'
        errors = []
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            desktop(open_game(browser,url,errors,viewport={'width':1366,'height':768}))
            # A wide touchscreen gets the gamepad in mobile Safari, and the
            # keyboard interface in the installed Linux host.
            for linux in (False,True):
                options = {'user_agent':'AncestralLinux/test'} if linux else {}
                page = open_game(browser,url,errors,is_mobile=True,has_touch=True,
                                 viewport={'width':1024,'height':760},**options)
                assert page.locator('.farm-deck').is_visible() is not linux
                if not linux:
                    page.tap('#farm-telephone')
                    expect(page.locator('.pocket-main')).to_be_visible()
                page.close()
        server.shutdown()
        assert not errors,errors
    print('PASS desktop viewport, keyboard, wheel, pointer, phone, hybrid controls and mobile fallback')


if __name__=='__main__':
    run()
