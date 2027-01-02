"""System app entry points, device status and explicit permission handling."""
import os, runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
def run(browser):
    p,errors=farm['household'](browser,10,0)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    ev=p.evaluate
    def step():
        p.clock.run_for(140)
        assert not errors,errors
    def tap(key):
        p.locator('[data-system='+key+']').tap()
        step()
    def back():
        p.locator('#modal .game-return').tap()
        step()
    def option(key,value):
        row=p.locator('[data-option='+key+'][data-value="'+value+'"]')
        row.tap()
        step()
        assert row.get_attribute('aria-pressed')=='true'
    def snap(name):
        if os.getenv('SNAPS'):p.screenshot(path=os.getenv('SNAPS')+'/sys-'+name+'.png')
    def fit():
        assert ev("modal.scrollWidth<=modal.clientWidth+1")
    p.set_viewport_size({'width':320,'height':568})
    ev("FarmLife.open('phone')")
    p.locator('button[data-shortcut=system]').tap()
    assert p.evaluate("modal.dataset.kind==='farm-kit' && document.querySelector('#kit-panel').dataset.page==='settings'")
    p.tap('[data-kit-action=device]')
    step()
    assert p.locator('#modal-title').inner_text()=='System'
    snap('home')
    for w,h in [(320,568),(390,844),(740,340)]:
        p.set_viewport_size(dict(width=w,height=h))
        step()
        fit()
        assert ev('''[...modal.querySelectorAll('.sys button,.sys .kit-row,.sys-grug')].every(n=>
          n.scrollWidth<=n.clientWidth+1 && n.getBoundingClientRect().height>=44)'''), w
    p.set_viewport_size(dict(width=320,height=568))
    assert p.is_checked('#sys-grug')
    p.tap('#sys-grug')
    assert ev("!FarmGrug.enabled()")
    assert not p.locator('.sys summary,[data-system=admin],[data-system=gpt],[data-system=about]').count()
    tap('sort')
    assert ev('FarmDevices.sortByColor')
    tap('name')
    assert not ev('FarmDevices.sortByColor')
    option('calendar','old')
    assert ev("FarmLife.get('oldCalendar') && document.querySelector('#farm-era').textContent.includes('2026')")
    option('music','quiet')
    assert ev('FarmScore.inspect().enabled && FarmScore.inspect().quiet')
    option('music','off')
    tap('game')
    assert p.locator('#kit-text').inner_text()=='Dialogue speed'
    option('pad','left')
    option('text','instant')
    option('belt','2')
    assert ev('''FarmKit.option('beltRows')==='2' && FarmKit.option('text')==='instant' &&
       document.querySelector('.farm-deck').classList.contains('kit-left')''')
    back()
    assert 'left' in p.inner_text('[data-system=game]')
    p.tap('#sys-grug')
    assert ev('FarmGrug.enabled()')
    tap('save')
    assert p.is_visible('[data-choice=export-game]')
    back()
    tap('backup')
    ev('()=>{window.copies=[];AncestralNative.exportBackup=data=>copies.push(JSON.parse(data))}')
    p.tap('#modal [data-act=export-backup]')
    assert ev('copies.length===1 && !copies[0].ancestralGame && copies[0].profile.name==="Jason"')
    ev('receiveBackup(JSON.stringify({version:1,profile:{name:"Test"},members:[],projects:[]}))')
    p.tap('#editor [data-act=close-modal]')
    assert ev('state.profile.name==="Jason" && !!modal.querySelector(".sys-backup")')
    back()
    # Bind a permission-only test double. Reading status never prompts.
    ev("""()=>{
      window.asks=[];
      window.grants={microphone:'off',camera:'allowed',photos:'limited',contacts:'off',location:'off',notifications:'off'};
      Object.assign(window.AncestralNative,{
        appPermissions:()=>JSON.stringify(grants),
        requestAppPermission:k=>{asks.push(k);grants[k]='allowed';FarmSystem.refresh()},
        requestSms:k=>asks.push(k),smsSettings:()=>asks.push('settings')
      })
    }""")
    tap('permissions')
    fit()
    assert 'Allowed' in p.locator('[data-system=camera]').inner_text()
    assert 'Limited' in p.locator('[data-system=photos]').inner_text()
    tap('microphone')
    snap('android')
    assert ev('asks.length')==0
    tap('request')
    assert ev('asks')==['microphone']
    assert 'Allowed' in p.locator('[data-system=microphone]').inner_text()
    tap('readSMS')
    tap('request')
    assert ev('asks')==['microphone','read']
    ev("FarmSystem.refresh()")
    assert 'Off' in p.locator('[data-system=readSMS]').inner_text()
    tap('settings')
    assert ev('asks.at(-1)')=='settings'
    back()
    p.set_viewport_size({'width':390,'height':844})
    assert p.locator('[data-system=connections]').is_visible()
    tap('connections')
    assert p.locator('#connections').is_visible()
    p.locator('#links-done').tap()
    # iOS replies asynchronously with one row per accessible framework.
    ev("""()=>{
      window.asks=[];
      window.grants={microphone:'ask',camera:'blocked',speech:'restricted',savePhotos:'allowed',contacts:'ask',sms:'composer',notifications:'limited'};
      Object.assign(window.AncestralNative,{
        platform:'ios',appPermissions:()=>setTimeout(()=>FarmSystem.receive(grants),10),
        requestAppPermission:k=>{asks.push(k);grants[k]=k==='contacts'?'limited':'blocked';setTimeout(()=>FarmSystem.receive(grants),10)},
        appSettings:()=>asks.push('settings')
      })
    }""")
    tap('permissions')
    tap('camera')
    snap('ios')
    assert not p.locator('[data-system=request]').count()
    assert ev('asks')==[]
    tap('microphone')
    tap('request')
    assert ev('asks')==['microphone']
    assert 'Blocked' in p.locator('[data-system=microphone]').inner_text()
    tap('contacts')
    assert ev('asks')==['microphone']
    tap('request')
    assert ev('asks')==['microphone','contacts']
    assert 'Limited' in p.locator('[data-system=contacts]').inner_text()
    assert not p.locator('[data-system=request]').count()
    tap('settings')
    assert ev('asks.at(-1)')=='settings'
    back()
    # A browser may not implement a query. It must never report that as allowed.
    ev("""()=>{
      delete window.AncestralNative.appPermissions;
      window.AncestralNative.platform='web';
      navigator.permissions.query=async()=>{throw Error('No query support')};
      window.asks=[];
      Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async(opts)=>{
        asks.push(opts);return {getTracks:()=>[{stop:()=>asks.push('stopped')}]}
      }}})
    }""")
    tap('permissions')
    tap('camera')
    assert 'Unknown' in p.locator('[data-system=camera]').inner_text()
    assert ev('asks')==[]
    tap('request')
    assert ev('asks')==[{'audio':False,'video':True},'stopped']
    back()
    ev("FarmUpdates.reply('web','1.0.0','1.1.0')")
    assert 'Ready' in p.inner_text('[data-system=updates]')
    ev("FarmUpdates.reply('current','1.1.0')")
    assert '1.1.0' in p.inner_text('[data-system=updates]')
    assert not errors,errors
    p.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:run(browser)
    print('PASS System app, explicit requests, mock Android and iOS bridge statuses and web track cleanup')
