/* Invited company lives in the active household. Each visit to a later
   year keeps a separate walk. The little tray by the door is shared.
   A walk never borrows a real contact or another player's character. */
'use strict';
window.FarmAlongLife=(()=>{
  const H=FarmSkyHands,T=FarmAlongPlaces,L=FarmAlongLines,P=FarmAlongPairs;
  const own=()=>!!FarmLife.profile&&FarmLife.household&&!FarmLife.visiting;
  const key='companions',age=()=>FarmYears.age(),have=k=>H.keys.includes(k)&&Object.hasOwn(L,k);
  const read=()=>own()?FarmLife.get(key,{}):{};
  const put=delta=>own()&&FarmLife.merge({[key]:{...read(),...delta}});
  const walk=(q=read())=>q.trips?.[age()]||null;
  const live=(q=read())=>walk(q)?.friends?.length>0;
  const folk=(q=read())=>walk(q)?.friends||[];
  const name=k=>H.name(k),title=(keys=folk())=>keys.map(name).join(' & ');
  const memo=k=>read().friends?.[k]||{};
  const who=()=>H.keys.filter(k=>!!memo(k).visits);
  const rooms=()=>Object.keys(read().places||{});
  const total=(q=read())=>Object.keys(q.found||{}).length;
  const pick=i=>read().found?.[i];
  const done=(q=read())=>total(q)>=T.corners.length;
  const line=(k,what)=>L[k]?.[what]||'';
  const other=k=>folk().find(x=>x!==k);
  const pair=(list=folk())=>list.length===2&&P.find(q=>list.includes(q.a)&&list.includes(q.b));
  const known=k=>P.filter(c=>c.a===k||c.b===k).map(c=>c.a===k?c.b:c.a);
  const stamp=(id,body)=>FarmLife.event('along-'+id,body);
  const day=()=>FarmCallClock.day(FarmDay.time());
  function save(change,more={}){
    const q=read(),t=walk(q);
    if(!t)return false;
    return put({...more,trips:{...q.trips,[age()]:{...t,...change}}});
  }
  function start(keys){
    if(!own()||!Array.isArray(keys)||keys.length<1||keys.length>2||
      new Set(keys).size!==keys.length||!keys.every(have))return false;
    const q=read(),w=walk(q),friends={...q.friends};
    if(w&&keys.length===w.friends.length&&keys.every(k=>w.friends.includes(k)))return true;
    const begin=day(),id=(q.serial||0)+1;
    const rows=keys.map(k=>{
      const old=memo(k),seen=old.visits&&old.day!==begin;
      friends[k]={...old,visits:(old.visits||0)+1,day:begin};
      return [k,seen?'later':'invite'];
    });
    const t={id,day:begin,friends:keys.slice(),log:rows,heard:{},stops:[],yards:0};
    const ok=put({friends,serial:id,trips:{...q.trips,[age()]:t},last:t.friends});
    if(ok&&id===1)stamp('first','I went for a walk with '+title(keys)+'.');
    if(ok&&who().length===H.keys.length&&keys.some(k=>!q.friends?.[k]))stamp('forty','Forty people showed me the way home.');
    return ok;
  }
  function stop(){
    const q=read(),t=walk(q);if(!t)return;
    const trips={...q.trips};delete trips[age()];
    const past=[{...t,age:age()},...(q.past||[])].slice(0,8);
    if(!put({trips,past,last:t.friends}))return;
    return t;
  }
  function visit(area){
    const q=read(),t=walk(q);
    if(!t||!T.supports(area)||t.stops.includes(area))return;
    save({stops:[...t.stops,area]},{places:{...q.places,[area]:1}});
  }
  function speak(k,what){
    const t=walk();
    if(!t?.friends.includes(k)||!line(k,what)||t.heard[k+what])return false;
    return save({heard:{...t.heard,[k+what]:true},log:[...t.log,[k,what]].slice(-24)});
  }
  function count(yards){
    if(!live()||!Number.isFinite(yards)||yards<1)return;
    const n=Math.floor(yards);
    save({yards:walk().yards+n},{yards:(read().yards||0)+n});
  }
  function mark(i,choice){
    const row=T.corners[i],q=read(),t=walk(q);
    if(!t||!row||!Number.isInteger(i)||![0,1].includes(choice)||q.found?.[i])return false;
    const first={age:age(),friends:t.friends.slice(),day:day(),choice};
    if(!put({found:{...q.found,[i]:first},lastFind:i}))return false;
    stamp('corner'+i,row[4]+' · '+row[1]+' with '+title(t.friends));
    if(done())stamp('all','The things people leave where the next person will see them.');
    return true;
  }
  function recordPair(){
    const p=pair();if(!p)return;
    const q=read(),id=p.a+'-'+p.b;
    if(!q.talked?.[id])save({duet:true},{talked:{...q.talked,[id]:1}});
    else save({duet:true});
  }
  return {H,T,L,P,key,own,age,have,read,put,walk,live,folk,name,title,memo,who,rooms,total,pick,done,line,other,pair,
    known,stamp,day,save,start,stop,visit,speak,count,mark,recordPair};
})();
