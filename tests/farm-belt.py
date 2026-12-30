"""Try every belt layout at home and on the back lawn, with gear in storage."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = day['household'](browser, 12, 0, vacation=True)
    p.context.set_offline(True)
    p.set_default_timeout(6000)
    belt = p.locator('.yard-belt')
    latch = belt.locator('.belt-latch')

    def tap(selector):
        p.locator(selector).tap()
        p.clock.run_for(80)
        assert not errors, errors

    def check(rows, count=11):
        assert latch.get_attribute('aria-expanded') == str(rows > 0).lower()
        stats = belt.evaluate("""belt=>{
            const slots=[...belt.querySelectorAll('button')].filter(b=>b.offsetWidth);
            const boxes=slots.map(b=>b.getBoundingClientRect());
            const clear=slots.every((b,i)=>{
                const r=boxes[i];
                return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
            });
            return [new Set(boxes.map(r=>r.y)).size,slots.length,clear,
                Math.min(...boxes.map(r=>r.width)),Math.min(...boxes.map(r=>r.height))];
        }""")
        n, buttons, clear, width, height = stats
        assert n == max(1, rows) and buttons == count+1 and clear, (p.viewport_size, rows, stats)
        assert width >= (24 if rows == 1 else 32) and height >= 32, stats

    def choose(rows, gear=False):
        tap('#farm-settings' if gear else '.yard-belt [data-tool=pack]')
        key = 'full' if rows == 1 else str(rows)
        tap(f'[data-option=belt][data-value="{key}"]')
        tap('#modal .close')

    check(1)
    p.evaluate("FarmTowns.walk('wilmington')")
    for key, dest in [('family-nc','neighbor-street'), ('family-nc','parents'), ('garage','parents-yard')]:
        day['walk'](p, 'portal', key, dest, 20000)
        check(1)
    assert day['data'](p)['area'] == 'parents-yard'
    check(1)
    tap('#farm-zr')
    check(1)
    for key, tool in [('0','hoe'),('6','seeds'),('3','can')]:
        p.keyboard.press(key)
        assert p.evaluate('FarmYard.selected') == tool
    for width,height in [(320,568),(740,340),(390,844)]:
        p.set_viewport_size({'width':width,'height':height})
        p.clock.run_for(100)
        stage = p.locator('#farm-canvas').bounding_box()
        for rows in [1,2,3]:
            choose(rows, gear=rows == 2)
            check(rows)
            assert p.locator('#farm-canvas').bounding_box() == stage
            if os.getenv('BELT_SHOTS'):
                p.screenshot(path=f'/tmp/belt-{width}-{rows}.png')

    tap('.belt-latch')
    tap('#farm-zl')
    check(0,1)
    p.reload(timeout=120000)
    p.clock.run_for(200)
    check(0,1)
    tap('.belt-latch')
    check(3)
    tap('.yard-belt [data-tool=pack]')
    tap('[data-bin=open]')
    for tool in ['pick','sickle','line']:
        tap(f'[data-move-tool={tool}]')
    tap('#modal .close')
    check(3,8)
    assert not belt.locator('[data-tool=pick]').is_visible()
    p.keyboard.press('2')
    assert p.evaluate("FarmYard.selected!=='pick'")
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS tool belt visibility, row count, tuck, storage and reload')
