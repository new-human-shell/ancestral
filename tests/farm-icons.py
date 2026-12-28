"""Only an explicit choice should switch the launcher, including on upgrade."""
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
        img=p.locator('.farm-mark').get_attribute('src')
        assert img==p.locator('link[rel=icon]').get_attribute('href')
        return img
    def shot(k):
        if os.getenv('TOOL_SHOTS'):p.screenshot(path='/tmp/icon-'+k+'.png')
    def album():
        tap('#farm-settings')
        tap('#kit-icons')
    assert mark()=='art/icon0.png'
    shot('home')
    change(6)
    p.evaluate("FarmDay.previewMoment(Date.UTC(2016,4,4,12)/60000);FarmIcons.refresh()")
    assert mark()=='art/icon0.png'
    album()
    shot('album')
    assert not p.locator('[data-go=daily]').count()
    assert p.locator('[data-go=apply]').is_disabled()
    assert p.locator('.icon-picture img').get_attribute('alt')=='Cabin under the sun and moon'
    for i in [10,1,2,3,4,5,6,7,8,9,11,0]:
        action('next')
        p.wait_for_function("document.querySelector('.icon-picture img').naturalWidth==="+('72' if i else '96'))
        assert p.locator('.icon-picture img').get_attribute('src')==f'art/icon{i}.png'
        assert mark()=='art/icon0.png'
    action('prev')
    assert p.locator('[data-go=apply]').inner_text()=='Use in game'
    action('apply')
    assert mark()=='art/icon11.png'
    change(13)
    assert mark()=='art/icon11.png'
    p.reload(timeout=25000)
    tick()
    assert mark()=='art/icon11.png'
    p.evaluate("""()=>{
      window.changes=[];window.nativeIcon=11;
      AncestralNative.gameIcon=()=>nativeIcon;
      AncestralNative.setGameIcon=k=>{changes.push(k);if(window.deny)return false;nativeIcon=k;return true};
    }""")
    album()
    action('cabin')
    assert p.evaluate('changes')==[]
    action('apply')
    action('next')
    p.evaluate('window.deny=true')
    action('apply')
    assert 'Try again' in p.locator('.icon-result').inner_text()
    assert mark()=='art/icon0.png'
    p.evaluate('window.deny=false')
    action('apply')
    change(19)
    assert mark()=='art/icon10.png'
    assert p.evaluate('changes')==[0,10,10]
    action('back')
    p.evaluate("""()=>{
      window.requests=[];
      window.AncestralIconIOS={gameIcon:async()=>10,setGameIcon:async i=>{requests.push(i);return true}};
    }""")
    tap('#kit-icons')
    action('next')
    assert p.evaluate('requests')==[]
    action('apply')
    assert p.evaluate('requests')==[1]
    assert mark()=='art/icon1.png'
    assert p.locator('[data-go=apply]').is_disabled()
    action('next')
    for w,h in [(320,568),(655,365),(390,844)]:
        p.set_viewport_size({'width':w,'height':h})
        tick()
        assert p.evaluate('''() => ['#kit-panel','#modal','.icon-album'].every(k=>{
          const e=document.querySelector(k);return e.clientWidth+1>=e.scrollWidth;
        })''')
        shot(str(w))
    # A rotating Android alias gets retired once. Manual picks, including
    # the old primary (Luna), keep the selected person across the upgrade.
    p.add_init_script("""window.AncestralNative=window.AncestralNative||{};
      window.changes=[];
      window.nativeIcon=Number(localStorage.nativeIcon);
      const api={gameIcon:()=>nativeIcon,setGameIcon:k=>{changes.push(k);nativeIcon=k;return true}};
      let current=Object.assign(window.AncestralNative,api);
      Object.defineProperty(window,'AncestralNative',{get(){return current},set(v){current=Object.assign(v,api)}});
    """)
    for old,launcher,wanted,changes in [({},5,0,[0]),({'pin':0},0,10,[10]),({'pin':5},5,5,[])]:
        p.evaluate("""([old,launcher])=>{
          localStorage.removeItem('ancestral.icon.v2');
          localStorage.setItem('ancestral.faces.v1',JSON.stringify({start:100,first:0,...old}));
          localStorage.nativeIcon=String(launcher);
        }""",[old,launcher])
        p.reload(timeout=25000)
        tick()
        assert mark()==f'art/icon{wanted}.png'
        assert p.evaluate('changes')==changes
        assert p.evaluate("localStorage.getItem('ancestral.faces.v1')===null")
    assert not errors,errors
    p.close()
if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:run(b)
    print('PASS fixed cabin, eleven standing alternatives, date independence, migration, native choices, failures and layouts')
