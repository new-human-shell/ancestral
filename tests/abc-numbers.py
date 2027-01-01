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

    def quiz():
        p.tap('[data-visit=count]')
        expect(room).to_have_attribute('data-mode', 'quiz')
        expect(room.locator('.an-question')).to_be_visible()
        expect(room.locator('[data-ink],[data-math],.an-menu')).to_have_count(0)
        expect(room.get_by_role('button', name='Both')).to_have_attribute('aria-pressed', 'true')
        expect(room.get_by_role('button', name='Add', exact=True)).to_be_visible()
        expect(room.get_by_role('button', name='Multiply', exact=True)).to_be_visible()

    def practice(mode):
        tap(f'[data-operation={mode}]')
        expect(room).to_have_attribute('data-mode', mode)
        expect(room.locator(f'[data-operation={mode}]')).to_have_attribute('aria-pressed', 'true')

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
        tap('[data-math=more]')
        tap(f'[data-voice={voice}]')
        tap('[aria-label=Back]')
        p.evaluate('window.clips=[]')
        tap('.an-name')
        p.wait_for_function('n=>clips.length>=n', arg=len(words))
        assert p.evaluate('clips') == words

    def tickets():
        return int(p.text_content('#abc-total'))

    def challenge(op, choices):
        expect(room.locator('[data-math]')).to_have_count(0)
        # Work out the answer from the two visible operands, independently of the grid.
        if op == '+':
            expect(room.locator('.an-eq > b')).to_have_text(op)
            a, b = map(int, room.locator('[data-operand] > b').all_text_contents())
            assert room.locator('.an-eq [data-unit]').count() == a + b
        else:
            a, b = (room.locator(f'[data-operand="{i}"] [data-axis-unit]').count() for i in range(2))
            assert a and b
            expect(room.locator('.an-product [data-group]')).to_have_count(a)
            assert room.locator('.an-product [data-unit]').count() == a*b
            board = room.locator('.an-product')
            expect(board.locator('.an-counted')).to_have_count(0)
            if (a, b) == (2, 2) and choices == 2:
                # Touch the bottom right third, repeat an old square, then
                # finish with the bottom left. Check the actual offline clips.
                for unit, marked, word in [(1, [1], 'yī'), (2, [1, 2], 'èr'),
                                            (4, [1, 2, 4], 'sān'), (1, [1, 2, 4], 'sān'),
                                            (3, [1, 2, 3, 4], 'sì')]:
                    p.evaluate('window.clips=[]')
                    tap(f'.an-product [data-unit="{unit}"]')
                    expect(board.locator('text')).to_have_text(str(len(marked)))
                    assert board.locator('.an-counted').evaluate_all('xs=>xs.map(x=>+x.dataset.unit)') == marked
                    expect(board.locator('.an-current')).to_have_attribute('data-unit', str(unit))
                    p.wait_for_function('clips.length>0')
                    assert p.evaluate('clips') == [word]
            else:
                tap(f'.an-product [data-unit="{a*b}"]')
                expect(board.locator('text')).to_have_text('1')
                expect(board.locator('.an-counted')).to_have_count(1)
        answer = a + b if op == '+' else a * b
        before = tickets()
        assert room.locator('[data-choice]').count() == choices
        expect(room.locator('.an-cue')).to_have_text('Tap the answer')
        tap('[data-operand="0"]')
        if op == '×':
            expect(board.locator('.an-counted')).to_have_count(0)
            expect(board.locator('text')).to_have_text('×')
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
        expect(room.locator('[data-math]')).to_have_count(0)
        p.emulate_media(reduced_motion='reduce')
        tap('[data-result]')
        assert tickets() == before + 3

    enter()
    # The separate Count activity on the game strip still has its practice tools.
    p.tap('[data-visit=trace]')
    p.tap('[data-room=count]')
    p.tap('[data-game=count] [data-math=more]')
    tap('[data-math=meet]')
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

    tap('[data-math=more]')
    tap('[data-math=sum]')
    join(17, [10, 7], '十七')
    hear('english', ['seventeen'])
    hear('mandarin', ['shí', 'qī'])
    tap('[data-math=more]')
    tap('[data-math=groups]')
    join(70, [10] * 7, '七十')
    for unit, total in [(70, 1), (4, 2), (70, 2)]:
        tap(f'.an-array [data-unit="{unit}"]')
        expect(room.locator('.an-array [data-unit]:not(.an-dim)')).to_have_count(total)
        expect(room.locator('.an-sum strong')).to_contain_text(f'{total} ·')
    hear('mandarin', ['qī', 'shí'])
    tap('[data-more]')
    change(0, 0)
    join(0, [], '零')
    tap('[data-more]')
    change(0, 10)
    change(1, 10)
    join(100, [10] * 10, '一百')
    assert tickets() == 0
    for mode in ['more', 'sum', 'more', 'meet', 'more']:
        assert p.evaluate('ABCHouse.back()')
        expect(room).to_have_attribute('data-mode', mode)
    for _ in range(3):
        assert p.evaluate('ABCHouse.back()')
    expect(p.locator('#abc-yard')).to_be_visible()

    quiz()
    for i, op in enumerate('+×+×+'):
        if i:
            tap('[data-more]')
        challenge(op, 2)
    assert tickets() == 15
    practice('times')
    challenge('×', 2)
    tap('[data-more]')
    challenge('×', 2)
    practice('plus')
    challenge('+', 2)
    assert tickets() == 24
    assert p.evaluate('ABCHouse.back()')
    expect(room).to_be_hidden()
    expect(p.locator('#abc-yard')).to_be_visible()

    p.tap('#abc-ages [data-age="4"]')
    quiz()
    assert tickets() == 0
    challenge('+', 3)
    tap('[data-more]')
    challenge('×', 3)
    practice('plus')
    challenge('+', 3)
    practice('times')
    challenge('×', 3)
    assert tickets() == 12
    tap('[aria-label=Back]')
    expect(p.locator('#abc-yard')).to_be_visible()
    p.tap('#abc-ages [data-age="3"]')
    enter()
    quiz()
    assert tickets() == 24
    expect(room.locator('.an-question')).to_contain_text('2 rows of 3')
    practice('plus')
    assert room.locator('[data-operand] > b').all_text_contents() == ['1', '2']
    practice('times')
    expect(room.locator('.an-question')).to_contain_text('2 rows of 3')
    practice('quiz')
    expect(room.locator('.an-question')).to_contain_text('2 rows of 3')
    assert p.evaluate('FarmLife.get("abcHouse",{}).mathVoice') == 'mandarin'
    assert p.evaluate('FarmLife.get("abcHouse",{}).rounds.numbers') == 5
    assert p.evaluate('FarmLife.get("abcHouse",{}).rounds.times') == 2
    assert p.evaluate('FarmLife.get("abcHouseFour",{}).rounds.numbers') == 2
    assert p.evaluate('FarmLife.get("abcHouseFour",{}).rounds.times') == 1
    assert not errors, errors
    p.close()


def bts(browser):
    # Start with BTS so the launcher is built in Korean, with no earlier visit
    # to ABC House to supply its icon or initialize a language preference.
    import runpy
    farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
    p, errors = farm['household'](browser, 10, 0)
    p.context.set_offline(True)
    p.clock.resume()
    p.emulate_media(reduced_motion='reduce')
    p.set_viewport_size(dict(width=320, height=568))
    p.set_default_timeout(6500)
    p.evaluate("""() => {
        window.koreanClips=[];
        ABCKorean.speak=async(word,locale)=>{koreanClips.push([word,locale]);return true;};
        FarmLife.set('btsHouse',{language:'korean',rounds:{count:6,times:7}});
        return ABCHouse.open('btsHouse');
    }""")
    room = p.locator('#abc-math')
    def tap(selector):
        room.locator(selector).tap()

    def layout(label):
        assert not errors, errors
        if os.getenv('SNAPS'):
            p.screenshot(path=Path(os.environ['SNAPS']) / ('bts-numbers-'+label+'.png'))
        assert room.evaluate("""r=>r.scrollWidth<=r.clientWidth+1&&r.scrollHeight<=r.clientHeight+1""")

    expect(p.locator('[data-visit=count] .an-friend [data-unit]')).to_have_count(7)
    p.tap('[data-visit=count]')
    tap('[data-math=more]')
    tap('[data-math=carrots]')
    expect(p.locator('.picnic-bunny .an-friend [data-unit]')).to_have_count(7)
    expect(p.locator('.abc-bubble [lang=ko]')).to_have_text('일곱')
    if os.getenv('SNAPS'):
        p.screenshot(path=Path(os.environ['SNAPS']) / 'bts-numbers-count.png')
    p.tap('[data-game=count] [data-math=more]')
    expect(room.locator('[data-voice=korean]')).to_have_attribute('aria-pressed','true')
    assert not room.locator('[lang=zh-CN],[data-voice=mandarin]').count()
    tap('[data-math=meet]')
    layout('meet')
    for n, name in enumerate('영 하나 둘 셋 넷 다섯 여섯 일곱 여덟 아홉 열'.split()):
        tap(f'[data-pick="{n}"]')
        expect(room.locator('.an-name [lang=ko]')).to_have_text(name)
        assert room.locator('.an-hero [data-unit]').count() == n
    tap('[data-math=more]')
    tap('[data-math=sum]')
    tap('[data-join]')
    expect(room.locator('[data-result="17"] [lang=ko]')).to_have_text('열일곱')
    layout('plus')
    tap('[data-math=more]')
    tap('[data-math=groups]')
    tap('[data-join]')
    expect(room.locator('[data-result="70"] [lang=ko]')).to_have_text('일흔')
    p.wait_for_function("koreanClips.some(([word,lang])=>word==='일흔' && lang==='ko-KR')")
    p.set_viewport_size(dict(width=740, height=340))
    layout('times')
    tap('[data-more]')
    tap('[data-operand="1"]')
    tap('[data-pick="10"]')
    tap('[data-join]')
    expect(room.locator('[data-result="100"] [lang=ko]')).to_have_text('백')
    layout('hundred')
    tap('[data-math=times]')
    expect(room.locator('.an-question')).to_contain_text('6 rows of 4')
    expect(room.locator('[data-choice]')).to_have_count(2)
    layout('question')
    assert room.locator('[data-group]').evaluate_all('rows=>rows.map(r=>r.children.length)') == [4]*6
    expect(room.locator('.an-product [style]')).to_have_count(0)
    tap('.an-product [data-unit="15"]')
    expect(room.locator('.an-product .an-counted')).to_have_count(15)
    tap('[data-choice="24"]')
    expect(room.locator('[data-result] [lang=ko]')).to_have_text('스물넷')
    expect(room.locator('.an-filled .an-ink')).to_have_count(24)
    assert room.locator('.an-filled .an-ink').evaluate_all('cells=>cells[0].style.animationDelay !== cells[23].style.animationDelay')
    tap('[data-math=more]')
    tap('[data-voice=english]')
    assert p.evaluate("FarmLife.get('btsHouse').mathVoice==='english' && FarmLife.get('btsHouse').tickets===3")
    assert not p.evaluate("FarmLife.get('abcHouse',{}).tickets")
    p.evaluate("ABCHouse.close();ABCHouse.open('btsHouse')")
    p.tap('[data-visit=count]')
    tap('[data-math=more]')
    expect(room.locator('[data-voice=english]')).to_have_attribute('aria-pressed','true')
    layout('landscape')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            play(browser)
            bts(browser)
            print('PASS number friends, bilingual arithmetic, quizzes and age-specific rewards')
