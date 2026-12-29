"""Exercise the Invite picker, code offers and optional verified profile drafts locally."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
BASE = 'https://ld0.org/ancestral/invite/'


def run(browser):
    p, errors = farm['household'](browser, 14, 0)
    p.context.set_offline(True)
    p.set_default_timeout(6000)
    p.clock.resume()
    ev = p.evaluate
    ev("""() => {
      getPerson('mei').phone='+12025550119';
      state.members.push(person({name:'Parker',phone:'+12025550118',notes:'private note'},'pal'),
                         person({name:'Jo Parker'},'jo'));
      save();
      FarmTrust.device();
      window.requests=[];
      Object.defineProperty(navigator,'share',{value:async data=>window.shared=data.text});
      FarmTogether.transport=async req=>{
        requests.push(req);
        switch(req.op){
          case 'trust-me':return {code:200,body:{owner:true,linked:true,as:'jason',invites:[]}};
          case 'play-offer':return {code:200,body:{claim:'a'.repeat(32),group:'home',code:'012345',remainingMs:600000}};
          case 'play-status':return {code:200,body:{done:false}};
          case 'play-cancel':return {code:200,body:{}};
          case 'trust-invite':return {code:200,body:{name:req.profile.name,contact:req.contact,
            ticket:'c'.repeat(32),until:Date.now()+3600000}};
          default:return {code:403,body:{}};
        }
      };
    }""")

    def choice(key):
        return p.locator('[data-choice="' + key + '"]')

    def fit():
        assert ev("modal.scrollWidth<=modal.clientWidth+1")
        assert not errors, errors

    def picker():
        p.tap('#farm-telephone')
        assert not p.locator('[data-shortcut=keys]').count()
        p.tap('[data-shortcut=invite]')
        assert p.inner_text('#modal-title') == 'Invite someone'
        assert not choice('invite-jason').count()
        assert not p.locator('[data-choice^="keys-"]').count()
        assert choice('invite-receive').is_visible()
        assert choice('invite-new').is_visible()
        assert choice('invite-manage').is_visible()
        assert p.locator('.invite-cast button').all_text_contents() == ['Mei', 'Ramya', 'Luna']
        fit()

    def invite(name):
        return p.get_by_role('button', name='Invite ' + name, exact=True)

    def offer(name):
        assert p.inner_text('#modal-title') == 'Invite ' + name
        assert p.inner_text('[data-walk-code]') == '012 345'
        assert p.get_by_label('Scan to join').is_visible()
        assert choice('join-share').is_visible() and choice('join-copy').is_visible()
        assert not p.locator('[data-choice=invite-offline],[data-choice=invite-walk]').count()
        assert not p.locator('.more-invite[open]').count()
        assert not choice('invite-profile').is_visible()
        assert not choice('invite-family').is_visible()
        fit()

    search = p.get_by_role('searchbox', name='Find a character')
    picker()
    for w, h in [(320, 568), (740, 360), (768, 1024), (390, 844)]:
        p.set_viewport_size({'width': w, 'height': h})
        for name in ['Mei', 'Ramya', 'Luna']:
            r = invite(name).bounding_box()
            assert r['width'] >= 44 and r['height'] >= 44
        for key in ('invite-new','invite-manage'):
            assert choice(key).evaluate('''b => {
                const r=b.getBoundingClientRect(),box=modal.getBoundingClientRect();
                return r.top>=box.top && r.bottom<=box.bottom && r.height>=44;
            }'''), (w,h,key)
        fit()
    for name in ('Mark', 'Susie', 'Nash', '梅松林', '钟立民'):
        assert invite(name).count() == 1, name
    # Avoid inviting Mei by accident when looking for Mark. All matches
    # should be together below the search field, even on a short screen.
    search.fill('M')
    search.press('Enter')
    assert search.is_visible() and not choice('invite-receive').is_visible()
    for name in ('Mei','Mark'):
        assert invite(name).bounding_box()['y'] >= search.bounding_box()['y'] + search.bounding_box()['height']
    search.fill('    mE ')
    assert invite('Mei').is_visible() and not invite('Luna').is_visible()
    search.fill('Arker')
    assert not p.locator('.invite-picker button[aria-label^="Invite "]:visible').count()
    choice('invite-new').tap()
    assert p.input_value('[data-kin-name]')=='Arker'
    p.set_viewport_size({'width':740,'height':360})
    assert choice('kin-save').bounding_box()['y'] + choice('kin-save').bounding_box()['height'] <= 360
    fit()
    choice('kin-back').tap()
    p.set_viewport_size({'width':390,'height':844})
    search.fill('paR')
    assert invite('Parker').is_visible() and not invite('Jo Parker').is_visible()
    search.fill('钟')
    assert invite('钟立民').is_visible()
    assert not p.locator('.invite-cast').is_visible()
    assert not ev("requests.some(r=>r.op==='play-offer'||r.op==='trust-invite')")
    search.fill('')

    for name in ('Mei', 'Ramya', 'Luna'):
        invite(name).tap()
        offer(name)
        assert ev("requests.filter(r=>r.op==='play-offer').at(-1).role") == name.lower()
        choice('join-share').tap()
        line = ev('window.shared')
        assert 'Play as ' + name in line
        assert line.split()[-1] == BASE + '#play=' + 'a' * 32 + '.012345'
        assert all(x not in line for x in ['1202555', 'private note', '#story=', '/yhwh/ios/', ev('FarmTrust.device()')])
        p.tap('.more-invite summary')
        assert choice('invite-family').is_visible() == (name != 'Luna')
        assert choice('invite-profile').is_visible() == (name != 'Luna')
        assert p.locator('[name=guardian]').is_visible() == (name == 'Luna')
        choice('join-cancel').tap()
        search.wait_for()

    # Enter accepts a unique prefix. Only a display card is sent for play.
    search.fill('pArK')
    search.press('Enter')
    offer('Parker')
    ev("Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('blocked')}}})")
    choice('join-copy').tap()
    assert p.get_by_label('Invitation link').input_value().startswith(BASE+'#play=')
    assert 'choose Copy' in p.inner_text('[data-copy-help]')
    profile = ev("requests.filter(r=>r.op==='play-offer').at(-1).profile")
    assert set(profile) == {'name', 'sex', 'appearance'} and profile['name'] == 'Parker'
    assert '1202555' not in ev("JSON.stringify(requests.filter(r=>r.op==='play-offer'))")
    p.tap('.more-invite summary')
    assert not choice('invite-family').count()
    choice('invite-profile').tap()
    assert p.input_value('[name=display]') == 'Parker'
    assert p.input_value('[name=contact]') == '+12025550118'
    assert 'private note' not in p.inner_text('#modal')
    assert not ev("requests.some(r=>r.op==='trust-invite')")
    choice('keys-prepare').tap()
    draft = p.get_by_label('Invitation text')
    assert draft.is_editable() is False
    message = draft.input_value()
    assert 'Enter code screen' in message and 'Phone →' not in message
    choice('keys-select').tap()
    assert 'choose Copy' in p.inner_text('[data-copy-help]')
    ev("navigator.clipboard.writeText=async text=>window.copied=text")
    choice('keys-select').tap()
    assert ev("window.copied") == message and not p.locator('[data-copy-help]').count()
    assert p.inner_text('[data-copy-success]') == 'Copied.'
    assert BASE + '#join=' + 'c' * 32 in message.split()
    assert '+1202555' not in message and 'private note' not in message
    assert 'private note' not in ev('JSON.stringify(requests)')
    assert ev("requests.filter(r=>r.op==='trust-invite').length") == 1
    fit()

    # The family book reaches the same code offer. The main picker also
    # exposes the same code-entry field used on an unpaired installation.
    ev('closeModal();FarmKin.book()')
    choice('kin-list').tap()
    p.fill('[aria-label="Find someone"]', 'Ramya')
    p.tap('[data-kin-rows] button')
    choice('kin-invite').tap()
    offer('Ramya')
    p.tap('#modal .close')
    picker()
    choice('invite-receive').tap()
    assert p.get_by_label('Invitation or reply').get_attribute('inputmode') == 'numeric'
    choice('keys-back').tap()
    assert search.is_visible()
    fit()
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS Invite picker, prefix search, code links, saved characters, optional profile drafts and family book')
