"""Seoul shares the BTS House score, with optional on-device songs."""
from functools import partial
from http.server import ThreadingHTTPServer
import os
from pathlib import Path
import runpy
from threading import Thread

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

    ev('''() => {
      delete AncestralNative.hasBtsSoundtrack;
      window.grantReads=0;
      AncestralNative.appPermissions=()=>{grantReads++;return '{"music":"denied"}'};
      AncestralNative.requestAppPermission=()=>{throw Error('Unexpected music permission request')};
    }''')
    watch()
    expect(menu.locator('option')).to_have_count(6)
    expect(menu.locator('option:checked')).to_have_text('IDOL')
    wait("song.currentSrc.endsWith('/bts-score/2.mp3') && song.currentTime>0 && !song.paused")
    assert requests[0] == '2.mp3'
    p.tap('[data-concert=play]')
    wait('song.paused')
    p.tap('[data-concert=play]')
    wait('!song.paused')
    ev('song.currentTime=song.duration-.08')
    wait("song.currentSrc.endsWith('/bts-score/3.mp3') && song.currentTime>0")
    for i in [4, 5, 0, 1]:
        menu.select_option(str(i))
        wait(f"song.currentSrc.endsWith('/bts-score/{i}.mp3') && song.currentTime>0")
    assert ev('grantReads===0')
    assert set(requests)=={str(i)+'.mp3' for i in range(6)}
    leave()

    p.route('**/bts-score/*.mp3',lambda route:route.abort())
    watch()
    expect(p.locator('.seoul-music [role=status]')).to_contain_text('Music unavailable')
    expect(menu.locator('option')).to_have_count(6)
    expect(p.locator('[data-concert=play]')).to_have_text('Pause')
    assert ev('grantReads===0')
    p.unroute('**/bts-score/*.mp3')
    menu.select_option(label='IDOL')
    wait("song.currentSrc.endsWith('/bts-score/2.mp3') && song.currentTime>0")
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
    expect(menu.locator('option')).to_have_count(6)
    expect(menu.locator('option:checked')).to_have_text('IDOL')
    leave()
    ev('FarmLife.start({profile:owner})')
    watch()
    expect(menu.locator('option')).to_have_count(8)
    expect(menu.locator('option:checked')).to_have_text('IDOL')
    menu.select_option(label='second')
    wait("song.currentSrc.startsWith('blob:') && song.currentTime>0")
    menu.select_option(label='Remove this song')
    expect(add).to_be_enabled()
    expect(menu.locator('option:checked')).to_have_text('test-beep')
    menu.select_option(label='Remove this song')
    expect(add).to_be_enabled()
    expect(menu.locator('option')).to_have_count(6)
    wait("song.currentSrc.endsWith('/bts-score/2.mp3') && song.currentTime>0")
    ev('handleBack()')
    wait("song.paused && !song.hasAttribute('src')")
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    assets = tests.parent / 'app/src/main/assets'
    handler = partial(fixture['Assets'], directory=str(assets))
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        server.requests = []
        Thread(target=server.serve_forever, daemon=True).start()
        household.__globals__['URL'] = f'http://127.0.0.1:{server.server_port}/index.html'
        try:
            with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
                run(browser, server.requests)
        finally:
            server.shutdown()
    print('PASS Seoul six tracks, pause, advance, offline recovery, imports, removal, profile isolation and exit')
