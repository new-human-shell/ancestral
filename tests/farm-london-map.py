"""London street atlas, station travel and in-game shirts, all offline."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, runpy

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
def run(browser):
    p,errors=farm['household'](browser,10,0)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    ev=p.evaluate
    def step():
        p.clock.run_for(180)
        assert not errors,errors
    def tap(key):
        p.locator('[data-ldn='+key+']').tap()
        step()
    def fit():
        assert ev("modal.scrollWidth<=modal.clientWidth+1&&modal.scrollHeight<=modal.clientHeight+1"),ev('[modal.scrollWidth,modal.clientWidth,modal.scrollHeight,modal.clientHeight]')
    ev("FarmLondon.travel('moorgate')")
    step()
    assert ev("FarmGame.inspect().area==='london-city'&&FarmLondon.here()==='moorgate'")
    for width,height in [(320,568),(740,340),(390,844)]:
        p.set_viewport_size({'width':width,'height':height})
        ev('FarmLondonMap.open()')
        step()
        fit()
        assert p.locator('#ldn option').count()==ev('FarmLondon.nodes.length')
        p.locator('#ldn select').select_option('eye')
        assert ev("FarmLondon.here()==='moorgate'")
        old=ev("document.querySelector('#ldn canvas').toDataURL()")
        tap('zoom')
        assert old!=ev("document.querySelector('#ldn canvas').toDataURL()")
        tap('guide')
        assert ev("!modal.open&&FarmLondon.here()==='moorgate'")
        ev("FarmLondonMap.open('moorgate')")
        step()
        fit()
        assert not p.locator('#ldn option[value=moorgate]').count()
        assert p.locator('#ldn option').count()==ev('FarmLondon.nodes.filter(n=>n.station).length-1')
        ev("FarmLondonMap.shop('moorgate')")
        step()
        fit()
    ev("FarmLondonMap.open('moorgate')")
    p.locator('#ldn select').select_option('westminster')
    tap('ride')
    assert ev("FarmLondon.here()==='westminster'&&modal.open")
    assert 'Mind the gap' in p.locator('#modal-title').inner_text()
    tap('next')
    tap('buy')
    assert ev("state.farm.coins===988&&state.farm.pantry.some(x=>x.includes('Mind the Gap'))")
    assert ev("FarmLondonMap.outfit(FarmLife.profile).appearance.shirtColor==='#ec534e'")
    tap('buy')
    assert ev("FarmLondonMap.outfit(FarmLife.profile)===FarmLife.profile")
    tap('buy')
    assert ev("state.farm.coins===988")
    tap('exit')
    assert ev("!modal.open&&FarmLondon.here()==='westminster'")
    ev("FarmOutings.persist(f=>f.coins=1); FarmLondonMap.shop('westminster')")
    assert p.locator('[data-ldn=buy]').is_disabled()
    assert not errors,errors
    p.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:run(browser)
    print('PASS London north-up atlas, mobile layout, free Tube, shirt shop, wear and take off')
