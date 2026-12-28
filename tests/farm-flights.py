"""Book with the phone and counter, then walk to the gate to travel."""
from pathlib import Path
import os, runpy
from playwright.sync_api import sync_playwright
from ways import reveal
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,9,15,vacation=True)
    p.context.set_offline(True)
    p.set_default_timeout(10000)
    def shot(name):
        if os.getenv('FLIGHT_SHOTS'):p.screenshot(path='/tmp/airport-'+name+'.png')
    def at(id,area='airport'):
        assert not errors,errors
        assert p.evaluate('FarmTowns.key')==id
        assert farm['data'](p)['area']==area
    def tap(choice):
        item=p.locator('[data-choice='+choice+']')
        reveal(p,item)
        item.tap()
        p.clock.run_for(180)
        assert not errors,errors
    def phone():
        p.evaluate("FarmLife.open('phone')")
        p.locator('[data-shortcut=flights]').tap()
        p.clock.run_for(180)
    def book(to):
        tap('book-flight')
        tap('to-'+to)
        tap('buy-ticket')
        assert p.evaluate("FarmLife.get('boardingPass').to")==to
        assert not p.locator('[data-choice=board-flight]').count()
        tap('pocket-ticket')
    def walk(id):
        farm['walk'](p,'look',id,'modal')
        assert not errors,errors
    def fly(id,skip=True,arrival='airport'):
        walk('board')
        tap('board-flight')
        shot('sky')
        if skip:tap('land')
        p.clock.run_for(2800)
        at(id,'town-walk' if id=='boone' else arrival)
        if id=='boone':farm['walk'](p,'portal','town','crossroads')
        assert not p.evaluate('modal.open')
    at('wilmington','parents')
    p.evaluate("FarmGame.lane()")
    phone()
    tap('family-pass')
    assert p.locator('[data-choice=not-yet]').count()
    assert not p.locator('[data-choice=board-flight]').count()
    tap('departures')
    book('charlotte')
    # Loading a save keeps a boarding pass. The phone cannot start the flight.
    p.reload(timeout=30000)
    p.clock.run_for(400)
    assert p.evaluate("FarmLife.get('boardingPass').to")=='charlotte'
    at("wilmington","parents")
    p.evaluate("FarmGame.lane()")
    phone()
    tap('my-pass')
    tap('cancel-pass')
    book('edmonton')
    farm['walk'](p,'portal','road-sign','crossroads')
    farm['walk'](p,'portal','airport','town-walk')
    farm['walk'](p,'portal','exit','airport')
    shot('map')
    at('austin')
    walk('board')
    shot('pass')
    tap('departures')
    tap('my-pass')
    tap('board-flight')
    p.evaluate('closeModal()')
    p.clock.run_for(2900)
    at('austin')
    assert p.evaluate("FarmLife.get('boardingPass').to")=='edmonton'
    fly('edmonton',False)
    walk('tickets')
    tap('stubs')
    assert 'Edmonton' in p.locator('#modal').inner_text()
    tap('departures')
    book('charlotte')
    fly('charlotte')
    farm['walk'](p,'portal','exit','town-walk')
    farm['walk'](p,'portal','town','crossroads')
    farm['walk'](p,'portal','airport','town-walk')
    farm['walk'](p,'portal','exit','airport')
    walk('tickets')
    book('boone')
    fly('boone')
    phone()
    book('wilmington')
    farm['walk'](p,'portal','airport','town-walk')
    farm['walk'](p,'portal','exit','airport')
    at('charlotte')
    fly('wilmington')
    farm['preview_date'](p,'2027-01-02')
    fly('charlotte')
    fly('austin',arrival='rabbit')
    assert 'austin:charlie' not in farm['actors'](p)
    phone()
    assert not p.locator('[data-choice=family-pass]').count()
    book('santabarbara')
    p.evaluate("FarmTowns.airport()")
    fly('santabarbara')
    walk('tickets')
    book('escondido')
    fly('escondido')
    assert p.evaluate("FarmLife.get('usedPasses').length")==8
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:run(b)
    print('PASS phone, ticket desk, gate, saved passes, seven cities and the two-leg family flight')
