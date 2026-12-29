"""Exercise Jarrod's TV and both player handoffs without fetching media."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

# Pin each game to its own recordings, in default playback order.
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
    p.set_default_timeout(5000)
    p.clock.resume()
    p.evaluate("""() => {
        window.recordLog = [];
        window.AncestralGPT = {
            playRecord: (id, start) => recordLog.push(['play', id, start]),
            stopRecord: () => recordLog.push(['stop']),
            openRecord: (id, start) => recordLog.push(['open', id, start]),
            recordFrame: (...args) => window.recordRect = args
        };
        FarmGame.visitPlace('neighbor-jarrod-up');
        FarmJarrodGames.show();
    }""")
    stage = p.locator('#modal .mix-stage')
    menu = p.locator('#modal select[data-tracks]')

    def tap(key):
        p.locator('#modal [data-choice=' + key + ']').tap()

    def expect(*events):
        actual = p.evaluate('recordLog.splice(0)')
        assert actual == list(events), (actual, events)
        assert not errors, errors

    def check_layout(width, height):
        p.set_viewport_size(dict(width=width, height=height))
        # A resize can move the slot one animation frame after layout.
        p.wait_for_function("""() => {
            const b = modal.querySelector('.mix-stage').getBoundingClientRect();
            return [b.left, b.top, b.width, b.height].every((v,i) =>
                Math.abs(recordRect[i] * (i % 2 ? innerHeight : innerWidth) - v) < 1);
        }""")
        assert stage.evaluate("""node => {
            const b = node.getBoundingClientRect();
            const m = modal.getBoundingClientRect();
            return b.width >= 200 && b.height >= 200 &&
                b.left >= Math.max(0, m.left) && b.top >= Math.max(0, m.top) &&
                b.right <= Math.min(innerWidth, m.right) && b.bottom <= Math.min(innerHeight, m.bottom) &&
                [b.left + 2, b.right - 2].every(x => [b.top + 2, b.bottom - 2].every(y =>
                    node.contains(document.elementFromPoint(x, y))));
        }"""), (width, height, stage.bounding_box())

    expect()
    seen = set()
    for game, ids in TRACKS.items():
        tap('case-' + game)
        expect()  # Opening a sleeve is silent.
        tap('insert' if p.locator('#modal [data-choice=insert]').count() else 'watch')
        expect(['play', ids[0], 0])
        assert stage.is_visible() and not stage.locator('iframe').count()
        assert menu.locator('option').evaluate_all('opts => opts.map(o => o.value)') == [*ids, 'score']
        assert menu.input_value() == ids[0]
        if game == 'chrono':
            for size in ((320, 568), (568, 320), (390, 844)):
                check_layout(*size)
            p.locator('#modal .mix-record a').tap()
            expect(['open', ids[0], 0])
        for track in ids[1:]:
            menu.select_option(track)
            expect(['stop'], ['play', track, 0])
            assert stage.is_visible()
        seen.update(ids)
        if game == 'chrono':
            tap('music')
            expect(['stop'])
            assert stage.is_hidden()
            tap('music')
            expect(['play', ids[-1], 0])
            p.evaluate("window.dispatchEvent(new Event('record-closed'))")
            expect()  # The native player already stopped.
            assert stage.is_hidden()
            tap('music')
            expect(['play', ids[-1], 0])
        tap('shelf')
        expect(['stop'])
    assert len(seen) == 12

    # Revisit the first cartridge. Its last soundtrack choice persists.
    active = TRACKS['chrono'][-1]
    tap('case-chrono')
    expect()
    tap('insert')
    expect(['play', active, 0])
    tap('shelf')
    expect(['stop'])
    # Watch directly from the shelf. Closing the dialog releases its player.
    tap('watch')
    expect(['play', active, 0])
    p.evaluate('closeModal()')
    expect(['stop'])
    # A personal recording can replace one track, leaving the others available.
    p.evaluate('FarmJarrodGames.show()')
    tap('watch')
    expect(['play', active, 0])
    beep = runpy.run_path(str(Path(__file__).with_name('farm-jarrod-audio.py')))['beep']
    with p.expect_file_chooser() as picker:
        p.locator('.jtv-library [data-file]').tap()
    picker.value.set_files(beep())
    expect(['stop'])
    p.wait_for_function("() => document.querySelector('[data-tracks]').value.startsWith('file-')")
    assert menu.input_value() == 'file-' + active
    tap('music')
    p.wait_for_function("() => modal.querySelector('audio')?.currentTime > 0")
    assert stage.is_hidden()
    tap('shelf')
    tap('watch')
    p.wait_for_function("() => modal.querySelector('audio')?.currentTime > 0")
    expect()
    remove = p.locator('.jtv-library [data-remove]')
    remove.tap()
    p.locator('.jtv-library [data-file]').tap()  # Cancel
    assert menu.input_value() == 'file-' + active
    remove.tap()
    remove.tap()
    assert menu.input_value() == active and remove.is_hidden()
    p.evaluate('closeModal()')
    # No native bridge on web. Inspect the embed URL while fully offline.
    p.evaluate('delete window.AncestralGPT; FarmJarrodGames.show()')
    tap('watch')
    iframe = stage.locator('iframe')
    assert iframe.is_visible()
    assert iframe.get_attribute('src') == (
        'https://www.youtube-nocookie.com/embed/' + active + '?playsinline=1&autoplay=1&start=0')
    tap('eject')
    assert iframe.count() == 0
    expect()
    p.context.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Jarrod’s twelve soundtrack links, playback, resizing and cleanup')
