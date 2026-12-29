"""Fixed icons by default. An opt-in daily traveler uses real, local dates."""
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
    def daily():
        return p.locator('[data-go=daily]').get_attribute('aria-pressed')=='true'
    assert not daily() and p.locator('[data-go=daily]').inner_text()=='Daily slideshow in game'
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
    # Start at the chosen traveler. The cabin never enters the cycle.
    album()
    action('daily')
    assert daily() and mark()=='art/icon11.png'
    p.evaluate("FarmDay.previewMoment(Date.UTC(2015,9,31,18)/60000);FarmIcons.refresh()")
    assert mark()=='art/icon11.png'
    change(14)
    album()
    assert mark()=='art/icon10.png'
    assert p.locator('.icon-picture img').get_attribute('src')==mark()
    change(25)
    assert mark()=='art/icon10.png'
    p.reload(timeout=25000)
    tick()
    album()
    assert daily() and mark()=='art/icon10.png'
    action('prev')
    action('apply')
    assert not daily() and mark()=='art/icon0.png'
    change(26)
    assert mark()=='art/icon0.png'
    # Foreground play crosses a midnight without a new navigation event.
    p.clock.set_system_time(datetime(2027,1,23,23,59,59,tzinfo=timezone.utc))
    action('daily')
    assert daily() and mark()=='art/icon10.png'
    tick(1200)
    assert mark()=='art/icon1.png'
    assert p.locator('.icon-picture img').get_attribute('src')==mark()
    action('daily')
    assert not daily() and mark()=='art/icon1.png'
    action('cabin')
    action('prev')
    action('apply')
    assert mark()=='art/icon11.png'
    action('back')
    p.evaluate("""()=>{
      window.changes=[];window.nativeIcon=11;
      AncestralNative.gameIcon=()=>nativeIcon;
      AncestralNative.setGameIcon=k=>{changes.push(k);if(window.deny)return false;nativeIcon=k;return true};
    }""")
    tap('#kit-icons')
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
    change(30)
    assert mark()=='art/icon10.png'
    assert p.evaluate('changes')==[0,10,10]
    # Refused changes leave both the real launcher and the game untouched.
    action('next')
    p.evaluate('window.deny=true')
    action('daily')
    assert not daily() and mark()=='art/icon10.png'
    p.evaluate('window.deny=false;changes.length=0')
    action('daily')
    assert daily() and mark()=='art/icon1.png'
    p.evaluate("window.deny=true")
    change(31)
    assert mark()=='art/icon1.png'
    p.evaluate("window.deny=false;document.dispatchEvent(new Event('visibilitychange'))")
    assert mark()=='art/icon2.png'
    change(31)
    change(39)
    assert p.evaluate('changes')==[1,2,2,11]
    assert mark()=='art/icon11.png'
    action('apply')
    change(40)
    assert not daily() and p.evaluate('changes')==[1,2,2,11]
    action('next')
    action('next')
    action('apply')
    assert mark()=='art/icon10.png'
    action('back')
    p.evaluate("""()=>{
      window.requests=[];
      window.AncestralIconIOS={gameIcon:async()=>10,setGameIcon:async i=>{requests.push(i);return true}};
    }""")
    tap('#kit-icons')
    assert p.locator('[data-go=daily]').inner_text()=='Preview today’s traveler'
    action('daily')
    change(46)
    assert p.evaluate('requests')==[] and mark()=='art/icon10.png'
    action('cabin')
    action('next')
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
def connections(browser):
    p,errors=day['household'](browser,11,30)
    p.set_default_timeout(5500)
    def tick(ms=150):
        p.clock.run_for(ms)
        assert not errors,errors
    def toggle():
        p.locator('[data-go=people]').tap()
        tick()
    def mark():
        return p.locator('.farm-mark').get_attribute('src')
    def enabled():
        return p.locator('[data-go=people]').get_attribute('aria-pressed')=='true'
    def shot(name):
        if os.getenv('SNAPS'):p.screenshot(path=os.getenv('SNAPS')+'/portrait-'+name+'.png')
    p.evaluate('''()=>{
        window.changeLog=[];
        AncestralNative.gameIcon=()=>0;
        AncestralNative.setGameIcon=i=>changeLog.push(i);
        window.days=[];
        window.reply='unlinked';
        FarmTogether.transport=async req=>{
            if(req.op!=='trust-me'||req.portraits!==true)throw Error('unexpected query');
            days.push(req.day);
            if(reply==='wait')await new Promise(done=>window.resolvePortrait=done);
            if(reply==='offline')throw Error('offline');
            if(reply==='unlinked')return {code:200,body:{linked:false,count:0,portrait:null}};
            if(reply==='pending')return {code:200,body:{linked:true,count:0,portrait:null}};
            const face=req.day%2?{preset:1}:{appearance:AvatarMaker.preset(3,'Female')};
            return {code:200,body:{linked:true,count:2,portrait:face}};
        };
    }''')
    p.locator('#farm-settings').tap();tick()
    p.locator('#kit-icons').tap();tick()
    assert not enabled() and not p.evaluate('days.length')
    toggle()
    assert not enabled() and 'Sign in with the email or phone number on your character' in p.locator('#people-tip').inner_text()
    assert mark()=='art/icon0.png'
    p.evaluate("reply='pending'");toggle()
    assert enabled() and mark()=='art/icon0.png'
    p.evaluate("reply='ok';FarmIcons.refreshPortrait()");tick()
    first=mark()
    assert first.startswith('data:image/png') and enabled()
    assert p.locator('link[rel=icon]').get_attribute('href')=='art/icon0.png'
    assert p.evaluate("localStorage.getItem('ancestral.icon.people.v1')")=='true'
    assert not p.evaluate('src=>JSON.stringify(localStorage).includes(src)||JSON.stringify(FarmLife.copy()).includes(src)',first)
    p.clock.set_system_time(datetime(2026,12,14,23,59,59,tzinfo=timezone.utc))
    p.evaluate('FarmIcons.refresh()');tick()
    assert mark()==first
    tick(1200)
    assert mark()!=first and mark().startswith('data:image/png')
    assert p.evaluate('days.at(-1)-days.at(-2)')==1
    assert not p.evaluate('changeLog.length')
    p.evaluate("window.AncestralIconIOS={gameIcon:async()=>0,setGameIcon:async i=>changeLog.push(i)}")
    p.evaluate("reply='offline';FarmIcons.refreshPortrait()");tick()
    assert mark()=='art/icon0.png' and enabled()
    p.evaluate("reply='ok';FarmIcons.refresh()");tick()
    assert mark().startswith('data:image/png')
    for w,h in [(320,568),(655,365),(390,844)]:
        p.set_viewport_size({'width':w,'height':h});tick()
        assert p.evaluate('''() => ['#kit-panel','#modal','.icon-album','.farm-head'].every(k=>{
          const e=document.querySelector(k);return e.clientWidth+1>=e.scrollWidth;
        })''')
        shot(str(w))
    p.evaluate("reply='wait';void FarmIcons.refreshPortrait()")
    toggle()
    p.evaluate("resolvePortrait()");tick()
    assert mark()=='art/icon0.png' and not enabled()
    p.evaluate("reply='ok'");toggle()
    assert mark().startswith('data:image/png')
    p.evaluate("reply='unlinked';FarmIcons.refreshPortrait()");tick()
    assert not enabled() and mark()=='art/icon0.png'
    p.evaluate("reply='ok'");toggle()
    p.evaluate("closeModal()");tick()
    p.set_viewport_size({'width':320,'height':568});tick()
    assert p.locator('.farm-mark').is_visible()
    shot('header')
    p.evaluate("FarmIcons.forgetPortrait()");tick()
    assert not p.evaluate('changeLog.length')
    assert mark()=='art/icon0.png'
    p.close()
    print('PASS connected portraits, calendar rollover, offline fallback, revocation, stale requests and private launcher')
if __name__=='__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
            connections(b)
            run(b)
    print('PASS fixed cabin, daily travelers, time travel, opt-out, migration, native choices, failures and layouts')
