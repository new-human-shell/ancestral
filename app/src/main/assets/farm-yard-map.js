/* The working garden belongs to the first house on Homestead Lane.
   Coordinates are stable across changes to the player's family directory. */
'use strict';
window.FarmYardMap=(()=>{
  const names={tree:'Orchard tree',rock:'Fieldstone',well:'The well',grass:'Tall grass',
    bench:'The bench',soil:'Garden soil',pond:'The pond'};
  const key=(kind,x,y)=>kind+':'+x+':'+y;
  function make(addProp){
    const targets=[],missing=new Set(),extras=[];
    function resource(kind,x,y,w,h,id=key(kind,x,y)){
      // Approach the last tree from the garden side of the southern hedge.
      const target={kind:'yard',id,resource:kind,label:names[kind],x,y:y>245?y-10:Math.max(46,y+1),
        hitbox:{x:x-w/2,y:y-h,w,h:h+3}};
      const state=FarmYard.visual(target)||{};
      if(state.removed)return state;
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
    for(const [x,y] of [[-45,178],[-20,180],[145,123],[199,121],[235,218]])extra('grass',x,y,20,18);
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
  function garden(place,addBlock){
    if(!lawns[place])return null;
    const [bx,by]=bins[place];
    const bin={kind:'yard',resource:'bin',id:'tools:'+place,label:'Tool bin',x:bx,y:by+1,
      hitbox:{x:bx-12,y:by-15,w:24,h:17}};
    addBlock('tool-bin',bx-10,by-9,20,9).yardId=bin.id;
    const fixed=[bin],earth=[];
    function square(x,y,raised){
      const id='plot:'+place+':'+x+':'+y;
      const t={kind:'yard',id,x,y,soilY:raised?52:y-1,resource:'soil',label:'Garden soil',
        hitbox:{x:x-9,y:raised?35:y-16,w:19,h:raised?24:17}};
      if(raised)fixed.push(t);else earth.push(t);
    }
    if(place==='parents-yard'){
      // Reach the trough at the front edge and draw the crop above its rim.
      square(521,60,true);square(539,60,true);
      fixed.push({kind:'yard',id:'barrel',x:557,y:48,resource:'well',label:'Rain barrel',
        hitbox:{x:550,y:28,w:16,h:20}});
    }
    for(const [left,top,cols,rows] of lawns[place])
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)square(left+i*19,top+j*18);
    let active,untilled,planted;
    function refresh(){
      const plots=FarmLife.get('yard',{}).plots||{};
      active=[...fixed];untilled=[];planted=[];
      for(const t of earth){
        if(plots[t.id])active.push(t);
        else untilled.push({...t,resource:'earth',label:'Open ground'});
      }
      for(const t of active)if(t.resource==='soil'){
        const state=FarmYard.visual(t);
        t.label=state.crop?state.crop[0].toUpperCase()+state.crop.slice(1):'Garden soil';
        if(state.crop||t.soilY===t.y-1)planted.push({t,state});
      }
    }
    refresh();
    function paint(p,clock,sprites){
      sprites.push({y:by,draw:()=>chest(p,bx,by)});
      for(const {t,state} of planted){
        sprites.push({y:t.soilY,draw:()=>FarmYardArt.object(p,'soil',t.x,t.soilY,state,clock)});
      }
    }
    return {refresh,paint,get targets(){return FarmYard.selected==='hoe'?active.concat(untilled):active;}};
  }
  return {make,garden};
})();
