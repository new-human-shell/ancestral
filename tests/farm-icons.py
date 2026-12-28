"""The date comes from the local calendar. Revisiting the past never changes it."""
import os,runpy
from datetime import datetime,timedelta,timezone
from pathlib import Path
from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
def run(browser):
    p,errors=day['household'](browser,11,30)
    p.set_default_timeout(6000)
    def tick(ms=130):
        p.clock.run_for(ms)
        assert not errors,errors
    def tap(s):
        p.locator(s).tap()
        tick()
    def action(k):tap('[data-go="'+k+'"]')
    def change(n):
        now=datetime(2026,12,28,11,0,tzinfo=timezone.utc)+timedelta(days=n)
        p.clock.set_system_time(now)
        p.evaluate('FarmIcons.refresh()')
        tick()
    def mark():
        return p.locator('.farm-mark').get_attribute('src')
    def shot(k):
        if os.getenv('TOOL_SHOTS'):p.screenshot(path='/tmp/icon-'+k+'.png')
    assert mark()=='art/icon0.png'
    shot('home')
    p.evaluate("""()=>{
      window.changes=[];window.nativeIcon=0;
      AncestralNative.gameIcon=()=>nativeIcon;
      AncestralNative.setGameIcon=k=>{changes.push(k);nativeIcon=k;return true};
    }""")
    for i in range(1,11):
        change(i)
        assert mark()==f'art/icon{i%10}.png'
        assert p.evaluate('nativeIcon')==i%10
    assert p.evaluate('changes')==[1,2,3,4,5,6,7,8,9,0]
    p.evaluate("FarmDay.previewMoment(Date.UTC(2016,4,4,12)/60000);FarmIcons.refresh()")
    assert mark()=='art/icon0.png'
    tap('#farm-settings')
    shot('settings')
    tap('#kit-icons')
    shot('album')
    assert p.locator('.icon-picture img').get_attribute('alt')=='Portrait 1'
    assert all(name not in p.locator('.icon-album').inner_text() for name in
               ['Luna','Mei','Ramya','Jason','Debbie','Erin','Sakura','Bagel','Avery','John','Jing','Isha'])
    for i in range(1,11):
        action('next')
        p.wait_for_function("document.querySelector('.icon-picture img').naturalWidth===28")
        assert p.locator('.icon-picture img').get_attribute('src')==f'art/icon{i%10}.png'
        assert mark()=='art/icon0.png'
    action('prev')
    action('pin')
    assert mark()=='art/icon9.png'
    change(13)
    assert mark()=='art/icon9.png'
    p.reload(timeout=25000)
    tick()
    assert mark()=='art/icon9.png'
    p.evaluate("""()=>{
      window.requests=[];
      window.AncestralIconIOS={gameIcon:async()=>0,setGameIcon:async i=>{requests.push(i);return true}};
    }""")
    tap('#farm-settings')
    tap('#kit-icons')
    action('daily')
    change(14)
    assert mark()=='art/icon0.png'
    action('back')
    tap('#kit-icons')
    assert p.evaluate('requests')==[]
    action('next')
    action('ios')
    assert p.evaluate('requests')==[1]
    assert p.locator('[data-go=ios]').is_disabled()
    for w,h in [(320,568),(655,365),(390,844)]:
        p.set_viewport_size({'width':w,'height':h})
        tick()
        assert p.evaluate('''() => ['#kit-panel','#modal','.icon-album'].every(k=>{
          const e=document.querySelector(k);return e.clientWidth+1>=e.scrollWidth;
        })''')
        shot(str(w))
    assert not errors,errors
    p.close()
if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:run(b)
    print('PASS ten unnamed portraits in daily rotation, history, preview, keeping one, restart, iOS tap and phone layouts')
