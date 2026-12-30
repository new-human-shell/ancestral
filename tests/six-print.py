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
      FarmLife.set('sixFeetApart',state);
      FarmSixQuest.open(false);
      window.sleeveKey=()=> 'six.sleeves.'+FarmLife.keyFor(FarmLife.profile,FarmLife.visiting);
    }""")
    p.wait_for_function("()=>modal.querySelector('.six-game[data-deck]')")
    p.wait_for_timeout(220)
    p.locator('#farm-action').click()
    for i in range(5):p.locator('.six-next').click()
    assert not p.locator('[data-skip-print]').count()
    raw=p.screenshot()
    with p.expect_file_chooser() as f:p.locator('[data-pick-print]').click()
    f.value.set_files({'name':'private-example.png','mimeType':'image/png','buffer':raw})
    p.locator('[data-accept-print]').click()
    for i in range(4):p.locator('.six-next').click()
    assert ev("FarmLife.get('sixFeetApart').nameless.step===2")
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
