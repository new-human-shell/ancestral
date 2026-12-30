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
        const role=()=>modal.querySelector('.six-game').dataset.six;
        const key=(key,type='keydown')=>document.body.dispatchEvent(
            new KeyboardEvent(type,{key,code:key,bubbles:true,cancelable:true}));
        function walk(){
            // Pace a few steps either side of the entrance. No patrols here.
            let i=0,direction;
            while(i<240&&role()==='field'){
                if(i%3===0){
                    if(direction)key(direction,'keyup');
                    direction=i%6?'ArrowLeft':'ArrowRight';
                    key(direction);
                }
                step();i++;
            }
            key(direction,'keyup');
            if(role()!=='battle'||!fight.inspect().skirmish)throw Error(modal.innerText);
            return i;
        }
        const act=k=>modal.querySelector('[data-act-six="'+k+'"]').click();
        for(const map of [1,2,3]){
            const saved={phase:'adventure',map,seen:map,done:[],wins:[],items:[],wear:{},falls:0};
            for(let i=0;i<map-1;i++)saved.wins.push(i*3,i*3+1,i*3+2);
            if(map===3)saved.wins.push(11);
            const previous=JSON.stringify(saved.wins);
            FarmLife.set('sixFeetApart',saved);
            // The two ends of the random range give different intervals and foes.
            let roll=0;
            Math.random=()=>roll;
            FarmSixQuest.open(false);
            for(let i=0;i<120;i++)step();
            const first=walk(), a=fight.inspect();
            if(a.enemies.length!==1)throw Error('Expected a single passerby');
            if(a.enemies[0].name!==FarmSixBattle.name(a.encounter))throw Error('Incorrect school heading');
            if(map===2)key('Escape');else act('run');
            if(role()!=='field')throw Error('Failed to escape');
            roll=.999;
            const second=walk(), b=fight.inspect();
            for(let i=0;i<32&&!fight.inspect().done;i++){
                if(!fight.inspect().action)act('hit');
                step(1200);
            }
            const end=fight.inspect();
            if(!end.done||end.outcome!=='win')throw Error('Unfinished battle');
            act('continue');
            const after=FarmLife.get('sixFeetApart');
            if(after.skirmishes!==1||JSON.stringify(after.wins)!==previous||after.done.length||after.falls)
                throw Error('Skirmish affected story battles');
            battles.push([a.encounter,b.encounter,first,second,end.turns]);
            closeModal();
        }
        return battles;
    }""")
    for map_number, (a, b, first, second, turns) in enumerate(result):
        assert (a, b) == ((12,17) if map_number<2 else (18,25)), result
        assert 45 <= first < second and 75 <= second < 145, result
        assert 1 < turns <= 8, result
    assert not errors, errors
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS random encounters, grace distance, escape and isolated story progress')
