"""January 2 itinerary through live launch, foreground, Space Time and the travel scenes."""
from datetime import datetime
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
rows = [
    ('2027-01-02T00:00-05:00','wilmington','parents-yard'),
    ('2027-01-02T13:40-05:00','wilmington','return-to-ilm'),
    ('2027-01-02T14:10-05:00','wilmington','airport'),
    ('2027-01-02T16:11-05:00','wilmington','return-aa6089'),
    ('2027-01-02T17:37-05:00','charlotte','airport'),
    ('2027-01-02T18:59-05:00','charlotte','return-aa1847'),
    ('2027-01-02T20:59-06:00','austin','airport'),
    ('2027-01-02T21:30-06:00','austin','return-garage'),
    ('2027-01-02T21:40-06:00','austin','return-explorer'),
    ('2027-01-02T22:15-06:00','austin','outside'),
]

def run(browser):
    p, errors = farm['household'](browser)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    p.set_default_navigation_timeout(60000)
    ev = p.evaluate
    def read():
        return ev("[FarmTowns.key,FarmDay.position().map]")
    def go_live(stamp):
        p.clock.set_system_time(datetime.fromisoformat(stamp))
        assert ev('FarmSpaceTime.resetAt()')
        assert not ev('FarmDay.time().preview')
    # A saved pass from the old one-minute flight must not send anyone on ahead.
    ev("FarmLife.set('familyFlightLeg',2)")
    for stamp,city,where in [
        ('2027-01-02T09:00-05:00','wilmington','parents'),
        ('2027-01-02T16:15-05:00','wilmington','return-aa6089'),
        ('2027-01-02T21:58-05:00','charlotte','return-aa1847')]:
        go_live(stamp)
        for role in ['mei','luna','ramya']:
            routine=ev("r=>FarmGame.routineFor(r)",role)
            assert routine['place']==where,(stamp,role,routine)
        assert not ev("FarmKin.roster().some(c=>['mei','luna','ramya'].includes(c.id)&&c.city!==FarmTowns.key)")
        ev("FarmTowns.arrive('austin')")
        assert ev("FarmTowns.key")== 'austin'
        assert not ev("FarmGame.inspect().actors.some(a=>['mei','luna','ramya'].includes(a.role))")
    before = None
    for stamp, city, area in rows:
        assert ev("s=>FarmReturnTrip.at(Date.parse(s)-1)?.map||null", stamp) == before
        go_live(stamp)
        assert read() == [city,area], (stamp,read())
        if area not in ('outside','parents-yard'):
            for person in ['mei','jason','ramya','luna']:
                routine = ev("r=>FarmGame.routineFor(r)",person)
                assert (routine['place'],routine['townId']) == (area,city),routine
        before = area
    assert not ev("FarmReturnTrip.at(Date.parse('2027-01-03T00:00-06:00'))")
    go_live(rows[4][0])
    for role in ['mei','ramya','jason']:
        ev("r=>FarmKin.start(r)",role)
        assert read() == ['charlotte','airport'] and ev('FarmLife.role') == role
        assert ev('FarmFlights.family().from') == 'charlotte'
    ev("FarmLondon.travel('bank');FarmSpaceTime.setAt()")
    bookmark = ev('FarmSpaceTime.at()')
    p.reload()
    p.clock.run_for(350)
    assert read() == ['charlotte','airport']
    assert ev('FarmSpaceTime.at()') == bookmark
    assert ev('FarmSpaceTime.goAt()') and read() == ['london',bookmark['map']]
    # Preview the SUV via the normal clock picker without changing the bookmark.
    ev('FarmSpaceTime.open()')
    p.locator('#st [type=date]').fill('2027-01-02')
    p.locator('#st [type=time]').fill('13:50')
    assert p.locator('[data-trip-zone]').is_visible()
    p.locator('[data-st=go]').tap()
    p.clock.run_for(120)
    assert read() == ['wilmington','return-to-ilm']
    state=farm['data'](p)
    assert state['player']['x']==151 and state['player']['y']==83, state['player']
    cast={a['role']:(a['x'],a['y']) for a in state['actors']}
    assert cast.items() >= {'ramya':(75,132),'luna':(158,132),'mei':(117,132),'susie':(85,83)}.items(),cast
    farm['walk'](p,'look','pink-pack','modal')
    assert 'waffles' in p.locator('#modal').inner_text()
    p.locator('[data-choice=right-pocket]').tap()
    assert 'forest-green water bottle' in p.locator('#modal').inner_text()
    ev('closeModal();FarmLondon.travel("bank")')
    p.clock.fast_forward(30*60000)
    assert read()[0]=='london'
    # A real foreground entry resolves the current stage but keeps the personal @.
    ev("document.dispatchEvent(new Event('visibilitychange'))")
    assert read()==['charlotte','airport'] and ev('FarmSpaceTime.at()')==bookmark
    assert ev('FarmSpaceTime.resetAt()') and ev('FarmSpaceTime.at().home')
    # Manually starting a drive starts its own ETA. A saved ride can be resumed.
    go_live('2027-01-02T11:00-05:00')
    ev('FarmOverworld.open()')
    p.locator('[data-map=drives]').tap()
    p.locator('[data-choice=return-to-ilm]').tap()
    p.locator('[data-choice=navigate-at]').tap()
    assert read()==['wilmington','return-to-ilm'] and ev('!!FarmSpaceTime.at().drive')
    ev("FarmLondon.travel('bank');FarmSpaceTime.goAt()")
    assert read()==['wilmington','return-to-ilm']
    p.clock.fast_forward(30*60000)
    p.clock.run_for(1500)
    assert read()==['wilmington','airport'],read()
    assert ev('FarmSpaceTime.goAt()') and read()==['wilmington','airport']
    assert ev('FarmSpaceTime.resetAt()') and read()==['wilmington','parents-yard']

    # Start at each gate and walk to baggage claim past both usable restrooms.
    for city,shop in [('wilmington','Port City Java'),('charlotte','1897 Market'),('austin','Amy’s Ice Creams')]:
        ev('city=>FarmTowns.arrive(city)',city)
        hall=city+'-terminal-hall'
        farm['walk'](p,'portal','concourse',hall)
        targets=farm['data'](p)['targets']
        assert shop in [t['label'] for t in targets]
        for room,fixture in [('men','urinal'),('women','stall-0')]:
            farm['walk'](p,'portal',room,city+'-terminal-'+room,24000)
            farm['walk'](p,'restroom',fixture,'restroom')
            assert farm['data'](p)['player']['face']=='up'
            farm['back'](p)
            assert not farm['data'](p).get('sitting')
            farm['walk'](p,'portal','exit',hall)
        farm['walk'](p,'look','claim','modal',24000)
        assert 'suitcases' in p.locator('#modal').inner_text()
        ev('closeModal()')
    for stamp,flight,count in [(rows[3][0],'return-aa6089',50),(rows[5][0],'return-aa1847',190)]:
        go_live(stamp)
        farm['walk'](p,'look','chart-jason','modal')
        assert p.locator('[data-seat]').count()==count
        for person,seat in [('mei','9A'),('luna','9B'),('ramya','9C'),('jason','8A')]:
            p.locator('[data-passenger='+person+']').tap()
            p.locator('[data-seat="'+seat+'"]').tap()
        p.locator('[data-choice=seat-done]').tap()
        coords=ev("id=>FarmReturnCabins.spots(id)",flight)
        feet=farm['data'](p)['player']
        assert (feet['x'],feet['y'])==(coords['jason']['x'],coords['jason']['y'])
        assert coords['mei']['y']==coords['luna']['y'] and coords['mei']['x']!=coords['luna']['x']
    # The family can actually leave the cabin for the destination terminal.
    ev('FarmGame.back()')
    assert read()==['austin','airport']
    go_live(rows[4][0])
    ev("FarmTowns.arrive('austin')")
    assert ev("FarmFollow.start('mei')")=='' and read()==['charlotte','airport']
    ev('FarmFollow.stop()')
    assert not ev('FarmFollow.target') and read()==['charlotte','airport']
    ev("FarmSixChurch.admin=()=>true;FarmFaces.open(null,'visit')")
    p.locator('[data-visit-mode]').tap()
    p.locator('[data-person=mei]').tap()
    assert read()==['austin','outside'],read()
    ev("FarmFaces.open(null,'visit')")
    p.locator('[data-person=mei]').tap()
    assert read()==['charlotte','airport'],read()
    # Profiles and home visits use the existing shared Wilmington house.
    for person in ['gage','campbell']:
        assert ev("id=>FarmPeople.profile(id).home.city",person)=='wilmington'
        assert ev("id=>FarmGame.visitFace(id,true)",person)
        assert read()==['wilmington','neighbor-gage'],read()
    assert ev('''FarmKin.customHouses([{id:'home',residents:[]},
        {id:'kin-1',residents:[{name:'Gage'},{name:'Campbell Tillotson'}]},
        {id:'kin-2',residents:[{name:'Campbell Smith'}]}]).map(h=>h.id)''')==['home','kin-2']
    ev("FarmFaces.open('mark')")
    for _ in range(2):
        assert 'University of Texas at Austin' in p.locator('#modal').inner_text()
        p.locator('#faces-grug').click()
    ev('closeModal()')
    ev("FarmGame.refresh({profile:FarmLife.storyActor('mark')})")
    assert not ev('FarmReturnTrip.live()') and not ev('FarmSpaceTime.resetAt()')
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
            run(b)
    print('PASS January 2 travel boundaries, launch, family seats, luggage, clock rehearsal and bookmarks')
