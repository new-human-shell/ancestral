"""Follow Mei Mei between Garvey Avenue and ELAC on a mobile screen."""
from datetime import date, timedelta
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright
from ways import reveal

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
GARVEY, ELAC = 'losangeles-monterey', 'losangeles-elac'


def schedule(page):
    # Check every civil day, including weekends, both summers and winter breaks.
    terms = [('2013-08-26', '2013-12-15'), ('2014-02-10', '2014-06-09'),
             ('2014-09-02', '2014-12-21'), ('2015-02-09', '2015-06-07')]
    days = []
    day = date(2013, 4, 11)
    while day < date(2015, 4, 11):
        stamp = day.isoformat()
        class_day = day.weekday() < 5 and any(a <= stamp <= b for a, b in terms)
        days.append([stamp, ELAC if class_day else GARVEY])
        day += timedelta(days=1)
    mismatch = page.evaluate("""days => {
      for (const [date, daytime] of days) {
        for (const hour of ['00:00','07:59','08:00','16:59','17:00','23:59']) {
          const stamp = date+' '+hour+' Monterey Park';
          const expected = hour >= '08:00' && hour < '17:00' ? daytime : 'losangeles-monterey';
          const actual = FarmVoid.plan(stamp)?.town;
          if (actual !== expected) return {stamp, expected, actual};
        }
      }
    }""", days)
    assert mismatch is None, mismatch
    for suffix in ['ELAC', 'East Los Angeles College', 'East Los Angeles Community College']:
        assert page.evaluate("q=>FarmVoid.plan('2014-07-06 20:00 '+q).town", suffix) == ELAC


def run(browser):
    p, errors = farm['household'](browser, 10, 30)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    ev = p.evaluate
    schedule(p)

    def walk(key, kind='look', goal='modal'):
        farm['walk'](p, kind, key, goal)
        assert not errors, errors

    def choose(key):
        button = p.locator(f'[data-choice="{key}"]')
        reveal(p, button)
        button.tap()
        p.clock.run_for(120)
        assert not errors, errors

    def body():
        return p.locator('#modal').inner_text()

    def jump(query, day, time, area):
        assert ev('FarmSpaceTime.open()')
        p.locator('#st [type=date]').fill(day)
        p.locator('#st [type=time]').fill(time)
        p.locator('#st [type=search]').fill(query)
        p.locator('.st-list [data-destination]').first.tap()
        p.clock.run_for(150)
        assert ev('[modal.open,FarmTowns.key,FarmGame.inspect().area]') == [False, 'losangeles', area]
        assert not errors, errors

    def waypoint():
        return ev("""() => {
          const {targets,area} = FarmGame.inspect();
          return FarmTowns.waypoint(targets,area)?.id;
        }""")

    def check_mei(door):
        assert ev("FarmFamilyHistory.find('mei',FarmDay.time()).door") == door
        assert ('history:mei' in farm['actors'](p)) == (farm['data'](p)['area'] == door)

    farm['preview_date'](p, '2014-09-10')
    ev("FarmTowns.walk('losangeles')")
    assert {ELAC, GARVEY} <= set(ev('FarmOverworld.localRides().stops.map(s=>s.id)'))
    ev("FarmTowns.guide('losangeles','losangeles-elac')")
    # A campus visit from the street returns to the street. Entering via
    # Garvey Avenue still has to lead back there when leaving the campus.
    assert waypoint() == ELAC
    walk(ELAC, 'portal', ELAC)
    check_mei(ELAC)
    walk('exit', 'portal', 'crossroads')
    for key, area in [('losangeles-street', 'losangeles-street'), ('monterey', GARVEY), ('elac', ELAC)]:
        ev("area=>FarmTowns.guide('losangeles',area)", area)
        assert waypoint() == key
        walk(key, 'portal', area)
        check_mei(ELAC)

    walk('history:mei', 'person')
    assert all(word in body() for word in ['Mei Mei', 'Age 19', 'Fall 2014']), body()
    choose('stay')
    choose('leave')
    walk('library')
    choose('draw')
    assert 'glasses' in body()
    choose('leave')
    walk('museum')
    choose('zoom')
    assert 'thumbprint' in body()
    choose('leave')
    walk('exit', 'portal', GARVEY)
    walk('market')
    assert '今天特價' in body()
    choose('leave')
    walk('tea')
    choose('none')
    assert 'brim' in body()
    choose('leave')
    walk('bakery')
    choose('meet-mei')
    check_mei(ELAC)
    farm['preview'](p, 17 * 60)
    check_mei(GARVEY)
    walk('board')
    assert 'Fall 2014' in body()
    choose('meet-mei')
    check_mei(GARVEY)
    walk('exit', 'portal', 'losangeles-street')

    jump('Los Angeles', '2013-04-11', '11:00', GARVEY)
    walk('history:mei', 'person')
    assert 'Age 18' in body() and '18 today' in body()
    choose('leave')
    jump('Los Angeles', '2015-04-10', '08:00', ELAC)
    check_mei(ELAC)
    # The player may be a household contact with a present-day routine.
    # Search must place us beside the historical Mei, including after class.
    for query, hour, area in [('Mei Mei', '17:00', GARVEY), ('梅玫', '12:00', ELAC)]:
        jump(query, '2014-09-10', hour, area)
        check_mei(area)
        assert ev("""() => {
          const {player,actors} = FarmGame.inspect();
          const mei = actors.find(a=>a.id==='history:mei');
          return Math.hypot(mei.x-player.x,mei.y-player.y)<43;
        }""")
    jump('East Los Angeles Community College', '2015-04-11', '08:00', ELAC)
    assert 'history:mei' not in farm['actors'](p)
    jump('Monterey Park', '2013-04-10', '22:00', GARVEY)
    check_mei('beijing-home')
    jump('ELAC', '2026-12-14', '12:00', ELAC)
    assert 'history:mei' not in farm['actors'](p)
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Monterey Park, all four ELAC terms, birthday handoffs, directions and Space Time')
