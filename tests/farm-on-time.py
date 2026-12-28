"""An old exchange, its recursive footnotes, and the room on the other side."""
from pathlib import Path
import importlib.util
import os
from ways import journey, reveal
from playwright.sync_api import sync_playwright

spec=importlib.util.spec_from_file_location('farm_day', Path(__file__).with_name('farm-day.py'))
farm=importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)

def run(browser):
    p,errors=farm.household(browser,23,33)
    p.set_default_timeout(2700)
    p.context.set_offline(True)
    def tap(sel):
        item=p.locator(sel).first
        assert item.count(),(sel,p.locator('#modal').inner_text()[:250],errors)
        reveal(p, item)
        item.scroll_into_view_if_needed()
        b=item.bounding_box()
        assert b and b['x']>=-1 and b['x']+b['width']<=p.viewport_size['width']+1,(sel,b)
        p.touchscreen.tap(b['x']+b['width']/2,b['y']+b['height']/2)
        p.clock.run_for(160)
        assert not errors,errors
    def choice(key):
        tap('[data-choice="'+key+'"]')
    def words():
        return p.locator('#modal-content').inner_text()
    def close():
        tap('#modal .close')
    def photo(tag):
        if os.environ.get('ONTIME_SHOTS'):p.screenshot(path='/tmp/ot-'+tag+'.png')
    farm.walk(p,'door','home','rabbit')
    tap('#farm-clock')
    tap('#life-drawer')
    tap('button[data-app=journal]')
    choice('on-time')
    assert 'DECEMBER 2016' in words()
    photo('index')
    choice('mail-0')
    assert 'feel less alone' in words()
    choice('next')
    assert 'There' in words() or 'N days' in words()
    tap('#ot-size')
    tap('[data-foot="4"]')
    tap('.ot-aside [data-foot="3"]')
    tap('.ot-aside [data-foot="4"]')
    assert 'already been here' in words()
    tap('.ot-aside [data-foot="3"]')
    tap('.ot-aside [data-foot="R1"]')
    photo('loop')
    tap('[data-note="done"]')
    tap('[data-foot="7"]')
    tap('.ot-aside [data-foot="R2"]')
    tap('.ot-aside [data-foot="RR1"]')
    tap('[data-note="trace"]')
    assert p.locator('#ot-alone').inner_text()=='feel less alone'
    photo('first')
    for s in ('N days','Sorry if','word-castle','Polish is for strangers'):
        choice('next')
        assert s in words(),(s,words()[:220])
    choice('all')
    choice('mail-1')
    tap('#ot-acrostic')
    choice('weather')
    assert p.evaluate("FarmLife.get('acrosticSnow')")
    choice('window')
    assert farm.data(p)['area']=='isla-vista'
    photo('isla')
    # The letters are dated. Entering the scene leaves the player's clock alone.
    assert 'Isla Vista' in p.locator('#farm-place').inner_text()
    assert p.locator('#farm-era').inner_text()=='0x09 P.A.'
    tap('#farm-era')
    assert '2026' in p.locator('#farm-era').inner_text()
    tap('#farm-era')
    farm.walk(p,'person','past:left-brace','modal',25000)
    assert 'Kara' in p.locator('#modal').inner_text()
    assert 'December 2016' in words()
    choice('scrap1')
    assert 'show it to you' in words()
    close()
    for spot in ['mail','notes','snow','clock','dinner']:
        farm.walk(p,'look',spot,'modal',25000)
        if spot=='dinner':
            choice('receipt')
            p.locator('textarea').first.fill('Later <i>now</i>')
            choice('keep')
            assert '<i>now' in words()
        if spot=='clock':
            choice('then')
            assert p.locator('.ot-n').inner_text()=='0'
            choice('later')
            assert p.locator('.ot-n').inner_text()!='0'
        close()
    farm.walk(p,'person','past:before-send','modal',25000)
    choice('listen')
    choice('reply')
    assert 'Condition S' in words()
    close()
    journey(p,'home')
    assert farm.data(p)['area']=='rabbit'
    p.set_viewport_size({'width':320,'height':625})
    tap('#farm-telephone')
    tap('[data-shortcut=pocket]')
    tap('.dx-title button:has-text("Desktop")')
    tap('.dx-icon:has-text("Gmail")')
    p.fill('#dx-search','on time')
    tap('.dx-kept')
    choice('mail-1')
    photo('read')
    assert p.evaluate("document.querySelector('.ot-page').scrollWidth<=document.querySelector('.ot-page').clientWidth+2")
    tap('#ot-index')
    choice('back')
    assert p.locator('#dx-search').input_value()=='on time'
    close()
    journey(p,'luna 28')
    tap('#farm-clock')
    tap('#life-drawer')
    choice('old-home')
    tap('.dx-kept')
    choice('window')
    farm.walk(p,'person','past:before-send','modal',25000)
    assert 'Later <i>now</i>' in words() and 'younger' in words()
    close()
    journey(p,'home')
    assert farm.data(p)['yearAge']==3
    for n in (3, 15, 28):
        if n!=3:
            journey(p,'luna '+str(n))
        assert farm.data(p)['yearAge']==n
        p.evaluate("FarmLife.open('elsewhen')")
        p.clock.run_for(360)
        ids=[r['id'] for r in farm.data(p)['targets'] if r['kind']=='person']
        assert 'past:left-brace' not in ids
        assert ('past:right-brace' in ids)==(n==28),(n,ids)
    farm.walk(p,'person','past:right-brace','modal',25000)
    assert 'Clark' in p.locator('#modal').inner_text()
    assert 'Under the timetable' in words() and 'A Child Named K' in words()
    choice('scrap1')
    assert 'keeping the box' in words()
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get("CHROMIUM")) as b:
            run(b)
    print("Five letters, recursion, SNOW, time, and a private reply across years passed.")
