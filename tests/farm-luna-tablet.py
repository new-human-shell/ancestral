"""A fresh tablet needs an invite. An explicitly saved guardian number is assigned to Luna."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
PHONE = '+12025550119'
PREVIOUS = '+12025550100'


def unpaired(browser):
    p = browser.new_page(viewport={'width': 768, 'height': 1024}, is_mobile=True, has_touch=True)
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.set_default_timeout(6000)
    p.set_default_navigation_timeout(60000)
    p.context.set_offline(True)
    p.goto(farm['URL'] + '#story=luna')
    field = p.get_by_role('textbox', name='Email or phone')
    field.wait_for()
    assert field.get_attribute('autocomplete') == 'username'
    assert not p.locator('#modal .close').is_visible()
    assert not p.locator('[data-tablet=luna],[data-player],[data-choice=luna-play]').count()
    for w, h in [(320, 286), (320, 568), (740, 360), (1024, 675), (768, 1024)]:
        p.set_viewport_size({'width': w, 'height': h})
        assert p.evaluate("modal.scrollWidth<=modal.clientWidth+1")
        assert field.bounding_box()['height'] >= 44
        if h == 286:
            button = p.locator('[data-choice=keys-read]').bounding_box()
            assert button['height'] >= 44 and button['y'] + button['height'] <= h, button
    for text in ['Luna', '654321', 'Ancestral Luna v1 ' + PHONE, 'https://ld0.org/ancestral/invite/#story=luna']:
        field.fill(text)
        field.press('Enter')
        assert p.locator('.porch-hint').inner_text()
        assert not p.evaluate('FarmFamilyKeys.authorized()||FarmGame.isOpen()')
        assert not p.locator('[data-choice=luna-play]').count()
    p.evaluate('handleBack()')
    field.wait_for()
    p.reload()
    field.wait_for()
    assert not p.evaluate("""FarmFamilyKeys.authorized()||FarmLunaTablet.contact()||
        localStorage.getItem('ancestral.joined-world.v1')||localStorage.getItem('ancestral.chosen.v1')""")
    # A retired invitation token cannot stand in for a verified address.
    old = 'https://ld0.org/yhwh/ios/ancestral/#join=' + 'c' * 32
    field.fill(old)
    field.press('Enter')
    assert not p.locator('[data-choice=trust-claim]').count() and field.is_visible()
    assert not p.evaluate("FarmFamilyKeys.authorized()||localStorage.getItem('ancestral.family-device.v1')")
    assert not errors, errors
    p.close()


def guardian(browser):
    p, errors = farm['household'](browser, 14, 0)
    p.set_default_timeout(6000)
    p.set_default_navigation_timeout(60000)
    p.clock.resume()
    p.context.set_offline(True)
    ev = p.evaluate
    ev("""() => {
        getPerson('mei').phone='+12025550119';
        Object.assign(getPerson('luna'),{phone:'+12025550100',likes:'Puzzles'});
        save();
        window.requests=[];
        window.PorchNative={draft:(to,message)=>window.draft=[to,message]};
        FarmTogether.transport=async req=>{
          requests.push(req);
          if(req.op==='identity-list')return {code:200,body:{assignments:[]}};
          if(req.op==='identity-assign')return {code:200,body:{role:'luna',host:'jason',name:'Luna',group:'home'}};
          return {code:403,body:{}};
        };
    }""")

    def tap(name):
        p.tap('[data-choice="' + name + '"]')
        assert not errors, errors

    p.set_viewport_size({'width': 360, 'height': 730})
    p.tap('#farm-telephone')
    p.tap('[data-shortcut=invite]')
    p.fill('.invite-picker input','Luna')
    tap('invite-luna')
    phone = p.locator('#modal [name=phone]')
    assert phone.input_value() == PREVIOUS
    assert not p.locator('[data-walk-code],[name=guardian],[data-choice=invite-profile]').count()
    assert not ev("requests.some(r=>r.op==='identity-assign')")
    phone.fill('202 555 0120')
    tap('keys-prepare')
    assert p.input_value('[name=phone]')=='+12025550120'
    assert not ev('window.draft')
    assert ev("requests.filter(r=>r.op==='identity-assign').map(r=>[r.role,r.phone])") == [['luna', '+12025550120']]
    assert ev('FarmLunaTablet.contact()') == PREVIOUS
    assert 'Puzzles' not in ev('JSON.stringify(requests)')
    ev('closeModal(); FarmLunaTablet.setup()')
    field = p.locator('#modal [name=guardian]')
    assert field.input_value() == PHONE
    assert '0100' in p.inner_text('.guardian-hint')
    assert field.get_attribute('type') == 'tel'
    assert ev("modal.scrollWidth<=modal.clientWidth+1")
    for invalid in ['bad number', '']:
        field.fill(invalid)
        tap('luna-save')
        assert p.inner_text('.porch-hint')
        assert ev('FarmLunaTablet.contact()') == PREVIOUS
    field.fill('202 555 0119')
    tap('luna-save')
    assert ev('FarmLunaTablet.contact()') == PHONE
    assert ev("requests.filter(r=>r.op==='identity-assign').map(r=>[r.role,r.phone,r.shareContact])") == [
        ['luna', '+12025550120', True], ['luna', PHONE, True]]
    ev('FarmLunaTablet.setup()')
    # Editing a suggestion does not save it. Reopening the app restores the
    # explicitly saved card without changing either the player or Mei's data.
    field.fill('+12025550120')
    p.tap('#modal .close')
    p.reload()
    assert ev("FarmLife.role") == 'jason'
    assert ev('FarmLunaTablet.contact()') == PHONE
    assert ev("getPerson('mei').phone") == PHONE
    assert ev("getPerson('luna').likes") == 'Puzzles'
    assert ev("state.members.filter(p=>p.name==='Luna').length") == 1
    assert PHONE not in ev('JSON.stringify(FarmLife.copy())')
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            unpaired(browser)
            guardian(browser)
    print('PASS new tablet invite gate, guardian number validation, local persistence and shared sign-in number')
