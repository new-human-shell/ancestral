// Draw the same species in a town square and on a smaller field trip.
'use strict';
window.FarmFieldArt=(()=>{
  const ink='#402637',oak='#9c5238';
  function tree(a,tree,x,y,kind='tree',ice=false){
    const {r,e,f}=a;
    // Keep the old key even when the actual species changes silhouette.
    const col=tree.color;
    if(!FarmMaterials.prop(kind,x,y,{block:'tree',w:32,h:45,local:tree}))return false;
    e(x,y,14,4,'#29483066');
    r(x-4,y-29,8,29,ink);r(x-3,y-27,6,27,oak);r(x-2,y-25,2,23,'#e4a660');
    for(const dx of [-1,1])a.line(x,y-10,x+dx*10,y-22,oak,3);
    if(tree.shape==='conifer'){
      for(let i=0;i<3;i++){
        const b=y-9-i*10,w=16-i*3;
        f([[x-w,b],[x,b-20],[x+w,b],[x,b+2]],'#1c4741');
        f([[x-w+2,b-3],[x,b-21],[x+w-2,b-3],[x,b]],col);
        f([[x-w+4,b-4],[x,b-21],[x-2,b-8]],ice?'#ddf7f7':'#c8e98185');
      }
    }else{
      const narrow=tree.shape==='column';
      for(const [dx,dy,z] of [[-8,21,9],[7,22,10],[-1,29,11],[0,36,8]]){
        const u=x+(narrow?Math.round(dx*.45):dx),v=y-dy,k=narrow?z-2:z;
        e(u,v,k+1,z+1,'#234d3b');e(u,v-2,k,z-1,col);
        e(u-2,v-5,k-3,4,ice?'#e4f4ed':'#c5ea6c64');
        r(u-3,v-8,4,1,ice?'#fff':'#c1df76');
      }
    }
    return true;
  }
  function rock(a,blocks,local,u,row){
    const {r,e}=a;
    if(!FarmMaterials.prop('rock',u,row,{w:18,h:13,local}))return;
    e(u,row,9,2,'#2f493c80');e(u,row-5,9,6,'#453946');
    e(u,row-6,8,5,local.color);e(u-2,row-8,5,2,'#ffffff66');
    r(u-5,row-10,5,1,'#fff3d3');r(u+2,row-5,5,2,'#513e5c66');
    r(u-3,row-5,2,1,ink);r(u,row-8,1,2,'#ffffe8');
    blocks.push({key:'rock',x:u-7,y:row-6,w:14,h:6});
  }
  // Bake just the added plants and stones once. These campus maps are also
  // used by the RPG, which has its own paths and encounter boundaries.
  function trip(id,w,h,blocks){
    const surface=document.createElement('canvas');
    surface.width=w;surface.height=h;
    const a=FarmPlacesArt.kit(surface),{trees,rocks}=FarmField.all(id);
    const bay=id==='bodega',ilam=id==='alumni-ilam',hopkins=id==='alumni-hopkins';
    const trunks=bay?[[30,192],[54,178],[384,223]]:ilam?[[112,194],[315,197],[411,280]]:
      hopkins?[[37,224],[174,228],[395,311]]:[[92,253],[263,293],[389,299]];
    trunks.forEach(([x,y],i)=>{
      if(tree(a,trees[i%trees.length],x,y))blocks.push({key:'tree',x:x-4,y:y-6,w:8,h:6});
    });
    const [x,y]=bay?[127,211]:ilam?[275,257]:hopkins?[163,285]:[115,290];
    rocks.forEach((item,i)=>rock(a,blocks,item,x+i*21,y));
    if(!bay&&!ilam&&!hopkins){
      for(const [i,col] of ['#4a803c','#c0a45a','#2e536f','#3897af','#59b8be'].entries())
        a.e(254,245,26-i*2,14-i,col);
      a.r(240,241,11,1,'#c9ffff');a.r(257,248,8,1,'#c9ffff');
      blocks.push({key:'pond',x:233,y:235,w:42,h:19});
    }
    return d=>d.drawImage(surface,0,0);
  }
  return {tree,rock,trip};
})();
