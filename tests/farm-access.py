"""Real local access service, fresh and cached browser grants, revocation and expiry."""
from pathlib import Path
import os, hashlib, subprocess, json
from playwright.sync_api import sync_playwright

url=(Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html').as_uri()
key='7'*64
pin=hashlib.sha256(key.encode()).hexdigest()
assert os.environ.get('ANCESTRAL_PORCH')
with subprocess.Popen(['node','tests/porch-test.mjs'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,
                     text=True,env={**os.environ,'TEST_FAMILY_PIN':pin}) as worker, sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM','/usr/bin/chromium'))
    page=b.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    def service(request):
        assert request['op'] in {'space-access','mail-sync'}
        worker.stdin.write(json.dumps(request)+'\n')
        worker.stdin.flush()
        code,body=json.loads(worker.stdout.readline())
        return {'code':code,'body':body}
    page.expose_function('check_access',service)
    page.add_init_script("""window.PorchNative={request:async (id,raw)=>{
      const {code,body}=window.down?{code:0}:await check_access(JSON.parse(raw));
      window.porchResult(id,code,body);
    }}""")
    ev=page.evaluate
    # A fresh invitation screen has no open map to refresh. Set only the
    # local story role, independently of the device's signed access.
    def story(name='Jason'):
        ev("name=>FarmLife.start({profile:{id:name.toLowerCase(),name}})",name)
    page.goto(url)
    for name in ('Mei','Luna'):
        story(name)
        assert not ev("FarmAccess.allowed()||FarmSpaceTime.allowed()")
    story()
    assert ev("FarmLife.role==='jason'&&!FarmAccess.allowed()&&!FarmSpaceTime.allowed()")
    ev("localStorage.setItem('ancestral.family-device.v1','7'.repeat(64))")
    assert ev('FarmAccess.refresh()')=='developer'
    assert ev("FarmSpaceTime.allowed()&&FarmAccess.credentials().access.device==='7'.repeat(64)")
    assert '7'*64 not in ev("JSON.stringify(FarmLife.copy())")
    page.add_init_script('window.down=true')
    page.reload()
    story()
    assert ev('FarmAccess.refresh()')=='developer'
    # A valid signed receipt for another installation cannot unlock this one.
    ev("localStorage.setItem('ancestral.family-device.v1','8'.repeat(64))")
    page.reload()
    story()
    assert ev('FarmAccess.refresh()')=='offline' and not ev('FarmAccess.allowed()')
    ev("localStorage.setItem('ancestral.family-device.v1','7'.repeat(64))")
    ev("""() => {const k='ancestral.space-access.v1',r=JSON.parse(localStorage.getItem(k));
          r.grant=r.grant.replace('developer','subscription');localStorage.setItem(k,JSON.stringify(r));}""")
    page.reload()
    ev("FarmGame.refresh({profile:{id:'jason',name:'Jason'}})")
    assert ev('FarmAccess.refresh()')=='offline' and not ev('FarmAccess.allowed()')
    assert ev('window.down=false;FarmAccess.refresh()')=='developer'
    ev("Date.now=()=>new Date().getTime()+86400001")
    assert not ev('FarmAccess.allowed()')
    ev("localStorage.setItem('ancestral.family-device.v1','8'.repeat(64))")
    assert ev('FarmAccess.refresh()')=='locked'
    assert not ev("localStorage.getItem('ancestral.space-access.v1')")
    assert not errors,errors
    b.close()
    worker.stdin.close()
    print('PASS approval, offline signature and scope, tampering, expiry, revocation')
