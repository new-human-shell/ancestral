"""Plant a real crossing, resume on it, retrieve it and return to school."""
from pathlib import Path
import os
import runpy

from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = day['household'](browser, 14, 15, vacation=True)
    p.context.set_offline(True)
    p.evaluate("""() => {
        const create=FarmSixWalk.create;
        FarmSixWalk.create=opts=>{
            const w=create(opts);
            if(opts.index>=6){window.court=w;window.area=opts.area;}
            return w;
        };
        FarmLife.set('sixMusic','silent');
        const done=[10,11,12,13,18,19,20,21,22,23,28,29,46,30,31,33];
        FarmLife.set('sixFeetApart',{phase:'adventure',map:3,seen:3,done,
          xy:[646,356],wins:[2,5,11],items:[],wear:{},falls:0,
          garden:{inside:true,level:0,started:true,xy:[216,296],stars:1,picked:['*']}});
        window.mode=()=>modal.querySelector('.six-game').dataset.six;
        window.saveData=()=>FarmLife.get('sixFeetApart').garden;
        window.resume=()=>FarmSixQuest.open(false);
        window.crossing=()=>area.walk(250,296);
        resume();
    }""")
    p.clock.run_for(80)
    assert p.evaluate("mode()==='garden' && !crossing()")
    assert p.locator('.farm-dpad').is_visible()
    assert '1 bean ' in p.locator('.six-head').inner_text()
    p.locator('#farm-action').tap()
    p.clock.run_for(64)
    assert p.evaluate("crossing() && saveData().vines.join('')==='a'")
    # Feet use the original game controller and pass the old bank.
    p.keyboard.down("ArrowRight")
    p.clock.run_for(560)
    p.keyboard.up("ArrowRight")
    x,y=p.evaluate('court.position()')
    assert 240<x<300 and y==296, (x,y)
    p.locator('#farm-homes').tap()
    assert p.locator('.farm-dpad').is_hidden()
    p.evaluate("closeModal()")
    p.clock.run_for(60)
    p.evaluate("resume()")
    p.clock.run_for(60)
    assert p.evaluate('court.position()')==[x,y]
    assert p.evaluate("mode()==='garden' && crossing() && saveData().stars===1")
    p.locator('#farm-zl').tap()
    p.clock.run_for(60)
    assert p.evaluate("!crossing() && saveData().vines.length===0")
    assert p.evaluate('court.position()')==[216,296]
    p.locator('#farm-start').tap()
    p.get_by_role("button",name="Return to school",exact=True).tap()
    assert p.evaluate("mode()==='field' && !saveData().inside && saveData().stars===1")
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
            run(b)
    print('PASS vine crossing, midstream save, bean retrieval and return to school')
