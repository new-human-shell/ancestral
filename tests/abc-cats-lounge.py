"""Play the level 88 parlor offline, including gifts, chairs, boosts and relaunch."""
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
    shelves = cats.locator('.cs-shelves')
    gifts = shelves.locator('[data-coat="10"]')
    sleeping = shelves.locator('.cs-asleep')
    chairs = cats.locator('.cs-chairs')
    targets = cats.locator('.cs-attic [data-home]')

    def start(fish=None):
        p.goto(PAGE)
        if not p.locator('#abc-shortcut').is_visible():
            p.tap('[data-tablet=luna]')
            p.tap('[data-choice=luna-play]')
        if fish is not None:
            p.evaluate("""fish => FarmLife.set('abcHouse',{tickets:9,kittens:{
                board:ABCCatEngine.save(ABCCatEngine.create(88)),fish}})""", fish)
        p.tap('#abc-shortcut')
        p.tap('[data-abc-page="2"]')
        p.tap('[data-visit=cats]')

    def saved():
        return p.evaluate("FarmLife.get('abcHouse',{}).kittens")

    def button(action):
        return cats.locator(f'[data-cat="{action}"]')

    def perch(i):
        return cats.locator(f'[data-perch="{i}"]')

    def tap(action):
        button(action).tap()

    def hinted_move():
        tap('hint')
        for _ in range(2):
            cats.locator('[data-perch].cs-here').tap()

    def buy(price):
        expect(button('buy')).to_have_text(str(price))
        expect(button('buy')).to_be_enabled()
        tap('buy')

    # Five guided moves reach the position in the reference screenshots.
    start(379)
    expect(shelves.locator('[data-perch]')).to_have_count(16)
    expect(chairs.locator('[data-perch]')).to_have_count(4)
    for _ in range(5):
        hinted_move()
    expect(cats.locator('.cs-level')).to_contain_text('Level 88')
    expect(sleeping).to_have_count(4)
    expect(sleeping.locator('.cs-cat')).to_have_count(24)
    expect(perch(20).locator('[data-coat="7"]')).to_have_count(1)
    expect(gifts).to_have_count(4)
    assert targets.evaluate_all('a => a.map(n=>+n.dataset.home)') == [3, 1]
    expect(button('undo')).to_have_text('3')
    expect(button('shuffle')).to_have_text('1')
    expect(button('wallet')).to_have_text('379')
    reference = saved()
    sleeping.first.tap()
    expect(cats.locator('.cs-prompt')).to_have_text('Sleeping')
    tap('extra')
    expect(button('buy')).to_have_text('1000')
    expect(button('buy')).to_be_disabled()
    tap('close')
    assert saved() == reference

    # A chair separates a single blue cat from its group. A shuffle preserves
    # sleeping families, and undo restores the exact gifts and occupied seat.
    perch(7).tap()
    perch(21).tap()
    expect(perch(7).locator('.cs-cat')).to_have_count(3)
    expect(perch(21).locator('[data-coat="3"]')).to_have_count(1)
    tap('undo')
    tap('shuffle')
    expect(sleeping).to_have_count(4)
    expect(button('shuffle')).to_have_text('+')
    tap('shuffle')
    expect(button('buy')).to_have_text('100')
    tap('close')
    tap('undo')
    assert saved()['board'] == reference['board']
    for _ in range(3):
        hinted_move()
    expect(gifts).to_have_count(3)
    expect(perch(13).locator('[data-coat="7"]')).to_have_count(1)
    assert targets.evaluate_all('a => a.map(n=>+n.dataset.home)') == [1, 0]
    tap('undo')
    expect(gifts).to_have_count(4)
    expect(button('undo')).to_have_text('+')
    tap('undo')
    expect(button('buy')).to_have_text('25')
    tap('close')
    tap('settings')
    for name in ('soft', 'sound', 'music', 'haptics'):
        tap(name)
    tap('home')
    expect(p.locator('#abc-yard')).to_be_visible()
    current = saved()
    start()
    assert saved() == current
    expect(cats).to_have_attribute('data-style', 'soft')
    tap('settings')
    for name in ('sound', 'music', 'haptics'):
        expect(button(name)).to_have_attribute('aria-pressed', 'false' if name == 'sound' else 'true')
    tap('close')
    # No purchased slot or booster is needed. Seven crowned families on
    # this route earn 70 more fish than the 50-fish base award.
    for _ in range(60):
        if button('next').count():
            break
        hinted_move()
    expect(button('next')).to_be_visible()
    expect(sleeping).to_have_count(13)
    expect(gifts).to_have_count(0)
    assert saved()['fish'] == 379 + 120
    start()
    expect(p.locator('#abc-total')).to_have_text('12')
    expect(button('next')).to_be_visible()
    tap('next')
    state = saved()
    assert state['board']['level'] == 89 and state['fish'] == 499
    assert (state['undos'], state['shuffles']) == (3, 1)

    # Purchases survive both a restart and a cold reload, with no second charge.
    start(1400)
    chairs.locator('.cs-locked').tap()
    buy(150)
    shelves.locator('.cs-locked').tap()
    buy(250)
    tap('extra')
    buy(1000)
    expect(button('wallet')).to_have_text('0')
    expect(button('extra')).to_be_disabled()
    perch(0).tap()
    perch(23).tap()
    expect(perch(23).locator('.cs-cat')).to_have_count(1)
    tap('settings')
    tap('restart')
    tap('reset')
    start()
    expect(shelves.locator('[data-perch]')).to_have_count(17)
    expect(cats.locator('[data-perch].cs-locked')).to_have_count(0)
    expect(chairs.locator('.cs-cat')).to_have_count(0)
    assert saved()['fish'] == 0 and saved()['board']['turns'] == []
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            play(browser)
            print('PASS Cutie Sort level 88, prizes, chairs, sleeping rows, boosts and offline saves')
