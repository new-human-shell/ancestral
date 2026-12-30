"""Exercise local TV music, legacy recording slots and cleanup offline."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

# Never strand a recording a player attached to an older cartridge.
TRACKS = {
    'chrono': ('wR91d9itVZ4', '_4RVVLK12MA', 'q7229hdxcSM'),
    'mana': ('xgM9f0CSFe8',),
    'earth': ('aooHvXEx0EI',),
    'iv': ('TQxKzwNbNP8',),
    'vi': ('GNhaltYk2qQ',),
    'vii': ('IYMTzLxGv3M',),
    'viii': ('D78wdfgAfOw',),
    'v': ('jH-Pddk-_4w',),
    'ix': ('_xNYDJUndMA',),
    'x': ('qdJFnBwIAWs',),
}


def run(browser):
    p, errors = farm['household'](browser, 14, 30, vacation=True)
    p.context.set_offline(True)
    p.set_default_timeout(8000)
    p.clock.resume()
    ev = p.evaluate
    ev("""() => {
        window.remote = [];
        const record = () => remote.push('external player');
        window.AncestralGPT = {playRecord:record, openRecord:record, recordFrame:record, stopRecord:record};
        FarmRecords.play = record;
        FarmGame.visitPlace('neighbor-jarrod-up');
        FarmJarrodGames.show();
    }""")
    menu = p.locator('#modal select[data-tracks]')
    audio = p.locator('#modal audio')
    upload = p.locator('.jtv-library [data-file]')
    remove = p.locator('.jtv-library [data-remove]')
    beep = runpy.run_path(str(Path(__file__).with_name('farm-jarrod-audio.py')))['beep']

    def tap(key):
        p.locator('#modal [data-choice=' + key + ']').tap()
        assert not errors, errors

    def wait(js):
        for _ in range(100):
            if ev(js):
                return
            p.wait_for_timeout(50)
        raise AssertionError((js, errors, p.locator('#modal').inner_text()))

    def bundled(track):
        wait("modal.querySelector('audio')?.currentTime > 0")
        assert audio.count() == 1 and audio.is_hidden()
        assert audio.get_attribute('src') == 'six-music/' + track + '.opus'
        assert audio.evaluate('a=>a.loop && !a.paused && !a.muted && a.volume > 0')

    def watch(game):
        tap('case-' + game)
        assert not audio.count()
        tap('insert' if p.locator('#modal [data-choice=insert]').count() else 'watch')
        assert not p.locator('#modal iframe, #modal video, #modal .mix-stage').count()
        assert 'YouTube' not in p.locator('#modal').inner_text()

    def upload_and_revisit(slot):
        with p.expect_file_chooser() as picker:
            upload.tap()
        picker.value.set_files(beep())
        wait("modal.querySelector('[data-tracks]').value.startsWith('file-')")
        assert menu.input_value() == 'file-' + slot
        tap('music')
        wait("modal.querySelector('audio')?.currentTime > 0")
        assert audio.get_attribute('src').startswith('blob:')
        tap('shelf')
        tap('watch')
        wait("modal.querySelector('audio')?.currentTime > 0")
        assert menu.input_value() == 'file-' + slot
        remove.tap()
        upload.tap()  # Cancel
        assert menu.input_value() == 'file-' + slot
        remove.tap()
        remove.tap()
        assert remove.is_hidden()

    watch('chrono')
    slots = TRACKS['chrono']
    assert menu.locator('option').evaluate_all('opts => opts.map(o => o.value)') == [*slots, 'score']
    bundled('main')
    for size in ((320, 568), (568, 320), (390, 844)):
        p.set_viewport_size(dict(width=size[0], height=size[1]))
        box = menu.bounding_box()
        assert 0 <= box['x'] < box['x'] + box['width'] <= size[0]
    for slot, track in zip(slots[1:], ('lucca', 'frog')):
        ev("window.previous = modal.querySelector('audio')")
        menu.select_option(slot)
        bundled(track)
        assert ev('previous.paused && !previous.isConnected && !previous.hasAttribute("src")')
    tap('music')
    assert not audio.count()
    tap('music')
    bundled('frog')
    tap('shelf')
    tap('watch')
    bundled('frog')
    upload_and_revisit(slots[-1])
    assert menu.input_value() == slots[-1]
    tap('music')
    bundled('frog')
    ev("window.previous = modal.querySelector('audio');closeModal()")
    wait('previous.paused && !previous.isConnected && !previous.hasAttribute("src")')
    ev('FarmJarrodGames.show()')

    for game, ids in TRACKS.items():
        if game == 'chrono':
            continue
        # A preference for a retired stream must now play the local score.
        ev("([id,k])=>FarmLife.set('jarrodMusic.'+id,k)", [game,ids[0]])
        watch(game)
        assert menu.input_value() == 'score' and not audio.count()
        assert ev("FarmHomeMusic.playing(modal.querySelector('.little-life'))")
        assert upload.is_visible()
        if game == 'vii':
            upload_and_revisit(ids[0])
            assert menu.input_value() == 'score'
        tap('shelf')

    # A WebView that cannot decode Opus gets the cartridge score.
    ev("""() => {
        const original = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = function() {
            if (this.src.endsWith('.opus')) return Promise.reject(new DOMException('', 'NotSupportedError'));
            return original.call(this);
        };
    }""")
    watch('chrono')
    wait("modal.querySelector('[data-tracks]').value === 'score'")
    assert ev("FarmHomeMusic.playing(modal.querySelector('.little-life'))")
    assert not ev('remote') and not errors, errors
    p.context.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS bundled TV music, offline scores, recording migration and cleanup')
