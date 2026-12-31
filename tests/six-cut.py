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
        FarmSixProgress.setPreference(true);
        FarmSixProgress.write({phase:'adventure',map:3,seen:3,done,
          xy:[646,356],wins:[2,5,11],items:[],wear:{},falls:0,
          garden:{inside:true,level:0,started:true,xy:[216,296],stars:1,picked:['*']}},'manual',null);
        window.mode=()=>modal.querySelector('.six-game').dataset.six;
        window.saveData=()=>FarmLife.get('sixFeetApart').garden;
        window.resume=()=>FarmSixQuest.open({intent:'load',id:FarmSixProgress.entries()[0].id});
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
    # Plural text needs the most space beside the three header buttons.
    assert '0 beans ' in p.locator('.six-head').inner_text()
    original = p.viewport_size
    for width in (320, 360, 375, 390, 412, 414):
        p.set_viewport_size({"width":width,"height":780})
        p.clock.fast_forward(64)
        assert p.locator('.six-head small').inner_text().endswith('★1/3')
        overflow=p.locator('.six-head strong, .six-head small, .six-pct').evaluate_all(
            "els=>els.filter(el=>el.scrollWidth>el.clientWidth).map(el=>[el.innerText,el.clientWidth,el.scrollWidth])")
        assert not overflow,(width,overflow)
    p.set_viewport_size(original)
    p.clock.fast_forward(64)
    # Feet use the original game controller and pass the old bank.
    p.keyboard.down("ArrowRight")
    p.clock.run_for(560)
    p.keyboard.up("ArrowRight")
    x,y=p.evaluate('court.position()')
    assert 240<x<300 and y==296, (x,y)
    p.locator('#farm-homes').tap()
    assert p.locator('.farm-dpad').is_hidden()
    p.clock.run_for(80)  # Allow the map checkpoint to be recorded.
    p.evaluate("closeModal()")
    p.clock.run_for(60)
    p.evaluate("resume()")
    p.clock.run_for(60)
    assert p.evaluate('court.position()')==[x,y]
    assert p.evaluate("mode()==='garden' && crossing() && saveData().stars===1")
    p.locator('#farm-zl').tap()
    p.clock.run_for(60)
    p.clock.run_for(64)
    assert p.evaluate("!crossing() && saveData().vines.length===0")
    assert p.evaluate('court.position()')==[216,296]
    p.locator('#farm-start').tap()
    p.get_by_role("button",name="Return to school",exact=True).tap()
    p.clock.run_for(64)
    assert p.evaluate("mode()==='field' && !saveData().inside && saveData().stars===1")
    p.evaluate("""()=>{
        closeModal();
        const state=FarmSixProgress.entries()[0].state;
        state.garden={inside:true,level:0,stars:0,picked:[]};
        FarmSixProgress.write(state,'manual',null);resume();
    }""")
    p.clock.run_for(80)
    p.get_by_role('button',name='Map',exact=True).tap()
    p.evaluate('handleBack()')
    assert p.get_by_role('button',name='Take the back way').is_visible()
    p.evaluate('handleBack()')
    p.clock.run_for(80)
    assert p.evaluate("mode()==='field' && !saveData().inside")
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
            run(b)
    print('PASS vine crossing, midstream save, bean retrieval and return to school')
