"""Play Number friends on an offline tablet, including both age-specific saves."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

PAGE = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()


def play(browser):
    p = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True,
                         has_touch=True, reduced_motion='reduce')
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.set_default_timeout(8000)
    p.set_default_navigation_timeout(90000)
    p.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));""")
    p.context.set_offline(True)
    room = p.locator('#abc-math')

    def enter():
        p.goto(PAGE)
        if not p.locator('#abc-shortcut').is_visible():
            p.tap('[data-tablet=luna]')
            p.tap('[data-choice=luna-play]')
        p.tap('#abc-shortcut')

    def count(mode):
        p.tap('[data-visit=count]')
        p.tap(f'[data-game=count] .an-tools [data-math={mode}]')
        expect(room).to_have_attribute('data-mode', mode)

    def tap(selector):
        room.locator(selector).tap()

    def change(index, value):
        tap(f'[data-operand="{index}"]')
        tap(f'[data-pick="{value}"]')

    def join(total, groups, han):
        tap('[data-join]')
        expect(room.locator(f'[data-result="{total}"] [lang=zh-CN]')).to_have_text(han)
        assert room.locator('.an-array [data-unit]').count() == total
        assert room.locator('.an-array [data-group]').evaluate_all('rows=>rows.map(r=>r.children.length)') == groups

    def hear(voice, words):
        p.evaluate('window.clips=[]')
        tap(f'[data-voice={voice}]')
        p.wait_for_function('n=>clips.length>=n', arg=len(words))
        assert p.evaluate('clips') == words

    def tickets():
        return int(p.text_content('#abc-total'))

    def challenge(op, choices):
        # Work out the answer from the two visible operands, independently of the grid.
        expect(room.locator('.an-eq > b')).to_have_text(op)
        a, b = map(int, room.locator('[data-operand] .an-label b:first-child').all_text_contents())
        answer = a + b if op == '+' else a * b
        before = tickets()
        assert room.locator('[data-choice]').count() == choices
        assert room.locator('.an-array [data-unit]').count() == answer
        tap('[data-operand="0"]')
        assert not room.locator('[data-pick],[data-join],[data-result],[data-more]').count()
        wrong = room.locator(f'[data-choice]:not([data-choice="{answer}"])').first
        wrong.tap()
        wrong.tap()
        correct = room.locator(f'[data-choice="{answer}"]')
        expect(correct.locator('.ad-hand')).to_be_visible()
        assert tickets() == before
        # Two taps while the operands are still moving must only pay once.
        p.emulate_media(reduced_motion='no-preference')
        correct.evaluate('button=>{button.click();button.click()}')
        expect(room.locator(f'[data-result="{answer}"]')).to_be_visible()
        p.emulate_media(reduced_motion='reduce')
        tap('.an-name')
        assert tickets() == before + 3

    enter()
    count('meet')
    # Observe the keys of the real bundled clips going to the offline decoder.
    p.evaluate("""() => {
        const decode=window.atob;
        window.clips=[];
        window.atob=data=>{
            for(const lang of ['english','mandarin']){
                const bank=ABCSounds[lang] || {};
                const key=Object.keys(bank).find(k=>bank[k]===data);
                if(key)clips.push(key);
            }
            return decode(data);
        };
    }""")
    for n, han in enumerate('零一二三四五六七八九十'):
        tap(f'[data-pick="{n}"]')
        expect(room.locator('.an-name [lang=zh-CN]')).to_have_text(han)
        units = room.locator('.an-hero [data-unit]')
        assert units.evaluate_all('us=>us.map(u=>+u.dataset.unit)') == list(range(1, n + 1))
        if n == 0:
            hear('both', ['zero', 'líng'])
    tap('.an-hero [data-unit="3"]')
    expect(room.locator('.an-name [lang=zh-CN]')).to_have_text('三')
    assert room.locator('.an-hero .an-dim').count() == 7
    tap('.an-name')
    assert not room.locator('.an-hero .an-dim').count()

    tap('[data-math=plus]')
    join(17, [10, 7], '十七')
    hear('english', ['seventeen'])
    hear('mandarin', ['shí', 'qī'])
    tap('[data-math=times]')
    join(70, [10] * 7, '七十')
    hear('mandarin', ['qī', 'shí'])
    tap('[data-more]')
    change(0, 0)
    join(0, [], '零')
    tap('[data-more]')
    change(0, 10)
    change(1, 10)
    join(100, [10] * 10, '一百')
    assert tickets() == 0
    tap('[data-math=quiz]')
    challenge('+', 2)
    tap('[data-more]')
    challenge('×', 2)
    for mode in ['times', 'plus', 'meet']:
        assert p.evaluate('ABCHouse.back()')
        expect(room).to_have_attribute('data-mode', mode)
        assert tickets() == 6
    p.evaluate('ABCHouse.back()')
    expect(room).to_be_hidden()
    expect(p.locator('.abc-patch button:enabled')).to_have_count(1)

    p.tap('#abc-exit')
    p.tap('#abc-ages [data-age="4"]')
    count('quiz')
    assert tickets() == 0
    challenge('+', 3)
    tap('[aria-label=Back]')
    p.tap('#abc-exit')
    p.tap('#abc-ages [data-age="3"]')
    enter()
    count('quiz')
    assert tickets() == 6
    expect(room.locator('[data-voice=mandarin]')).to_have_attribute('aria-pressed', 'true')
    assert p.evaluate('FarmLife.get("abcHouse",{}).rounds.numbers') == 2
    assert p.evaluate('FarmLife.get("abcHouseFour",{}).rounds.numbers') == 1
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            play(browser)
            print('PASS number friends, bilingual arithmetic, quizzes and age-specific rewards')
