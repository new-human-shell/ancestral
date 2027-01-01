"""Play a puzzle through the ABC House yard, including offline resume."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

URL = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()


def play(browser):
    p = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True,
                         reduced_motion='reduce')
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.set_default_timeout(8000)
    p.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
      localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));""")
    p.context.set_offline(True)
    game = p.locator('#abc-sudoku')

    def enter():
        p.goto(URL, timeout=60000)
        if not p.locator('#abc-shortcut').is_visible():
            p.tap('[data-tablet=luna]')
            p.tap('[data-choice=luna-play]')
        p.tap('#abc-shortcut')
        expect(p.locator('[data-visit=sudoku]')).to_be_hidden()
        p.tap('[data-abc-page="2"]')
        p.tap('[data-visit=sudoku]')
        expect(game.locator('[data-cell]')).to_have_count(81)
        expect(game.locator('[data-color]')).to_have_count(9)

    def read():
        return p.evaluate("FarmLife.get('abcHouse',{}).sudoku")

    def action(key):
        game.locator(f'[data-sud="{key}"]').tap()

    def square(i):
        game.locator(f'[data-cell="{i}"]').tap()

    def cat(v):
        game.locator(f'[data-color="{v}"]').tap()

    enter()
    start = read()
    given = start['given']
    i, j = next((i, j) for i, a in enumerate(given) if not a
                for j, b in enumerate(given) if b and (i // 9 == j // 9 or i % 9 == j % 9))
    v = start['solution'][i]
    square(j)
    cat(given[j])
    square(i)
    assert read()['board'][j] == given[j]
    assert game.locator(f'[data-cell="{i}"].clash').count() == 1
    action('hint')
    assert read()['board'][i] == v
    action('undo')
    assert read()['board'][i] == given[j]
    action('erase')
    action('notes')
    cat(1)
    cat(9)
    assert read()['notes'][i] == 257
    for theme in (1, 0, 2):
        game.locator(f'button[data-theme="{theme}"]').tap()
        expect(game).to_have_attribute('data-theme', str(theme))
        assert read()['notes'][i] == 257
    action('help')
    action('tags')
    action('dismiss')
    expect(game.locator('[data-color] small')).to_have_count(9)
    saved = read()
    assert saved['symbols'] == 'cats'
    keys = game.locator('[data-color] .sud-digit')
    notes = game.locator(f'[data-cell="{i}"] .sud-digit')
    for style in ('color', 'plain', 'cats'):
        action('symbols')
        assert read() == {**saved, 'symbols': style}
        expect(game.locator(f'[data-cell="{i}"]')).to_have_attribute('aria-pressed', 'true')
        expect(game.locator('[data-sud=notes]')).to_have_attribute('aria-pressed', 'true')
        if style == 'cats':
            expect(game.locator('.sud-board .sud-digit, .sud-keys .sud-digit')).to_have_count(0)
            expect(game.locator('[data-color] small')).to_have_count(9)
            continue
        expect(keys).to_have_text(list('123456789'))
        expect(notes).to_have_text(['1', '9'])
        expect(game.locator(f'[data-cell="{j}"] .sud-digit')).to_have_text(str(given[j]))
        colors = keys.evaluate_all('items => items.map(el => getComputedStyle(el).color)')
        if style == 'color':
            assert len(set(colors)) == 9
            assert colors[0] == 'rgb(240, 71, 80)' and colors[-1] == 'rgb(255, 255, 255)'
        else:
            assert len(set(colors)) == 1
    action('symbols')
    action('new')
    p.evaluate('ABCHouse.back()')
    expect(game).to_be_visible()
    action('back')
    expect(p.locator('[data-visit=cats]')).to_be_visible()
    enter()
    assert read()['symbols'] == 'color'
    expect(notes).to_have_text(['1', '9'])
    assert read()['notes'][i] == 257 and read()['theme'] == 2 and read()['tags']
    assert read()['given'] == given
    square(i)
    cat(v)
    assert read()['notes'][i] == 0 and read()['board'][i] == v
    action('symbols')
    expect(game.locator(f'[data-cell="{i}"].placed .sud-digit')).to_have_text(str(v))
    action('undo')
    assert read()['notes'][i] == 257
    action('symbols')
    expect(game.locator('.sud-marks .sud-real')).to_have_count(2)
    for w, h in ((320, 480), (568, 320), (820, 1180), (390, 844)):
        p.set_viewport_size({'width': w, 'height': h})
        bad = game.locator('button').evaluate_all("""items=>items.filter(b=>{
            const r=b.getBoundingClientRect();
            return r.width && (r.left<0 || r.top<0 || r.right>innerWidth || r.bottom>innerHeight ||
              !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)));
        }).map(b=>b.getAttribute('aria-label'))""")
        assert not bad, (w, h, bad)
    # Play out every remaining empty square via the same buttons.
    game.evaluate("""(root,solution)=>{
        for(const b of root.querySelectorAll('[data-cell]:not(.given)')){
            if(b.getAttribute('aria-pressed')!=='true')b.click();
            root.querySelector('[data-color="'+solution[b.dataset.cell]+'"]').click();
        }
    }""", start['solution'])
    expect(game.locator('#sud-heading')).to_have_text('All cats home!')
    assert read()['board'] == start['solution']
    assert p.text_content('#abc-total') == '3'
    action('again')
    action('hard')
    assert read()['level'] == 'hard' and read()['given'] != given
    assert read()['theme'] == 2 and read()['board'] == read()['given']
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        play(browser)
        print('PASS Cat Sudoku clues, conflicts, notes, symbols, themes, hints, undo, save, layout and victory')
