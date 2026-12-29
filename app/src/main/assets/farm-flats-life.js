/* An address is a piece of the fiction. The timetable is exactly the
   one used on the street. A visit outside it plays in an invited hour
   inside one apartment and never sets the farm's date or clock. */
'use strict';
window.FarmFlatLife=(()=>{
  const H=FarmSkyHands,R=FarmFlatRooms;
  const {keys,ages,rooms,detail}=R;
  const {get,event,open}=FarmPage;
  const courts=[
    ['Red Stair','Station Row','row-square','stair','A red telephone wire runs along the rails.'],
    ['Apricot Court','Glass Market','loop-market','tree','A pair of gloves dries on the ground floor. It smells of mint.'],
    ['The Mezzanine','The west arcade','noon-arcade','loft','The breeze keeps coming up the stairwell and turning the pages.'],
    ['Carbon Row','Bookbindery','bindery-yard','quay','A page of type from the print shop has left a mirror image on the door.']
  ];
  const groups=[keys.slice(0,7),keys.slice(7,19),keys.slice(19,31),keys.slice(31)];
  const group=k=>groups.findIndex(a=>a.includes(k));
  const index=k=>keys.indexOf(k);
  const floor=k=>'flat-'+k,court=n=>'flat-court'+n;
  const doors=groups.map((_,j)=>court(j));
  const age=()=>Math.max(0,ages.indexOf(FarmYears.age()));
  const valid=k=>Object.hasOwn(rooms,k);
  const own=()=>!!FarmLife.profile&&!FarmLife.visiting;
  const state=()=>own()?get('oneFlight',{}):{};
  const memo=k=>state().visitors?.[k]||{};
  const update=part=>own()&&FarmLife.merge({oneFlight:{...state(),...part}});
  function keep(k,part,extra={}){
    return valid(k)&&update({visitors:{...state().visitors,[k]:{...memo(k),...part}},...extra});
  }
  const stamp=(id,s)=>event('flat-'+id,s);
  const name=H.name;
  function schedule(k,t=FarmDay.time()){
    return [FarmRow.location,FarmLoop.place,FarmNoon.place,FarmBinderyCast.place][group(k)](k,t);
  }
  function situation(k,t=FarmDay.time()){
    if(schedule(k,t))return 'out';
    const n=index(k),late=n%4===2;
    return (t.minutes>=(late?500:378)+n%17&&t.minutes<(late?1410:1320)+n%19)?'home':'quiet';
  }
  function light(k,t=FarmDay.time()){
    const open=situation(k,t);
    return open==='out'?'Out in town':open==='quiet'?'Lights out':'Home';
  }
  const current=()=>FarmGame.inspect().area||'';
  const hall=()=>doors.indexOf(current());
  const room=()=>current().slice(5);
  const count=()=>keys.filter(k=>memo(k).seen).length;
  const watched=k=>ages.filter((_,j)=>memo(k).years&(1<<j));
  const find=k=>H.schedule(k);
  const inside=k=>own()&&valid(k)&&state().inside===k&&current()===floor(k);
  const card=k=>memo(k).choice;
  const invited=k=>state().remember===k||situation(k)!=='home';
  const view=k=>FarmFlatDoor.door(k);
  const bit=(k,n)=>!!(memo(k).years&(1<<n));
  function visit(k,{direct=false}={}){
    if(!valid(k)||!own())return;
    const v=memo(k),was=situation(k)!=='home';
    if(!keep(k,{seen:true,times:(v.times||0)+1},{inside:k,last:k,remember:was?k:''}))return;
    if(!v.seen)stamp('hello-'+k,name(k)+' · '+rooms[k][0]);
    open(floor(k));
    if(direct){
      if(was)FarmGame.note('Visiting '+name(k)+' in the invited hour. The town clock stays put.',5);
    }else if(!v.seen||was)FarmFlatDoor.welcome(k,was);
  }
  function point(n){
    if(own()&&Number.isInteger(n)&&n>=0&&n<4)open(court(n));
  }
  function person(k){
    const {name,sex,appearance,age}=H.actor(k);
    return {id:'flat:'+k,flatPort:k,name,sex,age,appearance};
  }
  return {H,R,keys,ages,rooms,detail,courts,groups,doors,group,index,floor,court,age,own,valid,state,memo,update,keep,stamp,
    name,schedule,situation,light,current,hall,room,count,watched,find,inside,card,invited,view,bit,visit,point,person};
})();
