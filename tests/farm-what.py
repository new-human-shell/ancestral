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
    assert p.evaluate("JSON.stringify(alerts.at(-1))===JSON.stringify(['refresh','isolated-test','self',1,true,true])")
    tap('#wt-notify')
    assert p.evaluate("JSON.stringify(alerts.at(-1))===JSON.stringify(['configure','isolated-test','self',1])")
    assert p.locator('#wt-notify').is_hidden()
    tap('#wt-settings')
    assert p.is_checked('#wt-grug')
    assert p.locator('.wt-self img').count()==1 and not p.locator('#wt input[type=file]').count()
    assert p.evaluate("getComputedStyle(document.querySelector('#wt label span')).fontFamily.includes('Ancestral Pixel')")
    assert 'Blue checks' in p.inner_text('#wt')
    tap('#wt-grug')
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
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as b:
            run(b)
    print('PASS What? list, delivery before read, visible read, reply, narrow layout and Back')
