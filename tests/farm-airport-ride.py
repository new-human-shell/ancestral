"""The free trip to the gate leaves boarding in the player's hands."""
from pathlib import Path
import os, runpy
from playwright.sync_api import sync_playwright
from ways import reveal

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser,still):
    p,errors=farm['household'](browser,10,0)
    p.context.set_offline(True)
    p.emulate_media(reduced_motion='reduce' if still else 'no-preference')
    p.set_viewport_size(dict(width=320,height=568))
    def tap(key):
        b=p.locator('[data-choice='+key+']')
        reveal(p,b)
        b.tap()
        p.clock.run_for(130)
    p.tap('[data-tool=phone]')
    p.tap('[data-app=flights]')
    tap('book-flight')
    tap('to-london')
    tap('buy-ticket')
    tap('ride-gate')
    if not still:
        assert 'Skip ride' in p.locator('dialog[open]').inner_text()
    for _ in range(25):
        p.clock.run_for(400)
        if p.locator('[data-choice=board-flight]').count():break
    assert farm['data'](p)['area']=='airport'
    assert p.locator('[data-choice=board-flight]').count(),p.evaluate('modal.innerText')
    assert p.evaluate("FarmLife.get('boardingPass').to==='london' && !FarmLife.get('activeFlight')")
    p.tap('#modal .close')
    p.tap('[data-tool=phone]')
    p.tap('[data-app=flights]')
    tap('my-pass')
    tap('walk-gate')
    p.clock.run_for(850)
    assert p.locator('[data-choice=board-flight]').count()
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
            for still in [False,True]:run(b,still)
    print('PASS ride to the airport, walk to Gate 1, stop before boarding')
