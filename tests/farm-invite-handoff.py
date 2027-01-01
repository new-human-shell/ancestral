"""Two small touch screens, the real local family Worker and verification page.

Run with ANCESTRAL_PORCH=/path/to/ancestral/porch.mjs. No provider, live
accounts, SMS sends or outgoing network. Only the OS boundaries are simulated.
"""
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'app/src/main/assets'
VERIFY = 'https://ld0.org/ancestral/verify/'
API = 'https://ld0.org/yhwh/ios/ancestral/api/together'
PAIR_NUMBER = re.compile(r'(?<!\d)\d{4}[ -]?\d{4}(?!\d)')
VIEW = dict(viewport={'width': 320, 'height': 568}, has_touch=True, is_mobile=True)
IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148'

TRANSPORT = """
window.WebSocket=undefined;
window.drafts=[];
const request=async(id,raw)=>{
  const [code,data]=await relay(JSON.parse(raw));
  porchResult(id,code,data);
};
const playerRead=k=>sessionStorage.locked?null:sessionStorage.getItem(k)||'';
const playerWrite=(k,v)=>{sessionStorage.setItem(k,v);return true};
"""
ANDROID = """
localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
window.PorchNative={request,playerRead,playerWrite,
  draft:(to,message)=>drafts.push(['sms',to,message]),
  email:(to,message)=>drafts.push(['email',to,message])
};
window.AncestralNative={
  load:()=>localStorage.family||JSON.stringify({version:1,profile:{name:'Jason'},members:[],projects:[]}),
  save:v=>{localStorage.family=v;return true},
  smsAccess:()=>'{"read":false,"send":false}',
  inviteContacts:token=>setTimeout(()=>FarmInvites.contactResults(token,[],'cancel'))
};
"""
IOS = """
window.prompt=(title,raw)=>{
  const [op,k,v]=JSON.parse(raw);
  if(op==='playerRead')return JSON.stringify(playerRead(k));
  if(op==='playerWrite')return JSON.stringify(playerWrite(k,v));
  if(op==='load')return JSON.stringify(localStorage.family||'');
  if(op==='save'){localStorage.family=k;return 'true'}
  return 'false';
};
window.webkit={messageHandlers:{homestead:{postMessage:({op,args})=>{
  if(op==='porchRequest')request(...args);
  if(['porchShare','porchDraft','porchEmail'].includes(op))drafts.push([op,...args]);
}}}};
""" + (ROOT / 'ios/Ancestral/Bridge.js').read_text()


def confirmation_page():
    module = Path(os.environ['ANCESTRAL_PORCH']).with_name('invitations.mjs').resolve().as_uri()
    return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
        const {invitation}=await import(process.argv[1]);
        const req=new Request(process.argv[2]), page=invitation(req,new URL(req.url));
        console.log(JSON.stringify({headers:Object.fromEntries(page.headers),body:await page.text()}));
    """, module, VERIFY]))


def choice(page, key):
    return page.locator(f'[data-choice="{key}"]')


def fit(page, name):
    assert page.evaluate('modal.scrollWidth<=modal.clientWidth+1')
    if os.getenv('SNAPS'):
        page.screenshot(path=Path(os.environ['SNAPS'])/(name+'.png'))


def run(browser, server, direct):
    errors, operations = [], []

    def relay(data):
        operations.append(data['op'])
        server.stdin.write(json.dumps(data)+'\n')
        server.stdin.flush()
        return json.loads(server.stdout.readline())

    def device(bridge):
        page = browser.new_page(**VIEW)
        page.set_default_timeout(24000)
        page.set_default_navigation_timeout(75000)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.context.set_offline(True)
        page.expose_function('relay', relay)
        page.add_init_script(TRANSPORT + bridge)
        page.goto((ASSETS / 'index.html').as_uri())
        return page

    def route(request):
        req = request.request
        if req.url == VERIFY:
            return request.fulfill(**html)
        if req.url == API and req.method == 'POST':
            assert req.post_data_json['op'] == 'identity-confirm'
            status, body = relay(req.post_data_json)
            return request.fulfill(status=status, json=body)
        request.abort()

    if not direct:
        html = confirmation_page()
        web = browser.new_page(user_agent=IPHONE, **VIEW)
        web.on('pageerror', lambda e: errors.append(str(e)))
        web.route('**/*', route)
    owner = device(ANDROID)
    owner.wait_for_function("FarmFamilyKeys.authorized() && FarmFamilyKeys.seat()==='jason'")

    def invite():
        owner.tap('#farm-telephone')
        owner.tap('[data-app=invite]')
        help_button = choice(owner, 'identity-help')
        expect(help_button).to_contain_text('Help sign in')
        expect(help_button).to_be_in_viewport(ratio=0.98)
        fit(owner, 'invite')
        return help_button

    def enter_number(code):
        owner.fill('input.sign-in-number', code)
        choice(owner, 'identity-review').tap()

    def signed_in(phone, name):
        active = "role=>FarmFamilyKeys.authorized() && FarmTogether.familyActive() && FarmLife.role===role"
        # No further gesture on the recipient is needed to open the game.
        phone.wait_for_function(active, arg=name.lower())
        assert not phone.evaluate('FarmJoin.waiting() || modal.open || drafts.length')
        expect(phone.locator('#farm-telephone')).to_be_visible()
        phone.reload()
        phone.wait_for_function(active, arg=name.lower())
        assert not errors, errors

    def reinstall(phone, pending_record):
        # Replace the entire WebView, keeping only this iPhone's Keychain.
        # Simulate a relaunch between saving the session and clearing the request.
        session = phone.evaluate("sessionStorage.session")
        assert json.loads(session)['key'] == json.loads(pending_record)['key']
        phone.close()
        before = len(operations)
        resume = re.search(r'func resumeSignIn\(\).*?call\("([^"]+)"',
                           (ROOT/'ios/Ancestral/HomesteadViewController.swift').read_text(), re.S)[1]
        restored = device(IOS + """
          if(!sessionStorage.installed){
            sessionStorage.installed='1';
            sessionStorage.locked='1';
            sessionStorage.session=%s;
            sessionStorage.pending=%s;
          }
        """ % (json.dumps(session), json.dumps(pending_record)))
        assert not restored.evaluate('FarmFamilyKeys.authorized() || FarmGame.isOpen()')
        expect(restored.locator('.invite-entry')).to_have_count(0)
        assert restored.evaluate("sessionStorage.session") == session
        restored.evaluate('()=>{delete sessionStorage.locked;'+resume+'}')
        signed_in(restored, 'Ramya')
        assert not restored.evaluate("sessionStorage.pending || localStorage.getItem('ancestral.joined-world.v1')")
        assert json.loads(restored.evaluate('sessionStorage.session'))['key'] == json.loads(session)['key']
        assert not {'identity-check','identity-request','identity-pair','identity-logout'}.intersection(operations[before:])
        restored.evaluate('FarmJoin.logout()')
        choice(restored, 'identity-logout').tap()
        expect(restored.locator('.invite-entry')).to_be_visible()
        restored.reload()
        expect(restored.locator('.invite-entry')).to_be_visible()
        assert not restored.evaluate('sessionStorage.session || FarmFamilyKeys.authorized()')
        print('PASS approved iPhone restores after Keychain unlock, WebView replacement and relaunch. Sign-out sticks.', flush=True)
        return restored

    def approve(phone, code, name):
        approve_button = choice(owner, 'identity-decide')
        expect(approve_button).to_contain_text('Approve '+name)
        approve_button.tap()
        choice(owner, 'identity-done').tap()
        signed_in(phone, name)
        choice(owner, 'identity-help').tap()
        expect(owner.locator('.request-heading')).to_contain_text('No requests')
        enter_number(code)
        expect(owner.locator('.porch-hint')).to_contain_text('No matching request')
        assert not owner.evaluate('drafts.length') and not phone.evaluate('drafts.length')
        assert {'identity-pair', 'identity-approve'}.issubset(operations)
        assert not {'identity-confirm', 'identity-forward', 'identity-request'}.intersection(operations)

    def check_link_screen(phone):
        expect(choice(phone, 'identity-change')).to_be_visible()
        expect(phone.locator('.sign-in-number:visible')).to_have_count(0)
        expect(phone.locator('#modal')).not_to_contain_text(PAIR_NUMBER)

    def forward(phone, name, channel, contact):
        send = choice(owner, 'identity-forward')
        expect(send).to_contain_text('Text a link' if channel == 'sms' else 'Email a link')
        expect(choice(owner, 'identity-decide')).to_have_count(0)
        expect(owner.locator('.sign-in-number:visible')).to_have_count(0)
        expect(owner.locator('#modal')).not_to_contain_text(PAIR_NUMBER)
        send.tap()
        owner.wait_for_function('drafts.length===1')
        [(kind, to, text)] = owner.evaluate('drafts.splice(0)')
        assert (kind, to) == (channel, contact)
        link = re.search(re.escape(VERIFY)+r'#[a-f0-9]{64}', text)[0]
        expect(phone.locator('#modal-title')).to_contain_text('Check your', timeout=12000)
        check_link_screen(phone)
        assert not phone.evaluate('FarmFamilyKeys.authorized()')
        fit(owner, 'draft-'+channel)
        choice(owner, 'identity-reopen').tap()
        assert owner.evaluate('drafts.splice(0)') == [[kind, to, text]]
        choice(owner, 'identity-done').tap()
        if channel == 'sms':
            expect(owner.locator('#invite-name')).to_be_visible()
            owner.tap('#modal .close')
            expect(owner.locator('[data-app=invite]')).to_be_visible()
        else:
            expect(choice(owner, 'share-email')).to_be_visible()
            choice(owner, 'invite-back').tap()
            expect(owner.locator('#invite-name')).to_have_value(name)
        # Reuse the same browser tab on the second install. Only the
        # fragment changes and the old expired page must process the new link.
        web.goto(link)
        expect(web.locator('#heading')).to_have_text('Sign-in confirmed', timeout=10000)
        assert web.url == VERIFY
        expect(web.locator('#back')).to_have_attribute('href', 'ancestral-home://return/')
        expect(web.locator('#back')).to_be_visible()
        phone.evaluate("dispatchEvent(new Event('focus'))")
        signed_in(phone, name)
        web.goto('about:blank')
        web.goto(link)
        expect(web.locator('#heading')).to_contain_text('expired')
        assert not errors, errors

    # Pair by number or by name. Link requests always use the pending list.
    players = [('Ramya', 'sms', '+12025550133'), ('Mei', 'email', 'test@example.org')]
    for index, (name, channel, contact) in enumerate(players):
        manual = direct and channel == 'sms'
        invite()
        owner.fill('#invite-name', name)
        choice(owner, 'invite-'+name.lower()).tap()
        field = 'email' if channel == 'email' else 'phone'
        owner.fill(f'#invite-{field}', contact)
        choice(owner, 'keys-prepare').tap()
        expect(choice(owner, 'identity-help')).to_be_visible()
        if not direct:
            choice(owner, 'share-'+field).tap()
            [(kind, to, text)] = owner.evaluate('drafts.splice(0)')
            assert (kind, to) == (channel, contact)
            assert '/ancestral/download' in text and 'verify/' not in text
        if channel == 'sms':
            choice(owner, 'invite-back').tap()
            owner.tap('#modal .close')
            owner.tap('#modal .close')
        else:
            # The inviter can start waiting right on the saved contact.
            choice(owner, 'identity-help').tap()
            expect(owner.locator('.request-heading')).to_contain_text('No requests')

        phone = device(IOS)
        phone.fill('.invite-entry', contact)
        if not direct and channel == 'email':
            # Explicit pairing can switch to link delivery while offline.
            choice(phone, 'identity-pair').tap()
            choice(phone, 'identity-link').tap()
            expect(choice(phone, 'identity-link')).to_have_count(0)
        else:
            choice(phone, 'identity-pair' if direct else 'keys-read').tap()
        if direct:
            code = phone.inner_text('.sign-in-number')
            assert PAIR_NUMBER.fullmatch(code)
        else:
            check_link_screen(phone)
        mode = 'pair' if direct else 'link'
        fit(phone, f'recipient-{mode}-{channel}')
        assert not phone.evaluate('FarmFamilyKeys.authorized() || drafts.length')
        if direct and channel == 'email':
            choice(phone, 'identity-share').tap()
            [(kind, message)] = phone.evaluate('drafts.splice(0)')
            assert kind == 'porchShare' and contact not in message and 'verify/' not in message
            assert not re.search(r'[a-f0-9]{32}', message)
            assert '/approve/#'+code.replace(' ', '') in message
        phone.reload()
        if direct:
            expect(phone.locator('.sign-in-number')).to_have_text(code)
        else:
            check_link_screen(phone)

        if channel == 'sms':
            help_button = invite()
            expect(help_button).to_contain_text('1 waiting')
            help_button.tap()
            choice(owner, 'identity-refresh').tap()
        # The open list updates without leaving the screen.
        pending = choice(owner, 'identity-pending')
        expect(pending).to_have_count(1, timeout=12000)
        expect(pending).to_contain_text(name)
        if not direct:
            # The old pairing entry may be visible for one refresh after switching.
            expect(pending).not_to_contain_text(PAIR_NUMBER, timeout=12000)
            expect(pending.locator('.sign-in-number:visible')).to_have_count(0)
        fit(owner, f'waiting-{mode}')
        if manual:
            enter_number('123')
            expect(owner.locator('.porch-hint')).to_contain_text('eight digits')
            wrong = str((int(code[0])+1)%10)+code[1:]
            enter_number(wrong)
            expect(owner.locator('.porch-hint')).to_contain_text('No matching request')
            assert owner.evaluate('drafts.length') == 0
            enter_number(code)
        else:
            pending.tap()
        if direct:
            expect(owner.locator('strong.sign-in-number')).to_have_text(code)
        else:
            expect(choice(owner, 'identity-forward')).to_be_visible()
        expect(owner.locator('#modal')).to_contain_text(name)
        fit(owner, f'review-{mode}-{channel}')
        if direct:
            pending_record = phone.evaluate("sessionStorage.pending")
            approve(phone, code, name)
            if manual:
                phone = reinstall(phone, pending_record)
        else:
            forward(phone, name, channel, contact)
        assert not errors, errors
        phone.close()
        print('PASS', name, mode, 'typed' if manual else 'pending', field,
              'from phone icon through sign-in, relaunch and replay rejection', flush=True)
        if index == 0:
            owner.reload()
    owner.close()
    if not direct:
        web.close()


if __name__ == '__main__':
    env = {**os.environ, 'TEST_FAMILY_PIN': hashlib.sha256(b'a'*64).hexdigest(), 'TEST_IDENTITY_DELIVERY': ''}
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        for direct in (True, False):
            worker = subprocess.Popen(['node', ROOT/'tests/porch-test.mjs'], stdin=subprocess.PIPE,
                                      stdout=subprocess.PIPE, text=True, env=env)
            try:
                run(browser, worker, direct)
            finally:
                worker.terminate()
                worker.wait()
