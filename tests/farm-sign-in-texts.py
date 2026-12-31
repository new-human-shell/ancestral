"""Organizer phone starts once. Switches never make a real carrier request."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

assets=Path(__file__).resolve().parents[1]/'app/src/main/assets'
with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
    page=browser.new_page(viewport={'width':390,'height':800},has_touch=True,is_mobile=True)
    page.context.set_offline(True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.add_init_script("""window.WebSocket=undefined;
      const key='a'.repeat(64);
      window.calls=[];
      localStorage.setItem('ancestral.family-device.v1',key);
      localStorage.setItem('ancestral.trusted-player.v1',key.slice(0,16)+'.jason');
      window.PorchNative={
        playerRead:k=>sessionStorage.getItem(k)||'',
        playerWrite:(k,v)=>{sessionStorage.setItem(k,v);return true},
        signInTextsAsked:()=>!!sessionStorage.asked,
        signInTextsEnabled:()=>sessionStorage.on==='yes',
        signInTexts:(k,v)=>{
          if(JSON.parse(sessionStorage.legacy).key!==k)throw Error('wrong credential');
          calls.push(v);
          sessionStorage.asked='1';sessionStorage.on=v?'yes':'no';
          setTimeout(()=>signInTextsChanged(v));
          return true;
        },
        request:(id,raw)=>{
          const data=JSON.parse(raw);
          const result=data.op==='trust-me'?{linked:true,as:'jason',owner:true,invites:[]}:{};
          setTimeout(()=>porchResult(id,200,result));
        }
      };
    """)
    page.goto((assets/'index.html').as_uri())
    page.wait_for_function('calls.length===1')
    page.evaluate('FarmFamilyKeys.open()')
    button=page.locator('[data-choice=keys-texts]')
    expect(button).to_contain_text('Stop sending')
    button.tap()
    expect(button).to_contain_text('Send sign-in texts')
    assert page.evaluate('calls')==[True,False]
    page.reload()
    page.evaluate('FarmFamilyKeys.open()')
    expect(button).to_contain_text('Send sign-in texts')
    assert not page.evaluate('calls.length')
    button.tap()
    expect(button).to_contain_text('Stop sending')
    assert page.evaluate('calls')==[True]
    assert not errors, errors
    print('PASS organizer-only sender prompt, stop, persistence, restart')
