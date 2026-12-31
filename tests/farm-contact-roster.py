"""Contacts partitions the full cast, also on a trusted solo installation."""
import os
import runpy
from pathlib import Path
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 10, 0)
    page.clock.resume()
    page.set_default_timeout(7000)
    ev = page.evaluate
    ev("""() => {
        window.calls=[];
        window.grant=false;
        window.phoneBook=[
          {name:'Jason',phone:'+12025550101'},
          {name:'Avery',phone:'+12025550102'},
          {name:'Mark',phone:'+12025550103'},
          {name:'Luna Wilkes',phone:'+12025550104'},
          {name:'Mei',phone:'+12025550105'},
          {name:'Bibi',phone:'+12025550106'},
          {name:'Modernity',phone:'+12025550107'},
          {name:'June',phone:'+12025550110'},
          {name:'Panera',phone:'+12025550108'},
          {name:'Not in this world',phone:'+12025550109'}
        ];
        FarmTogether.members=()=>[];
        FarmTogether.familyActive=()=>false;
        FarmTogether.transport=async req=>{
          calls.push(req);
          if(req.op==='family-me')return {code:200,body:{as:'jason',roster:['jason','mei','p123456789abc'],
            profiles:{p123456789abc:{name:'Benjamin Netanyahu',castId:'netanyahu',sex:'Male'}}}};
          if(req.op==='identity-list')return {code:200,body:{assignments:[]}};
          throw Error('Unexpected request');
        };
        AncestralNative.inviteContacts=(id,kind,term,action)=>{
          if(action==='allowRoster')grant=true;
          if(kind==='name')queueMicrotask(()=>FarmDirectory.contactResults(id,grant?phoneBook:[],grant?'ok':'permission'));
        };
        FarmCards.book('joined');
    }""")

    def tab(key):
        page.tap(f'[data-shelf="{key}"]')

    def choices():
        return page.locator('.directory-entry').evaluate_all('rows=>rows.map(b=>b.dataset.choice)')

    page.locator('[data-choice=player-mei]').wait_for()
    assert choices() == ['player-p123456789abc','player-mei']
    tab('potential')
    page.locator('[data-choice=potential-avery]').wait_for()
    assert choices() == ['potential-avery','potential-luna','potential-mark'], choices()
    assert ev("""[...document.querySelectorAll('.directory-row')].every(r=>
      r.querySelector('button[aria-pressed=false]')&&r.querySelector('button.directory-view').textContent==='Invite')""")
    page.fill('.directory-search input','ave')
    page.tap('[data-choice=invite-known-avery]')
    assert page.input_value('#invite-phone') == '+12025550102'
    assert ev('handleBack()')
    assert page.input_value('.directory-search input') == 'ave'
    assert choices() == ['potential-avery']
    tab('game')
    assert not page.locator('[data-choice=invite], [data-choice=links], [data-choice=send-invites]').count()
    rows = choices()
    assert 'card-june' in rows and 'card-netanyahu' not in rows
    assert not {'card-avery','card-mark','card-luna','card-mei','card-jason'} & set(rows)
    assert len(rows) == len(set(rows))
    assert ev("""() => {
      const cast=FarmInvites.directoryRoster();
      return FarmCast.roster().every(c=>c.id==='jason'||cast.filter(r=>r.ids.has(c.id)).length===1);
    }""")
    page.fill('.directory-search input','panera')
    assert 'card-june' in choices()
    page.tap('[data-choice=card-june]')
    assert not page.locator('[data-choice=invite-character], [data-choice=link]').count()
    assert not ev("JSON.stringify(calls).includes('20255501')||calls.some(r=>r.op==='identity-assign')")
    assert not errors, errors
    print('PASS full cast partition, solo roster, device permission, aliases, uniform rows and return to search')


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None) as browser:
            run(browser)
