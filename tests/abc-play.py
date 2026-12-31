"""Finger-play the three ABC House games offline, on phone and tablet."""
import os
from collections import defaultdict
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()


def run(browser, width, height):
    p = browser.new_page(viewport={'width': width, 'height': height},
                         is_mobile=True, has_touch=True)
    p.set_default_timeout(10000)
    p.set_default_navigation_timeout(90000)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    # A returning device can start Luna's offline story.
    p.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
        window.spoken=[];
        const play=AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(...args){
          if(this.buffer)spoken.push(this.buffer.duration);
          return play.apply(this,args);
        };""")
    p.context.set_offline(True)
    p.goto(URL)
    p.tap('[data-tablet=luna]')
    p.tap('[data-choice=luna-play]')
    p.tap('#abc-shortcut')
    p.tap('[data-visit=trace]')

    def total():
        return int(p.inner_text('#abc-total'))

    def layout():
        clipped = p.evaluate("""() => [...document.querySelectorAll(
          '#abc-rooms button,#abc-play button,#abc-play .abc-finish')].flatMap(b=>{
            const r=b.getBoundingClientRect();
            return r.width && (r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1||
              b.clientHeight+2<b.scrollHeight||b.clientWidth+2<b.scrollWidth||r.width<44||r.height<40)
              ? [b.getAttribute('aria-label')||b.innerText]:[];
        })""")
        assert not clipped, (p.viewport_size, clipped)

    def heard(n):
        # The CSP in the bundled file prevents Playwright's string predicates.
        for _ in range(80):
            if p.evaluate('spoken.length') >= n:
                return
            p.wait_for_timeout(80)
        raise AssertionError((n, p.evaluate('spoken'), errors))

    def next_round(name):
        p.tap('[data-game=' + name + '] .abc-finish button')

    assert p.locator('#abc-ink').is_visible()
    assert p.locator('#abc-rooms button').count() == 7
    p.tap('[data-room=count]')
    assert p.locator('.abc-patch button').count() == 1
    p.tap('.abc-bubble')
    heard(2)
    for n in range(1, 6):
        layout()
        carrots = p.locator('.abc-patch button')
        assert carrots.count() == n
        for i in reversed(range(n)):
            carrot = carrots.nth(i)
            carrot.tap()
            assert carrot.get_attribute('data-picked') == str(n - i)
            assert carrot.is_disabled()
            assert total() == 3 * (n - int(i > 0))
        assert 'Hooray' in p.inner_text('[data-game=count] .abc-finish')
        carrots.first.evaluate('b=>b.click()')
        assert total() == n * 3
        if n != 5:
            next_round('count')

    p.tap('[data-room=find]')
    layout()
    for language in ['english', 'both', 'mandarin']:
        n = p.evaluate('spoken.length')
        p.tap('[data-voice=' + language + ']')
        heard(n + 1)
        spoken = 'mandarin' if language == 'mandarin' else 'english'
        assert p.locator('.abc-question button').get_attribute('data-voice-now') == spoken
    p.tap('.abc-question button')
    p.tap('.abc-pictures button:not([aria-label="tree"])')
    assert p.locator('.abc-pictures .abc-heard').count() == 1
    assert total() == 15
    p.tap('[data-room=trace]')
    assert p.inner_text('#abc-word') == 'tree'
    p.tap('#abc-cards')
    p.tap('[data-room=find]')
    assert p.locator('.abc-pictures .abc-heard').count() == 1
    targets = 'tree moon rabbit sun fish dog flower cat mountain bird cow rain'.split()
    for index, name in enumerate(targets):
        if index:
            next_round('find')
        assert p.locator('[data-voice=mandarin]').get_attribute('aria-pressed') == 'true'
        assert p.locator('.abc-pictures button').count() == 3
        p.tap('.abc-pictures button[aria-label="' + name + '"]')
        p.locator('.abc-pictures .abc-match').evaluate('b=>b.click()')
        assert total() == 18 + 3 * index
    assert total() == 51

    p.tap('[data-room=twins]')
    for _ in range(4):
        next_round('twins')
    rounds = [2,2,2,3,3,3,4,4,4,5,5,5,6,6,6,6]
    for number,pairs in enumerate(rounds):
        doors = p.locator('.abc-doors button')
        layout()
        assert doors.count() == pairs * 2
        seen = defaultdict(list)
        before = total()
        for i in range(pairs * 2):
            door = doors.nth(i)
            assert door.get_attribute('aria-label') == 'Open door ' + str(i + 1)
            if number < 2:
                door.tap()
            else:
                door.evaluate('b=>b.click()')
            seen[door.get_attribute('aria-label')].append(i)
        assert len(seen) == pairs
        for a, b in seen.values():
            if doors.nth(a).get_attribute('class') != 'abc-match':
                doors.nth(a).evaluate('b=>b.click()')
                doors.nth(b).evaluate('b=>b.click()')
        assert p.locator('.abc-doors .abc-match').count() == pairs * 2
        doors.first.tap()
        assert total() == before + 3
        if number < len(rounds)-1:
            next_round('twins')
            p.set_viewport_size({'width': height, 'height': width})
    for game in ('count', 'find', 'twins'):
        p.tap('[data-room=' + game + ']')
        layout()
        assert p.locator('[data-game=' + game + '].abc-happy').is_visible()
    p.tap('#abc-exit')
    p.tap('#abc-exit')
    p.reload()
    p.tap('#abc-shortcut')
    p.tap('[data-visit=trace]')
    p.tap('[data-room=find]')
    assert total() == 51+3*len(rounds)
    assert p.locator('[data-voice=mandarin]').get_attribute('aria-pressed') == 'true'
    assert '树' in p.inner_text('.abc-question strong')
    p.tap('[data-room=twins]')
    assert p.locator('.abc-doors button').count() == 12
    p.tap('#abc-exit')
    assert p.locator('[data-game=find]').is_visible()
    p.tap('#abc-exit')
    assert p.locator('#abc-ink').is_visible()
    p.tap('#abc-exit')
    p.tap('#abc-exit')
    p.evaluate("FarmKin.start('jason'); ABCHouse.open()")
    p.tap('[data-visit=trace]')
    p.tap('[data-room=find]')
    assert total() == 0
    assert p.locator('[data-voice=both]').get_attribute('aria-pressed') == 'true'
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            for dims in ((320, 568), (1024, 675)):
                run(browser, *dims)
                print('PASS offline counting, bilingual listening, matching and saved tickets', dims)
