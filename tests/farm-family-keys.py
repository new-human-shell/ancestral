"""Family verification on four installations. Local worker, dummy numbers and no texts."""
import os,sys,runpy,json,subprocess,tempfile,hashlib,re
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
assert os.environ.get('ANCESTRAL_PORCH')
home='https://ld0.org/yhwh/ios/ancestral/'
with tempfile.TemporaryDirectory() as td, sync_playwright() as pw:
    out=Path(td)
    runpy.run_path('ios-web/build.py')['build'](out)
    key='a'*64
    server=subprocess.Popen(['node','tests/porch-test.mjs'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,
      env={**os.environ,'TEST_FAMILY_PIN':hashlib.sha256(key.encode()).hexdigest()})
    errors=[]
    def respond(route):
        r=route.request
        path=urlparse(r.url).path.split('/ancestral/')[-1]
        if r.method=='POST':
            assert path=='api/together'
            server.stdin.write(r.post_data+'\n');server.stdin.flush()
            status,result=json.loads(server.stdout.readline())
            if status not in [200,409,403]:print(status,result,flush=True)
            return route.fulfill(status=status,json=result)
        f=out/(path or 'index.html')
        if f.is_file():return route.fulfill(path=f)
        return route.fulfill(status=404,body='')
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    def new(root=False):
        p=b.new_page(viewport={'width':390,'height':800},has_touch=True,is_mobile=True,service_workers='block')
        p.set_default_timeout(7000)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.route('**/*',respond)
        if root:p.add_init_script('localStorage.setItem("ancestral.family-device.v1",'+json.dumps(key)+')')
        return p
    def until(p,expr,arg=None,timeout=15000):
        for _ in range(timeout//150):
            if p.evaluate(expr,arg):return
            p.wait_for_timeout(150)
        raise AssertionError(expr)
    def tap(p,id):
        p.locator('[data-choice="'+id+'"]').tap()
        p.wait_for_timeout(140)
        assert not errors,errors
    def menu(p):
        p.evaluate("FarmLife.open('phone')")
        if os.getenv('SNAPS'):p.screenshot(path=os.environ['SNAPS']+'/keysphone.png')
        p.locator('[data-shortcut=keys]').tap()
    def invite(role,phone):
        menu(a);tap(a,'keys-manage');tap(a,'keys-'+role)
        inp=a.locator('#modal input[type=tel]')
        if not inp.input_value():inp.fill(phone)
        assert inp.input_value()==phone
        tap(a,'keys-prepare')
        message=a.locator('[aria-label="Invitation text"]').input_value()
        assert phone not in message
        url=re.search(r'https://[^ ]+?#family=[a-f0-9]{32}',message)[0]
        code=re.search(r'Code (\d{8})',message)[1]
        assert code not in url
        a.evaluate('closeModal()')
        return url,code
    def redeem(p,invite,role,take=False):
        url,code=invite
        p.goto(url)
        p.locator('#modal input').fill(code)
        assert '#' not in p.url
        tap(p,'keys-prove');tap(p,'keys-play')
        if take:tap(p,'keys-take')
        until(p,"r=>FarmTogether.familyActive()&&FarmLife.role===r",arg=role)
    a,m,r,tablet=new(True),new(),new(),new()
    try:
        a.goto(home+'#family-keys')
        tap(a,'keys-play')
        until(a,'FarmTogether.familyActive()')
        mei=invite('mei','+12025550110')
        a.evaluate('FarmCards.book()')
        assert not a.evaluate('FarmTogether.members().length')
        assert not a.locator('[data-choice="player-mei"]').count()
        redeem(m,mei,'mei')
        a.evaluate('FarmTogether.flush()')
        until(a,"!!document.querySelector('[data-choice=player-mei]')")
        assert 'Mei joined' in a.locator('.directory-award').inner_text()
        a.evaluate('closeModal()')
        ramya=invite('ramya','+12025550111')
        a.evaluate('FarmPocket.calls()')
        assert not a.locator('[data-choice=player-ramya]').count()
        redeem(r,ramya,'ramya')
        a.evaluate('FarmTogether.flush()')
        until(a,"!!document.querySelector('[data-choice=player-ramya]')")
        assert a.locator('.directory-entry').evaluate_all('rs=>rs.map(b=>b.dataset.choice)')==['player-mei','player-ramya']
        assert '555' not in a.locator('#modal').inner_text()
        # A real in-game letter goes to the chosen installation. All network
        # traffic in this test is routed through the isolated local worker.
        tap(a,'player-ramya')
        assert 'Ramya' in a.locator('[data-choice=porch-talk]').inner_text()
        tap(a,'porch-talk');tap(a,'porch-note')
        a.locator('[aria-label=Letter]').fill('Meet by the rail at four.')
        tap(a,'porch-send')
        until(a,"document.querySelector('.porch-letters')?.innerText.includes('Meet by the rail')")
        r.evaluate('FarmTogether.flush();FarmPocket.messages()')
        tap(r,'player-jason');tap(r,'porch-letters')
        until(r,"document.querySelector('.porch-letters')?.innerText.includes('Meet by the rail')")
        m.evaluate('FarmPocket.messages()')
        tap(m,'player-jason');tap(m,'porch-letters')
        assert 'Meet by the rail' not in m.locator('#modal').inner_text()
        for p in (a,m,r):p.evaluate('closeModal()')
        for p in (a,m,r):p.evaluate("FarmTowns.walk('wilmington');FarmTogether.flush()")
        for p in (a,m,r):
            until(p,"FarmGame.inspect().actors.filter(q=>q.id.startsWith('porch:')).length===2",timeout=15000)
        redeem(tablet,invite('mei','+12025550110'),'mei',True)
        until(m,'!FarmTogether.familyActive()',timeout=15000)
        menu(a);tap(a,'keys-manage');tap(a,'keys-mei');tap(a,'keys-remove');tap(a,'keys-revoke')
        until(tablet,'!FarmTogether.familyActive()',timeout=15000)
        assert r.evaluate('FarmTogether.familyActive()')
        r.evaluate('FarmTogether.flush();FarmCards.book()')
        until(r,"!document.querySelector('[data-choice=player-mei]')")
        assert r.locator('[data-choice=player-jason]').is_visible()
        assert not errors,errors
        print('PASS assigned Mei and Ramya, three people online, control handoff and revocation')
    except:
        print(errors)
        for p in (a,m,r,tablet):
            if p.url.startswith(home):print(p.url,p.evaluate('document.querySelector("#modal")?.innerText')[:220])
        raise
    finally:
        b.close();server.terminate();server.wait()
