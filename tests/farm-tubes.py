"""Exercise download UI, scoped folders and progress using a stand-in mobile bridge."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 14, 0)
    p.set_default_timeout(4500)
    p.context.set_offline(True)
    p.clock.resume()
    p.evaluate("""()=>{
      window.transfers=[];
      let state={busy:false};
      window.TubeFiles={request(raw){
        const {id,op,...args}=JSON.parse(raw);
        function reply(data){queueMicrotask(()=>window.dispatchEvent(
          new CustomEvent('tubes-reply',{detail:{id,...data}})))}
        if(op==='folders')return reply({folders:[{key:'downloads',label:'Downloads'}]});
        if(op==='pick')return reply({folder:{key:'a',label:'My music'}});
        if(op==='children')return reply({folders:args.folder==='a'?[{key:'b',label:'Weekend'}]:[]});
        if(op==='start'){
          transfers.push(args);
          if(window.missing)return reply({error:'Install YTDL with Update All.'});
          state={...args,busy:true,message:'Converting…',percent:60};
        }
        if(op==='cancel')state={busy:false,message:'Cancelled'};
        if(window.complete)state={...state,busy:false,done:true};
        reply({state});
      }};
      window.AncestralGPT={playRecord:()=>{},stopRecord:()=>{},recordFrame:(...f)=>window.slot=f};
      FarmLife.open('phone')
    }""")

    def tap(selector):
        p.locator(selector).first.tap()
        assert not errors, errors

    def back():
        tap('.game-return')

    def snap(key):
        if os.environ.get('TUBES_SHOTS'):
            p.screenshot(path=str(Path(os.environ['TUBES_SHOTS'])/(key+'.png')))

    tap('[data-app=score]')
    p.wait_for_selector('.mix-row canvas[data-art]')
    assert p.locator('.mix-row .tube-save').count()==27
    assert p.locator('.mix-list .mix-like').count()==28
    snap('shelf')
    tap('.mix-row .tube-save')
    snap('choice')
    tap('[data-format=mp3]')
    assert not p.locator('.tube-fix').count()
    assert p.locator('.tube-preview').inner_text()=='kansas-dust-in-the-wind.mp3'
    assert p.locator('.tube-destination span').inner_text()=='Music/Ancestral'
    snap('name')
    p.fill('#tube-file','A & B (Live!)_#1')
    assert p.locator('.tube-preview').inner_text()=='a-and-b-live-1.mp3'
    tap('.tube-destination')
    snap('places')
    tap('.tube-pick')
    snap('inside')
    tap('.tube-folders button')
    tap('.tube-default')
    assert p.locator('.tube-destination span').inner_text()=='Weekend'
    assert p.evaluate('transfers')==[]
    tap('.tube-start')
    assert p.evaluate('transfers')==[dict(source='tH2w6Oxx0kQ',format='mp3',
                                        name='a-and-b-live-1.mp3',folder='b')]
    tap('.tube-end')
    assert p.locator('.tube-status').inner_text()=='Cancelled'
    tap('.tube-end')
    tap('[data-choice=record-el-chandelier]')
    p.wait_for_function('()=>window.slot?.[2]>0')
    snap('playing')
    tap('.mix-playing .tube-save')
    p.wait_for_function('()=>window.slot?.[2]===0')
    tap('[data-format=mp4]')
    assert p.locator('.tube-destination span').inner_text()=='Movies/Ancestral'
    p.evaluate('window.missing=true')
    tap('.tube-start')
    assert 'YTDL' in p.locator('.tube-message').inner_text()
    p.evaluate('window.missing=false')
    tap('.tube-start')
    assert p.evaluate('transfers.at(-1)')==dict(source='2vjPBrBU-TM',format='mp4',
                                                name='sia-chandelier.mp4',folder='movies')
    back()
    p.wait_for_function('()=>window.slot?.[2]>0')
    tap('.tube-transfer')
    p.evaluate('window.complete=true')
    p.wait_for_function("()=>document.querySelector('.tube-status')?.textContent==='Saved'")
    tap('.tube-end')
    back()
    tap('.mix-row .tube-save')
    tap('[data-format=mp3]')
    assert p.locator('.tube-destination span').inner_text()=='Weekend'
    tap('.tube-destination')
    tap('.tube-folders button')
    tap('.tube-once')
    assert p.locator('.tube-destination span').inner_text()=='Music/Ancestral'
    tap('.tube-start')
    assert p.evaluate('transfers.at(-1)')==dict(source='tH2w6Oxx0kQ',format='mp3',
                                               name='kansas-dust-in-the-wind.mp3',folder='music')
    back()
    tap('.mix-row .tube-save')
    tap('[data-format=mp3]')
    assert p.locator('.tube-destination span').inner_text()=='Weekend'
    for w,h in ((320,568),(736,380),(390,844)):
        p.set_viewport_size(dict(width=w,height=h))
        assert p.locator('#modal').evaluate('m=>m.scrollWidth<=m.clientWidth+1')
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium')) as b:
            run(b)
    print('PASS audio, video, preview, folder grants, default, use once, cancellation and player visibility')
