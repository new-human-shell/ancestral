"""Cross the backstage lift from both sides and follow the tape up to the cloud."""
from pathlib import Path
import os
import runpy

from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p, errors = day['household'](browser, vacation=True)
    p.context.set_offline(True)
    p.evaluate("""() => {
      if(modal.open)closeModal();
      showModal('Backstage','six','<section class="six-game" data-six="backstage">'+
        '<header class="six-head">Roland Grise</header>'+
        '<div class="six-display"><canvas width="352" height="216"></canvas></div>'+
        '<div class="six-controls"></div></section>',()=>{});
      const controls=modal.querySelector('.six-controls'),d=modal.querySelector('canvas').getContext('2d');
      const button=(host,label,fn,cls='')=>{
        const b=document.createElement('button');b.textContent=label;b.onclick=fn;b.className=cls;
        host.append(b);return b;
      };
      FarmSixArt.useCast(FarmSixRoomCast.create());
      let t=0,run=null;
      window.events=[];
      window.stepTime=(n=1,play=true)=>{
        for(let i=0;i<n;i++)run.draw(d,t+=.1,play);
      };
      window.clickBack=k=>{
        const b=modal.querySelector('[data-back="'+k+'"]');
        if(!b||b.disabled)throw Error('No '+k+' in '+modal.innerText);
        b.click();stepTime();
      };
      window.drain=()=>{
        for(let i=0;i<72&&controls.hasAttribute('data-back-busy');i++)stepTime();
        if(controls.hasAttribute('data-back-busy'))throw Error('Stuck in '+modal.innerText);
      };
      window.launch=state=>{
        run?.stop();controls.replaceChildren();window.backstageState=state;
        run=FarmSixBackstage.start({
          d,controls,button,fx:()=>{},state,riff:[57,62,55,52],score:{cue:()=>{}},
          save(){window.saved=JSON.stringify(state);},
          fight(id,win){controls.replaceChildren();events.push(id);win();},
          done:()=>events.push('won'),leave:()=>events.push('back')
        });
        window.backstageGame=run;stepTime();
      };
      window.advance=until=>{
        for(let i=0;i<128;i++){
          drain();
          if(until())return;
          clickBack('hint');
          const btn=controls.querySelector('[data-back-suggested]');
          if(!btn)throw Error(JSON.stringify(backstageState)+' '+modal.innerText);
          btn.click();stepTime();
        }
        throw Error('No way out of '+modal.innerText);
      };
    }""")
    for side in ['leftDoor', 'rightDoor']:
        p.evaluate("""side=>{
          events.length=0;
          launch({});clickBack(side);drain();
        }""", side)
        if side == 'leftDoor':
            p.evaluate("""()=>{
              clickBack('left');drain();clickBack('undo');
              if(backstageState.pos!==26)throw Error('Undo lost the entrance');
              advance(()=>backstageState.parked);clickBack('case');
              if(!backstageState.bonus)throw Error('Missing crew pass');
              clickBack('stairs');clickBack('pull0');clickBack('back');
              launch(JSON.parse(saved));
              if(backstageState.heights[0]!==1)throw Error('Unwound the lift');
            }""")
        p.evaluate("""()=>{
          advance(()=>backstageState.room==='bridge');
          clickBack('right');drain();clickBack('up');drain();clickBack('right');drain();
          clickBack('right');drain();
          if(backstageState.pos!==18||backstageState.caught!==1)throw Error('Missed lamp');
          advance(()=>backstageState.room==='deck');
          clickBack('stop');
          if(backstageState.leader!==0)throw Error('Bad brake succeeded');
          advance(()=>backstageState.completed);
        }""")
        result = p.evaluate("({events,state:backstageState})")
        assert result['state']['loft'] and result['state']['pit']
        assert result['events'] == ([30, 4, 'back', 29, 3, 15, 31, 'won'] if side == 'leftDoor'
                                    else [29, 3, 30, 15, 31, 'won']), result
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS backstage, both routes, optional crew pass, saves and timing assist')
