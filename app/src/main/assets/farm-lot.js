/* The station gate, the pocket map and the same household on the phone. */
'use strict';
window.FarmLot=(()=>{
  const B=FarmLotBuild,G=FarmLotGoods,H=FarmLotFolk,U=FarmLotPlan,R=FarmLotRooms;
  const caption=(q=B.state())=>q.started?G.label(q.day)+' · '+B.count(q)+' stalls · '+q.coins+' coins':
    'Take the key from Debbie and build a Saturday market';
  const entry=()=>B.own()&&[B.state().title,U.start,'station-lot',caption()];
  const offer=k=>B.own()&&H.has(k)&&B.started()&&[
    B.has(k)?H.people[k][5]:H.ticket(k),()=>FarmLotLetters.ask(k),'lot-errand',B.state().title];
  function map(){
    if(!B.own())return;
    const q=B.state();
    const places=[{id:'station-lot',label:'Station lot',title:q.title,icon:'lamp',visit:U.start,terms:'station lot builder saturday market plan'}];
    if(q.started){
      G.areas.forEach((k,i)=>places.push({id:k,label:['Market','Office','Landing'][i],title:i?G.places[i]:q.title,
        icon:'lamp',terms:'market lot stall gate pier river board station want ads',visit:()=>U.walk(k)}));
      places.push({id:'lot-fair',label:'River fair',title:'Down at the fair',icon:'lamp',terms:'games fair puzzle',visit:FarmLotFair.start});
    }
    return {sheet:'town',style:'night',icon:'lamp',label:'Station lot',title:G.places[0],places,terms:'market builder trains'};
  }
  function install(){
    window.FarmOverworld?.register('stationlot',map,15);
    window.FarmBowl?.register({id:'stationlot',key:B.key,name:'The market key',icon:'lamp',district:'stationlot',
      place:'Station Row',title:G.places[0],read:q=>q.started&&{
        what:caption(q),hint:q.day<12?'A year of Saturdays · '+q.day+' of 12':FarmLotNight.status(q),
        action:'Open the gate',route:'station-lot',finished:!!q.ages
      }});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
  FarmLife.register({'station-lot':U.start});
  return {...R,caption,entry,offer,map,phone:U.start};
})();
