"""Meet the temple elders, then walk the market and both Aicadium offices offline."""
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

    def check_temple():
        actors = farm['actors'](p)
        elders = p.evaluate("""() => FarmElsewhere.locals('la-jolla-nobel', FarmDay.time())
            .filter(person => person.name.startsWith('Elder '))
            .map(person => [person.id, person.name])""")
        assert len(elders) >= 2 and any(a['label'] == 'Tess' for a in actors.values())
        # Aim at each moving torso. The painted temple is also a tap target.
        for key, name in elders:
            assert actors[key]['label'] == name
            x, y = p.evaluate("""id => {
                const m=FarmGame.inspect(), who=m.actors.find(a=>a.id===id);
                const r=document.querySelector('#farm-canvas').getBoundingClientRect();
                return [r.left+(who.x-m.camera.x)*r.width/m.width,
                        r.top+(who.y-14-m.camera.y)*r.height/m.height];
            }""", key)
            p.touchscreen.tap(x, y)
            for _ in range(12):
                p.clock.run_for(250)
                if p.locator('#modal').is_visible():
                    break
            assert name in p.inner_text('#modal'), name
            choose('leave')
            assert not p.locator('#modal').is_visible()

        # Previewing the evening photograph should not send the elders home.
        walk('temple')
        choose('light')
        assert 'daylight' in p.inner_text('#modal')
        choose('elders')
        p.tap('#modal .game-return')
        assert p.locator('[data-choice=light]').is_visible()
        assert 'daylight' in p.inner_text('#modal')
        choose('elders')
        start = p.inner_text('#modal')
        assert 'Hey! Can I talk to you about Joseph Smith?' in start
        choose('pearl')
        assert 'Pearl of Great Price' in p.inner_text('#modal')
        p.tap('#modal .game-return')
        assert p.inner_text('#modal') == start
        pages = set()
        for _ in range(40):
            assert p.locator('[data-choice=leave]').is_visible()
            page = p.inner_text('#modal')
            assert page not in pages, 'Conversation looped'
            pages.add(page)
            if p.locator('[data-choice=ask]').count():
                choose('ask')
                assert p.inner_text('#modal') != page
                p.tap('#modal .game-return')
                assert p.inner_text('#modal') == page
            if not p.locator('[data-choice=next]').count():
                break
            choose('next')
        else:
            raise AssertionError('Could not reach the end of the conversation')
        assert len(pages) >= 16 and any('Joseph Smith' in text for text in pages)
        assert any('Oh, golly gee' in text for text in pages)
        assert any('church with us on Sunday' in text for text in pages)
        choose('leave')
        assert not p.locator('#modal').is_visible()

        # Actual night removes the people and the invitation, but not the view.
        farm['preview'](p, 21 * 60)
        night = farm['actors'](p)
        assert not any(key in night for key, _ in elders)
        walk('temple')
        assert 'daylight' in p.inner_text('#modal')
        choose('light')
        assert 'after dark' in p.inner_text('#modal')
        assert not p.locator('[data-choice=elders]').count()
        choose('leave')
        farm['preview'](p, '')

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
    check_temple()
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
    print('PASS La Jolla streets, elders, temple lighting, market, offices, inspection demos and weekday handoff')
