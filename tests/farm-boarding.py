"""Walk the January 2 family boarding path with the mobile controls."""
from datetime import datetime
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser)
    page.context.set_offline(True)
    page.set_default_timeout(5000)
    ev = page.evaluate

    def walk(key, area='modal', kind='look'):
        farm['walk'](page, kind, key, area)

    def tap(key):
        page.locator('[data-choice=' + key + ']').tap()

    def area():
        return ev('FarmGame.inspect().area')

    def tickets():
        return ev("['activeFlight','boardingPass','familyFlightLeg'].map(k=>FarmLife.get(k,null))")

    def board(city, cabin, destination):
        assert ev('FarmTowns.key') == city
        assert {a['role'] for a in farm['data'](page)['actors']} >= {'mei', 'ramya', 'luna'}
        walk('scan-pass')
        tap('scan-pass')
        assert area() == city + '-terminal-bridge'
        assert farm['data'](page)['player']['x'] < 100
        walk('plane-door', cabin)
        assert ev('FarmDay.time().returnTrip.map') == cabin
        farm['back'](page)
        assert area() == 'airport' and ev('FarmTowns.key') == destination

    page.clock.set_system_time(datetime.fromisoformat('2027-01-02T15:30-05:00'))
    assert ev('FarmSpaceTime.resetAt()')
    before = tickets()
    assert area() == 'airport'
    walk('security')
    assert page.locator('[data-choice=to-check-in]').is_visible()
    ev('closeModal()')
    walk('check-in')
    tap('take-pass')
    # Check-in walks the family to the line. A paused story clock should
    # never prevent the queue from advancing on the animation clock.
    screen = page.locator('[data-choice=screen]')
    for _ in range(30):
        page.clock.run_for(200)
        if screen.count():
            break
    assert screen.is_disabled()
    page.clock.run_for(1800)
    assert screen.is_enabled()
    tap('screen')
    assert area() == 'wilmington-terminal-lounge'

    # A trip to the airside restrooms shouldn't mean another screening.
    walk('concourse', 'wilmington-terminal-gate-hall', 'portal')
    walk('men', 'wilmington-terminal-gate-men', 'portal')
    walk('exit', 'wilmington-terminal-gate-hall', 'portal')
    walk('gate', 'wilmington-terminal-lounge', 'portal')

    board('wilmington', 'return-aa6089', 'charlotte')
    assert 'security' not in {t['id'] for t in farm['data'](page)['targets']}
    board('charlotte', 'return-aa1847', 'austin')
    walk('claim')
    tap('collect-bags')
    page.clock.run_for(3000)
    assert area() == 'return-garage'
    assert tickets() == before
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS January 2 check-in, security, boarding, connection and bags')
