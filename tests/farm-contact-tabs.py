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

    # Only a confirmed roster association matters, never shared numbers or a pending link.
    ev("""()=>{
        window.roster=['ramya'];
        window.handoffs=[];
        FarmTogether.members=()=>roster;
        FarmTogether.peerRole=()=>'ramya';
        FarmInvites.contacts=(list,back)=>{handoffs.push(list.map(c=>c.name));back()};
        FarmLife.set('exchanges',['Luna','Dale','Mei','Ramya','Pam'].map(name=>({
          key:name.toLowerCase(),name,year:2019,place:'Home'
        })));
        const key=FarmLife.keyFor(FarmLife.profile);
        localStorage.setItem(key+'.private-cards',JSON.stringify(['Luna','Mei','Ramya'].map(name=>[
          name.toLowerCase(),{name,phone:'+12025550101'}
        ])));
        localStorage.setItem(key+'.private-imports',JSON.stringify(
          Array.from({length:40},(_,i)=>({id:'import:p'+i,name:'Pat '+i,email:'pat'+i+'@example.org'}))));
        localStorage.setItem(key+'.private-invites',JSON.stringify([
          ['character:mei',{role:'mei'}],['person:import:p0',{role:'ramya'}]
        ]));
        FarmLife.open('contacts');
    }""")
    tick()
    assert p.locator('.directory-tabs button').all_text_contents() == ['Humans', 'Potential Humans', 'NPCs']
    assert rows() == ['player-ramya']
    shelf('game')
    assert rows() == ['card-dale', 'card-pam']
    shelf('potential')
    assert rows()[:2] == ['potential-card:luna', 'potential-card:mei']
    assert len(rows()) == 41 and 'potential-import:p0' not in rows()
    bar(0)

    # Manual import, correction and deletion all return to Potential Humans.
    choose('import')
    choose('contact-type')
    p.fill('[name=name]', 'Abbie')
    p.fill('[name=email]', 'abbie@example.org')
    choose('contact-save')
    assert p.is_visible('[data-shelf=potential][aria-pressed=true]')
    assert p.locator('.directory-entry').first.inner_text().find('Abbie') >= 0
    bar(0)
    tap('[aria-label="Edit Abbie"]')
    p.fill('[name=name]', 'Abby')
    choose('contact-save')
    tap('[aria-label="Edit Abby"]')
    choose('contact-remove')
    choose('contact-delete')
    assert len(rows()) == 41
    assert not ev('handoffs.length')
    assert 'pat1@example.org' not in ev('JSON.stringify(FarmLife.copy())')

    for width, height in ((320, 568), (740, 340), (390, 844)):
        p.set_viewport_size(dict(width=width, height=height))
        choose('potential-card:luna')
        bar(1)
        choose('potential-import:p39')
        bar(2)
        assert ev("document.querySelector('.directory-list').scrollTop>0")
        p.fill('.directory-search input', 'pat2@')
        assert rows() == ['potential-import:p2']
        bar(2)
        shelf('game')
        bar(2)
        choose('cancel-invites')
        shelf('potential')
        bar(0)
        assert not p.locator('.directory-row[data-selected]').count() and not ev('handoffs.length')

    # A join while viewing, or just before tapping send, must not send a stale invitation.
    choose('potential-card:mei')
    choose('potential-card:luna')
    ev("roster.push('mei');FarmDirectory.refresh()")
    assert 'potential-card:mei' not in rows()
    bar(1)
    ev("roster.push('luna')")
    choose('send-invites')
    bar(0)
    assert not ev('handoffs.length')
    choose('potential-import:p2')
    choose('potential-import:p8')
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
