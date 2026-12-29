"""Open both adventures, play the bar and reopen a bookmark with the hats on."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
    p,errors=day['household'](browser,17,5,day=29)
    p.set_default_navigation_timeout(90000)
    p.set_viewport_size(dict(width=360,height=740))
    p.context.set_offline(True)
    def turn(*keys):
        for k in keys:
            p.tap('[data-bk="'+k+'"]',timeout=5000)
            p.clock.run_for(80)
            assert p.evaluate("modal.scrollWidth<=modal.clientWidth+1")
            assert not errors,(k, errors)
    def snap(name):
        if os.getenv('SNAPS'):
            p.screenshot(path=str(Path(os.environ['SNAPS'])/('axiom-t-'+name+'.png')))
    p.evaluate('FarmBooks.open()')
    expect(p.locator('[data-bk=to-fold]')).to_be_visible()
    expect(p.locator('[data-bk=to-axiomT]')).to_be_visible()
    snap('shelf')
    turn('to-fold','promise','shelf','to-axiomT')
    snap('start')
    turn('tie','pin','suppose','menu','example','hats')
    snap('hats')
    p.reload()
    p.clock.run_for(250)
    p.evaluate('FarmBooks.open()')
    turn('to-axiomT')
    assert 'ŶÊŜ' in p.inner_text('.bk'), (p.inner_text('.bk'),p.evaluate("FarmLife.get('books')"),errors)
    turn('product')
    assert 'addition' in p.inner_text('.bk-status')
    turn('seven','formal')
    assert 'φ' in p.inner_text('.bk-status')
    snap('toast')
    turn('curve','halve','halve','halve')
    assert '0.125' in p.inner_text('.bk')
    snap('napkin')
    turn('tab','untie')
    assert 'Balance due · 0' in p.inner_text('.bk')
    turn('again')
    assert p.evaluate("FarmLife.get('books').fold.accepted&&FarmLife.get('books').axiomT.page===0")
    print('PASS Axiom S & T shelf, pin, order, hats, resume, relabel, coaster and check')
