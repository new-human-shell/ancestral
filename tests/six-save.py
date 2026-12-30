"""Use the real cartridge to test explicit save/load, legacy files and test isolation."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
local_assets=runpy.run_path(str(Path(__file__).with_name('local-assets.py')))['local_assets']

def run(browser):
    with local_assets(browser,day) as local:
        exercise(local)

def exercise(browser):
    p,errors=day['household'](browser,14,15,vacation=True)
    ev=p.evaluate
    ev("""()=>{
      FarmLife.set('sixMusic','silent');
      window.saved=()=>FarmLife.get('sixFeetApart');
      window.files=()=>FarmSixProgress.entries();
      window.seed={phase:'adventure',map:1,seen:1,done:[10],wins:[],items:[],wear:{},falls:0};
      FarmLife.merge({sixFeetApart:seed,sixFeetApartManual:{...seed,done:[10,11]}});
      window.take=starts=>{
        const layer=modal.querySelector('.six-confirm')||modal.querySelector('.six-progress')||
          modal.querySelector('.six-admin')||modal;
        const b=[...layer.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith(starts)&&b.offsetHeight);
        if(!b)throw Error('Missing '+starts+' in '+modal.innerText);b.click();
      };
      window.clickSave=id=>{
        const b=[...modal.querySelectorAll('[data-save-id]')].find(b=>b.dataset.saveId===id);
        if(!b)throw Error('No save '+id);b.click();
      };
      window.chapter=()=>modal.querySelector('.six-game').dataset.six;
      window.chooser=()=>!!modal.querySelector('.six-progress');
      window.menu=()=>modal.querySelector('[aria-label="Story saves"]').click();
    }""")
    # Even the legacy arguments previously used to bypass the chooser must now
    # be explicit; the two migrated files are preserved, dated unknown.
    ev("""()=>{
      for(const arg of [undefined,false,true,'bookmark']){
        FarmSixQuest.open(arg);
        if(!chooser())throw Error('Unrequested auto load '+arg);
        if(modal.querySelectorAll('[data-save-id]').length!==2)throw Error('Lost legacy files');
        if(modal.querySelectorAll('.six-save-grid img').length!==2)throw Error('No legacy previews');
      }
      clickSave('legacy-checkpoint');
      if(!modal.querySelector('.six-confirm')?.innerText.includes('Roland Grise'))throw Error('Missing load location');
      if(document.activeElement.textContent!=='Cancel')throw Error('Unsafe default load action');
      handleBack();
      if(!chooser()||modal.querySelector('.six-confirm'))throw Error('Back did not cancel load');
      clickSave('legacy-checkpoint');take('Load selected save');
      if(!modal.querySelector('.six-confirm')?.innerText.includes('Enable automatic checkpoints?'))
        throw Error('Did not ask for auto-save consent');
      take('Manual saves only');
      if(chapter()!=='field'||FarmSixProgress.preference()!==false)throw Error('Wrong explicit load');
    }""")
    p.clock.run_for(200)
    # A real rendered scene supplies the new manual file's thumbnail; save
    # policy and other existing files remain unchanged.
    ev("""()=>{
      menu();take('Save current progress');
      window.manual=files()[0];
      if(manual.kind!=='manual'||manual.state.map!==1||manual.state.done[0]!==10)
        throw Error('Wrong manual file');
      if(!manual.thumb?.startsWith('data:image/jpeg')||manual.thumbKind!=='captured')throw Error('No true screen capture');
      if(modal.querySelector('.six-save-grid [data-save-id="'+manual.id+'"] img')?.src!==manual.thumb)
        throw Error('Wrong file thumbnail');
      if(files().length!==3||files().some(e=>e.kind==='auto'))throw Error('Manual-only policy failed');
      take('Return to game');
    }""")
    # Preserve the pre-board four-track end card; upgrading the scene does not
    # rewrite that old file. Create a realistic historical file via journal API.
    p.clock.run_for(200)
    ev("""()=>{
      window.endCard=FarmSixProgress.write({...seed,map:5,seen:5,reunion:true,ended:true,
        done:[50,51,52],college:{lead:'jason',completed:true,
        tracks:['jason','mei','jarrod','ramya'],books:{}}},'manual',manual.thumb);
      FarmSixQuest.open();
      clickSave(endCard.id);take('Load selected save');
      take('Continue to the college board');
      if(!modal.querySelector('[data-route]'))throw Error('Lost college routes');
      menu();take('Save current progress');
      window.upgraded=files()[0];
      if(upgraded.state.college.tracks.length!==4||!upgraded.state.atCollege||upgraded.state.college.completed)
        throw Error('Lost pre-board tracks or missed new routes');
      if(!files().find(e=>e.id===endCard.id)?.state.ended)throw Error('Replaced earlier end card');
      window.before=JSON.stringify(files());
      FarmSixQuest.open('nameless');
      if(chapter()!=='nameless'||chooser())throw Error('Wrong test scene');
      modal.querySelector('[aria-label="Replay a scene"]').click();
      if(modal.querySelector('[data-save-id]'))throw Error('Tests mixed with progress files');
      if(JSON.stringify(files())!==before)throw Error('Scene test leaked');
      FarmSixQuest.open();
      clickSave('legacy-bookmark');
      if(!modal.querySelector('.six-confirm')?.innerText.includes('Roland Grise'))throw Error('Missing earlier save location');
      take('Cancel');
      if(!chooser()||JSON.stringify(files())!==before)throw Error('Cancel lost saved progress');
      clickSave('legacy-bookmark');take('Load selected save');
      if(chapter()!=='field'||JSON.stringify(files())!==before)throw Error('Explicit load replaced files');
      menu();
      take('Automatic checkpoints: Off');take('Enable automatic checkpoints');
      if(FarmSixProgress.preference()!==true)throw Error('Opt-in failed');
      take('Return to game');
    }""")
    # Start a new playthrough by choice; an automatic checkpoint is written
    # only when its real frame has been drawn, but will never auto-load.
    ev("""()=>{
      FarmSixQuest.open();take('Start from the beginning');
      if(chapter()!=='say')throw Error('New run failed');
    }""")
    p.clock.run_for(200)
    ev("""()=>{
      const auto=files().find(e=>e.kind==='auto');
      if(!auto?.thumb||auto.thumbKind!=='captured'||auto.state.map!==0)throw Error('Missing opt-in checkpoint');
      const list=files();
      if(!list.every((e,i)=>i===0||(list[i-1].at??0)>=(e.at??0)))throw Error('Chronology');
      if(!list.find(e=>e.id===manual.id)||!list.find(e=>e.id===endCard.id))
        throw Error('Lost manual files after restart');
      FarmSixQuest.open(false);
      if(!chooser()||modal.querySelector('[data-save-id]')?.dataset.saveId!==list[0].id)
        throw Error('Unexpected automatic resume or picker order');
    }""")
    assert not errors,errors
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS actual app legacy file migration, explicit chronological saves and independent scene tests')
