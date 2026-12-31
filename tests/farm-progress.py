"""Progress files are explicit and non-destructive; scene tests remain disposable."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

src=Path(__file__).resolve().parents[1]/'app/src/main/assets'
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or None,args=['--no-sandbox'])
    p=browser.new_page(viewport={'width':360,'height':780})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_content("""<style>body{--farm-pixel:monospace}#modal{display:block}</style>
    <dialog id="modal"><div id="farm-game"></div></dialog>""")
    p.add_style_tag(path=str(src/'farm-six.css'))
    # Stub unrelated live-world systems; use the actual quest UI and file
    # manager, Canvas implementation, and browser input events.
    p.evaluate("""()=>{
      window.book={sixFeetApart:{phase:'phone',map:0,done:[],wins:[],items:[],wear:{},falls:0},sixFeetApartManual:{phase:'team',map:0,done:[],wins:[],items:[],wear:{},falls:0}};
      window.FarmLife={get:(k,d)=>Object.hasOwn(book,k)?book[k]:d,merge:v=>{Object.assign(book,JSON.parse(JSON.stringify(v)));return true},set:(k,v)=>{book[k]=v;return true}};
      window.FarmSixGuests={names:{}};window.FarmSixCollege={sleeves:[]};window.FarmSixFinal={previews:[]};
      window.FarmSixStory={scenes:{0:['clock The story begins.'],visit:['clock Uncle Jarrod.']},places:[['Room']]};
      window.FarmSixPlaces={get:()=>({w:416,h:272,spawn:[192,236],draw:d=>{d.fillStyle='#953';d.fillRect(0,0,416,272)}})};
      window.FarmSixMusic={html:'<section class="six-playlist" hidden><button data-delete></button><button data-return></button></section>',attach:()=>({toggle(){},unlock(){},close(){},cue(){}})};
      window.FarmSixRoomCast={create:()=>({portrait(){}})};window.FarmSixArt={useCast(){}};
      window.FarmSpeech={portraitSide(){},story:()=>()=>{},press:()=>false,finish:()=>false};
      window.FarmGame={dock:()=>()=>{},releaseControls(){}};
      window.showModal=(name,kind,html)=>{document.querySelector('#farm-game').innerHTML=html;modal.dataset.kind=kind;if(!modal.open)modal.showModal()};
      window.closeModal=()=>modal.close();
      window.requestAnimationFrame=()=>1;window.cancelAnimationFrame=()=>{};
    }""")
    p.add_script_tag(path=str(src/'farm-six-quest.js'))
    q=lambda sel:p.locator(sel)
    # Existing checkpoint is never jumped to by any legacy launch argument.
    for arg in ['', 'false', 'true', "'bookmark'"]:
        p.evaluate(f'FarmSixQuest.open({arg})')
        assert q('.six-progress').is_visible()
        assert q('[data-save-id]').count()==2
        assert 'Date unavailable' in q('[data-save-id]').first.inner_text()
        assert q('[data-save-id] img').count()==2
        assert q('[data-chapter]').count()==0
    # Loading an existing file first asks for the specific state, then for
    # consent. Neither proceeding nor accepting an auto policy is assumed.
    q('[data-save-id=legacy-checkpoint]').click()
    assert q('.six-confirm').is_visible()
    q('.six-confirm button').filter(has_text='Load selected save').click()
    assert 'Enable automatic checkpoints?' in q('.six-confirm').inner_text()
    q('.six-confirm button').filter(has_text='Manual saves only').click()
    assert not q('.six-progress').count()
    assert q('.six-controls').get_by_text('Call Ramya').is_visible()
    assert p.evaluate('book.sixFeetApartAuto') is False
    p.evaluate("""()=>{let c=document.querySelector('.six-display canvas'),d=c.getContext('2d');d.fillStyle='#654';d.fillRect(0,0,c.width,c.height)}""")
    q('[aria-label="Story saves"]').click()
    q('[data-manual-save]').click()
    assert q('[data-save-id]').count()==3
    assert q('[data-save-id]').first.locator('img').get_attribute('src').startswith('data:image/jpeg')
    assert 'Manual' in q('[data-save-id]').first.inner_text()
    assert p.evaluate('book.sixFeetApartSavesV1.filter(f=>f.kind==="auto").length')==0
    # Cancellation doesn't destroy files or jump to the selected location.
    q('[data-save-id=legacy-bookmark]').click()
    q('.six-confirm button').get_by_text('Cancel',exact=True).click()
    assert q('.six-progress').is_visible() and q('[data-save-id]').count()==3
    # Explicit policy changes, chronological history with real thumbnails.
    q('[data-autosave]').click()
    q('.six-confirm button').get_by_text('Enable automatic checkpoints',exact=True).click()
    assert p.evaluate('book.sixFeetApartAuto') is True
    p.evaluate("""()=>{const canvas=document.querySelector('.six-display canvas'),img=FarmSixProgress.capture(canvas);
      const seed={phase:'adventure',map:0,done:[10],wins:[1],items:[],wear:{},falls:0};
      for(let n=0;n<32;n++)FarmSixProgress.write({...seed,done:[n]},'auto',img);
      FarmSixProgress.write({...seed,done:[100]},'manual',img);
      window.entries=FarmSixProgress.entries()}""")
    assert p.evaluate('entries.filter(e=>e.kind==="auto").length')==30
    assert p.evaluate('entries.filter(e=>e.kind==="manual").length')==2
    assert p.evaluate('entries.filter(e=>e.kind==="checkpoint"||e.kind==="bookmark").length')==2
    assert p.evaluate('entries.every((e,i)=>i===0||(entries[i-1].at??0)>=(e.at??0))')
    assert p.evaluate("""()=>{const s={phase:'adventure',xy:[0,1],college:{books:{ramya:{xy:[1,2],term:1}}}};
      return FarmSixProgress.signature(s)===FarmSixProgress.signature({...s,xy:[5,6],college:{books:{ramya:{xy:[7,8],term:1}}}})}""")
    # A test from admin space-time uses separate scene controls and doesn't
    # touch the player's journal, policy, or milestones.
    before=p.evaluate('JSON.stringify(book)')
    p.evaluate("FarmSixQuest.open('opening')")
    assert q('.six-pct').get_by_text('TEST').is_visible()
    assert q('.six-progress').count()==0
    q('[aria-label="Replay a scene"]').click()
    assert q('[data-chapter]').count()>0 and q('[data-save-id]').count()==0
    assert p.evaluate('JSON.stringify(book)')==before
    assert not errors,errors
    print('PASS explicit legacy/resume chooser, migration, opt-in, manual and auto thumbnail history, retention, cancellation and isolated test mode')
    if os.getenv('PROGRESS_SHOT'):
        p.evaluate('FarmSixQuest.open(false)')
        p.screenshot(path=os.environ['PROGRESS_SHOT'])
    browser.close()
