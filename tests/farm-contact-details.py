"""The directory and Invite agree on each accessible character, even on a new device."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 10, 0)
    page.set_viewport_size(dict(width=320, height=568))
    page.context.set_offline(True)
    page.clock.resume()
    page.set_default_timeout(6000)
    ev = page.evaluate
    ev("""() => {
      window.drafts=[]; window.sent=[];window.clients=[];
      window.FarmSMS={open:p=>clients.push(['sms',p.phone])};
      window.FarmEmail={open:p=>clients.push(['email',p.email])};
      window.FarmWhat={open:p=>clients.push(['what',p.role])};
      window.PorchNative={draft:(to,line)=>drafts.push(['text',to]),email:(to,line)=>drafts.push(['email',to])};
      window.directoryPlayers=['ramya'];
      window.assignments=[
        {role:'ramya',name:'Ramya',phone:'+12025550115',email:'rk+work@example.invalid',active:true},
        {role:'p123456789abc',name:'Alex',email:'a.very.long.email.address@example.invalid'},
        {role:'p0123456789ab',name:'Alex',phone:'+12025550116'},
        {role:'p0123456789ac',name:'Avery',castId:'avery',email:'av@example.invalid'}
      ];
      getPerson('ramya').phone='+12025550100';
      FarmTogether.members=()=>directoryPlayers;
      FarmTogether.transport=async req=>{
        sent.push(req);
        if(req.op==='family-me')return {code:200,body:{as:'jason',roster:['jason',...directoryPlayers]}};
        if(req.op==='identity-list')return {code:200,body:{assignments:structuredClone(assignments)}};
        if(req.op==='identity-assign'){
          const row=assignments.find(a=>a.role===req.role);
          Object.assign(row,{phone:req.phone,email:req.email});
          return {code:200,body:{role:row.role,host:'jason',name:row.name}};
        }
        throw Error('Unexpected request');
      };
      AncestralNative.inviteContacts=(token,field,query,action)=>{
        if(field==='name')queueMicrotask(()=>FarmDirectory.contactResults(token,[
          {name:'Ramya',phone:'+12025550101',email:'wrong@example.invalid'},
          {name:'Mei',phone:'+12025550102',email:'suggested@example.invalid'}
        ],'ok'));
      };
      FarmCards.book();
    }""")
    def choice(key):
        return page.locator(f'[data-choice="{key}"]')

    def back():
        page.tap('.game-return')

    def check(label):
        assert not errors, errors
        assert ev("modal.scrollWidth<=modal.clientWidth+1")
        assert ev("""[...document.querySelectorAll('.directory-address,.directory-details span')]
                     .every(e=>e.scrollWidth<=e.clientWidth+1)""")
        if os.getenv('SNAPS'):
            page.screenshot(path=Path(os.environ['SNAPS']) / ('contact-'+label+'.png'))

    row = choice('player-ramya')
    expect(row).to_contain_text('rk+work@example.invalid')
    expect(row).to_contain_text('+12025550115')
    assert 'wrong@' not in row.inner_text() and '2025550100' not in row.inner_text()
    check('joined')
    for query in ['(202) 555-0115', '1-202-555-0115', 'RK+WORK', 'Ramya Kottapalli']:
        page.fill('.directory-search input', query)
        expect(row).to_be_visible()
    row.tap()
    card = page.locator('.directory-details')
    expect(card).to_contain_text('rk+work@example.invalid')
    expect(card).to_contain_text('+12025550115')
    check('details')
    assert not ev('drafts.length') and not ev('sent.some(s=>s.op==="identity-assign")')
    choice('contact-phone').tap()
    choice('contact-email').tap()
    choice('contact-what').tap()
    assert ev('clients') == [['sms', '+12025550115'], ['email', 'rk+work@example.invalid'], ['what', 'ramya']]
    assert not ev('drafts.length')
    choice('contact-edit').tap()
    expect(page.locator('#invite-phone')).to_have_value('+12025550115')
    expect(page.locator('#invite-email')).to_have_value('rk+work@example.invalid')
    choice('identity-edit').tap()
    page.fill('#invite-phone','202.555.0117')
    choice('keys-prepare').tap()
    expect(page.locator('.invite-state')).to_contain_text('Saved')
    back()
    expect(card).to_contain_text('+12025550117')
    back()
    expect(row).to_contain_text('+12025550117')
    assert page.input_value('.directory-search input') == 'Ramya Kottapalli'
    page.tap('[data-shelf=potential]')
    expect(choice('potential-avery')).to_contain_text('av@example.invalid')
    expect(choice('potential-p123456789abc')).to_contain_text('a.very.long.email.address')
    expect(choice('potential-p0123456789ab')).to_contain_text('+12025550116')
    expect(choice('potential-mei')).to_contain_text('suggested@example.invalid')
    expect(choice('potential-mei')).to_contain_text('Phone suggestion')
    check('pending')
    choice('potential-p123456789abc').tap()
    expect(card).to_contain_text('a.very.long.email.address@example.invalid')
    check('pending-details')
    back()
    page.tap('[data-shelf=game]')
    assert not choice('card-avery').count()
    page.fill('.directory-search input','rk+work@')
    choice('matches').tap()
    expect(row).to_contain_text('+12025550117')
    # A delayed response from before a revocation cannot restore access.
    ev("""async()=>{
      const list=FarmInvites.listAccess;
      const stale=structuredClone(assignments);
      FarmInvites.listAccess=()=>new Promise(resolve=>window.respond=()=>resolve({assignments:stale}));
      const first=FarmDirectory.reload();
      FarmInvites.listAccess=list;
      assignments=[];
      await FarmDirectory.reload();
      respond();
      await first;
    }""")
    expect(row).to_have_count(0)
    page.fill('.directory-search input', 'Ramya')
    expect(row).to_contain_text('On this device')
    # A fast tap must use the pending identity response, not the local
    # household number or an unrelated multiplayer menu.
    ev("""()=>{
      FarmInvites.listAccess=()=>new Promise(resolve=>window.finishList=()=>resolve({
        assignments:[{role:'ramya',name:'Ramya',email:'on-time@example.invalid'}]
      }));
      FarmCards.book('joined');
    }""")
    row.tap()
    expect(card).to_contain_text('Checking contact')
    ev('finishList()')
    expect(card).to_contain_text('on-time@example.invalid')
    expect(choice('contact-edit')).to_be_visible()
    assert not ev("JSON.stringify(FarmLife.copy()).includes('rk+work@')")
    assert not ev("JSON.stringify(sent).includes('suggested@')")
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None) as browser:
            run(browser)
    print('PASS authenticated Contacts, channel edits, internal clients, custom characters, privacy and Back')
