"""Weather follows the current town through delayed replies and phone navigation."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 11, 15)
    p.context.set_offline(True)
    p.set_default_timeout(3000)
    ev = p.evaluate

    def tap(key):
        p.locator(f'[data-yh="{key}"]').tap()
        p.clock.run_for(120)
        assert not errors, errors

    def report(city, **data):
        ev("""([id, data]) => {
            const now = Date.now();
            requests.get(id)(data.station ? Response.json({id, entries:[], refresh:now+60000,
                observation:{at:now-240000,...data}}) : new Response(null, {status:503}));
            requests.delete(id);
        }""", [city, data])
        p.clock.run_for(100)
        assert not errors, errors

    # Hold individual station reports until needed. Keep the browser itself offline.
    ev("""() => {
        Object.defineProperty(navigator, 'onLine', {value:true});
        window.requests = new Map();
        window.fetch = url => new Promise(resolve => requests.set(url.split('/').pop(),resolve));
        FarmTowns.walk('seoul');
        FarmWeather.cloud = () => null;
        FarmYahweh.open();
    }""")
    tap('weather')
    heading = p.locator('.yh-pane [role=status]')
    here = p.locator('.yh-list button').first
    retry = p.locator('[data-yh=retry]')
    assert 'Seoul' in heading.inner_text() and 'Checking' in heading.inner_text()
    assert 'Here' in here.inner_text() and 'Seoul' in here.inner_text()
    assert not heading.locator('canvas').count() and not retry.is_visible()
    assert ev("requests.has('seoul') && requests.size < FarmTowns.all.length")
    report('seoul')
    assert 'unavailable' in heading.inner_text() and retry.is_visible()
    assert '°' not in heading.inner_text() and not heading.locator('canvas').count()
    tap('retry')
    assert 'Checking' in heading.inner_text()
    report('seoul', temp=10, symbol='clearsky', station='RKSS')
    assert '50°F · Clear' in heading.inner_text() and 'RKSS' in heading.inner_text()
    assert 'mph' not in heading.inner_text() and '50°F' in here.inner_text()
    report('beijing', temp=-5, symbol='clearsky', station='ZBAA')
    p.clock.fast_forward(60010)
    assert ev("requests.has('seoul') && requests.has('beijing') && requests.size < FarmTowns.all.length")
    report('seoul', temp=20, symbol='clearsky', station='RKSS')
    assert '68°F · Clear' in heading.inner_text()
    ev("void FarmClimate.retry('seoul')")
    tap('city-london')
    report('seoul', temp=5, symbol='cloudy', station='RKSS')
    assert 'London' in heading.inner_text() and 'Overcast' not in heading.inner_text()
    assert '41°F · Overcast' in here.inner_text()
    tap('real')
    report('london', temp=0, wind=2.2, symbol='rain', station='EGLL')
    assert p.locator('[data-yh=here]').count()
    p.locator('#modal .game-return').tap()
    assert '32°F · Rain' in heading.inner_text() and '5 mph' in heading.inner_text()
    ev("void FarmClimate.retry('london')")
    report('london', temp=10, symbol='clearsky', station='EGLL')
    assert '50°F · Clear' in heading.inner_text() and 'EGLL' in heading.inner_text()

    # Arrival takes priority over both the previous selection and a late report.
    ev("void FarmClimate.retry('london'); FarmTowns.report('paris-street')")
    report('london')
    assert 'Paris' in heading.inner_text() and 'Here' in here.inner_text()
    report('paris', temp=0, wind=0, symbol='snow', station='LFPG')
    assert '32°F · Snow' in heading.inner_text() and '0 mph' in heading.inner_text()
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None) as browser:
            run(browser)
    print('PASS Weather phone loading, retry, city changes and late replies')
