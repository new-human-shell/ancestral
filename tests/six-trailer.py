"""Trailer 8 uses the regular battle board and a single targetable torch."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p,errors=day['household'](browser,14,15,vacation=True)
    p.context.set_offline(True)
    p.set_default_timeout(8000)
    ev=p.evaluate
    ev("""()=>{
        if(modal.open)closeModal();
        FarmSixArt.useCast(FarmSixRoomCast.create());
        showModal('Trailer','six','<section class="six-game" data-six="trailer">'+
           '<div class="six-display"><canvas width="352" height="512"></canvas></div>'+
           '<div class="six-controls"></div></section>',()=>{});
        const ui=modal.querySelector('.six-controls'),canvas=modal.querySelector('canvas'),d=canvas.getContext('2d');
        let clock=0;
        d.translate(0,148);
        window.tick=(frames=1,play=true)=>{
            for(let i=0;i<frames;i++)game.draw(d,clock+=.05,play);
        };
        window.events=[];
        window.begin=(state={})=>{
            window.battle?.stop();window.game?.stop();
            window.tr=state;
            let pending,current;
            function start(encounter,won){
                const party=['jason','ramya','mei','luna','jarrod'].map(id=>({id,level:3,weapon:1}));
                window.battle=FarmSixBattle.start({canvas,controls:ui,party,encounter,background:game.backdrop,
                    finish({win}){if(win)won();else events.push('lost');}});
            }
            window.game=FarmSixTrailer.start({
                d,state,controls:ui,
                score:{cue:n=>events.push(n)},fx:()=>{},heading:()=>{},
                fight(...args){if(current)start(...args);else pending=args;},
                button(host,label,fn){
                    const b=document.createElement('button');
                    b.textContent=label;b.onclick=fn;host.append(b);return b;
                },
                save(){window.saved=JSON.stringify(state);},
                leave:()=>events.push('left'),done:()=>events.push('won')
            });
            current=game;
            if(pending)start(...pending);else tick();
        };
        window.button=k=>{ui.querySelector('[data-trailer="'+k+'"]').click();};
        window.act=k=>{
            const b=ui.querySelector('[data-act-six="'+k+'"]:enabled');
            if(!b)throw Error(k+' unavailable '+ui.innerText);
            b.click();
        };
        window.selectTorch=()=>{
            const r=canvas.getBoundingClientRect(),u=battle.inspect().enemies[1];
            canvas.dispatchEvent(new MouseEvent('click',{
                clientX:r.left+(u.x+(canvas.sixLeft||0))*r.width/canvas.width,
                clientY:r.top+(u.y-21+(canvas.height-216)/2)*r.height/canvas.height}));
        };
        begin();button('enter');
    }""")
    inspect=lambda: ev('battle.inspect()')
    boss=lambda: inspect()['enemies'][0]
    assert inspect()['encounter']==53 and not inspect()['skirmish']
    assert [u['id'] for u in inspect()['enemies']]==['trainer','torch']
    assert inspect()['target']==0 and boss()['x']==176
    ev("act('hit')")
    damaged=boss()
    assert 0<damaged['hp']<damaged['max'] and not damaged.get('shh')
    p.clock.fast_forward(850)
    assert boss()['hp']==damaged['hp']
    p.clock.fast_forward(1600)
    healed=boss()
    assert damaged['hp']<healed['hp']<healed['max'] and healed['shh']['heal']==healed['hp']-damaged['hp']
    assert inspect()['turns']==1 and inspect()['actor']=='ramya'
    # An all-target Double should never accidentally solve the fight.
    ev("act('pair');modal.querySelector('[data-ally=luna]').click()")
    assert inspect()['enemies'][1]['hp']==inspect()['enemies'][1]['max']
    for i in range(120):
        s=inspect()
        assert s['actor']!='torch' and s['enemies'][0]['hp']>0
        if s['done']:
            break
        if not s['action']:
            ev("act('hit')")
        p.clock.fast_forward(1500)
    assert inspect()['outcome']=='loss' and inspect()['turns']>10
    ev("act('continue');begin({hp:2,turn:3,torch:true})")
    assert ev("events.at(-1)")== 'lost' and inspect()['turns']==0
    ev("selectTorch()")
    assert inspect()['target']==1
    ev("act('target')")
    assert inspect()['target']==0
    ev("battle.input('right');battle.input('right');battle.input('ok')")
    assert inspect()['target']==1
    for i in range(8):
        if ev("tr.solved"):break
        s=inspect()
        assert s['actor']!='torch' and s['target']==1
        if not s['action']:ev("act('hit')")
        p.clock.fast_forward(1250)
    assert ev("tr.solved&&!tr.completed") and boss()['hp']==boss()['max']
    assert ev("events.at(-1)")== 'silence'
    ev("tick(110,false);tick(70)")
    assert ev("modal.innerText.includes('Everybody out.')")
    ev("tick(80)")
    assert ev("events.at(-1)")== 'victory' and ev("modal.innerText.includes('Right answer.')")
    ev("begin({...tr});button('continue')")
    assert ev("tr.completed&&events.at(-1)==='won'")
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS Miss Trainer, healing, targeting, evacuation, retry and reload')
