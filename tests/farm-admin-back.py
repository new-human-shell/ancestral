"""Return through family tabs, editors, nested forms and the game in visit order."""
from pathlib import Path
import os
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 14, 0)
    p.context.set_offline(True)
    p.clock.resume()
    p.set_default_timeout(5000)
    tap, ev = p.tap, p.evaluate
    ev("state.members.find(m=>m.id==='mei').phone='+10005550002'")
    original = p.url

    def browser_back(selector):
        assert ev('history.state') == {'ancestralMenu': True}
        ev('history.back()')
        p.locator(selector).first.wait_for()
        assert p.url == original
        assert not errors, errors

    tap('#farm-telephone')
    tap('[data-app=familyBook]')
    p.fill('#family-find', 'Mei')
    tap('.family-profile[data-id=mei]')
    tap('[data-act=edit-person]')
    p.fill('[name=likes]', 'Draft')
    ev('modal.scrollTop=modal.scrollHeight')
    assert ev('''()=>{
        const rect = modal.querySelector('.admin-back').getBoundingClientRect();
        return document.elementFromPoint(rect.x+20,rect.y+20).closest('.admin-back')!==null;
    }''')
    tap('.appearance-disclosure summary')
    tap('[data-avatar-section=hair]')
    tap('[data-avatar-section=glasses]')
    tap('#modal .admin-back')
    assert ev("document.querySelector('[data-avatar-section=hair]').getAttribute('aria-pressed')==='true'")
    p.keyboard.press('Escape')
    assert ev("document.querySelector('[data-avatar-section=face]').getAttribute('aria-pressed')==='true'")
    tap('#modal .admin-back')
    assert p.input_value('[name=likes]') == 'Draft'
    assert not ev("document.querySelector('.appearance-disclosure').open")
    tap('#modal .admin-back')
    assert not ev("state.members.find(m=>m.id==='mei').likes")
    tap('[data-act=open-chat]')
    tap('[data-act=mail-channel][data-id=sms]')
    browser_back('[data-act=mail-channel][data-id=app][aria-pressed=true]')
    tap('#admin-back')
    assert p.inner_text('main h1') == 'Mei'
    tap('nav [data-tab=ideas]')
    tap('nav [data-tab=about]')
    tap('nav [data-tab=about]')
    tap('#admin-settings')
    tap('[data-admin=system]')
    tap('[data-system=family]')
    tap('#admin-back')
    assert p.locator('[data-system=family]').is_visible()
    tap('#modal .game-return')
    assert p.locator('[data-admin=system]').is_visible()
    p.keyboard.press('Escape')
    assert p.inner_text('main h1') == 'Why Ancestral?'
    browser_back('main[data-app=ideas] [data-act=add-project]')
    assert ev('handleBack()')
    assert p.inner_text('main h1') == 'Mei'
    browser_back('#family-find')
    assert p.input_value('#family-find') == 'Mei'
    tap('[data-act=farm-houses]')
    tap('[data-act=farm-house][data-id=home]')
    p.fill('[name=houseName]', 'Unsubmitted name')
    tap('[data-act=farm-move-in]')
    tap('#editor .form-foot [data-act=close-modal]')
    assert p.input_value('[name=houseName]') == 'Unsubmitted name'
    tap('[data-act=farm-move-in]')
    p.keyboard.press('Escape')
    assert p.input_value('[name=houseName]') == 'Unsubmitted name'
    browser_back('[data-act=farm-house][data-id=home]')
    tap('#modal .admin-back')
    assert p.input_value('#family-find') == 'Mei'
    browser_back('[data-app=familyBook]')
    assert ev('document.activeElement.dataset.app') == 'familyBook'
    tap('.game-return')
    p.wait_for_function('!modal.open && !history.state?.ancestralMenu')
    assert ev('FarmGame.isOpen()')
    assert not errors, errors
    print('PASS one step through family, profile, messages, tabs, settings, homes and handset')


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
