"""Recover unfinished ABC activities after off-centre, repeated and stray taps."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def exercise(p):
    def saved():
        return p.evaluate("FarmLife.get('abcHouse',{})")

    def room(name):
        p.tap(f'[data-visit={name}]')

    def home():
        p.tap('#abc-exit')
        expect(p.locator('#abc-yard')).to_be_visible()

    def tap_edge(selector, dx=5):
        box = p.locator(selector).bounding_box()
        p.touchscreen.tap(box['x'] + dx, box['y'] + box['height'] / 2)

    def skip():
        tap_edge('#abc-play section:visible .abc-finish button:has-text("Next")')

    def undo():
        tap_edge('#abc-play section:visible .ad-undo')

    room('trace')
    box = p.locator('#abc-ink').bounding_box()
    session = p.context.new_cdp_session(p)
    for i, (x, y) in enumerate([(13, 85), (29, 73), (42, 59), (55, 41)]):
        pt = dict(x=box['x'] + x * box['width']/112, y=box['y'] + y * box['height']/112)
        session.send('Input.dispatchTouchEvent', dict(type='touchMove' if i else 'touchStart', touchPoints=[pt]))
    session.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
    ink = "document.querySelector('#abc-ink').toDataURL()"
    progress = "document.querySelector('#abc-progress').value"
    stroke, amount = p.evaluate(ink), p.evaluate(progress)
    assert amount > 0
    tap_edge('#abc-cards')
    p.locator('.abc-picks button').nth(1).tap()
    assert p.evaluate(progress) == 0
    tap_edge('#abc-prev')
    assert (p.evaluate(ink), p.evaluate(progress)) == (stroke, amount)
    tap_edge('#abc-erase')
    expect(p.locator('#abc-again')).to_have_text('Undo')
    assert p.evaluate(progress) == 0
    p.tap('#abc-sound-tab')
    p.tap('#abc-meaning-tab')
    p.tap('#abc-erase')
    assert (p.evaluate(ink), p.evaluate(progress)) == (stroke, amount)
    for screen in ['#abc-sound-tab[aria-pressed=true]', '#abc-meaning-tab[aria-pressed=true]',
                   '#abc-library', '#abc-ink']:
        p.tap('#abc-exit')
        expect(p.locator(screen)).to_be_visible()
    assert (p.evaluate(ink), p.evaluate(progress)) == (stroke, amount)
    home()

    # Slightly miss a sail, skip twice, rotate and go home. Keep the exact block.
    room('build')
    p.tap('.abc-bin [aria-label="Red sail"]')
    tap_edge('.abc-mat [data-piece="2"]', -7)
    expect(p.locator('.abc-mat [data-piece="2"]')).to_be_disabled()
    skip()
    skip()
    p.set_viewport_size({'width': 480, 'height': 320})
    home()
    if p.locator('#abc-shortcut').count():
        # In Ancestral a second Home tap exits the house.
        p.tap('#abc-exit')
        p.tap('#abc-shortcut')
    room('build')
    undo()
    expect(p.locator('.abc-postcard span')).to_have_text('Boat')
    expect(p.locator('.abc-mat [data-piece="2"]')).to_be_disabled()
    assert saved()['rounds']['build'] == 0 and saved()['tickets'] == 0
    for i in [0, 1, 3]:
        p.tap(f'.abc-bin [data-piece="{i}"]')
        p.tap(f'.abc-mat [data-piece="{i}"]')
    expect(p.locator('.ad-undo')).to_have_count(0)
    assert saved()['tickets'] == 3
    home()

    room('twins')
    p.tap('.abc-doors button')
    animal = p.locator('.abc-open').get_attribute('aria-label')
    skip()
    undo()
    expect(p.locator('.abc-open')).to_have_attribute('aria-label', animal)
    home()
    room('find')
    p.tap('.abc-pictures button:not([aria-label=tree])')
    skip()
    p.tap('[data-voice=english]')
    undo()
    expect(p.locator('[data-voice=english]')).to_have_attribute('aria-pressed', 'true')
    expect(p.locator('.abc-heard')).to_have_count(1)
    home()
    room('puppies')
    p.tap('.pup-choices [aria-label=Duck]')
    skip()
    undo()
    expect(p.locator('.pup-tried')).to_have_attribute('aria-label', 'Duck')
    home()

    # Numbers opens the quiz directly. Both exit paths return to the yard
    # without opening the carrot board or advancing either round.
    before = saved()
    for escape in (False, True):
        room('count')
        expect(p.locator('#abc-math')).to_have_attribute('data-mode', 'quiz')
        expect(p.locator('#abc-math [data-choice]')).to_have_count(2)
        expect(p.locator('#abc-math [data-math]')).to_have_count(0)
        if escape:
            p.keyboard.press('Escape')
        else:
            p.tap('#abc-math [aria-label=Back]')
        expect(p.locator('#abc-math')).to_have_count(0)
        expect(p.locator('#abc-yard')).to_be_visible()
        assert saved()['rounds'] == before['rounds'] and saved()['tickets'] == before['tickets']
    room('trace')
    p.tap('[data-room=count]')
    p.tap('[data-game=count] [data-math=write]')
    p.tap('#abc-math [data-math=more]')
    p.tap('#abc-math [aria-label=Back]')
    expect(p.locator('#abc-math')).to_have_attribute('data-mode', 'write')
    p.keyboard.press('Escape')
    p.tap('.abc-patch button')
    skip()
    p.tap('#abc-helper')
    p.tap('[data-family=turns]')
    p.tap('.abc-patch button')
    p.set_viewport_size({'width': 320, 'height': 480})
    skip()
    undo()
    expect(p.locator('[data-game=count] .ad-turn b')).to_have_text('Mommy')
    expect(p.locator('.abc-patch button:disabled')).to_have_count(1)
    p.tap('.abc-patch button:enabled')
    assert saved()['tickets'] == 9
    p.tap('#abc-exit')
    expect(p.locator('#abc-ink')).to_be_visible()
    home()

    room('garden')
    p.tap('[data-plant="0"]')
    puzzle = saved()['garden']['height']
    p.tap('[data-grow=free]')
    p.tap('[data-plant="1"]')
    p.tap('[data-action=reset]')
    assert saved()['garden']['plot'] == [1, 1]
    p.tap('#abc-exit')
    assert saved()['garden']['height'] == puzzle
    home()
    room('garden')
    p.tap('[data-grow=free]')
    p.tap('[data-action=undo]')
    p.tap('#abc-exit')
    home()
    room('garden')
    p.tap('[data-grow=puzzle]')
    assert saved()['garden']['height'] == puzzle and saved()['garden']['plot'] == [1, 2]
    home()

    room('dress')
    p.tap('.dress-items [aria-label=Astronaut]')
    look = saved()['look']
    for label in ('Reset to Luna', 'Surprise outfit'):
        p.tap(f'.dress-actions [aria-label="{label}"]')
        home()
        if p.locator('#abc-shortcut').count():
            p.tap('#abc-exit')
            p.tap('#abc-shortcut')
        room('dress')
        p.tap('.dress-actions [aria-label=Undo]')
        assert saved()['look'] == look
    home()

    p.tap('#abc-together')
    p.tap('[data-race=Mena]')
    p.tap('[data-race=back]')
    p.tap('[data-race=Everly]')
    p.tap('[data-race=ready]')
    word = p.locator('[data-race=listen]').inner_text().split()[1]
    p.tap(f'.race-pictures [aria-label="{word}"]')
    expect(p.locator('.race-score b').first).to_have_text('1')
    p.tap('[data-race=back]')
    assert p.locator('#abc-duel header button').evaluate_all(
        'buttons=>buttons.length===2 && buttons.every(b=>b.scrollWidth<=b.clientWidth+1)')
    p.tap('[data-race=keep]')
    expect(p.locator('.race-score b').first).to_have_text('1')
    p.tap('[data-race=back]')
    p.tap('[data-race=quit]')
    expect(p.locator('#abc-yard')).to_be_visible()
    assert saved()['tickets'] == 9


if __name__ == '__main__':
    url = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        page = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        page.set_default_timeout(7000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
            localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));""")
        page.context.set_offline(True)
        page.goto(url, timeout=90000)
        page.tap('[data-tablet=luna]')
        page.tap('[data-choice=luna-play]')
        page.tap('#abc-shortcut')
        exercise(page)
        # Leaving two resets pending must not offer Luna's work to a new player.
        page.tap('[data-visit=dress]')
        page.tap('.dress-actions [aria-label="Reset to Luna"]')
        page.tap('#abc-exit')
        page.tap('[data-visit=garden]')
        page.tap('[data-grow=free]')
        page.tap('[data-action=reset]')
        page.tap('#abc-exit')
        page.tap('#abc-exit')
        page.tap('#abc-exit')
        page.evaluate("FarmKin.start('jason'); ABCHouse.open()")
        page.tap('[data-visit=dress]')
        expect(page.locator('.dress-actions [aria-label="Reset to Luna"]')).to_be_visible()
        page.tap('#abc-exit')
        page.tap('[data-visit=garden]')
        page.tap('[data-grow=free]')
        expect(page.locator('[data-action=reset]')).to_be_disabled()
        assert not errors, errors
    print('PASS ABC House near misses, undo, skipped games, turn order and race exits')
