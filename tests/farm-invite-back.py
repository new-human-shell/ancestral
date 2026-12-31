"""Every Back action uses the same previous sheet and keeps the search."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 14, 0)
    p.context.set_offline(True)
    p.clock.resume()
    p.set_default_timeout(7000)
    tap = lambda selector: p.locator(selector).first.tap()
    ev = p.evaluate
    find = '.invite-picker input'
    tap('#farm-telephone')
    tap('[data-app=invite]')
    p.fill(find, 'Avery')
    initial_url = p.url
    for action in ['Android', 'Escape', 'b', 'X', 'Arrow', 'Cancel', 'Browser']:
        tap('[aria-label="Invite Avery"]')
        assert p.inner_text('#modal-title') == 'Invite Avery'
        assert p.locator('.dialog-head .pocket-return').count() == 1
        assert p.locator('.dialog-head [data-choice=invite-back]').get_attribute('aria-label') == 'Back'
        if action == 'Android':
            assert ev('handleBack()')
        elif action == 'X':
            tap('#modal .close')
        elif action == 'Arrow':
            tap('[data-choice=invite-back]')
        elif action == 'Browser':
            assert ev('history.state') == {'ancestralMenu': True}
            ev('history.back()')
        elif action == 'Cancel':
            ev("modal.dispatchEvent(new Event('cancel',{cancelable:true}))")
        else:
            p.keyboard.press(action)
        p.locator(find).wait_for()
        assert p.input_value(find) == 'Avery', action
        assert p.url == initial_url
        assert p.locator('.pocket-return').get_attribute('aria-label') == 'Back to my phone'
        assert not errors, errors
    # Typing b must still be possible. Revisiting the editor or account
    # controls must preserve both the name and the destination.
    p.fill(find, 'New rain')
    p.keyboard.press('b')
    assert p.input_value(find) == 'New rainb'
    p.fill('#invite-to','new@example.org')
    tap('[data-choice=invite-requests]')
    assert ev('handleBack()')
    assert p.input_value(find) == 'New rainb'
    assert p.input_value('#invite-to') == 'new@example.org'
    p.fill(find,'Mei')
    tap('[data-choice=invite-new]')
    assert p.inner_text('#modal-title') == 'Who is this?'
    tap('#modal .close')
    assert p.input_value(find) == 'Mei'
    assert p.input_value('#invite-to') == 'new@example.org'
    # Only the root returns to the launcher, preserving the original icon.
    ev('history.back()')
    p.locator('[data-app=invite]').wait_for()
    assert ev('document.activeElement.dataset.app') == 'invite'
    assert ev('history.state?.ancestralMenu')
    tap('[data-app=invite]')
    tap('#modal .close')
    assert ev('history.state?.ancestralMenu')
    assert ev('document.activeElement.dataset.app') == 'invite'
    ev('history.back()')
    p.wait_for_function('!modal.open && !history.state?.ancestralMenu')
    assert p.url == initial_url
    assert not errors, errors
    print('PASS Invite hardware, keyboard, browser, header, dialog and create returns')


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
        run(browser)
        browser.close()
