"""A five-place phone dock on first use, after upgrading and after touch edits."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 10, 0)
    p.context.set_offline(True)
    p.set_default_timeout(4000)
    ev = p.evaluate
    client = p.context.new_cdp_session(p)
    ordinary = ['calls', 'messages', 'invite', 'globe', 'contacts']
    household = ['calls', 'messages', 'spacetime', 'invite', 'globe']

    def step(ms=140):
        p.clock.run_for(ms)
        assert not errors, errors

    def pins(expected):
        actual = ev("[...modal.querySelectorAll('.pocket-pins>*')].map(el=>el.dataset.app||null)")
        assert len(actual) == 5 and actual == expected, actual
        assert ev("""modal.open && modal.dataset.kind==='life-phone' &&
            !modal.querySelector('.pin-ghost,.pin-lifted,.pin-target') &&
            modal.scrollWidth<=modal.clientWidth+1 && modal.scrollHeight<=modal.clientHeight+1""")
        assert ev("""() => {
            const buttons=[...modal.querySelectorAll('.pocket-apps [data-app]')];
            return new Set(buttons.map(b=>b.dataset.app)).size===buttons.length &&
              buttons.every(b=>b.scrollWidth<=b.clientWidth+1 && b.scrollHeight<=b.clientHeight+1);
        }"""), ev("""[...modal.querySelectorAll('.pocket-apps button')].filter(
            b=>b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1).map(b=>b.innerText)""")
        if expected[2] == 'spacetime':
            assert ev("""() => {
              const row=modal.querySelector('.pocket-pins').getBoundingClientRect();
              const button=modal.querySelector('[data-app=spacetime]').getBoundingClientRect();
              return Math.abs(row.left+row.width/2-button.left-button.width/2)<1;
            }""")

    def open_phone(expected, saved=None):
        if ev('modal.open'):
            p.tap('#modal .close')
            step()
        if saved is not None:
            assert ev("pins=>FarmLife.set('phonePins',pins)", saved)
        p.tap('#farm-telephone')
        step()
        pins(expected)
        assert p.locator('[data-app=abcHouse]').inner_text() == 'ABC House'
        assert p.locator('[data-shortcut=ideas]').inner_text() == 'Ideas'
        assert not p.locator('[data-app=projects],[data-shortcut=projects]').count()

    def drag(source, target):
        # Use the actual pin hitboxes, including the narrow fifth cell.
        def center(selector):
            box = p.locator(selector).bounding_box()
            return box['x']+box['width']/2, box['y']+box['height']/2

        sx, sy = center(f'.pocket-pins>:nth-child({source})')
        tx, ty = center(f'.pocket-pins>:nth-child({target})' if target else '.pocket-dock')

        def touch(kind, x=0, y=0):
            client.send('Input.dispatchTouchEvent', dict(
                type='touch'+kind, touchPoints=[] if kind == 'End' else [dict(x=x, y=y)]))

        touch('Start', sx, sy)
        step(620)
        for i in range(1, 6):
            touch('Move', sx+(tx-sx)*i/5, sy+(ty-sy)*i/5)
        if target:
            assert p.locator(f'.pocket-pins>.pin-target:nth-child({target})').count() == 1
        touch('End')
        step()

    assert ev("FarmLife.role==='jason'&&!FarmTogether.active()&&FarmSpaceTime.allowed()")
    # Legacy ABC House progress keeps its phone icon across the upgrade.
    assert ev("FarmLife.set('abcHouseFour',{tickets:7})")
    open_phone(household)
    for w, h in ((320, 568), (390, 844), (740, 340)):
        p.set_viewport_size(dict(width=w, height=h))
        step()
        p.locator('[data-app=system]').evaluate("b=>b.scrollIntoView({block:'center'})")
        step()
        pins(household)
        for app, name in [('system', 'System'), ('spacetime', 'Space Time')]:
            b = p.locator(f'[data-shortcut={app}]')
            assert b.inner_text() == name and b.get_attribute('aria-label').startswith(name)
            assert b.evaluate("""b=>{
                const c=b.querySelector('canvas'), box=b.getBoundingClientRect(),
                  parent=b.parentElement.getBoundingClientRect();
                return c.width===72 && c.height===72 && c.clientWidth>=32 &&
                  box.top>=parent.top-1 && box.bottom<=parent.bottom+1;
            }"""), (w, app)
        if os.getenv('SNAPS'):
            p.screenshot(path=Path(os.environ['SNAPS'])/f'phone-five-{w}.png')
    p.tap('[data-app=system]')
    assert p.evaluate("modal.dataset.kind==='farm-kit' && document.querySelector('#kit-panel').dataset.page==='settings'")
    p.tap('[data-kit-action=device]')
    step()
    assert p.locator('#modal-title').inner_text() == 'System'
    prior=ev("modal.querySelector('.dialog-head .pocket-return').title")
    assert prior=='Back'
    p.tap('[data-system=permissions]')
    step()
    assert p.locator('#modal-title').inner_text()=='Permissions'
    assert p.locator('.pocket-return').count()==1
    p.tap('.pocket-return')
    step()
    assert p.locator('#modal-title').inner_text()=='System'
    p.tap('.pocket-return')
    step()
    p.tap('.pocket-return');step()
    pins(household)
    assert ev("document.activeElement.dataset.app")=='system'
    p.tap('[data-app=spacetime]')
    step()
    assert ev("modal.dataset.kind==='spacetime'")

    p.set_viewport_size(dict(width=320, height=568))
    assert ev("handleBack()")
    step()
    pins(household)
    p.tap('#modal .close')
    assert not ev('modal.open')
    ev("FarmSystem.open()")
    step()
    assert not p.locator('.pocket-return').count()
    p.tap('#modal .close')
    open_phone(['calls', None, 'spacetime', 'invite', 'globe'],
               ['calls', 'come', 'spacetime', 'invite', 'globe'])
    assert not p.locator('[data-app=come]').count()
    # Old pins and stars follow Ideas. Keep the user's own Ideas slot if both were pinned.
    assert ev("FarmLife.set('appStars.phone',['projects','camera'])")
    open_phone(['ideas', 'camera', 'spacetime', 'invite', 'globe'],
               ['projects', 'camera', 'invite', 'globe'])
    assert p.locator('.pocket-pins [data-app=ideas][data-starred]').count() == 1
    open_phone([None, 'camera', 'spacetime', 'ideas', 'globe'],
               ['projects', 'camera', 'spacetime', 'ideas', 'globe'])
    p.locator('[data-app=ideas]').press('f')
    step()
    assert ev("FarmLife.get('appStars.phone')") == ['camera']
    p.locator('[data-app=ideas]').press('Alt+1')
    step()
    assert ev("FarmLife.get('phonePins')") == ['ideas', 'camera', 'spacetime', None, 'globe']
    # All the old guide stars collapse into one. Keep a chosen Nature slot.
    assert ev("FarmLife.set('appStars.phone',['fish','camera','trees','rocks'])")
    open_phone(['nature', 'camera', 'spacetime', None, None],
               ['trees', 'camera', 'spacetime', 'fish', 'rocks'])
    assert p.locator('.pocket-pins [data-app=nature][data-starred]').count() == 1
    open_phone([None, 'camera', 'spacetime', 'nature', 'globe'],
               ['rocks', 'camera', 'spacetime', 'nature', 'globe'])
    p.locator('[data-app=nature]').press('f')
    step()
    assert ev("FarmLife.get('appStars.phone')") == ['camera']
    old = ['camera', 'videos', 'system', 'contacts']
    open_phone(old[:2]+['spacetime']+old[2:], old)
    placed = ['spacetime', 'camera', 'messages', 'globe']
    open_phone(placed+['contacts'], placed)
    placed = ['spacetime', 'contacts', 'camera', 'invite']
    open_phone(placed+['globe'], placed)
    custom = ['camera', 'notes', 'messages', 'system', 'globe']
    open_phone(custom, custom)
    assert p.locator('.pocket-dock [data-app=spacetime]').count() == 1
    custom = ['system', 'messages', 'notes', 'globe', 'spacetime']
    open_phone(custom, custom)
    drag(5, 2)
    pins(['system', 'spacetime', 'messages', 'notes', 'globe'])
    drag(2, 5)
    pins(custom)
    drag(5, None)
    pins(custom[:4]+[None])
    p.reload(timeout=30000)
    step(320)
    open_phone(custom[:4]+[None])
    p.tap('.pin-empty')
    assert ev("modal.querySelector('.pin-empty').getAttribute('aria-pressed')==='true'")
    p.tap('.pin-empty')
    assert ev("modal.querySelector('.pin-empty').getAttribute('aria-pressed')==='false'")
    p.tap('.pin-empty')
    p.tap('[data-app=camera]')
    step()
    pins(custom[:4]+['camera'])
    p.locator('[data-app=camera]').press('Delete')
    step()
    pins(custom[:4]+[None])
    p.locator('[data-app=camera]').press('Alt+5')
    step()
    pins(custom[:4]+['camera'])
    assert ev("FarmLife.get('phonePins')") == custom[:4]+['camera']
    client.detach()
    p.close()

    # Fresh character phones get the same defaults without a live connection.
    p, errors = farm['household'](browser, 10, 0)
    p.context.set_offline(True)
    ev = p.evaluate
    for name in ('Mei', 'Ramya', 'Luna', 'Mark', 'Susie'):
        ev("name=>FarmGame.refresh({profile:state.members.find(m=>m.name===name)})", name)
        eligible = name in ('Mei', 'Ramya', 'Luna')
        assert ev('FarmSpaceTime.allowed()') == eligible, name
        assert ev("FarmABCTablets.installed()") == (name == 'Luna'), name
        assert ev("FarmABCTablets.install()")
        open_phone(household if eligible else ordinary)
        # Open from a fresh phone, without a flight, ticket or concert visit.
        before = ev('FarmDay.position()')
        assert p.locator('[data-app=btsHouse]').inner_text() == 'BTS House'
        p.tap('[data-app=btsHouse]')
        assert p.locator('#abc-house[open][data-edition=btsHouse]').is_visible(), name
        p.tap('#abc-exit')
        step()
        assert ev("modal.open && document.activeElement.dataset.app==='btsHouse'"), name
        assert ev('FarmDay.position()') == before, name
        p.tap('[data-app=abcHouse]')
        assert p.locator('#abc-house').is_visible(), name
        p.tap('#abc-exit')
        step()
        assert ev("modal.open && document.activeElement.dataset.app==='abcHouse'"), name
        assert p.locator('[data-app=spacetime]').count() == int(eligible)
        if eligible:
            p.tap('[data-shortcut=spacetime]')
            assert ev("modal.dataset.kind==='spacetime'")
        p.tap('#modal .close')
        step()
    # A player who already used Contacts should still get five
    # distinct apps, even when the old Inbox shortcut becomes Messages.
    open_phone(['notes', 'contacts', 'messages', 'calls', 'camera'],
               ['notes', 'contacts', 'inbox', 'calls'])
    placed = ['contacts', 'camera', 'invite', 'globe']
    open_phone(placed+['calls'], placed)
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS five phone pins, household Space Time, layout upgrades, touch reorder, unpin, reload and roles')
