"""Drive the eight-track college board with the shared phone controls and saved game."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p,errors=day['household'](browser,14,15,vacation=True)
    ev=p.evaluate
    for script in ['six-path-driver.js','six-void-driver.js','six-college-driver.js']:
        ev(Path(__file__).with_name(script).read_text()+';void 0')
    ev("""()=>{
      const calls=new Map();
      let id=1,t=performance.now();
      window.requestAnimationFrame=f=>{calls.set(++id,f);return id;};
      window.cancelAnimationFrame=i=>calls.delete(i);
      window.tick=(dt=50)=>{
        t+=dt;
        for(const [i,f] of [...calls])if(calls.delete(i))f(t);
      };
      window.role=()=>modal.querySelector('.six-game').dataset.six;
      window.panel=()=>modal.querySelector('.six-controls');
      window.mode=()=>panel().dataset.college;
      window.collegeSave=()=>FarmLife.get('sixFeetApart').college;
      window.key=key=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key,code:key,bubbles:true,cancelable:true}));
      window.click=label=>{
        const b=[...panel().querySelectorAll('button')].find(b=>b.textContent.startsWith(label));
        if(!b)throw Error('No '+label+' in '+modal.innerText);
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
      window.fights=[];window.meals=[];window.years={};window.changes=[];
      const run=FarmSixCollege.start;
      window.recordings=[];window.unlock=null;window.played=0;window.defer=true;
      const sound=done=>{played++;done(true);};
      FarmSixCollege.start=args=>run({...args,sound,canYahweh:()=>unlock??args.canYahweh(),real(id,done,exit){
        if(defer){defer=false;exit();return;}
        recordings.push(id);done();
      }});
      const start=FarmSixBattle.start;
      FarmSixBattle.start=arg=>{
        if(arg.party.length!==1||arg.party[0].id!==collegeSave().route)throw Error('Wrong solo combatant');
        fights.push([arg.party[0].id,arg.encounter]);return window.combat=start(arg);
      };
      window.step=()=>{
        if(role()==='battle'){
          const s=combat.inspect();
          if(s.action){tick(2800);return;}
          const b=modal.querySelector('[data-act-six="'+(s.done?'continue':'hit')+'"]');
          if(!b||b.disabled)throw Error('No battle action '+modal.innerText);
          b.click();
        }else if(role()==='costume'){
          changes.push(modal.innerText);click('Shirt');click('Wear');
        }else if(role()==='college'){
          if(mode()==='meal'&&panel().innerText.includes('Take the order'))meals.push(collegeSave().year);
          if(mode()==='arrival'){
            const s=collegeSave();
            years[s.route]??={};years[s.route][s.year]=[s.age,panel().querySelector('h3').textContent];
          }
          collegePilot();
        }else throw Error('Unexpected scene '+modal.innerText);
        tick();
      };
      window.advanceTo=(where,max=1600)=>{
        for(let i=0;i<max;i++){
          if(where())return;
          step();
        }
        throw Error('Stuck '+JSON.stringify(sixPilot.report())+' '+modal.innerText);
      };
      FarmLife.set('sixMusic','silent');
      for(const [name,first] of Object.entries({boone:'Jason',cfcc:'Jarrod',waterloo:'Ramya',elac:'Mei'})){
        FarmSixQuest.open(name);tick();
        if(role()!=='college'||mode()!=='arrival'||!modal.innerText.includes(first))throw Error(name);
      }
      if(FarmLife.get('sixFeetApart'))throw Error('Preview leaked');
      loadFixture({phase:'adventure',map:3,seen:3,atCollege:true,college:{lead:'jarrod'},split:true,
        done:[10,11,12,13,18,19,23,20,22,21,28,29,30,31,33,32,38,46],
        wins:[0,1,2,3,4,5,6,7,8,11],items:[],wear:{},falls:0});
      step();key('x');tick();
      if(mode()!=='map')throw Error('No campus map');
      if(panel().innerText.includes('Switch'))throw Error('First recording must be the lead');
      click('Controls');click('Back');
      if(mode()!=='map')throw Error('Controls skipped the map');
      click('Controls');key('Escape');tick();
      if(mode()!=='map')throw Error('Escape skipped the map');
      click('Back');key('y');tick();
      if(collegeSave().route!=='jarrod'||mode()!=='walk')throw Error('Switch before completing the lead');
      const approach=(direction,quote)=>{
        for(let i=0;i<64&&role()==='college';i++)tick();
        if(role()==='college')key(direction);
        for(let i=0;i<98&&role()==='college';i++)tick();
        sixPilot.stop();
        if(role()!=='costume'||!panel().innerText.includes(quote))throw Error('No '+quote+' at '+JSON.stringify(sixPilot.report())+' '+modal.innerText);
      };
      approach('ArrowLeft','nickel');
      click('Walk away');
      if(collegeSave().gone.length||collegeSave().clothes)throw Error('Walk away changed outfit');
      approach('ArrowRight','dime');
      click('Fight');
      if(role()!=='battle'||combat.inspect().encounter!==52)throw Error('No Change encounter');
      panel().querySelector('[data-act-six=run]').click();tick();
      if(role()!=='college'||collegeSave().gone.length)throw Error('Cannot escape');
      approach('ArrowLeft','nickel');
      click('Shirt');click('Wear');
      if(!collegeSave().clothes.jarrod.shirtColor||collegeSave().gone.join()!=='river.0')throw Error('Did not dismiss');
      advanceTo(()=>panel().dataset.band==='rest');
      if(panel().querySelectorAll('button').length)throw Error('No rest before missed cue');
      for(let i=0;i<21;i++)tick();
      if(panel().dataset.band!=='rest')throw Error('Silence was too short');
      advanceTo(()=>panel().dataset.band==='quiet');
      modal.querySelector('[data-story-back]').click();
      saveAction('Keep playing');
      if(panel().dataset.band!=='quiet')throw Error('Back made the song choice');
      click('I have a sound');
      if(played!==1||panel().dataset.band!=='tape')throw Error('Song chooser callback lost');
      advanceTo(()=>mode()==='meal');
      click('Four pieces');if(!panel().innerText.includes('Whole ones'))throw Error('Wrong order accepted');
      click('Four fried');click('Butter');
      if(!panel().innerText.includes('plain'))throw Error('Wrong toast accepted');
      key('Escape');tick();key('x');tick();
      click('Save & leave');saveAction('Keep playing');
      if(!modal.open||mode()!=='map')throw Error('Cancel leave discarded campus');
      click('Back');key('x');tick();
      if(mode()!=='map')throw Error('Cancel leave froze campus controls');
      click('Save & leave');saveAction('Save and leave');
      if(modal.open)throw Error('Still open');
      loadSave();
      if(mode()!=='walk'||collegeSave().books.jarrod.food!==1||collegeSave().gone.join()!=='river.0')throw Error('Lost order');
      advanceTo(()=>mode()==='meal');
      if(!panel().innerText.includes('Matt'))throw Error('Not resumed at toast');
    }""")
    assert not errors,errors
    result=ev("""()=>{
      advanceTo(()=>mode()==='sample',2000);
      step();
      const before=JSON.stringify(collegeSave().books.jarrod);
      click('Listen');
      if(!panel().innerText.includes('Cancel'))throw Error('Missing playback controls');
      for(let i=0;i<59;i++)tick();
      if(!panel().innerText.includes('Listen')||JSON.stringify(collegeSave().books.jarrod)!==before)
        throw Error('The preview changed the take');
      click('Listen');click('Cancel');step();
      if(collegeSave().books.jarrod.sample.length!==2)throw Error('Playback lost first note');
      advanceTo(()=>!!modal.querySelector('.six-confirm'),3000);
      saveAction('Save and leave');
      if(modal.open)throw Error('Still open after pending recording');
      if(!collegeSave().books.jarrod.ready||collegeSave().tracks.length)throw Error('Pending activity lost');
      loadSave();advanceTo(()=>mode()==='choose',3000);
      if(collegeSave().tracks.join()!=='jarrod')throw Error('Wrong first route');
      const c=modal.querySelector('.six-display canvas'),bounds=c.getBoundingClientRect();
      const tap=(column,row)=>{
        const width=Math.min(110,Math.floor((c.width-20)/3)),height=Math.min(124,Math.floor((c.height-10)/3));
        const clientX=bounds.x+(c.width/2+column*width)*bounds.width/c.width;
        const clientY=bounds.y+(c.height/2+row*height)*bounds.height/c.height;
        c.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX,clientY}));tick();
      };
      for(const [row,line] of [['ramya','jason','mei'],['yhwh',null,'luna'],['gpt','guest','jarrod']].entries()){
        for(const [column,id] of line.entries()){
          const previous=panel().dataset.selected;
          if(id!==previous)tap(column-1,row-1);
          if(panel().dataset.selected!==(id||previous))throw Error('Bad square '+id);
        }
      }
      tap(1,-1);
      click('Play as Mei');step();key('y');tick();
      if(mode()!=='choose'||panel().dataset.selected!=='mei')throw Error('Lost focus on active recording');
      tap(-1,-1);
      click('Play as Ramya');step();key('y');tick();
      if(mode()!=='choose'||!collegeSave().board)throw Error('Switch failed');
      click('Save & leave');saveAction('Save and leave');loadSave();
      if(mode()!=='choose'||panel().dataset.selected!=='ramya')throw Error('Did not reopen board');
      advanceTo(()=>mode()==='guests',13000);
      if(collegeSave().tracks.length!==7)throw Error('Guest too early');
      window.beforeGuest=structuredClone(FarmLife.get('sixFeetApart'));
      advanceTo(()=>mode()==='choose'&&panel().dataset.selected==='nameless',3000);
      if(collegeSave().guest!=='kite')throw Error('Guest not kept');
      step();
      for(let i=0;i<280&&role()==='record';i++)tick();
      const s=FarmLife.get('sixFeetApart');
      return {years,fights,meals,maps:s.map,tracks:s.college.tracks,recordings,atCollege:s.atCollege};
    }""")
    assert not errors,errors
    assert result['maps']==4 and not result['atCollege'],result
    assert sorted(result['tracks'])==['gpt','jarrod','jason','kite','luna','mei','ramya','yhwh'],result
    assert result['recordings']==result['tracks'],result
    assert result['years']['mei']['2015']==[20,'UC Santa Barbara'],result
    assert sorted(result['meals'])==[2005,2005,2013,2015,2019,2023],result
    assert sorted({id for id,n in result['fights']})==['jarrod','jason','kite','mei','ramya'],result
    ev("""()=>{
      const {recordedAll,core,guests:available}=FarmSixCollegeGrid;
      if(recordedAll()||recordedAll({tracks:core}))throw Error('Missing guest accepted');
      for(const guest of available){
        const tracks=[...core,guest];
        if(!recordedAll({tracks,guest})||recordedAll({tracks,guest:'unknown'}))throw Error('Wrong eighth');
        for(const missing of tracks){
          const incomplete=tracks.filter(id=>id!==missing);
          incomplete.push(incomplete[0]);
          if(recordedAll({tracks:incomplete,guest}))throw Error('Duplicate counted for '+missing);
        }
      }
      const start=structuredClone(beforeGuest);
      start.college.tracks=start.college.tracks.filter(id=>id!=='yhwh');
      // Rewind Yahweh's whole route, not just its recorded marker. A
      // completed book legitimately resumes at its final recording.
      delete start.college.books.yhwh;
      if(start.college.tracks.length!==6||FarmSixCollegeGrid.recordedAll(start.college))
        throw Error('Invalid unrecorded Yahweh fixture');
      unlock=false;loadFixture(start);
      // The required college grid is a self-contained story exception;
      // the external church/overworld identity remains locked.
      if(panel().dataset.selected!=='yhwh'||!modal.innerText.includes('YHWH'))throw Error('Missing Yahweh on college board');
      const yhwh=panel().querySelector('[data-route=yhwh]');
      if(!yhwh||yhwh.disabled)throw Error('Church prerequisite blocks the college story');
      yhwh.click();tick();
      if(mode()!=='void-arrival'||collegeSave().route!=='yhwh'||unlock!==false||
         collegeSave().books.yhwh.term!==0||collegeSave().books.yhwh.at!==0||
         collegeSave().tracks.includes('yhwh'))
        throw Error('No temporary first-year Yahweh college route');
      click('Find the clock');
      if(mode()!=='void-walk'||unlock!==false)throw Error('Yahweh cannot walk without church unlock');
      const guests=FarmSixCollegeGrid.guests;
      if(guests.length<26||new Set(guests).size!==guests.length)throw Error('Incomplete roster');
      for(const id of FarmPeople.ids)if(core.includes(id)===guests.includes(id))throw Error('Wrong chapter '+id);
      // The guest selection fixture must be a fresh eighth slot, not
      // a cloned completed route with its recording marker removed.
      const empty=beforeGuest.college;
      if(empty.guest||empty.tracks.length!==7||guests.some(id=>Object.hasOwn(empty.books,id)))
        throw Error('Guest fixture already has an eighth route');
      window.guestRun=id=>{
        const {guests}=FarmSixCollegeGrid;
        loadFixture(structuredClone(beforeGuest));step();
        for(let i=0;i<guests.indexOf(id);i++){key('ArrowRight');tick();}
        if(mode()!=='guests'||panel().dataset.selected!==id)throw Error('Guest selection '+id);
        key('Enter');tick();
        if(collegeSave().route!==id||collegeSave().guest!==id)throw Error('Wrong guest '+id);
        step();key('y');tick();
        if(mode()!=='choose'||panel().dataset.selected!==id)throw Error('Guest changed after switch');
        advanceTo(()=>mode()==='choose'&&panel().dataset.selected==='nameless',3300);
        if(collegeSave().tracks.at(-1)!==id||recordings.at(-1)!==id)throw Error('Missing note '+id);
      };
    }""")
    # Give the browser a chance to present and discard each guest's frames.
    for guest in ev("FarmSixCollegeGrid.guests.slice(1)"):
        ev("id=>guestRun(id)", guest)
    assert not errors,errors
    ev("""()=>{
      FarmSixQuest.open('center');tick();
      const draw=FarmSixArt.draw,voices=new Set();
      FarmSixArt.draw=(ctx,id,...rest)=>{voices.add(id);draw(ctx,id,...rest);};
      step();
      if(role()!=='record')throw Error('The eight tracks did not play together');
      for(let i=0;i<125;i++)tick();
      FarmSixArt.draw=draw;
      for(const id of ['jarrod','jason','ramya','mei','luna','gpt','yhwh','judy'])
        if(!voices.has(id))throw Error('Missing from the tape: '+id);
    }""")
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS college routes, campus meals, transfer, solo combat and reload')

