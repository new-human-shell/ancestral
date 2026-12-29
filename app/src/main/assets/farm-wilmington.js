/* Susie and Mark’s house in Wilmington. North is the back of the house.
   The main stair and the little loft stair never connect on the upper floor. */
'use strict';
window.FarmWilmington=(()=>{
  const sizes={parents:[656,336],'parents-up':[678,256],'parents-loft':[320,216],'parents-yard':[652,404]};
  const labels={parents:'Wilmington · Downstairs','parents-up':'Upstairs landing','parents-loft':'The loft','parents-yard':'Backyard'};
  function draw(a){
    const {id,time,w,h,canvas,r,e,f,ink,wood,cedar,honey,gold,linen,shade,blue,aqua,mint,rose,teal,violet,
      block,front,area,look,frame,beam,wall,threshold,tile,windowAt,picture,rug,planter,prop,motion,
      box,noise,targets,portal,mats,stairs,exit,phone,books,counter,steam,kitchen,dining,couch,paper,
      lamp,bed,spot,tv,bathroom,fishTank,christmasTree}=a;
    const {sign,text,line}=FarmPlacesArt.kit(canvas);
    const baltic='#1a365f',ice='#a2d3da',red='#99373b';
    function door(id,x,label,to,glass=true){
      frame(x-17,4,35,33,wood);frame(x-14,5,29,31,glass?teal[1]:cedar);
      for(const u of [x-11,x+1]){
        frame(u,8,11,16,glass?(time.night?blue:ice):wood);
        r(u+1,9,9,2,glass?linen:honey);r(u,16,11,1,ink);
        r(u,27,10,5,glass?teal[2]:honey);
      }
      r(x+9,24,3,3,gold);mats(x,44);sign(x,2,label.toUpperCase(),glass?teal[1]:wood);
      f([[x-4,45],[x+5,45],[x,41]],linen);
      portal(id,x,43,label,to,'up',x,62,box(x-18,3,36,48));
    }
    function berth(id,label,roles,x,y,width,height=28){
      targets.push({kind:'bed',id,label,roles,x,y,hitbox:box(x-width/2,y-height-6,width,height)});
    }
    function pager(x,y){
      frame(x-8,y-2,16,9,blue);r(x-5,y,10,3,mint);r(x+3,y+4,2,1,honey);
      look('pager',x,y+16,'Mark’s pager','',box(x-11,y-8,23,19));
    }
    function musicRoom(){
      area('Dining & music room',166,144,177,180);
      dining(253,260);
      look('wilm-table',253,281,'Dining table','You can see the kitchen from here. You can hear the piano from every room in the house.',box(216,223,74,52));
      // A polished upright with ivory keys, brass pedals and an open score.
      frame(211,152,63,38,'#542435');r(213,153,59,2,honey);r(215,157,55,10,wood);
      frame(212,167,61,12,'#291d30');frame(207,151,71,4,cedar);
      for(let i=0;i<19;i++){
        const x=215+i*3;
        r(x,169,2,8,linen);if(![2,6].includes(i%7)&&i!==18)r(x+1,169,2,4,ink);
      }
      for(const x of [245,234]){
        frame(x,156,11,11,linen,wood);
        for(let i=0;i<3;i++)r(x+2,159+2*i,6,1,'#b99977');
        r(x+3,160,1,2,ink);r(x+7,161,1,2,ink);
      }
      for(const x of [238,245])r(x,186,3,5,gold);
      for(const x of [218,263])beam(x,178,4,13);
      block('piano',211,170,63,21);front(211,191,63,40);
      look('piano',241,199,'Upright piano','A page is folded at the corner. Just before the double bar, someone has penciled in a different ending.',box(207,151,71,41));
      // Decanter, green gin bottles and a pair of little tumblers.
      counter(171,181,34);
      for(let i=0;i<4;i++){
        const x=174+7*i,y=147+i%2*3,c=[teal[1],aqua,'#ad6234',red][i];
        frame(x,y+5,6,12,c);r(x+1,y,4,6,ink);r(x+2,y+1,2,5,c);
        r(x+1,y,4,2,gold);r(x+1,y+8,4,1,ice);r(x+1,y+11,4,4,linen);
      }
      look('wilm-bottles',186,188,'Corner cabinet','Gin, a few other bottles and two heavy glasses turned upside down.',box(169,145,38,37));
      frame(292,167,39,17,wood);frame(293,166,37,15,honey);
      e(303,172,7,6,'#262538');e(303,172,2,2,gold);
      for(let i=0;i<6;i++)r(313+i*2,168+i%3,2,10,[rose[2],teal[1],gold][i%3]);
      block('hi-fi',292,176,39,8);
      look('mark',311,192,'Mark’s record player','',box(291,162,40,25));
      planter(182,304);
    }
    function garage(){
      area('Garage',8,8,154,316);
      tile(8,36,152,288,['#75737b','#b0a7a1','#a79f97']);
      windowAt(39);door('garage',94,'Pool','parents-yard');
      wall(159,6,6,69);wall(159,116,6,208);
      // Four walkable treads lead right into the kitchen.
      for(let j=0;j<4;j++){
        const x=147+j*8;
        r(x,75,8,41,wood);r(x+2,75,6,41,honey);r(x+2,76,1,40,gold);
      }
      for(const y of [74,115])beam(144,y,37,4);
      frame(17,41,33,50,blue);r(18,42,30,47,ice);r(19,42,4,47,linen);
      r(17,61,32,2,blue);r(42,52,2,7,blue);r(42,67,2,9,blue);
      frame(24,46,9,9,linen,teal[1]);r(27,45,3,3,red);
      block('fridge',17,73,33,18);
      look('wilm-fridge',35,99,'Garage refrigerator','You can hear the motor shut off. For a few seconds the whole garage goes quiet.',box(16,40,35,52));
      counter(16,157,84);
      for(const x of [18,56]){
        frame(x,122,37,36,'#eee3cf',blue);r(x+1,124,35,5,'#a8bdc4');
        for(let i=0;i<3;i++)e(x+5+i*6,126,2,2,blue);
        e(x+18,143,12,12,blue);e(x+18,143,10,10,ice);e(x+18,143,8,8,baltic);
      }
      frame(21,111,8,11,'#da6847');r(23,108,4,4,teal[1]);r(23,114,4,5,linen);
      motion.push(({ellipse:e},n)=>{
        for(let i=0;i<3;i++)e(36+Math.cos(2*n+i)*5,143+Math.sin(n*2+i)*5,3,2,[ice,teal[2],linen][i]);
      });
      look('wilm-wash',47,166,'Washer & dryer','Two socks keep catching on the other side of the glass.',box(17,111,76,47));
      // A little patch of light below the closed garage door.
      r(19,296,128,30,blue);for(let y=297;y<321;y+=6)r(21,y,124,5,ice);
      r(21,322,124,2,gold);
      f([[20,321],[146,321],[130,277],[46,277]],'#fff3a932');
      prop('basket',127,145,16,9);prop('basket',126,162,16,9);
      for(let j=0;j<4;j++){
        const x=22+j%2*25,y=215+Math.floor(j/2)*24;
        frame(x,y,24,23,cedar);r(x+1,y+1,22,9,honey);r(x+10,y,4,23,'#ffd686');r(x+2,y+12,6,3,linen);
      }
      block('storage',22,215,49,48);
      rug(90,216,52,40,teal);
      look('wilm-drive',83,286,'Driveway','The bedroom over this garage was Jason’s in high school. The stairs up are just inside the kitchen.',box(18,294,130,29));
    }
    function ground(){
      area('Kitchen',165,5,483,133);
      tile(165,36,483,100,['#bd926a','#f3d79c','#edd093']);
      garage();
      kitchen(243,55);
      door('loft',198,'Loft','parents-loft',false);
      door('patio',441,'Yard','parents-yard');
      counter(366,55,46);counter(484,55,153);windowAt(531);windowAt(603,rose);picture(392,9,true);
      for(let i=0;i<3;i++){e(509+8*i,39,5,3,teal[1]);e(509+8*i,38,4,2,i===2?linen:honey);}
      steam(517,34,12);
      rug(503,77,105,42,teal);
      prop('table',548,101,33,13);prop('chair',580,103,19,10);planter(631,112);
      // Leave two broad openings, so the dining room and living room meet
      // behind the stairs without a loading screen or a detour through the hall.
      wall(165,137,150,6);threshold(333,137,36);wall(352,137,27,6);
      wall(413,137,32,6);threshold(462,137,34);wall(479,137,169,6);
      tile(353,143,86,57,['#62939c','#cbe9da','#a4d0c0']);
      wall(348,142,6,64);wall(438,142,6,64);wall(350,202,91,6);threshold(396,137,34);
      area('Half bath',352,139,86,69);
      counter(359,167,20);e(369,152,7,4,blue);e(369,151,6,3,ice);r(368,145,2,5,ink);
      frame(410,146,18,12,linen,blue);e(419,162,8,6,blue);e(419,161,7,6,linen);e(419,160,4,3,ice);
      block('toilet',410,151,18,18);rug(373,176,38,18,teal);
      wall(348,206,6,47);wall(438,206,6,47);
      rug(374,266,44,40,rose);stairs(396,257,'parents-up',true);exit(396,'Wilmington');
      // A second mat at the front opens straight onto the family street.
      mats(351,319);frame(334,324,35,10,teal[0]);text(351,326,'FAMILY',linen);
      f([[347,311],[355,311],[351,315]],linen);
      portal('side-street',351,320,'Gage, Campbell & Nash','neighbor-street','down',351,298,box(333,309,36,26));
      area('Front hall',344,208,98,115);
      musicRoom();
      area('Living room',444,144,204,181);
      fishTank(483,194);tv(578,189,64);
      look('wilm-tv',578,198,'Living room TV','In the dark glass, the fish tank makes a second little aquarium.',box(546,153,64,36));
      rug(499,210,102,82,teal);couch(513,288,78);
      prop('table',553,245,34,14);phone(626,178);
      prop('chair',481,252,19,12);pager(480,241);
      if(time.christmas)christmasTree(619,249);else planter(619,249);
      planter(629,306);
      return [[500,216],[280,204],[478,90],[188,222],[561,257],[593,304],[371,93],[250,294]];
    }
    function suitcase(x,y,col){
      frame(x+9,y-19,10,5,ink);frame(x,y-16,30,16,col);
      frame(x+2,y-14,26,11,linen);r(x+6,y-14,1,10,col);r(x+19,y-14,1,10,col);
      frame(x-1,y-2,32,16,col);frame(x+1,y,28,10,ink);
      for(let i=0;i<3;i++)for(let j=0;j<2;j++){
        const l=x+2+i*9,b=y+j*5;
        r(l,b,8,4,[rose[2],teal[2],linen,blue][(i+j)%4]);r(l+1,b,6,1,gold);
      }
      r(x+8,y+11,12,2,honey);block('suitcase',x,y,30,14);
    }
    function littleDesk(){
      // The little house on the screen echoes the one at the other end of the flight.
      block('corner-desk',137,40,39,15);
      r(138,53,40,5,shade);
      for(const x of [138,171])beam(x,44,5,12);
      frame(136,35,41,15,cedar);r(137,36,39,10,honey);r(137,36,39,1,gold);
      frame(144,19,25,20,'#333146');frame(145,20,23,17,'#84d7ec');
      r(146,29,21,7,'#81b644');r(148,34,17,1,gold);e(149,23,2,2,linen);
      for(const x of [148,163])e(x,28,2,3,'#317446');
      r(152,28,9,6,linen);r(155,30,3,4,teal[0]);f([[150,29],[156,23],[163,29]],'#bc4232');
      frame(143,38,27,7,'#979eae');r(145,39,23,3,ink);
      for(let x=146;x<168;x+=3)r(x,40,1,1,ice);
      r(154,43,5,1,linen);
      look('tiny-laptop',156,66,'Ancestral','There’s another little house on the screen.',box(136,18,41,38));
    }
    function guestBed(shared){
      const charcoal='#2d2831',pewter='#504757',milk='#fffcf1',pearl='#dcd1c4',navy='#283650';
      block('bed',45,39,66,59);
      r(45,94,70,8,shade);
      // Open fretwork, with the wallpaper showing through the diamonds.
      for(const x of [44,108]){frame(x,28,5,71,pewter,charcoal);r(x+1,28,2,1,linen);}
      for(const y of [29,46]){r(45,y,66,4,charcoal);r(46,y+1,64,1,pewter);}
      for(let x=48;x<108;x+=12){
        for(const d of [-1,1]){
          line(x,39,x+6,39+d*7,charcoal,2);line(x+6,39+d*7,x+12,39,charcoal,2);
          line(x+4,39,x+6,39+d*3,pewter);line(x+6,39+d*3,x+8,39,pewter);
        }
      }
      frame(46,48,64,50,pearl,charcoal);r(47,49,62,39,milk);
      frame(45,91,67,6,pewter,charcoal);r(46,92,65,1,'#7c6970');
      const width=shared?19:27;
      for(const x of shared?[48,69,90]:[50,80]){
        frame(x,51,width,12,'#fff3d8','#b49e91');r(x+1,52,width-2,2,milk);
        for(let i=x+3;i<x+width-1;i+=5){r(i,56,2,2,navy);r(i-1,57,4,1,blue);r(i,59,1,1,wood);}
      }
      // The blanket is pushed back a little farther on the door side.
      f([[45,65],[65,63],[82,66],[92,72],[110,68],[111,90],[45,90]],pearl);
      for(const [x,y,l] of [[45,66,14],[59,66,15],[71,68,12],[85,73,9],[98,70,11],[52,77,18],[79,78,14]]){
        line(x,y,x+l,y+3,'#b6a99f',2);line(x,y-1,x+l-2,y+1,milk);
      }
      for(let x=46;x<=110;x++){
        const y=81+Math.round(1.4*Math.sin(x*.22));
        r(x,y,1,8,navy);r(x,y+1,1,5,linen);r(x,y+3,1,1,blue);
        if(x%6===0)r(x,y+1,1,5,navy);
        if(x%6===3)r(x,y+2,1,3,navy);
      }
      frame(93,69,12,9,'#cc463c',red);r(95,70,8,6,'#343047');r(96,71,4,1,'#767394');
      lamp(28,73,!time.late);
      frame(19,70,12,7,teal[2]);r(22,70,6,1,ink);r(23,67,4,4,milk);r(22,66,3,2,linen);
    }
    function rabbitBed(){
      const white='#fffef2',sage='#859558',moss='#4e633c',wave='#aedbdf';
      // A low mattress, two different pillowcases, a quilt folded back on itself.
      frame(226,33,75,25,'#57332b');r(227,34,73,2,'#996145');
      for(let y=39;y<50;y+=6){r(228,y,71,1,ink);r(228,y+1,71,1,'#754930');}
      frame(227,50,73,58,'#aaa493');r(228,51,71,53,white);
      frame(230,52,31,13,white,'#d7cdc2');r(232,62,26,2,'#eae5dc');
      frame(265,51,31,14,'#dadbd2','#968f8f');
      for(let x=267;x<294;x+=4){r(x,52,2,12,'#98999b');r(x+2,52,1,12,white);}
      r(228,67,71,38,moss);r(229,68,69,35,sage);
      for(let x=228;x<299;x++){
        const fold=Math.round(Math.sin(x*.26)*1.5),z=Math.abs(x%8-4);
        r(x,66+fold,1,5,'#a9b577');r(x,67+fold,1,1,white);
        r(x,82+z,1,1,white);r(x,99+Math.round(Math.sin(x*.42)),1,2,wave);
        if(x%8===0)r(x,86,2,2,'#c84636');
        if(x%8===4){r(x-1,83,3,1,linen);r(x,82,1,3,linen);}
      }
      for(let row=0;row<2;row++)for(let col=0;col<5;col++){
        const x=235+13*col+row*3,y=78+row*17+col%2;
        e(x,y,4,3,white);
        for(const d of [-2,2]){
          r(x+d-1,y-7,3,6,white);r(x+d,y-6,1,3,'#ebbda3');r(x+d,y,1,1,ink);
        }
        r(x,y+1,1,1,red);
      }
      for(const x of [242,271,285]){
        line(x+5,69,x,81,'#30472c45',2);line(x+3,98,x,104,'#36422577',2);
      }
      block('mattress',227,40,73,68);
      // A little practice amp. The loose yellow lead trails onto the rug.
      frame(197,59,24,22,'#35323e');frame(204,56,10,4,'#605550');
      r(199,61,20,4,honey);for(let x=200;x<220;x+=4)r(x,62,2,2,ink);
      for(let y=67;y<79;y+=2)r(199,y,20,1,'#827470');
      for(const [x,y,u,v] of [[217,63,223,74],[223,74,221,88],[221,88,209,92],[209,92,210,99],[210,99,219,97]]){
        line(x,y,u,v,wood,2);line(x,y,u,v,'#ffdf49');
      }
      block('amp',197,66,24,15);
    }
    function upstairs(){
      // Both guest rooms are to the left of the landing. The second door
      // after the bath opens on Mark and Susie's end of the house.
      for(const [l,end,door] of [[8,183,135],[183,349,273],[349,464,404],[464,670,565]]){
        wall(l,156,door-l-17,6);wall(door+17,156,end-door-17,6);threshold(door,156,34);
      }
      for(const x of [180,346,461])wall(x,8,6,154);
      rug(62,184,253,33,rose);rug(455,184,165,33,teal);
      stairs(377,211,'parents',false);planter(26,213);planter(647,214);
      area('Jason & Mei’s room',8,0,172,156);
      paper(8,172,'#f6ce93','#dea672');windowAt(28,['#1d2537',baltic,'#435b83',blue]);
      picture(79,8);rug(32,64,95,66,violet);
      if(!time.night)for(const x of [18,29]){
        f([[x,11],[x+9,11],[x+38,104],[x+23,104]],'#fff1a954');
      }
      const shared=window.FarmNameless?.active&&time.bedtime&&FarmTowns.vacation(time);
      littleDesk();guestBed(shared);lamp(126,74,!time.late);
      spot('mei',shared?57:63,74,108);spot('jason',shared?78:93,74,108);
      if(shared)spot('ramya',99,74,108);
      berth('wilm-queen',shared?'Family bed':'Jason & Mei’s bed',shared?['jason','mei','ramya']:['jason','mei'],78,108,66);
      suitcase(17,123,teal[1]);suitcase(143,106,red);
      for(const x of [116,131]){
        frame(x,51,6,11,'#bd4f36');r(x,51,6,2,'#b0c1cf');r(x,60,6,1,linen);r(x+2,51,2,1,ink);
        r(x+1,55,4,3,linen);r(x+2,56,2,1,gold);
      }
      look('wilm-suitcases',132,129,'Open suitcases','Both suitcases are still open. A corner of a shirt hangs over the zipper.',box(135,85,35,37));
      look('wilm-cans',128,82,'Jason’s side','Two empty beer cans. The door is a few steps away.',box(117,49,24,27));
      area('Ramya’s room',184,0,164,156);
      paper(186,160,'#b9c9e7','#8da9ce');windowAt(221,violet);windowAt(313,violet);picture(268,11,true);
      rug(204,65,115,69,teal);
      rabbitBed();prop('basket',322,98,16,9);
      if(!shared)spot('ramya',263,73,117);
      berth('wilm-blue','Ramya’s rabbit quilt',['ramya'],263,117,74,39);
      look('wilm-print',310,101,'A queen mattress on the floor','There are white rabbit faces all the way down to the pale blue waves at the hem.',box(315,79,17,21));
      area('Upstairs bathroom',350,0,114,156);bathroom(352,109,false);
      frame(359,72,13,12,linen);r(360,78,11,2,teal[2]);block('laundry',359,75,13,9);
      area('Susie & Mark’s room',464,0,207,156);
      paper(467,203,'#b8c682','#93af7d');windowAt(489);windowAt(643,rose);picture(566,10);
      rug(508,60,114,82,teal);bed(565,98,66,teal,2);
      lamp(518,69,!time.late);lamp(612,69,!time.late);
      books(635,105,1);planter(487,120);pager(612,58);
      spot('susie',550,74,108);spot('mark',580,74,108);
      berth('wilm-parents','Susie & Mark’s bed',['susie','mark'],565,108,66);
      if(time.late)r(8,8,662,146,'#19164d52');
      return [[113,128],[312,120],[530,127],[459,197],[166,215],[610,103]];
    }
    function loft(){
      // Above the driveway, through the kitchen stair alone.
      area('Reading nook',221,4,90,89);
      area('Jason’s old room',8,4,145,95);
      paper(8,w-16,'#cf9965','#ba7f52');
      for(const x of [14,151,304])beam(x,5,6,38);
      windowAt(265);windowAt(108,rose);
      // Old skate posters in block lettering, creased under the tape.
      for(const [x,color] of [[38,red],[69,baltic]]){
        frame(x-14,8,28,25,color);text(x,11,'GHETTO',linen);text(x,17,'CHILD',gold);
        f([[x-11,28],[x-4,25],[x,28],[x+5,24],[x+10,27],[x,30]],linen);
        r(x-14,8,5,2,honey);r(x+9,31,5,2,honey);
      }
      couch(26,69,69,violet);lamp(108,58,!time.night);
      look('wilm-posters',59,78,'Ghetto Child','The skate posters are still taped above the couch. Jason could see them from his bed in high school.',box(22,7,76,64));
      rug(170,73,89,70,rose);
      // Foldaway sleeping tent, with an open flap and a little pillow.
      e(200,113,38,7,shade);
      f([[161,109],[175,60],[201,35],[228,60],[239,109]],blue);
      f([[163,108],[177,60],[201,39],[226,60],[236,108]],teal[2]);
      f([[171,108],[201,47],[230,108]],baltic);
      for(const [x,d] of [[163,1],[236,-1]]){
        line(x,108,x+d*15,61,linen,2);
        line(x+d*15,61,201,37,linen,2);
        line(x+d*5,107,201,46,gold);
      }
      frame(175,72,51,38,rose[1]);frame(185,74,31,10,linen,rose[0]);
      r(177,85,47,5,rose[3]);for(let i=0;i<5;i++)e(181+i*10,98,2,2,gold);
      block('tent',163,67,74,44);spot('luna',200,95,122);
      berth('wilm-tent','Luna’s sleeping tent',['luna'],200,122,56,30);
      books(122,57,1);rug(247,46,54,26,teal);couch(248,61,54,teal);
      // The driveway carries past the window under the sill.
      f([[262,19],[265,19],[274,28],[255,28]],time.night?'#68778e':'#baaf99');r(265,11,1,17,gold);
      frame(257,48,13,9,wood);r(258,49,11,6,linen);r(263,49,1,7,honey);
      look('wilm-nook',270,70,'Reading nook','Through the glass you can see the driveway. From here you know who’s coming home before anyone downstairs does.',box(246,8,56,54));
      rug(91,111,57,39,teal);
      for(const [x,y,c] of [[101,133,red],[115,135,blue],[110,122,wood]]){
        frame(x,y,13,12,honey);r(x+1,y+1,11,9,linen);
        r(x+3,y+3,7,5,c);r(x+2,y+2,2,2,c);r(x+8,y+2,2,2,c);
        r(x+4,y+4,1,1,linen);r(x+8,y+4,1,1,linen);r(x+5,y+6,3,2,rose[3]);
      }
      look('wilm-blocks',123,153,'Farm animal blocks','A cow under a pig under a chicken. The chicken has a very good view.',box(97,117,40,30));
      for(let i=0;i<29;i++){
        const x=247+noise(i,4)%55,y=142+noise(9,i)%44;
        const c=[teal[2],gold,rose[1],blue,linen][i%5];
        r(x,y,7,4,ink);r(x,y-1,6,4,c);r(x+1,y-2,1,1,c);r(x+4,y-2,1,1,c);r(x,y,5,1,'#ffffff88');
      }
      look('wilm-bricks',265,150,'LEGO bricks','The clear path through the bricks is exactly one little foot wide.',box(242,137,65,53));
      stairs(49,158,'parents',false,'loft','Kitchen stairs');
      if(time.bedtime||time.sleep){
        r(8,8,w-16,h-20,'#24205858');
        e(200,85,34,24,'#ffc97622');e(199,85,23,14,'#ffda932b');
      }
      return [[93,100],[253,99],[149,169],[222,152]];
    }
    function yard(){
      const poolEdge='#2b737d';
      area('Pool deck',8,8,335,250);
      area('Back steps',343,180,217,90);
      area('Side gate',8,256,150,136);
      area('Side yard',555,236,90,160);
      area('Back lawn',342,8,306,180);
      r(0,0,w,h,'#588b51');r(8,8,w-16,h-16,'#8fc85f');
      for(let i=0;i<860;i++){
        const x=10+noise(41,i)%(w-20),y=8+noise(i,142)%(h-22);
        r(x,y,5,1,i%2?'#a2d468':'#7bb450');
        r(x+2,y-1,1,1,'#6daf50');
        if(i%15===1){r(x+1,y-4,1,4,'#488a55');e(x+1,y-4,2,1,linen);r(x+1,y-4,1,1,gold);}
      }
      function fence(x,y,len){
        block('fence',x,y-2,len,5);
        beam(x,y-11,len,4);beam(x,y-4,len,4);
        for(let i=0;i<=len-5;i+=11){
          frame(x+i,y-16,6,18,honey);r(x+i+1,y-15,2,16,gold);r(x+i+1,y,5,1,wood);
        }
      }
      fence(4,29,w-8);beam(3,5,7,h-16);beam(w-9,5,7,h-16);fence(5,h-8,w-10);
      for(let i=0;i<17;i++){
        const x=18+38*i,b=23+noise(i,44)%7;
        e(x,b,22,9,'#306043');e(x,b-5,19,11,'#4d8c43');e(x-4,b-8,14,6,'#78a94b');
        for(let j=0;j<8;j++)r(x-13+noise(i,j)%24,b-11+noise(j,i)%6,2,1,'#bfd867');
      }
      tile(51,47,286,192,['#cfad86','#fae4b8','#f1d6a6']);
      // A pool with a tile rim, entry steps and two rails. Its moving light
      // follows game time without redrawing the surrounding lawn.
      frame(91,76,218,124,linen,poolEdge);frame(95,80,210,116,'#388ca5',teal[0]);
      r(99,83,202,110,'#48bed3');r(99,161,202,32,'#59d2cc');
      for(let x=99;x<300;x+=6){r(x,82,4,2,ice);r(x,194,4,1,ice);}
      for(let j=0;j<4;j++)r(101+j*8,114,7,45,["#9feadd","#85dbd8","#6ecfd8","#5cc7d5"][j]);
      for(const x of [254,267]){
        r(x,182,4,24,blue);r(x+1,180,2,25,linen);r(x+3,180,3,2,ice);
      }
      for(let j=0;j<3;j++)r(256,186+j*4,12,2,linen);
      block('water',91,76,218,124);
      motion.push(({rect:r,ellipse:e},clock)=>{
        for(let i=0;i<93;i++){
          const x=104+noise(i,4)%185+Math.sin(i+clock*.8)*4;
          const y=88+noise(i,13)%100+Math.sin(i+clock)*2;
          r(x,y,3+i%7,1,i%3?'#a3fff68f':'#f4fff6ca');
          if(i%4===0)r(x+4,y-2,3,1,'#b5fff2');
        }
        const x=201+Math.sin(clock*.28)*12,y=144+Math.sin(clock*.68)*3;
        e(x,y+2,14,9,'#29768a');e(x,y,14,8,rose[2]);e(x,y-1,8,5,'#3292a9');e(x,y,7,4,aqua);
        for(const d of [-1,1])r(x+d*11-1,y-3,3,7,linen);
      });
      look('wilm-pool',261,209,'Swimming pool','Water ticks into the skimmer. A pink ring drifts slowly toward the steps.',box(90,76,220,127));
      // Kayaks hang against the west wall, clear of the gate swing.
      for(let y=79;y<203;y+=5)r(9,y,34,4,y%2?wood:cedar);
      for(const [x,c] of [[18,'#fd9545'],[34,'#67dcc6']]){
        f([[x,82],[x+7,111],[x+7,166],[x,198],[x-7,167],[x-7,111]],ink);
        f([[x,88],[x+6,112],[x+6,166],[x,191],[x-6,166],[x-6,112]],c);
        r(x-4,109,2,59,'#fffde977');e(x,140,5,16,ink);e(x,140,3,12,'#4d5364');
        r(x-4,143,8,4,baltic);
        for(const y of [114,166])r(x-7,y,14,3,linen);
      }
      block('kayaks',9,79,34,125);
      look('wilm-kayaks',50,144,'Two kayaks','Two hulls hung up for the winter. There’s a line of dry sand along the seam of one seat.',box(9,79,34,125));
      // Walk around either side of the cutaway. The west gate stands open.
      for(let j=0;j<9;j++){
        const x=70+(j%2)*12,y=247+j*16;
        frame(x,y,29,10,'#c8c199','#7d805d');r(x+1,y+1,26,2,'#ebd9ac');
      }
      fence(8,275,57);fence(117,275,46);beam(60,260,6,49);
      sign(42,252,'POOL',teal[1]);
      look('wilm-gate',75,273,'Side gate','Lift the latch a little as you close it. You can walk straight to the pool from here.',box(53,253,15,56));
      for(let i=0;i<6;i++)frame(392+i%2*14,185+11*i,48,10,'#e3cfa9','#b29f7b');
      // The two back doors are distinct, including their return landings.
      const outer=(x,key,label)=>{
        frame(x-20,232,41,35,wood);frame(x-16,234,33,31,key==='garage'?cedar:teal[1]);
        for(const u of [x-13,x+1]){
          frame(u,236,12,18,time.night?gold:ice);r(u+1,242,10,1,blue);
          r(u,256,12,5,key==='garage'?wood:teal[0]);
        }
        r(x+10,254,3,3,gold);
        mats(x,225);f([[x-4,222],[x+5,222],[x,226]],linen);
        sign(x,266,label.toUpperCase(),teal[1]);
        portal(key,x,226,label,'parents','down',x,213,box(x-23,215,46,63));
      };
      frame(156,233,401,171,'#f6c188');
      block('house',156,233,401,170);
      for(let y=234;y<296;y+=5)r(157,y,399,1,cedar);
      frame(150,287,413,120,'#673444');
      for(let y=290;y<404;y+=8){
        r(151,y,411,6,y%3?'#a24f47':'#ab574a');
        for(let x=151+y%16;x<560;x+=16)r(x,y,1,6,'#733345');
      }
      for(const x of [180,286,338,488,525]){
        frame(x-13,241,26,27,wood);frame(x-11,243,22,22,time.night?gold:ice);
        r(x,244,1,21,wood);r(x-11,254,22,1,wood);r(x-15,265,30,3,honey);
      }
      outer(223,'garage','Garage');outer(421,'patio','Kitchen');
      for(const [y,c] of [[267,'#399c55'],[305,'#397fcf']]){
        frame(561,y,25,25,c);frame(558,y-3,31,6,c);r(564,y+5,2,17,'#ffffff56');
        for(const x of [564,581])e(x,y+25,3,3,ink);
        block('bin',561,y,25,27);
      }
      look('wilm-bins',597,301,'Side of the house','Green for trash. Blue for recycling.',box(559,263,32,70));
      if(time.night)r(0,0,w,h,'#24225c68');
      return [[366,141],[378,204],[63,186],[559,94],[593,151],[490,218]];
    }
    return {parents:ground,'parents-up':upstairs,'parents-yard':yard,'parents-loft':loft}[id]();
  }
  return {sizes,labels,draw};
})();
