"""Shop at Spencer’s, through the curtain, and back out to the Clock Atrium."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright
from ways import reveal

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 15, 20)
    page.context.set_offline(True)
    page.set_default_timeout(5000)
    ev = page.evaluate

    def walk(kind, target, goal='modal'):
        farm['walk'](page, kind, target, goal, limit=20000)
        assert not errors, errors

    def tap(key):
        button = page.locator('[data-choice="'+key+'"]')
        reveal(page, button)
        button.tap()
        page.clock.run_for(70)
        assert not errors, errors

    def shot(name):
        if os.getenv('MALL_SHOTS'):
            page.screenshot(path=Path(os.environ['MALL_SHOTS'])/('spencer-'+name+'.png'))

    ev("FarmGame.visitPlace('food-atrium')")
    page.clock.run_for(200)
    walk('portal','food-spencer','food-spencer')
    shot('shop')
    walk('look','window')
    assert 'Rubber duck in shades' in ev('modal.innerText')
    tap('demo')
    assert 'squeak' in ev('modal.innerText')
    tap('browse')
    shot('counter')
    coins = ev('state.farm?.coins??1000')
    for i, line in enumerate(['bubble','Dipper','squeak','Clack','nods','lenses']):
        tap('item-'+str(i))
        before = ev("modal.querySelector('canvas').toDataURL()")
        tap('demo')
        assert line in ev('modal.innerText')
        assert before != ev("modal.querySelector('canvas').toDataURL()")
        if i == 4:
            shot('demo')
        tap('browse')
    assert ev('state.farm?.coins??1000') == coins
    tap('item-3')
    tap('buy')
    assert ev("state.farm.pantry.includes('Wind-up teeth')&&state.farm.coins") == coins-5
    tap('done')
    walk('look','shelf')
    assert 'Wind-up teeth' in ev('modal.innerText')
    tap('done')
    walk('portal','back-room','food-spencer-back')
    shot('room')
    assert not ev('FarmGame.inspect().actors.length')
    ev("""() => {
        const room=FarmMall.make('food-spencer-back',FarmDay.time());
        const canvas=document.createElement('canvas');
        canvas.width=room.w;canvas.height=room.h;
        window.shelfImage=()=>{
            room.paint(canvas.getContext('2d'));
            return canvas.toDataURL();
        };
    }""")
    adult_room = ev('shelfImage()')
    lines = ['No idea what’s going on here.', 'No comment.', 'When did they start selling this?']
    for i, line in enumerate(lines):
        walk('look','display-'+str(i))
        assert line in ev('modal.innerText')
        shot('display-'+str(i))
        tap('done')
    # Each new shelf has a separate close-up and no explanation.
    samples = []
    for i, name in enumerate(['Rose','Honey','Lagoon'],3):
        walk('look','display-'+str(i))
        assert name+' display' in ev('modal.innerText')
        assert not ev("modal.querySelector('p')?.innerText")
        samples.append(ev("modal.querySelector('canvas').toDataURL()"))
        shot('display-'+str(i))
        tap('done')
    assert len(set(samples)) == 3
    # The room and close-ups must agree even when changing profiles in place.
    ev('window.originalShopper=FarmLife.profile')
    for who in [{'name':'Jason','age':17}, {'name':'Luna','age':25}, {'name':'Guest'},
                {'name':'Jason','age':40,'appearance':{'visualAge':10}}]:
        ev("p=>FarmLife.start({profile:{...originalShopper,...p},visiting:p.name==='Guest'})",who)
        assert ev('shelfImage()') != adult_room
        for i, word in enumerate(['rubber','bend','slide']):
            ev("i=>FarmMall.use({id:'display-'+i,store:'spencer',display:i})",i)
            assert word in ev('modal.innerText')
            assert all(line not in ev('modal.innerText') for line in lines)
            ev('closeModal()')
        for i, image in enumerate(samples,3):
            ev("i=>FarmMall.use({id:'display-'+i,store:'spencer',display:i})",i)
            assert ev("modal.querySelector('canvas').toDataURL()") != image
            ev('closeModal()')
    ev('FarmLife.start({profile:originalShopper})')
    assert ev('shelfImage()') == adult_room
    walk('portal','exit','food-spencer')
    assert abs(ev('FarmGame.inspect().player.x') - 41) < 3
    walk('portal','exit','food-atrium')
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Spencer’s six novelties, purchase, curtain, six displays, age checks and exits')
