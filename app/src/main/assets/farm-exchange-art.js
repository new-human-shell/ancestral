/* Paper, rain, brass and a silver print. Every negative is drawn from
   the scene and the direction the player chose to face. */
'use strict';
window.FarmExchangeArt=(()=>{
  const kit=c=>FarmPlacesArt.kit(c),noise=FarmArt.noise;
  const ink='#181b33',black='#101326',slate='#334465',marine='#235473',denim='#517da1',
    teal='#238787',mint='#87e2c0',sky='#89c7d3',mist='#b9dfe1',cream='#fff0c4',gold='#ffd471',
    amber='#ec9744',red='#c7443d',rose='#f8826b',plum='#693445',oak='#9d5241',copper='#ce7852',
    paper='#fff8e3',aubergine='#432441';
  function makeCanvas(w,h){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  function light(a,x,y,c=gold){
    for(const m of [11,7,4])a.e(x,y,m,m,c+(m===4?'53':'27'));
    a.r(x-1,y-3,3,7,cream);a.r(x-3,y,7,1,c);
  }
  function sheet(a,x,y,w=22,h=20){
    a.box(x,y,w,h,cream,oak,paper);
    for(let i=4;i<h-3;i+=3)a.r(x+4,y+i,w-8-i%4,1,i===4?ink:denim);
  }
  function cup(a,x,y,c=red){
    a.f([[x-6,y-14],[x+6,y-14],[x+4,y],[x-4,y]],c);
    a.box(x-7,y-15,14,4,cream,ink,paper);a.r(x-5,y-7,10,4,cream);a.r(x-3,y-11,1,9,'#ffffff88');
  }
  function skyline(a,w,y,night=false){
    const {r}=a;
    for(let k=0;k<3;k++)for(let x=-2;x<w;x+=14+k*3){
      const ht=13+noise(x,k)%22+(2-k)*6;
      r(x,y-ht,15+3*k,ht,(night?['#53628b','#2a3a66','#152344']:['#ab88a4','#655476','#324561'])[k]);
      if(noise(x,2)%5===0){r(x+3,y-ht-6,9,6,slate);r(x+6,y-ht-15,1,10,ink);}
      for(let j=4;j<ht-1;j+=5)for(let i=2;i<10+k*3;i+=5){
        if(noise(x+i,j)%3)r(x+i,y-ht+j,2,2,noise(j,x+i)%4===0?cream:night?gold:'#ebae92');
      }
    }
  }
  function waterside(a,w,h,n){
    const {r,e}=a,y=Math.round(h*.62);
    a.fade(0,y,['#534b85','#926493','#e18c88','#fdb17c','#ffc785']);
    e(Math.round(w*.65),y-30,13,13,cream);skyline(a,w,y);
    a.fade(y,h,[marine,denim,teal]);r(0,y,w,2,amber);
    for(let j=0;j<w/2;j++)r(noise(j,3)%w,y+noise(j,6)%(h-y),3+noise(j,9)%7,1,j%2?sky:'#edb7a2');
    for(let j=0;j<14;j++)r(w*.65+7*Math.sin(n/5+j)-j,y+2*j+1,5+j,1,j%2?cream:gold);
    for(let i=0;i<3;i++){
      const x=w*.18+i*12-3*Math.sin(n/6),v=10+Math.sin(n/4+i)*4;
      a.line(x-3,v-1,x,v+1,ink);a.line(x+3,v-1,x,v+1,ink);
    }
  }
  function ferry(a,n){
    waterside(a,a.w,a.h,n);
    const {r,w,h}=a;
    for(let j=0;j<64;j++)r((j*29+n*2)%w,h-19+noise(j,17)%9,7+j%8,1,j%2?mist:cream);
    for(const x of [9,w-21])a.box(x,h-13,9,13,slate,ink,mist);
    a.box(0,h-12,w,5,copper,ink,gold);r(0,h-6,w,1,slate);
  }
  function cityBlock(a,x,y,w,h,c){
    const {box,r}=a;
    box(x,y,w,h,c,ink,cream);
    for(let j=0;j<Math.floor(h/18);j++){
      r(x+2,y+18*j+2,w-3,2,'#12102466');
      for(let i=0;i<Math.floor((w-8)/14);i++){
        const u=x+6+i*14,v=y+18*j+6;
        box(u,v,9,11,noise(u,v)%3===0?gold:denim);
        r(u+3,v+1,1,9,slate);r(u-2,v+10,13,2,slate);
      }
    }
    r(x-2,y-4,w+4,5,ink);
  }
  function colonnade(a,x,y){
    const {box,r,f}=a;
    box(x-72,y-78,144,78,ink);
    for(let i=0;i<5;i++){
      box(x-61+i*25,y-66,22,54,marine,ink,mist);
      for(let j=0;j<4;j++)r(x-55+i*25,y-55+10*j,15,1,gold);
    }
    for(let i=0;i<6;i++){
      const u=x-62+25*i;
      box(u-6,y-75,12,70,'#e8c6a8',plum,cream);
      r(u-3,y-70,2,60,paper);r(u+2,y-70,2,65,'#ab847e');
      for(const v of [y-74,y-16])box(u-9,v,18,7,cream,plum,paper);
    }
    for(let i=0;i<4;i++)box(x-69-i*3,y-12+4*i,138+i*6,5,'#b79288',plum,cream);
    f([[x-82,y-75],[x,y-112],[x+82,y-75]],plum);
    f([[x-77,y-76],[x,y-109],[x+77,y-76]],cream);
    f([[x-64,y-79],[x,y-105],[x+64,y-79]],'#b2908b');
    for(let i=-3;i<=3;i++){
      const u=x+i*12,v=y-93+Math.abs(i)*4;
      a.e(u,v,3,3,cream);r(u-3,v+2,7,y-v-81,cream);
    }
    box(x-78,y-78,156,11,cream,plum,paper);
    a.text(x,y-75,'NEW YORK STOCK EXCHANGE',ink);
    box(x-19,y-64,38,38,ink);
    for(let i=0;i<9;i++)r(x-17,y-62+i*4,34,4,i%2?cream:red);
    r(x-17,y-62,17,17,deep);
    for(let j=0;j<4;j++)for(let i=0;i<4;i++)r(x-15+i*4,y-60+j*4,1,1,paper);
  }
  const deep='#243360';
  function cartArt(a,x,y){
    const {r,e,line,box}=a;
    line(x,y-68,x,y-9,ink,3);
    for(let i=0;i<8;i++){
      const u=x-48+12*i,c=i%2?'#d35949':gold;
      a.f([[u,y-49],[x,y-75],[u+13,y-49]],c);e(u+6,y-49,6,4,c);
    }
    e(x,y-75,3,3,amber);
    box(x-34,y-21,68,20,denim,ink,mist);box(x-36,y-24,72,7,slate,ink,cream);
    box(x-28,y-43,18,21,sky);r(x-26,y-41,4,15,paper);r(x-30,y-43,22,3,ink);
    for(let i=0;i<3;i++)cup(a,x+6+9*i,y-23);
    for(const i of [-23,23]){e(x+i,y,6,6,ink);e(x+i,y,3,3,mist);}
    a.text(x,y-13,'COFFEE',cream);
  }
  function cart(a,n){
    a.r(0,0,162,60,slate);cityBlock(a,0,-17,167,66,marine);
    a.r(0,42,162,20,denim);cartArt(a,73,60);
    sheet(a,100,46,32,14);
    for(let i=0;i<4;i++)a.r(51+i*2+2*Math.sin(n/3+i),14-(i*3+n)%12,1,3,'#ffffffaa');
  }
  function cab(a,x,y){
    const {box,r,e}=a;
    e(x,y,58,6,'#1e203b88');
    a.f([[x-46,y-18],[x-27,y-37],[x+19,y-37],[x+34,y-20]],ink);
    a.f([[x-43,y-18],[x-26,y-35],[x+18,y-35],[x+31,y-20]],gold);
    a.f([[x-38,y-20],[x-24,y-33],[x+16,y-33],[x+26,y-20]],marine);
    r(x-9,y-34,4,15,gold);
    box(x-56,y-22,111,18,amber,ink,gold);
    for(let j=0;j<27;j++)r(x-54+j*4,y-18+j%2*2,4,2,ink);
    for(const u of [-34,31]){e(x+u,y-4,9,9,ink);e(x+u,y-4,5,5,mist);}
    box(x-17,y-44,24,9,cream);a.text(x-5,y-42,'TAXI',ink);
    r(x+49,y-18,5,7,cream);light(a,x+53,y-15);
  }
  function street(a){
    const {w,h,r,box}=a;
    a.fade(0,125,[deep,denim,rose,amber]);skyline(a,w,86,true);
    for(const [x,v,dx,c] of [[-4,-7,103,plum],[91,12,130,oak],[420,0,115,deep],[538,29,115,plum],[650,6,93,deep],[743,16,110,plum],[853,-7,176,deep]]){
      cityBlock(a,x,v,dx,126-v,c);
    }
    r(0,119,w,h-119,slate);
    for(let i=0;i<4;i++){
      const y=122+i*25;
      r(0,y,w,2,ink);
      for(let j=-1;j*46<w;j++)box(j*46+i%2*23,y+1,46,27,'#736b88',slate,'#b8a7a6');
    }
    r(0,224,w,4,cream);r(0,229,w,29,ink);
    for(let i=0;i*31<w;i++)r(7+i*31,251,16,3,gold);
    for(let i=0;i<240;i++){
      const x=noise(i,1)%w,y=138+noise(i,11)%84;
      r(x,y,2+noise(i,3)%11,1,i%3?'#c4e9fe66':'#48415eaa');
    }
    colonnade(a,314,123);
    for(const x of [111,233,395,529,649,844]){
      box(x-3,58,6,67,marine,ink);box(x-6,112,12,14,marine);
      box(x-7,47,14,18,amber);box(x-9,42,18,7,ink);light(a,x,55);
    }
    // At the two lamps bracketing the exchange entrance.
    a.sign(226,65,'WALL ST',teal);
    a.sign(404,65,'BROAD ST',teal);
    a.sign(819,56,'WALL ST',teal);
    a.sign(748,h-28,'JUNCTION',teal);
    a.sign(925,h-28,'UPTOWN',teal);
    a.text(696,h-24,'EXCHANGE',cream);
    a.text(800,h-24,'GAMESTOP',cream);
    a.f([[825,h-22],[817,h-27],[817,h-17]],gold);
    a.f([[671,h-22],[679,h-27],[679,h-17]],gold);
    a.text(565,h-24,'GAMESTOP',cream);
    a.f([[591,h-22],[583,h-27],[583,h-17]],gold);
  }
  function ticker(a,x,y,w){
    const {r,box}=a;
    box(x,y,w,15,black,ink,slate);
    for(let i=0;i<w-14;i+=16){
      for(let j=0;j<3;j++)r(x+3+i+j*4,y+3+noise(i,j)%3,2,6,i%3?mint:rose);
    }
  }
  function monitor(a,x,y,i){
    const {r,box,line}=a;
    box(x-3,y-5,7,19,ink);box(x-17,y-28,34,29,black,ink,denim);
    let v=y-8;
    for(let j=0;j<13;j++){
      const u=x-14+j*2,q=Math.max(y-20,Math.min(y-3,v+noise(j+8,i+7)%7-3));
      line(u,v,u+2,q,i%2?rose:mint);v=q;
    }
    r(x-14,y-25,21,1,gold);r(x-14,y-23,7,1,sky);
  }
  function floors(a,k){
    const {w,h,r,e,box}=a;
    if(k==='balcony'){
      a.fade(0,145,[slate,marine,teal,denim]);
      for(let i=0;i<3;i++){
        const u=i*126;
        cityBlock(a,u,7,126,61,deep);
        for(let j=0;j<8;j++){
          const x=u+5+j*15,y=94+noise(i,j)%27;
          r(x-3,y-6,7,12,ink);e(x,y-9,4,4,j%2?copper:gold);e(x,y-11,4,2,ink);
        }
      }
      ticker(a,0,44,w);
      for(let j=0;j<w;j+=14)box(j,89,6,44,oak,ink,amber);
      box(0,88,w,8,oak,ink,gold);a.plank(0,128,w,h-128,[plum,oak,copper]);
      a.rug(10,142,w-20,43,[plum,red,gold]);return;
    }
    if(k==='floor'){
      a.room(deep,slate,0,99);
      for(let j=0;j<6;j++){
        const x=12+j*69;
        box(x,11,52,81,marine,ink,cream);ticker(a,x+3,23,45);
        for(let l=0;l<5;l++)for(let i=0;i<8;i++)r(x+5+i*5,47+7*l,3,4,noise(j+l,i)%3?mint:rose);
      }
      r(8,99,w-16,h-106,slate);
      for(let j=0;j<21;j++)r(10+j*20,100,1,148,denim);
      for(let j=0;j<8;j++)r(8,100+j*20,w-16,1,denim);
      e(w/2,166,91,42,ink);e(w/2,166,88,39,honey);e(w/2,166,85,36,deep);
      for(let i=0;i<18;i++){
        const u=w/2+74*Math.cos(i*.35),v=166+30*Math.sin(i*.35);
        r(u,v,4,1,amber);
      }
      ticker(a,5,5,w-10);return;
    }
    if(k==='darkroom'){
      a.room('#703451','#94364a',0,99);a.plank(9,99,w-18,h-108,['#381c35','#6d2f47','#954159']);
      for(let i=0;i<5;i++){
        const x=35+67*i;r(x,5,1,24,ink);box(x-8,26,17,5,ink);
        e(x,34,5,6,rose);light(a,x,37,red);
      }
      a.rug(33,141,w-65,34,[ink,plum,rose]);return;
    }
    a.fade(0,109,[ink,deep,slate,denim]);skyline(a,w,86,true);
    for(let j=0;j<8;j++){
      const x=j*55;
      r(x,0,6,102,ink);r(x,4,1,92,sky);
      a.f([[x+5,0],[x+28,0],[x+54,82],[x+39,82]],'#8ccadb15');
    }
    box(0,83,w,20,slate,ink,mist);
    a.plank(0,102,w,h-102,[ink,'#43405e','#594d69']);
    a.rug(15,140,w-30,40,[slate,marine,sky]);
  }
  const honey='#ebb669';
  function pier(a){
    waterside(a,a.w,142,1);
    a.plank(0,124,a.w,134,[plum,oak,copper]);
    for(let x=3;x<a.w;x+=37){
      a.box(x,100,7,30,slate,ink,mist);a.box(x-2,97,12,6,slate);
    }
    for(let y of [101,119])a.box(0,y,a.w,5,denim,ink,mist);
    for(let x=0;x<a.w;x+=17)a.r(x,136,8,2,gold);
  }
  function stairs(a,x,y,label){
    for(let j=0;j<6;j++)a.box(x-19-j*2,y-48+j*8,38+j*4,9,denim,ink,mist);
    a.sign(x,y-56,label,marine);
  }
  function camera(a,x,y){
    for(let i=-1;i<=1;i++)a.line(x,y-37,x+i*17,y,ink,3);
    a.box(x-17,y-55,34,23,slate,ink,sky);a.box(x-7,y-61,13,7,mist);
    for(const [v,c] of [[10,ink],[8,denim],[6,black]])a.e(x,y-43,v,v,c);
    a.r(x-2,y-47,4,2,paper);a.r(x+11,y-51,4,3,red);
  }
  function shop(a,x,y,label,c){
    const {box,r}=a;
    box(x-42,y-64,84,64,c);box(x-18,y-51,36,51,ink);
    for(let j=0;j<2;j++){
      box(x-15+j*15,y-44,15,33,marine,ink,mist);r(x-3+j*4,y-21,2,10,amber);
    }
    for(let j=0;j<12;j++){
      r(x-48+j*8,y-53,8,12,j%2?cream:c);a.e(x-44+j*8,y-41,4,4,j%2?cream:c);
    }
    a.sign(x,y-68,label,plum);
  }
  function still(a,id,x,y){
    const {box,r,e,table,line,sign}=a;
    switch(id){
      case 'cart':cartArt(a,x,y);break;
      case 'gamestop':FarmGameStop.front(a,x,y,true);break;
      case 'bull':FarmGameStop.bull(a,x,y);break;
      case 'fearless':FarmGameStop.girl(a,x,y);break;
      case 'news':
        box(x-37,y-61,74,61,teal);box(x-32,y-55,64,34,ink);
        for(let j=0;j<4;j++)sheet(a,x-29+j*15,y-43,15,26);
        box(x-40,y-22,80,11,marine,ink,mist);sign(x,y-68,'NEWS',red);break;
      case 'taxi':cab(a,x,y);break;
      case 'steam':
        box(x-32,y-21,64,20,ink,slate,sky);for(let j=0;j<13;j++)r(x-30+j*5,y-18,1,14,denim);break;
      case 'darkroom':shop(a,x,y,'PHOTO',red);break;
      case 'ferry':stairs(a,x,y,'WHITEHALL');break;
      case 'result':
        box(x-53,y-69,106,68,cream,ink,paper);
        for(let j=0;j<4;j++){
          const u=x-44+17*j;
          r(u,y-46,14,j%2?20:11,marine);r(u,y-47,14,2,teal);
        }
        r(x-47,y-48,80,1,ink);a.text(x-16,y-54,'NIGHT AND DAY',ink);
        box(x+26,y-42,20,31,gold,oak);for(let i=0;i<6;i++)r(x+30,y-39+4*i,11,1,oak);
        r(x-28,y-5,15,2,red);break;
      case 'terminal':case 'archive':case 'ticker':
        table(x,y,86);
        for(let j=-1;j<2;j++)monitor(a,x+j*29,y-35+Math.abs(j)*3,j+2);
        for(let j=0;j<8;j++)r(x-14+4*j,y-21,3,2,cream);
        cup(a,x+31,y-20);break;
      case 'street':
        box(x-31,y-87,62,88,slate,ink,sky);box(x-23,y-71,46,72,marine);
        box(x-18,y-65,36,30,ink);r(x+12,y-27,5,6,gold);sign(x,y-81,'EAST',teal);break;
      case 'next':case 'invitation':case 'letter':case 'visitor':case 'box':case 'stand':
        table(x,y,67);
        for(let j=0;j<4;j++)sheet(a,x-21+j*7,y-42+j*2,22,18);
        if(id==='box')a.crate(x-17,y-46,'CUPS');
        else if(id==='visitor')sign(x,y-52,'PASSES',teal);
        else if(id==='next')sign(x,y-52,'ORDERS',rose);
        else cup(a,x+24,y-20);break;
      case 'tickets':
        box(x-49,y-50,98,49,marine,ink,mist);box(x-43,y-38,86,31,slate);
        sign(x,y-59,'PAPER EXCHANGE',teal);
        for(const i of [-1,1])for(let j=0;j<5;j++)box(x+20*i-13+j*3,y-36+j*2,19,18,i===-1?sky:rose);
        break;
      case 'balcony':stairs(a,x,y,'BELL');break;
      case 'lift':stairs(a,x,y,'PHOTO');break;
      case 'camera':camera(a,x,y);break;
      case 'ring':
        box(x-42,y-62,84,63,plum,ink,amber);box(x-37,y-57,74,52,oak,ink,gold);
        FarmPlacesArt.bell(a,x,y-9);sign(x,y-67,'NYSE',marine);break;
      case 'strip':case 'prints':case 'line':
        for(let u of [-32,29])box(x+u,y-57,5,57,slate);
        line(x-35,y-52,x+35,y-52,ink,2);
        for(let i=0;i<3;i++){
          const u=x-28+i*19;
          box(u,y-51,18,26,cream,plum,paper);box(u+2,y-49,14,18,slate);
          e(u+9,y-42,4,4,copper);r(u+5,y-37,8,5,ink);r(u+6,y-55,4,7,amber);
        }break;
      case 'rail':
        for(const i of [-28,24])box(x+i,y-26,6,26,plum);
        box(x-34,y-28,68,9,amber,ink,gold);break;
      case 'bath':
        table(x,y,91);box(x-36,y-39,72,18,ink,rose);box(x-32,y-34,64,11,plum);
        r(x-23,y-33,42,7,cream);r(x+17,y-76,6,37,ink);box(x-23,y-72,46,20,aubergine,ink,red);
        box(x-11,y-56,22,10,ink);a.f([[x-9,y-46],[x+9,y-46],[x+28,y-25],[x-28,y-25]],'#ff836474');break;
      case 'dock':stairs(a,x,y,'WHITEHALL');break;
      case 'ihop':shop(a,x,y,'IHOP',marine);break;
      case 'seat':
        if(window.FarmMaterials?.prop('bench',x,y,{block:'seat',target:'seat',w:86,h:39,label:'Ferry bench'})===false)break;
        for(const i of [-34,28])box(x+i,y-32,8,32,ink);
        box(x-39,y-39,78,18,oak,plum,gold);box(x-43,y-18,86,10,copper,plum,amber);break;
      case 'wake':
        box(x-4,y-34,9,33,marine);box(x-16,y-46,32,17,slate,ink,mist);
        for(const i of [-8,8]){e(x+i,y-35,7,7,ink);e(x+i,y-36,4,4,sky);}break;
    }
  }
  function make(place,w,h,objects,read,away){
    const layer=makeCanvas(w,h),a=kit(layer);
    if(place==='street')street(a);else if(place==='ferry')pier(a);else floors(a,place);
    for(const [key,,x,y] of objects)still(a,key,x,y);
    const center=place==='street'?325:w/2;
    a.sign(center,h-(place==='street'?28:19),({office:'IHOP',street:'WEST',balcony:'FLOOR'})[place]||'STREET',place==='darkroom'?plum:teal);
    const edges=({office:['DESK','EAST'],street:['COFFEE','PHOTO'],floor:['PASSES','BELL'],ferry:['PEN','IHOP']})[place];
    if(edges){
      for(const i of [0,1]){
        const dir=i?1:-1,x=center+dir*56,y=234;
        a.text(x,y,edges[i],cream);
        a.f([[x+dir*17,y-2],[x+dir*24,y+2],[x+dir*17,y+7]],gold);
      }
    }
    const moving=!matchMedia('(prefers-reduced-motion: reduce)').matches;
    return (d,p,t,time=FarmDay.time())=>{
      d.drawImage(layer,0,0);
      const n=moving?t:0,{rect:r,ellipse:e}=p;
      // FarmClimate paints the whole Manhattan street. The office window
      // is on the other coast and needs its own, much smaller overlay.
      if(place==='street'){
        for(const [x,y] of [[49,97],[536,199]])for(let j=0;j<8;j++){
          const u=(n*6+j*3)%25;
          e(x+6*Math.sin(n+j),y-u,2+Math.floor(u/5),3,'#f8e4e431');
        }
        for(let j=0;j<17;j++){
          const u=2+Math.sin(j+4*n);
          r(252+j*8,170+u*4,7,1,'#ffe9bc69');
        }
      }else if(place==='office'){
        if(FarmClimate.local(FarmClimate.cityId('exchange-office'),time).kind==='rain'){
          for(let j=0;j<45;j++){
            const x=((noise(j,5)%w)-n*11%w+w)%w,y=(noise(j,3)+n*59)%77;
            if(x<=300&&x%55>5)r(x,y,1,3+j%4,'#e6f6ff62');
          }
        }
        if(read().note){
          r(210,96,23,12,paper);r(214,100,15,2,denim);r(216,104,10,1,ink);
        }
      }
      if(place==='floor'||place==='balcony'){
        for(let j=0;j<27;j++){
          const x=12+(13*j+n*8)%(w-26);
          r(x,place==='floor'?12:51,6,2,j%3?mint:rose);
        }
        if(place==='balcony'&&away().rang){
          for(let j=0;j<4;j++){
            const x=104+j*50,y=51+7*Math.sin(n+j),c=(j+Math.floor(n))%2?gold:cream;
            r(x-2,y,5,1,c);r(x,y-2,1,5,c);
          }
        }
      }
      if(place==='darkroom'&&read().print){r(268,95,52,2,cream);r(170,87,10,5,plum);}
      if(place==='ferry'){
        for(let j=0;j<50;j++){
          const x=(noise(j,11)+n*20)%w;
          if((x>92&&x<176)||(x>280&&x<338))r(x,89+noise(j,6)%10,j%4+4,1,mist);
        }
      }
    };
  }
  function bell(a,n,rang){
    const {r,box,w,h}=a;
    a.fade(0,h,[ink,deep,marine,teal]);ticker(a,0,4,w);
    for(let i=0;i<11;i++){
      const x=2+15*i,y=38+noise(i,3)%23;
      r(x+1,y+4,10,21,ink);a.e(x+6,y,6,6,i%3?cream:amber);a.e(x+6,y-4,6,3,plum);
    }
    box(40,18,85,65,plum,ink,amber);
    box(45,29,75,49,oak,ink,gold);a.text(82,22,'THE OPEN',cream);
    FarmPlacesArt.bell(a,82+(rang?Math.sin(n)*4*Math.exp(-n/7):0),71);
    if(rang)for(let j=0;j<3;j++)light(a,16+65*j,9+Math.sin(n+j)*5);
  }
  const heads=new Map();
  function body(a,x,y,look,face,scale=1){
    if(!heads.has(look)){
      const isJason=look==='jason',sex=look===7||look===4?'Female':'Male';
      const style=isJason?{...AvatarMaker.namedPreset('jason','Male'),shirtColor:'#314973',facial:8}:
        AvatarMaker.preset(look,sex,ageStage({age:36}));
      heads.set(look,FarmSprites.create(style,0,36,false));
    }
    const sprite=heads.get(look).frame(face,0);
    a.d.drawImage(sprite,x-12*scale,y-32*scale,24*scale,32*scale);
  }
  function photo(a,p){
    const {r,w,h,box,e}=a;
    a.fade(0,h,[slate,deep,denim,marine]);
    for(let i=0;i<5;i++){
      const x=3+i*32;
      box(x,0,26,57,marine,ink,sky);
      for(let j=0;j<8;j++){
        r(x+2,5+j*6,21,1,denim);
        for(let l=0;l<3;l++)r(x+4+l*6,3+j*6,3,1,noise(l+i,j)%2?mint:rose);
      }
    }
    ticker(a,0,11,w);
    for(let j=0;j<5;j++)r(2+j*34,0,4,71,cream);
    a.sign(79,2,'NEW YORK',ink);
    for(const [i,who] of [7,5,'jason',4,12].entries()){
      const x=7+35*i+(i===2?0:(2-i)*3),y=91+Math.floor(Math.sin(i*17)*3);
      const side=i<2?'right':'left',look=p.when===2?side:'down';
      body(a,x,y,who,i===2?['left','down','right'][p.pose]:look,2);
    }
    box(0,70,w,22,oak,ink,gold);box(5,80,150,10,plum,ink,amber);
    if(p.when===1){
      a.line(107,61,92,69,ink,5);a.line(107,61,92,69,cream,3);e(93,71,4,3,cream);
      for(const [x,y] of [[25,27],[144,19],[52,9]])light(a,x,y,paper);
    }else if(p.when===0){
      a.line(68,59,63,69,ink,6);a.line(69,59,63,68,slate,4);e(63,68,3,3,cream);
    }
    box(55,64,48,28,marine,ink,mist);a.text(78,77,'NYSE',paper,2);
    if(!p.hood){
      a.f([[0,0],[20,0],[64,h],[39,h]],'#ffefbb39');
      a.f([[9,0],[12,0],[54,h],[51,h]],'#fffeca68');
    }
    for(let j=0;j<340;j++)r(noise(41,j)%w,noise(42,j)%h,1,1,j%2?'#391e2c22':'#fffed620');
  }
  function expose(a,p,blur,time){
    const c=makeCanvas(160,92),k=kit(c);
    photo(k,p);
    const step=1+blur*2;
    const b=k.d.getImageData(0,0,160,92).data;
    for(let y=0;y<92;y+=step)for(let x=0;x<160;x+=step){
      const i=(y*160+x)*4,v=(b[i]*.3+b[i+1]*.59+b[i+2]*.11)-time*49;
      a.r(x,y,step,step,'rgb('+(v*1.16+14)+','+v*.63+','+v*.41+')');
    }
  }
  function negatives(a,pose,hood){
    a.r(0,0,a.w,a.h,ink);
    const el=makeCanvas(160,92);
    for(let i=0;i<3;i++){
      photo(kit(el),{pose,when:i,hood});
      a.d.save();a.d.filter='invert(100%) sepia(48%)';
      a.d.drawImage(el,5+55*i,8,52,30);a.d.restore();
      for(let j=0;j<6;j++)for(const y of [2,41])a.r(6+i*55+j*9,y,5,4,cream);
    }
  }
  function news(a,p){
    a.plank(0,0,a.w,a.h,[plum,oak,copper]);
    sheet(a,13,4,115,81);a.r(15,6,110,16,cream);a.text(70,9,'THE PAPER',ink,2);
    const el=makeCanvas(160,92);
    if(p)photo(kit(el),p);else bell(kit(el),0,false);
    a.d.drawImage(el,22,24,62,36);
    cup(a,130,63);
  }
  return {make,bell,news,cart,ferry,photo,negatives,expose};
})();
