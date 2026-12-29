/* Jarrod’s place in Wilmington. The same red door faces the street in both
   views. The carport is east of the house. The oak shades the west edge. */
'use strict';
window.FarmJarrod=(()=>{
  const yard='neighbor-jarrod-yard',house='neighbor-jarrod',up='neighbor-jarrod-up';
  const has=id=>id===yard||id===house||id===up;
  const ink='#202333',white='#fff7df',trim='#d4d7cd',red='#ba392e',siding='#2c3646';
  const noise=(x,y)=>FarmArt.noise(x,y,31);
  const end=['See you later',()=>closeModal(),'done'];
  const asJason=()=>FarmLife.role==='jason'&&!FarmYears.future();
  function christmas2026(t){
    const date=FarmDogs.day(t);
    return date>=20261220&&date<=20270102;
  }
  function arrival(id,from,t,note){
    // One heads-up at the door. Changing floors is still the same visit.
    if((id===house||id===up)&&from!==house&&from!==up&&asJason()&&christmas2026(t)&&!FarmSixQuest.reunited())
      note('Mrs. Drobot · “Jason, Jarrod and I both have COVID. You could catch it.”',8);
  }

  function wreath({e,r},x,y,radius){
    for(let j=0;j<20;j++){
      const u=x+Math.round(Math.sin(j*.314)*radius),v=y+Math.round(Math.cos(j*.314)*radius);
      e(u,v+1,2,2,'#192e2c');e(u,v,2,2,['#25533e','#347044','#478856'][j%3]);
      if(j%3===1)r(u,v-1,2,2,'#ffcc76');
    }
    for(const dx of [-3,1]){
      r(x+dx,y+radius-2,3,4,'#8e2c33');r(x+dx,y+radius-2,2,3,'#f64834');
      r(x+dx,y+radius+1,1,3,red);
    }
    r(x-1,y+radius,2,2,'#fca43e');
  }
  // At street scale keep the roofline, red door and separate carport readable.
  function cottage(a,x,y,t={}){
    const {r,e,f,line,box}=a,glass=t.night?'#ffd88a':'#67919d';
    e(x-13,y-4,45,4,'#37482f60');
    box(x-51,y-36,78,31,siding,ink);
    for(let i=x-49;i<x+26;i+=3)r(i,y-35,1,24,'#4a5967');
    r(x-50,y-11,76,5,'#9a5140');
    for(const dx of [-47,-9,14])r(x+dx,y-10,5,2,ink);
    for(const dx of [-51,25])r(x+dx,y-35,2,24,white);
    for(const [dx,h] of [[-42,17],[-11,9],[7,17]]){
      box(x+dx-1,y-32,13,h+2,white);
      r(x+dx+1,y-30,9,h-2,glass);r(x+dx+5,y-31,1,h,white);r(x+dx,y-28+(h>>2),11,1,white);
    }
    box(x-27,y-33,13,23,white);box(x-25,y-31,9,21,red);
    r(x-19,y-18,1,2,'#ffe394');r(x-30,y-28,2,3,'#fff7bb');
    e(x-21,y-26,3,3,'#317442');r(x-22,y-24,3,2,'#f85b47');
    for(let i=0;i<4;i++){r(x-27-i,y-10+i*2,13+2*i,2,'#7f3e36');r(x-27-i,y-10+i*2,13+2*i,1,'#d18a66');}
    f([[x-56,y-35],[x-48,y-65],[x+21,y-65],[x+31,y-35]],ink);
    for(let j=0;j<9;j++){
      const l=x-47-Math.floor(j*.88),w=68+Math.floor(j*1.88);
      r(l,y-64+j*3,w,3,j%2?'#4e5460':'#595d68');r(l,y-64+j*3,w,1,'#6d7180');
    }
    r(x-55,y-37,85,2,white);r(x-48,y-65,70,1,'#939397');
    f([[x+17,y-64],[x+22,y-59],[x-6,y-52]],'#18213e99');
    box(x+16,y-72,6,15,siding,trim);r(x+16,y-73,6,3,ink);
    for(let j=0;j<5;j++)e(x-51+j*5,y-9,5,6,j%2?'#41643c':'#517b43');
    box(x+32,y-22,25,18,'#302c35');r(x+32,y-24,2,21,white);r(x+55,y-24,2,21,white);
    for(const dx of [35,45]){
      box(x+dx,y-14,10,10,white);r(x+dx+2,y-13,6,3,'#485367');
      r(x+dx+1,y-8,2,2,red);r(x+dx+7,y-8,2,2,red);
    }
    f([[x+29,y-23],[x+44,y-38],[x+59,y-23]],siding);
    line(x+29,y-23,x+44,y-38,white);line(x+44,y-38,x+58,y-23,white);
    r(x+30,y-23,28,2,white);e(x+44,y-27,3,3,'#50834b');r(x+43,y-25,3,2,'#ef473b');
  }

  function hedge(a,x,y,w,h){
    const {r,e}=a;
    e(x+(w>>1),y,w>>1,4,'#25342b74');
    for(let i=6;i<w;i+=6){
      const m=h-3+noise(i,x)%6;
      e(x+i,y-(m>>1),8,m>>1,'#254533');
      e(x+i-1,y-(m>>1)-3,7,(m>>1)-2,'#37623b');
      for(let j=0;j<m+5;j++){
        const u=x+i-6+noise(i,j)%12,v=y-m+noise(j,i)%m;
        r(u,v,2+j%2,1+j%2,v<y-m*.6?['#457843','#628748','#78a350'][j%3]:['#1e3c36','#45683c','#345239'][j%3]);
      }
    }
  }
  function pine({r,e,line},x,y,h){
    r(x-2,y-h,6,h,'#463837');r(x-1,y-h,2,h,'#856344');
    for(let i=0;i<10;i++){
      const v=y-h+i*7,l=6+i*2;
      for(const dx of [-1,1]){
        line(x,v+5,x+dx*l,v+12,'#38383a',2);
        for(let j=0;j<5;j++){
          const u=x+dx*Math.round(l*j*.24),b=v+j+noise(i+j,x)%5;
          e(u,b,6,6,'#285344');e(u,b-4,6,4,['#38674a','#497e4b','#57834b'][j%3]);
          r(u-3,b-8,4,1,'#83a451');
        }
      }
    }
  }
  function oak({r,e,f,line},x,y){
    const bark='#503e38',lit='#855f47';
    e(x,y,36,7,'#2638215c');
    f([[x-20,y],[x-7,y-13],[x-4,y-52],[x-11,y-98],[x+3,y-97],[x+9,y-55],[x+7,y-16],[x+23,y]],bark);
    for(const [dx,dy,u,v] of [[-3,-63,-35,-85],[-7,-81,26,-112],[11,-96,57,-106],[-6,-77,-9,-137],[-3,-82,-45,-127],[45,-103,65,-124]]){
      for(let j=0;j<7;j++){
        const c=j===0?lit:j<4?'#674c40':bark;
        line(x+dx,y+dy+j,x+u,y+v+Math.floor(j/2),c,3);
      }
    }
    line(x-3,y-4,x+1,y-55,lit,3);line(x,y-54,x-4,y-79,lit,3);
    for(let i=0;i<95;i++){
      const u=x-60+noise(i,x)%132,v=y-148+noise(i,56)%52;
      e(u,v+8,15,10,'#224236');e(u,v,16,10,['#35633a','#46733d','#517e45'][i%3]);
      for(let j=0;j<10;j++)r(u-12+noise(i,j)%23,v-9+noise(j,i)%13,3+j%4,2,j%2?'#658943':'#7c9c4c');
    }
  }
  function windowAt({box,r,f},x,y,w,h,night){
    box(x-2,y-1,w+5,h+4,'#1d293b',ink);
    box(x,y,w,h,trim,white);r(x+3,y+3,w-6,h-6,night?'#e8a955':'#375665');
    if(night)r(x+4,y+4,w-8,h-9,'#ffe4a7');
    else{
      f([[x+3,y+3],[x+w-3,y+3],[x+w-3,y+h*.47],[x+3,y+h*.8]],'#6e90a0');
      for(let i=4;i<w-4;i+=3)r(x+i,y+3,2,3+noise(i,x)%(h-9),'#223a4599');
    }
    for(let i=1;i<3;i++)r(x+Math.round(w*i/3),y+2,1,h-4,trim);
    for(let i=1;i<(h>26?4:2);i++)r(x+2,y+Math.round(h*i/(h>26?4:2)),w-4,i===2?2:1,trim);
    r(x-2,y+h,w+4,2,white);
  }
  function facade(a,t){
    const {r,e,f,box,line}=a;
    e(150,154,110,8,'#41433766');
    // A raised brick plinth, four foundation vents and vertical dark siding.
    box(49,80,205,75,siding,ink);
    for(let i=51;i<252;i+=5){
      r(i,82,1,59,'#24303e');r(i+1,82,1,59,'#485463');
    }
    for(const x of [49,250])r(x,82,4,58,white);
    r(49,139,205,15,'#793d35');
    for(let y=140;y<154;y+=3)for(let x=50+(y%2)*4;x<249;x+=8)
      r(x,y,Math.min(7,253-x),2,['#8d503e','#a3654d','#804235','#9a5341'][noise(x,y)%4]);
    for(const x of [57,107,168,229]){box(x,143,13,6,'#22212a','#593232');r(x+2,145,9,1,'#4b3537');}
    r(50,138,203,2,'#927461');
    // The office faces the street through a pair of tied burgundy curtains.
    windowAt(a,70,95,25,34,t.night);
    for(const side of [-1,1]){
      const x=82+9*side;
      f([[x,98],[x-5*side,98],[x-side,114],[x-3*side,126],[x,126]],'#883644');
      r(x-(side>0?2:0),113,3,1,'#ebc16e');
    }
    r(73,112,19,2,trim);r(82,98,1,28,trim);
    windowAt(a,160,95,20,17,t.night);windowAt(a,213,95,21,34,t.night);
    // Downspout bends out over the last course of brick.
    r(248,83,4,62,trim);r(249,85,1,58,white);line(249,143,254,149,trim,3);
    box(114,94,24,49,white,ink);box(117,96,18,45,'#782432','#4b2534');
    for(const u of [118,126])for(const [v,h] of [[98,9],[109,14],[125,13]]){
      box(u,v,8,h,'#a83131','#79252b','#c24a38');r(u+1,v+1,1,h-2,'#b23834');
    }
    r(117,118,2,5,'#733d2d');e(118,120,1,1,'#db9449');r(117,119,2,1,white);
    wreath(a,126,108,5);
    if(t.night){e(105,105,23,21,'#ffb24e23');e(105,105,10,9,'#ffc74b44');}
    r(104,95,2,13,ink);box(101,101,8,11,ink,ink);r(102,102,6,7,t.night?'#ffe383':'#d7c393');
    r(104,101,1,9,ink);f([[100,101],[105,96],[110,101]],ink);
    r(49,86,205,8,'#101c2c7a');
    // The ridge is almost straight, with a small return at each end.
    f([[42,87],[53,24],[247,24],[261,87]],ink);
    for(let i=0;i<15;i++){
      const y=26+i*4,l=54-Math.floor(i*.78),right=246+Math.floor(i*.93);
      r(l,y,right-l,4,'#383f4c');
      for(let x=l-(i%2)*4;x<right;x+=9){
        const w=Math.min(8,right-x);
        if(x<l)continue;
        r(x,y,w,3,['#575c66','#535760','#62646b','#4b535e','#636970'][noise(x,i)%5]);
        r(x,y,w,1,'#a8a8a34f');
        r(x,y+2,Math.min(w,4),1,'#32394855');
      }
    }
    r(53,24,195,2,'#878484');
    f([[220,24],[246,24],[249,37],[180,51]],'#101b33be');
    box(238,8,13,28,siding,trim);r(239,10,10,26,siding);r(247,10,3,26,'#52617b');
    r(240,4,9,5,ink);r(239,6,11,1,'#696966');r(242,2,5,2,'#434548');
    r(43,86,218,5,ink);r(44,86,216,4,white);r(44,88,216,2,trim);
    for(let i=0;i<4;i++){
      const x=114-i,y=140+i*4,w=24+2*i;
      r(x,y,w,4,'#794034');r(x,y,w,2,'#d58a65');
      for(let u=x+5;u<x+w;u+=7)r(u,y,1,3,'#8b493b');
    }
    hedge(a,37,156,66,28);
    for(const x of [165,185,214,237])hedge(a,x,155,12,9);
  }
  function car({r,f,e,box,line},x,y,suv){
    const roof=y-(suv?34:28);
    e(x,y-2,24,4,'#1f20306e');
    for(const d of [-17,11])box(x+d,y-9,7,10,'#2a2831',ink);
    f([[x-21,y-4],[x-21,y-17],[x-15,roof],[x+15,roof],[x+21,y-17],[x+21,y-4]],ink);
    f([[x-19,y-5],[x-19,y-17],[x-14,roof+1],[x+14,roof+1],[x+19,y-17],[x+19,y-5]],'#e2e2db');
    if(suv)for(const d of [-12,9]){r(x+d,roof-2,4,3,ink);r(x+d+1,roof-3,2,3,trim);}
    f([[x-16,y-18],[x-13,roof+4],[x+13,roof+4],[x+16,y-18]],'#202f43');
    line(x-12,roof+5,x+12,roof+5,'#597082',2);
    line(x-6,roof+5,x-10,y-19,'#91a9b05c',3);
    r(x-18,y-18,36,3,white);r(x-4,roof+2,8,1,red);
    for(const d of [-1,1]){
      const l=x+(d<0?-19:10);
      box(l,y-16,10,5,'#cd3c37','#753337','#f7865d');
      r(l+(d<0?6:1),y-13,3,1,white);r(x+d*21-2,y-22,5,3,ink);
    }
    r(x-19,y-8,39,3,'#aab0b8');r(x-17,y-8,34,1,white);
    box(x-6,y-13,12,6,'#e6e6cb','#626674');r(x-4,y-11,8,1,'#627089');
    e(x,y-15,2,1,'#858c9b');r(x-11,y-4,22,1,'#545562');
  }
  function carport(a){
    const {r,e,box,line,f}=a;
    box(278,101,104,51,'#444247',ink);
    for(let x=281;x<378;x+=4)r(x,104,2,39,'#34353c');
    box(327,114,16,36,'#603829',trim,'#7c4934');box(329,117,12,13,'#55606a',ink);
    r(334,118,1,12,ink);r(330,123,10,1,ink);r(340,132,2,2,'#ffc775');
    f([[279,106],[291,109],[291,144],[279,154]],'#5b6065');
    f([[382,106],[369,109],[369,144],[382,154]],'#2e3035');
    r(278,142,104,12,'#73685f');
    car(a,305,155,true);car(a,354,155,false);
    for(const x of [277,379]){
      box(x,102,6,55,white,ink);r(x+3,104,2,51,trim);r(x-1,155,8,3,'#af9c84');
    }
    f([[270,106],[330,78],[391,106]],ink);
    f([[274,106],[330,81],[387,106]],siding);
    for(let i=-50;i<=50;i+=5){
      const y=83+Math.round(Math.abs(i)*.45);
      r(330+i,y,1,106-y,'#596676');
    }
    line(273,105,329,79,white,3);line(329,79,387,105,white,3);
    r(273,105,116,5,trim);r(273,105,116,3,white);
    wreath(a,330,93,7);
    for(const [x,c] of [[387,'#32885a'],[405,'#2d6dac']]){
      e(x+8,156,9,3,'#3d492d88');
      box(x,133,15,21,c,ink);box(x-1,130,17,5,c,ink);
      r(x+2,135,2,17,'#ffffff47');r(x+6,139,6,3,trim);
      for(const dx of [2,11])r(x+dx,152,3,5,ink);
    }
  }
  function garden(a,t){
    const {r,e,f,line,w,h}=a;
    a.horizon(98,t.night);
    r(0,98,w,h-98,'#92ac60');
    for(let i=0;i<1770;i++){
      const u=noise(i,88)%w,v=98+noise(0,i)%(h-98);
      r(u,v,2+i%7,1+i%2,['#8da355','#abc166','#8ca85c','#a0b85c'][i%4]);
      if(i%7===1){r(u+1,v-2,1,2,'#6e9149');r(u+2,v-3,1,2,'#f5d987');}
    }
    for(let i=0;i<23;i++){
      const x=noise(i,91)%w,y=100+noise(i,73)%21;
      pine(a,x,y,72+noise(i,34)%51);
    }
    for(let x=0;x<w;x+=7){
      r(x,107,6,29,'#916742');r(x,108,2,27,'#ac8054');
    }
    r(0,116,w,3,'#81563c');r(0,128,w,3,'#81563c');
    hedge(a,3,144,422,19);
    // The driveway meets the street on the right of the unbroken front lawn.
    f([[271,146],[385,146],[410,249],[255,249]],'#b7b1a4');
    f([[273,146],[383,146],[405,249],[259,249]],'#d3cbbb');
    for(let y=165;y<245;y+=28)r(272-(y-146)*.14,y,Math.round(115+(y-146)*.34),1,'#aba79c');
    line(331,149,332,247,'#aba79c');
    f([[0,171],[260,163],[257,197],[0,223]],'#1234404a');
    for(let i=0;i<110;i++)r(274+noise(i,98)%106,156+noise(i,97)%89,i%3+1,1,'#bbaf9c');
    for(const x of [8,26,269,406,418])pine(a,x,142,125+noise(x,51)%48);
    facade(a,t);carport(a);
    oak(a,20,151);
    for(let i=0;i<41;i++){
      const x=noise(i,26)%112,y=159+noise(i,20)%60;
      e(x,y,4+noise(i,31)%12,2,'#30472c26');r(x+3,y,3,1,i%2?'#c48034':'#885b2f');
    }
    r(0,243,w,20,'#686871');r(0,242,w,3,'#e1d9bf');r(254,242,155,3,'#bbb6a9');
    r(0,246,w,1,ink);for(let x=22;x<w;x+=45)r(x,258,20,1,'#efcb73');
    if(t.night)r(0,0,w,h,'#10174363');
    a.sign(126,242,'WILMINGTON','#30514d');f([[122,236],[130,236],[126,240]],white);
  }
  function make(id,t){
    if(id!==yard)return FarmJarrodHouse.make(id,t);
    const w=426,h=262,floor=document.createElement('canvas');
    floor.width=w;floor.height=h;garden(FarmPlacesArt.kit(floor),t);
    const spawn={x:126,y:207};
    const targets=[
      {kind:'portal',id:'exit',to:'crossroads',label:'Wilmington',x:126,y:242,dir:'down',
        arrival:spawn,hitbox:{x:92,y:231,w:68,h:30}},
      {kind:'look',id:'knock',jarrodHouse:true,to:house,label:'Knock on Jarrod’s door',
        x:126,y:156,arrival:{x:126,y:176},hitbox:{x:44,y:25,w:217,h:132}},
      {kind:'portal',id:'side-door',to:house,label:'Through the side door',x:332,y:153,dir:'up',
        arrival:{x:332,y:181,face:'down'},hitbox:{x:320,y:107,w:28,h:55}},
      {kind:'look',id:'carport',jarrodHouse:true,label:'The carport',x:366,y:166,
        hitbox:{x:348,y:73,w:72,h:87}}
    ];
    return {name:'Jarrod’s house',viewWidth:268,w,h,targets,bounds:{x:7,y:144,w:w-14,h:h-150},
      blocks:[{key:'oak',x:7,y:130,w:34,h:24},{key:'house',x:43,y:87,w:214,h:65},
        {key:'hedge',x:45,y:145,w:65,h:14},{key:'carport',x:275,y:112,w:50,h:47},
        {key:'carport',x:339,y:112,w:81,h:47}],
      seats:[],spots:{},spawn,paint(d){d.drawImage(floor,0,0);}};
  }
  function locals(id,t,local){
    if(id===yard)return [];
    const holiday=christmas2026(t);
    const age=t.year+FarmYears.age()-3-1987;
    if(id===up&&!holiday&&(age<0||FarmWilmingtonMusic.showtime(t)?.live||FarmTilt.state(t).friend==='jarrod'||
        FarmSchoolDays.ids.some(key=>{const school=FarmSchoolDays.at(key,t);return school.open&&school.grade>=6;})))return [];
    const frames=t.day%2===1;
    const person=id===up?local('neighbor-jarrod','Jarrod',age,'Male',2,{
      hair:1,hairColor:'#b54c24',glasses:frames?2:0,glassesColor:'#17171c',skin:'#f3bd9e',hat:0,
      facial:0,eyes:'#49726c',shirt:0,shirtColor:'#303443',pantsColor:'#405776'
    }):local('neighbor-cindy','Mrs. Drobot',64,'Female',1,{
      hair:17,hairColor:'#694433',glasses:0,hat:0,skin:'#efb890',shirt:11,shirtColor:'#598780',
      pantsColor:'#574658',eyes:'#534233'
    });
    person.jarrodHouse=true;
    person.jarrodHoliday=holiday&&!FarmSixQuest.reunited();
    return [person];
  }
  function sprite(d,p,actor,src,x,y,clock){
    // A tissue in hand, raised briefly for two small coughs. Keep feet planted.
    const {person,face}=actor,dir=face==='left'?-1:1;
    const cycle=(clock+(person.id==='past:neighbor-jarrod'?8:0))%15;
    const raise=cycle<1.25&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dip=raise&&((cycle>.2&&cycle<.42)||(cycle>.65&&cycle<.86))?2:0;
    if(dip){
      d.drawImage(src,0,20,24,12,x-12,y-11,24,12);
      d.drawImage(src,0,0,24,20,x-12+dir,y-31+dip,24,20);
    }else d.drawImage(src,x-12,y-31,24,32);
    if(face==='up')return;
    const tx=x+dir*(raise&&face==='down'?1:6),ty=y+(raise?-17+dip:-9);
    if(raise){
      p.rect(x+dir*5-2,y-15,5,6,ink);
      p.rect(x+dir*5-1,y-14,3,5,person.appearance.shirtColor);
    }
    p.rect(tx-2,ty,5,4,'#aebed1');p.rect(tx-2,ty-1,4,4,'#fffef4');
    p.rect(tx-1,ty-2,2,1,'#fffef4');p.rect(tx+dir-1,ty+2,3,2,person.appearance.skin);
    if(dip){
      p.rect(tx+dir*5,ty+1,2,1,white);p.rect(tx+dir*6,ty-2,1,1,white);
    }
  }
  function catchUp(p,t){
    const date=FarmDogs.day(t);
    const [hello,reply,back]=FarmPage.turn('jarrod-at-home',[
      ['Baby cakes! Where’s the rest of you?', 'Still at my jorb. I sent my head on ahead.', 'Tell your body I miss it.'],
      ['Bermp. Ba-dermp. Ba—', 'PSSHHT. There. Your binder solo.', 'You remembered the silent part.'],
      ['We gotta figure out when to boop.', 'Boop.', 'Look at us. Ahead of schedule.'],
      ['Bwooop. Who let you past the save point?', 'I’m the other controller. I’ve been here the whole time.', 'Oh man. Gimme that face. I missed it.'],
      ...(date>=20080201?[['Conjugal Burns is underrated.', 'Hang on. I’m gonna go outside and come back in.', 'CONJUGAL BURNS IS UNDERRATED.']]:[]),
      ['What’s sloshing around in that brain of yours?', 'Chicken soup. You want some?', 'Scoot over. I brought a straw.'],
      ['You still got that tape?', 'G’Wednesday? I’ve got three inches of it in my car.', 'THAT’S where the snare went.'],
      ['Wilkes. The rituals is over.', 'Drobot. Where is your body?', 'I left it at Grise. Got this one out of the lost and found.'],
      ...(date>=20261220?[['Did you get Mark’s amp to write music?', 'It wrote down my chair squeaking.', 'Leave that in. That’s the hook.']]:[]),
      ...(date>=20230623?[['How’s Luna?', 'She just promoted me to assistant baby cakes.', 'Oh, good. We’ll be working together.']]:[])
    ]);
    const jarrod=line=>'<div class="life-speaker">'+avatar(p,'life-portrait')+
      '<div><b>Jarrod</b>'+FarmPage.text(line)+'</div></div>';
    if(christmas2026(t)&&FarmSixQuest.reunited())
      return FarmPage.show(p.name,jarrod('I found Luna’s other boot in the amp.')+FarmPage.say('jason','What does it sound like?')+
        jarrod('G’Wednesday. In B flat.'),[...FarmSixQuest.offers(),end]);
    return FarmPage.show(p.name,jarrod(hello)+FarmPage.say('jason',reply)+jarrod(back),christmas2026(t)?[...FarmSixQuest.offers(),end]:[end]);
  }
  function meet(p,t=FarmDay.time()){
    const isJarrod=p.id==='past:neighbor-jarrod';
    if(isJarrod&&asJason())return catchUp(p,t);
    const holiday=christmas2026(t),gig=!holiday&&FarmWilmingtonMusic.showtime(t);
    if(gig?.live&&!isJarrod)return FarmPage.scene(p.name,'“He’s playing guitar on '+gig.name+' until ten. You can still catch them.”',[end]);
    const line=holiday&&!isJarrod?'He’s upstairs. I took him a cup of tea an hour ago. Bet it’s still there.':FarmPage.turn(p.id,isJarrod?[
      ...(gig?['We’re setting up on '+gig.name+' at five. You’ll know us by the shirts.']:[]),
      'Hang on. I’m trying to find the pick I had in my hand when you came in.',
      'Somebody taped a little arrow on my amp that says LESS. I’m taking it under advisement.',
      'I make drum and bass in the front room. Mom says she can tell when I’ve changed the kick because a different plate starts rattling in the kitchen.'
    ]:[
      'He’s upstairs. If you get to the end of the hall and it goes quiet, knock again. He’s got headphones on.',
      'That’s Danielle’s room. His sister doesn’t live here right now.',
      'I bought one little chicken for the kitchen. Apparently that’s how you tell everybody what to get you for Christmas.'
    ]);
    return FarmPage.show(p.name,'<div class="life-speaker">'+avatar(p,'life-portrait')+FarmPage.text('“'+line+'”')+'</div>',[end]);
  }
  function use(target,t){
    if(target.id==='knock')return FarmPage.scene('Jarrod’s house',
      christmas2026(t)?'The television goes quiet. You hear Mrs. Drobot in the kitchen.':'Somebody turns the television down. Mrs. Drobot calls from the kitchen, “Come on in!”',[
        ['Go inside',()=>FarmGame.visitPlace(house),'enter'],['Stay outside',closeModal,'wait']]);
    if(target.id==='carport')return FarmPage.scene('The carport',
      'Two white cars parked nose in. Between them there’s just room to get to the brown door.',[
        ['Go through the side door',()=>{closeModal();FarmGame.walkTo({kind:'portal',id:'side-door'});},'side'],
        ['Step away',closeModal]]);
    return FarmJarrodHouse.interact(target);
  }
  return {has,cottage,parents:FarmNeighborsArt.parents,make,locals,meet,use,christmas2026,arrival,sprite};
})();
