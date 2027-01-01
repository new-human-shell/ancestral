"""Exercise the Invite picker, character assignments and private sign-in locally."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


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
      window.drafts=[];
      window.PorchNative={draft:(to,line)=>drafts.push([to,line]),email:(to,line)=>drafts.push([to,line])};
      FarmTogether.transport=async req=>{
        requests.push(req);
        switch(req.op){
          case 'trust-me':return {code:200,body:{owner:true,linked:true,as:'jason',invites:[]}};
          case 'identity-list':return {code:200,body:{assignments:[]}};
          case 'identity-assign':return {code:200,body:{
            role:req.role||'p123456789abc',name:req.profile?.name||FarmLife.names[req.role],host:'jason',group:'home'}};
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
        assert not p.locator('[data-shortcut=keys],[data-app=come]').count()
        assert p.locator('[data-app=invite]').count() == 1
        p.tap('[data-shortcut=invite]')
        assert p.inner_text('#modal-title') == 'Invite'
        assert not choice('invite-jason').count()
        assert not p.locator('[data-choice^="keys-"]').count()
        assert choice('invite-requests').is_visible()
        assert choice('invite-new').is_visible()
        assert choice('invite-manage').is_visible()
        assert not p.locator('.invite-cast').count()
        fit()

    def invite(name):
        return p.get_by_role('button', name='Invite ' + name, exact=True)

    def offer(name):
        p.locator('#modal [name=email]').wait_for()
        assert p.inner_text('#modal-title') == 'Invite ' + name
        assert p.locator('#modal [name=email]').is_visible()
        assert p.locator('#modal [name=phone]').is_visible()
        assert choice('keys-prepare').is_visible() and not choice('identity-remove').count()
        assert not p.locator('[data-walk-code],.join-grid,[data-choice=invite-receive]').count()
        fit()

    search = p.get_by_role('searchbox', name='Name')
    picker()
    for w, h in [(320, 568), (740, 360), (768, 1024), (390, 844)]:
        p.set_viewport_size({'width': w, 'height': h})
        for name in ['Mei', 'Ramya', 'Luna']:
            search.fill(name)
            r = invite(name).bounding_box()
            assert r['width'] >= 44 and r['height'] >= 44
        for key in ('invite-new','invite-manage'):
            assert choice(key).evaluate('''b => {
                const r=b.getBoundingClientRect(),box=modal.getBoundingClientRect();
                return r.top>=box.top && r.bottom<=box.bottom && r.height>=44;
            }'''), (w,h,key)
        fit()
    for name in ('Mark', 'Susie', 'Nash', '梅松林', '钟立民'):
        search.fill(name)
        assert invite(name).count() == 1, name
    # Avoid inviting Mei by accident when looking for Mark. All matches
    # should be together below the search field, even on a short screen.
    search.fill('M')
    search.press('Enter')
    assert search.is_visible() and not choice('keys-prepare').count()
    for name in ('Mei','Mark'):
        assert invite(name).bounding_box()['y'] >= search.bounding_box()['y'] + search.bounding_box()['height']
    search.fill('    mE ')
    assert invite('Mei').is_visible() and not invite('Luna').is_visible()
    search.fill('Arker')
    assert invite('Parker').is_visible() and invite('Jo Parker').is_visible()
    search.fill('Kottapalli')
    assert invite('Ramya').is_visible()
    search.fill('梅玫')
    assert invite('Mei').is_visible()
    search.fill('Drobot')
    assert invite('Jarrod Drobot').is_visible()
    search.fill('Arkerly')
    assert not p.locator('.invite-picker button[aria-label^="Invite "]:visible').count()
    choice('invite-new').tap()
    assert search.input_value()=='Arkerly'
    assert 'valid mobile number or email' in p.inner_text('.porch-hint')
    assert ev("document.activeElement.id==='invite-to'")
    fit()
    p.set_viewport_size({'width':390,'height':844})
    search.fill('paR')
    assert invite('Parker').is_visible() and invite('Jo Parker').is_visible()
    search.fill('钟')
    assert invite('钟立民').is_visible()
    assert not p.locator('.invite-cast').is_visible()
    assert not ev("requests.some(r=>r.op==='identity-assign')")
    search.fill('')

    for name in ('Mei', 'Ramya', 'Luna'):
        search.fill(name)
        invite(name).tap()
        offer(name)
        email = name.lower() + '@example.invalid'
        p.fill('#modal [name=email]', email)
        choice('keys-prepare').tap()
        assert ev("requests.filter(r=>r.op==='identity-assign').at(-1).role") == name.lower()
        p.locator('.invite-state:has-text("Saved")').wait_for()
        assert email == p.input_value('#modal [name=email]') and 'download' not in p.inner_text('#modal')
        assert ev('drafts')==[]
        if name=='Mei':assert '+12025550119' == p.input_value('#modal [name=phone]')
        choice('invite-back').tap()
        search.wait_for()

    # Enter accepts an exact name among partial matches. A saved character can use a phone alone.
    search.fill('pArKer')
    search.press('Enter')
    offer('Parker')
    assert p.input_value('#modal [name=phone]') == '+12025550118'
    assert 'private note' not in p.inner_text('#modal')
    choice('keys-prepare').tap()
    profile = ev("requests.filter(r=>r.op==='identity-assign').at(-1).profile")
    assert set(profile) <= {'name','sex','appearance','castId'} and profile['name']=='Parker' and 'phone' not in profile
    assert 'private note' not in ev('JSON.stringify(requests)')
    p.locator('.invite-state:has-text("Saved")').wait_for()
    assert ev('drafts') == []
    assert not choice('invite-email').count()
    fit()

    # The family book reaches the same assignment editor.
    ev('closeModal();FarmKin.book()')
    choice('kin-list').tap()
    p.fill('[aria-label="Find someone"]', 'Ramya')
    p.tap('[data-kin-rows] button')
    choice('kin-invite').tap()
    offer('Ramya')
    ev('closeModal()')
    picker()
    choice('invite-requests').tap()
    assert p.inner_text('#modal-title') == 'Manage access'
    choice('invite-back').tap()
    assert search.is_visible()
    fit()

    # The first screen asks for one contact, without reading the phone book.
    ev("""() => {
      window.picks=[];
      AncestralNative.inviteContacts=(...args)=>picks.push(args);
      FarmInvites.picker();
    }""")
    assert not p.locator('.invite-list button').count()
    assert not ev('picks.length')
    before=ev("requests.filter(r=>r.op==='identity-assign').length")
    choice('pick-phone').tap()
    assert ev('picks[0].slice(1)')==['phone','','pick']
    ev("FarmInvites.contactResults(picks[0][0],[{name:'Pat Example',value:'(202) 555-0129'}],'ok')")
    assert search.input_value()=='Pat Example' and p.input_value('#invite-to')=='(202) 555-0129'
    choice('pick-email').tap()
    ev("FarmInvites.contactResults(picks[1][0],[],'cancel')")
    assert search.input_value()=='Pat Example' and p.input_value('#invite-to')=='(202) 555-0129'
    assert ev("requests.filter(r=>r.op==='identity-assign').length")==before
    choice('invite-new').tap()
    choice('share-phone').wait_for()
    saved=ev("requests.filter(r=>r.op==='identity-assign').at(-1)")
    assert saved['phone']=='+12025550129' and saved['profile']['name']=='Pat Example'
    assert not saved['role'] and not saved['profile'].get('castId')
    assert not ev("drafts.length||FarmLife.get('kinBook',[]).some(c=>c.name==='Pat Example')")
    choice('share-phone').tap()
    [(to,body)]=ev("drafts")
    assert to=='+12025550129' and 'https://ld0.org/ancestral/download' in body and 'verify/' not in body
    choice('invite-back').tap()
    assert not search.input_value() and not p.input_value('#invite-to')
    choice('pick-email').tap()
    search.fill('Typed Friend')
    ev("FarmInvites.contactResults(picks[2][0],[{name:'Too Late',value:'late@example.org'}],'ok')")
    assert search.input_value()=='Typed Friend' and not p.input_value('#invite-to')
    p.fill('#invite-to','friend@example.org')
    choice('invite-new').tap()
    choice('share-email').wait_for()
    assert ev('drafts.length')==1
    choice('share-email').tap()
    assert ev('drafts[1][0]')=='friend@example.org'
    assert ev("requests.filter(r=>r.op==='identity-assign').length")==before+2
    fit()
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS Invite picker, substring and alias search, contact sign-in, saved characters, private sign-in and family book')
