"""Real number fields use one address format. Synthetic devices, no real messages."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 14, 0)
    p.clock.resume()
    p.context.set_offline(True)
    p.set_default_timeout(9000)
    ev = p.evaluate
    valid = {
        '(202) 555-0119': '+12025550119',
        '1.202.555.0119': '+12025550119',
        '＋１（２０２）５５５‐０１１９': '+12025550119',
        'tel:+1\u00a0202 555–0119': '+12025550119',
        '00 44 (0)20 7946 0000': '+442079460000',
        '011 91 ९८७६५ ४३२१०': '+919876543210',
        '00 91 ౯౮౭౬౫ ౪౩౨౧౦': '+919876543210',
        '+39 06 555 0100': '+39065550100',
        '+١ ٢٠٢ ٥٥٥ ٠١١٩': '+12025550119',
    }
    for raw, address in valid.items():
        assert ev('n=>FarmPhoneNumbers.canonical(n)', raw) == address, raw
        assert ev("n=>person({phone:n},'demo').phone", raw) == address
        assert ev('n=>FarmPhoneNumbers.normalize(n)', address) == address
    for raw in ('', '911', '555-0119', 'PostalService', '020 7946 0000', '202-555-0119 x5',
                '202-555-0119;9', '202-555-0119/202-555-0133', '+01234567890', '++12025550119'):
        assert ev('n=>FarmPhoneNumbers.canonical(n)', raw) == '', raw
        assert ev('n=>FarmPhoneNumbers.normalize(n)', raw) == raw
    assert ev("""FamilyChanges.plan(state,[{op:'updatePerson',person:'Mei',phone:'(202) 555–0119'}])
                  .next.members.find(m=>m.id==='mei').phone""") == '+12025550119'
    ev("FarmAdmin.open('family')")
    p.tap('.family-profile[data-id=mei]')
    p.tap('[data-act=edit-person]')
    ev("""receiveContact(JSON.stringify({phone:'(202) 555–0119'}))""")
    assert p.input_value('#editor [name=phone]') == '+12025550119'
    p.fill('#editor [name=phone]', '00 44 (0)20 7946 0000')
    p.locator('#editor [name=phone]').blur()
    assert p.input_value('#editor [name=phone]') == '+442079460000'
    p.tap('#editor [type=submit]')
    assert ev("JSON.parse(localStorage.family).members.find(m=>m.id==='mei').phone") == '+442079460000'
    p.tap('#back-to-farm')
    ev("""window.invites=[]; FarmTogether.transport=async req=>{
        if(req.op==='trust-me')return {code:200,body:{owner:true,as:'jason',linked:true,invites:[]}};
        if(req.op==='trust-invite'){
          invites.push(req.contact);
          return {code:200,body:{ticket:'0'.repeat(32),name:'Mei',role:'mei',contact:req.contact,until:Date.now()+1000}};
        }
        throw new Error('unexpected local request');
      };FarmFamilyKeys.open('mei')""")
    p.tap('details.more-invite summary')
    p.tap('[data-choice=invite-family]')
    field = p.locator('#modal input[name=contact]')
    assert field.input_value() == '+442079460000'
    field.fill('555-0119')
    p.tap('[data-choice=keys-prepare]')
    assert not ev('invites.length')
    field.fill('1 (202) 555–0119')
    p.tap('[data-choice=keys-prepare]')
    assert ev('invites') == ['+12025550119']
    assert '+12025550119' in p.inner_text('#modal')
    ev("closeModal();FarmCards.book();FarmCards.receive({ancestralContacts:1,cards:[{key:'demo',name:'Demo',phone:'202.555.0119'}]})")
    p.tap('[data-choice=accept]')
    assert ev("JSON.parse(localStorage.getItem(FarmLife.keyFor(FarmLife.profile)+'.private-cards'))[0][1].phone") == '+12025550119'
    assert '+12025550119' not in ev('JSON.stringify(FarmLife.copy())')
    assert not errors, errors
    print('Phone formats, ambiguous values, saved picker data, family assignments and contacts passed.')


if __name__ == '__main__':
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'))
        run(b)
        b.close()
