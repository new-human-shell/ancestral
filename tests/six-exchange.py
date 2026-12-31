"""Carry a call through the old exchanges. No timers inside the switchboard."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

farm = runpy.run_path(str(Path(__file__).with_name("farm-day.py")))


def setup(p):
    p.context.set_offline(True)
    p.evaluate("""() => {
      if(modal.open)closeModal();
      showModal('The exchange','six','<div class="six-game" data-screen data-six="exchange"><div class="six-head">Hoggard · The exchange</div><div class="six-display"><canvas width="352" height="216"></canvas></div><div class="six-controls"></div></div>',()=>{});
      const controls=modal.querySelector('.six-controls'),d=modal.querySelector('canvas').getContext('2d');
      const button=(host,label,fn,cls='')=>{
        const el=document.createElement('button');el.textContent=label;
        el.className=cls;el.onclick=fn;host.append(el);return el;
      };
      let now=0;
      window.frame=(dt=0,play=true)=>{
        d.save();d.translate(0,(d.canvas.height-216)/2);
        exchange.draw(d,now+=dt,play);d.restore();
      };
      window.resizeExchange=()=>{
        const canvas=d.canvas,r=canvas.getBoundingClientRect();
        canvas.height=Math.max(216,4*Math.round(88*r.height/r.width));
        frame();
      };
      window.exchangeChoice=id=>controls.querySelector('[data-exchange="'+id+'"]');
      window.pickExchange=(id,dt=1)=>{
        const el=exchangeChoice(id);if(!el||el.disabled)throw Error(id+' / '+modal.innerText);
        el.click();frame(dt);
      };
      window.events=[];window.fights=[];window.songs=[];window.notes=[];
      window.beginCall=(blob={})=>{
        if(window.exchange)exchange.stop();
        window.callState=blob;
        window.exchange=FarmSixExchange.start({
          d,button,controls,score:{cue:m=>songs.push(m)},riff:[62,55,52,59],
          fx:(key,n)=>{if(key==='note')notes.push(n);},
          state:blob,save:()=>window.saved=structuredClone(blob),
          fight:(n,won)=>{fights.push(n);window.winCall=won;},
          done:()=>events.push('done'),leave:()=>events.push('leave')
        });
        resizeExchange();
      };
      window.proceed=()=>{
        if(callState.pending){winCall();frame();return;}
        const b=controls.querySelector('[data-exchange-next]')||exchangeChoice('hint');
        if(!b||b.disabled)throw Error('No legal hint in '+modal.innerText);
        b.click();frame(.4);
      };
      window.checkButtons=()=>{
        const r=controls.getBoundingClientRect();
        for(const b of controls.querySelectorAll('button:not([hidden])')){
          const q=b.getBoundingClientRect();
          if(q.width<42||q.height<42||b.scrollWidth>b.clientWidth||q.top<r.top-1||q.bottom>r.bottom+1)
            throw Error('Bad control '+b.innerText+' '+JSON.stringify([q,r]));
        }
      };
      beginCall();
    }""")


def run(browser):
    p, errors = farm["household"](browser, vacation=True)
    setup(p)
    for width, height in [(320, 568), (412, 915), (568, 320), (844, 390)]:
        p.set_viewport_size({"width": width, "height": height})
        p.evaluate("""() => {
            beginCall();checkButtons();
            for(const key of ['start','seed','hint','hint','menu','guide','back']){
                pickExchange(key);checkButtons();
            }
        }""")
    p.evaluate("""() => {
        beginCall();pickExchange('start');
        exchange.tap(176,137);frame(1);
        if(callState.route.join()!=='3')throw Error('Missed tap '+callState.route);
        exchange.input('down');
        exchange.input('left');exchange.input('ok');frame(1);
        if(callState.route.join()!=='2')throw Error('Pad moved to wrong jack');
        pickExchange('seed');pickExchange('jack-E');
        if(callState.route.join()!=='2,11')throw Error('Two-jack vine');
        const before=JSON.stringify(callState);
        frame(3600,false);frame(.2);
        if(before!==JSON.stringify(callState))throw Error('Pause displaced a plug');
        pickExchange('menu');pickExchange('leave');
        exchange.input('ok');beginCall(saved);
        if(JSON.stringify(callState)!==before||events.join()!=='leave')throw Error('Failed save');
        pickExchange('menu');pickExchange('retry');
        if(callState.route.length)throw Error('Did not rewind');
        pickExchange('undo');
        if(JSON.stringify(callState)!==before)throw Error('Could not undo retry');
        pickExchange('menu');pickExchange('guide');exchange.input('back');
        if(exchangeChoice('leave').textContent!=='Return to school')throw Error('Lost the menu');
        pickExchange('retry');
        notes.length=0;
        let resumed=false;
        for(let i=0;i<150&&!events.includes('done');i++){
            if(callState.pending&&!resumed){
                resumed=true;beginCall(saved);
                if(callState.pending!==35)throw Error('Skipped the interception');
            }
            if(!callState.pending)checkButtons();
            if(exchangeChoice('connect')){
                if(!exchange.input('back')||events.join()!=='leave,leave')throw Error('Could not leave the connected line');
                beginCall(saved);
                if(!exchangeChoice('connect'))throw Error('Lost the call when leaving');
            }
            proceed();
        }
        winCall();exchange.input('ok');frame(10);
        if(events.join()!=='leave,leave,done'||!callState.bonus||callState.route.length!==72)
            throw Error(JSON.stringify([events,callState]));
        if(fights.join()!=='35,35,36,37')throw Error('Encounters '+fights);
        if(notes.slice(0,4).join()!=='62,55,52,59')throw Error('Keypad '+notes);
        if(!songs.includes('archive')||!songs.includes('distance'))throw Error('Missing cue');
    }""")
    assert not errors, errors
    p.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS exchange, touch, 72 patch rows, three squads, seed bridges, four-note bonus and recovery')
