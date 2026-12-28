"""Buy at the real London counter, open both bags, and return for leftovers."""
from pathlib import Path
import os, runpy
from playwright.sync_api import sync_playwright
from ways import reveal

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,10,0)
    p.set_default_timeout(4000)
    p.context.set_offline(True)
    ev=p.evaluate
    def tap(selector):
        control=p.locator(selector)
        reveal(p,control)
        control.tap()
        p.clock.run_for(120)
        assert not errors,errors
    def shop(k):
        ev("k=>FarmLondon.travel(k)",k)
        farm['walk'](p,'look',k,'modal',9000)
        tap('[data-choice=order]')
    def bag():
        return ev('[state.farm.coins,state.farm.pantry]')
    def phone():
        ev("FarmLife.open('phone')")
        tap('[data-shortcut=field]')
    def fits():
        assert ev("""[modal,...modal.querySelectorAll('#kit-panel,.kit-purchases,.kit-bought')]
            .every(n=>n.scrollWidth<=n.clientWidth+1)""")
    pie='[data-purchase="Pie"]'
    shop('ankles')
    assert bag()==[995,['Two pies']]
    shop('arms')
    assert bag()==[992,['Two pies','Ginger beer']]
    ev("FarmLondonMap.shop('moorgate')")
    tap('[data-ldn=buy]')
    tap('[data-ldn=exit]')
    tee='Mind the Gap T-shirt · Night train'
    assert bag()==[980,['Two pies','Ginger beer',tee]]
    ev("FarmLife.set('yard',{energy:2,rested:Date.now(),stuff:{wood:7}})")
    phone()
    assert 'Pie ×2' in p.locator(pie).inner_text()
    fits()
    tap(pie)
    assert bag()==[980,['Pie','Ginger beer',tee]]
    assert ev("FarmLife.get('yard').energy")==7
    assert 'Pie ×1' in p.locator(pie).inner_text()
    p.reload()
    p.clock.run_for(260)
    tap('#farm-settings')
    tap('#kit-tab-bag')
    assert 'Pie ×1' in p.locator(pie).inner_text()
    assert p.locator('[data-item=wood] .kit-qty').inner_text()=='7'
    for width,height in [(320,568),(740,340),(390,844)]:
        p.set_viewport_size({'width':width,'height':height})
        p.clock.run_for(100)
        fits()
    tap('[data-purchase^="Mind the Gap"]')
    assert ev("FarmLife.get('tubeTee')")==-1
    tap(pie)
    assert not p.locator(pie).count()
    assert bag()==[980,['Ginger beer',tee]]
    tap('[data-purchase="Ginger beer"]')
    assert bag()==[980,[tee]]
    ev('closeModal()')
    # Old receipts, duplicate packs and an unknown imported purchase.
    ev("""FarmOutings.persist(f=>f.pantry=['Two pies','Pie','Two pies','<b>Souvenir</b>',
        ...Array(96).fill('Eggs')]);FarmYard.pack()""")
    assert 'Pie ×5' in p.locator(pie).inner_text()
    assert 'Eggs ×96' in p.locator('.kit-purchases').inner_text()
    assert not p.locator('.kit-purchases b').count()
    tap(pie)
    assert 'Pie ×4' in p.locator(pie).inner_text()
    ev("closeModal();FarmOutings.look('heb',{id:'groceries'},FarmDay.time())")
    tap('[data-order="0"]')
    before=bag()
    assert len(before[1])==100
    tap('[data-order="0"]')
    assert bag()==before
    ev("closeModal();FarmLondonMap.shop('bank')")
    assert p.locator('[data-ldn=buy]').is_disabled()
    assert bag()==before
    ev("closeModal();FarmYard.pack()")
    tap(pie)
    assert 'Pie ×3' in p.locator(pie).inner_text()
    assert len(bag()[1])==100 and bag()[1][0]=='Two pies'
    ev('closeModal();FarmDay.visit();FarmKit.open("bag")')
    assert ev("FarmLife.visiting") and not p.locator('.kit-purchases').count()
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:run(browser)
    print('PASS London purchases, Bag and Backpack, pie portions, reload, shirts and full bag')
