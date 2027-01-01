"""Reload the real story during the final turn, interrupted calls and ending."""
from pathlib import Path
import os
import runpy

from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
local=runpy.run_path(str(Path(__file__).with_name('local-assets.py')))['local_assets']


def check_summon_save(p):
    # Replay from the first manual save in this same playthrough. Keep the
    # real mobile layout, event routing, party, battle clock and renderer.
    ev=p.evaluate
    ev("""()=>{
      const first=files().find(f=>f.kind==='manual'&&f.state.nameless?.finale?.turn===0);
      loadStory(first.id);
      window.roundOfCombat=key=>{
        const turn=game.inspect().turn;
        pick('[data-final="'+key+'"]');
        for(let i=0;i<32&&game.inspect().stage==='action';i++){
          modal.querySelector('[data-skip-invocation]')?.click();
          tick();
        }
        if(game.inspect().stage!=='choice'||game.inspect().turn!==turn+1)
          throw Error('Unfinished turn '+turn);
      };
      window.gauges=()=>[...modal.querySelectorAll('.sb-team [data-atb]')].map(b=>
        [b.dataset.atb,b.getAttribute('aria-valuenow'),b.firstChild.style.width]);
    }""")
    # Let both reinforcements stay on screen by taking the chains hit.
    for _ in range(8):
        ev("roundOfCombat(game.inspect().threat.key==='chains'?'strike':'brace')")
    before=ev("game.inspect()")
    assert before['adds']['bailiff'] and before['adds']['typesetter'] and not before['adds']['gurion']
    bars=ev("gauges()")
    assert len(bars)==7 and bars[0][1]=='100'
    assert all(width==value+'%' for _,value,width in bars)
    # The compact HUD must fit without covering any of the battle commands.
    viewport=p.viewport_size
    for width,height in ((320,568),(568,320)):
        p.set_viewport_size({"width":width,"height":height})
        ev("tick(2)")
        for key in ("typesetter","bailiff","boss"):
            button=p.locator('[data-foe="'+key+'"]')
            assert button.evaluate("""b=>{
                const r=b.getBoundingClientRect(),s=b.querySelector('span');
                return r.height>=44 && s.scrollWidth<=s.clientWidth &&
                    r.right<=innerWidth && b.contains(document.elementFromPoint(r.right-4,r.top+20));
            }"""), (width,key)
            button.tap()
            assert button.get_attribute("aria-pressed")=="true"
            assert ev("game.inspect().target")==key and ev("gauges()")==bars
            assert ev("game.inspect().turn")==before['turn']
    p.set_viewport_size(viewport)
    p.wait_for_function("innerHeight>innerWidth",polling=50)
    ev("tick(3)")
    # Browser touch events exercise CSS, the cinematic overlay, the world
    # coordinate conversion and camera drag suppression. Never call game.tap.
    for fraction,target in ((.135,'bailiff'),(.865,'typesetter')):
        x,y=ev("""f=>{
          const c=modal.querySelector('.six-display canvas:not(.six-cinema)');
          const r=c.getBoundingClientRect();
          return [r.left+r.width*f,r.top+r.height*.78];
        }""",fraction)
        p.touchscreen.tap(x,y)
        assert ev("game.inspect().target")==target
        assert ev("game.inspect().turn")==before['turn'] and ev("gauges()")==bars
        ev("roundTrip()")
        assert ev("game.inspect().target")==target and ev("gauges()")==bars
        assert p.locator('.sf-foes [aria-pressed=true]').get_attribute('data-foe')==target
    ev("roundOfCombat('strike')")
    after=ev("game.inspect()")
    assert after['enemy']==before['enemy'] and after['adds']['bailiff']==before['adds']['bailiff']
    assert 0<after['adds']['typesetter']<before['adds']['typesetter']
    assert p.locator('[data-foe=typesetter] b').inner_text()==str(after['adds']['typesetter'])
    for _ in range(2):
        ev("roundOfCombat('brace')")
    start=ev("game.inspect()")
    assert start['threat']['key']=='samson'
    ev("""()=>{
      window.citiesSeen=new Set();
      const canvas=modal.querySelector('.six-cinema');
      const ctx=canvas.getContext('2d'),draw=ctx.fillText.bind(ctx);
      ctx.fillText=(label,...args)=>{
        if(['BEIJING','HYDERABAD','SANTA BARBARA','AUSTIN, TX'].includes(label))citiesSeen.add(label);
        return draw(label,...args);
      };
      pick('[data-final=strike]');
    }""")
    # No skips. Stop just after impact, before the cinematic returns control.
    for _ in range(25):
        ev("tick(8)")
        if ev("game.inspect().hp")<start['hp']:
            break
    assert ev("[...citiesSeen]")==['BEIJING','HYDERABAD','SANTA BARBARA','AUSTIN, TX']
    impact=ev("game.inspect()")
    assert impact['stage']=='action' and impact['hp']<start['hp']
    assert [h['hp'] for h in impact['heroes']]==[h['hp']-h['hp']*3//4 for h in start['heroes']]
    ev("roundTrip()")
    assert ev("game.inspect()")==start
    ev("roundOfCombat('strike')")
    result=ev("game.inspect()")
    assert result['hp']==impact['hp'] and result['enemy']==impact['enemy']
    assert result['turn']==start['turn']+1 and result['target']=='boss' and not any(result['adds'].values())
    assert not p.locator('[data-foe]').count()
    assert ev("gauges()[0][1]")=='100'
    print('PASS phone taps, target and turn gauges across saves, four cities, interrupted impact and single replay')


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
            p.request_gc()
            finished=ev("""()=>{
              for(let i=0;i<10;i++){
                const s=game.inspect();
                if(s.stage==='lost')throw Error('Fight lost');
                if(s.stage==='celebration'){
                  roundTrip();
                  if(game.inspect().stage!=='won')throw Error('Replayed final turn');
                  if(!modal.innerText.includes('The End')||!modal.innerText.includes('Put the sticker on')||
                      modal.querySelector('.six-cinema'))throw Error('Missing or covered end card');
                  const won=files().find(f=>f.state.nameless?.finale?.stage==='won');
                  pick('[data-final=finish]');tick(3);
                  const state=files()[0].state;
                  if(!state.ended||!state.nameless.completed||state.nameless.finale||ending()==='home')
                    throw Error('Sticker did not go directly to credits');
                  loadStory(won.id);
                  pick('[data-final=epilogue]');tick(3);
                  if(ending()!=='home'||files()[0].state.nameless.finale)throw Error('Stale battle after victory');
                  return true;
                }
                const key=s.stage==='choice'?(s.played?'octet':s.fee?'fee':s.coins<120?'coins':'') : s.stage;
                if(key&&!['action','giftTalk','gift'].includes(key)&&!checked.has(key)){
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
        assert {'offer','copy','loop','reply','octet','fee','coins','memory'}<=set(ev('[...checked]')),ev('[...checked]')
        ev("""()=>{
          const auto=files().filter(f=>f.kind==='auto'&&f.state.nameless.finale);
          if(auto.length!==7)throw Error('Unexpected auto count '+auto.length);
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
        check_summon_save(p)
        assert not errors,errors
        p.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS real mid-turn save/load, three calls, coins, fees, ensemble, ending and old files')
