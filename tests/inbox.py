"""Two fresh Android UI sessions with a shared, in-memory relay fixture."""
import json
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

url = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()
alice, bob = '+12025550111', '+12025550112'
claimed, messages = set(), []
send_attempts = []
errors = []

def device(browser, members):
    page = browser.new_page(viewport={'width':360,'height':790}, is_mobile=True)
    page.set_default_timeout(5000)
    mine = None
    def call(action, payload):
        nonlocal mine
        if action == 'status':
            return [True, {'phone': mine or ''}]
        if action == 'claim':
            mine = payload['phone']
            claimed.add(mine)
            return [True, {'phone': mine}]
        if action == 'recovery':
            return [True, {'recoveryKey':'test-recovery-key'}]
        assert mine
        if action == 'thread':
            peer = payload['peer']
            rows = [m for m in messages if {mine,peer} == {m['from'],m['to']}]
            return [True, {'messages':rows,'registered':peer in claimed,'nextBefore':None}]
        if action == 'inbox':
            latest = {m['from']:m for m in messages if m['to']==mine}
            return [True, {'threads':[{'peer':peer,'lastId':m['id'],'at':m['at']} for peer,m in latest.items()],'nextBefore':None}]
        assert action == 'send'
        send_attempts.append(payload['clientId'])
        before = len(messages)
        if payload['clientId'] not in {m['clientId'] for m in messages}:
            messages.append(dict(id=before+1, clientId=payload['clientId'], body=payload['body'], at=1000+before,
                                 to=payload['peer'], **{'from':mine}))
        if len(send_attempts) == 1:
            return [False, 'Test connection dropped after storage']
        return [True, {'message':messages[-1],'registered':payload['peer'] in claimed}]

    page.expose_function('relayFixture',call)
    page.on('pageerror', lambda error: errors.append(str(error)))
    family = json.dumps(dict(version=1,profile={},members=members,projects=[]))
    page.add_init_script("""
        const initial = INITIAL;
        window.AncestralNative = {
            load:()=>localStorage.family || JSON.stringify(initial),
            save:s=>{localStorage.family=s;return true},
            smsAccess:()=>'{"read":false,"send":false}',
            mailRequest:(id,action,payload)=>window.relayFixture(action,JSON.parse(payload)).then(
                ([ok,result])=>window.mailResult(id,ok,result))
        };
    """.replace("INITIAL",family))
    page.goto(url)
    page.click('#farm-settings')
    page.click('#kit-family')
    page.click('nav [data-tab=messages]')
    return page

def register(page, number):
    page.click('[data-act=mail-setup]')
    page.fill('[name=phone]',number)
    page.click('#editor button[type=submit]')
    expect(page.locator('#mail-account')).to_contain_text('Your inbox')

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    sender = device(browser,[dict(name='Bob',id='b',phone='(202) 555-0112')])
    register(sender,'202-555-0111')
    sender.click('[data-act=mail-key]')
    expect(sender.locator('#mail-key')).to_contain_text('test-recovery-key')
    sender.click('#editor button[type=submit]')
    sender.click('[data-act=open-chat]')
    expect(sender.locator('#mail-status')).to_contain_text('hasn’t joined')
    sender.fill('#sms-body','Waiting before you install <3')
    sender.click('[data-act=send-message]')
    expect(sender.locator('#mail-status')).to_contain_text('connection dropped')
    expect(sender.locator('#sms-body')).to_have_value('Waiting before you install <3')
    sender.reload()
    sender.click('#farm-settings')
    sender.click('#kit-family')
    sender.click('nav [data-tab=messages]')
    sender.click('[data-act=open-chat]')
    expect(sender.locator('#mail-status')).to_contain_text('hasn’t joined')
    sender.click('[data-act=send-message]')
    expect(sender.locator('#sms-body')).to_have_value('')
    assert len(messages)==1 and len(send_attempts)==2 and send_attempts[0]==send_attempts[1]

    recipient = device(browser,[])
    register(recipient,bob)
    expect(recipient.locator('#mail-requests')).to_contain_text(alice)
    expect(recipient.locator('#main')).not_to_contain_text('Waiting before')
    recipient.click('[data-act=mail-add]')
    assert recipient.input_value('[name=phone]')==alice
    recipient.fill('[name=name]','Alice')
    recipient.click('#editor button[type=submit]')
    expect(recipient.locator('#chat-log')).to_contain_text('Waiting before you install <3')
    expect(recipient.locator('#mail-status')).to_contain_text('has an Ancestral inbox')
    recipient.fill('#sms-body','I found it!')
    recipient.click('[data-act=send-message]')
    expect(recipient.locator('#sms-body')).to_have_value('')
    sender.evaluate('window.smsChanged()')
    expect(sender.locator('#chat-log')).to_contain_text('I found it!')
    expect(sender.locator('#mail-status')).to_contain_text('has an Ancestral inbox')
    assert not errors, errors
    print('PASS pre-install message, lost-response retry after restart, add sender to read, two-way app thread, registration status')
    browser.close()
