"""A circle of twelve Christmas parcels, four windows and the tram back home."""
from pathlib import Path
from ways import reveal
from playwright.sync_api import sync_playwright
import importlib.util
import os

spec=importlib.util.spec_from_file_location('farm',Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p,errors=farm.household(browser,10,0)
    p.set_default_timeout(3500)
    def check():
        assert not errors,errors
        if p.locator('.little-life').count():
            assert p.locator('.little-life').evaluate('n=>n.scrollWidth<=n.clientWidth+2')
    def open_page(id):
        p.evaluate('id=>FarmLife.open(id)',id)
        p.clock.run_for(250)
        check()
    def walk(kind,key,expected='modal'):
        farm.walk(p,kind,key,expected,31000)
        p.clock.run_for(150)
        check()
    def screen():return p.locator('#modal').inner_text()
    def tap(key,selector='data-choice'):
        button=p.locator(f'#modal [{selector}="{key}"]')
        assert button.count()==1,(key,screen())
        reveal(p, button)
        button.evaluate('n=>n.scrollIntoView({block:"center",behavior:"instant"})')
        rect=button.bounding_box()
        p.touchscreen.tap(rect['x']+rect['width']/2,rect['y']+rect['height']/2)
        p.clock.run_for(150)
        check()
    def save():return p.evaluate('FarmWinter.read()')
    def close():farm.click(p,'#modal .close')
    def reload():
        p.reload()
        p.clock.run_for(300)
        check()

    def room(k):return farm.data(p)['area']==k
    def repeat(key,n):
        for i in range(n):tap(key)
    def preview(y,d,m=600):
        p.evaluate('v=>FarmDay.previewMoment(FarmWinter.stamp(...v))',[y,d,m])
        p.clock.run_for(150)
        check()
    p.context.set_offline(True)
    open_page('seasons')
    tap('advent')
    tap('day-14')
    tap('walk')
    assert room('loop-wye')
    assert p.evaluate('FarmDay.time().day===14')
    walk('look','lantern')
    tap('make-jocelyn')
    assert 'December 18' in screen()
    tap('dates')
    tap('present')
    assert not p.evaluate('FarmDay.time().preview')
    open_page('loop-market')
    walk('look','lantern')
    tap('make-hayley')

    cycle=['market','wye','strand','quay']
    keys=['hayley','madeleine','kara','michael','michelle','jocelyn','rachel','nazanin','rae','marjorie','serina','emily']
    for i,k in enumerate(keys):
        q=i%4
        j=i//4
        tap('make')
        tap('finish')
        assert 'Wrap it up' in screen(),(i,screen())
        if q==0:
            for m,n in enumerate([[3,1,2,3],[1,2,1,2],[2,3,1,3]][j]):repeat('tile-'+str(m),n)
        elif q==1:
            repeat('reverse',2)
            for m,n in enumerate([[2,1,3],[3,2,1],[1,3,2]][j]):repeat('dial-'+str(m),n)
        elif q==2:
            tap('hint')
            for d in ['urdr','rulurd','rurdlu'][j]:
                tap(dict(u='up',d='down',l='left',r='right')[d])
                p.clock.run_for(350)
        else:
            for m in [[0,2],[1,2,4],[0,1,2,3,4]][j]:tap('mirror-'+str(m))
        tap('finish')
        tap('wrap-'+str(j))
        tap('take')
        assert save()['parcel']==k
        tap('route')
        place='loop-'+cycle[(q+1)%4]
        assert room(place)
        if not i:
            reload()
            assert save()['parcel']==k
            open_page(place)
        walk('look','lantern')
        tap('hand')
        assert len(save()['sent'])==i+1 and not save()['parcel']
        if i!=11:tap('next')
    tap('tram')
    tap('wait')
    assert p.evaluate('FarmWinter.midnight()')
    tap('board')
    tap('listen')
    tap('cord')
    assert room('winter-yard')
    assert p.evaluate('FarmDay.time().day===25&&FarmDay.time().minutes===0')
    walk('look','sky')
    assert 'underside' in screen()
    close()
    for k,n in zip(['glass','bell','rink','tide'],[4,-3,6,2]):
        walk('portal',k,'winter-'+k)
        walk('look','glass')
        tap('touch')
        assert 'cold spots' in screen()
        repeat('earlier' if n<0 else 'later',abs(n))
        tap('touch')
        tap('chair')
        assert room('winter-yard')
        assert save()['windows'][k] and save()['chairs'][k]
    walk('look','sky')
    tap('tie')
    assert 'loose' in screen()
    tap('star-1')
    tap('undo')
    for i in [3,0,2,1]:tap('star-'+str(i))
    tap('tie')
    assert save()['sky']['order']==[3,0,2,1]
    tap('hear')
    tap('older')
    tap('save')
    assert save()['later']
    tap('seat-bell')
    tap('table')
    tap('tree')
    tap('table')
    assert 'red string' in screen()
    close()
    open_page('winter-yard')
    walk('look','train')
    tap('morning')
    assert p.evaluate('FarmDay.time().minutes===470')
    tap('present')
    reload()
    assert save()['later'] and len(save()['sent'])==12
    preview(2026,34)
    assert p.evaluate('FarmWinter.year()===2026 && FarmDay.time().christmas')
    assert save()['later']
    preview(2026,35)
    assert p.evaluate('FarmWinter.year()===2027 && !FarmDay.time().christmas')
    assert not save()
    assert p.evaluate('!FarmLoop.make("loop-market",FarmDay.time()).targets.some(t=>t.id==="lantern")')
    open_page('christmas-tree')
    tap('thread')
    tap('hear')
    tap('table')
    assert save()['later'] and p.evaluate('FarmWinter.year()===2026')
    preview(2025,25,13)
    assert not p.evaluate('FarmWinter.midnight()')
    assert not save()
    open_page('carolina')
    walk('look','gift')
    tap(2,'data-away')
    assert 'glass star' in screen()
    p.emulate_media(reduced_motion='reduce')
    for w,h in [(320,640),(680,340)]:
        p.set_viewport_size({'width':w,'height':h})
        open_page('winter-fair')
        for k in keys[:4]:
            p.evaluate('k=>FarmWinterGifts.start(k)',k)
            p.clock.run_for(200)
            check()
            close()
    p.close()


with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    run(browser)
    browser.close()
print('PASS December, twelve parcels, four clocks, the thirteenth stop, Christmas breakfast and January')
