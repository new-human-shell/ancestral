/* Susie and Mark’s house in Wilmington. North is the back of the house.
   The main stair and the little loft stair never connect on the upper floor. */
'use strict';
window.FarmWilmington=(()=>{
  const sizes={parents:[656,336],'parents-up':[678,256],'parents-loft':[418,236],'parents-yard':[732,638]};
  const labels={parents:'Wilmington · Downstairs','parents-up':'Upstairs landing','parents-loft':'The loft','parents-yard':'House & yard'};
  function draw(a){
    if(a.id==='parents-yard')return FarmWilmingtonExterior(a);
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
    function ground(){return FarmWilmingtonGround(a,{door,pager});}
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
      if(shared)FarmNight.receiver(a,28,73);
      else{
        lamp(28,73,!time.late);
        frame(19,70,12,7,teal[2]);r(22,70,6,1,ink);r(23,67,4,4,milk);r(22,66,3,2,linen);
      }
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
      // Leave a clear walk across the foot of the stairs. One spiral-bound
      // book faces out, with the same brown puppy as the cover in your hand.
      books(308,204,1);
      frame(316,175,14,16,'#f5d298');r(318,177,9,1,red);r(318,188,9,1,teal[1]);
      for(let y=177;y<190;y+=3)r(315,y,3,1,linen);
      f([[318,183],[323,180],[322,179],[325,180],[325,182],[328,181],[326,184],[327,187],[322,186],[322,184],[318,185]],wood);
      r(322,182,1,1,ink);r(318,183,1,1,ink);
      r(329,172,1,5,linen);r(327,174,5,1,linen);
      // A tabbed folder on the shelf below the spiral binding.
      frame(313,193,16,8,'#f3cf85');r(313,192,6,2,ink);r(314,193,4,1,gold);
      r(321,195,6,2,'#d4692c');r(321,198,6,1,teal[1]);r(315,196,4,1,wood);
      look('wilm-puppy-love',323,215,'Upstairs bookcase','Puppy Love and a manila folder',box(305,163,36,44));
      const shared=FarmWilmingtonVisit.bedtime(time);
      area(shared?'Family bedroom':'Jason & Mei’s room',8,0,172,156);
      paper(8,172,'#f6ce93','#dea672');windowAt(28,['#1d2537',baltic,'#435b83',blue]);
      picture(79,8);rug(32,64,95,66,violet);
      if(!time.night)for(const x of [18,29]){
        f([[x,11],[x+9,11],[x+38,104],[x+23,104]],'#fff1a954');
      }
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
      look('wilm-cans',128,82,shared?'Door side':'Jason’s side','Two empty beer cans. The door is a few steps away.',box(117,49,24,27));
      area('Ramya’s room',184,0,164,156);
      paper(186,160,'#b9c9e7','#8da9ce');windowAt(221,violet);windowAt(313,violet);picture(268,11,true);
      rug(204,65,115,69,teal);
      rabbitBed();prop('basket',322,98,16,9);
      if(!shared)spot('ramya',263,73,117);
      if(!shared)berth('wilm-blue','Ramya’s rabbit quilt',['ramya'],263,117,74,39);
      else look('wilm-blue',263,117,'Rabbit quilt','Ramya took her pillow next door.',box(226,72,74,39));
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
    function loft(){return FarmWilmingtonLoft(a,berth);}
    return {parents:ground,'parents-up':upstairs,'parents-loft':loft}[id]();
  }
  return {sizes,labels,draw};
})();
