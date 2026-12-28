/* Night on the far side of the window. A light is made of three or four
   flat colors. No bitmap files are loaded here. */
'use strict';
window.FarmNocturneArt=(()=>{
  const W=492,H=330,w=208,h=134,pi=Math.PI;
  const black='#110f27',ink='#1f1838',dark='#201e44',deep='#242c57',blue='#395386',water='#256580',
    violet='#5b568e',lilac='#a489c3',pink='#ed8faa',rose='#b75882',wine='#76335c',red='#ae3849',
    tomato='#eb5e59',peach='#f38768',amber='#eaa04d',green='#428356',sand='#e5b177',gold='#ffd069',light='#ffe79e',cream='#fff4ce',
    snow='#f6fbff',ice='#b7e3e8',sky='#93bcee',cloud='#718cc3',lily='#adcf84',foam='#60cec6',
    teal='#25948e',pine='#165867',leaf='#236460',mint='#96edc1',wood='#995154',bark='#602e4d',oak='#be7051';
  const colors={black,ink,dark,deep,blue,water,violet,lilac,pink,rose,wine,red,tomato,peach,amber,gold,light,cream,
    snow,ice,sky,cloud,lily,foam,teal,pine,leaf,mint,wood,bark,oak,green,sand};
  const lamps={mei:[peach,gold,cream],ramya:[lilac,foam,ice]};
  const n=(i,j)=>FarmArt.noise(i,j),round=Math.round,wave=(t,r=1)=>round(Math.sin(t)*r);
  const even=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const x0=246,spots=[[129,182],[246,243],[363,182]];
  const floors={
    frame:spots,glass:[[135,236],[246,184],[357,236]],scale:[[157,155],[246,243],[335,155]],
    patch:[[125,196],[244,175],[363,223]],road:[[111,169],[256,216],[369,167]],
    breath:[[130,228],[248,193],[352,218]]
  };
  const centers=k=>floors[k]||spots;
  const tone=(role,index=1)=>lamps[role]?.[index]||light;
  const palettes={
    landing:[dark,deep,blue,violet,rose,wood],frame:[ink,deep,wine,rose,peach,amber],
    glass:[deep,blue,water,teal,foam,ice],scale:[black,dark,violet,rose,pink,light],
    patch:[ink,wine,red,wood,peach,gold],road:[black,deep,blue,lilac,pink,peach],
    breath:[dark,blue,violet,lilac,sky,ice],eaves:[ink,violet,rose,peach,gold,light]
  };
  function fade(a,y0,y1,range,width=a.w){
    range.forEach((c,i)=>a.r(0,y0+Math.floor(i*(y1-y0)/range.length),width,Math.ceil((y1-y0)/range.length)+1,c));
  }
  function bloom(a,x,y,r,c){
    for(let i=3;i>=1;i--)a.e(x,y,r*(i+1),r*(i+1),c+['','30','1c','0d'][i]);
  }
  function spark(a,x,y,r,c){
    a.r(x-r,y,2*r+1,1,c);a.r(x,y-r,1,2*r+1,c);if(r>2)a.e(x,y,1,1,snow);
  }
  function moon(a,x,y,rad,shadow=deep,full=false){
    bloom(a,x,y,rad,light);a.e(x,y,rad,rad,cream);
    if(!full)a.e(x+rad*.4,y-rad*.3,rad*.93,rad*.93,shadow);
    else{
      a.e(x-rad*.36,y+rad*.32,rad*.22,rad*.2,light);a.e(x+rad*.4,y-rad*.16,rad*.14,rad*.14,light);
    }
  }
  function skyway(a,width,height,k,year=3){
    const {r,e,line,f}=a,list=palettes[k]||palettes.landing;
    fade(a,0,height,list,width);
    for(let i=0;i<width/3;i++){
      const x=n(i,16)%width,y=n(i,33)%(height-14);
      if(i%14===0)spark(a,x,y,1,i%2?whiteStar():sky);
      else r(x,y,1,1,i%2?cream:ice);
    }
    const high=width>300;
    moon(a,round(width*((k==='frame'||k==='patch') ? .23 : .76)),round(height*.29),high?18:12,list[1],k==='eaves'||year===28);
    for(let i=0;i<width/29;i++){
      const x=n(i,21)%width,y=11+n(i,31)%(height-21);
      e(x,y,17+n(i,9)%25,2,'#ffe7ad2d');e(x+7,y-3,11,3,'#fffade36');
    }
    for(let j=0;j<3;j++){
      const p=[[0,height]];
      for(let x=0;x<width+12;x+=11){
        p.push([x,height-31+j*9+wave(.048*x+j,7)+wave(.12*x+j,4)-n(j,x)%5]);
      }
      f([...p,[width,height]],[violet,blue,deep][j]);
    }
    for(let i=0;i<width/13;i++){
      const x=13*i,y=height-7-n(i,3)%20,w=12+n(i,4)%12;
      r(x,y,w,height-y,deep);f([[x-3,y],[x+w/2,y-8],[x+w+3,y]],ink);
      for(let j=x+2;j<x+w-3;j+=6)if(n(j,i)%3<2)r(j,y+2,3,4,j%3?amber:foam);
    }
    line(0,height-1,width,height-1,black,2);
  }
  function whiteStar(){return '#ffecd5';}
  function pool(a,x,y,width,height,lit=foam){
    const {r}=a;
    r(x,y,width,height,dark);
    for(let i=0;i<width*height/101;i++){
      const u=x+n(i,6)%width,v=y+n(i,22)%height;
      r(u,v,Math.min(x+width-u,3+n(i,74)%12),1,[water,blue,lit+'91'][i%3]);
    }
    for(let j=0;j<height/4;j++){
      const u=x+round(width*.58)+wave(.22*j,4);
      r(u-3-j%8,y+4*j,7+2*(j%8),1,lit);
    }
  }
  function ivy(a,x,y,len,left=false,c=teal){
    const {line,e}=a;
    const sign=left?-1:1;
    for(let j=0;j<len;j+=3){
      const u=x+wave(j*.24,2);
      line(u,y+j,x+wave((j+3)*.24,2),y+j+3,leaf);
      if(j%9===0){
        e(u-3*sign,y+j,4,2,leaf);e(u+4*sign,y+j+4,5,3,c);
        if(n(j,x)%3===0)e(u+4*sign,y+j+3,2,2,light);
      }
    }
  }
  function fir(a,x,y,height,c=pine){
    const {r,f}=a;
    r(x-2,y-height,5,height,bark);
    for(let j=0;j<4;j++){
      const b=height*(.22+j*.044),top=y-height-7+j*height*.17;
      f([[x-b,top+height*.45],[x,top],[x+b,top+height*.45]],c);
      f([[x-b*.9,top+height*.4],[x,top],[x-b*.33,top+height*.33]],j%2?blue:deep);
    }
  }
  function globe(a,x,y,z=1,c=gold){
    const {r,e}=a;
    bloom(a,x,y,4*z,c);
    e(x,y,6*z,8*z,ink);e(x,y,5*z,7*z,c);
    r(x-z,y-6*z,2*z,12*z,whiteStar());r(x-4*z,y-9*z,8*z,2*z,bark);r(x-4*z,y+7*z,8*z,2*z,bark);
  }
  function wire(a,x,y,u,v,sag=10,count=7,c=gold){
    const {line,e}=a;
    let last=[x,y];for(let i=1;i<=count;i++){
      const z=i/count,b=x+(u-x)*z,h=y+(v-y)*z+Math.sin(z*pi)*sag;
      line(...last,b,h,ink);
      e(b,h+2,3,3,black);e(b,h+2,2,2,i%2?light:c);e(b,h+2,5,5,'#ffe36c35');
      last=[b,h];
    }
  }
  function windowpane(a,x,y,width,height,c,bright=false){
    const {r,box}=a;
    box(x-2,y-3,width+4,height+6,bark,black,oak);
    box(x,y,width,height,c,ink,cream);
    r(x+width/2-1,y+1,2,height-2,ink);r(x,y+height*.45,width,2,ink);
    r(x-3,y+height,width+6,3,black);r(x-4,y+height,width+6,1,peach);
    if(bright)bloom(a,x+width/2,y+height/2,6,c);
  }
  function handrail(a,x,y,width,dir=1,c=blue){
    const {r}=a;
    for(let j=0;j<width;j+=15){
      r(x+j,y-17,4,21,ink);r(x+j+1,y-18,2,19,c);
      if(j%60===0)r(x+j-1,y-22,6,3,amber);
    }
    for(const dy of [-15,-9]){
      r(x,y+dy,width,4,ink);r(x,y+dy,width,1,c);
    }
  }
  function ribbon(a,x,y,u,v,width,c){
    const len=Math.ceil(Math.hypot(u-x,v-y));
    for(let i=0;i<len;i+=3){
      const f=i/len;
      const X=x+(u-x)*f,Y=y+(v-y)*f;
      a.e(X,Y,width,width*.58,c);
    }
  }
  function pumpkin(a,x,y,r,n=0,face=1){
    const {e,line,f}=a;
    line(x,y-r+2,x+face*3,y-r-4,green,3);
    e(x,y,r+2,r*.8+1,bark);
    for(let j=-1;j<=1;j++)e(x+r*.52*j,y,r*.51,r*(.83-.1*Math.abs(j)),j?tomato:peach);
    const lit=n%21>14?light:cream;
    for(const j of [-1,1]){
      const u=x+j*r*.39;
      f([[u-r*.18,y-1],[u,y-r*.45],[u+r*.18,y-1]],lit);
    }
    const h=2+wave(n*.5);
    e(x,y+r*.28,r*.41,h,bark);line(x-r*.31,y+r*.28,x+r*.31,y+r*.28,lit);
  }
  function fan(a,x,y,r,n,role){
    const {e,f,line}=a;
    e(x,y,r+4,r+4,ink);e(x,y,r+2,r+2,tone(role,1));e(x,y,r,r,deep);
    for(let i=0;i<5;i++){
      const t=2*pi*i/5+n;
      const X=x+(r-3)*Math.cos(t),Y=y+(r-3)*Math.sin(t);
      line(x,y,X,Y,tone(role,0),2);e(X,Y,3,3,ink);
    }
    e(x,y,3,3,cream);
  }
  function spoon(a,x,y,t,rad=12,c=ice){
    const {line,e}=a,u=x+Math.cos(t)*rad,v=y+Math.sin(t)*rad;
    line(x,y,u,v,deep,3);line(x,y,u,v,c,1);
    e(u,v,4,5,blue);e(u-1,v-1,3,4,c);e(u-1,v-2,1,2,snow);
  }
  function bus(a,x,y,dir=1,c=peach,z=1){
    const {d,box,r,e}=a;
    d.save();d.translate(round(x),round(y));d.scale(z*dir,z);
    box(-16,-14,33,15,c,ink,cream);
    for(let j=0;j<4;j++)box(-14+j*8,-12,6,7,j%2?gold:ice,blue);
    r(-14,-4,27,1,wine);r(14,-3,3,2,light);r(-17,-4,2,3,red);
    for(const u of [-9,10]){e(u,1,4,4,black);e(u,1,2,2,cloud);}
    d.restore();
  }
  function chair(a,x,y,c=wine){
    const {r,box}=a;
    for(const dx of [-10,8])r(x+dx,y-18,3,18,bark);
    box(x-12,y-28,24,16,c,ink,cream);box(x-13,y-12,26,7,c,ink,pink);
    r(x-7,y-18,14,1,'#fff9dd64');
  }
  function sail(a,x,y,angle,len,c){
    const {line,f}=a;
    const u=x+Math.cos(angle)*len,v=y+Math.sin(angle)*len;
    line(x,y,u,v,ink,2);f([[x,y],[u,v],[x-len*.49,y+len*.38]],c);
    line(x,y,x-len*.49,y+len*.38,light);
  }
  function idle(a,k,W,H,n){
    const {r,e,line,f,box}=a;
    const mid=W/2,y=H-22;
    skyway(a,W,H-35,k);pool(a,0,H-36,W,36);
    if(k==='landing'||k==='eaves'){
      box(mid-30,y-75,60,80,bark,black,wood);
      windowpane(a,mid-24,y-68,47,51,gold,true);r(mid-31,y+3,62,3,light);
      f([[mid-29,y+7],[mid+28,y+7],[mid+65,H],[mid-72,H]],'#fffcb786');
      for(const dx of [-1,1])fir(a,mid+dx*64,y,56,teal);
      wire(a,0,28,W,18,18,15,pink);
    }else if(k==='frame'){
      fan(a,mid-34,y-34,30,n*.08,'mei');fan(a,mid+34,y-34,30,-n*.08,'ramya');
      r(0,y-7,W,17,ink);for(let i=0;i<W;i+=19)box((i+n*.8)%W,y-5,17,13,rose,deep,cream);
    }else if(k==='glass'){
      for(let i=0;i<9;i++)ivy(a,24*i+9,0,31+i%3*15,i%2,green);
      for(let i=-1;i<=1;i++){
        const x=mid+i*48,t=52+wave(.18*n+i,5);line(x,0,x,t,ink);
        globe(a,x,t,2,[gold,foam,pink][i+1]);
      }
    }else if(k==='scale'){
      box(34,74,W-68,33,oak,ink,sand);box(20,101,W-40,12,bark,black,wood);
      for(let i=0;i<6;i++){
        const x=47+23*i;
        spoon(a,x,89,-1.57+.42*Math.sin(.3*n+i),24,i%2?sky:light);
      }
    }else if(k==='patch'){
      for(let i=0;i<15;i++)e(i*17,105,24,9,leaf);
      for(let i=0;i<4;i++)pumpkin(a,27+52*i,81+wave(.21*n+i,2),16,n+i*4);
    }else if(k==='road'){
      for(let i=0;i<8;i++)fir(a,i*30,77,30+i%3*11);
      r(0,86,W,28,deep);r(0,86,W,1,cream);
      for(let i=0;i<W;i+=23)r((i-n+W*10)%W,106,13,2,amber);
      bus(a,mid+wave(n*.08,7),98,1,peach,1.5);
    }else{
      for(let j=0;j<3;j++){
        const x=52+j*51;line(x,0,x,45,blue);
        sail(a,x,45,1.1+.65*Math.cos(n*.12+j),32,[pink,light,ice][j]);
      }
      chair(a,mid-16,107);chair(a,mid+16,107,teal);
    }
    for(let i=0;i<22;i++)spark(a,nStar(i,W,n),7+randHeight(i,H,n),i%7?0:1,i%2?cream:gold);
  }
  const nStar=(i,width,t)=>5+n(45,i)%(width-10)+wave(t*.1+i,4);
  const randHeight=(i,height,t)=>n(i,22)%(height-13)+wave(t*.13+i*3,3);

  function floor(a,k){
    const {r,e,f,line,box}=a,steps=centers(k);
    skyway(a,W,110,k);
    r(0,97,W,H-97,ink);
    for(const s of [1,-1]){
      const x=s===1?0:x0;
      r(x,98,x0,224,s===1?'#412c4a':'#223957');
      for(let j=0;j<21;j++){
        const y=98+j*11;
        r(x,y,x0,1,'#f1b7b326');
        for(let i=0;i<7;i++){
          const u=x+i*38+j%2*18;
          r(u,y,1,10,'#1b153c82');r(u+4,y+2,12+n(i,j)%17,1,'#e0fff11c');
        }
      }
    }
    if(k==='landing'||k==='breath'||k==='eaves'){
      box(40,116,W-80,180,k==='landing'?wine:violet,dark,peach);
      box(44,121,W-88,169,k==='landing'?bark:blue,cream);
      const body=k==='landing'?wine:k==='eaves'?violet:water;
      box(53,130,W-106,150,body,lilac);
      for(let i=0;i<41;i++){
        const x=50+i*10;
        for(const y of [123,284])f([[x,y],[x+3,y+4],[x+6,y]],i%2?gold:pink);
      }
      for(let i=0;i<78;i++)r(57+n(i,55)%373,132+n(57,i)%140,2,1,'#fff38e4d');
    }
    const core=palettes[k];
    if(k==='eaves'){
      for(let j=0;j<60;j++){
        const x=41+n(3,j)%405,y=126+n(75,j)%155;
        spark(a,x,y,j%6?1:2,j%2?ice:gold);
      }
      for(let j=0;j<4;j++){
        const x=99+Math.floor(j/2)*198,y=145+96*(j%2);
        box(x,y,93,28,ink,deep,foam);
        for(let i=0;i<6;i++){
          const c=[water,sky,rose,amber,teal,violet][(i+j)%6];
          box(x+3+15*i,y+3,13,22,c,deep,ice);r(x+8+15*i,y+6,1,7,gold);r(x+5+15*i,y+9,7,1,gold);
        }
      }
    }
    if(k==='glass'){
      for(let j=0;j<9;j++)for(let i=0;i<15;i++){
        const x=i*35-(j%2)*17,y=100+j*26;
        f([[x,y+13],[x+17,y],[x+35,y+13],[x+17,y+26]],(i+j)%2?'#49c7ce30':'#c0f3d145');
      }
      for(let i=0;i<9;i++)r(i*65,100,2,220,blue);
      for(let i=0;i<7;i++)r(0,101+i*36,W,2,blue);
      for(const x of [23,47,420,458])f([[x,96],[x+25,96],[x-26,319],[x-73,319]],'#cffea82c');
    }else if(k==='frame'){
      for(const y of [107,285]){
        r(0,y,W,31,black);
        for(let x=0;x<W;x+=9)for(const dy of [3,25])r(x,y+dy,5,3,sand);
        for(let x=0;x<W;x+=32)box(x,y+7,30,17,[blue,rose,wood,water][x/32%4],ink);
      }
    }else if(k==='road'){
      r(0,127,W,129,dark);r(0,128,W,3,whiteStar());r(0,252,W,3,whiteStar());
      for(let j=0;j<W;j+=34)r(j,204,18,3,amber);
      r(202,132,88,189,dark);
      for(let j=136;j<321;j+=13)r(207,j,78,5,'#e2eff039');
    }else if(k==='patch'){
      for(let j=0;j<9;j++){
        const y=111+24*j;
        r(0,y,W,17,j%2?pine:leaf);r(0,y+17,W,1,black);
        for(let i=0;i<40;i++){
          const x=n(j,i)%W;
          e(x,y+5,9,3,teal);e(x+6,y+8,7,4,leaf);e(x,y+5,3,1,lily);
        }
      }
    }else if(k==='scale'){
      for(let j=0;j<11;j++)for(let i=0;i<20;i++){
        const x=25*i-12*(j%2),y=101+20*j;
        box(x,y,24,19,n(i,j)%3===0?blue:deep,ink,'#8763928c');
      }
    }
    if(k!=='road'){
      const [a0,a1,a2]=steps;
      const lanes=[[0,213,...a0],[...a0,...a1],[...a1,...a2],[...a2,W,213],[...a1,246,330],[...a1,246,127]];
      for(const p of lanes)ribbon(a,...p,23,k==='patch'?bark:core[1]+'b8');
      for(const p of lanes)ribbon(a,...p,18,k==='patch'?wood:core[2]+'ae');
    }
    for(let j=0;j<64;j++)r(n(j,93)%W,116+n(12,j)%181,3,1,j%2?'#e4f6ba44':'#fcbe6c66');
    if(!['road','scale'].includes(k))for(const x of [4,425])handrail(a,x,125,60);
    if(['patch','breath','landing'].includes(k))for(const x of [6,27,462,486])fir(a,x,145,61+n(11,x)%25);
    for(const x of [4,461])for(let j=0;j<3;j++){
      const u=x+12*j,y=296+j*17;
      if(k==='patch'||k==='glass')fir(a,u,y,49+n(x,j)%22);
      else{
        r(u,y-34,10,39,black);r(u+2,y-33,6,27,deep);
        for(let j=0;j<3;j++)r(u+3,y-28+7*j,4,3,j%2?amber:foam);
      }
    }
    if(!['landing','eaves'].includes(k))for(let j=0;j<3;j++){
      const [x,y]=steps[j];
      e(x,y+3,25,14,black);e(x,y,24,13,deep);e(x,y,21,11,ink);e(x,y,18,9,blue);
    }
    r(0,H-8,W,8,black);
  }
  function panorama(a,k,z){
    const {e,r,f,line,box,text}=a;
    if(k==='landing'||k==='eaves'){
      const open=k==='eaves';
      if(open){
        for(let j=0;j<6;j++){
          const x=16+j*78;
          f([[x-7,36],[x+33,8],[x+73,36]],black);
          line(x-8,37,x+33,9,ice,2);line(x+33,9,x+73,36,rose,3);
          box(x,36,66,66,j%2?violet:blue,ink,wood);
          r(x,92,66,10,ink);
          for(let q=0;q<2;q++){
            const u=x+8+26*q;
            windowpane(a,u,44,22,32,j%2?teal:deep);
            r(u,84,22,6,wood);
          }
          ivy(a,x+33,36,41,j%2);
        }
        wire(a,9,4,W-8,2,21,27,gold);
        return;
      }
      for(let j=0;j<3;j++){
        const x=149+61*j,y=34-Math.abs(1-j)*-6;
        box(x,y,70,65,bark,black,oak);
        f([[x-6,y+1],[x+35,y-26],[x+74,y+1]],ink);
        line(x-4,y,x+35,y-25,violet,3);line(x+35,y-25,x+72,y,blue,3);
        if(j===1){
          box(x+14,y+4,42,63,ink,black,wood);box(x+17,y+7,36,58,wood,bark,peach);
          windowpane(a,x+23,y+13,24,21,open?light:blue,true);
          e(x+45,y+45,2,2,light);r(x+16,94,38,4,light);
          f([[x+16,98],[x+54,98],[x+97,122],[x-29,122]],'#ffe28b45');
        }else{
          windowpane(a,x+11,y+10,46,31,j?foam:gold,true);
          for(let b=0;b<4;b++)ivy(a,x+8+b*15,y+46,11+(b%2)*6,b%2);
        }
      }
      wire(a,2,5,133,27,31,10);
      wire(a,336,27,W,3,31,10,foam);
    }else if(k==='frame'){
      for(const [x,role] of [[85,'mei'],[406,'ramya']]){
        box(x-31,60,62,44,blue,ink,lilac);r(x-24,67,47,32,deep);
        for(const dx of [-23,23])fan(a,x+dx,42,23,(dx>0?1:-1)*z*.11,role);
        for(let j=0;j<11;j++)r(x-21+j*4,76+wave(z*.3+j,5),2,10,tone(role,j%3));
      }
      f([[114,54],[187,30],[187,93]],'#ffdc865e');
      f([[375,54],[303,30],[303,93]],'#8dd9ff4b');
      box(183,27,124,68,black,bark,peach);box(188,32,114,57,cream,oak,sand);
      r(189,76,112,12,wood);windowpane(a,195,39,23,27,cloud);
      chair(a,232,80,wine);
      const x=205+Math.floor(z*1.1)%83;
      cat(a,x,71,z);
    }else if(k==='glass'){
      for(let j=0;j<6;j++){
        const x=8+j*81;
        f([[x,39],[x+38,4],[x+81,39]],'#82ecd571');
        line(x,41,x+38,4,teal,2);line(x+38,4,x+81,41,pine,2);
        r(x,40,2,65,teal);
        r(x+2,40,77,61,'#68e0ea35');line(x+2,73,x+78,73,blue,2);
        ivy(a,x+9,40,44,j%2);ivy(a,x+72,39,54,j%2,green);
        const y=67+wave(z*.12+j,6);line(x+40,24,x+40,y,ink);
        globe(a,x+40,y,1.6,[rose,gold,foam][j%3]);
      }
      r(0,39,W,3,ink);
    }else if(k==='scale'){
      for(let j=0;j<5;j++){
        const x=10+j*95,c=j%2?peach:foam;
        box(x+6,42,80,60,bark,ink,c);box(x+11,46,70,38,deep,ink);
        for(let i=0;i<9;i++){
          box(x+i*10,32,11,15,i%2?cream:c,wine);
          e(x+6+i*10,46,5,4,i%2?cream:c);
        }
        const t=z*.24+j,u=wave(t,7);
        r(x+45,49,3,34,amber);line(x+16,57-u,x+76,57+u,light,2);
        for(const side of [-1,1]){
          const a0=x+46+side*25,b=55+side*u;
          line(a0,b,a0-11,b+16,sand);line(a0,b,a0+11,b+16,sand);
          e(a0,b+16,13,3,gold);
        }
      }
      wire(a,3,3,W,1,21,28);
    }else if(k==='patch'){
      for(let j=0;j<19;j++){
        const x=16+j*26,y=j%2?95:70;
        e(x,y+12,26,9,pine);e(x+6,y+9,16,9,leaf);
        pumpkin(a,x,y,12+j%4,z+j,j%2?-1:1);
      }
      wire(a,0,8,W,20,24,22,peach);
    }else if(k==='road'){
      for(let i=0;i<18;i++)fir(a,7+i*29,99,n(i,55)%45+36);
      r(0,82,W,29,deep);r(0,84,W,2,blue);
      for(let x=0;x<W;x+=23)r(x,100,12,2,gold);
      for(const s of [-1,1]){
        const x=s<0?524-z*4%558:z*5%558-34;
        bus(a,x,s<0?91:104,s,s<0?foam:peach);
        f([[x+16*s,s<0?89:102],[x+74*s,s<0?87:100],[x+68*s,s<0?95:109]],'#ffe69c57');
      }
    }else{
      for(let i=0;i<7;i++){
        const x=8+i*70,u=wave(z*.15+i,11),c=[lilac,cream,ice][i%3];
        r(x,4,6,102,ink);
        f([[x+7,5],[x+69,5],[x+61+u,55],[x+66-u*.4,96],[x+4-u*.4,100],[x+7+u,52]],c+'cd');
        for(let j=0;j<4;j++){
          const s=x+j*13+13;line(s,7,s+u,53,'#45366571',3);line(s+u,53,s-u*.4,93,'#45366571',3);
        }
      }
      r(0,3,W,4,black);r(0,6,W,1,gold);
    }
  }
  function cat(a,x,y,n){
    const {e,r,f,line}=a;
    e(x,y,11,5,oak);e(x,y-2,10,5,peach);
    e(x+9,y-6,6,6,peach);
    for(const dx of [5,10])f([[x+dx,y-8],[x+dx+1,y-14],[x+dx+6,y-8]],peach);
    e(x+12,y-6,1,1,ink);
    for(let j=0;j<6;j++)e(x-9-j,y-2-2*j+wave(n*.4),2,2,peach);
    for(const dx of [-6,6])line(x+dx,y+2,x+dx+wave(n*.6+dx,2),y+6,bark,2);
  }
  function device(a,t,k,z,role,enabled){
    const {r,e,box,sign,f,line}=a,x=t.x,y=t.y-7;
    const c=tone(role);
    if(t.kind==='portal'){
      const s=t.dir==='left'?-1:t.dir==='right'?1:0;
      const u=x-s*12;
      if(!s){
        sign(x,y-3,t.flag,pine);f([[x-6,y+7],[x+6,y+7],[x,y+14]],cream);
      }else{
        r(u-2,y-32,5,30,ink);r(u-1,y-26,2,23,bark);
        sign(u,y-30,t.flag,deep);f([[u+s*4,y-13],[u+16*s,y-8],[u+4*s,y-3]],light);
      }
      return;
    }
    if(t.pic==='step')return;
    e(x,y+3,25,6,'#10072070');
    for(const dx of [-17,14])r(x+dx,y-20,4,23,ink);
    box(x-24,y-24,48,17,bark,black,sand);r(x-21,y-18,42,1,wood);
    if(t.pic==='stand'){
      const hx=x,hy=y-39;
      if(enabled)bloom(a,hx,hy,9,c);
      if(k==='frame')fan(a,hx,hy,14,z*.19,role);
      if(k==='glass'){
        f([[hx,hy-17],[hx+14,hy+4],[hx,hy+14],[hx-14,hy+4]],c);
        f([[hx,hy-17],[hx+4,hy+5],[hx-14,hy+4]],whiteStar());
      }
      if(k==='scale')for(const dx of [-7,7])spoon(a,hx+dx,hy+14,-1.57+Math.sin(z*.22)*.2,23,c);
      if(k==='patch')pumpkin(a,hx,hy,17,z);
      if(k==='road')bus(a,hx+wave(.21*z,5),hy+8,1,c);
      if(k==='breath')for(let j=-1;j<=1;j++)sail(a,hx+12*j,hy-9,1+.66*Math.cos(z*.23+j),21,j?c:pink);
      if(k==='landing'||k==='eaves')globe(a,hx,hy,1.7,c);
    }else if(t.pic==='book'){
      for(const dx of [-17,1]){
        box(x+dx,y-36,17,21,cream,bark,light);
        for(let j=0;j<4;j++)r(x+dx+3,y-32+j*3,11,1,j%2?red:blue);
      }
    }else if(t.pic==='door'){
      box(x-13,y-48,26,32,wood,black,sand);r(x-9,y-42,18,10,c);
      e(x+6,y-24,2,2,light);r(x-12,y-17,24,2,whiteStar());
    }else{
      const q=t.pic==='mei'?'mei':'ramya';
      globe(a,x,y-34,1.38,tone(q));
    }
    sign(x,y-4,t.flag,enabled?teal:deep);
  }
  function pavement(a,i,z,role,active,next=false,k){
    const {e,r,line,text}=a,[x,y]=centers(k)[i],c=tone(role);
    if(active||next)e(x,y,25,14,active?c:violet);
    e(x,y,22,11,active?deep:blue);
    for(let j=0;j<10;j++){
      const t=j*2*pi/10+(active?z*.03:0);
      e(x+19*Math.cos(t),y+9*Math.sin(t),1,1,active?cream:c);
    }
    text(x,y-3,String(i+1),whiteStar());
    if(!active&&next){
      const u=y-16-wave(.4*z,2);
      a.f([[x-4,u-5],[x+4,u-5],[x,u]],gold);
    }
    if(active)spark(a,x+wave(z*.09+i,7),y-15-(z*.7+i*7)%19,1,light);
  }
  function baked(k,targets){
    const c=Object.assign(document.createElement('canvas'),{width:W,height:H});
    const a=FarmPlacesArt.kit(c);floor(a,k);
    for(const t of targets)if(t.kind==='portal')device(a,t,k,0,'mei',true);
    return c;
  }
  function motes(a,z){
    for(let i=0;i<52;i++){
      const x=nStar(i,W,z),y=6+(n(i,29)+z*.36)%300;
      spark(a,x,y,(i+Math.floor(z*.22))%9?0:1,i%2?light:foam);
    }
  }
  return {W,H,w,h,x0,spots,centers,pi,colors,palettes,n,wave,even,tone,fade,bloom,spark,moon,skyway,pool,ivy,
    fir,globe,wire,windowpane,handrail,ribbon,pumpkin,fan,spoon,bus,chair,sail,idle,panorama,cat,device,pavement,baked,motes};
})();
