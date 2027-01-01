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
    page.goto(url+'#come='+'a'*32)
    assert not page.evaluate('location.hash || window.FarmCome || window.FarmComeQR')
    assert not page.locator('[data-choice=come-enter]').count()
    assert page.locator('.invite-entry').is_visible()
    page.goto(url+'#sign-in')
    page.context.set_offline(True)
    ev=page.evaluate
    ev("""()=>{
        window.online=true;
        window.ops=[];
        FarmTogether.transport=async req=>{
            ops.push([req.op,req.key,req.version]);
            if(req.op==='identity-request'&&window.lost)throw Error('lost response');
            if(req.op==='identity-request'&&window.sendResult)return sendResult;
            if(req.op==='identity-check'&&window.checkResult)return checkResult;
            if(!online)throw Error('offline');
            if(req.op==='family-me')return {code:200,body:{as:'ramya',other:'jason',id:'c'.repeat(32)}};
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
    assert ev('ops.every(([, , version])=>version===4)')
    assert 'friend@example.org' not in ev("localStorage.getItem('ancestral.sign-in.v1')")
    page.get_by_role('button',name='Send again').tap()
    assert 'new link' in page.inner_text('.sign-in-delivery')
    assert ev("ops.filter(([op,key])=>op==='identity-request'&&key===ops[0][1]).length") == 2
    n=ev('ops.length')
    ev("window.dispatchEvent(new Event('focus'))")
    assert ev("ops.length") == n+1 and ev('ops.at(-1)[0]')=='identity-check'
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

    # A provider failure or old sponsor draft never produces a fake success.
    for code,body in [(503,{}),(200,{'waiting':True,'relay':True}),(200,{'waiting':True,'delivery':'sponsor'})]:
        ev('r=>window.sendResult=r',{'code':code,'body':body})
        page.fill('.invite-entry','2025550123')
        choose('keys-read')
        assert not ev('FarmJoin.waiting()')
        assert 'Couldn’t send a text' in page.inner_text('.porch-hint')
        assert 'inviter' not in page.inner_text('#modal')
        fit()
    ev('''()=>{
        window.sendResult=null;
        window.checkResult={code:410,body:{}};
        localStorage.setItem('ancestral.sign-in.v1',JSON.stringify({key:'b'.repeat(64),email:true,relay:true,until:Date.now()+60000}));
        FarmJoin.signIn();
    }''')
    assert not ev('FarmJoin.waiting()')
    assert 'Couldn’t send email' in page.inner_text('.porch-hint')
    assert 'inviter' not in page.inner_text('#modal')
    fit()
    print('PASS automatic resume, same-device resend and recovery from legacy drafts and unavailable senders')

    # A dropped initial response is ambiguous until the server reports success.
    ev('window.lost=true;window.checkResult={code:200,body:{waiting:true,sending:true}}')
    page.fill('.invite-entry','friend@example.org')
    choose('keys-read')
    assert 'Check your email' not in page.inner_text('#modal-title')
    assert not page.get_by_role('button',name='Send again').is_enabled()
    ev('window.checkResult={code:200,body:{waiting:true,delivery:"email"}}')
    page.clock.fast_forward(2501)
    assert 'Check your email' in page.inner_text('#modal-title')
    assert page.get_by_role('button',name='Send again').is_enabled()
    assert ev('handleBack()')
    assert not ev('FarmJoin.waiting()')
    assert page.locator('.invite-entry').is_visible()
    assert not ev('handleBack()')
    fit()
    print('PASS no delivery claim until the sender accepts the link')

    # Browser Back leaves device approval before cancelling the pending
    # request. At the root of sign-in the family game stays locked.
    ev("""()=>{
      window.lost=false;
      window.sendResult=window.checkResult={code:200,body:{waiting:true,delivery:'email',code:'12345678'}};
    }""")
    page.fill('.invite-entry','friend@example.org')
    choose('keys-read')
    choose('identity-alternative')
    assert page.inner_text('#modal-title')=='Pair this device'
    assert ev('history.state?.ancestralMenu')
    ev('history.back()')
    page.locator('[data-choice=identity-alternative]').wait_for(timeout=3500)
    assert ev('FarmJoin.waiting()&&history.state?.ancestralMenu')
    ev('history.back()')
    page.locator('.invite-entry').wait_for(timeout=3500)
    assert not ev('FarmJoin.waiting()||FarmFamilyKeys.authorized()')
    fit()
    print('PASS one Back from device approval to the link, another to sign-in')

    # A player can update with a v4 code already showing. The inviter
    # still sees a pairing request, so keep showing the matching number.
    ev("""()=>{
      window.checkResult={code:200,body:{waiting:true,delivery:'device',code:'12345678'}};
      localStorage.setItem('ancestral.sign-in.v1',JSON.stringify({
        key:'b'.repeat(64),email:false,code:'12345678',assist:true,sent:false,until:Date.now()+60000}));
      FarmJoin.signIn();
    }""")
    assert page.inner_text('.sign-in-number')=='1234 5678'
    assert page.inner_text('#modal-title')=='Pair this device'
    choose('identity-change')
    assert not ev('FarmJoin.waiting()')
    fit()
    print('PASS updating with an existing device request preserves the code')

    # Approval is on time, but the phone misses the reply and then loses
    # its connection again between identity-check and family-me.
    ev("""()=>{
      ops.length=0;
      sendResult=checkResult={code:200,body:{waiting:true,delivery:'device',code:'87654321'}};
    }""")
    page.fill('.invite-entry','friend@example.org')
    choose('identity-pair')
    ev("""()=>{
      window.approved={code:200,body:{done:true,group:'home',role:'ramya'}};
      checkResult=null;online=false;
    }""")
    page.clock.fast_forward(900001)
    assert ev("ops.at(-1)[0]==='identity-check' && FarmJoin.waiting()")
    assert page.inner_text('#modal-title')!='Sign-in expired'
    ev("checkResult=approved;dispatchEvent(new Event('online'))")
    assert ev("ops.at(-1)[0]==='family-me' && !FarmFamilyKeys.authorized()")
    assert page.inner_text('#modal-title')!='Sign-in expired'
    ev("""()=>{
      online=true;
      window.fetch=async()=>Response.json({as:'ramya',other:'jason',state:'together',seq:0,inbox:[]});
      dispatchEvent(new Event('online'));
    }""")
    page.wait_for_function('FarmFamilyKeys.authorized() && FarmTogether.familyActive()', polling=50, timeout=5000)
    assert ev("""FarmJoin.current()?.role==='ramya' && !FarmJoin.waiting() &&
      FarmJoin.current().key===ops[0][1] && ops[0][0]==='identity-pair' &&
      !ops.slice(1).some(([op])=>['identity-logout','identity-pair','identity-request'].includes(op))""")
    assert not errors, errors
    print('PASS an approved device reconnects with its original key after the link deadline')
