"""A fresh tablet needs an invite. A guardian's number stays on the sender's local card."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
PHONE = '+12025550119'
PREVIOUS = '+12025550100'
LINK = 'https://ld0.org/ancestral/invite/#play=' + 'b' * 32 + '.654321'


def unpaired(browser):
    p = browser.new_page(viewport={'width': 768, 'height': 1024}, is_mobile=True, has_touch=True)
    errors = []
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.set_default_timeout(6000)
    p.context.set_offline(True)
    p.goto(farm['URL'] + '#story=luna')
    field = p.get_by_role('textbox', name='Invitation or reply')
    field.wait_for()
    assert field.get_attribute('inputmode') == 'numeric'
    assert not p.locator('#modal .close').is_visible()
    assert not p.locator('[data-tablet=luna],[data-player],[data-choice=luna-play]').count()
    for w, h in [(320, 286), (320, 568), (740, 360), (1024, 675), (768, 1024)]:
        p.set_viewport_size({'width': w, 'height': h})
        assert p.evaluate("modal.scrollWidth<=modal.clientWidth+1")
        assert field.bounding_box()['height'] >= 44
        if h == 286:
            button = p.locator('[data-choice=keys-read]').bounding_box()
            assert button['height'] >= 44 and button['y'] + button['height'] <= h, button
    for text in ['Luna', 'Ancestral Luna v1 ' + PHONE, 'https://ld0.org/ancestral/invite/#story=luna']:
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
    # Older verified-profile links still reach a request for access.
    old = 'https://ld0.org/yhwh/ios/ancestral/#join=' + 'c' * 32
    field.fill(old)
    field.press('Enter')
    assert p.locator('[data-choice=trust-claim]').is_visible()
    assert not p.evaluate("FarmFamilyKeys.authorized()||localStorage.getItem('ancestral.family-device.v1')")
    assert not errors, errors
    p.close()


def guardian(browser):
    p, errors = farm['household'](browser, 14, 0)
    p.set_default_timeout(6000)
    p.clock.resume()
    p.context.set_offline(True)
    ev = p.evaluate
    ev("""() => {
        getPerson('mei').phone='+12025550119';
        Object.assign(getPerson('luna'),{phone:'+12025550100',likes:'Puzzles'});
        save();
        window.requests=[];
        window.PorchNative={share:s=>window.shared=s,copy:s=>window.copied=s};
        FarmTogether.transport=async req=>{
          requests.push(req);
          if(req.op==='play-offer')return {code:200,body:{
            group:'home',claim:'b'.repeat(32),code:'654321',remainingMs:600000}};
          if(req.op==='play-status')return {code:200,body:{done:false}};
          if(req.op==='trust-me')return {code:200,body:{linked:true,as:'jason',owner:true,invites:[]}};
          return {code:403,body:{}};
        };
    }""")

    def tap(name):
        p.tap('[data-choice="' + name + '"]')
        assert not errors, errors

    def check_link():
        tap('join-share')
        tap('join-copy')
        message = ev('window.shared')
        assert 'Play as Luna' in message
        assert ev('window.copied') == message.split()[-1] == LINK
        for private in ['1202555', 'Puzzles', ev('FarmTrust.device()')]:
            assert private not in message
        assert '1202555' not in ev('JSON.stringify(requests)')
        assert '1202555' not in ev("localStorage.getItem('ancestral.pending-invite.v1')")
        assert '1202555' not in ev('JSON.stringify(FarmLife.copy())')

    p.set_viewport_size({'width': 360, 'height': 730})
    p.tap('#farm-telephone')
    p.tap('[data-shortcut=invite]')
    tap('invite-luna')
    assert p.inner_text('[data-walk-code]') == '654 321'
    field = p.get_by_label('Guardian’s phone for Luna')
    assert not field.is_visible()
    assert not p.locator('[data-share-guardian],[data-choice=invite-offline],[data-choice=invite-profile]').count()
    check_link()
    assert ev('FarmLunaTablet.contact()') == PREVIOUS
    p.tap('.more-invite summary')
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
    check_link()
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
    print('PASS new tablet invite gate, guardian number validation, local persistence and private share links')
