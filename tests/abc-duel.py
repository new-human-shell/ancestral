"""Check each friend, the audio prompt and a complete picture race offline."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright,expect

URL=(Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html').as_uri()
with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
    p=browser.new_page(viewport={'width':360,'height':720},has_touch=True,is_mobile=True)
    errors=[]
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));""")
    p.context.set_offline(True)
    p.goto(URL,timeout=90000)
    p.tap('[data-tablet=luna]')
    p.tap('[data-choice=luna-play]')
    p.tap('#abc-shortcut')
    for who in ['Everly','Mena']:
        p.tap('#abc-together')
        if os.getenv('SNAPS'):
            p.screenshot(path=os.environ['SNAPS']+'/friends.png')
        p.tap('[data-race='+who+']')
        greeting='Hi Luna! Let’s play!' if who=='Everly' else 'Hi Luna! I’m Mena. Let’s play!'
        expect(p.locator('#abc-duel [role=status]')).to_have_text(greeting)
        p.tap('[data-race=ready]')
        if os.getenv('SNAPS'):
            p.screenshot(path=os.environ['SNAPS']+'/'+who+'.png')
        for score in range(1,6):
            prompt=p.locator('[data-race=listen]').inner_text().split()[1]
            p.tap('.race-pictures [aria-label="'+prompt+'"]')
            expect(p.locator('.race-score b').first).to_have_text(str(score))
        expect(p.locator('#abc-duel [role=status]')).to_contain_text('You win!')
        p.tap('[data-race=done]')
        expect(p.locator('#abc-house')).to_be_visible()
    assert not errors,errors
    print('PASS both illustrated opponents, Luna greetings and two complete offline picture races')
