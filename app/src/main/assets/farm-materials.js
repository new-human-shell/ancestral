// Capture physical props only while building the playable scene. A picture in
// a book or a second map being prepared for a flight has no tool targets.
'use strict';
window.FarmMaterials=(()=>{
  // Work is measured in starting blows. Mohs ranks mineral scratches (calcite 3,
  // feldspar 6, quartz 7). Grain, cement and section size matter for fracture.
  // Wood follows broad Janka bands, with thin boards easier than whole trunks.
  const stone={sandstone:2,limestone:3,marble:4,granite:7,quartzite:8};
  const wood={pine:2,cedar:2,palm:3,pear:4,teak:5,orange:4,cypress:3,maple:4,oak:5};
  const shapes={
    tree:['Tree','oak',1,3],pine:['Pine','pine',1.5,3],
    bench:['Bench','maple',.75,3],chair:['Chair','pine',1,1],
    table:['Table','oak',.8,3],shelf:['Shelf','pine',1.5,2],
    fence:['Fence','cedar',1,2],planter:['Planter','pine',1,1],
    fountain:['Fountain','marble',2,4],rock:['Rock',null,.7,2]
  };
  const stones=Object.keys(stone);
  function profile(kind,x,y,options={}){
    const [name,base,scale,count]=shapes[kind]||['Rock',kind,1,3];
    const species=kind==='tree'&&options.label?.toLowerCase();
    const material=options.material||(wood[species]&&species)||base||stones[FarmArt.noise(x,y,7)%stones.length];
    const mineral=stone[material],size=options.size??scale;
    const work=Math.max(1,Math.round((mineral||wood[material])*size));
    const label=options.label||name;
    return {material,work,tool:mineral?'pick':'axe',drop:mineral?'stone':'wood',
      amount:size<.6?1:count,label:label.toLowerCase()===material?label:
        material[0].toUpperCase()+material.slice(1)+' '+label.toLowerCase()};
  }
  function native(town,id,kind,base,options={}){
    const tree=kind==='tree'||kind==='pine';
    if(stone[kind]&&!options.label)return {...base,natural:true,material:base.label.split(' ')[0]};
    if(!tree&&kind!=='rock')return base;
    const item=options.local||(tree?FarmField.tree(town,id):FarmField.rock(town,id));
    // Hand-placed fruit trees, palms and memorial stones keep their identity.
    if(!options.local&&(options.material||tree&&options.label)){
      return {...base,natural:true,hardwood:tree&&!['pine','cedar','palm','cypress'].includes(base.material)};
    }
    const work=tree?(item.hardwood?5:3):item.mohs;
    return {...base,natural:true,hardwood:item.hardwood,color:item.color,
      material:item.name,label:item.name,work:Math.max(1,Math.round(work*(options.size??1)))};
  }
  const strength=q=>1+Number((q.blows||0)>=24)+Number((q.blows||0)>=80);
  // The first garden keeps its original permanent rock IDs and timed trees.
  function garden(t){
    const [kind,x,y]=t.id.split(':');
    if(kind==='bench')return profile('bench',+x,+y);
    const {trees,rocks}=FarmField.all('austin');
    // Preserve the work for partially cut trees and the paired home's small
    // rock, medium rock and boulder. Material follows the local exposures.
    if(kind==='tree'||kind==='rock'){
      const tree=kind==='tree';
      const local=tree?trees[+y<50?3:+x<0?1:+x===214?2:0]:rocks[+x===128?1:+x<0?0:2];
      const work=tree?(+y<50?3:+x<0?4:5):(+x===128?1:+x<0?2:5);
      return {...native('austin',t.id,kind,profile(kind,+x,+y),{local}),work};
    }
  }
  let current;
  function prop(kind,x,y,options={}){
    if(!current||!shapes[kind]&&!stone[kind])return true;
    x=Math.round(x);y=Math.round(y);
    const id='prop:'+(options.key||[current.place,kind,x,y].join(':'));
    const known=current.all.get(id);
    if(known)return !known.gone;
    const part=native(current.town,id,kind,profile(kind,x,y,options),options),w=options.w||24,h=options.h||18;
    const t={id,place:current.place,kind:'yard',resource:'prop',x,y,...part,block:options.block||kind,
      hitbox:{x:x-w/2,y:y-h,w,h:h+2},target:options.target,gone:current.damage[id]===-1};
    current.all.set(id,t);
    return !t.gone;
  }
  function stamp(name,x,y,image){
    return !current||!shapes[name]||prop(name,x,y,{w:image.width,h:image.height-2});
  }
  function region(place){
    const all=new Map(),active={axe:[],pick:[]};
    const record={place,all,town:FarmBanks.placeTown(place),damage:FarmLife.get('yard',{}).damage||{}};
    function collect(fn){
      const old=current;current=record;
      try{return fn();}finally{current=old;}
    }
    function finish(map){
      // Associate only the object's own footprint. Two benches in one room
      // often share a block name. A building or path must never be removed.
      const removed=new Set(),hidden=new Set();
      for(const t of all.values()){
        const b=t.bounds=map?.bounds;
        if(b&&(t.x+t.hitbox.w/2<b.x-10||t.x-t.hitbox.w/2>b.x+b.w+10||t.y<b.y-12||t.y>b.y+b.h+12))continue;
        if(!t.gone)active[t.tool].push(t);
        else if(t.target)hidden.add(t.target);
        if(!map)continue;
        for(const b of map.blocks){
          if(!(b.key===t.block||t.block==='pine'&&b.key==='tree'))continue;
          if(Math.abs(b.x+b.w/2-t.x)>Math.max(5,t.hitbox.w/2)||
            Math.abs(b.y+b.h-t.y)>Math.max(7,t.hitbox.h*.4)||b.w>t.hitbox.w*1.6)continue;
          if(t.gone)removed.add(b);
          else {t.foot=b;b.yardId=t.id;}
        }
      }
      if(removed.size)map.blocks=map.blocks.filter(b=>!removed.has(b));
      if(hidden.size)map.targets=map.targets.filter(t=>t.kind!=='look'||!hidden.has(t.id));
    }
    return {place,collect,finish,targets:k=>active[k]||[],get:id=>all.get(id)};
  }
  // Aim for the nearest part of a wide object, including its back edge.
  function point(t,from){
    if(t.resource==='bank')return FarmBanks.point(t,from);
    if(t.resource!=='prop')return t;
    const b=t.foot,half=Math.max(1,t.hitbox.w/2-2);
    const x=Math.max(t.x-half,Math.min(from.x,t.x+half));
    const y=Math.max(b?.y??t.y-5,Math.min(from.y,t.y));
    // A tree rooted just beyond the walkable verge is reachable at its edge.
    const edge=t.bounds;
    return edge?{x:Math.max(edge.x,Math.min(x,edge.x+edge.w)),y:Math.max(edge.y,Math.min(y,edge.y+edge.h))}:{x,y};
  }
  function draw(p,t,q){
    const shared=t.resource!=='prop'&&window.FarmSharedYard?.garden();
    const progress=shared&&q.sharedBlows?.[t.id];
    const done=shared?(progress?.tag===(shared[t.id]?.tag||'')?progress.work:0):q.damage?.[t.id];
    if(!done||done<0)return;
    const work=t.resource==='prop'?t.work:garden(t)?.work;
    if(!work)return;
    const x=Math.round(t.x),y=Math.round(t.hitbox?.y??t.y-18)-5;
    p.rect(x-10,y,21,4,'#392838');p.rect(x-9,y+1,19,2,'#64454a');
    p.rect(x-9,y+1,Math.min(19,Math.ceil(done*19/work)),2,'#ffd277');
  }
  return {prop,stamp,region,garden,point,strength,draw,get collecting(){return !!current;}};
})();
