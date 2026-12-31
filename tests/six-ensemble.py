"""Take each eighth guest through the party cards, save, lead and finale."""
from pathlib import Path
import runpy

day=runpy.run_path(str(Path(__file__).with_name('farm-day.py')))


def run(browser):
    p,errors=day['household'](browser,14,15,vacation=True)
    p.context.set_offline(True)
    p.emulate_media(reduced_motion='reduce')
    ev=p.evaluate
    ev(Path(__file__).with_name('six-final-driver.js').read_text())
    ev("""()=>{
      const calls=new Map();let serial=1,t=performance.now();
      window.requestAnimationFrame=f=>{calls.set(++serial,f);return serial;};
      window.cancelAnimationFrame=i=>calls.delete(i);
      const tick=()=>{t+=250;for(const [i,f] of [...calls])if(calls.delete(i))f(t);};
      const check=(ok,message)=>{if(!ok)throw Error(message+' / '+modal.innerText.slice(0,200));};
      const root=()=>modal.querySelector('.six-controls');
      const mode=()=>root()?.dataset.ending;
      const click=selector=>{
        const b=root().querySelector(selector);check(b,'Missing '+selector);b.click();tick();
      };
      const key=k=>{
        document.body.dispatchEvent(new KeyboardEvent('keydown',{key:k,code:k,bubbles:true,cancelable:true}));tick();
      };
      const {core,guests}=FarmSixCollegeGrid;
      const first=id=>({mullis:'Jason Mullis',pearson:'Jason Pearson','cynthia-clegg':'Cynthia'})[id]||
        FarmPeople.profile(id).called||FarmPeople.profile(id).first;
      const storage='six.sleeves.'+FarmLife.keyFor(FarmLife.profile,false);
      const cards=Object.fromEntries(guests.map(id=>[id,'Take '+id+' on the long walk home.']));
      localStorage.setItem(storage,JSON.stringify(cards));
      FarmLife.set('sixMusic','silent');
      const start=FarmSixNameless.start,fight=FarmSixFinal.start,travel=FarmSixWalk.create;
      let controls,hero,sideB,ensemble,combat,walking,fightCanvas,beat=0;
      const seats=new Map();
      // This suite exercises every possible party leader. Reuse the
      // rendering coverage in six-final.py after each leader appears.
      const stage=FarmSixAscension.stage;
      FarmSixAscension.stage=(...args)=>{
        const view=stage(...args),arena=view.arena;
        let painted=false;
        view.arena=(ctx,s)=>{
          if(!painted){arena(ctx,s);painted=true;}
        };
        return view;
      };
      FarmSixNameless.start=args=>{
        controls=args.controls;hero=args.drawHero;
        return sideB=start({...args,drawHero(d,id,x,y,time,opt){
          if(controls.dataset.ending==='home'){
            const pt=d.getTransform().transformPoint({x,y});
            seats.set(id,[pt.x,pt.y]);
          }
          hero(d,id,x,y,time,opt);
        }});
      };
      FarmSixWalk.create=args=>{walking=args.area?.leader;return travel(args);};
      FarmSixFinal.start=args=>{fightCanvas=args.d;ensemble=args.party;return combat=fight(args);};
      FarmSixProgress.setPreference(true);
      const save=()=>FarmLife.get('sixFeetApart');
      const load=file=>{
        FarmSixQuest.open({intent:'load',id:file.id});tick();
      };
      const fresh=id=>({phase:'adventure',map:5,seen:5,atNameless:true,reunion:true,done:[50,51,52],wins:[10,11],
        items:[],wear:{},falls:0,nameless:{step:0,intro:true},college:{completed:true,guest:id,tracks:[...core,id]}});
      function photo(w,h){
        const c=Object.assign(document.createElement('canvas'),{width:w,height:h,sixLeft:(w-352)/2});
        const d=c.getContext('2d');d.translate(c.sixLeft,(h-216)/2);
        seats.clear();sideB.draw(d,5,false);
        check(seats.size===ensemble.length,'Lost a person in the photograph');
        const used=new Set;
        for(const [id,[x,y]] of seats){
          const cell=x+' '+y;
          check(x>=12&&x<=w-12&&y>=32&&y<=h-3&&!used.has(cell),'Cropping '+id+' '+cell);
          used.add(cell);
        }

      }
      window.runGuest=(id,layout)=>{
        const initial=fresh(id);
        if(layout){
          initial.items=['watch','pick','pick'];initial.wear={jason:'watch',mei:'pick'};
        }
        load(FarmSixProgress.write(initial,'manual',null));
        check(mode()==='walk','Cannot resume '+id);key('y');
        const labels=[...root().querySelectorAll('[data-party]')].map(b=>b.textContent);
        check(labels.length>=36&&labels.length===new Set(labels).size,'Duplicate labels '+labels.join(','));
        check(labels.includes('YHWH')&&labels.slice(-2).join('/')==='Jason Mullis/Jason Pearson','Party names');
        for(const other of guests){
          const b=root().querySelector('[data-party="'+other+'"]');
          check(b?.textContent===first(other),'Wrong card '+other+' '+b?.textContent);
        }
        click('[data-party="'+id+'"]');
        check(mode()==='sleeve'&&root().innerText.includes(cards[id]),'Lost sleeve '+id);
        const portrait=root().querySelector('canvas');
        check(portrait.getContext('2d').getImageData(0,0,48,48).data.some(v=>v),'Blank '+id);
        if(layout){
          click('[data-change-gear]');click('[data-equip=watch]');
          check(save().wear[id]==='watch'&&!save().wear.jason,'Last watch should move from Jason');
          click('[data-equip=pick]');
          check(save().wear[id]==='pick'&&save().wear.mei==='pick','Use the second arcade token');
          key('Escape');check(mode()==='sleeve','Back from gear');
        }
        key('Escape');check(mode()==='friends','Back from the sleeve');
        click('[data-party="'+id+'"]');
        click('[data-lead="'+id+'"]');
        check(mode()==='walk'&&walking===id&&save().nameless.lead===id,'Lead '+id);
        key('y');click('[data-party="jason"]');click('[data-lead="jason"]');
        check(walking==='jason','Can’t switch back from '+id);
        key('y');click('[data-party="'+id+'"]');click('[data-lead="'+id+'"]');
        load(FarmSixProgress.entries()[0]);
        check(walking===id&&save().college.tracks.at(-1)===id,'Load '+id);
        const data=save();
        data.nameless={...data.nameless,step:4,xy:[305,69]};
        load(FarmSixProgress.write(data,'manual',null));tick();key('Enter');
        for(let i=0;i<70&&mode()!=='fight';i++){
          if(mode()==='mask')click('[data-skip-entrance]');else click('button');
        }
        check(mode()==='fight'&&ensemble[0]===id&&combat.inspect().lead===id,'Battle lead '+id);
        if(layout){
          const equipped=combat.inspect().heroes[0];
          check(equipped.accessory==='pick'&&equipped.power>FarmSixFinal.member(id).power,'Reloaded combat gear');
        }
        check(ensemble.length===labels.length&&new Set(ensemble).size===labels.length,'Roster '+id);
        sixFinalPilot();
        check(root().querySelector('.sb-threat')?.textContent.startsWith(first(id)),'Wrong attacker '+id);
        // As in six-final, advance the battle's own clock between
        // decisions. It always processes at most a quarter-second step.
        for(let i=0;i<400&&mode()==='fight';i++){
          check(combat.inspect().stage!=='lost','Lost as '+id);
          sixFinalPilot();if(mode()==='fight')combat.draw(fightCanvas,beat+=.25,true);
        }
        const result=combat.inspect();
        check(mode()==='home'&&result.saved===3&&result.served.includes(id)&&
              save().college.tracks.at(-1)===id,'Failed to win as '+id+' '+result.stage);
        if(layout){
          photo(352,480);photo(648,216);photo(352,216);
        }
        return result.served.length;
      };
    }""")
    guests=ev("FarmSixCollegeGrid.guests")
    assert len(guests)>=26 and {'rob','pearson','katharine'} <= set(guests)
    for guest in sorted(guests,key=lambda name:name!="kite"):
        p.request_gc()
        assert ev("id=>runGuest(id,id==='kite')",guest)>=8,guest
        assert not errors,errors
    p.close()
