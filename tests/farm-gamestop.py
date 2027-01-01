"""Both game shops on foot, from the food court and from Manhattan."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 15, 20)
    page.context.set_offline(True)
    ev = page.evaluate

    def walk(kind, key, destination='modal'):
        farm['walk'](page, kind, key, destination, limit=24000)
        assert not errors, errors

    def close():
        ev('closeModal()')
        page.clock.run_for(160)

    def browse(store, city):
        assert ev('FarmGame.inspect().area') == store
        assert ev('FarmTowns.key') == city
        assert ev('id=>FarmOverworld.localRides().stops.some(s=>s.id===id)', store)
        for key in ['shelf', 'counter']:
            walk('look', key)
            assert 'On Time' in ev('modal.innerText')
            assert page.locator('#modal [data-choice="on-time-buy"]').count() == 1
            close()
        walk('person', 'past:' + store + '-clerk')
        assert 'On Time' in ev('modal.innerText')
        close()
        walk('look', 'frame')
        assert ('food court' if city == 'wilmington' else '2021') in ev('modal.innerText')
        close()

    ev("FarmTowns.walk('newyork'); FarmGame.visitPlace('newyork-street')")
    walk('portal', 'exchange-street', 'exchange-street')
    walk('look', 'bull')
    assert 'Charging Bull' in ev('modal.innerText')
    close()
    walk('look', 'fearless')
    assert 'Fearless Girl' in ev('modal.innerText')
    farm['click'](page, '#modal [data-choice="gamestop"]')
    for _ in range(30):
        page.clock.run_for(500)
        if ev('FarmGame.inspect().area') == 'exchange-gamestop':
            break
    browse('exchange-gamestop', 'newyork')
    walk('portal', 'exit', 'exchange-street')
    walk('portal', 'junction', 'crossroads')

    ev("FarmTowns.guide('newyork','exchange-gamestop','GameStop')")
    assert ev("FarmTowns.waypoint(FarmTowns.make('crossroads',FarmDay.time()).targets,'crossroads').id") == 'exchange-street'
    walk('portal', 'exchange-street', 'exchange-street')
    assert ev("FarmTowns.waypoint(FarmExchange.make('exchange-street',FarmDay.time()).targets,'exchange-street').id") == 'gamestop'
    walk('portal', 'gamestop', 'exchange-gamestop')

    ev("FarmTowns.walk('wilmington'); FarmGame.visitPlace('food-court')")
    walk('portal', 'exit', 'food-plaza')
    walk('portal', 'food-gamestop', 'food-gamestop')
    browse('food-gamestop', 'wilmington')
    walk('portal', 'exit', 'food-plaza')
    walk('portal', 'next', 'food-court')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Wall Street statues, both GameStop shops and return trips')
