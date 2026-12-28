"""On three. Play through the lift offline from a fresh family game."""
from pathlib import Path
from ways import reveal
from playwright.sync_api import sync_playwright
import importlib.util
import os

spec = importlib.util.spec_from_file_location('farm', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)

# Actual legal moves, including the long way via each penny.
routes = [
    '000111111222',
    '011133522111015',
    '1122223011142711',
    '01102224111116000',
    '00222111804001117',
    '100011811718222014',
    '0751111911227001',
    '112211112050911040',
    '0111125261401',
    '100106111178221100',
    '222110002224117800114',
    '22014190011112221',
    '071362224162611110001',
    '22115812160306811111122604',
    '0005811225111002217225',
    '00111422228914113935000171401',
    '01152216134004117',
    '713221211101001042212',
    '072222001112611120100',
    '214111100573300111122',
    '1111213600001715225312',
    '112200111160083182241',
    '2262090001115211222001114',
    '02111830000612213322121111117',
]
chairs = ["33011", "0011266", "1775603357", "1111227657744", "06351111723500022"]


def run(browser):
    p, errors = farm.household(browser, 11, 6)
    p.context.set_offline(True)
    p.set_default_timeout(5500)

    def state():
        return p.evaluate("FarmLife.get('upstairsPiano',{})")

    def area():
        return farm.data(p)['area']

    def body():
        return p.locator('#modal').inner_text()

    def pause(ms=100):
        p.clock.run_for(ms)
        assert not errors, errors
        if p.locator('#modal[open] .lf').count():
            assert p.locator('#modal .little-life').evaluate(
                'el=>el.scrollWidth<=el.clientWidth+2'), body()
            assert 'undefined' not in body(), body()

    def open_page(key):
        p.evaluate('k=>FarmLife.open(k)', key)
        pause()

    def close():
        p.evaluate('closeModal()')
        pause()

    def tap(selector, x=.5, y=.5):
        el = p.locator(selector)
        assert el.count() == 1, (selector, area(), body() if p.evaluate('modal.open') else '')
        reveal(p, el)
        el.evaluate('e=>e.scrollIntoView({block:"center",behavior:"instant"})')
        box = el.bounding_box()
        p.touchscreen.tap(box['x'] + box['width'] * x, box['y'] + box['height'] * y)
        pause()

    def choose(*ids):
        for key in ids:
            tap(f'#modal [data-choice="{key}"]')

    def arrive(expected):
        for _ in range(56):
            if p.evaluate('modal.open'):
                assert area() == expected, (area(), expected, body())
                return
            pause(500)
        raise AssertionError((expected, area(), farm.data(p)['near'], errors))

    def screenshot(name):
        if os.environ.get('LIFT_SHOTS'):
            p.screenshot(path='/tmp/on-three-' + name + '.png')

    def roll(i):
        p.evaluate("""([index,path])=>{
          const has=k=>document.querySelector('#modal [data-choice="'+k+'"]');
          const click=k=>{
            if(!has(k))throw Error('No '+k+' on rail '+index+' · '+modal.innerText);
            has(k).click();
          };
          for(const n of path){
            if(has('penny'))click('penny');
            click('do'+n);
          }
          click('down');
          if(!(FarmLift.read().coins&(1<<index)))throw Error('Missed penny on '+index);
        }""", [i, routes[i]])
        pause()

    open_page('neighbor-music')
    farm.walk(p, 'portal', 'service', 'lift-yard', 20000)
    farm.walk(p, 'portal', 'exit', 'neighbor-music', 20000)
    open_page('phone')
    tap('button[data-app=map]')
    choose('lift')
    assert 'Luna' in body()
    close()
    # The brass pass permits all visits before the first wheel moves.
    open_page('on-three')
    screenshot('start')
    choose('pass')
    tap('#modal .lf-touch', .32, 67/170)
    choose('side0')
    assert area() == 'lift-10', area()
    farm.walk(p, 'portal', 'other', 'lift-11')
    farm.walk(p, 'portal', 'seam', 'lift-seam5')
    farm.walk(p, 'look', 'rail', 'modal')
    choose('rail', 'show', 'skip', 'down', 'both', 'stay1')
    assert state()['seams']['5'] == 1 and not state().get('begun')
    choose('room')
    screenshot('seam')
    farm.walk(p, 'portal', 'exit', 'lift-10')
    farm.walk(p, 'portal', 'exit', 'lift-car')
    screenshot('well')
    farm.walk(p, 'portal', 'landing16', 'lift-flat', 40000)
    farm.walk(p, 'look', 'piano', 'modal')
    choose('place', 'wall2', 'try', 'back', 'keys', 'key2', 'key5', 'rest', 'key7')
    assert state()['phrase'] == '25.7' and not state().get('moved')
    tap('#modal .lf-touch', 19/248, 23/148)
    tap('#modal .lf-touch', 24/248, 99/148)
    assert state()['phrase'] == '05.7'
    choose('undo', 'play', 'stop')
    assert state()['phrase'] == '25.7'
    close()
    open_page('on-three')
    choose('move', 'bring1', 'red')
    arrive('lift-yard')
    choose('roll')
    screenshot('rail')
    tap('#modal .lf-touch', 62/268, 89/182)
    assert state()['rolls']['s0']['line'] == '0'
    choose('undo', 'suggest')
    assert p.locator('#modal .lf-hint').count() == 1
    tap('#modal .lf-hint')
    saved = state()
    p.reload()
    pause(460)
    assert state() == saved and p.evaluate('FarmYears.age()') == 3
    p.set_viewport_size({'width': 320, 'height': 568})
    open_page('on-three')
    choose('move', 'roll', 'reset', 'doors', 'pads', 'pad4', 'doors')
    for f in range(8):
        if f:
            choose('doors', 'pads', 'pad4', 'doors')
        choose('meet0', 'minute1', 'other', 'minute0', 'signal', 'doors', 'between')
        assert p.evaluate('f=>FarmLift.offhand(f)', f) == 3
        farm.walk(p, 'look', 'rail', 'modal')
        choose('rail')
        roll(16+f)
        choose('both')
        if f != 5:
            choose('stay0')
        choose('move', 'roll')
        roll(2*f)
        choose('roll')
        roll(2*f+1)
        choose('ride' + str(2*f+f%2))
        if f == 0:
            choose('winch', 'steps', 'up', 'up', 'up', 'up', 'up', 'brake')
            screenshot('first-window')
            choose('one', 'more', 'orla', 'window1', 'two', 'more', 'finish')
        choose('arrive')
        arrive('lift-flat' if f == 7 else 'lift-' + str(2*f+2))
        assert state()['step'] == 2*f+2 and state()['floor'] == f+1
    assert state()['coins'] == (1<<24)-1 and state()['extras'] == 255
    assert p.evaluate('FarmLift.summary().minutes===16 && FarmLift.summary().visitors===8')
    assert p.evaluate('FarmYears.age()===3')
    choose('place', 'wall0', 'try', 'here', 'ask', 'kitchen')
    for i in range(4):
        choose('counter' + str(i%3))
    saved = state()
    screenshot('kitchen')
    p.reload()
    pause(430)
    assert state() == saved and state()['kitchen'] == '0120'
    open_page('on-three')
    choose('move', 'kitchen', 'counter1', 'counter2', 'counter0', 'counter1', 'sit0', 'serve')
    assert p.evaluate('FarmLift.summary().finished')
    screenshot('after')
    choose('details', 'item0', 'next', 'flat', 'keys', 'key4', 'duet')
    pause(1100)
    choose('music', 'song-trip')
    pause(920)
    screenshot('piano')
    choose('back', 'song-pennies', 'back', 'back', 'back', 'chairs', 'crossing0')
    screenshot('chairs')
    for i, path in enumerate(chairs):
        p.evaluate("""path=>{
          for(const ch of path)document.querySelector('#modal [data-choice=crank'+ch+']').click();
        }""", path)
        pause()
        choose('down', 'next')
        assert state()['chairs']['best'][str(i)] == len(path)
    choose('seat1')
    assert state()['chairs']['seat'] == 1
    close()

    # Every bell, including the windows above the final landing.
    p.set_viewport_size({'width': 812, 'height': 375})
    p.emulate_media(reduced_motion='reduce')
    p.evaluate("""()=>{
      const choose=k=>document.querySelector('#modal [data-choice="'+k+'"]').click();
      for(let f=0;f<8;f++){
        FarmLife.open('lift-rides');
        choose('winch'+f);
        choose('orla');
        for(let i=0;i<3;i++){
          choose('window'+i);
          choose(i===0?'one':'two');
          choose('orla');
        }
      }
    }""")
    pause()
    assert all(v['seen'] == 7 for v in state()['runs'].values())
    assert p.evaluate('FarmLift.summary().rides===8 && FarmLiftWinch.tune().every(Number.isInteger)')
    choose('rides', 'winch0', 'ride', 'up', 'up')
    pause(980)
    choose('brake')
    pause(550)
    assert p.locator('#modal [data-choice=one]').count() == 1, body()
    choose('two', 'more', 'finish', 'back', 'rides')
    saved = state()
    assert p.evaluate('JSON.stringify(FarmLift.read()).length < 1900')
    p.reload()
    pause(410)
    assert state() == saved and not errors, errors
    p.close()

    # The assisted route has no other stories or prior save to borrow from.
    p, errors = farm.household(browser, 3, 42)
    p.context.set_offline(True)
    p.emulate_media(reduced_motion='reduce')
    open_page('on-three')
    assert state() == {}
    choose('move', 'bring0', 'red')
    arrive('lift-yard')
    choose('roll', 'via', 'show', 'down', 'roll', 'show', 'down', 'ride1', 'arrive')
    arrive('lift-2')
    assert state()['step'] == 2 and state()['coins'] & 1
    assert state()['riders']['0'] == 1 and not errors, errors
    close()
    open_page('lift-14')
    farm.walk(p, 'look', 'chairs', 'modal')
    choose('crossing0', 'auto', 'down')
    assert state()['chairs']['best']['0'] == 5
    close()
    open_page('lift-3')
    farm.walk(p, 'look', 'pass', 'modal')
    choose('rail', 'test2', 'show', 'down')
    assert state()['step'] == 2 and not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS On three, 24 rails, eight lifts, five paired puzzles and lunch next door.')
