"""Cold, offline file and web launches of the Telugu and Han pixel fonts.

Set SCRIPT_SHOTS to an output folder for the multilingual dialogue and street
sign images. Serve only the built assets in the synthetic browser origin.
"""
import os
import re
import runpy
import tempfile
from pathlib import Path
from urllib.parse import urlparse

from fontTools.ttLib import TTFont
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'app/src/main/assets'
SHOTS = os.environ.get('SCRIPT_SHOTS')


def coverage():
    telugu, han = [TTFont(ASSETS / f'fonts/Ancestral-{name}.woff') for name in ('Telugu', 'Han')]
    assert all(table in telugu for table in ('GDEF', 'GSUB', 'GPOS'))
    for path in [*ASSETS.glob('*.js'), *ASSETS.glob('*.html')]:
        for c in set(re.findall('[\u3400-\u9fff\u0c00-\u0c7f]', path.read_text())):
            font = telugu if ord(c) < 0x3400 else han
            assert ord(c) in font.getBestCmap(), (path.name, c, 'run tools/build-script-fonts.py')


def check(browser, web=None):
    mode = 'web' if web else 'local'
    p = browser.new_page(viewport={'width': 390, 'height': 844}, is_mobile=True,
                         has_touch=True, reduced_motion='reduce', service_workers='block')
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('console', lambda m: errors.append(m.text) if 'OTS parsing error' in m.text else None)
    if web:
        def respond(route):
            url = urlparse(route.request.url)
            assert url.hostname == 'ancestral.test', url.hostname
            path = web / url.path.lstrip('/')
            if path.is_file():
                return route.fulfill(path=path)
            route.fulfill(status=404, body='')

        p.route('**/*', respond)
        p.goto('https://ancestral.test/index.html')
    else:
        p.goto((ASSETS / 'index.html').as_uri())
    ev = p.evaluate
    ev("""FarmPage.show('北京 · హైదరాబాద్',
        '<p>ఎక్కడికి? Rajendranagar? ఎక్కండి, hop in.</p>'+
        '<p>చాయ్ కావాలా? One Irani chai?</p>'+
        '<p>మల్లెపూలు! స్త్రీ · కృష్ణ · రాష్ట్రం · ఇల్లు</p>'+
        '<p>梅玫 · 钟立民 · 梅松林?</p>'+
        '<p>天安门广场 · Forbidden City · 天坛</p>',
        [['ఇంటికి · Go home', closeModal],['公寓 · Apartment', closeModal]])""")
    ev("document.fonts.ready")
    assert not errors, errors
    fonts = ev("""[...document.fonts].filter(f=>f.family==='Ancestral Pixel' &&
                   f.status==='loaded').map(f=>f.unicodeRange)""")
    assert len(fonts) >= 3, fonts
    assert ev("""(()=>{const c=document.createElement('canvas').getContext('2d');
        c.font='46px "Ancestral Pixel"';
        return c.measureText('క్క').actualBoundingBoxDescent > c.measureText('క').actualBoundingBoxDescent + 4 &&
               c.measureText('క్ర').actualBoundingBoxDescent > c.measureText('క').actualBoundingBoxDescent + 4;
        })()"""), 'Missing lower consonant marks'
    dev = p.context.new_cdp_session(p)
    dev.send('DOM.enable')
    dev.send('CSS.enable')
    root = dev.send('DOM.getDocument')['root']['nodeId']
    node = dev.send('DOM.querySelector', {'nodeId': root, 'selector': '#modal-title'})['nodeId']
    renders = dev.send('CSS.getPlatformFontsForNode', {'nodeId': node})['fonts']
    families = {r['postScriptName'] for r in renders if r['isCustomFont']}
    assert {'Ancestral-Han', 'Ancestral-Telugu'} <= families, renders
    if SHOTS:
        p.screenshot(path=Path(SHOTS) / f'{mode}-dialogue.png')
    # A Han glyph outside the shipped vocabulary uses a platform fallback.
    ev("document.querySelector('#modal-title').textContent='龘'")
    ev("document.fonts.ready")
    assert not errors, errors
    fallback = dev.send('CSS.getPlatformFontsForNode', {'nodeId': node})['fonts']
    assert any(r['glyphCount'] and not r['isCustomFont'] for r in fallback), fallback
    ev("""closeModal();const host=document.createElement('div');host.id='script-check';
        host.style.cssText='position:fixed;inset:0;background:#ffe4af;z-index:99999';
        document.body.append(host);
        for(const id of ['hyderabad-street','beijing-square']){
          const c=document.createElement('canvas'); c.width=460;c.height=182;
          c.style.cssText='display:block;width:920px;image-rendering:pixelated';host.append(c);
          const t={...FarmDay.time(),night:false},ctx=c.getContext('2d');
          FarmAsia.make(id,t).paint(ctx,FarmArt.brush(ctx),0,t,[]);
        }""")
    if SHOTS:
        p.set_viewport_size({'width': 920, 'height': 728})
        p.screenshot(path=Path(SHOTS) / f'{mode}-signs.png')
    p.context.close()
    print(f'PASS {mode} script coverage, cold startup, shaping, fallback, dialogue and street signage.')


if __name__ == '__main__':
    coverage()
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
        check(b)
        destination = Path(folder)
        runpy.run_path(str(ROOT / 'ios-web/build.py'))['build'](destination)
        check(b, destination)
        b.close()
