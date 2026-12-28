"""One per-character @, a local civil clock and the live clock."""
from pathlib import Path
from space_access import linked
from playwright.sync_api import sync_playwright
import os, runpy

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,10,7)
    linked(p)
    p.context.set_offline(True)
    p.set_default_timeout(3000)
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

    # On the first flight through time, @ remembers the departure point.
    ev("FarmLondon.travel('moorgate')")
    start=place()
    show()
    assert p.get_by_role('button',name='Go to @').is_disabled()
    edit('2024-02-28','23:59')
    press('go')
    assert place()==start and minute()==[2024,2,28,1439,True]
    wait(2)
    assert minute()==[2024,2,29,1,True]
    show()
    assert 'Moorgate' in p.locator('.st-at').inner_text()
    assert '2026-12-14 · 10:07' in p.locator('.st-at').inner_text()
    press('at')
    assert place()==start and minute()==[2026,12,14,607,True]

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
    p.locator('#st input[type=search]').fill('beijing')
    p.locator('[data-destination=place-beijing-home]').tap()
    press('set-at')
    assert '1995-04-11 · 00:00' in p.locator('.st-at').inner_text()
    press('go')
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
        assert not ev('FarmSpaceTime.goAt()')
        assert ev('FarmSpaceTime.setAt()')==(who in ('Mei','Ramya'))
    ev('FarmGame.refresh({profile:state.profile})')
    assert ev('FarmSpaceTime.goAt()') and place()==airport
    # Corrupt metadata must not move the player or change the clock.
    here=minute()
    ev("FarmLife.set('visitsByAge',{'@':{...FarmLife.get('visitsByAge')['@'],previewDate:'2023-02-29'}})")
    assert not ev('FarmSpaceTime.goAt()')
    assert minute()==here and place()==airport
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:run(browser)
    print('PASS Space Time @, clock-only travel, leap day, live clock, profiles, shared airports')
