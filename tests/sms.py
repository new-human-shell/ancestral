"""Exercise the packaged Messages UI using a synthetic Android bridge. No real SMS."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
    page = browser.new_page(viewport={'width': 360, 'height': 795}, is_mobile=True, has_touch=True)
    page.set_default_timeout(4500)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.add_init_script("""
        window.events = [];
        window.grants = {read:false, send:false};
        let family = JSON.stringify({version:1,profile:{},projects:[],
            members:[{id:'demo',name:'Demo',phone:'+15550101010'}]});
        window.AncestralNative = {
            load:()=>family, save:json=>{family=json;return true},
            smsAccess:()=>JSON.stringify(grants),
            requestSms:action=>events.push('request '+action),
            smsSettings:()=>events.push('settings'),
            thread:()=>{events.push('thread');return 'null'},
            sendSms:()=>{events.push('send');return 'Submitted to Android'},
            openSms:()=>events.push('external')
        };
    """)
    page.goto(url)
    page.click('nav [data-tab=messages]')
    page.click('[data-act=open-chat]')
    page.fill('#sms-body', 'Draft')
    assert page.evaluate('events') == []
    page.click('[data-act=request-sms][data-id=read]')
    assert page.evaluate('events') == ['request read']
    page.evaluate('grants.read=true; smsChanged()')
    page.click('[data-act=sms-settings]')
    page.click('[data-act=send-message]')
    assert page.evaluate('events.slice(-3)') == ['thread', 'settings', 'external']
    page.click('[data-act=request-sms][data-id=send]')
    assert page.evaluate('events.at(-1)') == 'request send'
    page.evaluate('grants.send=true; smsChanged()')
    assert page.input_value('#sms-body') == 'Draft'
    assert not page.locator('[data-act=request-sms]').count()
    page.click('[data-act=send-message]')
    page.locator('#editor [data-act=close-modal]').first.click()
    assert 'send' not in page.evaluate('events')
    page.click('[data-act=send-message]')
    page.click('#editor button[type=submit]')
    assert page.evaluate('events.filter(e=>e==="send").length') == 1
    assert not errors, errors
    print('PASS separate requests, unavailable history, settings, external app, preserved draft and explicit send')
    browser.close()
