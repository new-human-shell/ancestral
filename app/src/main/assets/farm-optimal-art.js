/* A weaving room, stitch by stitch. The drawing, cloth on the loom,
   apron in the house and offcuts at the school all read the same draft. */
'use strict';
window.FarmOptimalArt=(()=>{
  const ink='#35283f',wine='#743b4c',oak='#884237',wood='#be7049',honey='#e69954';
  const cream='#fff0bc',gold='#ffc75c',pink='#e56468',red='#b64457',sea='#2c6672',mint='#7bb6a4',blue='#5a76a8';
  const colors=[red,pink,honey,gold,cream,mint,sea,blue,'#916397'];
  const noise=(x,y)=>FarmArt.noise(x,y),osc=(n,w=1)=>Math.round(Math.sin(n)*w);
  const modulo=(x,n)=>(x%n+n)%n;
  function tone(q,x,y,back=false){
    const i=modulo(Math.floor(x),8)+8*modulo(Math.floor(y),8);
    const bit=Number(q.design[i]);
    return q.colors[back?1-bit:bit];
  }
  function cloth(r,q,x,y,w,h,k=1,back=false,dx=0,dy=0){
    for(let j=0;j<h;j+=k)for(let i=0;i<w;i+=k){
      const a=x+i,b=y+j,u=Math.min(k,w-i),v=Math.min(k,h-j);
      r(a,b,u,v,tone(q,dx+i/k,dy+j/k,back));
      if(k>1){
        const flip=(j/k+i/k)%2===0;
        r(a,b,flip?1:u,flip?v:1,'#fff9dc3a');
        if(k>2)r(a+u-1,b+v-1,1,1,'#1b15395b');
      }
    }
  }
  function sash(r,q,x,y,k=1,back=false){
    for(let j=0;j<8;j++)for(let i=0;i<12;i++){
      if(i<Math.floor(j/2)||i>12-Math.floor(j/3))continue;
      const a=x+i*k,b=y+(j+Math.floor(i/4))*k;
      r(a,b,k,k,tone(q,i,j,back));
      if(k>1)r(a,b,k,1,'#fff8de2f');
    }
  }
  function door(a){
    const {box,r,sign,line}=a;
    box(198,28,36,76,wood,ink,honey);box(201,33,30,71,sea,wine,mint);
    for(let j=0;j<7;j++){
      r(202+j*4,35,3,63,j%2?sea:'#428583');
      for(let k=0;k<7;k++)r(203+j*4,41+k*8+j%2*2,2,4,[gold,red,pink,cream][(j+k)%4]);
    }
    r(214,35,2,68,ink);line(212,85,196,111,ink,2);line(218,85,236,111,ink,2);
    for(let x=201;x<231;x+=4)r(x,101,2,5,cream);
    r(198,106,36,5,oak);r(201,106,30,2,gold);
    sign(216,20,'OPTIMAL');
  }
  function spindle(a,x,y,i){
    const {r,e,box}=a;
    box(x-6,y-16,13,16,colors[i%colors.length],wine,cream);
    e(x,y-16,6,2,cream);e(x,y-16,2,1,oak);
    r(x-4,y-13,2,11,'#ffffff36');
    for(let j=0;j<4;j++)r(x-5,y-11+j*3,11,1,'#38274033');
    r(x-7,y-2,15,2,oak);r(x-7,y-2,15,1,honey);
  }
  function gear(a,x,y,radius,n,col=gold){
    const {r,e,line}=a,R=radius;
    e(x,y,R+1,R+1,ink);e(x,y,R,R,col);e(x,y,R-3,R-3,ink);
    for(let j=0;j<8;j++){
      const v=n+Math.PI*j/4,dx=Math.cos(v),dy=Math.sin(v);
      r(x+dx*(R+1)-1,y+dy*(R+1)-1,3,3,col);
      if(j%2===0)line(x,y,x+dx*R,y+dy*R,col,2);
    }
    e(x,y,4,4,col);r(x-1,y-1,3,3,ink);
  }
  function wall(a,n){
    const {r,e,box}=a;
    r(0,0,166,96,ink);r(2,2,162,92,'#71364a');
    for(let j=0;j<14;j++){
      const x=2+j*12;r(x,2,5,92,'#893e50');r(x+2,2,1,92,'#9b5253');
    }
    box(17,6,132,48,wood,ink,gold);r(20,9,126,42,'#8cccca');
    e(123,25,10,10,cream);
    for(let j=0;j<11;j++){
      e(24+11*j,49,10,7+(j%4)*2,'#60836e');e(29+11*j,49,9,5+j%5,'#7bad73');
    }
    for(let j=0;j<3;j++){
      const x=28+j*31+osc(n*.05,5),y=20+5*(j%2);
      e(x,y,6,2,cream);e(x+4,y+1,7,2,cream);
    }
    for(let x=52;x<=114;x+=31)r(x,7,3,44,wood);
    r(17,32,132,2,wood);r(13,52,140,4,oak);r(13,52,140,1,gold);
    a.plank(0,58,166,38);
  }
  function lamp(a,x,y,color=gold){
    const {r,e,f,box}=a;
    r(x,y-31,2,22,ink);
    f([[x-6,y-12],[x+7,y-12],[x+12,y],[x-11,y]],ink);
    f([[x-5,y-11],[x+6,y-11],[x+10,y-1],[x-9,y-1]],color);
    e(x,y+2,5,3,gold);e(x,y+2,3,2,cream);
    r(x-10,y,21,1,ink);
    f([[x-6,y+2],[x+6,y+2],[x+26,y+58],[x-27,y+58]],'#ffdb7338');
  }
  function cat(a,x,y,n,look=false){
    const {r,e,line}=a;
    e(x,y,14,3,'#4023395a');e(x,y-7,12,8,'#ac5437');e(x-3,y-9,10,8,'#df793e');
    for(let j=0;j<4;j++)r(x-6+j*4,y-15,2,5,oak);
    const base=y;
    if(look)y-=6;
    e(x-7,y-12,8,7,'#df7738');r(x-14,y-19,4,5,oak);r(x-4,y-20,4,6,oak);e(x-8,y-9,5,3,cream);
    for(const dx of [-1,1])r(x-8+dx*4,y-14,2,n%31<5?1:2,ink);
    r(x-9,y-11,2,1,red);y=base;e(x-9,y-3,5,2,cream);e(x,y-2,4,2,cream);
    for(let i=0;i<14;i++){
      const u=x+8+i,v=y-7-i+osc(n*.2+i*.11,3);r(u,v,3,4,i<11?'#da692f':cream);
    }
  }
  function frame(a,x,y,w){
    const {box,r}=a;
    for(const dx of [-1,1]){
      const u=x+dx*(w/2-5);
      box(u-4,y-72,8,74,honey,oak,gold);r(u-3,y-72,2,73,cream);r(u,y-32,2,24,wood);
      box(u-8,y-4,18,4,wood,wine,gold);
    }
    box(x-w/2-4,y-68,w+8,8,wood,oak,gold);box(x-w/2,y-17,w,9,wood,oak,gold);
  }
  function shuttle(a,x,y,right=true){
    const {r,f}=a,side=right?1:-1;
    f([[x-13,y-1],[x-7,y-5],[x+7,y-5],[x+14,y-1],[x+7,y+3],[x-7,y+3]],ink);
    r(x-9,y-3,19,4,honey);r(x-4,y-3,9,4,cream);r(x+side*10,y-2,2,2,mint);
  }
  function machine(a,x,y,active=false,n=0){
    const {r,e,box,line}=a;
    box(x-27,y-7,54,7,sea,ink,mint);
    box(x+7,y-35,15,31,sea,ink,mint);
    box(x-22,y-34,44,13,sea,ink,mint);
    box(x-22,y-29,8,15,sea,ink,mint);
    r(x-19,y-16,1,10+(active?osc(n*.7,2):0),cream);r(x-22,y-9,8,2,gold);
    r(x+1,y-40,1,6,gold);r(x-1,y-40,6,4,red);r(x-16,y-32,16,1,gold);
    e(x+22,y-23,8,8,ink);e(x+22,y-23,7,7,cream);e(x+22,y-23,5,5,sea);
    e(x+22+osc(n*.7,5),y-23+osc(n*.7+1.57,5),2,2,ink);
    line(x+2,y-40,x-17,y-36,cream);r(x-16,y-36,1,8,cream);
    r(x-4,y-28,5,2,gold);r(x+10,y-12,10,1,gold);
  }
  function studio(t,state,preview){
    const floor=document.createElement('canvas');floor.width=594;floor.height=368;
    const a=FarmPlacesArt.kit(floor),{r,e,f,box,room,window,table,plank,rug,sign,line,books,crate}=a;
    room('#d7896c','#e4a478',0,94);
    for(const x of [24,110,199,290,379,467]){
      window(x,22,62,54,t.night);
      f([[x,80],[x+54,80],[x+126,210],[x+32,210]],t.night?'#9396fa25':'#feeda538');
    }
    for(const x of [92,182,272,361,450,545])lamp(a,x,35,x%2?mint:gold);
    rug(47,161,509,40,['#305762','#56867f','#efb768']);
    rug(224,257,144,54,['#502e50','#a64c60','#efb768']);
    // Wood shop.
    table(63,123,83);box(29,58,72,31,wood,ink,honey);
    for(let j=0;j<8;j++){
      const x=35+8*j;
      r(x,63,2,23-j%3,wine);r(x-2,66,6,11,j%2?cream:sea);r(x-2,66,2,10,honey);
    }
    for(let j=0;j<4;j++)box(26+j*5,90-j*4,44,4,j%2?gold:wood,oak,honey);
    line(72,101,94,88,cream,4);r(90,85,9,6,red);sign(62,43,'WOOD');
    // Switches and magnetic wheel.
    table(162,124,82);box(125,70,76,35,sea,ink,mint);
    box(170,74,26,27,ink,wine,cream);
    for(let j=0;j<4;j++){r(174+j*5,79,3,6,red);r(174+j*5,90,3,4,gold);}
    sign(162,48,'RELAY');
    // Main loom. The moving parts are layered below.
    frame(a,288,139,118);r(241,79,94,43,ink);
    for(let j=0;j<16;j++)r(242+6*j,78,2,42,j%2?cream:gold);
    box(227,113,122,10,wood,ink,gold);
    for(const x of [243,266,309,329])box(x,130,11,12,wood,ink,cream);
    sign(287,46,'OPTIMAL');
    table(417,125,89);machine(a,416,101);spindle(a,447,102,2);
    sign(417,44,'STITCH');
    box(482,28,88,99,oak,ink,honey);
    for(let j=0;j<4;j++){
      const y=53+j*23;
      r(486,y-20,80,20,ink);
      for(let i=0;i<5;i++)spindle(a,494+16*i,y,(i+3*j)%9);
      r(483,y,85,3,honey);
    }
    // Sketchboard, a tiny office, cutting table and the stage.
    table(69,291,92);box(35,212,67,57,red,ink,honey);
    box(39,215,58,48,cream,oak);
    for(let i=0;i<6;i++){r(42+8*i,217,1,42,'#dba672');r(39,218+7*i,58,1,'#ebae75');}
    for(let k=0;k<4;k++)line(42+k*9,270,55+k*9,250,colors[k],2);
    sign(67,198,'SKETCH');
    table(180,296,80);books(148,273,8);
    box(184,245,31,29,cream,oak,red);
    for(let i=0;i<5;i++)r(187,250+4*i,19+noise(i,3)%6,1,wine);
    e(201,268,3,3,red);crate(182,296,'LD');sign(186,218,'ORDERS');
    for(const x of [259,363])box(x-4,227,9,52,oak,ink,honey);
    box(247,212,128,51,oak,ink,gold);box(248,208,126,49,honey,ink,cream);
    for(let i=0;i<14;i++)r(257+i*8,251,1,i%4?4:6,ink);
    line(344,245,367,232,cream,2);line(344,227,367,232,cream,2);
    for(const y of [228,242]){e(345,y,5,5,red);e(345,y,3,3,oak);}
    sign(311,195,'CUT');
    crate(401,269,'ENDS');crate(414,282,'');
    for(let i=0;i<8;i++)r(416+3*i,277+noise(i,2)%8,4,12,colors[i]);
    box(468,212,103,87,wine,ink,honey);r(476,220,87,67,ink);r(473,286,93,9,wood);
    for(let j=0;j<8;j++){e(481+j*11,223,8,10,j%2?red:pink);r(479+j*11,235,2,3,gold);}
    for(const dx of [478,548]){box(dx,228,13,51,red,ink,honey);r(dx+1,257,11,2,gold);}
    sign(520,203,'ENOUGH');
    box(265,334,63,24,oak,wine,honey);sign(296,337,'SCHOOL');
    const cache=new Map();
    function extra(d){
      if(!cache.has(d))cache.set(d,FarmPlacesArt.kit(d.canvas));
      return cache.get(d);
    }
    return (d,p,clock,now,sprites)=>{
      d.drawImage(floor,0,0);
      const a=extra(d),{r,e}=a,q=preview(),s=state(),n=Math.floor(clock*8);
      gear(a,148,87,16,s.sensor?clock:.2);gear(a,173,106,8,s.sensor?-2*clock:0,honey);
      r(188,92,4,4,s.sensor&&n%12<6?mint:gold);
      const shift=s.sensor?osc(clock*3,35):0;
      shuttle(a,288+shift,92,shift>0);cloth(r,q,251,107,74,26,2);
      cloth(r,q,267,217,70,30,2);cloth(r,q,51,224,32,32,4);
      cat(a,518,285,n);
      for(let i=0;i<9;i++)e(487+8*i,268-(i*5+n)%25,1,1,i%2?gold:cream);
      for(const [x,y] of [[284,78],[311,211],[178,242],[89,227]])r(x+osc(n*.17,3),y+osc(n*.08,2),2,2,cream);
      if(t.night)sprites.push({y:371,draw:()=>r(0,0,594,368,'#37224626')});
    };
  }
  function portrait(a,n,q){
    wall(a,n);const {r,e,box}=a;
    frame(a,90,84,86);
    r(55,24,70,38,wine);for(let j=0;j<14;j++)r(56+j*5,25,2,40,j%2?cream:gold);
    cloth(r,q,54,45,72,28,3);
    shuttle(a,90+osc(n*.12,27),36,osc(n*.12)>0);
    for(let i=0;i<3;i++)spindle(a,20+14*i,78-i%2*7,5+i);
    cat(a,128,89,n);
    r(43,74,94,3,oak);r(45,74,91,1,gold);
  }
  function sample(a,n,q,front=true){
    wall(a,n);
    const {r,e,box}=a;
    box(8,17,90,65,ink,wine,honey);
    cloth(r,q,11,20,84,59,4,!front);
    for(let j=0;j<16;j++){r(14+j*5,79,2,3+j%3,tone(q,j,3));}
    box(99,11,61,69,wood,wine,cream);r(102,13,55,64,cream);
    for(let i=0;i<9;i++){r(105+i*6,21,1,49,honey);r(105,21+i*6,49,1,honey);}
    for(let u=0;u<8;u++)for(let v=0;v<8;v++)r(106+6*u,22+6*v,5,5,tone(q,u,v,!front));
    for(let i=0;i<2;i++){e(107+45*i,16,2,2,red);r(106+45*i,15,1,1,cream);}
    if(n%32<16)r(106+6*(n%8),70,4,1,pink);
  }
  function joinery(a,n,grooves,pegs,slide,lock){
    const {r,box,plank}=a;
    plank(0,0,166,96,['#77384a','#824043','#98504f']);
    const y=lock?49:24;
    box(5,74,156,17,wood,wine,gold);
    for(let i=0;i<9;i++){
      const x=7+i*17,h=grooves[i];
      box(x,48,17,29,wood,ink,gold);
      if(h){
        r(x+1,48,15,9*h,wine);r(x+1,48+9*h,15,2,gold);
        for(let j=0;j<h;j++)r(x+4,52+9*j,8,1,'#ffc75c88');
      }
      r(x+8,81,1,6,cream);r(x+6,86,5,1,cream);
    }
    const u=7+slide*17;
    box(u-3,y-18,57,18,honey,ink,gold);
    for(let j=0;j<3;j++){
      const x=u+17*j;
      box(x+1,y-2,15,pegs[j]*9+1,honey,wine,cream);
      r(x+3,y-3,11,2,honey);
      for(let v=0;v<pegs[j];v++)r(x+5,y+4+9*v,7,1,oak);
      if(pegs[j]===grooves[slide+j])r(x+6,y-12,5,4,mint);
    }
    if(!lock)for(let j=0;j<2;j++)for(let i=0;i<7;i++)r(u+j*51,28+i*3,1,2,cream);
  }
  function disk(a,n,desired,placed,head){
    const {r,e,line,box,text}=a;
    r(0,0,166,96,ink);
    for(let x=0;x<166;x+=10)for(let y=0;y<96;y+=10)r(x+2,y+2,1,1,'#7bb6a466');
    e(49,47,43,43,wine);e(49,47,41,41,sea);e(49,47,34,34,ink);
    for(let i=0;i<8;i++){
      const x=49+osc(i*Math.PI/4,31),y=47-osc(i*Math.PI/4+Math.PI/2,31);
      e(x,y,10,10,head===i?gold:wine);
      e(x,y,8,8,placed.includes(i)?pink:ink);
      if(placed.includes(i)){r(x-6,y,13,5,mint);r(x-6,y,13,1,cream);}
      text(x,y-3,String(i+1),cream);
      if(i===head)line(49,47,x,y,cream);
    }
    gear(a,49,47,14,head<0?0:head*.79);
    box(97,8,63,76,sea,ink,mint);r(101,12,55,9,ink);
    r(105,15,24,2,mint);r(134,14,6,4,placed.includes(head)?gold:wine);
    for(let i=0;i<8;i++){
      const x=103+6*i;
      r(x,24,3,38,'#23515f');r(x,25,3,desired.includes(i)?15:4,cream);r(x,64,3,4,placed.includes(i)?gold:wine);
      if(i===head)r(x-1,22,5,48,'#ffcf562d');
      if(placed.includes(i))r(x,54,3,9,desired.includes(i)?mint:red);
    }
    for(let i=0;i<3;i++)e(110+i*16,76,3,3,i===0?gold:i===1?mint:pink);
    for(let j=0;j<4;j++)r(91,45+3*j,9,2,j%2?pink:gold);
  }
  function loom(a,n,q,held,rows,pass){
    const {r,e,box,text}=a;
    r(0,0,166,96,ink);frame(a,58,85,92);
    for(let j=0;j<8;j++){
      const x=23+j*9,v=held[j]==='0';
      r(x,25,7,48,'#602c42');r(x+1,26,3,47,q.colors[0]);
      const y=v?25:39;
      box(x-1,y,9,11,v?gold:wood,wine,cream);r(x+2,y+4,3,3,ink);
      if(v)r(x+2,y+9,2,18,cream);
      text(x+3,8,String(j+1),v?gold:cream);
    }
    r(17,56,81,4,honey);
    if(rows)cloth(r,q,21,60,72,rows*3,3);
    shuttle(a,16+82*pass,49,!(rows%2));
    box(109,14,53,66,oak,wine,honey);r(112,18,47,58,cream);cloth(r,q,115,26,40,40,5);
    if(rows<8){r(113,26+5*rows,44,1,red);r(113,30+5*rows,44,1,red);}
    r(116,71,40,2,wood);r(116,71,5*rows,2,mint);
    gear(a,141,78,10,n*.1);
  }
  function cut(a,n,q,offset,snipped){
    const {r,e,line,box}=a;
    r(0,0,166,96,ink);
    for(let j=0;j<17;j++)r(j*10,2,1,90,'#54727a72');
    for(let i=0;i<10;i++)r(0,i*10,166,1,'#54727a72');
    box(7,4,152,14,honey,oak,cream);
    for(let i=0;i<36;i++)r(12+i*4,6,1,i%4?5:9,oak);
    cloth(r,q,10,21,144,28,4);
    cloth(r,q,10,53,144,28,4,false,offset,7);
    for(let i=0;i<12;i++)r(10+12*i,50,8,1,gold);
    for(let j=0;j<2;j++){
      const y=47+j*7,x=snipped?123:20;
      e(x,y,5,5,pink);e(x,y,3,3,ink);
      line(x+4,y,x+23,54-j*7,cream,2);
    }
    for(let i=0;i<8;i++){
      const x=16+19*i;
      const good=Array.from({length:8},(_,v)=>tone(q,i,v)===tone(q,i+offset,v)).every(Boolean);
      e(x,88,3,3,good?mint:red);
    }
  }
  function hem(a,n,q,seam,stitches,head){
    const {r,e,line,box}=a;
    r(0,0,166,96,wine);cloth(r,q,2,14,162,77,3);
    r(2,42,162,42,'#2a243d7c');r(2,42,162,1,cream);
    r(2,80,162,1,cream);
    for(let j=0;j<seam.length;j++){
      const x=10+j*18,y=61+seam[j]*12;
      if(j)line(x-18,61+seam[j-1]*12,x,y,j<stitches?gold:'#fffbe18c',2);
      e(x,y,4,4,ink);e(x,y,3,3,j<stitches?gold:cream);
      if(j===stitches)e(x,y,2,2,red);
    }
    const x=10+Math.min(stitches,8)*18,y=61+head*12;
    r(x-2,3,4,y-3,ink);r(x,3,1,y-1,cream);
    box(x-8,3,17,30,sea,ink,mint);r(x-4,6,3,21,cream);
    r(x-5,y-4,10,2,ink);r(x-4,y-4,8,1,gold);
    for(let i=0;i<3;i++)if(head===i-1)r(159,58+(i-1)*12,5,5,gold);
  }
  function scenery(a,n,cue){
    const {r,e,f,box}=a;
    if(cue===0){
      // A paper railway in silhouette.
      r(17,65,132,2,oak);
      for(let j=0;j<3;j++){
        const x=(n*2+29*j)%215-23;
        box(x,53,26,10,sea,ink,mint);
        for(let i=0;i<3;i++)r(x+3+i*8,55,5,5,gold);
        for(const dx of [4,21])e(x+dx,63,3,3,oak);
      }
    }else if(cue===1){
      const x=39+osc(n*.11,6),y=60+osc(n*.19,2);
      r(x,y-26,2,25,oak);f([[x+1,y-25],[x+1,y-4],[x+17,y-4]],cream);
      f([[x-13,y-3],[x+19,y-3],[x+11,y+4],[x-8,y+4]],honey);
      for(let j=0;j<3;j++)for(let i=0;i<10;i++)e(18+16*i,65+j*5+osc(n*.22+i+j,3),11,6,[sea,mint,blue][j]);
    }else if(cue===2){
      const x=121+osc(n*.1,6);
      e(x,30,15,15,cream);e(x+5,26,13,13,ink);
      for(let i=0;i<7;i++){
        const u=28+13*i,v=23+osc(n*.08+i,8);
        r(u,v-2,1,5,cream);r(u-2,v,5,1,gold);
      }
    }else if(cue===3){
      const x=32+osc(n*.1,6);
      r(x,24,1,47,honey);cat(a,x,52+osc(n*.23,4),n);
    }
  }
  function theater(a,n,d,mei,solo,beat,scene=''){
    const {r,e,f,line,box}=a;
    r(0,0,166,96,ink);r(0,76,166,20,wine);r(0,76,166,3,honey);
    for(let j=0;j<23;j++)r(noise(3,j)%150,noise(j,6)%50+16,1,1,cream);
    if(beat>=0&&scene==='')scenery(a,n,solo[beat]);
    for(const [i,x] of [37,83,129].entries()){
      const color=solo[i]===undefined?'#7c6270':colors[solo[i]*2];
      e(x,10,6,5,color);f([[x-4,14],[x+5,14],[x+23,76],[x-24,76]],color+(i===beat?'8f':'39'));
      e(x,76,21,4,'#ffe2ae44');
    }
    for(let j=0;j<6;j++){
      r(j*3,0,4,80-j*4,j%2?red:wine);r(162-j*3,0,4,80-j*4,j%2?red:wine);
    }
    for(let j=0;j<12;j++)e(7+j*14,0,12,8,j%2?pink:red);
    const x=beat>=0?37+46*beat:83;
    const y=76+osc(n*.18,2);
    d.imageSmoothingEnabled=false;
    d.drawImage(mei.frame(beat===2?'left':beat===0?'right':'down',beat>=0?1+(n>>2)%2:0),x-21,y-56,42,56);
    if(beat>=0){e(x+19,y-36,3,2,gold);r(x+21,y-46,2,10,gold);r(x+22,y-46,5,3,gold);}
    if(scene==='tea'){
      box(101,59,33,3,wood,oak,honey);r(115,61,4,15,wood);
      e(116,53,6,4,cream);e(116,53,4,2,wine);r(104,48,12,11,cream);r(105,48,10,2,oak);
      for(let i=0;i<6;i++)r(110+osc(n*.3+i,2),44-i*2,2,2,'#fff1da95');
    }
    const bow=scene==='bow'&&solo[2]===3;
    cat(a,bow?58:33,bow?77:91,n,scene==='up'||bow);
    for(let j=0;j<3;j++)if(solo[j]!==undefined)e(66+j*16,90,4,2,j===beat?cream:colors[solo[j]*2]);
  }
  return {tone,cloth,sash,door,studio,portrait,sample,joinery,disk,loom,cut,hem,theater};
})();
