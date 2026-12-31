"""Exercise Modernity's first face with real controls, including parties with no adult hero."""
import os
from pathlib import Path
import runpy
from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
local = runpy.run_path(str(Path(__file__).with_name('local-assets.py')))['local_assets']


def run(browser):
    with local(browser, day) as offline:
        p, errors = day['household'](offline, 14, 15, vacation=True)
        p.evaluate("""() => {
          if(modal.open)closeModal();
          showModal('Friday','six','<div class="six-game"><canvas width="352" height="216"></canvas><div class="six-controls"></div></div>',()=>{});
          const canvas=modal.querySelector('canvas'),controls=modal.querySelector('.six-controls');
          const check=(ok,msg)=>{if(!ok)throw Error(msg);};
          const party=['jason','ramya','mei','luna','jarrod','gpt','yhwh'];
          const order=['Rain Check','Epstein-Philes','A Good Mirror','Stolen Call',
            'Pedo-Philes','Trilateral Commission','Island Time','Lolita Express'];
          const click=(key,id)=>{
            const b=controls.querySelector('[data-'+key+'="'+id+'"]');
            check(b&&!b.disabled,'Unavailable '+id+' in '+controls.innerText);b.click();
          };
          const tap=id=>click('act-six',id);
          let draw,ms=performance.now(),event;
          window.requestAnimationFrame=f=>{draw=f;return 1;};
          window.cancelAnimationFrame=()=>{draw=null;};
          const duration=FarmSixPhiles.duration;
          FarmSixPhiles.duration=e=>{event=e;return duration(e);};
          for(const route of ['hit','double','brace','wait','noAdults']){
            const names=route==='noAdults'?['luna','gpt','yhwh']:party;
            const fight=FarmSixBattle.start({canvas,controls,encounter:10,background:()=>{},
              party:names.map(id=>({id,level:6,weapon:2})),finish:()=>{}});
            let seen=0,handled=false,stink=false,tick=false,cured=false;
            for(let step=0;step<120&&seen<order.length;step++){
              const s=fight.inspect(),boss=s.enemies[0];
              if(s.court==='phone'){tap('answer');continue;}
              if(s.action){
                if(s.actor==='boss'&&s.court!=='return'){
                  check(s.move===order[seen++],'Out of order '+s.move);
                  if(seen!==1&&seen!==4)check(duration(event)>0,'Missing animation '+s.move);
                  if(seen===2)check(event.effects.length===names.length,'Files missed someone');
                  if(seen===3)check(boss.mirror===3,'Mirror did not arm');
                  if(seen===5||seen===8){
                    if(route==='noAdults')check(event.missed&&!event.effects.length,'Must miss without adults');
                    else{
                      const victim=event.effects[0].u;
                      check(party.slice(0,3).concat('jarrod').includes(victim.id),'Unexpected target');
                      if(seen===5)stink=victim.stink===3;
                      else check(victim.delayed,'Rescue did not delay helper');
                    }
                  }
                  if(seen===6)check(event.effects.length===3&&new Set(event.effects.map(x=>x.u)).size===1,'Triangle');
                  if(seen===7)check(event.effects.every(x=>x.u.delayed||!x.u.hp),'Island Time');
                }
                draw(ms+=6000);continue;
              }
              if(boss.mirror){
                check(s.next&&controls.innerText.includes('reflects'),'Missing mirror warning');
                const actor=s.heroes.find(h=>h.id===s.actor);
                if(route==='brace'||route==='noAdults'){
                  tap('guard');check(event.shattered,'Brace failed');
                }else if(route==='wait'){
                  if(s.target===0)tap('target');
                  tap('hit');check(!event.mirrored,'Reflected a hit on the clerk');
                }else{
                  if(route==='double'){tap('pair');click('ally',s.actor==='luna'?'jarrod':'luna');}
                  else tap('hit');
                  const after=fight.inspect();
                  check(event.mirrored&&after.enemies[0].hp===boss.hp&&after.heroes[actor.slot].hp<actor.hp,'Missing reflection');
                  if(route==='double')check(after.enemies[1].hp<s.enemies[1].hp,'Clerk should take splash damage');
                }
                handled=!fight.inspect().enemies[0].mirror;
                continue;
              }
              if(route==='brace'&&s.heroes.some(u=>u.stink)){
                tap('guard');cured=!fight.inspect().heroes.some(u=>u.stink);continue;
              }
              tap('hit');
              if(event.sting)tick=event.sting===8;
            }
            check(seen===8&&handled,'Incomplete opening '+route);
            if(route!=='noAdults')check(stink,'Missing ailment');
            if(route==='hit')check(tick,'No HP tick');
            if(route==='brace')check(cured,'Brace did not cure');
            fight.stop();
          }
        }""")
        assert not errors, errors
        p.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS first-face moves, reflection, expiry, cure, rescue and adult-only targeting')
