/* A search is a single trip. Follow is a separate, ongoing action. */
'use strict';
window.FarmSpaceSearch=(()=>{
  const pad=n=>String(n).padStart(2,'0');
  const months='january february march april may june july august september october november december'.split(' ');
  function moments(input,date,time){
    const hits=[],seen=new Set();
    function suggest(name,stamp){
      if(seen.has(stamp)||stamp!=='home'&&!FarmVoid.plan(stamp))return;
      seen.add(stamp);
      hits.push({id:'moment-'+hits.length,type:'moment',name,stamp,children:[],path:[stamp==='home'?'Return to the current time':stamp===name?'Change time here':stamp]});
    }
    const q=input.trim().toLowerCase().replace(/,/g,'').replace(/\s+/g,' ');
    for(const [key,offset] of [['now',null],['today',0],['tomorrow',1],['yesterday',-1],['noon','12:00'],['midnight','00:00']]){
      if(!key.startsWith(q)||q.length<2)continue;
      const now=window.FarmWorld?.now?.()||new Date();
      const day=new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()+Number(offset||0)));
      suggest(key[0].toUpperCase()+key.slice(1),offset===null?'home':typeof offset==='string'?date+' '+offset:day.toISOString().slice(0,10)+' '+time);
    }
    let day=q,hour=time;
    const clock=/(?:^|[ t])(\d{1,2})(?::(\d\d))?\s*(am|pm)?$/.exec(day);
    if(clock&&(clock[2]||clock[3])){
      const h=+clock[1];
      if(clock[3]&&(h<1||h>12)||h>23||+clock[2]>59)return hits;
      hour=pad(clock[3]?h%12+(clock[3]==='pm'?12:0):h)+':'+(clock[2]||'00');
      day=day.slice(0,clock.index).trim();
      if(!day)day=date;
    }
    const iso=/^(\d{4})(?:[-/](\d{1,2})(?:[-/](\d{1,2}))?)?$/.exec(day);
    const us=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(day);
    const month=/^([a-z]{3,9})(?: (\d{1,2})(?:st|nd|rd|th)?)?(?: (\d{4}))?$/.exec(day);
    if(iso)day=iso[1]+'-'+pad(iso[2]||1)+'-'+pad(iso[3]||1);
    else if(us)day=us[3]+'-'+pad(us[1])+'-'+pad(us[2]);
    else if(month){
      const m=months.findIndex(n=>n.startsWith(month[1]));
      if(m<0)return hits;
      day=(month[3]||date.slice(0,4))+'-'+pad(m+1)+'-'+pad(month[2]||1);
    }else return hits;
    suggest(day+' '+hour,day+' '+hour);
    return hits;
  }
  function residents(world,fold){
    const names=new Map();
    const add=(name,place,alias='',role='')=>{
      const key=fold(name);
      if(!key||key===fold(FarmLife.names[FarmLife.role])&&!window.FarmNameless?.active)return;
      let r=names.get(key);
      if(!r){
        r={id:'person-'+(role||names.size),type:'person',name,key,terms:'',path:['Person'],children:[]};
        names.set(key,r);
      }
      if(role)r.role=role;
      if(alias)r.terms+=' '+fold(alias);
      if(place&&!r.place){r.place=place.id;r.path=[place.title];}
    };
    for(const role of new Set([...FarmFollow.roles,...FarmTogether.members()])){
      if(role!==FarmLife.role&&FarmLife.names[role])add(FarmLife.names[role],null,role==='mei'?'Mei Mei 梅玫':'',role);
    }
    for(const person of FarmOverworld.people(world).sort((a,b)=>a.priority-b.priority)){
      add(person.title,person.place,person.alias);
    }
    for(const c of FarmKin.roster()){
      const key=FarmFamilyHistory.find(c.id,world.time)?.door;
      const place=key&&world.byId.get(key);
      if(place)add(c.name,place);
    }
    const trip=world.time.returnTrip;
    if(trip)for(const person of names.values()){
      if(FarmReturnTrip.party.includes(person.role))person.path=[trip.label];
    }
    return names;
  }
  function jump(hit,fold){
    if(!FarmSpaceTime.allowed())return;
    const role=hit.role,live=role&&FarmTogether.pose(role);
    // A household imported from contacts can have a modern routine even
    // when the player just selected a date in Mei Mei's college years.
    if(!live&&role==='mei'&&FarmDay.time().preview){
      const stop=FarmFamilyHistory.residence(role,FarmDay.time());
      if(FarmMonterey.has(stop)){
        FarmGame.visitPlace(stop);
        return FarmGame.landBeside(hit.name);
      }
    }
    if(live||role&&FarmFollow.roles.includes(role)){
      if(FarmGame.joinTrail(live||FarmGame.localTrail(role)))return;
      if(live)return FarmGame.note('That door is closed right now.',3);
    }
    // Resolve a second time after a date change or the end of a shift.
    const world=FarmOverworld.world(),fresh=residents(world,fold).get(hit.key);
    const p=world.byId.get(fresh?.place);
    if(!p)return FarmGame.note('No visit available at this time.',3);
    const k=p.id.slice(5);
    if(p.id.startsWith('flat-')&&FarmFlatLife.valid(k)&&FarmFlatLife.own())FarmFlatLife.visit(k,{direct:true});
    else FarmOverworld.visit(p);
    FarmGame.landBeside(fresh.name);
  }
  function create(entries,w,fold){
    let people;
    const places=[...entries.values()].filter(r=>r.parent);
    return (input,date,time)=>{
      const q=fold(input),words=q.split(' ');
      people??=residents(w,fold);
      const results=moments(input,date,time),ranked=[];
      for(const r of [...people.values(),...places]){
        const person=r.type==='person',city=r.type==='city';
        const alias=r.terms.trim().split(' ');
        const score=r.key===q||fold(r.id.replace(/^place-/,'').trim())===q||person&&alias.includes(q)?0:
          r.key.startsWith(q)?1:city&&alias.includes(q)?2:
          r.key.split(' ').some(s=>s.startsWith(q))?3:
          q.length>1&&r.key.includes(q)?4:
          words.length>1&&words.every(s=>r.key.includes(s))?5:
          q.length>1&&words.every(s=>r.terms.includes(s))?6:
          !person&&words.length>1&&words.every(s=>(r.key+' '+r.terms+' '+r.context).includes(s))?7:8;
        if(score===8)continue;
        let top=r;
        while(top.parent&&top.parent.type!=='region')top=top.parent;
        const remote=!person&&top.type==='city'&&top.id!==FarmTowns.key&&top!==r;
        if(remote&&(top.key.startsWith(q)||top.terms.split(' ').includes(q)))continue;
        const hit=person?{...r,visit:()=>jump(r,fold)}:r;
        ranked.push({hit,score,remote:remote?top.id:'',priority:city?0:r.role?1:person?2:remote?4:3});
      }
      ranked.sort((a,b)=>a.score-b.score||a.priority-b.priority||a.hit.name.localeCompare(b.hit.name));
      const shown=new Set();
      for(const {hit,score,remote} of ranked){
        if(remote&&score>0&&hit.type!=='air'&&(q.length<=2||score>4)){
          if(shown.has(remote))continue;
          shown.add(remote);
        }
        results.push(hit);
      }
      return results;
    };
  }
  return {create};
})();
