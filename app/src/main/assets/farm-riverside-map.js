/* The two riverside walks share the ordinary pocket map. A pin may
   reopen the menu for a year, but must never change the year by itself. */
'use strict';
(()=>{
  FarmOverworld.register('riverside',({age})=>{
    const T=FarmThursday;
    const go=()=>{if(age===28&&T.allowed())FarmThursdayRiver.sail();else T.album();};
    return {sheet:'years',label:'Riverside',title:'See you Thursday',icon:'boat',style:'dusk',terms:'riverside supper',
      places:[
        {id:'riverside-menu',label:'Menu',title:'Five Thursdays at 6:18',icon:'books',visit:T.album,terms:'years'},
        {id:'thursday-car',label:'Diner',title:'The old dining car',icon:'cafe',terms:'debbie breezy leda avery icebox dinner'},
        {id:'thursday-pier',label:'Pier',title:'The landing',icon:'port',terms:'erin sakura isha steps halfway'},
        T.allowed()&&{id:'thursday-river',label:'Ferry',title:'Thursday service',icon:'boat',terms:'pick up the passengers',
          visit:go,note:age===28?'Take the wheel':'Visit Luna at 28 via the menu'}
      ]};
  });
  FarmOverworld.register('morning-path',()=>{
    if(!FarmLife.household)return;
    const icons=['house','garden','bridge','boat','barn','peak','garden'];
    const labels=['Porch','Cedar','Bridge','Reeds','Shelter','Hill','Pears'];
    return {sheet:'roads',label:'First light',title:'Dawn Chorus',icon:'garden',style:'dawn',terms:'birds field glasses',
      places:Object.entries(FarmDawn.places).map(([k,[title,,,pair]],i)=>({
        id:'dawn-'+k,title,label:labels[i],icon:icons[i],terms:pair.join(' '),visit:()=>FarmDawn.travel(k)
      }))};
  });
})();
