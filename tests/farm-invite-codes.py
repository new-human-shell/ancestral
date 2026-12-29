"""One real local worker, separate installations. No messages or external network."""
import json, os, subprocess, hashlib, runpy, tempfile
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

host='a'*64
root='https://ld0.org/yhwh/ios/ancestral/'
with tempfile.TemporaryDirectory() as td,sync_playwright() as pw:
    out=Path(td)
    runpy.run_path('ios-web/build.py')['build'](out)
    server=subprocess.Popen(['node','tests/porch-test.mjs'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,
        env={**os.environ,'TEST_FAMILY_PIN':hashlib.sha256(host.encode()).hexdigest(),
             'ANCESTRAL_TEST_CLOCK':'2026-12-28T18:00:00Z'})
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    errors=[]
    data_loss=[False]
    def call(data):
        server.stdin.write(json.dumps(data)+'\n')
        server.stdin.flush()
        return json.loads(server.stdout.readline())
    def route(req):
        r=req.request
        if not r.url.startswith(root):return req.abort()
        if r.method=='POST':
            if data_loss[0] and r.post_data_json.get('op')=='play-join':
                data_loss[0]=False;call(r.post_data_json);return req.abort()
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
        p.set_default_timeout(16000)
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
    def offer(p,name):
        if p.evaluate('modal.open'):p.evaluate('closeModal()')
        p.tap('#farm-telephone')
        p.tap('[data-shortcut=invite]')
        p.fill('[aria-label="Find a character"]',name[0])
        assert p.evaluate('''Array.from(modal.querySelectorAll('.invite-cast button:not([hidden]),.invite-list button[data-choice]')).every(b=>b.textContent.toLowerCase().startsWith(modal.querySelector('input').value.toLowerCase()))''')
        p.get_by_role('button',name='Invite '+name,exact=True).tap()
        p.wait_for_selector('[data-walk-code]')
        snap(p,'offer-'+name)
        tap(p,'join-share')
        tap(p,'join-copy')
        link=p.evaluate('window.copied')
        assert link.startswith('https://ld0.org/ancestral/invite/#play=') and link in p.evaluate('window.shared')
        assert host not in link
        code=p.inner_text('[data-walk-code]').replace(' ','')
        assert len(code)==6 and link.endswith('.'+code)
        return '#'+link.split('#')[-1],code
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
        mei,unused=offer(j,'Mei')
        luna,code=offer(j,'Luna')
        m=device(hash=mei)
        verify(m,'Mei')
        m.goto(root+mei)
        verify(m,'Mei')
        m.reload()
        verify(m,'Mei')
        l=device()
        data_loss[0]=True
        l.fill('[aria-label="Invitation or reply"]',code)
        until(l,"modal.querySelector('.porch-hint')?.textContent.includes('connection')")
        tap(l,'keys-read')
        verify(l,'Luna')
        print('PASS concurrent links and codes, one-tap join, retry after response lost',flush=True)
        other=device(hash=mei)
        until(other,"modal.querySelector('.porch-hint')?.textContent.includes('expired')")
        assert not other.evaluate('FarmFamilyKeys.authorized()')
        assert 'Joining' not in other.inner_text('#modal-title')
        assert not other.locator('[data-choice=join-retry]').count()
        tap(other,'join-enter')
        assert other.locator('.invite-entry').is_visible()
        other.close()
        gage,code=offer(m,'Gage')
        g=device(hash=gage)
        verify(g,'Gage')
        saved=g.evaluate('JSON.stringify(FarmLife.profile.appearance)')
        g.reload()
        verify(g,'Gage')
        assert g.evaluate('JSON.stringify(FarmLife.profile.appearance)')==saved
        until(j,"FarmTogether.members().length===3")
        ramya,_=offer(j,'Ramya')
        r=device(hash=ramya)
        verify(r,'Ramya')
        r.reload()
        verify(r,'Ramya')
        print('PASS reusable identity and portrait on restart, one-use secret and invited adult sponsorship',flush=True)
    finally:
        browser.close()
        server.terminate()
        server.wait()
