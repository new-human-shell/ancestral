/* People are drawn at their ages in the old photographs. A key in the
   album should still show the same night when Luna opens it years later. */
'use strict';
window.FarmWireFigures=(()=>{
  const L=FarmWireLife,A=FarmSkyArt;
  const {ink,black,shadow,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright}=A.C;
  const figures=new Map();
  function byKey(k,age=3){
    if(FarmRow.keys.includes(k))return FarmRow.person(k,age);
    if(FarmLoop.keys.includes(k))return FarmLoop.actor(k,{atAge:age});
    if(FarmNoon.keys.includes(k))return FarmNoon.actor(k,{atAge:age});
    return FarmBinderyCast.actor(k,{atAge:age});
  }
  function actor(a,k,x,y,dir='down',pose=0,scale=1.5,shade=true,age=3){
    const id=k+age;
    if(!figures.has(id)){
      const p=byKey(k,age);
      if(figures.size>112)figures.clear();
      figures.set(id,FarmSprites.create(p.appearance,0,p.age,false));
    }
    const c=figures.get(id).frame(dir,pose);
    if(shade)a.e(x,y,Math.round(8*scale),Math.max(1,Math.round(2*scale)),shadow);
    a.d.drawImage(c,Math.round(x-12*scale),Math.round(y-32*scale),Math.round(24*scale),Math.round(32*scale));
  }
  function walker(a,n,i,x,y,dir='down',pose=0,scale=1.5,shade=true){
    actor(a,L.cast(n,i),x,y,dir,pose,scale,shade);
  }
  function hand(a,x,y,u,v,color=red){
    a.line(x,y,u,v,ink,6);a.line(x+1,y+1,u+1,v+1,color,4);
    a.e(u+3,v+3,4,4,ink);a.e(u+3,v+3,3,3,sand);a.r(u+1,v+1,3,2,cream);
  }
  function face(a,x,y,r,c=plum,blink=false){
    const w=Math.round(r*.74),h=Math.round(r*.87);
    a.e(x,y,r,r,ink);a.e(x,y-1,r-1,r-1,c);a.e(x,y+2,w,h,sand);
    a.e(x-2,y-h+2,w,Math.max(2,Math.round(r*.4)),c);
    for(let d of [-1,1])a.r(x+Math.round(w*.45)*d-1,y,2,blink?1:3,ink);
    a.r(x-2,y+Math.floor(h*.6),4,1,plum);
  }
  function camera(a,x,y,c=ink){
    const {r,e,box}=a;
    box(x-11,y-6,22,13,c,black,mist);r(x-8,y-8,6,3,ink);
    e(x+1,y+1,6,6,black);e(x+1,y+1,4,4,blue);e(x,y,2,2,mist);
    r(x+6,y-4,3,2,gold);
  }
  function photographer(a,x,y,blink){
    face(a,x,y,12,wood,blink);
    a.e(x,y-4,9,6,sand);a.r(x-9,y-4,17,3,sand);
    for(let u of [-8,1]){
      a.box(x+u,y-2,7,6,mist,plum,white);a.r(x+u+3,y,2,blink?1:3,ink);
    }
    a.r(x-1,y,2,1,ink);a.r(x-7,y+5,13,3,plum);
    camera(a,x,y+10,deep);
    a.e(x-10,y+9,4,3,sand);a.e(x+10,y+9,4,3,sand);
    if(blink)A.sparkle(a,x+6,y+6,0,white);
  }
  const step=t=>1+Math.floor(t/2)%4;
  const ease=(t,u,v)=>Math.max(0,Math.min(1,(t-u)/(v-u)));
  const lerp=(t,a,b,x,y)=>Math.round(x+(y-x)*ease(t,a,b));
  const near=(n,t)=>L.keyframes[n][1]<=t&&t<=L.keyframes[n][2];
  return {byKey,actor,walker,hand,face,camera,photographer,step,ease,lerp,near};
})();
