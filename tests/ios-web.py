"""Exercise the production Home Screen bridge at the same subpath used on ld0.org."""
import functools
import importlib.util
import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import tempfile
import threading

from playwright.sync_api import expect, sync_playwright
import farm

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('webbuild', ROOT / 'ios-web/build.py')
webbuild = importlib.util.module_from_spec(spec)
spec.loader.exec_module(webbuild)


class Host(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path.split('?')[0] == '/yhwh/ios/ancestral/index.html':
            self.send_response(307)
            self.send_header('Location','/yhwh/ios/ancestral/')
            self.end_headers()
            return
        super().do_GET()

    def do_POST(self):
        if self.path=='/yhwh/ios/ancestral/api/together':
            data=json.loads(self.rfile.read(int(self.headers['Content-Length'])))
            if data['op'] in ('identity-pair','identity-request','identity-check','identity-logout'):
                if data['op'] in ('identity-request','identity-pair'):
                    self.server.requested=data
                elif data['op']=='identity-logout':
                    self.server.cancelled=data['key']
                self.send_response(200)
                self.send_header('Content-Type','application/json')
                self.end_headers()
                if data['op']=='identity-logout':
                    self.wfile.write(b'{"removed":true}')
                elif self.server.requested['op']=='identity-pair':
                    self.wfile.write(b'{"waiting":true,"code":"12345678","delivery":"device"}')
                else:
                    self.wfile.write(b'{"waiting":true}')
            elif data['op']=='trust-me':
                self.send_response(200)
                self.send_header('Content-Type','application/json')
                self.end_headers()
                self.wfile.write(json.dumps({'linked':True,'as':'b'*32}).encode())
            elif data['op']=='mail-sync':
                self.send_response(200)
                self.send_header('Content-Type','application/json')
                self.end_headers()
                self.wfile.write(b'{"entries":[],"code":"0000000000000000","seq":0}')
            else:
                self.send_error(404)
            return
        assert self.path.startswith('/api/ancestral/v1/')
        auth = self.headers['Authorization']
        assert auth.startswith('Bearer ') and len(auth) == 50
        body = json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        op = self.path.split('/')[-1]
        assert auth == 'Bearer ' + ('t'*43)
        if op == 'peer':
            assert body == {'peer':farm.ME}
            result = {'registered':True}
        elif op == 'claim':
            assert body == {'phone':farm.ME}
            self.server.token = auth
            result = body
        else:
            assert auth == self.server.token
            if op == 'inbox':
                result = {'threads':[], 'nextBefore':None}
            elif op == 'thread':
                result = {'messages':[], 'registered':True,'nextBefore':None}
            elif op == 'send':
                self.server.sent = body
                result = {'registered':True,'message':dict(body, **{'id':1,'at':1000,'from':farm.ME,'to':body['peer']})}
            else:
                raise ValueError(op)
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.end_headers()
        self.wfile.write(json.dumps(result).encode())

def generate_greetings(page, guidance, lines):
    page.click('#farm-voice-generate')
    prompt=page.locator('#handoff-prompt').input_value()
    request=json.loads(prompt.rsplit('\n\n',1)[1])
    assert request['guidance']==guidance and request['personName']=='Piper'
    assert 'A note before you install' not in prompt
    answer={'version':1,'personId':'piper','personName':'Piper','lines':lines}
    page.fill('#handoff-reply',json.dumps(answer))
    page.get_by_role('button',name='Use reply').click()
    expect(page.locator('#farm-speech')).to_contain_text('Juniper')
    return page.evaluate("getPerson('piper').voice")


def run():
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        bundle = Path(tmp)/'yhwh/ios/ancestral'
        webbuild.build(bundle)
        html = (bundle/'index.html').read_text()
        assert html.count('<script src=') == 4
        assert html.index('browser-bridge.js') < html.index('homestead.js') < html.index('desktop.js') < html.index('app.js')
        offline = (bundle/'sw.js').read_text()
        assert 'homestead.js' in offline and 'homestead.css' in offline
        assert 'desktop.js' in offline and 'desktop.css' in offline
        assert 'farm-game.js' not in offline and 'farm-game.css' not in offline
        server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Host,directory=tmp))
        threading.Thread(target=server.serve_forever,daemon=True).start()
        url=f'http://127.0.0.1:{server.server_port}/yhwh/ios/ancestral/'
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
        context=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        page=context.new_page()
        page.set_default_timeout(8000)
        page.set_default_navigation_timeout(45000)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(url)
        field=page.get_by_label('Email or phone',exact=True)
        expect(field).to_be_visible()
        expect(page.locator('#farm-settings')).not_to_be_visible()
        field.fill('new-player@example.invalid')
        page.locator('[data-choice=identity-pair]').tap()
        expect(page.locator('.sign-in-number')).to_have_text('1234 5678')
        assert server.requested['op']=='identity-pair'
        page.locator('[data-choice=identity-link]').tap()
        expect(page.locator('[data-choice=identity-check]')).to_be_visible()
        assert server.requested['op']=='identity-request'
        assert server.requested['contact']=='new-player@example.invalid'
        assert 'new-player@example.invalid' not in page.evaluate("localStorage.getItem('ancestral.sign-in.v1')")
        page.reload()
        expect(page.locator('[data-choice=identity-check]')).to_be_visible()
        expect(page.locator('#farm-settings')).not_to_be_visible()
        page.locator('[data-choice=identity-change]').tap()
        expect(field).to_have_value('')
        assert server.cancelled==server.requested['key']
        assert not page.evaluate('FarmJoin.waiting()')
        # An existing authorized device still enters without another sign-in.
        page.evaluate("""() => {
            localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
            localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
        }""")
        page.evaluate('navigator.serviceWorker.ready')
        page.evaluate('''async () => {
            if (!navigator.serviceWorker.controller) {
                await new Promise(resolve => navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));
            }
        }''')
        page.evaluate('config=>AncestralNative.save(JSON.stringify(config))',farm.FAMILY)
        page.reload()
        page.click('#farm-settings')
        page.click('#kit-family')
        page.click('nav [data-tab=messages]')
        page.click('[data-act=mail-setup]')
        page.fill('[name=phone]',farm.ME)
        page.fill('[name=recovery]','t'*43)
        page.click('#editor button[type=submit]')
        expect(page.locator('#mail-account')).to_contain_text('Your inbox')
        page.click('[data-act=open-chat][data-id=rowan]')
        page.fill('#sms-body','A note before you install.')
        page.click('[data-act=send-message]')
        expect(page.locator('#sms-body')).to_have_value('')
        assert server.sent['body']=='A note before you install.' and server.sent['peer']==farm.ROWAN
        page.reload()
        page.clock.install()
        farm.interact(page,'door','home')
        farm.interact(page,'person','piper')
        page.click('#farm-teach')
        guidance = ('Calls me Juniper and counts the orchard trees.\n'
                    + 'She counts them aloud: “一、二、三棵苹果树。” 🍎\n' * 500
                    + 'At the last tree she whispers.')
        page.fill('[name=guidance]',guidance)
        page.click('#farm-voice-add')
        expect(page.locator('[name=guidance]')).to_have_value('')
        page.click('#farm-voice-connect')
        lines=[f'Juniper, come see apple tree number {n}!' for n in range(1,13)]
        first_voice=generate_greetings(page,guidance,lines)
        page.click('#farm-teach')
        expect(page.locator('[name=guidance]')).to_have_value('')
        second='She counts in threes on the way home.'
        page.fill('[name=guidance]',second)
        next_lines=[f'Juniper, we passed {n*3} trees already!' for n in range(1,13)]
        second_voice=generate_greetings(page,second,next_lines)
        assert not any(v in page.evaluate('AncestralNative.load()') for v in [server.token[7:],farm.ME])
        keys=page.evaluate('''async()=>{const cache=await caches.open((await caches.keys())[0]);return (await cache.keys()).map(r=>new URL(r.url).pathname)}''')
        assert all(p.startswith('/yhwh/ios/ancestral/') for p in keys) and '/yhwh/ios/ancestral/' in keys
        landing=page.evaluate('''async()=>{const res=await caches.match(location.origin+'/yhwh/ios/ancestral/');return res && {url:res.url,redirected:res.redirected}}''')
        assert landing == {'url':url,'redirected':False}, landing
        context.set_offline(True)
        page.reload()
        expect(page.locator('#farm-settings')).to_be_visible()
        # The game's local-font policy must allow the mixed-script fallback.
        assert page.evaluate("""async () => {
            const faces = await document.fonts.load('20px "Ancestral Mixed"', '時Ш');
            return faces.length > 0 && faces.every(f => f.status === 'loaded');
        }""")
        # Decode two nested house textures offline through the actual service worker.
        for name in ('original-304699', 'original-304607'):
            assert page.evaluate("""async name => {
                const image = new Image();
                image.src = 'art/scarborough/' + name + '.webp';
                await image.decode();
                return image.naturalWidth > 0 && image.naturalHeight > 0;
            }""", name), name
        assert page.evaluate("getPerson('piper').voice")==second_voice
        assert page.evaluate("getPerson('piper').voiceNotes.map(n=>n.text)")==[guidance,second]
        farm.interact(page,'door','home')
        farm.interact(page,'person','piper')
        page.click('#farm-teach')
        history=page.locator('#farm-voice-history')
        if not history.evaluate('e=>e.open'):
            history.locator('summary').click()
        page.evaluate('''() => {
            const command=Plan.command.bind(Plan);
            window.generations=0;
            Plan.command=(op,raw)=>{
                if(op==='generateVoice')window.generations++;
                return command(op,raw);
            };
        }''')
        selected=history.locator('button[data-note-id]').filter(has_text=second)
        selected.click()
        page.click('#farm-voice-trash')
        assert page.evaluate("getPerson('piper').voice")==first_voice
        page.click('#farm-voice-show-trash')
        selected.click()
        page.click('#farm-voice-restore')
        assert page.evaluate("getPerson('piper').voice")==second_voice
        assert page.evaluate('window.generations')==0
        page.goto(url+'index.html?offline-test=1')
        expect(page.locator('#farm-start')).to_be_visible()
        assert not errors, errors
        browser.close()
        server.shutdown()
    print('Home Screen: offline farm, stable profile and voice, two-step agent reply, keyed same-origin inbox and recovered inbox send passed.')


if __name__=='__main__':
    run()
