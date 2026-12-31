"""Grade actual finger strokes in both houses, with the phone offline."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright


URL = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()


def run(browser):
    page = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True,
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
    touch = page.context.new_cdp_session(page)

    def finger(*points):
        # Coordinates refer to the 112 x 112 paper. The test never writes the
        # ink or reads any private scoring or threshold variables.
        box = page.locator('#abc-ink').bounding_box()
        for i, (x, y) in enumerate(points):
            touch.send('Input.dispatchTouchEvent', dict(type='touchMove' if i else 'touchStart',
                touchPoints=[dict(x=box['x'] + x*box['width']/112, y=box['y'] + y*box['height']/112, id=1)]))
        touch.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))

    def tickets():
        return int(page.inner_text('#abc-total'))

    def glyph():
        return page.inner_text('#abc-character')

    def choose(deck, letter):
        page.tap('#abc-cards')
        page.locator('.abc-tabs button').filter(has_text=deck).first.tap()
        page.locator('.abc-picks button').filter(has=page.get_by_text(letter, exact=True)).first.tap()
        assert glyph() == letter

    def age(number):
        button = page.locator(f'#abc-ages button[data-age="{number}"]')
        if button.get_attribute('aria-pressed') != 'true':
            button.tap()
        assert page.evaluate('ABCHouse.age()') == number
        page.tap('[data-visit=trace]')
        page.evaluate('document.fonts.ready.then(()=>true)')

    def control(won=False):
        assert not page.locator('#abc-next').count()
        assert not page.locator('.abc-controls').get_by_role('button', name='Next').count()
        button = page.locator('#abc-submit')
        label = 'Continue' if won else 'Submit'
        assert button.inner_text() == label and button.is_enabled(), (glyph(), label, button.inner_text())
        assert button.evaluate(r"""b=>{
          const [r,g,blue]=getComputedStyle(b).backgroundColor.match(/\d+/g).map(Number);
          const rect=b.getBoundingClientRect();
          return g>r && g>blue && rect.width>=44 && rect.height>=40 &&
            b.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2));
        }"""), (glyph(), label)

    def reject_blank_and_scribble():
        before, letter = tickets(), glyph()
        control()
        page.tap('#abc-submit')
        assert tickets() == before and glyph() == letter
        control()
        # A single back-and-forth stroke covers almost the whole card.
        finger(*[(x, y) for i, y in enumerate(range(8, 106, 7))
                 for x in ((7, 105) if i % 2 == 0 else (105, 7))])
        assert tickets() == before
        page.tap('#abc-submit')
        assert tickets() == before and glyph() == letter
        control()
        page.tap('#abc-erase')

    def finish(*strokes):
        before, letter = tickets(), glyph()
        control()
        for stroke in strokes:
            finger(*stroke)
        if tickets() == before:
            page.tap('#abc-submit')
        assert tickets() == before + 3 and glyph() == letter, (letter, page.inner_text('#abc-message'))
        control(True)
        # A second stroke after success cannot earn the same award twice.
        finger((40, 45), (62, 60))
        assert tickets() == before + 3
        page.tap('#abc-submit')
        assert tickets() == before + 3 and glyph() != letter
        control()

    page.tap('#abc-shortcut')
    for number in (3, 4):
        age(number)
        assert tickets() == 0
        choose('First words', '一')
        reject_blank_and_scribble()
        # A line just below the guide can be recognized more generously when
        # the child asks for a check. A little more drift separates the ages.
        for offset, accepted in [(8, True), (9, number == 3), (11, False)]:
            before = tickets()
            finger((13, 56+offset), (99, 56+offset))
            assert tickets() == before
            page.tap('#abc-submit')
            assert tickets() == before + (3 if accepted else 0), (number, offset)
            control(accepted)
            page.tap('#abc-erase')
        finger((14, 60), (48, 54), (98, 57))
        control(True)
        page.tap('#abc-submit')
        assert glyph() == '二'

        choose('Heisig', '门')
        assert page.locator('#abc-chinese [data-form=simplified]').is_visible()
        finger((23, 16), (34, 29))
        draft = page.locator('#abc-ink').evaluate('c=>c.toDataURL()')
        page.tap('[data-form=traditional]')
        assert glyph() == '門' and page.locator('#abc-ink').evaluate('c=>c.toDataURL()') != draft
        page.tap('[data-form=simplified]')
        assert glyph() == '门' and page.locator('#abc-ink').evaluate('c=>c.toDataURL()') == draft
        finish([(20, 36), (22, 63), (19, 98)], [(44, 19), (89, 17), (91, 94), (72, 96)])
        page.tap('#abc-prev')
        page.tap('[data-form=traditional]')
        assert glyph() == '門'
        reject_blank_and_scribble()
        finish([(17, 98), (19, 17)], [(19, 17), (47, 18), (46, 49)],
               [(19, 31), (47, 33)], [(19, 47), (46, 49)],
               [(62, 17), (64, 48)], [(62, 17), (91, 18), (92, 94), (74, 95)],
               [(63, 32), (92, 31)], [(64, 49), (92, 47)])
        page.tap('#abc-sound-tab')
        assert not page.locator('#abc-chinese').is_visible() and glyph() == 'A'
        reject_blank_and_scribble()
        finish([(26, 94), (41, 54), (56, 19)], [(54, 19), (71, 57), (85, 94)], [(34, 68), (77, 65)])
        assert glyph() == 'B'
        if number == 3:
            # Leave age four on B for the reload check below.
            for _ in range(7):
                page.tap('#abc-exit')
            assert page.locator('#abc-yard').is_visible()
        print('PASS ABC House Age', number, 'offsets, both scripts, Latin and single award')

    earned = tickets()
    page.reload()
    page.tap('#abc-shortcut')
    assert page.evaluate('ABCHouse.age()') == 4 and tickets() == earned
    age(4)
    assert glyph() == 'B'
    page.tap('#abc-meaning-tab')
    assert page.locator('[data-form=traditional]').get_attribute('aria-pressed') == 'true'
    page.tap('#abc-exit')
    assert glyph() == 'B'
    page.tap('#abc-exit')
    page.tap('#abc-exit')
    page.evaluate("ABCHouse.open('btsHouse')")
    assert page.evaluate('ABCHouse.age()') == 3
    for number in (3, 4):
        age(number)
        assert tickets() == 0 and not page.locator('#abc-chinese').is_visible()
        assert glyph() == 'ㅏ'
        reject_blank_and_scribble()
        finish([(47, 15), (43, 60), (46, 96)], [(46, 52), (69, 50)])
        page.locator('#abc-hangul button').nth(1).tap()
        assert glyph() == 'ㄱ'
        finish([(28, 35), (80, 33), (82, 78)])
        page.locator('#abc-hangul button').nth(2).tap()
        assert glyph() == '알'
        reject_blank_and_scribble()
        finish([(38, 19), (24, 23), (18, 36), (26, 47), (39, 51), (53, 46), (56, 36), (51, 23), (38, 19)],
               [(76, 14), (79, 55)], [(77, 34), (94, 35)],
               [(28, 65), (78, 64), (77, 79)], [(78, 79), (31, 80), (30, 95), (83, 94)])
        assert tickets() == 9
        for tab in (1, 0):
            page.tap('#abc-exit')
            assert page.locator('#abc-hangul button').nth(tab).get_attribute('aria-pressed') == 'true'
        page.tap('#abc-exit')
        print('PASS BTS House Age', number, 'Hangul vowel, consonant and syllable')
    page.reload()
    page.evaluate("ABCHouse.open('btsHouse')")
    assert page.evaluate('ABCHouse.age()') == 4 and tickets() == 9
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
