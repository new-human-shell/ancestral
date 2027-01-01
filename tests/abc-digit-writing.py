"""Draw 7 and 七 through the Numbers room using real pointer input."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def practice(browser, edition):
    page, errors = farm['household'](browser, 10, 0)
    page.context.set_offline(True)
    page.clock.resume()
    page.emulate_media(reduced_motion='reduce')
    page.set_viewport_size(dict(width=320, height=568))
    page.evaluate('edition => ABCHouse.open(edition)', edition)
    if edition == 'abcHouse':
        page.tap('[data-visit=trace]')
        page.tap('[data-room=count]')
        page.tap('[data-game=count] [data-math=write]')
    else:
        page.tap('[data-visit=count]')
    room = page.locator('#abc-math')
    ink = room.locator('[data-ink]')
    more = room.locator('[data-more]')

    def tap(selector):
        room.locator(selector).tap()

    def tickets():
        return page.evaluate('edition => FarmLife.get(edition, {}).tickets || 0', edition)

    def draw(*points):
        r = ink.bounding_box()
        for i, (x, y) in enumerate(points):
            page.mouse.move(r['x'] + x * r['width'] / 100, r['y'] + y * r['height'] / 100,
                            steps=6 if i and len(points)<20 else 1)
            if not i:
                page.mouse.down()
        page.mouse.up()

    def switch_and_back():
        before = ink.evaluate('c => c.toDataURL()')
        mode = room.get_attribute('data-mode')
        tap('[data-math=plus]')
        assert page.evaluate('ABCHouse.back()')
        if edition == 'btsHouse':
            expect(page.locator('#abc-yard')).to_be_visible()
            page.tap('[data-visit=count]')
            if mode != 'write':
                tap(f'[data-math={mode}]')
        assert before == ink.evaluate('c => c.toDataURL()')
        assert not errors, errors

    # Three shares the right side of Eight. The two extra curves matter.
    tap('[data-select-number]')
    tap('[data-pick="8"]')
    eight = room.locator('[data-model] path').evaluate("""p=>Array.from({length:61},(_,i)=>{
        const point=p.getPointAtLength(p.getTotalLength()*i/60);
        return [point.x,point.y];
    })""")
    tap('[data-select-number]')
    tap('[data-pick="3"]')
    draw(*eight)
    expect(more).to_be_hidden()
    assert tickets() == 0
    tap('[data-select-number]')
    tap('[data-pick="7"]')
    expect(room.locator('[data-hear]')).to_have_text('Write the number seven.')
    expect(room.locator('.an-friend [data-unit]')).to_have_count(7)
    tap('[data-hear]')
    tap('[data-guide]')
    expect(room.locator('[data-model]')).to_be_hidden()
    # Taps, a straight line and an indiscriminate scribble must not win.
    draw((42, 35))
    tap('[data-undo]')
    draw((50, 12), (50, 89))
    draw((10, 15), (92, 24), (14, 42), (92, 61), (8, 76), (91, 84))
    assert tickets() == 0
    tap('[data-erase]')
    draw((29, 25), (73, 26), (45, 78))
    expect(more).to_be_visible()
    assert tickets() == 3
    switch_and_back()
    expect(more).to_be_visible()
    draw((51, 12), (52, 87))
    assert tickets() == 3

    page.set_viewport_size(dict(width=568, height=320))
    tap('[data-math=hanzi]')
    expect(room.locator('[data-hear]')).to_have_text('Write seven in Chinese.')
    expect(room.locator('[data-guide]')).to_have_attribute('aria-pressed', 'false')
    tap('[data-guide]')
    tap('[data-select-number]')
    tap('[aria-label=Back]')
    if edition == 'btsHouse':
        expect(page.locator('#abc-yard')).to_be_visible()
        page.tap('[data-visit=count]')
        tap('[data-math=hanzi]')
    expect(ink).to_be_visible()
    draw((11, 49), (86, 34))
    expect(more).to_be_hidden()
    switch_and_back()
    draw((44, 12), (42, 73), (46, 81), (80, 83), (87, 77), (88, 62))
    expect(more).to_be_visible()
    assert tickets() == 6
    tap('[data-more]')
    expect(room.locator('[data-hear]')).to_have_text('Write eight in Chinese.')
    expect(room.locator('[data-undo]')).to_be_disabled()
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            for edition in ('abcHouse', 'btsHouse'):
                practice(browser, edition)
            print('PASS ABC and BTS handwriting, guide, draft recovery and single rewards')
