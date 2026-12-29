"""Wilmington in the modern era, including the bookshop court and the easel."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 10, 30, vacation=True)
    p.context.set_offline(True)

    def visit(area):
        p.evaluate('id=>FarmGame.visitPlace(id)', area)
        assert farm['data'](p)['area'] == area
        return {a['id'] for a in farm['data'](p)['targets']}

    def walk(kind, key, area='modal'):
        farm['walk'](p, kind, key, area)
        assert not errors, errors

    def close():
        p.evaluate('closeModal()')
        p.clock.run_for(120)

    def age():
        return p.evaluate("""() => {
            const s=FarmGame.inspect();
            return FarmElsewhere.locals(s.area,s.time).find(p=>p.wilmingtonAdult)?.age;
        }""")

    farm['preview_date'](p, '2004-10-06')
    assert 'food-gi' not in visit('food-downtown')
    assert 'easel' not in visit('food-riverwalk')
    farm['preview_date'](p, '2026-10-06')
    assert 'food-gi' in visit('food-downtown')
    walk('portal', 'food-gi', 'food-gi')
    assert age() == 38
    walk('person', 'past:wilmington-judy')
    assert 'gastroenterologist' in p.locator('#modal').inner_text()
    farm['click'](p, '[data-choice=books]')
    assert 'bookshop' in p.locator('#modal').inner_text()
    close()
    walk('look', 'chart')
    assert 'stomach' in p.locator('#modal').inner_text()
    close()
    farm['preview'](p, 1020)
    assert 'past:wilmington-judy' not in farm['actors'](p)
    walk('look', 'office')
    assert '8 AM to 5 PM' in p.locator('#modal').inner_text()
    close()
    walk('portal', 'exit', 'food-downtown')
    assert 'easel' in visit('food-riverwalk')
    assert age() == 38
    walk('person', 'past:wilmington-mandi')
    farm['click'](p, '[data-choice=sketch]')
    frames = set()
    for page in ('A web over water', 'The rings of a tree', 'A night garden'):
        assert p.locator('#modal-title').inner_text() == page
        p.clock.run_for(2400)
        frames.add(p.evaluate('modal.querySelector("canvas").toDataURL()'))
        farm['click'](p, '[data-choice=page]')
    assert len(frames) == 3
    close()
    farm['preview'](p, 1200)
    assert 'past:wilmington-mandi' not in farm['actors'](p)
    walk('look', 'easel')
    assert '9 AM to 8 PM' in p.locator('#modal').inner_text()
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Judy’s office, Mandi’s sketchbook, hours and historical cutoff')
