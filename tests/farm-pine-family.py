"""Pine Valley follows a real two-hour outing and a full replay day."""
from datetime import datetime, timezone
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
FAMILY = {'jason', 'luna', 'ramya', 'mei', 'susie', 'mark'}
LIBRARY = 'food-pine-valley'


def run(browser):
    # A UTC device should see the same live interval as one in Wilmington.
    p, errors = farm['household'](browser, 16, 48, day=29)
    p.context.set_offline(True)
    ev = p.evaluate

    def people():
        rows = [actor for actor in farm['data'](p)['actors'] if actor['role'] in FAMILY]
        result = {actor['role']: actor for actor in rows}
        assert len(rows) == len(result), rows
        return result

    def live(h, m, s=0):
        p.clock.set_system_time(datetime(2026, 12, 29, h, m, s, tzinfo=timezone.utc))
        p.clock.run_for(1200)

    def visit():
        ev("FarmGame.visitPlace('food-pine-valley')")
        assert farm['data'](p)['area'] == LIBRARY

    def group():
        rows = people()
        assert rows.keys() == FAMILY - {ev('FarmLife.role')}, rows
        assert not any(a['bed'] or a['asleep'] for a in rows.values())
        if 'luna' in rows:
            luna = rows['luna']
            assert luna['child'] and (luna['x'], luna['y']) == (176, 178), luna
        return rows

    visit()
    assert not people()
    live(16, 48, 58)
    assert not people()
    p.clock.run_for(2400)
    before = group()
    assert ev("FarmGame.routineFor('luna').place") == LIBRARY
    p.clock.run_for(6400)
    after = group()
    for role in before.keys() - {'luna'}:
        assert before[role]['x'] != after[role]['x'], role
    print('PASS live arrival, sandbox and browsing routes', flush=True)

    ev('FarmGame.visitParents()')
    assert not people()
    assert ev("FarmGame.joinTrail(FarmGame.localTrail('luna'))")
    assert farm['data'](p)['area'] == LIBRARY
    group()
    live(18, 48, 58)
    group()
    p.clock.run_for(2400)
    assert not people()
    assert ev("FarmGame.routineFor('luna').place") != LIBRARY
    print('PASS finding Luna from home and live expiry without leaving the room', flush=True)

    for stamp in ['2026-12-28T23:59', '2026-12-29T00:00', '2026-12-29T09:35',
                  '2026-12-29T13:30', '2026-12-29T19:50', '2026-12-29T23:59', '2026-12-30T00:00']:
        ev("s=>FarmDay.previewMoment(Date.parse(s+'Z')/60000)", stamp)
        visit()
        if stamp.startswith('2026-12-29'):
            group()
            assert not ev('FarmWalkies.schedule(FarmDay.time())')
            ev('FarmGame.visitParents()')
            assert not people()
            assert not ev("""['neighbor-yard','neighbor-music','neighbor-street','call-hall'].some(place=>
              FarmElsewhere.locals(place,FarmDay.time()).some(a=>['Mark','Susie'].includes(a.name)))""")
        else:
            assert not people()

    ev('FarmDay.previewMoment(Date.UTC(2026,11,29,12)/60000)')
    for role in ['ramya', 'luna', 'mei', 'jason']:
        ev('role=>FarmKin.start(role)', role)
        assert ev('FarmLife.role') == role
        visit()
        group()
    # Online players replace their scheduled actor, including if they move
    # to another room. Dropping out brings the local routine back.
    ev("""() => {
      Object.assign(FarmTogether,{peerRole:()=> 'ramya,mei',familyActive:()=>true,
        guests:()=>[{kind:'person',id:'porch:mei',role:'mei',
          person:FarmLife.storyActor('mei'),online:true,x:120,y:185,face:'down'}]})
    }""")
    assert people().keys() == FAMILY - {'jason', 'ramya'}
    assert people()['mei']['id'] == 'porch:mei'
    ev("FarmTogether.peerRole=()=>''")
    group()
    assert not errors, errors
    p.close()
    print('PASS all-day replay, household player switches, no duplicate family or live guests')


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
