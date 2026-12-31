"""Visit every campus office and appeal the hold using one enrolled player."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = day['household'](browser, 14, 15, vacation=True)
    page.context.set_offline(True)
    page.evaluate("""()=>{
      FarmLife.set('sixMusic','silent');
      const roles={boone:'jason',river:'jarrod',elac:'mei',ucsb:'mei',waterloo:'ramya',
        chapel:'susie',shanghai:'jing',ilam:'kite',unknown:'mark',ecu:'jeff-keller',
        gw:'abbey',sonoma:'eileen',miami:'cynthia-clegg',alberta:'jason',temple:'abbey',musc:'judy',void:'luna'};
      const before=JSON.stringify(FarmLife.get('sixFeetApart'));
      const calls=new Map(),seen=new Set(),sprites=new Set(),start=FarmSixBattle.start;
      let count=0,t=performance.now(),battle;
      window.requestAnimationFrame=cb=>{calls.set(++count,cb);return count;};
      window.cancelAnimationFrame=id=>calls.delete(id);
      function tick(ms=50){
        t+=ms;
        for(const [id,cb] of [...calls])if(calls.delete(id))cb(t);
      }
      FarmSixBattle.start=args=>battle=start(args);
      function pick(action=''){
        const b=modal.querySelector('.six-controls button'+(action?'[data-act-six="'+action+'"]':''));
        if(!b||b.disabled)throw Error('Missing action '+action+' in '+modal.innerText);
        b.click();tick();
      }
      // Rob's tape is Outtake. His two-MP action is Rewind, even though
      // its combat effect shares the key used by Mandi's duet.
      const canvas=Object.assign(document.createElement('canvas'),{width:352,height:216});
      const controls=document.createElement('div'),office=FarmSixDeans.offices.unknown;
      const rehearsal=start({canvas,controls,party:[{id:'rob',level:6,weapon:2}],
        encounter:office.number,background:(d,t)=>FarmSixDeans.stage(d,t,office)});
      const beforeMove=rehearsal.inspect();
      const rewind=controls.querySelector('[data-act-six=solo]');
      if(!rewind?.textContent.includes('Hit + shield')||rewind.disabled)throw Error('Missing Rewind');
      rewind.click();
      const afterMove=rehearsal.inspect();
      if(afterMove.move!=='Rewind'||beforeMove.heroes[0].mp-afterMove.heroes[0].mp!==2||beforeMove.bond!==afterMove.bond||!afterMove.guard||
          beforeMove.enemies[0].hp-afterMove.enemies[0].hp!==Math.round(beforeMove.heroes[0].power*1.8))
        throw Error('Rewind must hit once and raise a shield for two MP');
      rehearsal.stop();
      for(const [key,label] of FarmSixCollege.deans){
        const student=roles[key];
        FarmSixQuest.open('dean-'+key);tick();
        const office=FarmSixDeans.offices[key];
        if(!student||seen.has(key)||!label.includes(office.short))throw Error(label);
        seen.add(key);
        const icon=modal.querySelector('.six-speech canvas')?.toDataURL();
        if(!icon||sprites.has(icon))throw Error('No unique icon for '+key);
        sprites.add(icon);
        pick();pick();pick();
        const {encounter,heroes,enemies,skirmish}=battle.inspect();
        if(skirmish||encounter!==office.number||heroes.length!==1||heroes[0].id!==student||
            enemies.length!==1||enemies[0].id!==office.id)throw Error('Wrong battle for '+key);
        if(FarmSixBattle.staff(1).includes(encounter)||FarmSixBattle.staff(3).includes(encounter))
          throw Error('Leaked into yearbook');
        let returned=false,guarded=false;
        for(let i=0;i<60&&!battle.inspect().done;i++){
          const {action,next,guard,move,enemies}=battle.inspect();
          if(action){
            if(move==='Rubber Stamp'&&guarded&&enemies[0].hp<guarded)returned=true;
            tick(2300);continue;
          }
          if(next?.includes('Rubber Stamp')&&!guard){
            guarded=enemies[0].hp;
            pick('guard');
          }else pick('hit');
        }
        if(!returned||battle.inspect().outcome!=='win')throw Error('Failed appeal '+key);
        pick('continue');pick();
        if(key==='void'){
          modal.querySelector('[data-skip-sleeve]').click();tick();
          if(modal.querySelector('.six-controls').dataset.college!=='graduation'||
              !modal.innerText.includes('Spoons')||!modal.innerText.includes('Diploma in Nothing'))
            throw Error('Lost Luna’s call '+modal.innerText);
          continue;
        }
        if(modal.querySelector('.six-controls').dataset.college!=='duo')throw Error('Lost tape '+key);
        pick();pick();
        if(key==='elac'&&!modal.innerText.includes('UC Santa Barbara'))throw Error('No transfer');
      }
      // Jason can collect two further signatures on the same tape.
      // Every off-campus door returns to the original pay phone once.
      FarmSixQuest.open('dean-boone');tick();
      for(const key of ['boone','alberta','ucsb']){
        if(key!=='boone'){
          const visit=modal.querySelector('[data-visit="'+key+'"]');
          if(!visit)throw Error('Missing visit '+key);
          visit.click();tick();
        }
        pick();pick();pick();
        if(battle.inspect().encounter!==FarmSixDeans.offices[key].number)throw Error('Wrong stop '+key);
        for(let n=0;n<60&&!battle.inspect().done;n++){
          const b=battle.inspect();
          if(b.action)tick(2300);
          else pick(b.next?.includes('Rubber Stamp')&&!b.guard?'guard':'hit');
        }
        if(battle.inspect().outcome!=='win')throw Error('Lost stop '+key);
        pick('continue');
        if(modal.querySelector('[data-visit="'+key+'"]'))throw Error('Duplicate stamp');
      }
      pick();
      if(modal.querySelector('.six-controls').dataset.college!=='duo')throw Error('Missed return');
      // Direct rehearsals include secondary schools without assigning the
      // student a different route. Invalid combinations use the default.
      for(const [school,who,expected] of [['boone','pearson','pearson'],['chapel','judy','judy'],
          ['chapel','pearson','pearson'],['ucsb','jason','jason'],['alberta','mei','jason'],
          ['void','gpt','gpt'],['void','yhwh','yhwh'],['void','jarrod','luna']]){
        FarmSixQuest.open('dean-'+school,null,who);tick();
        pick();pick();pick();
        const b=battle.inspect();
        if(b.heroes[0].id!==expected||b.encounter!==FarmSixDeans.offices[school].number)
          throw Error('Wrong visiting student '+school+' '+who);
      }
      if(seen.size!==Object.keys(roles).length)throw Error('Missing campus');
      if(JSON.stringify(FarmLife.get('sixFeetApart'))!==before)throw Error('Rehearsal edited a save');
    }""")
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw, pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
        run(browser)
    print('PASS 17 campus bosses, solo roster, returned stamps, transfers and rehearsal isolation')
