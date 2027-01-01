"""Play Angry BTS offline, including the private photo picker and ticket book."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import expect, sync_playwright

household = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))['household']
photo = Path(__file__).resolve().parents[1] / 'app/src/main/assets/art/abc-wave.webp'


def run(browser):
    p, errors = household(browser, 10, 0)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    p.set_default_navigation_timeout(60000)
    ev = p.evaluate
    stage = p.locator('.ab-canvas')
    face = p.locator('.ab-team [data-member=jk] img')
    original = p.locator('.ab-team [data-member=jk] canvas[data-head=jk]')

    def enter():
        ev("ABCHouse.open('btsHouse')")
        expect(p.locator('[data-visit=angry] canvas[data-head=jk]')).to_be_visible()
        p.tap('[data-visit=angry]')
        p.clock.run_for(60)
        expect(stage).to_be_visible()
        assert not errors, errors

    def back():
        assert ev('handleBack()')

    def book():
        return ev("FarmLife.get('btsHouse',{})")

    def track_guides():
        ev("""()=>{
            const guide=AngryStage.guide;
            window.forecasts=0;
            AngryStage.guide=(...args)=>{forecasts++;return guide(...args)};
        }""")

    def abc():
        ev('ABCHouse.open()')
        expect(p.locator('[data-visit=angry], #abc-angry')).to_have_count(0)
        assert not ev("FarmLife.get('abcHouse',{}).angry")
        p.tap('#abc-exit')

    # Three stars remain possible on every stage. Aim first at fresh props
    # from left to right. Some late stages need a different order or pulse.
    assert ev("""() => {
        // Each shot gives target index, pulse distance and optional thrower.
        // Night shift uses indirect hits from the middle of the bridge.
        const routes={
            13:[[0],[2,180]],14:[[1],[0,132]],15:[[2,99,2],[3,99,6]],
            17:[[3],[2]],18:[[4,132],[1,132]],20:[[1]],
            21:[[0],[2],[1,180]],24:[[2],[0],[1]]
        };
        for(const [i,[name,par]] of AngryStage.levels.entries()){
            const stage=AngryStage.create(i);
            for(let shot=0;shot<par&&stage.targets().length;shot++){
                const [index=0,distance=99,member]=routes[i+1]?.[shot]??[];
                const prop=stage.targets().sort((a,b)=>a.wear-b.wear||a.position.x-b.position.x)[index];
                stage.launch(member??prop.member,AngryStage.aim(prop.position));
                for(let step=0;stage.ball&&step<730;step++){
                    const p=stage.ball.position;
                    if(Math.hypot(p.x-prop.position.x,p.y-prop.position.y)<distance)stage.amplify();
                    stage.tick();
                }
            }
            if(stage.ball||stage.targets().length)throw Error(name+' over par');
        }
        return true;
    }""")
    abc()
    ev('ABCHouse.open()')
    tile = p.locator('[data-visit=fling]')
    expect(tile).to_be_hidden()
    p.tap('[data-abc-page="2"]')
    tile.tap()
    p.clock.run_for(60)
    expect(stage).to_be_visible()
    expect(p.locator('.ab-team [data-head]')).to_have_count(8)
    assert p.locator('.ab-team b').all_text_contents() == [
        'Daddy', 'Mommy', 'Ramya', 'Luna', 'Grandma', 'Grandpa', 'Moon', 'Sun']
    expect(p.locator('.ab-mission b')).to_have_text('Luna vs. Piggy')
    p.tap('[data-ab=levels]')
    expect(p.locator('.ab-list button')).to_have_count(12)
    back()
    # Family Fling retains its twelve match-only layouts and original physics.
    # Compare its roster against the same rules with unremapped IDs.
    assert ev("""()=>{
        const seen=new Set();
        const snapshot=s=>JSON.stringify(s.items.map(b=>[b.label,b.position,b.angle,b.wear]));
        for(const [i,[,par]] of AngryStage.levels.slice(0,12).entries()){
            const original=AngryStage.create(i,undefined,[0,1,2,3,4,5,6]),family=AngryStage.create(i,undefined,FamilyFling.roster(i));
            for(let shot=0;shot<par&&family.targets().length;shot++){
                for(const s of [original,family]){
                    const t=s.targets().sort((a,b)=>a.position.x-b.position.x)[0];
                    if(s===family)seen.add(t.member);
                    s.launch(t.member,AngryStage.aim(t.position));
                    for(let step=0;s.ball&&step<730;step++){
                        const p=s.ball.position;
                        if(Math.hypot(p.x-t.position.x,p.y-t.position.y)<99)s.amplify();
                        s.tick();
                    }
                }
                if(snapshot(original)!==snapshot(family))return false;
            }
            if(family.ball||family.targets().length)return false;
        }
        return seen.size===8;
    }""")
    for member in ['moon','sun','ramya','luna']:
        p.tap(f'.ab-team [data-member={member}]')
        expect(p.locator('.ab-mission canvas')).to_have_attribute('data-head', member)
    p.tap('[data-ab=music]')
    expect(p.locator('.ab-music')).to_be_visible()
    back()
    p.tap('[data-ab=photos]')
    expect(p.locator('.ab-photo-grid [data-head]')).to_have_count(8)
    back()
    stage.press('Space')
    p.clock.run_for(2700)
    expect(p.locator('.ab-win')).to_be_visible()
    p.tap('[data-ab=slow]')
    p.clock.run_for(350)
    back()
    p.tap('.ab-win [data-ab=back]')
    expect(tile).to_be_visible()
    assert ev("FarmLife.get('abcHouse',{}).fling.best[0]") == 1
    assert ev("FarmLife.get('abcHouse',{}).tickets") == 3
    assert not book().get('angry')
    back()
    ev('ABCHouse.open()')
    p.tap('[data-abc-page="2"]')
    tile.tap()
    expect(p.locator('[data-ab=levels] span')).to_contain_text('Double trouble')
    back()
    back()
    enter()
    expect(tile).to_have_count(0)
    assert p.locator('.ab-team button').count() == 7
    # data-head is set after the offline sheet has decoded and the cutout has drawn.
    ids = ['rm', 'jin', 'suga', 'hope', 'jimin', 'v', 'jk']
    expect(p.locator('.ab-team [data-head]')).to_have_count(7)
    for member in ids:
        button = p.locator(f'.ab-team [data-member={member}]')
        expect(button.locator('canvas')).to_have_attribute('data-head', member)
        button.tap()
        expect(p.locator('.ab-mission canvas')).to_have_attribute('data-head', member)
    p.tap('[data-ab=photos]')
    expect(p.locator('.ab-photo-grid [data-head]')).to_have_count(7)
    assert p.locator('.ab-photo-grid canvas').evaluate_all('cs=>cs.map(c=>c.dataset.head)') == ids
    back()
    expect(p.locator('#abc-yard')).to_be_visible()
    enter()
    p.tap('[data-ab=levels]')
    expect(p.locator('.ab-list button')).to_have_count(24)
    p.tap('[data-level="23"]')
    expect(p.locator('[data-ab=levels] span')).to_contain_text('Curtain call')
    p.tap('[data-ab=levels]')
    back()
    expect(p.locator('#abc-yard')).to_be_visible()
    enter()
    assert book()['angry']['stage'] == 23
    p.tap('[data-ab=levels]')
    p.tap('[data-level="0"]')
    expect(p.locator('.ab-panel')).to_be_hidden()

    # The suggested member now smashes the microwave on the first hit.
    expect(p.locator('.ab-tip')).to_contain_text('One hit')
    expect(p.locator('.ab-team [data-member=jk]')).to_have_class('ab-smash')
    expect(p.locator('.ab-team .ab-smash')).to_have_count(1)
    x, y = stage.evaluate("""canvas=>{
        const r=canvas.getBoundingClientRect();
        const first=AngryStage.create(0).targets()[0].position;
        const p=canvas.getContext('2d').getTransform().transformPoint(first);
        return [r.left+p.x*r.width/canvas.width,r.top+p.y*r.height/canvas.height];
    }""")
    p.touchscreen.tap(x, y)
    p.clock.run_for(610)
    p.touchscreen.tap(x, y)
    expect(p.locator('.ab-tip')).to_contain_text('Sound wave')
    p.clock.run_for(3400)
    expect(p.locator('.ab-win')).to_be_visible()
    assert book()['angry']['best'][0] == 1 and book()['tickets'] == 3
    # Inspect a winning shot, seek, rotate and return without simulating
    # another shot or paying out tickets again.
    result = book()
    p.tap('[data-ab=slow]')
    slider = p.locator('.ab-film input')
    p.clock.run_for(550)
    assert 0 < int(slider.input_value()) < int(slider.get_attribute('max'))
    p.tap('[data-ab=toggle]')
    paused = slider.input_value()
    p.clock.run_for(250)
    assert slider.input_value() == paused
    slider.press('Home')
    assert slider.input_value() == '0'
    p.set_viewport_size({'width': 568, 'height': 320})
    p.tap('[data-ab=toggle]')
    p.clock.run_for(250)
    assert int(slider.input_value()) > 0
    p.tap('[data-ab=done]')
    expect(p.locator('.ab-win')).to_be_visible()
    p.tap('[data-ab=slow]')
    p.tap('[data-ab=done]')
    assert book() == result
    p.set_viewport_size({'width': 390, 'height': 844})
    p.tap('.ab-win [data-ab=reset]')
    # RM only cracks the microwave. Even after the tower falls, a second
    # launch is required. No forecast by default, even for a creator.
    p.tap('.ab-team [data-member=rm]')
    expect(p.locator('.ab-mission b')).to_have_text('RM vs. Microwave')
    expect(p.locator('.ab-tip')).to_contain_text('Two hits. Pick Jung Kook')
    track_guides()
    start, end = stage.evaluate("""canvas=>{
        const r=canvas.getBoundingClientRect(),ctx=canvas.getContext('2d');
        const v=AngryStage.aim(AngryStage.create(0).targets()[0].position);
        const {x,y}=AngryStage.start;
        return [{x,y},{x:x-v.x/11,y:y-v.y/11}].map(point=>{
            const p=ctx.getTransform().transformPoint(point);
            return [r.left+p.x*r.width/canvas.width,r.top+p.y*r.height/canvas.height];
        });
    }""")
    p.mouse.move(*start)
    p.mouse.down()
    p.mouse.move(*end, steps=5)
    expect(p.locator('.ab-tip')).to_contain_text('Release to launch')
    assert ev('forecasts') == 0
    p.mouse.up()
    p.clock.run_for(6000)
    expect(p.locator('.ab-win')).to_have_count(0)
    expect(p.locator('.ab-tip')).to_contain_text('One more hit')
    expect(p.locator('.ab-count')).to_have_text('1 shot · 1 left')
    p.tap('.ab-team [data-member=jin]')
    expect(p.locator('.ab-tip')).to_contain_text('One more hit')
    stage.press('Space')
    p.clock.run_for(4000)
    expect(p.locator('.ab-win')).to_be_visible()
    assert book()['angry']['best'][0] == 1 and book()['tickets'] == 3
    p.tap('[data-ab=next]')
    expect(p.locator('.ab-tip')).to_contain_text('nearby copies')
    expect(p.locator('.ab-team [data-member=rm]')).to_have_class('ab-smash')
    p.tap('[data-ab=levels]')
    p.tap('.ab-list [data-level="11"]')
    assert book()['angry']['stage'] == 11

    p.tap('[data-ab=photos]')
    for cancel in (True, False):
        with p.expect_file_chooser() as chooser:
            p.tap('[aria-label="Choose photo for Jung Kook"]')
        chooser.value.set_files(photo)
        expect(p.locator('.ab-crop')).to_be_visible()
        if cancel:
            p.get_by_role('button', name='Cancel').tap()
            expect(p.locator('.ab-photo-grid')).to_be_visible()
            expect(original).to_have_count(1)
        else:
            p.get_by_role('button', name='Use photo').tap()
    p.tap('.ab-photo-title button')
    custom = face.get_attribute('src')
    assert custom.startswith('data:image/jpeg;base64,')
    assert custom not in ev('JSON.stringify(FarmLife.copy())')
    back()
    expect(p.locator('#abc-yard')).to_be_visible()
    assert p.inner_text('#abc-total') == '3'
    back()
    abc()

    p.reload()
    p.clock.run_for(300)
    track_guides()
    enter()
    assert face.get_attribute('src') == custom
    assert book()['angry']['stage'] == 11 and book()['tickets'] == 3
    ev("ABCHouse.close(); FarmKin.start('luna')")
    enter()
    expect(original).to_be_visible()
    assert not book()['tickets'] and not any(book()['angry']['best'])
    ev("ABCHouse.close(); FarmKin.start('jason')")
    enter()
    assert face.get_attribute('src') == custom
    p.tap('[data-ab=photos]')
    p.tap('[aria-label="Restore original photo for Jung Kook"]')
    p.tap('.ab-photo-title button')
    stage.press('ArrowUp')
    p.tap('[data-ab=back]')
    expect(p.locator('#abc-yard')).to_be_visible()
    p.tap('[data-visit=angry]')
    expect(original).to_be_visible()

    # The switch is per player. Space Time by itself (e.g. Luna) is not enough.
    ev('ABCHouse.close()')
    off = p.locator('[data-option=angryGuide][data-value=off]')
    on = p.locator('[data-option=angryGuide][data-value=on]')
    for player in ['jason', 'ramya', 'mei']:
        ev('id=>FarmKin.start(id)', player)
        assert ev('FarmLife.role') == player
        p.tap('#farm-settings')
        expect(off).to_have_attribute('aria-pressed', 'true')
        on.tap()
        expect(on).to_have_attribute('aria-pressed', 'true')
        p.tap('#modal .close')
    enter()
    stage.press('ArrowUp')
    assert ev('forecasts') > 0
    ev("ABCHouse.close(); FarmKin.start('luna')")
    assert ev('FarmSpaceTime.allowed()')
    ev("FarmLife.set('kit',{...FarmLife.get('kit',{}),angryGuide:'on'})")
    p.tap('#farm-settings')
    expect(p.locator('[data-option=angryGuide]')).to_have_count(0)
    p.tap('#modal .close')
    enter()
    ev('forecasts=0')
    stage.press('ArrowUp')
    assert ev('forecasts') == 0
    ev("ABCHouse.close(); FarmKin.start('jason')")
    p.tap('#farm-settings')
    expect(on).to_have_attribute('aria-pressed', 'true')
    off.tap()
    p.tap('#modal .close')
    enter()
    stage.press('ArrowUp')
    assert ev('forecasts') == 0
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS Family Fling and Angry BTS matches, sound wave, slow motion, seek, replay, tickets, photos, Back and profile separation')
