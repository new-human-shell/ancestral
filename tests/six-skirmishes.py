"""Walk both schools, fight a passerby and leave without clearing a patrol."""
import os
from pathlib import Path
import runpy

from playwright.sync_api import sync_playwright

day = runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    page, errors = day['household'](browser, 14, 15, vacation=True)
    page.context.set_offline(True)
    result = page.evaluate("""() => {
        const frames=new Map(), battles=[];
        let id=0, time=performance.now(), fight;
        window.requestAnimationFrame=cb=>{frames.set(++id,cb);return id;};
        window.cancelAnimationFrame=n=>frames.delete(n);
        function step(ms=50){
            time+=ms;
            for(const [n,cb] of [...frames])if(frames.delete(n))cb(time);
        }
        const start=FarmSixBattle.start;
        FarmSixBattle.start=opts=>fight=start(opts);
        FarmLife.set('sixMusic','silent');
        FarmLife.set('sixOpeningCalls',true);
        FarmSixProgress.setPreference(true);
        function load(state){
            const file=FarmSixProgress.write(state,'manual',null);
            FarmSixQuest.open({intent:'load',id:file.id});
        }
        const role=()=>modal.querySelector('.six-game').dataset.six;
        const key=(key,type='keydown')=>document.body.dispatchEvent(
            new KeyboardEvent(type,{key,code:key,bubbles:true,cancelable:true}));
        const act=k=>modal.querySelector('[data-act-six="'+k+'"]').click();
        const go=(dir,n)=>{
            const k='Arrow'+dir;key(k);
            for(let i=0;i<n&&role()==='field';i++)step();
            key(k,'keyup');
        };
        for(const [map,x,y,n] of [[1,193,154,44],[2,265,114,44],[3,73,341,47]]){
            const saved={phase:'adventure',map,seen:map,done:[],wins:[],items:[],wear:{},falls:0};
            const lanes=FarmSixWalk.routes(map);
            for(const p of lanes){
                const {left,right,y}=p.lane;
                for(let u=left;u<=right;u++)if(!FarmSixPlaces.get(map).walk(u,y))throw Error('Patrol in a wall '+p.key);
            }
            if(map===3&&[49,50].map(n=>lanes.filter(p=>p.encounter===n).length).join()!=='2,1')throw Error('French timetable');
            load(saved);
            for(let i=0;i<60;i++)go(i%2?'Left':'Right',3);
            if(role()!=='field')throw Error('Empty hallway triggered an encounter');
            closeModal();
            // Walk into a visible foe. Flee and walk away before making fresh contact.
            saved.xy=[x,y];load(saved);step();
            go('Right',18);
            if(role()!=='battle'||!fight.inspect().skirmish||fight.inspect().encounter!==n)throw Error('Patrol '+map+' '+modal.innerText);
            if(map===2)key('Escape');else act('run');
            go('Right',2);if(role()!=='field')throw Error('Failed to escape');
            closeModal();load(saved);step();go('Right',18);
            if(role()!=='battle')throw Error('No second contact '+map);
            for(let i=0;i<48&&!fight.inspect().done;i++){
                if(!fight.inspect().action)act('hit');
                step(1800);
            }
            if(fight.inspect().outcome!=='win')throw Error('Unfinished battle '+modal.innerText);
            act('continue');step();
            const after=FarmLife.get('sixFeetApart');
            if(after.skirmishes!==1||after.wins.length||after.done.length||after.falls||
               after.patrols.join()!==map+':0')throw Error('Skirmish affected progress');
            closeModal();load(after);step();
            go('Left',7);go('Right',17);
            if(role()!=='field')throw Error('Patrol respawned');
            battles.push(n);closeModal();
        }
        return battles;
    }""")
    assert result==[44,44,47],result
    assert not errors, errors
    page.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS visible encounters, open routes, escape, victory and no respawns')
