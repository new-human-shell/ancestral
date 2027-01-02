"""Walk every available phone icon, and retrace nested menus without replaying actions."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 10, 0)
    p.context.set_offline(True)
    p.set_default_timeout(5500)
    ev = p.evaluate
    ev("""()=>{
        FarmLife.set('phoneRooted',true);
        AncestralNative.openCamera=()=>{};
        state.profile.birthday='1987-01-14';
    }""")

    def step():
        p.clock.run_for(110)
        assert not errors, errors

    def tap(selector):
        p.locator(selector).first.tap()
        step()

    def title():
        return ev("modal.open && modal.querySelector('#modal-title')?.textContent")

    def back(selector, method='arrow'):
        if method == 'device':
            assert ev('handleBack()')
        elif method == 'escape':
            p.keyboard.press('Escape')
        else:
            tap('#modal .game-return')
        step()
        assert p.locator(selector).first.is_visible(), (selector, title(), method)

    tap('#farm-telephone')
    icons = ev("[...modal.querySelectorAll('[data-app]')].map(b=>b.dataset.app)")
    assert len(icons) >= 24, icons
    for i, app in enumerate(icons):
        target = '[data-app="'+app+'"]'
        tap(target)
        if app in ('abcHouse', 'btsHouse'):
            assert p.locator('#abc-house').is_visible()
            tap('#abc-exit')
        elif app in ('familyBook','ideas'):
            tap('#admin-back')
        else:
            assert p.locator('#modal .game-return').count() == 1, app
            assert title() != 'My phone', app
            back('.pocket-main', ('device','arrow','escape')[i % 3])
        assert ev('document.activeElement.dataset.app') == app, (app, title())
    print('Round-tripped', len(icons), 'phone icons', flush=True)
    tap('[data-app=contacts]')
    first = ev("modal.querySelector('[data-shelf][aria-pressed=true]').dataset.shelf")
    p.fill('.directory-search input', 'Mi')
    tap('[data-shelf=joined]')
    tap('[data-shelf=game]')
    p.fill('.directory-search input', 'Mei')
    tap('.directory-entry')
    back('[data-shelf=game][aria-pressed=true]', 'device')
    assert p.input_value('.directory-search input') == 'Mei'
    back('[data-shelf=joined][aria-pressed=true]')
    back('[data-shelf='+first+'][aria-pressed=true]', 'escape')
    assert p.input_value('.directory-search input') == 'Mi'
    back('.pocket-main')

    tap('[data-app=system]')
    assert p.evaluate("modal.dataset.kind==='farm-kit' && document.querySelector('#kit-panel').dataset.page==='settings'")
    p.tap('[data-kit-action=device]')
    tap('[data-system=game]')
    tap('[data-system=guide]')
    back('[data-option=pad]', 'device')
    back('[data-system=game]', 'escape')
    back('[data-kit-action=device]')
    back('.pocket-main')
    tap('[data-app=spacetime]')
    tap('[data-st=folders]')
    tap('[data-st-tab=people]')
    p.fill('.st-find input','Mei')
    tap('[data-st-tab=time]')
    tap('[data-st-tab=skills]')
    back('#st[data-panel=time]')
    back('#st[data-panel=people]', 'device')
    assert p.input_value('.st-find input') == 'Mei'
    back('#st[data-panel=people]')
    assert not p.input_value('.st-find input')
    back('[data-st=folders][aria-pressed=true]')
    back('[data-st=cities][aria-pressed=true]')
    back('.pocket-main')

    # A direct link to a profile never visits the Faces grid.
    tap('[data-app=spacetime]')
    tap('[data-st-tab=people]')
    p.fill('.st-find input','Mullis')
    tap('[data-destination=mullis]')
    tap('[data-destination=face]')
    back('[data-destination=face]', 'device')
    tap('[data-destination=face]')
    tap('[data-faces-back]')
    assert p.locator('[data-destination=face]').is_visible()
    back('[data-destination=mullis]')
    assert p.input_value('.st-find input') == 'Mullis'
    back('#st[data-panel=people]')
    back('#st[data-panel=space]')
    back('.pocket-main')

    tap('[data-app=roads]')
    tap('[data-map=world]')
    tap('[data-map=list]')
    tap('[data-map=pins]')
    back('[data-map=pins][aria-pressed=false]')
    back('[data-map=world][aria-current=page]')
    back('[data-map=local][aria-current=page]', 'escape')
    back('.pocket-main')
    tap('[data-app=score]')
    assert title() == 'Tubes'
    assert p.locator('.mix-filters button').all_inner_texts() == ['All', 'Favorites']
    tap('[data-choice=score-all]')  # Re-selecting All should not add another back step.
    tap('[data-choice=score-liked]')
    back('[data-choice=score-all][aria-pressed=true]')
    back('.pocket-main')
    tap('[data-app=gpt]')
    p.fill('#gpt-ask','Draft for later')
    tap('#gpt-release')
    tap('#gpt-send')
    p.fill('#gpt-release-text','Changed draft')
    tap('#gpt-edit-dot')
    back('#gpt-release-text', 'device')
    assert p.input_value('#gpt-release-text') == 'Changed draft'
    back('#gpt-release[aria-pressed=true]')
    back('#gpt-chat[aria-pressed=true]')
    assert p.input_value('#gpt-ask') == 'Draft for later'
    back('.pocket-main')
    if 'yahweh' in icons:
        tap('[data-app=yahweh]')
        tap('[data-yh=health]')
        tap('[data-yh=sleep]')
        tap('[data-yh=cycle]')
        tap('[data-cycle=history]')
        tap('[data-cycle=settings]')
        back('[data-cycle=history][aria-pressed=true]')
        back('[data-cycle=calendar][aria-pressed=true]')
        back('[data-yh=sleep][aria-pressed=true]')
        back('[data-yh=activity][aria-pressed=true]')
        back('[data-yh=health]')
        back('.pocket-main')

    tap('[data-app=field]')
    tap('.way-choice:has-text("Help and saves")')
    tap('[data-choice=help]')
    tap('[data-choice=plant]')
    back('[data-choice=plant]')
    back('[data-choice=help]')
    back('.way-choice:has-text("Help and saves")')
    back('.pocket-main')
    tap('#modal .game-return')
    assert ev('!modal.open && FarmGame.isOpen()')
    # A visit resumes its drawing without replaying the action that opened it.
    ev('''()=>{
        window.testFrames=[];
        const scene=FarmPage.show('Room',FarmPage.canvas(10,10,'Room'));
        FarmPage.animate(scene,(_,frame)=>testFrames.push(frame),100);
        FarmPage.show('Details');
    }''')
    step()
    assert ev('testFrames') == [0]
    assert ev('handleBack()')
    step()
    assert ev('testFrames') == [0,1,2]
    tap('.game-return')
    # Opening a direct menu after closing the phone cannot resurrect it.
    tap('#farm-settings')
    for tab in ['family', 'bag', 'bag', 'audio']:
        tap('#kit-tab-'+tab)
    for tab in ['bag', 'family', 'settings']:
        back('#kit-tab-'+tab+'[aria-selected=true]')
    tap('.game-return')
    assert not ev('modal.open')
    assert not errors, errors
    print('PASS one-screen navigation, repeated tabs, search, drafts and fresh sessions')


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
