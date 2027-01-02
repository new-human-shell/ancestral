"""Writing games use the real phone, touch canvas, saves and voice selection."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def run(browser):
    p, errors = farm["household"](browser, 10, 0)
    p.set_default_timeout(5000)
    p.context.set_offline(True)
    assert p.evaluate("FarmABCTablets.install()")
    p.evaluate("""() => {
      window.said=[];
      Object.defineProperty(window,'speechSynthesis',{value:{
        getVoices:()=>['en-US','ru-RU','he-IL','ko-KR','ja-JP'].map(lang=>({lang,localService:true})),
        speak:u=>said.push([u.text,u.lang]),cancel:()=>{}
      }});
      window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
    }""")
    for target in ['#farm-telephone','[data-app=abcHouse]','[data-visit=trace]']:
        p.tap(target)
    assert p.inner_text('#abc-sound') == 'mù'
    assert not p.locator('#abc-scripts').is_visible()
    p.tap('#abc-cards')
    p.tap('#abc-scripts')
    assert p.locator('#as-grid button').count() == 10
    p.tap('#as-name')
    assert p.inner_text('#as-shape') == '木'
    assert p.inner_text('#as-title') == 'What does it mean?'
    assert 'tree · mù' in p.locator('.as-answer').all_text_contents()
    assert p.evaluate('handleBack()')
    assert p.locator('#as-grid').is_visible()
    p.tap('[data-script="Proto-Sinaitic"]')
    p.tap('#as-trace')
    p.locator('.abc-picks button').nth(1).tap()
    assert p.evaluate('said.at(-1)') == ['בֵּית','he-IL']
    assert p.inner_text('#abc-character') == '\ue001'
    cdp = p.context.new_cdp_session(p)
    def finger(*points):
        box = p.locator('#abc-ink').bounding_box()
        for i,(x,y) in enumerate(points):
            cdp.send('Input.dispatchTouchEvent',dict(type='touchMove' if i else 'touchStart',
                touchPoints=[dict(x=box['x']+x*box['width']/112,y=box['y']+y*box['height']/112,id=1)]))
        cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
    def tickets():
        return int(p.inner_text('#abc-total'))
    before = tickets()
    finger((18,62),(18,18),(94,18))
    p.tap('#abc-submit')
    assert tickets() == before
    ink = "document.querySelector('#abc-ink').toDataURL()"
    unfinished = p.evaluate(ink)
    p.tap('#abc-cards')
    p.tap('#abc-scripts')
    p.tap('#as-script')
    assert p.inner_text('#as-clue') == 'B'
    assert 'This is B.' in p.evaluate('said.at(-1)[0]')
    for width,height in [(320,480),(568,320),(390,844),(1024,768)]:
        p.set_viewport_size(dict(width=width,height=height))
        assert p.locator('#abc-writing button').evaluate_all("""all=>all.every(b=>{
            const r=b.getBoundingClientRect();
            return r.width>=38 && r.height>=38 &&
             b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
        })"""), (width,height)
    p.locator('.as-hear').first.tap()
    assert p.evaluate('said.at(-1)[0]') == p.locator('.as-answer').first.inner_text()
    p.locator('.as-answer').filter(has_not_text='Proto-Sinaitic').first.tap()
    assert p.inner_text('#as-result') == 'Try again' and tickets() == before
    p.locator('.as-answer').filter(has_text='Proto-Sinaitic').tap()
    assert tickets() == before+3
    assert p.evaluate("document.querySelector('.as-right').click()") is None
    assert tickets() == before+3
    p.tap('#as-close')
    p.tap('#abc-exit')
    assert p.evaluate(ink) == unfinished
    finger((94,18),(94,94),(18,94))
    if p.locator('#abc-submit').is_visible():
        p.tap('#abc-submit')
    assert tickets() == before+6
    p.tap('#abc-cards')
    p.tap('#abc-scripts')
    p.tap('#as-script')
    # No duplicate scripts in a round, no Latin/Greek/Cyrillic lookalikes,
    # and an actual correct answer among exactly three options.
    seen = set()
    for _ in range(10):
        expected = p.evaluate("""() => {
          const ch=document.querySelector('#as-shape').textContent;
          const deck=ABCAlphabet.decks.find(d=>d[1].some(c=>c[0]===ch));
          return deck?.[4]||'Hanzi';
        }""")
        options = p.locator('.as-answer').all_text_contents()
        assert len(set(options)) == 3 and expected in options, (expected, options)
        if expected in ['Latin','Greek','Cyrillic']:
            assert len({'Latin','Greek','Cyrillic'}.intersection(options)) == 1
        seen.add(expected)
        p.tap('#as-next')
    assert len(seen) == 10
    p.tap('#as-back')
    for name, voice in [('Cyrillic','ru-RU'),('Hangul','ko-KR'),('Hiragana','ja-JP'),('Katakana','ja-JP')]:
        p.tap(f'[data-script="{name}"]')
        if name == 'Hangul':
            p.get_by_role('button', name='Hangul blocks').tap()
        p.tap('#as-name')
        info = p.evaluate("""() => {
          const ch=document.querySelector('#as-shape').textContent;
          return ABCAlphabet.decks.flatMap(d=>d[1]).find(c=>c[0]===ch);
        }""")
        assert p.inner_text('#as-clue') == name
        options = p.locator('.as-answer').all_text_contents()
        short=p.evaluate("""ch=>{const d=ABCAlphabet.decks.find(d=>d[1].some(c=>c[0]===ch));return ABCAlphabet.short(d,d[1].find(c=>c[0]===ch));}""",info[0])
        assert short in options and len(set(options)) == 3
        p.locator('.as-answer').nth(options.index(short)).tap()
        assert p.evaluate('said.at(-1)[0]') == short
        if name != 'Katakana':
            p.tap('#as-back')
    p.tap('#as-draw')
    assert p.inner_text('#abc-character') == info[0]
    assert p.evaluate('said.at(-1)') == [info[2],'ja-JP']
    p.tap('#abc-cards')
    p.tap('#abc-scripts')
    p.tap('[data-script=Hangul]')
    p.tap('#as-trace')
    p.locator('.abc-picks button').first.tap()
    assert p.inner_text('#abc-character') == 'ㄱ'
    assert p.evaluate('said.at(-1)') == ['기역','ko-KR']
    # Android WebView often has only the native English bridge.
    p.evaluate("""() => { speechSynthesis.getVoices=()=>[];
        AncestralNative.speakQuest=(room,text)=>said.push([text,room]); }""")
    p.tap('#abc-listen')
    assert p.evaluate('said.at(-1)') == ['giyeok','abc']
    p.tap('#abc-meaning-tab')
    assert p.inner_text('#abc-character') == '木' and p.inner_text('#abc-sound') == 'mù'
    # The shallow Sound picker commits a deck without choosing a card;
    # quiz order and multiple alphabet selection live right on the shelf.
    p.tap('#abc-sound-tab')
    p.tap('#abc-cards')
    p.get_by_role('button',name='Paleo-Hebrew · 22').tap()
    p.tap('#abc-deck-ok')
    assert p.inner_text('#abc-lesson')=='Paleo-Hebrew'
    p.tap('#abc-cards')
    p.get_by_role('button',name='Alphabets ▾').tap()
    p.get_by_role('button',name='Random ✓').tap()
    p.get_by_role('button',name='Only this').tap()
    p.tap('#abc-quick-quiz')
    assert p.inner_text('#as-shape')=='𐤀'
    p.tap('#as-next')
    assert p.inner_text('#as-shape')=='𐤁'
    assert 'B' in p.locator('.as-answer').all_text_contents()
    p.tap('#as-close')
    assert not errors, errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS writing games, audio, drawing, retry, rewards, drafts, touch and orientation')
