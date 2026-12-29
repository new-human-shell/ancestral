"""Tap to walk continuously, turn and stop at the edge of the playfield."""
from pathlib import Path
import os,runpy
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,10,0)
    p.set_default_timeout(4000)
    def step(n):
        p.clock.run_for(n)
        assert not errors, errors
    def hero():
        return p.evaluate('FarmGame.inspect().player')
    def tap(edge):
        r=p.locator('#farm-canvas').bounding_box()
        x={'left':5,'right':r['width']-5}.get(edge,r['width']/2)
        y={'up':5,'down':r['height']-5}.get(edge,r['height']/2)
        p.touchscreen.tap(r['x']+x,r['y']+y)
    def stopped():
        x,y=hero()['x'],hero()['y']
        step(500)
        assert (x,y)==(hero()['x'],hero()['y']),(x,y,hero())
    for size in [(390,844),(740,360)]:
        p.set_viewport_size(dict(zip(('width','height'),size)))
        p.evaluate("FarmGame.standWhere({scene:'inside',map:'london-city',x:423,y:475,face:'right'})")
        step(250)
        assert not p.evaluate("FarmGame.inspect().near")
        p.locator('#farm-action').tap()
        step(100)
        assert not p.locator('#farm-context').is_visible()
        tap('right')
        step(2350)
        assert hero()['x']>548,hero()
        tap('right')
        stopped()
        tap('left')
        step(1050)
        x=hero()['x']
        tap('down')
        step(600)
        assert hero()['x']==x and hero()['y']>500,hero()
        tap('center')
        stopped()
        tap('up')
        step(600)
        assert hero()['y']<495,hero()
        p.locator('#farm-cancel').tap()
        stopped()
        assert p.evaluate('FarmGame.inspect().area')=='london-city'
        # Keyboard and phone Back stop the same walk as B without leaving.
        tap('right')
        step(180)
        assert hero()['walking']
        p.keyboard.press('Escape')
        stopped()
        assert p.evaluate("FarmGame.inspect().area")=='london-city'
        tap('left')
        step(180)
        assert hero()['walking']
        assert p.evaluate("handleBack()")
        stopped()
        assert p.evaluate("FarmGame.inspect().area")=='london-city'
        assert p.evaluate("handleBack()")
        assert p.evaluate("FarmGame.inspect().area")=='london-street'
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium')) as browser:
            run(browser)
    print('PASS four walking edges in both orientations, turning, tapping to stop and B')
