"""Ramya’s prototype shares the player's activity log between toy devices."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,runpy
day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    page,errors=day['household'](browser,11,0,day=28)
    page.set_default_timeout(5000)
    page.context.set_offline(True)
    ev=page.evaluate
    def tap(q):
        page.locator(q).first.tap()
        page.clock.run_for(120)
        assert not errors,errors
    def action(key):tap('[data-walkies='+key+']')
    ev("FarmKin.start('ramya')")
    page.clock.run_for(200)
    tap('#farm-telephone')
    tap('button[data-shortcut=walkies]')
    action('more')
    action('add')
    assert ev("FarmRamyaApp.total('walk')")==11
    assert not ev("FarmRamyaApp.log('run',-1)")
    before=ev('FarmRamyaApp.capColor()')
    action('cap')
    assert ev('FarmRamyaApp.capColor()')!=before
    action('water')
    action('add')
    assert ev("FarmRamyaApp.total('water')")==1
    if os.getenv("SNAPS"):page.screenshot(path=os.getenv("SNAPS")+'/ramya-app.png')
    action('back')
    assert page.locator('[data-walkies=walk].selected').is_visible()
    action('back')
    tap('button[data-shortcut=pocket]')
    assert 'Ramya and Jason' in page.locator('.dx-little').inner_text()
    ev("closeModal();FarmRamyaApp.log('row',7);FarmLife.open('laptop')")
    tap('[data-laptop-tab=notes]')
    page.locator('[name=notebook]').fill('Collect the bunny')
    tap('[data-laptop-desk=walkies]')
    action('week')
    assert '7 strokes · Cowboys Fit' in page.locator('.wk-history').inner_text()
    action('undo')
    assert ev("FarmRamyaApp.total('row')")==0
    action('back')
    assert page.locator('.wk-modes').is_visible()
    action('back')
    assert page.locator('[name=notebook]').input_value()=='Collect the bunny'
    tap('[data-laptop-desk=desktop]')
    tap('.dx-icon:has-text("Walkies")')
    assert '11 min walking' in page.locator('.wk-totals').inner_text()
    action('back')
    tap('.dx-icon:has-text("Ancestral")')
    assert 'Ramya and Jason' in page.locator('.dx-little').inner_text()
    page.reload(timeout=30000)
    page.clock.run_for(400)
    assert ev("FarmRamyaApp.total('walk')")==11
    assert not errors,errors
    page.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:run(b)
    print('PASS Walkies and Ancestral on phone & laptop, visit log and undo')
