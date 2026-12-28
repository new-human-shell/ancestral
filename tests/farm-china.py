"""Jing has one home at a time. Visit all ten maps via in-game doors."""
from pathlib import Path
from space_access import linked
from playwright.sync_api import sync_playwright
import os,runpy
from ways import journey
suite=runpy.run_path(str(Path(__file__).with_name('farm-elsewhere.py')))
farm=suite['farm']
places='fujian-coast fujian-village fujian-home shanghai-bund shanghai-garden changchun-city changchun-park yunnan-city yunnan-hills yunnan-stone'.split()

def run(b):
    p,errors=farm.household(b,10,30)
    linked(p)
    p.context.set_offline(True)
    p.set_default_timeout(4500)
    ev=p.evaluate
    suite['AREAS'][:]=places
    suite['check_maps'](p)
    def choose(k):
        p.locator('[data-choice="'+k+'"]').tap()
        p.clock.run_for(120)
        assert not errors, errors
    def walk(key,where):
        farm.walk(p,'portal',key,where,15000)
        assert not errors,errors
    def snap(k):
        if os.getenv('CHINA_SHOTS'):p.screenshot(path=Path(os.environ['CHINA_SHOTS'])/(k+'.png'))
    def chat():
        farm.walk(p,'person','past:jing','modal')
        assert not p.locator('[data-choice="job"]').count()
        assert not errors,errors
        return p.locator('#modal').inner_text()
    def at(destination,place,age):
        journey(p,destination)
        s=farm.data(p)
        assert s['area']==place,(destination,s['area'])
        ids=ev("""list=>list.flatMap(k=>FarmElsewhere.locals(k,FarmDay.time())
          .filter(p=>p.id==='past:jing').map(p=>[k,p.age,p.appearance.visualAge]))""",places+['jing-landing','jing-flat','jing-club'])
        assert ids==([] if age is None else [[place,age,age]]),ids
        assert ('past:jing' in farm.actors(p))==(age is not None)
        snap(place+destination[:4])
    ev("FarmLife.open('phone')")
    p.locator('[data-shortcut=flights]').tap()
    p.locator('[data-choice=book-flight]').tap()
    for dest in ('changchun','yunnan','fujian','shanghai'):
        assert p.locator('[data-choice=to-'+dest+']').count()==1
    at('1999-12-31 Fujian','fujian-home',None)
    at('2000 Fujian','fujian-home',0)
    assert 'blanket' in chat()
    choose('ring')
    choose('leave')
    at('2008 Fujian','fujian-home',8)
    assert '林' in chat()
    choose('tree')
    choose('leave')
    walk('exit','fujian-village')
    assert farm.data(p)['player']['x']==210
    walk('coast','fujian-coast')
    walk('village','fujian-village')
    walk('fujian-home','fujian-home')
    at('2017-12-31 XMN','fujian-home',17)
    at('2018 Shanghai','shanghai-bund',18)
    assert '三十七号' in chat()
    choose('wait')
    choose('tree')
    assert 'familiar trees' in p.locator('#modal').inner_text()
    choose('leave')
    walk('garden','shanghai-garden')
    walk('bund','shanghai-bund')
    at('2022-10-31 PVG','shanghai-bund',22)
    at('2022-11-01 Yunnan','yunnan-hills',22)
    assert 'November' in chat()
    choose('tree')
    assert '37' in p.locator('#modal').inner_text()
    choose('leave')
    walk('city','yunnan-city')
    walk('stone','yunnan-stone')
    walk('exit','yunnan-city')
    at('2022-11-30 KMG','yunnan-hills',22)
    at('2022-12-01 Shanghai','shanghai-bund',22)
    journey(p,'2026 Changchun')
    walk('park','changchun-park')
    walk('city','changchun-city')
    for key in places:
        ev('id=>FarmGame.visitPlace(id)',key)
        p.clock.run_for(180)
        snap(key)
        assert ev('FarmTowns.key')==key.split('-')[0]
        assert not errors,errors
    ev("FarmSpaceTime.open()")
    p.locator('#st input[type=search]').fill('元阳')
    p.locator('[data-destination=place-yunnan-hills]').tap()
    p.locator('#st [type=date]').fill('2022-11-20')
    p.locator('[data-st=go]').tap()
    p.clock.run_for(180)
    assert 'past:jing' in farm.actors(p) and not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium')) as b:run(b)
    print('PASS ten China maps, Jing aging and moving across five boundaries, Space Time, folding paper and station codes')
