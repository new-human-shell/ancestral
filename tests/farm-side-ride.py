"""Gage and Campbell have separate schedules and can visit without a player
summoning them. Follow a bell between three invitees, then take the night ride."""
from pathlib import Path
from ways import reveal
from playwright.sync_api import sync_playwright
import importlib.util
import os

spec=importlib.util.spec_from_file_location('farm',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p,errors=farm.household(browser,11,0)
    p.set_default_timeout(3300)
    p.context.set_offline(True)
    def body():return p.locator('#modal').inner_text()
    def save():return p.evaluate("FarmLife.get('lightRide',{})")
    def area():return farm.data(p)['area']
    def check(n=130):
        p.clock.run_for(n)
        assert not errors,errors
        if p.locator('.little-life').count():
            assert p.locator('.little-life').evaluate('n=>n.scrollWidth<=n.clientWidth+2'),body()
    def shot(n):
        if os.environ.get('RIDE_SHOTS'):p.screenshot(path='/tmp/ride-'+n+'.png')
    def hit(sel):
        button=p.locator(sel)
        assert button.count()==1,(sel,body())
        reveal(p, button)
        button.evaluate('n=>n.scrollIntoView({block:"center",behavior:"instant"})')
        box=button.bounding_box()
        p.touchscreen.tap(box['x']+box['width']/2,box['y']+box['height']/2)
        check()
    def pick(*keys):
        for k in keys:hit(f'[data-choice="{k}"]')
    def close():hit('#modal .close')
    def op(k):
        p.evaluate("k=>FarmLife.open(k)",k)
        check()
    def walk(key,kind='look',to='modal'):
        farm.walk(p,kind,key,to,27500)
        check()
    def portal(key,k):walk(key,'portal','neighbor-'+k)
    def person(k):walk('past:neighbor-'+k,'person')
    def moment(diff,h,m=0):
        p.evaluate('n=>FarmDay.previewMoment(n)',(origin+diff)*1440+60*h+m)
        check(220)
    def reload():
        p.reload()
        check(240)
    origin=p.evaluate('FarmNeighbors.day()')
    op('neighbor-gage')
    person('gage')
    pick('spokes','sit')
    assert 'patches' in body()
    close()
    op('neighbor-street')
    portal('cutting','cutting')
    shot('cutting')
    portal('wheelhouse','shed')
    shot('shed')
    walk('stand')
    shot('wheel')
    pick('spin')
    check(1150)
    assert 'Number 2' in body()
    pick('loose','spoke-2','tight','spoke-5','tight','spoke-6','loose','spin')
    check(1150)
    assert save()['trueDay']==origin
    pick('bundle','light')
    close()
    walk('peg')
    pick('share')
    assert save()['key']=='share'
    close()
    op('neighbor-cutting')
    portal('bluerow','glass')
    shot('glass')
    walk('expose')
    pick('print')
    assert 'Slide right' in body()
    pick('other','right')
    shot('mask')
    close()
    reload()
    op('ride-glass')
    pick('right','up','print','shade','shade')
    assert save()['color']==1 and save()['dark']=='shade'
    close()

    # The front step honors the household's first book before side visits.
    p.evaluate("FarmLife.set('firstCopy',true);FarmLife.set('copyOpened',true)")
    moment(1,8,25)
    op('doorbell')
    assert 'Gage' in body() and 'visitor' in body()
    shot('knock')
    pick('reply','answer-1')
    assert 'three laps' in body()
    close()
    op('neighbor-gage')
    person('oona')
    assert 'Oona' in body()
    close()
    moment(1,11,0)
    op('neighbor-campbell')
    person('ike')
    close()
    moment(1,17,20)
    op('doorbell')
    assert 'Campbell' in body()
    pick('reply','answer-1','invite','save','seat-Luna')
    assert save()['promise']=='Luna' and len(save()['knocks'])==2
    close()

    # The bell belongs to three people at entirely different times of day.
    op('neighbor-cutting')
    portal('bakehouse','oven')
    shot('oven')
    walk('bell')
    pick('turn')
    assert save()['bell']==1
    close()
    moment(2,7,40)
    op('neighbor-cutting')
    portal('last','stairs')
    shot('stairs')
    person('ike')
    pick('parcel')
    close()
    moment(2,8,40)
    op('neighbor-glass')
    person('clem')
    pick('parcel','flag')
    close()
    moment(2,18)
    op('neighbor-oven')
    person('oona')
    pick('parcel')
    assert save()['bell']==4 and not save()['felt']
    pick('invite')
    shot('invitation')
    pick('night')
    assert area()=='neighbor-cutting'
    assert set(farm.actors(p))=={'past:neighbor-'+k for k in ['gage','campbell','ike','oona','clem']}
    pick('ride','seat-Luna','fire')
    assert 'handlebars' in body()
    pick('pedal','coast')
    check(420)
    shot('ride')
    pick('fire')
    assert 'flour paper' in body()
    shot('beam')
    pick('next','coast','fire')
    assert 'parapet' in body()
    pick('retry','pedal','pedal','pedal','park')
    assert save()['progress']['step']==6
    reload()
    op('ride-invite')
    pick('resume','fire','next','shield','next')
    shot('fourth')
    assert save()['runs'][0]['shown']==['lit','lit','quiet']
    assert save()['runs'][0]['person']=='Luna'
    pick('album')
    shot('album')
    close()

    # Time can pass without a player in the room. A late visit yields a
    # separate paper negative and the next show is still available.
    moment(11,12)
    op('ride-invite')
    pick('album')
    assert 'In your letterbox' in body()
    pick('older')
    assert 'Luna' in body()
    close()
    p.set_viewport_size({'width':320,'height':642})
    op('neighbor-shed')
    person('gage')
    pick('sit')
    assert 'chairs' in body(),body()
    close()
    person('gage')
    pick('gift','carry','other','carry','turn')
    assert 'face out' in body() and len(save()['passed'])==2
    close()
    moment(12,13,40)
    op('neighbor-glass')
    person('campbell')
    pick('work')
    assert area()=='neighbor-glass'
    walk('portraits')
    pick('invite','night','ride','seat-Gage')
    for _ in range(3):pick('coast','fire','next')
    assert len(save()['runs'])==2
    close()
    p.set_viewport_size({'width':700,'height':350})
    op('overworld')
    hit('[data-district="spokes"]')
    hit('[data-place="neighbor-stairs"]')
    pick('local-visit')
    assert area()=='neighbor-stairs'
    walk('glasshouse')
    pick('chair')
    assert save()['dark']=='chair'
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        run(browser)
        browser.close()
    print('PASS Side street visits, guests, workshop, layered paper, silent bell, calendar, ride and missed letters')
