"""Two independent idea decks and the four harder front-yard games."""
import os
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

URL = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()


def run(browser):
    p = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    p.set_default_timeout(7000)
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
        window.lines=[];window.accents=[];
        Object.defineProperty(window,'speechSynthesis',{value:{
          getVoices:()=>['en-US','en-GB'].map(lang=>({lang,localService:true})),
          speak:u=>{lines.push(u.text);accents.push(u.voice.lang)},cancel:()=>{}
        }});
        window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};""")
    p.context.set_offline(True)
    p.goto(URL, timeout=90000)
    p.tap('[data-tablet=luna]')
    p.tap('[data-choice=luna-play]')
    p.tap('#abc-shortcut')

    def age(n):
        p.tap(f'#abc-ages [data-age="{n}"]')
        assert p.evaluate('ABCHouse.age()') == n

    def saved():
        return p.evaluate('FarmLife.get("abcHouseFour",{})')

    def back():
        p.tap('#abc-exit')
        expect(p.locator('#abc-yard')).to_be_visible()

    def room(key):
        p.tap(f'[data-visit={key}]')

    def heard(index):
        for _ in range(60):
            if p.evaluate('n=>lines.at(n)?.includes("elephant")', index):
                return
            p.wait_for_timeout(50)
        raise AssertionError('Missing spoken elephant clue')

    # Each level keeps its next idea. Repeating it doesn't advance the deck.
    caption = p.locator('.ah-bubble')
    room('house')
    expect(caption).to_contain_text('pink')
    p.tap('[aria-label="Next idea"]')
    expect(caption).to_contain_text('elephant')
    back()
    age(4)
    room('house')
    expect(caption).to_have_text('Can you find two things that are pink?')
    p.tap('[aria-label="Next idea"]')
    heard(-1)
    p.tap('[aria-label="Hear this idea again"]')
    heard(-2)
    assert p.evaluate('accents.slice(-2)') == ['en-GB', 'en-GB']
    assert p.evaluate('lines.at(-1)===lines.at(-2) && lines.at(-1).includes("elephant")')
    assert saved()['rounds']['house'] == 2
    p.tap('[aria-label="Previous idea"]')
    expect(caption).to_contain_text('two things')
    back()
    expect(caption).to_be_hidden()
    age(3)
    room('house')
    expect(caption).to_contain_text('nose')
    back()
    age(4)

    room('dress')
    expect(p.locator('#abc-host')).to_contain_text('Dress Luna')
    expect(p.locator('.dress-clue')).to_have_accessible_name('Match an outfit')
    expect(p.locator('.dress-target')).to_have_count(0)
    assert not p.evaluate("lines.some(s=>/astronaut|match both/i.test(s))")
    p.tap('.dress-items [aria-label=Astronaut]')
    p.tap('.dress-tabs [aria-label=Extras]')
    p.tap('.dress-items [aria-label=Stars]')
    assert saved()['tickets'] == 0 and not saved().get('costume')
    p.tap('.dress-actions [aria-label="Reset to Luna"]')
    p.tap('.dress-actions [aria-label=Done]')
    room('dress')
    p.set_viewport_size({'width': 568, 'height': 320})
    p.tap('.dress-clue')
    expect(p.locator('.dress-clue')).to_have_text('Tap the astronaut suit.')
    expect(p.locator('.dress-target')).to_have_accessible_name('Astronaut')
    p.tap('.dress-items [aria-label=Bumblebee]')
    expect(p.locator('.dress-target')).to_have_accessible_name('Astronaut')
    p.tap('.dress-stop')
    expect(p.locator('.dress-target')).to_have_count(0)
    assert saved()['look']['clothes'] == 4
    p.tap('.dress-clue')
    p.tap('.dress-items [aria-label=Astronaut]')
    expect(p.locator('.dress-clue')).to_have_text('Tap the stars.')
    expect(p.locator('.dress-target')).to_have_accessible_name('Stars')
    p.tap('.dress-items [aria-label=Stars]')
    assert saved()['tickets'] == 3 and saved()['costume'] == 1
    p.tap('[aria-label="Next outfit"]')
    expect(p.locator('.dress-clue')).to_have_accessible_name('Tap the bumblebee outfit.')
    p.tap('#abc-exit')
    expect(p.locator('.dress-clue')).to_have_accessible_name('Match an outfit')
    expect(p.locator('.dress-items [aria-label=Astronaut]')).to_have_attribute('aria-pressed', 'true')
    back()
    p.set_viewport_size({'width': 390, 'height': 844})

    room('music')
    p.tap('[data-music=echo]')
    expect(p.locator('.am-score [data-beat]')).to_have_count(3)
    p.tap('[data-music=pattern]')
    expect(p.locator('.am-score [data-beat]')).to_have_count(7)
    p.tap('[data-music=hint]')
    p.tap('.am-help')
    assert saved()['music']['pattern'] == 1
    for mode in ['echo', 'make']:
        p.tap('#abc-exit')
        expect(p.locator(f'[data-music={mode}]')).to_have_attribute('aria-pressed', 'true')
    back()

    room('picnic')
    p.locator('[aria-label="Pick a pear"]').first.tap()
    assert not (saved().get('picnic') or {}).get('picked')
    for _ in range(4):
        p.locator('[aria-label="Pick an apple"]').first.tap()
    p.tap('.pp-next')
    expect(p.locator('.pp-tail')).to_have_count(0)
    p.tap('.pp-hider[data-pick="0"]')
    p.tap('.pp-hider:has(.pp-tail)')
    p.tap('.pp-next')
    expect(p.locator('.pp-choice')).to_have_count(3)
    p.tap('.pp-choice[data-pick="1"]')
    p.tap('.pp-next')
    for _ in range(2):
        for guest in p.locator('.pp-guest').all():
            guest.tap()
    p.tap('.pp-next')
    assert saved()['picnic']['page'] == 4 and saved()['tickets'] == 9
    back()

    room('garden')
    for _ in range(2):
        p.tap('[data-plant="0"]')
    assert saved()['garden']['height'] == [4, 4] and saved()['tickets'] == 9
    back()
    room('garden')
    p.tap('[data-plant="0"]')
    assert saved()['garden']['height'] == [5, 4] and saved()['tickets'] == 12
    p.tap('[data-action=next]')
    p.tap('[data-action=rain]')
    p.tap('[data-plant="1"]')
    assert saved()['garden']['compared'] and saved()['tickets'] == 12
    p.tap('[data-grow=free]')
    p.tap('[data-grow=puzzle]')
    expect(p.locator('[data-grow=hear]')).to_contain_text('grew more')
    p.tap('[data-plant="0"]')
    assert saved()['tickets'] == 15
    for mode in ['free', 'puzzle']:
        p.tap('#abc-exit')
        expect(p.locator(f'[data-grow={mode}]')).to_have_attribute('aria-pressed', 'true')
        assert saved()['tickets'] == 15
    back()

    age(3)
    assert p.evaluate('FarmLife.get("abcHouse",{}).tickets') == 0
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS ABC House idea replay, age isolation, outfits, echoes, picnic and growth comparisons')
