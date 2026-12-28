/* Hand-painted at walking resolution. The plan and the street both use
   the same ground coordinates, roof colors and pieces of furniture. */
'use strict';
window.FarmLotArt=(()=>{
  const G=FarmLotGoods,B=FarmLotBuild,S=FarmSkyArt;
  const C={...S.C,leaf:'#3e8260',bark:'#694134',honey:'#ffb351',clay:'#ba6951',edge:'#432939',white:'#fffceb',
    moss:'#88bd6b',paper:'#fee7b4',cocoa:'#744039',umber:'#43273b',grass:'#69ad71',sun:'#fcda62'};
  const {ink,black,blue,red,pink,sky,leaf,wood,cream,pearl,white,gold,teal,pine,sand,mint,grape,rust,plum,orange,shadow,edge,umber}=C;
  const roofs=[
    ['#7d2f43','#bd4140','#ed6a4b','#ffa363'],['#343b6b','#375e98','#528fc2','#8dd0dd'],
    ['#224a4c','#287067','#44a586','#91da98'],['#944336','#c96934','#ed993e','#ffce66'],
    ['#64304b','#a04368','#d95a88','#ff99a5'],['#463361','#6b5195','#9372b7','#cba5e6']
  ];
  // turf, shade, verge, trees, leaves, light, path, worn, edge, flowers
  const season=[
    ['#d3e7e1','#b5cfda','#e9f6ed','#39716b','#5e9683','#b0d4b3','#efd2aa','#ddb694','#b58477','#cc464a'],
    ['#87c779','#61ab6b','#a5da83','#447e56','#62ad5a','#a1ce57','#f6d697','#efb975','#c38454','#ffa3b2'],
    ['#68b15c','#488d4e','#8cc45c','#245d4a','#358154','#7cb548','#f1ca80','#ddaa61','#b6764e','#fff58c'],
    ['#b9b45e','#8f974c','#d0c66a','#993f39','#d46738','#ee9c44','#f4c47d','#df995a','#b56645','#ffe587']
  ];
  const noise=FarmArt.noise;
  const w=590,h=466,dx=106,dy=94;
  const xy=i=>({x:83+(i%5)*dx,y:118+Math.floor(i/5)*dy});
  const theme=q=>season[G.season(q.day)];
  function tree(a,x,y,z,n,small=false){
    const {r,e,box,line}=a,d=small?11:16,b=y-(small?21:32);
    e(x,y,d,4,shadow);box(x-4,b,9,y-b,wood,edge,sand);
    line(x-1,b+8,x-7,b-1,edge,3);
    for(let [i,j,v] of [[-1,1,0],[1,1,1],[0,0,2],[-1,-1,3],[1,-1,4],[0,-2,5]]){
      let u=x+Math.round(i*d*.7),t=b+Math.round(j*d*.57),s=d-noise(n,v)%3;
      e(u,t,s,s-1,z[3]);e(u,t-3,s-1,s-2,z[4]);e(u-3,t-5,s-4,s-6,z[5]);
      r(u-s+4,t-6,4,2,z[5]);r(u+4,t,3,2,z[3]);
      if(z===season[0]){e(u-1,t-s+3,s-3,3,white);r(u-7,t-s+4,2,4,white);}
      if(z===season[1]){e(u-5,t-6,3,2,pink);r(u-6,t-8,2,2,pearl);}
    }
  }
  function grass(a,w,h,z,seed=1){
    const {r,e}=a;r(0,0,w,h,z[0]);
    for(let i=0;i<w*h/51;i++){
      let x=noise(i,seed)%w,y=noise(i,seed+8)%h;
      if(!(i%6))e(x,y,9,3,z[1]);
      r(x,y,4,1,i%2?z[1]:z[2]);r(x+1,y-2,1,2,z[2]);r(x+3,y-1,1,1,z[2]);
      if(i%17===0){r(x,y-4,1,4,leaf);r(x-1,y-5,3,2,z[9]);r(x,y-6,1,1,white);}
    }
  }
  function path(a,x,y,w,h,z){
    const {r}=a;
    r(x-2,y-2,w+4,h+4,z[8]);r(x-1,y-1,w+2,h+2,z[7]);r(x,y,w,h,z[6]);
    for(let j=0;j<w*h/36;j++){
      let u=x+noise(j,x+3)%(w-5),v=y+noise(j,y+4)%(h-1);
      r(u,v,3+j%3,1,j%3?z[7]:cream);
      if(!((j+3)%5))r(u+1,v+2,2,1,z[8]);
    }
  }
  function fence(a,x,y,w){
    const {r,box}=a;
    for(let j of [0,6]){r(x,y-j-5,w,4,edge);r(x,y-j-5,w,2,sand);}
    for(let i=x;i<=x+w-4;i+=11){box(i,y-14,5,16,wood,edge,sand);r(i+1,y-15,3,2,cream);}
  }
  function lamp(a,x,y,on=true){
    const {r,e,box}=a;
    e(x,y,6,2,shadow);r(x-2,y-27,5,28,ink);r(x-1,y-27,1,26,wood);
    if(on)e(x,y-29,16,15,'#ffd8712e');
    box(x-5,y-34,11,12,on?gold:teal,ink,on?white:mint);
    r(x-2,y-31,4,7,on?pearl:pine);r(x-7,y-36,15,4,ink);r(x-4,y-38,9,3,wood);r(x-1,y-40,3,2,ink);
    r(x-4,y-3,9,4,ink);
  }
  function pennants(a,x,y,u,v,night=false){
    const {r,line,f,e}=a,steps=Math.floor(Math.abs(u-x)/10);
    let old=[x,y];
    for(let i=1;i<=steps;i++){
      const t=i/steps,h=Math.round(x+(u-x)*t),k=Math.round(y+(v-y)*t+Math.sin(Math.PI*t)*6);
      line(...old,h,k,edge);old=[h,k];
      if(night){e(h,k+3,5,5,'#ffbd4240');e(h,k+3,2,2,i%3?gold:white);}
      else f([[h-3,k+1],[h+2,k+1],[h,k+7]],[red,blue,gold,teal,pink][i%5]);
    }
  }
  function flowers(a,x,y,w,n=0){
    const {r,e,box}=a;
    e(x+w/2,y,w/2+2,3,shadow);box(x,y-7,w,8,rust,edge,sand);r(x-1,y-7,w+2,2,wood);
    for(let i=3;i<w-1;i+=5){
      const v=y-noise(n,i)%5-9;
      e(x+i,y-7,4,3,leaf);r(x+i,v,1,5,pine);e(x+i,v,3,2,[white,gold,pink,red][(i+n)%4]);r(x+i,v-1,1,2,orange);
    }
  }
  function board(a,x,y,txt,paint=teal){
    const w=txt.length*4+10+2*(txt.match(/[MWN]/g)||[]).length;
    a.box(x-w/2,y-1,w,11,paint,edge,cream);a.text(x,y+3,txt,white);
  }
  function plaque(a,x,y,k,shade=false){
    const {r,box,e}=a;
    e(x,y,12,3,shadow);box(x-2,y-14,5,15,wood,edge,cream);board(a,x,y-21,k,shade?pine:plum);
  }
  return {C,roofs,season,noise,w,h,dx,dy,xy,theme,tree,grass,path,fence,lamp,pennants,flowers,board,plaque};
})();
