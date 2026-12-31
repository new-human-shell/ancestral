"""Exercise the standalone carrier client with a fake SIM and no network."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 12, 30)
    page.context.set_offline(True)
    page.set_default_timeout(5000)
    ev = page.evaluate
    ev("""() => {
      window.texts = [];
      window.grant = {read:true,send:false,roleAvailable:true,roleHeld:false};
      window.rows = [{type:1,body:"<b>still plain text</b>",time:Date.now(),id:71}];
      Object.assign(AncestralNative,{
        smsAccess:()=>JSON.stringify(grant),
        smsSenders:()=>JSON.stringify([{phone:'+12025550110',preview:'Latest message',unread:true,time:Date.now(),type:1}]),
        thread:()=>JSON.stringify(rows),
        requestSms:p=>texts.push(p), requestSmsRole:()=>texts.push('role'),
        markSmsRead:p=>texts.push(['read',p]),
        sendSms:(phone,body)=>{
          texts.push(['send',phone,body]);
          if(body==='No signal')return 'SIM unavailable';
          rows.unshift({type:4,body,time:Date.now(),id:72});
          return 'Submitted to Android';
        },
        openSms:(phone,body)=>texts.push(['composer',phone,body])
      });
    }""")

    def tap(selector):
        page.locator(selector).first.tap()
        page.clock.run_for(100)
        assert not errors, errors

    page.set_viewport_size({'width': 320, 'height': 568})
    tap('#farm-telephone')
    tap('[data-app=sms]')
    assert 'Latest message' in page.inner_text('.carrier-rows')
    assert page.locator('.carrier-dot').count() == 1
    tap('.carrier-row')
    assert '<b>' in page.inner_text('.carrier-log')
    assert not page.locator('.carrier-log b').count()
    assert ev('texts') == []
    page.fill('.carrier-composer textarea', '  a real draft\n你好!')
    tap('.carrier-send')
    assert ev('texts') == ['send']
    ev('grant.send=true;grant.roleHeld=true;smsChanged()')
    assert ev("texts.filter(r=>r[0]==='send')") == []
    ev("document.querySelector('.carrier-send').click()")
    assert ev("texts.filter(r=>r[0]==='send')") == []
    tap('.carrier-send')
    assert ev("texts.filter(r=>r[0]==='send')") == [['send', '+12025550110', '  a real draft\n你好!']]
    assert 'Sending' in page.inner_text('.carrier-log')
    assert page.input_value('.carrier-composer textarea') == ''
    ev("rows[0].type=2; rows.unshift({type:1,body:'Reply',time:Date.now(),id:73});smsChanged()")
    assert 'Reply' in page.inner_text('.carrier-log')
    assert 'Sent' in page.inner_text('.carrier-log')
    assert ev("texts.some(r=>r[0]==='read')")
    page.fill('.carrier-composer textarea', 'No signal')
    tap('.carrier-send')
    assert 'SIM unavailable' in page.inner_text('.carrier-status')
    assert page.input_value('.carrier-composer textarea') == 'No signal'
    tap('.game-return')
    assert 'Draft' in page.inner_text('.carrier-rows')
    tap('.carrier-row')
    assert page.input_value('.carrier-composer textarea') == 'No signal'
    ev("""() => {
      AncestralNative.takeSmsIntent=()=>JSON.stringify({phone:'56789',body:'A system draft'});
      smsIntentAvailable();
      delete AncestralNative.takeSmsIntent;
    }""")
    assert page.input_value('.carrier-composer textarea') == 'A system draft'
    assert ev("texts.filter(r=>r[0]==='send').length") == 2
    tap('.game-return')
    assert page.input_value('.carrier-composer textarea') == 'No signal'
    tap('.game-return')
    page.fill('.carrier-tools input', '+44 (20) 7946 0001')
    tap('.carrier-new')
    assert '+442079460001' in page.inner_text('.carrier-who')
    page.set_viewport_size({'width': 568, 'height': 320})
    page.clock.run_for(100)
    assert ev("modal.scrollWidth<=modal.clientWidth&&modal.scrollHeight<=modal.clientHeight+1")
    tap('.game-return')
    tap('.game-return')
    assert ev("modal.dataset.kind==='life-phone'")
    ev("""() => {
      delete AncestralNative.sendSms;
      AncestralNative.platform='ios';grant={composerOnly:true};
      FarmSMS.open({phone:'+12025550110',name:'Example'});
    }""")
    page.fill('.carrier-composer textarea', 'Test')
    tap('.carrier-send')
    assert ev('texts.at(-1)') == ['composer', '+12025550110', 'Test']
    ev("FarmSMS.composeResult('cancelled')")
    assert page.input_value('.carrier-composer textarea') == 'Test'
    tap('.carrier-send')
    ev("FarmSMS.composeResult('sent')")
    assert page.input_value('.carrier-composer textarea') == ''
    assert not errors, errors
    print('PASS carrier inbox, direct SMS, grants, Android status, drafts, Back and iOS composer')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
        run(browser)
        browser.close()
