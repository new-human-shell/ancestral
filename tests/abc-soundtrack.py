"""Exercise instant playback and score recovery without needing a picker or network."""
import os
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
import runpy
from playwright.sync_api import expect, sync_playwright

tests = Path(__file__).parent
household = runpy.run_path(str(tests / 'farm-day.py'))['household']
beep = runpy.run_path(str(tests / 'farm-jarrod-audio.py'))['beep']


def run(browser, server):
    p, errors = household(browser, 10, 0)
    p.set_default_timeout(8000)
    p.set_default_navigation_timeout(60000)
    p.clock.resume()
    ev = p.evaluate

    def wait(condition):
        for _ in range(120):
            if ev(condition):
                return
            p.wait_for_timeout(50)
        raise AssertionError((condition, errors))

    directory = os.getenv('BTS_SCORE_DIR')
    requests = server.requests
    ev("""() => {
       delete AncestralNative.hasBtsSoundtrack;
       AncestralNative.appPermissions=()=>{throw Error('BTS should never request a media grant')};
       localStorage.setItem('angry-bts.songs.'+FarmLife.keyFor(FarmLife.profile,FarmLife.visiting),'1');
    }""")

    def enter():
        ev("ABCHouse.open('btsHouse')")
        expect(p.locator('[data-abc-page="1"]')).to_have_text('Kids')
        expect(p.locator('[data-visit=sudoku]')).to_be_hidden()
        expect(p.locator('[data-visit=cats]')).to_be_visible()
        expect(p.locator('[data-visit=angry]')).to_be_visible()
        ev("window.song=document.querySelector('#abc-house > audio')")
        expect(p.locator('#abc-bts-music')).to_be_visible()
        p.get_by_role('button', name='Adults').tap()
        p.tap('[data-visit=sudoku]')
        expect(p.locator('#abc-sudoku [data-cell]')).to_have_count(81)
        expect(p.locator('#abc-sudoku [data-color]')).to_have_count(9)
        p.tap('#abc-sudoku [data-bts-music]')
        assert ev("song.paused")
        p.tap('#abc-sudoku [data-bts-music]')
        assert ev("handleBack()")
        expect(p.locator('[data-abc-page="2"]')).to_have_attribute('aria-pressed', 'true')
        p.tap('[data-visit=angry]')
        assert ev("document.querySelector('#abc-house > audio')===song")
        expect(p.locator('#abc-house audio')).to_have_count(1)

    # No music request while in another city. Arrival quietly preloads IDOL.
    assert not requests
    ev("FarmTowns.report('seoul-river')")
    for _ in range(100):
        if requests:
            break
        p.wait_for_timeout(30)
    assert requests and requests[0]=='2.mp3'
    enter()
    wait('song.currentTime>0&&!song.paused')
    wait('song.currentSrc.endsWith("/2.mp3")')
    p.tap('[data-ab=music]')
    titles = ['Butter', 'Dynamite', 'IDOL', 'Boy With Luv', 'Blood Sweat & Tears', 'Permission to Dance']
    expect(p.locator('[data-track]')).to_have_count(6)
    expect(p.locator('.ab-music input,[data-find],[data-pick],[data-clear]')).to_have_count(0)
    status = p.locator('.ab-music [role=status]')
    expect(status).to_contain_text('IDOL')
    assert ev('song.volume>0 && song.volume<1 && !JSON.stringify(FarmLife.copy()).includes("bts-score/")')
    p.tap('[data-ab=close]')
    ev('window.first=song.src')
    p.tap('[data-ab=reset]')
    p.tap('[data-ab=sound]')
    assert ev('song.paused && song.src===first')
    p.tap('[data-ab=sound]')
    wait('!song.paused && song.src===first')
    ev("window.dispatchEvent(new Event('pagehide'))")
    assert ev('song.paused')
    ev("window.dispatchEvent(new Event('pageshow'))")
    wait('!song.paused')
    p.tap('[data-ab=music]')
    ev('song.currentTime=song.duration-.08')
    expect(status).to_contain_text('Boy With Luv')
    for i in [3,4,5,0,1,2]:
        if i!=3:
            p.tap('[data-skip]')
        expect(status).to_contain_text(titles[i])
        wait(f'song.currentSrc.endsWith("/{i}.mp3") && song.currentTime>0 && !song.paused')
        if directory:
            assert ev('song.duration')>150
            print('PASS trimmed playback',titles[i],ev('song.duration'))
    assert set(requests)=={str(i)+'.mp3' for i in range(6)}
    p.tap('[data-play]')
    assert ev('song.paused')
    p.tap('[data-play]')
    wait('!song.paused')
    p.tap('[data-ab=close]')
    p.tap('[data-ab=back]')
    assert ev("!song.paused && song.isConnected")
    p.tap('#abc-bts-music')
    assert ev("song.paused")
    ev('ABCHouse.close()')
    assert ev("song.paused && !song.isConnected && !song.hasAttribute('src')")
    p.reload()
    ev("ABCHouse.open('btsHouse')")
    expect(p.locator('#abc-bts-music')).to_have_attribute('aria-pressed','false')
    p.tap('[data-visit=angry]')
    p.tap('[data-ab=music]')
    expect(status).to_contain_text('Paused')
    p.tap('[data-play]')
    wait("document.querySelector('#abc-house > audio').currentTime>0")
    ev("ABCHouse.close(); ABCHouse.open('abcHouse')")
    expect(p.locator('#abc-bts-music')).to_be_hidden()
    expect(p.locator('#abc-house > audio')).to_have_count(0)
    # All servers unavailable. The game still opens and can retry in place.
    ev("ABCHouse.close()")
    p.route('**/bts-score/*.mp3',lambda r:r.abort())
    ev("ABCHouse.open('btsHouse')")
    p.tap('[data-visit=angry]')
    p.tap('[data-ab=music]')
    expect(status).to_contain_text('Try again')
    expect(p.locator('.ab-music input,[data-find],[data-pick]')).to_have_count(0)
    p.unroute('**/bts-score/*.mp3')
    p.tap('[data-play]')
    wait("document.querySelector('#abc-house > audio').currentTime>0")
    assert not errors, errors
    p.close()


class Assets(SimpleHTTPRequestHandler):
    # Serve an offline fixture in CI or the original tracks for a release
    # rehearsal. Range support lets the browser seek to the end of a song.
    def do_GET(self):
        song = re.fullmatch(r'/bts-score/([0-5]\.mp3)', self.path)
        if not song:
            return super().do_GET()
        name = song[1]
        self.server.requests.append(name)
        directory = os.getenv('BTS_SCORE_DIR')
        body = (Path(directory) / name).read_bytes() if directory else beep()['buffer']
        span = re.fullmatch(r'bytes=(\d+)-(\d*)', self.headers.get('Range', ''))
        if span:
            start = int(span[1])
            end = min(int(span[2] or len(body)-1), len(body)-1)
            if start > end:
                return self.send_error(416)
            self.send_response(206)
            self.send_header('Content-Range', f'bytes {start}-{end}/{len(body)}')
            body = body[start:end+1]
        else:
            self.send_response(200)
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Type', 'audio/mpeg' if directory else 'audio/wav')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        try:
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass  # The player skipped a song while it was still loading.

    def log_message(self, *args):
        pass


if __name__ == '__main__':
    # Chromium handles file: audio internally, bypassing Playwright routes.
    assets = tests.resolve().parent / 'app/src/main/assets'
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(Assets, directory=str(assets))) as server:
        server.requests = []
        Thread(target=server.serve_forever, daemon=True).start()
        household.__globals__['URL'] = f'http://127.0.0.1:{server.server_port}/index.html'
        try:
            with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
                run(browser, server)
        finally:
            server.shutdown()
    print('PASS BTS tabs, Cat Sudoku, six automatic tracks, no picker, advance, loop, mute, reload, exit and connection recovery')
