/* The rehearsal room has four doors, each on a different calendar.
   Campus architecture and collisions are baked together at the normal
   field scale. The roving cast, water and weather stay on separate layers. */
'use strict';
window.FarmSixCollegeArt=(()=>{
  const {sin,cos,floor,round,abs,min,max}=Math,{noise}=FarmArt;
  const ink='#1d1b39',navy='#233b58',slate='#526c87',silver='#98b6c3',cream='#fff0c6',gold='#ffcd65',
    amber='#e28c42',coral='#f28069',rose='#bf455c',wine='#7d3752',oak='#98553e',rust='#b85a42',clay='#da8460',
    cedar='#663a38',jade='#227361',mint='#87d3a3',pine='#135355',green='#4f944e',olive='#a2bc55',
    sea='#217990',bay='#329aa5',foam='#9eebd9',ice='#d1f0f2',sky='#94d5e3',shadow='#17133946';
  const layer=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
  // Touring musicians have different silhouettes, colours and instruments.
  // The two campus cooks share aprons and their own hand-lettered signs.
  const looks={
    sol:{sex:'Male',skin:'#b16b45',hair:7,hairColor:'#572a39',shirtColor:amber,pantsColor:navy,pear:true,shirt:7,glasses:2},
    kit:{sex:'Male',skin:'#f1ad77',hair:5,hairColor:'#995347',shirtColor:'#296965',pantsColor:'#672e54',stature:'tall',shirt:3},
    aretha:{sex:'Female',skin:'#98563e',hair:19,hairColor:'#423445',shirtColor:'#7d448f',pantsColor:navy,shirt:5,hat:0},
    matt:{sex:'Male',skin:'#79452e',hair:3,hairColor:'#452f3b',shirtColor:sea,pantsColor:navy,shirt:1,glasses:1}
  };
  const sheets={};
  function actor(a,key,x,y,t,smoking=false){
    const {d,r,e,box,line}=a,look=looks[key];
    const body=sheets[key]??=FarmSprites.create({...AvatarMaker.preset(0,look.sex),hat:0,facial:0,
      visualAge:36,...look},0,36);
    e(x,y,8,2,shadow);
    d.drawImage(body.frame('down'),x-12,y-31);
    if(key==='sol'){
      // Gold sax loop below the strap.
      line(x-1,y-17,x+3,y-8,ink,4);line(x-1,y-17,x+3,y-8,gold,2);
      e(x+6,y-7,6,4,ink);e(x+6,y-7,4,3,amber);
      line(x+8,y-7,x+9,y-12,gold,3);box(x+7,y-13,8,4,amber,ink,cream);
      r(x+1,y-13,1,2,cream);
    }else if(key==='kit'){
      // Full-height bass in a burgundy lacquer.
      r(x+10,y-30,2,30,ink);box(x+8,y-34,6,8,oak,ink,gold);
      for(const j of [17,8]){
        e(x+11,y-j,7,7,ink);e(x+11,y-j,6,6,rose);e(x+11,y-j,5,4,wine);
      }
      r(x+11,y-30,1,25,gold);r(x+8,y-9,7,2,cream);r(x+5,y-8,1,4,coral);
    }else{
      box(x-5,y-14,11,10,cream,cedar,gold);r(x-3,y-10,6,4,look.shirtColor);
      box(x-8,y-29,16,4,key==='aretha'?mint:gold,ink,cream);
    }
    if(smoking){
      const k=sin(t*2)>0?0:2;
      r(x-11,y-19+k,8,1,cream);r(x-12,y-19+k,2,1,coral);
      for(let j=0;j<4;j++){
        const b=(j*.23+t*.63)%1;
        e(x-12+3*sin(b*5+t),y-20-b*16+k,1+round(b*2),2,b<.5?'#fff2d467':'#fff2d438');
      }
    }
  }
  function duo(a,x,y,t,smoking){
    actor(a,'sol',x-13,y,t,smoking);actor(a,'kit',x+14,y,t,smoking);
    for(let i=0;i<3;i++){
      const v=(i/3+t*.34)%1,u=x-3+round(8*sin(i*3+v*2)),b=y-24-round(v*16);
      a.r(u,b,1,6,ink);a.e(u-2,b+5,2,1,ink);a.r(u,b,3,1,gold);a.r(u,b+1,1,5,gold);a.r(u-2,b+4,3,1,gold);
    }
  }
  function counter(d,t,name,food,toast){
    const {height:H,width:W}=d.canvas,pad=(H-216)/2;
    const a=FarmPlacesArt.kit(d.canvas),{r,e,line,box,text}=a;
    r(-(d.canvas.sixLeft||0),-pad,W,H,navy);
    for(let j=76;j>=-pad-12;j-=12)for(let i=0;i<352;i+=16)
      box(i,j,16,12,(j+i)%3?'#417879':'#458181',pine,'#63958a');
    for(const u of [22,105,243,330]){
      r(u,-pad,2,75+pad,ink);box(u-12,30,26,9,oak,ink,amber);
      box(u-14,37,30,6,cream,ink,gold);e(u,44,23,14,'#ffd67520');
    }
    box(48,-8,256,35,cedar,ink,gold);box(52,-4,248,28,pine,oak);
    d.save();d.fillStyle=cream;d.font='19px "Ancestral Pixel",monospace';d.textAlign='center';
    d.fillText(name,176,17,235);d.restore();
    for(const [x,k] of [[80,'aretha'],[270,'matt']]){
      d.save();d.translate(x,108);d.scale(2,2);actor(a,k,0,0,t);d.restore();
    }
    box(140,48,72,38,navy,ink,silver);
    for(const [x,c] of [[145,rose],[168,green],[191,amber]]){
      box(x,52,15,23,c,ink,cream);r(x+4,76,6,6,ink);r(x+5,54,3,8,'#ffffff82');
    }
    box(-2,86,356,62,slate,ink,ice);
    for(const [x,n] of [[80,'ARETHA'],[270,'MATT']]){
      box(x-22,92,44,13,pine,ink,mint);text(x,96,n);
    }
    for(let i=0;i<4;i++){
      const x=27+i*34;
      box(x-13,111,32,27,ink,navy,silver);
      if(food){
        e(x,126,10,7,oak);e(x,124,10,6,amber);e(x-3,122,4,3,gold);
        for(const u of [-1,1]){e(x+u*9,128,4,4,clay);r(x+u*12,127,3,2,cream);}
      }
    }
    if(food){box(166,108,19,30,rose,ink,cream);r(164,107,23,4,cream);line(176,108,181,97,ice,2);}
    box(218,113,113,25,pine,ink,silver);
    if(toast)for(const x of [248,284]){
      e(x,122,13,7,oak);box(x-10,121,21,13,cream,oak);e(x,122,11,5,cream);r(x-8,122,17,9,'#f4cd8f');
    }
    for(let j=148;j<H;j+=24)for(let i=0;i<352;i+=24)box(i,j,24,24,(i+j)%48===4?'#e1ab83':'#ae7766',oak);
    for(const x of [12,254]){
      box(x+8,181,66,42,rose,wine,coral);box(x,211,85,45,clay,cedar,gold);
      r(x+38,200,10,20,cream);r(x+37,204,12,5,sky);
    }
    if(pad>30){
      box(106,222,140,24,navy,ink,gold);
      text(176,230,food&&toast?'ORDER READY':'PICK UP',cream,2);
    }
  }
  function building(a,x,y,name,style){
    const {r,f,box,line,e,sign}=a,win=style==='davis'||style==='glass',brick=style==='brick',
      bayfront=style==='port',snow=style==='snow'||style==='davis',storke=style==='tower';
    const color=brick?rust:win?sea:bayfront?rust:snow?'#978e94':'#dbb899';
    if(storke){
      box(x-22,y-119,45,119,'#f0c693',cedar,cream);
      for(let i=-1;i<=1;i++){
        box(x+11*i-3,y-108,7,23,navy,oak);r(x+i*11-2,y-107,2,20,ink);
        r(x+11*i-3,y-75,6,37,'#c28b67');
      }
      box(x-26,y-124,53,7,oak,cedar,cream);
      box(x-26,y-39,53,6,oak,cedar,cream);
    }else{
      box(x-51,y-61,102,62,color,cedar,cream);
      if(brick||bayfront){
        for(let v=y-56;v<y-3;v+=5)for(let u=x-50+(v%2)*6;u<x+39;u+=12)r(u,v,11,4,noise(u,v)%2?oak:'#c687644d');
      }
      for(let u=x-44;u<x+45;u+=15){
        if(abs(u-x)<15)continue;
        for(let v=y-52;v<y-8;v+=24){
          box(u-4,v,12,20,navy,ink,cream);r(u-3,v+2,9,7,sky);r(u-2,v+3,1,10,ice);
          r(u-3,v+10,9,1,silver);r(u-5,v+18,14,2,cream);
        }
      }
      box(x-53,y-66,106,8,snow?slate:cedar,ink,snow?ice:gold);
      if(brick||bayfront){
        f([[x-39,y-66],[x,y-85],[x+39,y-66]],cedar);
        f([[x-34,y-66],[x,y-82],[x+34,y-66]],cream);
        e(x,y-73,6,6,navy);e(x,y-73,4,4,sky);
      }else if(style==='davis'){
        for(const [u,c] of [[x+20,coral],[x+30,gold]])box(u,y-86,8,34,c,cedar,cream);
        e(x,y-64,29,12,navy);e(x,y-64,26,10,sky);
        box(x-26,y-65,52,66,sea,ink,foam);
        for(let i=0;i<5;i++)box(x-25+10*i,y-61,10,58,sky,navy,ice);
      }else if(style==='snow'){
        f([[x-16,y-65],[x+16,y-65],[x+8,y-51],[x+13,y-31],[x,y-21],[x-13,y-31],[x-8,y-51]],wine);
        f([[x-14,y-64],[x+14,y-64],[x+6,y-51],[x+11,y-31],[x,y-23],[x-11,y-31],[x-6,y-51]],'#fd79b2');
        line(x-7,y-32,x+8,y-43,'#ffbedb',3);
      }else if(style==='museum'){
        f([[x-55,y-66],[x+35,y-84],[x+8,y-7],[x-55,y-7]],slate);
        f([[x+27,y-79],[x-28,y-7],[x+49,y-7]],sea);
        line(x-35,y-6,x+26,y-78,cream,5);
      }else if(style==='hall'){
        f([[x-54,y-64],[x,y-81],[x+54,y-64]],clay);
        for(let j=-2;j<=2;j++)line(x+j*7,y-78,x+j*19,y-65,oak);
      }
    }
    box(x-14,y-23,28,24,pine,ink,cream);
    for(const u of [x-11,x+2]){
      box(u,y-21,10,14,sea,navy,mint);r(u+2,y-20,5,4,sky);r(u+1,y-8,8,1,cream);
    }
    sign(x,y-37,name,win?navy:style==='hall'?pine:wine);
    for(let i=0;i<3;i++)box(x-19-i*2,y+i*3,38+i*4,4,slate,navy,snow?ice:cream);
  }
  // Coordinates are the feet in front of a landmark, never the artwork
  // itself. The food counters are located on their real side of campus.
  const plans={
    boone:[476,400,[[236,343],[72,153],[233,145],[401,145],[161,246],[378,282]],
      [[1,'TRIVETTE','brick'],[2,'WALKER','brick'],[3,'GARWOOD','brick']],'RIVERS ST'],
    river:[370,350,[[197,295],[130,149],[294,145],[89,221],[297,232],[180,200]],
      [[1,'CAFE','port'],[2,'CAPE FEAR CC','port']],'FRONT ST'],
    waterloo:[480,408,[[213,350],[156,147],[287,147],[413,147],[59,223],[329,286]],
      [[1,'STUDENT LIFE','glass'],[2,'MATH CS','snow'],[3,'DAVIS CENTRE','davis']],'RING ROAD'],
    elac:[352,338,[[165,286],[176,149],[55,149],[296,149],[68,224],[290,232]],
      [[1,'F5 CAFETERIA','hall'],[2,'ART MUSEUM','museum'],[3,'BAILEY','brick']],'CESAR CHAVEZ'],
    ucsb:[368,354,[[147,299],[303,158],[165,158],[58,154],[248,228],[66,230]],
      [[1,'DE LA GUERRA','hall'],[2,'STORKE','tower'],[3,'LIBRARY','glass']],'CAMPUS POINT']
  };
  function build(id,leader){
    const [w,h,points,blocks,street]=plans[id],field=layer(w,h),a=FarmPlacesArt.kit(field);
    const {r,e,f,line,box,sign,text}=a,blocked=new Uint8Array(w*h),summer=id==='elac'||id==='ucsb',
      snow=id==='waterloo',fall=id==='boone',port=id==='river',pavement=snow?'#9bacba':summer?'#ddac7e':'#c48d6a';
    const [bx,by]=points[0];
    const walls=[];
    function block(x,y,width,height){
      walls.push({x,y,w:width,h:height});
      for(let i=max(0,y);i<min(h,y+height);i++)blocked.fill(1,i*w+max(0,x),i*w+min(w,x+width));
    }
    function path(x,y,width,height){
      box(x,y,width,height,pavement,snow?slate:oak,cream);
      for(let v=y+2;v<y+height-6;v+=7)for(let u=x+1;u<x+width-8;u+=9)
        r(u,v,8,6,snow?'#e7fcff38':'#ffda8e4a');
    }
    function water(x,y,width,height){
      box(x,y,width,height,sea,pine,foam);
      for(let i=0;i<height*width/39;i++){
        const u=x+noise(i,47)%(width-8),v=y+3+noise(i,6)%(height-6);
        r(u,v,4+i%4,1,i%5?bay:foam);
      }
      block(x-2,y-1,width+4,height+2);
    }
    function hedge(x,y,width,height){
      for(let j=0;j<height;j+=7)for(let i=0;i<width;i+=8){
        e(x+i,y+j,7,7,pine);e(x+i,y+j-3,7,7,snow?'#8298a2':green);
        e(x+i-1,y+j-5,4,3,snow?ice:fall?amber:olive);
      }
      block(x-7,y-5,width+10,height+6);
    }
    function palm(x,y){
      const u=x-6;
      e(x,y,13,3,shadow);line(x-4,y-42,x-2,y,cedar,6);
      for(let i=0;i<8;i++)r(x-3+floor(i/4),y-37+i*5,4,4,amber);
      for(let i=-2;i<=2;i++){
        const v=u+i*11,b=y-63+i*i*6;
        f([[u,y-39],[u+i*4-6,y-54],[v,b],[v+4,b+13],[v,b+8]],pine);
        line(u,y-43,v,b,green,2);line(v,b,v+2,b+7,olive);
      }
      block(x-6,y-4,12,8);
    }
    function booth(x,y){
      e(x,y,17,4,shadow);box(x-14,y-20,28,20,navy,ink,slate);
      box(x-11,y-17,22,11,sky,pine,ice);r(x-9,y-15,6,5,teal);
      for(let i=0;i<4;i++)r(x+3,y-15+2*i,6-i,1,navy);
      r(x-8,y-4,10,2,amber);r(x+7,y-4,3,2,mint);
      line(x,y-20,x+6,y-29,ink);e(x+6,y-29,2,2,gold);
      block(x-15,y-17,30,18);
    }
    const teal='#337d7e';
    a.horizon(88,false);
    if(fall){
      for(let i=0;i<3;i++){
        const ridge=[[0,90]];
        for(let x=0;x<=w+13;x+=13)ridge.push([x,30+12*i+round(sin(i+x/46)*11)-noise(x,i)%7]);
        ridge.push([w,91]);f(ridge,[slate,'#487887','#7d8356'][i]);
      }
    }else if(snow||id==='elac')for(let i=0;i<w;i+=25){
      const y=20+noise(i,6)%47;
      box(i,y,26,90-y,snow?'#7296ac':'#b4949f',slate,ice);
      for(let j=y+5;j<84;j+=7)for(let k=3;k<21;k+=5)r(i+k,j,3,4,sky);
    }
    const turf=snow?'#c4def0':fall?'#b6b856':port?'#b89c76':'#91bd65';
    r(0,86,w,h-86,turf);block(0,0,w,116);
    for(let i=0;i<1600;i++)r(noise(i,4)%w,88+noise(i,7)%(h-88),2+i%5,1,i%2?'#42575436':'#f2f7db7d');
    for(let x=-4;x<w+12;x+=23){
      if(summer){palm(x,106+noise(x,0)%8);continue;}
      FarmCampusNorthArt.tree(a,x,106+noise(x,1)%14,{frost:snow,fall});
    }
    path(0,147,w,30);
    for(const i of [1,2,3])path(points[i][0]-14,132,28,43);
    for(const x of [points[1][0],points[2][0]])path(x-13,171,26,h-197);
    const road=h-61;
    path(0,road,w,50);
    r(0,road-4,w,8,slate);r(0,road-3,w,2,cream);
    const crossing=bx+48;
    for(let i=0;i<7;i++)r(crossing-4,road-7+i*4,19,2,cream);
    if(fall){
      water(17,184,125,94);
      for(let i=0;i<2;i++){
        const x=61+31*i,y=210+35*i;
        e(x,y,8,4,cream);e(x+6,y-5,4,4,jade);r(x+9,y-5,4,2,gold);
        r(x-9,y+5,14,1,foam);
      }
      path(152,254,298,25);
      hedge(207,210,121,12);hedge(360,202,10,37);hedge(253,280,52,14);
      sign(86,281,'DUCK POND',pine);
      for(const x of [22,113,314,444])FarmCampusNorthArt.tree(a,x,321,{fall:true});
    }else if(snow){
      path(20,184,w-40,24);path(w-44,178,24,171);
      water(87,108,16,115);water(87,254,16,74);
      path(79,224,34,28);
      hedge(205,226,12,81);hedge(256,224,126,10);hedge(396,287,36,10);
      for(const [u,v] of [[116,171],[137,184],[371,263]]){
        e(u,v,9,5,slate);r(u+4,v-10,3,12,ink);e(u+6,v-10,4,3,ink);
        r(u+8,v-11,3,1,cream);r(u+9,v-10,4,1,oak);
      }
    }else if(port){
      water(0,44,56,h-44);r(56,108,18,h,oak);
      for(let y=108;y<h;y+=5)r(56,y,18,3,clay);
      for(let x=16;x<66;x+=5)for(const y of [146,225,284])box(x,y,5,14,oak,cedar,amber);
      for(const y of [82,181,251]){
        f([[6,y],[41,y],[30,y+9],[14,y+9]],cream);line(22,y,22,y-31,ink);
        f([[20,y-29],[20,y-3],[5,y-3]],ice);f([[24,y-23],[24,y-3],[37,y-3]],coral);
      }
      path(109,151,41,185);path(68,225,252,25);
      hedge(164,217,74,9);hedge(266,166,10,35);
      for(const [x,y] of [[212,281],[348,244]])FarmCampusNorthArt.tree(a,x,y,{});
    }else if(id==='elac'){
      path(50,212,255,23);path(58,143,23,166);
      hedge(107,185,126,11);hedge(237,184,10,55);
      for(const [x,y] of [[24,224],[129,248],[264,200],[333,238]])palm(x,y);
      box(102,113,145,20,pine,ink,mint);text(175,120,'EAST LOS ANGELES COLLEGE');
    }else{
      path(63,212,192,25);path(48,146,25,131);water(271,192,106,82);
      hedge(93,193,55,10);hedge(176,245,72,11);
      for(const [x,y] of [[28,271],[197,200],[299,279]])palm(x,y);
      sign(320,255,'LAGOON',pine);
    }
    for(const [n,name,type] of blocks){
      const [x,y]=points[n];
      building(a,x,y-18,name,type);
      block(x-52,y-86,104,72);
    }
    for(const i of [4,5]){const [x,y]=points[i];booth(x,y-14);}
    const campusWalls=walls.slice();
    block(bx-29,by-27,59,17);
    sign(w-56,h-19,street,navy);
    for(const x of [bx-40,bx+37]){
      e(x,by-5,8,3,shadow);box(x-3,by-46,6,41,teal,ink,sky);
      box(x-6,by-50,12,14,gold,ink,cream);r(x-1,by-48,2,10,cream);
      e(x,by-43,15,14,'#ffcf661f');
    }
    function draw(d,t,smoke=false,walkers=[]){
      d.drawImage(field,0,0);
      const b=FarmPlacesArt.kit(d.canvas);
      if(smoke===null&&port)b.sign(79,297,'DOWNTOWN',pine);
      else b.sign(64,h-18,'DOWNTOWN',pine);
      if(smoke!==null){
        b.box(bx-32,by-62,63,14,wine,ink,gold);b.text(bx,by-57,'LIVE TONIGHT',cream);
        duo(b,bx,by-10,t,smoke);
      }
      for(const person of walkers)FarmSixChange.draw(d,person.x,person.y,t,person.cart,person.face);
      for(let j=0;j<(snow?78:18);j++){
        if(port||summer){
          const u=port?35:330;
          b.r(u+round(15*sin(t+j*3)),201+round(61*cos(t*.2+j)),6,1,'#ffffff8a');
        }else{
          const u=(j*73+t*7)%w,v=(j*37+15*t)%h;
          b.r(u,v,snow?1:2,snow?2:1,snow?cream:gold);
        }
      }
    }
    return {w,h,leader,blocks:campusWalls,bounds:{left:9,right:w-10,top:116,bottom:h-9},spawn:[bx+49,by+17],points,draw,revision:0,
      walk:(x,y)=>x>=9&&x<w-9&&y>=8&&y<h-8&&!blocked[x+y*w]};
  }
  // A four-lamp patch bay also serves as a tape machine. Different shapes
  // and a printed key keep every reading available without audio or colour.
  function recorder(d,t,mode,task,mix,tape=''){
    const a=FarmPlacesArt.kit(d.canvas),{r,e,box,line}=a,pad=(d.canvas.height-216)/2;
    const sample=mode==='sample',label=(v,x,y,color=cream,size=19,w=280)=>{
      d.save();d.textAlign='center';d.font=size+'px "Ancestral Pixel",monospace';d.fillStyle=color;
      d.fillText(v,x,y,w);d.restore();
    };
    r(-(d.canvas.sixLeft||0),-pad,d.canvas.width,d.canvas.height,ink);
    for(let i=0;i<18;i++){
      const x=6+i*20;
      box(x,-pad,19,d.canvas.height,cedar,oak,rust);
      for(let j=-pad;j<216+pad;j+=48)r(x+8,j,1,29,oak);
    }
    box(17,-1,318,218,slate,ink,silver);box(24,5,304,204,navy,ink,sky);
    box(39,15,274,91,pine,ink,slate);box(43,18,266,87,'#1f515e',navy);
    for(let x=48;x<306;x+=10)r(x,23,1,78,'#448d9155');
    if(sample){
      const [,,low,high,pattern]=task,n=pattern.length,w=floor(246/n);
      for(let i=0;i<n;i++){
        const x=176+round((i-(n-1)/2)*w),y=pattern[i]==='1'?75:48;
        const picked=i<tape.length,c=picked?mint:i===tape.length?gold:sky;
        r(x-3,y-7,7,13,c);e(x-7,y+6,6,4,c);r(x-3,y-16,2,12,c);
        label(pattern[i]==='1'?low:high,x,98,c,16,w-1);
        if(i===tape.length)r(x-w/2+3,23,w-6,3,gold);
      }
    }else{
      for(const [v,n,title] of [[40,mix,'LIVE'],[81,task[2],'GOAL']]){
        label(title,88,v+6,v===40?sky:gold);
        for(let k=0;k<4;k++){
          const x=144+k*44,on=n&(1<<k);
          e(x,v,15,15,ink);e(x,v,13,13,on?mint:slate);e(x,v,10,10,on?cream:navy);
          label(String(k+1),x,v+6,on?pine:sky,18);
        }
      }
    }
    box(39,113,274,86,cedar,ink,slate);box(46,117,260,77,ink,navy,silver);
    for(const x of [100,252]){
      e(x,154,37,35,navy);e(x,154,34,33,silver);e(x,154,29,28,ink);
      for(let j=0;j<5;j++){
        const p=t*1.15+j*Math.PI*.4;
        line(x,154,x+cos(p)*27,154+sin(p)*27,slate,8);
      }
      e(x,154,12,12,silver);e(x,154,7,7,ink);
    }
    box(140,130,72,45,wine,navy,rose);label('REC',176,159,t%1>.23?cream:coral,22);
    if(pad>50){
      for(let i=0;i<21;i++){
        const h=6+round(13+12*sin(t*4+i*.73));
        r(72+10*i,-16-h,6,h,h>22?gold:mint);
      }
      box(89,225,177,25,gold,cedar,cream);
      label(sample?'FIELD RECORDING':'CHANNELS 1–4',176,243,ink,18);
    }
  }
  return {build,counter,recorder};
})();
