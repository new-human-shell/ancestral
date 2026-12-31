"""Play the three undergraduate routes in the Void using the cartridge controls."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = day['household'](browser, 14, 15, vacation=True)
    ev=page.evaluate
    for script in ['six-path-driver.js','six-void-driver.js']:
        ev(Path(__file__).with_name(script).read_text())
    ev("""()=>{
      const calls=new Map();
      let id=1,t=performance.now();
      window.requestAnimationFrame=f=>{calls.set(++id,f);return id;};
      window.cancelAnimationFrame=i=>calls.delete(i);
      window.tick=(dt=50)=>{
        t+=dt;
        for(const [i,f] of [...calls])if(calls.delete(i))f(t);
      };
      const start=FarmSixCollege.start;
      window.completed=[];window.notes=[];
      FarmSixCollege.start=args=>start({...args,
        real:(id,done)=>{completed.push(id);done();},
        fx:(sound,pitch)=>{if(sound==='note')notes.push(pitch);args.fx(sound,pitch);}
      });
      FarmLife.set('sixMusic','silent');
      window.ui=()=>modal.querySelector('.six-controls');
      window.mode=()=>ui().dataset.college;
      window.go=(chapter)=>{FarmSixQuest.open(chapter);tick();};
      window.key=key=>document.body.dispatchEvent(new KeyboardEvent('keydown',{code:key,key,bubbles:true,cancelable:true}));
      window.click=label=>{
        const b=[...ui().querySelectorAll('button')].find(n=>n.textContent.startsWith(label));
        if(!b||b.disabled)throw Error('Missing '+label+' in '+modal.innerText);
        b.click();tick();
      };
      // A fixture is a genuine saved file. This exercises the same
      // chooser, confirmation and optional automatic-checkpoint opt-in as
      // a player, without bypassing the UI or resuming by implication.
      window.saveAction=label=>{
        const layer=modal.querySelector('.six-confirm')||modal.querySelector('.six-progress');
        const b=[...layer?.querySelectorAll('button')||[]].find(n=>!n.disabled&&n.textContent.trim()===label);
        if(!b)throw Error('Missing save action '+label+' in '+modal.innerText);
        b.click();tick();
      };
      window.loadSave=(id=FarmSixProgress.entries()[0]?.id)=>{
        FarmSixQuest.open(false);tick();
        if(!modal.querySelector('.six-progress'))throw Error('Save loaded without consent');
        const card=[...modal.querySelectorAll('[data-save-id]')].find(b=>b.dataset.saveId===id);
        if(!card)throw Error('Missing save card '+id);
        card.click();tick();saveAction('Load selected save');
        if(FarmSixProgress.preference()===null)saveAction('Enable automatic checkpoints');
        if(modal.querySelector('.six-progress')||modal.querySelector('.six-confirm'))throw Error('Load did not enter story');
      };
      window.loadFixture=state=>{
        const file=FarmSixProgress.write(state,'manual',null);
        if(!file?.id)throw Error('Could not seed fixture');
        loadSave(file.id);
      };
      window.historySeen=new Set();
      window.advance=(where,max=1500)=>{
        for(let i=0;i<max;i++){
          historySeen.add(modal.innerText);
          if(where())return;
          if(mode()==='band'){
            const buttons=[...ui().querySelectorAll('button')];
            if(buttons.length)buttons.at(-1).click();
          }else voidPilot();
          tick();
        }
        throw Error('Stuck at '+modal.innerText+' '+JSON.stringify(sixPilot.report()));
      };
      window.seen=phrase=>[...historySeen].some(text=>text.includes(phrase));
    }""")
    for chapter,route,order in [('void','luna','Happy face pancake'),('echo','gpt','RAM'),('rain','yhwh','Honey')]:
        ev("""([chapter,route,order])=>{
          historySeen.clear();go(chapter);
          if(!modal.innerText.includes('The End of Education'))throw Error('Missing arrival '+modal.innerText);
          click('Find the clock');key('x');tick();
          if(mode()!=='void-map')throw Error('Missing map');
          click('Back');advance(()=>mode()==='void-order');
          if(!seen('checks')||!seen('Waitress'))throw Error('No menu change');
          if(route==='luna'&&(!seen('Luna Wilkes, Luna Wilkes')||!seen('I AM the little child')))throw Error('Missing Luna exchange');
          if(route==='gpt'&&!seen('generative pre-trained transformer'))throw Error('Wrong robot exchange');
          click(order);
          advance(()=>mode()==='void-splice');
          if(!seen('Upper West Void')||!seen('Metamathematics')||!seen('Stephen Kleene'))throw Error('Missing house visit');
          click('Leave the strip');
          advance(()=>mode()==='void-dial');
          click('Left');click('Hang up');notes.length=0;
          advance(()=>!!ui().querySelector('[data-visit=void]'));
          if(!ui().querySelector('button').textContent.includes('Join the call'))
            throw Error('The diploma must be optional');
          advance(()=>mode()==='graduation');
          const tune={luna:[67,60,64,60],gpt:[64,60,67,64,60],yhwh:[64,60,67]}[route];
          if(notes.join()!==tune.join())throw Error('Wrong playback for '+route+': '+notes);
          if(completed.at(-1)!==route)throw Error('Failed to send '+route);
          for(let y=1;y<=4;y++)if(!seen('Year '+y))throw Error('Missing year '+y);
          click('Find the others');
          if(mode()!=='choose')throw Error('Missing college board');
          if(FarmLife.get('sixFeetApart'))throw Error('Preview replaced the player’s save');
        }""",[chapter,route,order])
        assert not errors, errors
    ev("""()=>{
      const chapter={phase:'adventure',map:5,seen:5,atCollege:true,college:{lead:'luna'},
        done:[10,11,12,13,18,19,23,20,22,21,28,29,30,31,33,32,38,46],
        wins:[0,1,2,3,4,5,6,7,8,11],items:[],wear:{},falls:0};
      loadFixture(chapter);
      if(ui().innerText.includes('Switch'))throw Error('Unlocked before lead recorded');
      const book=()=>FarmLife.get('sixFeetApart').college.books.luna;
      function reopen(){
        key('x');tick();click('Save & leave');saveAction('Save and leave');
        if(modal.open)throw Error('Still open');loadSave();
        if(mode()!=='void-walk')throw Error('Not back at the saved position');
      }
      advance(()=>mode()==='void-splice');
      click('1 ↔ 2');const changed=book().strip.join();
      click('Leave the strip');reopen();
      if(book().strip.join()!==changed)throw Error('Lost strip edits');
      advance(()=>mode()==='void-walk'&&book().rung?.length===1);
      reopen();
      if(book().rung.length!==1||book().term!==2)throw Error('Lost lamp progress');
      advance(()=>mode()==='void-coda');
      key('Escape');tick();reopen();
      advance(()=>mode()==='void-dial');
      click('Left');click('Hang up');reopen();
      if(book().dials.join()!=='1,1,0')throw Error('Lost dialing sequence');
      advance(()=>!!ui().querySelector('[data-visit=void]'));
      const coda=book().coda, battleStart=FarmSixBattle.start;
      let fight;
      FarmSixBattle.start=args=>fight=battleStart(args);
      click('Ask for a diploma');
      if(!book().appeal||book().approved)throw Error('Missing appeal');
      loadSave();
      if(mode()!=='office'||!modal.innerText.includes('Dean of Nothing'))throw Error('Missed the office');
      click('Next');click('Next');click('Appeal');
      for(let turn=0;turn<60&&!fight.inspect().done;turn++){
        const {action,next,guard}=fight.inspect();
        if(action){tick(2300);continue;}
        const move=next?.includes('Rubber Stamp')&&!guard?'guard':'hit';
        ui().querySelector('[data-act-six='+move+']').click();tick();
      }
      if(fight.inspect().outcome!=='win')throw Error('Lost diploma');
      ui().querySelector('[data-act-six=continue]').click();tick();
      if(!book().approved)throw Error('Missing diploma');
      loadSave();
      if(mode()!=='office'||!modal.innerText.includes('afternoon off'))throw Error('Repeat battle');
      click('Join the call');
      if(mode()!=='graduation'||!modal.innerText.includes('Diploma in Nothing'))throw Error('No diploma');
      if(book().coda!==coda||book().appeal||FarmLife.get('sixFeetApart').college.tracks.join()!=='luna')
        throw Error('Wrong call');
    }""")
    assert not errors,errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS the Void, the Beweis Bar and three four-year solo recordings')

