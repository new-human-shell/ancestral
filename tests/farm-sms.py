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
    assert page.locator("#sms-new").get_attribute("aria-selected") == "true"
    assert "Latest message" not in page.inner_text(".carrier-rows")
    tap("#sms-old")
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


def worlds(browser):
    page, errors = farm['household'](browser, 12, 30)
    page.context.set_offline(True)
    page.set_default_timeout(5000)
    ev = page.evaluate
    ev("""() => {
      const now=Date.now();
      const preview=(text,age,type=1,unread=false)=>({preview:text,time:now-age,type,unread});
      const member={name:'Joined player',phone:'+12025550101'};
      window.members=[member];
      FarmCards.joinedPhones=async()=>members;
      FarmPeople.list=()=>[{name:'Same name',phone:'+12025550102'}];
      window.checks=[];
      window.summaries=[
        {phone:'74311',threadId:'5',...preview('Ordinary alert',0,1,true)},
        {phone:'202-555-0103',threadId:'3',...preview('Another app',10,2),
          latestNew:preview('Reply in this thread',300)},
        {phone:'(202) 555-0101',threadId:'1',...preview('A separate send',20,2),
          latestJoined:preview('Joined <b>text</b>',80,1,true)},
        {phone:'+12025550102',threadId:'2',...preview('Saved contact only',40)},
        {phone:'+12025550104',threadId:'4',...preview('Sent here',100,2),
          latestNew:preview('Sent here',100,2)}
      ];
      Object.assign(AncestralNative,{
        smsAccess:()=>JSON.stringify({read:true,send:true,roleHeld:true,alerts:true}),
        smsSenders:()=>JSON.stringify(summaries),
        smsThreadPage:(phone,mode,before,id)=>{
          checks.push([mode,id,before]);
          return JSON.stringify(mode==='joined'?[{type:1,body:'Joined <b>text</b>',time:now,id:51,unread:true}]:
            mode==='new'?[{type:1,body:'Reply in this thread',time:now,id:52,unread:true},
                         {type:2,body:'Sent here',time:now-500,id:50}]:
            before?[{type:1,body:'First message',time:now-1000,id:1}]:
            Array.from({length:250},(_,i)=>({type:1,body:'Text '+i,time:now-i,id:251-i})));
        },
        markSmsRead:()=>checks.push('all'),
        markSmsRowsRead:(_,ids)=>checks.push(JSON.parse(ids)),
        sendSms:()=>{throw Error('Unexpected send');}
      });
    }""")

    def tap(selector):
        page.locator(selector).first.tap()
        page.clock.run_for(100)
        assert not errors, errors

    def previews():
        return page.locator('.carrier-preview').all_text_contents()

    tap('#farm-telephone')
    tap('[data-app=sms]')
    expected = ['Joined <b>text</b>', 'You · Sent here', 'Reply in this thread']
    assert page.get_by_role('tab').all_text_contents() == ['New World', 'Old World']
    assert previews() == expected, previews()
    assert not page.locator('.carrier-preview b').count()
    assert page.locator('.carrier-row strong').first.inner_text() == 'Joined player'
    for width, height in [(320,568),(568,320),(390,844)]:
        page.set_viewport_size({'width':width,'height':height})
        assert ev("""modal.offsetWidth>=innerWidth*.95 && modal.offsetHeight>=innerHeight*.95 &&
            [...modal.querySelectorAll('.em-app,.em-tabs,.em-tools,.em-find,.em-list,.em-profile')].every(el=>el.scrollWidth<=el.clientWidth+1) &&
            getComputedStyle(document.querySelector('.carrier-row strong')).fontFamily.includes('Ancestral Pixel')""")
    tap('.carrier-row')
    assert ev('checks') == [['joined','1',''],[51]]
    assert 'Joined <b>text</b>' in page.inner_text('.carrier-log')
    tap('.game-return')
    tap('.em-star')
    page.locator('.em-find select').select_option('starred')
    assert previews() == expected[:1]
    page.locator('.em-find select').select_option('unread')
    assert previews() == expected[:1]
    page.locator('.em-find select').select_option('')
    page.fill('.em-find input', 'Another app')
    assert not previews()
    page.fill('.em-find input', 'reply')
    tap('.carrier-row')
    assert ev('checks.slice(-2)') == [['new','3',''],[52]]
    assert 'Sent here' in page.inner_text('.carrier-log')
    tap('.game-return')
    assert page.input_value('.em-find input') == 'reply'
    tap('#sms-old')
    assert previews() == ['Ordinary alert','You · Another app','You · A separate send',
                          'Saved contact only','You · Sent here']
    assert page.locator('.em-star[aria-pressed=true]').count() == 1
    tap('.carrier-row')
    assert page.locator('.carrier-bubble').count() == 250
    tap('.carrier-log .em-wide')
    assert page.locator('.carrier-bubble').first.inner_text().startswith('First message')
    assert ev("checks.at(-2)") == ['old','5','2']
    tap('.game-return')
    tap('.em-folder')
    tap('.em-folders button:text-is("Contacts")')
    assert 'Saved contact only' in previews()
    tap('.em-tools .em-main')
    page.fill('.carrier-picker input','+12025550109')
    tap('.carrier-new')
    page.fill('.carrier-composer textarea', 'Private draft')
    tap('.game-return')
    tap('.game-return')
    tap('.em-folder')
    tap('.em-folders button:text-is("Drafts")')
    assert previews() == ['Draft · Private draft']
    assert ev("""!['Private draft','Ordinary alert','+12025550109','Reply in this thread'].some(v=>JSON.stringify(localStorage).includes(v))""")
    # A pending roster lookup cannot replace Old World after switching tabs.
    ev("()=>{FarmCards.joinedPhones=()=>new Promise(done=>window.finish=done)}")
    tap('#sms-new')
    page.locator('#sms-new').press('ArrowRight')
    ev("finish([])")
    assert page.locator('#sms-old').get_attribute('aria-selected') == 'true'
    assert len(previews()) == 5
    ev("""()=>{
      summaries.push(...Array.from({length:42},(_,i)=>({phone:String(20000+i),threadId:String(10+i),
        preview:'Test '+i,time:Date.now()-10000-i,type:1})));
      smsChanged();
    }""")
    assert len(previews()) == 40
    tap('.carrier-rows .em-wide')
    assert len(previews()) == 47
    ev("()=>{FarmCards.joinedPhones=async()=>[]}")
    tap('#sms-new')
    assert previews() == expected[1:]
    ev("()=>{FarmCards.joinedPhones=async()=>members}")
    tap('.em-tools button:text-is("Refresh")')
    assert previews() == expected
    assert not errors, errors
    print('PASS SMS worlds, joined contacts, filtered previews, paging, selected reads, stars, drafts, keyboard, privacy and layout')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
        run(browser)
        worlds(browser)
        browser.close()
