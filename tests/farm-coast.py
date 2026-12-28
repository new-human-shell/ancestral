"""Four separate coast trips, saved steering, each detour and the years after."""
import importlib.util
import os
from pathlib import Path
from ways import reveal
from playwright.sync_api import sync_playwright


def module(name):
    path = Path(__file__).with_name(name + '.py')
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


farm = module('farm-day')
elsewhere = module('farm-elsewhere')
stops = 'turnout grove station breakfast library laundry sky porch'.split()
areas = ['coast-' + name for name in stops + ['flat', 'pools']]


def run(browser):
    p, errors = farm.household(browser, 15, 30)
    p.context.set_offline(True)
    p.set_viewport_size({'width': 340, 'height': 720})
    p.emulate_media(reduced_motion='reduce')
    p.set_default_timeout(3500)
    elsewhere.AREAS = list(elsewhere.AREAS) + areas
    elsewhere.check_maps(p)

    def page(key, ms=90):
        p.clock.run_for(ms)
        assert not errors, (key, errors)
        assert p.evaluate("!modal.open || modal.scrollWidth<=modal.clientWidth+1"), ('overflow', key)

    def press(*keys):
        p.evaluate("""keys=>{for(const key of keys){
          const b=modal.querySelector('[data-away="'+key+'"]');
          if(!b)throw Error(key+' '+modal.innerText);
          b.click();
        }}""", list(keys))
        page(keys)

    def body():
        return p.locator('#modal-content').inner_text()

    def trip():
        return p.evaluate('FarmCoast.current()')

    def state():
        return p.evaluate('FarmCoast.get()')

    def walk(key, kind='look', expected='modal'):
        farm.walk(p, kind, key, expected, 32000)
        page(key)

    def tap(key):
        reveal(p, p.locator(f'[data-away="{key}"]'))
        p.locator(f'[data-away="{key}"]').tap()
        page(key)

    def snapshot(key):
        folder = os.environ.get('COAST_SHOTS')
        if folder:
            p.screenshot(path=folder+'/ca-'+key+'.png')

    def enter():
        p.evaluate("FarmLife.open('coast-drive')")
        page('enter')

    def reload():
        p.reload()
        page('reload', 320)
        enter()

    def close():
        farm.click(p, '#modal .close')

    # All props and all actors are safe to access even before the first drive.
    failures = p.evaluate("""ids=>{
      const out=[];
      for(const id of ids){
        const t=FarmDay.time(),m=FarmElsewhere.make(id,t);
        for(const q of m.targets.filter(q=>q.kind==='look')){
          FarmElsewhere.use(q,t);
          if(!modal.open||!modal.innerText||modal.innerText.includes('undefined'))out.push([id,q.id]);
          closeModal();
        }
        for(const person of FarmElsewhere.locals(id,t)){
          FarmElsewhere.talk({person},t);
          if(!modal.open||!modal.innerText)out.push([id,person.name]);
          closeModal();
        }
      }
      return out;
    }""", areas)
    assert not failures and not errors, (failures, errors)

    # Manual steering, one missed envelope, keyboard and touch, pause,
    # a closed modal and an offline browser restart.
    enter()
    tap('drive')
    assert 'Center' in body()
    p.keyboard.press('ArrowRight')
    page('steering', 4610)
    snapshot('road')
    p.keyboard.press('p')
    paused = trip()
    assert paused['dist'] > 42 and paused['lane'] == 1 and paused['mask'] == 0, paused
    page('paused', 600)
    assert trip()['dist'] == paused['dist']
    tap('station')
    assert state()['radio'] == 1
    p.set_viewport_size({'width': 700, 'height': 340})
    tap('left')
    tap('pause')
    page('second envelope', 5550)
    tap('stop')
    saved = trip()
    assert saved['mask'] == saved['manual'] == 2, saved
    snapshot('halt')
    close()
    page('away', 1800)
    assert trip() == saved
    reload()
    assert trip() == saved and state()['radio'] == 1
    press('ride')
    page('autopilot', 890)
    snapshot('wide')
    assert trip()['target'] == -1
    press('skip')
    assert trip()['mode'] == 'parked' and trip()['marks'] == [30], trip()
    p.set_viewport_size({'width': 340, 'height': 720})
    press('mail')
    assert '···' in body() and 'quarter' in body()
    press('exit')
    assert farm.data(p)['area'] == 'coast-turnout'
    walk('blue')
    press('dial-4', 'dial-6', 'dial-3')
    assert 'wrong number' in body()
    press('dial-6', 'dial-3', 'dial-4', 'post')
    assert '···' not in body() and 'driver’s manual' in body()
    press('wheel')
    assert trip()['stamps'] == [0]

    def stop(key, target):
        press('go', 'skip', 'exit')
        assert farm.data(p)['area'] == 'coast-'+key
        snapshot('map-'+key)
        walk(target)
        snapshot('game-'+key)

    stop('grove', 'fruit')
    press('fruit-7', 'fruit-7', 'fruit-7')
    assert 'counter' in body()
    press('empty', 'fruit-2', 'fruit-3', 'fruit-5', 'wrap', 'wheel')
    stop('station', 'clock')
    press('rail-1')
    assert 'earlier times' in body()
    press('rail-3', 'rail-0', 'rail-2', 'rail-1', 'wheel')
    stop('breakfast', 'table')
    assert '我到了' in body()
    press('choose-0')
    assert 'early' in body()
    press('choose-1', 'reply-1')
    snapshot('coffee')
    press('booth')
    walk('flat', 'portal', 'coast-flat')
    walk('fern')
    assert trip()['place'] == 'flat'
    press('walk')
    walk('exit', 'portal', 'coast-breakfast')
    walk('pools', 'portal', 'coast-pools')
    walk('past:coast-mei', 'person')
    assert trip()['day'] == ['flat', 'pools']
    press('walk')
    walk('wheel')
    stop('library', 'shelves')
    press('book-1')
    assert 'disagree' in body()
    press('book-0', 'book-2', 'book-3', 'book-1', 'wheel')
    stop('laundry', 'socks')
    press('sock-0', 'sock-1')
    assert 'different people' in body()
    press('sock-0', 'sock-4', 'sock-1', 'sock-5', 'sock-2', 'sock-3', 'pair', 'wheel')
    stop('sky', 'stars')
    press('hint')
    assert 'Start at 2' in body()
    press('star-0', 'undo')
    press(*['star-'+str(i) for i in [1, 0, 2, 3, 1, 2, 4, 5, 1, 4, 3]])
    assert '10 / 10' in body()
    snapshot('teapot')
    press('pour', 'wheel')
    stop('porch', 'keys')
    press('pin-0', 'pin-0', 'pin-1', 'pin-2', 'pin-2', 'unlock')
    assert trip()['stamps'] == list(range(8)), trip()
    press('tape', 'play-1', 'play-2')
    snapshot('cassette')
    assert state()['played'] == 7
    press('wheel', 'key')
    assert 'sand' in body() and trip()['mode'] == 'home'
    press('index', 'word')
    assert 'tiny animal' in body()
    press('wheel')

    # Three further weekends have different, independently saved margins.
    for week, choice in enumerate([1, 0, 2], 1):
        press('next', 'ride', 'skip')
        assert trip()['week'] == week
        for _ in range(3):
            press('go', 'skip')
        press('meet', f'choose-{choice}', 'reply-2')
        assert trip()['word'] == ['一起', '我在听。', '回家'][week-1]
        for _ in range(4):
            press('go', 'skip')
        press('key')
        snapshot('end-'+str(week))
    assert len(state()['trips']) == 4
    # Earlier postmarks, replays, age 28 and the old glove box.
    press('index', 'earlier', 'earlier', 'hour-0', 'exit')
    assert p.evaluate('FarmCoast.readTrip().week') == 1
    walk('blue')
    press('dial-6', 'dial-3', 'dial-4', 'wheel')
    assert 0 in state()['trips'][1]['stamps'] and 0 not in trip()['stamps']
    press('again', 'leg-0')
    assert trip()['practice']
    press('pilot', 'skip')
    assert 'practice' not in state() and state()['trips'][0]['marks'][0] == 31
    press('wheel')
    close()
    p.evaluate("FarmLife.set('age',28)")
    reload()
    assert 'Luna' in body()
    press('turn', 'call-2')
    snapshot('luna')
    assert state()['message'] == 2 and not errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        run(browser)
        browser.close()
    print('Four weekends, ten maps, manual driving, radio, eight stamps and a cassette passed.')
