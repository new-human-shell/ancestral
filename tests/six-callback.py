"""Carry a chosen riff into the final call and keep quick lines readable."""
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
            window.notes=[];
            window.requestAnimationFrame=cb=>{calls.set(++id,cb);return id;};
            window.cancelAnimationFrame=n=>calls.delete(n);
            window.advanceClock=(n=1)=>{
              while(n--){ms+=200;for(const [key,f] of [...calls])if(calls.delete(key))f(ms);}
            };
            window.pick=q=>modal.querySelector(q).click();
            window.play=k=>pick('[data-final="'+k+'"]');
            FarmSixFinal.start=args=>window.battle=start({...args,riff:[window.pitch],
              fx:(key,note)=>{if(key==='note')notes.push(note);}});
            window.enter=id=>{FarmSixQuest.open(id);advanceClock(2);};
            window.recent=()=>{
              pick('[aria-label="Replay a scene"]');
              const result=[...modal.querySelectorAll('.six-recent p')].map(p=>p.textContent);
              handleBack();
              return result;
            };
            for(const [m,n] of [[52,'E'],[55,'G'],[57,'A'],[59,'B'],[62,'D'],[null,'E']]){
              window.pitch=m;enter('playback');play('listen');
              if(!modal.innerText.includes('It starts on '+n+'.')||
                 !modal.innerText.includes('Play the first '+n))throw Error('Wrong note '+n);
              play('answer-0');
              if(notes.at(-1)!==(m||52))throw Error('Wrong playback pitch '+m);
              play('retry');play('answer-1');
              if(notes.at(-1)!==53)throw Error('Lost the wrong note');
              play('back');
              const lines=recent();
              if(!lines.some(s=>s.includes('twenty years'))||!lines[0].includes('There you are.'))
                throw Error('No call in history '+JSON.stringify(lines));
            }
            enter('netanyahu');
        }""")
        p.locator('[data-final=brace]').focus()
        p.keyboard.press('Enter')
        ev("advanceClock(6)")
        assert ev("battle.inspect().last==='brace'")
        ev("advanceClock(55)")
        lines=ev('recent()')
        assert len([s for s in lines if 'shadow just hit me' in s])==1,lines
        assert len([s for s in lines if 'controller' in s])==1,lines
        p.locator('[aria-label="Replay a scene"]').focus()
        p.keyboard.press('Enter')
        assert p.locator('.six-replay').is_visible()
        assert ev("battle.inspect().turn===1")
        ev("handleBack();enter('octet');advanceClock(21)")
        assert sum('what key?' in s for s in ev('recent()'))==1
        assert not errors,errors
        p.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS five riff notes, missing riff fallback, keyboard focus and exact-once fight dialogue')
