"""Play the cartridge from insertion to the impossible label, on a phone."""
from pathlib import Path
import runpy

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p,errors=day['household'](browser,14,15,vacation=True)
    p.set_default_timeout(4000)
    p.evaluate("""() => {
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
      FarmSixBattle.start=arg=>window.fight=start(arg);
      window.pick=sel=>{
        const b=modal.querySelector(sel);
        if(!b||b.disabled)throw Error('No usable '+sel+' in '+modal.innerText);
        b.click();
      };
      window.role=()=>modal.querySelector('.six-game').dataset.six;
      window.heard=[];
      window.dialogue=()=>{
        for(let i=0;i<260;i++){
          const text=modal.innerText;heard.push(text);
          if(role()==='field'||role()==='battle'||role()==='puzzle'||text.includes('A good Wednesday'))return;
          if(['reveal','stretch','storm','montage'].includes(role())){
            for(let j=0;j<240&&['reveal','stretch','storm','montage'].includes(role());j++)timeStep();
            continue;
          }
          if(role()==='hoops'){
            timeStep();pick('[data-hoop=jarrod]');
            for(let j=0;j<11;j++)timeStep();
            pick('[data-hoop=shoot]');
            for(let j=0;j<48;j++)timeStep();
            continue;
          }
          if(role()==='jam'){
            for(const note of ['E','G','B','A']){
              pick('[data-jam-note="'+note+'"]');timeStep();
            }
            for(let j=0;j<64;j++)timeStep();
            if(!modal.innerText.includes('Do another one.'))throw Error('Missing reply: '+modal.innerText);
            pick('[data-jam-mode]');pick('[data-jam-note="D"]');pick('[data-jam-done]');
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
        pick('[data-map]');
        const b=modal.querySelector('[data-waypoint="'+n+'"]');
        if(!b)throw Error('missing '+n+' in '+modal.innerText);
        b.click();
        for(let i=0;i<480&&role()==='field';i++)timeStep();
        if(role()==='field')throw Error('did not arrive at '+n);
      };
      window.combat=()=>{
        const action=v=>pick('[data-act-six="'+v+'"]'),hp=u=>u.hp/u.max;
        for(let j=0;j<360&&role()==='battle';j++){
          const s=fight.inspect();
          if(s.encounter===11&&j===0&&s.heroes.length!==5)throw Error('Storm should precede GPT');
          if(s.encounter===10&&j===0&&s.snacks!==3)throw Error('Missing sunflower seeds');
          if(s.done){action('continue');break;}
          if(s.forgery!=null){action('next');continue;}
          if(s.action){timeStep(2800);continue;}
          const live=s.enemies.filter(u=>u.hp>0).sort((a,b)=>hp(a)-hp(b));
          for(let i=0;i<live.length&&fight.inspect().target!==live[0].slot;i++)action('target');
          const order=[...s.heroes].sort((a,b)=>hp(a)-hp(b)),heal=order.filter(u=>hp(u)<.6).length>=3;
          const can=id=>order.some(u=>u.id===id&&u.hp>0&&id!==s.actor);
          const choose=(v,id)=>{action(v);pick('[data-ally="'+id+'"]');};
          if(!s.guard&&s.next.startsWith('Next')&&s.next.includes('→ All'))action('guard');
          else if(heal&&s.bond>=2&&s.actor==='mei')action('solo');
          else if(heal&&s.bond>=3&&can('mei'))choose('pair','mei');
          else if(s.snacks&&!order[0].hp)choose('snack',order[0].id);
          else if(s.bond>=3&&can(live.length>1?'luna':'ramya'))choose('pair',live.length>1?'luna':'ramya');
          else if(s.bond>=3&&can('jason'))choose('pair','jason');
          else action('hit');
        }
        if(role()==='battle'||modal.innerText.includes('Time slips'))throw Error('battle incomplete '+modal.innerText);
      };
      window.playPoint=i=>{
        for(let j=0;j<4;j++){
          const prev=FarmLife.get('sixFeetApart'),id=10*prev.map+i;
          navigate(i);dialogue();
          if(role()==='puzzle')return id;
          if(role()==='battle'){combat();dialogue();}
          if(role()==='puzzle')return id;
          const curr=FarmLife.get('sixFeetApart');
          if(curr.done.includes(id))return 0;
        }
        throw Error('patrol loop');
      };
      FarmLife.set('sixMusic','silent');
      FarmSixQuest.open();dialogue();
    }""")
    assert not errors,errors
    for i in [10,11,10]:
        old=p.evaluate("FarmLife.get('sixFeetApart').done")
        p.evaluate("n=>{navigate(n);dialogue();}",i)
        assert p.evaluate("FarmLife.get('sixFeetApart').done") == old
    solutions={21: 'llurdruudrrdruu', 30: 'lluurrrdrulllull', 40: 'ruudlldluu'}
    for n,order in enumerate(([4,5,6,7,0,1,2,3,8,9],[4,5,6,7,0,1,2,3,8,9],
                              [4,5,6,7,0,1,2,3,8,9],[0,1,2,3,4,6,5],[0,1,2]),1):
        for i in order:
            saved=p.evaluate("FarmLife.get('sixFeetApart')")
            if n*10+i in saved["done"]: continue
            assert saved['map']==n, saved
            print('Room',n,'stop',i,flush=True)
            if n==4 and i==5:
                p.evaluate("""() => {
                    const click=label=>Array.from(modal.querySelectorAll('.six-controls button')).find(b=>b.innerText.trim()===label).click();
                    click('Party');click('YHWH');pick('[data-cloud-talk]');
                    for(let i=0;i<10&&role()==='say';i++){heard.push(modal.innerText);pick('.six-next');timeStep();}
                    click('Back');
                }""")
            task=p.evaluate("i=>playPoint(i)",i)
            if task:
                if p.evaluate("document.querySelector('.six-board.echo')!==null"):
                    p.clock.fast_forward(7000)
                p.evaluate("""([id,dirs])=>{
                  const [kind,,,a,b,c]=FarmSixPuzzles.tasks[id];
                  if(kind==='push'){
                    for(const k of dirs)pick('[data-dir="'+({r:'right',l:'left',d:'down',u:'up'}[k])+'"]');
                  }else{
                    const code=kind==='echo'?a:kind==='lights'?b:c;
                    for(const n of code)modal.querySelectorAll('.six-board button')[n].click();
                  }
                  if(role()==='puzzle')throw Error('puzzle unsolved '+id);
                  dialogue();
                }""",[task,solutions.get(task)])
            assert not errors,errors
    cues=p.evaluate("cues")
    assert cues[:3]==['jarrod','silence','jason'],cues
    assert cues.index('principal') < cues.index('boss') < cues.index('future') < cues.index('hood') < cues.index('final') < cues.index('last') < cues.index('home') < cues.index('credits'),cues
    assert cues.count('victory')>=15,cues
    assert {'battle','trial','portal','tape','oak','shop','table','guardian','principal','court','bridge','steps','fountain','archive','years','dustbin','lastcall'} <= set(cues),cues
    heard=' '.join(p.evaluate("heard"))
    for stale in ['Bad sectors','I took attendance','Sign-out sheet','Attendance file','Clocked out','signing them out']:
        assert stale not in heard,stale
    assert 'Wanna come over after school?' in heard and 'I watched you write it.' in heard
    assert 'Do I know you?' not in heard and 'backpack' not in heard and 'late bus' not in heard.lower()
    for phrase in ['Officer Overton', 'goat in there', 'Officer What’s-Her-Face', 'Brian Keller','Sup, dudes.', 'Molly', 'Sarah', 'Stokes', 'best friend for a brother', 'Call Jarrod', 'I said I’d call.', 'Play a few bars', 'Les Bien','French word for','I’m GPT','kill Jason','Sunflower seeds','Which man?', 'wrong with Moses','Jeffrey Epstein?', 'Ghislaine Maxwell', 'It starts on E.', 'Uncle Jarrod']:
        assert phrase in heard,phrase
    result=p.evaluate("FarmLife.get('sixFeetApart')")
    assert result['reunion'] and result['ended'] and len(result['wins'])==12 and result['wins']==[0,1,2,3,4,5,11,6,7,8,9,10],result
    assert result['skirmishes']>=6 and any(i<18 for i in result['signatures']) and any(i>=18 for i in result['signatures']),result
    assert len(result['items'])==7 and not errors
    assert p.evaluate("document.querySelector('.six-controls').innerText.includes('A good Wednesday')")
    p.close()
