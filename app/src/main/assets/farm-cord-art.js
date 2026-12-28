/* Very small things, heard from a very long way off. The two sides of
   the wire have different skies. The paper walker has its own little gait. */
'use strict';
window.FarmCordArt=(()=>{
  const W=464,H=300,w=176,h=104;
  const ink='#211934',black='#141a35',deep='#222651',indigo='#3d386b',blue='#42558f',slate='#5276a2',
    iris='#8064ad',lav='#c79ac6',light='#ffeac3',cream='#fff8dc',gold='#ffcd69',amber='#ef9952',
    rust='#a34c46',red='#bf3953',pink='#f67582',rose='#d94e5e',wine='#702e4d',violet='#5c345e',
    ocean='#224564',pool='#24697d',sea='#36868e',ice='#a6dade',pine='#245255',fern='#3d8074',
    mint='#80caa0',leaf='#b8d674',oak='#66374a',cedar='#8d4d45',wood='#c5704a',sand='#eab77b';
  const palette={ink,black,deep,indigo,blue,slate,iris,lav,light,cream,gold,amber,rust,red,pink,rose,wine,violet,
    ocean,pool,sea,ice,pine,fern,mint,leaf,oak,cedar,wood,sand};
  const noise=(x,y)=>FarmArt.noise(x,y),round=Math.round,wave=(n,d=1)=>round(Math.sin(n)*d);
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stamps=['MOON','CUP','CAT','HOUSE'];
  const tints=[blue,rust,fern,violet];
  function ding(a,x,y,i,c=light,b=ink){
    const {e,r,f,line}=a;
    if(i===0){e(x,y,6,6,c);e(x+2,y-2,5,5,b);}
    else if(i===1){
      e(x+4,y,5,4,c);e(x+5,y,3,2,b);r(x-6,y-4,11,8,c);r(x-7,y+5,15,1,c);r(x-5,y-3,9,1,b);
    }else if(i===2){
      e(x,y+1,6,5,c);f([[x-6,y],[x-6,y-6],[x-1,y-2]],c);f([[x+1,y-2],[x+6,y-6],[x+6,y]],c);
      r(x-4,y,2,2,b);r(x+2,y,2,2,b);line(x-2,y+3,x,y+4,b);line(x+2,y+3,x,y+4,b);
    }else if(i===3){
      f([[x-8,y],[x,y-7],[x+8,y]],c);r(x-5,y,11,6,c);r(x-1,y+1,4,5,b);r(x-5,y-5,2,3,c);
    }
  }
  function key(a,x,y,i,on=false,n=0){
    const {e,r}=a,b=tints[i],sel=on?gold:slate;
    e(x,y,13,13,ink);e(x,y+1,11,11,sel);e(x,y,9,9,b);ding(a,x,y,i,on?cream:light,b);
    if(on)r(x-3+wave(n,3),y-11,3,1,cream);
  }
  function sky(a,width,height,i=0){
    const {r,e,f}=a;
    const bands=[
      [black,deep,indigo,blue,iris,lav],['#101b3e',deep,ocean,pool,sea,mint],
      [deep,indigo,violet,wine,rose,sand],[black,indigo,iris,pink,amber,gold]
    ][i%4];
    for(let j=0;j<6;j++)r(0,Math.floor(height*j/6),width,Math.ceil(height/6),bands[j]);
    for(let j=0;j<width/3;j++){
      const x=noise(j,3)%width,y=noise(j,7)%height;
      r(x,y,j%4?1:2,1,j%2?ice:cream);
      if(!(j%12)){r(x,y-1,1,3,cream);r(x-1,y,3,1,cream);}
    }
    for(let j=0;j<2;j++){
      const points=[[0,height]];
      for(let x=0;x<=width+8;x+=8)points.push([x,height-2-(1-j)*11-noise(x,j)%11]);
      points.push([width,height]);f(points,j?ocean:indigo);
    }
    for(let j=0;j<width/13;j++){
      const x=j*13,y=height-10-noise(j,99)%25;
      r(x,y,11,height-y,j%2?deep:ocean);if(j%3===1)r(x+3,y-6,5,9,deep);
      for(let k=0;k<6;k++)if(noise(k,j)%3===0)r(x+2+4*(k%2),y+3+4*Math.floor(k/2),2,2,k%2?gold:light);
    }
  }
  function moon(a,x,y,size=17,phase=2){
    for(let j=3;j>0;j--)a.e(x,y,size+j*5,size+j*5,'#f6dc9212');
    a.e(x,y,size+1,size+1,gold);a.e(x,y-1,size,size,cream);
    if(phase)a.e(x+round(size*.34*phase),y-3,size,size,deep);
    for(let i=0;i<4;i++)a.r(x+wave(i*2.6,size+5),y+wave(1.4+i*1.1,size+2),1,2,light);
  }
  function bell(a,x,y,n=0,c=gold){
    const {r,f,e}=a;
    r(x-1,y-13,3,6,amber);e(x,y,7,8,c);f([[x-7,y],[x+7,y],[x+10,y+7],[x-9,y+7]],c);
    e(x+wave(n,4),y+7,3,3,rust);r(x-10,y+5,21,3,amber);r(x-9,y+5,20,1,cream);r(x-5,y-2,2,5,light);
  }
  function lead(a,x,y,u,v,n,tint=red,sag=7){
    const count=Math.max(8,Math.ceil(Math.hypot(x-u,y-v)/8));
    let q=x,z=y;
    for(let i=1;i<=count;i++){
      const s=i/count,b=round(x+(u-x)*s),c=round(y+(v-y)*s+Math.sin(s*Math.PI)*(sag+wave(n+s*6,1)));
      a.line(q,z+1,b,c+1,ink,2);a.line(q,z,b,c,tint,1);
      if((Math.trunc(n*3)+i)%(count+2)===1)a.e(b,c,2,2,cream);
      q=b;z=c;
    }
  }
  function booth(a,x,y,color=red,open=false){
    const {box,r,e,f,text}=a;
    e(x,y+1,30,6,'#21193477');box(x-24,y-62,49,63,color,ink,pink);box(x-19,y-57,39,48,ink,oak);
    for(let j=0;j<3;j++)for(let i=0;i<2;i++){
      const u=x-17+i*18,v=y-55+j*15;
      box(u,v,17,15,open?gold:blue,ink,open?cream:slate);r(u+2,v+3,3,8,'#fff6c44f');
    }
    if(open){r(x-14,y-44,27,44,ink);r(x+8,y-43,4,43,gold);r(x-12,y-43,3,44,amber);}
    box(x-27,y-70,55,13,color,ink,gold);text(x,y-66,'RING',cream);
    e(x,y-73,7,5,color);r(x-6,y-72,12,3,amber);
    box(x-26,y-3,53,6,slate,ink,ice);
  }
  function receiver(a,x,y,n=0,lift=0){
    const {box,r,e,line}=a;
    e(x,y,36,5,'#140d3366');
    for(const u of [-21,21]){e(x+u,y-3,8,8,ink);e(x+u,y-3,5,5,ice);e(x+u,y-3,2,2,rust);}
    box(x-29,y-32,59,25,rose,ink,pink);box(x-28,y-30,57,20,gold,wine,cream);
    e(x,y-21,13,13,rust);e(x,y-22,12,12,red);
    for(let i=0;i<10;i++)e(x+wave(i*.628,9),y-22+wave(i*.628+1.57,9),2,2,light);
    e(x,y-22,5,5,cream);e(x,y-22,3,3,amber);
    lead(a,x-22,y-38-lift,x-28,y-15,n,red,7);
    for(let j=0;j<14;j++)r(x-32+wave(j*2,3),y-30-lift+j*(19+lift)/14,4,2,wine);
    box(x-34,y-44-lift,69,10,red,ink,pink);
    for(const i of [-1,1]){
      e(x+25*i,y-36-lift,12,8,wine);e(x+25*i,y-38-lift,11,7,red);
      r(x+25*i-6,y-43-lift,10,2,pink);
    }
  }
  function spool(a,x,y,k=0){
    const {r,e}=a;
    e(x,y,20,5,oak);e(x,y-3,19,5,sand);
    r(x-14,y-26,28,21,[red,blue,fern,iris][k%4]);
    for(let j=0;j<6;j++)r(x-12,y-j*4-6,22,2,[pink,ice,mint,lav][k%4]);
    e(x,y-26,19,5,oak);e(x,y-28,19,5,sand);e(x,y-28,7,3,oak);
  }
  function tea(a,x,y,n){
    const {r,e,box}=a;
    e(x,y,32,9,ink);e(x,y-2,32,8,ice);e(x,y-3,25,5,pool);
    e(x+21,y-19,13,11,ink);e(x+21,y-19,12,10,gold);e(x+21,y-19,8,7,ocean);
    box(x-21,y-32,43,29,cream,ink,light);e(x,y-6,20,6,cream);e(x,y-32,21,8,cream);e(x,y-32,18,6,wood);
    r(x-19,y-21,39,7,pool);for(let i=-1;i<2;i++)e(x+i*10,y-18,2,2,ice);
    for(let i=0;i<10;i++)r(x+wave(n*.2+i*.4,4)-5,y-40-i*2,4,4,'#ffefcc60');
  }
  function wheel(a,x,y,radius,turn,c=amber){
    const {r,e,line}=a;
    e(x,y,radius+2,radius+2,ink);e(x,y,radius,radius,c);e(x,y,radius-3,radius-3,deep);
    for(let j=0;j<8;j++){
      const u=x+wave(j*.7854+turn,radius),v=y+wave(j*.7854+turn+1.57,radius);
      line(x,y,u,v,j?c:cream,2);e(u,v,3,3,j?c:cream);
    }
    e(x,y,6,6,ink);e(x,y,5,5,c);e(x,y,2,2,ink);
  }
  function pup(a,d,id,x,y,face='down',pose=0,z=1){
    const p=id==='doctor'||id==='solomon'?{id,pet:{species:'cat',breed:'orange-tabby'}}:
      {id,placeDog:id,pet:{species:'dog',breed:'jack-russell'}};
    const f=p.placeDog?FarmElsewhere.petFrame(p,face,pose):PetArt.frame(p,face,pose);
    if(f)d.drawImage(f,x-12*z,y-31*z,24*z,32*z);
  }
  function fold(a,x,y,face='down',n=0,step=false,f=1){
    const {r,e,line}=a;
    const flip=face==='left'?-1:1,flat=(x0,y0)=>[x+flip*x0*f,y+y0*f],pt=(points,color)=>a.f(points.map(([u,v])=>flat(u,v)),color);
    const phase=step?wave(n*2,2):0;
    e(x,y,9*f,2*f,'#170f3888');
    for(const i of [-1,1]){
      const [u,v]=flat(3*i+i*phase,-3);
      line(u,v,u+flip*3*f,v+2*f,i===1?mint:ice,2*f);
    }
    pt([[-6,-13],[0,-18],[7,-11],[8,-2],[-7,-3]],ink);
    pt([[-6,-10],[1,-18],[6,-11],[7,-3],[-6,-4]],light);
    pt([[-6,-10],[0,-9],[7,-3],[-6,-4]],ice);
    pt([[0,-9],[6,-11],[7,-3]],gold);
    pt([[-9,-20],[7,-23],[4,-12],[-4,-12]],ink);
    pt([[-8,-19],[6,-22],[3,-13],[-3,-13]],cream);
    pt([[-6,-18],[-2,-17],[-3,-13]],sand);
    pt([[-5,-13],[9,-13],[5,-10],[-6,-11]],red);
    if(face!=='up'){
      const [u,v]=flat(1,-18);r(u,v,f,2*f,ink);
      if(face==='down'){const [i,j]=flat(-3,-18);r(i,j,f,2*f,ink);}
    }
  }
  const defaultPaper=(()=>{
    const c=document.createElement('canvas');c.width=48;c.height=32;
    const {r,e,line,f}=FarmPlacesArt.kit(c);
    r(0,0,48,32,light);e(38,7,5,5,gold);r(0,27,48,5,leaf);
    for(let k=0;k<3;k++){
      const x=3+k*14;
      f([[x,19],[x+6,11],[x+14,19]],k===1?blue:red);
      r(x+3,19,10,9,sand);r(x+6,22,3,5,oak);
    }
    return c;
  });
  const inks=['#fff1cb','#5c3748','#b14152','#eb8948','#53499c','#3d8999','#4b8858','#e9bf40'];
  const copies=new Map();
  function picture(cells){
    const k=typeof cells==='string'&&/^[0-7]{1536}$/.test(cells)?cells:'';
    if(!copies.has(k)){
      const c=defaultPaper();
      if(k){
        const d=c.getContext('2d');
        for(let i=0;i<1536;i++){d.fillStyle=inks[+k[i]];d.fillRect(i%48,i/48|0,1,1);}
      }
      if(copies.size>5)copies.clear();
      copies.set(k,c);
    }
    return copies.get(k);
  }
  function frame(a,d,x,y,scale,cells){
    const {box,r}=a,z=scale;
    box(x-24*z-5,y-16*z-5,48*z+10,32*z+10,oak,ink,sand);
    box(x-24*z-3,y-16*z-3,48*z+6,32*z+6,gold,ink,cream);
    d.drawImage(picture(cells),x-24*z,y-16*z,48*z,32*z);
    r(x-9*z,y-16*z-6,13*z,5,'#f3d291aa');
  }
  function cottage(a,x,y,color=red,n=0,opened=false){
    const {r,e,f,box}=a;
    e(x,y,39,5,'#140f3655');
    box(x-29,y-40,59,43,wood,ink,sand);r(x-26,y-38,53,36,sand);
    for(let j=0;j<7;j++)r(x-27,y-38+j*5,55,1,amber);
    r(x+19,y-58,8,25,oak);r(x+17,y-59,12,4,ink);
    for(let j=0;j<5;j++)e(x+23+wave(n+j,3),y-64-j*5,3+j,4+j,'#e0dfed5b');
    f([[x-37,y-35],[x,y-66],[x+38,y-35]],ink);
    f([[x-32,y-37],[x,y-63],[x+33,y-37]],color);
    for(let j=0;j<4;j++)r(x-26+j*6,y-40-j*5,53-j*12,2,'#100f363e');
    box(x-9,y-25,19,27,opened?ink:pine,ink,opened?gold:mint);
    for(const i of [-1,1]){
      const u=x+18*i;
      box(u-6,y-23,13,14,gold,oak,light);r(u,y-22,1,12,oak);r(u-6,y-17,12,1,oak);
    }
    r(x-12,y,25,4,oak);r(x-11,y,23,1,sand);r(x+4,y-12,2,2,gold);
  }
  function post(a,x,y,height=51,face=0){
    const {r,e,box}=a,top=y-height;
    e(x,y,9,3,'#10143088');box(x-3,top,7,height,cedar,ink,sand);
    for(const d of [8,15]){r(x-13,top+d,27,3,oak);r(x-12,top+d,25,1,sand);}
    for(const dx of [-11,11]){r(x+dx-1,top+2,3,8,ink);r(x+dx-1,top+1,3,5,ice);}
    if(face)key(a,x,top+31,face-1);
  }
  function road(a,k,fill,edge,rivers){
    const {r,e,line}=a;
    r(0,73,W,H-73,black);r(0,73,W,18,ink);r(0,75,W,1,edge);
    for(let x=5;x<W;x+=12){r(x,50,3,30,ink);r(x,50,1,30,edge);r(x-1,49,5,2,gold);}
    r(0,54,W,3,ink);r(0,55,W,1,edge);
    r(5,79,W-10,212,edge);r(7,81,W-14,206,fill);
    for(let j=0;j<13;j++){
      const y=84+16*j;
      r(8,y,W-16,1,'#12152e33');
      for(let i=0;i<21;i++)r(i*22+j%2*11,y,1,16,'#ebebe416');
    }
    for(let i=0;i<420;i++)r(noise(i,68)%448+8,noise(i,35)%199+83,noise(i,44)%4+1,1,i%3?'#1218302e':'#fcdea023');
    const color=k==='house'||k==='paper'?'#efda9d41':'#88bed327';
    r(12,157,W-24,48,color);r(213,88,39,190,color);
    for(let j=18;j<W-12;j+=16){r(j,161,9,1,edge);r(j,201,9,1,edge);}
    if(k==='cat'){
      for(let x=0;x<W;x+=17){
        r(x,81,16,6,ocean);r(x+2,81,12,2,foamColor(x));
        r(x,223,16,3,'#12183253');
      }
    }
    if(k==='field'){
      for(let i=0;i<95;i++){
        const x=14+noise(i,61)%432,y=91+noise(i,44)%184;
        r(x,y,2,5,mint);r(x+2,y+1,1,3,fern);if(i%4===0)e(x,y-1,2,2,i%3?gold:pink);
      }
    }
    for(const {x,w,gate} of rivers){
      r(x-3,79,w+6,211,ink);r(x,75,w,218,k==='stairs'?indigo:ocean);
      for(let i=0;i<100;i++){
        const u=x+noise(i,10)%(w-6),y=80+noise(x,i)%206;
        r(u,y,noise(i,38)%6+1,1,i%2?pool:slate);
      }
      r(x-5,gate-18,w+10,36,ink);
      for(let i=0;i<6;i++){r(x-5+i*6,gate-17,5,34,sand);r(x-5+i*6,gate-17,2,34,wood);}
      for(const v of [-15,15]){
        r(x-7,gate+v,w+14,2,oak);
        for(const off of [-8,w+5]){r(x+off,gate+v-4,4,8,oak);r(x+off,gate+v-4,4,3,gold);}
      }
    }
  }
  const foamColor=x=>x%3?lav:amber;
  const floors={
    office:[indigo,iris,0],moon:[blue,ice,1],cup:[wine,pink,2],cat:[violet,lav,3],house:[wood,sand,1],
    field:[pine,mint,2],paper:[pool,ice,3],stairs:[deep,slate,0],far:[ocean,sea,1]
  };
  function gates(a,t,filled){
    const {r,f,e,line,box,text}=a,x=t.x,y=t.y,c=filled?gold:ice,len=Math.max(23,t.flag.length*2+8);
    if(t.dir==='down'){
      box(x-len,y-10,2*len,20,deep,ink,c);text(x,y-6,t.flag,c);
      f([[x-5,y+1],[x+6,y+1],[x,y+6]],c);
    }else if(t.dir==='up'){
      box(x-28,y-63,57,62,indigo,ink,slate);box(x-21,y-56,43,55,deep,ink,iris);
      e(x,y-37,15,15,ink);r(x-15,y-39,31,39,ink);
      for(let j=0;j<6;j++)r(x-14,y-1-j*4,29,1,j%2?amber:slate);
      if(t.icon!=null)key(a,x,y-37,t.icon,filled);
      else f([[x-6,y-32],[x,y-40],[x+6,y-32]],c);
      a.sign(x,y-66,t.flag,deep);
    }else{
      const sign=t.dir==='right'?1:-1,mid=x-sign*14;
      r(mid-2,y-31,4,27,oak);r(mid-1,y-30,1,25,sand);
      a.sign(mid,y-32,t.flag,deep);
      f([[mid+9*sign,y-8],[mid+20*sign,y],[mid+9*sign,y+8]],ink);
      f([[mid+11*sign,y-5],[mid+18*sign,y],[mid+11*sign,y+5]],c);
    }
  }
  function tile(a,t,q,n=0){
    const {r,e,box,f,text,line}=a,x=t.x,y=t.y-5;
    const color=t.palette||sea,ok=t.on?.(q);
    e(x,y,20,5,'#15163251');
    switch(t.pic){
      case 'phone':receiver(a,x,y,n,ok?4:0);break;
      case 'booth':booth(a,x,y,color,ok);break;
      case 'door':cottage(a,x,y,color,n,ok);break;
      case 'lamp':post(a,x,y,58);r(x-13,y-50,27,3,sand);bell(a,x,y-25,n,ok?gold:ice);break;
      case 'cup':tea(a,x,y,n);break;
      case 'wheel':wheel(a,x,y-21,20,t.turn?.(q)*Math.PI/2||0,color);break;
      case 'dial':wheel(a,x,y-24,22,n*.03,pink);key(a,x,y-24,q.route||0,true);break;
      case 'tide':e(x,y-22,24,23,ink);e(x,y-23,21,20,deep);moon(a,x,y-22,13,ok?0:2);break;
      case 'spool':spool(a,x,y,t.icon);break;
      case 'lights':{
        box(x-28,y-37,57,35,deep,ink,amber);box(x-25,y-34,51,29,blue,ink);
        for(let j=0;j<4;j++)box(x-22+j*12,y-29,9,20,(q.windows||[]).includes(j)?gold:indigo,ink);
        break;
      }
      case 'pad':{
        e(x,y,18,8,ink);e(x,y-2,17,7,ok?gold:slate);
        e(x,y-3,13,6,deep);ding(a,x,y-7,t.icon,ok?cream:ice,deep);
        return;
      }
      case 'tree':{
        r(x-4,y-32,9,32,oak);r(x-2,y-30,2,28,wood);
        for(let i=0;i<14;i++){
          const u=x+wave(i*1.6,16),v=y-37+wave(i*2.34,11);
          e(u,v,14,13,pine);e(u,v-3,12,11,[fern,mint,sea][i%3]);
          if(i%4===1)e(u,v,2,3,gold);
        }
        break;
      }
      case 'basket':
        box(x-18,y-19,37,19,wood,ink,light);e(x,y-18,19,6,sand);e(x,y-19,15,4,oak);
        for(let j=0;j<4;j++)r(x-14+8*j,y-13,2,10,sand);
        break;
      case 'stool':
        box(x-21,y-16,44,15,cedar,ink,light);spool(a,x,y-16,2);break;
      case 'paper':break;
      default:
        box(x-24,y-17,49,18,pine,ink,mint);box(x-21,y-22,43,10,wood,ink,gold);
        for(let i=0;i<3;i++){box(x-17+8*i,y-33-i*3,17,18,light,oak);r(x-13+8*i,y-28-i*3,8,2,red);}
    }
    if(t.icon!=null&&t.pic!=='pad')key(a,x,y-17,t.icon,ok,n);
    if(t.flag)a.sign(x,y-3,t.flag,ok?pine:deep);
    if(t.on&&ok)e(x+19,y-8,3,3,leaf);
  }
  function scenery(k,targets,rivers,read,drawLeader,blocked){
    const base=Object.assign(document.createElement('canvas'),{width:W,height:H});
    const a=FarmPlacesArt.kit(base),[fill,edge,band]=floors[k],paused=still(),baked=read();
    const dc=base.getContext('2d');
    sky(a,W,84,band);moon(a,352,27,k==='moon'?25:14,k==='far'?0:2);
    road(a,k,fill,edge,rivers);
    if(k!=='stairs')for(let x=0;x<W;x+=78){
      lead(a,x,17,x+78,17,4,ink,10);
      for(let i=0;i<5;i++)a.e(x+11+i*14,22+wave(i*.72,8),2,3,i%2?gold:ice);
    }
    if(k==='paper'||k==='house'){
      dc.save();dc.globalAlpha=.26;
      dc.drawImage(picture(baked.cells),159,121,146,97);dc.restore();
    }
    if(k==='field')for(const x of [8,332])for(let j=0;j<2;j++){
      const y=132+103*j;
      for(let i=0;i<12;i++){a.r(x+10*i,y,6,12,oak);a.r(x+10*i,y,6,6,sand);}
      a.r(x,y+3,117,3,wood);a.r(x,y+3,117,1,light);
    }
    for(const t of targets){
      if(t.kind==='portal'||t.locked)gates(a,t,baked.marks?.includes(t.icon));
      else if(t.pic==='paper'){
        frame(a,dc,t.x,t.y-44,2,baked.cells);
        a.sign(t.x,t.y-10,t.flag,deep);
      }
    }
    let tool;
    function paint(d,p,clock,now,sprites,player){
      d.drawImage(base,0,0);tool??=FarmPlacesArt.kit(d.canvas);
      const z=paused?0:clock,n=z*4,q=read();
      for(let i=0;i<18;i++){
        const x=noise(42,i)%W,y=noise(87,i)%58;
        if((i+Math.floor(n))%4<2)p.rect(x,y,2,1,light);
      }
      for(const {x,w,gate} of rivers)for(let j=0;j<14;j++){
        const y=81+(round(z*7)+j*15)%209;
        if(Math.abs(y-gate)>20)p.rect(x+noise(12,j)%(w-8),y,6,1,j%3?sea:ice);
      }
      if(k==='cup'){
        for(const x of [80,384])lead(tool,x,65,232,75,n*.4,q.marks?.includes(1)?gold:ice,28);
      }
      if(k==='office'){
        for(let j=0;j<4;j++)key(tool,166+44*j,135,j,q.marks?.includes(j),n);
      }
      if(k==='far'||k==='stairs'){
        for(let j=0;j<14;j++){
          const x=43+noise(j,28)%360,y=149+wave(n*.4+j*1.1,53);
          p.rect(x,y,1,2,j%2?gold:ice);
        }
      }
      for(const t of targets){
        if(t.kind==='portal'||t.locked||t.pic==='paper')continue;
        if(t.pic==='pad')tile(tool,t,q,n);
        else sprites.push({y:t.y-10,draw:()=>tile(tool,t,q,n)});
      }
      if(player){
        drawLeader({k,player,clock:z,q,a:tool,d,sprites});
      }
    }
    function drawSelf(d,p,player,clock){
      if(blocked()||!read().folded)return false;
      tool??=FarmPlacesArt.kit(d.canvas);
      fold(tool,round(player.x),round(player.y),player.face,paused?0:clock*6,player.walking);
      return true;
    }
    return {paint,drawSelf};
  }
  const points={office:[88,48],moon:[25,45],cup:[151,45],house:[119,20],cat:[57,20],
    field:[25,79],paper:[151,79],stairs:[88,70],far:[88,91]};
  const tags={office:'WIRE',moon:'MOON',cup:'CUP',house:'HOUSE',cat:'CAT',field:'FIELD',paper:'PAPER',stairs:'STEPS',far:'END'};
  function chart(a,n,here,q){
    const {r,e,box,line,text}=a;
    r(0,0,w,h,deep);box(2,2,w-4,h-4,indigo,ink,iris);
    for(let j=0;j<50;j++)r(noise(j,72)%169+4,noise(7,j)%96+4,1,1,lav);
    for(const [from,to] of [['office','moon'],['office','cup'],['office','house'],['office','cat'],['office','stairs'],
      ['moon','field'],['cat','field'],['house','paper'],['cup','paper'],['stairs','far'],['cat','house']]){
      line(...points[from],...points[to],ink,3);line(...points[from],...points[to],slate,1);
    }
    for(const [k,[x,y]] of Object.entries(points)){
      if(here===k)e(x,y,14+wave(n*.25),11,red);
      const id=['moon','cup','cat','house'].indexOf(k);
      if(id!==-1)key(a,x,y,id,q.marks?.includes(id),n);
      else{
        const b=k==='far'&&!q.paired?blue:k==='stairs'&&q.paired||k==='paper'&&q.ink||k==='field'&&q.wire?fern:violet;
        box(x-13,y-6,27,13,b,ink,amber);text(x,y-2,tags[k],cream);
      }
    }
  }
  function landing(a,n,connected){
    sky(a,w,h,0);moon(a,137,26,16,2);lead(a,0,21,176,14,n*.4,red,16);
    for(let i=0;i<4;i++)key(a,29+i*38,29+wave(i*1.1,6),i,connected,i+n);
    a.r(0,80,w,h-80,oak);a.r(0,81,w,3,amber);
    for(let j=0;j<4;j++)a.r(0,85+j*6,w,1,wood);
    receiver(a,88,100,n,connected?6+wave(n*.3,2):0);
    fold(a,147,97,'left',n,true);
    lead(a,55,77,146,91,n*.4,light,11);
  }
  function section(a,n,k){
    const [floor,edge,b]=floors[k]||floors.office;
    sky(a,w,72,b);moon(a,129,24,16,k==='moon'?0:2);
    a.r(0,72,w,32,floor);a.r(0,72,w,2,edge);
    for(let j=0;j<4;j++)a.r(0,78+7*j,w,1,'#27214944');
    if(k==='moon'){wheel(a,42,54,22,n*.03,amber);lead(a,42,54,133,27,n,ice,12);}
    else if(k==='cup'){tea(a,46,85,n);tea(a,130,85,n+6);lead(a,43,49,125,50,n,light,16);}
    else if(k==='house')cottage(a,88,88,red,n);
    else if(k==='field')post(a,49,89,60);
    else if(k==='cat')bell(a,87,36,n);
    else if(k==='stairs'){for(let i=0;i<6;i++)a.box(27+i*21,78-i*11,25,14,indigo,ink,ice);}
    else if(k==='paper')spool(a,89,94);
    else receiver(a,88,94,n,3);
    fold(a,22,95,'right',n,true);
  }
  return {sky,moon,post,pup,bell,ding,key,booth,receiver,tea,cottage,spool,wheel,fold,lead,picture,frame,
    scenery,points,chart,landing,section,palette,stamps,noise,wave,w,h,W,H};
})();
