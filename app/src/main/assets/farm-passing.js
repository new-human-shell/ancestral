/* In Passing
   Stay a step outside an ordinary conversation and see what was
   happening before you came in. Picking up the controller always wins.
   No timers, new targets, changes to schedules or writes to the save. */
'use strict';
window.FarmPassing=(()=>{
  const D=FarmPassingData,B=FarmPassingBits,S=FarmPassingSky,P=FarmPassingPlay;
  const {has,mod,names,near}=D;
  const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const movingObjects=new Set(['race','roll','pass','throw','exchange','trade','share','measure','coil','together','teach']);
  const noBook=(k,l)=>k==='jing'&&l==='ruth'||k==='ruth'&&l==='jing';
  const isCall=k=>k==='mark'||k==='susie';
  const people=new WeakMap();
  let room=null;
  const paintedSky=(area,clock)=>!!room&&room.area===area&&room.clock===clock&&room.q.outside;
  window.addEventListener('weather-report',e=>{
    if(room&&FarmClimate.cityId(room.area)===e.detail)room.refresh=true;
  });
  function owner(){
    // Scope the handful of observations to this play session. Do not
    // look up a name, profile identifier, message or address.
    const active=FarmLife.profile;
    return active&&typeof active==='object'?active:FarmLife;
  }
  function record(q,clock){
    const player=owner(),old=people.get(player);
    if(old&&old.day===q.climate.day&&old.role===q.role&&old.age===q.age&&old.time<=clock)return old;
    const s={day:q.climate.day,role:q.role,age:q.age,time:clock,
      counts:new Map(),last:new Map(),notes:new Map(),tickets:new Map()};
    people.set(player,s);
    return s;
  }
  function step(s,key){
    const i=s.counts.get(key)||0;
    s.counts.set(key,i+1);
    return i;
  }
  function choose(s,key,variants,salt=0){
    if(!variants?.length)return null;
    const which=mod(step(s,key)+salt,variants.length);
    const item=variants[which];
    const picked=variants.length>1&&s.last.get(key)===item?variants[(which+1)%variants.length]:item;
    s.last.set(key,picked);
    return picked;
  }
  function callBusy(q,k){
    const h=q.lived;
    return isCall(k)&&!FarmYears.future()&&(h.echo||h.away||h.shift==='ring'||h.shift==='kitchen');
  }
  function linkPossible(q,link){
    if(noBook(link.x,link.y)&&q.lived.book!==2)return false;
    if(callBusy(q,link.x)||callBusy(q,link.y))return false;
    return true;
  }
  function passOn(r,k){
    const list=D.links[k];
    if(!list)return null;
    const {history:s,q}=r;
    const note=choose(s,'out.'+k,list.filter(v=>linkPossible(q,v)),q.climate.day);
    if(note){
      // One small thread per person, with at most eight in circulation.
      // The note is a reference to a fixed bit of game writing.
      s.notes.delete(note.y);
      if(s.notes.size>=8)s.notes.delete(s.notes.keys().next().value);
      s.notes.set(note.y,note);
    }
    return note;
  }
  function collect(r,k){
    const s=r.history,note=s.notes.get(k);
    if(!note||!linkPossible(r.q,note))return null;
    s.notes.delete(k);
    return ['inspect',note.item,note.to,note.beat];
  }

  function start(f,q){
    return {area:f.area,map:f.map,actors:f.actors,q,age:q.age,role:q.role,
      history:record(q,f.clock),bits:B.start(q,f.map),sky:S.start(q,f.map),clock:f.clock,
      lastTime:q.t.minutes,settle:f.clock+.58,turns:0,quietUntil:0,
      stopX:f.player.x,stopY:f.player.y,last:0,scene:null,request:null,hot:null,until:0,
      refresh:false,speaking:false,checkTime:0,passing:null,glimpse:f.clock+.1};
  }
  function retell(f,r){
    const t=f.time,q=r.q;
    if(!r.refresh&&r.lastTime===t.minutes&&t.day===q.t.day&&t.month===q.t.month&&t.year===q.t.year&&
      t.weather===q.t.weather&&t.sky===q.t.sky&&
      (t.weather||t.sky||q.climate.sky===FarmClimate.local(FarmClimate.cityId(f.area),t).kind))return r;
    const story=D.profile(f.area,t),day=q.climate.day===story.climate.day;
    if(!day||story.climate.shift!==q.climate.shift||story.lived.shift!==q.lived.shift)return start(f,story);
    const sky=q.climate.sky!==story.climate.sky;
    r.q=story;
    if(sky)r.sky=S.start(story,f.map);
    r.bits=B.start(story,f.map);
    r.refresh=false;
    r.lastTime=t.minutes;
    return r;
  }
  function freshTicket(r,k){
    const v=D.visit(k);
    if(!v)return false;
    const stamp=v.i*3+(v.after===0?1:v.after===1?2:0);
    return r.history.tickets.get(k)===stamp?false:stamp;
  }
  function known(k){
    const v=D.visit(k);
    if(!v)return [];
    const profile=D.solo[k],again=(v.after===0||v.after===1)&&profile.again?.[2*v.i+v.after];
    return [again,profile.memory?.[v.i]].filter(Boolean);
  }

  // A choice, a job in progress or an age can lead the first encounter.
  // Keep the plain day in rotation. Seeing the same person another time
  // will not pin them to yesterday's answer.
  function ordinary(r,a,k,request){
    const s=r.history,q=r.q,w=q.climate,book=D.solo[k];
    const n=D.hash(k)+w.day+w.hour;
    const special=names(book.specific?.(q));
    if(special.length)return choose(s,'specific.'+k,special,n);
    const reply=collect(r,k);
    if(reply)return reply;
    const visit=known(k),welcomed=request?.key===k;
    if(welcomed){
      const count=step(s,'met.'+k);
      if(request.note&&linkPossible(q,request.note)&&count%3!==1){
        const {from,item}=request.note;
        return ['offer',item,from,''];
      }
      if(visit.length&&count%3===1)return choose(s,'known.'+k,visit);
      if(book.touch)return choose(s,'hello.'+k,names(book.touch),n);
    }
    // Soft proof of a choice made earlier in this same day. Someone
    // you passed on the way to the bus can notice the trip on the way
    // back. Later encounters mix that answer with their normal life.
    if(visit.length){
      const stamp=freshTicket(r,k);
      if(stamp!==false){
        s.tickets.set(k,stamp);
        s.last.set('known.'+k,visit[0]);
        s.last.set('one.'+k,visit[0]);
        return visit[0];
      }
    }
    const memory=book.recall?.(q.lived)?.filter(Boolean)||[];
    const event=step(s,'life.'+k);
    const season=book[w.sky]||(w.wet?book.wet:null)||(w.cold?book.cold:null);
    const shift=w.night?book.night:w.morning?book.morning:w.lunch?book.lunch:null;
    const job=book.jobs?.[a.task?.prop],age=book.ages?.[q.age];
    const day=names(book.day);
    const tracks=[];
    if(visit.length)tracks.push(['known',visit,0]);
    if(memory.length)tracks.push(['recall',memory,n]);
    if(job)tracks.push(['job',names(job),n]);
    if(k==='luna'&&age)tracks.push(['years',names(age),n]);
    if(season)tracks.push(['sky',names(season),n]);
    if(shift)tracks.push(['hour',names(shift),n]);
    if(k!=='luna'&&age)tracks.push(['years',names(age),n]);
    tracks.push(['day',day,n]);
    if(day.length>1&&tracks.length>2)tracks.push(['day',day,n]);
    const index=visit.length||memory.length||job||k==='luna'?event:mod(n,tracks.length)+event;
    for(let i=0;i<tracks.length;i++){
      const [track,pool,salt]=tracks[mod(index+i,tracks.length)];
      const moment=choose(s,track+'.'+k,pool,salt);
      if(moment&&(moment!==s.last.get('one.'+k)||i===tracks.length-1)){
        s.last.set('one.'+k,moment);
        return moment;
      }
    }
    return null;
  }
  function available(f,a){
    if(!D.active(a,f.clock))return false;
    if(f.time.countdown&&(a.role==='luna'||a.role==='mei'))return false;
    if(a.greetPath?.length||a.countPath?.length)return false;
    if(a.x<f.camera.x+6||a.y<f.camera.y+13||a.x>f.camera.x+f.width-6||a.y>f.camera.y+f.height-2)return false;
    return true;
  }
  function crowd(f,a,b){
    const x=b.x-a.x,y=b.y-a.y,len=x*x+y*y;
    const crosses=t=>{
      if(t===a||t===b||t.carried)return false;
      const d=(((t.x-a.x)*x+(t.y-a.y)*y)/len);
      return d>.05&&d<.95&&D.minDistance(t.x,t.y,a.x+x*d,a.y+y*d)<13*13;
    };
    if(crosses(f.player))return true;
    for(const t of f.actors)if(crosses(t))return true;
    return false;
  }
  function company(r,f,a,k){
    const list=[];
    for(const b of f.actors){
      if(b===a||!available(f,b)||near(a,b,19)||!near(a,b,r.q.district?324:182)||
         !near(f.player,b,r.q.district?315:177))continue;
      const l=D.identity(b),all=l&&D.joint(k,l);
      if(!all)continue;
      const both=all.filter(p=>!p.predicate||p.predicate(r.q));
      if(!both.length)continue;
      const clear=D.sharesFloor(a,b,f.map);
      if(!clear&&(!r.q.district||!D.sharesFloor(f.player,b,f.map)))continue;
      // A pair across the room can call to one another, even with a
      // table in the way. Nothing ever travels across that table.
      const far=!clear||!near(a,b,122)||crowd(f,a,b);
      list.push({b,l,both,far,distance:D.minDistance(b.x,b.y,a.x,a.y)});
    }
    if(!list.length)return null;
    list.sort((x,y)=>x.distance-y.distance);
    const {b,l,both,far}=list[mod(step(r.history,'neighbor.'+k),list.length)];
    const joint=k<l?k+'.'+l:l+'.'+k;
    const pick=choose(r.history,'pair.'+joint,both,r.q.climate.day);
    const same=far&&movingObjects.has(pick.scene[0]);
    const moment=same?[pick.scene[0]==='teach'?'copy':'same',...pick.scene.slice(1)]:pick.scene;
    return pick.a===k?{a,b,k,l,moment}:{a:b,b:a,k:l,l:k,moment};
  }
  function listen(f,r){
    let a=null,k='',best=Infinity;
    const request=r.request,s=r.history;
    for(const other of f.actors){
      if(!available(f,other)||!near(f.player,other,88))continue;
      const id=D.identity(other);
      if(!id||!has(D.solo,id))continue;
      if(!D.sharesFloor(f.player,other,f.map))continue;
      const d=D.minDistance(f.player.x,f.player.y,other.x,other.y);
      const bonus=other===request?.actor?18000:s.notes.has(id)?8000:0;
      const score=d-bonus;
      if(score<best){best=score;a=other;k=id;}
    }
    if(!a)return null;
    if(request?.actor===a||s.notes.has(k)){
      const moment=ordinary(r,a,k,request);
      return moment?{a,k,moment}:null;
    }
    const turn=step(s,'chance.'+k);
    // A new ticket or handoff gets seen before the regular exchanges.
    const privateTurn=freshTicket(r,k)!==false||!turn&&D.solo[k].recall?.(r.q.lived).some(Boolean);
    if(!privateTurn&&mod(turn+D.hash(k)+r.q.climate.day,3)!==2){
      const pair=company(r,f,a,k);
      if(pair)return pair;
    }
    const moment=ordinary(r,a,k);
    return moment?{a,k,moment}:null;
  }

  function objectTurn(f,r,request){
    let nearest=null,best=Infinity;
    for(const spot of r.bits.admitted){
      const {target,spot:v}=spot;
      if(!target||!v.line||!S.onCamera(v.x,v.y,f,5))continue;
      if(request&&request.spot!==v)continue;
      if(!request&&v===r.last)continue;
      const d=D.minDistance(f.player.x,f.player.y,target.x,target.y);
      if(d>=(request?82:49)**2||d>=best)continue;
      if(!D.sharesFloor(f.player,target,f.map))continue;
      best=d;nearest=v;
    }
    if(!nearest)return null;
    const v=nearest;
    return {spot:v,moment:[v.motion,B.picture(v.thing,r.q),v.line,v.end]};
  }
  function close(f,r,v){
    if(v.spot)return S.onCamera(v.spot.x,v.spot.y,f,12);
    if(!available(f,v.a)||!f.actors.includes(v.a))return false;
    if(v.b&&(!available(f,v.b)||!f.actors.includes(v.b)))return false;
    const either=near(f.player,v.a,101)||v.b&&near(f.player,v.b,101);
    if(!either)return false;
    // A character can start walking halfway through a catch. Keep the
    // rest of that exchange in their separate hands if a path closes.
    if(v.b&&movingObjects.has(v.moment[0])&&f.clock>=r.checkTime){
      r.checkTime=f.clock+.22;
      if(near(v.a,v.b,18)||!near(v.a,v.b,130)||crowd(f,v.a,v.b)||!D.sharesFloor(v.a,v.b,f.map)){
        v.moment=['same',...v.moment.slice(1)];
      }
    }
    return true;
  }
  // A player crossing a street can catch the motion without stopping
  // for the words. This glimpse never consumes a handoff or a memory.
  function glance(f,r,still){
    const n=f.clock;
    let v=r.passing;
    if(v&&(n>v.start+v.duration||!available(f,v.a)||!near(f.player,v.a,120)||
      near(f.player,v.a,20))){
      r.passing=v=null;
    }
    if(f.selected||f.sitting||!f.moving||f.near||still)return;
    if(!v&&n>=r.glimpse){
      r.glimpse=n+.55;
      for(const a of f.actors){
        if(!available(f,a)||a.task||a.walking||near(f.player,a,28)||!near(f.player,a,105))continue;
        const k=D.identity(a),person=D.solo[k];
        if(!person||callBusy(r.q,k)||!D.sharesFloor(f.player,a,f.map))continue;
        const w=r.q.climate;
        const bucket=names(w.wet&&person.wet||w.night&&person.night||person.day);
        const choice=D.select(w.day+D.hash(k)+Math.floor(n/16),bucket);
        if(!choice)continue;
        // Hold the object close. A passing player still owns the whole
        // path, including the space in front of a running child.
        const moment=['hold',choice[1]];
        r.passing=v={a,k,moment,start:n,still:false,age:r.age,duration:2.7};
        r.glimpse=n+7;
        break;
      }
    }
    if(v)P.draw(f,v);
  }
  function advance(f,r,still){
    const now=f.clock,free=!f.moving&&!f.sitting&&!f.selected&&!f.near;
    const scene=r.scene;
    r.speaking=false;
    if(D.minDistance(f.player.x,f.player.y,r.stopX,r.stopY)>19*19){
      r.stopX=f.player.x;r.stopY=f.player.y;r.turns=0;r.quietUntil=0;
    }
    if(r.request&&now-r.request.start>18)r.request=null;
    if(r.until<now)r.hot=null;
    if(scene&&(f.sitting||f.selected||f.moving||now-scene.start>=scene.duration||!close(f,r,scene))){
      if(!f.moving)r.quietUntil=now+4.8;
      r.scene=null;
    }
    if(!free)r.settle=now+.38;
    if(!r.scene&&free&&now>=r.settle&&now>=r.quietUntil&&r.turns<2){
      const request=r.request;
      const fresh=request?.spot&&objectTurn(f,r,request)||listen(f,r)||objectTurn(f,r);
      r.request=null;
      if(fresh){
        r.turns++;
        r.last=fresh.spot||null;
        if(fresh.spot){r.hot=fresh.spot;r.until=now+6;}
        const duration=fresh.moment[3]?7.8:4.3;
        r.scene={...fresh,start:now,age:r.q.age,still,duration};
      }else{
        // An actor may have paused behind their partner or just started
        // walking away. Recheck at most twice per second while idle.
        r.settle=now+.72;
      }
    }
    if(!r.scene){glance(f,r,still);return;}
    r.passing=null;
    r.scene.still=still;
    r.speaking=free;
    if(!r.scene.spot)P.draw(f,r.scene);
  }
  function paint(f){
    if(!D.areas(f.area)||!f.map||!f.player||!f.time||f.time.recording||FarmLife.visiting||f.sitting?.asleep||f.sitting?.kind==='bed'){
      room=null;return;
    }
    const role=FarmYears.future()?'luna':FarmLife.role;
    if(!room||room.map!==f.map||room.actors!==f.actors||room.area!==f.area||
       room.clock>f.clock||room.age!==FarmYears.age()||room.role!==role||room.history!==people.get(owner())){
      room=start(f,D.profile(f.area,f.time));
    }else room=retell(f,room);
    const r=room,q=r.q;
    r.history.time=r.clock=f.clock;
    const still=!!motion?.matches;
    S.paint(f,q,r.sky,still);
    advance(f,r,still);
    B.draw(f,q,r.bits,r.hot,still);
  }
  function touch(t,area,clock){
    const r=room;
    if(!r||!t||r.area!==area||clock<r.clock||FarmLife.visiting||people.get(owner())!==r.history)return;
    r.scene=null;r.hot=null;r.request=null;
    r.settle=clock+.36;r.quietUntil=0;r.turns=0;r.speaking=false;
    r.refresh=true;
    if(t.kind==='person'&&r.actors.includes(t)&&D.active(t,clock)){
      const k=D.identity(t);
      if(!k||!has(D.solo,k))return;
      r.request={key:k,actor:t,note:passOn(r,k),start:clock};
    }else if(t.kind==='look'||t.kind==='phone'||t.kind==='work'){
      const v=r.bits.objects[t.id];
      if(v?.target!==t)return;
      r.hot=v.spot;
      r.until=clock+5;
      r.request={spot:v.spot,start:clock};
    }
  }
  function caption(area,clock){
    // FarmGame calls this only for an empty hint. Never take the place
    // of a destination, status message or prompt for A.
    const r=room;
    if(!r||r.area!==area||!r.scene||!r.speaking||r.clock>clock||clock-r.clock>.35||
      FarmLife.visiting||people.get(owner())!==r.history||FarmYears.age()!==r.age)return '';
    const v=r.scene,elapsed=clock-v.start;
    if(elapsed<0||elapsed>=v.duration)return '';
    const line=v.moment[elapsed>=3.85&&v.moment[3]?3:2]||'';
    return ['town','panera','ihop'].includes(area)?FarmCoffee.local(line):line;
  }
  return {paint,touch,caption,paintedSky};
})();
