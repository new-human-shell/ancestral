/* Independence Mall. Route targets, the pocket map and the storefronts all use
   one directory. These are fictional stores and all mall prices use game coins. */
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
    ['pants','MORE PANTS','Pants, Pants, Pants and More Pants'],
    ['denim','STILL PANTS','I Can’t Believe It’s Still Pants'],
    ['pretzel','PRETZELS','Auntie Knots']
  ]);
  wing('food-atrium',[
    ['spencer','SPENCERS','Spencer’s'],
    ['hats','JUST HATS','That Shop That Only Sells Hats'],
    ['noble','ARISTOPANTS','Pants for the Modern Aristocrat']
  ]);
  wing('food-gallery',[
    ['twist','TWIST','Hip and Groovy Pants with a Twist'],
    ['pink','PINK','That Teen Underwear Store Owned by Epstein’s Friend'],
    ['music','RECORDS','One More Record']
  ]);
  wing('food-plaza',[
    ['cookie','COOKIE CAKE','The Really Big Cookie Cake Company'],
    ['games','ARCADE','Last Quarter Arcade'],
    ['books','BOOKS','Paperback Island']
  ]);
  const route=['food-mall',...Object.keys(wings),'food-court'];
  // Only the beaded curtain leads to the back room, not the street directory.
  const shop=id=>id==='food-spencer-back'||id?.startsWith('food-')&&Object.hasOwn(stores,id.slice(5));
  const has=id=>route.includes(id)||shop(id);
  function make(id,t){
    if(id==='food-mall')return FarmMallFront.make(t);
    if(id==='food-court')return FarmCourt.make(t);
    return (shop(id)?FarmMallShops:FarmMallWings).make(id,t);
  }
  function locals(id,t,local){
    if(id==='food-mall')return FarmMallFront.locals(t,local);
    if(id==='food-court')return FarmCourt.locals(t,local);
    return (shop(id)?FarmMallShops:FarmMallWings).locals(id,t,local);
  }
  const handler=o=>o.wing?FarmMallWings:o.store?FarmMallShops:o.court?FarmCourt:FarmMallFront;
  const meet=(p,t)=>handler(p).meet(p,t),use=(o,t)=>handler(o).use(o,t);
  function places(make){
    return [make('food-mall','Entrance','citygate','Independence Mall','mall Wilmington fountain'),
      ...Object.entries(wings).flatMap(([id,name])=>[
        make(id,name,'street',name,'mall shopping Wilmington'),
        ...Object.entries(stores).filter(([,s])=>s.wing===id).map(([k,s])=>
          make('food-'+k,s.sign,'flat',s.name,'Independence Mall Wilmington '+name+' '+k+(k==='pink'?' lingerie ribbons pajamas':'')))
      ]),
      make('food-court','Food court','diner','Independence Mall · Food court','Wilmington Italian Eat pizza boba teriyaki café sweet tea')];
  }
  return {stores,route,has,make,locals,meet,use,places};
})();
