/* Twelve different facades, painted from their foundations up. */
'use strict';
window.FarmLotShops=(()=>{
  const A=FarmLotArt,G=FarmLotGoods;
  const {black,ink,blue,red,pink,sky,leaf,wood,cream,pearl,white,gold,teal,pine,sand,mint,grape,rust,plum,orange,shadow,edge,umber,
    bark,honey,paper,cocoa,sun,grass,moss,clay,mist}=A.C;
  function tiles(a,x,y,w,h,z,snow=false){
    const {r,e,f,line}=a;
    f([[x+10,y-h],[x+w-10,y-h],[x+w,y],[x,y]],edge);
    for(let j=0;j<h-1;j+=5){
      let v=y-h+j+1,u=x+1+Math.round((h-j)*9/h),n=w-2*(u-x);
      r(u,v,n,5,z[0]);r(u+1,v,n-2,4,z[1]);r(u+1,v,n-2,3,z[2]);r(u+1,v,n-2,1,z[3]);
      for(let i=u+(j%2?4:8);i<u+n-3;i+=8)r(i,v+1,1,3,z[1]);
      if(snow&&j===0)r(u-1,v-2,n+2,4,white);
    }
    r(x,y,w,4,edge);r(x+1,y,w-2,2,z[1]);r(x+1,y,w-2,1,z[3]);
    if(snow){r(x+1,y-2,w-2,3,white);for(let i=x+2;i<x+w-1;i+=12)r(i,y,2,3,white);}
  }
  function awning(a,x,y,w,z){
    const {r,e,box}=a;
    box(x-1,y-1,w+2,11,edge,edge);
    for(let j=0;j<w;j+=7){
      const c=j%2?cream:z[2],s=j%2?sand:z[1];
      r(x+j,y,7,8,c);r(x+j,y,7,2,j%2?white:z[3]);r(x+j,y+6,7,4,s);
      e(x+j+3,y+9,4,3,edge);e(x+j+3,y+8,3,3,c);
    }
  }
  function kite(a,x,y,m=0){
    const {r,e,line,f}=a;
    line(x,y+8,x+4,y+12,ink);line(x+4,y+12,x-1,y+18,ink);
    f([[x-7,y],[x,y-8],[x+7,y],[x,y+10]],ink);
    f([[x-6,y],[x,y-7],[x,y+8]],m?teal:red);
    f([[x+6,y],[x,y-7],[x,y+8]],m?gold:cream);
    r(x-5,y,11,1,sand);r(x+2,y+12,6,2,m?pink:blue);r(x-3,y+16,4,2,pink);
  }
  function token(a,k,x,y){
    const {r,e,box,line,f}=a;
    switch(k){
      case 'fruit':e(x,y-3,4,4,leaf);e(x,y-4,3,3,gold);r(x-1,y-9,4,4,sun);r(x,y-11,1,3,wood);r(x+1,y-11,4,2,leaf);r(x-2,y-6,2,2,pearl);break;
      case 'wood':for(let i=0;i<3;i++)box(x-8+i%2*2,y-3-i*3,15,4,wood,edge,sand);break;
      case 'cloth':box(x-5,y-12,11,12,red,edge,pink);r(x-3,y-11,1,9,cream);r(x+2,y-11,2,10,pink);r(x-5,y-4,10,1,cream);break;
      case 'paper':box(x-6,y-11,13,12,mist,ink,pearl);r(x-4,y-10,10,9,pearl);for(let j=0;j<3;j++)r(x-2,y-9+j*2,6,1,wood);break;
      case 'pie':e(x,y-3,8,3,edge);e(x,y-4,7,3,gold);e(x,y-5,5,2,clay);for(let i=-3;i<=3;i+=3)r(x+i,y-7,1,5,cream);break;
      case 'seat':for(let i of [-5,3])box(x+i,y-9,4,10,wood,edge,sand);
        e(x,y-10,8,4,edge);e(x,y-11,7,3,honey);e(x,y-12,5,2,cream);break;
      case 'kite':kite(a,x,y-10);break;
      case 'book':box(x-6,y-12,13,12,teal,edge,mint);r(x-4,y-10,1,8,cream);r(x-1,y-9,6,3,gold);r(x-2,y-3,7,2,paper);break;
    }
  }
  function shelf(a,x,y,w){
    const {box,r}=a;
    box(x,y-17,w,18,umber,bark,sand);
    for(let i=0;i<2;i++){
      for(let j=2;j<w-3;j+=4){
        const h=4+A.noise(i,j)%3;
        r(x+j,y-i*8-h-2,3,h,[teal,gold,red,mint,sky,pink][(i+j/4|0)%6]);
        r(x+j,y-i*8-5,2,1,paper);
      }
      r(x+1,y-1-i*8,w-2,1,sand);
    }
  }
  function windowFrame(a,x,y,night,w=13){
    const {box,r}=a;
    box(x,y,w,16,night?gold:pine,edge,night?white:teal);r(x+2,y+2,w-4,8,night?cream:teal);
    r(x+4,y+2,2,9,night?white:mint);r(x+w/2,y,1,15,edge);r(x,y+7,w,2,edge);
    r(x-1,y+15,w+2,2,sand);
  }
  function parts(a,x,y,w,main,z,upper,on,snow){
    const {box,e,r,f,line}=a,u=x-w/2,v=y-34-upper;
    box(u,v,w,36+upper,main,edge,cream);
    for(let j=u+3;j<u+w-2;j+=8)r(j,v+2,1,32+upper,'#6a322435');
    r(u,y-6,w,7,edge);r(u+2,y-5,w-4,3,wood);
    for(let i of [-1,1])box(x+i*(w/2-2)-2,v,5,34+upper,cocoa,edge,sand);
    box(x-8,y-24,16,24,edge,black);r(x-6,y-22,12,20,wood);r(x-5,y-21,10,10,on?gold:teal);
    r(x+2,y-8,3,2,gold);box(x-10,y-2,20,5,sand,edge,cream);
    for(let i of [-1,1])windowFrame(a,x+i*19-6,y-24,on);
    if(upper>10){
      box(u-1,v,w+2,13,z[1],edge,z[3]);
      for(let i of [-1,0,1])box(x+i*15-4,v+2,9,8,on?gold:teal,edge,on?white:mint);
    }
    tiles(a,u-5,v-1,w+10,15,z,snow);
  }
  function wheel(a,x,y,R,z,t=0){
    const {r,e,line}=a;
    e(x,y,R+1,R+1,ink);e(x,y,R,R,z[1]);e(x,y,R-2,R-2,cream);e(x,y,R-3,R-3,z[0]);
    for(let j=0;j<8;j++){
      const theta=(j+t)*Math.PI/4;
      line(x,y,x+(R-1)*Math.cos(theta),y+(R-1)*Math.sin(theta),z[3],2);
    }
    e(x,y,4,4,edge);e(x,y,3,3,sand);e(x-1,y-1,1,1,white);
  }
  function house(a,x,y,b,q,night){
    const {r,e,f,line,box,text}=a,z=A.roofs[b.color],p=A.theme(q),snow=G.season(q.day)===0;
    const level=b.level,t=b.type,upper=level===3?13:0,on=night&&!b.closed;
    const main=[cream,paper,sand][G.stage(t)];
    e(x,y,39,8,shadow);
    if(t==='pear'){
      A.tree(a,x-12,y-14,p,7);
      for(let i=0;i<11;i++)token(a,'fruit',x-36+A.noise(3,i)%43,y-33-A.noise(4,i)%26);
      if(level>1){
        A.tree(a,x+18,y-9,p,9,true);
        for(let i=0;i<4;i++)token(a,'fruit',x+8+i*6,y-22-i%2*6);
      }
      for(let m=0;m<level;m++){
        let u=x-25+m*19,v=y-m%2*3;
        box(u,v-12,20,13,wood,edge,sand);
        for(let i=0;i<3;i++)token(a,'fruit',u+4+i*6,v-9-i%2*3);
        r(u,v-7,20,2,sand);
      }
      for(let j=0;j<2;j++)line(x+21+j*8,y-2,x+13+j*8,y-41,edge,3);
      for(let j=1;j<7;j++)line(x+23-j,y-j*6,x+29-j,y-j*6,sand,2);
      A.board(a,x+14,y-29,'PEARS',z[0]);
    }else if(t==='yard'){
      parts(a,x+6,y-5,50,sand,z,upper,on,snow);
      box(x-8,y-28,34,24,plum,edge,wood);
      for(let i=0;i<3;i++)token(a,'wood',x+7,y-5-i*7);
      for(let i=0;i<level+1;i++){
        let u=x-29+i*5,v=y-i*3;line(u,v,u-6,v-30,edge,6);line(u+1,v,u-5,v-28,i%2?wood:sand,4);
      }
      rowLogs(a,x-7,y+3);A.board(a,x+7,y-40,'WOOD',z[0]);
    }else if(t==='loom'){
      parts(a,x,y,58,paper,z,upper,on,snow);
      for(let i=0;i<5;i++){
        let u=x-23+i*10,v=y-33,h=12+i%2*5;
        box(u,v,10,h,[pink,sky,teal,gold,red][i],edge,pearl);r(u+2,v+2,1,h-3,cream);r(u+6,v+h-4,2,2,white);
      }
      token(a,'cloth',x-20,y);token(a,'cloth',x+23,y+2);
    }else if(t==='mill'){
      parts(a,x+3,y-2,52,cream,z,upper,on,snow);
      box(x-38,y-8,37,12,blue,ink,mint);
      for(let i=1;i<8;i++)r(x-37+i*4,y-i%3*2,3,1,pearl);
      wheel(a,x-22,y-17,17,z);
      for(let i=0;i<level;i++)token(a,'paper',x+15+i*4,y-i*3);
      A.board(a,x+8,y-36,'PAPER',z[0]);
    }else if(t==='oven'){
      box(x+14,y-upper-58,11,27,clay,edge,sand);box(x+11,y-upper-58,17,6,red,edge,sand);
      parts(a,x,y,58,sand,z,upper,on,snow);awning(a,x-28,y-35,56,z);
      box(x-27,y-11,54,14,wood,edge,cream);
      for(let i=-1;i<=1;i++)token(a,'pie',x+i*17,y-10);
      r(x-25,y-6,50,2,sand);A.board(a,x,y-45-upper,'PIE',z[0]);
    }else if(t==='shop'){
      parts(a,x,y-5,54,sand,z,upper,on,snow);A.board(a,x,y-40,'STOOLS',z[0]);
      for(let i=0;i<4;i++)token(a,'seat',x-27+i*18,y+2-i%2*4);
      line(x-24,y-27,x+21,y-27,wood,2);
      for(let i=0;i<5;i++){r(x-21+i*10,y-25,2,8,edge);r(x-23+i*10,y-25,7,3,mist);}
    }else if(t==='kite'){
      parts(a,x-1,y,52,cream,z,upper,on,snow);
      for(let i=0;i<3;i++){
        let u=x-17+i*18,v=y-38-i%2*13;
        line(u,y-3,u+5,v,edge);kite(a,u+5,v,i%2);
      }
      A.board(a,x,y-16,'KITES',z[0]);
    }else if(t==='book'){
      if(upper)box(x-18,y-61,36,15,z[2],edge,cream);
      for(let i of [-1,1])wheel(a,x+i*20,y-6,9,z);
      box(x-31,y-37,62,29,wood,edge,sand);
      shelf(a,x-28,y-11,56);awning(a,x-34,y-39,70,z);
      tiles(a,x-33,y-39,66,10,z,snow);
      A.board(a,x,y-51,'BOOKS',z[0]);
    }
    else if(t==='tea'){
      parts(a,x,y-13,48,paper,z,upper,on,snow);
      awning(a,x-28,y-47,56,z);
      for(let i of [-1,1]){
        const u=x+i*16;
        box(u-3,y-12,7,14,wood,edge,sand);
        e(u,y-14,13,6,edge);e(u,y-15,12,5,paper);
        e(u,y-16,5,3,z[1]);r(u-2,y-22,5,6,white);r(u-1,y-21,3,1,wood);
        token(a,'seat',u+i*13,y+3);
      }
      A.board(a,x,y-56,'TEA',z[0]);
    }else if(t==='horse'){
      r(x-1,y-71,3,55,edge);f([[x+1,y-71],[x+17,y-67],[x+1,y-63]],red);
      e(x,y-7,35,10,edge);e(x,y-9,34,10,z[1]);e(x,y-10,31,8,sand);
      for(let i=-2;i<=2;i++){
        let u=x+i*13,v=y-15-i%2*3;
        r(u-1,y-42,3,33,edge);r(u,y-42,1,31,gold);
        let c=i%2?cream:mint;
        e(u,v-3,7,4,c);r(u+3,v-11,4,9,c);r(u+5,v-11,5,5,c);r(u+6,v-10,1,1,ink);
        r(u-6,v-2,2,6,c);r(u+3,v-2,2,6,c);r(u-3,v-7,6,4,z[2]);
      }
      f([[x-36,y-38],[x,y-65],[x+36,y-38]],edge);
      for(let i=0;i<8;i++)f([[x-34+i*8.5,y-37],[x,y-64],[x-25+i*8.5,y-37]],i%2?z[2]:pearl);
      awning(a,x-35,y-42,70,z);e(x,y-64,4,3,gold);
    }else if(t==='air'){
      A.fence(a,x-33,y-7,66);
      for(let i=0;i<4;i++){
        const u=x-25+i*16,v=y-37-(i%2)*16;
        line(x+i*5-16,y-9,u+2,v+6,edge);
        kite(a,u+2,v,+(i>1));
      }
      r(x+32,y-62,2,61,ink);f([[x+32,y-62],[x+17,y-55],[x+32,y-49]],z[2]);
      box(x-30,y-20,61,20,z[1],edge,z[3]);A.board(a,x,y-15,'FLY',z[0]);
    }else if(t==='read'){
      parts(a,x,y,62,paper,z,upper,on,snow);
      for(let i of [-1,1])shelf(a,x+i*20-10,y-6,20);
      for(let i of [-1,1])box(x+i*29-2,y-36,5,35,sand,edge,white);
      f([[x-36,y-34],[x,y-59-upper],[x+36,y-34]],edge);
      f([[x-32,y-35],[x,y-57-upper],[x+32,y-35]],z[2]);
      A.board(a,x,y-44,'READ',z[0]);token(a,'book',x,y-47);
    }
    if(level>=2)A.flowers(a,x-35,y+5,20,level);
    if(level>=3){A.lamp(a,x+34,y+3,night);A.pennants(a,x-37,y-56,x+34,y-56,night);}
    if(b.closed)A.board(a,x,y-20,'CLOSED',plum);
  }
  function rowLogs(a,x,y){
    for(let j=0;j<3;j++){
      let u=x+j*10;
      a.box(u,y-11,13,9,wood,edge,sand);a.e(u,y-6,5,5,edge);a.e(u,y-6,4,4,sand);a.e(u,y-6,2,2,cocoa);
    }
  }
  return {tiles,awning,kite,token,shelf,windowFrame,parts,wheel,house,rowLogs};
})();
