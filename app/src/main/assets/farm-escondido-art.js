/* The last afternoon. Every room shares a set of floorboards and the
   same low light. An orange that fits in the corner of one drawing
   becomes as large as a room in the other. */
'use strict';
window.FarmEscondidoArt=(()=>{
  const ink='#36293b',oak='#824442',walnut='#5c3540',wood='#bd6844',honey='#ea9a55';
  const cream='#fff0bb',red='#c7504e',leaf='#58905d',teal='#387a83',sky='#8ad7ce',gold='#ffc960',lavender='#796193';
  const noise=(x,y)=>FarmArt.noise(x,y),wave=(n,s=1)=>Math.round(Math.sin(n)*s);
  function front({box,r,e,f}){
    box(186,8,40,61,wood,ink,gold);
    box(190,12,32,56,walnut);
    r(192,14,28,51,'#563047');r(192,51,28,14,honey);r(194,52,26,3,gold);
    f([[192,65],[221,65],[239,85],[175,85]],'#ffdf7b61');
    f([[208,17],[221,13],[221,65],[208,62]],oak);
    r(208,17,1,46,gold);e(211,42,1,2,gold);r(189,65,32,3,oak);
    r(198,27,6,10,gold);r(199,29,4,7,cream);
  }
  function label({r,e},x,y,k,n){
    r(x-6,y-6,13,9,ink);r(x-5,y-5,11,7,cream);
    r(x-4,y-5,2,7,[teal,red,lavender,honey][k]);r(x-1,y-3,4,1,walnut);r(x-1,y-1,3,1,walnut);
    if(n%15<7){r(x+6,y-13,1,5,gold);r(x+4,y-11,5,1,gold);}
  }
  function citrus({r,e},x,y){
    e(x,y+1,6,6,oak);e(x,y,5,5,'#e76c37');e(x-1,y-1,4,4,'#fe9e31');
    e(x-2,y-2,2,1,gold);r(x,y-7,1,4,ink);e(x+3,y-6,3,1,'#427246');r(x+4,y-7,2,1,leaf);
  }
  function bear({r,e},x,y){
    e(x,y,10,2,'#43243870');
    for(const dx of [-1,1]){
      e(x+dx*6,y-17,4,4,walnut);e(x+dx*6,y-17,3,3,honey);e(x+dx*6,y-17,2,2,red);
      e(x+dx*8,y-7,3,4,walnut);e(x+dx*8,y-7,2,3,honey);
      e(x+dx*5,y-2,4,3,walnut);e(x+dx*5,y-3,3,3,wood);
    }
    e(x,y-7,7,6,walnut);e(x,y-6,5,5,honey);e(x,y-14,8,7,walnut);e(x,y-14,7,6,'#cf8044');
    e(x,y-12,5,3,'#f7c17a');r(x-1,y-13,3,2,ink);r(x-4,y-16,2,2,ink);r(x+3,y-16,2,2,ink);
    r(x-4,y-8,9,2,red);r(x+1,y-7,3,4,red);
  }
  function pot({box,r,e},x,y,k=0){
    box(x-6,y-10,12,10,'#c15c46',walnut,honey);box(x-8,y-11,16,4,honey,walnut,cream);
    for(let j=0;j<8;j++){
      const a=x+wave(j,7),b=y-11-noise(j,k)%11;
      e(a,b,5,4,'#37694e');e(a-1,b-1,4,3,leaf);r(a-2,b-3,3,1,'#91be69');
      if(j%3===0)e(a,b-3,2,2,k?cream:'#f37669');
    }
  }
  function orangeTree(a,x,y){
    const {r,e,line,box}=a;
    e(x,y,46,10,'#29735557');
    box(x-6,y-54,12,55,oak,walnut,honey);
    for(const dx of [-1,1]){
      line(x,y-17,x+dx*24,y-50,walnut,4);line(x+1,y-18,x+dx*24,y-51,wood,2);
      line(x,y-33,x+dx*14,y-75,wood,4);
    }
    for(let j=0;j<26;j++){
      const u=x+wave(2.4*j,38-j%10),v=y-48+wave(j,18)-j;
      e(u,v,13,14,'#36674c');e(u,v-3,12,11,'#528c56');e(u-1,v-6,9,8,'#78ac55');
      r(u-6,v-12,7,2,'#b3ce68');r(u+7,v+3,2,3,'#286548');
      if(j%3===0)citrus(a,u,v+2);
    }
    for(const [u,v] of [[-25,-42],[11,-54],[29,-78],[-14,-67],[-6,-42],[35,-52]])citrus(a,x+u,y+v);
  }
  function kettle({r,e,f},x,y){
    e(x+8,y-3,5,6,cream);e(x+8,y-3,4,4,oak);
    f([[x-7,y-1],[x-17,y-7],[x-18,y-13],[x-6,y-7]],cream);
    e(x,y-4,9,7,cream);r(x-9,y-5,18,2,teal);r(x-6,y-12,13,2,teal);
    e(x,y-14,3,2,cream);r(x-6,y-7,2,2,sky);
  }
  function shade(a,x,y,i,n){
    const {r,e,line}=a,c=[teal,red,lavender,honey][i];
    const w=[67,56,66,47][i],h=[30,22,28,31][i],u=x-(w>>1),v=y-h;
    r(u,v,w,h,'#fff0b940');
    for(let j=0;j<w;j+=6){r(u+j,v,4,1,cream);r(u+j,y,4,1,cream);}
    for(let j=0;j<h;j+=5){r(u,v+j,1,3,cream);r(u+w-1,v+j,1,3,cream);}
    for(const dx of [-1,1])for(const dy of [0,1]){
      const ex=x+dx*((w>>1)-5),ey=y-4-dy*(h-9);
      e(ex,ey,4,2,oak);e(ex+1,ey+1,3,1,honey);
    }
    const bob=wave(n*.35,2);
    r(x-6,v+5+bob,13,14,walnut);r(x-5,v+5+bob,11,13,c);
    r(x-3,v+7+bob,6,2,cream);r(x+2,v+9+bob,2,3,cream);r(x-1,v+11+bob,4,2,cream);r(x-1,v+15+bob,2,2,cream);
  }
  function furniture(a,x,y,i){
    const {r,e,f,box,table,books}=a;
    if(i===0){
      table(x,y,72);r(x-22,y-27,28,12,'#c57350');r(x-21,y-26,26,10,'#de9752');
      kettle(a,x-6,y-20);e(x+16,y-20,6,3,cream);e(x+16,y-21,4,2,oak);
      r(x+11,y-21,11,4,cream);r(x+11,y-19,11,1,teal);
      r(x-32,y-13,6,2,teal);
    }else if(i===1){
      box(x-32,y-62,64,62,oak,walnut,gold);r(x-28,y-59,56,55,walnut);
      for(let j=0;j<3;j++){
        const u=y-42+j*18;books(x-25,u,13);r(x-30,u,60,4,wood);r(x-30,u,60,1,honey);
      }
      r(x+15,y-30,9,6,cream);r(x+17,y-28,4,2,red);
    }else if(i===2){
      box(x-32,y-28,64,27,'#ad7859',walnut,honey);
      r(x-29,y-26,58,9,walnut);r(x-29,y-19,57,16,'#579396');
      for(let j=0;j<7;j++){r(x-28+8*j,y-18,1,14,'#316476');e(x-24+j*8,y-9,2,2,sky);}
      box(x-34,y-21,68,5,teal,walnut,sky);
      bear(a,x+8,y-19);
      for(let j=0;j<2;j++)box(x-25+j*10,y-31+j*2,11,11,[lavender,red][j],ink,cream);
      r(x-22,y-15,9,2,lavender);
    }else{
      e(x,y,28,6,'#44253657');box(x-23,y-44,46,34,'#7c4c88',ink,'#bd79ab');
      box(x-19,y-41,38,23,'#a76595',walnut,'#db95aa');r(x-9,y-30,2,3,'#784967');r(x+9,y-30,2,3,'#784967');
      for(const side of [-1,1]){
        box(x+side*18-6,y-25,12,23,'#915e91',ink,'#e092a9');
        r(x+side*15-2,y-4,6,5,walnut);
      }
      box(x-15,y-19,31,15,lavender,ink,'#d88eb0');
      f([[x+1,y-37],[x+12,y-39],[x+16,y-24],[x+3,y-22]],gold);
      r(x-7,y-12,8,2,cream);
    }
  }
  function edges(a,x,y,w,h,c,t){
    const {box,r,plank}=a;
    r(x,y,w,h,ink);plank(x+5,y+5,w-10,h-10);
    r(x+5,y+5,w-10,53,c);
    for(let i=11;i<w-10;i+=11){
      r(x+i,y+6,2,51,'#fff8de42');r(x+i-2,y+14,5,2,'#fff0cb66');
      r(x+i-1,y+12,3,5,'#fff0cb66');
    }
    box(x+2,y+56,w-4,7,oak,walnut,gold);
    for(const u of [x,x+w-6])box(u,y+2,6,h-4,oak,ink,honey);
    r(x+6,y+61,w-12,4,'#4b2b431f');
    if(t.night)r(x+6,y+6,w-12,48,'#3a2e5850');
  }
  function frame(a,x,y,w,h,color){
    const {r,box,e,f}=a;
    box(x,y,w,h,oak,walnut,gold);r(x+3,y+3,w-6,h-6,color);
    e(x+w-10,y+9,4,4,gold);
    f([[x+3,y+h-3],[x+11,y+9],[x+w-5,y+h-3]],teal);
    f([[x+10,y+h-3],[x+w-10,y+12],[x+w-3,y+h-3]],leaf);
  }
  function house(a,t){
    const {r,e,f,line,box,books,crate,rug,window,plank,table,sign,text}=a;
    r(0,0,736,478,ink);
    for(let j=0;j<2;j++)for(let i=0;i<3;i++){
      edges(a,5+i*242,4+j*225,242,225,[ '#e5ad71','#efcb89','#83b7b8','#9a9883','#cc856e','#82c9b0'][i+3*j],t);
    }
    // Side passages and the three door sills. Match the room blocks.
    for(const x of [247,489])for(const y of [128,344]){
      plank(x-8,y,16,56);r(x-6,y+2,12,2,walnut);
      r(x-6,y+51,12,3,oak);
    }
    for(const x of [124,365,606]){
      box(x-26,220,52,73,wood,ink,gold);r(x-21,221,42,70,'#8c5143');
      plank(x-20,221,40,71,['#9f5547','#b2684a','#d48b58']);
      for(const xx of [x-24,x+20]){r(xx,221,4,71,honey);r(xx+1,223,1,68,gold);}
      r(x-21,279,42,3,oak);r(x-21,288,42,2,gold);
    }
    // Kitchen.
    r(19,68,208,36,'#854141');
    for(let j=0;j<5;j++)box(21+j*42,71,39,30,wood,walnut,honey);
    for(let j=0;j<5;j++)r(32+j*42,78,14,2,gold);
    box(17,56,212,19,cream,walnut,gold);
    window(75,15,61,32,t.night);frame(a,153,17,33,29,sky);
    box(72,57,55,14,'#659b94',walnut,sky);box(78,60,43,9,'#346877',teal,sky);
    line(98,60,98,50,oak,2);line(98,50,106,50,cream,2);
    for(let j=0;j<9;j++)e(42,63-j*2,13,3,j%2?teal:cream);
    e(191,63,19,6,oak);for(let j=0;j<5;j++)citrus(a,181+(j%3)*10,59-(j>>1)*7);
    rug(82,125,102,61,['#3a6668','#498884','#e4c587']);
    pot(a,31,199);
    // Hall, a map and a stack of shipping cartons.
    frame(a,268,13,61,37,'#eaa764');frame(a,408,17,48,31,sky);
    window(345,12,49,37,t.night);
    rug(320,112,93,68,['#6f485c','#a95051','#e8bb6e']);
    f([[344,121],[389,121],[381,171],[338,157]],cream);
    for(let j=0;j<8;j++)r(348+j%2*5,129+j*3,22,1,['#b06a51',teal][j%2]);
    box(275,77,47,5,walnut);
    for(const x of [279,293,307])box(x,51,11,27,honey,walnut,gold);
    crate(417,67,'198');crate(439,74,'TX');crate(429,50,'MAIL');
    pot(a,267,203,1);pot(a,466,200);
    // Little bedroom.
    frame(a,528,16,45,30,'#d7a172');window(604,15,62,34,t.night);
    box(503,46,64,55,cream,walnut,gold);box(509,56,52,38,'#e7a376',oak,cream);
    for(let i=0;i<9;i++)r(507+i*7,62,3,38,'#ffe1a4');
    box(503,61,64,5,gold,oak,cream);box(503,96,64,6,gold,oak,cream);
    r(516,18,1,34,ink);r(516,19,33,1,ink);
    for(let i=0;i<4;i++){const x=522+i*8;r(x,20,1,10+i*4,walnut);e(x,32+i*4,3,3,[red,teal,gold,cream][i]);}
    rug(555,147,118,47,['#604c74','#976193','#ffc982']);
    for(let j=0;j<4;j++){const x=598+j*12;box(x,157+j%3*5,12,12,[red,teal,gold,leaf][j]);text(x+6,160+j%3*5,'LUNA'[j]);}
    pot(a,699,199);
    // Workroom.
    frame(a,32,242,49,27,'#a5b1bf');window(174,244,42,24,t.night);
    box(154,294,70,42,oak,ink,gold);box(159,310,60,25,wood,walnut,honey);
    box(164,263,45,34,walnut,ink,honey);box(167,266,39,28,'#283c49',ink,teal);
    for(let i=0;i<9;i++)r(171,271+i*2,9+noise(i,4)%19,1,i===2?gold:'#7dbeac');
    box(164,298,44,11,'#597778',walnut,cream);
    for(let i=0;i<3;i++)for(let j=0;j<9;j++)r(167+j*4,300+i*2,3,1,cream);
    crate(46,399,'2017');crate(69,410,'');books(70,401,7);
    rug(107,374,88,51,['#425564','#689697','#d79058']);
    // Living room.
    frame(a,275,243,43,31,'#f39e68');window(407,244,49,28,t.night);
    table(426,327,64);books(426,304,7);kettle(a,410,304);
    rug(312,344,100,61);
    pot(a,268,320,1);pot(a,465,418);
    crate(405,426,'MAP');
    r(337,423,57,37,oak);box(340,425,51,29,'#da9358',walnut,gold);sign(366,434,'OUT');
    // Orange patio with patterned tile and a gap in the garden wall.
    r(497,237,227,217,'#a4bd63');r(497,238,227,34,t.night?'#5c5275':'#80c9c6');
    for(let i=0;i<9;i++)e(507+26*i,270,17,15,i%2?'#5c9b5e':'#78ad5a');
    r(497,278,227,9,oak);r(497,277,227,3,honey);r(497,277,227,1,cream);
    for(let i=0;i<14;i++)for(let j=0;j<10;j++){
      const x=498+16*i,y=291+16*j;
      if(i<5||j>6||j===0){
        box(x,y,16,16,(i+j)%2?'#d77959':'#ce8a66','#a46555',cream);
        r(x+7,y+3,2,10,'#a35049');r(x+3,y+7,10,2,'#a35049');
      }
    }
    for(let j=0;j<125;j++){
      const x=581+noise(4,j)%133,y=307+noise(6,j)%95;
      r(x,y,2,2,j%3?'#8eae54':'#c4cc6a');
    }
    if(globalThis.FarmMaterials?.prop('tree',666,364,{block:'branch',w:84,h:101,material:'orange'})!==false)orangeTree(a,666,364);
    else{citrus(a,657,363);citrus(a,675,358);}
    a.flowers(605,392,7);a.flowers(680,378,5);pot(a,537,333);pot(a,553,325,1);
    if(globalThis.FarmMaterials?.prop('bench',564,437,{block:'bench',target:'bench',w:79,h:28,label:'Garden bench'})!==false){
      box(525,409,79,21,wood,walnut,gold);r(529,417,70,2,honey);r(533,430,6,6,oak);r(592,430,6,6,oak);
    }
    for(const [x,y] of [[122,105],[359,63],[610,115],[198,347],[425,331]]){
      f([[x-19,y],[x+4,y],[x+68,y+37],[x+32,y+37]],t.night?'#b3caff33':'#fff7b235');
    }
  }
  function low(a,t){
    const {r,e,box,f,line,sign}=a;
    r(0,0,622,360,'#613948');
    for(let j=0;j<9;j++){
      const y=53+j*33;
      r(0,y,622,32,j%2?'#d38455':'#dd9258');r(0,y,622,3,'#f3aa62');
      for(let i=0;i<48;i++){
        const x=noise(j,i)%622;
        r(x,y+5+noise(i,j)%24,10+noise(2*i,j)%24,1,i%2?'#ea9c5a':'#c2724d');
      }
      r(166+(j%3)*184,y,2,33,walnut);
    }
    // The underside of the table, with four turned feet.
    r(0,0,622,45,'#824749');r(0,32,622,23,walnut);r(0,35,622,5,wood);
    for(let i=0;i<15;i++)r(i*46,0,4,32,'#60323c');
    f([[252,51],[289,51],[438,328],[302,329]],'#fff6aa55');
    f([[440,51],[471,51],[597,234],[535,234]],'#fff3b552');
    for(const [x,y] of [[45,105],[579,105],[138,276],[489,276]]){
      e(x,y+1,30,6,'#5e304764');box(x-18,y-132,37,132,oak,ink,honey);r(x-12,y-120,9,112,wood);
      for(let j=0;j<3;j++){e(x,y-5-j*9,22,8,walnut);e(x,y-7-j*9,21,7,wood);r(x-17,y-9-j*9,23,3,honey);}
      e(x,y-28,23,7,walnut);e(x,y-30,22,7,oak);r(x-16,y-34,29,3,honey);
      r(x-15,y-59,7,22,teal);r(x-14,y-55,4,7,sky);
    }
    // A loose ribbon. It is a path, not a fence.
    const path=[[42,98],[75,176],[156,135],[294,203],[461,142],[520,147],[584,104]];
    for(const [w,col] of [[12,walnut],[10,'#b34e57'],[4,'#ff956b']])
      for(let i=1;i<path.length;i++)line(...path[i-1],...path[i],col,w);
    // An orange wedge in the long evening light.
    e(136,110,52,9,'#89434877');
    e(136,80,49,36,walnut);e(136,78,48,35,'#dd6336');e(136,75,46,33,cream);
    for(let j=0;j<8;j++){
      const pts=[[136,75]];
      for(let i=0;i<6;i++){
        const arg=(j+i*.17)*Math.PI/4;
        pts.push([136+Math.round(42*Math.sin(arg)),75+Math.round(29*Math.cos(arg))]);
      }
      f(pts,j%2?'#f89032':'#f9aa3c');
    }
    e(136,75,6,6,cream);
    for(const [x,y] of [[113,80],[145,57],[151,91]])e(x,y,3,2,cream);
    // A shoelace running out of the picture, through a paper tunnel.
    for(let j=0;j<4;j++){
      const x=45+j*122;
      r(x,303+j%2*12,74,6,cream);r(x,309+j%2*12,74,3,'#a35549');
    }
    box(253,51,117,75,'#ce7e54',walnut,honey);box(263,65,96,61,'#693d48',walnut);
    e(311,118,44,45,'#452e43');r(263,124,96,40,'#cc8554');
    f([[248,47],[367,47],[395,76],[229,76]],cream);
    r(256,61,104,6,teal);r(290,45,39,27,'#f2be6888');
    for(let j=0;j<10;j++)r(272+j*8,90+noise(j,3)%25,1,1,gold);
    // A polished spoon as big as a looking-glass.
    e(475,92,42,34,walnut);e(475,92,40,32,'#99c0cb');e(475,93,34,28,'#577998');
    e(475,94,29,22,'#81a9bf');e(464,82,11,5,'#e5ede3');
    r(446,101,20,2,'#c7dee3');r(453,106,9,2,cream);r(482,77,7,1,cream);
    f([[501,110],[509,101],[592,148],[578,166]],'#628ead');
    line(506,104,589,151,cream,2);
    // A cardboard arch with the other side looking out.
    box(236,227,149,56,'#e4b578',oak,gold);r(244,235,132,44,walnut);
    for(let j=0;j<60;j++)r(249+noise(j,92)%127,240+noise(j,64)%35,1,1,'#f8bd8170');
    for(const x of [241,359]){r(x,228,20,57,wood);r(x,228,20,4,honey);}
    r(269,210,88,21,oak);r(273,212,80,15,honey);sign(313,214,'MAP');
    r(299,228,22,17,'#f9bf6780');r(300,244,20,1,gold);
    for(let j=0;j<7;j++){
      const x=268+12*j;
      r(x,255+noise(8,j)%9,4,4,[cream,gold,sky][j%3]);
    }
    for(const x of [277,323]){
      r(x,325,18,4,cream);r(x+4,329,10,4,cream);r(x+7,333,4,4,cream);
    }
    box(36,230,52,32,teal,walnut,sky);
    for(let j=0;j<5;j++)r(40+9*j,231,2,28,'#ffffff30');
    e(61,230,26,12,walnut);e(61,228,25,11,'#568e82');e(61,227,21,8,sky);
    box(47,239,26,19,cream,walnut,gold);textMark(a,51,249);
    // Four little pictures sewn into the other end of the ribbon.
    line(579,105,603,171,walnut,13);line(579,105,603,171,red,10);
    line(603,171,551,250,walnut,13);line(603,171,551,250,teal,10);
    for(let j=0;j<4;j++){
      const x=519+20*j,y=231+7*wave(j*2.4,1);
      box(x,y,23,31,teal,walnut,sky);r(x+3,y+4,17,23,cream);
      for(let v=0;v<5;v++)r(x+3+v*4,y+28,2,1,cream);
      const icon=[2,0,3,1][j];
      a.d.save();a.d.translate(x+11,y+15);a.d.scale(.6,.6);tokens(a,icon,0,0);a.d.restore();
    }
    for(let j=0;j<16;j++){
      const x=noise(j,71)%608,y=150+noise(j,72)%171;
      e(x,y+2,3,1,'#77374775');e(x,y,3,2,'#da7537');r(x-1,y-1,3,1,gold);
    }
  }
  function textMark({r},x,y){
    r(x,y,16,1,oak);r(x+2,y+4,13,1,oak);r(x+4,y-5,9,2,red);
  }
  function plan(places,s,t,photograph=false){
    const floor=document.createElement('canvas');floor.width=736;floor.height=478;
    const a=FarmPlacesArt.kit(floor);house(a,t);
    for(const [i,[x,y]] of places.entries()){
      if(s.rooms?.[i])furniture(a,x,y,i);else shade(a,x,y,i,0);
    }
    const image=document.createElement('canvas');image.width=300;image.height=194;
    const d=image.getContext('2d');d.imageSmoothingEnabled=true;
    d.drawImage(floor,0,0,300,194);
    return (q,n)=>{
      const {r,e,box,d}=q;d.drawImage(image,0,0);
      if(photograph){
        r(0,0,300,194,'#ffc67c30');
        for(let j=0;j<10;j++)r(9+j,7,1,179,'#ffdd8312');
        for(const [x,y] of [[202,60],[112,150],[227,156],[83,55]])e(x+wave(.15*n+y,5),y,1,1,cream);
      }else{
        const points=[...places,[366,151],[666,360]];
        for(const [i,[x,y]] of points.entries()){
          const u=Math.round(x*300/736),v=Math.round(y*194/478)-9+wave(n*.17+i);
          e(u,v,10,10,ink);e(u,v,8,8,s.sent?.[i]?leaf:s.rooms?.[i]?teal:red);
          q.text(u,v-5,i<4?String(i+1):i===4?'L':'O',cream,2);
        }
      }
    };
  }
  function make(isLow,t,places,state){
    const floor=document.createElement('canvas');floor.width=isLow?622:736;floor.height=isLow?360:478;
    const a=FarmPlacesArt.kit(floor);
    if(isLow)low(a,t);else house(a,t);
    return function paint(d,p,clock,now,sprites){
      d.drawImage(floor,0,0);
      const n=Math.floor(clock*8),{rect:r,ellipse:e}=p;
      if(!isLow){
        const brush=FarmPlacesArt.kit(d.canvas),s=state();
        for(const [i,[x,y]] of places.entries()){
          if(s.rooms?.[i])sprites.push({y,draw:()=>{
            furniture(brush,x,y,i);
            if(s.sent?.[i])label(brush,x+9,y-13,i,n);
          }});
          else shade(brush,x,y,i,n);
        }
        for(let j=0;j<8;j++)e(248+j*19,115+wave(n*.2+j*2,3),1,1,'#fff8d090');
        for(let j=0;j<5;j++)r(169+j*7,271+n%20,2,1,'#caffef');
        r(637+wave(n*.27,4),333,3,2,'#ffc954');
        for(let j=0;j<3;j++)e(410+wave(n*.28+j,2),282-(n+j*3)%13,2,2,'#fffade77');
        e(366,148,10,6,'#ffde7ab0');e(366,148+wave(n*.19),6,3,'#fff8b1');
        for(const [x,y] of [[190,58],[426,312],[605,163],[414,411]])r(x+wave(n*.2,4),y-12-wave(n*.25,3),2,2,'#fff6af');
      }else{
        const s=state();
        for(let i=0;i<48;i++){
          const x=noise(i,19)%600+10,y=43+(noise(i,5)+n)%286;
          if(i%5===0)e(x,y,2,2,'#fffbd02a');r(x+wave(i+n*.15),y,1,2,'#ffe7a2');
        }
        const lights=[[136,61],[472,85],[61,222],[556,223]];
        lights.forEach(([x,y],i)=>{
          const mark=s.senses?.[i];
          e(x,y-6,mark?8:5,mark?5:3,mark?'#fff4bd91':'#fff6b340');
          r(x-3,y-7+wave(n*.15),6,2,gold);r(x-1,y-9+wave(n*.15),2,6,cream);
        });
        if(s.lowBook){
          const dx=wave(n*.18,12);
          e(311+dx,108-wave(n*.25,4),6,5,cream);r(309+dx,106-wave(n*.25,4),4,4,gold);
        }
      }
      if(now.night)sprites.push({y:floor.height+2,draw:()=>r(0,0,floor.width,floor.height,'#221b502b')});
    };
  }
  function footprint(a,n,target,held,k,hit){
    const {r,e,plank,box,line}=a;
    r(0,0,158,102,walnut);plank(3,3,152,96);
    for(let j=0;j<7;j++)for(let i=0;i<9;i++){
      const x=7+12*i,y=9+12*j;
      r(x,y,11,11,'#44223628');r(x+5,y+5,1,1,'#fda976');
    }
    for(const [i,j] of target){
      const x=12+i*12,y=14+j*12;e(x,y,5,4,cream);e(x,y,4,3,oak);e(x,y,3,2,gold);
    }
    for(const [j,[u,v]] of held.entries()){
      const [a1,b1]=held[(j+1)%held.length];
      line(11+u*12,13+v*12,11+a1*12,13+b1*12,'#442c4899',2);
    }
    for(const [i,j] of held){
      const x=12+i*12,y=14+j*12,yes=target.some(([u,v])=>i===u&&j===v);
      box(x-4,y-4,9,9,yes?'#438568':[teal,red,lavender,honey][k],ink,cream);
      if(yes){r(x-2,y,2,1,cream);line(x-1,y+1,x+2,y-2,cream);}
      else r(x-1,y-1,3,3,cream);
    }
    box(120,12,32,77,oak,walnut,gold);
    for(let i=0;i<held.length;i++){
      const y=23+i*14;
      e(136,y,5,5,ink);e(136,y,4,4,i<hit?'#78ba6c':'#613444');r(135,y-2,2,2,i<hit?cream:wood);
    }
  }
  function tokens(a,k,x,y){
    const {r,e,line,box}=a;
    if(k===0)kettle(a,x,y+3);
    if(k===1){
      box(x-11,y-11,22,22,ink);a.books(x-9,y+9,5);r(x-11,y-3,22,1,gold);
    }
    if(k===2)bear(a,x,y+9);
    if(k===3){
      box(x-12,y-8,24,17,gold,oak,cream);line(x-9,y-6,x+10,y+6,red,2);line(x+10,y-6,x-9,y+6,red,2);
    }
    if(k===4)citrus(a,x,y);
    if(k===5){e(x,y,10,9,teal);e(x,y,7,6,sky);r(x-5,y-3,4,2,cream);}
  }
  function detail(a,n,k,phase=0){
    const {r,e,f,box,plank,books,window,crate,line}=a;
    plank(0,0,158,95);
    if(k<4){
      r(0,0,158,30,'#d69a6f');r(0,30,158,3,oak);window(11,2,34,22);
      r(106,2,38,20,'#ae7458');r(108,4,34,16,cream);
      furniture(a,73,81,k);
      if(phase){
        crate(107,60,'TX');tokens(a,k,124,50);label(a,132,73,k,n);
      }else{
        r(120,40,16,18,cream);label(a,128,50,k,n);
        for(let j=0;j<4;j++)r(107+j*4,72+wave(j+n*.16,2),1,1,gold);
      }
    }else if(k===4){
      box(20,7,118,78,walnut,ink,honey);box(24,10,110,66,'#213b49',ink,teal);
      for(let i=0;i<5;i++){
        r(33,19+i*10,8,5,'#e7ba6c');r(34,17+i*10,3,2,gold);
        r(46,20+i*10,noise(i,k)%24+12,2,'#90c5a9');r(47,23+i*10,12,1,teal);
        if(i!==2||phase)a.text(104,19+i*10,String(2015+i),i===2?gold:cream);
      }
      if(n%10<6)r(83,39,3,5,cream);
    }else if(k===5){
      crate(11,39,'BOOK');box(49,11,91,68,'#ca7d47',oak,gold);r(84,11,20,68,'#f9c067');
      box(60,24,61,38,cream,walnut);
      for(let j=0;j<6;j++)r(65,28+j*5,noise(j,k)%28+15,1,'#96563f');
      if(phase)a.text(103,49,'2017',red);
      const edge=phase?90:118;
      f([[edge,48],[123,40],[135,58],[106,64]],'#dc7e50');
      r(edge,47,14,2,gold);
    }else if(k===6){
      r(0,0,158,55,'#78c8bf');e(31,17,11,11,cream);r(0,55,158,40,'#78a865');
      orangeTree(a,102,94);
      for(let j=0;j<7;j++)r(17+j*6,57+wave(j+n*.11,5),3,2,leaf);
      if(phase)citrus(a,57,72);
    }else{
      for(let i=0;i<11;i++)r(i*17,0,2,96,oak);
      const palette=[teal,red,lavender,honey];
      for(let j=0;j<4;j++){box(7+j*37,9,33,72,palette[j],ink,gold);r(11+j*37,13,25,64,cream);tokens(a,j,23+j*37,48);}
      for(let j=0;j<4;j++)e(23+j*37,16+wave(n*.2+j),1,1,oak);
    }
  }
  function senses(a,n,i,choice=-1,count=0){
    const {r,e,f,line,box}=a;
    r(0,0,158,95,'#4a3552');r(0,54,158,41,'#6d3e53');
    if(i===0){
      e(79,44,47,39,'#a75949');e(79,44,44,37,cream);
      for(let k=0;k<6;k++){
        const x=79+Math.round(26*Math.sin(k*Math.PI/3)),y=44-Math.round(21*Math.cos(k*Math.PI/3));
        e(x,y,14,12,k===choice?'#cc4f42':'#f69438');e(x-1,y-2,11,8,k===choice?'#f06d40':'#ffb848');
        if(k===count||k===choice)e(x-3,y-4,3,2,cream);
      }
    }else if(i===1){
      e(79,44,54,39,'#b1d6da');e(79,42,49,35,'#5896a7');e(79,43,44,31,'#84c3c3');
      e(57,24,13,6,'#ffffdd8a');
      const x=79+wave(n*.08,8),s=choice===1?-1:1;
      e(x,43,22,20,'#f0a87b');e(x,43+s*3,20,17,'#ffd098');
      for(const v of [-1,1]){
        r(x+v*8-2,42-s*4,4,n%20<2?1:4,ink);e(x+v*14,44+s*3,4,2,'#ee917c');
        e(x+v*15,43-s*15,8,8,ink);
      }
      e(x,42+s*9,4,choice===2?5:2,oak);
      if(choice===0)r(x-6,51,11,2,cream);
    }else{
      const c=[gold,sky,'#e8908f',cream];
      for(let j=0;j<4;j++){
        const x=22+j*38,y=j===choice?43:51;
        box(x-16,y-22,31,42,c[j],ink,cream);
        r(x-12,y-14,22,1,oak);r(x-12,y+11,22,1,oak);
        tokens(a,j,x,y);
        if(j===choice){
          for(let k=0;k<4;k++)e(x+wave(n*.22+k,9),y-28-(n+3*k)%12,1,1,gold);
        }
      }
      for(let j=0;j<count;j++)e(34+15*j,85,3,2,gold);
    }
  }
  function boxes(a,n,packed,turned){
    const {r,e,box,plank,crate}=a;
    plank(0,0,158,95);
    for(let i=0;i<4;i++){
      const x=8+i*37;
      box(x,16,32,57,ink,oak,gold);
      box(x+2,19,28,51,[teal,red,lavender,wood][i],walnut,cream);
      if(turned||packed?.[i]){
        r(x+5,23,22,43,cream);tokens(a,i,x+16,43);
        if(packed?.[i])label(a,x+18,67,i,n);
      }else{r(x+11,23,11,39,'#ffffff30');e(x+16,43,6,6,gold);}
    }
  }
  return {front,label,make,furniture,shade,footprint,tokens,detail,senses,boxes,plan};
})();
