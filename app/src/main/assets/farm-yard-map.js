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
  return {make};
})();
