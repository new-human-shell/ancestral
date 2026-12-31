"""Bedtime settings use local notifications only. Exercise native bridges and web fallback."""
from pathlib import Path
import os
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
START = (ROOT / 'app/src/main/assets/index.html').as_uri()
HOST = """
if(!localStorage.getItem('ancestral.family-device.v1')){
        localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.jason');
      }
      const household=JSON.stringify({version:1,profile:{name:'Jason'},members:[
  {id:'m',name:'Mei',relation:'Wife',phone:'+15555551234'},
  {id:'r',name:'Ramya',relation:'Wife',notes:'Private'},
  {id:'l',name:'Luna',relation:'Daughter'}],projects:[]});
window.calls=[];
window.requestAlert=(action,plan)=>{
  calls.push([action,JSON.parse(plan)]);
  if (action==='enable') window.enabled=true;
  if (action==='disable') window.enabled=false;
  if (action==='settings') window.allowed=true;
  queueMicrotask(()=>BedtimeAlerts.update({enabled:!!window.enabled,allowed:!!window.allowed,tested:action==='test'}));
};
"""
ANDROID = """
window.AncestralNative={load:()=>household, bedtime:requestAlert, smsAccess:()=>'{}'};
"""
IPHONE = """
window.prompt=(title,args)=>JSON.stringify(JSON.parse(args)[0]==='load'?household:false);
window.webkit={messageHandlers:{homestead:{postMessage({op,args}){
  if(op==='bedtime') requestAlert(...args);
  if(op==='sms') throw Error('SMS should never open');
}}}};
""" + (ROOT / 'ios/Ancestral/Bridge.js').read_text()
WEB = """localStorage.setItem('ancestral.v1',household);"""


def check(browser, platform):
    page = browser.new_page(viewport={'width':360,'height':740}, is_mobile=True, has_touch=True, timezone_id='UTC')
    page.set_default_timeout(4000)
    page.add_init_script(HOST + platform)
    page.goto(START)
    page.wait_for_selector('#farm-settings')
    assert page.evaluate('BedtimeAlerts.supported()') == (platform != WEB)
    notes = page.evaluate('BedtimeAlerts.messages()')
    assert notes == [
        dict(id='mei', name='Mei', minute=30, body='Bunny, come to bed!'),
        dict(id='ramya', name='Ramya', minute=40, body='Bunny, come see your goyls!')
    ]
    assert page.evaluate('[1229,1230,1239,1240,0,405].map(minutes=>FarmDay.texts({minutes}).length)') == [0,1,1,2,2,0]
    page.evaluate('window.showBedtimeTexts()')
    expect(page.locator('#modal-title')).to_have_text('Farm clock')
    entry = page.locator('#modal [data-act=bedtime-settings]')
    if platform == WEB:
        expect(entry).to_have_count(0)
        assert page.evaluate('calls') == []
    else:
        entry.tap()
        assert page.evaluate('calls.every(([action])=>action==="sync")')
        assert page.evaluate('calls[0][1]') == notes
        panel = page.locator('#bedtime-controls')
        panel.get_by_text('Turn on', exact=True).tap()
        panel.get_by_text('Phone settings', exact=True).tap()
        panel.get_by_text('Test now', exact=True).tap()
        expect(panel).to_contain_text('Test notification sent.')
        panel.get_by_text('Turn off', exact=True).tap()
        expect(panel).to_contain_text('notifications are off')
        assert page.evaluate("calls.map(c=>c[0]).filter(a=>a!=='sync')") == ['enable','settings','test','disable']
        page.evaluate("BedtimeAlerts.sync({mei:'May'})")
        assert page.evaluate('calls.at(-1)[1].map(n=>n.name)') == ['May']
        page.evaluate("BedtimeAlerts.sync({})")
        assert page.evaluate('calls.at(-1)[1]') == []
        expect(panel.locator('button')).to_have_count(0)
    page.clock.set_fixed_time('2026-12-31T20:35:00Z')
    page.evaluate("BedtimeAlerts.sync({mei:'Mei',ramya:'Ramya'}); BedtimeAlerts.goodnight()")
    assert page.evaluate('BedtimeAlerts.messages()') == []
    if platform != WEB:
        assert page.evaluate('calls.at(-1)') == ['goodnight',notes]
    page.clock.set_fixed_time('2027-01-01T00:20:00Z')
    page.reload()
    page.wait_for_selector('#farm-settings')
    assert page.evaluate('BedtimeAlerts.messages()') == []
    page.evaluate('BedtimeAlerts.goodnight()')
    page.clock.set_fixed_time('2027-01-01T06:44:00Z')
    assert page.evaluate('BedtimeAlerts.messages()') == []
    page.clock.set_fixed_time('2027-01-01T06:45:00Z')
    assert page.evaluate('BedtimeAlerts.messages()') == notes
    page.clock.set_fixed_time('2027-01-01T20:41:00Z')
    assert page.evaluate('FarmDay.texts(FarmDay.time())') == notes
    page.close()


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
        for platform in [ANDROID, IPHONE, WEB]:
            check(browser, platform)
        browser.close()
    print('PASS local bedtime texts, permissions, test, disable, role changes, goodnight, next evening and web fallback')
