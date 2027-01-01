"""Play House and Family offline with an existing Ideas save."""
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

URL = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()


def run(browser):
    p = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True,
                         has_touch=True, reduced_motion='reduce')
    p.set_default_timeout(6000)
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
        window.lines=[];
        Object.defineProperty(window,'speechSynthesis',{value:{
          getVoices:()=>[{lang:'en-US',localService:true}],speak:u=>lines.push(u.text),cancel:()=>{}
        }});
        window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};""")
    p.context.set_offline(True)
    p.goto(URL, timeout=90000)
    p.tap('[data-tablet=luna]')
    p.tap('[data-choice=luna-play]')
    p.evaluate('FarmLife.set("abcHouse",{idea:17,tickets:9})')
    p.tap('#abc-shortcut')
    bubble = p.locator('.ah-bubble')
    back = p.locator('#abc-exit')

    def cards(n):
        # Exercise the actual Next control without waiting a frame for every card.
        return p.locator('.ah-outing').evaluate("""(el,n)=>{
          const next=el.querySelector('[aria-label="Next idea"]');
          return Array.from({length:n},(_,i)=>{
            if(i)next.click();
            return [el.querySelector('.ah-friend').dataset.who,
                    el.querySelector('.ah-bubble').textContent,lines.at(-1)];
          });
        }""", n)

    decks = []
    for age in (3, 4):
        p.tap(f'#abc-ages [data-age="{age}"]')
        p.tap('[data-visit=house]')
        deck = [line for _, line, _ in cards(52)]
        assert deck[50] == 'Can you find me a movie about a pig?'
        assert deck[51] == deck[0]
        decks.append(deck[:50])
        p.tap('[aria-label="Next idea"]')
        p.tap('[aria-label="Previous idea"]')
        p.tap('.ah-say')
        expect(bubble).to_have_text(deck[0])
        if age == 4:
            p.tap('[aria-label="Next idea"]')
        back.tap()
    assert decks[0][0] == 'Can you find something pink in your room?'
    assert len(set(decks[0] + decks[1])) == 100
    for age, index in [(4, 2), (3, 1)]:
        p.tap(f'#abc-ages [data-age="{age}"]')
        p.tap('[data-visit=house]')
        expect(bubble).to_have_text(decks[age - 3][index])
        back.tap()

    # Only the turn number may persist between visits to Family.
    def book_without_turn():
        book = p.evaluate('FarmLife.get("abcHouse",{})')
        book['rounds'].pop('family', None)
        return book

    before = book_without_turn()
    names = {'jason': 'Daddy', 'mei': 'Mommy', 'ramya': 'Ramya', 'luna': 'Luna', 'solomon': 'Solomon'}
    play = p.locator('[data-home=play]')
    for picked in (['ramya', 'mei'], ['luna'], ['solomon'], []):
        p.tap('[data-visit=family]')
        expect(play).to_be_disabled()
        expect(p.locator('.ah-people [aria-pressed=true]')).to_have_count(0)
        assert set(p.locator('.ah-people b').all_text_contents()) == set(names.values())
        for person in picked:
            p.tap(f'.ah-people [data-person={person}]')
        if picked:
            play.tap()
        else:
            p.tap('.ah-people [data-person=jason]')
            p.tap('[data-home=skip]')
        members = set(picked or names)
        rounds = 2 if picked else 10
        turns = cards(rounds * len(members))
        assert len({line for _, line, _ in turns}) == len(turns)
        order = [who for who, _, _ in turns]
        first = order[:len(members)]
        assert set(first) == members and order == first * rounds
        for who, line, spoken in turns:
            assert spoken == line and names[who] in line
            assert not any(names[person] in line for person in names.keys() - members)
        back.tap()
        expect(p.locator('.ah-people [aria-pressed=true]')).to_have_count(len(members))
        back.tap()
        expect(p.locator('#abc-yard')).to_be_visible()
    assert book_without_turn() == before and before['tickets'] == 9
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS House deck order, age saves, Family picker, spoken turns and Back')
