"""Three interrupted calls, target selection, quick attacks and the whole party."""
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
        // The test accelerates over a thousand animation frames without
        // waiting for a display. Paint each distinct pose/stage and size.
        // Menus, damage, timing and the input handlers run every frame.
        let resized=false;
        const create=FarmSixAscension.stage;
        FarmSixAscension.stage=(...args)=>{
          const art=create(...args),draw=art.arena,shown=new Set();
          art.arena=(ctx,scene)=>{
            const s=scene.shot;
            const key=[ctx.canvas.width,ctx.canvas.height,scene.stage,scene.target,scene.late,
              s?.enemy?s.threat.key:s?.key,s?.resolved,scene.cast?.id,
              scene.gift&&Math.floor(scene.gift.age/2),scene.giftTalk?.post&&scene.giftTalk.index].join('/');
            if(resized||!shown.has(key)){
              resized=false;
              shown.add(key);draw(ctx,scene);
            }
          };
          return art;
        };
        Object.assign(controls.style,{width:'320px',height:'180px',minHeight:'0',padding:'6px 10px'});
        window.checkPanel=()=>{
            const bounds=controls.getBoundingClientRect();
            for(const b of controls.querySelectorAll('button')){
                const r=b.getBoundingClientRect();
                if(r.left<bounds.left||r.right>bounds.right||r.bottom>bounds.bottom||
                    (r.height<44&&!b.hasAttribute('data-cancel')))
                    throw Error('Clipped action '+b.textContent+' '+JSON.stringify([r,bounds]));
            }
        };
        const party=['jason','mei','ramya','jarrod','yhwh','luna','gpt','judy','mandi','susie',
                     'brian','mark','kite','jing','stokes','molly','dante','sarah','cindy','overton','deputy'];
        let t=0;
        window.events=[];
        window.tick=(n=1,play=true)=>{
          for(let i=0;i<n;i++)fight.draw(d,t+=.2,play);
          // Flush the offscreen canvas when simulating many turns in a
          // single task so the browser need not retain every draw list.
          d.getImageData(0,0,1,1);
        };
        window.inspect=()=>fight.inspect();
        window.tap=key=>{
          const b=controls.querySelector('[data-final="'+key+'"]:enabled');
          if(!b)throw Error('Missing '+key+' in '+controls.innerText);
          b.click();
        };
        window.round=(key='strike')=>{
          const turn=inspect().turn;
          tap(key);
          for(let i=0;i<20&&inspect().stage==='action';i++){
            controls.querySelector('[data-skip-invocation]')?.click();
            tick();
          }
          if(inspect().turn!==turn+1)throw Error('Unresolved '+key);
        };
        window.size=(width,height,side)=>{
            resized=true;c.width=width;c.height=height;c.sixLeft=side;
            d.setTransform(1,0,0,1,side,(height-216)/2);tick();
            if(!d.getImageData(0,0,1,1).data[3]||!d.getImageData(width-1,height-1,1,1).data[3])throw Error('Empty border');
        };
        window.begin=(wear={},resume)=>{
            window.fight?.stop();
            window.fight=FarmSixFinal.start({d,controls,party,wear,resume,drawHero:room.draw,portrait:room.portrait,
                button(host,label,fn){const b=document.createElement('button');
                    b.textContent=label;b.onclick=fn;host.append(b);return b;},
                heading:(...args)=>events.push(args),score:{cue:q=>events.push(q),
                  coda(key,age,playing){if(key&&playing&&events.at(-1)!==key)events.push(key);}},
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
    ev("tick(12)")
    assert ev("inspect().turn===1&&inspect().heroes[1].hp===90")
    assert before['hp']-ev("inspect().hp")==2
    ev("""()=>{
        size(680,216,31);
        for(let i=0;i<28&&inspect().stage!=='lost';i++){
            round();
        }
        if(inspect().stage!=='lost')throw Error('Striking won');
        sixFinalPilot();begin();size(352,216,0);
    }""")
    assert ev("events.at(-2)==='lost'")
    ev("window.met=[];window.attacks=new Set()")
    # Let the browser present and collect each group of frames, particularly
    # on devices whose graphics memory is shared with the test runner.
    for _ in range(20):
        p.request_gc()
        if ev("""()=>{
        for(let i=0;i<10;i++){
          const s=inspect();checkPanel();
          if(s.stage==='choice')attacks.add(s.threat.key);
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
          if(s.stage==='won'){sixFinalPilot();return true;}
          // Let the full Gift play through the impact and descent.
          if(s.stage!=='gift')sixFinalPilot();
          tick(8);
        }
        return false;
    }"""):break
    p.request_gc()
    assert ev('met')==['jarrod','mei','jason'],(ev('met'),ev('inspect()'))
    assert {'academic','elsevier','paywall','association','blew','dentistry','necromancy','objection','mowing'} <= set(ev('[...attacks]'))
    result=ev('inspect()')
    assert ev("events.filter(e=>typeof e==='string').slice(-6)")==['silence','gift','sigh','celebrate','six-o-clock','won'],result
    assert len(result['served'])==21 and result['turn']>=30
    assert result['saved']==3 and result['phase']==2 and result['enemy']==0
    # Counter the first heavy attack. A paused or repeated
    # tap must not grant a second counter or resolve the following turn.
    ev("""()=>{
      begin();
      round();round();
      const hp=inspect().enemy;
      tap('brace');tick(5);
      const answer=()=>modal.querySelector('[data-beat]');
      if(!answer()?.disabled)throw Error('Premature response');
      for(let i=0;i<60&&answer()?.dataset.beat==='waiting';i++)tick();
      checkPanel();
      if(answer()?.dataset.beat!=='ready')throw Error('Missed downbeat');
      tick(12,false);answer().click();
      if(answer().disabled)throw Error('Input during pause');
      tick();answer().click();answer().click();
      if(answer().dataset.beat!=='answered')throw Error('No response');
      for(let i=0;i<40&&inspect().stage==='action';i++)tick();
      if(inspect().turn!==3||inspect().enemy!==hp-42-24)throw Error('Wrong counter damage');
    }""")
    ev("""()=>{
      begin();
      const save={...fight.snapshot(),adds:{gurion:48,bailiff:62,typesetter:76}};
      begin({},save);size(352,216,0);
      const rack=modal.querySelector('.sf-foes');rack.style.maxWidth='320px';
      if(rack.children.length!==4||[...rack.querySelectorAll('span')].some(b=>b.scrollWidth>b.clientWidth))
        throw Error('Four-foe HUD clipped');
      fight.tap(176,112);
      if(inspect().target!=='gurion'||inspect().turn!==0)throw Error('Tap Ben-Gurion');
      fight.tap(176,62);
      if(inspect().target!=='boss')throw Error('Boss obscured by Ben-Gurion');
    }""")
    p.request_gc()
    ev("""()=>{
      begin();
      if(!modal.querySelector('[data-final=target]').disabled)throw Error('Target active for one foe');
      if(inspect().threat.kind!=='physical')throw Error('Missing quick attack');
      tap('solo');tick(7);
      if(modal.querySelector('[data-skip-invocation]')||inspect().heroes[0].mp!==4)throw Error('Quick action or MP');
      tick(5);
      round('brace');round('brace');
      if(inspect().threat.kind!=='magic')throw Error('No quick magic');
      round('strike');round('strike');
      const before=inspect();
      if(!before.adds.bailiff)throw Error('Epstein missing');
      tap('target');
      if(inspect().target!=='bailiff'||inspect().turn!==before.turn)throw Error('Target control');
      tap('double');checkPanel();
      const partner=modal.querySelector('[data-ally]');
      if(!partner)throw Error('No partners');
      fight.input('back');
      round('strike');
      if(inspect().enemy!==before.enemy||!(inspect().adds.bailiff<before.adds.bailiff))throw Error('Missed Epstein');
      if(inspect().threat.kind!=='status')throw Error('No status move');
      round('strike');
      if(!inspect().heroes.some(h=>h.delayed))throw Error('No delay');
      round('strike');
      if(!inspect().adds.typesetter)throw Error('Maxwell missing');
      size(352,512,0);
      fight.tap(304,172);
      if(inspect().target!=='typesetter')throw Error('Tap Maxwell');
      const maxwell=inspect();
      round('strike');
      if(inspect().enemy!==maxwell.enemy||!(inspect().adds.typesetter<maxwell.adds.typesetter))throw Error('Missed Maxwell');
      tap('snack');checkPanel();tap('more');fight.input('back');
      round('brace');round('brace');
      if(inspect().threat.key!=='samson')throw Error('Missing Samson');
      const alive=inspect().heroes.filter(h=>h.hp).length;
      round('strike');
      if(inspect().stage!=='choice'||inspect().heroes.filter(h=>h.hp).length!==alive)throw Error('Lethal Samson');
    }""")
    ev("""()=>{
        begin({jason:'pick',mei:'watch',ramya:'ribbon',jarrod:'pin'});
        const [a,b,c,d]=inspect().heroes;
        if(a.power!==38||b.interval!==219||b.at!==11||c.accessory!=='ribbon'||d.accessory!=='pin')
            throw Error('Lost equipment');
        const atb=()=>+modal.querySelector('[data-atb="1"]').getAttribute('aria-valuenow');
        const initial=atb();
        tap('strike');tick(3);
        const progress=atb();
        if(initial>=progress||progress>=100)throw Error('Readiness not tracking next turn');
        tick(3,false);
        if(atb()!==progress)throw Error('Readiness advanced on pause');
        tick(9);
        if(inspect().lead!=='mei'||inspect().now!==11||atb()!==100)throw Error('Wristwatch opening');
        if(inspect().enemy!==855-38)throw Error('Power bonus did not land');
        tap('snack');
        const life=inspect().heroes[1].hp;
        const tip=modal.querySelector('[data-final=snack-mei] .sb-tip').textContent;
        if(tip!==life+' → '+b.max)throw Error('Incorrect snack forecast '+tip);
        tap('snack-mei');tick(3);
        if(modal.querySelector('.sb-threat').textContent!=='Snack for Mei +29 HP')
            throw Error('Snack readout should reflect missing HP');
        tick(4);fight.skipShot();tick();
        if(inspect().snacks!==2||inspect().heroes[1].hp!==b.max-7)
            throw Error('Snack did not heal before the next hit');
    }""")
    assert not errors,errors
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw,pw.chromium.launch(executable_path=os.getenv('CHROMIUM')) as b:
        run(b)
    print('PASS Modernity, targeting, initiative, saved gear, rescue, win, loss and retry')
