"""One real local worker, four installations. No messages or external network."""
import json, os, subprocess, hashlib, runpy, tempfile
from pathlib import Path
from identity_fixture import delivered_link
from legacy_fixture import linked_adult
from datetime import datetime,timezone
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
    offline=False
    def call(data):
        server.stdin.write(json.dumps(data)+'\n')
        server.stdin.flush()
        return json.loads(server.stdout.readline())
    def send(key,op,**kw):
        status,body=call(dict(id='0'*32,key=key,family=True,op=op,**kw))
        assert status==200,(op,status,body)
        return body
    def route(req):
        r=req.request
        if not r.url.startswith(root):return req.abort()
        if r.method=='POST':
            if offline and r.frame.page==l:return req.abort()
            assert r.url==root+'api/together'
            data=r.post_data_json
            status,body=call(data)
            return req.fulfill(status=status,json=body)
        file=out/(urlparse(r.url).path.split('/ancestral/')[1] or 'index.html')
        if file.is_file():return req.fulfill(path=file)
        return req.abort()
    def device(key=None):
        p=browser.new_page(viewport={'width':390,'height':830} if key else {'width':960,'height':620},
                           is_mobile=True,has_touch=True,service_workers='block')
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_navigation_timeout(90000)
        p.set_default_timeout(13000)
        p.clock.install(time=datetime(2026,12,28,18,0,tzinfo=timezone.utc))
        p.add_init_script("window.WebSocket=undefined;")
        p.route('**/*',route)
        if key:p.add_init_script('localStorage.setItem("ancestral.family-device.v1",'+json.dumps(key)+')')
        p.goto(root+('#family-keys' if key else ''))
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
    try:
        for name,key,phone in [('mei','b'*64,'+12025550117'),('ramya','c'*64,'+12025550118')]:
            profile=dict(name=name.title(),sex='Female',appearance=dict(skin='#e8ad92',eyes='#442222',hair=11,hairColor='#201822'))
            linked_adult(server,host,key,name,phone,profile)
        j,m,r,l=players=[device(host),device('b'*64),device('c'*64),device()]
        j.tap('#farm-telephone')
        j.tap('[data-shortcut=invite]')
        j.fill('.invite-picker input','Luna')
        tap(j,'invite-luna')
        phone='+12025550119'
        j.fill('#modal [name=phone]',phone)
        tap(j,'keys-prepare')
        j.wait_for_selector('.invite-state:has-text("Saved")')
        assert not l.evaluate('FarmFamilyKeys.authorized()')
        l.fill('#modal [name=contact]',phone)
        tap(l,'keys-read')
        l.wait_for_selector('[data-choice=identity-check]')
        row=next(r for r in send(host,'identity-list')['assignments'] if r['role']=='luna')
        assert not row.get('requests') and not row['active']
        assert send(delivered_link(server,phone),'identity-confirm')['confirmed']
        j.evaluate('closeModal()')
        for p in players:
            until(p,'FarmTogether.familyActive()&&FarmTogether.members().length===3')
        arrivals=[p.evaluate('()=>{const s=FarmGame.inspect();return [s.area,s.player.x,s.player.y]}') for p in players]
        hall=[(x,y) for area,x,y in arrivals if area=='parents']
        assert len(set(hall))==len(players),arrivals
        for p in players:
            p.evaluate('FarmGame.visitParents();FarmTogether.flush()')
        assert len({p.evaluate('FarmTogether.worldId()') for p in players})==1
        for p in players:
            until(p,"FarmGame.inspect().actors.filter(x=>x.id.startsWith('porch:')).length===3")
        assert j.evaluate("FarmGame.inspect().actors.filter(a=>a.role==='luna').length===1&&FarmGame.inspect().actors.some(a=>a.id==='porch:luna'&&a.child)")
        assert l.evaluate("FarmTogether.tabletActive()&&FarmSpaceTime.allowed()&&FarmAccess.status()==='family'")
        print('PASS all four live, same garden, one child sprite and no adult key on the tablet',flush=True)
        offline=True
        l.reload()
        until(l,"FarmLife.role==='luna'&&FarmFamilyKeys.authorized()&&!FarmTogether.active()")
        assert l.evaluate("FarmSpaceTime.allowed()&&!FarmAccess.allowed()")
        assert not l.locator('.kin-first').count()
        offline=False
        l.evaluate("window.dispatchEvent(new Event('online'))")
        until(l,'FarmTogether.tabletActive()')
        l.tap('#abc-shortcut')
        assert l.locator('#abc-house').is_visible()
        l.tap('#abc-exit')
        for p in (j,l,m):
            p.reload()
            until(p,'FarmTogether.familyActive()&&FarmTogether.members().length===3')
        assert l.evaluate("FarmLife.role==='luna'&&!modal.open&&FarmSpaceTime.allowed()")
        until(l,"!!FarmTogether.pose('jason')")
        l.tap('#farm-telephone')
        l.tap('[data-shortcut=spacetime]')
        l.fill('#st input[type=search]','follow Jason')
        l.press('#st input[type=search]','Enter')
        until(l,"FarmFollow.target==='jason'&&!FarmFollow.zombie")
        l.tap('#farm-trail')
        assert len({p.evaluate('FarmTogether.worldId()') for p in players})==1
        print('PASS cold start, offline play as Luna, automatic reconnect and ABC House',flush=True)
        j.evaluate('FarmFamilyKeys.open()')
        tap(j,'keys-requests')
        j.locator('[data-choice=identity-manage]').filter(has_text='Luna').tap()
        tap(j,'identity-remove')
        tap(j,'identity-revoke')
        until(l,'!FarmTogether.familyActive()')
        until(l,"!FarmJoin.current()&&!FarmAccess.allowed()")
        l.wait_for_selector('#modal [name=contact]')
        until(m,"!FarmTogether.members().includes('luna')")
        assert not errors,errors
        print('PASS organizer revocation signs Luna out of the shared world',flush=True)
    finally:
        browser.close()
        server.terminate()
        server.wait()
