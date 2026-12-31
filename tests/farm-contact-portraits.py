"""Private saved numbers preserve portrait links without matching real contacts."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = farm['household'](browser, 11, 0)
    p.context.set_offline(True)
    p.set_default_timeout(10000)
    p.set_default_navigation_timeout(60000)
    p.set_viewport_size(dict(width=320, height=568))
    ev = p.evaluate

    def snap(label):
        if os.getenv('SNAPS'):
            p.screenshot(path=Path(os.environ['SNAPS'])/('contacts-'+label+'.png'))

    def face(contact):
        el = p.locator('[data-choice="potential-'+contact+'"] .directory-face')
        assert el.count() == 1, contact
        return el.evaluate("e=>e.querySelector('img')?.src||''")

    def choose(key):
        p.tap('[data-choice="'+key+'"]')
        p.clock.run_for(100)
        assert not errors, errors
        assert ev('modal.scrollWidth<=modal.clientWidth+1')

    def saved():
        ev("FarmCards.book('potential')")
        choose('links')
        choose('saved-contacts')

    ev("""()=>{
        const mark=getPerson('mark'),susie=getPerson('susie');
        Object.assign(mark,{name:'Coach',phone:'(202) 555-0101'});
        Object.assign(susie,{name:'S.',phone:'+1 202 555 0102'});
        save();
        const key=FarmLife.keyFor(FarmLife.profile);
        localStorage.setItem(key+'.private-cards',JSON.stringify([
          ['mark',{name:'East',phone:'+12025550103'}],
          ['susie',{name:'West',phone:'+12025550104'}],
          ['luna',{name:'Child',phone:'+12025550105'}],
          ['mei',{name:'Guardian',phone:'+12025550105'}]
        ]));
        localStorage.setItem(key+'.private-imports',JSON.stringify([
          ['a','A','+12025550101'],['b','B','0012025550102'],
          ['c','C','202.555.0103'],['d','D','(202) 555-0104'],
          ['shared','Shared','2025550105'],['unknown','Mark','2025550106'],
          ['alias','Alias','+12025550106'],['short','Susie','5550102'],
          ['mail','Coach','','friend@example.org']
        ].map(([id,name,phone,email])=>({id:'import:'+id,name,phone,email}))));
    }""")
    saved()
    assert not errors, errors
    pics = ev("""['mark','susie'].flatMap(k=>[
        avatar(getPerson(k),'life-portrait'),FarmPage.portrait(k)
    ].map(html=>new DOMParser().parseFromString(html,'text/html').querySelector('img').src))""")
    assert face('member:mark') == face('import:a') == pics[0]
    assert face('member:susie') == face('import:b') == pics[2]
    assert face('card:mark') == face('import:c') == pics[1]
    assert face('card:susie') == face('import:d') == pics[3]
    # Explicit family rows keep their own faces without disambiguating an import.
    def detail(key):
        return p.locator('[data-choice="potential-'+key+'"] small').inner_text()
    assert detail('card:luna')=='+12025550105'
    assert detail('card:mei')=='+12025550105'
    assert face('card:luna') and face('card:mei') and face('card:luna')!=face('card:mei')
    assert not p.locator('[data-choice=send-invites]').is_visible()
    assert ev("FarmCards.privateContacts().some(c=>c.character==='luna' && c.phone==='+12025550105')")
    for key in ('shared','unknown','short','mail'):
        assert not face('import:'+key), key
    assert not p.locator('[data-choice="portrait-import:shared"]').count()
    clipped = p.locator('.directory-entry small').evaluate_all("""rows=>rows.filter(s=>
        s.textContent.startsWith('+')&&s.scrollWidth>s.clientWidth+1).map(s=>s.textContent)""")
    assert not clipped, clipped
    snap('numbers')

    # Select a different character from the contact's name. The mapping is
    # shared by number, with no photo, name or invite key copied into it.
    choose('portrait-import:unknown')
    p.fill('.directory-portraits input','S.')
    snap('picker')
    p.tap('[data-portrait="local:susie"]')
    assert face('import:unknown') == face('import:alias') == pics[2]
    assert ev("""JSON.parse(localStorage.getItem(FarmLife.keyFor(FarmLife.profile)+'.private-portraits'))""") == [
        ['+12025550106','local:susie']]
    assert ev("""FarmContactImport.list().filter(c=>c.id.startsWith('import:')).every(c=>!c.character)
        &&!FarmTogether.members().length&&!JSON.stringify(FarmLife.copy()).includes('202555')""")
    ev("""()=>{
        const person=getPerson('susie');
        person.name='Another alias';
        person.appearance=AvatarMaker.preset(5,'Female');
        save();FarmDirectory.refresh();
    }""")
    changed = face('member:susie')
    assert changed and changed != pics[2] and changed == face('import:b') == face('import:unknown')
    p.reload()
    p.clock.run_for(250)
    saved()
    assert face('import:unknown') == changed
    choose('edit-import:unknown')
    p.fill('[name=phone]','2025550107')
    choose('contact-save')
    assert not face('import:unknown') and face('import:alias') == changed
    choose('portrait-import:alias')
    choose('portrait-remove')
    assert not face('import:alias') and not ev("localStorage.getItem(FarmLife.keyFor(FarmLife.profile)+'.private-portraits')")
    choose('portrait-import:unknown')
    p.tap('[data-portrait="local:mark"]')
    assert face('import:unknown') == pics[0]
    choose('edit-import:unknown')
    choose('contact-remove')
    choose('contact-delete')
    assert not ev("localStorage.getItem(FarmLife.keyFor(FarmLife.profile)+'.private-portraits')")
    # The household row can share Mei’s phone without needing a private card.
    ev("""()=>{
        localStorage.removeItem(FarmLife.keyFor(FarmLife.profile)+'.private-cards');
        getPerson('luna').phone='2025550105';
        getPerson('mei').phone='+1 202 555 0105';
    }""")
    saved()
    assert face('member:luna') and face('member:luna')!=face('member:mei')
    assert detail('member:luna')=='+12025550105'
    assert not face('import:shared')
    ev("getPerson('mei').phone=''")
    saved()
    assert detail('member:luna')=='+12025550105'
    # Another player's independently imported number cannot use the owner's family book.
    ev("""()=>{
        closeModal();FarmKin.start('mei');
        window.meiLegacy=FarmLife.keyFor(FarmLife.profile);
        localStorage.setItem(meiLegacy+'.private-imports',JSON.stringify([
            {id:'import:legacy',name:'Old seat',phone:'+12025550198'}
        ]));
        localStorage.setItem(FarmCards.bookKey()+'.private-imports',JSON.stringify([
            {id:'import:mine',name:'Mark',phone:'+12025550101'}
        ]));
    }""")
    saved()
    assert ev("FarmLife.role==='mei'") and not face('import:mine')
    assert not ev("FarmPeople.list().some(c=>c.id==='import:legacy')")
    # Identical character on a shared phone. Changing accounts separates
    # favorites and contacts, reconnecting the same account restores them.
    ev("""()=>{
      closeModal();
      window.setBookOwner=(account,device)=>{
        const view='family.'+'f'.repeat(32)+'.mei.'+account.repeat(32)+'.'+device.repeat(64);
        localStorage.setItem('ancestral.family-view.v1',view);
        FarmTogether.familyCacheId=()=>view;
        FarmFamilyKeys.seat=()=> 'mei';
      };
      setBookOwner('1','a');
    }""")
    assert ev("!FarmPeople.list().length")
    ev("""()=>{
      const key=FarmCards.bookKey();
      localStorage.setItem(key+'.private-imports',JSON.stringify([{id:'import:private',name:'My contact',phone:'+12025550101'}]));
      localStorage.setItem(key+'.private-directory',JSON.stringify({favourites:['potential:import:private']}));
    }""")
    assert ev("FarmPeople.list()[0].favorite")
    ev("setBookOwner('2','a')")
    assert ev("!FarmPeople.list().length")
    ev("setBookOwner('1','b')")
    assert ev("FarmPeople.list()[0].favorite && FarmPeople.list()[0].name==='My contact'")
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.environ.get('CHROMIUM')) as browser:
            run(browser)
    print('PASS normalized numbers, aliases, live portraits, shared numbers, link, edit and unlink')
