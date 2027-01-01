/* Independence Mall. Route targets, the pocket map and the storefronts all use
   one directory. All mall prices use game coins. */
'use strict';
window.FarmMall=(()=>{
  const stores={},wings={
    'food-arcade':'Palm Arcade','food-atrium':'Clock Atrium',
    'food-gallery':'Neon Gallery','food-plaza':'Garden Plaza'
  };
  function wing(id,rows){
    for(const [key,sign,name] of rows)stores[key]={wing:id,sign,name};
  }
  wing('food-arcade',[
    ['pants','PANTS','Pants'],
    ['more-pants','MORE PANTS','More Pants'],
    ['denim','STILL PANTS','I Can’t Believe It’s Still Pants'],
    ['pretzel','PRETZELS','Auntie Knots']
  ]);
  wing('food-atrium',[
    ['spencer','SPENCERS','Spencer’s'],
    ['hats','JUST HATS','That Shop That Only Sells Hats'],
    ['noble','ARISTOPANTS','Pants for the Modern Aristocrat']
  ]);
  wing('food-gallery',[
    ['twist','PANTS WITH A TWIST','Pants With A Twist'],
    ['pink','LES BIEN','Les Bien'],
    ['music','RECORDS','One More Record']
  ]);
  wing('food-plaza',[
    ['cookie','COOKIE CAKE','The Really Big Cookie Cake Company'],
    ['games','ARCADE','Last Quarter Arcade'],
    ['books','BOOKS','Paperback Island'],
    ['gamestop','GAMESTOP','GameStop']
  ]);
  // The arcade keeps its route and saved map pin as the tenant changes.
  const withTilt={...stores,games:{...stores.games,sign:'TILT',name:'Tilt',tilt:true}};
  const directory=(t=FarmDay.time())=>FarmTilt.era(t)?withTilt:stores;
  const route=['food-mall',...Object.keys(wings),'food-court'];
  // Only the beaded curtain leads to the back room, not the street directory.
  const shop=id=>id==='food-spencer-back'||id?.startsWith('food-')&&Object.hasOwn(stores,id.slice(5));
  const has=id=>route.includes(id)||shop(id);
  // The public passage from the outer doors to the food court never locks.
  const open=(t=FarmDay.time())=>t.minutes>=10*60&&t.minutes<21*60;
  function closedWing(id,t){
    if(!shop(id)||open(t))return '';
    return stores[id==='food-spencer-back'?'spencer':id.slice(5)].wing;
  }
  function make(id,t){
    if(id==='food-mall')return FarmMallFront.make(t);
    if(id==='food-court')return FarmCourt.make(t);
    if(id==='food-gamestop')return FarmGameStop.make(id);
    if(id==='food-games'&&FarmTilt.era(t))return FarmTilt.make(t);
    return (shop(id)?FarmMallShops:FarmMallWings).make(id,t);
  }
  function locals(id,t,local){
    if(id==='food-mall')return FarmMallFront.locals(t,local);
    if(!open(t))return [];
    if(id==='food-court')return FarmCourt.locals(t,local);
    if(id==='food-gamestop')return FarmGameStop.locals(id,local);
    if(id==='food-games'&&FarmTilt.era(t))return FarmTilt.locals(t,local);
    return (shop(id)?FarmMallShops:FarmMallWings).locals(id,t,local);
  }
  const handler=o=>o.gameStop?FarmGameStop:o.tilt?FarmTilt:o.wing?FarmMallWings:o.store?FarmMallShops:o.court?FarmCourt:FarmMallFront;
  const meet=(p,t)=>handler(p).meet(p,t),use=(o,t)=>handler(o).use(o,t);
  function places(make,t){
    const shops=directory(t);
    return [make('food-mall','Entrance','citygate','Independence Mall','mall Wilmington fountain'),
      ...Object.entries(wings).flatMap(([id,name])=>[
        make(id,name,'street',name,'mall shopping Wilmington'),
        ...Object.entries(shops).filter(([,s])=>s.wing===id).map(([k,s])=>
          make('food-'+k,s.sign,'flat',s.name,'Independence Mall Wilmington '+name+' '+k+
            (k==='gamestop'?' Game Stop video games On Time cartridge food court':k==='pink'?' lingerie ribbons pajamas':k==='games'?' arcade video games':'')))
      ]),
      make('food-court','Food court','diner','Independence Mall · Food court','Wilmington Italian Eat pizza Orange Julius Sarku Japan teriyaki café sweet tea')];
  }
  return {stores,directory,route,has,open,closedWing,make,locals,meet,use,places};
})();
