"""Count on, replay without extra tickets, follow a bilingual trail, take turns."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()


def run(browser):
    p = browser.new_page(viewport={'width': 320, 'height': 480},
                         is_mobile=True, has_touch=True)
    p.set_default_timeout(9000)
    p.set_default_navigation_timeout(90000)
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));""")
    p.context.set_offline(True)
    p.goto(URL)
    p.tap('[data-tablet=luna]')
    p.tap('[data-choice=luna-play]')
    p.evaluate("FarmLife.set('abcHouse',{rounds:{count:5,find:12}})")
    p.tap('#abc-shortcut')
    p.tap('[data-visit=trace]')
    p.tap('[data-room=count]')

    active = p.locator('#abc-play [data-game]:visible')
    next_round = active.locator('.abc-finish button').first
    again = active.locator('.ad-again')

    def tickets():
        return int(p.inner_text('#abc-total'))

    def team(who):
        p.tap('#abc-helper')
        if who:
            p.tap('[data-adult='+who+']')
        p.tap('[data-family=turns]')

    def turn():
        return active.locator('.ad-turn b').inner_text()

    def help_me():
        active.evaluate('el=>el.hint()')

    def layout():
        # Wait for the last carrot to land before measuring scroll overflow.
        p.wait_for_timeout(410)
        clipped = active.evaluate("""root => [...root.querySelectorAll('button,.abc-finish')].filter(b=>{
          const r=b.getBoundingClientRect();
          return r.width && (r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1||
            b.clientHeight+2<b.scrollHeight||b.clientWidth+2<b.scrollWidth||r.width<44||r.height<40)
        }).map(b=>b.getAttribute('aria-label')||b.innerText)""")
        assert not clipped, (p.viewport_size, clipped)

    team('jason')
    assert turn() == 'Luna'
    for goal in range(6, 11):
        carrots = p.locator('.abc-patch button:enabled')
        assert carrots.count() == goal
        assert p.locator('.abc-patch > *').count() == 10
        p.tap('#abc-helper')
        p.tap('[data-family=hint]')
        assert p.locator('.abc-patch button[data-help]').count() == 1
        before = turn()
        carrots.last.tap()
        assert turn() != before
        assert not p.locator('.abc-patch .ad-hand').count()
        carrots.evaluate_all('buttons=>buttons.forEach(b=>b.click())')
        assert tickets() == 3 * (goal - 5)
        assert p.locator('.abc-bubble').get_attribute('data-sum') == f'5 + {goal-5} = {goal}'
        if goal == 6:
            layout()
            again.tap()
            assert carrots.count() == 6
            carrots.evaluate_all('buttons=>buttons.forEach(b=>b.click())')
            assert tickets() == 3
        next_round.tap()

    # The rabbit has eaten five. Two more flowers blossom as we feed it.
    assert p.locator('.abc-patch button:disabled').count() == 5
    for size in ((480, 320), (320, 480), (1024, 675)):
        p.set_viewport_size({'width': size[0], 'height': size[1]})
        p.tap('.abc-patch button:enabled')
        p.tap('.abc-patch button:enabled')
        assert p.locator('.abc-patch button[data-new]').count() == 2
        assert p.locator('.abc-bubble').get_attribute('data-sum') == '5 + ? = 7'
        p.tap('[data-answer]:not([data-answer="2"])')
        p.tap('[data-answer]:not([data-answer="2"])')
        assert p.locator('[data-answer="2"] .ad-hand').is_visible()
        layout()
        p.tap('[data-answer="2"]')
        assert tickets() == 18
        if size[0] != 1024:
            again.tap()
    next_round.tap()
    assert p.locator('.abc-patch button:enabled').count() == 3
    team(None)
    assert not active.locator('.ad-turn').is_visible()

    p.tap('[data-room=find]')
    team('mei')
    p.tap('.abc-pictures button:not([aria-label="tree"])')
    p.tap('.abc-pictures button:not([aria-label="tree"])')
    assert p.locator('.abc-pictures button[aria-label="tree"] .ad-hand').is_visible()
    p.tap('.abc-pictures button[aria-label="tree"]')
    assert turn() == 'Mommy'
    assert tickets() == 18
    assert p.locator('.ad-series .ad-check').count() == 1
    help_me()
    second = p.locator('.abc-pictures [data-help]').get_attribute('aria-label')
    p.tap('.abc-pictures [data-help]')
    assert tickets() == 21
    again.tap()
    for word in ['tree', second]:
        p.tap('.abc-pictures [aria-label="'+word+'"]')
    assert tickets() == 21

    p.tap('[data-room=twins]')
    team('ramya')
    help_me()
    assert p.locator('.abc-doors .ad-peek').count() == 2
    # Remember one mismatching pair, then let the players try again.
    doors = p.locator('.abc-doors button')
    one, other = doors.evaluate_all('''items=>[items.findIndex(b=>b.hasAttribute('data-help')),
                                                items.findIndex(b=>!b.hasAttribute('data-help'))]''')

    def finish_pairs():
        for _ in range(2):
            help_me()
            picks = doors.evaluate_all("items=>items.flatMap((b,i)=>b.hasAttribute('data-help')?[i]:[])")
            for i in picks:
                doors.nth(i).tap()
        assert tickets() == 24

    finish_pairs()
    again.tap()
    for _ in range(2):
        doors.nth(one).tap()
        assert turn() == 'Ramya'
        doors.nth(other).tap()
        assert turn() == 'Luna'
    assert p.locator('.abc-doors button[data-help]').count() == 2
    finish_pairs()
    layout()

    # Reopening the book gets a three-word trail after the second pass.
    for previous in ('find', 'count'):
        p.tap('#abc-exit')
        assert active.get_attribute('data-game') == previous
    p.tap('#abc-exit')
    assert p.locator('#abc-ink').is_visible()
    p.tap('#abc-exit')
    p.tap('#abc-exit')
    p.evaluate("() => {const b=FarmLife.get('abcHouse',{});b.rounds.find=24;b.rounds.count=15;FarmLife.set('abcHouse',b)}")
    p.tap('#abc-shortcut')
    p.tap('[data-visit=find]')
    assert p.locator('.abc-pictures button').count() == 4
    for width, height in ((320, 480), (568, 320), (768, 960)):
        p.set_viewport_size({'width': width, 'height': height})
        help_me()
        layout()
        p.tap('.abc-pictures button[data-help]')
    assert tickets() == 27
    assert p.locator('.abc-pictures button[data-order]').count() == 3
    # Equal groups and missing parts of a full ten.
    p.tap('[data-room=count]')
    for given, add in ((2, 2), (9, 1)):
        assert p.locator('.abc-patch button:disabled').count() == given
        for i in range(add):
            p.tap('.abc-patch button:enabled')
        p.tap(f'[data-answer="{add}"]')
        assert p.locator('.abc-bubble').get_attribute('data-sum') == f'{given} + {add} = {given + add}'
        next_round.tap()
    assert tickets() == 33
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
            print('PASS ten-frames, count-on, practice, listening trails and family turns')
