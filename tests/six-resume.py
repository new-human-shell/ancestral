"""Reload the real story during the final turn, interrupted calls and ending."""
from pathlib import Path
import os
import runpy

from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
local=runpy.run_path(str(Path(__file__).with_name('local-assets.py')))['local_assets']


def run(browser):
    with local(browser,day) as offline:
        p,errors=day['household'](offline,14,15,vacation=True)
        ev=p.evaluate
        ev(Path(__file__).with_name('six-final-driver.js').read_text())
        ev("""()=>{
          FarmLife.set('sixMusic','silent');
          FarmSixProgress.setPreference(true);
          const calls=new Map(),start=FarmSixFinal.start;
          let i=0,ms=performance.now();
          window.requestAnimationFrame=f=>{calls.set(++i,f);return i};
          window.cancelAnimationFrame=n=>calls.delete(n);
          window.tick=(count=1)=>{
            while(count--){
              ms+=170;
              for(const [n,f] of [...calls])if(calls.delete(n))f(ms);
            }
          };
          window.pick=q=>{
            const b=modal.querySelector(q);
            if(!b||b.disabled)throw Error('Missing '+q+' in '+modal.innerText);
            b.click();
          };
          window.files=()=>FarmSixProgress.entries();
          window.loadStory=id=>{FarmSixQuest.open({intent:'load',id});tick(3)};
          FarmSixFinal.start=args=>window.game=start(args);
          const seed={phase:'adventure',map:5,seen:5,done:[50,51,52],wins:[],items:[],wear:{},falls:0,
              atNameless:true,reunion:true,riff:[57,55,59,52],
              nameless:{step:4,intro:true,xy:[305,68],lead:'mei'},
              college:{completed:true,guest:'judy',tracks:['jason','ramya','mei','luna','gpt','yhwh','jarrod','judy']}};
          const file=FarmSixProgress.write(seed,'manual',null);
          loadStory(file.id);
          window.ending=()=>modal.querySelector('.six-controls').dataset.ending;
          if(ending()!=='walk')throw Error('Old save skipped the bridge');
          document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
          for(let n=0;n<110&&!window.game;n++){
            pick('.six-controls button');tick(1);
          }
          if(!window.game||game.inspect().lead!=='mei')throw Error('Lost selected lead');
          window.roundTrip=()=>{
            const before=JSON.stringify(game.snapshot());
            pick('[aria-label="Story saves"]');
            if(game.inspect().stage==='action'&&!modal.innerText.includes('start of this turn'))
              throw Error('Missing turn warning');
            pick('[data-manual-save]');
            const file=files().find(f=>f.kind==='manual'&&f.state.nameless.finale);
            if(JSON.stringify(file.state.nameless.finale)!==before)throw Error('Changed in save');
            pick('[data-save-id="'+file.id+'"]');pick('.six-confirm [data-accept]');tick(3);
            if(ending()!=='fight'||JSON.stringify(game.snapshot())!==before)
              throw Error('Restore lost '+before+' in '+modal.innerText);
          };
          const original=JSON.stringify(game.inspect());
          pick('[data-final=strike]');tick(3);roundTrip();
          if(original!==JSON.stringify(game.inspect()))throw Error('Interrupted '+original+' became '+JSON.stringify(game.inspect()));
          window.checked=new Set();
        }""")
        # Yield between cuts so Chromium can discard intermediate canvas frames.
        for _ in range(55):
            finished=ev("""()=>{
              for(let i=0;i<10;i++){
                const s=game.inspect();
                if(s.stage==='lost')throw Error('Fight lost');
                if(s.stage==='fade'){
                  roundTrip();
                  if(game.inspect().stage!=='won')throw Error('Replayed final turn');
                  pick('[data-final=finish]');tick(3);
                  if(ending()!=='home'||files()[0].state.nameless.finale)throw Error('Stale battle after victory');
                  return true;
                }
                const key=s.stage==='choice'?(s.played?'octet':s.fee?'fee':s.coins<120?'coins':'') : s.stage;
                if(key&&key!=='action'&&!checked.has(key)){
                  checked.add(key);roundTrip();
                  if(JSON.stringify(game.inspect())!==JSON.stringify(s))throw Error('Different '+key);
                }
                if(s.stage==='copy'&&s.missing==='jarrod'&&!checked.has('loop'))pick('[data-final=answer-0]');
                // The pilot may otherwise block Maxwell's invoice or destroy him first.
                else if(s.stage==='choice'&&!checked.has('fee')&&s.adds.typesetter&&s.threat.key==='academic')
                  pick('[data-final=strike]');
                else sixFinalPilot();
                tick(3);
              }
              return false;
            }""")
            if finished:
                break
        assert finished
        assert {'offer','copy','loop','reply','octet','fee','coins'}<=set(ev('[...checked]')),ev('[...checked]')
        ev("""()=>{
          const auto=files().filter(f=>f.kind==='auto'&&f.state.nameless.finale);
          if(auto.length!==6)throw Error('Unexpected auto count '+auto.length);
          const playback=auto.find(f=>f.state.nameless.finale.stage==='offer');
          FarmSixProgress.setPreference(false);
          loadStory(playback.id);tick(3);
          if(game.inspect().phase!==2||game.inspect().stage!=='offer')throw Error('No second act');
          const damaged=playback.state;
          damaged.nameless.finale.enemy=null;
          const fallback=FarmSixProgress.write(damaged,'manual',null);
          loadStory(fallback.id);
          if(ending()!=='walk')throw Error('Invalid data must fall back to the bridge');
        }""")
        assert not errors,errors
        p.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS real mid-turn save/load, three calls, coins, fees, ensemble, ending and old files')
