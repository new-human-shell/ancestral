"""Phone sorting follows icon paint and stays with the character, separate from pins."""
from colorsys import rgb_to_hsv
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 10, 0)
    p.context.set_offline(True)
    p.set_default_timeout(5000)
    ev = p.evaluate

    def phone(role):
        # Reload the same household profile, even if a story actor shares the role.
        ev("id=>FarmGame.refresh({profile:id==='jason'?state.profile:state.members.find(m=>m.id===id)})", role)
        p.clock.run_for(200)
        assert ev('FarmLife.role') == role
        p.tap('#farm-telephone')
        p.clock.run_for(90)
        assert not errors, errors

    def pins():
        return ev("[...document.querySelectorAll('.pocket-pins > *')].map(el=>el.dataset.app)")

    def check(color):
        # Sample a painted background pixel outside the glyph and star.
        tiles = ev("""[...document.querySelectorAll('.pocket-dock button')].map(b=>{
          const c=b.querySelector('canvas'), i=c.width/9;
          const pixel=c.getContext('2d').getImageData(i,i,1,1).data;
          return [b.textContent.replace(' •','').toLowerCase(),b.hasAttribute('data-starred'),[...pixel].slice(0,3)];
        })""")
        names = [tile[0] for tile in tiles]
        assert names.count('nature') == 1 and not {'fish', 'rocks', 'trees'}.intersection(names)
        def key(tile):
            name, starred, rgb = tile
            hue = (rgb_to_hsv(*rgb)[0] * 360 + 30) % 360 if max(rgb) - min(rgb) >= 16 else 360
            return (not starred, hue if color else 0, name)
        assert tiles == sorted(tiles, key=key), [(t[0], key(t)) for t in tiles]
        if color:
            # Both white tiles sort after the colored ones, in name order.
            assert names[-2:] == ['gpt', 'tubes']
        assert not errors, errors

    def change(enabled):
        p.tap('[data-shortcut=system]')
        assert p.evaluate("modal.dataset.kind==='farm-kit' && document.querySelector('#kit-panel').dataset.page==='settings'")
        p.tap('[data-kit-action=device]')
        p.clock.run_for(100)
        option = p.locator('[data-system=sort]' if enabled else '[data-system=name]')
        assert option.get_attribute('aria-pressed') == 'false'
        assert ev('modal.scrollWidth<=modal.clientWidth+1')
        option.tap()
        p.clock.run_for(100)
        assert option.get_attribute('aria-pressed') == 'true'
        assert ev('FarmDevices.sortByColor') == enabled
        if os.getenv('SNAPS'):
            p.screenshot(path=Path(os.environ['SNAPS']) / ('phone-sort-' + str(enabled) + '.png'))
        p.tap('#modal .close')

    for role in ['jason', 'ramya', 'luna']:
        phone(role)
        check(False)
        p.tap('#modal .close')
    phone('mei')
    check(True)
    p.locator('[data-app=camera]').press('Alt+2')
    p.locator('[data-app=updates]').press('f')
    check(True)
    assert pins() == ['calls', 'camera', 'spacetime', 'invite', 'globe']
    assert p.locator('.pocket-dock button').first.get_attribute('data-app') == 'updates'
    p.set_viewport_size({'width': 320, 'height': 568})
    change(False)
    p.reload()
    phone('mei')
    check(False)
    assert pins() == ['calls', 'camera', 'spacetime', 'invite', 'globe']
    p.tap('#modal .close')
    phone('jason')
    check(False)
    change(True)
    p.reload()
    phone('jason')
    check(True)
    assert pins() == ['calls', 'messages', 'spacetime', 'invite', 'globe']
    p.tap('#modal .close')
    phone('mei')
    check(False)
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS Mei color default, optional color or name per phone, painted hue order, stars and manual pins')
