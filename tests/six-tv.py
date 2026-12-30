"""The quest fills the phone screen and plays the 34 bundled recordings offline."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = day['household'](browser, 15, 10, vacation=True)
    page.context.set_offline(True)
    page.clock.resume()
    page.set_default_timeout(5000)
    game = page.locator('.six-game')
    mode = game.locator('[data-playback]')

    def playing(track):
        # Check that Chromium actually decodes samples, even with networking off.
        page.wait_for_function("""track => {
            const a = modal.querySelector('.six-game audio');
            return a?.currentSrc.endsWith('/six-music/' + track + '.opus') &&
                a.loop && !a.paused && !a.muted && a.volume > 0 && a.currentTime > 0;
        }""", arg=track)

    page.evaluate("""() => {
        window.unexpected = [];
        const record = () => unexpected.push('external player');
        window.AncestralGPT = {playRecord:record, openRecord:record, recordFrame:record, stopRecord:record};
        AncestralNative.speakQuest = id => unexpected.push(id);
        AncestralNative.stopQuestVoice = () => {};
        if (window.speechSynthesis) speechSynthesis.speak = () => unexpected.push('speech');
        FarmLife.set('sixSpoken', true);
        FarmLife.set('sixMusic', 'synth');
        FarmSixQuest.open();
    }""")
    playing('marle')
    assert mode.input_value() == 'bundled'
    assert game.locator('audio').count() == 1 and game.locator('audio').is_hidden()
    assert not game.locator('iframe, video, .mix-stage, .six-retry').count()

    for width, height in [(396, 768), (320, 568), (844, 390), (390, 844)]:
        page.set_viewport_size({'width': width, 'height': height})
        scene, button = [game.locator(s).bounding_box() for s in ('.six-display canvas', '.six-controls button')]
        for r in (scene, button):
            assert 0 <= r['x'] < r['x'] + r['width'] <= width + 1, r
            assert 0 <= r['y'] < r['y'] + r['height'] <= height + 1, r
        # The native landscape deck overlays the world. The full action
        # frame must remain clear of it, including the rightmost enemy.
        page.wait_for_function("""() => {
            const c=modal.querySelector('.six-display canvas'),r=c.getBoundingClientRect();
            return Math.abs(c.width*r.height/r.width-c.height)<=5;
        }""")
        right = game.locator('.six-display canvas').evaluate(
            'c=>c.getBoundingClientRect().left+(352+c.sixLeft)*c.clientWidth/c.width')
        assert scene['y'] + scene['height'] <= button['y'] or right <= button['x'], (scene, button)

    game.locator('[data-music]').tap()
    assert 'YouTube' not in game.inner_text()
    tracks = set()
    keys = game.locator('[data-song] option').evaluate_all("opts=>opts.map(o=>o.value)")
    for key in keys:
        game.locator('[data-song]').select_option(key)
        game.locator('[data-preview]').tap()
        track = game.locator('audio').get_attribute('data-track')
        playing(track)
        tracks.add(track)
    folder = Path(__file__).resolve().parents[1] / 'app/src/main/assets/six-music'
    assert len(tracks) == 34 and {f.stem for f in folder.glob('*.opus')} == tracks
    game.locator('[data-return]').tap()
    playing('marle')
    game.locator('[data-music]').tap()
    mode.select_option('silent')
    assert game.locator('audio').evaluate('a => a.paused')
    game.locator('[data-return]').tap()
    game.locator('[data-exit]').tap()
    page.evaluate('FarmSixQuest.open()')
    assert mode.input_value() == 'silent' and game.locator('audio').evaluate('a => a.paused')

    # An older save with voices enabled should still show Luna's lines as text.
    page.evaluate("""() => {
        closeModal();
        FarmLife.set('sixMusic', 'remix');
        FarmLife.set('sixFeetApart', {...FarmLife.get('sixFeetApart'), phase:'team'});
        // Explicit replay still offers the old save beside the opening.
        FarmSixQuest.open(true);
    }""")
    playing('marle')
    assert 'COVID' in game.locator('.six-controls').inner_text()
    assert page.evaluate("FarmLife.get('sixFeetApart').phase==='team'")
    game.locator('[data-resume]').tap()
    assert mode.input_value() == 'bundled'
    for _ in range(20):
        if game.locator('.six-speech h3').inner_text() == 'Luna':
            break
        game.locator('.six-next').tap()
    playing('frog')
    page.evaluate("window.lastTrack = modal.querySelector('audio')")
    game.locator('[data-exit]').tap()
    assert page.evaluate('!modal.open && lastTrack.paused')
    assert page.evaluate('unexpected') == [], page.evaluate('unexpected')
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS offline quest soundtrack, phone layout, previews, silent mode and text dialogue')
