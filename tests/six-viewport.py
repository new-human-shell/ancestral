"""Six Feet Apart uses the farm's actual screen, controls and release semantics."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def walk(p):
    """Read the feet in world coordinates, independent of scrolling and camera scale."""
    x, y, w, h = p.evaluate("nativePad()")

    def pad(u, v):
        p.mouse.move(x + u*w, y + v*h)

    def moved(dx, dy):
        before = p.evaluate("feet()")
        p.clock.fast_forward(50)
        p.clock.fast_forward(50)
        after = p.evaluate("feet()")
        for a, b, sign in zip(before, after, [dx, dy]):
            ok = (b-a)*sign >= 3 if sign else a == b
            assert ok, (dx, dy, before, after)

    # One pointer, with no release between corners. The second vector must
    # replace the first, and lifting the finger must stop both axes.
    pad(.8, .8)
    p.mouse.down()
    moved(1, 1)
    pad(.2, .8)
    moved(-1, 1)
    p.mouse.up()
    moved(0, 0)
    assert not p.locator(".farm-dpad .pressed").count()

    p.keyboard.down("ArrowLeft")
    p.keyboard.down("ArrowUp")
    moved(-1, -1)
    p.keyboard.up("ArrowLeft")
    moved(0, -1)
    p.keyboard.up("ArrowUp")
    moved(0, 0)


def run(browser):
    p, errors = day["household"](browser, 14, 15, vacation=True)
    p.context.set_offline(True)
    p.evaluate("""() => {
        FarmLife.set('sixMusic','silent');
        const create=FarmSixWalk.create;
        FarmSixWalk.create=options=>{
            const walk=create(options);
            window.feet=()=>walk.position();
            return walk;
        };
        const farm=document.querySelector('#farm-game'),parent=farm.parentElement;
        const stage=farm.querySelector('.farm-stage'),pad=farm.querySelector('.farm-dpad');
        const box=el=>{
            const {x,y,width,height}=el.getBoundingClientRect();
            return [x,y,width,height];
        };
        const player=()=>{
            const {x,y}=FarmGame.inspect().player;
            return [x,y];
        };
        const get=q=>modal.querySelector(q),mode=()=>get('.six-game').dataset.six;
        const fail=msg=>{throw Error(innerWidth+'×'+innerHeight+' '+msg);};
        const same=(actual,expected,label)=>{
            if(actual.some((x,i)=>Math.abs(x-expected[i])>1))
                fail(label+' shifted '+JSON.stringify({expected,actual}));
        };
        let screen,controller,location;
        window.nativePad=()=>box(pad);
        window.check=(expected)=>{
            const state=mode(),controls=get('.six-controls');
            if(expected&&state!==expected)fail('Expected '+expected+', got '+state);
            if(get('#farm-game')!==farm || get('.farm-dpad')!==pad ||
               !farm.classList.contains('cartridge'))fail('Missing native controller');
            same(box(get('.six-display')),screen,state+' display');
            same(box(get('.six-display canvas')),screen,state+' canvas');
            same(box(pad),controller,state+' pad');
            if(controls.scrollWidth>controls.clientWidth+1)
                fail(state+' horizontal overflow '+controls.scrollWidth+'/'+controls.clientWidth);
            if(state==='battle'&&innerWidth>innerHeight&&innerHeight<=510&&
               controls.getBoundingClientRect().left<innerWidth*.61)
                fail('Landscape controls cover the party');
            if(state==='battle' && !(innerWidth>innerHeight && innerHeight<=510) &&
               controls.getBoundingClientRect().top<get('.six-display canvas').getBoundingClientRect().bottom-1)
                fail('Battle commands cover the canvas caption');
            if(state==='battle'&&controls.scrollHeight>controls.clientHeight+1)
                fail('Battle commands require scrolling '+controls.scrollHeight+'/'+controls.clientHeight);
        };
        window.pick=(q,state)=>{get(q).click();check(state);};
        window.choice=(text,state)=>{
            [...get('.six-controls').querySelectorAll('button')].find(b=>b.textContent===text).click();
            if(state)check(state);
        };
        window.school=()=>{
            screen=box(stage);controller=box(pad);location=player();
            if(!screen[2]||!screen[3]||!controller[2])fail('Missing farm layout');
            FarmSixQuest.open('opening');
            check();
            // The same frame from Jarrod’s house through both sides of the portal.
            for(let i=0;i<240&&mode()!=='field';i++)pick('.six-controls button');
            check('field');
            if(!get('.six-head').textContent.includes('Roland Grise'))fail('Did not reach school');
        };
        window.menus=()=>{
            check('guide');
            const controls=get('.six-controls');
            controls.lastElementChild.scrollIntoView({block:'end'});check();
            if(controls.lastElementChild.getBoundingClientRect().bottom>
               controls.getBoundingClientRect().bottom+1)fail('Last map row out of reach');
            controls.scrollTop=0;
            pick('[data-yearbook]','yearbook');
            pick('[data-school-foe]','battle');
            pick('[data-act-six=run]','yearbook');
            choice('Back','guide');choice('Back','field');
            pick('[data-music]');pick('[data-return]');
            pick('[aria-label="Replay a scene"]');pick('.six-admin .six-primary','field');
        };
        window.preview=()=>{
            const before=JSON.stringify(FarmLife.get('sixFeetApart'));
            FarmSixQuest.open('school');
            const badge=get('.six-pct');
            if(badge.innerText.trim()!=='TEST'||badge.scrollWidth>badge.clientWidth+1)fail('Missing or clipped test badge');
            for(let n=0;n<60&&mode()==='say';n++)pick('.six-controls button');
            check('field');
            pick('[aria-label="Replay a scene"]');pick('[data-begin]');
            const dialog=get('.six-confirm');
            for(const b of dialog.querySelectorAll('button')){
                const r=b.getBoundingClientRect();
                if(r.top<0||r.bottom>innerHeight+1||r.left<0||r.right>innerWidth+1)fail('Restart button out of view');
            }
            handleBack();check('field');pick('#farm-start','choice');choice('Leave test');get('.six-confirm [data-accept]').click();
            if(before!==JSON.stringify(FarmLife.get('sixFeetApart')))fail('Test replaced the save');
        };
        window.undocked=()=>{
            if(modal.open||farm.parentElement!==parent||farm.classList.contains('cartridge')||
               farm.querySelector('.farm-dpad')!==pad||farm.querySelector('.pressed')||
               getComputedStyle(stage).visibility!=='visible'||get('.six-game'))
                fail('Farm did not regain the controller');
            same(box(stage),screen,'restored stage');
            same(box(pad),controller,'restored pad');
            if(String(player())!==String(location))fail('Quest input moved the farm player');
        };
    }""")
    for width, height in [(412, 915), (360, 720), (320, 568), (390, 844),
                          (568, 320), (844, 390), (915, 412), (820, 1180)]:
        p.set_viewport_size({"width": width, "height": height})
        p.clock.fast_forward(48)
        p.evaluate("school()")
        p.clock.fast_forward(48)
        walk(p)
        for button, action in [("telephone", "check('bag');choice('Back','field')"),
                               ("homes", "menus()"),
                               ("start", "check('choice');choice('Leave test');modal.querySelector('.six-confirm [data-accept]').click()")]:
            rect = p.locator("#farm-" + button).bounding_box()
            p.touchscreen.tap(rect["x"] + rect["width"]/2, rect["y"] + rect["height"]/2)
            p.evaluate(action)
        p.clock.fast_forward(48)
        p.evaluate("undocked()")
        p.evaluate("preview()")
        p.clock.fast_forward(48)
        p.evaluate("undocked()")
        assert not errors, (width, height, errors)

    # Gamepad directions and buttons follow the cartridge, not the farm
    # behind the modal. Holding a button never skips a second choice.
    p.evaluate("""() => {
        window.remote={connected:true,id:'USB Gamepad',mapping:'standard',
            axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false}))};
        Object.defineProperty(navigator,'getGamepads',{value:()=>[remote]});
        dispatchEvent(new Event('gamepadconnected'));
        school();
    }""")
    p.clock.run_for(48)
    x,y=p.evaluate("feet()")
    p.evaluate("remote.axes=[1,1]")
    p.clock.run_for(128)
    a,b=p.evaluate("feet()")
    assert a>x and b>y,(a,b,x,y)
    p.evaluate("remote.axes=[0,0]")
    p.clock.run_for(48)
    for i,state in [(2,'guide'),(1,'field'),(3,'bag'),(1,'field'),(9,'choice'),(0,'field')]:
        p.evaluate("i=>remote.buttons[i].pressed=true",i)
        p.clock.run_for(80)
        p.evaluate("s=>check(s)",state)
        p.evaluate("i=>remote.buttons[i].pressed=false",i)
        p.clock.run_for(48)
    p.evaluate("closeModal()")
    p.clock.run_for(48)
    p.evaluate("undocked()")

    # Closing the containing dialog directly (e.g. Android Back) must also
    # release captured input and restore the very same farm shell.
    p.evaluate("school()")
    x, y, w, h = p.evaluate("nativePad()")
    p.mouse.move(x + .8*w, y + .8*h)
    p.mouse.down()
    assert p.locator(".farm-dpad .pressed").count() == 2
    p.evaluate("closeModal()")
    p.mouse.up()
    p.clock.run_for(96)
    p.evaluate("undocked()")
    assert not errors, errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv("CHROMIUM")) as browser:
            run(browser)
    print("PASS native quest viewport, diagonal movement, menus and controller release")
