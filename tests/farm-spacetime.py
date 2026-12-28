"""Privileged time and space picker. Exercise the real game on mobile."""
from pathlib import Path
from space_access import linked
from playwright.sync_api import sync_playwright
import os, runpy

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,10,0)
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
    def find(q):
        p.locator('#st input[type=search]').fill(q)
        step()
    def choose(k):
        p.locator('[data-destination="'+k+'"]').tap()
        step()
    def press(k):
        p.locator('[data-st='+k+']').tap()
        step()
    def fit():
        assert ev("modal.scrollWidth<=modal.clientWidth+1&&modal.scrollHeight<=modal.clientHeight+1"),ev('[modal.scrollWidth,modal.clientWidth,modal.scrollHeight,modal.clientHeight]')
    assert ev('FarmSpaceTime.allowed()')
    for width,height in [(320,568),(740,340),(390,844)]:
        p.set_viewport_size({'width':width,'height':height})
        show()
        fit()
        choose('Europe')
        choose('United Kingdom')
        choose('london')
        assert p.locator('#st strong').inner_text()=='Go to London?'
        fit()
        choose('square-mile')
        choose('ldn-moorgate')
        fit()
        press('back')
        find('LON')
        assert p.locator('[data-destination]').first.get_attribute('data-destination')=='london'
        choose('london')
        press('back')
        assert p.locator('#st input[type=search]').input_value()=='LON'
        find('WeWork Moorgate')
        choose('ldn-moorgate')
        p.locator('#st [type=date]').fill('1936-04-12')
        p.locator('#st [type=time]').fill('15:21')
        press('go')
        assert ev("FarmLondon.here()==='moorgate'&&FarmDay.time().year===1936&&FarmDay.time().minutes===921&&!modal.open")
    for date,time,area in [('2023-09-21','10:00','london-street'),('2023-10-31','18:00','london-river'),('2023-11-26','14:00','london-city')]:
        show()
        find('London')
        assert p.locator('[data-destination=place-london-street]').count()
        choose('london')
        p.locator('#st [type=date]').fill(date)
        p.locator('#st [type=time]').fill(time)
        press('go')
        assert ev('FarmGame.inspect().area')==area,area
        if area=='london-city':
            assert ev("FarmLondon.here()==='westminster'")
        else:
            assert ev("FarmGame.inspect().actors.some(a=>a.id==='history:ramya')")
    show()
    find('airport')
    assert p.locator('[data-destination^="air-"]').count()==ev('FarmTowns.all.length')
    choose('air-waterloo')
    press('go')
    assert ev("FarmGame.inspect().area==='airport'&&FarmTowns.key==='waterloo'")
    show()
    find('梅玫')
    choose('place-beijing-home')
    press('go')
    assert ev("FarmGame.inspect().area==='beijing-home'")
    show()
    press('now')
    press('go')
    assert ev("FarmDay.time().year===2026&&!FarmDay.time().preview")
    for stop in ['parents','neighbor-street','parents','rabbit']:
        show()
        find(stop)
        choose('place-'+stop)
        press('go')
        assert ev('FarmGame.inspect().area')==stop,ev('FarmGame.inspect().area')
    ev("FarmLife.set('age',28);FarmGame.recast()")
    assert ev("FarmGame.inspect().viewpoint==='luna'&&!FarmSpaceTime.allowed()&&!FarmSpaceTime.open()")
    ev("FarmLife.set('age',3);FarmGame.recast()")
    for name in ['Mei','Ramya','Luna','Mark']:
        ev("name=>FarmGame.refresh({profile:state.members.find(m=>m.name===name)})",name)
        assert ev('FarmSpaceTime.allowed()')==(name in ['Mei','Ramya']),name
        if name in ['Luna','Mark']:
            assert not ev('FarmSpaceTime.open()')
            assert ev("FarmVoid.warp('1999')!==true")
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:run(browser)
    print('PASS Space Time, London hierarchy, search, calendar, airport and role checks')
