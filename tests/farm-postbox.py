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
    def route(q):
        r=q.request
        if r.method=='POST':
            assert r.url==home+'api/together'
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
        assert not errors,errors
        print('PASS targeted mail, broadcast confirmation, reload, read state, plain text, update badge')
    finally:
        b.close()
        server.terminate()
        server.wait()
