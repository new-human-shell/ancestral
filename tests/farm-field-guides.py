"""Open Nature and exercise all three guides offline against the playable catalogs."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def exercise(browser):
    page, errors = farm['household'](browser, 10, 0)
    page.context.set_offline(True)
    page.set_default_timeout(4000)
    ev = page.evaluate

    def tap(selector):
        page.locator(selector).tap()
        page.clock.run_for(65)
        assert not errors, errors

    def fit():
        assert ev("""[modal, ...modal.querySelectorAll('#nature-guides,#field-reader,.field-scroll')].every(
            el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().bottom<=innerHeight+1)""")

    def back_to(place):
        assert ev('handleBack()')
        page.clock.run_for(65)
        assert page.input_value('#field-place') == place
        assert page.locator('.field-specimen').first.is_visible()
        assert not errors, errors

    def icon_image(app):
        icon = page.locator('[data-app='+app+'] canvas')
        assert icon.evaluate("""c=>new Set(new Uint32Array(
            c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer)).size>6""")
        return icon.evaluate('c=>c.toDataURL()')

    guides = {'fish': 'Spanish mackerel', 'rocks': 'Coquina', 'trees': 'Bald cypress'}
    tap('#farm-telephone')
    assert page.locator('[data-app=nature]').count() == 1
    assert page.locator('[data-app=nature]').inner_text().strip() == 'Nature'
    assert not page.locator('[data-app=fish],[data-app=rocks],[data-app=trees]').count()
    nature_icon = icon_image('nature')
    tap('[data-app=nature]')
    assert page.locator('.dialog-head h2').inner_text().strip() == 'Nature'
    assert len({nature_icon} | {icon_image(app) for app in guides}) == 4

    tiles = page.locator('#nature-guides button')
    assert tiles.evaluate_all('buttons=>buttons.map(b=>b.dataset.app)') == list(guides)
    assert [label.strip() for label in tiles.all_inner_texts()] == ['Fish', 'Rocks', 'Trees']
    for w, h, columns in [(320, 568, 2), (740, 360, 3), (390, 844, 3)]:
        page.set_viewport_size(dict(width=w, height=h))
        fit()
        boxes = tiles.evaluate_all('buttons=>buttons.map(b=>b.getBoundingClientRect().toJSON())')
        assert sum(b['top'] == boxes[0]['top'] for b in boxes) == columns, (w, boxes)
        assert all(0 <= b['left'] < b['right'] <= w and 0 <= b['top'] < b['bottom'] <= h
                   and min(b['width'], b['height']) >= 80 for b in boxes), (w, boxes)

    places = ev("FarmTowns.all.map(c=>c.id)") + [
        'bodega', 'alumni-ilam', 'alumni-gw', 'alumni-hopkins', 'alumni-miami', 'alumni-sonoma']
    assert len(set(places)) == 36
    for app, specimen in guides.items():
        tap('[data-app='+app+']')
        assert page.locator('#field-reader').get_attribute('data-guide') == app
        # Fish starts with a clean preference. Each subsequent guide inherits the opt-out.
        assert page.is_checked('#field-grug') == (app == 'fish')
        if app != 'fish':
            tap('#field-grug')
        assert sorted(ev("Array.from(document.querySelector('#field-place').options,o=>o.value)")) == sorted(places)
        page.set_viewport_size(dict(width=320, height=568))
        short = {}
        for grug in [True, False]:
            assert page.is_checked('#field-grug') == grug
            for place in places:
                page.select_option('#field-place', place)
                reading = ev("""([app,place])=>{
                    const root=document.querySelector('#field-reader');
                    const all=q=>Array.from(root.querySelectorAll(q));
                    const names=app==='fish'?['fresh','tidal','salt'].flatMap(k=>FarmFish.list(place,k)):
                        FarmField.all(place)[app].map(s=>s.name);
                    const prose=root.querySelector('.field-prose');
                    const unique=a=>[...new Set(a)].sort();
                    return {
                        actual:unique(all('.field-specimen').map(e=>e.dataset.name)),
                        expected:unique(names),
                        links:all('.field-refs a').map(a=>a.href).sort(),
                        sources:FarmFieldSources[app][place].map(([label,url])=>new URL(url).href).sort(),
                        text:prose.textContent.trim(), spacing:getComputedStyle(prose).whiteSpace
                    };
                }""", [app, place])
                assert reading['actual'] == reading['expected'] and reading['actual'], (app, place, reading)
                assert reading['links'] == reading['sources'] and reading['links'], (app, place, reading)
                text = reading['text']
                assert text and '|' not in text, (app, place, text)
                if grug:
                    short[place] = text
                    assert reading['spacing'] in ('pre-wrap', 'pre-line', 'break-spaces')
                    ideas = text.split('\n\n')
                    assert len(ideas) > 1 and all(s.strip() and '\n' not in s for s in ideas), (app, place, ideas)
                else:
                    assert text != short[place], (app, place, text)
                fit()
            page.select_option('#field-place', 'austin')
            tap('#field-why')
            prose = page.locator('.field-prose').all_text_contents()
            assert prose and all(t.strip() for t in prose)
            if grug:
                intro = prose
                assert all('\n\n' in t for t in prose)
            else:
                assert intro != prose
            if app != 'fish':
                assert page.locator('.field-refs a').count() == ev('app=>FarmFieldSources[app].intro.length', app)
            fit()
            back_to('austin')
            if grug:
                tap('#field-grug')
                assert page.input_value('#field-place') == 'austin'

        tap('#field-find')
        page.fill('#field-query', specimen.lower())
        fit()
        assert page.locator('button[data-place=wilmington]').count()
        back_to('austin')
        tap('#field-find')
        page.fill('#field-query', specimen)
        page.locator('button[data-place=wilmington]').first.tap()
        page.clock.run_for(65)
        assert page.input_value('#field-place') == 'wilmington'
        for w, h in [(740, 360), (390, 844)]:
            page.set_viewport_size(dict(width=w, height=h))
            fit()
        tap('.game-return')
        assert tiles.first.is_visible()
        assert ev('document.activeElement.dataset.app') == app
    tap('.game-return')
    assert ev('document.activeElement.dataset.app') == 'nature'

    page.reload()
    page.clock.run_for(250)
    tap('#farm-telephone')
    tap('[data-app=nature]')
    tap('[data-app=fish]')
    assert not page.is_checked('#field-grug')
    tap('#field-grug')
    tap('.game-return')
    tap('.game-return')
    tap('[data-app=cloudflare]')
    assert page.is_checked('#cf-grug')
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        exercise(browser)
    print('PASS Nature tiles, Fish, Rocks and Trees on 36 maps, sources, Grug, search, mobile layout and Back')
