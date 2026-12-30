"""Drive all four college routes with the shared phone controls and saved game."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p,errors=day['household'](browser,14,15,vacation=True)
    ev=p.evaluate
    for script in ['six-path-driver.js','six-college-driver.js']:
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
      window.fights=[];window.meals=[];window.years={};window.changes=[];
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
      FarmLife.set('sixFeetApart',{phase:'adventure',map:3,seen:3,atCollege:true,college:{lead:'jarrod'},split:true,
        done:[10,11,12,13,18,19,23,20,22,21,28,29,30,31,33,32,38,46],
        wins:[0,1,2,3,4,5,6,7,8,11],items:[],wear:{},falls:0});
      FarmSixQuest.open(false);tick();
      step();step();key('x');tick();
      if(mode()!=='map')throw Error('No campus map');
      click('Back');key('y');tick();click('Mei');step();
      key('y');tick();click('Jarrod');
      if(collegeSave().route!=='jarrod'||mode()!=='walk')throw Error('Switch failed');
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
      advanceTo(()=>mode()==='meal');
      click('Four pieces');if(!panel().innerText.includes('Whole ones'))throw Error('Wrong order accepted');
      click('Four fried');click('Butter');
      if(!panel().innerText.includes('plain'))throw Error('Wrong toast accepted');
      key('Escape');tick();key('x');tick();
      click('Save & leave');
      if(modal.open)throw Error('Still open');
      FarmSixQuest.open(false);tick();
      if(mode()!=='walk'||collegeSave().books.jarrod.food!==1||collegeSave().gone.join()!=='river.0')throw Error('Lost order');
      advanceTo(()=>mode()==='meal');
      if(!panel().innerText.includes('Matt'))throw Error('Not resumed at toast');
    }""")
    assert not errors,errors
    result=ev("""()=>{
      advanceTo(()=>collegeSave().completed,8000);
      for(let i=0;i<280&&role()==='record';i++)tick();
      const s=FarmLife.get('sixFeetApart');
      return {years,fights,meals,maps:s.map,tracks:s.college.tracks,atCollege:s.atCollege};
    }""")
    assert not errors,errors
    assert result['maps']==4 and not result['atCollege'],result
    assert sorted(result['tracks'])==['jarrod','jason','mei','ramya'],result
    assert result['years']['mei']['2015']==[20,'UC Santa Barbara'],result
    assert sorted(result['meals'])==[2005,2005,2013,2015,2019],result
    assert sorted({id for id,n in result['fights']})==sorted(result['tracks']),result
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS college routes, campus meals, transfer, solo combat and reload')
