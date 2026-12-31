/* The room over the garage. Close-ups share the same pieces of furniture,
   with seams, print and stitching added as the player gets closer. */
'use strict';
window.FarmLoftRoom=(id,k)=>{
  const {r,line,oval:o,frame,poly,text,level:L,ink,cream}=k;
  const white='#fff9df',paper='#efd8b7',sand='#d8b18c',oak='#ae6036',honey='#ec9f51',
    walnut='#723d32',red='#be4149',pink='#f58f86',navy='#202342',blue='#415787',
    sea='#3996b5',ice='#9adddf',leaf='#278354',gold='#ffcd54',shade='#25193638';
  const colors=[red,sea,gold,leaf,pink,blue,cream];
  const path=(a,c,b=1)=>{for(let i=1;i<a.length;i++)line(...a[i-1],...a[i],c,b);};
  function flecks(x,y,w,h,c,n){
    if(L<2)return;
    for(let i=0;i<n*(L-1);i++)r(x+(i*41+i*i*11)%w,y+(i*31+(i>>2)*13)%h,L===2?1:.5,.5,c);
  }
  function wall(y=240){
    r(0,0,240,240,paper);
    for(let j=5;j<y;j+=9)for(let x=4+j%2*5;x<240;x+=10){
      r(x,j,1,1,'#c59378');
      if(L>=3){r(x-1,j+.25,3,.5,sand);r(x+.25,j-1,.5,3,sand);}
    }
    if(y<240){
      r(0,y-6,240,6,cream);r(0,y-6,240,1,white);r(0,y,240,240-y,'#e4bd96');
      r(0,y,240,7,shade);flecks(0,y,240,240-y,'#99685352',280);
    }
  }
  function pad(x,y,w,h,c,hi,lo){
    r(x+3,y+4,w-2,h,shade);
    r(x+2,y,w-4,h,ink);r(x,y+2,w,h-4,ink);
    r(x+2,y+1,w-4,h-2,lo);r(x+1,y+3,w-2,h-6,lo);
    r(x+3,y+1,w-6,h-5,c);r(x+2,y+3,w-4,h-8,c);
    r(x+4,y+2,w-9,2,hi);r(x+2,y+4,2,h/2,hi);
    if(L>=2)path([[x+3,y+h-5],[x+w-6,y+h-5],[x+w-3,y+h-8],[x+w-3,y+5]],hi,.65);
    if(L>=3)flecks(x+5,y+5,w-10,h-10,'#fff5c931',34);
  }
  function star(x,y,c,s=2){
    r(x-s,y,2*s+1,1,c);r(x,y-s,1,2*s+1,c);
    if(L>=3)r(x-.25,y-.25,1.5,1.5,white);
  }
  function garland(points,size){
    path(points,'#0e3940',size*2.6);
    let n=0;
    for(let j=1;j<points.length;j++){
      const [a,b]=points[j-1],[u,v]=points[j],len=Math.ceil(Math.hypot(u-a,v-b)/size);
      for(let i=0;i<len;i++,n++){
        const x=a+(u-a)*i/len,y=b+(v-b)*i/len,s=size,d=n%2?1:-1;
        line(x-d*s,y+s,x+d*s*1.7,y-s,leaf,s*.72);
        if(L>=2)line(x,y,x-d*s*1.5,y-s*.7,'#69ba67',.85);
        if(n%3!==1)continue;
        const c=['#ff6850','#4bdcfc','#fbec59','#fe60b9','#9de467'][n%5];
        o(x,y,s*2,s*2,c+'25');o(x,y,s,s*1.32,ink);
        o(x,y,s*.85,s*1.13,c);r(x-s*.37,y-s*.64,s*.53,s*.7,white);
        if(L>=3&&n%4===0)star(x+s,y-s,white,s*.72);
      }
    }
  }
  function pillow(x,y,w,h){
    pad(x,y,w,h,'#f8c4a4','#ffe7c2','#c37c79');
    const a=x+w*.5,b=y+h*.27,t=w*.12;
    poly([[a-t,b],[a-t*1.34,b-t],[a-t*.46,b-t*.52],[a,b-t*1.43],[a+t*.47,b-t*.56],[a+t*1.36,b-t],[a+t,b]],gold);
    line(a-t,b,a+t,b,oak,1.5);
    if(L>=2)for(const d of [-1,0,1])o(a+d*t*.65,b-t*.36,1.3,1.3,red);
    ['PRINCESS','SLEEPS','HERE'].forEach((s,i)=>{
      const w0=w*(.86-i*.09),v=y+h*(.34+i*.17);
      text(s,a-w0/2,v+1,w0,h*.135,walnut);text(s,a-w0/2,v,w0,h*.135,'#ce4f75');
    });
    if(L>=2){
      for(const d of [-1,1])for(let i=0;i<3;i++)star(a+d*w*(.30+i*.028),y+h*(.19+i*.29),white,1.8);
      for(let i=0;i<9;i++)r(x+5,y+6+i*(h-14)/9,1,2,red);
    }
    if(L>=4)for(let i=0;i<14;i++)r(x+7+i*(w-14)/14,y+h-7,2,.5,walnut);
  }
  function bedding(x,y,w,h){
    pad(x,y,w,h,'#dfedda',white,'#8baeae');
    // Tiny blue and orange puppies alternate with pawprints on the fitted sheet.
    const s=w/13;
    for(let j=0;j<4;j++)for(let i=5;i<=11;i++){
      const u=x+s*(i+.5),v=y+h*(.14+j*.23),t=s*.36;
      if((j+i)%2){
        const c=[ice,'#99bb70','#ad9cd2'][i%3];
        o(u,v,t*.88,t*.54,c);
        for(const d of [-1,0,1])o(u+d*t*.75,v-t*(d?.7:1),t*.31,t*.31,c);
      }else{
        const c=(i+j*2)%3?blue:oak;
        for(const d of [-1,1])poly([[u+d*t,v],[u+d*t,v-t*1.5],[u,v-t*.45]],c);
        o(u,v,t*1.14,t,c);o(u,v+t*.36,t*.78,t*.52,cream);
        if(L>=2)for(const d of [-1,1]){o(u+d*t*.39,v-t*.25,t*.26,t*.4,white);o(u+d*t*.32,v-t*.2,t*.14,t*.2,ink);}
        o(u,v+t*.1,t*.34,t*.23,ink);
        if(L>=2)text('BLUEY',u-s*.43,v+t*1.12,s*.86,h*.035,blue);
      }
    }
    pillow(x+3,y+3,w*.41,h-6);
    if(L===4)flecks(x+w*.46,y+6,Math.floor(w/2),Math.floor(h-14),'#68828850',184);
  }
  function tent(inside){
    wall(96);
    if(inside)r(0,0,240,240,navy);
    if(!inside){
      o(120,221,115,10,shade);
      poly([[16,215],[6,119],[14,75],[35,29],[65,4],[175,4],[205,29],[226,75],[234,119],[224,215]],navy);
      poly([[19,210],[11,120],[25,64],[49,30],[73,9],[165,9],[201,42],[222,105],[218,209]],'#333855');
      for(const d of [-1,1]){
        const p=[[120+37*d,0],[120+71*d,19],[120+93*d,59],[120+105*d,105],[120+99*d,214]];
        path(p,'#adc8d1',8);garland(p,4.2);
      }
    }
    const x=inside?-9:44,y=inside?-35:44,w=240-x*2,h=inside?209:130;
    const arch=[[x,y+h],[x,y+63],[x+8,y+39],[x+26,y+16],[x+51,y+3],[120,y],[189-(inside?0:20),y+3],[240-x-26,y+16],[240-x-8,y+39],[240-x,y+63],[240-x,y+h]];
    poly(arch,'#14172f');path(arch,'#a0a3b4',2);
    const t=inside?67:109;
    pad(x+3,t,w-6,y+h-t+5,'#74aaa6','#9acdc0','#395877');
    bedding(x+7,t+13,w-14,y+h-t-8);
    const left=inside?0:44,bottom=inside?254:229;
    poly([[left,y+h],[240-left,y+h],[167,bottom-8],[139,bottom],[104,bottom],[72,bottom-9]],navy);
    path([[left,y+h],[117,y+h+6],[240-left,y+h]],'#8d90ab',2);
    for(const d of [-1,1]){
      const u=120+(120-left)*d;
      poly([[u,y+h+2],[120+35*d,bottom-6],[120+40*d,bottom-20]],'#484866');
      if(L>=2)line(u,y+h+4,120+52*d,bottom-15,'#717393');
      if(L>=3)for(let i=3;i<58;i+=4)r(120+d*i,y+h+10-i/15,1.5,.6,'#b8abc6');
    }
  }
  function folds(close){
    const y=close?37:193;
    frame(10,y,220,240-y,navy,ink,3);
    const h=close?53:20;
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      const x=17+52*i+(j*3+i*5)%7,v=y+5+j*(h+7)+(j*5+i*3)%6,w=42-(j*5+i*3)%7;
      const c=[pink,oak,cream,'#ca7850',cream,'#3fa99c','#e5e4ce','#ea998a','#ac7c96',sand,navy,pink][j*4+i];
      pad(x,v,w,h,c,'#fff2d175','#624052');
      const a=v+h*.72;
      r(x+1,a,w-2,h*.16,shade);r(x+2,a,w-4,.8,cream);
      for(const d of [1,-1]){
        const t=x+(d>0?3:w-4);
        poly([[t,v+4],[t+d*6,v+9],[t+d*5,a-1],[t,a]],shade);
        line(t+d*5,v+9,t+d*5,a-4,cream,.6);
      }
      if(i===0||j===1){
        r(x+7,v+2,4,h-7,white);r(x+12,v+2,2,h-7,red);
      }
      if((i+j)%2===0){
        o(x+w/2,v+4,7,h*.14,cream);o(x+w/2,v+3,6,h*.11,ink);
        if(L>=2)for(let a=0;a<3;a++)r(x+w/2,v+11+a*6,1.5,1.5,white);
      }else for(let a=0;a<3;a++)r(x+10,v+5+a*h*.19,w-17,2,shade);
      if(L>=3)for(let u=16;u<w-5;u+=3)r(x+u,v+h-7,1,.5,white);
    }
  }
  function dormer(){
    wall();poly([[0,0],[58,0],[58,159],[0,211]],'#baa184');
    poly([[240,0],[182,0],[182,159],[240,211]],'#d6ad8e');
    frame(58,0,124,119,cream,walnut,3);frame(72,1,96,108,navy,oak,4);
    for(let j=0;j<7;j++)star(83+(j*13)%74,22+j*10,j%2?gold:ice);
    for(const u of [99,120,141])r(u,5,2,104,'#9e9992');
    for(let j=0;j<15;j++){
      r(73,9+j*6.6,94,3,walnut);r(74,9+j*6.6,93,1,honey);
      if(L>=3)r(82+(j*5)%37,9+j*6.6,19,.45,cream);
    }
    for(const u of [49,151]){
      frame(u,0,40,109,navy,ink,2);
      for(let i=0;i<4;i++){r(u+4+i*9,1,4,104,'#2e3863');r(u+5+i*9,1,1,80,blue);}
    }
    pad(54,112,132,25,'#729db3',ice,blue);
    for(let i=0;i<7;i++){
      const u=64+i*18;
      line(u,120,u,131,walnut,2);
      for(const d of [-1,1])line(u,121,u+d*5,117,leaf,2);
      if(L>=2)r(u-7,131,15,1,cream);
    }
    frame(56,136,128,27,paper,sand,2);
    frame(5,13,33,66,ink,walnut,2);
    o(25,27,7,7,oak);o(24,26,7,6,honey);line(20,26,28,25,walnut);
    o(17,42,4,5,'#d69b6d');line(17,47,16,56,red,4);line(17,47,26,32,paper,2);
    line(16,55,10,61,cream,2);line(19,55,27,58,cream,2);
    if(L>=2)for(let u=0;u<5;u++){line(22+u*2,35,22+u*2,40-u%2*3,cream,.5);r(19,33,14,1,red);}
    if(L>=2)text('GENIUS',7,62,29,7,cream);
    o(206,15,17,9,walnut);for(let j=0;j<3;j++)line(195+10*j,14,190+10*j,19,honey,3);
    for(const x of [134,164,182]){
      const y=x===134?51:x===164?76:101;
      line(x,y,x-9,197,ink,6);line(x,y,x-4,y+45,'#99afc1',3);
      o(x,y,5,4,ink);line(134,51,x,y,ink,3);
    }
    line(108,163,153,163,ink,5);folds(false);
  }
  function sail(x,y,w,h){
    const f=(a,b)=>[x+a*w/100,y+b*h/100],p=(a,c)=>poly(a.map(([u,v])=>f(u,v)),c);
    frame(x,y,w,h,'#386eaf',navy,2);
    if(L>=2){
      for(let i=0;i<5;i++)r(...f(3,54+i*2),w*.94,h*.02,['#3976b1','#397ab3','#4887b6','#5795bb','#64a5c0'][i]);
      for(let i=0;i<4;i++){
        const u=11+i*4,v=17+i%2*4;
        line(...f(u-2,v),...f(u,v+1),white,.6);line(...f(u,v+1),...f(u+2,v),white,.6);
      }
    }
    r(x+2,y+h*.64,w-4,h*.34,'#2199ad');
    for(let i=0;i<22;i++)r(...f(3+(i*17)%87,65+i%16*2),w*.068,1,i%3?ice:blue);
    p([[7,84],[91,79],[82,88],[25,91]],navy);p([[9,84],[88,80],[82,84],[19,88]],white);
    line(...f(42,7),...f(43,83),navy,2);
    p([[40,12],[8,80],[40,77]],white);
    p([[39,17],[39,77],[34,78]],paper);
    for(const [d,c] of [[45,navy],[38,ice],[32,blue],[23,'#83cc8e'],[17,sea],[10,navy]])
      p([[44,11],[44+d*.75,24],[44+d,44],[44+d*.82,63],[46,76],[51,48]],c);
    text('211',x+w*.21,y+h*.58,w*.15,h*.06,ink);
    if(L>=2){
      line(...f(42,10),...f(8,83),cream,.7);
      for(let i=0;i<6;i++)r(...f(23+i*8,84-i*.36),w*.03,h*.009,blue);
      for(let i=1;i<=5;i++)line(...f(40-i*5,17+i*9),...f(40,17+i*9),sand,.5);
    }
    if(L>=3)for(let j=0;j<33;j++)r(...f(10+(j*3)%73,92+j%5),w*.016,.5,white);
  }
  function lamp(){
    wall(203);poly([[0,0],[240,0],[240,43],[0,56]],shade);sail(10,117,87,116);
    poly([[139,184],[239,184],[239,239],[107,239]],ink);
    frame(196,75,43,38,cream,blue,2);
    for(const x of [201,221]){
      frame(x,81,13,23,sea,navy);r(x+1,82,11,9,ice);o(x+6,91,3,3,oak);r(x+4,94,6,8,blue);
    }
    if(L>=2){line(217,87,217,101,walnut);line(213,91,221,91,walnut);path([[213,98],[217,102],[221,98]],walnut);}
    for(const x of [0,3,6])r(107+x,92,3,148,[navy,'#768599',white][x/3]);
    for(const [x,y,c] of [[89,44,red],[199,64,cream],[45,27,'#167e93'],[160,64,'#653e65'],[73,79,'#a7bd31']]){
      const a=[[111,98],[111+(x-111)*.19,y+16],[x,y]];
      path(a,ink,6);path(a,'#7e8c99',4);path(a,white,1);
      const d=x<110?-1:1;
      o(x-17*d,y+8,12,10,navy);o(x-16*d,y+8,11,9,'#97a4ab');
      poly([[x-16*d,y+2],[x,y-14],[x+8*d,y+12],[x-12*d,y+16]],c);
      o(x,y,14,16,ink);o(x,y,13,15,c);o(x,y+1,11,12,'#3f333e');
      o(x,y+2,6,7,paper);o(x,y+3,4,5,white);
      if(L>=2)for(let j=-1;j<=1;j++)line(x-5,y+2+j*3,x+5,y+j*3,sand,1);
      if(L>=3)for(let i=0;i<4;i++)r(x-6+i*4,y-7+(i%3===0?2:0),1,1,gold);
    }
    pad(100,93,21,17,'#93999f',white,blue);o(110,103,2,2,ink);
    frame(0,67,16,167,walnut,cream,2);
    for(let j=0;j<13;j++)r(0,70+j*12,13,10,colors[j%7]);
  }
  function posters(x,y,w,h){
    const u=w/240,v=h/130;
    poly([[x,y+26*v],[x+78*u,y+46*v],[x,y+78*v]],red);
    poly([[x+2*u,y+30*v],[x+71*u,y+46*v],[x+2*u,y+74*v]],navy);
    o(x+13*u,y+49*v,10*u,12*v,cream);
    for(let j=0;j<2;j++)line(x+(10+j*5)*u,y+43*v,x+(11+j*5)*u,y+53*v,red,Math.max(1,u*3));
    text('BOSTON',x+25*u,y+41*v,27*u,7*v,cream);
    text('RED SOX',x+23*u,y+50*v,25*u,6*v,pink);
    const a=x+92*u;
    frame(a,y+8*v,61*u,109*v,'#242238',walnut);
    text('LED ZEPPELIN',a+2*u,y+12*v,57*u,12*v,pink);
    o(a+36*u,y+42*v,9*u,11*v,'#61495c');o(a+36*u,y+42*v,5*u,7*v,gold);
    poly([[a+46*u,y+29*v],[a+51*u,y+26*v],[a+59*u,y+104*v],[a+41*u,y+107*v],[a+47*u,y+45*v],[a+37*u,y+39*v]],'#a7a5aa');
    line(a+37*u,y+38*v,a+49*u,y+31*v,cream);
    text('STAIRWAY',a+3*u,y+56*v,38*u,7*v,cream);
    text('TO HEAVEN',a+3*u,y+65*v,38*u,6*v,cream);
    for(let j=0;j<7;j++)r(a+4*u,y+(78+j*3)*v,(26+j*7%9)*u,v,sand);
    frame(x+162*u,y+53*v,75*u,55*v,'#386a98',blue);
    text('NORTH CAROLINA',x+165*u,y+58*v,69*u,10*v,cream);
    o(x+199*u,y+80*v,7*u,9*v,gold);line(x+193*u,y+77*v,x+205*u,y+83*v,walnut);
    for(const cx of [171,211])text('NC',x+cx*u,y+75*v,16*u,10*v,white);
    if(L>=2){
      text('1993 1982 1957 1924',x+165*u,y+92*v,69*u,5*v,cream);
      for(let j=0;j<4;j++)o(a+(8+j*8)*u,y+109*v,2*u,2*v,paper);
    }
    if(L>=3){
      text('NCAA BASKETBALL CHAMPIONS',x+165*u,y+100*v,69*u,4*v,white);
      for(let j=0;j<4;j++)line(a+(48+j*2)*u,y+45*v,a+(43+j*4)*u,y+103*v,cream,.65);
    }
  }
  function sofa(){
    wall(157);
    const under=id==='corner',close=id==='sofa-chaise',start=close?-33:under?35:80;
    if(!under&&!close){
      posters(20,-2,215,55);
      poly([[204,56],[239,56],[239,150],[204,150]],walnut);
      railing(205,68,269,108,76);
    }
    else if(under){sail(23,32,39,54);for(let i=0;i<5;i++){
      const x=30+i*10,y=10+i%3*6;line(49,68,49,32,ink,2);line(49,32,x,y,ink);o(x,y,6,5,colors[i]);o(x,y,2,2,white);
    }}
    const dx=under?103:123;
    frame(dx,under?22:62,44,62,cream,sand,3);frame(dx+4,under?26:66,36,54,paper,white,2);
    o(dx+35,under?59:92,2,3,ink);
    const print=dx+49;
    frame(print,under?35:66,30,29,cream,ink,3);line(print+7,under?42:73,print+21,under?55:86,ink,5);
    const cushion=(x,y,w,h)=>{
      pad(x,y,w,h,'#987955','#cbab80','#584044');
      const u=x+w-4,v=y+h-5;
      poly([[x+3,v-5],[x+10,v-3],[u-7,v-7],[u-4,y+11],[u,y+6],[u,v],[x+3,v]],'#77554b');
      poly([[x+4,y+5],[u-5,y+5],[x+9,y+9],[x+5,v-5]],'#af8c60');
      if(w>30&&h>22)for(const d of [-1,1]){
        const t=d===1?x+6:u-5;
        path([[t,y+6],[t+d*2,y+9],[t+d*5,y+11]],'#61413a');
        line(t,v-2,t+d*5,v-6,'#67493c');
      }
      if(L>=2)for(let j=0;j<Math.floor(w*h/80);j++){
        const a=x+5+(j*23+j*j*7)%Math.floor(w-10),b=y+5+(j*47+(j>>1)*11)%Math.floor(h-10);
        r(a,b,2,.6,j%2?'#c5986e':'#735138');
        if(L>=3)r(a,b+.7,1,.45,'#e6b37a');
      }
    };
    const y=close?18:under?74:91;
    pad(start,y+3,230-start,86,'#644945','#c09e7b','#412e38');
    for(let i=0;i<4;i++){
      const x=start+4+i*(222-start)/4,w=(220-start)/4;
      cushion(x,y+3+(i%2)*3,w,47);cushion(x,y+50,w,31);
    }
    if(under){
      for(let i=0;i<4;i++)cushion(57+i*46,139+i*8,52,84);
      pad(62,88,43,40,navy,blue,ink);
      for(let i=0;i<8;i++)r(66+i*5,92,2,30,i%2?sand:oak);
    }else{
      const x=close?21:132;
      cushion(x,y+48,224-x,222-y-48);
      const a=x+10,b=y+34,w=close?91:42,h=close?60:28;
      poly([[a-3,b+9],[a+w,b],[a+w+7,b+h],[a,b+h+8]],ink);
      poly([[a-1,b+10],[a+w-2,b+2],[a+w+4,b+h-2],[a+2,b+h+6]],'#a38965');
      poly([[a+2,b+h-2],[a+w-8,b+h-10],[a+w-3,b+8],[a+w+3,b+h-3],[a+3,b+h+4]],'#735248');
      for(let j=0;j<5;j++)line(a+5+j*2,b+9,a+5+j*2,b+h+2,j%2?walnut:honey);
      path([[a+2,b+12],[a+w-5,b+4],[a+w,b+h-5],[a+5,b+h+3]],'#f5cb95');
      if(L>=2)for(let j=0;j<9;j++)r(a+15+j*(w-19)/9,b+9-j*.6,1,.6,cream);
      if(close){
        path([[x+4,154],[x+89,153],[220,156]],'#795245',2);
        line(x+5,157,220,158,'#c49d6f');
        for(let j=0;j<2;j++){
          o(x+50+j*87,130,7,5,'#795245');o(x+50+j*87,129,4,3,'#ae8563');
        }
      }
      cushion(205,y+26,32,99);
      if(L>=2)for(let i=0;i<6;i++)line(x+5+i*3,214-i*3,x+10+i*3,215-i*3,'#685040');
    }
    if(!close)pod(under?-45:6,under?24:56,under?97:105,under?215:156);
  }
  function pod(x,y,w,h){
    o(x+w/2,y+h,w*.53,7,shade);
    const p=(a,b)=>[x+w*a/100,y+h*b/100];
    const bow=a=>[[a+4,99],[a,52],[a+5,25],[a+13,9],[a+26,1],[a+43,3],[a+53,18],[a+60,43],[a+63,99]].map(q=>p(...q));
    poly([...bow(0),p(97,96),p(91,21),p(79,3),p(24,1)],navy);
    poly([p(28,1),p(79,2),p(92,24),p(97,96),p(64,99),p(60,44),p(47,9)],'#303453');
    poly([p(31,3),p(76,4),p(87,25),p(87,53),p(62,44),p(53,12)],'#404662');
    path([p(46,11),p(75,10),p(87,22)],'#676e90',.7);
    o(...p(29,49),w*.21,h*.27,ink);o(...p(29,49),w*.19,h*.25,'#131429');
    poly([p(11,58),p(32,54),p(47,59),p(44,68)],ice);
    o(...p(23,58),w*.07,h*.035,pink);
    poly([p(12,59),p(44,68),p(38,90),p(22,88)],'#363650');
    path([p(12,59),p(44,68),p(38,90),p(22,88),p(12,59)],'#595d82',1);
    garland(bow(0),2.15);
    garland([p(77,2),p(89,16),p(96,45),p(98,95)],1.7);
  }
  function room(){
    wall(141);
    poly([[0,0],[93,0],[28,81],[0,81]],sand);
    poly([[157,0],[240,0],[240,81],[217,81]],sand);
    frame(116,44,37,92,navy,walnut,2);
    for(let i=0;i<5;i++)r(119+i*7,46,3,84,blue);
    for(const [s,x,y,w,h] of [['tv',48,72,43,84],['left-games',91,46,29,98],['chest',120,110,25,34],['right-games',145,48,31,95]]){
      frame(x,y,w,h,oak,ink,2);k.sprite(s,x,y,w,h);
    }
    for(const [x,y] of [[92,33],[204,18],[127,4],[180,5]])line(151,21,x,y,walnut,8);
    o(151,21,16,12,oak);o(151,26,24,20,'#ffe29b50');o(151,25,12,11,gold);o(151,26,10,8,white);
    line(164,20,164,42,ink);o(164,42,2,2,honey);
    pad(191,125,64,97,'#8f7254','#d1ac7d','#473440');
    pod(144,84,79,120);
    frame(0,165,88,59,navy,ink,2);
    for(let i=0;i<6;i++)pad(5+i%3*27,169+Math.floor(i/3)*23,23,19,colors[i+1],cream,walnut);
    for(const x of [4,39])line(x,88,x,166,ink,3);
    line(4,88,39,88,ink,3);line(4,106,39,106,ink,2);
  }
  function railing(x,y,u,v,drop){
    for(let i=0;i<=13;i++){
      const a=x+(u-x)*i/13,b=y+(v-y)*i/13;
      line(a,b,a,b+drop,walnut,5);line(a,b,a,b+drop,cream,4);
      if(L>=2){r(a,b+4,1,drop-5,white);r(a-1,b+11,6,3,paper);}
    }
    line(x,y,u,v,ink,10);line(x,y,u,v,walnut,7);line(x,y,u,v,honey,2);
    o(u+3,v+2,6,7,ink);o(u+3,v,5,5,oak);o(u+2,v-2,2,1,gold);
  }
  function stairs(up){
    wall();const y0=up?55:104;
    frame(77,0,86,y0,paper,cream,4);
    if(up){
      frame(86,25,68,15,cream,ink,2);text('HIT THE DECK',89,28,62,9,ink);
      frame(84,39,72,20,walnut,cream,3);
      for(let j=0;j<15;j++){
        const x=88+j*4.3;r(x,44+j%3,3,12,colors[j%7]);if(L>=2)r(x,49,3,.8,white);
      }
      o(102,14,9,7,oak);for(const x of [94,110])o(x,12,4,3,walnut);o(102,15,5,2,pink);
    }else{
      frame(86,66,68,43,sand,walnut,3);r(92,71,56,35,'#856659');
      o(120,38,35,26,navy);o(120,38,32,24,cream);o(120,38,30,22,navy);
      text('SANTA',97,22,46,17,white);text('CRUZ',98,39,44,14,white);
      if(L>=2)text('SKATEBOARDS',103,53,34,4,gold);
    }
    poly([[0,0],[79,0],[79,y0],[40,240],[0,240]],up?'#ce9980':'#996962');
    poly([[161,0],[240,0],[240,240],[200,240],[161,y0]],up?'#e3c396':paper);
    if(!up)railing(-6,12,69,58,64);
    else railing(162,25,205,-21,32);
    if(up){
      poly([[0,0],[38,0],[49,177],[36,240],[0,240]],'#eed4b1');
      line(38,0,49,177,white,3);
    }else{
      poly([[179,0],[240,0],[240,75],[183,45]],blue);
      poly([[182,14],[240,12],[240,46],[182,34]],sea);
      for(let i=0;i<13;i++)r(186+i*3,25+i%3*4,9,1,ice);
    }
    poly([[79,y0],[161,y0],[206,240],[34,240]],ink);
    const d=(240-y0)/14;
    for(let i=0;i<14;i++){
      const y=y0+i*d,a=41+3*i,b=a*.72;
      r(120-a,y,a*2,d,walnut);r(120-a,y+1,2*a,d*.33,oak);
      r(120-b,y,2*b,d,'#bd8e73');r(120-b,y,2*b,d*.54,paper);r(120-b,y+1,2*b,1.5,cream);
      r(119-b,y,1.5,d,'#ffecbd');r(119+b,y,1.5,d,'#ffecbd');
      if(L>=2)flecks(121-b,y+2,Math.floor(2*b-3),Math.floor(d-2),'#8b474433',14);
      r(120-a,y,a*2,d,'rgba(37,23,50,'+((up?i:14-i)*.027)+')');
    }
    const sign=up?-1:1;
    line(120+sign*45,y0-43,120+sign*93,204,ink,8);
    line(121+sign*45,y0-43,121+sign*93,204,walnut,5);
    line(122+sign*45,y0-43,122+sign*93,204,honey,1.5);
    o(124+sign*93,207,5,5,walnut);
    for(const i of [1,2,3]){
      const x=120+sign*(45+i*12),y=y0-43+(247-y0)*i/4;
      line(x+4,y,x+sign*10,y+5,ink,2);o(x+sign*10,y+5,2,3,oak);
    }
    if(up){frame(202,133,11,16,cream,sand);r(206,138,3,5,walnut);}
    else{
      frame(89,68,62,38,'#754e4b',walnut,2);
      for(const x of [92,121])frame(x,71,25,14,'#89665a','#5d4444');
      r(147,70,1,35,'#eda980');o(141,93,2,2,honey);
    }
    if(L>=3)for(let i=0;i<3;i++)line(79-i,0,79-i,y0,'#eab694',.5);
  }
  function wave(){
    wall();
    frame(10,9,195,134,'#9ad1df',walnut,3);
    o(72,62,23,23,'#f8deb6');r(15,106,187,33,sea);
    for(let j=0;j<4;j++){
      const a=j*8;
      poly([[18+a,109],[46+a,93],[73+a,55],[102+a,38],[153,26+j*2],[202,32+j*4],[202,123],[125,110]],['#ecfff3',ice,'#1b97b6',blue][j]);
    }
    o(159,82,43,33,navy);o(128,88,33,23,sea);o(124,92,26,17,blue);
    for(let i=0;i<48;i++){
      const x=16+(i*37)%149,y=111+(i*11)%27;
      r(x,y,4+i%15,1.5,[ice,blue,white][i%3]);
    }
    if(L>=2)for(let i=0;i<72;i++){
      const a=i*.045;
      o(121+37*Math.cos(a),86+27*Math.sin(a),.7+i%3*.5,.8,ice);
      r(40+(i*23)%102,91-Math.sin((i*23)%102/100)*75+i%7,2,.7,white);
    }
    o(114,106,15,2,cream);o(112,79,4,4,walnut);
    path([[112,82],[108,93],[116,99],[113,104]],ink,3);line(109,93,104,104,ink,3);
    line(105,87,125,84,walnut,2);line(122,84,132,89,walnut,2);
    frame(68,145,93,79,ink,cream,3);text('GHETTO',73,149,83,16,cream);
    for(const x of [88,112,137]){o(x,174,6,6,cream);o(x,192,10,15,cream);}
    text('CHILD',75,207,78,13,cream);railing(6,240,231,185,60);
  }
  switch(id){
    case 'window':dormer();break;
    case 'bench':wall(115);folds(true);break;
    case 'tent':case 'inside':tent(id==='inside');break;
    case 'sheet':r(0,0,240,240,'#79a9b0');bedding(5,15,230,211);break;
    case 'lamp':lamp();break;
    case 'sail':wall();sail(2,2,236,236);break;
    case 'posters':wall();posters(2,6,236,224);break;
    case 'sofa':case 'sofa-chaise':case 'corner':sofa();break;
    case 'room':room();break;
    case 'up':case 'down':stairs(id==='up');break;
    case 'wave':wave();break;
    default:return false;
  }
  return true;
};
