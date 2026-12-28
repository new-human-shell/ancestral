"""One London street across the boundary, and its places on real game time."""
from pathlib import Path
import os, runpy
from playwright.sync_api import sync_playwright
from ways import journey

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,10,0)
    p.set_default_timeout(4200)
    p.context.set_offline(True)
    ev=p.evaluate
    def act(k):
        p.locator('[data-choice='+k+']').tap()
        p.clock.run_for(200)
        assert not errors,errors
    def look(k):
        farm['walk'](p,'look',k,'modal',9000)
        assert not errors,errors
    def stand(k):
        ev("id=>FarmLondon.travel(id)",k)
        p.clock.run_for(100)
        assert ev("FarmLondon.here()")==k,k
    def money():
        return ev('[state.farm?.coins??1000,FarmLife.get("londonAccount",0)]')
    def words():
        return p.locator('#modal').inner_text()
    ev("FarmGame.visitPlace('london-street')")
    farm['walk'](p,'portal','london-city','london-city',18000)
    ev("FarmGame.standWhere({scene:'inside',map:'london-city',x:1300,y:678,face:'right'})")
    p.keyboard.down('ArrowRight')
    p.clock.run_for(1400)
    p.keyboard.up('ArrowRight')
    assert ev("FarmGame.inspect().area==='london-city'&&FarmGame.inspect().player.x>1350")
    assert 'Now entering City of London' in p.locator('body').inner_text()
    journey(p,'1936 Paddington')
    look('paddington')
    assert '1912' in words() and p.locator('canvas[aria-label*="Alan Turing"]').count()
    ev("closeModal()")
    stand('moorgate')
    look('atm-moorgate')
    old,account=money()
    assert 'mine cart' in words() and p.locator('[data-choice=deposit]').count()==0
    act('done')
    stand('westminster')
    look('atm-westminster')
    assert 'mine cart' in words() and p.locator('[data-choice=withdraw]').count()==0
    assert money()==[old,account]
    act('done')
    stand('host')
    look('host')
    act('sleep')
    assert 'Out you go' in words() and money()[0]==old-10
    assert ev("FarmDay.time().minutes")==480
    act('done')
    look('host')
    assert 'No vacancies' in words()
    act('done')
    for k in ev('FarmLondon.nodes.map(s=>s.id)'):
        stand(k)
        look(k)
        if k=='moorgate':
            act('work')
            assert p.locator('[data-laptop-tab=tty]').count()
        ev('closeModal()')
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium')) as browser:
            run(browser)
    print('PASS London on foot, City threshold, time travel, 25 stops, cash and hostel checkout')
