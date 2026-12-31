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

    # Every arrangement can earn all three stars by clearing the nearest
    # matching target first, with a well-timed sound wave.
    assert ev("""() => AngryStage.levels.every(([,par],i)=>{
        const stage=AngryStage.create(i);
        for(let shot=0;shot<par&&stage.targets().length;shot++){
            const prop=stage.targets().sort((a,b)=>a.position.x-b.position.x)[0];
            stage.launch(prop.member,AngryStage.aim(prop.position));
            for(let step=0;stage.ball&&step<730;step++){
                const p=stage.ball.position;
                if(Math.hypot(p.x-prop.position.x,p.y-prop.position.y)<99)stage.amplify();
                stage.tick();
            }
        }
        return !stage.ball&&!stage.targets().length;
    })""")
    abc()
    enter()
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
    p.tap('[data-ab=levels]')
    assert p.locator('.ab-list button').count() == 12
    back()
    expect(p.locator('.ab-panel')).to_be_hidden()

    # Aim at the first microwave with RM. A boost can knock out the tower,
    # but leaves the microwave in play even if it falls to the stage floor.
    p.tap('.ab-team [data-member=rm]')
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
    expect(p.locator('.ab-count')).to_contain_text('1 left')
    assert not book()['tickets']

    # Keyboard aim tracks the displaced prop. Replay improves the record but
    # cannot award a second set of tickets.
    p.tap('.ab-team [data-member=jk]')
    stage.press('Space')
    p.clock.run_for(2500)
    expect(p.locator('.ab-win')).to_be_visible()
    assert book()['angry']['best'][0] == 2 and book()['tickets'] == 3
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
    back()
    expect(p.locator('.ab-win')).to_be_visible()
    p.tap('[data-ab=slow]')
    p.tap('[data-ab=done]')
    assert book() == result
    p.set_viewport_size({'width': 390, 'height': 844})
    p.tap('.ab-win [data-ab=reset]')
    # Pull back and release without a forecast, even for a creator.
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
    p.clock.run_for(2500)
    expect(p.locator('.ab-win')).to_be_visible()
    assert book()['angry']['best'][0] == 1 and book()['tickets'] == 3
    p.tap('[data-ab=next]')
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
            back()
            expect(p.locator('.ab-photo-grid')).to_be_visible()
            expect(original).to_have_count(1)
        else:
            p.get_by_role('button', name='Use photo').tap()
    back()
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
    back()
    p.tap('[data-ab=back]')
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
    print('PASS Angry BTS matches, sound wave, slow motion, seek, replay, tickets, photos, Back and profile separation')
