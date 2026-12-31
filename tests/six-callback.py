"""Carry a chosen trial move into the final call and keep quick lines readable."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
local=runpy.run_path(str(Path(__file__).with_name('local-assets.py')))['local_assets']


def run(browser):
    with local(browser, day) as offline:
        p,errors=day['household'](offline,14,15,vacation=True)
        ev=p.evaluate
        ev("""()=>{
            FarmLife.set('sixMusic','silent');
            const start=FarmSixFinal.start,calls=new Map();
            let ms=performance.now(),id=0;
            window.effects=[];
            window.requestAnimationFrame=cb=>{calls.set(++id,cb);return id;};
            window.cancelAnimationFrame=n=>calls.delete(n);
            window.advanceClock=(n=1)=>{
              while(n--){ms+=200;for(const [key,f] of [...calls])if(calls.delete(key))f(ms);}
            };
            window.pick=q=>modal.querySelector(q).click();
            window.play=k=>pick('[data-final="'+k+'"]');
            FarmSixFinal.start=args=>window.battle=start({...args,riff:[window.moveCode],
              fx:key=>effects.push(key)});
            window.enter=id=>{FarmSixQuest.open(id);advanceClock(2);};
            window.recent=()=>{
              pick('[aria-label="Replay a scene"]');
              const result=[...modal.querySelectorAll('.six-recent p')].map(p=>p.textContent);
              handleBack();
              return result;
            };
            for(const [m,n,again] of [[52,'stepped forward','Step'],[55,'ducked','Duck'],[57,'jumped','Jump'],
                                        [59,'backed up','Back up'],[62,'waited','Wait'],[null,'stepped forward','Step']]){
              window.moveCode=m;enter('playback');play('listen');
              if(!modal.innerText.includes('First you '+n+'.')||
                 !modal.innerText.includes(again+' again'))throw Error('Wrong trial move '+n);
              play('answer-0');
              if(effects.at(-1)!=='click')throw Error('Expected a repetition');
              play('retry');play('answer-1');
              if(effects.at(-1)!=='step')throw Error('Missing answer cue');
              play('back');
              const lines=recent();
              if(!lines.some(s=>s.includes('Who’s that sitting next to him?'))||!lines[0].includes('There you are.'))
                throw Error('No call in history '+JSON.stringify(lines));
            }
            enter('netanyahu');
        }""")
        p.locator('[data-final=brace]').focus()
        p.keyboard.press('Enter')
        ev("advanceClock(6)")
        assert ev("battle.inspect().last==='brace'")
        ev("advanceClock(6)")
        assert ev("battle.inspect().turn===1")
        p.locator('[data-final=strike]').focus()
        p.keyboard.press('Enter')
        ev("advanceClock(55)")
        lines=ev('recent()')
        assert len([s for s in lines if 'shadow just hit me' in s])==1,lines
        assert len([s for s in lines if 'controller' in s])==1,lines
        p.locator('[aria-label="Replay a scene"]').focus()
        p.keyboard.press('Enter')
        assert p.locator('.six-replay').is_visible()
        assert ev("battle.inspect().turn===2")
        ev("handleBack();enter('octet');advanceClock(21)")
        assert sum('how many of us?' in s for s in ev('recent()'))==1
        assert not errors,errors
        p.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS five trial moves, missing move fallback, keyboard focus and exact-once fight dialogue')
