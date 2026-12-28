'use strict';
FarmOverworld.register('halfway',()=>{
  const all=[['crossing','Corner','Halfway Grocery','shop'],['market','Shop','The night counter','cafe'],['porch','Step','The loading bay','lamp'],['dock','Stock','The stockroom','barn']];
  const places=all.map(([k,label,title,icon])=>({id:'midnight-'+k,label,title,icon,note:'Between the hospital and Station Row',terms:'night shift grocery back door'}));
  places.push({id:'halfway',title:'The shift book',icon:'books',label:'Shifts',visit:FarmMidnight.guide,terms:'all night groceries jobs midnight'});
  return {sheet:'town',style:'dusk',icon:'shop',title:'Halfway Grocery',label:'Halfway',places,terms:'hospital Station Row checkout'};
},12);
