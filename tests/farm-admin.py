"""Phone apps, saved profiles, projects, settings and return to the world."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 14, 0)
    p.context.set_offline(True)
    p.clock.resume()
    p.set_default_timeout(12000)
    p.set_default_navigation_timeout(30000)
    ev = p.evaluate
    tap = lambda selector: p.locator(selector).first.tap()
    start = farm['data'](p)
    tap('#farm-telephone')
    tap('[data-shortcut=familyBook]')
    tap('#profile')
    assert not ev('FarmGame.isOpen()')
    assert p.inner_text('main h1') == 'Jason'
    assert ev("getComputedStyle(document.querySelector('.avatar')).imageRendering") == 'pixelated'
    tap('[data-act=edit-person]')
    fields = dict(likes='Sailing', skills='Navigation', knows='Astronomy')
    for key, value in fields.items():
        p.fill('#editor [name=' + key + ']', value)
    tap('#editor [type=submit]')
    assert all(value in p.inner_text('main') for value in fields.values())
    tap('[data-act=all-family]')
    tap('[data-act=invite-picker]')
    assert p.locator('.invite-picker').is_visible()
    tap('#modal .close')
    p.fill('#family-find','M')
    tap('[data-act=invite-picker]')
    assert p.input_value('.invite-picker input')=='M'
    # The directory loads long result sets by page. Narrow the query as
    # someone would when searching among the many school and town names.
    p.fill('.invite-picker input','Mark')
    assert p.locator('.invite-list [aria-label^="Invite Mark"]').first.is_visible()
    p.fill('.invite-picker input','Mei')
    tap('.invite-list [aria-label="Invite Mei"]')
    tap('[data-choice=invite-back]')
    assert p.input_value('.invite-picker input')=='Mei'
    tap('#modal .close')
    assert not p.locator('#modal').is_visible()
    assert p.input_value('#family-find')=='M'
    p.fill('#family-find','Astronomy')
    tap('[data-act=invite-picker]')
    assert not p.input_value('.invite-picker input')
    tap('#modal .close')
    p.fill('#family-find','lUna')
    tap('[data-act=invite-picker]')
    assert p.inner_text('#modal-title')=='Invite Luna'
    tap('#modal .close')
    assert not p.locator('#modal').is_visible()
    assert p.input_value('#family-find')=='lUna'
    for term in ['ramYa', 'sailing', 'navi', 'astronomy']:
        p.fill('#family-find', term)
        assert p.locator('.family-card:visible').count() == 1, term
        assert p.locator('#family-reorder').is_disabled()
    p.fill('#family-find', 'zzzz')
    assert p.locator('#family-empty').is_visible()
    p.fill('#family-find', '')
    assert p.locator('.family-card:visible').count() == 6
    assert p.locator('#family-reorder').is_enabled()
    tap('#back-to-farm')
    tap('#farm-telephone')
    assert not p.locator('[data-app=projects],[data-shortcut=projects]').count()
    tap('[data-shortcut=ideas]')
    assert p.inner_text('main h1') == 'Ideas'
    tap('[data-act=add-project]')
    p.fill('#editor [name=title]', 'Harbour log')
    tap('#editor summary:has-text("People")')
    tap('#editor [name=members][value=mei]')
    assert 'Mei' in p.inner_text('#project-who')
    tap('#editor summary:has-text("Funding")')
    p.fill('#editor [name=target]', '250')
    tap('#editor [type=submit]')
    assert p.inner_text('main h1') == 'Harbour log'
    tap('[data-act=edit-project]')
    assert not p.locator('#editor [name=target]').is_visible()
    tap('#editor [type=submit]')
    tap('[data-act=edit-funding]')
    assert p.locator('#editor [name=target]').is_visible()
    assert p.input_value('#editor [name=target]')=='250'
    assert p.locator('#editor [name=members][value=mei]').is_checked()
    tap('#modal .close')
    tap('[data-act=all-ideas]')
    assert 'On the shelf' in p.inner_text('main')
    assert p.locator('#idea-list .click-card').count()==1
    tap('#back-to-farm')
    tap('#farm-telephone')
    assert not p.locator('[data-shortcut=inbox]').count()
    tap('[data-app=messages]')
    tap('[data-choice=message-history]')
    p.locator('#modal[data-kind=life-postbox] .post-letters:not(.post-new)').wait_for()
    assert 'Message history' in p.inner_text('#modal')
    tap('#modal .close')
    tap('#farm-telephone')
    tap('[data-shortcut=familyBook]')
    tap('nav [data-tab=messages]')
    assert p.inner_text('main h1') == 'Messages'
    tap('nav [data-tab=about]')
    assert 'Why Ancestral?' in p.inner_text('main')
    assert not p.locator('main [data-act=export-backup]').count()
    tap('#admin-settings')
    assert all(p.locator('[data-act=' + act + ']').is_visible() for act in
               ['export-backup', 'import-backup', 'invite-picker', 'revenue-settings'])
    tap('[data-act=invite-picker]')
    assert p.locator('.invite-picker').is_visible()
    tap('#modal .close')
    assert not p.locator('[data-admin=gpt],[data-admin=sms],[data-admin=connections]').count()
    tap('[data-admin=system]')
    tap('[data-system=connections]')
    tap('#links-agent')
    assert p.locator('#ws-dialog').is_visible()
    assert ev("handleBack()")
    assert not p.locator('#ws-dialog').is_visible()
    assert p.locator('#connections').is_visible()
    assert ev("handleBack()")
    assert ev("handleBack()")
    assert p.inner_text('main h1') == 'Family settings'
    tap('#back-to-farm')
    end = farm['data'](p)
    assert ev('FarmGame.isOpen()')
    assert [end.get(k) for k in ['scene', 'area']] == [start.get(k) for k in ['scene', 'area']]
    p.reload()
    assert ev('state.profile.likes') == fields['likes']
    assert ev('state.projects[0].members') == ['self', 'mei']
    for width, height in [(320, 568), (740, 380)]:
        p.set_viewport_size({'width': width, 'height': height})
        for section in ('home', 'family', 'profile', 'projects', 'ideas', 'messages', 'about', 'settings'):
            ev("section=>FarmAdmin.open(section)", section)
            assert ev("""document.body.scrollWidth <= innerWidth &&
                       main.scrollWidth <= main.clientWidth + 1 &&
                       main.clientHeight > 100"""), (width, section)
    assert not errors, errors
    print('Phone journal, profile search, saved project, workshop and return to world passed.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
        run(b)
        b.close()
