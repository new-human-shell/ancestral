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
    def snap(name):
        if os.getenv('SNAPS'):p.screenshot(path=os.getenv('SNAPS')+'/sys-'+name+'.png')
    def fit():
        assert ev("modal.scrollWidth<=modal.clientWidth+1")
    p.set_viewport_size({'width':320,'height':568})
    ev("FarmLife.open('phone')")
    p.locator('button[data-shortcut=system]').tap()
    step()
    assert p.locator('#modal-title').inner_text()=='System'
    snap('home')
    fit()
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
    tap('back')
    p.set_viewport_size({'width':390,'height':844})
    assert not p.locator('[data-system=connections]').is_visible()
    p.locator('.sys summary').tap()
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
    tap('back')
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
    assert not errors,errors
    p.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:run(browser)
    print('PASS System app, explicit requests, mock Android and iOS bridge statuses and web track cleanup')
