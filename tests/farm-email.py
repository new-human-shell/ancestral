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
      FarmCards.joinedEmails=async()=>['test@example.invalid','me@example.invalid'];
      window.FarmPeople.list=()=>[{name:'Test Person',email:'person@example.invalid'}];
      window.AncestralEmail={request(id,owner,op,json){
        let data=JSON.parse(json);
        operations.push({owner,op,data});
        const row={folder:'[Gmail]/All Mail',fromAddress:'test@example.invalid',from:'Untrusted <input>',to:'me@example.invalid',subject:'Project notes',uid:42,valid:10,date:Date.now(),star:false,seen:false};
        const ordinary={...row,from:'News',subject:'Daily offers',uid:43,star:true,seen:true};
        const sent={...row,from:'me@example.invalid',fromAddress:'me@example.invalid',to:'person@example.invalid',
          subject:'Sent from the app',uid:44,seen:true};
        const rows=data.end?[row,{...row,subject:'From another folder',folder:'Sent'}]:
          [...(window.delivered?[sent]:[]),...(data.world==='old'?[ordinary]:[]),row];
        const result={status:{address:window.delivered?'me@example.invalid':''},google:{address:'me@example.invalid'},connect:{address:'me@example.invalid',alerts:false},alerts:{alerts:data.enabled},
          list:{rows,end:data.end?0:12},folders:{folders:['Sent']},message:{...row,seen:true,reply:'test@example.invalid',cc:'',body:'<img src=x onerror=alert(1)>',attachments:[]}};
        if(op==='send')window.finishEmail=()=>{window.delivered=true;FarmEmail.receive(id,'',{});};
        else if(op==='list'&&window.delay){window.delay=false;window.late=()=>FarmEmail.receive(id,'',result.list);}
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
    assert page.get_by_role('tab').all_text_contents()==['New World','Old World']
    new=page.get_by_role('tab',name='New World')
    old=page.get_by_role('tab',name='Old World')
    assert new.get_attribute('aria-selected')=='true'
    assert ev('operations.at(-1).data')==dict(folder='',world='new',contacts=['test@example.invalid'])
    assert ev("getComputedStyle(document.querySelector('.em-message strong')).fontFamily.includes('Ancestral Pixel')")
    for width,height in [(320,568),(844,390),(390,844)]:
        page.set_viewport_size({'width':width,'height':height})
        assert ev('''modal.offsetWidth>=innerWidth*.95 && modal.offsetHeight>=innerHeight*.95 &&
          [...modal.querySelectorAll('.em-app,.em-tabs,.em-tools,.em-list,.em-profile')].every(el=>el.scrollWidth<=el.clientWidth+1)''')
    ev('window.delay=true')
    old.click()
    assert ev('operations.at(-1).data')==dict(folder='',world='old')
    new.click()
    ev('late()')
    assert page.locator('.em-subject').all_text_contents()==['Project notes']
    old.click()
    assert page.locator('.em-subject').all_text_contents()==['Daily offers','Project notes']
    page.locator('.em-find select').select_option('starred')
    assert page.locator('.em-subject').all_text_contents()==['Daily offers']
    page.locator('.em-find select').select_option('')
    page.locator('.em-find input').fill('notes')
    assert page.locator('.em-subject').all_text_contents()==['Project notes']
    page.locator('.em-find input').fill('')
    click('Older messages')
    assert ev('operations.at(-1).data.end')==12
    assert page.locator('.em-subject').all_text_contents()==['Daily offers','Project notes','From another folder']
    page.locator('.em-star').last.click()
    assert ev("operations.at(-1).data.folder==='Sent'&&operations.at(-1).data.uid===42")
    assert page.locator('.em-star').nth(1).get_attribute('aria-pressed')=='false'
    page.locator('.em-folder').click()
    click('Inbox')
    assert ev("operations.at(-1).data.folder==='INBOX'")
    back()
    assert ev("operations.at(-1).data.folder===''")
    new.click()
    click('Notify my phone')
    assert ev("operations.at(-1).op==='alerts' && operations.at(-1).data.enabled===true")
    click('Turn off alerts')
    assert ev("operations.at(-1).op==='alerts' && operations.at(-1).data.enabled===false")
    page.locator('.em-message').click()
    assert ev("operations.at(-1).data.folder==='[Gmail]/All Mail'")
    assert 'onerror' in page.locator('.em-body').inner_text()
    assert page.locator('.em-app img').count()==0
    click('Reply')
    assert page.locator('.em-app input').first.input_value()=='test@example.invalid'
    back()
    assert page.locator('.em-body').count()==1
    back()
    old.click()
    click('Compose')
    click('Contacts')
    click('Test Person · person@example.invalid')
    page.locator('.em-app textarea').fill('Private body')
    click('Send')
    assert page.get_by_role('button',name='Send',exact=True).is_disabled()
    assert ev("operations.at(-1).data.to==='person@example.invalid' && operations.at(-1).data.body==='Private body'")
    ev('finishEmail()')
    assert page.locator('.em-list').count()==1
    assert new.get_attribute('aria-selected')=='true'
    assert page.locator('.em-sent .em-subject').inner_text()=='Sent from the app'
    assert ev("operations.at(-1).op==='list'&&operations.at(-1).data.world==='new'")
    assert not ev("JSON.stringify(localStorage).includes('Private body')")
    back()
    assert ev("modal.dataset.kind==='life-phone'")
    ev('FarmEmail.openAlert()')
    assert old.get_attribute('aria-selected')=='true'
    assert ev("operations.at(-1).data.folder==='INBOX'")
    back()
    back()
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
    print('PASS Email worlds, pagination, phone layouts, setup, contact autofill, untrusted mail, reply/back, one send, privacy and iOS handoff')
