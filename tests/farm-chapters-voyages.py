"""All 15 evening routes, the player's own 15 night charts and the handover."""
import importlib.util
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from ways import reveal

spec = importlib.util.spec_from_file_location('farm_day', Path(__file__).with_name('farm-day.py'))
farm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(farm)

# Deliberately independent of the hint pilot. Night orders reverse actual
# gusts and must send both boats to the place they started.
outbound = [
    'nenee', 'esenense', 'nn.sseenee', 'n.ssp.ep', 'nnpseepennp',
    'nnpwspwsnnwp', 'ene', 'neee', 'epnn', 'nnnwse.', 'ww.nsse.',
    'nw.eessse.', 'nnessepene', 'npeswpnwwse.', 'wnswwnpse.eespe'
]


def run(browser):
    p, errors = farm.household(browser, 21, 10)
    p.context.set_offline(True)
    p.set_viewport_size({'width': 340, 'height': 720})
    p.set_default_timeout(3000)
    p.evaluate("FarmBooks.open('fold')")

    def page(key):
        p.clock.run_for(15)
        assert not errors, (key, errors)
        assert p.evaluate("modal.scrollWidth <= modal.clientWidth+1"), ('horizontal scroll', key)

    def press(*keys):
        # Batch helm strokes to keep the full route suite quick.
        p.evaluate("""keys => {for(const key of keys){
          const b=modal.querySelector('[data-bk="'+key+'"]');
          if(!b)throw Error(key+' '+modal.innerText);
          b.click();
        }}""", list(keys))
        page(keys)

    def tap(key):
        button = p.locator(f'[data-bk="{key}"]')
        reveal(p, button)
        button.tap()
        page(key)

    def snapshot(label):
        if os.environ.get('CHAPTER_SHOTS'):
            p.clock.run_for(1200)
            p.screenshot(path=os.environ['CHAPTER_SHOTS']+'/sea-'+label+'.png')

    def field(name, value):
        p.locator(f'[data-bk-field="{name}"]').fill(value)

    def reload():
        p.reload()
        p.clock.run_for(300)
        p.evaluate("FarmLife.open('wind-ferry')")
        page('reload')

    def helm(orders):
        press(*('go-'+k for k in orders))

    press('promise', 'isle-math')
    helm('nessne')
    press('land', 'flip-2', 'flip-3', 'lap', 'define')
    tap('sea')
    snapshot('snail')
    field('vessel', '<i>Snail!</i>')
    tap('sign')
    press('ports')
    snapshot('ports')
    tap('trip-0')
    for i, path in enumerate(outbound):
        if i > 0:
            press('next')
        snapshot('before-'+str(i))
        press('sail')
        if i == 0:
            press('hint', 'assist')
            assert p.evaluate("FarmLife.get('books').fold.paths.sea.orders") == 'n'
            press('undo', 'go-e')
            assert 'rock' in p.locator('.bk-status').inner_text()
            press('restart')
        if i in (0, 3, 6, 9, 12, 14):
            snapshot('chart-'+str(i))
        if i == 3:
            helm(path[:3])
            reload()
            assert p.evaluate("FarmLife.get('books').fold.paths.sea.orders") == path[:3]
            press('leave', 'port-0', 'trip-0', 'sail', 'go-n', 'leave', 'port-1', 'trip-3')
            assert 'Resume crossing' in p.locator('[data-bk="sail"]').inner_text()
            press('sail')
            assert p.evaluate("FarmLife.get('books').fold.paths.sea.orders") == path[:3]
            helm(path[3:])
        elif i == 8:
            helm('epns')
            assert p.locator('[data-bk="undo"]').count()
            press('undo', 'go-n')
        elif i == 10:
            tap('go-w')
            helm(path[1:])
        else:
            helm(path)
        if i in (0, 5, 7, 12, 14):
            snapshot('end-'+str(i))
        press('dock')
        snapshot('landing-'+str(i))
        if i % 3 == 2:
            press('choose-'+str(i % 2))
    press('ledger')
    assert '<i>Snail!</i>' in p.locator('.bk').inner_text()
    field('captainDraft', '<b>See you!</b>')
    press('write')
    p.evaluate("FarmLife.set('age',28)")
    reload()
    press('apply')
    snapshot('log')
    press('launch')
    inverse = str.maketrans('nsew.p', 'snwe.p')
    for i in range(14, -1, -1):
        if i != 14:
            press('upstream')
        press('sail')
        path = outbound[i] * (2 if 6 <= i <= 8 else 1)
        helm(path[::-1].translate(inverse))
        press('dock')
    press('watch', 'escort')
    snapshot('last')
    assert p.evaluate("FarmLife.get('discoveries').includes('ferry-night')")
    assert p.evaluate("FarmLife.get('discoveries').includes('ferry-luna')")
    press('ports')
    snapshot('all')
    assert p.evaluate("FarmLife.get('books').fold.paths.sea.returns.filter(Boolean).length") == 15
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
        run(browser)
        browser.close()
        print('The ferry crossed all thirty charts and came home')
