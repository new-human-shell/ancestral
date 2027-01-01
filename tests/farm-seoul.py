"""Play BTS House offline from the phone and visit the same game in Seoul."""
from pathlib import Path
import os, runpy
from playwright.sync_api import sync_playwright
from ways import reveal
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,9,15)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    p.on('pageerror',lambda e:print(str(e),flush=True))
    ev=p.evaluate
    def step(n=200):
        p.clock.run_for(n)
        assert not errors,errors
    def tap(key):
        b=p.locator('[data-choice='+key+']')
        reveal(p,b)
        b.tap()
        step()
    def walk(kind,id,to):
        farm['walk'](p,kind,id,to)
        step()
    def shot(id):
        if folder:=os.getenv('SEOUL_SHOTS'):
            p.screenshot(path=Path(folder)/(id+'.png'))
    ev('FarmTowns.airport()')
    step()
    ev("FarmLife.open('phone')")
    assert p.locator('[data-app=btsHouse]').count()==1
    p.tap('[data-app=btsHouse]')
    assert ev('ABCHouse.bts()')
    p.tap('[data-age="4"]')
    step()
    p.tap('#abc-exit')
    assert ev("modal.open&&document.activeElement.dataset.app==='btsHouse'")
    p.tap('[data-shortcut=flights]')
    step()
    tap('book-flight')
    tap('to-seoul')
    tap('buy-ticket')
    tap('pocket-ticket')
    walk('look','board','modal')
    tap('board-flight')
    remaining=ev("FarmLife.get('activeFlight').endsAt-Date.now()")
    assert remaining>60000
    p.clock.fast_forward(remaining+50)
    step(1200)
    assert ev('FarmTowns.key')=='seoul'
    shot('icn')
    walk('portal','concert-bus','seoul-concert')
    shot('concert')
    walk('look','stage','modal')
    tap('seoul-play')
    step(1600)
    p.tap('[data-note="0"]')
    p.tap('[data-note="1"]')
    assert 'lit a light' in p.inner_text('#modal')
    tap('leave')
    walk('look','booth','modal')
    shot('booth')
    assert not p.locator('[data-choice=bts-install]').count()
    tap('bts-real')
    ev('window.AncestralNative.openBook=url=>window.bookURL=url')
    tap('bts-browser')
    assert ev('window.bookURL')=='https://ld0.org/bts-house/'
    tap('booth')
    assert not p.locator('[data-choice=bts-install]').count()
    tap('bts-open')
    step()
    shot('bts-yard')
    assert ev('ABCHouse.bts()&&ABCHouse.age()===4')
    p.tap('[data-visit=angry]')
    step()
    assert p.locator('#abc-angry .ab-team button').count()==7
    shot('bts-angry')
    p.tap('[data-ab=back]')
    assert p.locator('#abc-yard').is_visible()
    p.tap('[data-visit=trace]')
    p.tap('#abc-hangul button:nth-child(3)')
    step()
    shot('bts-syllables')
    assert ev('ABCHouse.age()')==4
    assert '민윤기' in p.inner_text('#abc-example')
    p.tap('#abc-helper')
    assert p.locator('#abc-family .af-faces button').count()==8
    shot('bts-family')
    p.tap('.af-close')
    p.tap('#abc-exit')
    assert p.locator('#abc-yard').is_visible()
    p.tap('#abc-exit')
    assert p.locator('[data-choice=bts-open]').is_visible()
    tap('leave')
    assert not p.locator('#modal[open]').count()
    step()
    walk('portal','seoul-river','seoul-river')
    shot('river')
    walk('portal','exit','crossroads')
    shot('square')
    # Upgrading a save that traded a star must not add a duplicate icon.
    ev("FarmLife.set('btsHouseInstalled',true)")
    p.reload()
    step(600)
    ev("FarmLife.open('phone')")
    shot('seoul-phone')
    assert p.locator('[data-app=btsHouse]').count()==1
    p.tap('[data-app=btsHouse]')
    assert ev('ABCHouse.bts()&&ABCHouse.age()===4')
    assert p.locator('[data-visit=angry]').is_visible()
    p.tap('#abc-exit')
    p.tap('[data-app=abcHouse]')
    assert ev('!ABCHouse.bts()&&ABCHouse.age()===3')
    assert not p.locator('[data-visit=angry]').count()
    p.tap('#abc-exit')
    ev("closeModal(); FarmKin.start('luna')")
    step()
    p.tap('#farm-telephone')
    p.tap('[data-app=btsHouse]')
    assert ev('ABCHouse.bts()&&ABCHouse.age()===3')
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS ICN arrivals, show, booth, phone, reload, separate saves and profiles')
