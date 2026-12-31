"""Ordinary movement, street actions, passing lines and the independent status caption."""
import os
import runpy
from pathlib import Path

from playwright.sync_api import sync_playwright

family = runpy.run_path(str(Path(__file__).with_name("farm-habits.py")))
Howse, day = family["Howse"], family["day"]


def street(browser):
    h = Howse(browser, 9, 40)
    p = h.page
    p.evaluate("""() => {
      // Since 0.72 the HUD reserves its caption for a command or status.
      // Read passing lines with the actual room clock, just as weather does.
      const saved=FarmPassing.touch,paint=FarmPassing.paint;
      FarmPassing.paint=f=>{
        paint(f);
        window.passingLine=FarmPassing.caption(f.area,f.clock);
      };
      window.lastPass=null;
      FarmPassing.touch=(t,area,n)=>{
        window.lastPass=[t.id,area];
        return saved(t,area,n);
      };
      FarmGame.visitPlace('row-wash');
      FarmGame.note('At the wash house',1.5);
    }""")
    p.clock.run_for(900)
    assert day.data(p)["area"] == "row-wash"
    assert {"row:debbie", "row:breezy"} <= set(day.actors(p))
    context = p.locator("#farm-context")
    assert context.get_attribute("aria-live") == "polite"
    assert context.text_content() == "At the wash house"
    p.clock.run_for(1250)
    assert not context.text_content()
    first = p.evaluate("window.passingLine")
    assert first and first != "At the wash house" and not first.startswith("A  "), first
    p.clock.run_for(3500)
    second = p.evaluate("window.passingLine")
    assert second and second != first
    h.walk("turtle")
    assert p.evaluate("window.lastPass") == ["turtle", "row-wash"]
    assert p.locator('[data-choice="wait"]').count() == 1
    h.close()
    p.clock.run_for(230)
    assert "turtle" in p.locator("#farm-action").get_attribute("aria-label").lower()
    assert not h.errors, h.errors
    p.close()


def details(browser):
    h = Howse(browser, 10, 5)
    p = h.page
    p.emulate_media(reduced_motion="reduce")
    # Check the existing maps, all actual working pairs across a week,
    # and weather conditions without changing the hit or walk grids.
    coverage = p.evaluate("""() => {
  const D=FarmPassingData,B=FarmPassingBits,A=FarmPassingArt;
  const models={home:FarmHouses,town:FarmTown,garden:FarmTown,mark:FarmCall,jing:FarmJing,
    row:FarmRow,loop:FarmLoop,noon:FarmNoon,bindery:FarmBindery};
  const canvas=document.createElement('canvas');
  canvas.width=230;canvas.height=205;
  const d=canvas.getContext('2d'),p=FarmArt.brush(d);
  const exposures=['clear','rain','wind','fog','snow','cloud','unknown'];
  const tickets=new Set(),shapes=new Set(),scenes=new Set();
  for(const [area,kind] of Object.entries(D.base)){
    // Both expanded Wilmington rooms use FarmHouses, including the garden.
    const model=area==='parents-yard'?FarmHouses:models[kind];
    for(const [i,weather] of exposures.entries()){
      const time={...FarmDay.time(new Date(2026,i*2,9+i,[16,7,12,18,22,11,14][i])),weather};
      const map=model.make(area,time);
      const player={...map.spawn},actors=[];
      if(D.regions[kind]){
        for(const person of model.locals(area,time)){
          actors.push({person,id:person.id,kind:'person',...map.seats[actors.length]});
        }
      }
      const frame={d,p,area,map,time,clock:0,sprites:[],actors,player,
        camera:{x:Math.max(0,player.x-115),y:Math.max(0,player.y-100)},
        width:230,height:205,moving:false,near:null,sitting:null,selected:null};
      const snapshot=()=>JSON.stringify([map.targets,map.blocks,player,actors]);
      const before=snapshot(),q=D.profile(area,time);
      if(q.climate.sky!==weather)throw Error(area+' weather');
      // The loft and patio supply their own furnishings in FarmWilmington.
      const details=D.details[area]||[];
      if(!details.length&&!['parents-loft','parents-yard'].includes(area))throw Error(area+' missing details');
      for(const v of details){
        const key=area+'/'+v.id;
        const thing=B.picture(v.thing,q),other=B.picture(v.other,q);
        if(!A.pictures.has(thing)||other&&!A.pictures.has(other)||!B.gestures.has(v.motion))
          throw Error(key+' missing detail');
        if(!v.line||!v.end||v.line.length>37||v.end.length>37)throw Error(key+' long caption');
        shapes.add(key);
      }
      for(const {k} of B.shelves[area]||[])tickets.add(k);
      for(const n of [0,.9,5]){
        frame.sprites=[];frame.clock=n;
        FarmPassing.paint(frame);
        frame.sprites.forEach(v=>v.draw());
      }
      if(before!==snapshot())throw Error(area+' changed a map');
      scenes.add(area);
    }
  }
  const encounters=new Set(),DAYS=FarmDayOffData;
  for(const [zone,rooms] of Object.entries(D.regions)){
    for(const k of rooms){
      const area=zone+'-'+k;
      for(let day=1;day<=7;day++)for(let h=0;h<24;h++){
        const time=FarmDay.time(new Date(2026,5,day,h,0));
        const crew=models[zone].locals(area,time).map(person=>D.identity({person}));
        for(const x of crew){
          if(!D.solo[x]||!D.inTown(x))throw Error(area+' missing profile');
          for(const y of crew)if(x<y){
            if(!D.joint(x,y)?.length)throw Error('No pair for '+x+' '+y);
            encounters.add(x+'|'+y);
          }
        }
      }
    }
  }
  for(const k of DAYS.keys){
    const record=D.solo[k];
    if(!tickets.has(k)||record.memory.length!==2||!D.links[k]?.length)
      throw Error('Incomplete ticket '+k);
    if(DAYS.seven.includes(k)&&record.again.length!==4)throw Error(k+' return');
  }
  return [scenes.size,shapes.size,tickets.size,encounters.size];
}""")
    assert coverage[0] >= 55 and coverage[1] >= 270, coverage
    assert coverage[2] == 40 and coverage[3] >= 155, coverage
    # Every city has a real outdoor destination. Homes and the concert
    # hall must not get the full-screen weather effect.
    p.evaluate("""() => {
      for(const city of FarmTowns.all){
        const streets=[city.left,city.right].filter(FarmWeather.outdoor);
        if(!streets.length||streets.some(id=>FarmClimate.cityId(id)!==city.id))throw Error(city.id);
      }
      for(const id of ['seoul-concert','grandma','seattle-home','london-bank','exchange-office','iv-room'])
        if(FarmWeather.outdoor(id))throw Error('Weather indoors in '+id);
      if(FarmClimate.cityId('exchange-office')!=='sandiego')throw Error('Night shift moved to Wall Street');
      const time=FarmDay.time(new Date(2026,0,7,9,15)),local=FarmClimate.local,paint=FarmPassingSky.paint;
      const d=document.createElement('canvas').getContext('2d'),p=FarmArt.brush(d);
      try {
        for(const area of ['yard','rabbit','parents-yard','parents']){
          const city=area.startsWith('parents')?'wilmington':'austin';
          const map=(area==='yard'?FarmTown:FarmHouses).make(area,time);
          const frame={area,time,map,d,p,clock:3,sprites:[],actors:[],player:{...map.spawn},
            camera:{x:0,y:0},width:250,height:205};
          let sky;
          FarmPassingSky.paint=(f,q,s,still)=>{
            sky=q.climate;
            if(!sky.wet&&(s.steps.length||s.sky.length))throw Error('Stale drops in '+area);
            paint(f,q,s,still);
          };
          for(const kind of ['rain','cloud','rain','unknown','clear']){
            FarmClimate.local=id=>({kind:id===city?kind:'snow',temp:null,wind:null});
            // An observation can expire silently between two refreshes.
            if(kind!=='unknown')window.dispatchEvent(new CustomEvent('weather-report',{detail:city}));
            FarmPassing.paint(frame);
            if(sky.sky!==kind||sky.wet!==(kind==='rain')||sky.sunny!==(kind==='clear')||sky.cold)
              throw Error(area+' expected '+kind+' got '+JSON.stringify(sky));
          }
        }
      } finally { FarmClimate.local=local;FarmPassingSky.paint=paint; }
    }""")
    # One observation reaches the other character a single time. A busy
    # resident or player keeps the original action. Check the still pixels.
    assert p.evaluate("""() => {
  const D=FarmPassingData,B=FarmPassingBits,T=FarmPassing;
  const canvas=document.createElement('canvas');
  canvas.width=350;canvas.height=264;
  const d=canvas.getContext('2d'),p=FarmArt.brush(d);
  const area='row-wash',time=FarmDay.time(new Date(2026,5,8,9,30));
  let now=10;
  const person=k=>({kind:'person',id:'row:'+k,person:FarmRow.person(k),x:148,y:148,face:'down'});
  const make=(a,opts={})=>({area,time,d,p,map:FarmRow.make(area,time),actors:[a],player:{x:158,y:182},
    camera:{x:0,y:0},width:350,height:264,moving:false,clock:now,sprites:[],...opts});
  const paint=(f,delta=1)=>{
    f.clock=now+=delta;f.sprites=[];d.clearRect(0,0,350,264);
    T.paint(f);f.sprites.forEach(sprite=>sprite.draw());return T.caption(f.area,now);
  };
  if(D.identity({id:'someone',person:{name:'Mei'}}))throw Error('Guessed a role from a name');
  if(D.identity({person:{relation:'sister'}})!=='sibling')throw Error('Missing sibling');
  const sender=person('debbie'),a=make(sender);
  paint(a);T.touch(sender,area,now);
  const note=D.links.debbie[0];
  if(paint(a)!==note.from)throw Error('Missing greeting');
  const b=make(person('breezy'));
  paint(b);
  if(paint(b)!==note.to||paint(b,4)!==note.beat)throw Error('Missing reply');
  if(T.caption('town',now)||paint(b,6))throw Error('Caption stayed');
  const again=make(person('breezy'));paint(again);
  if(paint(again)===note.to)throw Error('Replayed a passing line');
  for(const condition of [{asleep:true},{bed:{}},{trip:{}},{task:{pair:true}},
      {task:{secret:true}},{task:{shimmer:true}},{carried:true},{bubble:1}]){
    const f=make({...person('debbie'),...condition});
    paint(f);if(paint(f))throw Error('Interrupted someone');
  }
  for(const busy of [{moving:true},{near:{}},{selected:{}},{sitting:{kind:'work'}},{sitting:{kind:'bed'}}]){
    const f=make(person('debbie'),busy);
    paint(f);if(paint(f))throw Error('Interrupted a command');
  }
  const recording=make(person('debbie'),{time:{...time,recording:true}});
  paint(recording);if(paint(recording)||recording.sprites.length)throw Error('Changed a recording');
  const earlier=make(person('debbie'));
  paint(earlier);paint(earlier);paint(earlier,6);
  const book=Object.fromEntries(FarmDayOffData.keys.map(k=>[k,{i:1,after:{i:0}}]));
  FarmLife.set('dayOff',{book});
  const initial=JSON.stringify(FarmLife.get('dayOff'));
  for(const k of FarmDayOffData.keys){
    const obj=B.token(k),profile=D.solo[k];
    if(obj!==(profile.again?.[2]||profile.memory[1])[1])throw Error(k+' wrong object');
  }
  const seen=make(person('debbie'));
  paint(seen);
  const line=paint(seen),later=paint(seen,4);
  if(![D.solo.debbie.again[2],D.solo.debbie.memory[1]].some(q=>q[2]===line&&q[3]===later))
    throw Error('The outing did not come back');
  const pixels=()=>canvas.toDataURL();
  const still=make(person('sakura'));
  paint(still);paint(still);
  const before=pixels();paint(still,.73);
  if(before!==pixels())throw Error('Reduced motion moved');
  return initial===JSON.stringify(FarmLife.get('dayOff'));
}""")
    assert not h.errors, h.errors
    p.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"), args=["--no-sandbox"])
        street(browser)
        details(browser)
        browser.close()
    print("In Passing passed.")
