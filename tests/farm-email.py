"""Local UI contract. No message or credentials leave this browser fixture."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name("farm-day.py")))

def run(browser):
    page,errors=farm['household'](browser,10,0)
    page.context.set_offline(True)
    page.set_default_timeout(5000)
    ev=page.evaluate
    ev("""()=>{
      window.operations=[];
      window.FarmPeople.list=()=>[{name:'Test Person',email:'person@example.invalid'}];
      window.AncestralEmail={request(id,owner,op,json){
        let data=JSON.parse(json);
        operations.push({owner,op,data});
        const row={from:'Untrusted <input>',to:'me@example.invalid',subject:'Project notes',uid:42,valid:10,date:Date.now(),star:false,seen:false};
        const result={status:{address:''},google:{address:'me@example.invalid'},connect:{address:'me@example.invalid',alerts:false},alerts:{alerts:data.enabled},
          list:{rows:[row],end:0},message:{...row,seen:true,reply:'test@example.invalid',cc:'',body:'<img src=x onerror=alert(1)>',attachments:[]}};
        if(op==='send')window.finishEmail=()=>FarmEmail.receive(id,'',{});
        else queueMicrotask(()=>FarmEmail.receive(id,'',result[op]||{}));
      }};
    }""")
    def click(text):
        page.get_by_role('button',name=text,exact=True).click()
        page.clock.run_for(120)
        assert not errors,errors
    def back():
        page.tap('.game-return')
        page.clock.run_for(100)
    page.tap('#farm-telephone')
    page.tap('[data-app=email]')
    click('Use a Google account on this phone')
    click('Connect')
    assert ev("operations.at(-2).op==='connect' && operations.at(-2).data.smtp==='smtp.gmail.com' && !('password' in operations.at(-2).data)")
    click('Notify my phone')
    assert ev("operations.at(-1).op==='alerts' && operations.at(-1).data.enabled===true")
    click('Turn off alerts')
    assert ev("operations.at(-1).op==='alerts' && operations.at(-1).data.enabled===false")
    page.locator('.em-message').click()
    assert 'onerror' in page.locator('.em-body').inner_text()
    assert page.locator('.em-app img').count()==0
    click('Reply')
    assert page.locator('.em-app input').first.input_value()=='test@example.invalid'
    back()
    assert page.locator('.em-body').count()==1
    back()
    click('Compose')
    click('Contacts')
    click('Test Person · person@example.invalid')
    page.locator('.em-app textarea').fill('Private body')
    click('Send')
    assert page.get_by_role('button',name='Send',exact=True).is_disabled()
    assert ev("operations.at(-1).data.to==='person@example.invalid' && operations.at(-1).data.body==='Private body'")
    ev('finishEmail()')
    assert page.locator('.em-list').count()==1
    assert not ev("JSON.stringify(localStorage).includes('Private body')")
    back()
    assert ev("modal.dataset.kind==='life-phone'")
    ev("FarmEmail.open({name:'Test',email:'test@example.invalid'})")
    back()
    assert ev("modal.dataset.kind==='life-phone'")
    ev("delete window.AncestralEmail; window.AncestralNative.composeEmail=x=>window.iosRecipient=x;FarmEmail.open({email:'ios@example.invalid'})")
    assert ev("window.iosRecipient==='ios@example.invalid'")
    assert not errors,errors
    page.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS Email setup, contact autofill, untrusted mail, reply/back, one send, privacy and iOS handoff')
