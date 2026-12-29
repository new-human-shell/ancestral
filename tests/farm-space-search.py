"""One-tap jumps are separate from Follow and honor the current world clock."""
from pathlib import Path
import os, runpy
from playwright.sync_api import sync_playwright
from space_access import linked
farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,10,0)
    linked(p)
    p.context.set_offline(True)
    p.set_default_timeout(3500)
    ev=p.evaluate
    def options(q):
        if not ev('modal.open'):
            assert ev('FarmSpaceTime.open()')
        field=p.locator('#st [type=search]')
        assert field.get_attribute('placeholder')=='Person, place or time'
        field.fill(q)
        assert not errors,errors
        return p.locator('.st-list [data-destination]')
    def go(q,enter=False):
        first=options(q).first
        print(q,first.inner_text(),flush=True)
        if enter:p.locator('#st [type=search]').press('Enter')
        else:first.tap()
        p.clock.run_for(100)
        assert ev('!modal.open&&!FarmFollow.target'),ev('modal.innerText')
        assert not errors,errors
    initial=p.viewport_size
    for width,height in [(390,316),(320,360),(360,480)]:
        p.set_viewport_size(dict(width=width,height=height))
        rows=options('M')
        assert rows.first.inner_text().startswith('Mei')
        assert rows.first.bounding_box()['y']+rows.first.bounding_box()['height']<=height
        assert ev("modal.scrollWidth<=modal.clientWidth+1")
        p.locator('#st [type=search]').press('Enter')
        assert ev("modal.open") and rows.count()>1
    p.set_viewport_size(initial)
    for q,code in [('北京','beijing'),('London','london'),('Beijing','beijing')]:
        results=options(q)
        assert results.first.get_attribute('data-destination')==code
        assert not any(' › '+code.title() in line for line in results.all_inner_texts())
    assert ev("FarmVoid.plan('2026-12-14 SAN').town === 'san-diego-city'")
    assert ev("FarmVoid.plan('2026-12-14 Escondido').town === 'cherokee-lane'")
    for query,place in [('Zoo','san-diego-zoo'),('Safari Park','safari-park'),('Zoo Friends','san-diego-friends'),
                        ('Peppa','san-diego-friends'),('Bluey','san-diego-friends')]:
        assert options(query).first.get_attribute('data-destination')=='place-'+place,query
    for query in ['Xiang','Luna']:
        assert options(query).filter(has_text='Zoo').count(),query
    go('Old Jewry')
    assert ev("FarmLondon.here()==='jewry'")
    go('Ramya',True)
    assert ev("FarmGame.inspect().actors.some(a=>a.role==='ramya'&&Math.hypot(a.x-FarmGame.inspect().player.x,a.y-FarmGame.inspect().player.y)<43)")
    go('Daniel Sneezer')
    assert ev("FarmGame.inspect().actors.some(a=>a.name==='Daniel Sneezer'||a.id.includes('sneezer'))"),ev("FarmGame.inspect().actors.map(a=>[a.id,a.name])")
    assert options('EP').first.inner_text().startswith('Emily')
    assert options('Satish').first.inner_text().startswith('Satish')
    for q in ['2027-02-29','25:00','9:72 am']:
        assert options(q).count()==0
    for q,date,minutes in [('1996','1996-01-01',600),('2/29/1996','1996-02-29',600),('noon','1996-02-29',720),('10:30 pm','1996-02-29',1350),('January 2, 2027 4:11 pm','2027-01-02',971),('midnight','2027-01-02',0)]:
        go(q)
        assert ev('FarmDay.time().minutes')==minutes
        assert ev("FarmDogs.day(FarmDay.time())")==int(date.replace('-','')),ev('FarmDay.time()')
    go('Now')
    assert ev("!FarmDay.time().preview")
    ev("window.realPose=FarmTogether.pose;FarmTogether.pose=k=>k==='mei'?{...FarmGame.presence(),place:'panera',x:95,y:120,face:'up'}:null")
    go('Mei')
    assert ev("FarmGame.inspect().area==='panera'&&!FarmFollow.target")
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:run(browser)
    print('PASS Space Time people, places, aliases, clock queries, live and routine visits')
