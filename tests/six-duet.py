"""No traffic leaves this test. Check reply gating and both native handoffs."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
ios=Path(__file__).resolve().parents[1]/'ios/Ancestral'


def run(browser):
    p,errors=day['household'](browser,14,15,vacation=True)
    ev=p.evaluate
    ev("""()=>{
      FarmLife.set('sixMusic','silent');
      FarmSixQuest.open('invitation');
      modal.querySelector('[data-skip-duet]').click();
      if(FarmLife.get('sixFeetApart'))throw Error('Test invitation leaked');
      FarmSixQuest.open('void');
      const root=modal.querySelector('.six-game');
      window.peers=[];window.messages=[];window.events=[];window.saves=[];window.trips=[];
      window.progress={};
      Object.assign(FarmTogether,{
        members:()=>peers,inbox:()=>messages,flush:()=>{},
        tiltNote:()=>{throw Error('The game must not send any mail');}
      });
      AncestralNative.openSms=(number,body)=>trips.push({number,body});
      window.NativeCapabilities={request:(key,json)=>trips.push(JSON.parse(json))};
      let duet;
      window.launch=(rehearsal=false)=>duet=FarmSixDuet.start({root,rehearsal,state:progress,
        button(parent,label,fn,cls){
          let b=document.createElement('button');b.textContent=label;b.className=cls;b.onclick=fn;parent.append(b);return b;
        },
        done:()=>events.push('done'),cancel:()=>events.push('cancel'),leave:()=>{duet.stop();events.push('leave');},
        save:()=>saves.push(JSON.stringify(progress))
      });
      window.overlay=()=>root.querySelector('[data-duet]');
      window.click=label=>{
        const button=[...overlay().querySelectorAll('button')].find(b=>b.textContent===label);
        if(!button)throw Error('Missing '+label+' in '+modal.innerText);
        button.click();
      };
      window.check=mode=>{
        if(overlay()?.dataset.duet!==mode)throw Error('Expected '+mode+' in '+modal.innerText);
      };
      window.write=(id,who,line,patch={})=>messages.unshift({id,who,peer:who,line,kind:'note',outgoing:false,to:FarmLife.role,...patch});
      launch(true);click('Scene test only');
      if(events.pop()!=='done'||trips.length||saves.length||progress.duet)throw Error('Rehearsal leaked');
      launch();click('Save & leave');
      if(events.pop()!=='leave')throw Error('No exit when offline');
      peers=['ramya','mei'];write(30,'ramya','Before the quest');
      launch();click('Ramya');check('wait');
      if(trips.length)throw Error('Selecting a peer opened another app');
      window.number=progress.duet.number;
      click('Review a text');check('text');
      overlay().querySelector('input').value='*23#';click('Open Messages');
      if(trips.length)throw Error('Dial control allowed');
      overlay().querySelector('input').value='202-555-0117';click('Open Messages');
      const draft=trips.pop();
      if(draft.number!=='+12025550117'||!draft.body.includes(number))throw Error('Wrong draft');
      check('wait');click('Call by phone');
      overlay().querySelector('input').value='+12025550117';click('Open Phone');
      const intent=trips.pop();
      if(intent.op!=='intent'||intent.action!=='android.intent.action.DIAL'||intent.uri!=='tel:+12025550117')throw Error('Missing dialer');
      write(29,'ramya','Friday '+number);
      write(31,'mei','Friday '+number);
      write(32,'ramya','Friday '+number,{outgoing:true});
      write(33,'ramya','Friday '+number,{kind:'ring'});
      write(34,'ramya','Friday '+number,{to:'mei'});
      write(35,'ramya','Friday '+(number+1));
      write(36,'ramya','I can’t do Friday '+number);
      click('Check for a reply');check('wait');
      if(events.length||trips.length)throw Error('Unrelated mail counted');
      click('Save & leave');
      if(events.pop()!=='leave')throw Error('Missing save exit');
      progress=JSON.parse(saves.at(-1));
      launch();check('wait');
      if(!overlay().innerText.includes(String(number)))throw Error('Invite lost on reload');
      write(37,'ramya','FRIDAY #'+number+'!');
      click('Check for a reply');check('answer');
      click('Try another day');check('wait');
      write(38,'ramya','Wed '+progress.duet.number);
    }""")
    p.clock.run_for(1500)
    ev("""()=>{
      check('answer');click('Wednesday works');
      if(events.pop()!=='done'||progress.duet.day!=='Wednesday')throw Error('Wrong day');
      if(/5550117|FRIDAY|Friday|Before the quest/.test(saves.join()))throw Error('Letter or number saved');
      if(overlay())throw Error('Overlay not removed');
      progress=JSON.parse(saves.at(-1));launch();check('agreed');click('Tell the others');
      if(events.pop()!=='done'||progress.duet.day!=='Wednesday')throw Error('Lost accepted day');
      progress={};launch();click('Mei');click('Call by phone');check('call');
    }""")
    p.keyboard.press('Escape')
    ev("check('wait')")
    p.keyboard.press('Escape')
    assert ev("events.join()")=='cancel'
    ev("""()=>{
      progress={};events=[];launch();click('Get a group together');check('group');
      click('Mei');click('Find a day');check('group');click('Ramya');click('Find a day');check('roll');
      const n=progress.duet.number;
      write(39,'mei','Mon '+n);
      write(40,'mei','Mon '+n);
      write(41,'ramya','Mon '+n,{to:'mei'});
      click('Check for replies');check('roll');
      click('Save & leave');progress=JSON.parse(saves.at(-1));launch();check('roll');
      write(42,'ramya','Tue '+n);
      click('Check for replies');check('roll');
      if(!overlay().innerText.includes('Different days'))throw Error('Missed conflict');
      write(43,'mei','Tue '+n);
      click('Check for replies');check('answer');
      write(44,'mei','Wed '+n);
      click('Tuesday works');check('roll');
      write(45,'ramya','Wed '+n);
      click('Check for replies');check('answer');
      click('Wednesday works');
      if(progress.duet.seats!==3||progress.duet.day!=='Wednesday'||trips.length)throw Error('Group size');
      if(Object.keys(progress.duet).length!==2)throw Error('Kept the guest list');
      // A real agreement in a scene test carries through to the dialogue,
      // without persisting an invitation, phone number or day.
      const count=saves.length;
      progress={};launch(true);click('Mei');
      const number=overlay().innerText.match(/[0-9]{6}/)[0];
      write(46,'mei','Thu '+number);click('Check for a reply');click('Thursday works');
      if(progress.duet.day!=='Thursday'||Object.keys(progress.duet).length!==1)throw Error('Lost test day');
      if(saves.length!==count||trips.length)throw Error('Scene test sent or saved something');
    }""")

    # Exercise the real save prompt at the Exchange. Neither cancelling nor
    # a failed save should dismiss the invitation or open Play together.
    ev("""()=>{
      peers=[];
      window.opened=0;
      FarmTogether.menu=()=>opened++;
      FarmSixProgress.setPreference(false);
      const file=FarmSixProgress.write({phase:'adventure',map:5,seen:5,done:[50,51,52],
        wins:[11,9,10],wear:{},items:[],falls:0,reunion:true,atNameless:true,
        nameless:{step:2,intro:true,xy:[506,261]},college:{completed:true,guest:'judy',
          tracks:['jason','ramya','mei','luna','gpt','yhwh','jarrod','judy']}},'manual');
      FarmSixQuest.open({intent:'load',id:file.id});
    }""")
    p.clock.run_for(200)
    p.locator('#farm-action').tap()
    ev("""()=>{for(let i=0;i<20&&!modal.querySelector('[data-duet]');i++)modal.querySelector('.six-next').click()}""")
    invite=p.locator('[data-duet=pick]')
    invite.get_by_role('button',name='Save & leave').tap()
    assert p.locator('.six-confirm').is_visible()
    p.keyboard.press('Escape')
    assert invite.is_visible() and not p.locator('.six-confirm').count()
    connect=invite.get_by_role('button',name='Save & open Play together')
    connect.tap()
    assert p.locator('.six-confirm').is_visible() and ev('opened')==0
    ev('handleBack()')
    assert invite.is_visible() and ev('opened')==0
    connect.tap()
    ev('()=>{window.writeSave=FarmSixProgress.write;FarmSixProgress.write=()=>null;}')
    p.locator('.six-confirm [data-accept]').tap()
    assert invite.is_visible() and ev('opened')==0
    ev('()=>{FarmSixProgress.write=writeSave;}')
    connect.tap()
    p.locator('.six-confirm [data-accept]').tap()
    assert ev('opened===1 && FarmSixProgress.entries().length===2')
    assert not invite.count()
    assert not errors, errors
    p.close()

    # The iOS main-frame bridge hands Phone digits to Swift, never a URI.
    p=browser.new_page()
    p.evaluate('window.log=[];window.webkit={messageHandlers:{homestead:{postMessage:data=>log.push(data)}}}')
    p.evaluate((ios/'Bridge.js').read_text())
    assert p.evaluate("()=>{AncestralNative.openDialer('+12025550117');return log;}")==[
        {'op':'phonePrompt','args':['+12025550117']}]
    p.close()
    pair_test(browser)
    pair_test(browser,group=True)


def pair_test(browser,group=False):
    members=['mei','ramya','jason'] if group else ['mei','ramya']
    shared=[]
    def relay(q):
        assert q['family']
        if q['op']=='trust-me': return dict(linked=True,as_='b'*32,invites=[])
        if q['op']=='send':
            shared.append(dict(id=len(shared)+1,who=q['as'],to=q['other'],kind=q['kind'],line=q['line'],at=1798462800000))
        return dict(state='together',as_=q['as'],other=q['other'],inbox=shared,seq=len(shared),visitors={},people=members,roster=members)
    def player(role,other,letter):
        p,errors=day['household'](browser,14,15,vacation=True)
        p.expose_function('relay',relay)
        p.add_init_script("""window.PorchNative={async request(token,raw){
           const q=JSON.parse(raw);
           if(!q.family)return porchResult(token,503,{});
           const data=await relay(q);
           porchResult(token,200,{...data,as:data.as_,now:Date.now()});
        }}""")
        p.reload()
        p.clock.run_for(300)
        p.evaluate("""async ([as,other,letter])=>{
            const key=letter.repeat(64);
            localStorage.setItem('ancestral.family-device.v1',key);
            await FarmTogether.familyEnter({as,other,key,id:'d'.repeat(32),accountId:letter.repeat(32),fingerprint:letter.repeat(64)});
        }""",[role,other,letter])
        p.clock.run_for(200)
        assert not errors,errors
        return p,errors
    a,ea=player('mei','ramya','a')
    b,eb=player('ramya','mei','b')
    c,ec=player('jason','mei','c') if group else (None,[])
    a.evaluate("""group=>{
       FarmLife.set('sixMusic','silent');
       FarmSixQuest.open('void');
       const root=modal.querySelector('.six-game');
       window.state={};
       FarmSixDuet.start({root,state,save(){},done:()=>window.finished=true,cancel(){},
         button(parent,label,fn){const el=document.createElement('button');el.textContent=label;el.onclick=fn;parent.append(el);return el;}
       });
       const go=label=>[...root.querySelectorAll('[data-duet] button')].find(b=>b.textContent===label).click();
       if(group)go('Get a group together');
       go('Ramya');
       if(group){go('Jason');go('Find a day');}
    }""",group)
    assert len(shared)==0
    number=a.evaluate('state.duet.number')
    b.evaluate("""n=>{
      FarmTogether.thread('mei');
      modal.querySelector('[data-choice=porch-note]').click();
      modal.querySelector('.porch-box').value='Saturday '+n;
      modal.querySelector('[data-choice=porch-send]').click();
    }""",number)
    if group:
        for _ in range(3):
            b.clock.run_for(200)
            a.clock.run_for(500)
        assert a.locator('[data-duet=roll]').count()
        c.evaluate("""n=>{
          FarmTogether.thread('mei');
          modal.querySelector('[data-choice=porch-note]').click();
          modal.querySelector('.porch-box').value='Saturday '+n;
          modal.querySelector('[data-choice=porch-send]').click();
        }""",number)
    for i in range(16):
        if group:c.clock.run_for(100)
        b.clock.run_for(100)
        a.clock.run_for(500)
        if a.evaluate("!!modal.querySelector('[data-duet=answer]')"):break
    assert not ea and not eb,(ea,eb)
    a.evaluate("modal.querySelector('[data-duet=answer] button').click()")
    assert a.evaluate("window.finished&&state.duet.day==='Saturday'")
    assert len(shared)==(2 if group else 1)
    if group:
        assert a.evaluate('state.duet.seats===3') and not ec,ec
        c.close()
    a.close();b.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS Duet, paired replies, invitation resumption and native prompts')
