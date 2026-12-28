"""Play together through the couch, then with each of the family opponents."""
from pathlib import Path
import importlib.util
import os
from ways import reveal
from playwright.sync_api import sync_playwright

spec = importlib.util.spec_from_file_location('farm_day', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p, errors = farm.household(browser, 14, 0)

    def tap(key):
        reveal(p, p.locator(f'[data-choice="{key}"]'))
        p.locator(f'[data-choice="{key}"]').tap(timeout=3000)
        p.clock.run_for(60)
        assert not errors, errors

    def game(mode):
        return p.evaluate("k=>FarmLife.get('quilt')[k]", mode)

    def hop(i):
        p.locator(f'[data-patch="{i}"]').tap(timeout=3000)
        p.clock.run_for(50)
        assert not errors, errors

    p.evaluate("FarmLife.open('couch')")
    tap('duet')
    tap('pair')
    assert p.locator('[data-patch]:enabled').count() == 4
    first = game('pair')['tiles']
    hop(7)
    hop(2)
    assert p.locator('[data-patch="7"]').is_disabled()
    p.reload()
    p.clock.run_for(300)
    p.evaluate("FarmLife.open('table')")
    tap('duet')
    tap('pair')
    assert game('pair')['path'] == [12, 7, 2]
    hop(1)
    hop(6)
    hop(5)
    hop(0)
    assert 'No more hops' in p.locator('[data-turn]').inner_text()
    tally = p.locator('[data-baskets] b').all_inner_texts()
    assert [int(t.split()[-1]) for t in tally] == [sum(first[i] for i in group) for group in ([7, 1, 5], [2, 6, 0])]
    tap('swap')
    assert game('pair') == {'first': 1, 'tiles': first, 'path': [12]}
    assert 'Plum' in p.locator('[data-turn]').inner_text()
    p.keyboard.press('ArrowRight')
    p.keyboard.press('ArrowDown')
    assert game('pair')['path'] == [12, 13, 18]
    tap('players')

    for key in ['luna', 'mei', 'ramya']:
        tap(key)
        hop(11)
        assert p.locator('[data-patch]:enabled').count() == 0
        tap('players')
        p.clock.run_for(900)
        assert game(key)['path'] == [12, 11]
        tap(key)
        p.clock.run_for(900)
        s = game(key)
        assert s['path'][-1] in [6, 10, 16]
        if key == 'luna':
            assert s['tiles'][s['path'][-1]] == max(s['tiles'][i] for i in [6, 10, 16])
        if key == 'ramya':
            for _ in range(12):
                moves = p.locator('[data-patch]:enabled')
                if not moves.count():
                    break
                hop(int(moves.first.get_attribute('data-patch')))
                p.clock.run_for(900)
            assert 'No more hops' in p.locator('[data-turn]').inner_text()
            assert 'quilt-ramya' in p.evaluate("FarmLife.get('discoveries')")
        tap('players')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
        run(b)
        b.close()
        print('Quilt players, family games, turn saving and scoring passed')
