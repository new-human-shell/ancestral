/* A second entrance appears on the pocket map after the reader has
   found the warm key in Burn Math Class. The key is also in the bowl. */
'use strict';
(()=>{
  const S=FarmMeasureState,M=FarmMeasure;
  function map(){
    const save=S.saved();
    const places=[{id:'measure-arrive',title:S.title,label:'Key',icon:'books',terms:'math measurement burn bathhouse',visit:M.arrive}];
    if(save?.on){
      for(const k of Object.keys(S.houses)){
        if(k==='below'&&!S.openBath(save))continue;
        const bench=S.bench(k),tool=S.tools[bench];
        const hint=tool?tool.lesson:k==='hall'?'The hanging key':'The Night School';
        places.push({id:S.room(k),title:S.label(k),icon:k==='wheel'?'boat':k==='below'?'fish':'school',
          label:S.houses[k][1],terms:tool?tool.idea+' '+tool.word+' '+S.tool(save,bench):'waterwheel bath boats',
          note:hint,visit:()=>FarmPage.open(S.room(k))});
      }
    }else places[0]={...places[0],id:'measure-key',label:'Book',note:'Find the key inside Burn Math Class',visit:()=>FarmPage.open('math')};
    return {sheet:'years',label:'Baths',title:S.title,style:'dusk',icon:'school',places,terms:'mathematics the night school'};
  }
  FarmOverworld.register('baths',map,10);
  FarmBowl.register({id:'baths',key:'nightMeasure',icon:'books',name:'A warm brass key',title:S.title,place:'Burn Math Class',district:'baths',
    read:s=>s.on&&{what:'Night '+S.night(s)+' · '+S.known(s)+' instruments · '+S.jobs(s)+' of 14 repairs.',
      hint:S.next(s)?.[0]||'Walk down to the baths.',action:'Take the key',route:'measure-guide',finished:!!s.ride?.home&&!!s.bath?.done}});
})();