"""Halfway Grocery. No network, account, camera or real-world time requirements."""
from pathlib import Path
from ways import reveal
from playwright.sync_api import sync_playwright
import importlib.util
import os

spec = importlib.util.spec_from_file_location('farm', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)

# Play the puzzles via the actual choices. There is deliberately no
# path that writes a completed shift, solved object or return to the save.
moves = [
    ["fold0", "fold2", "fold1"],
    ["swap0", "swap2", "swap1"],
    ["beat0", "beat3", "beat6"],
    ["knob0", "knob0", "knob1", "knob2"],
    ["pan0", "pan0", "pan3", "pan3"],
    ["swap1", "swap0", "swap2"],
    ["stop1", "stop2", "stop5", "stop8"],
    ["fold3", "fold0", "fold2"],
    ["flip0", "flip2"],
    ["swap0", "swap1"],
    ["beat0", "beat4", "beat5"],
    ["knob0", "knob1", "knob1", "knob2"],
    ["pan1", "pan2", "pan2", "pan2"],
    ["swap0", "swap1", "swap0", "swap2", "swap1"],
    ["flip0", "flip1", "flip2"],
    ["stop1", "stop4", "stop3", "stop6", "stop7", "stop8"],
    ["knob0", "knob0", "knob1", "knob1", "knob1", "knob2", "knob2"],
    ["swap0", "swap1", "swap2", "swap1"],
    ["pan0", "pan0", "pan0", "pan1", "pan1"],
    ["swap1", "swap0", "swap2", "swap1", "swap3", "swap2", "swap1"],
    ["beat1", "beat3", "beat6", "beat7"],
    ["stop4", "stop0", "stop1", "stop2", "stop3", "stop7", "stop6", "stop10"],
    ["fold1", "fold2", "fold0", "fold3"],
    ["flip0", "flip1", "flip2", "flip3"],
]
runs = ['10123212', '21210012', '12321101', '11012232',
        '21001123', '12332210', '11011232', '21232101']


def run(browser):
    p, errors = farm.household(browser, 20, 0)
    p.context.set_offline(True)
    p.set_default_timeout(4500)

    def state():
        return p.evaluate('FarmMidnight.read()')

    def area():
        return farm.data(p)['area']

    def body():
        return p.locator('#modal').inner_text()

    def shot(name):
        if os.environ.get('MIDNIGHT_SHOTS'):
            p.screenshot(path='/tmp/halfway-' + name + '.png')

    def pause(ms=120):
        p.clock.run_for(ms)
        assert not errors, errors
        if p.locator('#modal[open] .md-page').count():
            assert p.locator('#modal .little-life').evaluate(
                'el=>el.scrollWidth<=el.clientWidth+2'), body()
            assert 'undefined' not in body(), body()

    def tap(selector, x=.5, y=.5):
        el = p.locator(selector)
        assert el.count() == 1, (selector, area(), body() if p.evaluate('modal.open') else '')
        reveal(p, el)
        el.evaluate('e=>e.scrollIntoView({block:"center",behavior:"instant"})')
        r = el.bounding_box()
        p.touchscreen.tap(r['x'] + r['width'] * x, r['y'] + r['height'] * y)
        pause()

    def choose(*ids):
        for key in ids:
            tap(f'#modal [data-choice="{key}"]')

    def arrive(expected):
        for _ in range(50):
            if p.evaluate('modal.open'):
                assert area() == expected, (area(), expected, body())
                return
            pause(500)
        raise AssertionError((expected, area(), farm.data(p)['near'], errors))

    def open_page(key):
        p.evaluate('key=>FarmLife.open(key)', key)
        pause()

    def close():
        p.evaluate('closeModal()')
        pause()

    # Enter on foot, walk the other way out, double back and buy something
    # at the window. A walk-in can play without ever taking a shift.
    open_page('call-street')
    farm.walk(p, 'portal', 'halfway', 'midnight-crossing', 24000)
    shot('front')
    farm.walk(p, 'portal', 'station', 'row-square', 24000)
    farm.walk(p, 'portal', 'halfway', 'midnight-crossing', 24000)
    farm.walk(p, 'look', 'window', 'modal', 24000)
    current = p.evaluate('FarmMidnightTill.hour()')
    order = p.evaluate('FarmMidnightNights.windowOrders[FarmMidnightTill.hour()][1]')
    for i in order:
        tap('#modal .md-touch', (i // 2 + .5) / 4, (i % 2 + .5) / 2)
    assert state()['visits'] == 1 << current and not state().get('job')
    close()
    farm.walk(p, 'look', 'sign', 'modal', 24000)
    choose('start', 'pin', 'dock')
    arrive('midnight-dock')
    choose('bin0')
    assert state()['job']['load'] == 0
    choose('bin3', 'bin0', 'bin1', 'till')
    arrive('midnight-market')
    assert 'jing lin' in body().lower() and 'quiet tape' in body().lower()
    shot('tape')
    choose('walk')
    arrive('midnight-market')
    choose('item7', 'walk')
    arrive('midnight-market')
    choose('item6', 'walk')
    arrive('midnight-market')
    choose('coins', 'coin100')
    assert state()['job']['cash'] == []
    choose('coin25', 'coin25', 'counter', 'work')
    choose('fold3', 'fold0', 'fold1', 'hint', 'again')
    tap('#modal .md-touch', .19, .45)
    assert state()['job']['steps'] == [[0]]
    choose('counter', 'work', 'guide', 'pause')
    assert not state()['on'] and state()['job']['steps'] == [[0]]
    saved = state()
    p.reload()
    pause(450)
    assert state() == saved and p.evaluate('FarmYears.age()') == 3
    open_page('halfway')
    choose('start')
    arrive('midnight-market')
    choose('fold2', 'fold1', 'finish', 'give0', 'slip', 'orange')
    shot('doctor')
    choose('frame', 'frame', 'slip', 'try', *moves[0], 'finish', 'guide', 'resume')
    choose('pick', 'item7')
    assert not state()['job']['bag']
    choose('item0', 'item2', 'item3', 'work', *moves[1], 'finish', 'give1', 'next', 'walk')
    arrive('midnight-porch')
    shot('slope')
    choose('glide')
    pause(2600)
    choose('pause')
    assert 0 < len(state()['run']['lane']) < 8
    while state()['run']['lane']:
        choose('undo')
    choose('hint')
    for lane in runs[0]:
        choose('lane' + lane)
    assert state()['best']['0'] == 3 and state()['job']['bin']
    choose('counter', 'sign', 'favor', 'take', 'carry')
    arrive('jing-landing')
    choose('put0', 'camera', 'crank', 'clip-next', 'clip-next', 'hold', 'desk')
    assert state()['done']['0'] == 0 and state()['film']['frames']['0'] == 2
    close()

    # Every later evening, all three variants of all eight small tasks.
    # The assisted path is a separate regression check below.
    p.set_viewport_size({'width': 320, 'height': 568})
    open_page('midnight-market')
    for night in range(1, 12):
        p.evaluate("""({night,moves})=>{
          const choose=k=>{
            const b=document.querySelector('#modal [data-choice="'+k+'"]');
            if(!b)throw Error('Missing '+k+' at night '+night+' '+modal.innerText);
            b.click();
          };
          FarmLife.open('halfway');
          for(const k of ['start','pin','restock'])choose(k);
          for(const i of [2*night,2*night+1]){
            const q=FarmMidnightNights.guests[i];
            choose('pick');
            for(const k of q.want)choose('item'+k);
            choose('work');
            for(const k of moves[i])choose(k);
            if(!FarmMidnight.job().solved)throw Error('Unsolved '+i);
            for(const k of ['finish','give'+(i%2),'next'])choose(k);
          }
          choose('sign');
        }""", {'night': night, 'moves': moves})
        pause()
        assert state()['n'] == night + 1 and not state().get('job')
    assert state()['last'] and 'ear' in body() and 'Mavis' in body()
    assert len(state()['answers']) == 24 and p.evaluate('FarmYears.age()') == 3
    shot('tape-again')
    choose('wait', 'parcel')
    for i in range(1, 8):
        choose('pack' + str(i), 'take', 'carry')
        arrive(p.evaluate('i=>FarmMidnightNights.parcels[i][0]', i))
        choose('put' + str(i % 2), 'camera', 'crank')
        tap('#modal .md-touch', .81, .55)
        choose('hold', 'desk', 'shelf')
    assert len(state()['done']) == 8
    p.set_viewport_size({'width': 812, 'height': 375})
    p.emulate_media(reduced_motion='reduce')
    pause(240)
    choose('reel', 'cut3', 'front', 'clip-right', 'clip-left', 'trim',
           'clip-prev', 'hold', 'desk')
    assert state()['film']['order'][0] == 3
    shot('strip')
    choose('project', 'run')
    pause(8100)
    choose('pause', 'prev', 'wall', 'shadow2', 'alley')
    pause(450)
    assert area() == 'midnight-porch' and state()['film']['on']
    shot('wall')
    farm.walk(p, 'look', 'chair', 'modal', 24000)
    choose('project', 'desk', 'wall')
    assert not state()['film']['on']
    close()
    p.set_viewport_size({'width': 390, 'height': 844})
    p.evaluate("""runs=>{
      const choose=k=>document.querySelector('#modal [data-choice="'+k+'"]').click();
      for(let i=0;i<8;i++){
        FarmLife.open('halfway-window');
        choose('slots');choose('hour'+i);
        for(const k of FarmMidnightNights.windowOrders[i][1])choose('item'+k);
        FarmMidnightAlley.start(i);
        for(const lane of runs[i])choose('lane'+lane);
      }
    }""", runs)
    pause()
    choose('radio', 'mix4', 'one')
    saved = state()
    assert saved['visits'] == 255 and list(saved['best'].values()) == [3] * 8
    assert p.evaluate('JSON.stringify(FarmMidnight.read()).length<1800')
    p.reload()
    pause(400)
    assert state() == saved
    assert p.evaluate('FarmMidnight.summary().favors===8 && FarmMidnight.summary().film===8')
    assert not errors, errors
    p.close()

    # A fresh save has its own book. An impossible intermediate fold
    # does not prevent asking Nita to do a task with you.
    p, errors = farm.household(browser, 4, 9)
    p.context.set_offline(True)
    open_page('midnight-market')
    assert not state().get('job') and p.evaluate('FarmMidnight.summary().shifts') == 0
    open_page('halfway')
    choose('start', 'pin', 'cases', 'bin3', 'bin0', 'bin1', 'order',
           'pick', 'item6', 'item7', 'work', 'fold1', 'together', 'finish', 'give1')
    assert state()['answers'] == [1] and not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS Halfway Grocery, twelve shifts, eight deliveries, the bin run and a minute of film.')

