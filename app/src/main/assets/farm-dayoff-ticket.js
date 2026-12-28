/* The pocket map knows the stops, the bowl knows who is waiting. */
'use strict';
(()=>{
  const Z=FarmDayOffData,F=FarmDayOff;
  FarmOverworld.register('number-zero',()=>{
    if(!FarmLife.household)return;
    const places=[{id:'day-off',title:'A day off',label:'Friends',icon:'house',visit:F.phone,terms:'day off picnic ticket'}];
    for(const k of Z.places){
      const [title,label,note]=Z.stops[k];
      places.push({id:Z.area(k),title,label,icon:k==='garden'?'garden':'tram',note,terms:'bus number zero day off'});
    }
    return {sheet:'roads',label:'Zero',icon:'tram',style:'field',title:'Number Zero',places,terms:'day off rooftop picnic'};
  },10);
  FarmBowl.register({id:'number-zero',key:'dayOff',icon:'wheel',name:'A small bus ticket',district:'number-zero',
    place:'Number Zero',title:'A day off',read:s=>{
      const k=s.lead||Object.keys(s.plans||{})[0],size=Object.keys(s.book||{}).length;
      if(!k&&!size)return;
      return {what:size===1?'One day out together.':size+' friends off the clock.',
        hint:Z.keys.includes(k)?Z.name(k)+' · '+Z.friends[k].title:'Take Number Zero wherever it goes today.',
        action:'Pick up the phone',route:'day-off',finished:size>=40};
    }});
})();
