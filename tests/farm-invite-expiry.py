"""Only a pending sign-in expires. Cancelling it must reach the server."""
from datetime import datetime, timezone
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

url=(Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html').as_uri()
with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
    page=browser.new_page(viewport={'width':320,'height':568},is_mobile=True,has_touch=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(60000)
    page.clock.install(time=datetime(2026,12,14,10,tzinfo=timezone.utc))
    page.clock.pause_at(datetime(2026,12,14,10,0,2,tzinfo=timezone.utc))
    page.goto(url+'#sign-in')
    page.context.set_offline(True)
    ev=page.evaluate
    ev("""()=>{
        window.online=true;
        window.ops=[];
        FarmTogether.transport=async req=>{
            ops.push([req.op,req.key]);
            if(!online)throw Error('offline');
            if(req.op==='identity-logout')return {code:200,body:{removed:true}};
            return {code:200,body:{waiting:true}};
        };
    }""")
    def choose(name):
        page.tap('[data-choice="'+name+'"]')

    def fit():
        assert ev('modal.scrollWidth<=modal.clientWidth+1')
        assert not ev('FarmFamilyKeys.authorized()||location.hash')
        assert not errors, errors

    page.fill('.invite-entry','123456')
    choose('keys-read')
    assert ev('ops.length')==0
    page.fill('.invite-entry','friend@example.org')
    choose('keys-read')
    fit()
    assert ev('FarmJoin.waiting()')
    assert ev('ops[0][0]')=='identity-request'
    assert 'Check your email' in page.inner_text('#modal-title')
    ev('online=false')
    choose('identity-change')
    assert ev('FarmJoin.waiting()')
    assert 'connection' in page.inner_text('.porch-hint')
    ev('online=true')
    choose('identity-change')
    assert ev('ops.at(-1)[0]==="identity-logout"&&ops.at(-1)[1]===ops[0][1]')
    assert not ev('FarmJoin.waiting()')
    assert page.input_value('.invite-entry')==''
    page.fill('.invite-entry','+12025550117')
    choose('keys-read')
    assert ev('ops.at(-1)[1]!==ops[0][1]')
    assert 'Check your messages' in page.inner_text('#modal-title')
    page.clock.fast_forward(899990)
    assert page.locator('[data-choice=identity-check]').is_visible()
    page.clock.fast_forward(11)
    assert page.inner_text('#modal-title')=='Sign-in expired'
    n=ev('ops.length')
    page.clock.fast_forward(60000)
    assert ev('ops.length')==n
    fit()
    choose('identity-change')
    assert ev('ops.at(-1)[0]==="identity-logout"&&ops.at(-1)[1]===ops.at(-2)[1]')
    assert not ev('FarmJoin.waiting()')
    assert page.input_value('.invite-entry')==''
    fit()
    print('PASS pending sign-in expires at 15 minutes, cancellation reaches server, retry uses fresh credentials')
