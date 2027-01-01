"""Open both editions in a single offline WebView and check the actual photo layers."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import expect, sync_playwright

household = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))['household']


def run(browser):
    p, errors = household(browser, 10, 0)
    p.context.set_offline(True)
    p.set_default_timeout(8000)
    p.clock.resume()
    ev = p.evaluate

    def open_house():
        ev("ABCHouse.close();ABCHouse.open('btsHouse')")
        expect(p.locator('#abc-yard')).to_be_visible()

    def shot(name):
        if os.getenv('SNAPS'):
            p.screenshot(path=Path(os.environ['SNAPS']) / ('ot7-' + name + '.png'))

    open_house()
    # Loading local artwork from a file URL permits rendering but prevents
    # JS readback. Inspect the rendered tiles through the browser instead.
    ids = ['rm','jin','suga','hope','jimin','v','jk']
    assert ev("async()=> (await BTSHouse.photos()).map(tile=>tile.dataset.head)") == ids
    expect(p.locator('#abc-yard img[src*="abc-pig"],#abc-yard image[href*="abc-pig"]')).to_have_count(0)
    expect(p.locator('#abc-choices [data-visit=count] [data-head]')).to_have_count(7)
    # Check the rendered position of each portrait in the seven-card grid.
    # A nested SVG with only CSS dimensions can expand to the outer viewport.
    assert p.locator('#abc-choices [data-visit=count] [data-unit]').evaluate_all("""cards=>
        cards.length===7 && cards.every(card=>{
            const tile=card.querySelector('rect').getBoundingClientRect();
            const face=card.querySelector('circle').getBoundingClientRect();
            return face.width>tile.width*.6 && face.left>=tile.left && face.right<=tile.right &&
                face.top>=tile.top && face.bottom<=tile.bottom;
        })""")
    expect(p.locator('#abc-choices [data-visit=angry] canvas[data-head=jk]')).to_be_visible()
    shot('kids')
    p.tap('[data-abc-page="2"]')
    lineup = p.locator('.ah-kittens canvas[data-head]')
    expect(lineup).to_have_count(7)
    assert lineup.evaluate_all('tiles=>tiles.map(c=>c.dataset.head)') == ids
    assert len({tile.screenshot() for tile in lineup.all()}) == 7
    expect(p.locator('[data-visit=sudoku] canvas[data-lineup=ot7]')).to_be_visible()
    p.tap('[data-visit=sudoku]')
    keys = p.locator('#abc-sudoku .sud-keys')
    expect(keys.locator('canvas[data-head]')).to_have_count(11)
    assert keys.evaluate("""k=>Array.from(k.querySelectorAll('[data-color]'),b=>
          Array.from(b.querySelectorAll('canvas[data-head]'),c=>c.dataset.head).join('+'))""") == [
              'jin','suga','jk','rm','hope','v','jimin','suga+hope','jimin+v']
    shot('sudoku')

    failed = []
    for room, art in {
        'angry': '.ab-team canvas[data-head]',
        'music': '.am-concert [data-bird] canvas[data-head]',
        'picnic': '.pp-tour [data-pp-member] canvas[data-head]',
        'garden': '.ag-spring [data-plant] canvas[data-head]',
        'dress': '.dress-tour .dress-doll canvas[data-head]',
        'cats': '#abc-cats .cs-cat .cat-band canvas[data-head]',
        'puppies': '.pup-choices [data-member] canvas[data-head]',
        'count': '#abc-math .an-friend .an-pc [data-head]',
        'find': '.abc-pictures [data-member] canvas[data-head]',
        'twins': '.fan-checklist canvas[data-head]',
        'build': '.abc-postcard canvas[data-head]',
        'trace': '#abc-host svg[data-head=rm]',
    }.items():
        open_house()
        p.tap(f'[data-visit={room}]')
        try:
            expect(p.locator(art).first).to_be_visible()
            assert not errors, errors
        except AssertionError:
            print('While checking', room, errors, flush=True)
            shot(room + '-error')
            failed.append(room)
            continue
        print('PASS BTS', room, flush=True)
        shot(room)
    p.tap('#abc-hangul button:nth-child(3)')
    expect(p.locator('#abc-example canvas[data-head=suga]')).to_be_visible()
    p.tap('#abc-cards')
    expect(p.locator('.ot7-syllable canvas[data-head]')).to_have_count(21)
    p.tap('#abc-scripts')
    p.tap('#as-name')
    expect(p.locator('#as-title canvas[data-head=suga]')).to_be_visible()

    open_house()
    p.tap('#abc-shop-open')
    expect(p.locator('#abc-shop .ts-grid svg[data-head]')).to_have_count(6)
    p.tap('#abc-shop .ts-close')
    p.tap('#abc-together')
    expect(p.locator('#abc-duel .race-friends svg[data-head]')).to_have_count(2)
    ev("ABCHouse.close();ABCHouse.open()")
    # The ABC-only Family Fling tile has its own portrait of Daddy.
    expect(p.locator('[data-visit=fling] canvas[data-head=jason]')).to_have_count(1)
    heads = p.locator('#abc-yard [data-head],#abc-rooms [data-head]')
    assert heads.evaluate_all('tiles=>tiles.map(c=>c.dataset.head)') == ['jason']
    expect(p.locator('[data-visit=music] b')).to_have_text('Bird Band')
    p.tap('[data-abc-page="2"]')
    expect(p.locator('.ah-kittens canvas')).to_have_count(6)
    expect(p.locator('[data-visit=sudoku] canvas[data-lineup]')).to_have_count(0)
    assert not failed, failed
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS BTS photos in both tabs, every room, helpers and clean return to ABC')
