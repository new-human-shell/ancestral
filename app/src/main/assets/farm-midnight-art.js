/* Halfway, painted with square lights and a shelf of tiny things. */
'use strict';
window.FarmMidnightArt=(()=>{
  const G=()=>FarmMidnight,D=()=>FarmMidnightNights;
  const ink='#282038',plum='#452840',sea='#257576',pine='#1b4b59',moss='#79b783',
    cream='#fff0bd',snow='#fffadf',ochre='#d47845',gold='#ffcb61',tea='#ba6e49',
    rust='#923e39',berry='#bc3c46',rose='#ef6954',pink='#ffbb9d',mint='#9ae3c5',
    cloud='#b3cbd2',denim='#4e628e',lake='#304469',night='#1c2341',shadow='#231c4166';
  const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const noise=(x,y)=>FarmArt.noise(x,y)>>>0;
  const marks=['COFFEE','TEA','ROLL','PEAR','MILK','LEMON','NOTES','TAPE'];
  const accent=[rust,sea,ochre,moss,denim,rose,lake,berry];
  const little=new Map(),people=new Map();
  const mark=(a,x,y,c=cream,size=3)=>{
    a.r(x-size,y,2*size+1,1,c);a.r(x,y-size,1,2*size+1,c);a.r(x-1,y-1,3,3,c);
  };
  function stamp(a,k,w,h,x,y,s,draw){
    if(!little.has(k)){
      const c=Object.assign(document.createElement('canvas'),{width:w,height:h});
      draw(FarmPlacesArt.kit(c));little.set(k,c);
    }
    a.d.drawImage(little.get(k),Math.round(x),Math.round(y),Math.round(w*s),Math.round(h*s));
  }
  function star(a,x,y,v=gold){
    a.f([[x,y-5],[x+2,y-2],[x+5,y-1],[x+3,y+1],[x+3,y+4],[x,y+3],
      [x-3,y+4],[x-3,y+1],[x-5,y-1],[x-2,y-2]],v);a.r(x-1,y-2,2,2,snow);
  }
  function warm(a,x,y,size=9,c='#ffd267'){
    for(let i=4;i>0;i--){
      const n=Math.ceil(i*size/4);a.e(x,y,n,n,c+['','3f','2b','17','10'][i]);
    }
    a.r(x-1,y-1,3,3,cream);
  }
  function vapor(a,x,y,n){
    for(let i=0;i<2;i++)for(let j=0;j<3;j++){
      const rise=(n*2+7*j+4*i)%20;
      a.r(x+i*4+Math.round(Math.sin(rise/2)*1.5),y-rise,1,3,rise>12?'#fffcd455':'#fffcd4ab');
    }
  }
  function tile(a,x,y,w,h,top='#9d7365',bottom='#724f55',s=15){
    a.r(x,y,w,h,bottom);
    for(let row=0;row<h;row+=s){
      for(let col=0;col<w;col+=s){
        const u=Math.min(w-col,s)-1,v=Math.min(h-row,s)-1;
        if(u<1||v<1)continue;
        a.r(x+col,y+row,u,v,top);
        if((row+col)%(s*2))a.r(x+col,y+row,u,v,'#fff9db17');
        a.r(x+col+2,y+row,Math.min(7,Math.max(0,u-3)),1,'#ffeecc2b');
      }
    }
  }
  function brick(a,x,y,w,h,c=rust,joint='#733543'){
    a.r(x,y,w,h,joint);
    for(let row=0;row<h;row+=7){
      for(let col=-(row%2)*7;col<w;col+=14){
        const u=Math.min(w-col,14)-1+Math.min(0,col),v=Math.min(6,h-row);
        if(u<1)continue;
        const x0=x+Math.max(0,col);
        a.r(x0,y+row,u,v,c);
        if(noise(x0,row)%3===0)a.r(x0,y+row,u,v,'#ffc28317');
        if(v>1)a.r(x0,y+row,u,1,'#fec78421');
      }
    }
  }
  function goods(a,x,y,i,s=1){
    stamp(a,'object'+i,24,28,x-12*s,y-27*s,s,({r,e,f,box:b,line,text:t})=>{
      if(i===0||i===1){
        f([[3,8],[21,8],[18,27],[6,27]],ink);f([[4,9],[20,9],[17,26],[7,26]],cream);
        r(9,11,7,14,'#ffe099');r(6,13,13,9,i?sea:rust);
        e(12,17,3,3,i?mint:gold);
        if(i){r(12,16,1,4,pine);r(10,15,2,2,pine);r(13,16,2,2,pine);}
        else{r(10,17,4,2,rust);r(12,16,2,1,rust);r(11,15,1,1,rust);}
        b(5,4,14,5,i?mint:gold,ink,snow);b(2,7,20,4,i?sea:tea,ink,cream);
      }else if(i===2){
        e(12,18,11,8,plum);e(12,17,10,7,tea);e(11,16,9,5,'#efa653');e(9,15,7,4,gold);
        for(let j=0;j<3;j++){line(5+5*j,16,8+5*j,12,ochre,2);line(4+5*j,16,7+5*j,12,cream);}
        r(5,22,4,1,gold);
      }else if(i===3){
        for(let j=0;j<3;j++){
          const c=[plum,'#709545','#bad35a'][j];e(12-j,18-j,9-j,8-j,c);e(11,11,6-j,7-j,c);
        }
        e(7,16,2,3,cream);e(16,19,1,1,'#8ba448');line(12,7,15,1,plum,2);
        e(9,3,4,2,sea);r(9,2,2,1,mint);
      }else if(i===4){
        b(3,9,18,18,snow,ink,cloud);b(4,1,15,5,denim,ink,snow);
        f([[4,4],[19,4],[21,10],[3,10]],ink);f([[5,4],[18,4],[20,9],[4,9]],'#b0d1d1');
        r(15,10,5,16,'#87a2b5');r(4,13,11,9,denim);r(7,15,5,5,snow);r(8,14,3,1,snow);r(9,17,1,2,denim);
      }else if(i===5){
        b(8,2,8,9,cream,ink,snow);b(7,1,10,5,rose,ink,gold);
        e(12,14,8,6,ink);e(12,14,7,5,gold);b(4,13,17,14,ochre,ink,gold);
        r(5,12,15,10,'#ffce55');r(6,13,13,9,rose);e(12,17,4,3,cream);r(12,13,3,1,moss);r(7,10,1,12,snow);
      }else if(i===6){
        b(2,3,20,24,cream,ink,snow);b(3,1,19,23,lake,ink,denim);r(5,2,1,21,cloud);
        for(let j=0;j<10;j++)r(1,3+j*2,4,1,gold);
        b(8,6,12,9,cream,ink,pink);r(10,8,6,1,rust);r(10,11,7,1,tea);
        r(16,2,2,21,berry);
      }else if(i===7){
        b(1,20,18,5,pink,ink,cream);e(13,16,10,10,ink);e(13,16,9,9,berry);e(12,15,8,8,rose);
        e(12,15,6,6,cream);e(12,15,4,4,rust);e(11,16,3,3,plum);r(10,7,5,1,pink);b(1,18,6,6,gold,ink,snow);
      }else if(i===8){
        b(1,10,22,15,lake,ink,cloud);b(5,7,7,4,denim,ink,cream);
        e(13,17,6,6,ink);e(13,17,5,5,cloud);e(13,17,4,4,ink);e(12,16,2,2,'#667c94');r(12,15,2,1,snow);r(3,12,3,2,rose);
      }else if(i===9){
        b(2,8,20,18,tea,plum,gold);r(3,11,18,4,ochre);r(8,10,8,10,gold);r(9,14,6,2,cream);
        r(3,17,18,1,rust);r(5,22,6,1,rust);b(1,7,22,5,'#d39865',plum,cream);r(9,8,6,3,gold);
      }else if(i===10){
        b(4,5,16,22,'#d38c51',plum,gold);
        for(let j=0;j<3;j++){r(6,7+j,12,1,[cream,tea,cream][j]);}
        r(5,11,14,13,'#ebac67');r(16,10,3,16,tea);r(5,10,9,1,gold);
        e(10,17,4,4,berry);r(8,16,5,1,cream);r(9,18,3,1,cream);
        r(7,7,4,5,cream);r(7,8,2,2,rust);
      }else if(i===11){
        b(3,5,18,21,cream,plum,pink);e(12,15,7,7,ink);e(12,15,5,5,plum);e(12,15,3,3,berry);r(12,15,1,1,gold);
        line(7,12,9,10,cloud);line(15,20,17,18,denim);
      }else if(i===12){
        b(2,16,20,11,ink,ink,denim);b(3,5,18,15,ink,plum,lake);r(5,8,14,9,'#213649');
        for(let j=0;j<4;j++)r(6,10+j*2,6+noise(j,i)%7,1,j===0?mint:sea);
        r(10,21,2,2,berry);r(3,10,2,14,gold);
      }else if(i===13){
        b(1,11,22,15,'#d69053',ink,gold);b(1,10,22,7,cream,ink,gold);
        for(let j=0;j<5;j++){e(4+j*4,17,2,2,pink);e(4+j*4,11,2,2,snow);}
        e(12,8,3,3,berry);r(11,4,3,2,moss);r(10,7,2,1,pink);
      }
    });
  }
  function sprite(k,year){
    const id=k+':'+year;
    if(!people.has(id)){
      const luna=k==='luna';
      const p=luna?{age:year,appearance:{...AvatarMaker.namedPreset('luna','Female'),visualAge:year,
        hair:year===28?9:20,shirt:year===28?3:1,shirtColor:year===28?'#306b69':'#605d94',detail:2}}:G().person(k,year);
      people.set(id,FarmSprites.create(p.appearance,0,p.age,false));
    }
    return people.get(id);
  }
  function figure(a,k,x,y,s=1,face='down',pose=0,age=3,staff=false){
    const w=24*s,h=28*s;
    const spriteFrame=sprite(k,age).frame(face,pose);
    a.d.drawImage(spriteFrame,0,0,24,28,Math.round(x-w/2),Math.round(y-h),w,h);
    const side=face==='left'?-1:face==='right'?1:0;
    if((k==='jing'||k==='eli'&&age>=5)&&face!=='up'){
      const u=x+(side?-side:1)*4*s;
      a.r(u,y-s*12,s,s*4,plum);a.r(u-s,y-9*s,3*s,2*s,gold);a.r(u,y-9*s,s,s,cream);
    }
    if(staff&&face!=='up'){
      a.r(x+(side*3-3)*s,y-10*s,6*s,6*s,pine);a.r(x+(side*3-2)*s,y-10*s,4*s,5*s,sea);
      a.r(x+(side*3-1)*s,y-10*s,3*s,2*s,rose);a.r(x+(side*3-1)*s,y-10*s,2*s,s,cream);
    }
  }
  function apron(a,p,luna){
    const x=Math.round(p.x),y=Math.round(p.y);
    a.e(x,y,8,2,shadow);
    const person=luna?'luna':'worker',frame=sprite(person,luna?28:3).frame(p.face||'down',p.walking?1+Math.floor(p.stride/6)%4:0);
    a.d.drawImage(frame,x-12,y-31,24,32);
    const i=p.face==='left'?-1:p.face==='right'?1:0;
    a.r(x+3*i-3,y-13,6,6,pine);a.r(x+3*i-2,y-13,4,5,sea);
    if(p.face!=='up'){a.r(x+3*i-1,y-13,3,2,rose);a.r(x+3*i-1,y-13,2,1,cream);}
  }
  function arrow(a,x,y,dir,n,color=gold){
    const o=[-1,0,1,1,0,-1][n%6];
    const [dx,dy]=({left:[-1,0],right:[1,0],down:[0,1],up:[0,-1]})[dir];
    x+=dx*o;y+=dy*o;
    for(let j=-3;j<=3;j++)a.r(x-Math.abs(j)*dx+j*dy,y-Math.abs(j)*dy+j*dx,2,2,color);
  }
  function crossing(a,x,y,dir,n){
    a.e(x,y,12,2,shadow);
    a.r(x-2,y-19,4,20,ink);a.r(x-1,y-19,1,20,gold);
    a.box(x-15,y-25,31,16,sea,ink,mint);
    a.text(x+(dir==='left'?4:-4),y-19,'24 H',snow);
    arrow(a,x+(dir==='left'?-10:10),y-18,dir,n);
    a.r(x-13,y-10,26,2,rose);
  }
  function peg(a,x,y,i,s,n){
    const ready=s.parcel===i,done=s.done?.[i]!==undefined;
    a.e(x,y,8,2,shadow);a.box(x-5,y-12,11,12,ready?gold:done?mint:cream,ink,pink);
    if(done)a.r(x-2,y-7,5,1,sea);
    else a.r(x-3,y-6,7,2,tea);
    a.box(x-3,y-17,7,9,sea,ink,mint);a.r(x-1,y-15,2,2,cream);
    if(ready){warm(a,x,y-21,7);mark(a,x,y-21,gold,3+n%3);}
    if(done)mark(a,x+6,y-14,mint,2);
  }

  const dusk=['#1d2547','#30345a','#4c4671','#725582','#ae6d80','#ef957a'];
  const dawn=['#518bbc','#64a1bd','#84c4c7','#96d0c3','#b2dbc1','#ffdf9a'];
  // The little row of buildings continues behind the window of each shop.
  function skyline(a,h,late=true){
    const {w,r,e,box:b}=a;
    a.fade(0,h,late?dusk:dawn);
    if(late)for(let i=0;i<w/5;i++)r(noise(i,67)%w,noise(i,78)%h,1,1,i%3?'#ffe8ab9c':snow);
    const mx=Math.floor(w*.84),my=Math.floor(h*.22);
    e(mx,my,9,9,late?'#ffd86f26':'#fff1b85b');e(mx,my,6,6,late?snow:gold);
    if(late)e(mx-3,my-2,5,5,'#34375f');
    for(let i=0;i<w/8;i++){
      const x=i*8,y=h-10-noise(i,4)%24;
      r(x,y,8,Math.max(3,h-y),late?'#665073':'#678290');
    }
    let x=0;
    while(x<w){
      const y=Math.floor(h*.45)+noise(x,1)%Math.floor(h*.38),u=15+noise(7,x)%20;
      const c=late?['#333251','#483956','#313658']:['#506979','#647789','#727b89'];
      r(x,y,u,h-y,c[x%3]);r(x+3,y-3,5,4,c[x%3]);r(x+1,y+1,u-2,1,'#ffac7644');
      if(noise(x,11)%2){r(x+9,y-10,1,13,c[x%3]);r(x+9,y-10,1,1,rose);}
      for(let j=x+3;j<x+u-3;j+=6)for(let k=y+4;k<h-3;k+=7){
        r(j,k,3,4,noise(j,k)%5===0?(late?gold:mint):late?night:lake);
      }
      x+=u;
    }
  }
  function wire(a,x,y,u,v,bend=8,c=ink){
    for(let i=0;i<=u-x;i++){
      const p=i/(u-x);
      a.r(x+i,y+(v-y)*p+4*p*(1-p)*bend,1,1,c);
    }
  }
  function pole(a,x,y,n=false){
    const {r,e,box:b,line}=a;
    e(x,y,7,2,shadow);
    b(x-3,y-65,7,65,denim,ink,cloud);
    r(x+1,y-61,1,53,lake);b(x-5,y-11,11,10,lake,ink,denim);
    b(x-10,y-66,21,3,lake,ink,cloud);b(x-7,y-78,15,13,n?gold:cloud,ink,cream);
    r(x-4,y-75,9,8,n?cream:'#9aa2ae');
    line(x-9,y-78,x,y-83,ink,2);line(x,y-83,x+9,y-78,ink,2);r(x-4,y-80,9,2,lake);
    if(n){warm(a,x,y-72,19);e(x,y,24,4,'#ffe58e24');}
  }
  function planter(a,x,y,k=0){
    const {r,e,box:b,line}=a;
    e(x,y,13,3,shadow);
    for(let j=0;j<16;j++){
      const u=x+(noise(j,x)%22)-10,v=y-9-noise(j,y)%15;
      line(x,y-5,u,v,pine);
      e(u,v,4,3,[pine,sea,'#4a9272',moss][j%4]);
      if(j%3===0){e(u,v,2,2,[rose,cream,gold,cloud][(j+k)%4]);r(u,v,1,1,snow);}
    }
    b(x-8,y-8,17,9,rust,ink,ochre);b(x-10,y-10,21,4,ochre,plum,cream);r(x-5,y-6,4,4,tea);
  }
  function canopy(a,x,y,w){
    const {r,e,box:b,f}=a;
    b(x,y,w,16,plum,ink,pink);
    const size=10;
    for(let i=0;i<w/size;i++){
      const left=x+size*i,c=i%2?rose:cream,k=i%2?berry:'#ebb578';
      f([[left+4,y+1],[left+14,y+1],[left+10,y+12],[left,y+12]],c);
      e(left+5,y+15,5,3,k);r(left,y+12,10,4,k);r(left,y+11,10,2,c);
    }
    r(x+3,y,w,2,plum);
  }
  function wallClock(a,x,y,t,s=10){
    const {e,line,r}=a;
    e(x,y,s+1,s+1,ink);e(x,y,s,s,rose);e(x,y,s-2,s-2,cream);
    for(let j=0;j<12;j++)r(x+Math.sin(j*Math.PI/6)*(s-3),y-Math.cos(j*Math.PI/6)*(s-3),1,1,tea);
    for(const [m,l] of [[60,s-4],[720,s-6]]){
      const angle=t.minutes/m*2*Math.PI;
      line(x,y,x+Math.sin(angle)*l,y-Math.cos(angle)*l,ink);
    }
    r(x,y,1,1,berry);
  }
  function front(a,x,y,w,night=true){
    const {r,box:b,e,text:t,line}=a;
    b(x,y,w,58,pine,plum,sea);
    b(x+3,y+3,w-6,44,night?'#ed9152':'#8d756d',ink,gold);
    for(let j=0;j<3;j++){
      const row=y+18+j*13;
      for(let i=x+6;i<x+w-12;i+=7){
        const n=noise(i,j)%8,h=5+n%5;
        b(i,row-h,6,h,[berry,sea,cream,denim,rose,moss,pine,rust][n],plum,pink);
        r(i+1,row-4,4,2,cream);
      }
      r(x+5,row,w-10,3,plum);r(x+5,row,w-10,1,cream);
    }
    r(x+4,y+4,w-8,40,night?'#ffb94733':'#78c0cc55');
    const m=x+(w>>1);r(m,y+4,3,41,plum);line(x+9,y+28,x+31,y+6,'#fffcd459',2);
    line(x+15,y+27,x+35,y+7,'#fffcd459');
    b(x-3,y+47,w+6,7,tea,plum,cream);
  }
  function glassDoor(a,x,y,w,h,late=true){
    const {box:b,line,r}=a;
    b(x,y,w,h,sea,plum,mint);b(x+3,y+4,w-6,h-7,plum,ink,tea);
    for(let j=0;j<2;j++){
      const z=x+5+j*((w-10)/2),span=(w-10)/2;
      b(z,y+6,span,h-8,late?'#ef9860':'#4f7480',plum,gold);
      r(z+2,y+12,span-4,h-25,late?'#ffcd7b':'#78abba');
      line(z+4,y+26,z+span-5,y+11,'#fff8cd73',3);line(z+7,y+31,z+span-4,y+19,'#fff8cd73');
      r(z+3,y+h-11,span-6,6,sea);r(z+1,y+28,span-2,2,plum);
      b(j?z+2:z+span-6,y+24,4,14,cream,plum,gold);
    }
    b(x-3,y+h-2,w+6,5,'#b37661',ink,cloud);
  }
  function shop(a,t){
    const {box:b,r,e,line,text:txt}=a;
    brick(a,131,31,249,108);
    b(122,24,267,22,plum,ink,rose);r(129,31,252,4,gold);r(129,36,252,4,rose);
    r(128,43,255,3,ink);
    b(144,21,220,37,sea,ink,mint);b(147,24,214,31,pine,sea,mint);
    txt(218,30,'HALFWAY','#dd914e',3);txt(218,29,'HALFWAY',cream,3);
    txt(218,47,'G R O C E R Y',gold);
    b(284,27,68,25,berry,plum,pink);txt(318,31,'24 H',snow,2);txt(318,44,'EVERY DAY',cream);
    front(a,139,74,70,t.night);front(a,298,74,76,t.night);
    glassDoor(a,216,72,70,67,t.night);b(229,91,28,13,berry,plum,pink);txt(243,95,'OPEN',cream);
    canopy(a,125,55,260);
    b(302,85,67,35,ink,plum,gold);
    r(305,88,61,29,'#af6240');r(305,88,61,10,'#df8252');
    r(310,87,16,26,sea);r(343,87,5,26,berry);
    figure(a,t.live&&(t.minutes<1080&&t.minutes>=390)?'rafi':'nita',337,118,1,'down',0,t.year,true);
    b(300,114,73,7,'#c48054',ink,cream);
    goods(a,358,116,0,.72);goods(a,312,116,10,.69);
    b(306,121,61,11,pine,ink,mint);txt(336,124,'SIDE WINDOW',cream);
    b(148,103,45,39,tea,ink,gold);b(151,105,39,33,pine,plum,gold);
    txt(170,110,'NIGHT',cream);txt(170,119,'SHIFT',cream);txt(170,129,'BOOK',gold);
    r(153,139,4,6,plum);r(185,139,4,6,plum);
    b(208,141,86,6,rust,plum,rose);
    planter(a,127,140);planter(a,376,141,1);
    for(let i=0;i<6;i++){
      const x=139+i*46;
      b(x,72,8,3,cream,plum,gold);
      if(t.night)warm(a,x+4,73,12);
    }
    if(t.night){
      a.f([[219,141],[282,141],[299,183],[204,183]],'#ffd5842d');
      for(let i=0;i<50;i++)r(214+noise(i,777)%72,148+noise(i,43)%35,2+noise(i,72)%7,1,'#ffe48236');
    }
  }
  function bench(a,x,y,shade=rust){
    const {box:b,r,e}=a;
    e(x,y,33,3,shadow);
    for(const i of [-26,23]){b(x+i,y-27,5,27,pine,ink,cloud);r(x+i-2,y-2,9,2,ink);}
    for(let j=0;j<3;j++)b(x-29,y-26+j*5,59,5,shade,plum,ochre);
    b(x-31,y-11,63,8,tea,ink,gold);r(x-29,y-8,59,1,plum);
  }
  function bus(a,x,y,lit){
    const {r,e,box:b,text:t}=a;
    e(x,y,41,3,shadow);
    for(let i of [-26,25]){e(x+i,y-3,6,6,ink);e(x+i,y-3,3,3,cloud);}
    b(x-43,y-38,87,33,cream,ink,snow);r(x-42,y-14,85,8,rose);r(x-42,y-19,85,3,sea);
    for(let i=-39;i<34;i+=13){
      b(x+i,y-34,11,14,lit?gold:lake,ink,cream);
      e(x+i+4,y-25,2,2,plum);r(x+i+2,y-23,6,2,pine);
    }
    b(x-39,y-33,10,26,pine,ink,mint);b(x+25,y-33,14,26,pine,ink,cream);
    r(x+27,y-30,4,19,lit?cream:denim);r(x+33,y-30,4,19,lit?gold:denim);
    r(x-42,y-12,4,3,gold);r(x+40,y-12,3,4,berry);
    t(x-5,y-13,'LAST STOP',ink);
    if(lit)warm(a,x-41,y-11,6);
  }
  function laneSign(a,x,y,label,dir,shade=pine){
    const {box:b,text:t}=a;
    const w=label.length*4+22;
    b(x-w/2,y-14,w,14,shade,ink,mint);
    t(x+(dir==='left'?5:-5),y-9,label,cream);
    arrow(a,x+(dir==='left'?8-w/2:w/2-8),y-8,dir,0);
  }
  function crossingRoom(a,t){
    const {w,h,r,e,line,box:b,text:txt}=a;
    skyline(a,119,t.night);
    for(let i=0;i<7;i++){
      const x=4+i*15;
      b(x,44,16,58,denim,night,cloud);
      for(let j=0;j<3;j++)b(x+3,50+j*16,10,13,(i+j)%2?cloud:t.night?cream:sea,ink,gold);
    }
    r(4,92,105,18,lake);r(2,89,109,3,cloud);r(6,100,95,9,pine);
    b(32,27,50,15,pine,ink,mint);txt(57,32,'HOSPITAL',cream);
    brick(a,466,61,50,64,'#684052','#432e44');
    b(403,66,65,66,pine,ink,cloud);b(408,70,55,64,night,ink,lake);
    b(410,80,50,16,sea,ink,mint);txt(435,85,'OUT BACK',cream);
    for(let j=0;j<5;j++){r(414,99+j*6,43,3,'#383351');r(414,102+j*6,43,1,denim);}
    wire(a,0,16,124,22);wire(a,386,23,516,12);wire(a,387,27,516,14,10);
    tile(a,0,119,w,h-119,t.night?'#504861':'#b58878',t.night?'#44374f':'#86676b',21);
    r(0,166,w,44,t.night?'#342e49':'#666178');r(0,165,w,3,ink);r(0,207,w,4,lake);
    for(let i=1;i<w;i+=21){r(i,165,19,2,cloud);r(i,207,19,2,cloud);if(i%2)r(i,187,16,1,ochre);}
    for(let i=0;i<5;i++)r(207+i*18,172,12,29,t.night?'#b89984':'#d0c2a8');
    shop(a,t);
    pole(a,80,131,t.night);
    for(let i=0;i<8;i++){
      r(53+noise(i,62)%62,143+i*4,4+noise(i,13)%15,1,t.night?'#f8b76d7c':'#eac38866');
    }
    if(window.FarmMaterials?.prop('bench',379,239,{block:'seat',target:'seat',w:64,h:27,label:'Bench'})!==false)bench(a,379,239);
    if(window.FarmMaterials?.prop('bench',95,240,{block:'stop',w:64,h:27,label:'Bus stop bench'})!==false)bench(a,95,240,sea);
    b(50,199,89,11,sea,ink,mint);txt(94,202,'BUS STOP',cream);
    b(52,209,5,33,denim,ink,cloud);b(133,209,5,33,denim,ink,cloud);
    b(58,211,15,22,cream,plum,gold);
    for(let i=0;i<5;i++)r(61,215+i*3,9,1,tea);
    pole(a,453,246,t.night);planter(a,420,243,2);planter(a,145,240,3);
    for(let i=0;i<14;i++)e(170+noise(i,141)%130,227+noise(77,i)%24,17,4,'#53496c');
    e(239,236,68,12,t.night?night:lake);
    // An upside-down, interrupted reflection of the shop. No Y.
    stamp(a,'puddle',72,14,200,229,1,p=>{
      const c=Object.assign(document.createElement('canvas'),{width:72,height:12});
      FarmPlacesArt.kit(c).text(36,1,'HALFWA',gold,2);
      for(let i=1;i<12;i++)p.d.drawImage(c,0,11-i,72,1,i%3-1,i,72,1);
    });
    for(let i=0;i<22;i++)r(180+noise(i,68)%104,224+noise(i,216)%25,4+noise(i,13)%9,1,i%3?'#b597a459':'#e8876a');
    laneSign(a,27,174,'CARE','left');laneSign(a,488,174,'ROW','right');
    r(0,h-13,w,13,lake);r(0,h-13,w,3,ink);
    for(let i=1;i<w;i+=17)r(i,h-12,14,1,denim);
  }
  function bin(a,x,y){
    const {box:b,e,r}=a;
    e(x,y,20,4,shadow);
    for(let i of [-12,12]){e(x+i,y-2,4,4,ink);e(x+i,y-2,2,2,denim);}
    b(x-15,y-37,31,34,denim,ink,cloud);r(x-12,y-32,21,27,'#487bb0');r(x-10,y-30,3,23,'#75b5ce');
    b(x-18,y-42,37,9,'#487bb0',ink,mint);r(x-14,y-40,29,2,'#7ab4cf');
    b(x-8,y-46,17,5,lake,ink,cloud);b(x-8,y-27,17,11,cream,plum,gold);a.text(x,y-24,'24',rust);
  }
  function porchRoom(a,t){
    const {w,h,r,e,line,box:b,text:txt}=a;
    skyline(a,110,t.night);brick(a,0,11,372,102,'#92524d','#673c4b');
    r(0,5,388,8,ink);r(0,4,388,3,tea);r(2,13,365,6,'#57334599');
    tile(a,0,109,w,h-109,t.night?'#574656':'#a78374',t.night?'#443746':'#856a63',18);
    b(60,28,110,95,pine,ink,sea);b(64,32,102,84,lake,ink,denim);
    for(let i=0;i<8;i++){r(66,36+i*8,98,6,denim);r(66,36+i*8,98,1,cloud);}
    b(78,58,74,16,pine,ink,mint);txt(115,63,'STOCKROOM',cream);
    r(68,96,96,22,night);r(68,112,96,6,'#a26759');
    for(let i=0;i<3;i++){r(60-i*3,118+i*4,110+i*6,4,plum);r(60-i*3,118+i*4,110+i*6,1,tea);}
    for(const x of [277]){b(x,35,62,39,denim,ink,cloud);r(x+4,39,54,29,t.night?'#f59856':'#637b90');r(x+30,38,3,32,ink);r(x+1,52,59,2,ink);}
    brick(a,0,28,53,73,'#974e48','#753a4e');
    b(5,32,43,61,lake,ink,denim);r(8,35,37,54,pine);
    for(let j=0;j<7;j++)r(10,41+j*6,33,2,denim);
    wire(a,170,16,370,24);wire(a,364,32,459,48);
    b(195,42,31,10,pine,ink,mint);r(201,52,19,5,cream);
    if(t.night){a.f([[201,54],[219,54],[253,139],[176,139]],'#ffdf8854');warm(a,211,54,19);}
    b(249,81,13,43,lake,ink,denim);b(343,79,13,45,lake,ink,denim);
    r(255,84,92,5,pine);r(255,84,92,1,cloud);bin(a,302,129);
    planter(a,376,119);planter(a,398,123,2);
    b(14,172,116,39,pine,ink,sea);
    for(let i=0;i<8;i++)b(18+i*14,177,10,33,denim,ink,cloud);
    b(10,202,121,26,plum,ink,rust);
    for(let i=0;i<3;i++){r(16,205+i*7,111,6,denim);r(18,205+i*7,109,1,gold);}
    b(34,178,77,16,sea,ink,mint);txt(73,184,'THE SLOPE',cream);
    for(let j=0;j<6;j++){
      r(119+j*10,226-j*6,6,2,'#442e4766');r(119+j*10,236-j*6,6,2,'#442e4766');
    }
    if(window.FarmMaterials?.prop('bench',386,228,{block:'chair',w:64,h:27,label:'Folding chair'})!==false)bench(a,386,228,sea);
    planter(a,421,232);
    b(262,186,55,36,tea,ink,gold);b(267,190,45,25,lake,ink,denim);
    for(let i=0;i<6;i++)r(271+i*4,194,1,16,cloud);
    e(306,201,5,5,cloud);e(306,201,3,3,plum);
    laneSign(a,434,152,'SHOP','right');laneSign(a,230,273,'FRONT','down');
    r(0,274,193,8,lake);r(265,274,w-265,8,lake);
  }

  function pot(a,x,y,c){
    const {box:b,r,e,f}=a;
    e(x,y,14,3,shadow);b(x-13,y-32,27,31,pine,ink,mint);r(x-10,y-25,21,19,night);
    b(x-12,y-47,25,19,c,ink,cream);b(x-14,y-50,29,5,denim,ink,cloud);
    b(x-6,y-54,13,5,lake,ink,cloud);r(x-8,y-42,16,8,cream);r(x-5,y-40,10,4,c);
    b(x-4,y-29,9,6,denim,ink,cloud);r(x-1,y-24,3,4,gold);
    b(x-14,y-6,29,6,denim,ink,cloud);
    f([[x-7,y-16],[x+7,y-16],[x+5,y-6],[x-5,y-6]],cream);r(x-6,y-12,12,3,c);
  }
  function register(a,x,y,time){
    const {box:b,r,e,text:t}=a;
    e(x,y,24,3,shadow);b(x-17,y-25,35,23,pine,ink,cloud);
    b(x-20,y-8,41,8,sea,ink,mint);r(x-15,y-4,30,1,ink);r(x-3,y-5,6,2,gold);
    b(x-13,y-23,27,10,ink,plum,denim);t(x,y-21,time,mint);
    for(let j=0;j<8;j++)r(x-14+4*j,y-12,3,2,j===7?gold:cream);
    b(x+5,y-35,13,11,cream,ink,pink);r(x+8,y-32,6,1,tea);r(x+8,y-29,5,1,tea);
  }
  function wallShelf(a,x,y,w,h,label,c=sea){
    const {box:b,r,text:t}=a;
    b(x,y,w,h,tea,plum,cream);b(x+3,y+5,w-6,h-10,'#643849',ink,tea);
    b(x-3,y-8,w+6,13,c,ink,mint);t(x+w/2,y-4,label,cream);
    r(x+4,y+6,w-8,2,gold);
    b(x-2,y+h-6,w+4,8,ochre,plum,gold);r(x,y+h+2,w,2,plum);
  }
  function sign(a,x,y,str,c=sea){
    const w=4*str.length+16;
    a.box(x-w/2,y-11,w,13,c,ink,cream);a.text(x,y-7,str,cream);
  }
  function counter(a,x,y,depth=20){
    const {r,box:b,e}=a;
    e(x,y,43,3,shadow);
    b(x-37,y-depth,75,depth,sea,ink,mint);
    for(let i=0;i<6;i++)r(x-33+i*12,y-depth+2,2,depth-4,pine);
    b(x-39,y-depth-10,79,13,tea,plum,cream);r(x-36,y-depth-8,73,5,'#dba572');
    b(x-25,y-depth-3,51,3,cream,plum,pink);
  }
  function floor(a,t){
    const {w,h,r,box:b}=a;
    tile(a,0,89,w,h-89,'#be8265','#946064',17);
    for(let i=0;i<w;i+=34)for(let j=0;j<h-100;j+=34)r(i+15,j+104,4,4,'#a05d50');
    r(0,0,w,88,'#f3c084');r(0,0,w,10,plum);r(0,9,w,5,tea);r(0,15,w,2,cream);
    brick(a,0,66,w,28,'#dd955e','#bd6e51');r(0,90,w,7,plum);r(0,89,w,2,cream);
    for(let i=0;i<w-40;i+=52){
      b(i+6,25,36,8,cream,plum,gold);
      a.f([[i+8,32],[i+40,32],[i+70,113],[i-20,113]],'#fff7cb33');
    }
    r(0,98,w,2,'#73354a66');
    for(let i=0;i<w;i+=71)r(i+14,272,42,1,'#ffe58555');
  }
  function arrowDoor(a,x,y,dir,text){
    const u=dir==='left'?3:-3;
    a.box(x-17,y-36,35,37,pine,ink,mint);
    a.box(x-12,y-31,25,31,ink,plum,lake);
    for(let j=0;j<3;j++)a.r(x-10,y-6+j*4,21,3,'#7d6268');
    sign(a,x+u,y-26,text,pine);
    arrow(a,x,y-15,dir,0);
  }
  function market(a,t){
    const {r,line,box:b,e,text:txt}=a;
    const s=G().read(),j=G().job(),n=j?.n??s.n??0,old=n>=9;
    floor(a,t);
    front(a,133,28,47,true);front(a,252,28,47,true);
    sign(a,215,63,'HALFWAY',berry);
    wallShelf(a,21,51,98,68,'COFFEE  TEA');
    pot(a,49,113,rust);pot(a,89,113,sea);
    wallShelf(a,303,37,98,82,'COLD DRINKS',lake);
    for(let j=0;j<3;j++){
      r(307,54+j*23,90,1,'#fff8c833');
      for(let i=0;i<6;i++)goods(a,316+i*14,67+23*j,i<3?4:5,.69);
      b(306,68+j*23,92,5,sea,ink,mint);
    }
    r(306,43,92,71,'#a7e6ea26');r(350,43,4,72,plum);
    line(311,75,333,47,'#edffff55',2);line(314,80,337,50,'#edffff55');
    line(360,81,387,49,'#edffff55',2);r(346,75,3,17,gold);r(355,75,3,17,gold);
    b(187,74,56,27,tea,plum,gold);b(191,78,48,17,'#e89a5b',plum,cream);
    for(let i=0;i<3;i++)goods(a,203+i*14,94,i===0?7:6,.6);
    const depth=old?13:21;
    counter(a,215,129,depth);register(a,218,123-depth,'0 00');goods(a,193,123-depth,10,.84);
    if(s.answers?.length){
      // The length of the strip and its end come from the first order.
      r(180,113,11,3,gold);r(180,108,3,6,s.answers[0]===0?cream:pink);
      if(s.answers[0]===1)e(181,109,3,3,cream);
    }
    sign(a,215,126,'TILL',berry);
    for(const x of [70,352]){
      wallShelf(a,x-48,179,96,43,x===70?'BREAD  FRUIT':'PAPER  TAPE',x===70?rust:sea);
      const kind=x===70?2:6;
      for(let row=0;row<2;row++)for(let i=0;i<6;i++)goods(a,x-36+i*14+row*3,201+18*row,kind+Number(i>2),.74);
      b(x-45,201,90,4,tea,plum,gold);r(x-1,186,2,38,ink);
      for(let i=0;i<2;i++){
        b(x-32+i*45,218,19,10,cream,plum,snow);
        txt(x-23+i*45,221,String(D().goods[kind+i][1]),plum);
      }
    }
    counterLeg(a,154,233);counterLeg(a,269,233);
    if(n>0){goods(a,146,218,10,.78);goods(a,160,218,10,.86);}
    if(s.done&&Object.keys(s.done).length)e(160,205,3,3,mint);
    sign(a,154,233,'BACK',pine);
    b(255,195,28,21,berry,plum,pink);b(257,197,24,16,cream,plum,gold);r(269,197,1,15,tea);
    for(let i=0;i<3;i++)r(259,200+3*i,8,1,tea);
    sign(a,269,233,'BOOK',berry);
    arrowDoor(a,21,164,'left','BAY');arrowDoor(a,411,164,'right','BOX');
    if(n>=2){r(148,168,31,2,'#ffe294aa');r(254,168,31,2,'#ffe294aa');}
    if(n>=6){
      wire(a,128,20,301,20);for(let i=0;i<5;i++){
        const x=156+i*27,y=24+(2-Math.abs(i-2))*2;
        b(x-8,y,17,13,cream,plum);r(x-6,y+2,13,7,i%2?sea:rust);r(x-1,y-2,2,5,gold);
      }
    }
    // Floor mats are anchored to the doors.
    b(174,260,78,28,pine,ink,mint);b(177,262,72,23,sea,pine,mint);
    txt(213,267,'THANK YOU',cream);arrow(a,213,280,'down',0);
    r(0,284,171,7,plum);r(255,284,177,7,plum);r(0,282,171,2,gold);r(255,282,177,2,gold);
    if(old)b(187,143,8,3,cream,tea);
  }
  function counterLeg(a,x,y){
    a.box(x-17,y-22,35,21,pine,ink,sea);a.box(x-20,y-23,41,9,tea,plum,cream);
  }
  function stockroom(a,t){
    const {w,r,e,line,box:b,text:txt}=a;
    floor(a,t);
    wallShelf(a,251,43,85,74,'RESERVE',pine);
    for(let j=0;j<3;j++){
      for(let i=0;i<4;i++)goods(a,263+i*20,69+j*21,9,.85);
      b(254,68+j*21,78,4,ochre,plum,gold);
    }
    b(25,41,76,77,rust,plum,cream);b(29,45,68,68,'#bd8056',plum,gold);
    for(let j=0;j<3;j++){
      const x=34+j*12,y=55+j*6;b(x,y,35,41,j===2?pink:cream,plum,gold);
      for(let i=0;i<6;i++)r(x+4,y+6+i*5,16+i,1,rust);r(x+16,y-1,3,4,berry);
    }
    sign(a,65,115,'INVOICE',rust);
    b(112,20,124,99,pine,ink,mint);
    b(117,25,114,89,night,ink,lake);
    for(let i=0;i<4;i++){r(119,28+i*8,110,7,denim);r(119,28+i*8,110,2,cloud);}
    r(120,62,108,15,'#3e4862');r(120,78,108,30,'#89645c');
    b(115,109,118,11,tea,plum,cream);
    sign(a,174,42,'DELIVERIES',sea);
    for(const x of [52,245])b(x,196,61,18,tea,plum,gold);
    b(54,163,57,33,pine,ink,sea);r(57,168,50,5,tea);
    for(let j=0;j<3;j++){b(62+16*j,170,7,11,ochre,ink,gold);r(63+16*j,175,5,5,cream);}
    b(74,179,15,12,berry,plum,pink);r(76,183,11,2,cream);sign(a,81,212,'BADGE',berry);
    b(253,169,53,29,pine,ink,mint);b(257,173,27,20,plum,ink,tea);
    for(let i=0;i<9;i++)r(259+2*i,176,1,14,ochre);
    line(266,169,286,149,ink,2);line(267,168,287,148,cloud);
    e(295,182,8,8,ink);e(295,182,6,6,cloud);e(295,182,3,3,plum);r(292,178,2,3,snow);
    sign(a,278,213,'RADIO',sea);
    arrowDoor(a,21,157,'left','SHOP');
    b(140,241,74,27,pine,ink,mint);txt(177,248,'LOADING BAY',cream);arrow(a,177,261,'down',0);
    r(0,264,135,7,plum);r(220,264,w-220,7,plum);
  }
  function marker(a,x,y,n){
    const o=quiet()?0:Math.round(Math.sin(n*.55)*2);
    a.e(x,y+o,7,6,plum);arrow(a,x-1,y+o+1,'down',n,cream);
  }
  function room(c,k,map,t){
    const a=FarmPlacesArt.kit(c),calm=quiet();
    ({market,crossing:crossingRoom,dock:stockroom,porch:porchRoom})[k](a,t);
    let old=null,j=null;
    return (d,p,clock,time,sprites)=>{
      const n=calm?0:Math.floor(clock*7),a=FarmPlacesArt.kit(d.canvas);
      d.drawImage(c,0,0);
      // The book can change while a modal is open. Recheck once per
      // animation tick, not from every shadow and every jar.
      const s=G().read();if(s!==old){old=s;j=s.on?s.job:null;}
      if(k==='market'){
        wallClock(a,215,20,G().local(time),13);
        vapor(a,49,90,n);vapor(a,89,90,n+4);
        if(j&&j.load===3&&j.turn<2){
          const visitor=D().guests[2*j.n+j.turn];
          const remaining=[...visitor.want];
          for(const i of j.bag)remaining.splice(remaining.indexOf(i),1);
          const [x,y]=remaining.length?[[70,41],[70,157],[352,22],[352,157]][remaining[0]>>1]:[215,72];
          marker(a,x,y,n);
        }else marker(a,j&&j.load<3?411:215,j&&j.load<3?118:72,n);
        if(n%31<3)mark(a,362,70+n%3*3,snow,2);
      }else if(k==='dock'){
        const load=j?j.load:0;
        for(let i=0;i<3-load;i++)goods(a,144+30*i,112,9,1.43);
        if(j&&load<3)marker(a,174,65,n);
        if(n%9<6)a.r(299,172,3,2,gold);
      }else if(k==='crossing'){
        if(t.night)for(let i=0;i<7;i++){
          const j=(n+i*5)%27;
          a.r(183+noise(j,i)%100,225+noise(j,2)%21,5+i,1,j%2?'#ffe59280':'#51456d');
        }
        vapor(a,358,99,n);arrow(a,438,124,'up',n);
        if(n%40<4)mark(a,311+n%4*13,87,snow,2);
        if(j)marker(a,251,66,n);
      }else{
        if(t.night){
          const x=Math.round(211+12*Math.sin(n*.22)),y=Math.round(61+6*Math.cos(n*.53));
          a.r(x-1,y-1,2,2,plum);a.r(x-3,y-(n%2),2,2,cream);a.r(x+1,y-(n%2),2,2,cream);
        }
        if(s.film?.on)FarmMidnightReel.wall(a,clock);
        if(j?.turn===2&&!j.bin)marker(a,302,70,n);
        arrow(a,115,113,'up',n);
        for(let i=0;i<5;i++)a.r(272+i*4,195+(i+n)%9,1,2,gold);
      }
    };
  }

  function cityCard(a,n,kind,p){
    const {w,h,r,e,box:b,line,text:t}=a;
    const wall=G().local();
    const late=p.night??(kind==='cover'?wall.night:true),final=!!p.final;
    skyline(a,65,late);
    for(let i=0;i<5;i++)r(0,67+i*11,w,12,[plum,'#67556b',lake,'#483f60',night][i]);
    if(kind==='cover'){
      stamp(a,'store-'+late,516,152,-17,0,.5,b=>shop(b,{year:3,live:false,night:late}));
      b(54,8,111,21,pine,ink,gold);t(94,14,'HALFWAY',cream,2);
      b(129,11,33,15,berry,plum,pink);t(145,16,'24 H',snow);
      b(77,44,42,8,pine,plum,gold);t(98,46,'OPEN',cream);
      if(late)a.f([[91,74],[149,74],[175,108],[67,108]],'#ffe48533');
      a.r(30,75,5,15,plum);b(11,40,43,36,pine,ink,mint);
      t(33,46,'24',cream,3);t(33,65,'HOURS',gold);
      wire(a,0,14,68,24,7);wire(a,167,17,223,9,7);
      r(0,96,w,12,late?night:lake);
      for(let i=0;i<16;i++)r(82+noise(i,73)%57,96+noise(i,57)%12,4+noise(i,n>>1)%10,1,[gold,rose,mint,tea][i%4]);
      if(late)warm(a,32,72,12);
      figure(a,'mavis',184,95,1,'left',0,wall.year);goods(a,176,90,10,.6);
      e(70,95,12,2,shadow);figure(a,'jing',70,97,1,'right',0,wall.year);goods(a,78,94,6,.5);
      if(n%12<3)mark(a,83,93,n%12?gold:snow,2);
      for(let i=0;i<3;i++)a.r(10+i*8,100,5,1,mint);
      return;
    }
    if(kind==='back'){
      brick(a,0,0,111,82,'#834355','#5e3651');b(11,9,70,63,plum,ink,gold);
      b(15,13,62,55,ochre,plum,cream);r(18,16,56,45,'#f8ad67');
      wallClock(a,46,29,wall,10);
      for(let j=0;j<8;j++)goods(a,20+7*j,62,j,.55);
      b(9,59,74,8,tea,plum,cream);r(41,12,3,51,plum);
      line(24,42,32,21,'#fff9cf48',2);r(98,2,5,88,ink);r(100,3,2,84,denim);
      wire(a,104,10,223,22,17);pole(a,193,89,late);
      bin(a,132,92);
      r(121,91,27,1,cloud);r(116,94,18,2,lake);
      for(let i=0;i<10;i++)r(174+noise(33,i)%40,89+noise(i,n>>1)%20,4+noise(i,54)%10,1,'#ffbf6977');
      if(p.n===6||p.n===9){
        b(106,18,60,37,cream,plum,snow);r(111,22,50,27,lake);hands(a,113,22,1);
      }
      if(n%24<3)mark(a,202,31+n%24,cream,2);
      return;
    }
    b(4,49,91,10,pine,ink,mint);t(49,52,'COMMUNITY',cream);r(10,59,3,33,plum);r(83,59,3,33,plum);
    bench(a,47,88,sea);
    pole(a,211,91,late);
    r(0,90,w,3,ink);r(0,92,w,1,'#997f91');
    for(let i=1;i<224;i+=20)r(i,103,10,1,tea);
    if(final){
      figure(a,'luna',48,97,2,'right',0,28);goods(a,60,87,6,.68);
      figure(a,'mavis',85,92,1,'right',0,28);bus(a,141,91,true);
      if(n%12<6)warm(a,101,79,8);
      for(let i=0;i<48;i++){
        const x=90+noise(i,91)%91,y=96+noise(i,24)%24;
        r(x+Math.round(Math.sin(n*.27+y)*2),y,1+noise(i,19)%7,1,[rose,cream,gold,denim,tea][i%5]);
      }
      e(47,111,33,6,'#89677589');r(33,110,19,1,cream);r(33,114,22,1,mint);
      b(1,2,45,12,pine,ink,mint);t(23,6,'12 AM',cream);
    }else{
      figure(a,late?'nita':'polly',39,94,1,'right',0,wall.year);goods(a,49,88,1,.52);
      vapor(a,49,75,n);
      if(quiet())bus(a,151,89,late);
      else{
        const q=n%86,offset=q<19?(19-q)**2*.46:q>51?-((q-51)**2)*.26:0;
        bus(a,150+Math.round(offset),89,late);
      }
      e(160,99,53,4,'#e6966e55');
      for(let i=0;i<16;i++)r(113+noise(i,43)%84,96+noise(i,n>>1)%11,6,1,[mint,berry,cream][i%3]);
    }
  }
  function wood(a,y,h){
    a.r(0,y,a.w,h,'#b07452');
    for(let i=0;i<h;i+=14){
      a.r(0,y+i,a.w,1,'#fabe82');a.r(0,y+i-1,a.w,1,'#814346');
      for(let j=0;j<11;j++){
        a.r(noise(i,j)%a.w,y+i+2+noise(j,i)%9,noise(j,8)%12+2,1,j%2?'#904e48af':'#efa86391');
      }
    }
  }
  function hands(a,x,y,s=1){
    stamp(a,'hands',42,26,x,y,s,({r,e,box:b,line,f})=>{
      b(1,8,13,12,sea,ink,mint);r(9,9,4,10,cream);
      r(13,7,12,12,rust);r(14,8,10,10,'#d89b6c');
      for(let j=0;j<3;j++)r(19,9+j*3,5+j,2,pink);
      b(31,3,11,12,berry,ink,pink);r(31,4,3,10,cream);
      f([[19,10],[28,5],[31,5],[31,14],[25,15]],'#fbc086');r(19,10,6,4,gold);
      r(21,9,2,4,cream);line(24,10,29,10,tea);
    });
  }
  function inside(a,n,nightNumber){
    const {r,e,box:b}=a;
    skyline(a,74,true);
    r(0,64,224,13,sea);r(0,61,224,4,mint);
    for(const x of [0,62,155,216]){r(x,0,8,70,plum);r(x+1,0,2,64,tea);}
    const hue=nightNumber%3===1?sea:nightNumber%3===2?rust:denim;
    for(const x of [0,168]){
      b(x,5,56,64,tea,plum,cream);b(x+3,9,50,53,hue,ink,cloud);
      for(let i=0;i<3;i++){
        for(let j=0;j<3;j++)goods(a,x+12+16*j,27+i*17,(i*3+j+nightNumber+(x?3:0))%8,.67);
        b(x+2,26+i*17,52,4,ochre,plum,gold);
      }
    }
    const late=nightNumber===11;wallClock(a,76,13,G().local(),10);
    r(56,0,112,4,pine);r(56,4,112,3,gold);
    for(let i=0;i<8;i++)a.r(68+i*12,7,7,2,cream);
    if(nightNumber>5){
      wire(a,77,13,160,9);
      for(let i=0;i<4;i++){
        const x=91+i*18,y=20-Math.abs(i-1)*2;
        b(x,y,11,11,cream,plum);r(x+2,y+2,7,5,i%2?rust:sea);r(x+5,y-1,1,3,plum);
      }
    }
    if(n%23<5)a.r(143,35+n%23,3,1,cream);
    r(0,66,224,32,'#62404e');
    if(late)b(17,50,25,20,cream,plum,gold);
  }
  const props=[7,10,0,1,8,8,6,6,13,3,7,9,8,11,12,6,11,0,8,6,4,6,6,7];
  function customer(a,n,kind,p){
    const {box:b,r,e,line,text:t}=a,k=p.k;
    const j=p.n??-1,night=j>=0?j>>1:G().job()?.n||0;
    const year=j>=0?D().nights[night][0]:G().local().year;
    inside(a,n,night);
    const after=kind==='out';
    const other=after&&j===0?'mavis':D().partner(j);
    if(other)figure(a,other,140,75,2,'left',0,year);
    const center=other?89:113;
    figure(a,k,center,87,3,after&&other?'right':'down',0,year,k==='nita'||k==='rafi');
    if(k==='jing'||k==='eli'&&year>=5){
      if(n%12<3)mark(a,center+18,60-(n%12),gold,2);
    }
    if(k==='rafi'||k==='mark'&&j===20)line(center-22,35,center-17,21,gold,2);
    if(k==='mavis'&&j>=9){
      b(center-17,5,35,8,denim,ink,cloud);b(center-20,11,41,5,lake,ink,cloud);
      e(center,9,2,2,gold);
    }
    wood(a,71,38);r(0,70,224,3,cream);r(0,75,224,2,tea);
    b(50,79,124,26,pine,plum,mint);r(57,100,110,2,sea);
    register(a,24,92,'24 H');
    if(p.bag?.length){
      p.bag.forEach((i,k)=>goods(a,110+(k-(p.bag.length-1)/2)*24,97,i,1.11));
    }else if(after){
      goods(a,122,100,10,1.41);
      hands(a,64,76,1.2);
      if(G().read().answers?.[0]===1)e(118,72,4,3,gold);
    }else goods(a,112,94,j>=0?props[j]:k==='rafi'?9:k==='susie'?8:1,1.08);
    if(k==='mark'||k==='breezy'){goods(a,193,99,k==='mark'?11:1,1.32);if(k==='breezy')vapor(a,193,68,n);}
    else if(k==='susie'||k==='isha')goods(a,194,97,6,1.28);
    else if(k==='jing'&&j===14)goods(a,195,100,6,1.35);
    else if(k==='rafi')goods(a,195,99,0,1.21);
    else goods(a,195,98,props[j]===7?6:7,1.05);
  }
  function windowCard(a,n,p){
    const late=p.i===0||p.i===1||p.i>=6;
    skyline(a,77,late);a.r(0,72,224,36,plum);a.r(0,71,224,3,tea);
    brick(a,0,0,40,87);brick(a,181,0,43,87);
    a.box(38,4,146,12,pine,ink,mint);
    figure(a,p.k,109,86,3,'down',0,FarmYears.age());
    for(const x of [36,176])a.box(x,0,12,84,tea,plum,gold);
    canopy(a,32,-6,160);
    a.box(1,81,222,27,tea,plum,cream);a.r(2,85,220,10,ochre);a.r(2,95,220,1,plum);
    for(let i=0;i<8;i++){
      const here=i===p.i;
      const x=53+i*15,y=here?91:97;
      a.box(x,y,12,14,here?cream:cloud,plum,gold);a.text(x+6,y+4,String(i+1),plum);
    }
    const items=D().windowOrders[p.i][1];
    for(let i=0;i<items.length;i++)goods(a,40+i*19,88,items[i],.94);
    goods(a,166,89,10,1.45);a.r(159,61,6,9,cream);
    if(n%11<4)mark(a,154,64,n%2?gold:snow,2);
  }
  function intro(a,n,p){
    const {box:b,e,r,text:t,line}=a;
    inside(a,n,p.n);wood(a,59,52);r(0,58,224,2,cream);
    figure(a,p.n===11?'luna':'nita',116,80,2,'down',0,D().nights[p.n][0],true);
    b(0,69,224,41,tea,plum,gold);r(1,73,222,34,'#da9863');b(45,66,135,40,pine,ink,mint);
    switch(p.n){
      case 0:
        b(66,71,88,29,ink,plum,tea);
        for(let i=0;i<4;i++){
          b(68+21*i,73,20,24,plum,ink,tea);
          for(let j=0;j<4;j++){
            const x=73+21*i+8*(j%2),y=80+10*(j>>1);e(x,y,4,4,[rose,cream,gold,mint][i]);r(x-1,y,1,1,ink);r(x+1,y,1,1,ink);
          }
        }
        break;
      case 1:
        pot(a,86,97,sea);pot(a,131,97,rust);vapor(a,86,76,n);vapor(a,130,76,n+6);break;
      case 2:
        r(61,69,6,35,cream);r(151,69,6,35,cream);goods(a,112,98,8,1.9);break;
      case 3:
        bus(a,100,97,true);b(138,76,30,13,sea,ink,mint);t(153,80,'BUS',cream);break;
      case 4:
        goods(a,114,102,13,1.6);line(141,97,156,74,moss,2);e(142,96,4,2,cream);e(72,88,4,4,gold);e(72,88,2,2,pine);break;
      case 5:
        for(let j=0;j<3;j++)goods(a,79+17*j,94-j%2*17,9,1.18);
        for(let j=0;j<2;j++){e(80+j*30,96,8,8,ink);e(80+j*30,96,3,3,gold);}break;
      case 6:
        b(57,72,69,27,cream,plum,snow);hands(a,68,73,.94);goods(a,150,98,2,1.34);break;
      case 7:
        b(65,74,84,25,cream,ink,gold);wire(a,13,55,174,80,15);line(144,98,173,80,gold,2);
        for(let i=0;i<6;i++)line(72+10*i,80,77+10*i,92,denim,2);break;
      case 8:
        goods(a,94,100,11,1.67);b(122,78,43,15,cream,ink);t(143,83,'SIDE TWO',ink);break;
      case 9:
        for(let i=0;i<2;i++){e(90+i*36,81,8,9,tea);e(90+i*36,96,6,4,tea);r(91+i*36,84,2,2,cream);}
        break;
      case 10:
        b(68,71,80,28,plum,ink,tea);b(75,76,66,18,cream,ink,gold);
        for(let i=0;i<2;i++){e(86+i*42,85,7,7,ink);e(86+i*42,85,3,3,denim);}
        r(99,81,17,7,berry);line(149,70,160,95,gold,2);break;
      case 11:
        goods(a,81,99,7,1.65);e(119,84,9,9,gold);e(119,84,5,5,pine);r(124,82,33,5,gold);r(145,86,4,6,gold);r(152,86,4,5,gold);
    }
    goods(a,21,98,p.n===11?10:6,1.5);register(a,200,97,'24 H');
  }
  function reunion(a,n,p){
    const {r,e,box:b,text:t}=a;
    skyline(a,78,true);r(0,68,224,16,lake);
    for(const x of [0,48,171,218]){r(x,0,7,91,plum);r(x+1,0,2,81,ochre);}
    r(0,0,224,10,pine);r(0,8,224,3,cream);
    figure(a,'jing',91,80,2,'right',0,28);figure(a,'eli',122,80,2,'left',0,28);
    a.line(91,61,99,65,plum,6);a.line(92,61,99,64,'#8f71a7',5);
    a.line(100,65,110,57,'#efb585',4);e(110,58,2,2,gold);r(106,65,2,3,cream);
    if(n%19<6)mark(a,110,58,snow,2+n%3);
    a.line(54,51,72,22,'#ffefd345',3);a.line(141,70,167,30,'#ffefd345',3);
    figure(a,'mavis',22,99,3,'right',0,28);figure(a,'luna',198,99,3,'left',0,28,true);
    b(6,17,34,7,denim,ink,cloud);b(9,22,40,4,lake,ink,cloud);
    wood(a,85,46);r(0,84,224,3,cream);
    b(44,89,132,36,pine,plum,mint);
    goods(a,31,125,7,1.86);goods(a,175,121,10,1.62);
    hands(a,70,81,2);r(86,105,38,6,gold);r(87,105,37,1,cream);
    if(p.ear){b(78,98,12,13,cream,plum,gold);r(79,99,10,5,pink);}
    else{e(82,104,8,7,gold);e(82,104,4,4,sea);r(76,100,5,1,cream);}
    if(n%23>19)mark(a,80,99,cream,3);
  }

  function cat(a,x,y,s=1,tail=false,blink=false){
    stamp(a,'orange-'+tail+'-'+blink,46,41,x-23*s,y-40*s,s,({r,e,box:b,f,line})=>{
      for(let i=0;i<21;i++){
        const u=36+i/3,v=37-i*.89-3*Math.sin(i*.13);
        e(u,v,3,3,plum);
      }
      for(let i=0;i<21;i++){
        const u=36+i/3,v=37-i*.89-3*Math.sin(i*.13);
        e(u,v,2,2,i>17?cream:i%6<3?ochre:gold);
      }
      if(tail)return;
      e(22,29,16,11,plum);e(22,28,15,11,'#df7d38');e(23,28,13,10,'#efa148');
      for(let i=0;i<3;i++){r(30+i*2,22+4*i,4,2,rust);r(30+i*2,21+4*i,2,1,tea);}
      e(15,28,9,10,cream);e(14,29,6,9,snow);
      e(11,38,6,2,plum);e(20,38,5,2,plum);e(12,37,5,2,cream);e(21,37,4,2,cream);
      r(11,37,1,2,tea);r(19,37,1,2,tea);
      for(const p of [6,20]){
        f([[p,2],[p+10,7],[p,13]],plum);f([[p+1,4],[p+8,7],[p+1,12]],pink);
      }
      f([[19,7],[27,2],[27,13]],plum);f([[21,7],[26,4],[26,12]],pink);
      e(16,15,13,10,plum);e(16,14,12,10,'#ec963d');
      e(10,19,5,4,cream);e(20,19,6,4,cream);e(15,20,6,4,cream);
      for(let i=0;i<3;i++){r(11+4*i,5,2,4-i%2,rust);r(12+4*i,8,1,2,tea);}
      for(const j of [10,20]){
        if(blink){r(j-2,15,5,1,ink);}
        else{e(j,14,2,3,ink);r(j-1,13,1,1,snow);r(j-1,16,3,1,moss);}
      }
      r(13,17,5,2,rust);r(15,19,1,2,plum);r(13,20,2,1,plum);r(16,20,2,1,plum);
      line(2,17,8,19,plum);line(1,21,9,20,plum);line(22,19,31,17,plum);line(22,20,31,21,plum);
    });
  }
  function film(a,n,p){
    const {r,e,box:b,line}=a;
    a.fade(0,108,['#8c4554','#a65a50','#ce7b56','#e39858']);
    wood(a,67,41);
    b(21,15,59,46,lake,plum,gold);r(26,18,49,37,pine);r(28,20,45,34,'#8fb7ae');
    r(49,18,3,38,plum);r(24,34,52,3,plum);r(17,57,69,6,tea);r(18,57,67,1,cream);
    planter(a,43,59,2);
    e(118,84,71,14,plum);e(118,84,68,12,rose);e(118,84,59,10,tea);
    if(p.late){
      const x=p.page===1?35:60;
      b(x-26,32,54,49,ochre,plum,gold);b(x-20,36,42,35,'#eb9651',plum,cream);
      b(x-32,61,63,26,ochre,plum,pink);b(x-26,64,51,14,gold,plum,cream);
      for(const u of [-27,22])r(x+u,86,5,8,plum);
      b(x-16,41,17,14,rose,tea,gold);r(x-13,42,2,11,pink);r(x-7,42,2,11,pink);
      b(x+4,66,17,10,'#d1713e',tea,cream);for(let j=0;j<3;j++)r(x+7+j*4,67,2,8,gold);
      const size=p.page===1?3:2;
      const left=p.page===1?73:111,w=p.page===1?122:88;
      b(left,19,w,70,ink,plum,tea);
      b(left+5,24,w-10,58,lake,pine,denim);
      if(p.page){
        figure(a,'luna',left+w/2,84,size,'down',0,15);
        if(p.page===1){
          r(left+5,0,w-10,19,plum);r(left+5,18,w-10,3,tea);
          r(left+5,20,w-10,5,ink);r(left+6,24,w-12,1,denim);
        }
        goods(a,left+w/2-5,70,p.page===1?8:6,p.page===1?1.3:1);
        r(left+6,26,w-12,55,'#5882b05f');
      }
      line(left+10,50,left+26,30,'#ffeccc61',3);line(left+13,58,left+36,30,'#ffeccc61');
      r(left+w-11,84,4,2,rose);
    }else if(p.page===1){
      cat(a,118,88,1.65,true);goods(a,102,96,10,3.2);
      r(104,66,6,1,plum);r(105,69,5,1,rust);
    }else if(p.page===2){
      b(64,82,94,11,ochre,plum,gold);r(66,86,90,2,tea);e(145,89,6,3,rust);
      cat(a,106,89,2,false,n%25<2);
    }else{
      goods(a,69,93,10,2.85);cat(a,145,93,2,false,n%26<2);
    }
    for(let i=0;i<2;i++){
      const y=i?100:0;r(0,y,224,8,ink);
      for(let j=0;j<21;j++)r(3+11*j,y+2,7,4,cream);
    }
    b(187,9,27,12,ink,plum);a.text(200,13,'0'+(p.page+1),gold);
  }
  function bagClip(a,x,y,i,after){
    const {r,e,box:b,line}=a;
    if(after){
      b(x-14,y-23,29,23,cream,plum,gold);
      if(i===0){for(let j=0;j<4;j++)r(x-12+j*7,y-21,4,19,rose);r(x-3,y-21,7,19,plum);e(x,y-6,3,3,gold);}
      if(i===1){
        for(let j of [-6,5]){r(x+j,y-16,2,12,ink);b(x+j-2,y-18,6,5,denim,ink,cloud);r(x+j,y-17,1,3,plum);}
      }
      if(i===2){b(x-11,y-19,22,16,pine,ink,mint);r(x-9,y-11,18,6,ochre);r(x-6,y-15,12,6,tea);r(x-2,y-14,4,9,cream);}
      if(i===3){b(x-4,y-18,9,15,gold,plum,cream);r(x-3,y-15,7,2,tea);r(x+1,y-12,2,7,ochre);}
      if(i===4){b(x-10,y-18,21,14,rose,plum,pink);r(x-9,y-15,19,3,cream);r(x-6,y-9,13,1,berry);}
      if(i===5){e(x,y-11,10,8,pine);e(x,y-13,9,6,sea);e(x,y-12,7,4,pine);}
      if(i===6){b(x-12,y-17,25,11,rose,plum,gold);r(x-8,y-16,2,9,cream);r(x+6,y-16,2,9,cream);star(a,x,y-12);}
      if(i===7){r(x-12,y-20,25,17,sea);line(x-10,y-8,x+8,y-16,mint,2);for(let j=0;j<4;j++)e(x-9+5*j,y-7-3*j,1,1,gold);}
      return;
    }
    if(i===0){for(let j=0;j<3;j++)b(x-12+3*j,y-20+3*j,21,14,cream,plum,gold);}
    if(i===1){b(x-13,y-19,27,19,tea,plum,gold);e(x,y-11,6,6,gold);r(x-7,y-9,14,2,cream);r(x-1,y-5,3,2,plum);}
    if(i===2){line(x-16,y-18,x+16,y-14,plum);for(let j=0;j<4;j++)b(x-13+7*j,y-19+j,5,12,sea,ink,mint);}
    if(i===3){b(x-14,y-23,29,10,tea,plum,gold);for(let j=0;j<3;j++){r(x-10+j*9,y-18,3,14,plum);r(x-11+j*9,y-7,4,3,ochre);}}
    if(i===4){b(x-12,y-16,24,15,pink,plum,cream);b(x-15,y-19,24,16,sea,ink,gold);r(x-13,y-15,20,2,mint);r(x-10,y-10,15,2,mint);}
    if(i===5){e(x,y-11,11,11,ink);e(x,y-11,7,7,cloud);e(x,y-11,5,5,denim);e(x,y-11,2,2,ink);}
    if(i===6){for(let j=0;j<3;j++){b(x-14+j*2,y-23+j*6,25,10,rose,plum,gold);r(x-8+j*2,y-21+j*6,1,6,cream);}}
    if(i===7){b(x-9,y-20,18,13,gold,plum,cream);r(x-5,y-7,10,5,lake);warm(a,x,y-15,10);}
  }
  function parcelCard(a,n,p,whole=false){
    const {r,e,box:b,line,text:t}=a,s=G().read();
    brick(a,0,0,224,108,'#945147','#763d49');
    if(whole){
      for(let j=0;j<8;j++){
        const x=37+50*(j%4),y=42+48*(j>>2);
        b(x-23,y-34,47,38,plum,ink,tea);
        if(s.n>j){
          if(s.done?.[j]!==undefined)bagClip(a,x,y-5,j,true);
          else if(j===s.parcel)arrow(a,x,y-11,'up',n);
          else goods(a,x,y,j===0?6:10,1.2);
          b(x-8,y-36,17,7,sea,ink,mint);
        }
        b(x-25,y,51,10,ochre,plum,gold);t(x,y+3,String(j+1),ink);
      }
      return;
    }
    wood(a,68,43);
    b(99,9,103,87,pine,plum,mint);
    r(102,12,97,80,'#163848');
    const j=p.i;
    stamp(a,'parcel-'+j+'-'+!!p.after,34,28,103,13,2.7,b=>bagClip(b,17,26,j,p.after));
    if(n%13<3)mark(a,175,33+n%3,gold,2);
    b(105,77,91,15,sea,ink,mint);t(151,82,p.after?'RETURNED':'DELIVERY',snow);
    goods(a,53,95,p.after?10:9,2.73);
    b(50,31,9,17,sea,ink,mint);r(53,34,3,3,snow);r(54,38,1,7,plum);
    b(19,77,65,15,cream,ink,gold);t(51,82,'NUMBER '+(j+1),rust);
  }
  function paper(a,n,kind,p){
    const {r,e,box:b,line,text:t}=a;
    wood(a,0,108);
    if(kind==='badge'){
      for(let i=0;i<3;i++){
        const x=24+i*88;
        b(x-6,7,12,17,tea,plum,gold);e(x,16,4,4,cream);r(x,18,2,11,ink);r(x-1,26,4,3,cream);
      }
      line(112,18,70,46,sea,4);line(112,18,154,46,sea,4);
      b(52,43,120,54,berry,plum,pink);b(55,46,114,48,rose,rust,cream);
      t(112,51,'HALFWAY',cream,2);t(112,65,'G R O C E R Y',cream);
      b(69,74,85,14,cream,plum,gold);r(76,84,70,1,'#cc8a57');
      if(n%21<5)mark(a,113,20,cream,2);
      return;
    }
    const j=p.j,s=G().read(),q=D().guests[j],answer=s.answers?.[j];
    b(48,9,123,97,pink,plum,cream);b(43,4,123,97,cream,plum,snow);
    for(let i=0;i<15;i++)r(46+i*8,99,4,3,tea);
    b(51,9,109,17,berry,rust,pink);t(106,14,'HALFWAY GROCERY',cream);
    t(105,31,'NIGHT '+(1+(j>>1))+' - '+(j%2+1),plum);
    r(51,39,107,1,tea);
    for(let i=0;i<q.want.length;i++){
      const key=q.want[i],y=46+i*11;
      t(80,y,marks[key],ink);t(138,y,String(D().goods[key][1]),plum);
      r(104,y+4,17,1,tea);
    }
    r(51,78,107,1,tea);
    t(76,84,q.k.toUpperCase(),rust);t(139,84,String(FarmMidnightTill.total(q.want)),plum);
    goods(a,192,90,props[j],1.75);
    if(answer===0){line(112,80,115,86,sea,2);line(115,86,122,77,sea,2);}
    if(answer===1){e(115,83,5,5,sea);e(115,83,3,3,cream);}
    line(15,74,32,15,gold,3);line(32,15,34,7,pink,3);line(15,74,13,80,ink,2);
  }
  function crate(a,n,p){
    const {box:b,text:t,r}=a;
    brick(a,0,0,224,108,'#6b4250','#4a3449');
    b(13,12,198,75,lake,plum,cloud);b(18,17,188,65,night,ink,denim);
    for(let i=0;i<5;i++){r(19,19+i*9,186,7,denim);r(19,19+i*9,186,1,cloud);}
    wood(a,80,29);
    for(let j=0;j<p.stack;j++)goods(a,27,91-j*22,9,1.2);
    b(49,39,123,56,tea,plum,gold);
    for(let i=0;i<2;i++)goods(a,84+50*i,78,p.items[i],2.24);
    b(48,67,130,36,ochre,plum,gold);b(53,71,120,29,tea,plum,ochre);
    for(let i=0;i<2;i++){b(57+i*56,76,53,19,cream,plum,pink);t(83+56*i,83,marks[p.items[i]],ink);}
    b(191,46,17,39,cream,plum,pink);for(let j=0;j<3;j++)b(195,50+j*10,9,9,j<p.stack?moss:cream,rust,pink);
  }
  function shelf(a,n,p){
    const {r,box:b,e,text:t}=a;
    brick(a,0,0,224,108);
    for(const [j,key] of p.items.entries()){
      const x=p.items.length===1?112:61+j*102;
      wallShelf(a,x-45,13,90,86,marks[key],accent[key]);
      const s=G().read().stock?.[key]??1;
      e(x,89,36,4,shadow);
      for(let i=0;i<Math.min(4,s);i++)goods(a,x-29+i*19,83,key,1.31);
      goods(a,x,88,key,2.64);
      if(key===0||key===1)vapor(a,x,29,n);
      b(x-14,93,29,10,cream,ink,gold);t(x,96,String(D().goods[key][1]),ink);
    }
  }
  // Four paired bays, top then bottom. Keep the pointer geometry
  // identical to the drawing, especially on a very narrow phone.
  const shelfIndex=(x,y)=>x<0||x>=224||y<0||y>=108?null:Math.floor(x/56)*2+Number(y>=54);
  function all(a,p){
    const {r,box:b,text:t,e}=a;
    r(0,0,224,108,plum);
    for(let i=0;i<8;i++){
      const x=28+(i>>1)*56,y=54*(i%2);
      const count=p.bag.filter(k=>k===i).length;
      b(x-27,y+1,54,52,count?'#36675e':'#48304a',ink,tea);
      b(x-25,y+40,50,12,accent[i],plum,cream);
      if(i===3)b(x-25,y+40,50,12,sea,plum,mint);
      t(x,y+44,marks[i],snow);
      e(x,y+37,18,2,shadow);goods(a,x-3,y+38,i,1.27);
      if(count){e(x+17,y+12,7,7,gold);t(x+17,y+10,String(count),plum);}
      else if(p.bins)t(x+18,y+10,String(p.bins[i]),pink);
    }
  }
  function coins(a,n,p){
    const {r,e,box:b,text:t}=a;
    wood(a,0,108);b(8,5,208,98,pine,plum,mint);b(11,8,202,92,sea,pine,mint);
    b(17,13,190,36,ink,plum,denim);
    const print=v=>Math.floor(v/100)+' '+String(v%100).padStart(2,'0');
    t(56,18,'BILL',mint);t(56,30,print(p.given),mint,2);
    t(113,18,'TOTAL',cream);t(113,30,print(p.price),cream,2);
    t(171,18,'LEFT',pink);t(171,30,print(p.left),pink,2);
    for(let i=0;i<4;i++){
      const v=[100,25,10,5][i],x=47+i*44;
      b(x-20,55,41,39,plum,ink,tea);b(x-18,82,37,10,cream,ink,gold);
      const count=p.cash.filter(c=>c===v).length;
      t(x,85,String(v),ink);
      for(let j=0;j<count;j++){
        const y=76-j*4;
        e(x,y,13,5,ink);e(x,y-1,12,4,v===100?gold:cloud);r(x-4,y-2,10,1,cream);
      }
    }
    if(p.left===0)mark(a,198,23,mint,2+n%3);
  }

  function label(kind,p){
    switch(kind){
      case 'cover':return 'A little shop between the hospital and the station. The window stays open.';
      case 'intro':return D().nights[p.n][2]+'. Nita’s night counter.';
      case 'guest':case 'out':case 'window':return D().title(p.k)+(kind==='window'?' at the little window.':' at the counter.');
      case 'last':return 'Mavis shows Luna how she folds the tape. Jing and Eli outside by the door.';
      case 'back':return 'A blue bin on the back step under a yellow streetlight.';
      case 'light':return 'The little bus at the stop. Lights falling across the puddles.';
      case 'slip':return 'A receipt for '+D().title(D().guests[p.j].k)+'. Night '+(1+(p.j>>1))+'.';
      case 'cat':return (p.late?'An orange chair':'An orange cat and a bag')+'. Picture '+(p.page+1)+' of 3.';
      case 'tray':return 'A shelf with eight spaces for things people send back.';
      case 'parcel':return p.after?D().parcels[p.i][8]:D().parcels[p.i][4];
      case 'badge':return 'A red badge with a space for a name.';
      case 'coins':return FarmMidnightTill.money(p.left)+' left to count back.';
      case 'all':return 'Four pairs of groceries, top then bottom. '+D().goods.map(q=>q[0]).join(', ')+'.';
      case 'crate':case 'shelf':return p.items.map(k=>D().goods[k][0]).join(' and ')+'.';
      default:return 'Halfway Grocery';
    }
  }
  function card(a,n,kind,p){
    switch(kind){
      case 'cover':case 'back':case 'light':return cityCard(a,n,kind,p);
      case 'guest':case 'out':return customer(a,n,kind,p);
      case 'intro':return intro(a,n,p);
      case 'last':return reunion(a,n,p);
      case 'window':return windowCard(a,n,p);
      case 'cat':return film(a,n,p);
      case 'badge':case 'slip':return paper(a,n,kind,p);
      case 'tray':case 'parcel':return parcelCard(a,n,p,kind==='tray');
      case 'crate':return crate(a,n,p);
      case 'shelf':return shelf(a,n,p);
      case 'all':return all(a,p);
      case 'coins':return coins(a,n,p);
    }
  }
  // Gestures are shortcuts. Every operation also has an ordinary,
  // labeled button and a textual reading of the state of the object.
  const routeCenter=(m,i)=>[112+(i%m.w-(m.w-1)/2)*46,22+34*Math.floor(i/m.w)];
  const place=(count,i)=>112+(i-.5*(count-1))*(count===5?43:53);
  const knob=i=>44+i*68;
  function key(m,q,x,y){
    const i=Math.floor(x/56);
    const pair=size=>Math.max(0,Math.min(size-2,Math.floor((x-place(size,0))/(size===5?43:53))));
    switch(m.task){
      case 'fold':return 'fold'+(x<77?0:x>=147?1:y>=56?2:3);
      case 'tray':case 'hang':return 'swap'+pair(q.length);
      case 'beat':return 'beat'+Math.floor(x/28);
      case 'dials':return 'knob'+(x<78?0:x<146?1:2);
      case 'crop':{
        const dx=x-(58+36*q[0]),dy=y-(29+26*q[1]);
        return 'pan'+(Math.abs(dx)>Math.abs(dy)*1.4?dx<0?0:2:dy<0?1:3);
      }
      case 'route':{
        for(let j=0;j<m.w*3;j++){
          const [u,v]=routeCenter(m,j);
          if(Math.abs(u-x)<=23&&Math.abs(v-y)<=17)return 'stop'+j;
        }
        return null;
      }
      case 'tags':return 'flip'+(m.v===2?i:pair(4));
    }
  }
  const highlight=match=>match?gold:plum;
  function folds(a,n,m,q,hint){
    const {r,e,f,box:b,text:t,line}=a;
    wood(a,0,112);
    b(74,24,76,64,tea,plum,gold);b(78,27,68,59,'#ffd798',rust,cream);
    if(m.v===0)goods(a,113,79,6,1.85);
    if(m.v===1)goods(a,113,80,1,1.75);
    if(m.v===2){b(85,36,54,40,cream,ink,snow);r(88,40,48,28,denim);cat(a,110,68,.66);}
    for(const [i,x,y,w,h] of [[0,19,28,58,55],[1,147,28,58,55],[2,77,86,70,24],[3,77,2,70,25]]){
      if(q.includes(i))continue;
      b(x,y,w,h,'#d79555',highlight(hint==='fold'+i),gold);
      if(i<2){
        const u=i===0?x+w-3:x+2;r(u,y+4,1,h-8,tea);r(x+3,y+3,w-6,h-6,'#ffdda334');
      }else r(x+4,y+(i===3?h-4:2),w-8,1,tea);
      t(x+w/2,y+h/2-2+(i===2?3:i===3?-3:0),m.names[i].toUpperCase(),ink);
      arrow(a,[60,162,111,111][i],[44,44,90,19][i],['right','left','up','down'][i],0,
        hint==='fold'+i?plum:cream);
    }
    for(const i of q){
      const [x,y,w,h]=[[77,28,48,55],[99,28,48,55],[77,45,70,39],[77,28,70,37]][i];
      b(x,y,w,h,i%2?'#eda55b':'#e8b774',rust,cream);
      r(x+4,y+4,w-8,h-8,'#fff0bf33');r(x+6,y+5,8,2,cream);
    }
    if(q.length){const left=q.at(-1)===1?134:82;line(left,48,left,64,gold,4);r(left,46,5,5,cream);}
  }
  function swaps(a,q,hint,prefix='swap'){
    for(let i=0;i<q.length-1;i++){
      const u=(place(q.length,i)+place(q.length,i+1))/2,lit=hint===prefix+i;
      a.box(u-17,89,35,18,lit?gold:sea,ink,lit?cream:mint);
      const c=lit?ink:cream;
      a.text(u-11,96,String(i+1),c);a.text(u+11,96,String(i+2),c);
      a.r(u-5,96,11,1,c);a.r(u-5,100,11,1,c);a.line(u+2,93,u+5,96,c);a.line(u-5,100,u-2,103,c);
    }
  }
  function tray(a,n,m,q,hint){
    const {r,e,b,box,text:t,line,f}=a;
    wood(a,0,112);box(6,5,212,81,plum,ink,pink);
    const down=Math.min(10,Math.max(-10,m.torque(q)));
    const level=x=>62+Math.round((x-112)*down/100);
    f([[90,83],[112,56],[134,83]],gold);box(88,80,49,6,tea,plum,cream);
    line(12,level(12),210,level(210),ink,5);line(12,level(12)-1,210,level(210)-1,cream,3);
    q.forEach((k,j)=>{
      const x=place(4,j),y=level(x),i=[[0,3,2,-1],[5,3,2,9],[1,0,2,8]][m.v][k];
      if(i!==-1)goods(a,x,y-1,i,1.24);
      else e(x,y-6,14,4,ink);
      box(x-17,10,35,12,sea,ink,mint);t(x,14,m.names[k].toUpperCase(),snow);
      e(x,y+9,7,7,ink);t(x,y+7,String(m.weights[k]),gold);
    });
    swaps(a,q,hint);
  }
  function beat(a,n,m,q,hint){
    const {r,e,box:b,text:t,line}=a;
    wood(a,0,112);b(1,8,222,98,plum,ink,tea);b(4,12,216,44,pine,ink,mint);
    for(let j=0;j<3;j++)r(7,22+j*11,211,1,sea);
    q.forEach((v,i)=>{
      const x=i*28+14,lit=hint==='beat'+i;
      if(m.target.includes(i))e(x,25,5,5,gold);
      if(v){r(x-2,39,4,17,pink);e(x,41,6,5,rose);e(x-1,39,4,3,cream);}
      b(x-12,56,24,45,lit?gold:v?rose:cream,ink,v?pink:snow);
      r(x-10,91,20,7,v?berry:tea);
      t(x,67,String(i+1),ink,2);
      if(v)r(x-8,84,16,3,berry);
    });
  }
  function dials(a,n,m,q,hint){
    const {r,e,box:b,text:t,line}=a;
    wood(a,0,112);b(5,8,214,96,ink,plum,tea);b(8,12,208,88,pine,ink,mint);
    for(const [i,v] of q.entries()){
      const x=knob(i),y=54,lit=hint==='knob'+i;
      e(x,y,24,24,ink);e(x,y-2,21,21,lit?gold:cloud);e(x,y-2,17,17,sea);e(x,y-2,11,11,pine);
      for(let j=0;j<=4;j++){
        const theta=(j-2)*Math.PI*.31,dx=Math.sin(theta),dy=-Math.cos(theta);
        r(x+dx*27-1,y-2+dy*24,3,3,m.target[i]===j?gold:cloud);
        if(j===v)line(x,y-3,x+dx*15,y-3+dy*15,cream,3);
      }
      e(x,y-2,6,6,plum);t(x,y-4,String(v),snow);t(x,17,m.names[i].toUpperCase(),cream);
      for(let j=0;j<4;j++)b(x-17+j*9,84,8,8,v>j?gold:plum,ink);
    }
  }
  function crop(a,n,m,q,hint){
    const {r,e,box:b,text:t,line}=a;
    const [cx,cy]=[4+36*m.target[0],4+26*m.target[1]],x=4+q[0]*36,y=4+q[1]*26;
    if(m.v===0){
      wood(a,0,112);goods(a,157,86,8,2.8);hands(a,44,58,1.9);
    }else if(m.v===1){
      skyline(a,89,true);r(0,88,224,24,plum);bus(a,52,81,true);figure(a,'susie',158,87,2,'down',0,8);
    }else{
      brick(a,0,0,224,112);b(7,5,68,42,cream,ink,snow);r(10,8,62,30,denim);hands(a,19,10,1.03);
      figure(a,'susie',148,107,3,'left',0,15);goods(a,125,83,8,1.7);
    }
    for(let i=0;i<6;i++)for(let j=0;j<4;j++){
      const u=4+36*i,v=4+26*j;
      if(u<x||u>=x+108||v<y||v>=y+52)r(u,v,36,26,'#1e1c3ba9');
      r(u,v,36,1,'#f5c98a7d');r(u,v,1,26,'#f5c98a7d');
    }
    for(const [u,v] of [[cx+7,cy+7],[cx+101,cy+45]]){
      e(u,v,5,5,ink);mark(a,u,v,snow,4);
    }
    for(let i=0;i<3;i++){
      const c=i===1?gold:ink;r(x+i-1,y+i-1,110-2*i,1,c);r(x+i-1,y+53-i,110-2*i,1,c);
      r(x+i-1,y+i-1,1,54-2*i,c);r(x+109-i,y+i-1,1,54-2*i,c);
    }
    const u=x+54,v=y+26;
    for(let i=0;i<4;i++)if(hint==='pan'+i){
      const dx=[-36,0,36,0][i],dy=[0,-15,0,15][i];
      e(u+dx,v+dy,6,6,ink);arrow(a,u+dx,v+dy,['left','up','right','down'][i],0,gold);
    }
  }
  function hang(a,n,m,q,hint){
    const {r,e,box:b,text:t,line}=a;
    brick(a,0,0,224,112);wire(a,0,7,223,7);
    for(const [i,k] of q.entries()){
      const x=place(q.length,i),y=12+4-Math.abs(i-2)*2;
      b(x-19,y,39,65,cream,plum,snow);r(x-16,y+4,33,39,[sea,pine,denim,lake,rust][k]);
      if(m.v===0){
        if(k===0)goods(a,x,y+39,2,1.25);
        if(k===1)b(x-11,y+12,22,26,pink,plum,cream);
        if(k===2)goods(a,x,y+40,10,1.25);
        if(k===3)hands(a,x-15,y+14,.71);
      }else if(m.v===1){
        if(k===0){b(x-12,y+9,24,30,ochre,ink,gold);r(x-8,y+13,16,22,lake);}
        if(k===1){e(x,y+17,7,7,gold);e(x,y+17,4,4,pine);r(x-2,y+22,3,14,gold);r(x+1,y+31,6,3,gold);}
        if(k===2){b(x-8,y+16,16,17,gold,plum,cream);e(x,y+23,3,3,ink);r(x-1,y+23,3,6,ink);}
        if(k===3){b(x-10,y+10,21,27,tea,plum,gold);e(x+6,y+25,2,2,gold);}
      }else{
        if(k===0){line(x-11,y+29,x+5,y+21,cream);line(x-9,y+31,x+10,y+23,gold);}
        if(k===1){e(x,y+29,9,6,gold);for(let j=0;j<4;j++)e(x-9+6*j,y+18+j%2*2,2,3,pink);}
        if(k===2){for(let j=0;j<4;j++)r(x-12+j*6,y+10,6,27,j%2?gold:ochre);}
        if(k>=3){line(x-9,y+32,x+3,y+12,ochre,6);line(x-8,y+34,x+5,y+13,gold,4);if(k===4)e(x+6,y+14,4,4,cream);}
      }
      t(x,y+51,m.names[k].toUpperCase(),ink);b(x-3,y-5,7,11,pine,plum,mint);
    }
    swaps(a,q,hint);
  }
  function route(a,n,m,q,hint){
    const {r,e,box:b,text:t,line}=a;
    wood(a,0,112);b(8,1,208,110,cream,plum,snow);
    for(let i=0;i<3*m.w;i++){
      const [x,y]=routeCenter(m,i);
      b(x-21,y-15,43,31,hint==='stop'+i?gold:q.includes(i)?mint:'#e7ad76',plum,snow);
      if(i===m.closed){line(x-10,y-9,x+8,y+8,berry,3);line(x+10,y-9,x-9,y+8,berry,3);}
      if(m.stops.includes(i)){e(x+7,y,8,8,pine);star(a,x+7,y,cream);}
      if(i===m.end){
        b(x,y-8,13,18,sea,ink,mint);r(x+8,y-1,3,2,gold);
      }
    }
    for(let j=1;j<q.length;j++){
      const [x,y]=routeCenter(m,q[j-1]),[u,v]=routeCenter(m,q[j]);
      line(x-1,y-1,u-1,v-1,sea,3);
    }
    for(let i=0;i<m.w*3;i++){
      const [x,y]=routeCenter(m,i);
      b(x-18,y-12,13,11,cream,plum,snow);t(x-12,y-9,String(i+1),ink);
    }
    const [x,y]=routeCenter(m,q.at(-1));e(x,y,7,7,berry);mark(a,x,y,cream);
  }
  function tags(a,n,m,q,hint){
    const {r,e,box:b,text:t}=a;
    wood(a,0,112);b(6,5,212,79,pine,ink,mint);
    const word=m.value(q);
    for(let i=0;i<4;i++){
      const x=place(4,i),lit=m.v===2&&hint==='flip'+i;
      b(x-20,15,40,62,lit?gold:cream,plum,snow);
      b(x-17,19,34,54,q[i]?berry:lake,ink,rose);
      t(x,32,word[i],cream,5);
      b(x-4,9,8,16,tea,plum,gold);r(x-2,14,4,2,cream);
      if(m.v===2){b(x-20,88,40,19,lit?gold:sea,ink,mint);t(x,95,'HOLD '+(i+1),lit?ink:cream);}
    }
    if(m.v!==2)swaps(a,q,hint,'flip');
  }
  function machine(a,n,m,q,hint){
    ({fold:folds,tray,beat,dials,crop,hang,route,tags})[m.task](a,n,m,q,hint);
    if(m.win(q)){mark(a,9,8,cream);mark(a,215,8,gold);}
  }

  return {wood,warm,room,apron,crossing,peg,card,label,key,shelfIndex,machine};
})();
