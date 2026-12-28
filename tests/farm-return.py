"""One-tap return, deliberately revisit four years, clock-safe invitations."""
from datetime import datetime,timezone
from pathlib import Path
from ways import reveal
from playwright.sync_api import sync_playwright
import os, runpy

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,21,32)
    p.context.set_offline(True)
    p.set_default_navigation_timeout(20000)
    p.set_default_timeout(3200)
    def data():return farm['data'](p)
    def act(js):
        p.evaluate("()=>{"+js+"}")
        p.clock.run_for(135)
        assert not errors,errors
    def tap(sel):
        el=p.locator(sel)
        assert el.count()==1,(sel,p.evaluate('modal.innerText'),errors)
        reveal(p, el)
        el.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
        r=el.bounding_box()
        assert r and r['width']>0 and r['height']>0
        p.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2)
        p.clock.run_for(160)
        assert not errors,errors
    def pick(k):tap('#modal [data-choice="'+k+'"]')
    def here():
        s=data()
        assert s['yearAge']==3 and s['area']=='rabbit' and not s['time']['preview'],s['area']
        assert not p.evaluate("modal.open")
        assert not p.locator('#farm-now').is_visible()
    def same(a):
        b=data()
        assert b['area']==a['area'] and b['yearAge']==a['yearAge'],(a['area'],b['area'])
        assert all(a['time'][k]==b['time'][k] for k in ['day','month','year','minutes','preview'])
        assert all(a['player'][k]==b['player'][k] for k in ['face','x','y']),(a['player'],b['player'])
    points={}
    for n,place in [(5,'row-wash'),(8,'noon-hall'),(15,'edmonton'),(28,'santabarbara')]:
        act(f"FarmLife.open('era',{n});FarmGame.visitPlace('{place}')")
        if n==28:
            act("FarmDay.previewMoment(Date.UTC(2036,4,13,18,10)/60000)")
        points[n]=data()
        if n==28:
            act("FarmLife.open('phone')")
            pick('three')
        else:tap('#farm-now')
        here()
        tap('#farm-clock')
        tap('#life-years');pick('clocks');pick('marks');pick('return'+str(n))
        same(points[n])
        tap('#farm-now')
        here()
    p.reload()
    p.clock.run_for(430)
    for n in points:
        tap('#farm-clock')
        tap('#life-years');pick('clocks');pick('marks')
        pick('return'+str(n))
        same(points[n])
        tap('#farm-now')
        here()
    # The explicit 28 mark starts here, even though a remembered place exists.
    act("FarmLife.open('era',28);FarmLife.open('phone')")
    assert data()['area']=='rabbit' and not data()['time']['preview']
    pick('people')
    for key in ['row','green','noon','bindery','one-flight','dayoff','jing']:
        assert p.locator(f'#modal [data-choice="{key}"]').count()==1,key
    pick('phone')
    pick('three')
    here()
    # Save an actual bedtime. Visiting an upstairs room in a different
    # year can't silently wake Jason up when we return.
    act("FarmGame.walkTo({kind:'bed',id:'king'})")
    for i in range(42):
        p.clock.run_for(400)
        if p.locator('#farm-lights-out:visible').count():break
    tap('#farm-lights-out')
    assert data()['asleep']
    for where in ['upstairs','yard']:
        act("FarmLife.open('era',28)")
        act("""if(!FarmGame.standWhere({scene:'inside',map:'%s',house:'home',x:160,y:156,face:'down'}))throw Error('up')""" % where)
        assert data()['area']==where
        tap('#farm-now')
        here()
        assert data()['asleep']
    assert not errors,errors
    p.close()
    # Leave a routing card open over Breezy's noon shift change.
    p,errors=farm['household'](browser,11,54)
    p.context.set_offline(True)
    act("FarmGame.visitPlace('noon-hall')")
    assert 'noon:vanessa' in farm['actors'](p)
    p.clock.fast_forward(61000)
    p.clock.run_for(1060)
    assert 'noon:vanessa' not in farm['actors'](p)
    act("FarmLife.open('row-person','breezy')")
    assert p.evaluate("FarmRow.location('breezy')")=='wash'
    p.clock.fast_forward(300000)
    assert p.evaluate("FarmRow.location('breezy')")=='signal'
    pick('visit')
    assert data()['area']=='row-signal' and 'row:breezy' in farm['actors'](p)
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox']) as browser:
            run(browser)
    print('PASS direct present, four return locations, future phone, bedtime, Vanessa and the noon shift change.')
