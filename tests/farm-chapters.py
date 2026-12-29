"""Touch a foldout, cross five books, leave a line and read it a generation later."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import reveal

spec = importlib.util.spec_from_file_location('farm_day', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)


def run(browser):
    p, errors = farm.household(browser, 6, 15)
    p.set_default_timeout(3000)
    p.set_default_navigation_timeout(30000)
    p.context.set_offline(True)
    p.set_viewport_size({'width': 360, 'height': 740})

    def check(where):
        p.clock.run_for(35)
        assert not errors, (where, errors)
        assert p.evaluate("modal.scrollWidth<=modal.clientWidth+1"), ('horizontal scroll', where)
        assert p.locator('.bk-scene').count(), where

    def tap(*keys):
        for key in keys:
            button = p.locator(f'[data-bk="{key}"]')
            assert button.count() == 1, (key, p.locator('#modal').inner_text(), errors)
            reveal(p, button)
            button.tap(timeout=2500)
            check(key)

    def art(x, y):
        el = p.locator('.bk-scene')
        el.scroll_into_view_if_needed()
        box = el.bounding_box()
        p.touchscreen.tap(box['x'] + box['width'] * x / 176, box['y'] + box['height'] * y / 104)
        check((x, y))

    def site(x, y, key):
        art(12 + 19*x, 34 + 14*y)
        tap(key)

    def field(name, text):
        p.locator(f'[data-bk-field="{name}"]').fill(text)

    def state():
        return p.evaluate("FarmLife.get('books').fold")

    def reload():
        p.reload()
        p.clock.run_for(250)
        p.evaluate("FarmLife.open('fold')")
        check('reload')

    def snapshot(label):
        if os.environ.get('CHAPTER_SHOTS'):
            p.clock.run_for(1500)
            p.screenshot(path=os.environ['CHAPTER_SHOTS']+'/fold-'+label+'.png')

    p.evaluate('FarmBooks.open()')
    snapshot('shelf')
    tap('to-fold')
    opening = p.locator('.bk').inner_text()
    assert all(s in opening for s in ('Burn Math Class', 'Build a home for Mathematics', 'five islands', 'answer the door'))
    tap('to-math', 'row', 'shelf', 'to-fold', 'axiom')
    assert 'Suppose you will be here' in p.locator('.bk-status').inner_text()
    snapshot('promise')
    tap('promise')
    assert 'stairs, a bell, a well, a window and a sign' in p.locator('.bk-story').inner_text()
    snapshot('map')
    art(87, 67)
    tap('sit', 'return', 'isle-math', 'go-w')
    assert 'busy' in p.locator('.bk-status').inner_text()
    tap('undo', 'go-e')
    assert 'rock' in p.locator('.bk-status').inner_text()
    art(32, 39)
    tap('go-e', 'go-s', 'atlas', 'isle-math')
    snapshot('ferry')
    reload()
    assert state()['paths']['math']['path'][-1] == [4, 2]
    tap('go-s', 'go-n', 'go-e', 'land', 'lap')
    snapshot('stairs')
    art(105, 45)
    tap('flip-3', 'lap', 'sit')
    field('op', 'a little <circle>')
    tap('define')
    assert 'bell · well · window · sign' in p.locator('.bk-story').inner_text()
    tap('isle-sudo', 'attr', 'char', 'boot')
    snapshot('boot')
    assert 'green' in p.locator('.bk-status').inner_text()
    tap('attr', 'boot', 'part-0', 'part-1', 'part-3', 'test')
    assert 'No such file' in p.locator('.bk-term').inner_text()
    tap('part-2', 'test', 'patch-bash', 'ring')
    assert 'event not found' in p.locator('.bk-term').inner_text()
    tap('patch-stack', 'ring', 'trace')
    snapshot('fault')
    tap('patch-load', 'ring', 'install', 'op-1', 'backspace', 'op-0', 'op-1', 'op-2', 'op-4', 'op-3')
    snapshot('pipe')
    field('bell', '<b>Tea!</b>')
    tap('fit', 'isle-we')
    snapshot('village')
    site(1, 0, 'group')
    site(7, 0, 'group')
    site(6, 2, 'oath')
    assert state()['paths']['we']['oath']
    site(2, 4, 'soup')
    tap('swap', 'soup')
    assert state()['paths']['we']['recipe']
    site(8, 2, 'dig')
    assert 'Esek' in p.locator('.bk-status').inner_text()
    for x, y in [(1, 0), (6, 4), (7, 0)]:
        site(x, y, 'dig')
    snapshot('isaac')
    site(6, 2, 'feast')
    site(8, 2, 'dig')
    tap('compare', 'slip-0', 'slip-0', 'slip-1', 'slip-2', 'slip-3', 'slip-3')
    snapshot('slips')
    tap('press', 'well-Oath', 'isle-radical', 'miss', 'star', 'sky')
    snapshot('sky')
    for x in (5, 4, 3, 2):
        art(18 + x*20, 42)
        tap('observe')
    tap('turn', 'fit', 'isle-radical', 'again', 'house', 'roof', 'aim-5', *(['observe']*4), 'turn', 'fit')
    assert len(state()['frames']) == 2
    tap('isle-writing', 'pic-4', 'pic-5', 'hear')
    snapshot('pictures')
    tap('pic-0', 'pic-2', 'hear', 'mark-0', 'mark-3', 'mark-2', 'mark-1')
    snapshot('seals')
    tap('dry', 'right', 'one', 'undo', 'undo', 'three', 'right', 'three', 'right', 'three')
    snapshot('pen')
    tap('right', 'three', 'mount')
    assert state()['order'] == ['math', 'sudo', 'we', 'radical', 'writing']
    snapshot('ready')
    tap('isle-home', 'inspect')
    assert '<circle>' in p.locator('.bk-status').inner_text()
    assert '<b>Tea!</b>' in p.locator('.bk-story').inner_text()
    snapshot('visit')
    tap('invite')
    field('message', '<i>I made it.</i>')
    tap('stay')
    assert state()['complete'] and p.evaluate("FarmLife.get('discoveries').includes('book-fold')")
    reload()
    assert 'You were.' in p.locator('.bk').inner_text()
    tap('to-math')
    assert p.evaluate("FarmLife.get('books').math.rows") == 1
    tap('shelf', 'to-fold')
    assert state()['complete'] and 'You were.' in p.locator('.bk').inner_text()
    snapshot('supper')
    p.evaluate("FarmLife.set('age',28)")
    reload()
    field('replyDraft', 'Me too.')
    tap('reply', 'frames')
    assert state()['answer'] == 'Me too.'
    p.evaluate("FarmLife.set('age',3)")
    reload()
    assert 'Me too.' in p.locator('.bk').inner_text()
    assert '<i>I made it.</i>' in p.locator('.bk').inner_text()
    assert not p.locator('.bk i').count()
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
        run(browser)
        browser.close()
        print('Axiom S passed on a small offline touchscreen')
