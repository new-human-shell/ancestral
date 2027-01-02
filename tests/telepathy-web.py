"""Play Telepathy offline from its own Home Screen icon, without an Ancestral account."""
import functools
import json
import os
import runpy
import tempfile
import threading
from http.server import ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
import farm

web = runpy.run_path(str(Path(__file__).with_name('ios-web.py')))


def run():
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        root = Path(tmp) / 'yhwh/ios/ancestral'
        web['webbuild'].build(root)
        game = root / 'telepathy'
        manifest = json.loads((game/'manifest.webmanifest').read_text())
        assert manifest['name'] == 'Telepathy' and manifest['display'] == 'standalone'
        assert manifest['start_url'] == manifest['scope'] == './'
        assert manifest['id'] == '/yhwh/ios/ancestral/telepathy/'
        assert {i['sizes'] for i in manifest['icons']} == {'192x192', '512x512'}
        assert 'telepathy/' not in (root/'sw.js').read_text()
        assert (game/'farm-telepathy.js').read_bytes() == (root/'farm-telepathy.js').read_bytes()
        assert 'homestead.js' not in (game/'sw.js').read_text()

        with ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(web['Host'], directory=tmp)) as server:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            base = f'http://127.0.0.1:{server.server_port}/yhwh/ios/ancestral/'
            url = base + 'telepathy/'
            errors = []
            with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
                page = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.set_default_timeout(10000)
                page.goto(url)
                assert page.locator('main a').evaluate('a=>a.href') == base + '?play=telepathy'
                cdp = page.context.new_cdp_session(page)
                actual = cdp.send('Page.getAppManifest')['manifest']
                assert actual['id'] == actual['scope'] == actual['startUrl'] == url
                assert page.evaluate('''async () => {
                    const sw=navigator.serviceWorker;
                    return Promise.race([sw.ready.then(r=>r.scope), new Promise(resolve=>setTimeout(()=>resolve(''),10000))]);
                }''') == url
                caches = page.evaluate('caches.keys()')
                assert len(caches) == 1 and caches[0].startswith('telepathy:')
                assert not cdp.send('Page.getInstallabilityErrors')['installabilityErrors']
                page.context.set_offline(True)
                page.reload()
                page.tap('main summary')
                page.fill('#clue', 'After the show')
                page.tap('#play')
                dialog = page.locator('#telepathy-reader')
                expect(dialog).to_contain_text('After the show')
                page.tap('.tp-pin[data-place="1"]')
                page.fill('#tp-reason', 'Dinner')
                page.tap('[data-tp=lock]')
                expect(dialog).not_to_contain_text('Dinner')
                page.tap('[data-tp=take]')
                page.tap('.tp-places [data-place="1"]')
                page.tap('[data-tp=lock]')
                expect(dialog).to_contain_text('Dinner')
                expect(dialog).to_contain_text('1 / 1 matches')
                page.tap('[data-tp=next]')
                page.tap('[data-tp=end]')
                page.tap('[data-tp=leave]')
                expect(dialog).to_have_count(0)
                page.context.set_offline(False)
                page.tap('#play')
                expect(dialog).to_be_visible()
                assert page.evaluate('localStorage.length') == 0
                page.close()

                # Two phones use the existing family sign-in and player identity.
                # Opening the physical app should never pin a virtual app.
                page = browser.new_page(service_workers='block')
                page.on('pageerror', lambda e: errors.append(str(e)))
                page.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
                page.goto(url)
                page.click('main a')
                expect(page.get_by_label('Email or phone', exact=True)).to_be_visible()
                assert page.url == base + '?play=telepathy'
                expect(page.locator('#telepathy-reader')).to_have_count(0)
                # Reload with the accepted local fixture used by the web app tests.
                page.evaluate("""config => {
                    localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
                    localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
                    AncestralNative.save(JSON.stringify(config));
                }""", farm.FAMILY)
                page.reload()
                expect(page.locator('#telepathy-reader[open]')).to_be_visible()
                assert page.url == base and not page.evaluate('FarmTelepathy.installed()')
                page.reload()
                expect(page.locator('#farm-canvas')).to_be_visible()
                expect(page.locator('#telepathy-reader')).to_have_count(0)
                assert not errors, errors
            server.shutdown()
    print('PASS standalone Telepathy manifest, scoped worker, offline two-player game and handoff')


if __name__ == '__main__':
    run()
