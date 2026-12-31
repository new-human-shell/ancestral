"""Upgrade an old Cutie Sort save, win a cat and reopen its album offline."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

PAGE = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()


def play(browser):
    p = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True,
                         has_touch=True, reduced_motion='reduce')
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.set_default_timeout(8000)
    p.set_default_navigation_timeout(60000)
    p.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));""")
    p.context.set_offline(True)
    cats = p.locator('#abc-cats')
    album = cats.locator('.cs-album')
    progress = album.locator('.cs-progress')

    def start():
        p.goto(PAGE)
        if not p.locator('#abc-shortcut').is_visible():
            p.tap('[data-tablet=luna]')
            p.tap('[data-choice=luna-play]')

    def enter():
        p.tap('#abc-shortcut')
        p.tap('[data-abc-page="2"]')
        p.tap('[data-visit=cats]')

    def tap(action):
        cats.locator(f'[data-cat="{action}"]').tap()

    def card(number):
        return album.locator(f'[data-card="{number}"]')

    def board():
        return p.evaluate("FarmLife.get('abcHouse',{}).kittens.board")

    p.clock.set_fixed_time('2026-12-15T12:00:00Z')
    start()
    # Store the original board format without album data, one move before a win.
    move = p.evaluate("""() => {
        const E=ABCCatEngine, s=E.create(80);
        let last;
        while (!s.won) {
            last=E.hint(s);
            E.move(s,last.from,last.to);
        }
        E.undo(s);
        FarmLife.set('abcHouse',{tickets:9,kittens:{board:E.save(s)}});
        return [last.from,last.to];
    }""")
    enter()
    before = board()
    source = cats.locator(f'[data-perch="{move[0]}"]')
    source.tap()
    tap('album')
    expect(progress).to_contain_text('27/146')
    expect(album.locator('[data-card]')).to_have_count(146)
    expect(card(1)).to_contain_text('Mocha')
    expect(card(27)).to_contain_text('Eggplant')
    for number, level in enumerate((81, 86, 91), 28):
        expect(card(number)).to_contain_text('???')
        expect(card(number)).to_contain_text(f'Unlock at {level}')
    card(146).scroll_into_view_if_needed()
    expect(card(146)).to_be_in_viewport()
    tap('limited')
    expect(progress).to_contain_text('0/12')
    expect(album.locator('[data-card]')).to_have_count(12)
    tap('regular')
    expect(progress).to_contain_text('27/146')
    tap('previous')
    expect(progress).to_contain_text('0/12')
    p.evaluate('ABCHouse.back()')
    expect(progress).to_contain_text('27/146')
    expect(card(146)).to_be_in_viewport()
    p.evaluate('ABCHouse.back()')
    expect(album).to_be_hidden()
    expect(source).to_have_attribute('aria-pressed', 'true')
    assert board() == before

    # The final tap grants both rewards, even before advancing to level 81.
    cats.locator(f'[data-perch="{move[1]}"]').tap()
    cats.locator('.cs-victory [data-cat=album]').tap()
    tap('regular')
    expect(progress).to_contain_text('28/146')
    expect(card(28)).not_to_contain_text('???')
    tap('limited')
    expect(progress).to_contain_text('1/12')
    expect(card(12)).not_to_contain_text('???')
    tap('close')
    expect(cats.locator('[data-cat=next]')).to_be_visible()
    tap('next')
    assert board()['level'] == 81
    tap('settings')
    tap('language')
    tap('close')
    current = board()
    # A new month keeps December's cat and still needs a win for January's.
    p.clock.set_fixed_time('2027-01-15T12:00:00Z')
    start()
    enter()
    assert board() == current
    expect(p.locator('#abc-total')).to_have_text('12')
    expect(cats).to_have_attribute('lang', 'zh-Hans')
    tap('album')
    tap('regular')
    expect(progress).to_contain_text('28/146')
    expect(card(28)).not_to_contain_text('???')
    expect(card(29)).to_contain_text('86')
    expect(card(29)).not_to_contain_text('Unlock at')
    tap('limited')
    expect(progress).to_contain_text('1/12')
    expect(card(12)).not_to_contain_text('???')
    expect(card(1)).to_contain_text('???')
    tap('close')
    assert board() == current
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            play(browser)
            print('PASS Cutie Sort album, legacy saves, rewards, language and offline reload')
