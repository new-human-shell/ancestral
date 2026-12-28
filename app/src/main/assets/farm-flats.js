/* The game's phone, stair markers and map share a single address book. */
'use strict';
window.FarmFlats=(()=>{
  const L=FarmFlatLife,W=FarmFlatWalk,D=FarmFlatDoor,P=FarmFlatParcel;
  const offer=D.invite,phone=D.phone;
  function entry(){
    if(L.own())return ['One flight up',D.start,'one-flight',L.state().vine?'A cutting for '+L.name(L.state().vine.to):'Forty front doors'];
  }
  function map(n,time){
    if(!L.own())return;
    const [title,where]=L.courts[n],people=L.groups[n];
    const places=[{id:L.court(n),title,label:'Landing',icon:'flat',note:where,visit:()=>L.point(n),terms:'one flight up apartment doors gallery'}];
    if(!n)places.push({id:'one-flight',title:'One flight up',label:'Doors',icon:'house',visit:D.start,terms:'all four apartments homes window box'});
    for(const k of people){
      const [room,,object]=L.rooms[k],name=L.name(k);
      places.push({id:L.floor(k),title:name+' · '+room,label:name,icon:'flat',note:L.light(k,time)+' · '+title,
        terms:['home apartment cutting',object,title,where].join(' '),visit:()=>D.door(k)});
    }
    return {sheet:'town',icon:'flat',style:['rose','field','night','river'][n],label:title,title,places,terms:'one flight up flats homes'};
  }
  function install(){
    L.courts.forEach((_,n)=>window.FarmOverworld?.register('upstairs-flat'+n,({time})=>map(n,time),10));
    window.FarmBowl?.register({id:'flat',key:'oneFlight',icon:'house',name:'The red stair',district:'upstairs-flat0',
      place:'One flight up',title:'The long window box',read:q=>q.last&&{
        what:L.count()+' front doors · '+P.count()+' cuttings in the light.',
        hint:q.vine?'Bring a cutting to '+L.name(q.vine.to)+' at '+L.courts[L.group(q.vine.to)][0]+'.':
          'There’s a plant by the door at '+L.name(q.last)+'’s place.',
        action:'Find an apartment',route:'one-flight',finished:P.count()===L.keys.length
      }});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
  FarmLife.register({'one-flight':D.start,'flat-window':P.garden,'flat-door':D.door});
  return {...W,entry,phone,offer,map};
})();
