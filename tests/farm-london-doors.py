"""Use each real London doorway and its separate hanging notice by touch."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright
from ways import reveal

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 14, 0)
    p.context.set_offline(True)
    p.set_default_timeout(3800)
    ev = p.evaluate

    def tick(ms=120):
        p.clock.run_for(ms)
        assert not errors, errors

    def tap(x,y):
        cam=ev('FarmGame.inspect().camera')
        box=p.locator('#farm-canvas').bounding_box()
        px=box['x']+(x-cam['x'])*box['width']/cam['w']
        py=box['y']+(y-cam['y'])*box['height']/cam['h']
        assert 0<=px<p.viewport_size['width'] and 0<=py<p.viewport_size['height'],(x,y,cam)
        p.touchscreen.tap(px,py)
        for i in range(12):
            tick(100)
            if ev("modal.open||FarmGame.inspect().area!=='london-city'"):
                return

    def visit(key):
        ev('k=>FarmLondon.travel(k)',key)
        tick()
        data=farm['data'](p)
        assert data['near'] and data['near']['id']=='door-'+key, (key, data['near'])
        return data['near']

    def entered(place):
        assert ev('[FarmGame.inspect().area,modal.open]')==[place,False], (place,ev('FarmGame.inspect().near'))
        farm['back'](p)
        assert ev("FarmGame.inspect().area==='london-city'")

    keys=ev("[...FarmSquareMile.ids,'bank']")
    assert len(keys)==13
    for key in keys:
        dest='london-bank' if key=='bank' else 'london-room-'+key
        point=visit(key)
        if os.getenv('LONDON_DOOR_SHOTS'):
            p.screenshot(path=f'/tmp/door-{key}.png')
        x=point['x']
        y=point['y']-17
        tap(x,y-16)
        entered(dest)
        tap(x+(-43 if key=='city' else 31),y-10)
        assert ev('modal.open') and ev("FarmGame.inspect().area==='london-city'"), key
        assert p.locator('[data-choice=atlas]').count()==1,key
        enter=p.locator('[data-choice=enter-'+key+']')
        reveal(p,enter)
        enter.tap()
        tick()
        entered(dest)
        visit(key)
        p.tap('#farm-action')
        tick()
        entered(dest)
        if key=='city':
            for dx in (-23,23):
                tap(x+dx,y-16)
                entered(dest)
        print(key, 'OK', flush=True)
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None) as browser:
            run(browser)
    print('PASS 13 London entrances by tap and A, separate notices, original menus and exits')
