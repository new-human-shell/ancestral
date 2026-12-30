/* Hoggard, after the rain. The route and the banks use the same tile data.
   Bake the grounds once, then paint only the current, leaves and new growth. */
'use strict';
window.FarmSixGardens=(()=>{
  const {noise}=FarmArt,{round,sin,cos}=Math;
  const ink='#1d203a',night='#23355c',navy='#324e81',sky='#5588ab',silver='#aec8ce',ice='#dbf9e8',
    cream='#ffedbb',gold='#ffbf5c',peach='#f49b72',brick='#ba5951',rose='#f07578',plum='#713e51',
    wood='#733e3c',oak='#b46946',honey='#e9a962',pine='#164447',jade='#22695c',leaf='#518d48',
    grass='#80b952',pear='#bbd65e',mint='#7cdeb1',bay='#216b87',lagoon='#2f96a6',foam='#95e7d3',
    shade='#27223f45';
  const layer=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
  const blocks=[[2,1,11,4],[19,1,12,4]];
  const courses=[[3,7,9,11],[21,7,9,11]];

  function crest({f,line,r},x,y){
    f([[x-10,y],[x+11,y],[x+11,y+19],[x,y+26],[x-10,y+19]],night);
    f([[x-8,y],[x+9,y],[x+9,y+17],[x,y+23],[x-8,y+17]],navy);
    line(x-6,y+5,x-1,y+17,cream,2);line(x-1,y+17,x+5,y+5,cream,2);
    for(const u of [x-7,x+4])r(u,y+5,5,2,cream);
    r(x-11,y,23,2,gold);
  }
  function windows({box,r,line},x,y,n){
    for(let i=0;i<n;i++){
      const u=x+i*18;
      box(u,y,17,26,night,ink,peach);
      r(u+2,y+2,13,20,sky);r(u+2,y+14,13,8,navy);
      line(u+3,y+10,u+10,y+3,silver,2);
      r(u+7,y+2,1,21,night);r(u+1,y+11,15,2,night);
      r(u+2,y+2,13,2,'#32407999');r(u-1,y+23,19,2,cream);
    }
  }
  function doors({r,box,line},x,y){
    box(x-22,y-40,44,40,night,ink,cream);
    for(const u of [x-20,x]){
      box(u,y-38,20,38,'#38768c',ink,silver);
      box(u+2,y-35,16,26,sky,night,ice);
      r(u+3,y-20,14,10,navy);
      line(u+3,y-25,u+11,y-33,silver,2);
      line(u+4,y-19,u+15,y-30,'#eafffd50');
      r(u+1,y-15,18,2,cream);r(u+2,y-4,16,2,night);
    }
    for(let j=0;j<3;j++){
      box(x-23-j*2,y-7+j*3,46+j*4,4,'#a07469',wood,cream);
    }
  }
  function bricks({box,r},x,w){
    box(x,24,w,55,'#91424b',ink,peach);
    for(let y=29;y<76;y+=5){
      for(let u=x+2+(y%2)*6;u<x+w-11;u+=12){
        const c=noise(u,y);
        r(u,y,11,4,[brick,'#c46c57','#a9504f',brick][c%4]);
        r(u+1,y,7,1,'#ffd48444');
      }
    }
    r(x+1,29,w-2,5,shade);r(x,73,w,6,wood);r(x,73,w,2,honey);
  }
  // The home side uses Hoggard blue. A flat net on the painted service
  // line leaves both halves playable, including the doubles alleys.
  function tennis(a,x,y,w,h){
    const {r,box,e,line}=a;
    box(x,y,w,h,jade,pine,mint);
    box(x+3,y+3,w-6,h-6,'#32867a',pine);
    const l=x+12,b=x+w-13,u=y+10,v=y+h-11,mid=x+w/2,m=y+h/2;
    r(l,u,b-l+1,v-u+1,'#b7644e');
    for(let j=0;j<4;j++)r(l,u+39*j,b-l+1,19,'#c87054');
    for(let i=0;i<300;i++){
      const q=noise(i,x);
      r(l+q%115,u+(q>>10&255)%154,2+i%3,1,i%4?'#f5a17165':'#82485480');
    }
    for(const k of [l,l+12,b-12,b])r(k,u,2,v-u,cream);
    for(const k of [u,v])r(l,k,b-l+2,2,cream);
    for(const k of [m-41,m+41])r(l+12,k,b-l-22,2,cream);
    for(const k of [u,v-5])r(mid,k,2,7,cream);
    r(mid,m-41,2,82,cream);
    for(let i=0;i<16;i++){
      const q=noise(x,i);
      const tx=mid-21+q%41,ty=m+(i%2===0?1:-1)*(42+q%30);
      r(tx,ty,2,2,'#7939476b');r(tx+4,ty+3,2,2,'#7939476b');
    }
    for(let u=l-4;u<=b+4;u++){
      const dip=round(3*sin((u-l)*Math.PI/(b-l)));
      r(u,m+dip-3,1,5,shade);r(u,m+dip-4,1,4,'#42264399');
      if(u%3===0)r(u,m+dip-4,1,3,night);
      r(u,m+dip-4,1,1,ice);
    }
    for(const u of [l-5,b+4]){
      e(u+2,m+1,4,2,shade);box(u-2,m-8,5,10,navy,ink,ice);
    }
    // A pair of rackets laid along the baseline.
    for(const [tx,ty,dir] of [[x+7,y+35,1],[x+w-8,y+h-36,-1]]){
      line(tx,ty,tx+dir*4,ty+14*dir,night,2);
      line(tx+dir*3,ty+10*dir,tx+dir*4,ty+14*dir,cream,2);
      e(tx,ty,5,7,night);e(tx,ty,4,6,silver);e(tx,ty,3,5,pine);
      for(let j=-2;j<=2;j+=2)r(tx+j,ty-3,1,7,'#a5efe284');
      for(let j=-3;j<=3;j+=2)r(tx-2,ty+j,5,1,'#a5efe284');
      e(tx,ty-11*dir,2,2,pear);r(tx-1,ty-11*dir-1,2,1,cream);
    }
  }
  function athletics(a,x,w){
    const {r,box,text,line}=a,c=x+w/2;
    bricks(a,x,w);
    for(const u of [x+24,x+w-56])windows(a,u,40,2);
    for(const u of [x+12,x+w-12])crest(a,u,37);
    doors(a,c,78);
    box(x-2,9,w+4,22,navy,ink,sky);
    for(let u=x+4;u<x+w;u+=9){
      line(u,11,u-5,29,night,2);line(u+2,11,u-3,29,sky);
    }
    box(x-3,27,w+6,5,sky,ink,ice);
    box(c-55,14,110,18,night,ink,gold);text(c,18,'HHS TENNIS',cream,2);
    box(c-26,33,52,8,navy,ink,silver);
    for(let u=c-25;u<c+22;u+=10)r(u,34,5,5,cream);
  }
  function stands(a,x,w){
    const {box,r,e,text,line}=a,c=x+w/2;
    box(x,20,w,56,navy,ink,silver);
    for(let j=0;j<6;j++){
      const y=24+j*9;
      box(x,y,w,6,'#7796ab',ink,silver);
      for(let u=x+3;u<x+w;u+=16)r(u,y+3,2,1,navy);
    }
    for(const u of [x+13,c-48,c+45,x+w-16]){
      box(u,15,4,62,silver,ink,cream);r(u+1,18,1,58,ice);
    }
    for(const u of [x+6,x+w-41])for(let v=0;v<3;v++){
      r(u,22+v*16,37,4,night);r(u+1,22+v*16,35,2,ice);
    }
    box(c-55,4,111,47,night,ink,silver);box(c-51,7,103,41,navy,ink,sky);
    for(const [u,label,n] of [[c-25,'VIKINGS','40'],[c+24,'GUEST','30']]){
      text(u,12,label,ice);box(u-19,20,39,22,ink,night,sky);text(u,24,n,gold,3);
    }
    e(c-45,14,2,2,pear);r(c,12,1,30,sky);
    for(const u of [x+10,x+w-35]){
      box(u,58,24,20,night,ink,silver);
      r(u+1,61,22,15,'#455f6f');
      for(let i=0;i<13;i++)e(u+4+noise(u,i)%16,60+noise(i,u)%7,2,2,i%2?pear:grass);
      for(let v=66;v<=74;v+=3)r(u,v,23,1,silver);
      for(let z=3;z<=22;z+=4)line(u+z,65,u+z,75,navy);
    }
    for(const u of [c-25,c,c+25])crest(a,u,53);
  }

  function pot({e,box,r,line},x,y,n){
    e(x+1,y,7,2,shade);
    box(x-4,y-7,9,8,brick,wood,peach);r(x-2,y-4,2,4,honey);
    box(x-5,y-8,11,4,oak,wood,peach);
    for(let j=-1;j<=1;j++){
      const v=y-12-noise(n,j)%8,u=x+j*4;
      line(x,y-9,u,v,pine);
      e(u,v+3,3,2,j===0?leaf:jade);r(u-1,v+2,2,1,pear);
      if(n%3){
        e(u,v,3,2,plum);e(u,v-1,2,2,[rose,cream,gold][(n+j+1)%3]);r(u,v,1,1,cream);
      }else{e(u,v,3,3,leaf);r(u-1,v-2,2,2,pear);}
    }
  }
  function glasshouse(a,x,w){
    const {box,line,r,f,e,text}=a,c=x+w/2;
    box(x,25,w,54,pine,ink,silver);
    for(let u=x+1;u<x+w-12;u+=16){
      r(u,28,15,44,bay);r(u+1,31,14,16,'#459a9a');
      line(u+2,41,u+12,31,'#b2eee063',2);
      for(let y=0;y<5;y++){
        const h=9+noise(u,y)%20;
        e(u+4+y*2,69-h,3,4,y%2?jade:leaf);
        r(u+4+y*2,69-h,1,h,pine);
      }
      pot(a,u+8,71,u);
      r(u,29,2,45,silver);r(u+2,30,1,42,ice);
    }
    for(const y of [33,50,71]){
      r(x+1,y,w-2,3,navy);r(x+1,y,w-2,2,silver);
    }
    const peak=[x+23,5],rim=[x+w-23,5];
    f([[x-1,31],peak,rim,[x+w+2,31]],ink);
    f([[x+3,29],[x+24,6],[x+w-24,6],[x+w-2,29]],'#478f9f');
    for(let k=0;k<10;k++){
      const u=x+24+13*k,v=x+2+17*k;
      f([[u,7],[u+12,7],[v+16,29],[v,29]],k%2?lagoon:'#3babac');
      f([[u+2,8],[u+9,8],[v+7,28],[v+2,28]],'#b6f8df66');
      line(u,7,v,28,pine,2);line(u,6,v,29,ice);
    }
    line(x+w-23,6,x+w-2,29,ice);
    for(const [u,v] of [[x+24,6],[x+13,17],[x,29]]){
      r(u,v,w-2*(u-x),3,pine);r(u,v,w-2*(u-x),1,ice);
    }
    // Open vent panes on brass arms.
    for(const u of [x+17,x+w-42]){
      line(u+18,23,u+24,14,night,2);line(u+5,23,u-1,15,night,2);
      f([[u-2,12],[u+28,12],[u+22,19],[u-5,19]],navy);
      line(u-2,12,u+28,12,cream,2);
    }
    for(const u of [x+26,x+w-25]){
      for(const k of [-1,1])line(u,30,u+k*5,48,cream);
      pot(a,u,55,u+1);
    }
    doors(a,c,78);
    box(c-35,25,70,13,pine,ink,ice);text(c,29,'GREENHOUSE',cream);
  }
  function nursery(a,x,w){
    const {r,e,box,line,f,text}=a;
    box(x,22,w,55,oak,ink,gold);
    for(let u=x+1;u<x+w-3;u+=7){r(u,23,1,50,wood);r(u+1,24,1,50,honey);}
    box(x+41,30,w-88,39,pine,wood,peach);
    for(let i=0;i<6;i++)pot(a,x+52+15*i,66,i);
    box(x+34,65,w-76,8,oak,wood,cream);
    // Corrugated metal roof and striped roll-out awning.
    box(x,13,w,15,sky,night,ice);
    for(let u=x+1;u<x+w-3;u+=5){r(u,14,2,12,navy);r(u+2,14,1,11,silver);}
    for(let j=0;j<16;j++){
      const u=x+j*12,k=j%2;
      r(u,21,12,15,k?brick:cream);r(u,23,12,2,k?rose:ice);
      e(u+6,35,6,4,k?plum:honey);e(u+6,34,6,3,k?brick:cream);
    }
    box(x+52,10,88,15,wood,ink,honey);text(x+96,15,'PLANT SALE  2005',cream);
    // Rain barrel, downpipe, shovel and fork.
    box(x+1,17,7,42,silver,ink,ice);
    box(x+7,49,29,29,jade,ink,mint);
    for(const v of [50,60,72])e(x+21,v,14,3,pine);
    e(x+21,49,14,4,silver);e(x+21,49,11,3,lagoon);r(x+13,48,9,1,ice);
    r(x+10,53,2,21,'#afedbb62');r(x+29,66,8,3,gold);
    for(const u of [x+157,x+175]){
      line(u,73,u+5,44,wood,3);line(u+1,69,u+6,44,honey);
      box(u+2,40,9,6,brick,ink,cream);
    }
    const u=x+158;
    f([[u-6,64],[u+6,66],[u+4,74],[u-1,78],[u-6,72]],night);
    f([[u-5,65],[u+5,67],[u+3,72],[u-1,77],[u-5,71]],silver);
    r(x+171,64,13,3,navy);
    for(let u=x+171;u<x+185;u+=4)r(u,66,2,10,silver);
  }
  function mail(a,x,w){
    const {r,box,text,line,e}=a;
    bricks(a,x,w);
    box(x-2,10,w+4,19,navy,ink,silver);r(x,14,w,10,night);
    box(x-2,24,w+4,5,honey,wood,cream);
    for(const u of [x+68,x+121])windows(a,u,35,3);
    doors(a,x+24,78);
    box(x-1,29,58,13,night,ink,cream);text(x+28,33,'MAIL ROOM',gold);
    box(x+47,54,10,16,silver,ink,ice);r(x+49,57,6,7,night);r(x+49,65,4,2,rose);
    // US-style blue collection box and a stack of undelivered cartons.
    box(x+105,50,25,25,navy,ink,sky);e(x+117,51,12,6,ink);e(x+117,51,11,5,sky);
    r(x+106,51,23,21,navy);box(x+106,52,23,6,ink,night,ice);
    box(x+111,60,13,9,cream,night);
    for(const d of [-1,1])line(x+117,65,x+117+d*5,61,brick);
    for(const u of [x+107,x+125])r(u,74,3,4,ink);
    for(const [u,v] of [[x+136,65],[x+153,65],[x+143,52]]){
      box(u,v,18,14,oak,wood,honey);r(u+7,v+1,4,12,honey);r(u+2,v+6,8,4,cream);
    }
    text(x+89,17,'HOGGARD HIGH SCHOOL',silver);
  }
  function office(a,x,w){
    const {r,e,line,f,box,text}=a,c=x+w/2;
    bricks(a,x,w);
    for(const u of [x+5,x+w-59])windows(a,u,38,3);
    for(const u of [x+7,x+w-42])a.flowers(u,71,9);
    box(x-1,14,w+2,13,'#794855',ink,brick);box(x-2,20,w+4,8,honey,wood,cream);
    for(let u=x+2;u<x+w-2;u+=6)r(u,23,4,3,cream);
    doors(a,c,78);
    for(const u of [c-34,c+25]){
      box(u,24,10,54,honey,wood,cream);r(u+2,26,4,49,cream);
      for(const y of [31,72])box(u-2,y,14,6,'#d88f58',wood,cream);
    }
    for(const [pad,y,col] of [[43,0,night],[40,3,cream],[30,8,brick]]){
      f([[c-pad,25],[c,y],[c+pad,25]],col);
    }
    box(c-42,24,85,14,navy,ink,cream);text(c,29,'MAIN OFFICE',cream);
    e(c,15,9,9,night);e(c,15,7,7,cream);
    line(c,15,c,10,navy);line(c,15,c+4,17,navy);r(c,14,2,2,brick);
  }

  function paving({r,e},level,tx,ty){
    const x=tx*16,y=ty*16,n=noise(tx,ty);
    if(level===1&&!(tx>=15&&tx<=17||ty===7||ty===20)){
      r(x,y,16,16,Math.floor(tx/3)%2?'#7db154':'#83b756');
      for(let j=0;j<4;j++){
        const h=noise(n,j),u=x+h%12,v=y+(h>>>10)%14;
        r(u,v,3,1,'#609d49');r(u+2,v-1,1,1,leaf);r(u+3,v,2,1,pear);
        if(h%29===0){r(u,v,3,2,cream);r(u+1,v+1,1,1,peach);}
      }
    }else if(level===1||level===2&&(ty===7||ty===17||tx===16)){
      r(x,y,16,16,'#ad725c');
      for(let j=0;j<2;j++){
        const v=y+j*8,offset=j*8;
        r(x,v,16,7,['#da8c6b','#c47e61','#d28764'][(n+j)%3]);r(x,v,16,1,'#efa273');
        r(x+offset,v,1,7,'#a86851');
      }
    }else{
      const court=level===0;
      r(x,y,16,16,court?'#ac8170':'#ab7767');
      r(x,y,15,15,(court?['#d3ae86','#d5ac84','#d8ae89']:['#e6bf92','#dbb48b','#e6bf92'])[n%3]);
      r(x,y,15,1,court?'#ecc695':'#f4d49d');r(x,y,1,15,'#ffdfa94c');
      r(x+2+n%8,y+2+(n>>>6)%11,n%5+1,1,'#90615b44');
      if(n%9===0){
        e(x+8,y+8,6,2,'#68698748');r(x+4,y+7,5,1,'#ffefd488');r(x+10,y+8,3,1,'#ffefd488');
      }
    }
  }
  function hedge({r,e},x,y,w,h,pink){
    const colors=pink?[plum,'#a54f61','#de7376','#f79983',cream]:[pine,'#246454','#41854d','#71a64d',pear];
    r(x,y,w,h,colors[0]);
    for(let v=y+4;v<y+h;v+=8)for(let u=x+4;u<x+w;u+=8){
      const n=noise(u,v),b=v+n%4-2;
      e(u,b,6,7,colors[0]);e(u-1,b-2,5,6,colors[1]);e(u-1,b-3,5,4,colors[2+n%2]);
      r(u-3,b-6,3,1,colors[4]);r(u-4,b-5,2,1,colors[3]);
      r(u+1,b-3,3,2,colors[3]);r(u+3,b-4,1,1,colors[4]);
      if(n%8===0){e(u+1,b,2,1,rose);r(u,b-1,2,1,cream);}
    }
  }
  function flowerbed(a,x,y,w,h){
    const {box,r,e}=a;
    box(x,y,w,h,wood,ink,honey);
    r(x+2,y+h-5,w-4,4,oak);r(x+2,y+h-5,w-4,1,peach);
    for(let u=x+7;u<x+w;u+=12)for(let v=y+5;v<y+h;v+=12){
      const n=noise(u,v);
      e(u,v,5,5,pine);e(u-1,v-3,6,4,jade);e(u+2,v-2,4,3,leaf);
      for(let j=-1;j<=1;j++){
        const px=u+j*3,py=v-3-noise(u+j,v)%6;
        r(px,py,1,6,pine);e(px,py,2,2,[rose,gold,cream,'#c296d6'][n%4]);
        r(px-1,py-1,2,1,cream);
      }
    }
  }
  // Bird netting on the seedling trays and runner beans on split cane.
  function sprouts({box,r,e,line},x,y,w){
    box(x,y,w,31,wood,ink,honey);
    for(let i=0;i<3;i++){
      const v=y+i*10;
      r(x+2,v+2,w-4,8,'#593739');r(x+2,v+3,w-4,1,oak);
      for(let u=x+7;u<x+w;u+=8){
        const z=v+5+noise(u,v)%3;
        r(u,z,1,4,jade);e(u-2,z,2,1,grass);e(u+2,z-1,2,1,pear);
      }
    }
    for(let u=x;u<x+w-4;u+=8){
      line(u,y+10,u+5,y+28,'#baf5cc55');
      line(u,y+28,u+5,y+10,'#baf5cc55');
    }
    for(const v of [y+10,y+28])r(x,v,w,2,honey);
    for(let u=x+4;u<x+w;u+=22){
      box(u,y+1,3,15,oak,wood,cream);box(u-1,y+1,12,7,cream,wood,ice);
      r(u+2,y+4,5,1,oak);
    }
  }
  function trellis({r,e,line,box},x,y,h){
    box(x,y,16,h,wood,ink,honey);r(x+2,y+1,12,h-5,plum);
    for(const u of [x+3,x+12]){r(u,y-4,2,h+2,honey);r(u,y-4,1,h+1,cream);}
    for(let v=y;v<y+h-6;v+=8){
      line(x+3,v,x+12,v+6,oak,2);line(x+3,v+6,x+12,v,honey);
      const u=x+7+round(3*sin(v*.35));
      line(u,v-4,x+8,v+7,jade,2);e(u-1,v+3,5,3,jade);
      e(u+1,v,4,3,leaf);r(u-1,v-2,3,1,pear);
      if(noise(u,v)%2){e(u,v+3,2,2,rose);r(u,v+2,1,1,cream);}
    }
  }
  function barricade({r,e,line,box,text},x,y,w){
    for(const u of [x+8,x+w-10]){
      e(u+1,y+27,7,3,shade);r(u-5,y+23,11,4,plum);
      for(let j=0;j<4;j++)r(u-1-j,y+12+3*j,j*2+2,3,j===1?cream:brick);
    }
    for(const u of [x+20,x+w-24]){
      line(u-5,y+28,u+3,y+8,night,3);line(u+6,y+28,u+2,y+8,sky,3);
      e(u+2,y+4,4,4,plum);e(u+2,y+4,3,3,gold);r(u,y+2,2,1,cream);
    }
    for(const v of [y+8,y+19]){
      box(x+15,v,w-30,8,cream,wood,ice);
      for(let u=x+16;u<x+w-22;u+=12)for(let k=0;k<5;k++)r(u+k,v+5-k,6,2,brick);
    }
    box(x+28,y+2,w-56,16,night,ink,gold);
    text(x+w/2,y+5,'HIGH',cream);text(x+w/2,y+11,'WATER',gold);
  }
  function bench(a,x,y,w,label){
    const {r,box,sign}=a;
    r(x+3,y+6,w-1,12,shade);
    for(let u=x+4;u<x+w-1;u+=w-10)box(u,y-3,4,19,navy,ink,silver);
    for(const v of [y-3,y+2,y+8,y+12])box(x,v,w,5,oak,wood,honey);
    if(w>60){
      box(x+7,y,16,10,navy,ink,sky);box(x+10,y-4,10,6,navy,ink,silver);
      r(x+13,y,5,9,cream);
    }
    if(label)sign(x+w-29,y-7,label,navy);
    else{
      for(const [j,c] of [[0,cream],[1,sky],[2,ice]])box(x+w-23,y+7-j*3,18,5,c,night);
    }
  }
  function fence({r,line,box},x,y,h){
    r(x+4,y,10,h,shade);
    r(x+1,y,12,h-2,'#42567082');
    for(let v=y;v<y+h-9;v+=6){
      line(x+2,v,x+11,v+9,sky);line(x+11,v,x+2,v+9,silver);
    }
    for(const u of [x+1,x+12]){r(u,y,2,h,night);r(u,y,1,h,silver);}
    for(let v=y+7;v<y+h;v+=16){
      box(x,v-5,15,4,navy,ink,silver);
      box(x+6,v-9,4,15,sky,night,ice);
    }
  }
  function bikes({r,e,line,box},x,y,w,h){
    const v=y+h-6;
    box(x,v-14,w,5,sky,night,ice);
    for(let u=x+4;u<x+w;u+=12)box(u,v-14,4,20,navy,night,silver);
    for(let u=x+5;u<x+w-24;u+=30){
      const color=u%4===1?brick:navy;
      for(const z of [u+3,u+21]){
        e(z,v-2,7,7,ink);e(z,v-2,5,5,silver);e(z,v-2,4,4,'#696477');r(z-1,v-3,3,3,cream);
        line(z,v-2,u+16,v-12,color,2);
      }
      line(u+13,v-1,u+17,v-15,night,2);line(u+3,v-2,u+13,v-2,color,2);
      box(u+14,v-18,8,4,navy,ink,silver);box(u+3,v-14,9,4,wood,ink,peach);
    }
  }
  function barrier(a,level,x,y,w,h){
    const {r,e,box}=a;
    if(!level&&w<=32){
      fence(a,x,y,h);
      if(w===32)hedge(a,x+16,y,16,h,false);
    }else if(!level){
      const label=y>200?(x<200?'COURT 1':'COURT 2'):(x<200?'HOME':'GUEST');
      bench(a,x+2,y,w-4,label);
    }else if(level===1){
      if(w===16&&h>=48&&y>215)trellis(a,x,y,h);
      else if(w>=80&&h===32&&x<200)sprouts(a,x,y,w);
      else flowerbed(a,x,y,w,h);
    }else if(w>=80&&h===32){
      barricade(a,x,y,w);
    }else if(w>=80&&y<7*16){
      bikes(a,x,y,w,h);
    }else if(w>64&&y>=19*16){
      bench(a,x+2,y,w-4,x<200?'VIKINGS':'');
    }else if(w===32&&h>=48){
      box(x,y,w,h,wood,plum,honey);
      hedge(a,x+1,y+1,w-2,15,true);
      for(const [u,v,c] of [[x+3,y+22,oak],[x+5,y+18,honey],[x+8,y+15,navy]])
        box(u,v,w-2*(u-x),y+h-v-2,c,night,cream);
      crest(a,x+16,y+9);
    }else{
      hedge(a,x,y,w,h,false);
      for(let u=x+6;u<x+w-4;u+=24){
        e(u,y+5,4,3,plum);e(u-1,y+3,4,3,rose);r(u-3,y+1,4,2,cream);
      }
    }
  }
  // Merge adjacent barrier cells so a bench or bike rack always covers
  // the exact span that stops the player. Leave a passage at every break.
  function fixtures(a,level,rows){
    const available=rows.map((row,y)=>Array.from(row,(tile,x)=>
      tile==='#'&&x>0&&y>0&&x<32&&y<22&&!blocks.some(([l,t,w,h])=>x>=l&&x<l+w&&y>=t&&y<t+h)));
    for(let y=1;y<22;y++)for(let x=1;x<32;x++){
      if(!available[y][x])continue;
      let width=1,height=1;
      while(available[y][x+width])width++;
      while(available[y+height].slice(x,x+width).every(Boolean))height++;
      for(let v=y;v<y+height;v++)available[v].fill(false,x,x+width);
      barrier(a,level,x*16,y*16,width*16,height*16);
    }
  }

  const water=cell=>!!cell&&/[~=a-f]/.test(cell);
  function channel({r,e,line},rows,x,y){
    const l=x*16,t=y*16,n=noise(x,y);
    r(l,t,16,16,lagoon);
    for(let j=0;j<5;j++){
      const a=noise(n,j),u=l+a%11,v=t+(a>>>6)%15;
      r(u,v,4+a%4,1,j%2?'#31a7ad':'#28889b');r(u+2,v+1,2,1,'#33909f');
    }
    // Uneven lips of sod project into the stream. The far bank has a
    // visible cut face while the near bank hides the last row of ripples.
    for(const dir of [-1,1]){
      if(!water(rows[y][x+dir])){
        for(let j=0;j<16;j++){
          const k=1+noise(x,(t+j)>>2)%2,u=dir<0?l:l+16;
          r(u-(dir>0?k+4:0),t+j,k+4,1,bay);
          r(u-(dir>0?k+2:0),t+j,k+2,1,pine);
          r(u-(dir>0?k:0),t+j,k,1,leaf);
          if(j%4===0)r(u-(dir>0?k:-k+1),t+j,1,1,pear);
        }
        if(n%3===0){
          const u=l+(dir<0?2:13);
          for(let j=-1;j<=1;j++){
            line(u,t+11,u+j*3,t+6,leaf);
            r(u+j*3,t+4+(j===0?-2:0),1,4,pear);
          }
          r(u,t+1,2,4,wood);r(u,t+1,1,1,gold);
        }
      }
    }
    if(!water(rows[y-1][x])){
      r(l,t,16,6,bay);r(l,t,16,4,pine);r(l,t,16,2,leaf);
      for(let j=0;j<16;j+=3)r(l+j,t+1,2,1+noise(n,j)%4,j%2?jade:leaf);
    }
    if(!water(rows[y+1][x])){
      r(l,t+12,16,4,bay);r(l,t+14,16,2,pine);r(l,t+15,16,1,grass);
      for(let j=0;j<15;j+=4)r(l+j,t+11+noise(n,j)%3,3,1,foam);
    }
    if(n%11===0&&rows[y][x]==='~'){
      e(l+9,t+10,5,3,bay);e(l+8,t+8,5,3,jade);e(l+7,t+7,4,2,grass);
      r(l+4,t+7,2,1,lagoon);
      if(n%2){e(l+8,t+6,2,2,rose);r(l+7,t+4,2,2,cream);}
    }
  }
  function vines(vertical,fixed=false){
    const sprite=layer(16,16),{r,e}=FarmPlacesArt.kit(sprite);
    const rect=(u,v,w,h,c)=>vertical?r(v,u,h,w,c):r(u,v,w,h,c);
    const oval=(u,v,w,h,c)=>vertical?e(v,u,h,w,c):e(u,v,w,h,c);
    rect(0,1,16,15,pine);rect(0,2,16,12,fixed?wood:jade);
    if(fixed){
      for(let u=0;u<16;u+=4){
        rect(u,1,3,13,oak);rect(u,1,1,13,honey);
        for(const j of [3,12])rect(u+1,j,1,1,ink);
      }
      for(const j of [0,13])rect(0,j,16,2,cream);
    }else{
      // Two curling tendrils wind along a broad path of overlapping leaves.
      for(let u=0;u<16;u++){
        const wave=round(1.5*sin(u*Math.PI/8));
        rect(u,2+wave,1,2,grass);rect(u,12-wave,1,2,mint);
      }
      for(const u of [4,12]){
        oval(u,8,5,6,pine);oval(u,7,5,5,leaf);oval(u,6,4,4,grass);
        rect(u-3,6,8,1,pear);
        for(let j=0;j<3;j++){
          rect(u+j,5-j,1,1,pear);rect(u+j,7+j,1,1,pear);
        }
      }
      oval(4,13,2,2,rose);rect(3,12,2,1,cream);
    }
    return sprite;
  }
  function build(level,rows){
    const ground=layer(528,368),a=FarmPlacesArt.kit(ground);
    const {d,r,e}=a,sparkles=[],patches=[],bridges=[];
    const beds=[vines(false),vines(true)];
    const [driftX,driftY]=[[16,14],[13,13],[16,9]][level];
    for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++)paving(a,level,x,y);
    if(level===0)for(const rect of courses)tennis(a,...rect.map(v=>v*16));
    for(let y=1;y<22;y++)for(let x=1;x<32;x++){
      const tile=rows[y][x],u=x*16,v=y*16;
      if(water(tile)){
        channel(a,rows,x,y);
        const n=noise(x,y);
        if(n%3===0)sparkles.push([u+6+n%5,v+6+(n>>>8)%6,tile]);
        if(tile!=='~'){
          const vertical=rows[y-1][x]===tile||rows[y+1][x]===tile;
          if(tile==='=')d.drawImage(vines(vertical,true),u,v);
          else bridges.push([u,v,tile,beds[+vertical]]);
        }
      }else if(/[A-F]/.test(tile)){
        e(u+8,v+10,8,6,wood);e(u+8,v+8,8,6,gold);
        e(u+8,v+8,7,5,plum);e(u+8,v+9,6,4,oak);
        for(const j of [3,7,11]){r(u+j,v+7,2,4,wood);r(u+j,v+6,2,1,honey);}
        patches.push([u+8,v+8,tile]);
      }
    }
    hedge(a,0,0,528,16,false);
    for(const u of [0,512])hedge(a,u,16,16,336,false);
    for(let u=0;u<528;u+=48)hedge(a,u,352,48,16,(u/48+level)%4===1);
    const sites=[[athletics,stands],[glasshouse,nursery],[mail,office]][level];
    blocks.forEach(([x,,w],i)=>sites[i](a,x*16,w*16));
    fixtures(a,level,rows);
    // Light ripples and a few dogwood petals share the direction of the
    // spring breeze. The two banks stop moving under a completed span.
    return (ctx,t,grown,active)=>{
      ctx.drawImage(ground,0,0);
      const {rect:r,ellipse:e}=FarmArt.brush(ctx);
      for(const [x,y,tile] of sparkles){
        if(tile==='='||grown.has(tile))continue;
        const phase=t*3+x+y;
        const u=x+round(sin(phase)*2);
        r(u-3,y,4,1,'#62d4c5');r(u+1,y+2,3,1,'#72dfd5');
        if(cos(phase)>.81){r(u,y-1,1,3,ice);r(u-1,y,3,1,ice);}
      }
      // A lost ball, a dogwood blossom and a folded note circle in the eddies.
      if(rows[driftY][driftX]==='~'){
        const x=driftX*16+8+round(6*sin(t*.57)),y=driftY*16+7+round(2*cos(t*1.8));
        const width=round(5+2*cos(t*3));
        r(x-width,y+2,3,1,foam);r(x+width,y,4,1,foam);e(x,y+1,5,1,bay);
        if(level===0){
          e(x,y-2,3,3,jade);e(x,y-3,3,3,pear);r(x-2,y-4,2,1,cream);
        }else if(level===1){
          for(let j=0;j<4;j++)e(x+round(2*sin(t+j*1.57)),y-1+round(2*cos(t+j*1.57)),2,1,rose);
          r(x-1,y-2,3,2,cream);
        }else{
          for(let j=0;j<4;j++){r(x+j-7,y+j-3,15-2*j,1,cream);r(x+j-2,y+j-3,4,1,honey);}
          r(x-2,y-4,6,1,silver);r(x,y-5,3,1,ice);
        }
      }
      for(const [x,y,tile,image] of bridges){
        if(grown.has(tile))ctx.drawImage(image,x,y);
        else if(active===tile.toUpperCase()){
          const k=round(1.5*sin(t*5+x+y));
          r(x+5,y+8,7,1,foam);r(x+7,y+6+k,3,2,cream);
        }
      }
      for(const [x,y,tile] of patches){
        if(grown.has(tile.toLowerCase())){
          r(x-1,y-5,2,7,pine);e(x-3,y-3,3,2,leaf);e(x+2,y-6,3,2,jade);
          r(x+1,y-7,4,1,pear);r(x-5,y-4,3,1,pear);
        }else if(tile===active){
          for(const i of [-1,1])r(x+i*7,y-3+round(2*sin(t*5)),2,3,cream);
        }
      }
      for(let j=0;j<26;j++){
        const x=(noise(48,j)%528+t*11+sin(t+j)*4)%528;
        const y=(noise(j,50)%368+t*6+cos(t*2+j)*2)%368;
        r(x,y,cos(t*4+j)>0?3:1,1,cream);r(x+1,y+1,1,1,peach);
      }
    };
  }
  return {build};
})();
