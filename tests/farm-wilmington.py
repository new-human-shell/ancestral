"""Holiday visitors and every stair and door at Susie and Mark's house."""
import importlib.util
import os
from datetime import datetime, timezone
from pathlib import Path
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('farm_day', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p, errors = farm.household(browser, 23, 40, vacation=True)
    # Play this evening on Wilmington's clock, independent of the UTC fixture.
    farm.preview(p, 23*60+40)
    assert p.evaluate("FarmTowns.vacation(FarmDay.time())")
    assert not any(d['id'] == 'kin:susie' for d in farm.data(p)['doors'])

    def travel(key, expected):
        farm.walk(p, 'portal', key, expected, 20000)
        assert not errors, errors

    def inspect(key):
        farm.walk(p, 'look', key, 'modal', 22000)
        assert not errors, errors
        p.evaluate('closeModal()')
        p.clock.run_for(150)

    def sleeping(*names):
        people = farm.actors(p)
        assert set(people) == set(names), people
        assert all(a['bed'] and a['asleep'] for a in people.values()), people

    p.evaluate("FarmTowns.walk('wilmington')")
    travel('family-nc', 'neighbor-street')
    travel('family-nc', 'parents')
    assert not farm.actors(p)
    inspect('piano')
    travel('loft', 'parents-loft')
    sleeping('luna')
    inspect('wilm-nook')
    travel('loft', 'parents')
    assert farm.data(p)['player']['x'] == 198
    inspect('wilm-wash')
    travel('garage', 'parents-yard')
    assert farm.data(p)['player']['x'] == 223
    inspect('wilm-kayaks')
    inspect('wilm-bins')
    travel('patio', 'parents')
    assert farm.data(p)['player']['x'] == 441
    inspect('wilm-tv')
    travel('stairs', 'parents-up')
    sleeping('mei', 'ramya', 'susie', 'mark')
    inspect('wilm-print')
    inspect('wilm-suitcases')
    farm.walk(p, 'look', 'tiny-laptop', 'modal')
    assert p.locator('#modal .dx-little canvas').count() == 1
    p.evaluate('closeModal()')
    p.clock.run_for(150)
    inspect('wilm-cans')
    farm.walk(p, 'bed', 'wilm-queen', 'bed')
    people = farm.actors(p)
    assert people['mei']['x'] < farm.data(p)['player']['x'] < people['ramya']['x'] < people['susie']['x']
    farm.back(p)
    travel('stairs', 'parents')
    travel('exit', 'neighbor-street')
    outside = farm.data(p)
    door = next(t for t in outside['targets'] if t['id'] == 'family-nc')
    assert outside['player']['x'] == door['x'] and abs(outside['player']['y'] - door['y']) < 26, outside['player']
    assert p.evaluate("FarmTowns.key") == 'wilmington'

    # The rooms and the second staircase stay after the family flies back.
    farm.preview_date(p, '2027-01-03')
    assert not p.evaluate("FarmTowns.vacation(FarmDay.time())")
    travel('family-nc', 'parents')
    travel('stairs', 'parents-up')
    assert 'susie' in farm.actors(p) and farm.actors(p)['susie']['asleep']
    assert not {'luna', 'mei', 'ramya'} & set(farm.actors(p))
    travel('stairs', 'parents')
    travel('loft', 'parents-loft')
    assert not farm.actors(p)
    travel('loft', 'parents')
    travel('patio', 'parents-yard')
    assert farm.data(p)['player']['x'] == 421
    travel('garage', 'parents')
    assert farm.data(p)['player']['x'] == 94
    assert not errors, errors
    p.close()


def christmas_lights(browser):
    p, errors = farm.household(browser, 20, 15, vacation=True, day=31)
    p.context.set_offline(True)
    p.evaluate("FarmTowns.walk('wilmington')")
    # Inspect the finished maps, including their night shading. The gable
    # should have red lights and the right palm should have green ones.
    for date, lit in [([2026, 11, 31, 12], False), ([2026, 11, 31, 20], True),
                      ([2027, 0, 3, 20], True), ([2027, 0, 4, 20], False)]:
        colors = p.evaluate("""date=>{
          const t=FarmDay.time(new Date(...date));
          function check(map,door){
            const c=Object.assign(document.createElement('canvas'),{width:map.w,height:map.h});
            const d=c.getContext('2d');
            map.paint(d,FarmArt.brush(d),0,t,[]);
            const {x,y}=map.targets.find(s=>s.id===door);
            function lamps(rect,channel){
              const {data}=d.getImageData(...rect);
              let n=0;
              for(let i=0;i<data.length;i+=4)
                if(data[i+channel]>235&&data[i+1-channel]<150)n++;
              return n>=3;
            }
            const yard=door==='front',base=y-(door==='family-nc'?8:0);
            return [lamps(yard?[365,338,84,40]:[x-14,base-65,29,15],0),
                    lamps(yard?[558,432,48,40]:[x+24,base-34,19,13],1)];
          }
          return [check(FarmTowns.make('crossroads',t),'parents'),
                  check(FarmNeighbors.make('neighbor-street',t),'family-nc'),
                  check(FarmHouses.make('parents-yard',t),'front')];
        }""", date)
        assert colors == [[lit, lit]]*3, (date, colors)
    farm.preview(p, 20*60+15)
    # Removing the palm must expose the strand behind it and take the
    # green bulbs down with the trunk.
    assert p.evaluate("""()=>{
      const t=FarmDay.time(), id='prop:parents-yard:tree:574:530';
      FarmLife.set('yard',{...FarmYard.read(),damage:{[id]:-1}});
      const m=FarmMaterials.region('parents-yard').collect(()=>FarmHouses.make('parents-yard',t));
      const c=Object.assign(document.createElement('canvas'),{width:m.w,height:m.h});
      const d=c.getContext('2d');
      m.paint(d,FarmArt.brush(d),0,t,[]);
      const bright=(x,y,w,h)=>d.getImageData(x,y,w,h).data.some((v,i)=>i%4!==3&&v>240);
      return bright(569,428,24,5)&&!bright(558,445,48,78);
    }""")
    assert not errors, errors
    p.close()


def grounds(browser):
    p, errors = farm.household(browser, 12, 30, vacation=True)
    p.context.set_offline(True)
    p.evaluate("FarmGame.visitPlace('neighbor-street')")

    def walk(kind, key, result):
        farm.walk(p, kind, key, result, 25000)
        assert not errors, errors

    def inspect(key):
        walk('look', 'wilm-'+key, 'modal')
        p.evaluate('closeModal()')
        p.clock.run_for(100)

    walk('portal', 'driveway', 'parents-yard')
    assert p.evaluate("FarmGame.roomAt(260,584)") == 'Driveway'
    assert farm.data(p)['player']['x'] == 260
    # Check both sides of the L, then keep walking around the house.
    for item in ['gate', 'board', 'kayaks', 'pool', 'deck', 'garden', 'bins']:
        inspect(item)
    for x in [549, 516, 483]:
        walk('rocker', 'rocker-'+str(x), 'rocker')
        assert farm.data(p)['player']['x'] == x
        farm.back(p)
        assert not farm.data(p).get('sitting')
    walk('portal', 'front', 'parents')
    assert farm.data(p)['player']['x'] == 396
    walk('portal', 'patio', 'parents-yard')
    walk('portal', 'driveway', 'neighbor-street')
    street = farm.data(p)
    drive = next(t for t in street['targets'] if t['id'] == 'driveway')
    assert street['player']['x'] == drive['x']
    walk('portal', 'family-nc', 'parents')
    assert not errors, errors
    p.close()


def puppy_love(browser):
    p, errors = farm.household(browser, 15, 0, vacation=True)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    farm.walk(p, 'portal', 'stairs', 'parents-up', 22000)
    targets = {t['id']: t for t in farm.data(p)['targets']}
    assert targets['wilm-puppy-love']['x'] < targets['stairs']['x']
    farm.walk(p, 'look', 'wilm-puppy-love', 'modal')
    assert p.locator('.puppy-binding canvas').is_visible()
    p.set_viewport_size(dict(width=568, height=320))
    p.clock.run_for(100)
    assert p.evaluate('modal.scrollHeight <= modal.clientHeight + 1')
    p.locator('.puppy-binding').tap()
    photo = p.locator('.puppy-leaf img')
    previous = p.get_by_role('button', name='Previous page')
    following = p.get_by_role('button', name='Next page')
    assert previous.is_disabled()
    for i, number in enumerate([304546, 304547, 304548, 304550, 304551, 304552, 304553]):
        if i:
            following.tap()
        p.clock.run_for(300)
        photo.evaluate('img => img.decode()')
        assert photo.get_attribute('src') == f'art/puppy-love-{number}.webp'
        assert photo.evaluate('img => img.naturalWidth === 1152 && img.naturalHeight === 1536')
        assert photo.evaluate('img => getComputedStyle(img).imageRendering') == 'auto'
        assert p.evaluate('modal.scrollHeight <= modal.clientHeight + 1 && modal.scrollWidth <= modal.clientWidth + 1')
        if i == 2:
            p.set_viewport_size(dict(width=320, height=568))
            p.get_by_role('button', name='Show transcription').tap()
            assert 'Woof' in p.locator('.puppy-words').inner_text() and not photo.is_visible()
            p.get_by_role('button', name='Show photograph').tap()
    assert following.is_disabled()
    p.keyboard.press('ArrowLeft')
    assert photo.get_attribute('src').endswith('304552.webp')

    # One bookcase, two covers. Open the first packet of loose papers offline.
    p.get_by_role('button', name='Back to bookcase').tap()
    assert p.locator('.puppy-binding canvas').is_visible()
    assert p.locator('.manila-binding canvas').is_visible()
    p.locator('.manila-binding').tap()
    assert previous.is_disabled()
    for i, number in enumerate([304554, 304556, 304557, 304558, 304559, 304560, 304561, 304562]):
        if i == 1:
            # A leftward swipe on the cover turns to the open folder.
            box = p.locator('.puppy-leaf').bounding_box()
            p.mouse.move(box['x'] + 210, box['y'] + 150)
            p.mouse.down()
            p.mouse.move(box['x'] + 45, box['y'] + 150)
            p.mouse.up()
        elif i:
            following.tap()
        p.clock.run_for(300)
        photo.evaluate('img => img.decode()')
        assert photo.get_attribute('src') == f'art/manila-folder-{number}.webp'
        assert photo.evaluate('img => [img.naturalWidth, img.naturalHeight]') == (
            [1536, 1152] if i < 2 else [1152, 1536])
        assert photo.evaluate('img => getComputedStyle(img).imageRendering') == 'auto'
        assert photo.evaluate('img => img.className') == {2:'turn-right', 7:'turn-left'}.get(i, '')
        assert p.evaluate('modal.scrollHeight <= modal.clientHeight + 1 && modal.scrollWidth <= modal.clientWidth + 1')
        if i in (0, 7):
            p.get_by_role('button', name='Enlarge photograph').tap()
            assert p.locator('.puppy-leaf').evaluate('el => el.scrollWidth >= el.clientWidth * 2')
            p.get_by_role('button', name='Fit photograph').tap()
            p.get_by_role('button', name='Show transcription').tap()
            assert ('Writing Workshop' if i == 0 else 'our finest selves') in p.locator('.puppy-words').inner_text()
            assert not photo.is_visible()
            p.get_by_role('button', name='Show photograph').tap()
        if i == 3:
            p.set_viewport_size(dict(width=568, height=320))
    assert following.is_disabled()
    p.get_by_role('button', name='Back to bookcase').tap()
    p.locator('.puppy-binding').tap()
    assert photo.get_attribute('src').endswith('304546.webp')
    p.locator('#modal .close').tap()
    p.clock.run_for(100)
    farm.walk(p, 'portal', 'stairs', 'parents')
    assert not errors, errors
    p.close()


def ramya_at_desk(browser):
    p = browser.new_page(viewport={'width':390, 'height':844}, is_mobile=True, has_touch=True, timezone_id='UTC')
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    afternoon = datetime(2026, 12, 28, 14, 0, 0, tzinfo=timezone.utc)
    p.clock.install(time=afternoon)
    p.clock.pause_at(afternoon.replace(second=2))
    p.add_init_script("""if(!localStorage.getItem('ancestral.family-device.v1')){
      localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
      localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
    }""")
    p.context.set_offline(True)
    p.goto(farm.URL)
    p.clock.run_for(500)
    p.locator('[data-player=ramya]').tap(timeout=4000)
    p.clock.run_for(250)
    assert farm.data(p)['role'] == 'ramya'
    assert farm.data(p)['area'] == 'parents'
    farm.walk(p, 'portal', 'stairs', 'parents-up', 20000)
    jason = farm.actors(p)['story:jason']
    assert (jason['x'], jason['y'], jason['face']) == (156, 66, 'up'), jason
    assert not jason['walking'] and not jason['asleep']
    farm.walk(p, 'person', jason['id'], 'modal', 18000)
    assert 'Jason' in p.locator('#modal').inner_text()
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as w:
        with w.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            puppy_love(browser)
            ramya_at_desk(browser)
            run(browser)
            christmas_lights(browser)
            grounds(browser)
    print('PASS Wilmington loop, separate loft, both backyard doors, full exterior circuit, bedroom laptop and holiday beds')
