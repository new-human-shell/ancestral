"""Public and invited browser entry points must never share a family identity."""
from pathlib import Path
from urllib.parse import urlsplit
import json,os,runpy,tempfile,time
from playwright.sync_api import sync_playwright

def run(browser,base):
    errors=[]; outside=[]
    release=json.loads((base/'ancestral-checkpoint.json').read_text())['version']
    first=True
    p=browser.new_page(viewport={'width':360,'height':740},has_touch=True)
    p.set_default_timeout(6000)
    p.set_default_navigation_timeout(120000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    tracks={'/bts-score/'+str(i)+'.mp3' for i in range(6)}
    def route(r):
        url=urlsplit(r.request.url)
        if url.hostname not in ('ld0.org','ancestral.run') or r.request.method!='GET':
            outside.append((url.hostname,url.path))
            return r.abort()
        path=base/(url.path.strip('/') or 'index.html')
        if url.hostname=='ancestral.run' and url.path in tracks:
            assert not url.query and r.request.resource_type=='media'
            assert not {'authorization','cookie'}.intersection(r.request.headers)
            # Public media has a separate fixed route, like weather. Exercise
            # a failed audio request while the player uses the booth offline.
            return r.fulfill(status=503,body='')
        if url.hostname=='ancestral.run' and url.path.startswith('/weather/'):
            town=url.path.split('/')[-1]
            assert not url.query and town.isalpha() and url.path=='/weather/'+town
            assert not {'authorization','cookie','referer'}.intersection(r.request.all_headers())
            now=int(time.time()*1000)
            return r.fulfill(json={'id':town,'refresh':now+600000,'entries':[],
                                   'observation':{'station':'TEST','at':now,'temp':7,'symbol':'fair'}})
        if url.hostname=='ancestral.run' and path.name=='index.html':
            html=path.read_text()
            if first:html=html.replace('name="ancestral-version" content="'+release+'"','name="ancestral-version" content="0.0.1"')
            return r.fulfill(body=html,content_type='text/html',headers={
                'Content-Security-Policy':"connect-src https://ancestral.run/ancestral-checkpoint.json https://ancestral.run/weather/; worker-src blob:"})
        if path.is_file():return r.fulfill(path=path)
        outside.append((url.hostname,url.path));return r.abort()
    p.route('**/*',route)
    ev=p.evaluate
    p.goto('https://ancestral.run/?link=untrusted#code=000000')
    assert ev("location.href==='https://ancestral.run/'&&!modal.open&&FarmGame.isOpen()&&FarmLife.role==='nameless'")
    assert ev("FarmLife.profile.name==='Nameless'&&FarmLife.profile.sex==='Male'&&FarmSpaceTime.allowed()&&!FarmAccess.allowed()&&!FarmFamilyKeys.authorized()&&!FarmTogether.active()")
    p.locator('[data-nameless=Female]').tap()
    assert ev("FarmLife.profile.sex==='Female'")
    ev("FarmGame.visitPlace('carlsbad-home')")
    point=ev("FarmDay.position()")
    ev("FarmLife.open('phone')")
    assert p.locator('[data-app=updates]').inner_text().startswith('Update All')
    p.tap('[data-app=updates]')
    p.wait_for_selector('[data-choice=apply-update]')
    assert '0.0.1 → '+release in p.inner_text('#modal')
    first=False
    with p.expect_navigation(wait_until='load'):
        p.tap('[data-choice=apply-update]')
    assert ev("FarmNameless.active && FarmLife.role==='nameless' && !FarmFamilyKeys.authorized() && !window.AncestralNative")
    assert ev("FarmLife.profile.sex==='Female' && !sessionStorage.getItem('ancestral.after-update')")
    assert ev("FarmDay.position()")==point,(point,ev("FarmDay.position()"))
    ev("FarmSystem.open()")
    p.tap('[data-system=updates]')
    p.get_by_text('You’re up to date.').wait_for()
    assert not p.locator('[data-choice=apply-update]').count()
    ev("closeModal()")
    assert not ev("FarmABCTablets.installed()")
    assert ev("FarmABCTablets.install()")
    ev("FarmLife.open('phone')")
    assert not p.locator('[data-app=invite],[data-app=familyBook],[data-app=gpt]').count()
    assert ev("modal.querySelector('.pocket-pins').children[2].dataset.app==='spacetime'")
    assert not p.locator('[data-app=fish],[data-app=rocks],[data-app=trees]').count()
    p.tap('[data-app=nature]')
    p.tap('[data-app=trees]')
    assert p.locator('#field-reader[data-guide=trees]').is_visible()
    p.tap('.game-return')
    assert p.locator('#nature-guides').is_visible()
    p.tap('.game-return')
    p.tap('[data-app=wobot]')
    assert p.locator('#wb-ask').is_hidden()
    p.fill('#wb-draft','Open Family')
    assert not p.locator('[data-wb-app]').count()
    p.tap('.game-return')
    p.tap('[data-app=abcHouse]')
    assert p.locator('#abc-house').is_visible()
    p.tap('#abc-exit')
    p.tap('[data-app=btsHouse]')
    assert p.locator('#abc-house[open][data-edition=btsHouse]').is_visible()
    p.wait_for_load_state('networkidle')
    p.tap('#abc-exit')
    assert ev("modal.open && !FarmFamilyKeys.authorized()")
    p.locator('[data-app=spacetime]').tap()
    cities=ev("Array.from(modal.querySelectorAll('[data-city]'),b=>b.dataset.city)")
    assert len(cities)==30 and 'pyongyang' in cities
    for city in cities:
        ev("FarmSpaceTime.open()")
        p.locator('[data-city='+city+']').tap()
        assert not ev("modal.open"),city
        assert not errors,(city,errors)
        if city=='seoul':
            for _ in range(50):
                if ev("FarmClimate.local('seoul',FarmDay.time()).temp===7"):break
                p.wait_for_timeout(40)
            else:raise AssertionError('No local weather in Seoul')
            ev("FarmSeoul.use({id:'booth'})")
            p.tap('[data-choice=bts-ideas]')
            p.tap('[data-choice=ideas-open]')
            reader=p.locator('#bts-ideas-reader')
            assert reader.is_visible() and reader.locator('.pick').count()==18
            assert ev("!FarmFamilyIdeas.allowed() && FarmBtsIdeas.installed()")
            assert reader.locator('.puzzle').evaluate("el=>getComputedStyle(el).borderRadius!=='0px'")
            assert ev('handleBack()')
            ev('closeModal()')
    ev("FarmSystem.open()")
    assert not p.locator('[data-system=permissions],[data-system=profile],[data-system=admin]').count()
    assert p.locator('[data-nameless=Female]').get_attribute('aria-pressed')=='true'
    ev("closeModal();FarmLife.set('namelessProbe','walk');location.hash='play=123';")
    p.wait_for_timeout(350)
    assert ev("!modal.open&&!FarmFamilyKeys.authorized()&&FarmLife.get('namelessProbe')==='walk'")
    p.wait_for_load_state('networkidle')
    p.reload()
    assert ev("!modal.open&&FarmLife.profile.sex==='Female'&&!FarmLife.get('namelessProbe')")
    p.wait_for_load_state('networkidle')
    p.goto('https://ancestral.run/?new#history.dog')
    assert not ev('modal.open')
    p.wait_for_load_state('networkidle')
    p.goto('https://ancestral.run/#history.dog')
    p.wait_for_load_state('networkidle')
    p.reload()
    assert p.locator('.hd-shelf .hd-volume').count()==6 and ev('!FarmFamilyKeys.authorized()')
    p.tap('[data-hd="jacket/0"]')
    p.tap('[data-hd="read/2"]')
    assert p.locator('.hd-reader[data-page="2"]').count()==1
    assert not outside,outside
    p.goto('https://ld0.org/')
    assert ev("!FarmNameless.active&&!FarmGame.isOpen()&&!FarmFamilyKeys.authorized()&&!!modal.querySelector('.invite-entry')")
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
        runpy.run_path(str(Path(__file__).resolve().parents[1]/'ios-web/build.py'))['build'](Path(tmp))
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:run(browser,Path(tmp))
    print('PASS Nameless starts directly, visits all 30 cities, forgets world edits and stays outside family services')
