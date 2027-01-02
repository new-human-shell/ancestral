"""Device-local messaging regression tests. Never contact the real service or carrier."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

assets = Path(__file__).resolve().parents[1] / 'app/src/main/assets'


def run(browser):
    p = browser.new_page(viewport={'width': 320, 'height': 610}, has_touch=True)
    p.set_default_timeout(12000)
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.route('**/*',lambda route: route.fulfill(status=200,content_type='text/html',body='''
        <body class="farm-active"><dialog id="modal" data-kind="life-what"></dialog></body>'''))

    def setup():
        p.goto('https://inbox.invalid/')
        p.add_style_tag(path=assets/'farm-what.css')
        p.evaluate("""()=>{
          window.FarmLife={names:{},role:'jason'};
          window.FarmGrug={words:x=>x};
          window.view='account-a';window.person='person-a';
          window.FarmNavigation={onBack(){},push(){},trail(){return ()=>{}}};
          window.esc=s=>s;
          window.FarmPage={show(title,html){
            modal.innerHTML='<form id="editor"><main>'+html+'</main></form>';
            if(!modal.open)modal.showModal();
            return modal.querySelector('main');
          }};
          window.FarmCards={bookKey:()=>person};
          window.FarmFamilyKeys={authorized:()=>true,seat:()=>person};
          window.FarmPhoneNumbers={normalize:p=>p};
          window.FarmJoin={current:()=>({key:person})};
          window.native={smsAccess:()=>'{}',sendSms:()=>{}};
          window.FarmInvites={listAccess:async()=>({assignments:[]}),matchName:s=>s.toLowerCase()};
          window.showModal=(title,kind,html)=>FarmPage.show(title,html);
          window.FarmScore={chime(){}};
          window.FarmPage.portrait=()=>'';
          window.calls=[];window.down=false;
          const ids=['me','you'],self='me',room='dm';
          const first={id:7,room,body:'the old phrase',sender:'you',at:1,seen:true};
          const messages=[first,{id:81,room,body:'the last message',sender:'you',at:2,seen:true}];
          const people=[{name:'Friend',id:'you'}];
          const threads=[{id:room,ids,preview:'latest',latest:81,unread:0,at:2}];
          const match={...first,ids,latest:81};
          let mutedUntil=0;
          window.FarmTogether={familyCacheId:()=>view,members:()=>['friend'],peerRole:()=>'',familyActive:()=>true,
            async what(op,fields={}){
              calls.push({op,fields});
              if(op==='what-list'){
                if(fields.search||fields.locate)return {self,matches:[match]};
                return {self,people,threads,pending:[],receipts:true};
              }
              if(op==='what-thread')return {room,ids,typing:[],mutedUntil,more:false,
                messages:messages.filter(m=>!fields.before||m.id<fields.before)};
              if(op==='what-settings'){
                mutedUntil=fields.mute?Date.now()+fields.mute*3600000:0;
                return {mutedUntil};
              }
              if(op==='what-send'){
                if(down)throw Error('No signal.');
                if(fields.photo)return {photo:fields.photo};
                const id=messages.at(-1).id+1;
                messages.push({id,room,sender:self,body:fields.body,at:Date.now(),
                  media:fields.media?'photo':undefined,albumSize:fields.albumSize,status:1});
                return {id,room};
              }
              if(op==='what-media')return {content:document.createElement('canvas').toDataURL()};
              throw Error(op);
            }};
        }""")
        for script in ['farm-inbox', 'farm-what', 'farm-sms', 'farm-directory']:
            p.add_script_tag(path=assets/(script+'.js'))

    setup()
    ev = p.evaluate
    ev('FarmWhat.openAlert("wrong",7)')
    assert not ev('modal.open')
    ev('FarmWhat.openAlert(view,7)')
    expect(p.locator('article.wt-hit')).to_contain_text('the old phrase')
    p.click('.wt-newer')
    expect(p.locator('article').last).to_contain_text('the last message')
    ev('FarmWhat.open()')
    p.fill('#wt input[type=search]','old phrase')
    expect(p.locator('.wt-open')).to_contain_text('old phrase')
    p.click('.wt-open')
    expect(p.locator('article.wt-hit')).to_contain_text('old phrase')
    assert not ev("calls.some(c=>c.op==='what-ack')")
    p.click('#wt-menu')
    p.select_option('#wt-mute','24')
    expect(p.locator('.wt-warn')).to_contain_text('muted')
    assert ev("calls.find(c=>c.op==='what-settings').fields")=={'room':'dm','mute':24}
    p.select_option('#wt-mute','0')
    expect(p.locator('.wt-warn')).to_contain_text('back on')
    p.click('#wt-menu')
    ev('down=true')
    p.fill('#wt textarea','cancel this')
    p.click('#wt-send')
    expect(p.locator('.wt-outbox')).to_contain_text('Queued')
    p.locator('.wt-outbox button:text-is("Cancel")').click()
    expect(p.locator('.wt-outbox')).to_be_empty()
    p.fill('#wt textarea','retry this')
    p.click('#wt-send')
    expect(p.locator('.wt-outbox')).to_contain_text('retry this')
    ev("down=false;dispatchEvent(new Event('online'))")
    expect(p.locator('.wt-outbox')).to_be_empty()
    nonces=ev("calls.filter(c=>c.op==='what-send').map(c=>c.fields.nonce)")
    assert len(nonces)==3 and nonces[0]!=nonces[1]==nonces[2]
    ev("""async()=>{
      const canvas=document.createElement('canvas'),data=new DataTransfer();
      const blob=await new Promise(done=>canvas.toBlob(done));
      for(let i=0;i<6;i++)data.items.add(new File([blob],i+'.png',{type:'image/png'}));
      const picker=document.querySelector('#wt-album-file');
      picker.files=data.files;
      picker.dispatchEvent(new Event('change'));
    }""")
    expect(p.locator('.wt-quote')).to_contain_text('6 photos')
    p.click('#wt-send')
    expect(p.locator('.wt-album .wt-thumb')).to_have_count(6)
    assert ev("calls.filter(c=>c.op==='what-send'&&c.fields.albumSize===6).map(c=>c.fields.photo||0)")==[1,2,3,4,5,0]
    assert ev('modal.scrollWidth<=modal.clientWidth+1')
    ev('FarmSMS.open("5550100")')
    p.fill('.carrier-composer textarea','private draft')
    assert ev("FarmInbox.privateStore(['sms',person])")==[['5550100','private draft']]
    setup()
    ev('FarmSMS.open("5550100")')
    expect(p.locator('.carrier-composer textarea')).to_have_value('private draft')
    ev('FarmSMS.open("5550200")')
    expect(p.locator('.carrier-composer textarea')).to_have_value('')
    ev("person='person-b';FarmSMS.open('5550100')")
    expect(p.locator('.carrier-composer textarea')).to_have_value('')
    assert not ev("JSON.stringify(localStorage).includes('private draft')")
    ev("""()=>{
      FarmLife.names.friend='Pat One';
      FarmDirectory.open('cards',()=>({
        players:new Map(),game:[{name:'Pat Two',key:'two'}],
        potential:[{name:'Pat Three',key:'three',contact:{}}]
      }),[],[],[],'game');
    }""")
    p.fill('.directory-search input','Pat')
    expect(p.locator('.directory-row')).to_have_count(3)
    assert sorted(p.locator('.directory-source').all_inner_texts())==['Humans','NPCs','Potential Humans']
    p.fill('.directory-search input','')
    expect(p.locator('.directory-row')).to_have_count(1)
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None) as browser:
            run(browser)
    print('PASS search, tap, mute, cancel, retry, albums, per-player SMS drafts and labeled cross-tab contacts')
