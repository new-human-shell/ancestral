"""Check Faces editing against a signed-in player's view of the shared album."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

household = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))['household']


def run(browser):
    p, errors = household(browser, 11, 0)
    p.context.set_offline(True)
    p.clock.resume()
    p.set_default_timeout(6000)
    ev = p.evaluate
    app = p.locator('.faces-app')
    edit = app.locator('[data-face-edit]')
    save = app.locator('[data-face-save]')
    guest = 'p111111111111'

    ev("""() => {
      const identity=FarmJoin.identity;
      const guest={id:'p111111111111',name:'New Person',appearance:AvatarMaker.preset(2,'Male')};
      window.facesDB={};
      window.writes=[];
      FarmJoin.identity=async(op,data)=>{
        if(op!=='faces')return identity(op,data);
        const own=FarmFamilyKeys.seat(),admin=['jason','mei','ramya'].includes(own);
        if(data.action==='list'){
          const names={};
          for(const [id,row] of Object.entries(facesDB))if(row.fields.display)names[id]=row.fields.display;
          return structuredClone({own,admin,guests:[guest],names,portraits:{}});
        }
        const {face,action}=data;
        const row=facesDB[face]??={version:0,fields:{}};
        const editable=face!=='jason-2017'&&(own===face||admin);
        if(action==='save'){
          writes.push(structuredClone(data));
          if(!editable||window.denySave)throw Object.assign(Error('Access denied.'),{code:403});
          if(row.version!==data.version)throw Object.assign(Error('Profile changed.'),{code:409});
          for(const [key,value] of Object.entries(data.changes)){
            if(value===null)delete row.fields[key];
            else row.fields[key]=value;
          }
          row.version++;
        }else if(action!=='get')throw Error(action);
        return structuredClone({face,editable,...row});
      };
    }""")

    def choose(person, search=''):
        if search:
            app.get_by_role('searchbox').fill(search)
        app.locator(f'.faces-list [data-person="{person}"]').tap()
        app.locator(f'[data-profile="{person}"]').wait_for()

    def start_edit():
        edit.tap()
        save.wait_for()

    def field(name):
        item = app.locator(f'[name="{name}"]')
        item.evaluate("el=>{for(let d=el.closest('details');d;d=d.parentElement.closest('details'))d.open=true}")
        return item

    # Admin edits a different character. Family links and the game data stay intact.
    ev('FarmFaces.open()')
    choose('mei')
    start_edit()
    assert field('display').input_value() == 'Mei Mei Wilkes'
    assert field('education.1.1').input_value() == 'Psychology'
    field('education.1.1').fill('My own words')
    about = 'Reading <em>together</em> & drawing.'
    field('about').fill(about)
    field('home').fill('Garden City')
    save.tap()
    edit.wait_for()
    assert about in app.inner_text() and 'Garden City' in app.inner_text()
    assert not app.locator('em').count()
    for _ in range(2):
        assert 'My own words' in app.inner_text()
        app.locator('#faces-grug').tap()
    assert 'Since January 4, 2021' in app.inner_text()
    assert ev("FarmPeople.profile('mei').home.place") == 'Pflugerville, TX'
    assert ev('writes[0].face') == 'mei' and ev('writes[0].version') == 0

    ev("closeModal(); FarmFaces.open('mei')")
    edit.wait_for()
    assert about in app.inner_text()
    for cancel in ('[data-face-cancel]', '[data-faces-back]'):
        start_edit()
        assert field('about').input_value() == about
        field('about').fill('Discard this change')
        app.locator(cancel).tap()
        edit.wait_for()
        assert about in app.inner_text() and 'Discard this change' not in app.inner_text()
    assert ev('writes.length') == 1

    # Preserve the same local Jason story. Only the invited account changes.
    ev("""role=>{
      closeModal();
      localStorage.setItem('ancestral.joined-world.v1',JSON.stringify({
        key:'b'.repeat(64),role,identity:true,group:'home',card:{name:'New Person'}
      }));
      FarmFaces.open();
    }""", guest)
    assert ev('FarmFamilyKeys.seat()') == guest
    choose('jason')
    assert not app.locator('[data-face-edit],[data-switch-to]').count()
    app.locator('[data-person="jason-2017"]').first.tap()
    app.locator('[data-profile="jason-2017"]').wait_for()
    assert not app.locator('[data-face-edit],[data-switch-to]').count()
    app.locator('[data-faces-all]').tap()
    choose(guest, 'New Person')
    assert not app.locator('[data-switch-to]').count()
    start_edit()
    field('display').fill('New Friend')
    field('headline').fill('I like maps')
    field('interests').fill('Woodworking')
    save.tap()
    edit.wait_for()
    assert all(value in app.inner_text() for value in ['New Friend', 'I like maps', 'Woodworking'])
    assert ev('writes.at(-1).face') == guest

    # Permission can be withdrawn while the form is open. Never show a false save.
    start_edit()
    field('headline').fill('Denied edit')
    ev('window.denySave=true')
    save.tap()
    assert ev('writes.length') == 3 and ev('writes.at(-1).version') == 1
    assert ev('role=>facesDB[role].fields.headline', guest) == 'I like maps'
    ev('closeModal(); FarmFaces.open()')
    choose(guest, 'New Friend')
    edit.wait_for()
    assert 'I like maps' in app.inner_text() and 'Denied edit' not in app.inner_text()
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS Faces editor, signed-in ownership, guest search, cancel and rejected saves')
