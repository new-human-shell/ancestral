"""Space Time tabs, locked routes, searchable stops and calendar visits."""
from pathlib import Path
import runpy
import os
from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p,errors=day['household'](browser,10,7)
    p.context.set_offline(True)
    p.set_default_timeout(3500)
    ev=p.evaluate

    def step():
        p.clock.run_for(90)
        assert not errors,errors

    def tap(selector):
        p.locator('#st '+selector).tap()
        step()

    def tab(key):
        tap('[data-st-tab='+key+']')
        assert ev("document.querySelector('#st').dataset.panel")==key

    def row(key):
        tap('[data-destination="'+key+'"]')

    def find(query):
        p.locator('#st [type=search]').fill(query)
        step()

    def show(tab='space'):
        assert ev("name=>FarmSpaceTime.open(name)",tab)
        step()

    def shot(key):
        if os.getenv('SNAPS'):
            p.screenshot(path=Path(os.environ['SNAPS'])/('space-tab-'+key+'.png'))

    def fit():
        sizes=ev("""[modal,...modal.querySelectorAll('.st-list, .st-tabs, .st-tabs button, .st-list button, .st-views')]
          .filter(e=>e.clientHeight && (e.scrollWidth>e.clientWidth+1 || !e.matches('.st-list') && e.scrollHeight>e.clientHeight+1))
          .map(e=>[e.className, e.scrollWidth,e.clientWidth,e.scrollHeight,e.clientHeight,e.innerText.slice(0,18)])""")
        assert not sizes,sizes

    for width,height in [(320,568),(390,844),(740,340)]:
        p.set_viewport_size(dict(width=width,height=height))
        show()
        assert p.locator('.st-tabs button').all_text_contents()==['Space','Time','People','The Narrative','Skills']
        for key in ['space','time','people','narrative','skills']:
            tab(key)
            fit()
            shot(key+str(width))
            assert p.locator('#st .st-list button').count()
            assert ev("""[...modal.querySelectorAll('.st-tabs button,.st-list button')].every(b=>
                b.querySelector('canvas')||b.querySelector('.st-icon img')?.naturalWidth>0)""")
        tab('space')
        tap('[data-st=key]')
        fit()
        shot('key'+str(width))
        assert p.locator('#st [data-destination=waterloo-campus]').count()==1
        assert p.locator('#st [data-destination=roland-grise]').count()==1
        assert p.locator('#st [data-destination=alumni-ilam]').count()==1
        ev('closeModal()')

    for query,place in [('Knights','roland-grise'),('Vikings','hoggard'),('App State','boone'),('Ilam','alumni-ilam')]:
        show('key')
        find(query)
        row(place)
        assert ev('FarmGame.inspect().area')==place

    show()
    find('University of Canterbury')
    row('place-alumni-ilam')
    assert ev("FarmGame.inspect().area==='alumni-ilam'")

    show('people')
    assert set(ev("[...modal.querySelectorAll('[data-destination]')].map(e=>e.dataset.destination)"))==set(ev('FarmPeople.ids'))
    find('Raven')
    row('jing')
    tap('[data-st=back]')
    assert p.locator('#st [type=search]').input_value()=='Raven'
    find('Ramya Kottapalli')
    row('ramya')
    row('study-ramya')
    assert ev("FarmGame.inspect().area==='waterloo-campus'&&FarmDay.time().year===2019")
    assert ev("FarmGame.inspect().actors.some(a=>a.id==='history:ramya')")
    show('people')
    row('mullis')
    row('face')
    assert p.locator('.faces-app [data-profile=mullis]').count()
    ev('closeModal()')

    show('time')
    assert ev("new Set([...modal.querySelectorAll('[data-destination^=luna-] img')].map(i=>i.src)).size===4")
    row('history')
    row('world-1969-07-20')
    assert ev('FarmDogs.day()')==19690720
    show('time')
    row('years')
    row('decade-1990')
    row('year-1998')
    assert ev('FarmDogs.day()')==19980101
    show('time')
    find('Grade 8')
    row('grade-8')
    assert ev("FarmGame.inspect().area==='roland-grise'&&FarmSchoolDays.at('roland-grise').grade===8")
    assert ev("FarmGame.inspect().actors.some(p=>p.id==='past:school-jarrod')")
    show('time')
    find('2022-02-02 10:20')
    row('moment-0')
    assert ev('FarmDogs.day()===20220202&&FarmDay.time().minutes===620')
    show('skills')
    find('cloud')
    row('summon')
    assert ev('!!FarmWeather.cloud()')
    ev("FarmLife.set('age',28);FarmGame.recast()")
    assert not ev("FarmSpaceTime.open('people')||FarmSpaceTime.key('roland')||FarmSpaceTime.school('jason')||FarmSpaceTime.page({rows:[]})")
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
