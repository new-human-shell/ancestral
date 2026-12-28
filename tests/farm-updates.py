"""Apply a real waiting worker, reject a partial rollout and exercise both native prompts."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import runpy
import tempfile
import threading
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
build = runpy.run_path(str(ROOT / 'ios-web/build.py'))['build']


class Host(SimpleHTTPRequestHandler):
    def copyfile(self,*args):
        try:
            super().copyfile(*args)
        except (ConnectionResetError,BrokenPipeError):
            pass  # A failed integrity check cancels the other requests.

    def log_message(self, *args):
        pass


def web(browser, directory):
    root = directory / 'yhwh/ios/ancestral'
    build(root)
    worker = root / 'sw.js'
    release = worker.read_text()
    worker.write_text(release.replace("const cacheName = prefix + '", "const cacheName = prefix + 'old-"))
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(Host, directory=str(directory)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    page = browser.new_page(viewport={'width':390,'height':844})
    errors = []
    page.on('pageerror',lambda err:errors.append(str(err)))
    try:
        page.goto(f'http://127.0.0.1:{server.server_port}/yhwh/ios/ancestral/')
        page.evaluate('navigator.serviceWorker.ready')
        page.wait_for_function('!!navigator.serviceWorker.controller')
        page.locator('[data-player=jason]').click()
        page.evaluate("FarmTowns.walk('seattle');FarmLife.set('update-test',23)")
        # Publish the manifest while a style is still missing its expected hash.
        css = root / 'homestead.css'
        original = css.read_bytes()
        css.write_bytes(b'/* incomplete */')
        worker.write_text(release)
        page.evaluate('FarmUpdates.open()')
        expect(page.locator('#modal [role=status]')).to_contain_text('Couldn’t verify', timeout=18000)
        assert page.evaluate('FarmLife.get("update-test")') == 23
        assert not page.evaluate('navigator.serviceWorker.ready.then(reg=>!!reg.waiting)')
        css.write_bytes(original)
        page.locator('[data-choice=check-update]').click()
        expect(page.locator('[data-choice=apply-update]')).to_be_visible(timeout=18000)
        assert page.evaluate('navigator.serviceWorker.ready.then(reg=>!!reg.waiting)')
        with page.expect_navigation(timeout=12000):
            page.locator('[data-choice=apply-update]').click()
        assert page.evaluate('FarmLife.get("update-test")') == 23
        assert page.evaluate('[FarmTowns.key,FarmGame.inspect().area]')==['seattle','crossroads']
        page.context.set_offline(True)
        page.reload()
        assert page.evaluate('FarmLife.get("update-test")') == 23
        assert not errors, errors
    finally:
        page.close()
        server.shutdown()


def native(browser, ios):
    page = browser.new_page()
    errors = []
    page.on('pageerror',lambda err: errors.append(str(err)))
    base = 'window.traces=[];'
    if ios:
        base += """window.AncestralNative={platform:'ios',load:()=>'',save:()=>true};
        window.webkit={messageHandlers:{homestead:{postMessage({op,args}){
          if(op==='release')traces.push(args[0]);
        }}}};"""
    else:
        base += """window.AncestralUpdates={check:allow=>traces.push(allow?'metered':'check'),install:()=>traces.push('install')};"""
    page.add_init_script(base)
    page.goto((ROOT/'app/src/main/assets/index.html').as_uri())
    page.evaluate('FarmUpdates.open()')
    assert page.evaluate('traces') == ['check']
    if ios:
        page.evaluate("FarmUpdates.reply('ipa','1.0.0','1.0.1')")
        page.locator('[data-choice=save-ipa]').click()
        assert page.evaluate('traces') == ['check','download']
    else:
        page.evaluate("FarmUpdates.reply('metered','1.0.0','1.0.1')")
        page.locator('[data-choice=download-update]').click()
        page.evaluate("FarmUpdates.reply('ready','1.0.0','1.0.1')")
        assert page.evaluate('traces') == ['check','metered']
        page.locator('[data-choice=install-update]').click()
        assert page.evaluate('traces') == ['check','metered','install']
    assert not errors, errors
    page.close()


if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            web(browser,Path(tmp))
            native(browser,False)
            native(browser,True)
    print("PASS partial rollout rejection, in-session refresh, offline saves and native handoff prompts")
