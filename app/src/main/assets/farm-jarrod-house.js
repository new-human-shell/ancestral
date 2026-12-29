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
  function stair(a,up){
    const {r,box,e,line,sign}=a;
    box(16,15,51,69,shade,ink,sun);
    box(19,17,45,64,night,wood);
    for(let i=0;i<8;i++){
      const y=31+i*7;
      r(21,y,42,7,i<3?shade:wood);
      r(21,y,42,3,i<3?oak:sun);
      r(23,y+3,39,1,ink);
      for(const x of [19,62])r(x,y,3,6,i%2?oak:shade);
    }
    for(const x of [18,62]){
      box(x-2,66,6,23,wood,ink,sun);e(x+1,66,4,4,ink);e(x+1,65,3,3,sun);
      r(x,68,1,18,sun);
    }
    sign(41,12,up?'DOWN':'UP',pine);
    for(let i=0;i<5;i++){
      const d=up?-1:1;
      line(37+i,77-i*d,38+i,77-i*d,ink);
      line(46-i,77-i*d,45-i,77-i*d,ink);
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
    const {box,r,e,sign}=a;
    glass(a,83,t);glass(a,205,t);
    a.rug(100,85,132,76,['#73354b','#d8634d','#efb46c']);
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
    e(166,148,52,6,'#411e363a');
    for(const u of [121,204])box(u,139,7,12,wood);
    box(118,115,96,31,pine,ink,aqua);
    for(let i=0;i<3;i++)box(125+i*28,115,27,18,teal,pine,aqua);
    for(const u of [117,204])box(u,115,11,21,teal,ink,mint);
    box(118,130,96,19,pine,ink,teal);r(120,132,92,2,'#629c88');
    for(const u of [122,151,180])r(u,136,26,10,'#356968');
    r(185,124,14,19,'#eaa363');
    for(let u=186;u<198;u+=3)r(u,124,1,22,milk);
    // The front room sits across the foyer, directly beside the red door.
    box(9,142,111,19,'#d4a35e',shade,sun);
    box(9,142,111,4,oak);box(9,160,111,4,wood);
    for(let u=14;u<118;u+=7)r(u,148,1,12,'#bd7e43');
    sign(64,135,'COMPUTER',pine);
    a.rug(16,194,104,47,['#244b56','#397579','#6ab79e']);
    computer(a,64,207,false);
    box(11,215,6,42,oak);box(11,247,105,10,wood,shade,sun);
    // Two pairs of shoes and the copper stand holding a pair of umbrellas.
    for(const x of [126,135,207,216]){
      const y=x<150?236:231;
      e(x,y,4,7,shade);e(x,y-2,4,6,x<150?teal:red);
      e(x,y-4,2,3,ink);r(x-2,y+1,5,1,milk);r(x-2,y+3,5,1,milk);
    }
    for(let j=0;j<2;j++){
      const x=226+8*j;
      a.line(x,202,229+j*3,232,ink,2);
      a.line(x-1,209,228+j*4,224,j?red:teal,4);
      a.line(x,209,229+j*4,224,j?orange:aqua);
      e(x,202,3,3,shade);e(x,202,2,2,sun);
    }
    e(231,235,10,3,shade);box(223,221,16,15,wood,ink,sun);
    r(225,223,3,11,oak);r(226,224,1,9,sun);r(223,231,16,2,shade);
    box(133,242,77,18,red,ink,'#f18b60');
    box(141,245,61,12,rust,ink,sun);r(169,247,6,5,sun);
    box(145,219,53,22,'#715040',shade,oak);a.text(171,228,'OUT',milk);
  }
  function kitchen(a,t){
    const {r,e,box,line,stamp}=a;
    for(const [y,h] of [[7,96],[177,81]]){
      box(245,y,9,h,wood,shade,sun);r(247,y+2,2,h-4,sun);box(244,y+h-7,11,8,oak,ink,sun);
    }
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
  function upstairs(a,t){
    const {box,line,e,r,sign,stamp}=a;
    glass(a,95,t);glass(a,314,t);
    sign(168,12,'JARROD',pine);
    a.rug(70,103,144,62,['#433c59','#793e56','#d68655']);
    a.rug(267,129,92,48,['#92465c','#ca686d','#f7b66e']);
    bed(a,21,164,false);
    stamp('sunflowers',79,207);
    // A little milk crate full of unspooled tape and hand-labelled cassettes.
    box(89,216,29,19,teal,ink,aqua);box(90,212,27,11,pine,ink);
    for(let j=0;j<5;j++){
      const x=92+5*j,y=205+(j%3)*2;
      box(x,y,5,16,[rust,teal,shade][j%3],ink);r(x+1,y+1,3,5,milk);r(x+2,y+3,2,1,shade);
    }
    for(let j=0;j<4;j++)r(92+j*6,226,4,6,pine);
    box(88,221,31,4,teal,ink,aqua);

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
    computer(a,169,79,true);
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
    // Band practice. Four names scratched into the back of the flight case.
    box(157,196,66,26,night,ink,'#969ea0');
    for(let u of [161,212]){r(u,196,5,26,'#7f858f');r(u,201,5,4,milk);}
    box(180,205,20,7,pine,teal);r(183,209,14,3,night);
    box(168,188,24,14,milk,shade);for(let y=192;y<201;y+=3)r(171,y,16-y%5,1,wood);
    for(const [y,h] of [[7,109],[175,83]]){
      box(251,y,9,h,wood,shade,sun);r(253,y+2,2,h-4,sun);
      box(250,y+h-7,11,8,oak,ink,sun);
    }
    sign(282,13,'DANIELLE',rust);
    bed(a,310,38,true);
    box(264,45,35,46,oak,ink,sun);box(266,47,31,33,shade);
    line(270,51,293,51,ink,2);
    for(const u of [272,284]){
      line(u+5,56,u+5,51,sun);line(u,61,u+5,56,sun);line(u+5,56,u+10,61,sun);
      r(u,61,11,1,sun);
    }
    box(265,80,33,10,wood,ink,sun);r(280,83,4,2,gold);
    stamp('table',319,220);stamp('pot',318,203);
    box(274,197,22,23,oak,shade,sun);r(275,204,20,1,shade);r(283,198,5,21,'#e8af72');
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
    const up=id==='neighbor-jarrod-up',w=376,h=266;
    const a=FarmPlacesArt.kit(Object.assign(document.createElement('canvas'),{width:w,height:h}));
    a.room(up?'#9dc1ad':'#edce8a',up?'#c7d4ae':'#ffe4a9');
    stair(a,up);
    if(up)upstairs(a,time);else {living(a,time);kitchen(a,time);}
    const targets=[],blocks=[],seats=[];
    const block=(key,x,y,w,h)=>blocks.push({key,x,y,w,h});
    function look(key,label,x,y,left,top,w,h){
      targets.push({id:'jarrod-'+key,label,kind:'look',jarrodHouse:true,x,y,hitbox:{x:left,y:top,w,h}});
    }
    function portal(id,to,label,x,y,dir,left,top,w,h){
      targets.push({id,to,label,kind:'portal',x,y,dir,arrival:{x,y:y+(dir==='up'?21:-21)},hitbox:{x:left,y:top,w,h}});
    }
    const seat=(x,y,face='down')=>seats.push({x,y,face,fixed:true});
    if(!up)portal('exit','neighbor-jarrod-yard','Through the red door',171,245,'down',133,220,77,43);
    portal(up?'exit':'up',up?'neighbor-jarrod':'neighbor-jarrod-up',up?'Downstairs':'Up to Jarrod’s room',41,96,'up',14,12,54,78);
    block('stairs',15,54,53,35);
    if(up){
      block('desk',72,54,177,29);
      block('wall',251,53,9,63);block('wall',251,175,9,85);
      block('bed',20,160,46,70);block('pot',68,199,21,8);
      block('tapes',89,214,29,21);block('case',157,195,66,27);
      block('wardrobe',264,54,35,37);block('quilt',310,54,44,50);
      block('box',274,197,22,23);block('table',302,193,35,27);
      look('guitar','Play Jarrod’s guitar',92,94,71,18,50,71);
      look('tracker','Jarrod’s drum & bass setup',162,91,125,21,88,61);
      look('games','The old games',228,95,215,16,34,72);
      look('tapes','The rehearsal tapes',104,242,88,203,32,33);
      look('case','The band’s flight case',190,232,157,187,66,37);
      look('bed','Jarrod’s bed',43,239,19,155,48,78);
      look('danielle','Danielle’s bedroom',311,118,263,11,97,95);
      look('carton','An old moving box',285,230,272,195,26,28);
      seat(182,131,'left');seat(126,167,'up');
    }else{
      block('tv',118,54,95,22);block('sofa',117,115,97,34);
      block('divider',10,141,110,23);block('desk',19,169,89,38);
      block('stool',53,208,22,18);block('sill',10,247,106,11);
      block('umbrella',222,222,17,15);
      block('wall',245,53,9,50);block('wall',245,177,9,81);
      block('kitchen',254,54,110,29);block('table',276,151,78,48);
      block('flowers',324,237,25,8);
      look('tv','The television',166,87,119,14,95,61);
      look('sofa','The remote',165,159,116,115,100,36);
      look('computer','Computer room',93,217,18,146,95,81);
      look('hens','Cindy’s kitchen',305,94,255,10,111,74);
      look('table','Chicken salt and pepper shakers',315,209,275,143,81,57);
      seat(279,125,'down');seat(83,114,'right');
    }
    return {name:up?'Jarrod’s house · Upstairs':'Jarrod’s house',w,h,targets,blocks,seats,spots:{},
      spawn:targets[0].arrival,bounds:{x:10,y:55,w:w-20,h:h-65},
      paint(d,p,clock){
        d.drawImage(a.d.canvas,0,0);
        if(!up)screen(p,clock,FarmLife.get('jarrodTV',1));
        else if(!FarmLife.get('jarrodTape',false)){
          for(let i=0;i<23;i++){
            p.rect(118+i,230+Math.round(4*Math.sin(i/7)),1,1,shade);
            p.rect(118+i,227+Math.round(i*.14),1,1,shade);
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
        ['Ask Jarrod about the notes',()=>page('Jarrod','“It’s hard to remember things anymore because my head’s full of dumb facts about a Genji Glove and an Offering.”',[
          ['How many hits?',()=>page('Jarrod','“Eight.” He answers before you finish asking. “That’s Final Fantasy III. Well, VI. Depends which box you’ve got.”'),'hits']]),'notes']]);break;
      default:return false;
    }
    return true;
  }
  return {make,interact};
})();
