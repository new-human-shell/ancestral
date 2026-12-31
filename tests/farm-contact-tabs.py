"""Offline Contacts. Stop at the explicit handoff to the invite service."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 10, 0)
    p.context.set_offline(True)
    p.set_default_timeout(3500)
    ev = p.evaluate

    def tick():
        p.clock.run_for(100)
        assert not errors, errors
        assert ev('modal.scrollWidth<=modal.clientWidth+1')

    def tap(s):
        p.tap(s)
        tick()

    def choose(id_):
        tap(f'[data-choice="{id_}"]')

    def shelf(name):
        tap(f'[data-shelf={name}]')

    def rows():
        return p.locator('.directory-entry').evaluate_all('els=>els.map(e=>e.dataset.choice)')

    def bar(count):
        toolbar = p.locator('.directory-batch')
        assert toolbar.is_visible() == bool(count)
        if count:
            assert p.inner_text('[data-choice=send-invites]') == f'Allow sign-in ({count})'
            assert ev('modal.scrollHeight<=modal.clientHeight+1')
            assert toolbar.evaluate('el=>el.getBoundingClientRect().bottom<=innerHeight')
            assert p.locator('.directory-tools').is_hidden()

    # Device names suggest matches. Membership still requires a confirmed association.
    ev("""()=>{
        window.roster=['ramya'];
        window.handoffs=[];
        FarmTogether.members=()=>roster;
        FarmTogether.peerRole=()=>'ramya';
        FarmInvites.contacts=(list,back)=>{handoffs.push(list.map(c=>c.name));back()};
        const extras=Array.from({length:40},(_,i)=>({name:'Pat '+i,key:'friend'+i,year:2019,place:'Home'}));
        FarmLife.set('kinBook',extras.map(c=>({id:c.key,name:c.name,created:true})));
        FarmLife.set('exchanges',[...extras,...['Luna','Dale','Mei','Ramya','Pam'].map(name=>({
          key:name.toLowerCase(),name,year:2019,place:'Home'
        }))]);
        window.phonebook=[...extras.map(({name},i)=>({name,email:'pat'+i+'@example.org'})),
          {name:'Luna',phone:'(202) 555-0101'}, {name:'Mei',phone:'(202) 555-0102'},
          {name:'Ramya',phone:'(202) 555-0103'}, {name:'Jason Wilkes',phone:'(202) 555-0104'},
          {name:'Not a character',email:'unmatched@example.org'}];
        AncestralNative.inviteContacts=(token,field,query,action)=>{
          if(field!=='name'||query||action!=='roster')throw Error('Expected silent roster lookup');
          queueMicrotask(()=>{
            FarmDirectory.contactResults(token,phonebook.slice(0,30),'ok',true);
            FarmDirectory.contactResults(token,phonebook.slice(30),'ok',false);
          });
        };
        const key=FarmLife.keyFor(FarmLife.profile);
        localStorage.setItem(key+'.private-cards',JSON.stringify(['Luna','Mei','Ramya'].map(name=>[
          name.toLowerCase(),{name,phone:'+12025550101'}
        ])));
        localStorage.setItem(key+'.private-imports',JSON.stringify([
          {id:'import:p0',name:'Dale',email:'private@example.org'}
        ]));
        localStorage.setItem(key+'.private-invites',JSON.stringify([['character:mei',{role:'mei'}]]));
        FarmLife.open('contacts');
    }""")
    tick()
    assert p.locator('.directory-tabs button').all_text_contents() == ['Humans', 'Potential Humans', 'NPCs']
    assert rows() == ['player-ramya']
    shelf('game')
    assert {'card-dale','card-pam'} <= set(rows())
    assert not {'card-jason','card-mei','card-luna','card-ramya','card-friend0'} & set(rows())
    assert len(rows()) == len(set(rows()))
    shelf('potential')
    assert rows()[:2] == ['potential-luna', 'potential-mei']
    assert set(rows()) == {'potential-mei','potential-luna',*(f'potential-friend{i}' for i in range(40))}
    assert not p.get_by_text('Not a character',exact=True).count()
    assert not p.locator('[data-choice=potential-dale]').count()
    bar(0)

    # A manually entered name lives in the saved list. It cannot join the
    # potential matches without a matching entry on the actual device.
    choose('links')
    choose('saved-contacts')
    choose('import')
    choose('contact-type')
    p.fill('[name=name]', 'Abbie')
    p.fill('[name=email]', 'abbie@example.org')
    choose('contact-save')
    assert p.locator('.directory-entry').first.inner_text().find('Abbie') >= 0
    p.fill('.directory-search input','Abb')
    tap('[aria-label="Edit Abbie"]')
    p.fill('[name=name]', 'Abby')
    choose('contact-remove')
    choose('contact-keep')
    assert p.input_value('[name=name]')=='Abby'
    choose('contact-save')
    tap('[aria-label="Edit Abby"]')
    choose('contact-remove')
    choose('contact-delete')
    assert p.input_value('.directory-search input')=='Abb'
    assert not rows()
    tap('.game-return')
    assert p.locator('[data-choice=saved-contacts]').is_visible()
    tap('.game-return')
    assert p.locator('[data-shelf=potential][aria-pressed=true]').is_visible()
    assert not ev('handoffs.length')
    assert 'pat1@example.org' not in ev('JSON.stringify(FarmLife.copy())')
    ev("FarmCards.book('potential')")
    tick()
    assert len(rows()) == 42

    for width, height in ((320, 568), (740, 340), (390, 844)):
        p.set_viewport_size(dict(width=width, height=height))
        choose('potential-luna')
        bar(1)
        choose('potential-friend39')
        bar(2)
        assert ev("document.querySelector('.directory-list').scrollTop>0")
        p.fill('.directory-search input', 'pat2@example.org')
        assert rows() == ['potential-friend2']
        bar(2)
        shelf('game')
        assert not p.locator('[data-choice=invite],[data-choice=send-invites]').count()
        shelf('potential')
        bar(2)
        choose('cancel-invites')
        bar(0)
        assert not p.locator('.directory-row[data-selected]').count() and not ev('handoffs.length')

    # A join while viewing, or just before tapping send, must not send a stale invitation.
    choose('potential-mei')
    choose('potential-luna')
    ev("roster.push('mei');FarmDirectory.refresh()")
    assert 'potential-mei' not in rows()
    bar(1)
    ev("roster.push('luna')")
    choose('send-invites')
    bar(0)
    assert not ev('handoffs.length')
    choose('potential-friend2')
    choose('potential-friend8')
    choose('send-invites')
    assert ev('handoffs') == [['Pat 2', 'Pat 8']]
    bar(0)
    shelf('joined')
    assert rows() == ['player-luna', 'player-mei', 'player-ramya']
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None) as browser:
            run(browser)
    print('PASS Contacts classification, import/edit, filtering, batch selection, cancel and mid-selection joins')
