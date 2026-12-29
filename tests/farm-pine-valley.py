"""Walk from Food Row to Pine Valley, try the library services and return."""
import base64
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
    snaps = Path(os.environ['SNAPS']) if os.getenv('SNAPS') else None

    def walk(kind, key, destination='modal'):
        farm['walk'](p, kind, key, destination, 35000)
        assert not errors, errors

    def choose(key):
        farm['click'](p, '[data-choice=' + key + ']')
        assert not errors, errors

    def snap(name):
        if snaps:
            p.screenshot(path=snaps / ('pine-valley-' + name + '.png'))

    def waypoint():
        return ev("""() => {
          const {targets,area}=FarmGame.inspect();
          return FarmTowns.waypoint(targets,area)?.id;
        }""")

    ev("FarmTowns.walk('wilmington')")
    assert ev("FarmOverworld.localRides().stops.some(s=>s.id==='food-pine-valley' && s.name==='Pine Valley Library')")
    ev("FarmTowns.guide('wilmington','food-pine-valley')")
    # The city now has a library of its own. Confirm that the direct door
    # reopens on the city street, then take the old route through Food Row.
    assert waypoint() == 'food-pine-valley'
    walk('portal', 'food-pine-valley', 'food-pine-valley')
    assert waypoint() is None
    walk('portal', 'exit', 'crossroads')
    ev("FarmTowns.guide('wilmington','food-row')")
    assert waypoint() == 'food-row'
    walk('portal', 'food-row', 'food-row')
    ev("FarmTowns.guide('wilmington','food-pine-valley')")
    assert waypoint() == 'food-pine-valley'
    walk('portal', 'food-pine-valley', 'food-pine-valley')
    assert ev("FarmTowns.key==='wilmington' && FarmGame.inspect().place==='Pine Valley Library'")
    locals_here = farm['actors'](p)
    assert 'past:pine-librarian' in locals_here
    assert all('past:pine-kid-' + str(i) in locals_here for i in range(5))
    if snaps:
        snaps.mkdir(parents=True, exist_ok=True)
        room = ev("""() => {
          const canvas=document.createElement('canvas');
          if(!FarmGame.roomPlan(canvas))throw Error('Missing library map');
          return canvas.toDataURL().split(',')[1];
        }""")
        (snaps / 'pine-valley-map.png').write_bytes(base64.b64decode(room))
        snap('mobile')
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
    walk('look', 'sandbox')
    assert p.locator('#modal-title').inner_text() == 'Sandbox'
    for build in ['castle', 'road']:
        choose(build)
        assert ev("FarmLife.get('pineSand')") == build
        assert ev('modal.open')
        snap(build)
    choose('leave')
    assert not ev('modal.open')
    walk('look', 'shelf-east')
    titles = p.locator('.pine-shelf button').all_inner_texts()
    assert set(['The Story of Babar', 'The Travels of Babar', 'Babar the King',
                'Unicorns Are Overrated', 'Unicorns Are the Worst!',
                'The Stinky Cheese Man and Other Fairly Stupid Tales',
                'Broccoli Is Trying to Kill Me', 'The Phantom Tollbooth',
                'The Clown of God', 'Love You Forever']).issubset(titles)
    snap('shelf')
    search = p.get_by_role('searchbox', name='Find a book')
    search.fill('Babar the Elephant')
    assert p.locator('.pine-shelf button').count() >= 5
    choose('book-babar')
    assert 'Jean de Brunhoff' in p.locator('#modal').inner_text()
    choose('shelf')
    search.fill('Parenting Tricks for Kids')
    assert 'Embryo & Fetus' in p.locator('.pine-shelf').inner_text()
    search.fill('Embryo & Fetus')
    assert p.locator('.pine-shelf button').all_inner_texts() == ['Parenting Tricks for Kids']
    snap('parenting')
    choose('book-parenting')
    assert p.locator('#modal-title').inner_text() == 'Parenting Tricks for Kids'
    assert not p.locator('.life-note').count()
    choose('shelf')
    search.fill('I Love You Forever')
    assert p.locator('.pine-shelf button').count() == 1
    choose('book-love')
    assert 'Robert Munsch' in p.locator('#modal').inner_text()
    assert 'Joey Tribbiani' not in p.locator('#modal').inner_text()
    snap('love')
    choose('open-cover')
    assert 'Joey Tribbiani' in p.locator('#modal').inner_text()
    assert p.locator('time[datetime="2003-10-23"]').inner_text() == 'OCT 23 2003'
    snap('slip')
    choose('cover')
    assert p.locator('#modal-title').inner_text() == 'Love You Forever'
    choose('pickup')
    assert not ev('modal.open')
    assert ev('FarmPineBooks.carrying()') == 'Love You Forever'
    assert ev("JSON.parse(localStorage.getItem(FarmLife.keyFor(FarmLife.profile))).pineBook") == 'love'
    snap('carrying')
    for target in ['shelf', 'adult', 'quiet']:
        walk('look', target)
        if target == 'quiet':
            choose('books')
        assert p.locator('.bk-shelf').is_visible()
        ev('closeModal()')
    walk('look', 'shelf-east')
    assert p.locator('#modal-title').inner_text() == 'Love You Forever'
    choose('return')
    assert ev('FarmPineBooks.carrying()') == ''
    assert p.locator('.pine-shelf').is_visible()
    choose('books')
    assert p.locator('.bk-shelf').is_visible()
    ev('closeModal()')
    for target, title in [('holds', 'Holds'), ('computers', 'Computers')]:
        walk('look', target)
        assert p.locator('#modal-title').inner_text() == title
        choose('leave')
        assert not ev('modal.open')
        walk('look', target)
        choose('books')
        assert p.locator('.bk-shelf').is_visible()
        ev('closeModal()')
    walk('look', 'puzzles')
    assert p.locator('#modal-title').inner_text() == 'Puzzle Swap'
    before = p.locator('#modal').inner_text()
    choose('swap')
    assert p.locator('#modal-title').inner_text() == 'Puzzle Swap'
    assert p.locator('#modal').inner_text() != before
    choose('leave')
    assert not ev('modal.open')
    walk('portal', 'exit', 'food-row')
    walk('portal', 'exit', 'neighbor-street')
    assert ev("FarmSpaceTime.open()")
    p.locator('#st [type=search]').fill('Pine Valley Library')
    p.locator('.st-list [data-destination=place-food-pine-valley]').tap()
    p.clock.run_for(200)
    assert ev("FarmGame.inspect().area==='food-pine-valley'")
    walk('portal', 'glass-doors', 'food-row')
    assert ev("FarmSpaceTime.open()")
    p.locator('#st [type=search]').fill('foosball')
    p.locator('.st-list [data-destination=pine-foosball]').tap()
    p.clock.run_for(200)
    assert ev("FarmGame.presence().place==='food-pine-valley' && FarmGame.presence().x===36")
    choose('foos-npc')
    assert ev('FarmFoosballGame.active()')
    snap('foosball')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Pine Valley Library, storytime, reading room, sandbox, children’s books, checkout slip, holds, computers, puzzle swap, walking, local rides and Space Time')
