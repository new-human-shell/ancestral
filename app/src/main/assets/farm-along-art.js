/* A pocketful of ordinary things. They are drawn at the same scale on
   the street and in the printer's tray at home. */
'use strict';
window.FarmAlongArt=(()=>{
  const L=FarmAlongLife,A=FarmLotArt;
  const {ink,white,black,wood,cocoa,red,rust,pearl,gold,sea,teal,sky,mint,grape,leaf,cream,sand,pink,orange,blue,edge,shadow}=A.C;
  function object(a,x,y,k){
    const {box,e,r,f,line}=a;
    switch(k){
      case 0:
        line(x-5,y-2,x+5,y-9,ink,6);
        line(x-5,y-2,x+5,y-9,leaf,4);line(x-6,y-3,x+4,y-10,mint);
        e(x-5,y-2,2,2,mint);r(x+4,y-7,2,1,teal);r(x+5,y-8,2,1,white);break;
      case 1:
        e(x,y-7,5,7,edge);e(x-5,y-6,3,4,edge);
        e(x-5,y-6,2,3,red);e(x,y-7,4,6,red);box(x-5,y-3,10,4,cream,edge,white);
        r(x-2,y-9,5,1,white);r(x,y-11,1,5,white);break;
      case 2:
        box(x-7,y-10,15,10,gold,edge,white);
        for(let i=0;i<3;i++)e(x-4+i*4,y-6+(i===2?1:0),1,1,edge);
        r(x-5,y-3,8,1,rust);break;
      case 3:
        e(x,y-3,9,3,teal);e(x,y-4,8,2,mint);e(x,y-8,6,5,ink);
        e(x,y-8,5,4,pearl);e(x+1,y-7,3,2,sand);r(x-1,y-14,2,3,wood);e(x+2,y-14,3,1,leaf);break;
      case 4:
        line(x-4,y-3,x+3,y-10,edge,5);line(x-4,y-3,x+3,y-10,gold,3);
        e(x+4,y-10,4,4,cocoa);e(x+4,y-10,3,3,gold);e(x+4,y-10,1,1,cocoa);
        line(x-4,y-4,x-1,y-1,gold,2);r(x-5,y-1,3,2,gold);r(x+3,y-13,3,1,white);break;
      case 5:
        e(x,y-5,8,4,ink);e(x,y-6,7,3,blue);e(x-1,y-7,6,2,sky);
        r(x,y-9,1,6,mint);r(x-3,y-8,3,1,white);break;
      case 6:
        box(x-4,y-12,9,11,blue,edge,sky);r(x-6,y-13,13,3,wood);r(x-6,y-3,13,3,wood);
        for(let j=1;j<=3;j++)r(x-3,y-j*2-2,6,1,j%2?mint:sky);
        line(x+2,y-6,x+8,y-1,blue);break;
      case 7:
        box(x-6,y-13,7,10,teal,edge,mint);box(x-6,y-8,14,6,teal,ink,white);
        for(let i of [-4,4]){e(x+i,y-2,2,2,ink);e(x+i,y-2,1,1,gold);}
        r(x-4,y-9,5,1,red);break;
      case 8:
        line(x-5,y-3,x+5,y-10,edge,7);line(x-5,y-3,x+5,y-10,wood,5);
        line(x-5,y-4,x+4,y-10,gold);
        e(x+5,y-10,3,3,ink);e(x+5,y-10,2,2,sky);r(x+4,y-11,1,1,white);break;
      case 9:
        box(x-5,y-13,11,13,grape,ink,sky);a.text(x,y-10,'?',cream);r(x-4,y-3,9,1,teal);break;
      case 10:
        f([[x-8,y-8],[x+3,y-12],[x+8,y-4],[x-2,y]],edge);
        f([[x-6,y-8],[x+3,y-11],[x+6,y-4],[x-2,y-1]],cream);
        e(x,y-5,2,3,wood);r(x+1,y-7,1,2,sand);break;
      case 11:
        box(x-8,y-11,17,11,pearl,ink,white);
        for(let d of [-1,1])line(x+d*7,y-10,x,y-4,wood);e(x,y-5,2,2,red);break;
      case 12:
        e(x,y-10,3,4,ink);e(x,y-12,1,2,gold);e(x,y-7,5,5,ink);
        e(x,y-7,4,4,pink);r(x-6,y-4,13,3,ink);r(x-5,y-3,11,1,gold);
        r(x-2,y-10,2,3,white);e(x,y,1,1,gold);break;
      case 13:
        box(x-8,y-12,17,12,grape,ink,wood);
        for(let i=0;i<5;i++)for(let j of [-10,-2])r(x-6+i*3,y+j,1,1,white);
        for(let i=0;i<2;i++)r(x-6+i*7,y-8,5,5,i?sky:cream);break;
      case 14:
        line(x-5,y-1,x+3,y-10,edge,4);line(x-5,y-1,x+3,y-10,pink,2);
        e(x+4,y-10,4,4,edge);e(x+4,y-10,3,3,pink);r(x+2,y-12,2,2,white);break;
      case 15:
        box(x-6,y-14,13,15,teal,edge,mint);box(x-4,y-12,9,6,sky,ink,white);
        r(x,y-11,1,5,ink);e(x+2,y-4,1,1,gold);r(x-8,y,17,2,wood);break;
    }
  }
  function clue(a,x,y,i,close,clock){
    const n=FarmSkyArt.motion()?Math.floor(clock*8):3;
    a.e(x,y,10,3,shadow);a.e(x,y-6,12,10,close?'#ffdb7eab':'#fff6d953');
    object(a,x,y-1,i);
    FarmSkyArt.sparkle(a,x+6,y-16,n,white);
    FarmSkyArt.sparkle(a,x-7,y-11,n+3,gold);
    if(close){const u=y-22+FarmSkyArt.pulse(n,2);
      a.f([[x-4,u-5],[x+4,u-5],[x,u+1]],ink);a.f([[x-3,u-5],[x+3,u-5],[x,u-1]],gold);}
  }
  function scene(a,keys,i=-1,t=0,age=L.age()){
    const {e,r,box,f}=a,night=i===2||i===8||i===14||i===-2;
    a.fade(0,53,night?[ink,grape,red,pink]:[blue,sky,mint,cream]);
    e(151,22,14,14,night?pearl:gold);
    if(night){e(156,19,12,12,grape);for(let j=0;j<39;j++)r(A.noise(j,13)%202,A.noise(j,15)%33,1,1,pearl);}
    for(let j=0;j<13;j++){
      const x=-8+18*j,u=32+A.noise(j,i+3)%15;
      box(x,u,20,60-u,[teal,wood,grape,red][j%4],edge,sand);r(x-1,u,22,3,ink);
      for(let k=0;k<3;k++)r(x+3+k*5,u+5,3,6,night?gold:mint);
    }
    r(0,57,204,39,sand);r(0,60,204,5,wood);
    for(let i=0;i<9;i++)r(i*24,65,1,34,wood);
    for(let v of [76,87])r(0,v,204,1,wood);
    A.fence(a,0,62,204);
    A.lamp(a,18,65,night);A.lamp(a,186,65,night);
    for(let k of [12,164])A.flowers(a,k,81,26,5);
    if(night)r(0,51,204,46,'#25144848');
    A.pennants(a,0,2,78,10,night);A.pennants(a,78,10,204,1,night);
    if(i>=0){box(84,39,36,32,pearl,edge,white);object(a,102,63,i);a.r(80,71,44,4,wood);}
    keys.forEach((key,n)=>{
      const one=keys.length===1,side=n===0?-1:1;
      const x=one?(i<0?102:65):102+side*(i<0?24:48);
      const pose=i<0&&t?1+Math.floor(t/2)%4:0;
      FarmWireFigures.actor(a,key,x,87,one&&i<0?'down':n?'left':'right',pose,2.05,true,age);
    });
    if(i>=0)FarmSkyArt.sparkle(a,110,45,t,white);
    if(night)FarmSkyArt.sparkle(a,150,26,t,gold);
  }
  function tray(a,q=L.read(),on=-1){
    const {e,r,box}=a;
    box(0,0,204,146,wood,edge,sand);
    for(let i=0;i<16;i++){
      const x=6+i%4*48,y=6+Math.floor(i/4)*34;
      box(x,y,48,33,q.found?.[i]?cream:cocoa,i===on?red:edge,i===on?gold:wood);
      if(q.found?.[i]){
        object(a,x+24,y+21,i);r(x+17,y+26,15,2,sand);
        e(x+41,y+7,2,2,q.found[i].choice?teal:red);
      }else {e(x+24,y+14,4,4,edge);a.text(x+24,y+11,'?',gold);}
      a.text(x+8,y+4,String(i+1),q.found?.[i]?wood:cream);
    }
    r(75,140,54,6,edge);r(82,141,40,2,gold);
  }
  function portrait(c,k){
    const a=FarmPlacesArt.kit(c);a.r(0,0,30,34,cream);
    FarmWireFigures.actor(a,k,15,39,'down',0,1.39,false,L.age());
  }
  return {object,clue,scene,tray,portrait};
})();
