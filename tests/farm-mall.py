"""Offline, on-foot Wilmington mall route. Enter all stores through their actual doors."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, runpy

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 15, 20)
    page.context.set_offline(True)
    page.set_default_timeout(2500)
    ev = page.evaluate

    def go(door, destination=None):
        farm['walk'](page, 'portal', door, destination or door, limit=20000)
        assert not errors, errors

    stores = ev('FarmMall.stores')
    route = ev('FarmMall.route')
    assert len(stores) == 14 and len(route) == 6
    ev("FarmTowns.walk('wilmington')")
    page.clock.run_for(350)
    ev("FarmOverworld.open()")
    for key, shop in stores.items():
        page.locator('.ow-tools input').fill(shop['name'])
        assert page.locator('.ow-destination[data-place="food-'+key+'"]').count() == 1, key
    page.locator('.ow-tools input').fill('Independence Mall')
    for area in route:
        assert page.locator('.ow-destination[data-place="'+area+'"]').count() == 1, area
    ev('closeModal()')
    page.clock.run_for(160)
    # Item detail shares the shop title. Both the bookmark and the header
    # should walk back exactly one screen without triggering another purchase.
    def tap(selector):
        page.tap('#modal '+selector)
        page.clock.run_for(100)
        assert not errors, errors

    ev("FarmMallShops.use({id:'counter',store:'books'})")
    for choice in ('item-0','read','back'):
        tap('[data-choice="'+choice+'"]')
    assert page.locator('[data-choice=read]').is_visible()
    tap('.game-return')
    assert page.locator('[data-choice=item-0]').is_visible()
    tap('[data-choice=item-0]')
    tap('[data-choice=buy]')
    tap('[data-choice=again]')
    assert '$993 in game money' in ev('modal.innerText')
    tap('.game-return')
    assert not ev('modal.open') and ev('state.farm.coins')==993

    ev("FarmMallShops.use({id:'counter',store:'pants'})")
    tap('[data-choice=item-0]')
    tap('[data-choice=buy]')
    tap('.game-return')
    assert 'Wearing' in page.locator('[data-choice=item-0]').inner_text()
    tap('.game-return')
    assert not ev('modal.open') and ev('state.farm.coins')==976

    ev("FarmMallShops.use({id:'counter',store:'pretzel'})")
    for choice in ('item-0','buy','taste'):
        tap('[data-choice="'+choice+'"]')
    tap('.game-return')
    assert page.locator('[data-choice=item-0]').is_visible()
    assert not page.locator('[data-choice=taste]').count()
    tap('.game-return')
    assert not ev('modal.open') and ev('state.farm.coins')==973

    go('food-row')
    go('food-mall')
    go('court', route[1])
    for i, area in enumerate(route[1:-1], 1):
        shops = ['food-'+k for k, shop in stores.items() if shop['wing'] == area]
        if area == 'food-arcade':
            assert shops == ['food-pants','food-more-pants','food-denim','food-pretzel']
            assert [stores[k]['name'] for k in ('pants','more-pants','denim')] == [
                'Pants','More Pants','I Can’t Believe It’s Still Pants']
        elif area == 'food-plaza':
            assert shops == ['food-cookie','food-games','food-books','food-gamestop']
        else:
            assert len(shops) == 3
        assert stores['twist']['name'] == 'Pants With A Twist'
        signals = ev("""id=>{
            const m=FarmMall.make(id,FarmDay.time());
            return {width:m.w,legs:Object.fromEntries(m.targets.map(t=>[t.id,t.to]))};
        }""", area)
        assert signals['width'] > 2*ev("FarmGame.inspect().camera.w")
        assert signals['legs']['exit'] == route[i-1]
        assert signals['legs']['next'] == route[i+1]
        for shop in shops:
            go(shop)
            go('exit', area)
        print('PASS', area, *shops, flush=True)
        go('next', route[i+1])
    go('exit', route[-2])
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Wilmington mall map searches, four wings, fourteen shops and food court')
