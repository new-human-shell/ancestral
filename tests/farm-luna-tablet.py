"""Two independent installations. Exercise real invites without sending anything."""
import json
import os
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright

HOME = (Path('app/src/main/assets/index.html').resolve()).as_uri()
PHONE = '+12025550119'
CODE = 'Ancestral Luna v1 ' + PHONE

def run(browser):
    errors = []
    def new(width=1024, height=600):
        p = browser.new_page(viewport={'width':width,'height':height}, is_mobile=True, has_touch=True)
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.set_default_timeout(9000)
        p.add_init_script("""window.shared='';
            Object.defineProperty(navigator,'share',{value:async data=>window.shared=[data.text,data.url].filter(Boolean).join('\\n')});
            window.WebSocket=undefined;""")
        p.goto(HOME)
        p.context.set_offline(True)
        return p
    def tap(p,key):
        p.locator('[data-choice="'+key+'"]').first.tap()
        assert not errors, errors
    def until(p,expr):
        for _ in range(75):
            if p.evaluate(expr):
                return
            p.wait_for_timeout(150)
        raise AssertionError((expr,errors))
    def paste(p,message):
        p.locator('[data-tablet=luna]').tap()
        tap(p,'luna-paste')
        p.fill('[aria-label="Invitation or reply"]',message)
        tap(p,'keys-read')
    sender = new(360,730)
    sender.locator('[data-player=jason]').tap()
    sender.evaluate("""() => {
        state.members.push(person({name:'Mei',phone:'202 555 0119'},'mei'),
                           person({name:'Luna',likes:'Puzzles',phone:'202 555 0100'},'lulu'));
        save();invitePerson('lulu');
    }""")
    assert sender.input_value('[name=guardian]')==PHONE
    sender.fill('[name=guardian]', 'bad number')
    tap(sender,'invite-offline')
    assert sender.evaluate("getPerson('lulu').phone")=='+12025550100'
    sender.fill('[name=guardian]', CODE)
    tap(sender,'invite-offline')
    assert sender.evaluate("getPerson('lulu').phone===getPerson('mei').phone&&getPerson('lulu').likes==='Puzzles'")
    tap(sender,'luna-share')
    assert PHONE not in sender.evaluate('window.shared')
    sender.check('[data-share-guardian]')
    tap(sender,'luna-share')
    offline = sender.evaluate('window.shared')
    assert CODE in offline
    assert 'https://ld0.org/ancestral/invite/#story=luna' in offline and PHONE not in next(
        word for word in offline.split() if word.startswith('https:'))
    child = new()
    paste(child,offline)
    assert child.evaluate("!FarmLunaTablet.contact()")
    tap(child,'luna-play')
    child.reload()
    assert child.evaluate("FarmLife.role==='luna'&&!FarmAccess.allowed()&&state.profile.name==='You'")
    assert child.evaluate("FarmLunaTablet.contact()")==PHONE
    assert PHONE not in child.evaluate("JSON.stringify(FarmLife.copy())")
    assert not child.evaluate("localStorage.getItem('ancestral.family-device.v1')")
    child.tap('#abc-shortcut')
    assert child.locator('#abc-house').is_visible()
    child.tap('#abc-exit')
    child.evaluate('FarmTrust.preview("Ancestral Luna v1 +12025550120")')
    assert 'replaces' in child.inner_text('#modal')
    child.evaluate('closeModal()')
    assert child.evaluate("FarmLunaTablet.contact()")==PHONE
    child.close()
    if not os.getenv('ANCESTRAL_PORCH'):
        print('Offline setup passed. Set ANCESTRAL_PORCH to exercise a live local pair.')
        return
    tablet = new(768,1024)
    server = subprocess.Popen(['node','tests/porch-test.mjs'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True,
        env={**os.environ,'ANCESTRAL_TEST_CLOCK':'2026-12-28T17:30:00Z'})
    def relay(request):
        data=json.dumps(request)
        assert PHONE not in data and not request.get('family'),request['op']
        server.stdin.write(data+'\n')
        server.stdin.flush()
        code,result = json.loads(server.stdout.readline())
        return {'code':code,'body':result}
    try:
        for p in [tablet,sender]:
            p.expose_function('localRelay',relay)
            p.add_init_script("""window.PorchNative={request:(id,raw)=>localRelay(JSON.parse(raw)).then(
                ({code,body})=>porchResult(id,code,body)),share:s=>window.shared=s};""")
            p.reload()
        sender.evaluate('FarmTogether.menu()')
        tap(sender,'porch-start')
        tap(sender,'invite-luna')
        tap(sender,'invite-walk')
        tap(sender,'porch-share')
        assert PHONE not in sender.evaluate('window.shared')
        sender.check('[data-share-guardian]')
        tap(sender,'porch-share')
        invitation = sender.evaluate('window.shared')
        assert 'https://ld0.org/ancestral/invite/#porch=' in invitation
        assert CODE in invitation and PHONE not in invitation.split('https:')[-1]
        paste(tablet,invitation)
        assert tablet.input_value('[name=guardian]')==PHONE
        tap(tablet,'porch-knock')
        assert tablet.inner_text('.porch-code')==sender.inner_text('.porch-code')
        tap(sender,'porch-accept')
        for p in [tablet,sender]:
            tap(p,'porch-go')
        until(sender,"FarmTogether.peerRole()==='luna'")
        until(tablet,"FarmTogether.peerRole()==='jason'")
        for p in [sender,tablet]:
            p.evaluate('FarmGame.visitParents();FarmTogether.flush()')
        until(sender,"FarmGame.inspect().actors.some(a=>a.id==='porch:luna'&&a.child)")
        assert sender.evaluate("FarmGame.inspect().actors.filter(a=>a.role==='luna').length===1")
        assert tablet.evaluate("FarmLife.role==='luna'&&!FarmTogether.familyActive()&&!FarmAccess.allowed()")
        assert sender.evaluate("FarmLife.role==='jason'&&FarmTogether.members().join()==='luna'")
        assert tablet.evaluate("FarmLunaTablet.contact()")==PHONE
        assert PHONE not in tablet.evaluate("localStorage.getItem('ancestral.porch.v1')")
        tablet.reload()
        until(tablet,"FarmLife.role==='luna'&&FarmTogether.active()")
        assert tablet.evaluate("FarmLunaTablet.contact()")==PHONE
        assert not errors,errors
        print('Offline tablet, guardian card, paired Luna and Jason, privacy and restart passed.')
    finally:
        server.terminate()
        server.wait()

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
        run(browser)
        browser.close()
