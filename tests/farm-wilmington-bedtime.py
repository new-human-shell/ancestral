"""The six Wilmington keys, nightly transition, and repeat family visits."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def run(browser):
    # The phone is in UTC. Wilmington is just about to turn 8:30 PM.
    p, errors = farm["household"](browser, 1, 29, day=31)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    ev = p.evaluate
    state = lambda: farm["data"](p)

    def moment(when):
        ev("when => FarmDay.previewMoment(Date.parse(when+'Z')/60000)", when)
        p.clock.run_for(120)
        assert not errors, errors

    def seated(role):
        s = state()
        assert s['role'] == role and s.get('sitting') == 'bed', (s['role'], s['area'], s.get('sitting'))
        if role == 'luna':
            assert s['area'] == 'parents-loft' and s['player']['x'] == 245
            return
        assert s['area'] == 'parents-up'
        spots = {a['role']: a['x'] for a in s['actors'] if a['bed']}
        assert role not in spots and 'luna' not in spots
        spots[role] = s['player']['x']
        assert spots['mei'] < spots['jason'] < spots['ramya'] < 180, spots
        assert 'baby-monitor' in [a['id'] for a in s['targets']]

    assert state()['area'] == 'parents'
    p.clock.fast_forward(58000)
    p.clock.run_for(1300)
    seated('jason')
    assert not ev("calls.some(c=>c[0]==='goodnight')")
    ev('FarmGame.refresh();FarmGame.recast()')
    seated('jason')
    farm['back'](p)
    ev('FarmGame.refresh()')
    assert not state().get('sitting')
    for role in ['ramya','mei','luna','jason']:
        ev("role=>FarmKin.start(role)",role)
        seated(role)
    moment('2026-12-31T23:59')
    seated('jason')
    moment('2027-01-01T00:00')
    seated('jason')
    moment('2027-01-01T06:45')
    assert not state().get('sitting')
    assert 'baby-monitor' not in [q['id'] for q in state()['targets']]
    moment('2027-01-01T20:30')
    seated('jason')
    moment('2027-01-02T20:30')
    assert not ev('FarmWilmingtonVisit.bedtime(FarmDay.time())')

    # A solo trip is different from bringing all four people back.
    moment('2027-07-02T20:29')
    assert ev('FarmGame.visitParents()')
    ev('FarmDay.showClock()')
    assert p.locator('#life-wilmington').is_visible()
    farm['click'](p,'#life-wilmington')
    assert state()['time']['wilmingtonStay']
    moment('2027-07-02T20:30')
    seated('jason')
    assert ev("FarmGame.routineFor('luna').place") == 'parents-loft'
    ev('FarmGame.goHome()')
    assert not ev('FarmDay.time().wilmingtonStay')
    assert ev('FarmGame.visitParents()')
    assert state()['area'] == 'parents'
    assert not errors, errors
    p.close()

    p, errors = farm['household'](browser,1,29,day=31)
    ev=p.evaluate
    p.context.set_offline(True)
    # A visitor's local name is Jason. The public visitor has no house key.
    ev('FarmDay.visit()')
    assert ev('FarmGame.visitParents()')
    ev("FarmDay.showText('A book','Reading until bedtime')")
    p.clock.fast_forward(58000)
    p.clock.run_for(1500)
    assert state()['area']=='neighbor-street' and not ev('modal.open')
    assert not ev('FarmGame.visitParents()')
    for area in ['parents','parents-up','parents-loft']:
        assert not ev("map=>FarmGame.standWhere({scene:'inside',map,house:'visit:parents',x:98,y:109,face:'up'})",area)
    assert ev("FarmGame.visitParents('driveway')")
    for portal in ['garage','patio','front']:
        ev("""id=>{
          const q=FarmGame.inspect().targets.find(t=>t.id===id);
          FarmGame.standWhere({scene:'inside',map:'parents-yard',house:'visit:parents',x:q.x,y:q.y,face:'up'});
          FarmGame.walkTo(q);
        }""",portal)
        p.clock.run_for(650)
        assert state()['area']=='parents-yard',portal
    moment('2027-01-01T06:44')
    assert not ev('FarmGame.visitParents()')
    moment('2027-01-01T06:45')
    assert ev('FarmGame.visitParents()')
    moment('2027-01-02T22:00')
    assert ev('FarmGame.visitParents()')
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium')) as browser:
            run(browser)
    print('PASS Wilmington bedtime, guest doors, wake-up, role switches, and subsequent stays')
