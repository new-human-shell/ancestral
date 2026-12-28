/* The view out of Number Zero. The whole neighborhood fits along one
   ordinary road. The pavement, hall and roof all have different footfall. */
'use strict';
window.FarmDayOffViews=(()=>{
  const D=FarmDayOffData,A=FarmDayOffPaint,S=FarmDayOffStreet;
  const {w,h,W,H,wave,pi,fit,rnd,mod}=A;
  const {ink,black,navy,denim,blue,lake,sea,cyan,sky,iris,mist,ice,cream,white,lemon,sun,honey,rust,orange,red,
    coral,rose,pink,shell,violet,blush,bark,wood,clay,sand,beige,pine,deep,teal,grass,green,bud,lime}=A.C;
  const awnings=[coral,teal,iris,honey],chalk=[cream,sun,cyan,pink];
  function striped(a,x,y,u,v,c=coral){
    const {r,e,box}=a;
    box(x,y,u,v,c,bark,white);
    for(let j=0;j<Math.floor((u-2)/8);j++){
      r(x+2+j*8,y+1,8,v-1,j%2?c:cream);
      e(x+6+j*8,y+v,4,3,j%2?c:cream);
    }
  }
  function rail(a,x,y,u){
    const {r,box}=a;
    for(let i=0;i<u;i+=17)box(x+i,y-24,4,24,teal,ink,sun);
    box(x-2,y-27,u+5,6,teal,ink,lemon);
    r(x-2,y-12,u+5,2,pine);
  }
  function grassFloor(a,x,y,u,v,n=1){
    const {r,e}=a;
    r(x,y,u,v,grass);
    for(let j=0;j<u;j+=32)r(x+j,y,Math.min(u-j,16),v,'#a0d95742');
    for(let j=0;j<u*v/120;j++){
      const X=x+rnd(j,27,n)%u,Y=y+rnd(j,28,n)%v;
      r(X,Y,3,1,j%4===0?bud:deep);r(X+2,Y-2,1,2,j%4===0?green:teal);
      if(j%27===0)e(X+1,Y-3,2,2,j%3?white:lemon);
    }
  }
  function roadFloor(a,x,y,u,v){
    const {r}=a;
    r(x,y,u,v,denim);
    for(let j=0;j<u*v/51;j++)r(x+rnd(j,33)%u,y+rnd(j,29)%v,2,1,j%3?navy:blue);
    for(let i=0;i<u;i+=42){
      r(x+i,y+4,29,2,cream);r(x+i,y+v-6,29,2,cream);
    }
  }
  function pavement(a,c=beige){
    const {box,r}=a;
    r(0,91,W,H-91,bark);
    for(let j=0;j<12;j++)for(let i=-1;i<16;i++){
      const x=i*34+(j%2)*17,y=92+j*21;
      box(x,y,35,22,c,sand,cream);
      if((j+i)%4===0)r(x+14,y+9,6,1,'#78402752');
    }
  }
  function boards(a,color=clay,dark=wood){
    const {r,box}=a;
    for(let i=0;i<22;i++)for(let j=0;j<5;j++){
      const x=24*i,y=24+j*74+(i%2)*28;
      box(x,y,25,75,color,dark,sand);r(x+3,y+4,2,2,bark);r(x+19,y+68,2,2,bark);
      r(x+6+i%6,y+9,2,35,'#ffe6aa25');
    }
  }
  function tiles(a){
    const {r,box}=a;
    r(0,80,W,H-80,denim);
    for(let i=0;i<30;i++)for(let j=0;j<15;j++){
      box(i*17,90+17*j,18,18,(i+j)%2?mist:ice,lake,cream);
      if((i+j*13)%14===0)r(4+i*17,95+j*17,6,2,white);
    }
  }
  function rug(a,x,y,u,v,c=red){
    const {r,box}=a;
    box(x,y,u,v,c,bark,cream);
    for(let i=2;i<u-5;i+=10){r(x+i,y+2,5,v-4,'#ffdfad60');r(x+i,y-3,3,3,cream);r(x+i,y+v,3,3,cream);}
    for(let j=2;j<v-5;j+=10)r(x+2,y+j,u-4,5,'#ffe6aa4b');
  }
  function floor(a,k){
    const {r,e,line,box}=a;
    r(0,0,W,H,navy);
    if(k==='garden'||k==='fields'){
      grassFloor(a,0,91,W,H-91);
      if(k==='fields'){
        for(let j=0;j<4;j++){
          const x=54+j*100;
          r(x,112,2,182,ice);r(x+95,112,2,182,ice);
          for(const y of [112,292])r(x,y,96,2,ice);
          r(x+38,201,18,2,ice);
        }
        for(let i=0;i<6;i++){e(116+i*3,263+wave(i*7,7),4,4,ink);e(115+i*3,262+wave(i*7,7),1,1,mist);}
        e(314,155,3,3,white);
      }else{
        for(const y of [260,135])rug(a,180,y-14,143,42,y>200?rose:teal);
        for(let i=0;i<5;i++)A.chair(a,138+i*55,214,i%2?blue:orange);
        rail(a,2,319,195);rail(a,304,319,193);
        for(const x of [3,W-15])for(let y=91;y<H;y+=21){
          if(Math.abs(y-205)<33)continue;
          e(x,y,14,15,deep);e(x-2,y-4,12,12,green);e(x-4,y-5,4,4,y%2?lemon:pink);
        }
        r(0,319,W,5,pine);r(0,321,W,2,sun);
      }
    }else if(k==='hall'){
      boards(a);
      for(const x of [41,145,350,454])r(x,110,2,184,ice);
      for(const y of [111,293])r(42,y,413,2,white);
      r(0,160,W,2,coral);r(0,244,W,2,coral);r(250,110,2,184,cream);
      e(250,201,56,38,cream);e(250,201,54,36,wood);
      for(let i=0;i<4;i++)A.chair(a,183+i*34,126,teal);
      for(const x of [0,462])for(let j=0;j<8;j++)r(x,109+j*26,37,7,'#ffdfad49');
    }else if(k==='cut'){
      boards(a,sand,wood);
      for(let i=0;i<13;i++){
        const x=i*41;
        box(x,105,8,14,bark,ink,clay);box(x,302,8,14,bark,ink,clay);
      }
      for(const i of [108,305]){
        for(let j=0;j<12;j++){
          if(j===5||j===6)continue;
          line(j*41+4,i,j*41+23,i+8,cream,2);line(j*41+23,i+8,(j+1)*41+4,i,cream,2);
        }
      }
      for(let i=0;i<12;i++)r(i*47,159,23,3,cream);
      for(const x of [103,355]){e(x,214,21,9,wood);e(x,214,16,6,orange);e(x,214,12,4,sand);}
    }else if(k==='lido'){
      tiles(a);for(const j of [128,165,241,282])r(0,j,W,3,blue);
      for(const i of [147,350])rug(a,i-24,188,50,33,i===147?teal:coral);
      e(250,207,34,19,denim);e(250,206,30,17,pink);e(250,205,20,10,sky);e(250,206,17,8,ice);
    }else if(k==='bus'){
      r(0,94,W,H-94,pine);
      for(let j=0;j<50;j++)r(j*10,90,2,H-90,deep);
      for(const y of [177,241])r(0,y,W,4,sun);
      for(let i=0;i<8;i++){
        const x=24+i*58;
        for(const y of [155,267]){
          if(Math.abs(250-x)<43&&y>200)continue;
          box(x,y-22,45,30,navy,ink,teal);
          for(const u of [0,21]){box(x+1+u,y-24,22,19,rose,ink,shell);box(x+1+u,y-5,22,10,red,ink,coral);}
        }
      }
      for(let j=0;j<6;j++)r(202+j*16,305,14,2,sun);
      box(0,309,190,18,teal,ink,sun);box(310,309,190,18,teal,ink,sun);
    }else{
      pavement(a,k==='arches'?shell:beige);
      if(k==='yard'){
        roadFloor(a,0,92,W,97);
        for(let i=0;i<4;i++)for(const x of [112,345])r(x,96+i*23,44,14,ice);
        for(const x of [40,380])for(let j=0;j<3;j++)A.chair(a,x+j*35,238,j%2?blue:honey);
      }else if(k==='court'){
        for(const x of [5,404])for(let j=0;j<4;j++)box(x-6*j,102+j*6,75+12*j,6,cream,wood,sand);
        for(let i=0;i<8;i++){
          const x=125+30*i,y=246+wave(i*1.4,9);
          box(x,y,25,19,chalk[i%4],cream);a.text(x+12,y+6,String(i+1),ink);
        }
      }else if(k==='parade'){
        for(const x of [75,425]){rug(a,x-57,103,114,56,x===75?rose:teal);A.parasol(a,x-30,142,x===75?coral:teal);}
        for(let j=0;j<5;j++)box(0,206+j*5,W,3,sand,beige);
      }else if(k==='arches'){
        for(let i=0;i<5;i++){
          const u=i*100;
          r(u+4,104,91,151,'#37213825');
          for(let j=0;j<14;j++)r(u+10+j*6,248-j*3,6,6+j*3,'#ffdfad40');
        }
      }
    }
  }

  function hall(a,k){
    const {r,e,box,text}=a;
    r(0,0,W,100,k==='hall'?violet:teal);
    for(let i=0;i<21;i++)r(i*25,0,2,98,k==='hall'?rose:pine);
    box(0,85,W,17,bark,ink,sand);
    for(let i=0;i<6;i++){
      const x=14+i*83;
      box(x,14,52,68,clay,bark,sand);
      A.pane(a,x+5,18,41,55,i%3!==0);
      r(x-2,75,55,6,sand);
      if(i%3)r(x+4,23,41,2,white);
    }
    box(161,2,176,96,bark,ink,sun);box(165,6,168,85,navy,black);
    for(let i=0;i<6;i++){
      r(165+i*7,5,6,85,i%2?rose:red);r(291+i*7,5,6,85,i%2?red:rose);
      r(199,4+i*4,100,5,i%2?coral:red);
    }
    A.bunt(a,0,1,500,7,27,14);
    text(248,45,'HALL',lemon,2);
  }

  function skyline(a,k,n=0){
    const {e,r,box,line,f,text}=a;
    if(k==='bus'||k==='garden'){
      S.street(a,n*2,n,W);
      if(k==='bus'){
        for(let i=0;i<7;i++){box(i*84-6,0,13,100,teal,ink,sun);}
        box(0,-1,W,10,pine,ink,cyan);box(0,84,W,20,teal,ink,cream);
        r(0,17,W,3,lemon);
        for(let i=0;i<6;i++){
          const x=i*84+39;
          line(x,16,x+wave(n*.1+i,2),38,honey,3);
          e(x,38,9,9,ink);e(x,38,8,8,sun);e(x,38,6,6,navy);
          line(x-25,55,x+16,22,'#ffffff60',3);
        }
      }else{rail(a,0,99,W);r(0,96,W,9,grass);}
      return;
    }
    if(k==='hall')return hall(a,k);
    A.skybox(a,88,W,n*.14);
    if(k==='yard'){
      for(let i=0;i<7;i++)A.house(a,i*77-12,89,70,45+rnd(i,1)%21,i%2?clay:sand,i===5);
      A.hedge(a,1,99,W);
      A.bus(a,250,101,n,.98);
      for(const x of [69,430]){
        box(x-56,34,113,64,teal,ink,sun);
        for(let j=0;j<4;j++)A.pane(a,x-47+24*j,46,18,33);
        striped(a,x-63,35,128,9,x===69?coral:blue);
        box(x-29,21,58,14,ink,black);text(x,25,x===69?'TEA':'TICKETS',lemon);
      }
    }else if(k==='court'||k==='parade'){
      for(let i=0;i<7;i++){
        const x=i*74-6;
        A.house(a,x,97,74,56+rnd(i,4)%20,[sand,coral,clay,beige][i%4],i%3===1);
        if(k==='court'){
          box(x+3,93,69,9,sand,wood,cream);A.hedge(a,x+13,99,53,i%2?bud:green);
          if(i===3)S.dog(a,x+35,57,n);
        }else{
          striped(a,x-2,60,76,11,awnings[i%4]);
          box(x+8,80,57,18,wood,bark,sand);
          for(let j=0;j<9;j++)e(x+13+j*6,81+rnd(j,i)%5,4,4,[coral,bud,orange,lemon][i%4]);
        }
      }
      if(k==='court')A.bunt(a,23,15,491,21,24,11);
    }else if(k==='fields'||k==='cut'){
      for(let i=0;i<8;i++){
        if(i%3===0)A.house(a,i*67,68,63,35,sand);
        A.tree(a,i*65+wave(i*3,12),75,.87+i%2*.22,green,i%2===1);
      }
      A.hedge(a,0,74,W);
      if(k==='cut'){
        A.water(a,0,73,W,32,n,true);
        const u=mod(65+n*.52,W+62)-32;
        e(u,90,18,4,bark);r(u-10,84,20,5,coral);
        f([[u,84],[u,61],[u+12,83]],ice);r(u-21,95,37,1,sky);
        const x=mod(W+102-n*.31,W+60)-24;
        for(let j=0;j<3;j++){e(x+j*13,100,5,3,sand);e(x+j*13-4,97,3,3,cream);r(x+j*13-9,97,4,1,orange);}
      }else{
        grassFloor(a,0,70,W,34);
        for(const x of [45,449]){
          box(x-29,49,58,36,blue,ink,cream);
          for(let j=0;j<6;j++){r(x-27+j*10,50,5,32,sky);r(x-27,51+j*6,54,1,ice);}
        }
        const x=230+wave(n*.06,80),y=32+wave(n*.13,9);
        line(x,y,211,91,ink);
        f([[x-10,y],[x,y-14],[x+11,y],[x,y+16]],coral);line(x-10,y,x+10,y,lemon,2);
      }
    }else if(k==='arches'){
      r(0,0,W,94,bark);
      for(let j=0;j<11;j++)for(let i=-1;i<27;i++)box(i*20+j%2*10,j*9,21,10,(i+j)%3?clay:wood,bark,sand);
      for(let j=0;j<5;j++){
        const x=j*101+48;
        e(x,59,44,44,sand);e(x,60,39,40,bark);r(x-39,60,78,36,bark);
        e(x,62,36,39,navy);r(x-36,62,72,35,navy);
        line(x,19,x,42,black,2);e(x,42,6,5,sun);e(x,42,4,5,lemon);
        r(x-35,80,70,6,wood);
        for(let i=0;i<5;i++){e(x-27+i*14,72,6,8,awnings[(i+j)%4]);r(x-31+i*14,63,8,4,beige);}
        if(j===2)A.sparkle(a,x,44,3+wave(n*.22,2),white);
      }
    }else if(k==='lido'){
      for(let i=0;i<12;i++){
        const x=i*43;
        box(x,22,43,32,i%2?teal:blue,ink,ice);r(x+20,24,2,27,cream);r(x+25,37,7,2,lemon);
      }
      A.water(a,0,52,W,52,n,true);
      for(let j=0;j<3;j++)for(let i=0;i<49;i++)e(i*11,60+j*17+wave(.19*n+i),5,2,(i+j)%2?white:coral);
      for(let i=0;i<3;i++){
        const x=mod(i*160+n*(1+i*.25),W+45)-22,y=68+i*17;
        e(x,y,12,4,sky);e(x+9,y-2,5,4,shell);e(x+7,y-4,5,4,[rose,cream,lemon][i]);
        line(x,y,x+wave(n*.45,9),y-6,shell,3);
      }
      A.bunt(a,0,11,W,8,38,12);
    }
  }
  function chalkwork(a,doodle,x,y,u,v){
    if(!Array.isArray(doodle)||!doodle.length)return;
    const here=([i,j])=>[x+i*u/8,y+j*v/6];
    for(let i=0;i<doodle.length;i++){
      const p=doodle[i],t=here(p),c=chalk[p[2]]||white;
      if(i)a.line(...here(doodle[i-1]),...t,c,2);
      a.e(t[0],t[1],1,1,c);
    }
  }

  function prop(a,k,x,y,n=0,v=1){
    const {r,e,line,box,text,f}=a;
    const p=D.friends[k],key=p?.game;
    A.scale(a,x,y,v,()=>{
      A.shadow(a,0,1,23,4);
      switch(key){
      case 'bowl':
        box(-17,-20,37,19,wood,bark,sand);
        r(-20,-23,43,6,navy);e(-10,-14,6,6,ink);e(5,-13,7,7,ink);e(15,-8,4,4,cream);
        r(-13,-17,3,1,ice);r(5,-16,2,2,ice);r(-17,-7,35,3,clay);
        break;
      case 'pot':
        e(0,-4,20,6,ink);e(0,-6,21,6,teal);e(0,-7,20,4,sky);
        e(0,-18,15,13,wood);e(-1,-19,14,11,clay);e(-1,-25,16,5,sand);e(-1,-26,12,3,bark);
        r(-12,-17,4,2,lemon);e(5,-16,4,2,rust);r(-10,-12,17,1,beige);
        break;
      case 'tap':
        for(let i=0;i<2;i++){
          const x=-10+i*20,u=wave(n*.36+i*pi,2);
          e(x,-7+u,10,6,navy);r(x-5,-21+u,13,14,navy);
          r(x-6,-23+u,15,5,black);r(x-11,-4+u,21,3,ice);r(x-8,-10+u,5,2,blue);
          r(x-3,-14+u,6,2,cream);
        }
        break;
      case 'paddle':
        e(0,-4,23,6,denim);box(-19,-11,40,10,coral,ink,cream);
        r(-8,-19,19,8,beige);r(-6,-17,6,4,navy);r(3,-17,6,4,navy);r(-4,-25,6,6,bark);
        A.wheel(a,-5,-7,6,n*.15);
        break;
      case 'grow':
        box(-11,-15,23,15,clay,bark,cream);
        r(-13,-16,27,5,wood);r(1,-38,2,24,pine);
        for(let j=0;j<5;j++){const u=(j%2?1:-1)*7;e(u,-20-4*j,8,4,j%2?green:deep);e(u,-20-4*j,4,2,bud);}
        e(-9,-26,6,6,red);e(-10,-28,5,4,coral);r(-12,-30,3,2,cream);
        break;
      case 'swim':
        e(0,-10,22,11,lake);e(0,-12,22,11,sky);e(0,-12,11,5,navy);
        r(-3,-22,6,6,cream);r(-3,-7,6,6,cream);r(-22,-15,11,6,cream);r(11,-15,11,6,cream);
        r(-20,-22,19,1,ice);
        break;
      case 'brass':
        box(-18,-19,37,14,honey,bark,cream);box(-15,-15,31,7,ink,bark,lemon);
        f([[-17,-22],[2,-10],[-17,0]],sun);e(-17,-11,4,11,lemon);e(-18,-11,2,8,wood);
        r(7,-25,3,13,sun);r(3,-24,10,2,lemon);
        break;
      case 'pan':
        r(-26,-10,23,5,ink);e(2,-8,19,8,ink);e(2,-11,18,6,navy);e(2,-13,15,5,clay);e(2,-15,14,4,beige);
        r(-5,-19,9,3,lemon);e(8,-14,4,2,orange);
        break;
      case 'fly':
        const u=wave(n*.16,2);
        f([[-17,-15],[0,-34+u],[17,-15],[0,0]],red);
        f([[-17,-15],[0,-34+u],[0,0]],orange);
        line(-17,-15,17,-15,cream,2);line(0,-34+u,0,0,lemon,2);
        break;
      case 'chalk':
        box(-24,-27,48,27,navy,ink,sand);
        for(let j=0;j<4;j++)line(-18+j*8,-7,-11+j*9,-23,chalk[j],3);
        break;
      case 'find':
        e(0,-6,22,5,denim);e(0,-8,22,5,ice);e(12,-17,8,7,blue);e(12,-17,5,4,beige);
        e(-2,-15,13,10,blue);r(-15,-24,26,10,mist);e(-2,-23,13,4,ice);e(-2,-23,11,3,wood);
        for(let j=0;j<3;j++)r(-11+j*7,-17,4,3,blue);
        break;
      case 'stack':
        for(const [x,y,c] of [[0,-17,honey],[5,-33,blue],[13,-45,teal]]){
          box(x-19,y,31,16,c,ink,cream);r(x-5,y+1,4,13,beige);
        }
        break;
      default:box(-12,-20,24,20,teal,pine,cream);text(0,-16,'0',sun,2);
      }
    });
  }
  function sign(a,x,y,label,dir=''){
    const {r,e,f,box,text}=a;
    const u=fit(label.length*5+14,46,74);
    r(x-3,y-29,6,30,bark);r(x-2,y-27,2,26,clay);
    if(dir==='left')f([[x-u/2+2,y-32],[x-u/2-5,y-25],[x-u/2+2,y-17]],sun);
    else if(dir==='right')f([[x+u/2-2,y-32],[x+u/2+5,y-25],[x+u/2-2,y-17]],sun);
    box(x-u/2,y-33,u,17,pine,ink,lemon);text(x,y-27,label,white);
  }
  function streetSign(a,x,y,n){
    const {r,e,box,text}=a;
    A.shadow(a,x,y,11,2);
    r(x-2,y-36,4,35,ink);r(x-1,y-36,1,35,lemon);r(x-6,y-3,13,3,pine);
    box(x-10,y-45,21,22,sun,ink,cream);e(x,y-34,8,8,teal);text(x,y-37,'0',lemon);
    r(x+3,y-20,9,11,ink);r(x+4,y-19,7,9,cream);r(x+4,y-18,7,2,orange);r(x+5,y-14,5,1,teal);
    if(n%23<9)A.sparkle(a,x+8,y-43,2,white);
  }
  function getOff(a,t){
    const y=t.y,x=t.dir==='down'?t.x:t.dir==='left'?30:W-30;
    if(t.dir==='down'){
      rug(a,x-32,y-11,64,17,teal);
      a.f([[x-5,y-7],[x+5,y-7],[x,y+1]],cream);
      sign(a,x,y-6,t.flag);return;
    }
    sign(a,x,y+12,t.flag,t.dir);
    for(let i=-1;i<=1;i++)a.r(x+i*13-4,y+13,9,2,cream);
  }
  function stand(a,t,k,n,main){
    const x=t.x,y=t.y-8,{r,e,box,text,line}=a;
    A.shadow(a,x,y,30,5);
    if(t.pic==='work'){
      box(x-29,y-18,58,16,teal,ink,cyan);box(x-32,y-23,64,9,wood,bark,sand);
      if(main)prop(a,main,x,y-22,n);
      else if(k==='yard'||k==='bus')A.bus(a,x,y-22,n,.42);
      else if(k==='garden'){
        box(x-15,y-39,32,17,clay,bark,sand);r(x-18,y-39,36,4,cream);r(x-10,y-42,20,5,bark);
      }else{A.pane(a,x-16,y-48,32,23,true);}
      box(x-19,y-14,38,12,pine,ink,sun);text(x,y-10,t.flag,cream);
      r(x+26,y-61,3,44,honey);r(x+27,y-60,1,41,lemon);
      e(x+27,y-47,8,8,ink);e(x+27,y-47,7,7,lemon);e(x+27,y-47,4,4,wood);
      A.sparkle(a,x+31,y-54,3+wave(n*.14),white);
    }else if(t.pic==='phone'){
      box(x-15,y-46,30,43,red,ink,cream);
      box(x-19,y-53,38,10,teal,ink,cyan);text(x,y-50,'CALL',white);
      box(x-12,y-39,24,29,navy,bark,cream);
      r(x-9,y-34,6,18,shell);r(x-10,y-35,8,5,coral);r(x-10,y-20,8,5,coral);
      for(let i=0;i<3;i++)for(let j=0;j<3;j++)r(x+3*j+1,y-32+i*4,2,2,lemon);
    }else if(t.pic==='way'){
      A.scale(a,x,y,.68,()=>A.bus(a,0,0,n,.9));
    }else if(t.pic==='seat'){
      A.parasol(a,x+9,y-8,[coral,iris,blue,honey][mod(D.places.indexOf(k),4)]);
      A.chair(a,x-12,y,teal);A.chair(a,x+12,y,sun);
      box(x-21,y-9,42,12,navy,ink,cream);text(x,y-5,t.flag,lemon);
    }else if(t.pic==='corner'){
      box(x-27,y-47,54,42,teal,bark,sun);
      box(x-24,y-43,48,32,navy,ink,cyan);
      for(let j=0;j<4;j++){
        const u=x-18+j*12;
        if(j<3)line(u,y-34+(j%2)*10,u+12,y-24-(j%2)*10,cream,2);
        e(u,y-34+(j%2)*10,3,3,lemon);
      }
      box(x-23,y-13,46,13,pine,ink,cream);text(x,y-9,t.flag,white);
    }
  }
  function lawn(a,n,state,sprites){
    const {doodle,meals,chairs,picnic}=state;
    if(picnic){
      const i=picnic.spots.at(-1),x=[166,248,332][i%3],y=i>2?235:183;
      rug(a,137,169,224,72,[rose,teal,blue,orange][picnic.color]);
      sprites.push({y,draw:()=>{
        a.box(x-11,y-16,22,14,clay,bark,sand);a.r(x-12,y-18,24,4,cream);
        a.e(x-5,y-20,5,4,coral);a.e(x+3,y-19,5,3,lemon);
        FarmDayOffInteriors.tea(a,x+14,y+2);
      }});
      const keys=[picnic.a,picnic.b].filter(Boolean);
      for(const k of keys){
        const index=picnic.spots[keys.indexOf(k)],px=[166,248,332][index%3],py=index>2?235:183;
        a.e(px,py,17,6,cream);a.e(px,py,13,4,shell);
      }
    }
    chalkwork(a,doodle,215,246,69,39);
    const colors=[red,sun,cream,orange,sky,coral,lime];
    for(let i=0;i<meals;i++){
      const x=191+i*19,y=143+wave(i*5,7);
      a.e(x,y,8,4,ink);a.e(x,y-2,8,4,cream);a.e(x,y-3,6,3,colors[i%colors.length]);
    }
    if(chairs>2)sprites.push({y:249,draw:()=>A.parasol(a,397,245,iris)});
    if(chairs>5)sprites.push({y:214,draw:()=>A.parasol(a,118,215,coral)});
    if(chairs>8)sprites.push({y:226,draw:()=>A.bunt(a,110,156,395,187,16,20)});
    const x=74+wave(n*.04,29),y=192;
    sprites.push({y,draw:()=>S.pigeon(a,x,y,n)});
  }
  const newLayer=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  function scene(k,targets,state){
    const background=newLayer(W,H),p=FarmPlacesArt.kit(background);
    if(k==='extra')FarmDayOffInteriors.floor(p,state.room);
    else floor(p,k);
    const sky=newLayer(W,103),skyArt=FarmPlacesArt.kit(sky);
    let a,frame=-1;
    return (d,_,clock,time,sprites,player)=>{
      a??=FarmPlacesArt.kit(d.canvas);
      const n=A.frame(Math.floor(clock*9));
      if(frame!==n){
        frame=n;
        skyArt.d.clearRect(0,0,W,103);
        if(k==='extra')FarmDayOffInteriors.background(skyArt,state.room,n);
        else skyline(skyArt,k,n);
      }
      d.drawImage(background,0,0);d.drawImage(sky,0,0);
      if(k==='garden')lawn(a,n,state,sprites);
      if(k==='court')chalkwork(a,state.doodle,202,179,85,46);
      if(k==='extra')FarmDayOffInteriors.accents(a,state.room,n,state,sprites);
      if(k==='bus'||k==='yard'||k==='court'||k==='parade'){
        for(let j=0;j<2;j++){
          const u=103+j*297+wave(.07*n+j,23),v=196+wave(.06*n+j,10);
          sprites.push({y:v,draw:()=>S.pigeon(a,u,v,n+j*7)});
        }
      }
      for(const t of targets){
        if(t.kind==='portal')getOff(a,t);
        else if(t.pic==='trace')sprites.push({y:t.y-4,draw:()=>FarmDayOffTraces.place(a,t,n)});
        else sprites.push({y:t.y-7,draw:()=>stand(a,t,k,n,state.main)});
      }
    };
  }

  function postcard(a,k,who,n=0){
    const {r,e,box,text}=a,p=D.friends[who];
    if(k==='yard'||k==='bus'){
      A.skybox(a,106,w,n*.51);
      for(let i=0;i<6;i++){
        const x=mod(i*61-n*1.2,w+90)-72;
        A.house(a,x,97,58,34+i%3*6,i%2?clay:beige);
      }
      r(0,97,w,49,navy);for(let i=0;i<6;i++)r(mod(i*51-n*4,w+44)-22,128,30,3,cream);
      A.bus(a,116,122+wave(n*.25),n,1.1,who?[D.actor(who)]:[]);
    }else{
      if(k==='extra'){
        FarmDayOffInteriors.postcard(a,who,n);
      }else{
        r(0,49,w,h,k==='fields'||k==='garden'?grass:k==='hall'||k==='cut'?clay:k==='lido'?sky:beige);
        A.scale(a,-9,0,.55,()=>skyline(a,k,n));
        if(k==='garden'){
          rug(a,20,74,192,62,rose);A.parasol(a,178,95);
          A.chair(a,44,81,teal);A.chair(a,68,81,sun);
        }else if(k==='fields'){r(0,71,w,2,ice);r(165,72,2,70,cream);}
        else if(k==='cut')for(let j=0;j<9;j++)r(j*31,56,2,92,bark);
        else if(k==='lido')A.water(a,0,104,w,42,n,true);
        else for(let j=0;j<8;j++)r(0,59+j*12,w,1,'#6531412e');
      }
      const x=who?78+wave(n*.08,3):47;
      if(who){
        A.shadow(a,x,119,24,4);A.sprite(a,D.actor(who),x,119+wave(.16*n),n%38<27?'right':'down',0,2);
        prop(a,who,152,115,n,1.72);
      }else{
        A.tree(a,39,108,1.3);A.tree(a,204,116,1.6,bud,true);
        A.bus(a,114,118,n,.8);
      }
    }
    box(7,5,61,14,pine,ink,cream);text(37,10,D.stops[k][1],white);
  }
  function sketch(doodle){
    return (a,n)=>{
      a.r(0,0,w,h,navy);
      for(let j=0;j<5;j++)for(let i=0;i<6;i++)a.box(i*45-4,j*31,46,32,denim,ink,blue);
      chalkwork(a,doodle,18,15,196,116);
    };
  }
  return {postcard,prop,streetSign,scene,grassFloor,boards,tiles,rug,rail,striped,sketch,chalkwork};
})();

/* What changes on an ordinary walk after an outing. Things get used,
   nobody is asked to collect them or bring them home. */
window.FarmDayOffTraces=(()=>{
  const D=FarmDayOffData,A=FarmDayOffPaint,V=FarmDayOffViews,S=FarmDayOffStreet;
  const {w,h,W,H,wave,pi,fit,rnd,mod}=A;
  const {ink,black,navy,denim,blue,lake,sea,cyan,sky,iris,mist,ice,cream,white,lemon,sun,honey,rust,orange,red,
    coral,rose,pink,shell,violet,blush,bark,wood,clay,sand,beige,pine,deep,teal,grass,green,bud,lime}=A.C;
  const coordinates=[[145,257],[338,250],[217,200],[282,254],[102,201],[382,185],[279,198],[185,231]];
  const location=i=>coordinates[i];
  function draw(a,k,x,y,n,side=0,scale=1){
    const {r,line,box,e,f,text}=a;
    const I=FarmDayOffInteriors;
    A.scale(a,x,y,scale,()=>{
      A.shadow(a,0,0,16,3);
      switch(k){
      case 'debbie':
        if(side){
          f([[-19,-19],[-11,-26],[11,-26],[19,-19],[14,-13],[11,-16],[11,0],[-11,0],[-11,-16],[-14,-13]],cream);
          text(0,-17,'D',navy,2);
        }else A.chair(a,0,0,blue);
        break;
      case 'breezy':
        if(side)I.tea(a,0,0);
        else{
          I.pot(a,-7,0,teal);I.pot(a,9,-1,sky);r(-10,-20,6,7,beige);
        }
        break;
      case 'erin':
        if(!side){line(-13,-19,9,-1,ice,3);line(-13,-1,9,-19,ice,3);}
        else{A.chair(a,0,0,coral);r(-4,-18,9,5,ice);}
        break;
      case 'sakura':
        if(!side){
          line(-9,-1,8,-22,bark,2);for(let i=0;i<10;i++)line(-8+i*2,-2-i*2,-8+i*2,-8-i*2,white,2);
        }else{box(-17,-13,35,9,wood,ink,sand);I.tea(a,0,-11);r(-12,-4,3,5,bark);r(9,-4,3,5,bark);}
        break;
      case 'avery':
        if(side)I.tomato(a,0,0,n,.65);
        else{e(0,-5,15,6,ice);box(-9,-11,18,10,sand,wood,cream);e(0,-9,7,5,red);r(-4,-12,4,2,coral);}
        break;
      case 'leda':
        if(side){box(-16,-14,32,16,navy,ink,cream);r(-13,-12,12,11,white);r(1,-12,12,11,beige);r(-3,-17,2,15,pink);}
        else{line(-15,-12,15,-12,cream,2);for(let j=-1;j<=1;j++)e(10*j,-11,4,4,orange);}
        break;
      case 'isha':
        if(side) V.prop(a,'isha',0,0,n,.7);
        else for(let i=-1;i<=1;i++)A.scale(a,i*11,i%2?0:-7,.6,()=>A.chair(a,0,0,i?blue:sun));
        break;
      case 'hayley':case 'amelie':
        if(k==='amelie')A.scale(a,0,0,.69,()=>A.parasol(a,0,0,coral));
        else{
          const j=wave(n*.2,3);
          f([[-17,-8+j],[15,-16+j],[4,-3+j],[-3,-11+j]],lime);
          line(-15,-8+j,14,-15+j,pine);
        }
        break;
      case 'diana':V.prop(a,k,0,0,n,.78);break;
      case 'emily':case 'janelle':case 'eva':
        e(0,-4,16,6,blue);e(0,-6,15,6,ice);
        for(let j=0;j<(k==='janelle'?4:2);j++){e(0,-9-j*3,11,4,k==='eva'?green:wood);e(-1,-10-j*3,10,3,sand);}
        e(1,k==='janelle'?-22:-15,4,3,k==='eva'?pine:red);
        break;
      case 'michelle':
        box(-12,-23,23,23,iris,ink,shell);r(-6,-18,11,10,rose);r(-3,-15,5,5,lemon);break;
      case 'rae':case 'michael':case 'charles':
        if(k==='charles'){I.pot(a,0,-1,grass);e(-6,-19,6,6,rose);e(5,-17,4,6,pink);}
        else if(k==='michael')V.prop(a,k,0,0,n,.62);
        else{line(-14,-3,1,-24,navy,3);line(1,-24,14,-3,cream,3);line(-14,-3,14,-3,sky,3);}
        break;
      case 'madeleine':case 'kara':case 'tamsin':
        box(-15,-21,30,22,denim,ice);V.chalkwork(a,[[0,0,0],[7,6,1],[0,6,2],[7,0,3]],-11,-17,23,14);break;
      case 'jocelyn':case 'kathy':case 'daniel':
        if(k==='kathy'){
          e(-1,-6,12,6,honey);e(0,-9,9,5,lemon);e(8,-15,6,6,lemon);r(10,-19,2,2,ink);r(12,-14,7,3,orange);
        }else V.prop(a,k,0,0,n,.75);
        break;
      case 'marjorie':
        e(0,-10,11,8,blue);e(6,-17,7,8,lake);e(-1,-16,6,7,navy);
        r(-8,-10,4,10,blue);r(1,-10,4,10,blue);r(10,-16,4,12,sky);r(8,-20,2,2,black);
        break;
      case 'rachel':
        e(0,-4,17,5,clay);e(0,-7,14,5,beige);
        for(let i=0;i<7;i++)e(wave(i*4,9),-10-i,4,4,i%2?violet:green);break;
      case 'serina':
        f([[-20,0],[0,-25],[20,0]],pink);f([[-9,0],[0,-19],[9,0]],navy);r(-18,-3,35,2,beige);
        break;
      case 'nazanin':case 'tracy':
        V.prop(a,k,0,0,n,.75);
        if(k==='nazanin')e(-7,-18,5,6,lemon);else{e(-7,-16,5,9,deep);r(-13,-19,12,3,pink);}
        break;
      case 'tadeg':
        A.chair(a,0,0,blue);if(side)S.dog(a,-1,-6,n);break;
      case 'joel':I.tea(a,0,0);e(3,-16,5,3,lemon);break;
      case 'jami':I.pot(a,0,-1,rose,3);e(-2,-16,4,3,sun);break;
      case 'danielle':
        box(-16,-13,32,14,clay,bark,sand);
        if(side)S.pigeon(a,0,-12,n);else S.dog(a,1,-13,n);
        break;
      case 'vanessa':case 'andy':
        if(k==='vanessa'){e(-4,-5,12,6,navy);e(-4,-8,11,6,blue);e(-4,-8,7,4,sky);}
        else{e(1,-9,10,10,bark);e(0,-10,9,9,wood);r(-4,-13,7,2,sand);}
        break;
      case 'chris':case 'kira':
        if(k==='kira'){r(-11,-16,3,17,cream);r(8,-16,3,17,cream);r(-11,-18,22,3,cream);}
        else{e(0,-5,15,6,wood);e(0,-9,13,5,sky);}
        S.pigeon(a,wave(n*.11,8),-10,n);break;
      case 'jaimie':
        r(-8,-16,16,15,violet);for(let i=0;i<4;i++)r(-8+i*4,-24+i%2*3,3,10,rose);
        for(const x of [-3,4]){e(x,-14,3,4,white);e(x,-13,1,2,ink);}r(-5,-6,10,2,pink);break;
      case 'max':
        A.chair(a,0,0,teal);A.cloud(a,0,-20,12,white);break;
      case 'linn':
        line(8,-26,-4,-8,wood,3);f([[-5,-12],[-17,-8],[-5,0],[2,-4]],honey);r(-10,-10,8,2,sand);break;
      case 'jenni':
        box(-12,-18,23,18,wood,bark,sand);
        f([[-16,-16],[0,-27],[15,-16]],orange);e(0,-11,5,5,ink);break;
      }
      if(n%25<7)A.sparkle(a,9,-22+wave(n*.22),2,lemon);
    });
  }
  function place(a,t,n){
    const {x,y,id}=t;
    if(t.doodle){
      a.box(x-15,y-24,31,21,denim,ink,ice);
      V.chalkwork(a,t.doodle,x-11,y-20,22,13);return;
    }
    draw(a,t.who,x,y-3,n,t.side);
  }
  return {draw,place,location};
})();
