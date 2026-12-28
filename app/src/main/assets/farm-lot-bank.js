/* The other side of the tracks. Every project here is visible from
   the landing. The park can have all six at once. */
'use strict';
window.FarmLotBank=(()=>{
  const A=FarmLotArt,B=FarmLotBuild,G=FarmLotGoods,S=FarmLotShops;
  const {ink,black,blue,red,pink,sky,leaf,wood,cream,pearl,white,gold,teal,pine,sand,mint,grape,rust,plum,orange,shadow,edge,umber,
    bark,honey,paper,cocoa,sun,grass,moss,clay,mist,royal,deep,violet,sea,pool}=A.C;
  const works=[
    ['A footbridge',85,'The bridge has a handrail at exactly the right height for somebody who’s still learning how to walk.',
      'Luna lets go of your hand for the first time halfway over it. She gets three boards farther and sticks her hand behind her without looking back.'],
    ['A little ferry',150,'A short trip. The boat waits on the far bank until someone would like to come back.',
      'The first passenger pays for a round trip and rides it without getting off. The next three do exactly the same thing.'],
    ['A station clock',230,'Four faces so you can see the time from either platform or either side of the river.',
      'For the last minute of every day there is a small argument about which face of the clock to believe.'],
    ['A wheel with eight cars',320,'At its highest point, for about three seconds, you’ll be able to see the ocean.',
      'Breezy lowers her camera just as the wheel gets to the top. At the bottom she buys two more tickets.'],
    ['A night train',440,'The very last train will wait until the last person on the far side has crossed the bridge.',
      'The engineer blows the whistle once. Every light in the apartment building comes on. She goes slightly red.'],
    ['The sky room',620,'A telescope on the roof of the little round building. You’ll be able to see the moons of Jupiter.',
      'A child who has already had two turns goes to the end of the line again. “What if they moved?”']
  ];
  const names=['Luna','Sakura','Erin','Breezy','Debbie','Isha'];
  const made=(i,q=B.state())=>!!(q.bank&(1<<i));
  const count=(q=B.state())=>works.filter((_,i)=>made(i,q)).length;
  const available=(q=B.state())=>q.day>=3;
  function invest(i){
    const q=B.state();
    if(!Number.isInteger(i)||!works[i]||!q.started||!available(q)||made(i,q)||q.coins<works[i][1])return false;
    const ok=B.save(q,{coins:q.coins-works[i][1],bank:(q.bank||0)|(1<<i)});
    if(ok){B.stamp('bank'+i,'At the landing · '+works[i][0]);B.refresh();}
    return ok;
  }
  const W=432,H=256;
  function skyline(a,q,dark){
    const {r,e,f,line,box,fade}=a,z=A.theme(q);
    fade(0,85,dark?[ink,grape,pink]:[sky,pool,mist,cream]);
    e(208,21,19,19,dark?'#ffffdf30':'#fffcd363');e(208,21,12,12,dark?pearl:gold);
    if(dark)e(212,17,10,11,grape);
    if(dark)for(let i=0;i<62;i++)r(A.noise(i,51)%W,A.noise(i,52)%49,1,1,white);
    for(let i=0;i<12;i++){
      let x=i*38-7,y=72-A.noise(i,32)%16;
      box(x,y,45,31,dark?deep:z[4],ink,z[5]);
      f([[x-2,y],[x+15,y-11],[x+45,y]],dark?ink:rust);
      for(let j=0;j<4;j++)r(x+5+j*8,y+4,4,6,(i+j)%3?dark?gold:cream:sky);
    }
    if(made(2,q)){
      box(95,29,28,63,cocoa,ink,honey);
      f([[90,31],[109,5],[127,31]],deep);r(108,1,2,10,ink);
      for(let i=0;i<3;i++)box(99+7*i,57,5,18,teal,edge,mint);
      e(109,42,13,13,edge);e(109,42,11,11,cream);line(109,42,109,33,black,2);line(109,42,116,46,rust,2);
      for(let i of [-1,1]){r(109+9*i,42,1,1,edge);r(109,42+i*9,1,1,edge);}
    }
    if(made(5,q)){
      e(381,59,27,30,ink);e(381,59,25,28,teal);e(377,54,19,20,blue);box(354,57,55,26,cream,edge,sand);
      line(373,47,398,19,ink,10);line(375,48,400,20,silver(),6);e(405,21,7,7,ink);e(406,20,4,4,mint);
      for(let x=359;x<405;x+=12)S.windowFrame(a,x,62,dark,8);
    }
    r(0,83,W,15,ink);r(0,83,W,3,silver());r(0,89,W,4,wood);
    if(made(4,q))for(let x=8;x<W;x+=23){r(x,85,5,7,bark);r(x,86,4,1,cream);}
    r(0,93,W,71,dark?royal:blue);
    for(let i=0;i<130;i++){
      let x=A.noise(i,61)%W,y=94+A.noise(i,62)%69;
      r(x,y,3+A.noise(i,64)%18,1,i%2?dark?sea:pool:dark?deep:teal);
    }
    if(made(0,q)){
      for(let i=0;i<24;i++){
        let x=133+Math.round(i*1.5),v=92+3*i;
        r(x,v,39,3,edge);r(x,v,38,2,sand);
        if(i%4===0)for(let d of [0,35])box(x+d,v-15,5,20,bark,ink,cream);
      }
      for(let j of [0,36])line(133+j,77,169+j,147,cocoa,3);
    }
    for(let i=0;i<4;i++){
      const x=55+i*103;
      if(made(i+1,q))for(let j=0;j<16;j++)r(x+A.noise(i,j)%8-4,94+4*j,9,1,j%3?gold:pearl);
    }
  }
  function silver(){return A.C.silver;}
  function rim(a,x,y,t,dark=false){
    const {r,e,line,box}=a;
    for(let i of [-1,1]){line(x,y,x+i*18,y+36,ink,5);line(x+1,y,x+i*18+1,y+36,red,3);}
    for(let j=0;j<8;j++){
      const theta=t*.021+j*Math.PI/4,u=Math.round(x+31*Math.cos(theta)),v=Math.round(y+31*Math.sin(theta));
      line(u,v,x+31*Math.cos(theta+.785),y+31*Math.sin(theta+.785),dark?gold:plum,2);
      line(x,y,u,v,cream);
      r(u,v-2,2,6,ink);box(u-5,v+2,12,9,[red,teal,orange,sky][j%4],ink,white);r(u-3,v+4,8,3,dark?gold:mist);
    }
    e(x,y,6,6,ink);e(x,y,4,4,gold);e(x-1,y-1,2,2,white);
  }
  function train(a,x,y,dark){
    const {r,e,box}=a;
    for(let j=0;j<4;j++){
      let u=x-j*40;
      box(u-36,y-16,40,14,j%2?teal:red,ink,cream);
      for(let v=u-33;v<u;v+=8)r(v,y-13,5,5,dark?gold:mist);
      r(u-34,y-6,35,2,gold);for(let v of [-29,-5])e(u+v,y-2,3,3,ink);
    }
    box(x+1,y-10,15,8,deep,ink,sand);r(x+9,y-19,4,13,edge);r(x+6,y-20,10,4,ink);e(x+16,y-7,3,3,white);
    for(let j=0;j<5;j++)e(x+11-j*7,y-24-j*4,3+j,3+j,'#fffae985');
  }
  function boat(a,x,y,dark=false){
    const {r,box,e,f,line}=a;
    e(x,y+1,26,3,'#161c4c55');f([[x-24,y-11],[x+24,y-11],[x+16,y],[x-19,y]],ink);
    r(x-20,y-9,40,5,red);r(x-18,y-5,35,2,gold);
    box(x-14,y-25,28,16,cream,edge,white);r(x-17,y-26,34,4,teal);
    for(let i=-1;i<=1;i++)box(x+i*8-3,y-21,7,8,dark?gold:sea,edge,dark?pearl:mint);
    r(x+1,y-35,2,11,edge);f([[x+3,y-35],[x+11,y-31],[x+3,y-29]],gold);
  }
  function current(a,q,t,dark){
    if(made(3,q))rim(a,302,44,t,dark);
    if(made(4,q))train(a,(t*2+63)%(W+186)-18,85,dark);
    for(let i=0;i<24;i++)a.r((i*97+t*2)%W,97+i%17*3,5+i%6,1,dark?blue:mint);
    if(made(1,q))boat(a,274+Math.round(46*Math.sin(t*.026)),128+FarmSkyArt.pulse(t,2),dark);
    for(let j=0;j<9;j++)a.r(198+FarmSkyArt.pulse(t+j*3,7),98+j*6,15,1,cream);
  }
  return {W,H,works,names,made,count,available,invest,skyline,current,boat,train,rim};
})();
