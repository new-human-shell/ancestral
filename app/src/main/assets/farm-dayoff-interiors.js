/* An extra key in the friend's pocket. Each threshold opens on a room
   that belongs to the person who showed you the way in. */
'use strict';
window.FarmDayOffInteriors=(()=>{
  const A=FarmDayOffPaint,V=FarmDayOffViews,S=FarmDayOffStreet;
  const {w,h,W,H,wave,pi,fit,rnd,mod}=A;
  const {ink,black,navy,denim,blue,lake,sea,cyan,sky,iris,mist,ice,cream,white,lemon,sun,honey,rust,orange,red,
    coral,rose,pink,shell,violet,blush,bark,wood,clay,sand,beige,pine,deep,teal,grass,green,bud,lime}=A.C;
  const colors={debbie:green,breezy:teal,erin:rose,sakura:grass,avery:red,leda:blue,isha:violet};
  function windowView(a,x,y,u,v,c=teal){
    const {r,box}=a;
    box(x,y,u,v,c,ink,cream);box(x+5,y+4,u-10,v-10,sky,pine,ice);
    A.clip(a,x+6,y+6,u-12,v-12,()=>{
      A.cloud(a,x+16,y+20,18,ice);A.tree(a,x+u*.8,y+v+12,1,bud,true);A.hedge(a,x+3,y+v,u-6);
    });
    r(x+u*.5-2,y,4,v,pine);r(x,y+v*.5,u,3,pine);r(x-4,y+v-3,u+8,4,sand);
  }
  function fan(a,x,y,n){
    const {r,e,line}=a;
    r(x-2,0,4,y,ink);
    for(let j=0;j<4;j++){
      const t=n*.12+j*pi/2,u=x+28*Math.cos(t),v=y+10*Math.sin(t);
      line(x,y,u,v,ink,5);line(x,y-1,u,v-1,beige,4);
    }
    e(x,y,5,4,honey);
  }
  function pot(a,x,y,c,how=0){
    a.e(x,y-6,8,8,c);
    a.r(x-5,y-16,10,6,c);a.e(x,y-16,6+how,2,cream);a.e(x,y-16,4+how,1,bark);
    a.r(x-5,y-12,3,4,cream);a.r(x-4,y-2,8,2,wood);
  }
  function tomato(a,x,y,n,z=1){
    A.scale(a,x,y,z,()=>{
      const {e,r}=a;
      r(-10,-14,20,14,clay);r(-11,-15,22,4,sand);r(-8,-11,16,2,bark);
      const t=wave(n*.13);
      a.line(0,-13,t,-40,deep,2);
      for(let j=0;j<4;j++){
        const u=j%2?-6:6;
        e(u+t,-20-j*5,8,5,j%2?green:teal);e(u+t,-22-j*5,5,3,j%2?bud:grass);
      }
      e(-7+t,-24,6,6,red);e(-8+t,-25,5,5,coral);r(-11+t,-28,3,2,white);r(-10+t,-31,6,2,deep);
    });
  }
  function tea(a,x,y){
    const {r,e,box}=a;
    e(x+10,y-11,8,6,ink);e(x+10,y-11,6,4,sand);
    e(x,y-8,11,8,teal);e(x,y-10,9,6,ice);e(x,y-14,10,3,cream);e(x,y-15,7,2,wood);
    e(x,y-2,17,3,teal);r(x-8,y-10,3,4,cyan);
  }
  function roomFloor(a,k){
    const {r,box,e,line}=a;
    switch(k){
    case 'debbie':
      V.boards(a);V.grassFloor(a,52,167,396,76);
      r(68,176,363,2,white);r(68,232,363,2,white);
      for(const x of [76,131,188,320,369,421])A.chair(a,x,262,blue);
      for(let j=0;j<6;j++)e(135+44*j,213+wave(j*5,3),5,5,j===3?white:ink);
      break;
    case 'breezy':
      V.tiles(a);
      V.rug(a,142,167,206,75,teal);
      for(let i=0;i<11;i++){
        const x=109+27*i;e(x,255,10,4,denim);pot(a,x,254,[clay,iris,blue][i%3],i%4);
      }
      break;
    case 'erin':
      V.boards(a,sand,wood);
      for(let j=0;j<8;j++)for(const d of [-1,1]){
        const x=113+j*39,y=196+wave(j*2,16);
        e(x+d*7,y-d*4,4,6,white);e(x+d*7,y+5-d*4,3,3,white);
      }
      for(const x of [112,380]){line(x-9,231,x+9,248,white,3);line(x-9,248,x+9,231,white,3);}
      break;
    case 'sakura':
      V.grassFloor(a,0,97,W,H-97);
      for(let j=0;j<19;j++){
        const x=10+j*27,y=199+wave(j*.62,15);
        e(x,y,17,9,sand);e(x,y-2,16,8,beige);
      }
      for(const x of [0,321]){A.hedge(a,x,113,179);A.hedge(a,x,306,179);}
      box(150,235,197,24,wood,bark,sand);tea(a,219,248);tea(a,278,248);
      break;
    case 'avery':
      V.boards(a,sand,wood);r(0,160,W,26,'#fff9af80');
      for(let j=0;j<6;j++)box(114+j*44,217,35,40,j%2?clay:wood,bark,sand);
      for(let i=0;i<10;i++)tomato(a,144+23*i,248,0,.8+(i%3)*.13);
      break;
    case 'leda':
      V.tiles(a);V.rug(a,138,161,223,79,blue);
      for(const x of [143,360]){A.chair(a,x-9,226,teal);A.chair(a,x+10,226,sun);}
      box(227,206,50,21,ink,black,cream);r(229,204,22,20,cream);r(252,204,22,20,ice);
      for(let i=0;i<4;i++){r(232,207+i*4,17,1,navy);r(255,207+i*4,16,1,navy);}
      break;
    case 'isha':
      V.tiles(a);V.rug(a,144,158,208,87,violet);
      for(let j=0;j<5;j++){
        const x=160+j*43;
        A.chair(a,x,212,[blue,orange,coral][j%3]);
      }
      for(const y of [158,245])for(let x=100;x<408;x+=21)e(x,y,4,3,y===158?rose:teal);
      break;
    }
  }
  function background(a,k,n){
    const {r,e,box,line,f,text}=a,c=colors[k]||teal;
    r(0,0,W,103,c);
    for(let i=0;i<41;i++)r(i*13,0,2,101,'#44274232');
    box(0,94,W,9,bark,ink,sand);
    if(k==='debbie'){
      for(let i=0;i<5;i++){
        const x=i*100+14;windowView(a,x,12,70,47,teal);
        box(x-1,68,77,27,wood,bark,sand);
        for(let j=0;j<4;j++){e(x+10+j*18,80,6,11,ink);e(x+10+j*18,78,5,8,mist);r(x+7+j*18,81,6,3,blue);}
      }
      fan(a,239,30,n);A.bunt(a,0,0,W,2,25,14);
    }else if(k==='breezy'){
      for(let i=0;i<2;i++){
        const x=i*342+6;
        for(let j=0;j<3;j++){
          for(let q=0;q<6;q++)pot(a,x+17+23*q,27+j*30,[honey,coral,sand][(j+q)%3],q%3);
          box(x,26+j*30,145,7,wood,bark,sand);
        }
      }
      windowView(a,176,8,147,58);
      box(178,68,143,30,ice,denim,cream);box(183,68,133,15,lake,navy,white);
      for(const x of [210,290]){
        r(x,56,4,17,denim);r(x-1,54,16,4,sky);r(x+12,54,5,7,navy);
        e(x+14,62+(n+x)%16,1,2,white);
      }
    }else if(k==='erin'){
      for(let i=0;i<5;i++){
        const x=9+100*i;
        if(i===2){
          box(x,10,80,89,wood,ink,cream);
          box(x+7,16,66,70,bark,ink,sand);
          e(x+64,57,4,4,sun);r(x+13,23,32,4,cream);
        }else{
          box(x,12,81,82,mist,pine,ice);
          line(x+5,57,x+54,17,cream,4);line(x+11,64,x+67,17,white,2);
          box(x,69,80,4,clay,wood);
          if(i%2===0)S.pigeon(a,x+22,86,n);
        }
      }
      A.bunt(a,0,0,W,0,28);
    }else if(k==='sakura'){
      A.skybox(a,88,W,n*.15);
      for(let i=0;i<8;i++)A.tree(a,i*70,94,1.4,green,i%2);
      A.house(a,169,98,153,58,sand,true);V.striped(a,162,54,169,9,teal);A.hedge(a,0,106,W);
      for(let j=0;j<8;j++){
        const x=j*66+13;
        r(x,63,3,31,ice);e(x+2,60,5,7,denim);e(x+1,59,4,6,sky);
        if(j===n%35)A.sparkle(a,x,56,4,lemon);
      }
    }else if(k==='avery'){
      A.skybox(a,91,W,n*.14);
      for(let j=0;j<5;j++)A.house(a,j*105,90,102,51+rnd(j,6)%20,[clay,beige,shell][j%3],true);
      for(let j=0;j<3;j++)box(0,65+13*j,W,14,beige,bark,sand);
      for(let j=0;j<12;j++)tomato(a,20+41*j,74+(j%3)*12,n+j,1+(j%3)*.18);
    }else if(k==='leda'){
      windowView(a,23,5,190,58,denim);windowView(a,287,5,190,58,denim);
      A.water(a,0,65,500,37,n,true);
      for(let i=0;i<36;i++)e(i*14,82+wave(.1*n+i),7,3,i%2?coral:cream);
      for(let j=0;j<4;j++)r(218,65+11*j,64,4,ice);
    }else if(k==='isha'){
      for(let i=0;i<6;i++){
        const x=i*84+2;
        box(x,15,76,83,ice,navy,white);box(x+6,20,64,13,blue,ink,mist);
        for(let j=0;j<3;j++)e(x+51+j*7,26,2,2,j===n%3?sun:ice);
        e(x+38,65,28,28,denim);e(x+38,65,25,25,navy);
        for(let j=0;j<3;j++){
          e(x+38+wave(n*.21+j*2,13),65+wave(n*.21+j*2+pi/2,13),9,8,[pink,cream,sky][j]);
        }
        line(x+20,58,x+33,45,'#fff7d1b0',2);
      }
      A.bunt(a,0,0,W,1,28,8);
    }
  }
  function accents(a,k,n,state,sprites){
    const {r,e,box,line}=a;
    const i=state.old?.i||0,after=state.old?.after,completed=!!after;
    if(k==='sakura'||k==='avery'){
      for(let j=0;j<13;j++)e(mod(43*j+n,500),111+mod(23*j+Math.floor(n*.52),191),2,1,j%3?shell:white);
    }else if(k==='erin'){
      for(let j=0;j<3;j++)r(205,106+j*7,90,2,'#ffe4a852');
    }else if(k==='leda'){
      e(173,132,18,5,blue);e(171,131+wave(.14*n),15,4,sky);
    }
    if(!completed)return;
    const x=333,y=249;
    sprites.push({y,draw:()=>{
      box(x-23,y-17,46,18,teal,ink,cream);box(x-25,y-22,50,7,wood,bark,sand);
      if(k==='avery')tomato(a,x,y-21,n,.78);
      else if(k==='breezy'||k==='sakura')tea(a,x,y-21);
      else if(k==='debbie')A.chair(a,x,y-22,blue);
      else if(k==='leda')box(x-11,y-34,22,12,cream,bark,white);
      else V.prop(a,k,x,y-20,n,.7);
      A.sparkle(a,x+14,y-39+wave(n*.23),2,lemon);
    }});
  }
  function postcard(a,k,n){
    a.r(0,0,w,h,colors[k]||grass);
    A.scale(a,0,0,.5,()=>background(a,k,n));
    V.rug(a,22,90,190,42,colors[k]||teal);
  }
  return {floor:roomFloor,background,accents,postcard,windowView,tomato,pot,tea};
})();
