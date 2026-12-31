/* The same recorder appears on each campus, on different calendars.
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
  // The two campus cooks share aprons and their own hand-lettered signs.
  const looks={
    aretha:{sex:'Female',skin:'#98563e',hair:19,hairColor:'#423445',shirtColor:'#7d448f',pantsColor:navy,shirt:5,hat:0},
    matt:{sex:'Male',skin:'#79452e',hair:3,hairColor:'#452f3b',shirtColor:sea,pantsColor:navy,shirt:1,glasses:1}
  };
  const sheets={};
  function actor(a,key,x,y){
    const {d,r,e,box}=a,look=looks[key];
    const body=sheets[key]??=FarmSprites.create({...AvatarMaker.preset(0,look.sex),hat:0,facial:0,
      visualAge:36,...look},0,36);
    e(x,y,8,2,shadow);
    d.drawImage(body.frame('down'),x-12,y-31);
    box(x-5,y-14,11,10,cream,cedar,gold);r(x-3,y-10,6,4,look.shirtColor);
    box(x-8,y-29,16,4,key==='aretha'?mint:gold,ink,cream);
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
    chapel:[454,388,[[214,331],[233,147],[79,147],[381,147],[74,255],[231,224]],
      [[1,'LENOIR','brick'],[2,'WILSON','brick'],[3,'UNION','brick']],'SOUTH ROAD'],
    shanghai:[436,394,[[195,337],[349,147],[202,147],[73,147],[308,276],[106,217]],
      [[1,'CANTEEN','hall'],[2,'LECTURES','glass'],[3,'CINEMA','brick']],'CANAL RD'],
    ilam:[460,408,[[202,352],[218,236],[76,151],[382,151],[346,261],[78,274]],
      [[1,'JAMES HIGHT','glass'],[2,'ENGINEERING','davis'],[3,'RUTHERFORD','glass']],'ILAM RD'],
    hopkins:[440,390,[[209,335],[70,153],[221,153],[370,153],[119,260],[342,275]],
      [[1,'CAFE','brick'],[2,'LIBRARY','brick'],[3,'SCIENCE','brick']],'CAMPUS WALK'],
    unknown:[410,370,[[191,315],[68,147],[343,147],[205,147],[132,236],[301,262]],
      [[1,'DINING','brick'],[2,'CLINIC','glass'],[3,'LAB','hall']],'CAMPUS RD'],
    ucsb:[368,354,[[147,299],[303,158],[165,158],[58,154],[248,228],[66,230]],
      [[1,'DE LA GUERRA','hall'],[2,'STORKE','tower'],[3,'LIBRARY','glass']],'CAMPUS POINT']
  };
  function build(id,leader,year){
    if(id==='ecu'||id==='chapel')return FarmCarolina.build(id,leader,year);
    if(['gw','sonoma','miami'].includes(id)){
      const [w,h,points]=plans.unknown;
      const signs={gw:['STUDIO','HALL','FOGGY BOTTOM'],sonoma:['STUDIO','WORKSHOP','SONOMA STATE'],miami:['NEWSROOM','PRESS','CORAL GABLES']}[id];
      plans[id]??=[w,h,points,[[1,'DINING','brick'],[2,signs[0],'glass'],[3,signs[1],'hall']],signs[2]];
    }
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
    }else if(snow||id==='elac'||id==='shanghai')for(let i=0;i<w;i+=25){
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
    }else if(id==='chapel'){
      // The sunken brick plaza sits just below the dining room.
      path(37,241,260,25);
      for(let i=0;i<5;i++)box(163+4*i,184+4*i,138-8*i,84-8*i,clay,oak,gold);
      for(let y=208;y<243;y+=6)for(let x=190;x<275;x+=10)r(x+y%4,y,9,5,rust);
      hedge(98,194,11,41);hedge(322,194,12,67);
      sign(282,270,'THE PIT',navy);
      for(const x of [23,143,357])FarmCampusNorthArt.tree(a,x,300,{});
    }else if(id==='shanghai'){
      water(0,231,138,39);water(192,231,82,39);water(340,231,97,39);
      for(const x of [138,274]){
        path(x,217,54,68);
        for(let i=0;i<54;i+=8)box(x+i,218,7,66,oak,cedar,clay);
        for(const v of [x,x+52])box(v,215,5,71,rose,wine,gold);
      }
      hedge(231,181,10,32);
      for(let x=27;x<w;x+=38){
        line(x,101,x,127,ink);e(x,127,6,9,wine);e(x,126,4,7,coral);r(x-1,121,2,9,gold);
      }
      for(const x of [40,386])FarmCampusNorthArt.tree(a,x,317,{});
    }else if(id==='ilam'){
      water(0,207,150,19);water(259,207,93,19);water(395,207,70,19);
      path(355,168,39,138);path(52,277,292,22);
      for(const u of [352,393])box(u,200,5,38,slate,ink,ice);
      hedge(230,281,83,10);hedge(132,235,10,30);
      for(const x of [34,422])FarmCampusNorthArt.tree(a,x,317,{});
    }else if(['unknown','gw','sonoma','miami'].includes(id)){
      path(104,214,215,30);
      hedge(83,188,90,9);hedge(222,188,89,9);
      hedge(157,263,105,9);
      for(const x of [31,350])FarmCampusNorthArt.tree(a,x,288,{});
      box(182,216,45,24,slate,ink,cream);e(204,227,20,10,bay);e(204,227,14,6,foam);
      line(204,227,204,206,ice,3);e(204,208,7,5,ice);
      block(182,216,45,24);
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
    function draw(d,t,usingPhone=false,walkers=[],gated=false){
      d.drawImage(field,0,0);
      const b=FarmPlacesArt.kit(d.canvas);
      if(usingPhone===null&&port)b.sign(79,297,'DOWNTOWN',pine);
      else b.sign(64,h-18,'DOWNTOWN',pine);
      if(usingPhone!==null){
        b.box(bx-13,by-51,27,42,navy,ink,ice);
        b.box(bx-10,by-45,21,26,slate,ink,sky);
        b.box(bx-8,by-42,16,6,usingPhone?gold:mint,ink,ice);
        for(let i=0;i<3;i++)for(let j=0;j<3;j++)b.r(bx+3*i,by-33+4*j,2,2,cream);
        b.r(bx-7,by-34,3,11,ink);b.r(bx-7,by-35,5,3,ink);b.r(bx-7,by-25,5,3,ink);
        b.r(bx-8,by-16,17,3,ink);b.sign(bx,by-61,'PHONE',wine);
        if(Math.sin(t*6)>0)b.e(bx+9,by-47,2,2,gold);
        if(gated){
          for(let i=-29;i<30;i+=7)b.box(bx+i,by-29,3,18,slate,ink,silver);
          for(const y of [by-26,by-16])b.box(bx-30,y,60,4,slate,ink,silver);
          b.e(bx,by-24,4,4,ink);b.e(bx,by-24,2,2,silver);
          b.box(bx-5,by-23,11,9,amber,ink,gold);b.r(bx-1,by-20,3,3,ink);
        }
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
  // A four-lamp switchboard also serves as a keypad. Different shapes
  // and a printed key keep every reading available without audio or colour.
  function recorder(d,t,mode,task,mix,tape='',preview=null){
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
        const cursor=preview??tape.length,c=i===cursor?gold:i<cursor?mint:sky;
        box(x-10,y-12,21,20,i<cursor?pine:navy,ink,c);
        label(pattern[i],x,y+3,c,17,18);
        label(pattern[i]==='1'?low:high,x,98,c,16,w-1);
        if(i===cursor)r(x-w/2+3,23,w-6,3,gold);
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
    // Patch leads and a push-button phone, wired to the lit extensions.
    for(let i=0;i<4;i++){
      const x=69+i*31,c=sample?i<Math.ceil(tape.length/2)?gold:slate:mix&(1<<i)?mint:slate;
      e(x,138,11,11,navy);e(x,138,8,8,c);e(x,138,4,4,ink);
      if(c!==slate){
        line(x,138,x,159,c,3);line(x,159,x+15,175-i*3,c,3);line(x+15,175-i*3,201,175-i*3,c,3);
      }
    }
    box(200,121,99,69,slate,ink,sky);
    box(212,125,79,12,pine,ink);r(218,129,42,4,preview!=null?gold:mint);
    for(let i=0;i<12;i++)box(238+(i%3)*17,140+floor(i/3)*11,15,10,navy,ink,i===preview?gold:ice);
    const lift=preview!=null?4:0;
    box(218-lift,141,8,41,wine,ink,rose);
    for(const v of [139,173])box(212-lift,v,20,13,wine,ink,rose);
    if(pad>50){
      for(let i=0;i<21;i++){
        const h=6+round(13+12*sin(t*4+i*.73));
        r(72+10*i,-16-h,6,h,h>22?gold:mint);
      }
      box(89,225,177,25,gold,cedar,cream);
      label(sample?'DIALING CODE':'LINES 1–4',176,243,ink,18);
    }
  }
  // Return to the same landmark as the playable map. There are no patrols or
  // collisions here. Rejoin the caller for the end of their visit.
  function playback(d,t,map,stop,id,note,length,position,drawHero){
    const a=FarmPlacesArt.kit(d.canvas),{r,e,box,line}=a;
    const {width:W,height:H,sixLeft=0}=d.canvas,top=(216-H)/2;
    // The footbridge's booth is on the bank. Put Kite at the rail itself.
    const [x,y]=id==='kite'?[362,220]:map.points[stop],
      u=round(max(352+sixLeft-map.w*2,min(-sixLeft,176-x*2))),
      v=round(max(top+H-map.h*2,min(top,114-y*2)));
    d.save();d.imageSmoothingEnabled=false;r(-sixLeft,top,W,H,ink);
    d.translate(u,v);d.scale(2,2);map.draw(d,t,null,[]);
    const beat=floor(position),active=beat<length;
    if(id==='mei')FarmSixVisitor.early(d,x+61,y-6,1,true,t);
    if(id==='jarrod'||id==='judy'){
      // The newly empty seat is on the right.
      for(const dx of [-3,14]){
        for(const leg of [-5,5])r(x+dx+leg,y-4,2,11,ink);
        box(x+dx-8,y-12,16,8,oak,ink,cream);
        box(x+dx-8,y-3,16,6,clay,ink,gold);
      }
      if(id==='jarrod'){
        box(x+25,y-2,7,7,oak,ink,cream);box(x+22,y,13,9,rust,ink,amber);
        r(x+28,y+3,2,3,gold);
      }
    }else if(id==='kite'&&active){
      // A cyclist crossing the bridge. The rail rings as the wheels pass.
      const bx=x+15,by=round(y-40+position*14),pedal=round(2*sin(position*6));
      e(bx,by,5,2,shadow);
      r(bx-1,by-8,3,9,ink);r(bx,by-6,1,5,silver);
      for(const side of [-1,1]){
        line(bx,by-9,bx+side*3,by-4+pedal*side,navy,2);
        r(bx+side*3,by-4+pedal*side,2,2,cream);
      }
      box(bx-4,by-14,9,8,rust,ink,coral);
      r(bx-6,by-8,13,1,ink);r(bx,by-8,1,5,gold);
      for(const side of [-1,1])r(bx+side*5,by-9,2,2,clay);
      e(bx,by-15,4,4,ink);e(bx,by-15,3,3,clay);e(bx,by-17,4,2,sea);
    }else if(id==='yhwh'){
      box(x+10,y-3,8,8,rust,cedar,amber);
      line(x+14,y-7,x+14,y-4,green,2);e(x+17,y-8,3,2,mint);e(x+12,y-7,2,2,olive);
      if(active)for(let i=0;i<4;i++)r(x+8+i*4,y-26+(t*28+i*7)%20,1,3,sky);
    }
    const face=id==='gpt'||id==='kite'?'left':id==='jarrod'||id==='judy'||id==='yhwh'?'right':'down';
    (drawHero||FarmSixArt.draw)(d,id,x,y+4,t,{face,look:id==='brian'||id==='judy'?'high':'plain',
      pose:active?'idle':'talk'});
    if(id==='brian'||id==='jason'){
      // Jason pencils Wednesday onto the call card.
      box(x-8,y-14,15,11,cream,ink,gold);
      for(let i=0;i<3;i++)r(x-6,y-12+i*3,7+i,1,slate);
      line(x+3,y-8,x+9+(active?beat%3:0),y-15,ink,2);line(x+4,y-8,x+9+(active?beat%3:0),y-14,gold);
    }else if(id==='mei'){
      box(x-6,y-13,12,8,slate,ink,ice);e(x,y-9,3,3,ink);e(x,y-9,2,2,sea);
      r(x-4,y-12,2,2,active&&beat===0?gold:cream);
    }else if(id==='ramya'||id==='jing'){
      box(x+2,y-12,7,9,id==='ramya'?sky:cream,ink,ice);
      for(let i=0;i<3;i++)r(x+3,y-10+2*i,4-i%2,1,slate);
    }else if(id==='mark'){
      box(x-16,y-4,32,10,oak,ink,amber);
      for(let i=0;i<10;i++){
        r(x-15+i*3,y-3,2,7,active&&beat*3===i?gold:cream);
        if(i%7!==2&&i%7!==6)r(x-14+i*3,y-3,2,4,ink);
      }
      for(const k of [-1,1])r(x+k*13,y+5,2,4,ink);
    }
    if(active){
      const px=x+16,py=y-32+round(2*sin(7*t));
      box(px-7,py-8,15,10,ink,ink,gold);
      for(let k=0;k<3;k++)r(px-5+k*4,py-4,2,2,k<=beat%3?gold:slate);
    }
    d.restore();
    // Keep the user's own writing in the scene even on a narrow device.
    d.save();
    const y0=top+H-75;
    box(23,y0,306,65,navy,ink,ice);
    for(let i=0;i<length;i++){
      const nx=176+round((i-.5*(length-1))*18);
      box(nx-7,y0+8,14,8,i<beat?mint:i===beat?gold:slate,ink);
    }
    writeNote(d,note,176,y0+41,281);d.restore();
  }
  function writeNote(d,note,x,y,width){
    if(note)d.canvas.sixLocalOnly=true;
    const chars=[...note];
    d.textAlign='center';d.font='18px "Ancestral Pixel",monospace';d.fillStyle=cream;
    if(d.measureText(note).width<=width){d.fillText(note,x,y+6,width);return;}
    let cut=Math.ceil(chars.length/2);
    // Break near the middle, preferring a space to a split word.
    for(let i=0;i<Math.min(8,cut);i++){
      if(chars[cut+i]===' '){cut+=i;break;}
      if(chars[cut-i]===' '){cut-=i;break;}
    }
    d.fillText(chars.slice(0,cut).join(''),x,y-3,width);
    d.fillText(chars.slice(cut).join('').trimStart(),x,y+14,width);
  }
  // The note lives on this device only. Put it on the caller’s card as
  // soon as the player writes it, including the first day.
  function sleeve(d,t,name,part,count,note){
    const {r,e,box,line}=FarmPlacesArt.kit(d.canvas),{width:W,height:H,sixLeft=0}=d.canvas;
    const top=(216-H)/2;
    d.save();d.fillStyle=ink;d.fillRect(-sixLeft,top,W,H);
    for(let i=0;i<72;i++){
      const x=(i*109)%W-sixLeft,y=(i*37)%H+top;
      r(x,y,2,2,sin(i+t)>0?slate:navy);
    }
    box(28,29,298,169,'#362242','#12142b',slate);
    box(27,19,298,170,navy,ink,ice);box(35,26,282,156,ink,slate);
    box(41,32,270,106,cream,cedar,gold);r(43,34,266,22,'#e4944f');
    const label=(msg,x,y,size,c,width)=>{
      d.fillStyle=c;d.font=size+'px "Ancestral Pixel",monospace';
      d.textAlign='center';d.fillText(msg,x,y,width);
    };
    label(name+'   /   '+part,176,51,20,ink,245);
    for(const x of [92,258]){
      const y=87+round(2*sin(t*4+x));
      box(x-24,y-16,49,33,x===92?pine:wine,ink,gold);
      box(x-19,y-11,39,19,ink,ink,slate);
      r(x-14,y-7,28,5,x===92?mint:rose);
      for(const u of [-14,-4,6])r(x+u,y+1,7,3,ice);
      r(x-19,y+10,38,3,ink);
    }
    box(134,74,84,23,ink,navy,slate);
    for(let i=0;i<8;i++)r(139+i*10,79,6,13,i<count?mint:navy);
    for(let i=0;i<3;i++)r(43,114+i*7,266,7,[rose,coral,gold][i]);
    box(63,142,226,38,navy,ink,slate);
    for(const x of [50,302]){e(x,158,5,5,slate);line(x-2,158,x+2,158,ink,2);}
    if(note)writeNote(d,note,176,161,215);
    else label('Line '+count+' of 8',176,167,19,cream,207);
    d.restore();
  }
  return {build,counter,recorder,sleeve,playback};
})();
