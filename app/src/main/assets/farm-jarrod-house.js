/* The red front door and carport door open at opposite ends of the house.
   The north end of the downstairs plan extends beyond the upper storey. */
'use strict';
window.FarmJarrodHouse=(()=>{
  const ink='#402638',shade='#6c3d38',wood='#a55836',oak='#cb7e46',sun='#ffc16a',
    milk='#fff1c5',red='#bc3c3e',rust='#913141',orange='#ec7039',aqua='#86d7bf',
    pine='#21555a',teal='#43817b',mint='#bfd690',gold='#ffce54',night='#28223b';
  function hen(a,x,y,face=1){
    const {e,r}=a;
    const dot=(u,v,w,h,c)=>r(x+(face>0?u:1-u-w),y+v,w,h,c);
    dot(-5,-4,3,4,ink);dot(-6,-5,2,3,ink);dot(-5,-4,1,2,teal);
    e(x,y,5,3,ink);e(x,y,4,2,milk);
    dot(1,-6,4,7,ink);dot(1,-5,3,6,milk);dot(3,-4,1,1,ink);
    dot(5,-4,2,2,orange);dot(2,-7,3,2,red);dot(3,-8,1,1,red);
    dot(4,-2,1,2,red);dot(-3,-1,4,2,oak);dot(-2,0,2,2,wood);
    dot(-2,3,1,2,orange);dot(1,3,1,2,orange);
  }
  function glass(a,x,t){
    const {r,e,f}=a;
    a.window(x,12,34,32,t.night);
    for(const left of [true,false]){
      const u=left?x:x+26,c=left?1:-1;
      f([[u-1,11],[u+9,11],[u+4,29],[u+6,43],[u-1,43]],rust);
      r(u+1,13,2,27,red);r(u,28,6,2,gold);r(u+3,15,1,12,'#fa7771');
      if(!t.night)f([[u,55],[u+4,55],[u+16*c+9,87],[u+16*c,87]],'#fff1a137');
    }
    r(x-3,9,40,2,ink);e(x-3,10,2,2,oak);e(x+37,10,2,2,oak);
  }
  // Both floors share the stairwell. The first flight runs towards the
  // street. A half landing wraps around the newel into the return flight.
  function stair(a,up){
    const {r,box,e,block}=a;
    box(218,188,83,111,shade,ink,sun);
    box(224,262,70,30,oak,shade,sun);
    for(let y=265;y<291;y+=5)r(225,y,68,1,wood);
    for(const x of [225,264]){
      for(let i=0;i<7;i++){
        const y=190+i*10,first=x===264;
        const color=up===first?wood:oak;
        r(x,y,30,10,shade);r(x,y+(first?3:0),30,7,color);
        r(x,y+(first?3:6),30,1,first===up?oak:sun);
        r(x+5,y,20,10,first===up?'#773549':rust);
        r(x+5,y+(first?3:6),20,1,'#db7862');
        for(const u of [x+6,x+23])r(u,y,1,10,'#efaf6b');
      }
    }
    for(const [x,h] of [[218,111],[255,74],[294,111]]){
      block('stair rail',x,188,7,h);
      box(x,186,7,h+2,wood,ink,sun);r(x+2,188,2,h-2,sun);
      for(const y of [186,184+h]){
        e(x+3,y+1,5,4,ink);e(x+3,y,4,3,oak);r(x+1,y-2,4,2,sun);
      }
    }
    const shut=up?262:225;
    block('stair guard',shut,186,32,10);
    box(shut,185,32,10,oak,ink,sun);
    // No path around the balustrade or through the end of the landing.
    block('half landing',218,292,83,15);
    box(218,292,83,7,wood,ink,sun);
    if(up){
      r(225,218,69,73,'#26163070');
      block('lower flight',225,216,69,76);
      block('well',262,195,32,22);
    }
  }
  // Low walls reveal the floor plan. Each opening has a sill, an open
  // door leaf and a continuous walkable strip through the partition.
  function wall(a,x,y,w,h){
    a.block('partition',x,y,w,h);
    a.box(x,y,w,h,wood,ink,sun);
    if(w<h){
      a.r(x+2,y+2,2,h-4,oak);
      for(const v of [y,y+h-5])a.box(x-1,v,w+2,5,oak,ink,sun);
    }else a.r(x+1,y+3,w-2,2,oak);
  }
  function door(a,x,y,across){
    const {box,r}=a;
    if(across){
      box(x,y,36,8,oak,shade,sun);
      box(x-1,y-22,5,27,wood,ink,sun);r(x+3,y-19,2,3,gold);
      a.block('door',x-1,y-22,5,27);
    }else{
      box(x,y,8,38,oak,shade,sun);
      box(x+3,y-1,23,5,wood,ink,sun);r(x+22,y+3,2,2,gold);
      a.block('door',x+3,y-1,23,5);
    }
  }
  function computer(a,x,y,studio){
    const {r,e,line,box}=a;
    e(x,y,48,6,'#3e192745');
    for(const u of [x-42,x+22]){
      box(u,y-24,20,25,wood,ink,oak);
      for(let n=0;n<2;n++){
        box(u+2,y-18+n*8,16,8,oak,shade,sun);
        r(u+8,y-15+n*8,5,2,ink);
      }
    }
    box(x-44,y-31,88,14,oak,ink,sun);r(x-43,y-20,86,3,shade);r(x-42,y-20,84,1,sun);
    const shell=studio?'#4e4e66':'#d7bc90',w=studio?46:32;
    box(x-9,y-31,18,5,shell);box(x-4,y-40,8,11,shell);
    box(x-w/2,y-55,w,25,shell,night,studio?'#8394a1':milk);
    box(x-w/2+3,y-52,w-6,17,'#163d48',night);
    for(let n=0;n<4;n++){
      r(x-w/2+5,y-50+n*4,w-10,2,'#1d5762');
      for(let j=0;j<5;j++)r(x-w/2+5+j*(studio?7:4)+(n+j)%3,y-50+n*4,2+(n*j)%3,2,[aqua,gold,'#f38173',mint][n]);
    }
    r(x+w/2-6,y-33,2,1,aqua);
    box(x-17,y-26,32,6,milk,shade);
    for(let j=0;j<9;j++)r(x-15+j*3,y-24,2,j%3?2:1,studio?ink:'#97816e');
    e(x+21,y-23,3,2,milk);line(x+21,y-25,x+12,y-30,shade);
    for(const u of [x-38,x+27]){
      if(!studio&&u>x){
        box(u-3,y-52,14,26,shell,shade,milk);
        r(u,y-47,8,2,ink);r(u,y-42,8,1,ink);r(u,y-33,2,2,teal);continue;
      }
      box(u,y-45,11,18,'#464052',night,'#8e8279');
      e(u+5,y-41,2,2,ink);e(u+5,y-34,4,4,night);e(u+5,y-34,2,2,studio?gold:aqua);
    }
    if(!studio){
      e(x,y+18,12,4,'#401e3040');
      line(x,y+14,x,y+18,night,2);line(x-8,y+20,x+9,y+17,ink,2);
      box(x-11,y+4,22,10,teal,night,aqua);box(x-10,y-4,20,13,pine,ink,teal);
      r(x-8,y-2,16,2,teal);
    }
  }
  // Keep the painted elements and their walking footprints together when
  // moving an existing fixture between floors.
  function offset(a,x,y,draw){
    a.d.save();a.d.translate(x,y);
    draw({...a,block:(key,u,v,w,h)=>a.block(key,u+x,v+y,w,h),
      look:(key,label,u,v,l,t,w,h)=>a.look(key,label,u+x,v+y,l+x,t+y,w,h),
      seat:(u,v,face)=>a.seat(u+x,v+y,face)});
    a.d.restore();
  }
  function television(a){
    const {box,r,e}=a;
    for(const u of [118,196]){
      box(u,48,17,27,wood,ink,sun);
      box(u+2,51,13,21,night,shade);e(u+8,56,3,3,teal);e(u+8,65,5,5,'#44405d');e(u+8,65,2,2,night);
    }
    box(134,53,63,23,oak,ink,sun);box(137,59,57,14,shade,ink);
    box(155,61,23,9,night);r(159,64,11,1,teal);r(174,66,2,1,gold);
    for(let n=0;n<3;n++)r(139,61+n*4,13,3,[rust,pine,sun][n]);
    box(139,14,54,44,'#554759',night,'#7c7884');
    box(142,17,48,32,night,ink);
    r(144,51,29,3,'#343046');r(178,51,5,3,night);r(185,51,3,3,gold);
    a.block('tv',118,54,95,22);
    a.look('tv','The television',166,87,118,14,95,62);
  }
  function living(a,t){
    const {r,box,e,line}=a;
    a.plank(10,55,498,122,['#3c2225','#68402f','#85513b']);
    for(const x of [35,169,283])glass(a,x,t);
    offset(a,277,0,television);
    // One couch faces the room, the return faces the coffee table.
    const linen='#fff9e2',seam='#bd9e84',edge='#ead9bd';
    e(150,154,62,5,'#240f1e6e');e(64,139,23,5,'#240f1e6e');
    box(40,52,42,89,seam,ink,linen);box(89,115,118,40,seam,ink,linen);
    for(let i=0;i<3;i++){
      box(48,58+i*25,31,24,linen,seam);box(48,59+i*25,11,22,edge,seam,linen);
      box(97+i*34,116,34,30,linen,seam);box(98+i*34,134,32,13,edge,seam,linen);
    }
    for(const v of [52,131])box(40,v,42,9,edge,ink,linen);
    for(const u of [89,197])box(u,116,10,31,edge,ink,linen);
    box(62,63,14,14,teal,pine,aqua);box(177,121,14,12,rust,ink,'#ed9b79');
    r(179,126,10,2,milk);
    a.block('sofa',40,54,42,87);a.block('sofa',89,115,118,40);
    a.table(146,101,66);
    box(122,74,21,11,milk,shade);r(124,76,16,2,shade);
    for(let i=0;i<2;i++)r(124,80+2*i,14,1,oak);
    box(152,75,15,6,night,ink);r(154,77,2,2,red);r(160,77,5,1,aqua);
    a.block('coffee table',113,71,66,30);
    a.look('sofa','The remote',155,108,109,69,74,35);
    a.stamp('sunflowers',235,84);a.block('flowers',224,74,22,10);
    // Three oak steps descend east to the brown door between the cars.
    r(481,99,37,53,ink);
    for(let i=0;i<3;i++){
      box(480+9*i,101,10,49,[oak,wood,shade][i],ink);
      r(481+9*i,103,2,45,[sun,oak,wood][i]);
    }
    for(const y of [98,147]){
      box(476,y,33,5,wood,ink,sun);e(477,y,4,4,ink);e(477,y-1,3,3,oak);
      a.block('side rail',475,y,34,5);
    }
    box(507,98,11,54,'#724435',ink,sun);r(510,101,4,41,wood);
    r(508,137,3,3,gold);
    line(465,113,475,108,'#cca368');line(465,139,475,134,'#cca368');
    wall(a,10,177,232,10);wall(a,324,177,184,10);
  }
  function foyer(a,t){
    const {r,e,box,block}=a;
    // The front door opens north. Its runner bends east under the wall
    // between the hall and living room, right to the foot of the stairs.
    wall(a,156,134,99,10);wall(a,302,134,9,173);
    box(176,150,36,124,oak,shade,sun);r(179,153,30,118,rust);
    box(176,150,122,29,oak,shade,sun);
    r(179,153,116,23,rust);r(179,172,30,9,rust);
    function diamond(x,y){
      a.f([[x,y-6],[x+6,y],[x,y+6],[x-6,y]],sun);r(x-1,y-1,2,2,milk);
    }
    for(let x=194;x<291;x+=21)diamond(x,164);
    for(let y=185;y<269;y+=21)diamond(194,y);
    for(const x of [170,208]){
      for(const y of [267,276]){
        e(x,y,4,5,shade);e(x,y-1,3,4,x===170?teal:red);
        e(x,y-2,2,2,ink);r(x-2,y+1,4,1,milk);
      }
    }
    box(167,299,53,13,red,ink,'#f18b60');box(172,301,43,8,rust,ink,sun);
    r(208,303,3,3,sun);
    box(174,282,39,17,'#715040',shade,oak);
    for(let x=178;x<210;x+=3)r(x,285,1,11,wood);
    wall(a,10,116,153,10);wall(a,155,126,8,108);wall(a,155,272,8,35);
    box(155,234,8,38,oak,shade,sun);
    box(130,231,30,5,wood,ink,sun);r(132,235,3,2,gold);
    block('office door',130,231,30,5);
    a.rug(111,198,34,27,[pine,teal,aqua]);
    // The family computer is still opposite the street window. The
    // workbench, amp, school papers and flight case share this room.
    computer(a,107,173,false);computer(a,58,248,true);
    block('office desk',63,126,88,48);block('office chair',96,174,22,19);
    a.look('computer','Computer',87,185,64,118,87,75);
    block('studio desk',14,217,88,32);
    a.look('tracker','Drum & bass setup',113,220,14,194,88,55);
    // Front cutaway. The curtains hang from a rod above the sash,
    // with the street beyond the treetops and a deep sill below.
    box(10,301,145,8,wood,shade,sun);
    box(53,260,54,46,'#e0bb78',shade,sun);
    box(60,267,40,31,t.night?'#293e61':'#76c6df',shade,milk);
    r(62,287,36,9,t.night?'#334637':'#84a155');
    r(62,291,36,3,t.night?'#474756':'#867979');
    for(const x of [65,89,96]){
      r(x,280,2,10,shade);e(x+1,279,4,6,t.night?'#19363b':'#466941');
    }
    r(61,282,38,2,milk);r(79,268,2,30,milk);
    for(const x of [57,95]){
      r(x,265,8,32,rust);r(x+2,266,2,30,red);r(x,285,8,2,sun);
    }
    r(55,263,50,2,ink);e(55,264,2,2,oak);e(105,264,2,2,oak);
    box(57,297,46,6,milk,shade,sun);
    block('front wall',10,301,145,8);block('street window',53,260,54,47);
    practice(a);
  }
  function practice(a){
    const {r,e,line,box,d}=a;
    d.save();d.translate(-57,94);
    // The amp, a loose patch lead and a six-string on its own stand.
    box(71,49,49,33,'#54404a',ink,'#dfaca2');
    box(75,57,41,21,'#8c7465',night);
    for(let n=0;n<5;n++)r(76,59+4*n,39,1,'#655457');
    for(let u=77;u<117;u+=6){r(u,52,3,2,gold);r(u,58,1,19,'#635452');}
    line(89,78,108,89,night);line(108,89,126,88,night);line(126,88,114,54,night);
    e(83,83,12,3,'#32163455');
    line(75,81,93,81,night,2);
    for(let n=0;n<2;n++){
      const c=n?orange:ink;
      e(82,73,10-n,9-n,c);e(83,62,7-n,6-n,c);r(77+n,60,11-2*n,12,c);
    }
    e(85,68,5,8,milk);r(80,64,7,3,ink);r(81,70,6,2,ink);
    line(81,68,88,29,ink,5);line(82,68,89,29,oak,3);
    box(87,20,7,12,oak,ink,sun);
    for(let i=0;i<3;i++){
      r(85,21+i*4,2,2,sun);r(94,21+i*4,2,2,sun);
      line(82+i,74,89+i,23,i===1?milk:shade);
    }
    r(79,74,8,2,night);
    d.restore();
    a.block('amp',14,126,48,50);
    a.look('guitar','Play the guitar',38,186,13,113,49,70);
    d.save();d.translate(-70,60);
    // School folders with staggered tabs poking out of the milk crate.
    box(89,216,29,19,teal,ink,aqua);box(90,212,27,11,pine,ink);
    for(let j=0;j<3;j++){
      const x=91+j,y=206+5*j,c=[aqua,rust,sun][j];
      box(x,y-2,23,9,milk,ink);box(x+j*7,y-3,9,6,c,ink);
      box(x,y,23,7,c,ink);r(x+4,y+2,13,2,milk);r(x+5,y+3,7,1,shade);
    }
    for(let j=0;j<4;j++)r(92+j*6,226,4,6,pine);
    box(88,221,31,4,teal,ink,aqua);
    d.restore();
    a.block('tapes',19,274,29,21);
    a.look('tapes','The case files',32,263,18,265,32,32);
    box(109,272,40,26,night,ink,'#969ea0');
    for(const u of [112,141]){r(u,272,4,26,'#7f858f');r(u,277,4,4,milk);}
    box(118,283,20,7,pine,teal);r(121,286,14,3,night);
    box(115,264,24,14,milk,shade);for(let y=268;y<277;y+=3)r(118,y,16-y%5,1,wood);
    a.block('case',109,272,40,26);
    a.look('case','The band’s flight case',127,258,108,263,42,36);
  }
  function westHall(a){
    const {r,e,box,line,block}=a;
    a.rug(23,197,174,23,[shade,rust,sun]);
    wall(a,10,230,26,10);wall(a,72,230,70,10);wall(a,178,230,43,10);
    wall(a,104,240,8,104);wall(a,213,240,8,122);wall(a,155,344,58,18);
    for(const x of [36,142]){
      box(x,230,36,10,oak,shade,sun);
      box(x,237,5,22,wood,ink,sun);r(x+4,254,2,3,gold);
      block('door',x,237,5,22);
    }
    // Open washer and dryer, folded towels and a woven hamper.
    for(const x of [17,57]){
      box(x,293,38,42,'#e8dfc5',ink,milk);
      box(x+2,288,34,11,'#b6c9c7',ink,milk);
      for(const dx of [6,13,28])e(x+dx,294,2,2,teal);
      e(x+18,316,14,14,shade);e(x+18,316,12,12,milk);e(x+18,316,10,10,pine);
      e(x+18,318,8,6,x===17?teal:'#867b88');line(x+11,314,x+16,309,milk);
    }
    box(75,256,22,24,oak,shade,sun);
    for(let y=262;y<280;y+=4)r(76,y,20,1,shade);
    for(let x=78;x<97;x+=5)r(x,258,1,21,sun);
    for(let i=0;i<3;i++)box(73+i%2,254-i*3,22,5,[teal,red,milk][i],shade);
    block('laundry',17,290,78,45);block('hamper',75,256,22,24);
    a.look('laundry','Washer and dryer',54,278,16,286,80,50);
    // Downstairs bathroom facing the same short passage.
    for(let y=241;y<339;y+=10)for(let x=113;x<210;x+=10)
      r(x,y,9,9,(x+y)%20===14?'#bfd8cf':'#8bb5aa');
    box(118,292,52,44,teal,pine,aqua);box(120,309,48,23,pine,ink,teal);
    r(143,311,2,19,teal);r(137,316,4,2,gold);r(148,316,4,2,gold);
    box(117,291,54,16,milk,ink);e(144,299,15,5,teal);e(144,299,12,4,aqua);
    r(142,286,4,12,shade);r(142,286,7,3,ink);
    box(179,294,25,13,milk,shade);e(191,318,12,15,shade);e(191,318,11,14,milk);e(191,318,8,10,aqua);
    a.rug(134,263,55,19,[pine,teal,milk]);
    block('bath fixtures',118,291,87,45);
    a.look('washroom','Washbasin',147,280,117,286,89,52);
  }
  function kitchen(a,t){
    const {r,e,box,line,stamp}=a;
    for(let y=7;y<348;y+=10)for(let x=y<177?221:311;x<506;x+=10)
      r(x,y,9,9,(x+y)%20===8?'#e0ae74':'#f4d39b');
    glass(a,470,t);
    for(const x of [325,470]){
      box(x,47,38,33,wood,ink,sun);
      box(x+3,58,32,19,oak,shade,sun);r(x+17,61,5,3,ink);
      box(x,41,38,14,'#a1b89d',ink,milk);hen(a,x+17,43);
    }
    a.d.save();a.d.translate(100,0);
    for(let y=8;y<53;y+=6)for(let x=254;x<365;x+=7)r(x,y,6,5,y===38?aqua:milk);
    for(let x=266;x<360;x+=22){
      e(x,22,11,11,shade);e(x,22,10,10,teal);e(x,22,9,9,milk);
      hen(a,x,24,x<310?1:-1);
    }
    box(254,46,110,34,wood,ink,sun);
    for(let u=257;u<346;u+=22){
      box(u,54,21,23,oak,shade,sun);r(u+3,59,15,15,wood);r(u+9,56,4,2,ink);
    }
    box(253,41,111,14,'#a1b89d',ink,milk);
    box(281,43,25,9,teal,pine,aqua);r(291,37,3,11,ink);r(293,37,6,3,shade);r(295,38,4,1,milk);
    box(308,42,25,13,milk,shade);
    for(let i=0;i<4;i++)e(314+i%2*13,46+5*(i>>1),4,2,night);
    box(307,54,27,25,'#f3d39d',ink,milk);box(310,60,21,15,night,shade);
    r(312,64,17,2,red);r(311,60,19,8,milk);hen(a,320,64);
    box(336,33,28,50,'#c0dbc1',shade,milk);box(337,34,25,15,'#d5ead0',pine,milk);
    r(339,51,2,15,teal);hen(a,351,60,-1);r(354,69,6,6,red);r(356,70,2,3,milk);
    hen(a,268,44);e(268,49,4,1,red);
    // Gingham runner and little ceramic cruets, apart from the plate collection.
    a.rug(269,139,91,69,[pine,teal,aqua]);
    a.table(315,191,78);
    box(276,151,78,24,milk,shade,sun);
    for(let y=152;y<174;y+=4)for(let u=277;u<353;u+=4){
      if((u+y)%8===1)r(u,y,4,4,'#e9977a');
      if((u+y)%16===5)r(u,y,4,4,'#f4ceb2');
    }
    for(let u of [290,340]){
      e(u,163,10,6,teal);e(u,163,8,5,milk);e(u,163,5,3,'#f5c675');
    }
    hen(a,308,158);hen(a,322,158,-1);
    for(const u of [280,333]){box(u,183,17,14,oak,shade,sun);box(u,187,17,12,wood,ink,sun);}
    stamp('sunflowers',336,245);
    box(262,212,47,23,teal,pine,milk);box(265,215,41,17,milk,pine);
    hen(a,277,225);hen(a,295,225,-1);
    a.d.restore();
    a.block('kitchen',325,7,183,75);a.block('table',376,151,78,48);
    a.block('flowers',424,237,25,8);
    a.look('hens','The chicken collection',405,94,325,7,183,77);
    a.look('table','Chicken salt and pepper shakers',415,209,375,143,81,57);
    a.seat(347,135,'right');
    // A row of hens leading into the kitchen from the hall.
    box(245,119,63,38,pine,shade,milk);
    box(248,122,57,32,milk,teal);
    for(const x of [259,276,293])hen(a,x,138,x===293?-1:1);
    for(let x=250;x<304;x+=5)r(x,149,3,2,red);
    // Open china hutch, sunny breakfast nook and ceramic egg cups.
    box(458,257,42,78,teal,ink,milk);
    for(let y=261;y<327;y+=17){
      box(461,y,36,16,pine,ink,aqua);hen(a,470,y+9);hen(a,489,y+9,-1);
    }
    a.block('cabinet',458,257,42,78);
    a.table(371,313,69);
    box(348,277,46,23,milk,rust,sun);hen(a,381,287,-1);
    for(let i=0;i<3;i++){e(357+6*i,286,3,4,shade);e(357+6*i,285,2,3,'#f8d5a1');}
    a.block('breakfast',336,280,69,33);
    a.look('eggs','The egg cups',370,267,335,273,72,42);
  }
  function bed(a,x,y,quilt){
    const {box,r,e}=a;
    e(x+22,y+64,25,5,'#55204240');
    box(x,y-6,44,66,wood,ink,sun);box(x+2,y-3,40,62,oak,shade,sun);
    box(x+2,y+7,40,53,milk,ink,sun);box(x+7,y+4,30,13,'#f9dfac',shade,milk);
    box(x+1,y+17,42,39,quilt?rust:pine,ink,milk);
    for(let j=0;j<4;j++)for(let i=0;i<5;i++){
      const u=x+3+i*8,v=y+21+j*8;
      a.r(u,v,7,7,quilt?[red,'#e2836f',milk][(i+j)%3]:j%2?teal:'#3d6865');
      if(quilt)r(u+2,v+2,3,3,sun);
    }
    box(x,y+55,44,9,wood,shade,sun);
    for(const u of [x,x+39])box(u,y+52,5,15,oak,ink,sun);
  }
  function landing(a,t){
    glass(a,78,t);
    a.rug(32,119,117,53,['#433c59','#793e56','#d68655']);
    // A linen chest and the eaves leave an open landing to the left.
    a.box(34,50,72,32,wood,ink,sun);a.box(31,46,78,13,oak,ink,sun);
    for(const x of [39,93])a.r(x,48,4,31,shade);
    a.box(64,54,11,10,shade,ink,sun);a.r(68,58,3,4,ink);
    a.block('linen chest',32,55,77,27);
    a.stamp('sunflowers',145,81);a.block('flowers',134,71,22,10);
  }
  function bath(a){
    const {r,box,e,line}=a;
    for(let y=8;y<130;y+=8)for(let x=186;x<272;x+=8)
      r(x,y,7,7,y<54?'#d3e8cc':(x+y)%16===2?'#c0dcc7':'#87bbb1');
    box(186,49,88,6,teal,pine,aqua);
    // Tiled shower with a striped curtain, a mirrored sink and a toilet.
    box(188,13,31,65,teal,pine,milk);
    for(let x=191;x<216;x+=4)r(x,17,3,55,x%8===3?aqua:mint);
    box(188,71,31,10,milk,shade);r(191,73,25,2,aqua);
    box(222,14,27,29,oak,shade,sun);box(225,17,21,23,'#86c8da',pine,milk);
    line(228,28,236,20,milk);line(228,32,233,27,milk);
    box(221,54,29,20,wood,ink,sun);box(220,43,30,16,milk,shade);
    e(235,51,10,5,teal);e(235,51,8,4,aqua);r(234,42,3,8,shade);
    box(252,45,19,18,milk,shade);r(265,48,4,2,teal);
    e(261,67,9,11,shade);e(261,67,8,10,milk);e(261,67,6,7,aqua);
    a.rug(221,84,31,20,[pine,teal,aqua]);
    a.block('bath fixtures',186,54,86,27);
    a.look('bath','The striped shower curtain',236,94,188,11,83,69);
  }
  function danielle(a,t){
    const {r,box,line,d}=a;
    glass(a,327,t);
    bed(a,321,40,true);
    d.save();d.translate(17,-16);
    box(264,45,35,46,oak,ink,sun);box(266,47,31,33,shade);
    line(270,51,293,51,ink,2);
    for(const u of [272,284]){
      line(u+5,56,u+5,51,sun);line(u,61,u+5,56,sun);line(u+5,56,u+10,61,sun);
      r(u,61,11,1,sun);
    }
    box(265,80,33,10,wood,ink,sun);r(280,83,4,2,gold);
    d.restore();
    box(283,79,22,23,oak,shade,sun);r(284,86,20,1,shade);r(292,80,5,21,'#e8af72');
    a.block('wardrobe',281,54,35,21);a.block('quilt',321,54,44,53);
    a.block('box',283,79,22,23);
    a.look('danielle','The patchwork quilt',344,114,320,12,46,96);
    a.look('carton','An old moving box',294,109,282,78,26,25);
  }
  function consoles(a,t){
    const {r,box,e,line}=a,{snes,ps1,ps2}=FarmJarrodGames.systems(t);
    const active=snes||ps1||ps2;
    // Curved screen, two slatted speakers and three shelves of hardware.
    box(381,13,63,49,'#524d59',night,'#948e90');box(386,16,54,40,ink,night);
    r(389,18,48,36,'#1e303c');
    for(const x of [383,441])for(let i=21;i<49;i+=3)r(x,i,2,2,night);
    r(389,57,25,2,night);r(428,57,4,2,active?mint:rust);r(434,57,4,2,ink);
    box(380,62,65,38,wood,ink,sun);
    for(let i=0;i<3;i++)box(383,65+i*11,59,10,shade,ink);
    if(snes){
      box(389,65,32,9,'#ccc3c6',ink,milk);r(397,66,15,3,'#68616e');
      r(391,69,6,3,'#806394');r(413,69,6,3,'#694a87');
      r(399,70,10,2,ink);
    }
    if(ps1){
      box(393,76,24,9,'#a9a2a7',ink,milk);e(405,79,6,3,'#736c79');e(405,79,5,2,'#cdc5bc');
      r(395,79,2,2,mint);r(413,79,2,2,'#695c72');
    }
    if(ps2){
      box(388,87,37,9,night,ink,'#564b63');r(390,90,24,2,'#10182e');
      r(394,93,6,1,aqua);r(418,90,2,2,'#81bbf1');r(422,90,1,1,mint);
    }
    if(active){
      line(407,ps2?94:ps1?82:72,406,102,ink);line(406,102,429,108,ink);
      e(432,108,7,3,ink);
      for(const x of [428,436])e(x,110,3,3,night);
      r(427,107,3,1,milk);r(428,106,1,3,milk);r(436,107,2,1,red);r(434,109,1,1,aqua);
      a.look('console','TV and consoles',410,112,380,13,65,101);
    }
    a.block('tv stand',380,54,65,46);
    return active;
  }
  function bedroom(a,t){
    const {r,box,d,stamp}=a;
    const on=consoles(a,t);
    FarmParisPortrait.paint(d,449,9,58,58);
    a.look('paris','Flat Eric in blue',478,104,448,8,60,60);
    a.rug(388,144,108,49,['#413854','#5c7286','#a4c6b4']);
    bed(a,448,210,false);
    stamp('table',420,278);stamp('pot',419,260);
    a.block('bed',447,206,46,70);a.block('table',403,251,35,27);
    a.look('bed','The bed',470,286,446,204,48,78);
    a.seat(414,218,'left');
    if(FarmDogs.day(t)>=19950801){
      d.save();d.translate(98,190);
      // A shallow case full of differently colored unmarked cartridge spines.
      box(215,18,34,67,wood,ink,sun);
      for(let y=21;y<81;y+=20){
        box(218,y,28,17,shade,ink);r(218,y+17,28,1,sun);
        for(let j=0;j<6;j++){
          const u=220+4*j,dy=2+FarmArt.noise(j,y)%4;
          r(u,y+dy,3,16-dy,'#acb2a9');r(u,y+dy+1,3,3,[pine,red,gold,aqua][(j+y)%4]);
          r(u,y+dy+4,1,7,'#d9dbbe');
        }
      }
      d.restore();
      a.block('cartridges',313,208,34,67);
      a.look('games','The old games',357,256,313,208,34,67);
    }
    return on;
  }
  function upstairs(a,t){
    // Coming off the stairs, the bathroom is straight ahead. Both
    // bedrooms share the east hall. Danielle's opens on its north side.
    wall(a,177,7,9,137);
    wall(a,272,7,9,128);wall(a,368,7,9,137);
    wall(a,186,134,32,10);wall(a,254,134,51,10);wall(a,341,134,28,10);
    wall(a,296,184,81,10);
    door(a,218,134,true);door(a,305,134,true);
    door(a,369,145,false);
    a.rug(263,154,92,23,[shade,rust,sun]);
    a.box(187,273,31,34,wood,ink,sun);
    for(const y of [277,291]){
      a.box(190,y,25,12,oak,shade,sun);a.r(200,y+4,5,2,ink);
    }
    a.stamp('sunflowers',201,274);a.block('chest',187,269,31,38);
    landing(a,t);bath(a);danielle(a,t);
    return bedroom(a,t);
  }
  function screen({rect:r,ellipse:e,poly:f},clock,channel){
    if(!channel)return;
    const shore=channel===1,sky=shore?'#80d2d8':'#353056';
    r(143,18,46,30,sky);e(178,24,4,4,shore?gold:milk);
    f([[143,38],[152,31],[163,38],[189,38],[189,47],[143,47]],shore?'#338998':'#745879');
    r(143,39,46,9,shore?'#286677':'#463653');
    for(let j=0;j<10;j++)r(144+(j*11+Math.floor(clock*3))%40,40+j%7,3,1,shore?aqua:'#947298');
    const u=146+Math.floor((clock*3)%30);
    r(u,37,12,2,rust);r(u+5,27,1,10,ink);f([[u+6,27],[u+11,36],[u+6,36]],milk);
  }
  function make(id,time){
    const up=id==='neighbor-jarrod-up',extra=up?0:228,w=518,h=316+extra,targets=[],blocks=[],seats=[];
    const a=FarmPlacesArt.kit(Object.assign(document.createElement('canvas'),{width:w,height:h}));
    a.block=(key,x,y,w,h)=>blocks.push({key,x,y,w,h});
    a.seat=(x,y,face)=>seats.push({x,y,face,fixed:true});
    a.look=(key,label,x,y,left,top,w,h)=>{
      targets.push({id:'jarrod-'+key,label,kind:'look',jarrodHouse:true,x,y,hitbox:{x:left,y:top,w,h}});
    };
    if(!up)targets.push(
      {kind:'portal',id:'exit',to:'neighbor-jarrod-yard',label:'Through the red door',
        x:194,y:301+extra,dir:'down',arrival:{x:194,y:265+extra,face:'up'},hitbox:{x:167,y:281+extra,w:53,h:34}},
      {kind:'portal',id:'side-door',to:'neighbor-jarrod-yard',label:'Down to the carport',
        x:501,y:124,dir:'right',arrival:{x:452,y:124,face:'left'},hitbox:{x:475,y:97,w:43,h:55}});
    targets.push({kind:'portal',id:up?'exit':'up',to:up?'neighbor-jarrod':'neighbor-jarrod-up',
      label:up?'Downstairs':'Upstairs',x:240,y:203+extra,dir:up?'down':'up',
      arrival:up?{x:240,y:166,face:'up'}:{x:240,y:226+extra,face:'down'},
      hitbox:{x:218,y:185+extra,w:83,h:114}});
    a.room(up?'#9dc1ad':'#edce8a',up?'#c7d4ae':'#ffe4a9');
    let consoleOn;
    if(up)consoleOn=upstairs(a,time);
    else{
      living(a,time);westHall(a);
      offset(a,0,180,k=>kitchen(k,time));
      offset(a,0,extra,k=>foyer(k,time));
    }
    offset(a,0,extra,k=>stair(k,up));
    // Let the camera follow the front door and school papers above the tool belt.
    return {name:up?'Jarrod’s house · Upstairs':'Jarrod’s house',viewWidth:268,w,h:up?h:h+42,targets,blocks,seats,spots:{},
      spawn:targets[0].arrival,bounds:{x:10,y:55,w:w-20,h:h-65},
      paint(d,p,clock){
        d.drawImage(a.d.canvas,0,0);
        if(!up){
          d.save();d.translate(277,0);screen(p,clock,FarmLife.get('jarrodTV',1));d.restore();
          if(!FarmLife.get('jarrodTape',false)){
            p.rect(35,497,15,11,shade);p.rect(35,496,14,11,milk);
            p.rect(37,498,8,1,rust);p.rect(37,501,10,1,oak);p.rect(37,503,6,1,oak);
            for(let j=0;j<4;j++)p.rect(48-j,496+j,j+1,1,j===3?wood:sun);
          }
        }else{
          if(consoleOn)FarmJarrodGames.screen(d,389,18,48,36,clock);
        }
      }};
  }
  function interact(t){
    if(!t.jarrodHouse)return false;
    const {show,text}=FarmPage;
    const finish=['Step away',()=>closeModal(),'done'];
    const page=(title,line,rows=[])=>show(title,text(line),[...rows,finish]);
    const drum=['Open the sequencer',()=>FarmJarrodStudio.tracker(),'tracker'];
    const play=['Play the guitar',()=>FarmJarrodStudio.guitar(),'strum'];
    function tv(){
      const channel=FarmLife.get('jarrodTV',1);
      const lines=['The dark screen reflects the pale couches across the room.',
        'A sailboat is tacking across the sound. The couch has an excellent view.',
        'The late ferry. The same little boat, heading home by moonlight.'];
      page('The television',lines[channel],[
        [channel?'Change channel':'Switch it on',()=>{FarmLife.set('jarrodTV',channel===1?2:1);tv();},'channel'],
        channel&&['Turn it off',()=>{FarmLife.set('jarrodTV',0);closeModal();},'off']
      ]);
    }
    switch(t.id){
      case 'jarrod-tv':case 'jarrod-sofa':tv();break;
      case 'jarrod-computer':page('The computer','Hold the space bar down a little to the left or it sticks. Jarrod has a copy of his drum & bass project on here, too.',[drum]);break;
      case 'jarrod-hens':page('The chicken collection','Hens on the plates. A rooster on the refrigerator. Another one on the oven mitt. Even the rug has chickens on it.',[
        ['Look in the egg basket',()=>page('The egg basket','There’s a smaller ceramic hen in it.'),'basket']]);break;
      case 'jarrod-table':page('Salt and pepper','Two little hens. The one with three holes is the pepper.',[
        ['Turn them around',()=>page('Underneath','Somebody wrote SALT and ALSO SALT in pencil.'),'turn']]);break;
      case 'jarrod-guitar':FarmJarrodStudio.guitar();break;
      case 'jarrod-tracker':FarmJarrodStudio.tracker();break;
      case 'jarrod-bath':page('The shower curtain','Blue and white stripes. A little rectangle of steam lingers on the mirror.');break;
      case 'jarrod-washroom':page('The washbasin','A little cake of soap rests on the edge of the sink.');break;
      case 'jarrod-laundry':page('The dryer','The dryer is still warm. A stack of folded towels balances on the hamper.');break;
      case 'jarrod-eggs':page('Breakfast','Three little eggs and a ceramic hen keeping watch.');break;
      case 'jarrod-paris':FarmParisPortrait.show();break;
      case 'jarrod-console':FarmJarrodGames.show();break;
      case 'jarrod-tapes':
        if(FarmLife.get('jarrodTape',false)){
          page('The case files','Somebody has added a note under the signatures. “In the event of a tie the door will have the deciding vote.”');break;
        }
        page('The case files','Three folders from middle school. A piece of paper has fallen out of the one marked JASON v. JARROD.',[
        ['Unfold the paper',()=>{
          FarmLife.set('jarrodTape',true);
          page('Exhibit A','A drawing of the automatic door at the grocery store. In the reflection the artist has taken considerable trouble to make his best friend look like a butt. Both boys signed it.');
        },'wind']]);break;
      case 'jarrod-case':page('Band practice','A set list held down with electrical tape. Next to the last song somebody’s written “Watch Jarrod for the change.”',[
        ['Hear the guitar over the beat',()=>FarmJarrodStudio.tracker(true,true),'band'],play]);break;
      case 'jarrod-bed':page('The bed','A sock, a controller and the other sock. The cord goes through both socks.');break;
      case 'jarrod-danielle':page('The patchwork quilt','The bed is made. Two bare hangers knock together when you come in. Danielle doesn’t live here at the moment.');break;
      case 'jarrod-carton':page('An old moving box','Someone has crossed out KITCHEN and written DANIELLE in thick black marker.');break;
      case 'jarrod-games':page('The old games','Chrono Trigger, still with its instructions. A folded sheet of graph paper sticks out of the next box.',[
        ['Play at the TV',()=>FarmJarrodGames.show(),'console'],
        ['Ask Jarrod about the notes',()=>page('Jarrod','“It’s hard to remember things anymore because my head’s full of dumb facts about a Genji Glove and an Offering.”',[
          ['How many hits?',()=>page('Jarrod','“Eight.” He answers before you finish asking. “That’s Final Fantasy III. Well, VI. Depends which box you’ve got.”'),'hits']]),'notes']]);break;
      default:return false;
    }
    return true;
  }
  return {make,interact};
})();
