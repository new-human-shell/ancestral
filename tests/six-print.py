"""Pick a real image and retain only a small local pixel print. A new profile cannot read it."""
from pathlib import Path
import runpy
day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
def run(browser):
    p,errors=day['household'](browser,14,15,vacation=True)
    p.clock.resume()
    p.context.set_offline(True)
    p.set_default_timeout(6000)
    ev=p.evaluate
    ev("""()=>{
      FarmLife.set('sixMusic','silent');
      const state={phase:'adventure',map:5,seen:5,reunion:true,atNameless:true,done:[50,51,52],wins:[10,11],items:[],wear:{},falls:0,
         college:{guest:'mark',tracks:['jason','ramya','jarrod','luna','gpt','yhwh','mei','mark'],completed:true},
         nameless:{intro:true,step:1,xy:[99,252]}};
      FarmSixProgress.setPreference(true);
      const file=FarmSixProgress.write(state,'manual',null);
      FarmSixQuest.open({intent:'load',id:file.id});
      window.sleeveKey=()=> 'six.sleeves.'+FarmLife.keyFor(FarmLife.profile,FarmLife.visiting);
    }""")
    p.wait_for_function("()=>modal.querySelector('.six-game[data-deck]')")
    p.wait_for_timeout(220)
    p.locator('#farm-action').click()
    def finish_dialogue():
        for _ in range(12):
            if not p.locator('.six-next').count() or p.locator('[data-pick-print]').count():
                return
            ev('FarmSpeech.finish()')
            p.locator('.six-next').tap()
        raise AssertionError(ev('modal.innerText'))
    finish_dialogue()
    assert p.locator('[data-pick-print]').count(),ev('modal.innerText')
    assert not p.locator('[data-skip-print]').count()
    raw=p.screenshot()
    with p.expect_file_chooser() as f:p.locator('[data-pick-print]').click()
    f.value.set_files({'name':'private-example.png','mimeType':'image/png','buffer':raw})
    p.locator('[data-accept-print]').click()
    finish_dialogue()
    p.wait_for_function("()=>FarmLife.get('sixFeetApart').nameless.step===2")
    p.wait_for_function("()=>modal.querySelector('.six-display canvas').sixLocalOnly===true")
    p.get_by_label('Story saves',exact=True).tap()
    p.locator('[data-manual-save]').tap()
    ev("""()=>{
      const files=FarmSixProgress.entries().filter(e=>e.state.nameless?.step===2);
      if(!files.some(e=>e.kind==='auto')||!files.some(e=>e.kind==='manual')||
          files.some(e=>e.thumbKind!=='diagram'||!e.thumb))throw Error('Picture leaked into preview');
      const c=Object.assign(document.createElement('canvas'),{width:352,height:216});
      const d=c.getContext('2d');
      FarmSixCollegeArt.sleeve(d,1,'Jason','Guitar',1,'');
      if(!FarmSixProgress.capture(c))throw Error('Ordinary sleeve preview lost');
      FarmSixCollegeArt.sleeve(d,1,'Jason','Guitar',1,'This stays here.');
      if(FarmSixProgress.capture(c))throw Error('Wrote a local note to a save thumbnail');
    }""")
    assert ev("!JSON.stringify(FarmLife.get('sixFeetApart')).includes('data:image')")
    assert ev("!localStorage.getItem(sleeveKey()).includes('private-example')")
    info=ev("""async()=>{
      const print=()=>FarmSixOutside.create({root:modal}).print();
      const img=print();await img.decode();const a=FarmLife.profile;
      const alternate={...a,id:'test-second-id'};
      Object.defineProperty(FarmLife,'profile',{get:()=>alternate,configurable:true});
      return [img.width,img.height,!print()];
    }""")
    assert info==[112,74,True],info
    assert not errors,errors
    p.close()


if __name__=='__main__':
    import os
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS on-device photo and notes, separate profiles, safe manual and automatic previews')
