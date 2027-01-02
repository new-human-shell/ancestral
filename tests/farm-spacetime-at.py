"""One per-character @, a local civil clock and the live clock."""
from pathlib import Path
from space_access import linked
from playwright.sync_api import sync_playwright
import os, runpy

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def doorstep(p,city):
    s=farm['data'](p)
    assert p.evaluate('!modal.open && FarmTowns.key')==city
    assert not s['time']['preview'] and not s['time']['ticking'] and s['yearAge']==3
    assert not s.get('sitting') and not s['asleep']
    if city=='wilmington':
        assert s['area']=='parents-yard'
        door=next(t for t in s['targets'] if t['id']=='front')
    else:
        assert s['scene']=='outside'
        door=next(t for t in s['doors'] if t['id']=='home')
    assert s['player']['x']==door['x'] and 0<s['player']['y']-door['y']<=22,(s['player'],door)

def run(browser):
    p,errors=farm['household'](browser,10,7)
    linked(p)
    p.context.set_offline(True)
    p.set_default_timeout(3000)
    p.set_default_navigation_timeout(30000)
    ev=p.evaluate
    def step():
        p.clock.run_for(100)
        assert not errors,errors
    def show():
        assert ev('FarmSpaceTime.open()')
        step()
    def press(k):
        p.locator('[data-st='+k+']').tap()
        step()
    def edit(date,clock):
        p.locator('#st [type=date]').fill(date)
        p.locator('#st [type=time]').fill(clock)
        step()
    def place():
        return ev('''() => {
            const {scene,map,house,x,y,face}=FarmDay.position()
            return {scene,map,house,x,y,face,city:FarmTowns.key}
        }''')
    def minute():
        return ev('''() => {
            const {year,month,day,minutes,ticking}=FarmDay.time()
            return [year,month+1,day,minutes,ticking]
        }''')
    def wait(n):
        p.clock.fast_forward(n*60000)
        step()

    # On the first trip, @ still means home on the live clock.
    ev("FarmLondon.travel('moorgate')")
    start=place()
    show()
    assert p.get_by_role('button',name='Go to @').is_enabled()
    assert 'Pflugerville' in p.locator('.st-at').inner_text()
    edit('2024-02-28','23:59')
    press('go')
    assert place()==start and minute()==[2024,2,28,1439,True]
    wait(2)
    assert minute()==[2024,2,29,1,True]
    show()
    assert 'Pflugerville' in p.locator('.st-at').inner_text()
    assert not ev("FarmLife.get('visitsByAge')?.['@']")
    press('at')
    doorstep(p,'austin')
    assert minute()==[2026,12,14,609,False]
    ev("FarmLondon.travel('moorgate')")

    # Pausing the clock leaves the player in place on an album day too.
    show()
    edit('1995-04-11','00:00')
    press('run')
    press('go')
    wait(3)
    assert place()==start and minute()==[1995,4,11,0,False]
    # Set @ always bookmarks the player, even with a pending destination.
    show()
    edit('2023-10-31','19:42')
    p.locator('#st input[type=search]').fill('梅玫')
    press('set-at')
    assert '1995-04-11 · 00:00' in p.locator('.st-at').inner_text()
    p.locator('[data-destination=place-beijing-home]').tap()
    assert place()['map']=='beijing-home' and minute()==[2023,10,31,1182,False]
    p.reload()
    step()
    show()
    press('at')
    assert place()==start and minute()==[1995,4,11,0,False]
    show()
    press('now')
    press('go')
    assert place()==start and ev('!FarmDay.time().preview')
    assert minute()==[2026,12,14,612,False]

    # A shared airport has to restore its own city, not the one left behind.
    ev("FarmTowns.arrive('waterloo')")
    airport=place()
    assert ev('FarmSpaceTime.setAt()')
    ev("FarmTowns.arrive('beijing')")
    assert ev('FarmSpaceTime.goAt()')
    assert place()==airport,place()
    # No ambient access to another player’s @ or the ability to replace it.
    for who in ['Mei','Ramya','Mark','Luna']:
        ev("name=>FarmGame.refresh({profile:state.members.find(m=>m.name===name)})",who)
        if who in ('Mei','Ramya','Luna'):
            assert ev('FarmSpaceTime.at().home') and ev('FarmSpaceTime.goAt()')
            doorstep(p,'austin')
            assert ev('FarmSpaceTime.resetAt()')
        else:
            assert not ev('FarmSpaceTime.goAt()||FarmSpaceTime.resetAt()')
        assert ev('FarmSpaceTime.setAt()')==(who in ('Mei','Ramya','Luna'))
    ev('FarmGame.refresh({profile:state.profile})')
    assert ev('FarmSpaceTime.goAt()') and place()==airport
    # Corrupt metadata must not move the player or change the clock.
    here=minute()
    ev("FarmLife.set('visitsByAge',{'@':{...FarmLife.get('visitsByAge')['@'],previewDate:'2023-02-29'}})")
    assert not ev('FarmSpaceTime.goAt()')
    assert minute()==here and place()==airport
    # A corrupt or obsolete departure can still be cleared.
    show()
    press('reset-at')
    doorstep(p,'austin')
    assert not errors,errors
    p.close()

def holiday(browser):
    p,errors=farm['household'](browser,10,7,vacation=True)
    linked(p)
    p.context.set_offline(True)
    p.set_viewport_size(dict(width=320,height=568))
    ev=p.evaluate
    def shot(name):
        if os.getenv('SNAPS'):p.screenshot(path=os.path.join(os.environ['SNAPS'],name+'.png'))
    def press(name):
        p.locator('[data-st='+name+']').tap(timeout=5000)
        p.clock.run_for(130)
        assert not errors,errors
    assert ev("FarmTowns.key==='wilmington'&&FarmSpaceTime.at().map==='parents-yard'")
    ev("""FarmGame.goHome();FarmLife.set('age',5);
          FarmDay.previewMoment(Date.UTC(1995,3,11,9,30)/60000,true);
          FarmSpaceTime.setAt();FarmSpaceTime.open()""")
    shot('custom-at')
    # A previous automatic bookmark has the same format as a personal one.
    assert ev("FarmSpaceTime.at().townId==='austin'")
    press('reset-at')
    doorstep(p,'wilmington')
    assert ev("FarmLife.get('visitsByAge')[5].previewDate==='1995-04-11'")
    p.reload()
    p.clock.fast_forward(120000)
    ev("FarmSpaceTime.open()")
    assert 'Wilmington' in p.locator('.st-at').inner_text()
    shot('home-at')
    press('at')
    doorstep(p,'wilmington')
    assert ev("FarmDay.time().minutes===609")
    ev("FarmFlights.open()")
    p.tap('[data-choice=family-pass]')
    shot('family-pass')
    assert 'AA6089' in p.inner_text('#modal') and 'AA1847' in p.inner_text('#modal')
    ev("closeModal()")
    ev("FarmTogether.worldId=()=>'shared';FarmWorld.clock(Date.parse('2027-01-01T07:30:00Z'))")
    for role in ['jason','mei','luna','ramya']:
        ev("role=>FarmGame.refresh({profile:FarmLife.storyActor(role)})",role)
        ev("FarmLondon.travel('bank');FarmSpaceTime.setAt();FarmSpaceTime.open()")
        press('reset-at')
        doorstep(p,'wilmington')
        assert ev("FarmTowns.vacation(FarmDay.time())&&!!FarmFlights.family()"),role
        assert ev("FarmKin.roster().filter(c=>['jason','mei','ramya','luna'].includes(c.id)).every(c=>c.city==='wilmington')"),role
        assert ev("['jason','mei','ramya','luna'].every(k=>FarmTowns.cityFor(FarmGame.routineFor(k).place)==='wilmington')"),role
    # Even at 320px, the destination and status get full lines below the buttons.
    ev("FarmWorld.clock(Date.parse('2027-01-02T14:48:00Z'));FarmSpaceTime.open()")
    assert p.locator('#st-mark span').inner_text()=='Susie and Mark’s house'
    assert p.locator('#st-mark time').inner_text()=='Travel day · Now'
    assert p.locator('.st-at').evaluate('''group=>{
        const mark=group.querySelector('#st-mark'), box=mark.getBoundingClientRect();
        const buttons=[...group.querySelectorAll('button')].map(b=>b.getBoundingClientRect()).filter(b=>b.width);
        const range=document.createRange();
        return buttons.length===4 && buttons.every(b=>b.top===buttons[0].top && b.bottom<=box.top)
            && box.width>=group.clientWidth*.95 && group.scrollWidth<=group.clientWidth
            && [...mark.children].every(el=>{range.selectNodeContents(el);return range.getClientRects().length===1});
    }''')
    shot('travel-day-at')
    ev('closeModal()')
    # All devices at the shared house display Chicago time. Departure is
    # one hour later on the Wilmington clock than on that clock.
    ev("FarmWorld.clock(Date.parse('2027-01-02T21:10:00Z'))")
    assert ev("FarmDay.time().minutes===15*60+10&&FarmSpaceTime.at().townId==='wilmington'")
    # An old flight, a private date and a picker left open must not pin @.
    ev("""FarmLife.set('familyFlightLeg',2);
          FarmDay.previewMoment(Date.UTC(2012,0,1)/60000);
          FarmSpaceTime.open()""")
    press('reset-at')
    assert ev("FarmGame.inspect().area==='airport'&&FarmTowns.key==='wilmington'")
    ev("FarmSpaceTime.open()")
    ev("FarmWorld.clock(Date.parse('2027-01-02T21:11:00Z'))")
    assert ev("FarmSpaceTime.at().map==='return-aa6089'&&!FarmTowns.vacation(FarmDay.time())")
    press('at')
    assert ev("FarmGame.inspect().area==='return-aa6089'")
    assert ev('FarmDay.time().minutes===15*60+11')
    ev("FarmGame.goHome();FarmSpaceTime.open('skills')")
    p.tap('[data-destination=reset-at]')
    assert ev("FarmGame.inspect().area==='return-aa6089'")
    ev("FarmWorld.clock(Date.parse('2027-01-03T18:00:00Z'))")
    # A later live family stay wins over a conflicting preview and expires.
    ev("""FarmTogether.staying=()=>true;
          FarmDay.previewMoment(Date.UTC(2005,1,2)/60000);
          FarmSpaceTime.resetAt()""")
    doorstep(p,'wilmington')
    ev("FarmTogether.staying=()=>false;FarmSpaceTime.goAt()")
    doorstep(p,'austin')
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            holiday(browser)
            run(browser)
    print('PASS Space Time @, clock-only travel, leap day, live clock, profiles, shared airports')
