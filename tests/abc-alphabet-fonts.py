"""ABC House renders the full alphabet picker and tracing guides offline."""
import os
import runpy
from pathlib import Path
from string import ascii_lowercase, ascii_uppercase

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))

greek = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ'
cyrillic = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'
decks = [
    # Script, deck, expected bundled face and card order. Include final forms.
    ('Latin', 'Latin ABC', 'Alphabet', ascii_uppercase),
    ('Latin', 'Latin abc', 'Alphabet', ascii_lowercase),
    ('Greek', 'Greek capitals', 'Alphabet', greek),
    ('Greek', 'Greek small', 'Alphabet', greek.lower() + 'ς'),
    ('Hebrew', 'Hebrew', 'Hebrew', 'אבגדהוזחטיכלמנסעפצקרשתךםןףץ'),
    ('Paleo-Hebrew', 'Paleo-Hebrew', 'Phoenician', ''.join(map(chr, range(0x10900, 0x10916)))),
    ('Cyrillic', 'Cyrillic capitals', 'World', cyrillic),
    ('Cyrillic', 'Cyrillic small', 'World', cyrillic.lower()),
    ('Proto-Sinaitic', 'Proto-Sinaitic', 'Proto', ''.join(map(chr, range(0xE000, 0xE016)))),
    ('Hangul', 'Hangul letters', 'World', 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㄲㄸㅃㅆㅉㅐㅒㅔㅖㅘㅙㅚㅝㅞㅟㅢ'),
    ('Hangul', 'Hangul blocks', 'World', '가나다라마바사아자차카타파하야어여오요우유으이한글'),
    ('Hiragana', 'Hiragana', 'World', 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'),
    ('Katakana', 'Katakana', 'World', 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン'),
]


def run(browser):
    p, errors = farm['household'](browser, 10, 0)
    p.context.set_offline(True)
    assert p.evaluate("FarmABCTablets.install()")
    p.set_default_timeout(6000)
    p.tap('#farm-telephone')
    if os.getenv('SNAPS'):
        p.screenshot(path=Path(os.environ['SNAPS'])/'abc-launcher.png')
    p.tap('[data-app=abcHouse]')
    p.tap('[data-visit=trace]')
    p.locator('#abc-ink[aria-label]').wait_for()
    p.tap('#abc-sound-tab')
    cdp = p.context.new_cdp_session(p)
    cdp.send('DOM.enable')
    cdp.send('CSS.enable')
    doc = cdp.send('DOM.getDocument')['root']['nodeId']
    # Keep the existing six shortcuts on the first shelf. Reach every
    # writing system, including those six decks, from the optional picker.
    p.tap('#abc-cards')
    tabs = p.locator('.abc-tabs button')
    assert tabs.count() == 6
    for i, (_, _, _, expected) in enumerate(decks[:6]):
        tabs.nth(i).tap()
        assert p.locator('.abc-picks button span').all_text_contents() == list(expected)
    for i in reversed(range(5)):
        p.tap('#abc-exit')
        assert tabs.nth(i).get_attribute('aria-pressed') == 'true'
    p.tap('#abc-exit')
    for script, lesson, face, expected in decks:
        p.tap('#abc-cards')
        p.tap('#abc-scripts')
        p.tap(f'#abc-writing [data-script="{script}"]')
        choices = p.locator('#as-decks')
        if choices.locator('button').count():
            choices.get_by_role('button', name=lesson, exact=True).tap()
        p.tap('#as-trace')
        assert p.locator('.abc-tabs [aria-pressed=true]').text_content() == f'{lesson} · {len(expected)}'
        p.evaluate('document.fonts.ready.then(()=>true)')
        selector = '.abc-picks button span'
        assert p.locator(selector).all_text_contents() == list(expected), lesson
        # A device's system font can hide a missing or incorrectly packaged
        # letter. Check the browser's actual glyph source on every card.
        family = 'Ancestral-' + face
        nodes = cdp.send('DOM.querySelectorAll', dict(nodeId=doc, selector=selector))['nodeIds']
        assert len(nodes) == len(expected)
        for node in nodes:
            runs = cdp.send('CSS.getPlatformFontsForNode', dict(nodeId=node))['fonts']
            assert len(runs) == 1 and runs[0]['isCustomFont'] and runs[0]['glyphCount'] == 1, (lesson, runs)
            assert runs[0]['postScriptName'] == family, (lesson, runs)
        # Exercise the canvas path too. Every card in a deck should draw
        # a non-empty, distinct outline instead of the same missing-glyph box.
        p.locator('.abc-picks button').first.tap()
        # From the first card, Previous wraps to the last card.
        backwards = [expected[0], *reversed(expected[1:])]
        assert p.evaluate("""letters=>{
          const guide=document.getElementById('abc-guide'),ctx=guide.getContext('2d');
          const drawings=new Set();
          for(const ch of letters){
            if(document.getElementById('abc-character').textContent!==ch)return false;
            const data=ctx.getImageData(0,0,guide.width,guide.height).data;
            if(!data.some((v,n)=>n%4===3&&v>96))return false;
            drawings.add(guide.toDataURL());
            document.getElementById('abc-prev').click();
          }
          return drawings.size===letters.length;
        }""", backwards), lesson
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print(f'PASS {len(decks)} decks and {sum(len(d[3]) for d in decks)} offline alphabet glyphs and tracing guides')
