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
        localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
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
    page.click('#farm-settings')
    page.click('#kit-family')
    page.click('nav [data-tab=messages]')
    page.click('[data-act=open-chat]')
    assert not page.locator('[data-act=send-message]').is_visible()
    assert page.locator('#sms-body').is_visible()
    assert page.locator('#mail-status [data-act=mail-channel]').is_visible()
    page.click('[data-act=mail-channel][data-id=sms]')
    assert 'in your messaging app' in page.locator('#mail-status').inner_text()
    page.set_viewport_size({'width':320,'height':568})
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
    assert page.locator('#editor .sms-preview').text_content().startswith('Draft\n\nThis message was sent')
    assert 'Carrier charges' in page.locator('#editor').inner_text()
    page.locator('#editor [data-act=close-modal]').first.click()
    assert not page.evaluate('events.some(e=>e[0]==="send")')
    page.locator('.mail-options summary').first.click()
    page.click('[data-act=sms-footer]')
    page.fill('[name=footer]', 'From home')
    page.click('#editor button[type=submit]')
    page.click('[data-act=send-message]')
    assert page.locator('#editor .sms-preview').text_content() == 'Draft\n\nFrom home'
    page.click('#editor button[type=submit]')
    assert page.evaluate('events.filter(e=>e[0]==="send")') == [['send','Draft\n\nFrom home']]
    page.reload()
    page.click('#farm-settings')
    page.click('#kit-family')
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
    # Ordinary contact entry remembers SMS; accepting the role is a separate decision.
    page.click('nav [data-tab=home]')
    page.click('nav [data-tab=messages]')
    page.evaluate('''() => {
      Object.assign(grants,{read:true,send:true,roleAvailable:true,roleHeld:false});
      AncestralNative.requestSmsRole=()=>events.push('open chooser');
      AncestralNative.smsSenders=()=>JSON.stringify([{phone:'56789',time:123,unread:true}]);
      AncestralNative.thread=()=>JSON.stringify([{id:'8',time:123,type:1,body:'sample'}]);
      AncestralNative.markSmsRead=phone=>events.push(['read',phone]);
      AncestralNative.takeSmsIntent=()=>{const i=window.incoming;window.incoming=null;return JSON.stringify(i)};
      smsChanged();
    }''')
    assert not page.locator('[data-act=sms-role]').is_visible()
    page.click('#sms-default summary')
    assert 'all your texts' in page.locator('#sms-default').inner_text()
    page.click('[data-act=sms-role]')
    assert page.evaluate('events.at(-1)')=='open chooser'
    page.evaluate('grants.roleHeld=true;smsChanged()')
    assert not page.locator('[data-act=sms-role]').count()
    page.click('[data-act=open-chat]')
    assert page.locator('[data-id=sms][aria-pressed=true]').count()
    page.click('[data-act=mail-channel][data-id=app]')
    page.fill('#sms-body','Keep this draft')
    page.evaluate('window.incoming={phone:"202-555-0110",body:"A draft from Android"};smsIntentAvailable()')
    assert page.input_value('#sms-body')=='A draft from Android'
    assert page.locator('[data-id=sms][aria-pressed=true]').count()
    assert page.evaluate('events.filter(e=>e[0]==="send").length')==0
    page.click('nav [data-tab=messages]')
    page.click('[data-act=open-chat]')
    assert page.locator('[data-id=app][aria-pressed=true]').count()
    assert page.input_value('#sms-body')=='Keep this draft'
    page.click('nav [data-tab=messages]')
    assert page.locator('[data-act=open-chat]').count()==1
    page.locator('#sms-other summary').click()
    page.click('[data-act=sms-thread][data-id="56789"]')
    assert page.locator('#chat-log').inner_text().startswith('sample')
    assert page.locator('[data-act=sms-add]').is_visible()
    assert page.evaluate('events.filter(e=>e[0]==="read").at(-1)[1]')=='56789'
    page.click('[data-act=sms-add]')
    assert page.input_value('[name=phone]')=='56789'
    page.fill('[name=name]','Code line')
    page.click('#editor button[type=submit]')
    assert page.locator('[data-id=sms][aria-pressed=true]').count()
    page.evaluate('window.incoming={phone:"PostalService",body:""};smsIntentAvailable()')
    assert not page.locator('#sms-body').count()
    assert not errors, errors
    print('PASS separate SMS grants, settings return, drafts, external and direct SMS, editable footnote, disable after restart')
    browser.close()
