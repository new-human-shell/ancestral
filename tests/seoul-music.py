"""The Seoul stage reads the offline APK or local audio, using only test beeps."""
from functools import partial
from http.server import ThreadingHTTPServer
import os
from pathlib import Path
import runpy
from threading import Thread
from unittest.mock import patch

from playwright.sync_api import expect, sync_playwright

tests = Path(__file__).resolve().parent
fixture = runpy.run_path(str(tests / 'abc-soundtrack.py'))
household, beep = fixture['household'], fixture['beep']


def run(browser, requests):
    p, errors = household(browser, 10, 0)
    p.clock.resume()
    p.set_default_timeout(8000)
    ev = p.evaluate
    menu = p.locator('.seoul-music select')
    add = p.locator('.seoul-music button')

    def wait(condition):
        for _ in range(120):
            if ev(condition):
                return
            p.wait_for_timeout(50)
        raise AssertionError((condition, errors))

    def watch():
        ev("FarmSeoul.use({id:'watch'}); window.song=document.querySelector('.seoul-music audio')")
        expect(add).to_be_enabled()

    def leave():
        p.tap('[data-concert=leave]')
        wait("song.paused && !song.hasAttribute('src')")

    ev("AncestralNative.hasBtsSoundtrack=()=>true")
    watch()
    expect(menu.locator('option')).to_have_count(6)
    wait("song.currentTime>0 && !song.paused")
    assert requests[0] == '0.mp3'
    p.tap('[data-concert=play]')
    wait('song.paused')
    p.tap('[data-concert=play]')
    wait('!song.paused')
    ev('song.currentTime=song.duration-.08')
    wait("song.currentSrc.endsWith('/1.mp3') && song.currentTime>0")
    leave()

    ev('''() => { AncestralNative.hasBtsSoundtrack=()=>false;
      AncestralNative.appPermissions=()=>'{"music":"allowed"}';
      AncestralNative.requestAppPermission=()=>{throw Error('Unexpected music permission request')}; }''')
    p.route('**/angry-bts/1.mp3',lambda route:route.fulfill(body=beep()['buffer'],content_type='audio/wav'))
    watch()
    wait("song.currentSrc.endsWith('/angry-bts/1.mp3') && song.currentTime>0")
    leave()
    p.unroute('**/angry-bts/1.mp3')
    watch()
    wait("!song.hasAttribute('src') && document.querySelector('.seoul-music select').hidden")
    leave()
    ev('''AncestralNative.appPermissions=()=>'{"music":"denied"}' ''')
    watch()
    expect(menu).to_be_hidden()
    with p.expect_file_chooser() as picker:
        add.tap()
    assert picker.value.is_multiple()
    assert picker.value.element.get_attribute('accept') == 'audio/*'
    picker.value.set_files([beep(), dict(beep(), name='second.wav')])
    expect(add).to_be_enabled()
    wait("song.currentSrc.startsWith('blob:') && song.currentTime>0")
    assert 'test-beep' not in ev("JSON.stringify(FarmLife.copy())")
    leave()

    ev("window.owner=FarmLife.profile; FarmLife.start({profile:{...owner,id:'other'}})")
    watch()
    expect(menu).to_be_hidden()
    leave()
    ev('FarmLife.start({profile:owner})')
    watch()
    expect(menu.locator('option:checked')).to_have_text('test-beep')
    menu.select_option(label='second')
    wait("song.currentSrc.startsWith('blob:') && song.currentTime>0")
    ev('handleBack()')
    wait("song.paused && !song.hasAttribute('src')")
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    assets = tests.parent / 'app/src/main/assets'
    handler = partial(fixture['Assets'], directory=str(assets))
    with patch.dict(os.environ, BTS_SCORE_DIR=''), ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        server.requests = []
        Thread(target=server.serve_forever, daemon=True).start()
        household.__globals__['URL'] = f'http://127.0.0.1:{server.server_port}/index.html'
        try:
            with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
                run(browser, server.requests)
        finally:
            server.shutdown()
    print('PASS Seoul offline playback, pause, advance, local imports, profile isolation and exit')
