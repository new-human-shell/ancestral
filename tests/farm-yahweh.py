"""The nested phone, two clocks, and the local-only device boundary."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 12, 0, day=28)
    p.context.set_offline(True)
    p.set_default_timeout(3000)
    ev = p.evaluate

    def tick(ms=90):
        p.clock.run_for(ms)
        assert not errors, errors
        assert ev("!modal.open||modal.scrollWidth<=modal.clientWidth+1")

    def tap(key):
        p.locator(f'[data-yh="{key}"]').tap()
        tick()

    def text():
        return p.locator('#modal').inner_text()

    def fill(name, value):
        p.locator(f'#modal [name={name}]').fill(str(value))

    def device(key):
        return ev("k=>JSON.parse(localStorage.getItem(FarmLife.keyFor(FarmLife.profile)+'.device-'+k))", key)

    # The device adapter is replaced before any real-world action.
    ev("""()=>{
        window.actions=[];window.sounds=[];
        window.FarmPhysical={
          health:async()=>{actions.push('health');return {day:'2026-12-28',steps:4567,
            sleepMinutes:432,sleepEstimatedIncomplete:true};},
          files:async()=>{actions.push('files');return {name:'idea.txt',size:23,type:'text/plain',
            text:'<i>Do not upload me.</i>'};},
          weather:async q=>{actions.push(q);return {lat:50,lon:34,temp:-1,name:q.place||'Testville',
            high:6,low:-4,code:71,wind:14};},
          alarm:async(m,label)=>{actions.push([m,label]);return {message:'Opening alarm controls'};}
        };
        FarmDevices.sound=notes=>sounds.push(notes);
        FarmWeather.cloud=()=> 'food-downtown';
        FarmYahweh.step(36,FarmDay.time());
        const start=Date.UTC(2026,11,27,23)/60000;
        FarmYahweh.sleep(start,start+480);
        FarmYahweh.sleep(start+10,start+480);
        FarmLife.open('phone');
    }""")
    p.locator('[data-shortcut=yahweh]').tap()
    tick()
    assert p.locator('.yh-grid button').all_inner_texts() == ['Alarm', 'Files', 'Health', 'Weather']
    tap('health')
    assert '3 steps' in text()
    tap('2026-12-27')
    assert '0 steps' in text()
    tap('sleep')
    assert 'a big dark terror' in text() and '8 h 0 min' in text()
    assert '23:00' in text() and '07:00' in text()
    tap('real')
    assert not ev('actions.length')
    tap('read')
    assert 'incomplete' in text() and '7 h 12 min' in text() and device('health') is None
    tap('discard')
    assert device('health') is None
    tap('read')
    tap('keep')
    assert device('health')[0]['steps'] == 4567 and 'incomplete' in text()
    tap('manual')
    fill('sleep', 423)
    tap('save')
    assert '7 h 3 min' in text() and 'incomplete' not in text()
    assert device('health')[0]['steps'] == 4567
    ev("void (FarmPhysical.health=async()=>({steps:null,sleepMinutes:null}))")
    tap('read')
    assert 'Steps unavailable' in text() and 'Sleep unavailable' in text()
    assert not p.locator('[data-yh=keep]').count()
    tap('discard')
    ev("void (FarmPhysical.health=async()=>{throw Error('No device readings')})")
    tap('read')
    assert 'No device readings' in text()
    assert '4567' not in ev("JSON.stringify(FarmLife.copy())")
    tap('clear')
    tap('confirm')
    assert device('health') == []
    tap('home')

    tap('weather')
    assert p.locator('[data-yh^=city-]').count() == ev('FarmTowns.all.length')
    assert 'A big dark cloud' in p.locator('.yh-good').inner_text()
    tap('city-london')
    assert p.locator('.yh-title').inner_text() == 'London'
    assert 'A big dark cloud' not in p.locator('.yh-good').inner_text()
    tap('unit')
    assert '°C' in text() and 'km/h' in text()
    tap('real')
    assert ev('actions') == ['health', 'health']
    tap('here')
    assert ev('actions.at(-1)') == {'here': True}
    assert '-1°C' in text() and 'Snow' in text()
    assert not p.locator('[data-yh=keep]').count() and device('places') is None
    fill('place', 'Smalltown')
    tap('lookup')
    assert ev('actions.at(-1)') == {'place': 'Smalltown'} and device('places') is None
    tap('keep')
    assert device('places')[0]['name'] == 'Smalltown'
    assert 'Smalltown' not in ev("JSON.stringify(FarmLife.copy())")
    tap('saved')
    tap('refresh')
    assert ev('actions.at(-1)') == {'lat': 50, 'lon': 34, 'name': 'Smalltown'}
    assert p.locator('.yh-title').first.inner_text() == 'Smalltown'
    tap('remove')
    assert device('places') == []
    tap('undo')
    assert device('places')[0]['name'] == 'Smalltown'
    tap('home')

    tap('files')
    tap('/desk')
    tap('folder')
    fill('name', 'trip')
    tap('save')
    tap('/desk/trip')
    tap('set-at')
    tap('file')
    fill('name', 'list.txt')
    p.locator('#modal textarea').fill('Remember the umbrellas')
    tap('save')
    assert ev("FarmDesk.handset().docs['/desk/trip/list.txt']") == 'Remember the umbrellas'
    tap('root')
    tap('go-at')
    tap('/desk/trip/list.txt')
    assert p.locator('#modal textarea').input_value() == 'Remember the umbrellas'
    p.locator('#modal textarea').fill('Remember the scarves')
    tap('save')
    assert ev("FarmLife.get('desk').revisions['/desk/trip/list.txt'][0]") == 'Remember the umbrellas'
    tap('real')
    tap('pick')
    assert '<i>Do not upload me.</i>' in text() and not p.locator('.yh-pane i').count()
    assert 'Do not upload' not in ev("JSON.stringify(localStorage)")
    tap('home')

    tap('alarm')
    fill('hour', 12)
    fill('minute', 1)
    assert p.locator('.yh-big sub').all_text_contents() == ['12']
    assert '12:01' in text()
    fill('minute', 3)
    fill('label', 'Check lunch')
    tap('set')
    assert ev("FarmLife.get('yhwhAlarms')[0].at") == 723
    tap('switch0')
    assert not ev("FarmLife.get('yhwhAlarms')[0].on")
    tap('switch0')
    tap('real')
    fill('hour', 5)
    fill('minute', 17)
    fill('label', 'Watch sunrise')
    assert p.locator('.yh-big sub').all_text_contents() == ['5', '17']
    assert '05:17' in text() and ev('actions.at(-1)') == 'files'
    tap('set')
    assert ev('actions.at(-1)') == [317, 'Watch sunrise']
    assert 'Opening alarm controls' in text()
    assert len(ev("FarmLife.get('yhwhAlarms')")) == 1
    ev("closeModal()")
    def move_clock(n):
        farm['preview'](p, n)
        tick(1100)
    move_clock(723)
    assert 'Check lunch' in text() and ev('sounds.length') == 1
    assert p.locator('.yh-big sub').all_text_contents() == ['12', '3']
    tap('snooze')
    move_clock(732)
    assert not ev('modal.open')
    move_clock(733)
    assert 'Check lunch' in text() and ev('sounds.length') == 2
    tap('dismiss')
    move_clock(733)
    assert not ev('modal.open')
    p.set_viewport_size({'width': 320, 'height': 568})
    ev('FarmYahweh.open()')
    tap('alarm')
    tap('edit0')
    tap('remove')
    assert not ev("FarmLife.get('yhwhAlarms').length")
    tap('undo')
    assert ev("FarmLife.get('yhwhAlarms')[0].label") == 'Check lunch'
    tap('home')
    for app in ('files', 'health', 'weather'):
        tap(app)
        tap('real')
        tap('home')
    tap('phone')
    ev("FarmLife.set('age',28); FarmLife.open('phone')")
    assert not p.locator('[data-shortcut=yahweh]').count()
    ev("FarmLife.set('age',3)")
    for name in ('Mei', 'Ramya', 'Luna', 'Mark'):
        ev("name=>{FarmLife.start({profile:{id:name,name}});FarmLife.open('phone');}", name)
        assert bool(p.locator('[data-shortcut=yahweh]').count()) == (name in ('Mei', 'Ramya'))
        if name in ('Mei', 'Ramya'):
            ev("FarmYahweh.open()")
            tap('health')
            assert '0 steps' in text() and device('health') is None
    assert not errors, errors
    p.close()


def overnight(browser):
    # Exercise actual footfalls and a skipped night on the ordinary house clock.
    p, errors = farm['household'](browser, 20, 29, day=7)
    p.context.set_offline(True)
    farm['walk'](p, 'door', 'home', 'rabbit')
    farm['walk'](p, 'bed', 'king', 'bed')
    before = p.evaluate("FarmLife.get('yhwhActivity').walk['2026-12-07']")
    assert before > 12
    p.evaluate("FarmLife.set('yhwhAlarms',[{on:true,at:422,label:'Breakfast'}])")
    p.clock.fast_forward(600000)
    p.clock.run_for(1200)
    p.clock.fast_forward(10 * 60 * 60000)
    p.clock.run_for(1200)
    session, = p.evaluate("FarmLife.get('yhwhActivity').nights")
    assert session[1] - session[0] == 610
    assert p.evaluate("FarmLife.get('yhwhActivity').walk['2026-12-07']") == before
    p.clock.fast_forward(24 * 60000)
    p.clock.run_for(1200)
    assert 'Breakfast' in p.locator('#modal').inner_text()
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None) as browser:
            run(browser)
            overnight(browser)
    print('PASS Yahweh phone, health, game & device alarms, weather, shared files and private readings')
