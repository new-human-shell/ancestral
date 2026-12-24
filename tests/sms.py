"""Exercise carrier SMS with a synthetic Android bridge. Never transmits a text."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
    page = browser.new_page(viewport={'width': 360, 'height': 795}, is_mobile=True, has_touch=True)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.add_init_script("""
        window.events = [];
        window.grants = {read:false, send:false};
        const initial = {version:1,profile:{},projects:[],members:[{id:'demo',name:'Demo',phone:'+12025550110'}]};
        window.AncestralNative = {
            load:()=>localStorage.family || JSON.stringify(initial), save:json=>{localStorage.family=json;return true},
            smsAccess:()=>JSON.stringify(grants), requestSms:action=>events.push('request '+action),
            smsSettings:()=>events.push('settings'), thread:()=>{events.push('thread');return 'null'},
            sendSms:(phone,body)=>{events.push(['send',body]);return 'Submitted to Android'},
            openSms:(phone,body)=>events.push(['external',body])
        };
    """)
    page.goto(url)
    page.click('nav [data-tab=messages]')
    page.click('[data-act=open-chat]')
    page.click('[data-act=mail-channel][data-id=sms]')
    page.fill('#sms-body', 'Draft')
    page.click('.mail-options summary')
    assert page.evaluate('events') == []
    page.click('[data-act=request-sms][data-id=read]')
    assert page.evaluate('events') == ['request read']
    page.evaluate('grants.read=true; smsChanged()')
    page.click('[data-act=sms-settings]')
    page.click('[data-act=send-message]')
    transcript = page.evaluate('events')
    assert transcript[-2] == 'settings'
    assert transcript[-1][0] == 'external' and transcript[-1][1].startswith('Draft\n\nThis message was sent')
    page.click('.mail-options summary')
    page.click('[data-act=request-sms][data-id=send]')
    assert page.evaluate('events.at(-1)') == 'request send'
    page.evaluate('grants.send=true; smsChanged()')
    assert page.input_value('#sms-body') == 'Draft'
    assert not page.locator('[data-act=request-sms]').count()
    page.click('[data-act=send-message]')
    page.locator('#editor [data-act=close-modal]').first.click()
    assert not page.evaluate('events.some(e=>e[0]==="send")')
    page.locator('.mail-options summary').first.click()
    page.click('[data-act=sms-footer]')
    page.fill('[name=footer]', 'From home')
    page.click('#editor button[type=submit]')
    page.click('[data-act=send-message]')
    page.click('#editor button[type=submit]')
    assert page.evaluate('events.filter(e=>e[0]==="send")') == [['send','Draft\n\nFrom home']]
    page.reload()
    page.click('nav [data-tab=messages]')
    page.click('[data-act=sms-footer]')
    assert page.input_value('[name=footer]') == 'From home'
    page.uncheck('[name=enabled]')
    page.click('#editor button[type=submit]')
    page.click('[data-act=open-chat]')
    page.click('[data-act=mail-channel][data-id=sms]')
    page.fill('#sms-body', 'Plain')
    page.click('[data-act=send-message]')
    assert page.evaluate('events.at(-1)') == ['external','Plain']
    assert not errors, errors
    print('PASS separate SMS grants, settings return, drafts, external and direct SMS, editable footnote, disable after restart')
    browser.close()
