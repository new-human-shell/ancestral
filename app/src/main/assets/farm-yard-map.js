/* The working garden belongs to the first house on Homestead Lane.
   Coordinates are stable across changes to the player's family directory. */
'use strict';
window.FarmYardMap=(()=>{
  const names={tree:'Orchard tree',rock:'Fieldstone',well:'The well',grass:'Tall grass',
    bench:'The bench',soil:'Garden soil',pond:'The pond'};
  const key=(kind,x,y)=>kind+':'+x+':'+y;
  const tallGrass=[[-45,178],[-20,180],[145,123],[199,121],[235,218]];
  const cleared=(x,y)=>FarmLife.get('yard',{}).plots?.['plot:outside:'+x+':'+y];
  function make(addProp){
    const targets=[],missing=new Set(),extras=[];
    function resource(kind,x,y,w,h,id=key(kind,x,y)){
      // Approach the last tree from the garden side of the southern hedge.
      const target={kind:'yard',id,resource:kind,label:names[kind],x,y:y>245?y-10:Math.max(46,y+1),
        hitbox:{x:x-w/2,y:y-h,w,h:h+3}};
      const state=FarmYard.visual(target)||{};
      if(state.removed)return state;
      if(kind==='tree'||kind==='rock')target.label=FarmMaterials.garden(target).label;
      if(kind==='soil'&&typeof state.crop==='string'&&state.crop)target.label=state.crop[0].toUpperCase()+state.crop.slice(1);
      targets.push(target);
      return state;
    }
    // Existing scenery keeps its usual depth, artwork and footprint until
    // something is harvested. The treeline hidden by the roof is scenery.
    function natural(kind,x,y){
      const tree=kind==='tree'||kind==='pine';
      if((!tree&&kind!=='well')||x< -108||x>248||y<50&&x> -57&&x<109)return;
      const state=resource(tree?'tree':'well',x,y,tree?30:28,tree?39:29);
      if(state.removed){
        missing.add(key(kind,x,y));
        if(tree)extras.push({kind:'stump',x,y,state});
      }
      return true;
    }
    function extra(kind,x,y,w,h){
      const state=resource(kind,x,y,w,h);
      if(state.removed)return;
      extras.push({kind,x,y,state:kind==='bench'?{built:false,...state}:state});
      if(kind==='rock'||kind==='bench'&&state.built)addProp(kind,x,y);
    }
    // A two-row bed next to the old squash patch. Keep both the through
    // road and the path down to the west bank clear even with a full crop.
    for(const y of [181,201])for(const x of [10,29,48])extra('soil',x,y,19,17);
    for(const [x,y] of tallGrass)if(!cleared(x,y))extra('grass',x,y,20,18);
    for(const [x,y] of [[-77,225],[128,106],[213,216]])extra('rock',x,y,22,17);
    extra('bench',94,130,32,20);
    // The same scan lines serve as collision, tap target and shoreline.
    // A player on the far bank can cast from there without walking around.
    const water=[],pond={kind:'yard',id:'pond',resource:'pond',label:names.pond,x:74,y:191};
    targets.push(pond);
    function wet(p){
      return water.some(r=>p.y>=r.y&&p.y<r.y+2&&p.x>=r.left&&p.x<r.right);
    }
    function bank(player){
      let best=Infinity;
      for(const row of water){
        const x=Math.min(row.right,Math.max(row.left,player.x));
        const y=Math.min(row.y+2,Math.max(row.y,player.y));
        if(x>148&&y>=180&&y<=190)continue; // fence at the east end
        const d=(player.x-x)**2+(player.y-y)**2;
        if(d<best){best=d;pond.x=x;pond.y=y;}
      }
    }
    function removed(kind,x,y){return missing.size&&missing.has(key(kind,x,y));}
    function paint(p,clock,drawables,sprite,camera,width){
      for(const {kind,x,y,state} of extras){
        if(x<camera.x-18||x>camera.x+width+18)continue;
        if(kind==='rock')sprite(kind,x,y);
        else drawables.push({y:kind==='soil'||kind==='stump'?0:y-3,draw:()=>FarmYardArt.object(p,kind,x,y,state,clock)});
      }
    }
    return {targets,natural,removed,paint,bank,water,wet};
  }
  // These strips are open lawn, avoiding the pool, creek, picnic blanket,
  // paths and house foundations. Store only squares the player has hoed.
  const lawns={
    outside:[[10,220,3,1],[199,169,3,1],[200,88,3,2],[-60,226,2,1]],
    'parents-yard':[[407,89,11,4],[407,54,5,2],[620,110,5,4]],
    yard:[[38,130,2,2],[37,202,2,1],[176,117,2,1],[183,230,5,1],[242,120,1,2]]
  };
  const bins={outside:[74,130],'parents-yard':[618,65],yard:[42,160]};
  function chest(p,x,y){
    const r=p.rect;
    p.ellipse(x,y,13,3,'#42314852');
    r(x-11,y-14,22,15,'#412739');r(x-10,y-13,20,13,'#8d492d');
    for(const h of [10,6,3])r(x-9,y-h,18,2,'#c77839');
    r(x-12,y-15,24,7,'#412739');r(x-11,y-14,22,5,'#db8836');
    r(x-10,y-14,20,1,'#ffe292');r(x-11,y-10,22,1,'#a24c29');
    for(const u of [-8,6]){
      r(x+u,y-14,3,14,'#50434b');r(x+u,y-13,2,12,'#879492');
      r(x+u,y-13,2,1,'#e7ecce');r(x+u,y-4,1,1,'#e7ecce');
    }
    r(x-3,y-10,6,6,'#5f3726');r(x-2,y-10,4,5,'#ffc843');
    r(x-2,y-10,4,1,'#fff5af');r(x-1,y-8,2,2,'#56303b');
  }
  function garden(place,addBlock,map,blocks,materials,toolBin=bins[place]){
    const pots=FarmSoils.pots[place]||(place.startsWith('room-')?[[17,65]]:[]),patches=FarmSoils.beds(place,map);
    if(!lawns[place]&&!pots.length&&!patches.length)return null;
    const fixed=[],earth=[],[bx,by]=toolBin||[];
    if(bx!==undefined){
      const bin={kind:'yard',resource:'bin',id:'tools:'+place,label:'Tool bin',x:bx,y:by+1,
        hitbox:{x:bx-12,y:by-15,w:24,h:17}};
      addBlock('tool-bin',bx-10,by-9,20,9).yardId=bin.id;
      fixed.push(bin);
    }
    function square(x,y,kind){
      const raised=kind==='raised',pot=kind==='pot';
      const id='plot:'+place+':'+x+':'+y;
      const t={kind:'yard',id,x,y,soilY:raised?52:pot?y-4:y-1,resource:'soil',label:'Garden soil',
        turf:kind==='turf',pot,hitbox:{x:x-9,y:raised?35:y-16,w:19,h:raised?24:17}};
      if(raised||pot)fixed.push(t);else earth.push(t);
    }
    if(place==='parents-yard'){
      square(521,60,'raised');square(539,60,'raised');
      fixed.push({kind:'yard',id:'barrel',x:557,y:48,resource:'well',label:'Rain barrel',
        hitbox:{x:550,y:28,w:16,h:20}});
    }
    for(const [x,y] of pots)square(x,y,'pot');
    if(place==='outside')for(const [x,y] of tallGrass)if(cleared(x,y))square(x,y,'turf');
    const saved=FarmLife.get('yard',{}).plots;
    for(const [left,top,cols,rows] of lawns[place]||[])
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)square(left+i*19,top+j*18);
    for(const [left,top,cols,rows] of patches){
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
        const x=left+i*19,y=top+j*18;
        const overlaps=b=>b&&x-9<b.x+b.w&&x+9>b.x&&y-14<b.y+b.h&&y>b.y;
        const b=map?.bounds;
        if(b&&(x<b.x||x>b.x+b.w||y<b.y||y>b.y+b.h))continue;
        if(saved?.['plot:'+place+':'+x+':'+y]){square(x,y,'turf');continue;}
        if(blocks.some(overlaps)||map?.targets.some(t=>overlaps(t.hitbox)))continue;
        if(materials&&['axe','pick'].some(k=>materials.targets(k).some(t=>overlaps(t.hitbox))))continue;
        square(x,y,'turf');
      }
    }
    let active,untilled,planted,grass;
    function refresh(){
      const plots=FarmLife.get('yard',{}).plots||{};
      active=[...fixed];untilled=[];planted=[];grass=[];
      for(const t of earth){
        const v=plots[t.id];
        if(v&&!v.cleared)active.push(t);
        else if(t.turf&&!v)grass.push({...t,resource:'turf',label:'Grass'});
        else untilled.push({...t,resource:'earth',label:'Bare dirt'});
      }
      for(const t of active)if(t.resource==='soil'){
        const state=FarmYard.visual(t);
        t.label=state.crop?FarmYard.crops[state.crop]||'Plant':t.pot?'Planter':'Garden soil';
        t.hitbox.y=state.stage==='ripe'?t.soilY-26:t.y-(t.soilY===52?25:16);
        t.hitbox.h=t.y-t.hitbox.y+1;
        if(state.crop||state.watered||t.soilY===t.y-1||t.pot)planted.push({t,state});
      }
    }
    refresh();
    function paint(p,clock,sprites){
      const r=p.rect;
      if(bx!==undefined)sprites.push({y:by,draw:()=>chest(p,bx,by)});
      // The tram plaza has a planted border beside the pavement.
      if(place==='changchun-city')for(const {x,y} of grass){
        r(x-9,y-13,19,14,'#836043');r(x-9,y-13,19,12,'#74ae4f');
        r(x-7,y-10,3,1,'#a7ce58');r(x+3,y-6,4,1,'#538841');
      }
      // Only show the edges of usable turf while looking for a place to dig.
      if(['pick','hoe','sickle','sword','can'].includes(FarmYard.selected))for(const {x,y} of grass){
        p.ellipse(x,y-6,8,4,'#4e863d8c');
        for(const dx of [-5,0,4]){
          r(x+dx,y-8,2,5,'#276341');r(x+dx-1,y-9,1,3,'#96d648');r(x+dx+2,y-7,1,2,'#fff1a7');
        }
        if(FarmYard.selected==='pick'){
          r(x-8,y-12,4,1,'#f3ffac');r(x-8,y-12,1,3,'#f3ffac');
          r(x+5,y-2,4,1,'#f3ffac');r(x+8,y-4,1,3,'#f3ffac');
        }
      }
      for(const t of untilled)if(t.turf||FarmYard.selected==='hoe'){
        const {x,y}=t;
        r(x-8,y-13,16,12,'#925233');r(x-9,y-12,18,10,'#b8794b');r(x-6,y-10,7,1,'#deb071');
        for(const dx of [-5,0,4])r(x+dx,y-6+dx%2,2,1,'#91563f');
      }
      const damp=FarmLife.get('yard',{}).damp;
      if(damp)for(const t of [...grass,...untilled]){
        if(!damp[t.id]||!FarmYard.visual(t).watered)continue;
        r(t.x-9,t.y-13,18,13,t.resource==='turf'?'#195243b5':'#5c342ebd');
        r(t.x-5,t.y-8,4,1,'#9adee4');r(t.x+3,t.y-5,3,1,'#8acfc5');
      }
      for(const {t,state} of planted){
        if(t.pot){
          r(t.x-9,t.y-10,18,10,'#61342f');r(t.x-8,t.y-9,16,8,'#b75732');r(t.x-7,t.y-3,8,1,'#eb8651');
        }
        sprites.push({y:t.soilY,draw:()=>{
          FarmYardArt.object(p,'soil',t.x,t.soilY,state,clock);
          if(state.crop&&!state.watered){
            r(t.x+5,t.soilY-20,1,6,'#b0f3ff');p.ellipse(t.x+5,t.soilY-15,3,3,'#275772');
            p.ellipse(t.x+5,t.soilY-15,2,2,'#5fdbff');r(t.x+4,t.soilY-16,1,1,'#fff');
          }
        }});
      }
    }
    return {refresh,paint,get targets(){
      const k=FarmYard.selected;
      if(k==='can'||k==='hoe')return active.concat(untilled,grass);
      return ['pick','sickle','sword'].includes(k)?active.concat(grass):active;
    }};
  }
  return {make,garden};
})();
