/* The red door. Two cutaways on the same footprint, with an open landing,
   a standing-height workbench and a well-travelled path to the kitchen. */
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
  function glass(a,x,t,street=false){
    const {r,e,f}=a;
    a.window(x,12,34,32,t.night);
    for(const left of [true,false]){
      const u=left?x:x+26,c=left?1:-1;
      f([[u-1,11],[u+9,11],[u+4,29],[u+6,43],[u-1,43]],rust);
      r(u+1,13,2,27,red);r(u,28,6,2,gold);r(u+3,15,1,12,'#fa7771');
      if(!t.night){
        const start=street?8:55,end=street?-24:87;
        f([[u,start],[u+4,start],[u+16*c+9,end],[u+16*c,end]],'#fff1a137');
      }
    }
    r(x-3,9,40,2,ink);e(x-3,10,2,2,oak);e(x+37,10,2,2,oak);
  }
  // Both floors share the stairwell. The first flight runs towards the
  // street. A half landing wraps around the newel into the return flight.
  function stair(a,up){
    const {r,box,e,line,sign,block}=a;
    box(218,188,83,111,shade,ink,sun);
    box(224,262,70,30,oak,shade,sun);
    for(let y=265;y<291;y+=5)r(225,y,68,1,wood);
    for(const x of [225,264]){
      const south=(x===264)!==up;
      for(let i=0;i<7;i++){
        const y=190+i*10,first=x===264;
        const color=up===first?wood:oak;
        r(x,y,30,10,shade);r(x,y+(first?3:0),30,7,color);
        r(x,y+(first?3:6),30,1,first===up?oak:sun);
        r(x+5,y,20,10,first===up?'#773549':rust);
        r(x+5,y+(first?3:6),20,1,'#db7862');
        for(const u of [x+6,x+23])r(u,y,1,10,'#efaf6b');
      }
      for(const y of [210,240])for(let j=0;j<5;j++){
        const v=y+(south?-j:j)+4;
        r(x+15-j,v,2,2,milk);r(x+14+j,v,2,2,milk);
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
    box(shut,185,32,10,oak,ink,sun);sign(up?240:279,185,up?'DOWN':'UP',pine);
    // No path around the balustrade or through the end of the landing.
    block('half landing',218,292,83,15);
    box(218,292,83,7,wood,ink,sun);
    if(up){
      r(225,218,69,73,'#26163070');
      block('lower flight',225,216,69,76);
      block('well',262,195,32,22);
    }else{
      line(279,263,279,276,milk,2);line(279,276,240,276,milk,2);
      line(240,276,240,266,milk,2);
      for(const k of [-1,1])line(240,265,240+5*k,270,milk,2);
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
  function door(a,x,y,across,label){
    const {box,r,sign}=a;
    if(across){
      box(x,y,36,8,oak,shade,sun);
      box(x-1,y-22,5,27,wood,ink,sun);r(x+3,y-19,2,3,gold);
      a.block('door',x-1,y-22,5,27);
      sign(x+17,y-12,label,pine);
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
  function living(a,t){
    const {box,r,e}=a;
    glass(a,70,t);glass(a,226,t);
    a.rug(100,79,132,52,['#73354b','#d8634d','#efb46c']);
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
    a.d.save();a.d.translate(0,-18);
    e(166,148,52,6,'#411e363a');
    for(const u of [121,204])box(u,139,7,12,wood);
    box(118,115,96,31,pine,ink,aqua);
    for(let i=0;i<3;i++)box(125+i*28,115,27,18,teal,pine,aqua);
    for(const u of [117,204])box(u,115,11,21,teal,ink,mint);
    box(118,130,96,19,pine,ink,teal);r(120,132,92,2,'#629c88');
    for(const u of [122,151,180])r(u,136,26,10,'#356968');
    r(185,124,14,19,'#eaa363');
    for(let u=186;u<198;u+=3)r(u,124,1,22,milk);
    a.d.restore();
    // Bookcase and reading corner, clear of the hall entrance.
    box(18,19,42,70,wood,ink,sun);
    for(const y of [22,42,62]){
      box(21,y,36,19,shade,ink,oak);
      a.books(23,y+18,7);
    }
    a.stamp('pot',278,83);
    a.block('books',18,54,42,35);a.block('pot',269,72,18,11);
    a.block('tv',118,54,95,22);a.block('sofa',117,97,97,34);
    a.look('tv','The television',166,87,118,14,95,62);
    a.look('sofa','The remote',106,114,116,97,100,35);
  }
  function foyer(a,t){
    const {r,e,box,sign,block}=a;
    // The front door opens north. Its runner bends east under the wall
    // between the hall and living room, right to the foot of the stairs.
    wall(a,147,134,156,10);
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
    box(174,282,39,17,'#715040',shade,oak);a.text(194,288,'OUT',milk);
    // The office has only one doorway. The monitor sits against the
    // right-hand wall opposite the window left of the red front door.
    wall(a,10,169,153,10);wall(a,155,179,8,55);wall(a,155,272,8,35);
    box(155,234,8,38,oak,shade,sun);
    box(126,231,34,5,wood,ink,sun);r(128,235,3,2,gold);
    block('office door',126,231,34,5);
    sign(56,168,'COMPUTER',pine);
    a.rug(28,232,100,34,['#244b56','#397579','#6ab79e']);
    computer(a,106,229,false);
    block('office desk',62,195,88,35);block('office chair',95,230,22,19);
    a.look('computer','Computer room',84,241,60,176,91,73);
    box(10,299,145,10,wood,shade,sun);
    a.d.save();a.d.translate(0,259);glass(a,66,t,true);a.d.restore();
    block('front wall',10,299,145,10);
    block('street window',61,270,44,37);
    box(15,184,32,33,oak,ink,sun);a.books(18,203,5);
    box(17,204,28,11,wood,shade,sun);r(29,207,5,2,gold);
    block('office files',15,198,32,19);
    // The umbrella stand stays on the office side of the doorway.
    for(let j=0;j<2;j++){
      const x=126+11*j;
      a.line(x,258,x+5,288,ink,2);a.line(x,264,x+5,282,j?red:teal,4);
      a.line(x,264,x+5,282,j?orange:aqua);e(x,258,3,3,shade);e(x,258,2,2,sun);
    }
    e(137,293,12,3,shade);box(127,279,21,15,wood,ink,sun);
    r(129,282,3,10,oak);r(128,290,19,2,shade);
    block('umbrella',126,278,22,16);
  }
  function kitchen(a,t){
    const {r,e,box,line,stamp}=a;
    wall(a,303,6,8,80);wall(a,303,126,8,19);wall(a,303,185,8,123);
    r(312,55,196,252,'#f7db9877');
    for(let y=55;y<300;y+=12)for(let x=312;x<500;x+=12)
      r(x,y,11,11,(x+y)%24===7?'#ddae76':'#f2c993');
    glass(a,316,t);glass(a,470,t);
    for(const x of [312,470]){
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
    a.block('kitchen',312,54,196,28);a.block('table',376,151,78,48);
    a.block('flowers',424,237,25,8);
    a.look('hens','Cindy’s kitchen',405,94,312,10,196,74);
    a.look('table','Chicken salt and pepper shakers',415,209,375,143,81,57);
    a.seat(368,119,'down');
    box(465,250,38,48,teal,ink,milk);
    for(let y=253;y<292;y+=13){box(468,y,32,13,pine,ink,aqua);hen(a,484,y+8);}
    a.block('cabinet',465,254,38,44);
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
  function practice(a,t){
    const {box,line,e,r,sign,stamp,d}=a;
    glass(a,75,t);
    sign(133,10,'STUDIO',pine);
    a.rug(25,111,137,73,['#433c59','#793e56','#d68655']);
    d.save();d.translate(-54,0);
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
    computer(a,124,79,true);
    d.save();d.translate(-64,10);
    // A little milk crate full of unspooled tape and hand-labelled cassettes.
    box(89,216,29,19,teal,ink,aqua);box(90,212,27,11,pine,ink);
    for(let j=0;j<5;j++){
      const x=92+5*j,y=205+(j%3)*2;
      box(x,y,5,16,[rust,teal,shade][j%3],ink);r(x+1,y+1,3,5,milk);r(x+2,y+3,2,1,shade);
    }
    for(let j=0;j<4;j++)r(92+j*6,226,4,6,pine);
    box(88,221,31,4,teal,ink,aqua);

    d.restore();
    d.save();d.translate(-81,15);
    // Band practice. Four names scratched into the back of the flight case.
    box(157,196,66,26,night,ink,'#969ea0');
    for(let u of [161,212]){r(u,196,5,26,'#7f858f');r(u,201,5,4,milk);}
    box(180,205,20,7,pine,teal);r(183,209,14,3,night);
    box(168,188,24,14,milk,shade);for(let y=192;y<201;y+=3)r(171,y,16-y%5,1,wood);
    d.restore();
    stamp('sunflowers',151,290);
    a.block('amp',17,54,49,28);a.block('studio desk',80,54,88,26);
    a.block('tapes',25,224,29,21);a.block('case',76,210,66,27);
    a.block('flowers',139,280,25,10);
    a.look('guitar','Play Jarrod’s guitar',40,95,17,18,51,71);
    a.look('tracker','Jarrod’s drum & bass setup',124,92,80,21,88,61);
    a.look('tapes','The rehearsal tapes',39,256,24,213,32,33);
    a.look('case','The band’s flight case',109,247,76,202,66,37);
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
    a.look('bath','Bathroom',236,94,188,11,83,69);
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
    a.look('danielle','Danielle’s bedroom',344,114,320,12,46,96);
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
    a.look('bed','Jarrod’s bed',470,286,446,204,48,78);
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
    wall(a,177,7,9,137);wall(a,177,182,9,125);
    wall(a,272,7,9,128);wall(a,368,7,9,137);
    wall(a,186,134,32,10);wall(a,254,134,51,10);wall(a,341,134,28,10);
    wall(a,296,184,81,10);
    door(a,218,134,true,'BATH');door(a,305,134,true,'DANIELLE');
    door(a,369,145,false);
    a.sign(390,130,'JARROD',pine);
    a.rug(263,154,92,23,[shade,rust,sun]);
    a.box(187,273,31,34,wood,ink,sun);
    for(const y of [277,291]){
      a.box(190,y,25,12,oak,shade,sun);a.r(200,y+4,5,2,ink);
    }
    a.stamp('sunflowers',201,274);a.block('chest',187,269,31,38);
    practice(a,t);bath(a);danielle(a,t);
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
    const up=id==='neighbor-jarrod-up',w=518,h=316,targets=[],blocks=[],seats=[];
    const a=FarmPlacesArt.kit(Object.assign(document.createElement('canvas'),{width:w,height:h}));
    a.block=(key,x,y,w,h)=>blocks.push({key,x,y,w,h});
    a.seat=(x,y,face)=>seats.push({x,y,face,fixed:true});
    a.look=(key,label,x,y,left,top,w,h)=>{
      targets.push({id:'jarrod-'+key,label,kind:'look',jarrodHouse:true,x,y,hitbox:{x:left,y:top,w,h}});
    };
    if(!up)targets.push({kind:'portal',id:'exit',to:'neighbor-jarrod-yard',label:'Through the red door',
      x:194,y:301,dir:'down',arrival:{x:194,y:265,face:'up'},hitbox:{x:167,y:281,w:53,h:34}});
    targets.push({kind:'portal',id:up?'exit':'up',to:up?'neighbor-jarrod':'neighbor-jarrod-up',
      label:up?'Downstairs':'Up to Jarrod’s room',x:240,y:203,dir:up?'down':'up',
      arrival:up?{x:240,y:166,face:'up'}:{x:240,y:226,face:'down'},
      hitbox:{x:218,y:185,w:83,h:114}});
    a.room(up?'#9dc1ad':'#edce8a',up?'#c7d4ae':'#ffe4a9');
    let consoleOn;
    if(up)consoleOn=upstairs(a,time);
    else{living(a,time);foyer(a,time);kitchen(a,time);}
    stair(a,up);
    return {name:up?'Jarrod’s house · Upstairs':'Jarrod’s house',viewWidth:268,w,h,targets,blocks,seats,spots:{},
      spawn:targets[0].arrival,bounds:{x:10,y:55,w:w-20,h:h-65},
      paint(d,p,clock){
        d.drawImage(a.d.canvas,0,0);
        if(!up)screen(p,clock,FarmLife.get('jarrodTV',1));
        else{
          if(consoleOn)FarmJarrodGames.screen(d,389,18,48,36,clock);
          if(!FarmLife.get('jarrodTape',false))for(let i=0;i<23;i++){
            p.rect(54+i,240+Math.round(4*Math.sin(i/7)),1,1,shade);
            p.rect(54+i,237+Math.round(i*.14),1,1,shade);
          }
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
      const lines=['The dark screen reflects the red front door all the way across the room.',
        'A sailboat is tacking across the sound. The couch has an excellent view.',
        'The late ferry. The same little boat, heading home by moonlight.'];
      page('The television',lines[channel],[
        [channel?'Change channel':'Switch it on',()=>{FarmLife.set('jarrodTV',channel===1?2:1);tv();},'channel'],
        channel&&['Turn it off',()=>{FarmLife.set('jarrodTV',0);closeModal();},'off']
      ]);
    }
    switch(t.id){
      case 'jarrod-tv':case 'jarrod-sofa':tv();break;
      case 'jarrod-computer':page('Computer room','Just inside the front door. Hold the space bar down a little to the left or it sticks. Jarrod has a copy of his drum & bass project on here, too.',[drum]);break;
      case 'jarrod-hens':page('Cindy’s kitchen','Hens on the plates. A rooster on the refrigerator. Another one on the oven mitt. Even the rug has chickens on it.',[
        ['Look in the egg basket',()=>page('The egg basket','There’s a smaller ceramic hen in it.'),'basket']]);break;
      case 'jarrod-table':page('Salt and pepper','Two little hens. The one with three holes is the pepper.',[
        ['Turn them around',()=>page('Underneath','Somebody wrote SALT and ALSO SALT in pencil.'),'turn']]);break;
      case 'jarrod-guitar':FarmJarrodStudio.guitar();break;
      case 'jarrod-tracker':FarmJarrodStudio.tracker();break;
      case 'jarrod-bath':page('Bathroom','A striped shower curtain and a little rectangle of steam on the mirror.');break;
      case 'jarrod-paris':FarmParisPortrait.show();break;
      case 'jarrod-console':FarmJarrodGames.show();break;
      case 'jarrod-tapes':
        if(FarmLife.get('jarrodTape',false)){
          page('Good Wednesday','The little brown ribbon is back on the spool. Somebody’s circled take three twice.',[play]);break;
        }
        page('The rehearsal tapes','The labels say WEDNESDAY, WEDNESDAY and GOOD WEDNESDAY. A few inches of tape have unspooled onto the floor.',[
        ['Wind it back in',()=>{FarmLife.set('jarrodTape',true);page('Good Wednesday','Three turns of a pencil. It clicks back into place.');},'wind']]);break;
      case 'jarrod-case':page('Band practice','A set list held down with electrical tape. Next to the last song somebody’s written “Watch Jarrod for the change.”',[
        ['Hear the guitar over the beat',()=>FarmJarrodStudio.tracker(true,true),'band'],play]);break;
      case 'jarrod-bed':page('Jarrod’s room','The spare guitar strings are tucked between the mattress and the wall. The little envelopes are all empty.');break;
      case 'jarrod-danielle':page('Danielle’s bedroom','The bed is made. Two bare hangers knock together when you come in. Danielle doesn’t live here at the moment.');break;
      case 'jarrod-carton':page('A box in Danielle’s room','Someone has crossed out KITCHEN and written DANIELLE in thick black marker.');break;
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
