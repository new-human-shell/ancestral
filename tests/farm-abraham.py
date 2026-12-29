"""Play the Egypt detour from the lectern. No audio or network required."""
from pathlib import Path
import os, runpy
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,14,0)
    ev=p.evaluate
    p.context.set_offline(True)
    p.set_default_timeout(3400)
    def tap(key):
        p.locator('[data-road="'+key+'"]').tap()
        p.clock.run_for(120)
    def scene(phase):
        assert not errors, errors
        assert ev("modal.querySelector('.ab-road').dataset.phase")==phase
        assert ev("modal.scrollWidth<=modal.clientWidth+1")
        assert ev("modal.scrollHeight<=modal.clientHeight+1"),(phase,p.viewport_size)
        assert ev("modal.querySelector('.ab-act').getBoundingClientRect().bottom<=innerHeight"),phase
        if os.getenv('WE_SHOTS'):
            p.screenshot(path=os.environ['WE_SHOTS']+'/road-'+phase+'.png')
    for width,height in [(320,568),(740,340),(390,844)]:
        p.set_viewport_size(dict(width=width,height=height))
        ev("FarmWeBooks.open('genesis')")
        before=ev("FarmLife.get('yard')?.stuff?.seeds??0")
        p.locator('[data-read=desk]').tap()
        p.locator('[data-choice=play-book]').tap()
        p.clock.run_for(100)
        scene('walk')
        assert not p.locator('[data-road=right]').count()
        tap('sound')
        if width==320:
            tap('left')
            tap('right')
            p.clock.run_for(250)
            scene('walk')
            assert p.locator('[data-road=left]').is_enabled()
        if width==740:p.keyboard.press('ArrowLeft')
        else:tap('left')
        p.clock.run_for(3500)
        scene('gate')
        tap('lie')
        scene('palace')
        tap('storm')
        p.clock.run_for(600)
        scene('storm')
        tap('return')
        scene('return')
        tap('leave')
        p.clock.run_for(2300)
        scene('end')
        assert ev("FarmLife.get('yard').stuff.seeds")==before+5
        tap('back')
        assert ev("modal.dataset.kind==='we-preview'")
        ev("closeModal()")
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:run(b)
    print('PASS walk to Egypt, lie, storm, home, seeds and book return at three sizes')
