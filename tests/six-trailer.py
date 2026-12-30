"""Miss Trainer's turn-based boss encounter, including a mid-fight save."""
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
            window.game?.stop();
            window.tr=state;
            window.game=FarmSixTrailer.start({
                d,state,controls:ui,
                score:{cue:n=>events.push(n)},fx:()=>{},heading:()=>{},
                deck:{show:api=>window.bound=api,hide:()=>window.bound=null,update(){}},
                button(host,label,fn){
                    const b=document.createElement('button');
                    b.textContent=label;b.onclick=fn;host.append(b);return b;
                },
                save(){window.saved=JSON.stringify(state);},
                leave:()=>events.push('left'),done:()=>events.push('won')
            });
            tick();
        };
        window.button=k=>{ui.querySelector('[data-trailer="'+k+'"]').click();tick(5);};
        window.move=(x,y)=>{bound.dir(x,y);bound?.dir(0,0);tick(6);};
        begin();
    }""")
    ev("""()=>{
        button('enter');
        game.tap(291,45);tick(8);
        if(tr.torch||tr.solved||tr.turn!==1)throw Error('Strike won');
        move(-1,-1);
        if(tr.pos!==9||tr.hp!==3)throw Error('Diagonal or damage');
        bound.press('homes');if(bound)throw Error('Controller still active');
        button('resume');
        move(-1,-1);move(-1,0);
        bound.press('action');
        if(!tr.torch)throw Error('No torch');
        game.input('back');button('leave');begin(JSON.parse(saved));
        if(!tr.torch||tr.pos!==0||!bound)throw Error('Lost progress');
        move(1,1);move(1,1);bound.press('action');tick(6);
        if(tr.solved||tr.completed)throw Error('Wrong solution accepted');
        begin({pos:17,turn:0,hp:1,torch:false});
        move(1,-1);move(0,-1);move(-1,0);
        if(tr.hp||bound)throw Error('No defeat');
        button('retry');
        if(tr.hp!==4||tr.torch||tr.pos!==17)throw Error('Retry');
        game.tap(44,40);tick(20,false);
        if(tr.turn)throw Error('Moved during pause');
        tick(20);bound.press('action');
        game.tap(220,148);tick(25);
        if(tr.pos!==11||!tr.torch)throw Error('Tap route '+JSON.stringify(tr));
        bound.press('action');tick(44);
        if(bound||!tr.solved||tr.completed)throw Error('No evacuation');
        tick(48);tick(60);button('continue');
        if(events.at(-1)!=='won'||!tr.completed)throw Error('No exit');
        begin(JSON.parse(saved));button('continue');
    }""")
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS Miss Trainer, torch, algebra seal, evacuation, retry and reload')
