"""The ninth track, three interrupted calls, a live answer, and the whole party."""
from pathlib import Path
import os
import runpy
from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


local_assets=runpy.run_path(str(Path(__file__).with_name('local-assets.py')))['local_assets']

def run(browser):
    with local_assets(browser,day) as local:
        exercise(local)

def exercise(browser):
    p,errors=day['household'](browser,14,15,vacation=True)
    # local_assets already blocks outside hosts while allowing bundled art.
    ev=p.evaluate
    ev(Path(__file__).with_name('six-final-driver.js').read_text())
    ev("""()=>{
        if(modal.open)closeModal();
        showModal('Final','six','<section class="six-game" data-six="battle">'+
           '<div class="six-display"><canvas width="352" height="216"></canvas></div>'+
           '<div class="six-controls"></div></section>',()=>{});
        const controls=modal.querySelector('.six-controls'),c=modal.querySelector('canvas'),d=c.getContext('2d');
        const room=FarmSixRoomCast.create();
        Object.assign(controls.style,{width:'320px',height:'180px',minHeight:'0',padding:'6px 10px'});
        window.checkPanel=()=>{
            const bounds=controls.getBoundingClientRect();
            for(const b of controls.querySelectorAll('button')){
                const r=b.getBoundingClientRect();
                if(r.left<bounds.left||r.right>bounds.right||r.bottom>bounds.bottom||r.height<44)
                    throw Error('Clipped action '+b.textContent);
            }
        };
        const party=['jason','mei','ramya','jarrod','yhwh','luna','gpt','judy','mandi','susie',
                     'brian','mark','kite','jing','stokes','molly','dante','sarah','cindy','overton','deputy'];
        let t=0;
        window.events=[];
        window.tick=(n=1,play=true)=>{for(let i=0;i<n;i++)fight.draw(d,t+=.2,play);};
        window.inspect=()=>fight.inspect();
        window.size=(width,height,side)=>{
            c.width=width;c.height=height;c.sixLeft=side;
            d.setTransform(1,0,0,1,side,(height-216)/2);tick();
            if(!d.getImageData(0,0,1,1).data[3]||!d.getImageData(width-1,height-1,1,1).data[3])throw Error('Empty border');
        };
        window.begin=()=>{
            window.fight?.stop();
            window.fight=FarmSixFinal.start({d,controls,party,drawHero:room.draw,portrait:room.portrait,
                button(host,label,fn){const b=document.createElement('button');
                    b.textContent=label;b.onclick=fn;host.append(b);return b;},
                heading:(...args)=>events.push(args),score:{cue:q=>events.push(q)},
                fx(q){if(['tape-stop','jam-chair','six-o-clock'].includes(q))events.push(q);},win:()=>events.push('won'),lose:()=>events.push('lost')
            });
            tick();
        };
        begin();checkPanel();
    }""")
    ev("size(352,512,0)")
    before=ev("inspect()")
    ev("tick(20)")
    assert before==ev("inspect()")
    ev("fight.input('right');fight.input('ok');fight.input('ok')")
    busy=ev("inspect()")
    ev("tick(20,false)")
    assert busy==ev("inspect()") and busy['stage']=='action' and busy['bond']==4
    ev("tick(42)")
    assert ev("inspect().turn===1&&inspect().hp===337")
    ev("""()=>{
        size(680,216,31);
        for(let i=0;i<28&&inspect().stage!=='lost';i++){
            modal.querySelector('[data-final=strike]').click();tick(7);sixFinalPilot();tick(6);
        }
        if(inspect().stage!=='lost')throw Error('Striking won');
        sixFinalPilot();begin();size(352,216,0);
    }""")
    assert ev("events.at(-2)==='lost'")
    ev("""()=>{
        window.met=[];
        for(let i=0;i<110;i++){
          const s=inspect();checkPanel();
          if(s.stage==='lost')throw Error('Party down '+JSON.stringify(s));
          if(s.stage==='copy'){
            met.push(s.missing);
            if(met.length===1){
              modal.querySelector('[data-final=answer-0]').click();
              if(inspect().stage!=='loop')throw Error('Recording missed');
              sixFinalPilot();
            }
            size(352,470,0);
          }
          if(s.stage==='won'){sixFinalPilot();break;}
          sixFinalPilot();tick(8);
        }
    }""")
    assert ev('met')==['jarrod','mei','jason'],(ev('met'),ev('inspect()'))
    result=ev('inspect()')
    assert ev("events.filter(e=>typeof e==='string').slice(-5)")==['silence','tape-stop','jam-chair','six-o-clock','won'],result
    assert len(result['served'])==21 and result['turn']>=30
    assert result['saved']==3 and result['phase']==2 and result['enemy']==0
    # Play a late note during the first heavy attack. A paused or repeated
    # tap must not grant a second counter or resolve the following turn.
    ev("""()=>{
      begin();
      for(let i=0;i<2;i++){
        modal.querySelector('[data-final=strike]').click();tick(6);fight.skipShot();tick();
      }
      modal.querySelector('[data-final=brace]').click();tick(5);
      const answer=()=>modal.querySelector('[data-beat]');
      if(!answer()?.disabled)throw Error('Premature response');
      tick(15);checkPanel();
      if(answer()?.dataset.beat!=='ready')throw Error('Missed downbeat');
      tick(12,false);answer().click();
      if(answer().disabled)throw Error('Input during pause');
      tick();answer().click();answer().click();
      if(answer().dataset.beat!=='answered')throw Error('No response');
      tick(14);
      if(inspect().turn!==3||inspect().enemy!==855-64-42-24)throw Error('Wrong counter damage');
    }""")
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS Modernity, recordings, rescue, win, loss and retry')
