"""A form never changes the account, and all forms have an unconditional exit."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

src = Path(__file__).resolve().parents[1] / 'app/src/main/assets'
with sync_playwright() as w:
    b = w.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,
                           args=['--no-sandbox', '--disable-dev-shm-usage'])
    p = b.new_page(viewport={'width':360, 'height':800})
    p.set_content('<div id="farm-game" style="height:800px"><div class="farm-stage" style="height:600px"><canvas id="world" width="80" height="80"></canvas><button id="farm-self-return"><canvas id="self" width="24" height="16"></canvas><span>Self</span></button></div></div>')
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.evaluate("""()=>{
      window.admin=true;window.book={weCloud:true};window.FarmAge={ramya:36,mei:31};
      window.owner={id:'owner',name:'Jason',appearance:null};
      window.FarmLife={visiting:false,household:true,role:'jason',profile:owner,names:{jason:'Jason',mei:'Mei',ramya:'Ramya',luna:'Luna',mark:'Mark',susie:'Susie'},
        storyActor:id=>({appearance:AvatarMaker.namedPreset(id==='susie'?'susie-older':id,id==='jason'||id==='mark'?'Male':'Female')}),
        get:(k,v)=>Object.hasOwn(book,k)?book[k]:v,merge:o=>(Object.assign(book,o),true),set:(k,v)=>(book[k]=v,true)};
      window.FarmFamilyKeys={authorized:()=>admin,switchAdmin:()=>admin};window.FarmAccess={status:()=>admin?'developer':'free',allowed:()=>admin};
      window.FarmNameless={active:false};window.FarmWeDoors={door:()=>false};
      window.FarmSixGuests={look:()=>null};window.toast=()=>{};
      window.FarmGame={};window.FarmSixArt={draw:()=>{}};
    }""")
    for name in ['farm-art','avatar','farm-sprites','farm-people','farm-six-church']:
        p.add_script_tag(path=str(src/(name+'.js')))
    p.add_style_tag(path=str(src/'farm-game.css'))
    assert p.evaluate("FarmSixChurch.form()") == 'yhwh'
    p.evaluate("""()=>{owner.appearance=AvatarMaker.namedPreset('jason','Male');FarmSixChurch.head(document.querySelector('#self'),owner);document.querySelector('#farm-self-return').onclick=()=>FarmSixChurch.restoreSelf()}""")
    p.locator('#farm-self-return').click()
    assert p.evaluate("FarmSixChurch.form()") is None
    assert p.evaluate("book.weCloud") is False
    assert p.evaluate("FarmLife.profile===owner&&FarmLife.role==='jason'")
    assert p.evaluate("FarmSixChurch.forms().includes('mei')&&FarmSixChurch.forms().includes('gpt')")
    assert p.evaluate("FarmSixChurch.selectForm('mei')")
    assert p.evaluate("FarmSixChurch.form()") == 'mei'
    assert p.evaluate("""()=>{
        const p=FarmSixChurch.actor('mei'),sheet=FarmSprites.create(p.appearance,p.avatar,p.age);
        const d=document.querySelector('#world').getContext('2d');
        d.drawImage(sheet.frame('down',3),28,23);
        return d.getImageData(0,0,80,80).data.some(x=>x);
    }""")
    assert p.evaluate("FarmSixChurch.restoreSelf()")
    assert p.evaluate("FarmSixChurch.form()") is None
    p.evaluate("admin=false")
    assert not p.evaluate("FarmSixChurch.selectForm('mei')")
    assert p.evaluate("FarmSixChurch.forms().length") == 0
    p.evaluate("book.weCloud=true;FarmSixChurch.restoreSelf()")
    assert p.evaluate("book.weCloud===false&&book.weForm===null&&FarmLife.profile===owner")
    assert not errors, errors
    # The real map controller hides the return target inside an independent
    # storyline cartridge; it is not a second form picker for those scenes.
    game=(src/'farm-game.js').read_text()
    assert 'const transformed=!cartridge&&window.FarmSixChurch?.form()' in game
    assert 'FarmSixChurch.restoreSelf();updateHud();paint()' in game
    assert 'FarmSixChurch.selectForm(id)' in (src/'farm-spacetime.js').read_text()
    print('PASS old Yahweh flag, micro-head exit, admin costume select/reset, identity and permissions, cartridge exclusion')
    b.close()
