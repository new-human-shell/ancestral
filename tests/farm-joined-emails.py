"""Email and SMS see only joined players' addresses, including in solo play."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = farm['household'](browser, 10, 0)
    ev = page.evaluate
    ev("""()=>{
      const book=FarmCards.bookKey();
      getPerson('ramya').email='old@example.invalid';
      getPerson('mei').email='Mei@example.invalid';
      getPerson('luna').email='removed@example.invalid';
      getPerson('ramya').phone='+12025550101';
      getPerson('mei').phone='(202) 555-0102';
      getPerson('luna').phone='+12025550103';
      localStorage.setItem(book+'.private-imports',JSON.stringify([
        {id:'import:1',name:'Mei',email:'namesake@example.invalid',phone:'+12025550104'},
        {id:'import:2',name:'Pat',email:'pat@example.invalid',phone:'+12025550105'},
        {id:'import:3',name:'NPC',character:'npc',email:'npc@example.invalid',phone:'+12025550106'},
        {id:'import:4',name:'Avery',character:'avery',email:'avery@example.invalid',phone:'0044 20 7946 0001'}
      ]));
      localStorage.setItem(book+'.private-invites',JSON.stringify([
        ['person:import:2',{role:'p111111111111'}]
      ]));
      const roster=['jason','mei','ramya','luna','p111111111111','p222222222222','p333333333333'];
      window.lookups=[];
      window.multiplayer=false;
      FarmTogether.members=()=>multiplayer?roster.slice(1):[];
      FarmTogether.familyActive=()=>multiplayer;
      AncestralNative.inviteContacts=()=>lookups.push('phonebook');
      FarmTogether.transport=async req=>{
        lookups.push(req.op);
        if(req.op==='family-me')return {code:200,body:{as:'jason',roster,profiles:{p222222222222:{castId:'avery'}}}};
        if(req.op==='identity-list')return {code:200,body:{contactRevision:42,assignments:[
          {role:'jason',email:'self@example.invalid',phone:'+12025550107'},
          {role:'ramya',email:' RK+Work@EXAMPLE.invalid ',phone:'1 (202) 555-0108',name:'Ramya'},
          {role:'luna',phone:'+12025550111'},
          {role:'p333333333333',email:'mei@example.invalid',phone:'2025550111',name:'Shared'},
          {role:'p444444444444',email:'pending@example.invalid',phone:'+12025550109'}
        ]}};
        throw Error(req.op);
      };
      window.beforeLookup=JSON.stringify(localStorage);
    }""")
    assert sorted(ev('FarmCards.joinedEmails()')) == [
        'avery@example.invalid', 'mei@example.invalid', 'pat@example.invalid', 'rk+work@example.invalid']
    assert ev('lookups.sort()') == ['family-me', 'identity-list']
    ev('lookups.length=0')
    phones = ev('FarmCards.joinedPhones()')
    assert len(phones) == 5
    assert {p['phone']: p['name'] for p in phones} == {
        '+12025550102': 'Mei', '+12025550105': 'Pat', '+12025550108': 'Ramya',
        '+12025550111': '', '+442079460001': 'Avery'}
    assert ev('lookups.sort()') == ['family-me', 'identity-list']
    assert ev('JSON.stringify(localStorage)===beforeLookup')
    ev("multiplayer=true; lookups.length=0; FarmTogether.members=()=>['ramya','mei']")
    assert sorted(ev('FarmCards.joinedEmails()')) == ['mei@example.invalid', 'rk+work@example.invalid']
    assert ev('lookups') == ['identity-list']
    assert sorted(p['phone'] for p in ev('FarmCards.joinedPhones()')) == ['+12025550102', '+12025550108']
    ev("()=>{FarmTogether.transport=async()=>{throw Error('offline')}}")
    assert sorted(ev('FarmCards.joinedEmails()')) == ['mei@example.invalid', 'old@example.invalid']
    assert sorted(p['phone'] for p in ev('FarmCards.joinedPhones()')) == ['+12025550101', '+12025550102']
    # Discard lookups that complete after switching to a different installation.
    assert ev("""async()=>{
      const finish=[];
      FarmJoin.identity=()=>new Promise(done=>finish.push(done));
      const pending=Promise.all([FarmCards.joinedEmails(),FarmCards.joinedPhones()]);
      localStorage.setItem('ancestral.family-device.v1','b'.repeat(64));
      localStorage.setItem('ancestral.trusted-player.v1','b'.repeat(16)+'.jason');
      for(const done of finish)done({assignments:[{role:'mei',email:'previous@example.invalid',phone:'+12025550112'}]});
      return pending;
    }""") == [[], []]
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM') or None) as browser:
            run(browser)
    print('PASS joined email and SMS contacts, solo and live rosters, explicit links, privacy and session changes')
