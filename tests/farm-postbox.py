"""Exercise the release bundle and isolated mail service across two installations."""
import hashlib,json,os,runpy,subprocess,tempfile
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
home='https://ld0.org/yhwh/ios/ancestral/'
key='e'*64
assert os.environ['ANCESTRAL_PORCH']
with tempfile.TemporaryDirectory() as td,sync_playwright() as pw:
    out=Path(td)
    runpy.run_path('ios-web/build.py')['build'](out)
    env={**os.environ,'TEST_FAMILY_PIN':hashlib.sha256(key.encode()).hexdigest()}
    server=subprocess.Popen(['node','tests/porch-test.mjs'],env=env,stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
    errors=[]
    deliveries=[]
    signouts=[]
    def route(q):
        r=q.request
        if r.method=='POST':
            assert r.url==home+'api/together'
            payload=r.post_data_json
            if payload['op']=='mail-send':deliveries.append(payload['to'])
            if payload['op']=='mail-bell' and payload.get('signOut'):signouts.append(payload.get('endpoint'))
            server.stdin.write(r.post_data+'\n')
            server.stdin.flush()
            code,result=json.loads(server.stdout.readline())
            return q.fulfill(status=code,json=result)
        path=out/(urlparse(r.url).path.split('/ancestral/')[-1] or 'index.html')
        if path.is_file():return q.fulfill(path=path)
        return q.fulfill(status=404,body='')
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    def new(owner=False):
        p=b.new_page(viewport={'width':360,'height':740},is_mobile=True,has_touch=True,service_workers='block')
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.route('**/*',route)
        p.set_default_timeout(5500)
        if owner:p.add_init_script(f'localStorage.setItem("ancestral.family-device.v1","{key}")')
        p.goto(home)
        p.evaluate("FarmMail.sync()")
        return p
    def post(p,k):return p.locator('[data-post="'+k+'"]')
    def snap(p,k):
        if os.getenv('SNAPS'):p.screenshot(path=os.environ['SNAPS']+'/'+k+'.png')
    try:
        a,m=new(True),new()
        m.locator('#farm-mail').tap()
        expect(post(m,'write')).to_have_count(0)
        code=m.locator('.post-code').text_content().split()[-1]
        m.evaluate('closeModal()')
        a.locator('#farm-mail').tap()
        post(a,'write').tap()
        a.locator('.postbox select').select_option('code')
        a.locator('.postbox input').fill(code)
        letter='Out by the pond. <b>Meet me there?</b>'
        a.locator('.postbox textarea').fill(letter)
        post(a,'review').tap()
        assert m.evaluate('FarmMail.sync()') is None
        expect(m.locator('#farm-mail b')).to_have_text('')
        post(a,'send').tap()
        expect(post(a,'write')).to_be_visible()
        m.evaluate('FarmMail.sync()')
        expect(m.locator('#farm-mail b')).to_have_text('1')
        m.evaluate("FarmUpdates.reply('refresh')")
        snap(m,'hud')
        expect(m.locator('#farm-mail i')).to_be_visible()
        m.locator('#farm-mail').tap()
        expect(m.locator('.post-letters p')).to_have_text(letter)
        expect(m.locator('.post-letters b')).to_have_count(0)
        expect(m.locator('#farm-mail b')).to_have_text('')
        snap(m,'letter')
        expect(post(m,'update')).to_have_text('Update now')
        m.reload()
        m.evaluate('FarmMail.sync()')
        expect(m.locator('#farm-mail b')).to_have_text('')
        post(a,'write').tap()
        a.locator('.postbox select').select_option('all')
        a.locator('.postbox textarea').fill('Sunday picnic')
        post(a,'review').tap()
        expect(post(a,'send')).to_have_text('Send to everyone')
        a.wait_for_timeout(1100)
        post(a,'send').tap()
        expect(post(a,'write')).to_be_visible()
        m.evaluate('FarmMail.sync()')
        expect(m.locator('#farm-mail b')).to_have_text('1')
        m.locator('#farm-mail').tap()
        expect(m.locator('.post-letters p')).to_have_text(['Sunday picnic',letter])
        # Blocking is per installation and must leave the separate app update intact.
        m.evaluate("FarmUpdates.reply('refresh')")
        post(m,'senders').tap()
        post(m,'block-jason').tap()
        expect(post(m,'unblock-jason')).to_be_visible()
        post(m,'letters').tap()
        expect(m.locator('.post-letters article')).to_have_count(0)
        expect(post(m,'update')).to_have_text('Update now')
        expect(m.locator('#farm-mail i')).to_be_visible()
        m.reload()
        m.evaluate('FarmMail.sync()')
        def direct(text):
            post(a,'write').tap()
            a.locator('.postbox select').select_option('code')
            a.locator('.postbox input').fill(code)
            a.locator('.postbox textarea').fill(text)
            post(a,'review').tap()
            a.wait_for_timeout(1100)
            post(a,'send').tap()
            expect(post(a,'write')).to_be_visible()
            m.evaluate('FarmMail.sync()')
        direct('During the block')
        expect(m.locator('#farm-mail b')).to_have_text('')
        m.locator('#farm-mail').tap()
        expect(m.locator('.post-letters article')).to_have_count(0)
        post(m,'senders').tap()
        post(m,'unblock-jason').tap()
        expect(post(m,'block-jason')).to_be_visible()
        post(m,'letters').tap()
        expect(m.locator('.post-letters p')).to_have_text(['Sunday picnic',letter])
        m.evaluate('closeModal()')
        direct('After the block')
        expect(m.locator('#farm-mail b')).to_have_text('1')
        m.locator('#farm-mail').tap()
        expect(m.locator('.post-letters p')).to_have_text(['After the block','Sunday picnic',letter])
        print('PASS sender block, retained update badge, persisted suppression, unblock and fresh mail')
        # A review is not transferrable to a different installation or a
        # second person who picks up the same role before the user taps Send.
        def link_mei(address):
            ticket=a.evaluate("""async contact=>(await FarmTrust.api('trust-invite',{contact,role:'mei',
                profile:{name:'Mei',sex:'Female',appearance:{skin:'#a67243',eyes:'#302a36',hair:11,hairColor:'#302818'}}})).ticket""",address)
            proof=m.evaluate("async ticket=>(await FarmTrust.api('trust-claim',{ticket})).proof",ticket)
            a.evaluate("([ticket,proof])=>FarmTrust.api('trust-confirm',{ticket,proof,checked:true})",[ticket,proof])
        def review(p,to,line):
            post(p,'write').tap()
            p.locator('.postbox select').select_option(to)
            p.locator('.postbox textarea').fill(line)
            post(p,'review').tap()
        link_mei('first@example.test')
        m.evaluate('FarmMail.sync()')
        expect(m.locator('.post-letters p')).to_have_text(['Sunday picnic'])
        expect(post(m,'write')).to_be_visible()
        assert m.locator('.post-code').inner_text().split()[-1]!=code
        a.evaluate('FarmMail.open()')
        review(a,'mei','Letter to the first assignment')
        a.wait_for_timeout(1100)
        post(a,'send').tap()
        expect(post(a,'write')).to_be_visible()
        m.evaluate('FarmMail.open()')
        expect(m.locator('.post-letters p')).to_have_text(['Letter to the first assignment','Sunday picnic'])
        review(a,'mei','Do not transfer to another seat')
        a.evaluate("FarmTrust.api('family-revoke',{role:'mei'})")
        m.evaluate('FarmMail.sync()')
        expect(post(m,'write')).to_have_count(0)
        expect(m.locator('.post-letters')).not_to_contain_text('first assignment')
        link_mei('second@example.test')
        a.evaluate('FarmMail.sync()')
        expect(post(a,'send')).to_have_count(0)
        expect(a.locator('#modal')).not_to_contain_text('Do not transfer')
        m.evaluate('FarmMail.sync()')
        expect(m.locator('.post-letters p')).to_have_text(['Sunday picnic'])
        review(m,'jason','Never submit from another key')
        sent=len(deliveries)
        old=m.evaluate("localStorage.getItem('ancestral.family-device.v1')")
        m.evaluate("localStorage.setItem('ancestral.family-device.v1','b'.repeat(64))")
        post(m,'send').tap()
        assert len(deliveries)==sent
        expect(m.locator('.postbox')).to_have_count(0)
        m.evaluate("key=>localStorage.setItem('ancestral.family-device.v1',key)",old)
        m.evaluate('FarmMail.open()')
        review(m,'jason','Hidden after sign-out')
        m.evaluate("""() => {
            const key='ancestral.family-device.v1';
            localStorage.setItem(key,'b'.repeat(64));
            dispatchEvent(new StorageEvent('storage',{key,newValue:'b'.repeat(64)}));
        }""")
        expect(m.locator('.postbox')).to_have_count(0)
        # Simulate a cold launch with no mailbox in memory, after server logout.
        m.evaluate("key=>localStorage.setItem('ancestral.family-device.v1',key)",old)
        m.evaluate("FarmTrust.api('family-logout')")
        m.evaluate('FarmMail.signOut()')
        assert signouts==[None],signouts
        print('PASS binding to one recipient and one sender, revocation, storage change and cold sign-out')
        assert not errors,errors
        print('PASS targeted mail, broadcast confirmation, reload, read state, plain text, update badge')
    finally:
        b.close()
        server.terminate()
        server.wait()
