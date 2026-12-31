"""Exercise Wobot on the in-game phone. Replace speech, drafts and AI with local replies."""
import os
from pathlib import Path
import runpy
from urllib.parse import urlsplit, parse_qs

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 10, 0)
    p.context.set_offline(True)
    p.set_default_timeout(5500)
    ev = p.evaluate
    ev("""()=>{
      window.sent=[]; window.drafts=[]; window.requests=[];window.canceled=[];
      AncestralNative.openWobot=prompt=>drafts.push(prompt);
      window.open=(...args)=>drafts.push(args);
      window.AncestralGPT={
        start:id=>{window.sessionId=id},
        stop:(id,cancel)=>{if(cancel)canceled.push(id);else speech('done','')}
      };
      window.speech=(event,text)=>dispatchEvent(new CustomEvent('gpt-speech',{detail:{id:sessionId,event,text}}));
      window.Plan={command(type,raw){
        const q=JSON.parse(raw);
        requests.push(type);
        if(type==='generateVoice')sent.push(q);
        if(type==='cancelVoice'||q.input==='Pause')return;
        const detail={type,requestId:q.requestId,accounts:[{email:'test@example.com',connected:true}],
          selected:0,result:'<b>Use Map</b>'};
        queueMicrotask(()=>dispatchEvent(new CustomEvent('plan-result',{detail})));
      }};
    }""")

    def tap(selector):
        p.locator(selector).tap()
        p.clock.run_for(60)
        assert not errors, errors

    tap('#farm-telephone')
    tap('[data-app=wobot]')
    field = p.locator('#wb-draft')
    assert p.is_checked('#wb-grug')
    assert not ev('requests.length||drafts.length')
    tap('#wb-mic')
    ev("speech('partial','Open calendar')")
    assert field.input_value() == 'Open calendar' and p.is_disabled('#wb-open')
    ev("speech('segment','Open Map.')")
    tap('#wb-mic')
    assert field.input_value() == 'Open Map.'
    tap('[data-wb-app=roads]')
    assert p.is_visible('[data-map=world]')
    assert ev('handleBack()')
    assert field.input_value() == 'Open Map.'
    assert not ev('requests.length||drafts.length')
    field.fill('Where am I?')
    assert ev("document.querySelector('#wb-local').textContent.includes(FarmGame.inspect().place)")
    draft = 'A & # ?  门 👾 <script>'
    field.fill(draft)
    tap('#wb-open')
    assert ev('drafts') == [draft] and not ev('requests.length')
    tap('#wb-ask')
    assert ev("sent.length===1 && sent[0].instructions.includes('Grug')")
    assert ev("sent[0].input") == draft
    assert p.inner_text('#wb-reply') == '<b>Use Map</b>' and not p.locator('#wb-reply b').count()
    tap('#wb-grug')
    assert field.input_value() == draft and p.inner_text('#wb-mic') == 'Dictate'
    field.fill('Pause')
    tap('#wb-ask')
    tap('#wb-stop')
    assert p.is_enabled('#wb-ask') and field.input_value() == 'Pause'
    assert ev("requests.at(-1)==='cancelVoice'")
    tap('#wb-mic')
    tap('.game-return')
    assert ev("document.activeElement.dataset.app==='wobot' && canceled.at(-1)===sessionId")
    ev("delete AncestralNative.openWobot; speech('segment','stale')")
    tap('[data-app=wobot]')
    assert not p.is_checked('#wb-grug') and not field.input_value()
    assert not ev("JSON.stringify(localStorage).includes('👾')")
    p.set_viewport_size({'width':320,'height':568})
    assert ev("modal.scrollWidth<=modal.clientWidth+1")
    field.fill(draft)
    tap('#wb-open')
    url, target, flags = ev('drafts.at(-1)')
    destination = urlsplit(url)
    assert destination.scheme == 'https' and destination.netloc == 'ld0.org' and destination.path == '/wobot/'
    assert not destination.query and parse_qs(destination.fragment) == {'prompt':[draft]}
    assert target == '_blank' and 'noreferrer' in flags
    p.keyboard.press('Escape')
    assert p.is_visible('.pocket-main') and not errors, errors
    # The native dashboard is optional. Settings never carries the draft.
    ev("""()=>{
      window.panels=[];window.shared=[];window.readings=[];window.stateOfWobot='panel';
      AncestralNative.wobotPanel=(...args)=>panels.push(args);
      AncestralNative.wobotState=()=>stateOfWobot;
      AncestralNative.wobotVoices=()=>JSON.stringify({voices:[{id:'local',name:'Leaf',lang:'en'}]});
      AncestralNative.wobotRead=(...args)=>readings.push(args);
      AncestralNative.wobotStop=id=>readings.push([id]);
      AncestralGPT.compose=(...args)=>shared.push(args);
      AncestralGPT.copy=(...args)=>shared.push(args);
    }""")
    tap('[data-app=wobot]')
    assert not ev('panels.length||readings.length')
    tap('#wb-grug')
    quip = p.inner_text('#wb-quip')
    tap('#wb-pet')
    assert p.inner_text('#wb-quip') != quip
    field.fill(draft)
    tap('#wb-open')
    tap('#wb-settings')
    assert ev('panels') == [[draft,True,''],['',True,'settings']]
    tap('#wb-qr')
    assert ev("document.getElementById('wb-code').width>100")
    tap('#wb-copy')
    tap('#wb-share')
    assert ev('shared') == [[url,False],['share',url,'']]
    assert ev('handleBack()')
    assert field.input_value() == draft
    field.fill('門'*1000)
    tap('#wb-qr')
    assert p.is_hidden('#wb-code') and not p.is_disabled('#wb-copy')
    tap('#wb-done')
    tap('#wb-clear')
    assert p.is_disabled('#wb-qr')
    number = ev('sent.length')
    p.locator('#wb-pick').set_input_files(str(Path(__file__).resolve().parents[1]/'app/src/main/res/mipmap-xxxhdpi/ic_launcher.png'))
    p.wait_for_selector('#wb-preview')
    assert ev('sent.length') == number and not p.is_disabled('#wb-ask')
    tap('#wb-ask')
    assert ev("sent.at(-1).jpeg.startsWith('/9j/') && sent.at(-1).input==='Explain this screenshot.'")
    tap('#wb-read')
    tap('#wb-mic')
    assert ev("readings.length===2 && readings[1][0]===readings[0][0]")
    tap('#wb-mic')
    tap('#wb-remove')
    field.fill(draft)
    tap('#wb-ask')
    assert ev("!('jpeg' in sent.at(-1))")
    tap('#wb-read')
    tap('.game-return')
    assert ev("readings.length===4 && readings[3][0]===readings[2][0]")
    ev("stateOfWobot='missing'")
    tap('[data-app=wobot]')
    assert p.is_hidden('#wb-settings') and not field.input_value()
    field.fill('Private')
    tap('#wb-open')
    assert ev("panels.at(-1)") == ['',True,'']
    assert ev("!JSON.stringify(localStorage).includes('Private') && !JSON.stringify(localStorage).includes('/9j/')")
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS Wobot offline commands, dictation, Grug, account, dashboard, photos, QR, reader and Back')
