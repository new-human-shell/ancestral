/* The open half of the yard. The two sabals share one bed of river stones. */
'use strict';
window.FarmWilmingtonGarden=a=>{
  const {canvas,w,r,e,f,noise,frame,front,block,look,box,linen}=a;
  const {line}=FarmPlacesArt.kit(canvas);
  const bark='#5e4240',oak='#96705a',sun='#d9aa74',pine='#204f43',leaf='#468748',lime='#aacb54',
    shade='#24364f36',steel='#486264',metal='#82a59b',glint='#cce0c1';

  function foliage(x,y,size){
    const n=noise(x,y),mid=n%2?leaf:'#5e9548';
    e(x,y,size,size,pine);
    e(x-1,y-1,size-1,size-1,'#31694a');
    e(x-2,y-3,size-2,size-3,mid);
    for(let j=0;j<size;j++){
      const u=x-size+noise(x,j)%(size*2-2),v=y-1-noise(j,y)%size;
      r(u,v,j%3+1,2,j%3?'#80ae44':lime);
      r(u-1,v+2,2,1,mid);
    }
  }
  function fence(){
    r(0,0,w,31,pine);
    for(let x=0;x<w+12;x+=13)foliage(x,noise(x,17)%13,8+noise(x,18)%8);
    for(const x of [22,116,169,270,411,475,621,720]){
      const dx=noise(x,12)%19-9;
      line(x-4,24,x+dx-4,-5,bark,8);line(x-3,24,x+dx-3,-5,oak,3);
      line(x,14,x+15,-2,bark,4);line(x,14,x+15,-2,oak,2);
    }
    r(0,29,w,7,shade);
    for(const y of [15,25])frame(0,y,w,4,oak,bark);
    for(let x=0;x<w;x+=6){
      const n=noise(x,4),top=10+n%3;
      r(x,top,5,31-top,bark);r(x+1,top-1,3,30-top,n%2?'#ad8969':'#998273');
      r(x+1,top,1,16,'#c6ab83');r(x+2,16,1,1,bark);r(x+2,26,1,1,bark);
      r(x+2,31,4,n%4+1,shade);
    }
    for(let x=3;x<w;x+=48){
      frame(x,7,7,25,oak,bark);r(x+1,8,2,21,sun);r(x,7,7,2,'#e9c998');
    }
    block('fence',0,28,w,5);
    for(const x of [3,w-10]){
      r(x-1,28,9,438,bark);r(x+1,28,5,438,oak);
      for(let y=32;y<466;y+=6){
        r(x,y,6,5,'#b69477');r(x,y,2,5,'#dfba82');r(x+5,y,1,5,'#806551');
        if(y%48===32){frame(x-1,y-5,9,11,oak,bark);r(x,y-4,7,3,sun);}
      }
      block('fence',x-1,30,9,436);
    }
    for(const [x,y,n] of [[42,27,6],[178,27,4],[255,26,5],[376,25,3],[479,24,3],
      [9,94,3],[9,204,4],[9,382,2],[w-11,132,3],[w-11,260,4],[w-11,442,3]]){
      for(let j=0;j<n;j++){
        const side=y>30,u=side?x:x+j*11,v=side?y+j*12:y;
        e(u+3,v+3,12,5,shade);foliage(u,v-3,6+noise(u,v)%4);
      }
    }
    // Copper sun on the long stretch of weathered pickets.
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6;
      line(448,20,448+9*Math.cos(t),20+9*Math.sin(t),'#a2492f',2);
    }
    e(449,21,6,6,bark);e(449,20,5,5,'#c75a33');e(448,19,4,4,'#ed993c');
    r(446,18,1,2,bark);r(450,18,1,2,bark);r(447,21,3,1,bark);
  }
  function vegetables(){
    e(557,47,14,4,shade);
    frame(550,30,15,17,'#2a8271',pine);r(552,31,3,14,'#51a37b');
    frame(548,28,19,4,pine);r(549,29,17,1,'#87c994');
    for(const x of [510,568]){
      e(x+21,58,23,5,shade);
      frame(x,42,40,17,metal,steel);frame(x+1,41,38,10,'#755048',glint);
      for(let i=0;i<3;i++)r(x+2,51+3*i,36,1,glint);
      for(let j=0;j<18;j++){
        const u=x+2+noise(j,x)%35,v=43+noise(x,j)%6;
        r(u,v,2,1,oak);
        if(x===510)continue;
        const h=8+noise(u,v)%17;
        line(u,v,u-3,v-h,leaf,2);
        for(let k=3;k<h;k+=4){
          const d=k%8===3?-1:1;
          line(u-1,v-k,u+d*4,v-k-4,pine,2);
          line(u-1,v-k-1,u+d*4,v-k-5,k%3?lime:'#e0d963',2);
        }
      }
      block('raised-bed',x,41,40,18);front(x,59,40,x===510?7:17);
    }
    block('barrel',550,39,15,8);
    look('wilm-garden',580,71,'Raised beds','Good thing we put the mint in its own box.',box(566,24,43,36));
  }
  function shed(){
    e(672,86,43,7,shade);
    frame(634,39,75,48,'#d8b785',bark);
    r(636,40,71,6,'#ab866a');r(695,41,13,44,'#736875');
    for(const x of [644,669]){
      frame(x,46,25,40,'#908688','#524858');r(x+2,47,1,36,'#bcb1a3');
      r(x+5,48,18,34,'#998f90');r(x+6,49,16,32,'#92898c');
    }
    for(const x of [664,671]){r(x,62,2,8,bark);r(x,62,1,6,linen);}
    frame(696,48,11,14,'#4a5264','#bfb2aa');r(697,50,8,4,'#778990');
    f([[630,42],[642,20],[697,20],[712,42]],'#453c49');
    f([[633,40],[643,22],[696,22],[709,40]],'#787583');
    for(let x=646;x<698;x+=10)line(x,22,x-4,38,'#9894a0');
    f([[631,42],[665,22],[701,42]],'#474153');
    f([[636,41],[665,25],[695,41]],'#a89b93');
    for(let y=30;y<41;y+=4)r(665-(y-25),y,2*(y-25),1,'#867978');
    line(631,40,665,21,'#daccc0',2);line(665,21,700,40,'#c6b5ad',2);
    block('shed',634,34,75,53);front(630,87,83,67);
  }

  function palm(x,y,height=60,lean=4){
    if(window.FarmMaterials?.prop('tree',x,y,{block:'palm',w:31,h:height+18,label:'Palm'})===false)return false;
    const top=y-height,cx=x+lean;
    f([[x-4,y],[x+3,y+2],[x+height-6,y-16],[x+height-12,y-20]],shade);
    for(let i=-1;i<=1;i++){
      e(x+height-9+i*11,y-18-i*3,12,6,shade);
      e(x+height-13+i*10,y-12-i*3,8,3,shade);
    }
    e(x,y,10,3,'#31224055');
    // Alternating leaf bases leave a diagonal weave on the trunk.
    for(let i=0;i<height;i+=5){
      const v=y-i,u=x+Math.round((cx-x)*i/height);
      r(u-4,v-5,9,6,bark);r(u-3,v-5,6,5,oak);
      r(u-3,v-5,2,4,sun);
      if(i>height/3)for(const d of [-1,1]){
        line(u,v,u+5*d,v-6,bark,2);
        line(u,v-1,u+5*d,v-7,d<0?'#f2ca89':sun);
      }
    }
    // Each folded fan grows from a long, bare stalk and splits at its tips.
    const fans=[[-20,10],[0,20],[20,13],[-25,-3],[26,-1],[-15,-15],[11,-19],[0,-21],[-12,4],[14,5],[2,12]];
    fans.forEach(([dx,dy],i)=>{
      const t=Math.atan2(dy,dx),u=cx+dx*.46,v=top+dy*.46;
      line(cx,top,u,v,pine,3);line(cx,top,u,v,i<3?oak:lime);
      for(const outline of [true,false])for(let j=-6;j<=6;j++){
        const angle=t+j*.128,reach=10+noise(i,j+x)%7;
        const endX=u+reach*Math.cos(angle),endY=v+reach*Math.sin(angle)+3;
        if(outline)line(u,v,endX,endY,pine,2);
        else{
          line(u,v,endX,endY-1,i<3?'#357250':j%2?leaf:'#79ae3e');
          if(i>=3&&j%3===0)line(u,v,(endX+u)/2,(endY+v)/2-1,lime);
        }
      }
    });
    block('palm',x-5,y-4,11,7);
    front(Math.min(cx,x)-5,y,16,height+8);
    return true;
  }
  fence();
  vegetables();
  shed();
  e(352,99,25,37,'#8c735b');
  const stones=[bark,oak,sun,'#b1a185','#e4c899'];
  for(let i=0;i<690;i++){
    const dx=noise(i,7)%51-25,dy=noise(9,i)%75-37;
    if((dx/25)**2+(dy/37)**2>1)continue;
    r(352+dx,99+dy,2+i%2,2,stones[i%5]);r(352+dx,99+dy,1,1,'#fff9bc69');
  }
  for(const [kind,x,y,size] of [['sandstone',338,94,.35],['limestone',367,108,.5],['granite',351,130,.6]]){
    if(window.FarmMaterials?.prop(kind,x,y,{w:18,h:14,size})!==false)FarmTown.creekStone({rect:r,ellipse:e},{kind,x,y});
  }
  palm(357,83,56);palm(336,114,62,-5);
  return {palm};
};
