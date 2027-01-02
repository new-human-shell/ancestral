"""Walk the San Diego trails, meet every friend and reopen Luna’s stamp book."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright
from ways import reveal

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 10, 15)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    p.set_default_navigation_timeout(60000)
    voice = "() => { window.greetings=[]; AncestralNative.speakZoo=line=>greetings.push(line); }"
    p.evaluate(voice)

    def door(key, destination=None):
        farm['walk'](p, 'portal', key, destination or key)
        assert not errors, errors

    def tap(selector):
        button = p.locator('#modal ' + selector)
        reveal(p, button)
        button.tap()
        p.clock.run_for(100)
        assert not errors, errors

    def meet(key):
        tap(f'[data-stamp="{key}"]')
        # The picture takes the player to the right path and walks to the friend.
        for _ in range(20):
            if p.locator('.zoo-line').is_visible():
                return p.locator('.zoo-line').inner_text()
            p.clock.run_for(400)
        raise AssertionError((key, farm['data'](p)['area'], errors))

    def stamps():
        return p.evaluate("FarmLife.get('zooStamps', [])")

    # The parks share a name and airport, but have different map listings
    # and local rides. Check the city a player sees as well as the landing.
    for city, name, stop, other in [
        ('sandiego', 'San Diego', 'san-diego-zoo', 'safari-park'),
        ('escondido', 'Escondido', 'safari-park', 'san-diego-zoo'),
    ]:
        p.evaluate('city=>FarmTowns.walk(city)', city)
        p.evaluate('FarmOverworld.open()')
        tap('[data-map=list]')
        assert name in p.locator(f'[data-place="{stop}"] small').inner_text()
        assert not p.locator(f'[data-place="{other}"]').count()
        tap('.close')
        p.evaluate('FarmGlobe.cars()')
        select = p.get_by_label('Destination', exact=True)
        assert not select.locator(f'option[value="{other}"]').count()
        select.select_option(stop)
        tap('[data-choice=ride]')
        p.clock.run_for(1800)
        assert p.evaluate('[FarmTowns.key, FarmGame.inspect().area]') == [city, stop]

    p.evaluate("FarmTowns.walk('sandiego')")
    door('san-diego-city')
    door('cherokee-lane')
    assert p.evaluate('FarmTowns.key') == 'escondido'
    p.evaluate('FarmDay.previewMoment(Date.UTC(2024,9,12,10,15)/60000)')
    door('garage', 'cherokee-house')
    door('exit', 'cherokee-lane')
    p.evaluate('FarmDay.restoreClock({preview:null,previewDate:null});FarmGame.changeTime()')
    door('safari-park')
    door('san-diego-zoo')
    assert p.evaluate('FarmTowns.key') == 'sandiego'
    door('san-diego-friends')
    door('san-diego-city')
    farm['walk'](p, 'look', 'book', 'modal')
    keys = p.locator('[data-stamp]').evaluate_all('tiles=>tiles.map(t=>t.dataset.stamp)')
    assert len(keys) == len(set(keys)) == 15 and not stamps()
    assert {'bunny', 'elephant', 'puppy', 'kitty'} <= set(keys)
    for index, key in enumerate(keys, 1):
        line = meet(key)
        assert line and key in stamps() and len(stamps()) == index, (key, stamps())
        if key == 'bunny':
            assert 'Fluffbutts' in line
            for beat, selector in enumerate(['.zoo-play', '[data-choice=play]', '.zoo-play'], 1):
                tap(selector)
                assert f'{beat} / 3' in p.locator('[data-choice=play]').inner_text()
            assert 'Three' in p.locator('.zoo-line').inner_text()
            tap('[data-choice=listen]')
            assert p.evaluate('greetings.pop()') == p.locator('.zoo-line').inner_text()
            tap('.zoo-name')
            assert p.evaluate('greetings.pop()') == 'Rabbit · 兔子'
        if key == 'elephant':
            assert 'Xiangs' in line and 'Xiang' in p.locator('#modal-title').inner_text()
            tap('[data-choice=listen]')
            spoken = p.evaluate('greetings')
            assert spoken == [line.replace('Xiang', 'Shyahng')], (spoken, line)
        tap('[data-choice=book]')
        assert p.locator('[data-stamp] b').count() == index
    assert '15 / 15' in p.locator('#modal-title').inner_text()
    p.reload()
    p.clock.run_for(300)
    p.evaluate(voice)
    assert set(stamps()) == set(keys)
    # The same elephant lives on both trails. A second hello earns no new stamp.
    p.evaluate("FarmTowns.walk('sandiego')")
    door('san-diego-city')
    door('safari-park')
    farm['walk'](p, 'look', 'elephant', 'modal')
    assert 'a Xiang (象).' in p.locator('.zoo-alias').inner_text()
    tap('[data-choice=book]')
    assert len(stamps()) == p.locator('[data-stamp] b').count() == 15
    tap('[data-choice=leave]')

    # Tap the bottom of each two-line plaque on the zoomed-out phone map.
    aliases = {'giraffe': 'giraffe', 'elephant': 'Xiang (象)', 'rhino': 'rhino',
               'fox': 'fox', 'bunny': 'fluff butt', 'panda': 'red panda'}
    lens = p.locator('#farm-zoom')
    lens.tap()
    p.clock.run_for(150)
    field = p.locator('#farm-canvas').bounding_box()
    signs = {t['id']: t for t in farm['data'](p)['targets'] if t['kind'] == 'look'}
    assert signs.keys() == aliases.keys()
    assert len({t['label'] for t in signs.values()}) == len(aliases)
    for key, alias in aliases.items():
        sign = signs[key]
        genus, species = sign['label'].split()
        assert genus.istitle() and species.islower()
        cam = farm['data'](p)['camera']
        p.touchscreen.tap(field['x'] + (sign['x'] - cam['x']) * field['width'] / cam['w'],
                          field['y'] + (sign['y'] + 1 - cam['y']) * field['height'] / cam['h'])
        for _ in range(25):
            p.clock.run_for(400)
            if p.locator('.zoo-alias').is_visible():
                break
        assert p.locator('#modal-title').inner_text() == sign['label'], key
        description = f'Also known in some circles as a {alias}.'
        assert p.locator('.zoo-alias').inner_text() == description
        if key in ('elephant', 'bunny'):
            hello = p.locator('.zoo-line').inner_text()
            tap('[data-choice=listen]')
            assert p.evaluate('greetings.at(-1)') == description.replace('Xiang (象)', 'Shyahng') + ' ' + hello
            tap('.zoo-play')
            assert p.locator('.zoo-alias').inner_text() == description
        tap('[data-choice=leave]')
    assert set(stamps()) == set(keys)
    lens.tap()
    p.clock.run_for(150)

    # Tap the visible bunny from the middle entrance on the phone. A quick
    # touch can end on the canvas before WebKit transfers pointer capture.
    p.evaluate("FarmTowns.walk('sandiego')")
    door('san-diego-zoo')
    field = p.locator('#farm-canvas').bounding_box()
    p.touchscreen.tap(field['x'] + field['width']/2, field['y'] + field['height']/3)
    for _ in range(20):
        if p.locator('.zoo-line').is_visible():
            break
        p.clock.run_for(400)
    assert 'Fluffbutts' in p.locator('.zoo-line').inner_text()
    assert not p.locator('.zoo-alias').count()
    assert not errors, errors
    p.context.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS San Diego, Cherokee Lane, zoo trails, greetings, play and saved stamps')
