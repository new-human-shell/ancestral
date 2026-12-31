/* The pool gate and the service side both lead around to the same porch.
   As on the downstairs plan, the garden is at the top of the screen. */
'use strict';
window.FarmWilmingtonExterior=a=>{
  const {time,w,h,canvas,r,e,f,block,front,area,look,frame,box,noise,targets,portal}=a;
  const art=FarmPlacesArt.kit(canvas),{line,text,stamp}=art;
  const lit=time.night&&time.christmas;
  const ink='#343046',white='#fff7df',trim='#e7ebda',cool='#b4c9c8',steel='#728b96',
    pine='#265344',leaf='#49804d',lime='#9fbc56',dark='#293f51',brick='#914f3f',
    shadow='#3020383b',glass=time.night?'#f6b761':'#376174',sky=time.night?'#ffe797':'#76b5c2';

  function lawn(){
    const winter=[11,0,1].includes(time.month);
    const colors=winter?['#acb25e','#b9bb66','#c8c06e','#94a351','#e5d385']:
      ['#83b957','#92c357','#9ac858','#6ba14c','#b3d963'];
    r(0,0,w,h,colors[0]);
    for(let i=0;i<600;i++){
      const x=noise(i,15)%w,y=noise(i,16)%h;
      e(x,y,9+noise(i,36)%37,3+i%8,colors[1+i%2]+'70');
    }
    for(let i=0;i<4000;i++){
      const x=noise(i,41)%w,y=noise(142,i)%h;
      r(x,y,2+i%5,1,colors[3+i%2]+'99');
      if(i%5===0){
        r(x+1,y-2,1,2,colors[3]);r(x+3,y-1,1,1,colors[3]);r(x+2,y-3,1,2,colors[4]);
      }
    }
  }
  function concrete(x,y,w,h){
    r(x,y,w,h,'#aa9678');r(x+1,y+1,w-2,h-2,'#d6c6ab');
    for(let i=0;i<w*h/50;i++)r(x+2+noise(i,x)%(w-5),y+2+noise(y,i)%(h-4),1+i%2,1,i%2?'#f7e8c8':'#c4b299');
  }
  function grate(x,y,len,vertical=false){
    const strip=(i,j,w,h,c)=>vertical?r(x+j,y+i,h,w,c):r(x+i,y+j,w,h,c);
    strip(0,0,len,4,'#f0edd6');strip(0,3,len,1,steel);
    for(let i=1;i<len;i+=3)strip(i,1,1,2,dark);
  }
  function paving(){
    concrete(16,50,314,326);
    concrete(157,211,213,44);
    grate(161,249,166);grate(161,249,97,true);grate(323,156,94,true);
    // The parking pad reaches left to the arbor. The short walk branches
    // off it and curves back towards the front steps.
    concrete(55,375,160,132);concrete(198,464,124,147);
    r(198,465,17,40,'#d6c6ab');
    for(const c of ['#a17e56','#edce9e']){
      const n=c==='#a17e56'?1:0;
      for(let i=0;i<=91;i++){
        const t=i/91;
        e(317+89*(2*t-t*t),548-36*t*t,12+n,9+n,c);
      }
    }
    for(const y of [434,500,553])r(y<450?57:200,y,119,1,'#ae9c86');
    r(0,602,w,36,'#635f66');r(0,604,w,4,cool);r(0,609,w,29,'#76747b');
    for(let i=0;i<460;i++)r(noise(i,8)%w,611+noise(i,23)%27,2+i%7,1,i%2?'#817e85':'#686774');
    for(let x=0;x<w;x+=36)r(x,604,1,4,steel);
    r(198,599,124,10,'#cfbea3');r(198,608,124,1,'#f2dab3');
    f([[254,612],[266,612],[260,618]],white);
    text(260,629,'FAMILY ST',white);
  }
  function shrub(x,y,size){
    e(x,y+1,size+2,Math.ceil(size/3),shadow);
    e(x,y-4,size,Math.round(size*.68),pine);
    for(let i=0;i<13;i++){
      const u=x+noise(i,x)%(size*2-5)-size+3,v=y-4-noise(y,i)%size;
      e(u,v,4,3,leaf);r(u-2,v-2,4,1,lime);r(u-3,v-1,2,1,lime);
    }
    block('shrub',x-size,y-5,size*2,7);front(x-size-2,y+1,size*2+5,size+10);
  }
  function cycad(x,y){
    e(x,y,15,4,shadow);r(x-3,y-7,7,8,'#815234');
    for(let j=0;j<3;j++)for(let i=-3;i<=3;i++){
      const u=x+i*(6-j),v=y-5-j*4-Math.round(15/(1+Math.abs(i)));
      const m=x+i*3,b=v-7;
      f([[x,y-4],[m-2,b],[u,v],[m+2,b+5]],j===0?pine:leaf);
      line(x,y-5,m,b,j===0?leaf:lime);line(m,b,u,v,j===0?leaf:lime);
    }
    block('cycad',x-7,y-5,14,7);front(x-19,y+2,39,39);
  }
  function siding(x,y,w,h,shade=false){
    frame(x,y,w,h,shade?'#85a6a3':'#b2c9bd',dark);
    for(let j=y+4;j<y+h-1;j+=5){
      r(x+1,j,w-2,1,shade?'#688e90':'#88aba6');r(x+1,j+1,w-2,1,shade?'#93b2ac':'#ccdbca');
    }
    for(const u of [x+1,x+w-4]){r(u,y+1,3,h-2,trim);r(u+2,y+1,1,h-2,cool);}
  }
  function foundation(x,y,w){
    r(x,y,w,10,'#6e4c45');
    for(let j=0;j<3;j++)for(let dx=j%2*4;dx<w-6;dx+=8)
      r(x+dx,y+j*3,7,2,noise(dx,j)%2?'#b57355':brick);
  }
  function windowAt(x,y,w=22,h=30,asleep=false){
    frame(x-w/2-1,y,w+2,h+3,white,steel);frame(x-w/2+2,y+2,w-4,h-2,asleep?'#15172a':glass,dark);
    const l=x-w/2+3;
    if(!asleep){
      r(l,y+3,w-6,5,sky);r(l+1,y+9,2,h-13,sky+'99');
      for(let i=0;i<3;i++)r(l,y+4+i*3,w-6,1,'#fcfde385');
    }
    r(x,y+2,1,h-2,trim);r(l,y+(h>>1),w-6,2,trim);
    r(x-w/2-2,y+h+1,w+4,2,white);r(x-w/2-1,y+h+3,w+2,1,steel);
  }
  function sconce(x,y){
    if(time.night){e(x,y,14,13,'#ffc96644');e(x,y,9,8,'#ffc64c66');}
    r(x-1,y-6,3,6,dark);e(x,y,4,4,ink);e(x,y,3,3,time.night?'#ffbc55':'#e8b778');
    r(x-5,y-2,11,2,dark);r(x-1,y,2,3,white);r(x,y+4,1,2,dark);
  }
  function railing(x,y,w){
    r(x,y+1,w,15,'#233d562d');
    for(let i=1;i<w-2;i+=5){r(x+i,y,3,15,steel);r(x+i,y,2,15,trim);}
    for(const j of [y-1,y+13]){r(x,j,w,4,steel);r(x,j,w,2,white);}
    block('rail',x,y+12,w,5);front(x,y+17,w,18);
  }
  function post(x,y,h){
    r(x-2,y,5,h,steel);r(x-1,y,3,h,white);
    for(const j of [y+3,y+h-14,y+h-8]){r(x-3,j,7,4,cool);r(x-3,j,6,2,white);}
    r(x-3,y+h-5,7,6,trim);r(x-3,y+h,7,1,steel);
    block('post',x-3,y+h-4,7,5);front(x-3,y+h+1,7,h+1);
  }
  function gate(){
    for(const [x,w] of [[9,80],[134,62]]){
      railing(x,361,w);
      for(let j=x+1;j<x+w;j+=20)post(j,354,23);
    }
    for(const u of [87,134]){
      r(u-3,343,7,32,steel);r(u-2,344,4,29,trim);
      post(u,333,44);
      for(let j=0;j<19;j+=4){
        r(u-2,347+j,5,1,leaf);r(u+(j%8?2:-4),345+j,3,3,lime);
      }
    }
    frame(80,333,62,6,trim,steel);
    for(let x=81;x<145;x+=7){line(x-2,340,x+2,327,steel,3);line(x-2,339,x+2,327,white,2);}
    for(let i=0;i<22;i++)r(81+noise(i,1)%57,330+noise(i,5)%7,4,2,i%2?leaf:lime);
    front(78,344,66,18);
    // Split gate, both leaves open toward the parking pad.
    for(const x of [87,134]){
      frame(x-2,378,5,21,trim,steel);
      block('gate',x-2,378,5,21);
    }
    for(const x of [22,42,59,161,180])shrub(x,382,11);
    look('wilm-gate',110,379,'The pool gate','The vine has wound itself all the way around the top of the arbor.',box(78,327,66,17));
  }
  function kayaks(){
    for(const y of [285,338])frame(164,y,31,5,steel,dark);
    for(const [x,c] of [[172,'#ee842b'],[187,'#3895ac']]){
      f([[x,266],[x+7,289],[x+7,330],[x,358],[x-7,330],[x-7,289]],dark);
      f([[x,269],[x+6,291],[x+6,328],[x,354],[x-6,328],[x-6,291]],c);
      f([[x,271],[x+3,293],[x+3,330],[x,351],[x-6,326],[x-6,292]],white);
      e(x,312,4,11,steel);e(x,313,3,9,dark);r(x-3,317,7,3,'#426779');
      for(const y of [286,338])r(x-5,y,11,2,dark);
    }
    block('kayaks',165,272,30,82);
    look('wilm-kayaks',155,312,'Two kayaks','A blue hull and an orange one. A little dry sand is still caught in the seam of a seat.',box(164,266,31,93));
  }
  function backDeck(){
    // Three wide open treads, an uncovered landing and the shaded half.
    r(317,170,239,86,shadow);
    for(let j=0;j<3;j++){
      const x=316+j*4,y=166+j*7;
      frame(x,y,237-8*j,10,'#b4865e','#745341');
      r(x+1,y+1,235-8*j,1,'#ffe3aa');r(x+1,y+6,235-8*j,2,'#8c6146');
    }
    frame(328,187,213,68,'#815941',ink);
    for(let x=330;x<540;x+=7){
      r(x,188,6,66,x%2?'#c69769':'#d2a879');r(x,188,1,66,'#efd1a0');
      r(x+3,194+noise(x,2)%39,1,9,'#b58963');r(x+1,190,1,1,ink);
    }
    r(450,188,90,66,'#35304746');
    // Basket weave on the sectional under the rolled screen.
    for(const x of [461,482,503]){
      frame(x,194,22,25,'#5a5054',ink);
      for(let j=0;j<4;j++)for(let k=0;k<5;k++)r(x+2+4*k+j%2,196+j*2,2,1,'#b59a82');
      frame(x+1,203,20,14,'#dfd5b5','#695560');r(x+2,204,18,2,white);
    }
    frame(457,194,6,25,steel,ink);frame(523,194,6,25,steel,ink);
    block('sectional',457,195,72,24);
    look('wilm-deck',490,227,'Back deck','From the end of the couch you can see straight down the steps to the two palms.',box(456,194,74,26));
    for(const x of [450,537])post(x,158,34);
    // White soffit with exposed joists across the overhang.
    frame(445,135,101,20,cool,steel);
    for(let x=448;x<546;x+=11)r(x,136,3,15,white);
    r(450,152,91,37,'#f6f4d943');r(450,186,91,3,cool);r(451,186,90,1,white);
    for(let x=450;x<541;x+=10)r(x,150,3,10,cool);
    frame(444,147,102,10,trim,steel);r(445,149,100,2,white);
    front(444,157,102,22);
    // Garage door and the kitchen's French doors are on the back wall.
    siding(196,254,355,67);foundation(196,302,355);
    for(const x of [282,356,490,518])windowAt(x,263,22,30);
    for(const [x,key,label] of [[223,'garage','Garage'],[421,'patio','Kitchen']]){
      const single=key==='garage',width=single?28:46;
      r(x-width/2-2,254,width+4,49,steel);r(x-width/2-1,255,width+2,47,white);
      for(const u of single?[x]:[x-11,x+11]){
        const l=u-(single?12:10);
        frame(l,256,single?25:21,45,trim,steel);
        frame(l+3,259,single?19:15,single?23:36,glass,dark);
        const step=single?6:5;
        for(let i=1;i<3;i++)r(l+3+i*step,259,1,single?23:36,white);
        for(let i=1;i<(single?3:5);i++)r(l+3,259+7*i,single?19:15,1,white);
        if(single)for(let i=0;i<2;i++)frame(l+4+10*i,286,8,12,white,cool);
        r(u+(u<x?7:-9),284,3,3,ink);
      }
      r(x-width/2,245,width,9,single?'#3a3941':'#9e6548');
      f([[x-4,247],[x+4,247],[x,251]],white);
      text(x,305,label.toUpperCase(),white);
      portal(key,x,247,label,'parents','down',x,229,box(x-width/2-3,242,width+6,68));
    }
    sconce(202,272);sconce(454,273);cycad(255,249);
    for(const x of [297,314])shrub(x,243,10);
    r(392,265,1,33,steel);r(390,292,5,2,dark);
  }
  function serviceSide(){
    e(585,340,31,71,'#886346');
    for(let i=0;i<110;i++){
      const x=560+noise(73,i)%49,y=278+noise(i,21)%128;
      r(x,y,3,1,i%2?'#b1824a':'#663f34');
    }
    for(const y of [304,363]){
      const x=557;
      frame(x,y,29,25,dark,ink);
      for(let u=2;u<27;u+=3)r(x+u,y+6,1,17,'#556977');
      frame(x-1,y-5,31,15,'#90a4aa',dark);
      e(x+14,y+2,12,6,steel);e(x+14,y+2,10,5,dark);
      for(let i=0;i<10;i++){
        const t=i*Math.PI/5;line(x+14,y+2,x+14+11*Math.cos(t),y+2+5*Math.sin(t),steel);
      }
      e(x+14,y+2,2,1,cool);
      block('condenser',x,y,29,25);front(x-1,y+25,31,30);
    }
    for(const [y,c,lid] of [[281,'#2e6853','#649274'],[315,'#285d96','#487fc3'],[349,'#333947','#605f67']]){
      frame(594,y,22,27,c,ink);frame(591,y-4,28,11,lid,ink);
      r(594,y-3,21,2,'#ffffff47');r(596,y+8,2,15,'#ffffff42');
      r(598,y+4,12,2,c);
      for(const x of [597,613])e(x,y+26,3,2,ink);
      block('bin',593,y,24,28);front(591,y+28,28,32);
    }
    e(606,401,11,7,ink);r(595,387,23,15,dark);e(606,387,12,6,ink);
    e(606,386,11,5,'#565765');r(599,385,14,2,ink);
    block('bin',595,387,23,20);front(594,407,25,27);
    look('wilm-bins',627,331,'Side of the house','Green for trash. Blue for recycling. Both lids rattle when the air conditioners kick on.',box(590,276,30,133));
    for(const x of [558,576])shrub(x,266,12);
    stamp('tree',564,295,1);block('tree',559,287,10,10);
    front(540,296,48,57);
    for(const y of [340,392]){
      frame(549,y,10,14,cool,steel);r(551,y+4,6,1,dark);r(553,y+13,2,13,steel);
    }
  }
  function shingles(x,y,w,h,inset,shade=false){
    const base=shade?'#72534b':'#996d53',sun=shade?'#936d58':'#bf916d';
    f([[x,y+h],[x+inset,y],[x+w-inset,y],[x+w,y+h]],ink);
    for(let j=2;j<h;j++){
      const d=2+Math.floor((h-j)*inset/h);
      r(x+d,y+j,w-2*d,1,j%5===0?'#624a49':j%5===1?sun:base);
      if(j%5!==2)continue;
      for(let u=d+(j%2)*6;u<w-d-11;u+=12){
        r(x+u,y+j,1,3,'#714d43');r(x+u+2,y+j+1,noise(j,u)%8+1,1,noise(u,j)%2?sun:'#855f50');
      }
    }
    r(x+inset,y+1,w-2*inset,2,'#deae7c');r(x,y+h,w,5,steel);r(x,y+h,w,3,white);
    r(x+2,y+h+5,w-4,4,shadow);
    if(lit)f([[x,y+h],[x+inset,y],[x+w-inset,y],[x+w,y+h]],'#090d27b8');
    if(time.christmas&&!time.night)for(let j=x+3;j<x+w-1;j+=5){
      const n=noise(j,y)%4+2;
      r(j,y+h+2,1,n,cool);r(j,y+h+1+n,2,2,white);
    }
  }
  function gable(x,y,half,h){
    const triangle=(u,v,c)=>f([[x-u,y+h],[x,y+v],[x+u,y+h]],c);
    triangle(half,0,ink);triangle(half-2,2,trim);triangle(half-6,7,steel);
    triangle(half-9,11,'#a5bdb2');
    for(let j=14;j<h;j+=5){
      const n=Math.floor((j-11)*(half-9)/(h-11));
      r(x-n,y+j,2*n,1,'#819f9b');
    }
  }
  function arch(x,y,width,height,pane=glass){
    const radius=width/2;
    for(const [c,d] of [[steel,-3],[white,-2],[dark,0],[pane,1]]){
      e(x,y,radius-d,radius-d,c);r(x-radius+d,y,width-2*d+1,height-d,c);
    }
    r(x-radius+1,y,width-1,1,trim);r(x,y-radius,1,height+radius,trim);
    for(const d of [-1,1])line(x,y,x+d*(radius-2),y-radius+3,trim);
    r(x-radius+1,y+Math.floor(height/2),width-1,1,cool);
    r(x-radius-3,y+height+1,width+7,2,white);
  }
  function facade(){
    block('house',196,254,355,221);
    siding(196,312,355,163);
    foundation(196,466,355);
    // Left wing, one dormer over the wide garage door.
    shingles(191,335,146,76,10,true);
    f([[269,359],[319,395],[319,404],[268,404]],shadow);
    siding(237,362,34,41);gable(254,342,23,21);
    arch(254,374,16,21);
    frame(211,428,94,49,white,steel);
    for(let i=0;i<4;i++){
      const x=215+i*22;
      frame(x,432,20,9,dark,cool);r(x+2,433,16,3,glass);
      for(let j=0;j<3;j++)frame(x,443+10*j,20,9,trim,cool);
    }
    if(lit){
      for(let i=0;i<16;i++){
        const angle=i*Math.PI/8;
        e(258+4*Math.cos(angle),424+4*Math.sin(angle),2,2,i%2?pine:'#173731');
      }
      r(256,426,5,2,'#a03142');
    }
    r(198,476,117,3,'#765950');
    frame(509,302,24,54,trim,steel);
    for(let j=308;j<348;j+=5)r(510,j,22,1,cool);
    frame(507,301,28,5,steel,dark);r(512,299,18,2,ink);
    shingles(289,314,268,59,28);
    gable(406,338,45,40);
    windowAt(344,380,20,27,lit);windowAt(517,380,20,27,lit);
    const pane=lit?'#181b26':glass;
    for(const x of [388,424]){frame(x-4,391,9,17,white,steel);r(x-2,393,5,13,pane);}
    arch(406,392,20,14,pane);
    if(lit){
      e(406,403,5,1,'#eeb455');
      r(315,378,236,33,'#0e102476');
    }
    siding(315,421,236,54,true);
    windowAt(348,439,22,30);windowAt(493,439,22,30);
    shingles(308,411,306,18,19);
  }
  function redDoor(){
    frame(389,434,35,43,trim,steel);frame(392,436,29,39,'#873442','#532e3b');
    for(const x of [395,407])frame(x,455,11,17,'#903c46','#682433');
    e(406,447,10,9,ink);e(406,447,9,8,glass);r(396,447,21,8,'#873442');
    for(const i of [-6,0,6])line(406,447,406+i,439+Math.abs(i)/2,'#ab5353');
    e(417,460,1,1,white);e(417,464,1,1,'#eec17e');
    for(const x of [379,434])sconce(x,448);
    // Small metal figures to the right of the lamp.
    for(let j=0;j<4;j++){r(444+j*3,449,2,4,steel);r(444+j*3,449,1,3,trim);}
    if(time.christmas){
      for(let i=0;i<20;i++){
        const t=i*Math.PI/10,x=406+Math.cos(t)*7,y=453+Math.sin(t)*7;
        e(x,y,2,2,i%3?white:cool);
      }
      for(const dx of [-1,1]){e(406+dx*2,446,2,1,'#c6504a');line(406,446,406+dx*2,449,'#ac383b');}
    }
    r(390,474,33,3,dark);r(392,477,29,9,'#4a8294');r(392,485,29,2,white);
    for(let j=0;j<5;j++){
      const x=396+j*5;
      f([[x-3,484],[x,478],[x+3,484]],time.christmas?['#b64b47','#97b749',pine,dark,'#d66151'][j]:pine);
    }
    // Galvanized can, handle and spout. The green lead runs behind the chairs.
    line(456,469,457,476,pine);line(457,476,485,481,pine);
    frame(447,461,8,9,steel);r(448,462,4,7,'#d6e1d9');
    frame(443,472,10,7,steel,dark);frame(434,470,12,12,cool,dark);
    e(440,470,6,2,steel);r(436,473,2,7,white);
    line(434,476,427,469,steel,3);line(434,476,427,469,trim);
    r(425,467,5,2,dark);
    block('watering can',430,474,22,8);
    portal('front',406,482,'Front door','parents','up',406,496,box(388,434,36,55));
    targets.at(-1).arriveAt='exit';
  }
  function rocker(x,pillow){
    const y=482;
    if(window.FarmMaterials?.prop('chair',x,y+3,{block:'rocker',w:25,h:36,label:'Porch rocker'})===false)return;
    e(x,y,12,4,shadow);
    for(const u of [x-10,x+8]){
      r(u-1,y-29,5,31,steel);r(u,y-29,3,30,white);
      e(u+1,y-30,2,2,trim);r(u-1,y-24,5,2,trim);
      line(u-1,y+2,u+3,y+2,steel,2);r(u-1,y+1,5,2,trim);
    }
    for(let u=x-6;u<=x+6;u+=3)r(u,y-23,2,15,trim);
    frame(x-10,y-27,21,5,white,cool);frame(x-10,y-10,21,8,trim,steel);
    r(x-8,y-5,17,1,cool);r(x-9,y-3,19,1,white);
    if(pillow){
      frame(x-7,y-17,15,10,white,steel);
      for(let j=0;j<13;j+=2)r(x-6+j,y-16,1,8,[dark,'#cc5345','#e6bb44','#35758a'][j/2%4]);
    }
    for(const u of [x-11,x+8])frame(u,y-15,5,10,white,steel);
    const key='rocker-'+x;
    block('rocker',x-11,y-8,23,12);
    a.spot(key,x,y,494);
    targets.push({kind:'rocker',id:key,spot:key,verb:'Sit',label:'Porch rocker',x,y:493,hitbox:box(x-12,y-32,25,37)});
  }
  function porch(palm){
    frame(314,474,296,39,'#c5b8a9',brick);
    r(316,476,292,10,shadow);foundation(314,510,296);
    for(let i=0;i<4;i++){
      const x=385-i,y=508+5*i;
      frame(x,y,43+i*2,6,brick,'#673e41');r(x+1,y+1,41+2*i,1,'#e6996b');
    }
    redDoor();
    rocker(483,true);rocker(516,true);rocker(549,false);
    railing(315,495,70);railing(428,495,181);
    for(const x of [316,385,428,463,570,607])post(x,433,78);
    for(const x of [384,428]){
      frame(x-2,504,6,22,white,steel);post(x,507,20);
      block('rail',x-2,511,6,17);
    }
    r(605,448,4,50,white);block('rail',605,451,5,58);
    r(314,473,4,37,trim);block('rail',314,473,5,38);
    for(const [x,len] of [[349,31],[523,88]]){
      e(x,525,len,10,'#906e48');
      for(let i=0;i<len;i++)r(x-len+noise(i,x)%(2*len),520+noise(x,i)%9,3,1,'#b68550');
    }
    for(const x of [333,356,368,516])shrub(x,528,8);
    for(const x of [471,606])cycad(x,528);
    return palm(574,530,79,8);
  }
  function frontYard(){
    for(const y of [411,448,490,535])shrub(32,y,17);
    for(const x of [64,99,134,167])shrub(x,544,17);
    stamp('tree',674,544,2);block('tree',668,536,12,10);front(651,546,46,60);
    for(const x of [140,159]){
      r(x-3,565,7,27,steel);r(x-2,565,4,27,white);
      frame(x-9,559,19,12,dark,ink);r(x-7,560,15,2,steel);
      r(x+3,556,2,9,brick);r(x+3,556,5,3,'#d65e48');
    }
    block('mailboxes',136,584,27,8);front(130,592,39,37);
    portal('driveway',260,614,'Family Street','neighbor-street','down',260,584,box(195,602,130,36));
    targets.at(-1).arriveAt='driveway';
  }
  area('Front porch',314,424,296,102);area('Driveway',55,379,265,224);
  area('Pool deck',8,36,309,290);area('Side gate',8,326,188,53);
  area('Back steps',317,166,237,88);area('Side yard',551,241,180,212);
  area('Back lawn',8,36,w-16,218);area('Front yard',8,454,w-16,184);
  lawn();paving();FarmWilmingtonPool(a);
  const {palm}=FarmWilmingtonGarden(a);
  gate();kayaks();backDeck();facade();serviceSide();
  const hasPalm=porch(palm);
  frontYard();
  FarmWilmingtonCars.driveway(a);
  if(time.night)r(0,0,w,h,'#191b5566');
  if(lit)FarmWilmingtonLights.yard(art,hasPalm);
  return [[372,142],[399,204],[30,187],[559,94],[593,151],[490,231]];
};
