"""The opening keeps a visible YouTube slot clear of the game and its controls."""
import runpy
from pathlib import Path

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = day['household'](browser, 15, 10, vacation=True)
    page.context.set_offline(True)
    page.set_default_timeout(3000)
    page.evaluate("""() => {
        window.played = [];
        window.slot = null;
        Object.defineProperty(navigator, 'userActivation', {value:{isActive:false}});
        window.AncestralGPT = {
            playRecord: id => played.push(id),
            recordFrame: (...rect) => { slot = rect; },
            stopRecord: () => { slot = null; },
            openRecord: () => { throw Error('Unexpected external playback'); }
        };
        FarmSixQuest.open();
    }""")
    page.clock.run_for(100)
    retry = page.locator('.six-retry button')
    assert page.evaluate('!played.length && !slot') and retry.is_visible()
    page.evaluate('navigator.userActivation.isActive = true')
    retry.tap()
    page.clock.run_for(100)
    assert page.evaluate('played') == ['1m_iDaqvGTY']
    assert not retry.is_visible()

    for width, height in [(396, 768), (390, 844), (320, 568), (844, 390)]:
        page.set_viewport_size({'width': width, 'height': height})
        page.clock.run_for(100)
        assert page.locator('.six-audio .mix-stage').is_visible()
        state = page.evaluate("""() => {
            const box = selector => {
                const {x,y,width,height} = modal.querySelector(selector).getBoundingClientRect();
                return [x,y,width,height].map(Math.round);
            };
            return {
                stage: box('.six-audio .mix-stage'),
                scene: box('.six-display canvas'),
                next: box('.six-controls button'),
                native: slot?.map((n,i) => Math.round(n * (i%2 ? innerHeight : innerWidth)))
            };
        }""")
        assert state['stage'] == state.get('native'), state
        for x, y, w, h in state.values():
            assert 0 <= x < x+w <= width and 0 <= y < y+h <= height, state
        x, y, w, h = state['stage']
        assert (w, h) == (200, 200), state
        for left, top, cw, ch in (state['scene'], state['next']):
            if width < height:
                assert y+h <= top, state
            else:
                assert x+w <= left or left+cw <= x, state
        assert not page.locator('.six-audio .mix-record :is(h3,p,a,button):visible').count()

    page.evaluate("document.querySelector('.six-game [data-exit]').click()")
    assert page.evaluate('!modal.open && !slot')
    assert not errors, errors
    page.close()
