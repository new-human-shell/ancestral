"""Play Age 4 offline, then check that the original age and its tickets survived."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()


def run(browser):
    page = browser.new_page(viewport={'width': 320, 'height': 568}, is_mobile=True,
                            has_touch=True, reduced_motion='reduce')
    page.set_default_timeout(8000)
    page.set_default_navigation_timeout(90000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));""")
    page.context.set_offline(True)
    page.goto(URL)
    page.tap('[data-tablet=luna]')
    page.tap('[data-choice=luna-play]')
    page.tap('#abc-shortcut')

    def tickets():
        return int(page.inner_text('#abc-total'))

    def next_round(name):
        page.locator(f'[data-game={name}] .abc-finish button:not(.ad-again,.ad-undo)').evaluate('b=>b.click()')

    def carrots():
        before = tickets()
        page.tap('[data-visit=trace]')
        page.tap('[data-room=count]')
        assert tickets() == before

    assert page.evaluate('ABCHouse.age()') == 3
    carrots()
    page.tap('.abc-patch button')
    assert tickets() == 3
    page.tap('#abc-exit')
    page.tap('#abc-exit')
    page.tap('#abc-ages [data-age="4"]')
    assert page.evaluate('ABCHouse.age()') == 4
    assert tickets() == 0
    carrots()
    sums = set()
    for i in range(20):
        start = page.locator('.abc-patch button:disabled').count()
        extra = page.locator('.abc-patch button:enabled').count()
        assert 1 <= extra <= 5 and 1 <= start < start + extra <= 10
        sums.add((start, extra))
        page.locator('.abc-patch button:enabled').evaluate_all('bs=>bs.forEach(b=>b.click())')
        assert page.locator('.ad-answers button').count() == 3
        if not i:
            page.tap(f'.ad-answers button:not([data-answer="{extra}"])')
            assert tickets() == 0
        page.locator(f'.ad-answers [data-answer="{extra}"]').evaluate('b=>b.click()')
        assert tickets() == 3*(i+1)
        next_round('count')
    assert len(sums) == 20

    page.tap('[data-room=find]')
    page.tap('[data-voice=english]')
    for i in range(19):
        assert page.locator('.abc-pictures button').count() == 4
        assert page.locator('.ad-series b').count() == (2 if i < 6 else 3 if i < 18 else 4)
        if i in (0, 6, 18):
            before = tickets()
            for _ in range(page.locator('.ad-series b').count()):
                # A riddle names the answer only after asking for help.
                page.locator('[data-game=find]').evaluate('el=>el.hint()')
                word = page.locator('.abc-pictures [data-help]').get_attribute('aria-label')
                assert page.inner_text('.abc-question strong') == f'Tap the {word}.'
                page.tap(f'.abc-pictures [aria-label="{word}"]')
            assert tickets() == before + 3
            page.tap('[data-game=find] .ad-again')
            assert not page.locator('.abc-pictures .abc-match').count()
            assert tickets() == before + 3
        next_round('find')

    page.tap('[data-room=twins]')
    assert page.locator('.abc-doors button').count() == 6
    next_round('twins')
    assert page.locator('.abc-doors button').count() == 6

    page.tap('[data-room=puppies]')
    answers = ['Two sheep', 'Cow and sheep', 'Medium poodle', 'Two paw prints', 'Three puppies',
               'Duck and pig', 'Two paw prints', 'Jumping kelpie', 'Duck and sheep', 'One puppy',
               'Three sheep', 'Small poodle', 'Pig and sheep', 'Three paw prints', 'One sheep',
               'Four paw prints']
    for answer in answers:
        before = tickets()
        assert page.locator('.pup-choices button').count() == 3
        page.locator(f'.pup-choices [aria-label="{answer}"]').evaluate('b=>b.click()')
        assert tickets() == before + 3, answer
        next_round('puppies')

    page.tap('[data-room=build]')
    for i, model in enumerate(['Castle', 'Truck', 'Rocket', 'Train', 'Yay Yay Yay House', 'Boat', 'House']):
        assert page.inner_text('.abc-postcard span') == model
        before = tickets()
        for piece in range(page.locator('.abc-bin button').count()):
            page.tap(f'.abc-bin [data-piece="{piece}"]')
            assert not page.locator('.abc-fit').count()
            page.tap(f'.abc-mat [data-piece="{piece}"]')
        assert tickets() == before + 3
        next_round('build')

    page.tap('[data-room=cats]')
    assert page.inner_text('.cs-level').startswith('Level 2')
    page.tap('[data-cat=back]')
    page.tap('#abc-together')
    page.tap('[data-race=Everly]')
    page.tap('[data-race=ready]')
    assert page.locator('.race-pictures button').count() == 4
    page.tap('[data-race=back]')
    page.tap('[data-race=quit]')
    old = tickets()
    page.reload()
    # Ancestral can finish restoring the player after the browser load event.
    # Wait for Luna's actual header before applying the shorter tap timeout.
    assert not errors, errors
    page.locator('#abc-shortcut').wait_for(state='visible', timeout=30000)
    assert page.evaluate('FarmLife.role') == 'luna'
    page.tap('#abc-shortcut')
    assert page.evaluate('ABCHouse.age()') == 4 and tickets() == old
    page.tap('#abc-ages [data-age="3"]')
    assert tickets() == 3
    carrots()
    assert page.locator('.abc-patch button:enabled').count() == 2

    # The same picture IDs and linked race packets should yield Korean words
    # only in the concert edition, even if this page opened ABC House first.
    page.tap('#abc-exit')
    page.tap('#abc-exit')
    page.tap('#abc-exit')
    page.evaluate("ABCHouse.open('btsHouse')")
    page.tap('#abc-ages [data-age="4"]')
    page.tap('[data-visit=count]')
    page.tap('#abc-math [data-math=more]')
    page.tap('#abc-math [data-math=carrots]')
    assert tickets() == 0
    assert page.inner_text('.abc-bubble [lang=ko]') == '셋'
    assert page.inner_text('[data-room=trace] b') == 'Hangul'
    page.tap('[data-room=find]')
    page.tap('[data-voice=korean]')
    # Fan Chant alternates names and vocabulary. Visit the picture round.
    assert page.inner_text('.abc-question [lang=ko]') == '김남준'
    page.tap('.abc-pictures [data-member=rm]')
    page.tap('.abc-pictures [data-member=jin]')
    next_round('find')
    assert page.inner_text('.abc-question [lang=ko]') == '나무'
    assert page.evaluate("ABCPlay.words('木','korean')") == [['korean', '나무']]
    page.tap('#abc-helper')
    page.tap('[data-adult=jk]')
    page.tap('[data-family=turns]')
    page.tap('.abc-pictures [aria-label=tree]')
    assert page.locator('.ad-turn .band-jk').is_visible()
    page.tap('#abc-together')
    page.tap('[data-race=Everly]')
    page.tap('[data-race=ready]')
    assert page.locator('.race-score .band-rm').is_visible()
    assert page.locator('[data-race=listen] [lang=ko]').is_visible()
    page.tap('[data-race=back]')
    page.tap('[data-race=quit]')
    page.tap('[data-room=cats]')
    page.tap('[data-cat=settings]')
    page.tap('[data-cat=language]')
    assert page.locator('#abc-cats').get_attribute('lang') == 'ko'
    page.tap('[data-cat=close]')
    page.tap('[data-cat=back]')
    assert page.locator('#abc-yard').is_visible()
    page.tap('#abc-exit')
    page.tap('#abc-shortcut')
    page.tap('[data-visit=find]')
    page.tap('[data-voice=mandarin]')
    assert '树' in page.inner_text('.abc-question [lang=zh-CN]')
    assert tickets() == 3
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
            print('PASS Age 4 games, puppy riddles, local races, separate saves and return to Age 3')
