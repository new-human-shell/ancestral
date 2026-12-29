"""Check the Cars destination menu and take local rides on a mobile screen."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 10, 0)
    page.context.set_offline(True)
    page.emulate_media(reduced_motion='reduce')
    page.set_default_timeout(3000)
    destination = page.get_by_label('Destination', exact=True)
    vehicle = page.get_by_label('Choose a ride', exact=True)
    ev = page.evaluate

    def step(ms=120):
        page.clock.run_for(ms)
        assert not errors, errors

    def tap(selector):
        page.locator(selector).tap()
        step()

    # Each destination should belong to this city, including the separate
    # London district map. Airport, crossroads and footpath are shared.
    trips = {
        'london': 'ldn-moorgate',
        'beijing': 'beijing-home',
        'hyderabad': 'hyderabad-home',
        'shanghai': 'shanghai-garden',
        'austin': 'school',
        'wilmington': 'food-riverwalk',
        'seattle': 'seattle-home',
    }
    for city in ev('FarmTowns.all.map(c=>c.id)'):
        ev('id=>FarmTowns.walk(id)', city)
        step()
        ev('FarmGlobe.cars()')
        step()
        assert destination.input_value() == 'airport', city
        stops = destination.evaluate("""s=>Array.from(s.options,({value:id})=>[id,
            FarmTowns.has(id)?FarmTowns.key:id.startsWith('ldn-')?'london':FarmTowns.cityFor(id)])""")
        assert len(stops) == len(set(k for k, _ in stops)), (city, stops)
        assert all(owner == city for _, owner in stops), (city, stops)
        assert any(k not in ('airport', 'crossroads', 'town-walk') for k, _ in stops), city
        if city not in trips:
            ev('closeModal()')
            continue
        stop = trips[city]
        assert stop in dict(stops), (city, stop, stops)
        destination.select_option(stop)
        step()
        tap('[data-geo=next]')
        assert vehicle.input_value() == 'Horse' and destination.input_value() == stop
        tap('[data-geo=prev]')
        assert vehicle.input_value() == 'Car' and destination.input_value() == stop
        vehicle.select_option(label='Helicopter')
        step()
        assert destination.input_value() == stop
        tap('[data-choice=ride]')
        area = 'london-city' if city == 'london' else stop
        assert ev('[modal.open,FarmTowns.key,FarmGame.inspect().area]') == [False, city, area], city
        if city == 'london':
            assert ev('FarmLondon.here()') == 'moorgate'
            page.emulate_media(reduced_motion='no-preference')
            ev('FarmGlobe.cars()')
            step()
            destination.select_option('ldn-hyde')
            tap('[data-choice=ride]')
            assert destination.is_disabled() and vehicle.is_disabled()
            assert ev("modal.open && FarmLondon.here()==='moorgate'")
            step(1800)
            assert ev("!modal.open && FarmTowns.key==='london' && FarmLondon.here()==='hyde'")
            page.emulate_media(reduced_motion='reduce')
        # Reopening after a local trip should still offer the airport first.
        ev('FarmGlobe.cars()')
        step()
        assert destination.input_value() == 'airport'
        tap('[data-choice=ride]')
        assert ev('[modal.open,FarmTowns.key,FarmGame.inspect().area]') == [False, city, 'airport'], city

    # A story district should not inherit the city the player just left.
    ev("FarmGame.visitPlace('loop-market')")
    step()
    assert ev("FarmGame.inspect().area==='loop-market'")
    ev('FarmGlobe.cars()')
    step()
    stops = destination.evaluate("s=>Array.from(s.options,o=>o.value)")
    assert 'loop-book' in stops and all(k.startswith('loop-') for k in stops), stops
    destination.select_option('loop-book')
    tap('[data-choice=ride]')
    assert ev("!modal.open && FarmGame.inspect().area==='loop-book'")
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS local destinations, vehicle changes, airport defaults, animated London and Green Line trips')
