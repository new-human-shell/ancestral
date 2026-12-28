/* Number Zero is parked in the neighborhood. You can walk up to the
   pole on your own street. Get off anywhere and you keep your plans. */
'use strict';
window.FarmDayOffRoad=H=>{
  const {D,A,lead,q,own,book,companion,seen,known,plan,where,page,fine,text,go,guide,pause,phone,ask}=H;
  const {road,stops,keys,seven,actor,name,friends,groups,mod,area,has}=D;
  const {W,H:height}=A;
  const V=FarmDayOffViews;
  const positions=[[174,176],[323,174],[133,224],[366,225],[224,248],[282,244]];
  const district=id=>Object.keys(groups).find(k=>groups[k][1]===id);
  const repeat=(list,i)=>list[mod(i,list.length)];
  const date=t=>Number.isFinite(t?.year)&&Number.isFinite(t?.month)&&Number.isFinite(t?.day)?FarmCallClock.day(t):H.day()||0;
  const rotated=(list,start)=>list.map((_,i)=>repeat(list,i+start));
  const peopleAt=k=>keys.filter(id=>friends[id].where===k);
  function active(k){
    const who=lead();
    if(!who||!plan(who))return '';
    const p=friends[who];
    if(plan(who).follow)return k==='garden'||k===p.where?who:'';
    return (!road.includes(k)||p.where===k)&&(!plan(who).extra||k==='extra')&&
      (k!=='extra'||plan(who).extra)?who:'';
  }
  function room(){
    if(active('extra'))return active('extra');
    if(seven.includes(q().room))return q().room;
    return seven.find(k=>book(k)?.after)||'debbie';
  }
  function cast(k,t){
    if(!own())return [];
    const who=active(k),out=[];
    function add(id){if(known(id)&&!out.includes(id))out.push(id);}
    function fill(list,n){for(const id of list)if(out.length<n)add(id);}
    if(k==='garden'&&q().picnic){
      add(q().picnic.a);add(q().picnic.b);
    }
    if(who){add(who);add(companion(who));}
    if(k==='extra'){
      const p=room();add(p);
      if(book(p)?.guest)add(book(p).guest);
      return out;
    }
    const local=peopleAt(k),birth=date(t)+D.places.indexOf(k)*5;
    const visits=seen(),recent=visits.filter(id=>book(id).after);
    if(k==='garden'){
      add(q().picnic?.a);
      add(q().picnic?.b);
      add(q().last);
      fill(rotated(recent,birth),5);
      fill(rotated(visits,birth),5);
      fill(rotated(keys,birth),3);
    }else if(k==='yard'||k==='bus'){
      fill(rotated(seven,birth),2);
      fill(rotated(keys,birth),k==='yard'?3:4);
    }else{
      const familiar=local.filter(id=>book(id));
      fill(rotated(familiar,birth),2);
      fill(rotated(local,birth),3);
    }
    return out.slice(0,positions.length);
  }
  function context(k,t){
    const roomKey=room(),who=active(k);
    const drawing=seen().filter(id=>book(id).doodle).sort((a,b)=>book(b).day-book(a).day)[0];
    return {room:roomKey,main:k==='extra'?roomKey:who||'',doodle:book(drawing)?.doodle,
      people:cast(k,t),picnic:q().picnic,meals:Math.min(7,seen().filter(id=>book(id).after).length),chairs:seen().length,
      old:book(roomKey),roomPlan:plan(roomKey)};
  }
  function locals(id,t){
    if(!has(id))return [];
    return cast(id.slice(7),t).map(actor);
  }
  const cloth=[[166,183],[248,183],[332,183],[166,235],[248,235],[332,235]];
  function chair(k,state,id,i){
    let [x,y]=positions[i],seat=false;
    if(k==='garden'&&state.picnic){
      const p=state.picnic,j=[p.a,p.b].indexOf(id);
      if(j>=0){
        [x,y]=cloth[p.spots[j]];seat=true;
      }else{
        [x,y]=[[149,130],[344,133],[97,164],[390,163],[95,222],[387,223]][i];
      }
    }
    return {x,y,fixed:true,face:x>250?'left':'right',seat};
  }
  function used(k){
    if(!book(k))return ask(k);
    const p=friends[k],b=book(k),old=p.answers[b.i];
    const later=b.after,now=later?D.tables[k].echo:old[1];
    const draw=(a,n)=>{
      V.postcard(a,p.where,null,A.frame(n));
      a.box(70,21,94,115,A.C.teal,A.C.ink,A.C.lemon);
      a.box(74,25,86,93,A.C.cream,A.C.ink,A.C.ice);
      if(b.doodle){a.box(77,31,80,83,A.C.denim,A.C.ink);V.chalkwork(a,b.doodle,83,40,67,66);}
      else FarmDayOffTraces.draw(a,k,116,104,A.frame(n),b.i,2.5);
      a.text(117,122,name(k).toUpperCase(),A.C.cream);
    };
    page(old[4],text(now)+fine(name(k)+' · '+p.title),[
      [later?'A few weeks later':'Two weeks later',()=>later?H.picnic.neighbor(k):H.week(k),'next'],
      ['The day we came here',()=>H.memory(k),'memory'],
      ['What else happens here?',()=>visitCorner(p.where),'around']
    ],{alt:old[4],draw});
  }
  function visitCorner(k,start=0){
    const local=peopleAt(k);
    if(k==='extra')return H.rooms.intro(room());
    if(k==='garden')return H.picnic.lawn();
    if(!local.length)return H.directory();
    const offered=local.slice(start,start+5),p=offered[0];
    page(stops[k][0],text(stops[k][2])+fine('Here today · '+cast(k,FarmDay.time()).map(name).join(', ')),[
      ...offered.map(id=>[name(id),()=>ask(id),'offer-'+id,plan(id)?'Our plans · '+friends[id].title:book(id)?H.detail(id):friends[id].call]),
      start+5<local.length&&['Others who come here',()=>visitCorner(k,start+5),'more'],
      start>0&&['Around here',()=>visitCorner(k),'prev'],
      ['See the route',()=>route(k),'route']
    ],{alt:stops[k][2],draw:A.preview(k,p)});
  }
  function route(k){
    const who=lead();
    const sid=who?plan(who).extra?'extra':friends[who].where:'yard';
    const ride=(id)=>who&&id===sid&&!plan(who).extra&&plan(who).stage==='ready'?H.arrive(who):go(id);
    const list=road.concat(['yard','bus','garden']);
    page('Number Zero',text('Pull whenever you like. The doors are on the side with the yellow paint.')+
      (who?fine(name(who)+' · '+stops[sid][0]):''),[
      who&&['Keep going with '+name(who),()=>guide(who),'guide'],
      ...list.map(id=>[(k===id?'Here · ':'')+stops[id][0],()=>ride(id),'stop-'+id,stops[id][2]]),
      seven.some(p=>book(p))&&['The side doors',H.rooms.doors,'doors'],
      ['Get off at Station Row',()=>FarmGame.visitPlace('row-square'),'town']
    ],{alt:'The bus route from the depot to the lido.',draw:A.preview('yard'),road:true});
  }
  function work(k){
    const id=active(k),trip=plan(id);
    if(k==='extra')return H.rooms.intro(room());
    if(trip?.follow)return H.picnic.guide(id);
    if(k==='garden')return H.picnic.lawn();
    if(!id)return k==='yard'||k==='bus'?phone():visitCorner(k);
    if(k==='bus'||k==='yard'){
      if(trip.stage==='answer'||trip.follow)return guide(id);
      return H.ride(id);
    }
    if(trip.stage==='ready'){
      if(!H.edit(id,{stage:'there'}))return;
    }
    guide(id);
  }
  function meet(p){
    const k=where(),id=p.dayoffPort,who=active(k);
    if(!own()||!k||!known(id))return;
    if(id===who){
      if(k==='extra')return H.rooms.guide(who);
      if(road.includes(k))return work(k);
      return guide(id);
    }
    if(who&&companion(who)===id&&!plan(who).extra)return H.among(who);
    if(k==='extra')return H.rooms.guest(room(),id);
    if(k==='garden'&&book(id))return H.picnic.neighbor(id);
    if(book(id)?.after&&!plan(id))return H.picnic.neighbor(id);
    return ask(id);
  }
  function use(t){
    if(!own())return;
    if(t.dayoffPort==='pole'){
      const districtKey=district(FarmGame.inspect().area);
      if(!districtKey)return;
      const latest=keys.filter(key=>friends[key].group===districtKey&&book(key)).sort((a,b)=>book(b).day-book(a).day)[0];
      const k=lead()||H.nominee();
      return page('The little yellow stop',text('A bus draws up. Something is growing on the roof.')+H.say(k,H.line(k)),[
        ['Pick up the call',()=>ask(k),'answer'],['Get on',()=>go('bus'),'bus'],
        latest&&['I know that one · '+name(latest),()=>used(latest),'local-day',H.detail(latest)],
        ['Who’s around here?',()=>H.directory(districtKey),'local'],['See the route',()=>route(''),'route']
      ],{alt:'A yellow bus stop with a zero on it.',road:true,draw:A.preview('yard',k)});
    }
    const k=where();
    if(t.dayoffPort!==k)return;
    if(t.pic==='trace'&&known(t.who))return used(t.who);
    if(t.id==='work')return work(k);
    if(t.id==='phone')return phone();
    if(t.id==='corner')return visitCorner(k);
    if(t.id==='way')return route(k);
    if(t.id==='seat'){
      if(k==='extra')return H.rooms.beside(room());
      if(k==='bus'&&active(k))return work(k);
      if(k==='yard')return go('bus');
      if(k==='garden')return H.picnic.lawn();
      H.picnic.nearby(k,cast(k,FarmDay.time()));
    }
  }

  // Re-plan infrequently. Someone who is coming with you keeps to one
  // side of your path. The others go to the stall and back at their pace.
  function walking(k,state){
    const main=active(k),guest=main&&companion(main),roleplay=road.includes(k);
    const rounds=[[133,169],[161,231],[237,186],[359,234],[352,160],[295,183]];
    return (a,{player,dt,clock,pathTo,travel,animate,dist,note})=>{
      const id=a.person.dayoffPort;
      if(!id||!own())return false;
      const accompanied=id===main||id===guest;
      const j=D.index(id),phase=Math.floor((clock+j)/7);
      const home=a.anchor;
      if(k==='garden'&&home.seat){
        if(dist(a,player)<43)a.face=player.x<a.x?'left':'right';
        animate(a,0);return true;
      }
      if(accompanied&&roleplay&&!a.offHint&&dist(a,player)<36){
        a.offHint=true;
        if(plan(main)?.stage!=='answer')note(name(main)+' · '+friends[main].prop+'. By the yellow cord.',4);
      }
      if(!a.offPath?.length&&clock>=(a.offRetry||0)){
        const follow=accompanied&&dist(a,player)>55;
        const resting=accompanied&&dist(a,player)<=46;
        const goal=follow?{
          x:A.fit(player.x+(id===guest?23:-23),39,W-39),
          y:A.fit(player.y+(player.y>251?-17:13),119,291)
        }:resting?null:phase%3?rounds[mod(phase+j,rounds.length)]:home;
        if(goal&&dist(a,goal)>9)a.offPath=pathTo(goal,null,a);
        a.offRetry=clock+(accompanied?0.82:2.3);
      }
      if(accompanied&&dist(a,player)<28)a.offPath=[];
      const p=a.offPath?.[0];
      if(p){
        const speed=accompanied?38:16+j%6;
        const moved=travel(a,p.x,p.y,dt*speed);
        animate(a,moved);
        if(dist(a,p)<.3)a.offPath.shift();
        if(!moved)a.offPath=[];
      }else{
        if(dist(a,player)<44){
          const dx=player.x-a.x,dy=player.y-a.y;
          a.face=Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';
        }
        animate(a,0);
      }
      return true;
    };
  }
  function make(id,t){
    if(!has(id))return;
    const k=id.slice(7),targets=[],blocks=[],state=context(k,t);
    const bounds={x:8,y:101,w:W-16,h:height-106};
    const seats=state.people.map((p,i)=>chair(k,state,p,i));
    function portal(dir,to,id=to){
      const down=dir==='down',left=dir==='left',x=down?250:left?19:W-19,y=down?310:203;
      const arrival={x:down?250:left?48:W-48,y:down?282:203};
      targets.push({kind:'portal',id,to:stops[to]?area(to):to,dir,x,y,arrival,
        flag:stops[to]?.[1]||'TOWN',label:stops[to]?.[0]||'Station Row',
        hitbox:down?{x:218,y:273,w:64,h:48}:{x:left?0:W-54,y:175,w:54,h:48}});
    }
    function target(id,x,y,flag,label,u=58,v=57){
      targets.push({kind:'look',id,pic:id,dayoffPort:k,x,y,label,flag,hitbox:{x:x-u/2,y:y-v,w:u,h:v+3}});
      blocks.push({key:'zero-'+id,x:x-u/2,y:y-24,w:u,h:16});
    }
    portal('down',k==='yard'?'row-square':'yard','exit');
    if(own()){
      const i=road.indexOf(k);
      const next=i>=0?[repeat(road,i-1),repeat(road,i+1)]:{
        yard:['bus','court'],bus:['yard','garden'],garden:['bus','lido'],extra:[friends[state.room].where,'garden']
      }[k];
      for(const j of [0,1])portal(j?'right':'left',next[j],'side-'+j);
      const home=k==='yard'||k==='bus',lawn=k==='garden',extra=k==='extra';
      const lead=state.main,prop=extra?D.circle[lead].title:lawn?'The picnic blanket':home?'Pull the brass cord':
        lead?friends[lead].prop:'What’s going on here?';
      target('work',250,151,extra?'TRY':lawn?'LUNCH':home?'RIDE':'HERE',prop,75,74);
      target('seat',78,152,home?'RIDE':extra?'LOOK':'SIT',home?'A window seat':extra?'An hour of our own':'A place to sit',61);
      target('corner',W-78,152,extra?'BACK':lawn?'LAWN':'LOCAL',extra?'Another visit':lawn?'At lunch':'Meet someone here');
      target('phone',78,282,'CALL','The little phone',40,65);
      target('way',W-78,282,'ROUTE','Number Zero · get off anywhere',96,78);
      if(road.includes(k))peopleAt(k).forEach((who,i)=>{
        const b=book(who);if(!b)return;
        const [x,y]=FarmDayOffTraces.location(i);
        targets.push({kind:'look',id:'trace-'+who,pic:'trace',dayoffPort:k,who,side:b.i,doodle:b.doodle,
          x,y,label:name(who)+' · '+H.detail(who),hitbox:{x:x-16,y:y-31,w:32,h:33}});
      });
    }
    return {w:W,h:height,bounds,targets,blocks,seats,spots:{},spawn:targets[0].arrival,
      name:k==='extra'&&own()?D.circle[state.room].title:stops[k][0],
      paint:V.scene(k,targets,state),stepActor:walking(k,state)};
  }
  const overlaps=(a,b,p=0)=>a.x<b.x+b.w+p&&a.x+a.w+p>b.x&&a.y<b.y+b.h+p&&a.y+a.h+p>b.y;
  function nearPole(map){
    const {bounds,spawn,targets,blocks}=map;
    const forbidden=targets.map(t=>t.hitbox||{x:t.x-14,y:t.y-22,w:28,h:28});
    const free=(x,y)=>x>=bounds.x+6&&x<=bounds.x+bounds.w-6&&y>=bounds.y+4&&y<=bounds.y+bounds.h-4&&
      !blocks.some(b=>overlaps({x:x-5,y:y-3,w:10,h:6},b));
    // Work from the real entrance, never across an impassable wall.
    const step=4,todo=[{x:spawn.x,y:spawn.y}],seen=new Set([spawn.x+','+spawn.y]);
    let best=null;
    for(let i=0;i<todo.length&&i<19000;i++){
      const {x,y}=todo[i];
      const box={x:x-12,y:y-46,w:24,h:48};
      const dist=Math.hypot(x-spawn.x,y-spawn.y);
      if(dist>34&&!forbidden.some(b=>overlaps(box,b,2))&&!targets.some(t=>Math.hypot(t.x-x,t.y-y)<30)&&
          !(map.seats||[]).some(s=>Math.hypot(s.x-x,s.y-y)<26)){
        const grade=Math.abs(84-dist)+Math.max(0,38-Math.abs(x-spawn.x))+(blocks.some(b=>overlaps(box,b))?47:0);
        if(!best||best.grade>grade)best={x,y,hitbox:box,grade};
        if(grade<3)return best;
      }
      if(best&&i>2250)break;
      for(const [dx,dy] of [[-step,0],[step,0],[0,-step],[0,step]]){
        const u=x+dx,v=y+dy,key=u+','+v;
        if(seen.has(key))continue;
        seen.add(key);if(free(u,v))todo.push({x:u,y:v});
      }
    }
    return best;
  }
  function place(id,map){
    if(!own()||!district(id)||!map?.targets||map.targets.some(x=>x.dayoffPort))return;
    const spot=nearPole(map);
    if(!spot)return;
    const {x,y,hitbox}=spot;
    map.targets.push({kind:'look',dayoffPort:'pole',id:'dayoff-pole',x,y,hitbox,label:'Number Zero · a day off'});
    const draw=map.paint;
    let a;
    map.paint=function(d,p,clock,t,sprites,player){
      draw.call(this,d,p,clock,t,sprites,player);
      a??=FarmPlacesArt.kit(d.canvas);
      const n=A.frame(Math.floor(clock*9));
      sprites.push({y:y-1,draw:()=>{
        V.streetSign(a,x,y,n);
        const local=keys.filter(key=>friends[key].group===district(id)&&book(key)).sort((a,b)=>book(b).day-book(a).day)[0];
        if(local)FarmDayOffTraces.draw(a,local,x-7,y-5,n,book(local).i,.5);
      }});
    };
  }
  return {make,locals,use,meet,place};
};
