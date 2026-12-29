"""Travel to both families by date, by airport and by city name from a phone."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import journey
import os,runpy
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,10,15,vacation=True)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    def visit(stamp,room,*names):
        planned=p.evaluate('s=>FarmVoid.plan(s)?.town',stamp)
        assert planned==room,(planned,room,stamp)
        journey(p,stamp)
        assert not errors,errors
        data=farm['data'](p)
        assert data['area']==room,(stamp,data['area'],room)
        cast=farm['actors'](p)
        assert set(names)<=cast.keys(),(stamp,cast)
        return cast
    def lookup(name,place,add=False):
        p.evaluate('FarmKin.book()')
        def select(key):
            p.locator('[data-choice='+key+']').tap()
        def search(name):
            p.locator('[data-kin-rows]').locator('..').locator('input').fill(name)
            p.locator('[data-kin-rows]').get_by_text(name,exact=True).first.tap()
        if add:
            select('kin-known')
            search(name)
        select('kin-list')
        search(name)
        assert place in p.locator('#modal').inner_text(),p.locator('#modal').inner_text()
        if place=='No address in this year':
            assert not p.locator('[data-choice=kin-map]').count()
            p.evaluate('closeModal()')
        else:
            select('kin-map')
            assert p.evaluate('FarmTowns.guiding')==place.lower().replace(' ','')
        assert not errors,errors
    lookup('Satish','Hyderabad')
    lookup('Peter','Charlotte',True)
    lookup('Simba','Hyderabad',True)
    lookup('钟立民','Beijing')
    for bad in ('2023-02-29 London','2020 OCT Atlantis','1987-14 PEK','May New York','2001-05-22 25:03 New York'):
        assert not p.evaluate('s=>FarmVoid.plan(s)',bad)
    visit('1995-04-11','beijing-home','history:father','history:mother','history:mei','past:peter')
    lookup('Peter','Beijing')
    lookup('Ramya','No address in this year')
    assert 'history:mei' not in visit('1995-04-10 PEK','beijing-home','history:father')
    visit('2001-05-22','newyork-home','history:satish','history:roopa','history:ramya')
    lookup('Satish','New York')
    visit('2004 MAY 21 New York','newyork-home','history:ramya')
    visit('2004-05-22','hyderabad-home','history:ramya')
    visit('2012-03-01','hyderabad-home','history:ramya','past:simba')
    assert 'past:simba' not in visit('2012-02-29 HYD','hyderabad-home','history:ramya')
    visit('2013-04-10 Beijing','beijing-home','history:mei','past:peter')
    visit('2013-04-11','losangeles-monterey','history:mei')
    visit('2013-04-11 CLT','briar-pasture','past:peter')
    visit('2014-09-10 12:00 Monterey Park','losangeles-elac','history:mei')
    visit('2014-09-10 17:00 LAX','losangeles-monterey','history:mei')
    visit('2015-04-10 Los Angeles','losangeles-elac','history:mei')
    visit('2015-04-11','iv-street','iv:mei')
    farm['walk'](p,'person','iv:mei','modal',26000)
    assert 'evolutionary psychology' in p.locator('#modal').inner_text()
    visit('2019-05-22','waterloo-campus','history:ramya')
    visit('2020 NOV 4 17:00 Waterloo','waterloo-home','history:uncle','history:ramya')
    visit('2022-05-22','seattle-street','history:ramya')
    visit('2023-08-17','seattle-home','history:ramya','history:cousin','history:aunt')
    visit('2023-09-21','london-street','history:ramya')
    visit('2023-10-31 18:00 London','london-river','history:ramya')
    lookup('Ramya','London')
    visit('2024-02-25','paris-street','history:ramya')
    visit('2024-02-29 17:00','cherokee-lane')
    visit('2024-02-29 17:00 CDG','paris-river','history:ramya')
    visit('2026-12-28 Austin','rabbit','austin:charlie')
    visit('2026-12-28 10:15','parents','luna','mei','ramya')
    journey(p,'home')
    assert farm['data'](p)['area']=='parents' and not farm['data'](p)['time']['preview']
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:run(b)
    print('PASS childhood, trips, airport and city suffixes, lab route, pasture and Wilmington')
