"""Walk Nobel Drive, the market aisles and both Aicadium offices offline."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright
from ways import reveal

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 11, 15)
    p.context.set_offline(True)
    p.set_default_timeout(4000)

    def walk(key, goal='modal', kind='look'):
        farm['walk'](p, kind, key, goal)
        assert not errors, errors

    def enter(key):
        walk('la-jolla-' + key, 'la-jolla-' + key, 'portal')

    def leave(to):
        walk('exit', to, 'portal')

    def choose(key):
        button = p.locator(f'[data-choice="{key}"]')
        reveal(p, button)
        button.tap()
        p.clock.run_for(90)
        assert not errors, errors

    def check_office(key, address, staff):
        enter(key)
        assert ('past:robert-young' in farm['actors'](p)) == staff
        walk('directory')
        assert address in p.inner_text('#modal')
        choose('leave')
        walk('demo')
        for choice in 'ABC':
            choose(choice)
            if p.locator('[data-choice=again]').count():
                break
        assert 'caught it' in p.inner_text('#modal')
        choose('again')
        choose('leave')
        for detail in ('desk-59', 'desk-229', 'break'):
            walk(detail)
            choose('leave')
        if staff:
            walk('past:robert-young', kind='person')
            assert 'Robert Young' in p.inner_text('#modal')
            p.evaluate('closeModal()')

    p.evaluate("FarmTowns.walk('lajolla')")
    enter('nobel')
    walk('temple')
    choose('light')
    assert 'daylight' in p.inner_text('#modal')
    choose('leave')
    enter('market')
    for food in ('citrus', 'berries', 'avocados', 'bread'):
        walk(food)
        choose('leave')
    leave('la-jolla-nobel')
    check_office('aventine', '8910 University Center Lane', False)
    leave('la-jolla-nobel')
    enter('bluff')
    check_office('aicadium', '12544 High Bluff Drive', True)
    leave('la-jolla-bluff')
    enter('nobel')
    leave('crossroads')
    farm['preview_date'](p, '2026-12-15')
    enter('nobel')
    enter('aventine')
    walk('past:robert-young', kind='person')
    assert 'round building' in p.inner_text('#modal')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS La Jolla streets, temple, market, offices, inspection demos and weekday handoff')
