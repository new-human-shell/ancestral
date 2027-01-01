"""Render an existing chat on the smallest phone. Use only local fixtures."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

farm=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

def run(browser):
    p,errors=farm['household'](browser,12,0)
    p.add_init_script("""if(window===top){
      window.alerts=[];
      window.AncestralMail={
        whatRefresh:(...args)=>alerts.push(['refresh',...args]),
        whatEnabled:()=>!!window.enabled,
        whatConfigure:(view,self,latest)=>{
          alerts.push(['configure',view,self,latest]);window.enabled=!!view;
          dispatchEvent(new Event('ancestral-what-alerts'));
        },
        whatFastEnabled:()=>!!window.fast,
        whatFast:(view,on)=>{window.fast=on;alerts.push(['fast',view,on]);}
      };
    }""")
    p.reload()
    p.clock.run_for(250)
    p.context.set_offline(True)
    p.set_viewport_size({'width':320,'height':568})
    p.set_default_timeout(4000)
    p.evaluate("""()=>{
      const message={id:1,room:'chat',sender:'peer',body:'Meet at the library?',at:Date.now()};
      const history=[message];
      window.actions=[];
      FarmTogether.familyCacheId=()=>'isolated-test';
      FarmTogether.what=async(op,payload)=>{
        actions.push({op,payload});
        if(op==='what-list')return {self:'self',people:[{id:'peer',name:'Test person',role:'mei'}],pending:[message],receipts:true,
          threads:[{id:'chat',sender:'peer',preview:message.body,at:message.at,latest:1,unread:1,ids:['peer','self']}]};
        if(op==='what-lookup')return {matches:[]};
        if(op==='what-ack')return {ok:true};
        if(op==='what-thread')return {room:'chat',ids:['peer','self'],typing:[],messages:history,more:false};
        if(op==='what-send'){
          history.push({id:2,sender:'self',body:payload.body,at:Date.now(),status:1});
          return {room:'chat',id:2};
        }
        throw Error(op);
      };
    }""")
    def tap(selector):
        p.locator(selector).first.tap()
        p.clock.run_for(160)
        assert not errors,errors
    tap('#farm-telephone')
    tap('[data-app=what]')
    assert p.evaluate("actions.some(x=>x.op==='what-ack'&&!x.payload.read)&&!actions.some(x=>x.payload?.read)")
    assert p.evaluate("document.querySelector('#wt-new').getBoundingClientRect().bottom<=document.querySelector('#wt input').getBoundingClientRect().top")
    assert p.locator('.wt-row .wt-character img').count()==1
    assert p.evaluate("JSON.stringify(alerts.at(-1))===JSON.stringify(['refresh','isolated-test','self',1,true,true,'[1]'])")
    tap('.wt-row .wt-face img')
    assert p.locator('.wt-full').bounding_box()['width']>240
    assert p.evaluate("getComputedStyle(document.querySelector('.wt-full')).imageRendering==='pixelated'")
    tap('.game-return')
    assert p.evaluate("!actions.some(x=>x.op==='what-thread'||x.payload?.read)")
    tap('#wt-notify')
    assert p.evaluate("JSON.stringify(alerts.at(-1))===JSON.stringify(['configure','isolated-test','self',1])")
    assert p.locator('#wt-notify').is_hidden()
    # Two completed video messages between checks, including a retry.
    # The other device has ACKed delivery and our reply now heads this thread.
    p.evaluate('''()=>{
      const original=FarmTogether.what;
      FarmTogether.what=async (op,payload)=>{
        const page=await original(op,payload);
        if(op==='what-list'){
          page.pending=[];page.unreadIds=[3,5,5];
          Object.assign(page.threads[0],{latest:6,sender:'self',unread:2});
        }
        return page;
      };
    }''')
    p.clock.run_for(2800)
    assert p.evaluate("JSON.stringify(alerts.at(-1))===JSON.stringify(['refresh','isolated-test','self',5,true,true,'[3,5]'])")
    tap('#wt-settings')
    assert p.is_checked('#wt-grug')
    assert p.inner_text('.wt-options small')=='Talk simple.'
    tap('.wt-self .wt-face')
    tap('.wt-preview')
    assert p.locator('.wt-self img').count()==1 and not p.locator('#wt input[type=file]').count()
    assert p.evaluate("getComputedStyle(document.querySelector('#wt label span')).fontFamily.includes('Ancestral Pixel')")
    assert 'Blue checks' in p.inner_text('#wt')
    tap('#wt-grug')
    assert p.inner_text('.wt-options small')=='Use simple wording throughout Ancestral.'
    assert 'Read receipts' in p.inner_text('#wt')
    assert not any(x in p.inner_text('#wt') for x in ('Cloudflare','encrypted','Android'))
    assert p.is_checked('#wt-alert')
    tap('#wt-fast')
    assert p.evaluate("window.fast")
    tap('#wt-alert')
    assert p.is_disabled('#wt-fast') and not p.is_checked('#wt-alert')
    tap('.game-return')
    tap('.wt-row')
    tap('#wt-menu')
    assert p.inner_text('#wt-export')=='Export chat'
    assert not p.locator('#wt-group-photo').count()
    tap('.game-return')
    assert p.locator('#wt-actions').is_hidden()
    assert p.evaluate("actions.some(x=>x.payload?.read&&x.payload.ids[0]===1)")
    p.fill('#wt textarea','See you at 5!')
    tap('.wt-tools .wt-face')
    tap('.game-return')
    assert p.input_value('#wt textarea')=='See you at 5!'
    tap('#wt-send')
    assert p.locator('#wt article.mine [aria-label=Sent]').count()==1
    assert p.evaluate("actions.filter(x=>x.op==='what-send'&&x.payload.room==='chat').length===1")
    assert p.evaluate("modal.scrollWidth<=modal.clientWidth+1")
    tap('.game-return')
    assert p.locator('.wt-row').count()==1
    tap('.game-return')
    assert p.locator('[data-app=what]').count()==1
    p.evaluate("FarmPeople.list=()=>[{name:'Example Guest',phone:'+12025550118'}]")
    tap('[data-app=what]')
    tap('#wt-new')
    tap('#wt-group')
    tap('.wt-member .wt-face')
    tap('.game-return')
    assert not p.is_checked('.wt-member input')
    tap('.game-return')
    tap('#wt-invite')
    assert p.input_value('#invite-name') == '' and p.input_value('#invite-to') == ''
    tap('.game-return')
    tap('.wt-row:has-text("Example Guest")')
    tap('#modal button:text-is("Invite")')
    assert p.input_value('#invite-name') == 'Example Guest'
    assert p.input_value('#invite-to') == '+12025550118'
    p.evaluate("FarmKit.open('settings')")
    assert not p.is_checked('#kit-grug')
    tap('#kit-grug')
    assert p.evaluate('FarmGrug.enabled()')
    # A group thumbnail loads asynchronously. Opening it must not enter the
    # thread, quote its author, or steal the button used for a message photo.
    p.evaluate("""()=>{
      const ids=['peer','self','other'],room='g.test',picture='v1';
      const thread={id:room,title:'Moon',ids,picture,preview:'Hello',sender:'peer',at:1,unread:1};
      const content=document.createElement('canvas').toDataURL();
      actions.length=0;
      FarmTogether.what=async(op,payload)=>{
        actions.push({op,payload});
        if(op==='what-list')return {self:'self',people:[{id:'peer',name:'Mei',role:'mei'}],threads:[thread],pending:[]};
        if(op==='what-picture')return {version:picture,content};
        if(op==='what-media')return {content};
        if(op==='what-thread')return {room,ids,picture,typing:[],messages:[
          {id:1,sender:'peer',at:1,body:'Hello',seen:true,media:'photo'}]};
        throw Error(op);
      };
      FarmWhat.open();
    }""")
    p.clock.run_for(160)
    src=p.get_attribute('.wt-row .wt-face img','src')
    tap('.wt-row .wt-face')
    assert p.get_attribute('.wt-full','src')==src
    tap('.game-return')
    assert p.evaluate("!actions.some(x=>x.op==='what-thread'||x.payload?.read)")
    tap('.wt-row strong')
    tap('.wt-tools .wt-face img')
    assert p.get_attribute('.wt-full','src')==src
    tap('.wt-preview')
    tap('.wt-author .wt-face')
    assert p.get_attribute('.wt-full','alt')=='Mei'
    tap('.game-return')
    assert p.is_hidden('.wt-quote')
    tap('.wt-thumb img')
    assert p.get_attribute('.wt-full','alt')=='Photo'
    tap('.game-return')
    assert p.evaluate("actions.filter(x=>x.op==='what-picture').length===2")
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:
            run(b)
    print('PASS What? profile pictures, Grug, receipts, reply, narrow layout and Back')
