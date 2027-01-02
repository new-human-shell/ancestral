/* Susie and Mark's clock and household visits. The Christmas afternoon
   tableau below is independent of the repeatable overnight routine. */
'use strict';
window.FarmWilmingtonVisit=(()=>{
  const adults=['mei','jason','ramya'],party=[...adults,'luna'];
  const inside=place=>['parents','parents-up','parents-loft'].includes(place);
  const atHouse=place=>inside(place)||place==='parents-yard';
  const laterKey='wilmingtonFamilyStay';
  // Time travel can host its own visit without moving the live family.
  let rehearsal,formatter,minute,wallClock;
  function eastern(){
    const now=FarmWorld.instant(),key=Math.floor(now/60000);
    if(key!==minute){
      formatter??=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hourCycle:'h23',
        year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'});
      const a=Object.fromEntries(formatter.formatToParts(now).map(p=>[p.type,Number(p.value)]));
      wallClock=FarmDay.time(new Date(a.year,a.month-1,a.day,a.hour,a.minute));
      minute=key;
    }
    return wallClock;
  }
  function local(t){
    return t.wilmington?{...t,...t.wilmington}:t;
  }
  const activeStay=(saved,now)=>!!(saved&&saved.profile===FarmLife.profile?.id&&
    now>=saved.start&&(saved.until==null||now<saved.until)&&!FarmLife.visiting);
  function liveStay(){
    return window.FarmTogether?.familyActive()?FarmTogether.staying():activeStay(FarmLife.get(laterKey),FarmWorld.instant());
  }
  function annotate(t){
    const w=t.preview?t:eastern();
    t.wilmingtonStay=t.preview?activeStay(rehearsal,Date.UTC(t.year,t.month,t.day,0,t.minutes)):liveStay();
    if(!t.preview){
      const {minutes,label,day,month,year,dayOfWeek,bedtime,late,night,sleep,meiSleep,ramyaSleep,nap,breakfast}=w;
      t.wilmington={minutes,label,day,month,year,dayOfWeek,bedtime,late,night,sleep,meiSleep,ramyaSleep,nap,breakfast};
    }
    if(visiting(t))t.key+='.visit.'+[w.bedtime,w.night,w.late,w.sleep,w.meiSleep,w.ramyaSleep,w.nap].join('.');
    return t;
  }
  const visiting=t=>!t.recording&&(t.wilmingtonStay||FarmTowns.holiday(t));
  const bedtime=t=>visiting(t)&&(t.wilmington||t).bedtime;
  function resident(){
    if(FarmLife.visiting)return FarmLife.household&&party.includes(FarmLife.role);
    const role=FarmLife.role;
    // A joined player uses the server's assigned character. A guest's
    // chosen name or portrait never confers a key to this house.
    if(FarmTogether.familyActive()&&typeof FarmTogether.resident()==='boolean')return FarmTogether.resident();
    if(/^p[a-f0-9]{12}$/.test(role))return FarmDay.parents(FarmJoin.castId(role));
    return party.includes(role)||FarmDay.parents(role);
  }
  function locked(place,t){
    if(!inside(place)||resident())return false;
    if(bedtime(t))return true;
    // A private clock cannot open the shared house during live quiet hours.
    return t.preview&&FarmTogether.familyActive()&&eastern().bedtime&&
      (FarmTowns.liveHoliday()||FarmTogether.staying());
  }
  const message='Luna’s asleep. Family only until 6:45 AM.';
  function canStay(area,t){
    return inside(area)&&!FarmLife.visiting&&adults.includes(FarmLife.role)&&!FarmYears.future()&&
      !FarmTowns.holiday(t)&&FarmDogs.day(t)>=20270102;
  }
  function toggle(){
    const t=FarmDay.time(),area=FarmGame.inspect().area;
    if(!canStay(area,t))return;
    const start=t.preview?Date.UTC(t.year,t.month,t.day,0,t.minutes):FarmWorld.instant();
    const stay=t.wilmingtonStay?null:{profile:FarmLife.profile.id,start};
    if(t.preview)rehearsal=stay;
    else if(FarmTogether.familyActive())FarmTogether.setStay(!!stay);
    else if(!FarmLife.set(laterKey,stay))return;
    closeModal();FarmGame.changeTime();
    FarmGame.note(stay?'The four of you are staying at Susie and Mark’s.':'The family stay has ended.',4);
  }
  function travel(area,t){
    // Launch briefly builds the home lane before restoring the actual stay.
    if(!area||!t.wilmingtonStay||!party.includes(FarmLife.role))return;
    const city=FarmTowns.has(area)?FarmTowns.key:FarmTowns.cityFor(area);
    const away=area==='rabbit'||area==='upstairs'||city&&city!=='wilmington';
    if(!t.preview&&FarmTogether.familyActive()){
      if(!away||!adults.includes(FarmLife.role))return;
      FarmTogether.setStay(false);
      return true;
    }
    const stay=t.preview?rehearsal:FarmLife.get(laterKey);
    if(!stay)return;
    // Upgrade an active legacy stay on the next local visit. Do not
    // resurrect expired records, or carry a preview onto the live clock.
    if(!away&&stay.until==null)return;
    const next=away?null:{profile:stay.profile,start:stay.start};
    if(t.preview)rehearsal=next;else FarmLife.set(laterKey,next);
    return !!away;
  }
  const scene={
    mei:{x:487,y:209,face:'right',draw:sofa},
    mark:{x:487,y:258,face:'right',draw:dinner,clothes:{shirt:3,shirtColor:'#19191f',pantsColor:'#4f6882'}},
    ramya:{x:508,y:169,face:'down',clothes:{seated:true}},
    luna:{x:517,y:233,face:'right',clothes:{shirtColor:'#c68239'}},
    susie:{x:585,y:231,face:'left',draw:reach}
  };
  const present=new Map();
  const active=t=>!t.preview&&!t.recording&&t.liveHoliday&&FarmTowns.vacation(t)&&FarmYears.age()===3&&
    FarmWorld.instant()>=Date.UTC(2026,11,30,5)&&!bedtime(t);
  const staying=a=>a.rest===Infinity&&!a.walking&&!a.carried&&!a.trip&&!a.bed&&!a.task&&
    a.x===a.anchor.x&&a.y===a.anchor.y;
  function prepare(actors,t,passable){
    if(!active(t))return;
    for(const [role,spot] of Object.entries(scene)){
      // A room rebuild may keep a seated guest, but never call one back.
      const a=actors.find(a=>a.role===role),old=present.get(role);
      if(present.has(role)&&(!old||!staying(old)||old.id!==a?.id)){present.set(role,null);continue;}
      if(!a||a.online||a.carried||a.bed||a.asleep||a.trip||a.task||a.anchor.fixed||
          !passable(spot.x,spot.y,a)){
        if(old)present.set(role,null);
        continue;
      }
      const {x,y,face,draw,clothes}=spot;
      const person=clothes?{...a.person,streetTint:'#visit',appearance:{...a.person.appearance,...clothes}}:a.person;
      const pose={person,draw};
      Object.assign(a,{x,y,face,rest:Infinity,anchor:{x,y,face,fixed:true,still:who=>staying(who)&&pose}});
      present.set(role,a);
    }
  }
  // Bend at the hip, retaining each guest's actual jeans and shoes.
  function sofa(d,p,src,x,y){
    p.ellipse(x+2,y-1,10,2,'#231c364d');
    d.drawImage(src,0,26,24,6,x-4,y-6,24,6);
    d.drawImage(src,0,25,24,7,x-7,y-5,24,7);
    d.drawImage(src,10,25,4,3,x-3,y-6,10,3);
    d.drawImage(src,0,0,24,24,x-13,y-28,24,24);
  }
  function dinner(d,p,src,x,y,clock){
    sofa(d,p,src,x,y);
    const {ellipse:e,rect:r}=p;
    e(x+8,y-6,8,3,'#302538');e(x+8,y-7,8,3,'#aabb66');e(x+8,y-7,6,2,'#fff5ce');
    r(x+5,y-10,5,3,'#9e5130');r(x+5,y-10,3,1,'#f4ab55');
    r(x+10,y-9,3,2,'#568749');r(x+9,y-8,2,1,'#efba42');
    const lift=clock%6>4;
    r(x+2,y-8,4,3,'#24212e');r(x+4,y-(lift?10:8),3,3,'#e4a07b');
    if(lift){r(x+5,y-13,1,4,'#dfebea');r(x+4,y-14,3,2,'#e09850');}
  }
  function reach(d,p,src,x,y){
    p.ellipse(x,y+1,7,2,'#27182f55');
    // Susie is leaning in from the right edge of the coffee table.
    d.drawImage(src,0,0,24,15,x-18,y-29,24,15);
    for(let i=0;i<6;i++)d.drawImage(src,0,15+i*2,24,2,x-17+i,y-14+i*2,24,2);
    d.drawImage(src,0,27,24,5,x-12,y-4,24,5);
    p.rect(x-15,y-8,10,3,'#9d5944');p.rect(x-16,y-8,10,2,'#efbb8e');
    p.rect(x-17,y-9,4,2,'#ffd2a0');
  }
  // Reuse the actual field clothes and faces. A paused clock or a connected
  // player may have replaced a stand-in since this room was first drawn.
  function wall(side,{sprite,e,r,line}){
    if(!sprite||side===2||!present.size)return;
    const now=FarmDay.time();
    if(!active(now))return;
    const live=FarmGame.inspect();
    if(live.area!=='parents'||!active(live.time))return;
    const remote=window.FarmTogether?.peerRole()?.split(',')||[];
    function figure(role,x,y,face='down'){
      const a=present.get(role),pose=a?.anchor.still?.(a);
      if(!pose||a.asleep||a.online||remote.includes(role)||role===FarmLife.role||
         !live.actors.some(p=>p.id===a.id&&p.x===a.x&&p.y===a.y&&!p.trip&&!p.bed&&!p.carried))return;
      const person=pose.person;
      const clothes={...appearanceFor(person),seated:face==='down'};
      const src=FarmSprites.create(clothes,Number(person.avatar)||0,currentAge(person),false,person.whorl).frame(face,0);
      e(x,y-1,15,2,'#27192d4f');
      if(role==='susie'){
        const canvas=document.createElement('canvas');
        canvas.width=36;canvas.height=34;
        const d=canvas.getContext('2d');
        reach(d,FarmArt.brush(d),src,22,32);
        sprite(canvas,x-44,y-64,72,68);
      }else sprite(src,x-24,y-62,48,64);
      return true;
    }
    if(side===0)figure('ramya',58,139);
    if(side===1){
      figure('luna',29,141,'right');
      figure('susie',121,139,'left');
    }
    if(side===3){
      // Seen from the coffee table, the front end of the couch is on the left.
      figure('mei',211,139);
      if(figure('mark',114,139)){
        e(114,125,14,4,'#271b2d');e(114,123,14,4,'#aabb66');e(114,122,12,3,'#fff5ce');
        e(109,120,5,3,'#a45e38');r(106,118,6,2,'#f6bd69');
        e(117,121,4,2,'#78a04e');r(117,118,3,3,'#5c793e');
        line(121,120,126,113,'#dee2e1');r(125,111,3,3,'#dca053');
      }
    }
  }
  return {adults,party,inside,atHouse,annotate,local,liveStay,visiting,bedtime,locked,message,canStay,toggle,travel,prepare,wall};
})();
