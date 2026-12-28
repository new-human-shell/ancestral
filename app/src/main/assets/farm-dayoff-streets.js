/* One continuous street seen from three heights. The bus carries the
   same view past your seat, under the rooftop and along the brass cord. */
'use strict';
window.FarmDayOffStreet=(()=>{
  const D=FarmDayOffData,A=FarmDayOffPaint;
  const {w,h,wave,pi,fit,rnd,mod}=A;
  const {ink,black,navy,denim,blue,lake,sea,cyan,sky,iris,mist,ice,cream,white,lemon,sun,honey,rust,orange,red,
    coral,rose,pink,shell,violet,blush,bark,wood,clay,sand,beige,pine,deep,teal,grass,green,bud,lime}=A.C;
  const road=Object.keys(D.features),step=154;
  function dog(a,x,y,n){
    const {r,e,line}=a;
    line(x+4,y-5,x+11,y-10+wave(n*.41,4),bark,3);
    e(x,y-4,8,5,cream);e(x-4,y-10,7,6,beige);
    e(x+1,y-12,3,4,bark);e(x-11,y-8,4,3,cream);r(x-15,y-9,3,2,ink);
    r(x-8,y-12,2,2,black);r(x-5,y-2,3,4,white);r(x+3,y-2,3,4,white);
    if(n%21<8)r(x-11,y-6,2,4,coral);
  }
  function pigeon(a,x,y,n){
    a.e(x,y-2,6,3,denim);a.e(x+4,y-6,3,3,navy);
    a.e(x-1,y-3,4,2,mist);a.r(x+7,y-6,3,2,honey);a.r(x+4,y-7,1,1,white);
    if(n%20<5)a.r(x-5,y-7,7,3,lake);
    a.r(x-2,y,1,2,orange);a.r(x+3,y,1,2,orange);
  }
  function mark(a,key,x,y,n,lively=false){
    const {r,e,line,box,f,text}=a;
    const t=wave(n*.18),lift=lively?wave(.3*n,2):0;
    A.scale(a,x,y,1,()=>{
      switch(key){
      case 'bicycle':
        for(let i=-5;i<=5;i++){
          const u=i*10+3;
          box(u,-41,10,34,clay,bark,sand);
        }
        r(-48,-34,108,3,beige);e(33,-16,11,10,ink);e(33,-16,7,6,pine);
        for(const u of [-24,14])A.wheel(a,u,-12,10);
        for(const [x,y,u,v] of [[-24,-12,0,-12],[-24,-12,-11,-30],[-11,-30,0,-12],[-11,-26,9,-26],[9,-26,0,-12],[14,-12,6,-34]]){
          line(x,y,u,v,bark,4);line(x,y,u,v,sun,2);
        }
        r(-16,-34,12,5,ink);r(5,-35,9,3,navy);e(-1,-11,4,4,honey);
        box(12,-34,17,12,sand,bark,cream);r(13,-31,15,2,clay);
        dog(a,21,-35+t,n);
        break;
      case 'phone':
        box(-17,-59,34,59,red,ink,coral);
        e(0,-59,17,5,red);box(-14,-57,28,10,cream,bark,white);text(0,-54,'RING',ink);
        box(-13,-46,26,41,navy,bark,coral);
        for(let i=-1;i<=1;i++)for(let j=0;j<5;j++)
          box(-4+i*8,-45+j*8,8,8,(n%32>21&&lively)?lemon:sky,red,coral);
        r(-12,-30,8,2,ink);r(10,-26,3,6,lemon);
        if(lively){r(16,-45,17,40,red);for(let j=0;j<5;j++)r(18,-43+j*7,12,4,sky);}
        r(-4,-42,7,11,navy);r(-9,-42,4,9,ink);r(-10,-43,6,3,rose);r(-10,-35,6,3,rose);
        if(n%21<9){A.sparkle(a,21,-56,4,lemon);A.sparkle(a,-22,-50,3,cream);}
        break;
      case 'dog':
        box(-42,-64,84,64,clay,bark,sand);r(-45,-65,90,4,cream);
        for(let j=0;j<6;j++)r(-40+j*13,-60,2,59,'#ffecac66');
        for(const u of [-21,21]){
          box(u-17,-56,34,28,denim,ink,sand);r(u-16,-54,15,23,navy);
          r(u-18,-28,36,4,cream);A.pane(a,u-13,-19,26,15,true);
        }
        dog(a,n%65<31?-19:23,-31+t,n);
        break;
      case 'piano':
        A.scale(a,lively?wave(.12*n,11):0,0,1,()=>{
          box(-29,-46,58,34,wood,ink,sand);
          box(-25,-43,50,12,bark,ink,clay);
          r(-32,-50,64,5,ink);r(-33,-50,65,2,clay);
          for(const i of [-25,24]){r(i,-17,5,14,bark);e(i+2,-3,4,4,black);e(i+2,-3,2,2,honey);}
          box(-35,-30,70,13,ink,black);
          for(let i=0;i<16;i++){
            r(-32+4*i,-29,3,10,lively&&n%16===i?lemon:cream);
            if(![2,6].includes(i%7))r(-30+i*4,-29,3,6,black);
          }
          r(-6,-5,13,2,sun);r(-5,-11,2,6,honey);r(4,-11,2,6,honey);
          pigeon(a,13,-53,n);
        });
        break;
      case 'ladder':
        for(let j=0;j<2;j++){
          const x=j*36-27,y=j?-41:-68;
          for(const u of [0,18])line(x+u,-1,x+u+11,y,bark,4);
          for(let i=-4;i>y;i-=8){const v=x+11*i/y;line(v-1,i,v+19,i,beige,3);line(v,i-1,v+18,i-1,cream);}
          if(!j)pigeon(a,x+18,y-3+t,n);
        }
        if(lively)A.sparkle(a,-26+Math.trunc(n%32/3),-6-2*(n%30),4,lemon);
        break;
      case 'rug':
        for(const i of [-46,46])r(i,-53,3,51,wood);
        line(-46,-50,1,-46,ink,2);line(1,-46,48,-50,ink,2);
        for(let j=0;j<21;j++){
          const x=-30+j*3,t=wave(.17*n+j*.3,lively?3:1);
          r(x,-48+t,3,36,rose);r(x,-45+t,3,30,orange);
          r(x,-43+t,3,26,coral);r(x,-42+t,3,24,red);
          const dx=Math.abs(j-10);
          r(x,-31+t-dx,3,dx*2+1,lemon);r(x,-30+t-dx,3,dx*2-1,rose);
          if(j%2)r(x,-12+t,2,4,cream);
        }
        for(const i of [-24,24])r(i,-50,4,8,sun);
        break;
      case 'puddle':
        e(-5,-4,55,12,navy);e(-6,-5,53,10,lake);e(2,-5,46,9,sky);
        A.cloud(a,-17+wave(.09*n,7),-4,13,cream);
        r(15,-8+t,13,1,white);r(-44,-4,7,1,ice);
        e(36,-12,14,4,sand);pigeon(a,31,-13,n);
        if(lively)for(let i=0;i<3;i++)A.sparkle(a,18+wave(.12*n+i,12),-3+i*3,2,white);
        break;
      case 'van':
        box(-41,-39,80,31,blue,ink,ice);box(-45,-28,25,19,blue,ink,ice);
        f([[-43,-28],[-33,-40],[-20,-40],[-20,-28]],navy);
        f([[-40,-28],[-32,-37],[-23,-37],[-23,-28]],cyan);
        box(-13,-35,47,20,lake,ink,cream);r(-40,-14,74,3,white);
        for(let j=0;j<2;j++){
          A.wheel(a,j?23:-27,-9,7);
          r(-9,-33+9*j,39,6,navy);
          for(let i=0;i<5;i++){r(-7+8*i,-30+9*j,4,4,clay);e(-5+8*i,-33+9*j,4,3,bud);}
        }
        r(-46,-23,3,5,lemon);r(38,-17,3,5,red);
        if(lively)A.sparkle(a,-49,-23,5+t,lemon);
        break;
      case 'chairs':
        box(-41,-33,82,33,wood,bark,cream);r(-45,-35,90,4,red);
        for(let j=-1;j<=1;j++){
          A.chair(a,j*23,-36,lively&&j===0?sun:[teal,coral,blue][j+1]);
          A.pane(a,j*23-8,-24,16,16);
        }
        if(lively)pigeon(a,4,-46,n);
        break;
      case 'clock':
        r(-4,-42,8,41,ink);r(-3,-36,2,33,bud);
        e(0,-43,22,22,ink);e(0,-43,20,20,teal);e(0,-43,17,17,cream);
        for(let i=0;i<12;i++)e(wave(i*pi/6,14),-43+wave(i*pi/6+pi/2,14),1,1,ink);
        e(0,-43,2,2,honey);r(-11,-4,22,4,navy);
        if(lively)pigeon(a,8,-66,n);
        break;
      case 'trees':
        for(const i of [-25,25]){
          box(i-4,-30,8,29,wood,bark,sand);box(i-22,-62,44,42,grass,pine,bud);
          box(i-21,-61,40,36,deep,teal,green);r(i-20,-59,36,29,green);
          for(let j=0;j<19;j++)r(i-19+rnd(j,7)%31,-58+rnd(j,6)%27,4,2,j%2?bud:grass);
          if(i<0)pigeon(a,i,-65,n);
        }
        f([[27,-58],[35,-52],[27,-44],[20,-51]],red);
        line(27,-44,35,-30+t,white);r(31,-40,5,4,sun);
        break;
      case 'balloons':
        for(let j=0;j<7;j++){
          const x=wave(n*.12+j*4,lively?24:19),y=-39-j*4+wave(n*.16+j,4);
          line(0,-2,x,y,ink);e(x,y,8,10,navy);e(x,y-1,7,9,[coral,lemon,blue,orange,pink,cyan,red][j]);
          e(x-2,y-6,2,2,white);
        }
        r(-6,-5,14,6,bark);
        break;
      }
    });
  }
  const sight=i=>road[mod(i,road.length)];
  function street(a,offset,n,width=w,lively=-100){
    const {r,line,box}=a,X=width/2;
    A.skybox(a,80,width,offset*.07);
    for(let j=0;j<Math.ceil(width/55)+2;j++){
      const idx=Math.floor(offset*.45/55)+j;
      const x=j*55-mod(Math.round(offset*.45),55);
      const v=22+rnd(idx,18)%28;
      r(x,70-v,49,v,teal);r(x+1,71-v,45,v-1,sea);
      for(let i=0;i<4;i++)r(x+4+10*i,77-v,7,8,mist);
    }
    r(0,71,width,34,green);r(0,87,width,16,beige);
    r(0,103,width,3,cream);r(0,106,width,3,wood);r(0,109,width,54,navy);
    for(let j=0;j<Math.ceil(width/44)+2;j++)r(44*j-mod(Math.round(offset*1.7),44),117,26,3,cream);
    const low=Math.floor((offset-X-110)/step),high=Math.ceil((offset+X+110)/step);
    for(let i=low;i<=high;i++){
      const x=Math.round(X+step*i-offset),idx=mod(i,road.length);
      if(x<-112||x>width+108)continue;
      A.house(a,x-53,82,89,35+rnd(idx,1)%20,[sand,shell,clay,beige][idx%4],idx%4===1);
      A.tree(a,x+60,84,1.2,idx%2?bud:green,idx%3===1);
      A.hedge(a,x-75,87,57);
      if(idx%3)A.hedge(a,x+28,87,42);
      A.shadow(a,x,99,41,3);mark(a,sight(i),x,98,n,lively===i);
    }
  }
  return {street,mark,road,step,sight,dog,pigeon};
})();
