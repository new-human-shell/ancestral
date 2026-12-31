"""Play the final eight takes from rehearsal, then earn them in Playback."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
local = runpy.run_path(str(Path(__file__).with_name('local-assets.py')))['local_assets']


def run(browser):
    with local(browser, day) as offline:
        p, errors = day['household'](offline, 14, 15, vacation=True)
        p.evaluate(Path(__file__).with_name('six-final-driver.js').read_text())
        p.evaluate("""()=>{
          FarmLife.set('sixMusic','silent');
          const before=JSON.stringify(FarmSixProgress.entries());
          const calls=new Map(),start=FarmSixFinal.start,events=[];
          let n=0,t=performance.now(),game;
          window.requestAnimationFrame=f=>{calls.set(++n,f);return n;};
          window.cancelAnimationFrame=i=>calls.delete(i);
          function tick(steps=1){
            while(steps--){
              t+=50;
              for(const [i,f] of [...calls])if(calls.delete(i))f(t);
            }
          }
          const tap=k=>modal.querySelector('[data-final="'+k+'"]:enabled').click();
          const skip=()=>modal.querySelector('[data-skip-invocation]').click();
          const state=()=>game.inspect();
          const book={rung:[2,0,1],coda:1};
          if(FarmSixCollege.finalNote('luna',book)[1]!==64)throw Error('Lost custom coda');
          for(const [id] of FarmSixCollege.sleeves){
            const [key,pitch]=FarmSixCollege.finalNote(id);
            if(!key||!Number.isFinite(pitch))throw Error('Missing note for '+id);
          }
          FarmSixFinal.start=args=>game=start({...args,recordingBooks:{luna:book},fx:(...e)=>events.push(e)});
          FarmSixQuest.open('octet');tick(3);tick(84);
          const notes=events.filter(([type])=>type.startsWith('jam-')||type==='note');
          if(notes.length!==8||notes[3][1]!==64||events.filter(e=>e[0]==='octet-hit').length!==1)
            throw Error('Wrong score '+JSON.stringify(events));
          if(state().stage!=='preview'||state().enemy!==855)throw Error('Test did damage');
          tap('again');tick(4);skip();tick();
          if(state().stage!=='preview')throw Error('Replay stuck');
          tap('battle');tick();
          if(state().stage!=='choice')throw Error('Did not enter fight');
          FarmSixQuest.open('playback');tick(3);
          for(let i=0;i<500;i++){
            if(state().stage==='choice'&&state().saved===3&&state().bond>=3)break;
            if(state().saved<3&&modal.querySelector('[data-octet]'))throw Error('Available too early');
            sixFinalPilot();tick(7);
          }
          const prior=state();
          if(!modal.querySelector('[data-octet]:enabled'))throw Error('Never unlocked');
          tap('double');tick(4);skip();tick(3);
          const after=state();
          if(!after.played||prior.bond-after.bond!==3||prior.enemy-after.enemy!==180)
            throw Error('Cost or damage');
          if(!modal.querySelector('[data-skip-invocation]')||after.stage!=='action')
            throw Error('Skip crossed into next attack');
          skip();tick(2);
          if(!modal.querySelector('[data-final=double]')||modal.querySelector('[data-octet]'))
            throw Error('Did not restore Double');
          if(before!==JSON.stringify(FarmSixProgress.entries()))throw Error('Modified a save');
        }""")
        assert not errors, errors
        p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS all eight takes, chosen coda, one use, replay and save isolation')
