/* Forty small still lifes, drawn from the same origin in the rooms,
   at the table and in the lighted windows. t is the local frame.
   The five visits are indexed 0–4, from Luna at three to twenty-eight. */
'use strict';
window.FarmFlatObjects=(()=>{
  const L=FarmFlatLife,A=FarmSkyArt,{pulse}=A;
  const {ink,black,shadow,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright}=A.C;
  const n=FarmArt.noise;
  function draw(a,k,x,y,t,j=L.age(),s=1){
    const X=u=>Math.round(x+u*s),Y=v=>Math.round(y+v*s);
    const r=(u,v,w,h,c)=>a.r(X(u),Y(v),Math.max(1,X(u+w)-X(u)),Math.max(1,Y(v+h)-Y(v)),c);
    const e=(u,v,w,h,c)=>a.e(X(u),Y(v),Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*s)),c);
    const f=(q,c)=>a.f(q.map(([u,v])=>[X(u),Y(v)]),c);
    const l=(u,v,b,d,c,i=1)=>a.line(X(u),Y(v),X(b),Y(d),c,Math.max(1,Math.round(i*s)));
    const box=(u,v,w,h,c,hue=cream)=>a.box(X(u),Y(v),Math.round(w*s),Math.round(h*s),c,black,hue);
    const glint=(u,v,d)=>A.sparkle(a,X(u),Y(v),t+d,pearl);
    const b=pulse(t,1,.25),v=pulse(t+10,2,.13);
    function sprig(u,h,z=green){
      l(u,h,u+1,h-9,pine,2);e(u-3,h-7,4,2,z);e(u+4,h-10,4,2,z);
      r(u+3,h-11,3,1,lime);
    }
    function cup(u,h,c){
      e(u+6,h-5,4,4,ink);e(u+6,h-5,2,2,wood);
      box(u-6,h-10,13,10,c);e(u,h-9,5,2,pearl);e(u,h-9,4,1,plum);r(u-4,h-8,2,5,pearl);
    }
    function book(u,h,w,c){
      box(u,h-5,w,6,c);r(u+3,h-3,w-4,2,cream);r(u+1,h-4,1,4,gold);
    }
    function wing(u,h,d,c){
      f([[u,h],[u-7*d,h-4],[u-10*d,h-8],[u-5*d,h-6],[u+2*d,h-2]],c);
    }
    function seat(u,h,c){
      box(u-7,h-22,15,13,c);r(u-4,h-19,9,6,plum);
      for(let i of [-5,4])r(u+i,h-10,2,10,ink);
      box(u-9,h-12,19,6,c);r(u-6,h-6,12,1,wood);
    }
    function candle(u,h,c){
      box(u-2,h-14,5,15,c);r(u-1,h-11,1,10,pearl);
      e(u,h-18,4,6,'#ff85475a');e(u+b,h-18,2,3,gold);r(u,h-19,1,3,white);
    }
    e(0,0,17,3,shadow);
    switch(k){
      case 'debbie':
        if(j>2)box(-21,-33,41,33,sand,cream);
        for(let i=0;i<2;i++){
          let u=i*18-7,h=i?-4:-1;
          box(u-5,h-17,11,14,wine,red);e(u,h-16,5,6,ink);e(u,h-16,4,5,pink);
          r(u-4,h-16,9,10,red);e(u-5,h-10,4,4,wine);e(u-6,h-11,3,3,red);
          r(u-4,h-8,9,2,pearl);box(u-6,h-6,13,7,teal,mint);r(u,h-16,2,5,cream);
          if(j>0)r(u,h-12,4,1,cream);
        }
        l(-7,-23,8,-27,ink);e(8,-27,2,2,gold);
        if(j>=2){box(-19,-28,6,10,green);r(-20,-24,5,2,cream);}
        break;
      case 'breezy':
        for(let i=0;i<6;i++)e(15+i%2,-18+i*3,2,2,black);
        r(14,-2,9,2,j?blue:ink);
        f([[-18,0],[-13,-17],[10,-17],[16,0]],black);
        f([[-15,-2],[-11,-16],[8,-16],[13,-2]],red);
        box(-13,-21,24,5,wine,pink);
        for(let u of [-13,10]){
          e(u,-19,6,5,ink);e(u,-19,5,4,red);r(u-4,-19,9,2,wine);
        }
        box(-16,-25,30,6,red,pink);r(-10,-20,16,2,red);
        e(-1,-9,7,6,wine);e(-1,-10,6,5,cream);e(-1,-10,4,3,sand);
        if(j>=3)r(-5,-21,6,1,wood);if(t%32<5){r(17,-26,5,2,cream);r(-21,-28,4,2,cream);}
        break;
      case 'erin':
        for(let i=0;i<2;i++){
          const u=i*18-9,h=i?-5:0;
          e(u,h-13,8,10,ink);e(u,h-13,6,8,plum);
          f([[u-5,h-5],[u-12,h-16],[u-8,h-15],[u+1,h-8]],ink);
          e(u,h-7,9,8,ink);e(u,h-7,8,6,i?blue:teal);
          r(u-6,h-8,13,2,mist);box(u-6,h-15,13,4,i?blue:mint);e(u,h-16,2,2,gold);
          r(u-12,h-18-(t+4*i)%7,2,3,mist);
        }
        if(j>=2)cup(1,0,j>=4?rust:gold);
        break;
      case 'sakura':
        r(-1,-35,2,23,ink);
        e(0,-18,14,14,ink);e(0,-18,13,13,gold);e(0,-18,12,12,cream);e(-2,-19,9,11,pearl);
        for(let i=0;i<5;i++)r(-9,-24+3*i,18,1,'#ecaf526c');
        r(-5,-5,10,4,ink);r(-4,-5,8,2,red);
        if(j>0)e(6+b,-19+v,2,1,plum);
        if(j>=2){l(9,-10,14,-7,cream);e(15,-6,5,5,gold);e(15,-6,4,4,pearl);}
        break;
      case 'avery':
        if(j)seat(11,-6,pine);
        e(-6,-10,13,11,ink);e(-6,-10,12,10,red);e(-5,-11,10,9,cream);
        e(-6,-10,8,7,wood);e(-6,-10,7,6,pearl);e(-6,-10,3,3,plum);
        box(-7,-8,24,8,red,pink);r(-5,-6,19,2,cream);
        for(let i=0;i<3;i++)r(-2+i*7,-6,1,6,ink);
        break;
      case 'leda':
        box(-20,-28,40,28,wood,sand);box(-18,-25,36,9,plum);
        box(-21,-16,43,10,pearl);r(-20,-5,39,2,plum);
        for(let i=0;i<10;i++){r(-18+4*i,-15,1,8,wood);if(i%3!==1)r(-18+4*i,-15,3,5,black);}
        if(j>1){e(4,-19,3,2,silver);r(4,-17,1,10,white);}
        if(j===4){box(5,-36,13,9,deep);r(8,-33,6,4,cream);e(15,-34,1,1,red);}
        break;
      case 'isha':
        box(-20,-32,40,31,deep,mint);
        for(let i=0;i<=j;i++){r(-18,-29+i*6,5,1,i%2?pink:cream);}
        for(let i=0;i<3;i++){
          const u=i*10-10,h=13+(i===0?5:i===2?3:0),c=[blue,teal,gold][i];
          e(u,-h+3,5,6,black);r(u-2,-h-9,5,10,c);
          box(u-4,-h,9,h,c);r(u-3,-h,2,h-2,white);r(u-3,-h-7,7,2,mint);
        }
        if(j>=2)glint(8,-12,3);break;
      case 'hayley':
        if(j>2)seat(-10,-1,wood);
        l(17,0,6,-24,plum,4);l(10,-15,-11,-23,wood,3);
        for(let i=0;i<j+2;i++)sprig(-12+i*5,-19+i%2*5,i%2?teal:green);
        r(-7,-21,12,4,red);r(-2,-20,2,12,pink);r(-3,-20,2,6,wine);
        break;
      case 'emily':
        for(let i of [-9,8]){
          e(i+5,-2,11,2,shadow);box(i-5,-15,11,16,mist);r(i-3,-12,7,10,pearl);
          if(i>0&&j)r(i-3,-11,7,9,plum);
          e(i,-15,7,6,black);e(i,-15,6,5,i>0?blue:red);
          r(i-5,-17,4,2,pearl);r(i+2,-19,2,2,pearl);
          if(j>=2)glint(i+3,-11,i);
        }
        break;
      case 'michelle':
        seat(-5,0,j>1?red:wood);
        l(-5,-20,16,-7,mist,2);l(18,-30,18,-1,ink,3);
        e(16,-8,4,4,black);e(16,-8,3,3,gold);if(j>1)r(9,-18,12,3,cream);
        break;
      case 'rae':
        box(-20,-32,40,32,red);
        for(let i=-17;i<20;i+=6){r(i,-30,4,29,wine);r(i+1,-29,1,28,rust);}
        for(let i=0;i<=j*2;i++){
          const u=(i*13%28)-9,h=-23+(7*i%20);e(u,h,2,2,pearl);
          if(j>1){wing(u,h,1,pearl);wing(u,h,-1,mist);}
          if(i===0)glint(u,h,0);
        }
        break;
      case 'madeleine':
        e(0,-16,17,13,gold);e(0,-15,14,12,plum);
        for(let i=0;i<(j===4?1:6-j);i++){
          let u=i*6-(j===4?0:14),h=-3-Math.abs(u)/2,c=i%2?silver:gold;
          e(u,h-11,4,4,ink);e(u,h-11,3,3,c);e(u,h-11,1,1,plum);
          r(u-1,h-9,3,11,ink);r(u,h-9,1,10,c);r(u,h-3,4,2,c);
        }
        break;
      case 'jocelyn':{
        e(-3,-14,15,15,black);e(-3,-14,13,13,silver);e(-3,-14,11,11,deep);
        let angle=t*.21,u=Math.round(-3+10*Math.cos(angle)),h=Math.round(-14+10*Math.sin(angle));
        l(-3,-14,u,h,pearl,2);box(u-5,h-2,11,5,teal);
        r(10,-29,3,24,wood);if(h<-19||j>2)e(12,-26,10,10,'#ffbd4870');
        e(12,-26,5,5,gold);e(12,-26,4,4,h<-19||j>2?white:wood);break;
      }
      case 'marjorie':
        for(let i=0;i<6;i++){
          const u=-15+i*6,h=-6-i*3;
          r(u-1,h-8,3,20,silver);box(u-2,h-12,5,10,i%2?blue:red);
        }
        box(-20,-11,40,12,j>2?pine:wood);for(let i=-15;i<19;i+=6)r(i,-9,1,7,sand);break;
      case 'kara':
        for(let i of [-12,-6,0])box(-20+i/2,i-4,38,6,i?wood:sand);
        r(-12,-7,10,2,gold);r(-10,-11,6,6,gold);
        if(j>1){e(6,-19+b,12,12,ink);e(6,-19+b,5,5,red);e(6,-19+b,1,1,cream);r(2,-29+b,3,1,iris);}
        break;
      case 'rachel':
        box(-18,-19,16,19,pool);r(-16,-21,12,3,cream);
        for(let i=0;i<5;i++)r(-16,-4-i*3,11,2,gold);
        box(-5,-22,23,23,pearl);r(-2,-19,17,13,[white,mist,silver,iris,royal][j]);
        if(j>=2)for(let i=0;i<j;i++)e(1+i*4,-12+i%2*3,2,3,i%2?cream:pearl);
        break;
      case 'serina':
        for(let i of [3,4,5,0,1,2]){
          const u=i%3*12-13+(i>2?3:0),h=i>2?-14:-1;
          r(u-4,h-7,2,7,black);r(u+3,h-7,2,7,black);
          box(u-5,h-8,11,3,wood);sprig(u,h-10,i%2?teal:green);
          box(u-4,h-14,9,7,i%2?rust:orange);
          if(j>1)e(u,h-19+v,2,2,i%2?pink:gold);
        }
        break;
      case 'michael':
        e(0,-10,20,11,ink);e(0,-11,19,10,pearl);e(0,-11,13,7,mist);e(0,-11,11,5,white);
        for(let i=-3;i<=3;i++)r(i*5,-4-Math.round(i*i*.55),2,2,blue);
        if(j)cup(0,-10,teal);break;
      case 'nazanin':
        r(-1,-24,3,22,black);l(-1,-9,-11,0,ink,2);l(0,-9,11,0,ink,2);
        box(-17,-30,34,19,wood);box(-14,-32,27,19,pearl);
        for(let i=0;i<5;i++)r(-11,-27+2*i,22,1,silver);
        for(let i=0;i<4;i++){e(-8+i*5,-21-i%3,2,1,black);r(-7+i*5,-26-i%3,1,5,black);}
        if(j>2){e(14,-28,7,7,ink);e(14,-28,6,6,pool);l(11,-26,15,-32,pearl,2);}
        break;
      case 'tadeg':
        if(j>0)box(-19,-29,38,24,cream);
        for(let u of [-9,9]){
          r(u,-6,3,6,ink);e(u,-26,7,5,wine);e(u,-27,6,4,red);r(u,-30,3,2,gold);
        }
        e(0,-15,15,15,black);e(0,-15,14,14,red);e(0,-15,12,12,pearl);
        for(let i=-1;i<=1;i+=2){r(i*10,-16,1,2,wood);r(-1,-15+i*10,2,1,wood);}
        l(0,-15,-5,-18,black,2);l(0,-15,7-j,-10,ink,2);
        l(0,-15,Math.round(9*Math.sin(t*.1)),Math.round(-15-9*Math.cos(t*.1)),red);
        break;
      case 'joel':
        box(-9,-4,18,4,rust);r(-1,-20,3,16,gold);
        f([[-18,-16],[-10,-34],[9,-34],[17,-16]],ink);
        f([[-16,-18],[-9,-33],[8,-33],[15,-18]],j?pearl:orange);
        box(-16,-20,15,17,cream);r(-12,-13,8,1,wood);r(-12,-10,5,1,wood);
        r(-7,-18,5,4,red);r(-8,-16,3,2,pink);
        if(j>0)for(let i=0;i<j;i++)r(i*4,-23,2,3,plum);
        break;
      case 'jami':
        for(let i=0;i<Math.min(2,1+j);i++){
          const u=i*16-8;
          for(let q=0;q<6;q++)e(u,-31+q*3,4,2,silver);
          e(u,-16,5,5,ink);e(u,-16,4,4,gold);e(u,-16,2,2,plum);
          r(u-1,-13,3,10,gold);r(u,-8,5,2,gold);
          if(j<3){box(u-5,-11,11,11,pearl);r(u,-6,10,5,mist);r(u-4,-8,9,2,i?teal:blue);}
          else{r(u-4,-19,3,3,pearl);r(u+2,-19,3,3,pearl);r(u-4,-18,1,1,black);r(u+2,-18,1,1,black);}
        }
        break;
      case 'danielle':
        for(let i of [-14,14]){
          const h=i>0?-j*3:0;
          l(i,h-3,0,j>0?-24:-2,blue,2);
          box(i-6,h-18,13,18,silver);r(i-4,h-16,3,14,mist);
          e(i,h-17,6,3,white);e(i,h-17,5,2,deep);
          for(let v=0;v<3;v++)r(i-5,h-12+v*4,11,1,sky);
        }
        e(0,-3,8,4,orange);e(-2,-7,4,4,red);e(3,-8,3,3,lime);break;
      case 'vanessa':
        if(j>=2){seat(-13,-7,green);seat(13,-6,green);}
        box(-15,-20,30,20,pearl);
        e(0,-10,9,7,silver);e(0,-10,8,6,mist);
        for(let i=-1;i<2;i++)for(let h of [-16,-4])r(i*9-1,h,3,2,i?red:blue);
        l(-3,-10,3,-10,plum);l(3,-10,1,-12,plum);l(-3,-10,-1,-8,plum);break;
      case 'tamsin':
        if(j>1){book(-16,0,32,red);box(-15,-22,30,16,cream);r(0,-21,1,13,sand);}
        for(let i=0;i<18;i++)r(i-10,-3+Math.round(2*Math.sin(i*.5)),2,1,blue);
        l(9,-3,19,-21,ink,6);l(9,-4,19,-21,gold,4);l(16,-16,18,-20,pink,4);
        l(18,-21,-10,-25-b,blue,2);e(-11,-25-b,4,3,pool);break;
      case 'chris':
        box(-17,-32,34,24,ink);
        for(let i=0;i<=j;i++){
          const u=i%2?7:-6,h=-26+4*i,d=i%2?-1:1;
          l(u-4*d,h,u+4*d,h,white);l(u+4*d,h,u+d,h-2,white);l(u+4*d,h,u+d,h+2,white);
        }
        box(-8,-13,17,13,deep);r(-6,-10,13,5,pearl);e(0,-13,8,3,mist);e(0,-13,7,2,black);break;
      case 'jaimie':
        box(-15,-23,30,23,sand);
        for(let i=0;i<4;i++){let u=i*7-11,h=-23+(i%2)*4;box(u-2,h-6,6,10,[red,pool,gold,green][i]);r(u-2,h-5,4,1,pearl);}
        r(-14,-20,28,6,wood);
        for(let i=0;i<j;i++){let u=i*5-9,h=-12+i%2*5;wing(u,h,1,blue);wing(u,h,-1,mist);}
        break;
      case 'daniel':
        box(-20,-30,40,30,wood,gold);r(-17,-26,34,23,cream);r(-15,-24,30,19,j<2?plum:pool);
        if(j>=2){r(-15,-10,30,5,green);e(10,-19,4,4,pearl);}
        if(j===4)for(let i=0;i<6;i++){e(-12+5*i,-12-i%3*3,3,3,sand);r(-14+5*i,-10-i%3*3,4,5+i%3*3,i%2?iris:wine);}
        else f([[-18,-8],[-5,-15],[4,-5],[-10,0]],white);
        break;
      case 'janelle':
        box(-12,-22,24,22,pool,mint);r(-9,-25,18,4,mist);
        r(-10,-20,20,17,deep);r(-9,-18,2,11,mist);
        for(let i=0;i<=j;i++)r(-10,-4-i*3,20,3,[pink,lime,blue,silver,orange][i]);
        candle(0,-4-j*3,pink);break;
      case 'andy':
        for(let i=0;i<=j;i++){sprig(i*5-11,-14-i%2*6);if(j)e(i*5-6,-24-i%2*6,3,3,i%2?red:orange);}
        for(let i=0;i<4;i++)box(i*5-10,-19+i%2*4,6,13,sand);
        box(-10,-12,21,12,gold);l(-7,-6,-15,-14,sand,6);r(-9,-4,18,2,red);
        break;
      case 'amelie':
        box(-20,-32,40,32,white);r(-18,-30,36,28,blue);
        for(let i=0;i<3;i++){e(-10+i*7+b,-21+i%2*4,8,3,mist);e(9-i*7,-6-i%2*4,7,3,silver);}
        e(9,-25,4,4,gold);
        for(let i=0;i<=j;i++){
          let u=(i%3)*11-16,h=i>2?-14:-28;
          for(let d of [0,9]){r(u,h+d,10,1,cream);r(u+d,h,1,10,cream);}
        }
        break;
      case 'charles':
        for(let i=0;i<3;i++){const u=i*13-19,h=i%2?-29:-32;box(u,h,14,31,wood);r(u+2,h+2,10,26,i%2?pool:mist);}
        if(j>0){e(-5,-23,7,3,orange);e(6,-11,6,3,orange);}
        f([[-17,-22],[-10,-18],[12,-20],[16,-16],[-4,-13],[-15,-14]],blue);
        f([[-7,-16],[4,-9],[9,-9],[3,-17]],deep);e(11,-17,2,2,j===4?sand:pearl);
        break;
      case 'max':
        for(let i=0;i<2;i++){
          let u=i*8-19,h=i*-13-11;
          box(u,h,32,12,i?teal:rust);
          for(let z=0;z<7-j;z++)r(u+4+z*4,h+5+z%2,2,3,cream);
          if(j===2){r(u+26,h+3,1,4,pink);r(u+26,h+8,1,1,pink);}
          if(j>=3){r(u+2,h+2,28,1,ink);r(u+2,h+10,28,1,ink);}
        }
        break;
      case 'tracy':
        e(0,-2,10,3,ink);e(0,-3,9,2,gold);r(-2,-24,4,20,wood);r(-1,-20,2,15,gold);
        e(0,-15,19,16,'#ffdb6735');
        f([[-15,-13],[-2,-35],[3,-35],[15,-13]],black);
        f([[-13,-14],[-1,-34],[2,-34],[13,-14]],gold);
        l(-8,-16,0,-32,pearl,2);if(j)for(let d of [-6,6])e(d,-17,2,2,white);
        if(j>2){book(-18,0,17,pine);book(1,0,17,sea);}
        break;
      case 'eva':
        box(-17,-30,34,30,pool);r(-15,-28,30,26,j>1?white:mist);
        l(-13,-27,7,-7,pearl,2);
        for(let i=0;i<=j;i++){
          const u=Math.round(7*Math.sin(1.256*i)),h=-15+Math.round(7*Math.cos(1.256*i));
          e(u,h,4,4,i%2?blue:sky);
        }
        e(0,-15,3,3,gold);glint(11,-24,0);break;
      case 'kira':
        for(let i=0;i<=j;i++){
          const u=[0,-10,10,-15,16][i],h=i>2?0:-8;
          e(u,h-1,5,2,pearl);r(u-1,h-6,3,6,mist);e(u,h-8,6,5,ink);e(u,h-8,5,4,i%2?orange:mist);
          sprig(u,h-10,i%2?teal:green);
        }
        break;
      case 'linn':
        r(-12,-20,3,20,black);r(-18,-3,16,3,black);
        f([[-5,-20],[17,-32],[17,-4],[-5,-14]],j>=3?cream:pool);
        box(-19,-24,15,14,deep);r(-8,-25,4,16,black);r(-6,-25,2,16,j>=3?gold:blue);
        for(let i=0;i<j;i++){let u=i*4+1;f([[u,-11],[u+2,-21-i%2*4],[u+5,-11]],pine);r(u+2,-14,1,5,ink);}
        break;
      case 'kathy':
        for(let i of [-1,1]){
          let u=i*8,h=i*4-13;
          e(u,h,12,10,ink);e(u,h,11,9,cream);e(u,h,10,8,pearl);e(u,h,8,6,mist);e(u,h,6,4,white);
          for(let q=0;q<5-j;q++)r(u+q*3-7,h-1+q%2,2,2,blue);
        }
        break;
      case 'diana':
        box(-13,-34,26,23,pearl);for(let i=0;i<j;i++)r(-10,-31+i*3,17-i,1,ink);
        r(-19,-21,38,4,black);r(-16,-20,32,1,silver);
        box(-17,-18,34,16,pine);box(-20,-12,40,12,teal);
        for(let y=-9;y<=-4;y+=4)for(let i=-15;i<16;i+=5)r(i,y,3,2,y===-9&&!i?gold:pearl);
        r(-10,-2,20,2,black);break;
      case 'jenni':
        for(let i=Math.floor(j/2);i>=0;i--){
          let u=[0,-10,10][i];
          e(u,-25,6,9,cream);e(u,-25,4,7,plum);
          f([[u-7,-26],[u+7,-26],[u+11,-1],[u-11,-1]],i?teal:red);
          r(u-4,-19,10,2,pearl);r(u-3,-20,3,2,pearl);
          box(u-5,-12,11,9,i?mint:pink);r(u-9,-4,18,1,cream);
        }
        break;
    }
  }
  return {draw};
})();
