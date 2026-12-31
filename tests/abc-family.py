"""One-screen family help, saved progress and optional recognition after tracing."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

url = (Path(__file__).resolve().parents[1] / 'app/src/main/assets/index.html').as_uri()
with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
    p = browser.new_page(viewport={'width':390, 'height':844}, is_mobile=True, has_touch=True)
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.add_init_script("""localStorage.setItem('ancestral.family-device.v1','a'.repeat(64));
        localStorage.setItem('ancestral.trusted-player.v1','a'.repeat(16)+'.'+'b'.repeat(32));""")
    p.context.set_offline(True)
    p.goto(url,timeout=90000)
    p.tap('[data-tablet=luna]')
    p.tap('[data-choice=luna-play]')
    p.tap('#abc-shortcut')
    expect(p.locator('#abc-choices button').first).to_have_attribute('data-visit','trace')
    p.tap('[data-visit=trace]')
    p.tap('#abc-helper')
    expect(p.locator('#abc-family .af-big b')).to_have_text('Daddy')
    for role,name in [('mei','Mommy'),('mark','Grandpa'),('susie','Grandma'),('ramya','Ramya')]:
        p.tap(f'[data-adult={role}]')
        expect(p.locator('.af-big b')).to_have_text(name)
    p.tap('[data-family=hint]')
    expect(p.locator('#abc-cue')).to_be_visible()
    expect(p.locator('#abc-total')).to_have_text('0')
    p.tap('#abc-helper')
    p.tap('[data-family=turns]')
    # Draw the four strokes of 木 so the hint, turn changes and reward all
    # use the same input path as family play.
    box = p.locator('#abc-ink').bounding_box()
    for x1, y1, x2, y2 in [(17, 40, 95, 40), (56, 14, 56, 98),
                           (56, 40, 14, 84), (56, 40, 98, 84)]:
        p.mouse.move(box['x'] + x1*box['width']/112, box['y'] + y1*box['height']/112)
        p.mouse.down()
        p.mouse.move(box['x'] + x2*box['width']/112, box['y'] + y2*box['height']/112)
        p.mouse.up()
    expect(p.locator('#abc-five b')).to_have_text('Ramya')
    expect(p.locator('#abc-cue')).to_have_count(0)
    p.tap('#abc-recall')
    expect(p.locator('.af-match button')).to_have_count(3)
    p.tap('.af-match button:not(:has-text("木"))')
    expect(p.locator('.af-big b')).to_have_text('木')
    p.tap('.af-match button:has-text("木")')
    p.tap('.af-found')
    expect(p.locator('#abc-total')).to_have_text('3')
    p.tap('#abc-submit')
    p.tap('#abc-exit')
    for room in ['garden','picnic','dress','music','count','find','twins','build','puppies']:
        if room == 'count':
            p.tap('[data-visit=trace]')
            p.tap('[data-room=count]')
        else:
            p.tap(f'[data-visit={room}]')
        p.tap('#abc-helper')
        expect(p.locator('#abc-family .af-big svg')).to_be_visible()
        p.tap('[data-family=hint]')
        p.tap('#abc-helper')
        p.tap('[data-family=turns]')
        p.tap('#abc-helper')
        p.tap('[data-family=turns]')
        p.tap('#abc-exit')
        if room == 'count':
            expect(p.locator('#abc-ink')).to_be_visible()
            p.tap('#abc-exit')
        expect(p.locator('#abc-yard')).to_be_visible()
    assert not errors, errors
    print('PASS family portraits, hints, turns, first ABC tile, recognition, ticket count')
