"""See the other side of the shutters, leave a film, let grown Luna run it."""
from pathlib import Path
import importlib.util
import os
from playwright.sync_api import sync_playwright

spec=importlib.util.spec_from_file_location('farm_day',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)

def run(browser):
    p,errors=farm.household(browser,16,0)
    p.set_viewport_size({'width':354,'height':742})
    def click(s):
        assert p.locator(s).count(),(s,p.locator('#modal').inner_text(),errors)
        p.locator(s).first.evaluate("b=>b.click()")
        p.clock.run_for(100)
        assert not errors,errors
        assert p.evaluate('!modal.open||modal.scrollWidth<=modal.clientWidth+1')
    def press(*keys):
        for k in keys:click('[data-choice="'+k+'"]')
    def ready():
        return p.locator('#modal').inner_text()
    def route(k):
        p.evaluate('k=>FarmLife.open(k)',k)
        p.clock.run_for(120)
    def film():
        while p.locator('[data-choice="next"]').count():press('next')
        press('guess')
    click('#farm-telephone')
    click('button[data-app=people]')
    press('seminar','strip0','view','next')
    assert 'shutters hide' in ready() and 'at the lighthouse' not in ready()
    press('prev','view','next')
    assert 'at the lighthouse' in ready()
    film()
    press('pick2')
    assert 'Look again' in ready()
    assert not p.evaluate("FarmLife.get('reelsDone')")
    press('witness')
    for i in [0,0,3,2]:
        film()
        press('pick'+str(i))
        assert 'Lights up' in ready()
        if p.locator('[data-choice="another"]').count():press('another')
    press('under')
    assert 'I can see you!' in ready()
    press('case','make','place1','keep','place2','undo','keep','shutter1','place2','finish')
    p.fill('input[aria-label="Film title"]','For Lulu <b>1</b>')
    press('ask1','pass')
    film()
    press('pick1')
    assert 'Lights up' in ready()
    assert len(p.evaluate("FarmLife.get('reels')"))==1
    p.reload()
    p.clock.run_for(300)
    route('years')
    press('clocks','marks','age28','computer')
    click('.dx-relic:has-text("Two windows")')
    click('#modal button:has-text("Turn it over")')
    assert 'For Lulu <b>1</b>' in ready()
    click('#modal button:has-text("Try the projector")')
    press('own0','next','guess','pick1','under')
    assert 'BOO' in ready()
    press('garden')
    assert farm.data(p)['area']=='garden'
    route('years')
    press('clocks','marks','age3','stay')
    route('mail')
    click('.dx-mail:has-text("projector has moved")')
    click('#modal button:has-text("Open the projector case")')
    assert 'Leda' in ready() and 'John' in ready()
    assert not errors,errors
    p.close()
    print('PASS shutters, four films, a saved film at 28, campus, mail and garden')

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
        run(b)
        b.close()
