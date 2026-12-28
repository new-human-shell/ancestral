"""The farm's illustrated calendar, family birthdays and seasonal effects."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import importlib.util
import os

spec = importlib.util.spec_from_file_location('farm_day', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p, errors = farm.household(browser, 10, 15)

    def choose(*names):
        for name in names:
            farm.click(p, f'[data-choice="{name}"]')

    def calendar():
        farm.click(p, '#farm-clock')
        farm.click(p, '#life-season')

    def start(year,month,day):
        p.evaluate("d=>FarmDay.previewMoment(Date.UTC(...d,10,15)/60000)",[year,month-1,day])
        p.clock.run_for(150)

    def preview(date):
        calendar()
        p.locator('#season-date').fill(date)
        choose('preview')
        assert p.evaluate('FarmDay.time().preview')

    p.evaluate("state.members[0].birthday='1990-01-17'")
    # A local month grid is all that travels.
    calendar()
    assert p.locator('td [aria-current="date"]').inner_text()=='28'
    assert not p.locator('#season-date, [data-choice]:not([data-dismiss])').count()
    farm.click(p, '[data-month="1"]')
    assert 'Mei' not in p.locator('#modal').inner_text()
    assert not p.locator('td [aria-current="date"]').count()
    farm.click(p, '#modal .close')
    farm.walk(p,'door','home','rabbit')
    calendar()
    farm.click(p, '[data-month="1"]')
    assert 'January 2027' in p.locator('#modal-title').inner_text()
    choose('date1')
    assert 'time travel 2027-01-17' in p.locator('#modal').inner_text()
    assert not p.evaluate('FarmDay.time().preview')
    farm.click(p, '#modal .close')
    start(2027,1,10)
    calendar()
    choose('date1')
    assert p.evaluate('FarmDay.time().day===17')
    assert 'Mei' in p.locator('#modal-title').inner_text()
    choose('pick1', 'undo', 'pick0', 'pick2', 'save')
    assert p.evaluate("FarmLife.get('scraps')[0].date") == '2027-01-17'
    choose('calendar')
    assert not p.locator('[data-choice="local"]').count()
    p.locator('#season-date').fill('2027-01-16')
    choose('preview')
    assert 'time travel 2027-01-16' in p.locator('#modal').inner_text()
    assert p.evaluate('FarmDay.time().day===17')
    farm.click(p, '#modal .close')
    start(2026,12,23)
    calendar()
    choose('date0', *(['pick1', 'pick0']*3), 'pick2', 'save')
    assert p.evaluate("FarmLife.get('scraps')[0].picks.length") == 7
    farm.click(p, '#modal .close')
    start(2026,6,18)
    preview('2026-06-20')
    assert p.evaluate('FarmDay.time().day===20')
    calendar()
    p.evaluate('window.randomBefore=Math.random;Math.random=()=>.41')
    choose('date0')
    p.evaluate('Math.random=window.randomBefore')
    p.clock.run_for(3500)
    choose('pick0')
    assert 'Start again' in p.locator('#modal [role="status"]').inner_text()
    choose(*['pick1']*4, 'save')
    assert p.evaluate("FarmLife.get('scraps')[0].kind") == 'fireflies'
    farm.click(p, '#modal .close')
    start(2026,10,24)
    preview('2026-10-30')
    calendar()
    choose('date0', 'pick2', 'pick0', 'save')
    farm.click(p, '#modal .close')
    p.reload()
    p.clock.run_for(220)
    assert len(p.evaluate("FarmLife.get('scraps')")) == 4
    if farm.data(p)['area']!='rabbit':
        farm.walk(p,'door','home','rabbit')
    calendar()
    choose('album', 'scrap0')
    assert 'Halloween' in p.locator('#modal-title').inner_text()

    choose('walk')
    assert 'time travel 2026-10-31' in p.locator('#modal').inner_text()
    assert not p.evaluate('FarmDay.time().preview')
    start(2010,1,17)
    p.evaluate("FarmLife.open('ualberta')")
    p.clock.run_for(150)
    calendar()
    assert 'January 2010' in p.locator('#modal-title').inner_text()
    assert p.locator('td [aria-current="date"]').inner_text()=='17'
    assert not p.locator('#season-date, [data-choice]:not([data-dismiss])').count()
    assert 'Mei' not in p.locator('#modal').inner_text()
    farm.click(p, '[data-month="1"]')
    assert p.evaluate("FarmDay.time().month===0 && FarmGame.inspect().area==='ualberta'")
    # A transparent layer makes it easy to catch weather leaking indoors.
    effects = p.evaluate("""() => {
      function count(area,month,night){
        let total=0;
        const p={rect:()=>total++,ellipse:()=>total++};
        FarmSeasons.decorate(p,area,{month,night},1,{x:-50,y:0},320,260);
        return total;
      }
      return [count('room',11,true),count('rabbit',4,false),count('town',10,false),
              count('outside',5,true),count('neighborhood',2,false),count('outside',11,true)];
    }""")
    assert effects[:2] == [0, 0] and min(effects[2:]) > 0, effects
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        run(browser)
        browser.close()
    print('PASS read-only travel calendar, local waits, laptop guidance, celebrations and keepsakes.')
