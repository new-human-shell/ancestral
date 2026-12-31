"""One real local worker, separate installations. No messages or external network."""
import json, os, subprocess, hashlib, runpy, tempfile
from pathlib import Path
from identity_fixture import delivered_link
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

host='a'*64
root='https://ld0.org/yhwh/ios/ancestral/'
with tempfile.TemporaryDirectory() as td,sync_playwright() as pw:
    out=Path(td)
    runpy.run_path('ios-web/build.py')['build'](out)
    server=subprocess.Popen(['node','tests/porch-test.mjs'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,
        env={**os.environ,'TEST_IDENTITY_DELIVERY':'mock','TEST_FAMILY_PIN':hashlib.sha256(host.encode()).hexdigest(),
             'ANCESTRAL_TEST_CLOCK':'2026-12-28T18:00:00Z'})
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    errors=[]
    count=[]
    def call(data):
        server.stdin.write(json.dumps(data)+'\n')
        server.stdin.flush()
        return json.loads(server.stdout.readline())
    def route(req):
        r=req.request
        if not r.url.startswith(root):return req.abort()
        if r.method=='POST':
            if r.post_data_json['op']=='identity-request':count.append(1)
            assert r.url==root+'api/together'
            data=r.post_data_json
            status,body=call(data)
            return req.fulfill(status=status,json=body)
        file=out/(urlparse(r.url).path.split('/ancestral/')[1] or 'index.html')
        if file.is_file():return req.fulfill(path=file)
        return req.abort()
    def device(key=None,hash=''):
        p=browser.new_page(viewport={'width':390,'height':830} if key else {'width':960,'height':620},
                           is_mobile=True,has_touch=True,service_workers='block')
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(30000);p.set_default_navigation_timeout(120000)
        p.add_init_script("window.WebSocket=undefined;")
        p.route('**/*',route)
        if key:p.add_init_script('localStorage.setItem("ancestral.family-device.v1",'+json.dumps(key)+')')
        p.add_init_script("""Object.defineProperty(navigator,'share',{value:async data=>window.shared=data.text});
          Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>window.copied=s}});""")
        p.goto(root+('#family-keys' if key else hash))
        if key:
            tap(p,'keys-play')
            until(p,'FarmTogether.familyActive()')
        return p
    def tap(p,k):p.tap('[data-choice="'+k+'"]')
    def until(p,expression):
        for _ in range(130):
            if p.evaluate(expression):return
            p.wait_for_timeout(100)
        raise AssertionError((expression,p.evaluate('[FarmLife.role,FarmTogether.members(),FarmTogether.familyActive(),modal.innerText.slice(0,175)]'),errors))

    def snap(p,name):
        if os.getenv('SNAPS'):p.screenshot(path=Path(os.environ['SNAPS'])/(name+'.png'))
    def offer(p,name,email='',phone=''):
        if p.evaluate('modal.open'):p.evaluate('closeModal()')
        p.tap('#farm-telephone')
        p.tap('[data-shortcut=invite]')
        p.fill('#invite-name',name[0])
        p.get_by_role('button',name='Invite '+name,exact=True).tap()
        p.fill('[name=email]',email)
        p.fill('[name=phone]',phone)
        snap(p,'offer-'+name)
        tap(p,'keys-prepare')
        assert not p.locator('[data-walk-code],.join-grid').count()
        p.wait_for_selector('.invite-state:has-text("Saved")')
        assert 'download' not in p.inner_text('#modal') and not p.locator('[data-choice=invite-sms],[data-choice=invite-email]').count()
    def ask(p,contact):
        assert not p.evaluate('FarmFamilyKeys.authorized()')
        p.fill('.invite-entry',contact)
        tap(p,'keys-read')
        p.wait_for_selector('[data-choice=identity-check]')
        assert 'link from Ancestral' in p.inner_text('#modal') and 'open Invite' not in p.inner_text('#modal')
        assert not p.evaluate('FarmFamilyKeys.authorized()')
    def approve(contact):
        proof=delivered_link(server,contact)
        data=dict(op='identity-confirm',id='0'*32,key=proof,family=True)
        assert call(data)==[200,{'confirmed':True}]
        assert call(data)[0]==410
    def verify(p,name):
        until(p,"FarmTogether.familyActive()&&FarmFamilyKeys.authorized()")
        assert p.evaluate('FarmLife.profile.name')==name
        assert not p.evaluate('modal.open||location.hash.length>0')
        assert p.evaluate('FarmTogether.playOnly() && FarmAccess.status()!=="developer"')
        eligible=name in ('Mei','Ramya','Luna')
        assert p.evaluate('FarmSpaceTime.allowed()')==eligible
        p.tap('#farm-telephone')
        assert p.locator('[data-shortcut=spacetime]').count()==int(eligible)
        if eligible:
            p.tap('.pocket-pins > [data-shortcut=spacetime]:nth-child(3)')
            assert p.locator('#st input[type=search]').is_visible()
        p.tap('#modal .close')
        assert p.evaluate('FarmTogether.worldId()')==j.evaluate('FarmTogether.worldId()')
        assert not errors,errors
    try:
        j=device(host)
        j.evaluate('FarmFamilyKeys.open()')
        tap(j,'keys-test')
        j.wait_for_selector('.invite-entry')
        assert not j.evaluate('FarmFamilyKeys.authorized()')
        j.reload()
        tap(j,'identity-test-back')
        until(j,'FarmFamilyKeys.authorized()&&FarmGame.isOpen()')
        assert j.evaluate("FarmFamilyKeys.seat()==='jason'&&!modal.open")
        print('PASS organizer can open and leave the real sign-in screen without discarding their credential',flush=True)

        j.evaluate('FarmFamilyKeys.open()')
        tap(j,'keys-play')
        until(j,'FarmTogether.familyActive()')
        offer(j,'Luna','child+tablet@example.org','+12025550117')
        l=device(hash='#play='+'a'*32+'.123456')
        assert l.locator('.invite-entry').is_visible()
        snap(l,'sign-in')
        l.fill('.invite-entry','unknown@example.org')
        tap(l,'keys-read')
        l.wait_for_function("document.querySelector('.porch-hint').textContent.includes('invited')")
        assert not l.evaluate('FarmJoin.waiting()||FarmFamilyKeys.authorized()')
        assert not call(dict(op='identity-list',id='0'*32,key=host,family=True))[1]['assignments'][0].get('requests')
        ask(l,'(202) 555-0117')
        l.reload()
        l.wait_for_selector('[data-choice=identity-check]')
        approve('+12025550117')
        verify(l,'Luna')
        before=len(count)
        l.reload()
        verify(l,'Luna')
        assert len(count)==before
        print('PASS only assigned contact, waiting across reload, sign in once and automatic reconnect',flush=True)
        # All players can invite another character, even on a child seat.
        offer(l,'Gage','friend@example.org')
        g=device()
        ask(g,'friend@example.org')
        approve('friend@example.org')
        l.evaluate('closeModal()')
        verify(g,'Gage')
        saved=g.evaluate('JSON.stringify(FarmLife.profile.appearance)')
        g.reload()
        verify(g,'Gage')
        assert g.evaluate('JSON.stringify(FarmLife.profile.appearance)')==saved
        g.evaluate('FarmFamilyKeys.open()')
        tap(g,'keys-logout')
        tap(g,'identity-logout')
        g.wait_for_selector('.invite-entry')
        assert not g.evaluate('FarmFamilyKeys.authorized()||FarmJoin.current()')
        print('PASS invited player sponsorship, same portrait after restart and explicit sign out',flush=True)
        l.evaluate('FarmFamilyKeys.open()')
        tap(l,'keys-logout')
        tap(l,'identity-logout')
        l.wait_for_selector('.invite-entry')
        ask(l,'child+tablet@example.org')
        approve('child+tablet@example.org')
        verify(l,'Luna')
        j.evaluate('FarmInvites.requests()')
        j.locator('article').filter(has_text='Luna').locator('[data-choice=identity-manage]').tap()
        tap(j,'identity-edit')
        assert j.input_value('[name=email]')=='child+tablet@example.org'
        assert j.input_value('[name=phone]')=='+12025550117'
        tap(j,'invite-back')
        j.locator('article').filter(has_text='Luna').locator('[data-choice=identity-manage]').tap()
        tap(j,'identity-remove')
        tap(j,'identity-revoke')
        l.wait_for_selector('.invite-entry')
        assert not l.evaluate('FarmFamilyKeys.authorized()||FarmJoin.current()')
        assert not errors,errors
        print('PASS email and phone lead to the same character, both fields preserved and revocation enforced',flush=True)
        j.evaluate('FarmFamilyKeys.open()')
        tap(j,'keys-test')
        ask(j,'owner@example.org')
        j.reload()
        j.wait_for_selector('[data-choice=identity-check]')
        approve('owner@example.org')
        until(j,'FarmJoin.current()?.role==="jason"&&FarmFamilyKeys.authorized()')
        j.reload()
        until(j,'FarmTogether.familyActive()')
        j.evaluate('FarmFamilyKeys.open()')
        tap(j,'keys-logout')
        tap(j,'identity-logout')
        j.wait_for_selector('[data-choice=identity-test-back]')
        j.reload()
        tap(j,'identity-test-back')
        until(j,'FarmFamilyKeys.authorized()&&FarmGame.isOpen()')
        assert j.evaluate("!FarmJoin.current()&&FarmFamilyKeys.seat()==='jason'&&FarmTrust.device()==='a'.repeat(64)")
        assert not errors,errors
        print('PASS original organizer returns after restarts during and after a successful test login',flush=True)
    finally:
        browser.close()
        server.terminate()
        server.wait()
