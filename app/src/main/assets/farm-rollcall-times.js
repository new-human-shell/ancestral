/* A live board behind the station window. A date on the board is
   only a question. We don't advance game time until you take a trip. */
'use strict';
window.FarmRollTimes=(()=>{
  const F=FarmFlatLife,H=FarmSkyHands,C=FarmCallClock;
  const groups=['Station Row','Green Line','West arcade','Bookbindery'];
  const days=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const hues=['#b6493f','#21745a','#865064','#385e87'];
  const nicks=['row:','tram:','noon:','quay:'];
  const labels=[FarmRow.nameOf,FarmLoop.label,FarmNoon.label,FarmBindery.label];
  const rooms=[FarmRow.room,FarmLoop.room,FarmNoon.room,FarmBindery.room];
  const valid=k=>F.keys.includes(k);
  const own=()=>!!FarmLife.profile&&FarmLife.household&&!FarmLife.visiting;
  const saved=()=>own()?FarmLife.get('stationBook',{}):{};
  const stars=()=>saved().stars||[];
  const starred=k=>stars().includes(k);
  const recent=()=>saved().recent||[];
  function star(k){
    if(!valid(k)||!own())return;
    const s=saved(),a=stars();
    FarmLife.merge({stationBook:{...s,stars:starred(k)?a.filter(t=>t!==k):[k,...a]}});
  }
  function remember(k){
    if(!valid(k)||!own())return;
    const s=saved();FarmLife.merge({stationBook:{...s,recent:[k,...recent().filter(t=>t!==k)].slice(0,7)}});
  }
  const now=()=>C.number(FarmDay.time());
  const noon=n=>Math.floor(n/1440)*1440;
  function fields(n){
    const d=new Date(n*60000),dayOfWeek=d.getUTCDay();
    return {year:d.getUTCFullYear(),month:d.getUTCMonth(),day:d.getUTCDate(),dayOfWeek,
      minutes:n-noon(n),weekday:dayOfWeek>0&&dayOfWeek<6};
  }
  function clock(n){
    const m=n-noon(n),h=Math.floor(m/60);
    return (h%12||12)+':'+String(m%60).padStart(2,'0')+(h<12?' am':' pm');
  }
  function date(n){
    const d=fields(n);
    return days[d.dayOfWeek]+' · '+FarmLotGoods.months[d.month].slice(0,3)+' '+d.day;
  }
  const display=n=>date(n)+' · '+clock(n);
  const name=k=>H.name(k);
  function state(k,n){
    const t=fields(n),group=F.group(k),place=F.schedule(k,t);
    const status=place?'out':F.situation(k,t);
    return {k,n,group,place,status,room:place?rooms[group](place):'',
      label:place?labels[group](place):status==='home'?'At home':'Lights out',actor:nicks[group]+k};
  }
  function crowd(n){return F.keys.map(k=>state(k,n));}
  const together=(k,n)=>{
    const a=state(k,n);
    return !a.room?[]:F.groups[a.group].filter(v=>v!==k&&state(v,n).room===a.room);
  };
  // A small index of actual changes, including non-hour transitions
  // and each neighbor’s individual time for getting home and retiring.
  const cache=new Map();
  function shifts(k,n){
    const base=noon(n),type=Number(fields(n).weekday),id=k+'-'+type;
    let spans=cache.get(id);
    if(!spans){
      spans=[];let previous='';
      for(let minute=0;minute<1440;minute++){
        const t={weekday:!!type,minutes:minute},place=F.schedule(k,t),v=place||'@'+F.situation(k,t);
        if(v!==previous){
          if(spans.length)spans[spans.length-1].end=minute;
          spans.push({start:minute,end:1440});
          previous=v;
        }
      }
      cache.set(id,spans);
    }
    return spans.map(({start,end})=>({...state(k,base+start),start:base+start,end:base+end}));
  }
  function shares(k,j,n){
    if(F.group(k)!==F.group(j))return [];
    const a=shifts(k,n),b=shifts(j,n),list=[];
    for(const x of a)for(const y of b){
      if(!x.room||x.room!==y.room)continue;
      let start=Math.max(x.start,y.start),end=Math.min(x.end,y.end);
      if(start<end)list.push({...x,start,end});
    }
    return list;
  }
  function windowFor(k,n,j){
    if(j&&F.group(j)!==F.group(k))return;
    for(let d=0;d<8;d++){
      const t=noon(n)+d*1440;
      const list=j?shares(k,j,t):shifts(k,t);
      const q=list.find(e=>e.room&&e.end>n+1);
      if(q)return {...q,at:Math.max(q.start+1,n)};
    }
  }
  function visit(k,n=null){
    if(!valid(k)||!own())return;
    remember(k);
    const explicit=Number.isSafeInteger(n);
    if(explicit&&n!==now()){if(!FarmDay.waitUntil(n))return;}
    const q=state(k,now());
    if(!q.room)return FarmFlatDoor.door(k);
    FarmGame.visitPlace(q.room);
    if(FarmGame.inspect().actors.some(a=>a.id===q.actor))FarmGame.walkTo({kind:'person',id:q.actor});
    else H.schedule(k);
  }
  return {F,H,C,groups,hues,days,valid,own,saved,stars,starred,star,remember,recent,now,noon,fields,
    clock,date,display,name,state,crowd,together,shifts,shares,windowFor,visit};
})();
