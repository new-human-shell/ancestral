/* A blue bowl by a southern window. The objects are little cue pictures
   only. No saved captions or private drawings are copied into them. */
'use strict';
window.FarmBowlArt=(()=>{
  const ink='#362134',night='#26344f',wood='#704036',rust='#a65335',tan='#df8757',clay='#bd6947',
    gold='#f8b64e',lemon='#ffe390',warm='#fff6c2',cream='#f1cf91',paper='#fffcea',rose='#e5574c',
    plum='#86344c',pink='#fc9990',sea='#3b9ca5',water='#71cacb',blue='#2e5379',sky='#aee6cf',grass='#629757';
  const kit=c=>FarmPlacesArt.kit(c),rand=(x,y)=>FarmArt.noise(x,y);
  function drawObject(a,k){
    const {r,f,e,line,box}=a;
    e(0,12,15,3,'#2a152c59');
    const loop=(x,y,rx,ry,c,mid)=>{
      e(x,y,rx,ry,ink);e(x,y,rx-1,ry-1,c);e(x,y,rx-3,ry-3,mid);
    };
    switch(k){
      case 'plate':
        loop(0,3,18,11,blue,water);loop(0,3,13,8,sky,lemon);
        f([[-16,6],[2,-10],[4,6]],ink);f([[-14,5],[1,-8],[3,5]],paper);line(-11,5,0,-5,rose,2);
        f([[-9,4],[2,-6],[2,4]],warm);r(0,1,5,4,lemon);break;
      case 'record':
        box(-16,-11,23,24,plum,ink,pink);
        r(-13,-8,13,2,pink);r(-13,-4,7,1,lemon);r(-12,0,6,8,rose);
        loop(6,1,12,12,night,ink);e(6,1,6,6,rose);e(6,1,3,3,gold);r(6,1,1,1,ink);
        line(-2,0,4,-8,blue);line(10,8,15,1,blue);break;
      case 'tin':
        box(-13,-9,26,22,plum,ink,pink);box(-12,-11,24,19,rose,ink,pink);
        box(-10,-9,20,15,plum,cream);e(0,-2,7,5,rose);
        r(-3,-6,3,9,lemon);r(1,-6,3,9,lemon);r(-4,-2,9,2,gold);
        box(-3,7,6,5,gold);break;
      case 'train':
        box(-17,-7,13,17,rose);box(-16,-5,10,8,water,ink,sky);r(-18,-9,16,4,plum);
        box(-6,-2,21,12,sea,ink,water);box(9,-1,6,11,gold);
        box(2,-11,6,10,rust);box(0,-13,10,5,plum,ink,rose);
        box(-17,5,35,4,wood);r(-15,5,31,1,warm);
        for(const u of [-10,0,10]){e(u,9,5,5,ink);e(u,9,3,3,rose);e(u,9,1,1,lemon);}
        r(-10,9,20,1,lemon);break;
      case 'cat':
        for(const s of [-1,1]){
          f([[s*2,-7],[s*11,-14],[s*13,0]],ink);
          f([[s*4,-5],[s*10,-11],[s*11,0]],tan);
        }
        e(0,2,14,12,ink);e(0,2,13,11,tan);e(-1,3,11,10,gold);
        for(const x of [-5,0,5])r(x-1,-8,3,x?4:6,rust);
        for(const s of [-1,1]){
          e(5*s,0,3,3,ink);r(s*5,0,1,2,warm);e(4*s,6,5,4,warm);
          for(const dy of [0,3])line(8*s,5+dy,16*s,3+dy*2,wood);
        }
        r(-2,4,5,2,plum);r(0,6,1,3,ink);break;
      case 'phone':
        box(-12,-4,24,16,plum,ink,pink);r(-10,-3,20,11,rose);
        box(-14,-11,28,7,plum,ink,pink);
        for(const u of [-16,9])box(u,-10,8,10,rose,ink,pink);
        loop(0,3,7,7,warm,wood);e(0,3,3,3,gold);
        for(let i=0;i<8;i++)r(Math.sin(i*Math.PI/4)*5-1,Math.cos(i*Math.PI/4)*5+2,2,2,plum);break;
      case 'glass':
        for(const x of [-8,8]){
          box(x-5,-11,11,14,rust,ink,gold);r(x-3,-9,6,9,gold);
          loop(x,4,9,9,gold,blue);e(x-2,2,4,3,sea);r(x-4,0,3,2,warm);
        }
        box(-4,-7,9,6,tan,ink,warm);break;
      case 'disk':
        box(-13,-13,26,26,ink);r(-11,-11,22,22,blue);
        box(-7,-12,15,10,sky,ink,warm);r(2,-10,3,7,night);
        box(-10,0,20,12,lemon);r(-9,1,18,3,rose);
        r(-7,6,12,1,wood);r(-7,8,9,1,wood);r(9,-10,2,2,water);break;
      case 'boat':
        e(0,11,18,4,sea);r(-10,11,20,1,sky);r(-2,-15,3,27,ink);
        f([[-4,-12],[-4,5],[-17,5]],ink);f([[-5,-9],[-5,4],[-15,4]],cream);
        f([[1,-9],[1,5],[13,5]],plum);f([[2,-6],[2,4],[11,4]],rose);
        f([[-17,6],[16,6],[10,12],[-11,12]],wood);r(-17,6,34,2,gold);r(0,-15,10,3,rose);break;
      case 'thread':
        box(-12,-10,18,22,plum);r(-9,-7,12,17,rose);
        for(let j=0;j<7;j++)line(-10,j*2-4,4,j*2-6,j%2?pink:lemon);
        for(let y of [-11,8])box(-15,y,24,5,clay,ink,gold);
        line(14,-11,7,11,ink,2);line(14,-11,7,11,paper);
        line(13,-9,4,0,pink);r(13,-10,2,3,ink);break;
      case 'pencil':
        line(-14,9,9,-14,ink,7);line(-13,10,10,-13,gold,5);line(-13,10,10,-13,lemon,2);
        f([[-16,17],[-13,9],[-7,15]],wood);f([[-14,14],[-13,10],[-9,14]],warm);
        line(6,-10,12,-4,wood,2);line(9,-13,15,-7,pink,2);break;
      case 'key':
        line(-12,10,8,-10,ink,5);line(-11,11,9,-9,gold,3);line(-11,11,9,-9,warm);
        for(const x of [-10,-6])line(x,-x,x+4,-x+4,wood,3);
        loop(8,-7,8,8,gold,wood);e(8,-7,4,4,lemon);e(8,-7,3,3,ink);
        r(3,-12,4,1,warm);break;
      case 'ticket':
        box(-17,-9,34,22,lemon,wood,warm);r(-15,-7,30,4,rose);
        a.text(-5,1,'07',wood);r(-13,8,16,2,clay);
        for(let i=0;i<6;i++)r(7,-7+3*i,1,2,wood);
        e(12,1,3,3,ink);r(10,7,3,2,plum);break;
      case 'bell':
        e(0,-10,4,4,wood);e(0,-10,2,2,gold);
        e(0,10,4,4,wood);e(0,10,2,2,tan);
        for(let y=-8;y<9;y++){
          const w=8+Math.round(y*y/16)+(y>4?2:0);
          r(-w,y,2*w,1,wood);r(1-w,y,2*w-2,1,tan);r(2-w,y,w,1,gold);r(4-w,y,3,1,lemon);
        }
        box(-15,6,30,5,gold,wood,warm);break;
      case 'wheel':
        loop(0,1,13,13,blue,cream);
        for(let j=0;j<10;j++)line(0,1,10*Math.sin(j*Math.PI/5),1+10*Math.cos(j*Math.PI/5),wood);
        e(0,1,4,4,ink);e(0,1,2,2,gold);
        box(5,-12,9,12,rose,wood,pink);e(13,-6,4,4,lemon);e(14,-6,2,2,warm);break;
      case 'star':
        e(0,-12,4,4,rust);e(0,-12,2,2,lemon);e(0,1,13,13,ink);e(0,1,12,12,sea);
        e(-2,-1,9,9,water);e(-6,-5,3,2,paper);
        f([[0,-8],[2,-2],[9,-2],[4,2],[6,9],[0,5],[-6,9],[-4,2],[-9,-2],[-2,-2]],gold);
        f([[0,-8],[0,1],[-9,-2],[-2,-2]],warm);break;
      default:FarmAtlasArt.object(a,k,0,12);
    }
  }
  function icon(a,x,y,k,scale=1){
    const {d}=a;d.save();d.translate(x,y);d.scale(scale,scale);drawObject(a,k);d.restore();
  }
  function object(c,k,note){
    const a=kit(c);icon(a,23,19,k);
    if(note){
      a.box(33,22,12,15,paper,rust,lemon);a.r(35,26,8,2,rose);a.r(35,30,6,1,wood);a.r(35,33,5,1,wood);
    }
  }
  function room(a){
    const {w,h,r,e,f,line,box}=a;
    r(0,0,w,h,wood);
    for(let i=0;i<16;i++){
      const x=12*i;
      r(x,0,11,h-11,i%2?rust:clay);r(x+1,0,1,h-14,tan);
    }
    box(11,-6,48,h-8,blue,wood,cream);r(15,0,40,h-18,sky);
    for(let i=0;i<4;i++){e(21+8*i,h-18,7,7,grass);e(21+8*i,h-21,6,3,sea);}
    r(34,0,2,h-16,wood);r(14,11,42,2,wood);
    r(6,h-19,57,4,gold);r(4,h-16,62,5,wood);
    box(148,-3,25,23,plum,ink,tan);
    for(const x of [153,159,165]){r(x,5,3,4,wood);r(x+1,5,2,2,lemon);}
    line(159,8,148,16,ink,2);line(159,8,169,16,ink,2);
    f([[148,16],[169,16],[174,h],[144,h]],night);
    f([[148,17],[155,17],[152,h],[141,h]],blue);r(158,16,2,h-18,sea);
    r(0,h-13,w,14,wood);
    for(let i=0;i<3;i++){r(0,h-12+i*4,w,3,i===2?rust:clay);
      for(let j=0;j<17;j++)r(rand(i,j)%w,h-11+i*4,7,1,tan);}
    f([[16,h-18],[57,h-18],[107,h],[61,h]],'#ffdf785f');
  }
  function draw(c,icons=[]){
    const a=kit(c),{r,h,e}=a;
    room(a);
    e(92,h-4,48,3,'#2116346b');
    e(92,h-22,43,10,ink);e(92,h-22,41,9,water);e(92,h-22,38,7,night);
    for(let i=0;i<icons.length;i++){
      const x=92+Math.round((i-(icons.length-1)/2)*(icons.length<4?19:12));
      icon(a,x,h-24+(i%2)*3,icons[i],.83);
    }
    for(let i=0;i<13;i++){
      const x=42-Math.round(i*i*.13);
      r(92-x,h-18+i,2*x,1,ink);r(93-x,h-18+i,2*x-2,1,blue);r(95-x,h-18+i,x+7,1,sea);
      if(!i)r(93-x,h-18,2*x-2,2,sky);
    }
    for(let j=0;j<8;j++){a.f([[60+j*9,h-15],[64+j*9,h-10],[68+j*9,h-15]],j%2?water:warm);}
    r(71,h-6,42,2,night);r(74,h-6,20,1,water);
  }
  function still(c,k,pinned){
    const a=kit(c),{h,r,box}=a;
    room(a);
    box(54,11,80,h-16,wood,ink,lemon);
    box(56,10,76,h-18,cream,wood,warm);
    for(let i=0;i<7;i++)r(58,12+5*i,72,1,tan);
    icon(a,91,29,k);
    if(pinned){r(122,10,5,13,plum);r(122,11,2,9,pink);r(120,10,8,3,gold);}
  }
  return {draw,object,still};
})();
