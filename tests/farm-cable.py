"""Plug in, solve the little cable puzzle and take the phone back to 2015."""
import os,runpy
from pathlib import Path
from playwright.sync_api import sync_playwright
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
def run(browser):
    p,errors=farm['household'](browser,12,5)
    p.set_default_timeout(4500)
    def tap(key):
        p.locator(key).first.tap()
        p.clock.run_for(140)
        assert not errors,errors
    def choose(id):tap('[data-choice="'+id+'"]')
    def shot(name):
        if os.getenv('TOOL_SHOTS'):p.screenshot(path='/tmp/cable-'+name+'.png')
    tap('#farm-telephone')
    assert not p.locator('[data-app=shell]').count()
    p.evaluate('closeModal();FarmCable.start()')
    assert not p.evaluate('modal.open')
    p.evaluate("FarmGame.visitPlace('panera')")
    farm['walk'](p,'work','work','work')
    tap('#farm-action')
    tap('[data-laptop-tab=cable]')
    choose('root')
    shot('start')
    for k in [0,0,1,2]:choose('turn'+str(k))
    p.clock.run_for(600)
    assert p.evaluate("FarmLife.get('phoneRooted')===true")
    shot('done')
    p.evaluate("closeModal();FarmGame.visitPlace('boone')")
    tap('#farm-telephone')
    assert p.locator('.pocket-apps button:visible').count()==12
    shot('phone')
    tap('[data-app=shell]')
    assert p.evaluate("!FarmVoid.plugged()&&FarmTTY.mobile()&&!FarmTTY.root()")
    def enter(command):
        p.locator('#tty-input').fill(command)
        p.keyboard.press('Enter')
        p.clock.run_for(100)
    enter('time travel 2015-09-12')
    assert farm['data'](p)['area']=='boone'
    enter('su')
    assert p.evaluate('FarmTTY.root()')
    enter('time travel 2015-09-12')
    assert farm['data'](p)['area']=='iv-abrego'
    assert not p.evaluate('FarmTTY.root()')
    tap('#farm-telephone')
    tap('[data-app=shell]')
    enter('sudo -s')
    enter('time travel home')
    assert farm['data'](p)['area']=='rabbit'
    p.reload()
    p.clock.run_for(350)
    tap('#farm-telephone')
    tap('[data-app=shell]')
    assert not p.evaluate('FarmTTY.root()')
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:run(b)
    print('PASS plug, puzzle, rooted phone, fresh login, unauthorised travel rejection, Isla Vista and home')
