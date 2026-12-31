"""Exercise the shared client against a local worker. No external network or live credentials."""
import hashlib, json, os, re, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
PAGE=(ROOT/'app/src/main/assets/index.html').as_uri()
SERVER=['node',str(ROOT/'tests/porch-test.mjs')]
SESSION='ancestral.joined-world.v1'
PENDING='ancestral.sign-in.v1'

def run(browser,server):
    errors=[];trace=[]
    def command(raw):
        server.stdin.write(raw+'\n')
        server.stdin.flush()
        return server.stdout.readline().strip()
    def relay(q):
        result=json.loads(command(json.dumps(q)))
        trace.append([q['op'],q.get('as'),q.get('resume'),result[0],result[1].get('error')])
        return result
    def tap(page,choice):
        page.locator('[data-choice="'+choice+'"]').tap()
    def device(platform):
        page=browser.new_page(viewport={'width':365,'height':710},has_touch=True,is_mobile=True)
        page.set_default_timeout(24000)
        page.set_default_navigation_timeout(60000)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.expose_function('worker',relay)
        page.add_init_script('''window.WebSocket=undefined;
          // A family imported from a different phone is not a login.
          localStorage.setItem('ancestral.v1',JSON.stringify({version:1,profile:{name:'Jason'},members:
            ['Mei','Luna','Ramya'].map(name=>({id:name.toLowerCase(),name}))}));
          const transport=async (id,raw)=>{
            const [code,body]=await worker(JSON.parse(raw));porchResult(id,code,body);
          };
        '''+('''window.PorchNative={request:transport,
          playerRead:name=>sessionStorage.getItem(name)||'',
          playerWrite:(name,v)=>{if(v)sessionStorage.setItem(name,v);else sessionStorage.removeItem(name);return true;}
        };''' if platform=='android' else '''window.prompt=(title,raw)=>{
          const [op,k,v]=JSON.parse(raw);
          if(op==='playerRead')return JSON.stringify(sessionStorage.getItem(k)||'');
          if(op==='playerWrite'){if(v)sessionStorage.setItem(k,v);else sessionStorage.removeItem(k);return 'true'}
          return op==='load'?'""':'false';
        };
        window.webkit={messageHandlers:{homestead:{postMessage:({op,args})=>{
          if(op==='porchRequest')transport(...args);
        }}}};
        '''+(ROOT/'ios/Ancestral/Bridge.js').read_text() if platform=='ios' else '''
          window.fetch=async(url,opts)=>{
            if(!String(url).endsWith('/api/together'))throw Error('offline');
            const [code,body]=await worker(JSON.parse(opts.body));
            return new Response(JSON.stringify(body),{status:code});
          };
        '''))
        page.context.set_offline(True)
        page.goto(PAGE)
        expect(page.locator('.invite-entry')).to_be_visible()
        assert not page.evaluate('FarmFamilyKeys.authorized()||FarmGame.isOpen()')
        return page

    def login(page,contact,dest,role,native=None):
        page.fill('.invite-entry',contact)
        tap(page,'keys-read')
        expect(page.locator('.sign-in-delivery')).to_contain_text('link from Ancestral')
        assert not page.evaluate('FarmFamilyKeys.authorized()||FarmGame.isOpen()')
        if native:
            assert not page.evaluate('k=>localStorage.getItem(k)',PENDING)
            page.evaluate('localStorage.clear()')
            page.reload()
            expect(page.locator('.sign-in-delivery')).to_be_visible()
        [(to,msg)]=json.loads(command('outbox'))
        assert to==dest and 'download' not in msg
        proof=re.search('https://ld0.org/ancestral/verify/#([a-f0-9]{64})',msg)[1]
        packet=dict(id='0'*32,family=True,key=proof,op='identity-confirm')
        confirmation={'confirmed':True}
        if native:confirmation['platform']=native
        assert relay(packet)==[200,confirmation]
        assert relay(packet)[0]==410
        # No additional taps after confirmation.
        page.wait_for_function("r=>FarmFamilyKeys.authorized()&&FarmTogether.familyActive()&&FarmLife.role===r",arg=role)
        assert not page.evaluate('modal.open||FarmJoin.waiting()')
        if native:
            assert not page.evaluate('k=>localStorage.getItem(k)',SESSION)
            page.evaluate('localStorage.clear(); FarmTogether.flush()')
            # A sync between eviction and relaunch must not erase native access.
            assert page.evaluate("""async () => {
                for(let i=0;i<150;i++) {
                  if(localStorage.getItem('ancestral.family-view.v1'))return true;
                  await new Promise(resolve=>setTimeout(resolve,50));
                }
                return false;
            }""")
        else:
            assert page.evaluate('k=>!!localStorage.getItem(k)',SESSION)
        page.reload()
        try:page.wait_for_function("r=>FarmTogether.familyActive()&&FarmLife.role===r",arg=role)
        except Exception:
            print(errors,[e for e in trace if e[3]!=200 or e[0]!='sync'][-40:],page.evaluate('[FarmFamilyKeys.authorized(),FarmLife.role,FarmJoin.current()?.role,FarmJoin.current()?.paused,FarmJoin.waiting(),modal.innerText]'))
            raise
        assert json.loads(command('outbox'))==[] and not errors,errors

    # A previously pinned organizer gets the same native recovery protection.
    pinned=device('android')
    pinned.evaluate("localStorage.setItem('ancestral.family-device.v1','a'.repeat(64))")
    pinned.reload()
    pinned.wait_for_function("()=>FarmFamilyKeys.authorized()&&!!sessionStorage.getItem('legacy')")
    pinned.evaluate('localStorage.clear()')
    pinned.reload()
    assert pinned.evaluate("FarmFamilyKeys.authorized()&&localStorage.getItem('ancestral.family-device.v1')==='a'.repeat(64)")
    assert pinned.evaluate("FarmTrust.check().then(info=>info.owner)")
    pinned.close()
    j=device('browser')
    j.fill('.invite-entry','new@example.org')
    tap(j,'keys-read')
    expect(j.locator('.porch-hint')).to_contain_text('hasn’t been invited')
    assert json.loads(command('outbox'))==[]
    login(j,'owner@example.org','owner@example.org','jason')
    j.evaluate('FarmInvites.picker()')
    j.fill('.invite-picker input','Mei')
    tap(j,'invite-mei')
    j.fill('[name=phone]','202 555 0110')
    tap(j,'keys-prepare')
    expect(j.locator('.invite-state:has-text("Saved")')).to_be_visible()
    assert json.loads(command('outbox'))==[]
    j.evaluate('closeModal()')
    m=device('ios')
    login(m,'(202) 555-0110','+12025550110','mei','ios')
    # Keep only one active controller during the second organizer’s reload.
    j.evaluate('FarmTogether.familyLeave()')
    j2=device('android')
    login(j2,'2025550101','+12025550101','jason','android')
    j.evaluate('FarmFamilyKeys.open()')
    tap(j,'keys-devices')
    expect(j.locator('.trust-log')).to_contain_text('Android')
    expect(j.locator('.trust-log')).to_contain_text('Mei · iPhone or iPad')
    j.locator('.trust-log article').filter(has_text='Jason · Android').locator('[data-choice=identity-device]').tap()
    tap(j,'identity-disconnect')
    expect(j2.locator('.invite-entry')).to_be_visible()
    j2.reload()
    expect(j2.locator('.invite-entry')).to_be_visible()
    assert not j2.evaluate("sessionStorage.getItem('session')||FarmFamilyKeys.authorized()")
    assert m.evaluate("FarmJoin.current().role==='mei'&&FarmFamilyKeys.authorized()")
    # Revoke a paused player. A foreground reconnect must check authorization
    # even if the shared game was deliberately paused on another device.
    m.evaluate('FarmTogether.familyLeave()')
    assert m.evaluate('FarmJoin.current().paused')
    m.evaluate('ABCHouse.open()')
    expect(m.locator('#abc-house')).to_be_visible()
    j.evaluate('FarmInvites.requests()')
    tap(j,'identity-manage')
    tap(j,'identity-remove')
    tap(j,'identity-revoke')
    j.wait_for_function("()=>document.querySelector('.trust-log')?.textContent.includes('No invitations')")
    m.evaluate("dispatchEvent(new Event('online'))")
    expect(m.locator('.invite-entry')).to_be_visible()
    assert not m.evaluate('FarmFamilyKeys.authorized()||FarmJoin.current()')
    expect(m.locator('#abc-house')).not_to_be_visible()
    assert not errors,errors
    print('PASS organizer bootstrap, email & SMS delivery, native vault handoff, browser reload, device and paused player revocation')

if __name__=='__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        server=subprocess.Popen(SERVER,stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,
            env={**os.environ,'TEST_FAMILY_PIN':hashlib.sha256(b'a'*64).hexdigest(),'TEST_IDENTITY_DELIVERY':'mock'})
        try:run(browser,server)
        finally:server.terminate();server.wait()
