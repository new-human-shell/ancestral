"""Book with the phone and counter, then walk to the gate to travel."""
from pathlib import Path
import os, runpy
from playwright.sync_api import sync_playwright
from ways import reveal
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,14,15,vacation=True)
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
        quote=p.evaluate("to=>FarmFlightTimes.plan({from:FarmTowns.key,to})",to)
        info=p.locator('#modal').inner_text()
        if not quote['hours']:
            assert ('Mountain coach' if to=='boone' else 'Coastal shuttle') in info,info
        else:
            assert str(quote['hours'])+' real minute' in info,info
            if quote['via']:assert quote['via'] in info,info
        tap('buy-ticket')
        assert p.evaluate("FarmLife.get('boardingPass').to")==to
        assert not p.locator('[data-choice=board-flight]').count()
        tap('pocket-ticket')
    def walk(id):
        farm['walk'](p,'look',id,'modal')
        assert not errors,errors
    def active():
        return p.evaluate("FarmLife.get('activeFlight',null)")
    flight_ids=set()
    def cabin():
        leg=active()
        assert leg and leg['flightId'] not in flight_ids
        flight_ids.add(leg['flightId'])
        assert len(leg['flightId'])==32 and all(ch in '0123456789abcdef' for ch in leg['flightId'])
        assert leg['endsAt']-leg['startedAt']==leg['hours']*60000
        assert not p.locator('[data-choice=land]').count()
        assert p.locator('[role=timer]').count()
        shot('sky')
        return leg
    def wait():
        remaining=p.evaluate("FarmLife.get('activeFlight').endsAt-Date.now()")
        assert remaining>2000
        p.clock.fast_forward(remaining-1000)
        p.clock.run_for(200)
        assert active()
        assert p.locator('[role=timer]').inner_text()=='0:01'
        assert p.locator('progress').evaluate('el=>el.value')>.95
        p.clock.run_for(1100)
    def fly(id,mode='wait',arrival='airport'):
        walk('board')
        tap('board-flight')
        if id=='boone' or mode=='shuttle':
            assert not active()
            tap('land')
        else:
            leg=cabin()
            if mode=='wait':wait()
            elif mode=='nap':
                tap('upgrades')
                tap('try-nap')
                assert p.locator('#modal-title').inner_text()=='Cabin Nap'
                p.clock.run_for(1300)
            elif mode=='return':
                tap('upgrades')
                p.evaluate("window.dispatchEvent(new Event('focus'))")
                p.clock.run_for(100)
                assert p.locator('#modal-title').inner_text()=='Test cabin'
                tap('back')
                assert 'Finish checkout' in p.locator('[data-choice=upgrades]').inner_text()
                assert active()==leg
                wait()
            else:tap('skip-flight')
        assert not active()
        at(id,'town-walk' if id=='boone' else arrival)
        if id=='boone':farm['walk'](p,'portal','town','crossroads')
        assert not p.evaluate('modal.open')
    # This test never opens checkout. Simulate the two entitlement callbacks
    # from a different modal, including the return path without a purchase.
    def mock_pass(premium=False):
        p.evaluate("""premium=>{
          window.FarmAirPass={premium:()=>premium,open:(ticket,back,skip)=>{
            if(ticket===null)return FarmPage.show('Test wallet','',[['Return',back,'back']]);
            if(ticket.flightId!==FarmLife.get('activeFlight').flightId)throw Error('Leg mismatch');
            window.FarmAirPass.pending=()=>true;
            FarmPage.show('Test cabin','',[['Return',back,'back'],['Test nap',()=>skip(true),'try-nap']]);
          }};
        }""",premium)
    at('wilmington','parents')
    p.evaluate("FarmGame.lane()")
    phone()
    tap('family-pass')
    itinerary=p.locator('#modal').inner_text()
    assert 'Jason, Mei, Luna & Ramya' in itinerary
    assert 'AA6089 · ILM 4:11 PM → CLT 5:37 PM EST' in itinerary
    assert 'AA1847 · CLT 6:59 PM EST → AUS 8:59 PM CST' in itinerary
    assert '1 min to Charlotte' in itinerary and '3 min to Austin' in itinerary and '4 real minutes total' in itinerary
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
    leg=cabin()
    for w,h in [(320,568),(744,340),(390,844)]:
        p.set_viewport_size({'width':w,'height':h})
        p.clock.run_for(180)
        shot('cabin'+str(w))
        assert p.evaluate('modal.scrollWidth<=modal.clientWidth+1')
    tap('keep-flying')
    p.clock.run_for(2900)
    at('austin')
    assert p.evaluate("FarmLife.get('boardingPass').to")=='edmonton'
    walk('board')
    assert active()==leg
    p.evaluate('closeModal()')
    p.clock.fast_forward(leg['hours']*30000)
    p.reload(timeout=30000)
    p.clock.run_for(400)
    assert active()==leg
    assert p.locator('[role=timer]').count(), 'Reload should restore the open flight'
    assert .45<p.locator('progress').evaluate('el=>el.value')<.65
    wait()
    at('edmonton')
    assert not active() and not p.evaluate('FarmFlights.resume()')
    mock_pass()
    phone()
    tap('air-wallet')
    assert p.locator('#modal-title').inner_text()=='Test wallet'
    tap('back')
    assert p.locator('#modal-title').inner_text()=='Flights'
    p.evaluate('closeModal()')
    walk('tickets')
    assert not p.locator('[data-choice=air-wallet]').count()
    tap('stubs')
    assert 'Edmonton' in p.locator('#modal').inner_text()
    tap('departures')
    book('charlotte')
    fly('charlotte','return')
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
    fly('wilmington','nap')
    farm['preview_date'](p,'2027-01-02')
    phone()
    tap('family-pass')
    assert p.locator('[data-choice=family-terminal]').count()
    assert not p.locator('[data-choice=board-flight]').count()
    # A real timer saved by the previous release can still be restored
    # after leaving the rehearsal. It no longer covers the travel scene.
    p.evaluate("""closeModal();FarmLife.merge({activeFlight:{...FarmFlights.family(),
        flightId:'b'.repeat(32),startedAt:Date.now(),endsAt:Date.now()+60000,hours:1}})""")
    assert not p.evaluate('FarmFlights.resume()')
    first=active()
    flight_ids.add(first['flightId'])
    assert first['family'] and first['to']=='charlotte'
    farm['preview_date'](p,'2027-01-03')
    p.clock.fast_forward(first['hours']*60000+5000)
    phone()
    at('charlotte')
    phone()
    assert 'Austin connection' in p.locator('[data-choice=family-pass]').inner_text()
    p.evaluate('closeModal()')
    fly('austin',arrival='rabbit')
    assert 'austin:charlie' not in farm['actors'](p)
    phone()
    assert not p.locator('[data-choice=family-pass]').count()
    book('santabarbara')
    p.evaluate("FarmTowns.airport()")
    mock_pass(True)
    fly('santabarbara','pass')
    walk('tickets')
    book('escondido')
    fly('escondido','pass')
    assert len(flight_ids)==7
    assert p.evaluate("FarmLife.get('usedPasses').length")==8
    # A paid seat is unnecessary even when the game day changes. Leave
    # the cabin in the background beyond its ETA and resume from the phone.
    mock_pass()
    p.evaluate("FarmLife.merge({boardingPass:{from:FarmTowns.key,to:'london',date:FarmPocket.date()}})")
    walk('board')
    tap('board-flight')
    leg=cabin()
    tap('keep-flying')
    farm['preview_date'](p,'2027-01-04')
    p.clock.fast_forward(leg['hours']*60000+5000)
    assert active()==leg
    phone()
    at('london')
    assert not active() and p.evaluate("FarmLife.get('usedPasses').length")==9
    walk('tickets')
    book('sandiego')
    fly('sandiego')
    for destination in ['escondido','sandiego']:
        walk('tickets')
        book(destination)
        fly(destination,'shuttle')
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:run(b)
    print('PASS flight times, offline resume, free landings, coach, family legs and simulated cabin upgrades')
