"""Exercise the common character picker and offline handoff without sending messages."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    sender, errors = farm['household'](browser, 14, 0)
    sender.clock.resume()
    sender.context.set_offline(True)
    sender.set_default_timeout(6000)
    sender.evaluate("""() => {
      getPerson('mei').phone='+12025550119';
      state.members.push(person({name:'Parker',phone:'+12025550118',notes:'private note'},'pal'));
      save();
      window.requests=[];
      Object.defineProperty(navigator,'share',{value:async data=>window.shared=data.text});
      FarmTogether.transport=async req=>{
        requests.push(req);
        if(req.op==='trust-me')return {code:200,body:{owner:true,linked:true,as:'jason',invites:[]}};
        return {code:403,body:{}};
      };
    }""")

    def choice(page, key):
        return page.locator('[data-choice="'+key+'"]')

    def picker():
        sender.tap('#farm-telephone')
        sender.tap('[data-shortcut=keys]')
        choice(sender, 'keys-manage').wait_for()
        choice(sender, 'keys-invite-person').tap()
        assert not choice(sender, 'invite-jason').count()
        assert sender.evaluate('modal.scrollWidth<=modal.clientWidth+1')

    for role in ('mei', 'ramya', 'luna'):
        picker()
        choice(sender, 'invite-'+role).tap()
        assert choice(sender, 'invite-walk').is_visible()
        assert bool(choice(sender, 'invite-family').count()) == (role != 'luna')
        assert bool(sender.locator('[name=guardian]').count()) == (role == 'luna')
        if role == 'luna':
            assert not choice(sender, 'invite-profile').count()
            assert sender.input_value('[name=guardian]') == '+12025550119'
        choice(sender, 'invite-offline').tap()
        choice(sender, 'luna-share').tap()
        message = sender.evaluate('window.shared')
        code = 'Ancestral Luna v1' if role == 'luna' else 'Ancestral Story v1 '+role
        assert code in message.splitlines()
        link = 'https://ld0.org/ancestral/invite/#story='+role
        assert link in message.split()
        assert '/yhwh/ios/' not in message
        assert '1202555' not in message and 'private note' not in message and '#porch=' not in message
        sender.evaluate('closeModal()')

        guest = browser.new_page(viewport={'width':320,'height':568},is_mobile=True,has_touch=True)
        guest.on('pageerror',lambda e:errors.append(str(e)))
        guest.set_default_timeout(6000)
        guest.context.set_offline(True)
        guest.goto(farm['URL']+('#story=ramya' if role=='ramya' else ''))
        if role == 'mei':
            # Previously sent account links must still open a preview only.
            old = 'https://ld0.org/yhwh/ios/ancestral/#join='+'a'*32
            guest.evaluate('url=>FarmTrust.preview(url)',old)
            choice(guest, 'trust-claim').wait_for()
            assert not guest.evaluate("localStorage.getItem('ancestral.family-device.v1')")
            guest.tap('#modal .close')
            guest.evaluate('text=>FarmTrust.preview(text)', link)
        elif role == 'luna':
            choice(guest, 'welcome-invite').tap()
            guest.fill('[aria-label="Invitation or reply"]', message)
            choice(guest, 'keys-read').tap()
        play = choice(guest, 'luna-play' if role == 'luna' else 'story-play')
        assert 'Play as '+role.title() in play.inner_text()
        assert not guest.evaluate("localStorage.getItem('ancestral.chosen.v1')")
        play.tap()
        guest.reload()
        assert guest.evaluate('FarmLife.role') == role
        assert not guest.evaluate("""FarmAccess.allowed()||FarmTogether.active()||FarmLife.profile.invited||
          localStorage.getItem('ancestral.family-device.v1')""")
        if role == 'mei':
            guest.tap('#farm-telephone')
            guest.tap('[data-shortcut=keys]')
            choice(guest, 'keys-invite').tap()
            guest.fill('[aria-label="Invitation or reply"]', 'Ancestral Story v1 jason')
            choice(guest, 'keys-read').tap()
            assert 'Jason' in choice(guest, 'story-play').inner_text()
            assert guest.evaluate('FarmLife.role') == 'mei'
        guest.close()

    # Use a saved card with the same picker. Show only the details shared by
    # a normal invitation. Opening the form alone must never submit a draft.
    picker()
    sender.fill('[aria-label="Find a character"]','pArKeR')
    assert not choice(sender,'invite-mei').is_visible()
    choice(sender, 'invite-contact-pal').tap()
    assert not choice(sender, 'invite-family').count()
    choice(sender, 'invite-profile').tap()
    assert sender.input_value('[name=display]') == 'Parker'
    assert sender.input_value('[name=contact]') == '+12025550118'
    assert 'private note' not in sender.inner_text('#modal')
    assert sender.evaluate("requests.every(r=>['trust-me','space-access'].includes(r.op))")
    assert 'private note' not in sender.evaluate('JSON.stringify(requests)')
    sender.evaluate('closeModal();FarmKin.book()')
    choice(sender,'kin-list').tap()
    sender.fill('[aria-label="Find someone"]', 'Ramya')
    sender.tap('[data-kin-rows] button')
    choice(sender, 'kin-invite').tap()
    choice(sender, 'invite-family').wait_for()
    assert choice(sender, 'invite-walk').is_visible()
    assert choice(sender, 'invite-offline').is_visible()
    assert not errors,errors
    sender.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS common invitations, offline stories after restart, saved contacts and family permissions')
