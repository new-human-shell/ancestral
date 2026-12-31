"""ABC House renders the full alphabet picker and tracing guides offline."""
import os
import runpy
from pathlib import Path
from string import ascii_lowercase, ascii_uppercase

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 10, 0)
    p.context.set_offline(True)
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
    greek = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ'
    decks = [ascii_uppercase, ascii_lowercase, greek, greek.lower() + 'ς',
             ''.join(map(chr, range(0x5D0, 0x5EB))), ''.join(map(chr, range(0x10900, 0x10916)))]
    for i, expected in enumerate(decks):
        p.tap('#abc-cards')
        p.locator('.abc-tabs button').nth(i).tap()
        p.evaluate('document.fonts.ready.then(()=>true)')
        selector = '.abc-picks button span'
        assert sorted(p.locator(selector).all_text_contents()) == sorted(expected)
        # A device's system font can hide a missing or incorrectly packaged
        # letter. Check the browser's actual glyph source on every card.
        family = 'Ancestral-' + ('Alphabet' if i < 4 else 'Hebrew' if i == 4 else 'Phoenician')
        nodes = cdp.send('DOM.querySelectorAll', dict(nodeId=doc, selector=selector))['nodeIds']
        assert len(nodes) == len(expected)
        for node in nodes:
            runs = cdp.send('CSS.getPlatformFontsForNode', dict(nodeId=node))['fonts']
            assert len(runs) == 1 and runs[0]['isCustomFont'] and runs[0]['glyphCount'] == 1, (i, runs)
            assert runs[0]['postScriptName'] == family, (i, runs)
        # Exercise the canvas path too. Every card in a deck should draw
        # a non-empty, distinct outline instead of the same missing-glyph box.
        assert p.evaluate("""count=>{
          document.querySelector('.abc-picks button').click();
          const guide=document.getElementById('abc-guide'),ctx=guide.getContext('2d');
          const drawings=new Set();
          for(let j=0;j<count;j++){
            const data=ctx.getImageData(0,0,guide.width,guide.height).data;
            if(!data.some((v,n)=>n%4===3&&v))return false;
            drawings.add(guide.toDataURL());
            document.getElementById('abc-next').click();
          }
          return drawings.size===count;
        }""", len(expected)), i
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS all 150 offline alphabet glyphs and tracing guides')
