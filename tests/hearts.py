"""Verify migration, edits, undo and backup restores with a synthetic local homestead."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

url=(Path(__file__).resolve().parents[1]/'app/src/main/assets/index.html').as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'))
    p=browser.new_page(viewport={'width':360,'height':800},is_mobile=True,has_touch=True)
    p.set_default_timeout(5000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(url)
    p.click('#farm-settings')
    p.click('#kit-family')
    p.evaluate("""()=>{
      state=FamilyChanges.plan(state,[
        {op:'addPerson',name:'Susie',birthday:'1971-02-03',likes:'Lemons and oranges',skills:'Painting',notes:'A fond memory'},
        {op:'addNote',person:'Susie',body:'Kayaking with friends'},
        {op:'addPerson',name:'Rae',knows:'Watercolors',notes:'A long story about her first trip abroad'},
        {op:'addProject',title:'Citrus harvest',members:['Rae','Susie'],description:'A shared idea'}
      ]).next;
      delete state.heartStart;
      localStorage.setItem('ancestral.v1',JSON.stringify(state));
    }""")
    legacy=p.evaluate("localStorage.getItem('ancestral.v1')")
    def counts():
        return p.evaluate("state.members.map(x=>heartPoints(x))")
    def read():
        return p.evaluate("JSON.parse(localStorage.getItem('ancestral.v1'))")
    def change(person,**fields):
        p.evaluate("""op=>{state=FamilyChanges.plan(state,[op]).next;save();render()}""",
                   dict(op='updatePerson',person=person,**fields))

    p.reload()
    p.click('#farm-settings')
    p.click('#kit-family')
    assert counts()==[0,0]
    p.click('nav [data-tab=family]')
    assert p.locator('main .heart-count').all_inner_texts()==['0/8','0/8']
    p.click('[data-act=open-person] >> text=Susie')
    p.click('[data-act=heart-roadmap]')
    assert '30 distinct new words' in p.inner_text('#editor')
    p.click('#editor button[type=submit]')
    assert p.evaluate("localStorage.getItem('ancestral.v1')")==legacy
    # A reviewed addition and its undo also cross the migration boundary.
    p.click('#agent-connect')
    p.evaluate("document.getElementById('ws-source').open=true")
    p.fill('#ws-json','{"changes":[{"op":"addNote","person":"Susie","body":"Mends old watches"}]}')
    p.click('#ws-check')
    assert counts()==[0,0]
    p.click('#ws-install')
    assert counts()==[1,0]
    p.reload()
    p.click('#farm-settings')
    p.click('#kit-family')
    assert counts()==[1,0]
    p.click('#agent-connect')
    p.click('#ws-undo-edit')
    assert counts()==[0,0] and p.evaluate("localStorage.getItem('ancestral.v1')")==legacy
    change('Susie',appearance={'visualAge':42,'hair':'Bob'},phone='+15550101010')
    change('Susie',likes=' LEMONS, and   oranges!!!  ')
    change('Susie',knows='Painting')
    assert counts()==[0,0]
    change('Susie',likes='Lemons and oranges, peaches')
    change('Susie',likes='Lemons and oranges, peaches peaches  PEACHES')
    assert counts()==[1,0]
    change('Susie',knows='Peaches')
    assert counts()==[1,0]
    change('Rae',skills='Tuning pianos')
    assert counts()==[1,1]
    change('Susie',notes=' '.join('word'+str(i) for i in range(30)))
    assert counts()==[3,1]
    current=read()
    assert current['heartStart']['version']==1
    p.reload()
    p.click('#farm-settings')
    p.click('#kit-family')
    assert counts()==[3,1] and read()==current
    change('Susie',notes=' '.join('word'+str(i) for i in range(300)))
    assert counts()==[8,1]
    p.evaluate("""()=>{state.members[0].notes=''; save()}""")
    assert counts()==[1,1]
    for raw,expected in [(current,[3,1]),(legacy,[0,0])]:
        p.evaluate("raw=>receiveBackup(typeof raw==='string'?raw:JSON.stringify(raw))",raw)
        p.click('#editor button[type=submit]')
        p.reload()
        p.click('#farm-settings')
        p.click('#kit-family')
        assert counts()==expected
    assert read()['members'][0]['privateNotes'][0]['body']=='Kayaking with friends'
    assert read()['members'][0]['birthday']=='1971-02-03'
    assert not errors,errors
    browser.close()
    print('PASS all existing hearts reset, new data and amount, deduplication, approval, deletion, undo, cap, reload, old/new restores')
