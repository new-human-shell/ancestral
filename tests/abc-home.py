"""Play House and Family offline with an existing Ideas save."""
import json
import os
import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright
from family_voice_fixture import SAVED, fixture, import_voices, remove_voices

URL = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()


def run(browser):
    p = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True,
                         has_touch=True, reduced_motion='reduce')
    p.set_default_timeout(6000)
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));
        window.lines=[];window.speakers=[];
        Object.defineProperty(window,'speechSynthesis',{value:{
          getVoices:()=>['A','B','C'].map(name=>({lang:'en-US',name,localService:true})),
          speak:u=>{lines.push(u.text);speakers.push([u.voice?.name,u.pitch,u.rate]);},cancel:()=>{}
        }});
        window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};""")
    # Observe the bytes that actually start playing, including replay after
    # a fast Next tap. Other people's cards still use ordinary speech.
    p.add_init_script("""(() => {
        const buffers=new WeakMap(), decode=AudioContext.prototype.decodeAudioData;
        const start=AudioBufferSourceNode.prototype.start;
        AudioContext.prototype.decodeAudioData=async function(bytes,...args){
            const copy=bytes.slice(0), buffer=await decode.call(this,bytes,...args);
            buffers.set(buffer,copy);
            return buffer;
        };
        AudioBufferSourceNode.prototype.start=function(...args){
            start.apply(this,args);
            const bytes=buffers.get(this.buffer);
            if(bytes)window.lastClip=btoa(Array.from(new Uint8Array(bytes),n=>String.fromCharCode(n)).join(''));
        };
        window.hearClip=async ([who,line,bundled=false])=>{
            const end=performance.now()+4000;
            while(performance.now()<end){
                const clip=bundled?ABCSounds.parents?.[who]?.[line]:
                    who?FamilyVoices.clip('abc',who,line):ABCSounds['family-voice']?.[line];
                if(clip&&window.lastClip===clip)return;
                await new Promise(resolve=>setTimeout(resolve,10));
            }
            throw Error('Wrong or missing clip for '+who+': '+line);
        };
    })()""")
    p.context.set_offline(True)
    p.goto(URL, timeout=90000)
    p.tap('[data-tablet=luna]')
    p.tap('[data-choice=luna-play]')
    p.evaluate('FarmLife.set("abcHouse",{idea:17,tickets:9})')
    p.tap('#abc-shortcut')
    bubble = p.locator('.ah-bubble')
    back = p.locator('#abc-exit')
    settings = p.locator('#abc-settings')
    voices = p.get_by_role('checkbox', name='Experimental Daddy and Mommy voices')
    samples = [('jason', 'Daddy'), ('mei', 'Mommy'), ('ramya', 'Ramya')]

    def reopen():
        p.reload(timeout=90000)
        p.evaluate('FamilyVoices.ready')
        if not p.locator('#abc-shortcut').is_visible():
            p.tap('[data-tablet=luna]')
            p.tap('[data-choice=luna-play]')
        p.tap('#abc-shortcut')
        settings.tap()

    settings.tap()
    expect(voices).to_be_checked()
    # A cancelled Android file chooser should leave the settings sheet open.
    p.locator('[data-family-pack]').dispatch_event('cancel', {'bubbles': True, 'cancelable': False})
    expect(voices).to_be_visible()
    expect(voices).to_be_checked()
    # Check the bundled recordings before importing anything. The expected lines
    # come from the game's current captions, independently of the shipped MP3 keys.
    for who, name in samples[:2]:
        p.tap(f'[data-voice-person={who}]')
        p.evaluate('args=>hearClip(args)', [who, name + ' is home.', True])
    expected = {who: list(lines) for who, lines in json.loads(fixture())['abc'].items()}
    p.evaluate("""async prompts=>{
        for(const [who,lines] of Object.entries(prompts)){
            if(lines.length!==25)throw Error('Unexpected prompt count');
            for(const line of lines){
                window.lastClip=null;
                ABCHouse.familyLine(who,line);
                await hearClip([who,line,true]);
            }
        }
    }""", expected)
    # A line without any recording still uses the person's device speech profile.
    profiles = {}
    for who, name in samples:
        p.evaluate("who=>ABCHouse.speak('New line',false,who)", who)
        assert p.evaluate('lines.at(-1)') == 'New line'
        profiles[who] = p.evaluate('speakers.at(-1)')
    assert len({v[0] for v in profiles.values()}) == 3
    import_voices(p)
    reopen()
    expect(p.get_by_text(SAVED, exact=True)).to_be_visible()
    expect(voices).to_be_checked()
    for who, name in samples:
        p.tap(f'[data-voice-person={who}]')
        if who == 'ramya':
            assert p.evaluate('speakers.at(-1)') == profiles[who]
            assert p.evaluate('lines.at(-1)') == 'Ramya is home.'
        else:
            p.evaluate('args=>hearClip(args)', [who, name + ' is home.'])
    p.tap('#abc-settings-done')

    def cards(n):
        # Exercise the actual Next control without waiting a frame for every card.
        return p.locator('.ah-outing').evaluate("""async (el,n)=>{
          const next=el.querySelector('[aria-label="Next idea"]');
          const turns=[];
          for(let i=0;i<n;i++){
            if(i){window.lastClip=null;next.click();}
            const friend=el.querySelector('.ah-friend'), who=friend.dataset.who;
            if(who!=='pig' && (!friend.querySelector('svg[viewBox]') ||
                              friend.querySelector('img,image,canvas')))
              throw Error('Expected a vector portrait for '+who);
            const line=el.querySelector('.ah-bubble').textContent;
            let spoken=lines.at(-1);
            if(who==='jason'||who==='mei'){
              await hearClip([who,line]);
              spoken=line;
            }
            turns.push([who,line,spoken]);
          }
          return turns;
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
    names = {'luna': 'Luna', 'mei': 'Mommy', 'ramya': 'Ramya', 'jason': 'Daddy', 'solomon': 'Solomon'}
    play = p.locator('[data-home=play]')
    for picked in (['ramya', 'mei'], ['luna'], ['solomon'], []):
        p.tap('[data-visit=family]')
        expect(play).to_be_disabled()
        expect(p.locator('.ah-people [aria-pressed=true]')).to_have_count(0)
        people = p.locator('.ah-people [data-person]')
        assert people.evaluate_all('tiles=>tiles.map(t=>t.dataset.person)') == list(names)
        expect(people.locator('b')).to_have_text(list(names.values()))
        assert people.evaluate_all("""tiles=>tiles.every(tile=>
            tile.querySelector('span svg[viewBox]') && !tile.querySelector('img,image,canvas'))""")
        for person in picked:
            p.tap(f'.ah-people [data-person={person}]')
            if person == 'mei':
                p.evaluate('args=>hearClip(args)', [person, 'Mommy is home.'])
            if person == 'ramya':
                assert p.evaluate('speakers.at(-1)') == profiles[person]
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
        if not picked:
            # Inspect a full rotation, independent of the saved first turn.
            prompts = [line.lower() for _, line, _ in turns]
            assert ('mei', 'Mommy, can you count to ten? Odd numbers in Chinese, even numbers in English!') in [
                (who, line) for who, line, _ in turns]
            for line in prompts:
                assert 'count to three in' not in line, line
                assert not re.search(r'how (do you|to) say .* in (chinese|mandarin)', line), line
            assert sum(bool(re.search(r'\b(draw|write|trace|paint)\b', line)) for line in prompts) >= 2
        for who, line, spoken in turns:
            assert spoken == line and names[who] in line
            assert not any(names[person] in line for person in names.keys() - members)
        back.tap()
        expect(p.locator('.ah-people [aria-pressed=true]')).to_have_count(len(members))
        back.tap()
        expect(p.locator('#abc-yard')).to_be_visible()
    assert book_without_turn() == before and before['tickets'] == 9

    # One preference for both age levels. When disabled, the old local
    # speech and shared helper recording must work even if the pack is loaded.
    settings.tap()
    expect(voices).to_be_checked()
    voices.uncheck()
    assert not p.evaluate('FarmLife.get("abcHouseParentVoices",true)')
    p.evaluate('ABCHouse.back()')
    expect(p.locator('#abc-settings-panel')).to_be_hidden()
    p.tap('#abc-ages [data-age="4"]')
    settings.tap()
    expect(voices).not_to_be_checked()
    p.tap('#abc-settings-done')
    p.tap('[data-visit=family]')
    p.tap('[data-person=jason]')
    assert p.evaluate('lines.at(-1)') == 'Daddy is home.'
    assert p.evaluate('speakers.at(-1)') != profiles['jason']
    play.tap()
    assert p.evaluate('lines.at(-1)') == bubble.inner_text()
    back.tap()
    back.tap()
    p.tap('[data-visit=trace]')
    p.tap('#abc-helper')
    p.evaluate("hearClip([null,'trace'])")
    p.tap('.af-close')
    back.tap()
    settings.tap()
    voices.check()
    p.tap('#abc-settings-done')
    p.tap('[data-visit=trace]')
    p.tap('#abc-helper')
    for person, label in [('jason', 'Daddy'), ('mei', 'Mommy')]:
        p.tap(f'[data-adult={person}]')
        p.evaluate("args=>hearClip(args)", [person, label])
        p.tap('.af-words')
        line = p.locator('.af-words').inner_text().strip()
        p.evaluate("args=>hearClip(args)", [person, line])
    p.tap('.af-close')
    back.tap()
    settings.tap()
    remove_voices(p)
    reopen()
    expect(p.get_by_role('button', name='Import voices')).to_be_visible()
    p.tap('[data-voice-person=jason]')
    p.evaluate("hearClip(['jason','Daddy is home.',true])")
    voices.uncheck()
    p.tap('[data-voice-person=jason]')
    assert p.evaluate('lines.at(-1)') == 'Daddy is home.'
    assert p.evaluate('speakers.at(-1)') != profiles['jason']
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS House deck order, age saves, Family picker, parent recordings, voice setting and Back')
