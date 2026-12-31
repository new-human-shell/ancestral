"""Traverse the cartridge, eight calls and final battle on a phone."""
from pathlib import Path
import os
import runpy
import re

from playwright.sync_api import sync_playwright

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))
local_assets=runpy.run_path(str(Path(__file__).with_name('local-assets.py')))['local_assets']


def run(browser):
    with local_assets(browser,day) as local:
        exercise(local)

def real_clock_script(source):
    """Same driver and state assertions, but never manufacture an animation frame."""
    if 'const calls=new Map();' in source:
        start=source.index('      const calls=new Map();')
        end=source.index('      const attach=FarmSixMusic.attach;',start)
        source=source[:start]+"""      // Real RAF and setTimeout: time advances at wall-clock speed.
      window.timeStep=async(dt=50)=>{await new Promise(resolve=>setTimeout(resolve,dt));};
"""+source[end:]
        for function in ('navigate','combat'):
            source=source.replace('window.'+function+'=','window.'+function+'=async ')
        source=source.replace('          const idx=0;',"""          // Wait for each common typewriter box exactly as a reader would.
          for(let j=0;j<400&&CSS.highlights?.has('farm-unread');j++)await new Promise(r=>setTimeout(r,50));
          const idx=0;""")
    source=re.sub(r'(?<!await )\b(timeStep|dialogue|combat|navigate|playPoint)\(',r'await \1(',source)
    if 'await ' in source:
        source=re.sub(r'^(\s*)(?=\(\)\s*=>|[ni]\s*=>)',r'\1async ',source,count=1)
    return source


def exercise(browser):
    p,errors=day['household'](browser,14,15,vacation=True)
    real_time=os.getenv('SIX_REALTIME')=='1'
    if real_time:
        p.clock.resume()
    def ev(source,*args):
        return p.evaluate(real_clock_script(source) if real_time else source,*args)
    p.set_default_timeout(4000)
    p.evaluate(Path(__file__).with_name('six-path-driver.js').read_text())
    for name in ('college','void','final','nameless'):
        p.evaluate(Path(__file__).with_name('six-'+name+'-driver.js').read_text())
    ev("""async () => {
      // Contacts and real photos have their own isolated tests. Play the
      // remaining game with the normal save and no outbound actions.
      const origin=FarmSixNameless.start;
      FarmSixNameless.start=args=>origin({...args,rehearsal:true,outside:{...args.outside,
        photo:done=>done(null)}});
      // Accelerate animation frames, not scene state, choices or rewards.
      const calls=new Map();
      let id=1,t=performance.now();
      window.requestAnimationFrame=f=>{calls.set(++id,f);return id;};
      window.cancelAnimationFrame=i=>calls.delete(i);
      window.timeStep=(dt=50)=>{
        t+=dt;
        for(const [i,f] of [...calls])if(calls.delete(i))f(t);
      };
      const attach=FarmSixMusic.attach;
      window.cues=[];
      FarmSixMusic.attach=root=>{
        const music=attach(root),cue=music.cue;
        music.cue=(key,...args)=>{cues.push(key);cue(key,...args);};
        return music;
      };
      const start=FarmSixBattle.start;
      window.gardenFights=[];
      FarmSixBattle.start=arg=>{
        if(arg.encounter>=38&&arg.encounter<=43)gardenFights.push(arg.encounter);
        return window.fight=start(arg);
      };
      window.pick=sel=>{
        const b=modal.querySelector(sel);
        if(!b||b.disabled)throw Error('No usable '+sel+' in '+modal.innerText);
        b.click();
      };
      window.role=()=>modal.querySelector('.six-game').dataset.six;
      window.heard=[];
      window.dialogue=async()=>{
        for(let i=0;i<38000;i++){
          // A single stop can cover every campus and the entire finale.
          // Yield to the compositor without advancing the simulated clock.
          if(i&&i%60===0)await scheduler.yield();
          // Keep transitions, including a line that returns after a reply.
          // Thousands of animation frames can share a single caption.
          const text=modal.innerText;
          if(heard.at(-1)!==text)heard.push(text);
          if(role()==='field'||role()==='battle'||text.includes('A good Wednesday'))return;
          if(['reveal','stretch','storm','rift','record','montage'].includes(role())){
            for(let j=0;j<240&&['reveal','stretch','storm','rift','record','montage'].includes(role());j++)timeStep();
            continue;
          }
          if(role()==='trailer'){
            if(modal.querySelector('[data-trailer=enter]'))pick('[data-trailer=enter]');
            else{for(let j=0;j<185;j++)timeStep();pick('[data-trailer=continue]');}
            continue;
          }
          if(role()==='nameless'){sideB();timeStep();continue;}
          if(role()==='college'){collegePilot();timeStep();continue;}
          if(role()==='costume'){
            pick('[data-change=shirtColor]');pick('[data-change=wear]');timeStep();continue;
          }
          if(role()==='garden'){
            sixPilot.garden();timeStep();
            if(role()!=='garden')sixPilot.stop();
            continue;
          }
          if(role()==='yard'||role()==='exchange'){
            const c=modal.querySelector('.six-controls');
            const b=role()==='yard'?c.querySelector('[data-yard-next]')||c.querySelector('[data-yard=hint]'):
              c.querySelector('[data-exchange-next]')||c.querySelector('[data-exchange=hint]');
            if(b&&!b.disabled&&!c.hasAttribute('data-yard-busy'))b.click();
            for(let f=0;f<12;f++)timeStep();
            continue;
          }
          if(role()==='post'||role()==='backstage'){
            const c=modal.querySelector('.six-controls');
            if(role()==='backstage'&&!c.hasAttribute('data-back-busy')){
              pick('[data-back="hint"]');pick('[data-back-suggested]');
            }else if(role()==='post'){
              const b=c.querySelector('[data-post-next]')||c.querySelector('[data-post="hint"]');
              if(b&&!b.disabled)b.click();
            }
            for(let f=0;f<10;f++)timeStep();
            continue;
          }
          if(role()==='mixer'){
            timeStep();pick('[data-mute="3"]');pick('[data-mix-done]');continue;
          }
          if(role()==='photo'){
            for(let j=0;j<120&&!modal.querySelector('[data-photo-snap][data-clear=yes]');j++)timeStep();
            pick('[data-photo-snap]');
            for(let j=0;j<26;j++)timeStep();
            pick('[data-photo-keep]');continue;
          }
          if(role()==='distance'){
            timeStep();pick('[data-distance-step]');
            for(let j=0;j<38;j++)timeStep();
            for(let k=0;k<3;k++){
              pick('[data-distance-jason]');pick('[data-distance-jarrod]');
              for(let j=0;j<26;j++)timeStep();
            }
            pick('[data-distance-finish]');continue;
          }
          if(role()==='hoops'){
            timeStep();pick('[data-hoop=jarrod]');
            for(let j=0;j<11;j++)timeStep();
            pick('[data-hoop=shoot]');
            for(let j=0;j<48;j++)timeStep();
            continue;
          }
          if(role()==='jam'){
            for(const key of [0,1,3,2]){
              pick('[data-door-move="'+key+'"]');timeStep();
            }
            if(!modal.innerText.includes('Objection.'))throw Error(modal.innerText);
            pick('[data-door-done]');
            continue;
          }
          if(text.includes('YHWH joined the party')){
            modal.querySelectorAll('.six-controls button')[1].click();
            if(role()!=='bag')throw Error('Missing recruit gear');
            handleBack();
            if(!['say','field'].includes(role()))
              throw Error('Back skipped recruitment exit '+modal.innerText);
            continue;
          }
          const idx=0;
          const b=modal.querySelectorAll('.six-controls button')[idx];
          if(!b)throw Error(text);
          b.click();timeStep();
        }
        throw Error('conversation loop '+modal.innerText);
      };
      window.navigate=n=>{
        for(let i=0;i<1200&&role()==='field';i++){
          sixPilot.step(n);timeStep();
        }
        sixPilot.stop();
        if(role()==='field')throw Error('Walk stalled '+JSON.stringify(sixPilot.report()));
      };
      window.combat=()=>{
        const action=v=>pick('[data-act-six="'+v+'"]'),hp=u=>u.hp/u.max;
        for(let j=0;j<360&&role()==='battle';j++){
          const s=fight.inspect();
          if(j===0){
            const has=id=>s.heroes.some(u=>u.id===id);
            if(s.encounter===11&&(!has('judy')||!has('gpt')||!has('jarrod')||has('yhwh')))throw Error('Wrong party at the last bell');
            if(s.encounter===9&&(has('jarrod')||!has('yhwh')))throw Error('Missing split');
            if(s.encounter===10&&(!has('jarrod')||!has('yhwh')))throw Error('Not reunited');
          }
          if(s.encounter===10&&j===0&&s.snacks<3)throw Error('Missing sunflower seeds');
          if(s.done){action('continue');timeStep();break;}
          if(s.court==='phone'){action('answer');continue;}
          if(s.action){timeStep(2800);continue;}
          if(s.encounter===53){if(s.target===0)action('target');action('hit');continue;}
          const live=s.enemies.filter(u=>u.hp>0).sort((a,b)=>hp(a)-hp(b));
          for(let i=0;i<live.length&&fight.inspect().target!==live[0].slot;i++)action('target');
          const order=[...s.heroes].filter(h=>!h.chosen).sort((a,b)=>hp(a)-hp(b)),heal=order.filter(u=>hp(u)<.6).length>=3;
          const can=id=>order.some(u=>u.id===id&&u.hp>0&&!u.held&&!u.chosen&&!u.bowed&&id!==s.actor);
          const choose=(v,id)=>{action(v);pick('[data-ally="'+id+'"]');};
          if(s.heroes.length===1)action('hit');
          else if(!s.guard&&s.next.startsWith('Next')&&s.next.includes('→ All'))action('guard');
          else if(heal&&s.bond>=2&&s.actor==='mei')action('solo');
          else if(heal&&s.bond>=3&&can('mei'))choose('pair','mei');
          else if(s.snacks&&!order[0].hp)choose('snack',order[0].id);
          else if(s.bond>=3&&can(live.length>1?'luna':'ramya'))choose('pair',live.length>1?'luna':'ramya');
          else if(s.bond>=3&&can('jason'))choose('pair','jason');
          else action('hit');
        }
        if(role()==='battle'||modal.innerText.includes('Time slips'))throw Error('battle incomplete '+modal.innerText);
      };
      window.playPoint=async i=>{
        for(let j=0;j<16;j++){
          const prev=FarmLife.get('sixFeetApart'),id=10*prev.map+i;
          navigate(i);await dialogue();
          for(let k=0;k<44&&role()==='battle';k++){combat();await dialogue();}
          // The save journal captures the rendered checkpoint on its
          // next frame; it does not commit hidden snapshots on clicks.
          timeStep();
          const curr=FarmLife.get('sixFeetApart');
          if(curr.done.includes(id))return 0;
        }
        throw Error('patrol loop');
      };
      FarmLife.set('sixMusic','silent');
      FarmSixQuest.open();
      if(!modal.querySelector('.six-progress'))throw Error('Unrequested auto load');
      pick('[data-new-run]');
      const optIn=[...modal.querySelectorAll('.six-confirm button')].find(b=>b.textContent==='Enable automatic checkpoints');
      if(!optIn)throw Error('No choice for automatic checkpoints');
      optIn.click();timeStep();
      if(FarmSixProgress.preference()!==true||!FarmSixProgress.entries()[0]?.thumb)
        throw Error('Missing opted-in opening checkpoint');
      await dialogue();
    }""")
    assert not errors,errors
    for i in [10,11,10]:
        ev("""async n=>{
          for(let i=0;i<8;i++){
            const old=[...FarmLife.get('sixFeetApart').done];
            navigate(n);await dialogue();
            if(role()==='battle'){combat();await dialogue();continue;}
            if(JSON.stringify(old)!==JSON.stringify(FarmLife.get('sixFeetApart').done))throw Error('Officer changed progress');
            return;
          }
          throw Error('Officer not reached');
        }""",i)
    for n,order in enumerate(([4,5,6,7,0,1,2,3,8,9],[4,5,6,7,3,0,2,1,8,9],
                              [4,5,6,7,0,1,3,2,8,9],[0,1,2,3,4,6,5],[0,1,2]),1):
        for i in order:
            saved=ev("FarmLife.get('sixFeetApart')")
            if n*10+i in saved["done"]: continue
            assert saved['map']==n, saved
            print('Room',n,'stop',i,flush=True)
            if n==4 and i==5:
                ev("""() => {
                    const click=label=>Array.from(modal.querySelectorAll('.six-controls button')).find(b=>b.innerText.trim()===label).click();
                    pick('#farm-telephone');click('YHWH');pick('[data-cloud-talk]');
                    for(let i=0;i<10&&role()==='say';i++){heard.push(modal.innerText);pick('.six-next');timeStep();}
                    click('Back');
                }""")
            ev("i=>playPoint(i)",i)
            assert not errors,errors
    cues=ev("cues")
    assert cues[:3]==['jarrod','silence','jason'],cues
    assert cues.index('principal') < cues.index('future') < cues.index('boss') < cues.index('hood') < cues.index('final') < cues.index('last') < cues.index('home') < cues.index('credits'),cues
    assert cues.index('final') < cues.index('band') < cues.index('ben') < cues.index('wing') < cues.index('credits'),cues
    assert cues.count('victory')>=15,cues
    assert {'battle','portal','tape','oak','shop','table','guardian','principal','court','bridge','steps','fountain','archive','years','dustbin','lastcall'} <= set(cues),cues
    heard=' '.join(ev("heard"))
    for stale in ['Bad sectors','I took attendance','Sign-out sheet','Attendance file','Clocked out','signing them out']:
        assert stale not in heard,stale
    assert 'Wanna come over after school?' in heard and 'I watched you write it.' in heard
    # Check the actual rendered conversation across scene boundaries. The
    # opening move in this run is Step. It must survive the entire journey.
    transcript=' '.join(heard.casefold().split())
    start=0
    for cue in ('Play Zero Rings','His badge said Modernity.', 'It’s a title.',
                'You still think voting matters?', 'First you stepped forward.',
                'Send the new squirrel photo', 'Who’s that sitting next to him?',
                'Text him “Lunch?”', 'or when I get to the airport?',
                'Can I come over tomorrow?'):
        pos=transcript.find(cue.casefold(),start)
        assert pos>=0, f'Missing or out of order after offset {start}: {cue}'
        start=pos+len(cue)
    # The college selector shows a full name and major. Speech uses first names.
    dialogue = heard.replace('Yuzheng Sun · Civil engineering','')
    assert all(name not in dialogue for name in ['Bryan Keller','Judy Staub','Jing Lin','Yuzheng Sun'])
    assert 'Do I know you?' not in heard and 'backpack' not in heard and 'late bus' not in heard.lower()
    for phrase in ['Officer Overton', 'goat in there', 'Officer What’s-Her-Face', 'Bryan','Sup, dudes.', 'Molly', 'Sarah', 'Stokes', 'best friend for a brother', 'Call Jarrod', 'I said I’d call.', 'Play Zero Rings', 'Les Bien','French word for','I’m GPT','kill Jason','Sunflower seeds','Which man?', 'wrong with Moses','Jeffrey Epstein?', 'Ghislaine Maxwell', 'Permission to hit the witness.', 'Uncle Jarrod','drop off at Roland Grise?', 'I got it from you.']:
        assert phrase in heard,phrase
    result=ev("FarmLife.get('sixFeetApart')")
    saves=ev("FarmSixProgress.entries().map(e=>({kind:e.kind,at:e.at,thumb:e.thumb?.slice(0,23)}))")
    assert 1<=len(saves)<=30 and all(e['kind']=='auto' and e['thumb']=='data:image/jpeg;base64,' for e in saves),saves
    assert all(saves[i-1]['at']>=saves[i]['at'] for i in range(1,len(saves))),saves
    assert ev("FarmSixProgress.entries()[0].state.ended"),result
    assert result['reunion'] and result['ended'] and len(result['wins'])==12 and set(result['wins'])==set(range(12)),result
    # On foot a patrol can touch us before we reach the intended chest.
    assert [n for n in result['wins'] if n in {2, 5, 11, 8, 9, 10}] == [2,5,8,11,9,10]
    # A diploma is optional. The ordinary trip through the Void must still
    # connect every caller once, without leaving a pending appeal or battle.
    college = result['college']
    assert len(college['tracks']) == len(set(college['tracks'])) == 8, college['tracks']
    for name in ('luna', 'gpt', 'yhwh'):
        book = college['books'][name]
        assert name in college['tracks'] and not book.get('appeal'), (name, book)
        assert book.get('rung') and not book.get('ready'), (name, book)
    assert result['nameless']['completed'] and 'finale' not in result['nameless'], result['nameless']
    assert result['college']['completed'] and not result['atCollege'],result
    assert result['trailer']['completed'] and not result['split'],result
    assert len(set(result.get('patrols',[])))==result.get('skirmishes',0),result
    assert result['yard']['completed'] and result['exchange']['completed']
    assert sorted(ev('gardenFights'))==[38,39,40,41,42,43]
    assert result['garden']['completed'] and result['garden']['stars']==3
    assert result['post']['completed']
    assert result['backstage']['completed'] and result['fights']>=22
    assert result['riff']==[52,55,59,57],result
    assert len(result['items'])==7 and not errors
    assert ev("document.querySelector('.six-controls').innerText.includes('A good Wednesday')")
    p.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        with pw.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE') or os.getenv('CHROMIUM')) as browser:
            run(browser)
    print('PASS full cartridge, school paths, eight calls, final battle and opted-in checkpoint journal' + (' at normal wall-clock speed' if os.getenv('SIX_REALTIME')=='1' else ''))
