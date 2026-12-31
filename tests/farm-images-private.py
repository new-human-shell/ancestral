"""A chosen photo belongs to one open viewer, even in a shared family world."""
import base64
from datetime import datetime, timezone
import os
from pathlib import Path
import runpy
import shutil
import tempfile

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
family = runpy.run_path(str(root/'tests/farm-family-cache.py'))['fixture']
origin = 'https://images.test/'
name = 'private-window-53b91.png'

# Use a secure origin so Chromium exercises real CacheStorage and IndexedDB.
# The browser stays offline. Every application asset is served from disk.
def window(browser, site, errors, requests, context=None):
    first = context is None
    if first:
        context = browser.new_context(offline=True, viewport=dict(width=390, height=844),
                                      is_mobile=True, has_touch=True, timezone_id='UTC')

        def serve(route):
            req = route.request
            path = site/req.url.removeprefix(origin)
            if req.method == 'GET' and req.url.startswith(origin) and path.is_file():
                route.fulfill(path=path)
            else:
                requests.append((req.method, req.url))
                route.abort()

        context.route('**/*', serve)
        context.add_init_script(family + """
            // Seed the unrelated town forecast so no HTTP call is expected.
            localStorage.setItem('ancestral.sky.v1.austin', JSON.stringify({
                id:'austin',entries:[],refresh:Date.UTC(2026,11,14,14,10),
                observation:{at:Date.UTC(2026,11,14,14),temp:15,wind:2,station:'KAUS',symbol:'fair'}
            }));
            if(!localStorage.getItem('ancestral.family-device.v1')){
        localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.jason');
      }
      window.AncestralNative={
              load:()=>JSON.stringify({version:1,profile:{id:'self',name:'Jason',sex:'Male'},
                members:['Mei','Ramya','Luna'].map(name=>({id:name.toLowerCase(),name})),projects:[]}),
              save:raw=>{localStorage.family=raw;return true},
              exportBackup:raw=>window.exported=raw
            };
            // Another tab checks the same approved account on startup.
            const relay=PorchNative.request;
            window.packets=[];
            PorchNative.request=(token,raw)=>{
              packets.push(raw);
              if(JSON.parse(raw).op==='trust-me')return porchResult(token,200,{linked:true,as:'mei',invites:[]});
              relay(token,raw);
            };
            // A policy-blocked upload might never reach Playwright's route.
            window.attempts=[];
            for(const [obj,method] of [[window,'fetch'],[XMLHttpRequest.prototype,'send'],[navigator,'sendBeacon']]){
              const send=obj[method];
              obj[method]=function(...args){attempts.push(method);return send.apply(this,args);};
            }
            document.addEventListener('securitypolicyviolation',e=>{
              if(e.effectiveDirective==='connect-src')attempts.push(e.blockedURI);
            });
            const create=URL.createObjectURL, revoke=URL.revokeObjectURL;
            window.openPhotos=new Set();window.created=[];window.writes=[];
            URL.createObjectURL=b=>{
              const url=create(b);
              if(b.type.startsWith('image/')){created.push(url);openPhotos.add(url);}
              return url;
            };
            URL.revokeObjectURL=u=>{openPhotos.delete(u);revoke(u);};
            const saveItem=Storage.prototype.setItem;
            Storage.prototype.setItem=function(k,v){writes.push([k,v]);return saveItem.call(this,k,v);};
        """)
    p = context.new_page()
    p.set_default_timeout(60000)
    p.set_default_navigation_timeout(120000)
    p.on('pageerror',lambda error: errors.append(str(error)))
    p.on('websocket',lambda ws: requests.append(('socket',ws.url)))
    if first:
        p.clock.install(time=datetime(2026,12,14,14,0,tzinfo=timezone.utc))
        p.clock.pause_at(datetime(2026,12,14,14,0,3,tzinfo=timezone.utc))
    p.goto(origin+'index.html')
    p.clock.run_for(250)
    assert not errors, errors
    return p


def run(pw, site):
    errors, requests = [], []
    exe = os.getenv('CHROMIUM')
    with pw.chromium.launch(executable_path=exe) as browser:
        p = window(browser, site, errors, requests)
        ev = p.evaluate
        ev("join(['mei','1','a'])")
        p.clock.run_for(200)
        assert ev("FarmTogether.familyActive() && FarmLife.role==='mei'")
        # A distinct PNG generated for this test, with no personal files.
        raw = ev("""()=>{
            const c=document.createElement('canvas'),ctx=c.getContext('2d');
            c.width=250;c.height=145;
            ctx.fillStyle='#c64f2c';ctx.fillRect(0,0,250,145);
            ctx.fillStyle='#1246fc';ctx.fillRect(38,25,147,42);
            return c.toDataURL().split(',')[1];
        }""")
        photo = dict(name=name,mimeType='image/png',buffer=base64.b64decode(raw))
        markers = [name, 'blob:', 'data:image/', raw[80:160]]

        def clean(page):
            stored = page.evaluate("""async()=>{
              const files=[];
              if(navigator.storage.getDirectory){
                const dir=await navigator.storage.getDirectory();
                for await (const k of dir.keys()) files.push(k);
              }
              return {
                local:{...localStorage},session:{...sessionStorage},writes,world:FarmLife.copy(),
                peer:packets,exported:window.exported,caches:await caches.keys(),
                databases:await indexedDB.databases(),files,attempts
              };
            }""")
            assert not stored['caches'] and not stored['databases'] and not stored['files']
            assert not stored['attempts'], stored['attempts']
            for place, value in stored.items():
                assert not any(m in str(value) for m in markers), place
            assert not requests, requests
            assert not errors, errors

        def empty(page):
            assert page.locator('.album-empty').is_visible()
            assert not page.locator('[data-entry],.album-paper img,.album-strip button').count()
            assert name not in page.locator('.album').inner_html()
            assert page.evaluate("!openPhotos.size&&[...document.querySelectorAll('.album input')].every(i=>!i.files.length)")
            clean(page)

        def pick():
            with p.expect_file_chooser() as picker:
                p.tap('[data-photo=choose]')
            picker.value.set_files(photo)
            p.locator('.album-paper img').wait_for()
            p.locator('.album-strip img').wait_for()
            assert p.locator('.album-strip img').evaluate('img=>img.decode().then(()=>img.naturalWidth===250)')
            assert p.locator('.album-caption bdi').inner_text() == name
            assert ev("!openPhotos.size&&created.length>0&&!document.querySelector('.album input').files.length")

            return ev('created.at(-1)')

        p.tap('#farm-telephone')
        p.tap('[data-app=images]')
        empty(p)
        ev('events.length=0;writes.length=0')
        url = pick()
        assert not p.locator('.album-tabs').count()
        assert p.locator('.album-paper img').evaluate('img=>img.naturalWidth===250')
        ev("FarmLife.snapshot(1,true);FarmTogether.flush()")
        p.clock.run_for(300)
        assert ev("events.some(e=>e.family&&e.op==='sync'&&e.position)")
        clean(p)

        # Same-origin tabs share storage. Give them even the revoked URL and
        # prove it cannot be loaded. A separate browser starts empty too.
        def elsewhere(other):
            other.tap('#farm-telephone')
            other.tap('[data-app=images]')
            empty(other)
            assert other.evaluate("""url=>new Promise(done=>{
                const img=new Image();img.onload=()=>done(false);img.onerror=()=>done(true);img.src=url;
            })""",url)
            other.close()

        elsewhere(window(browser,site,errors,requests,p.context))
        with pw.chromium.launch(executable_path=exe) as second:
            elsewhere(window(second,site,errors,requests))
        p.bring_to_front()
        assert p.locator('.album-paper img').is_visible() and ev("FarmTogether.familyActive()")
        ev("handleBack()")
        assert p.locator('[data-entry=image]').inner_text()==name
        assert not p.locator('.album-paper img,.album-strip button').count()
        ev("handleBack()")
        assert ev("modal.dataset.kind==='life-phone'&&!openPhotos.size")
        p.tap('[data-app=images]')
        empty(p)
        pick()
        # Simulate a browser retaining the live document in its back/forward cache.
        ev("window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}))")
        empty(p)
        ev("window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))")
        pick()
        ev("FarmSave.menu()")
        p.tap('[data-choice=export-game]')
        assert ev("JSON.parse(exported).ancestralGame===1&&!openPhotos.size")
        clean(p)
        ev("FarmImages.open()")
        empty(p)
        pick()
        p.reload()
        p.clock.run_for(250)
        ev('FarmImages.open()')
        empty(p)
        p.context.close()


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as td, sync_playwright() as pw:
        site=Path(td)/'assets'
        shutil.copytree(root/'app/src/main/assets',site)
        runpy.run_path(str(root/'ios/scripts/combine.py'))['combine'](site)
        run(pw,site)
    print('PASS Images stays in one viewer, no saved or shared photo, URL, cache or network upload')
