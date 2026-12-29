"""Reach Pine Valley from Food Row, read at the Nest and get back to the street."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 10, 45, vacation=True)
    p.context.set_offline(True)
    p.set_default_timeout(3500)
    ev = p.evaluate

    def walk(kind, key, destination='modal'):
        farm['walk'](p, kind, key, destination)
        assert not errors, errors

    def choose(key):
        farm['click'](p, '[data-choice=' + key + ']')
        assert not errors, errors

    def waypoint():
        return ev("""() => {
          const {targets,area}=FarmGame.inspect();
          return FarmTowns.waypoint(targets,area)?.id;
        }""")

    ev("FarmTowns.walk('wilmington')")
    assert ev("FarmOverworld.localRides().stops.some(s=>s.id==='food-pine-valley' && s.name==='Pine Valley Library')")
    ev("FarmTowns.guide('wilmington','food-pine-valley')")
    assert waypoint() == 'food-row'
    walk('portal', 'food-row', 'food-row')
    assert waypoint() == 'food-pine-valley'
    walk('portal', 'food-pine-valley', 'food-pine-valley')
    assert ev("FarmTowns.key==='wilmington' && FarmGame.inspect().place==='Pine Valley Library'")
    assert 'past:pine-librarian' in farm['actors'](p)
    walk('look', 'desk')
    assert 'Louisa' in p.locator('#modal-title').inner_text()
    ev('closeModal()')
    walk('look', 'nest')
    assert p.locator('.life-pixel').is_visible()
    assert 'one leg' in p.locator('#modal').inner_text()
    choose('next')
    choose('next')
    assert ev("FarmLife.get('pineEgret')")
    choose('again')
    choose('leave')
    for target in ['shelf', 'shelf-east', 'quiet']:
        walk('look', target)
        if target == 'quiet':
            choose('books')
        assert p.locator('.bk-shelf').is_visible()
        ev('closeModal()')
    walk('portal', 'exit', 'food-row')
    walk('portal', 'exit', 'neighbor-street')
    assert ev("FarmSpaceTime.open()")
    p.locator('#st [type=search]').fill('Pine Valley Library')
    p.locator('.st-list [data-destination=place-food-pine-valley]').tap()
    p.clock.run_for(200)
    assert ev("FarmGame.inspect().area==='food-pine-valley'")
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Pine Valley Library, storytime, reading room, walking, local rides and Space Time')
