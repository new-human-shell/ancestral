/* Common spaces in the market. Every finished monthly project puts
   something on the fence, even when the season has gone by. */
'use strict';
window.FarmLotGarden=(()=>{
  const G=FarmLotGoods,B=FarmLotBuild,A=FarmLotArt,S=FarmLotShops;
  const {black,ink,blue,red,pink,sky,leaf,wood,cream,pearl,white,gold,teal,pine,sand,mint,grape,rust,plum,orange,shadow,edge,umber,
    bark,honey,paper,cocoa,sun,grass,moss,clay,mist}=A.C;
  function monument(a,x,y,m,i,t=0){
    const {r,e,line,box,f}=a,c=i?teal:red,light=i?mint:pink;
    e(x,y,14,3,shadow);
    switch(m){
      case 0:
        for(let u of [-13,12])box(x+u,y-22,3,22,wood,ink,sand);
        r(x-12,y-18,25,1,ink);
        for(let u of i?[-11,-2,9]:[-10,-5,5,10]){
          r(x+u,y-18,3,8,c);r(x+u-1,y-16,5,2,cream);r(x+u+2,y-13,2,2,c);
        }break;
      case 1:
        line(x-11,y-12,x+11,y-21,edge);
        for(let j of [0,1]){
          const u=x+j*22-11,v=y-12-j*9;
          r(u,v,2,y-v,wood);box(u-4,v-6,9,9,c,ink,light);r(u-3,v-3,7,1,pearl);
        }break;
      case 2:
        box(x-9,y-10,18,11,rust,edge,sand);r(x-1,y-25,2,16,leaf);
        e(x-5,y-19,6,3,leaf);e(x+5,y-23,6,3,i?grass:moss);
        box(x+3,y-15,10,8,cream,wood,white);r(x+5,y-11,5,1,edge);break;
      case 3:
        box(x-15,y-10,30,11,blue,ink,mint);
        for(let j=0;j<4;j++)box(x-14+j*7,y-12+j%2*3,7,7,i?sand:mist,edge,cream);break;
      case 4:
        box(x-9,y-18,18,19,wood,edge,sand);S.token(a,i?'paper':'book',x,y-12);r(x+4,y-14,6,2,gold);break;
      case 5:
        for(let u of [-12,10])r(x+u,y-27,3,27,edge);
        box(x-13,y-25,27,17,cream,edge,white);
        e(x-4,y-18,4,5,c);e(x+6,y-15,3,5,plum);break;
      case 6:
        for(let u of [-13,11]){r(x+u,y-21,2,21,ink);r(x+u-1,y-21,4,3,gold);}
        r(x-12,y-17,24,5,c);for(let j=0;j<4;j++)r(x-11+j*6,y-17,3,3,white);break;
      case 7:
        box(x-11,y-9,22,10,wood,edge,sand);e(x+1,y-12,10,5,orange);e(x-4,y-16,6,5,honey);
        for(let u of [-9,-2])f([[x+u,y-18],[x+u,y-24],[x+u+4,y-18]],orange);
        r(x-7,y-16,2,1,black);r(x-3,y-16,2,1,black);r(x+4,y-15,2,7,rust);r(x+8,y-14,2,5,rust);
        if(i)r(x-13,y-9,26,4,c);break;
      case 8:
        box(x-14,y-12,28,12,wood,edge,sand);S.token(a,'book',x-5,y-10);r(x+2,y-13,9,2,c);break;
      case 9:
        box(x-14,y-18,28,19,wood,edge,sand);r(x-12,y-12,24,2,edge);r(x-13,y-9,26,4,c);
        if(i)S.token(a,'cloth',x+6,y-9);break;
      case 10:
        S.awning(a,x-14,y-22,28,A.roofs[i]);box(x-11,y-7,22,8,sand,edge,pearl);S.token(a,'pie',x,y-5);break;
      case 11:
        for(let u of [-12,10])r(x+u,y-24,2,24,edge);
        A.pennants(a,x-12,y-25,x+10,y-25,true);
        e(x,y-14,8,8,gold);e(x,y-14,6,6,cream);
        line(x,y-14,x,y-20,ink);line(x,y-14,x+4,y-16,c);break;
    }
  }
  function empty(a,x,y,z,i,outline=false){
    const {r,box,e}=a;
    box(x-36,y-35,73,35,z[1],z[8],z[2]);
    r(x-33,y-31,67,26,z[0]);
    for(let j=0;j<17;j++){
      let u=x-31+A.noise(i,j)%59,v=y-28+A.noise(j,i)%23;
      r(u,v,4,1,z[2]);r(u+2,v-1,1,2,z[1]);if(j%7===3)e(u,v-2,2,2,z[9]);
    }
    for(let u of [-36,33])for(let v of [-38,-6])box(x+u,y+v,4,7,wood,edge,cream);
    A.plaque(a,x,y-7,G.ground(i));
  }
  function lawn(a,q,night=false){
    const {w,h,dx,dy,xy}=A,z=A.theme(q),{r,e,box}=a;
    A.grass(a,w,h,z);
    for(let j=0;j<6;j++)A.path(a,30+dx*j-12,41,24,385,z);
    for(let i=0;i<5;i++)A.path(a,16,34+i*dy,557,25,z);
    A.path(a,281,20,28,30,z);A.path(a,281,414,28,38,z);
    for(let i=0;i<5;i++){
      let y=34+i*dy;
      for(let j=0;j<=5;j++){
        const x=30+dx*j;
        for(let k of [0,1])r(x-12,y+24*k-2,24,5,z[6]);
      }
      if(i===0||i===4)r(281,y,28,25,z[6]);
    }
    for(let y of [31,460]){
      A.fence(a,2,y,260);A.fence(a,325,y,265);
      A.pennants(a,6,y-21,262,y-15,night);A.pennants(a,326,y-15,581,y-21,night);
      for(let i=0;i<6;i++){
        const m=i+(y===31?0:6),x=50+i*82+(i>=3?78:0);
        if(B.granted(m,q))monument(a,x,y+2,m,q.projects[m]);
        else A.flowers(a,x-14,y,28,m);
      }
    }
    for(let k=0;k<10;k++){
      const x=k%2?586:3,y=58+Math.floor(k/2)*89;
      if(k!==5)A.tree(a,x,y,z,k,true);
    }
    for(let j=0;j<4;j++){
      for(let i=0;i<5;i++){
        const u=xy(5*j+i),x=u.x,y=u.y,b=q.sites[5*j+i];
        if(b){
          box(x-37,y-33,74,35,z[7],z[8],z[6]);
          r(x-33,y-11,66,13,z[6]);
        }else empty(a,x,y,z,j*5+i);
      }
    }
    A.board(a,295,12,'OFFICE',teal);A.board(a,295,447,'STATION ROW',pine);
    A.board(a,564,219,'PIER',blue);
    for(let x of [265,325])for(let y of [34,459])A.lamp(a,x,y,night);
    if(night)r(0,0,w,h,'#29255e6c');
  }
  // Light, flags and people are separate from the ground. The walking
  // engine can put a person behind a roof or in front of it.
  function stamp(b,q,dark){
    const c=Object.assign(document.createElement('canvas'),{width:90,height:86});
    const a=FarmPlacesArt.kit(c);
    S.house(a,45,76,b,q,dark);
    if(dark){
      a.d.globalCompositeOperation='source-atop';
      if(a.d.canvas?.nodeType)a.r(0,0,90,86,'#2418504d');
      a.d.globalCompositeOperation='source-over';
      if(!b.closed){a.e(44,49,18,16,'#ffe88619');a.e(42,50,8,9,'#ffc55629');}
    }
    return c;
  }
  function build(q,dark=false){
    const c=Object.assign(document.createElement('canvas'),{width:A.w,height:A.h});
    const a=FarmPlacesArt.kit(c);
    lawn(a,q,dark);
    const stamps=q.sites.map((b,i)=>{
      if(!b)return;
      const {x,y}=A.xy(i);
      const image=stamp(b,q,dark);
      return {b,x,y,image};
    }).filter(Boolean);
    return {c,stamps};
  }
  function pulse(a,p,t,dark){
    const {x,y,b}=p;
    if(b.closed)return;
    if(b.type==='mill')S.wheel(a,x-22,y-17,17,A.roofs[b.color],(t%8)/8);
    if(b.type==='oven'||b.type==='tea'){
      for(let j=0;j<3;j++){
        let v=(t+j*6)%18;
        a.r(x+(b.type==='oven'?18:-14)+FarmSkyArt.pulse(t+3*j,2),y-(b.type==='oven'?58+(b.level===3?13:0):23)-v,2+j,3,'#fffceb99');
      }
    }
    if(b.type==='horse'){
      for(let j=0;j<8;j++)a.e(x-29+j*8,y-34,1,1,(j+t)%4?gold:white);
    }
    if(dark&&b.level>1)FarmSkyArt.sparkle(a,x+26,y-19,Math.floor(t/2),cream);
  }
  function animate(a,q,t,dark){
    const {r,e,line}=a;
    const weather=FarmLotTown.issue(q.day)[5];
    if(weather==='Snow'||weather==='Rain')for(let j=0;j<100;j++){
      const x=(A.noise(j,5)+t)%A.w,y=(A.noise(j,6)+t*(weather==='Rain'?5:1))%A.h;
      if(weather==='Rain')line(x,y,x+1,y+6,'#c4edf67f');
      else r(x,y,j%2+1,2,'#fffdebbe');
    }
    if(dark)for(let j=0;j<34;j++){
      const x=A.noise(63,j)%A.w,y=A.noise(64,j)%A.h;
      e(x,y+FarmSkyArt.pulse(t+j,2),1,1,j%3?gold:white);
    }
  }
  function render(a,q,t=0,dark=false,layout=build(q,dark)){
    a.d.drawImage(layout.c,0,0);
    for(let p of layout.stamps){
      a.d.drawImage(p.image,p.x-45,p.y-76);pulse(a,p,t,dark);
    }
    animate(a,q,t,dark);
  }
  return {monument,empty,lawn,stamp,build,pulse,animate,render};
})();
