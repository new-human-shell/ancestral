"""Date forms, landing points, and leaving the terminal in between trips."""
from pathlib import Path
import os,runpy
from playwright.sync_api import sync_playwright
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    page,errors=farm['household'](browser,11,0)
    page.context.set_offline(True)
    page.set_default_timeout(5000)
    def enter(command):
        page.locator('#tty-input').fill(command)
        page.keyboard.press('Enter')
        page.clock.run_for(70)
        assert not errors,errors[:3]
    def laptop():
        page.evaluate('FarmVoid.outlet()')
        for _ in range(25):
            page.clock.run_for(400)
            if page.evaluate('FarmVoid.plugged()'):break
        assert page.evaluate('FarmVoid.plugged()')
        farm['click'](page,'#farm-action')
        farm['click'](page,'[data-laptop-tab=tty]')
        assert not page.evaluate('FarmTTY.root()')
        enter('sudo -s')
        assert page.evaluate('FarmTTY.root()')
    def travel(destination):
        laptop()
        enter('time travel '+destination)
        assert not page.evaluate('FarmTTY.root()'),destination
        return farm['data'](page)
    assert page.evaluate("typeof FarmVoid.travel('2016')==='string'")
    laptop()
    for bad in ['1899','2200','2024-13','2023-02-29','2009 OCT 24:00','2011-11-11 12:60','2016 FEB 30','2016 JAN 00','luna 12']:
        enter('time travel '+bad)
        assert page.evaluate('FarmTTY.root()') and not farm['data'](page)['time']['preview']
    enter('time travel void')
    assert 'The White Spot' in page.locator('#modal').inner_text()
    assert not page.evaluate('FarmTTY.root()')
    farm['click'](page,'#modal .close')
    for destination,area,ymdhm in [
        ('2009','boone',[2009,8,15,725]),
        ('2009-10-01','boone',[2009,9,1,725]),
        ('2010 FEB 1 5:07','ualberta',[2010,1,1,307]),
        ('2010-02','ualberta',[2010,1,1,725]),
        ('2015-09-12','iv-abrego',[2015,8,12,725]),
        ('2016-05-04 12:05','cep-court',[2016,4,4,725]),
        ('2017-08-21','iv-houses',[2017,7,21,725]),
        ('2024-02-29 07:51','cherokee-lane',[2024,1,29,471]),
        ('2025-03-13','rabbit',[2025,2,13,725])]:
        data=travel(destination)
        assert data['area']==area,(destination,data['area'])
        assert [data['time'][k] for k in ('year','month','day','minutes')]==ymdhm,destination
    for age in (8,15,28,5,3):
        data=travel('luna '+str(age))
        assert data['yearAge']==age and not data['time']['preview'],age
    data=travel('home')
    assert data['area']=='rabbit' and data['yearAge']==3 and not data['time']['preview']
    assert not errors,errors
    page.context.close()

if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('Terminal date validation, regional stops, the White Spot, family years and home passed.')
