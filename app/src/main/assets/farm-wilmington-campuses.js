/* Wilmington schools. The street is along the south curb. The middle of each
   courtyard stays clear for walking between classes and catching up with friends. */
'use strict';
window.FarmCampuses=(()=>{
  const ink='#27263a',navy='#1e3864',blue='#699eca',glint='#c4e5e9',paper='#fff3cf',
    brick='#a55542',clay='#c4704f',brown='#723e38',sand='#dbac74',sun='#ffca48',
    pine='#1a5346',leaf='#569542',lime='#a8cd4d',red='#d94b41',shade='#2c294140';
  const names={'winter-park':'Winter Park Elementary','roland-grise':'Roland-Grise Middle','hoggard':'John T. Hoggard High'};
  const sheet=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
  const {noise}=FarmArt;

  function school(a,id,day){
    const {box,f,r,e,text,line,sign}=a;
    const winter=id==='winter-park',high=id==='hoggard';
    function masonry(x,y,w,h){
      box(x,y,w,h,high?'#ae7455':brick,brown,sand);
      for(let v=y+2;v<y+h-3;v+=4)for(let u=x+2+(v%8<4?4:0);u<x+w-8;u+=9){
        r(u,v,8,3,high?['#d99b68','#c4875c','#d28e62'][noise(u,v)%3]:
          [clay,'#bb6349','#d07852'][noise(u,v)%3]);
      }
      r(x,y+h-4,w,4,brown);r(x,y+h-4,w,1,sand);
    }
    function glass(x,y,n,h){
      box(x-2,y-2,12*n+3,h+5,ink,brown,paper);
      for(let j=0;j<n;j++){
        const u=x+12*j,lit=day.open&&noise(u,y)%5===0;
        r(u,y,11,h,lit?'#f5ae4b':'#315675');r(u,y,11,6,lit?'#ffe899':'#6398ae');
        r(u,y+6,11,1,ink);r(u+2,y+8,2,h-11,'#d5fcff67');r(u+11,y,1,h,'#cfcec0');
      }
    }
    const canopy=(x,y,w)=>{
      r(x+2,y+6,w,6,shade);box(x,y,w,7,'#c6c2b3',ink,paper);
      for(let j=x+8;j<x+w;j+=38){
        box(j,y+6,4,104-y,'#b8b6b5',ink,paper);r(j+1,y+7,1,99-y,paper);
      }
    };
    r(153,101,336,12,shade);
    if(winter){
      // Hip roof, recessed central stair, paired brick piers and the old name tablet.
      masonry(162,40,316,67);
      for(const x of [172,235,372,435]){
        glass(x,49,3,32);glass(x,90,3,11);
      }
      for(const x of [214,279,353,415])glass(x,49,1,32);
      f([[150,43],[192,17],[450,17],[490,43]],brown);
      f([[154,41],[192,18],[450,18],[486,41]],'#986957');
      for(let y=20;y<41;y+=4)r(192-(y-20),y,258+2*(y-20),1,'#bc8c6d');
      r(152,41,336,4,ink);r(155,41,330,1,sand);
      masonry(294,28,52,76);glass(304,45,3,18);
      f([[277,40],[320,13],[363,40]],brown);f([[281,38],[320,16],[359,38]],clay);
      box(290,25,61,12,paper,brown);text(320,29,'WINTER PARK',brown);
      for(const x of [290,344])masonry(x,41,7,64);
    }else if(!high){
      // The window wall sits at right angles to the projecting brick tower.
      masonry(160,26,179,81);box(335,26,146,82,'#bcc2bc',ink);
      for(const y of [32,72])glass(340,y,11,27);
      box(158,23,325,6,'#c9ccc3',ink,paper);masonry(207,16,39,93);
      box(204,14,45,5,paper,ink);r(246,26,8,76,shade);
      f([[214,28],[238,28],[238,51],[226,58],[214,51]],navy);
      r(220,33,3,16,paper);line(222,40,229,33,paper,3);line(222,40,229,47,paper,3);
      r(248,68,88,39,shade);canopy(142,62,357);
      sign(303,56,'ROLAND-GRISE',navy);
    }else{
      masonry(160,42,318,65);
      box(156,38,326,8,'#c1bdb4',ink,paper);
      glass(175,55,7,34);glass(415,55,4,34);
      // Approximate the entrance renovation for visits to the older school.
      if(day.year>=2019){
        masonry(252,28,145,79);glass(259,36,8,46);
        box(247,24,154,9,'#d2cdbd',ink,paper);
        f([[360,40],[370,40],[377,60],[384,40],[393,40],[382,71],[373,71]],navy);
        line(365,42,376,68,glint,2);line(376,68,388,42,glint,2);
      }else{
        glass(267,52,9,38);sign(394,49,'VIKINGS',navy);
      }
      canopy(144,68,205);
    }
    const doorY=winter?65:74;
    box(299,doorY,42,40,'#345270',ink,paper);
    for(const x of [301,320]){
      box(x,doorY+2,18,29,day.open?'#47768a':'#263952',ink,glint);
      r(x+3,doorY+4,3,13,'#b6f5f165');r(x+1,doorY+18,16,2,paper);r(x+12,doorY+15,2,7,sand);
    }
    for(let j=0;j<4;j++)box(292-3*j,97+3*j,56+6*j,4,'#ae9482',brown,paper);
    for(const x of [287,353]){
      line(x,89,x,108,ink,2);line(x,89,x+Math.sign(x-320)*5,103,paper,2);
    }
    for(const x of [165,187,251,363,424,449]){
      e(x+7,106,14,3,shade);e(x+6,102,12,6,pine);e(x+5,99,9,4,leaf);r(x+1,96,7,2,lime);
    }
  }

  function grounds(a,id,t){
    const {meadow,r,e,box,flowers,text,f,stamp,line}=a;
    meadow(61,t.night);
    // Main walk, a crossing path and the drop-off lane.
    for(const [x,y,w,h] of [[288,98,64,246],[93,153,471,33],[157,252,328,26]]){
      box(x,y,w,h,'#e5c693','#b58b65',paper);
      for(let i=0;i<w*h/130;i++)r(x+1+noise(i,y)%(w-5),y+1+noise(x,i)%(h-3),2,1,'#cca676');
    }
    for(let v=113;v<336;v+=20)if((v<152||v>186)&&(v<249||v>279))r(289,v,62,1,'#c3966e');
    for(let x=102;x<561;x+=26)if(x<288||x>352)r(x,154,1,31,'#cca676');
    for(const x of [26,78,141,494,547,610]){
      stamp('tree',x,90+noise(x,0)%9,1);flowers(x-14,103,7);
    }
    for(const x of [133,427]){
      if(window.FarmMaterials?.prop('bench',x+20,294,{block:'bench',target:x===133?'school-bench':undefined,w:46,h:22,label:'School bench'})!==false){
        e(x+18,295,27,4,shade);
        for(const u of [x,x+36])r(u,276,4,19,brown);
        for(const v of [273,278,284])box(x-3,v,46,6,clay,brown,sand);
      }
      flowers(x+41,297,5);
    }
    const high=id==='hoggard';
    if(high){
      e(226,287,22,24,navy);e(226,287,20,22,paper);
      line(219,270,225,281,navy,3);line(225,281,231,270,navy,3);
    }
    const schoolName=high?'JOHN T HOGGARD HIGH':id==='winter-park'?'WINTER PARK ELEMENTARY':'ROLAND-GRISE MIDDLE';
    const color=high?navy:id==='winter-park'?pine:'#61384b';
    for(const x of [185,269])box(x,298,6,18,sand,brown);
    box(176,286,104,18,paper,color);text(228,292,schoolName,color);
    flowers(203,317,11);box(0,342,640,18,'#64606c',ink,paper);
    for(let x=298;x<345;x+=8)r(x,344,5,16,paper);
    f([[314,325],[327,325],[320,333]],ink);
    a.sign(320,334,'WILMINGTON',color);
  }

  function recess(a,point,block,move){
    const {r,e,f,line,box,text}=a;
    // A four-square ball and the schoolyard chalk at the other end of the court.
    box(23,123,108,160,'#817887',ink,'#cdb3aa');
    for(let i=0;i<4;i++){
      const x=30+46*(i%2),y=130+38*(i>>1);
      box(x,y,47,39,['#b9665d','#5990a4','#6b9c74','#cda363'][i],paper);
      text(x+23,y+14,String(i+1),paper,2);
    }
    for(let i=0;i<8;i++){
      const x=[67,57,77,67,57,77,67,67][i],y=269-[0,1,1,2,3,3,4,5][i]*11;
      box(x,y,20,12,'#817887',glint);text(x+9,y+3,String(i+1),paper);
    }
    point('four-square','Four square',76,210,'Somebody wrote a tiny rule on the chalk line. “If you make up a rule you have to tell everybody BEFORE you serve.”',[29,129,96,78]);
    point('hopscotch','Hopscotch',77,284,'There’s a flat stone on three. Eight has a shoe print right in the middle.',[53,213,47,69]);
    e(550,216,73,97,'#bd8b52');e(550,216,70,94,'#e5b771');
    for(let i=0;i<130;i++){
      const x=noise(i,32)%120-60,y=noise(i,12)%172-86;
      if(x*x/4600+y*y/8500<1)r(550+x,216+y,3,1,i%2?'#dd9958':'#fcd38e');
    }
    for(const x of [508,589]){
      for(const side of [-1,1])line(x,110,x+side*13,174,navy,3);
    }
    box(505,109,90,5,red,ink,sun);
    for(const x of [532,564]){
      for(const offset of [-7,7])line(x+offset,114,x+offset,155,ink);
      box(x-10,154,21,5,red,ink,sun);e(x,169,11,3,shade);
    }
    block('swings',497,151,109,22);
    point('swings','The swings',546,182,'The chain on the left is wound up tight. Count how many times the seat spins before it stops.',[494,106,112,68]);
    for(const x of [507,539])box(x,210,5,56,blue,ink);
    for(let i=0;i<6;i++)r(510,224+7*i,30,3,navy);
    box(504,207,42,11,red,ink,sun);f([[500,207],[525,185],[550,207]],red);
    for(const off of [0,12]){
      line(545,214+off,575,250+off,ink,5);line(545,214+off,575,250+off,sun,3);
      line(575,250+off,597,250+off,ink,5);line(575,250+off,597,250+off,sun,3);
    }
    f([[545,219],[575,254],[598,254],[598,262],[575,262],[545,226]],'#eb843c');
    block('slide',506,238,94,31);
    point('slide','The slide',558,277,'The last six inches are polished almost white. A little drift of sand waits at the bottom.',[502,184,100,85]);
    move.push((d,p,n)=>{
      p.ellipse(53,181,6,2,shade);
      const v=175-Math.abs(Math.sin(n*3))*21;
      p.ellipse(53,v,5,5,brown);p.ellipse(53,v-1,4,4,red);p.rect(51,v-3,4,1,paper);
    });
  }
  function knights(a,point,block){
    const {r,e,f,line,box,text}=a;
    box(16,126,125,158,'#597977',ink,paper);box(22,132,113,146,'#68928b',paper);
    box(51,132,55,57,'#b4705c',paper);e(78,189,27,15,paper);e(78,189,25,13,'#68928b');
    line(23,246,134,246,paper);e(78,246,23,15,paper);e(78,246,21,13,'#68928b');
    box(75,99,6,55,navy,ink);box(51,92,55,30,paper,ink);
    box(68,101,20,16,paper,red);
    for(let i=0;i<6;i++)line(67+4*i,120,71+3*i,134,paper);
    e(78,120,13,4,red);e(78,119,11,2,ink);
    e(90,211,8,3,shade);e(90,205,7,7,ink);e(90,205,6,6,'#e88034');
    r(84,205,13,1,brown);line(87,200,93,210,brown);
    block('backboard',74,138,8,17);
    point('hoop','Basketball court',78,166,'The net is missing a knot. A ball drops straight through the side if you hit the square at just the right angle.',[46,91,64,68]);
    point('ball','The last shot',90,214,'From here, the hoop looks about as wide as the ball. From the foul line, it looks even smaller.',[71,189,38,33]);
    // Open instrument cases under the practice canopy.
    box(490,128,132,133,'#d5bda0',brown,paper);
    for(let x=493;x<620;x+=9)r(x,131,1,128,'#c4a88e');
    for(const x of [494,613])box(x,104,5,83,'#aec9c9',ink);
    box(483,101,145,8,navy,ink,glint);text(555,102,'KNIGHTS',paper);
    for(const x of [518,555,592]){
      e(x,174,16,4,shade);
      r(x,139,2,34,ink);line(x,165,x-8,174,ink,2);line(x,165,x+8,174,ink,2);
      box(x-12,132,26,17,navy,ink);box(x-8,131,18,14,paper,brown);
      for(let j=0;j<4;j++)r(x-6,134+2*j,14,1,'#88817b');
      r(x+2,134,1,6,ink);r(x,139,3,2,ink);block('music-stand',x-7,166,16,9);
    }
    point('music','Band practice',555,184,'The same four bars are circled on every music stand. On the last one somebody has written “WATCH HIM.”',[498,122,117,57]);
    box(504,218,77,26,navy,ink,blue);box(504,202,77,16,ink,navy);
    f([[546,229],[561,224],[561,236],[546,231]],sun);r(511,228,50,3,sun);r(566,225,9,9,sun);
    for(let x=530;x<544;x+=5){r(x,224,2,12,sun);r(x-1,224,4,2,paper);}
    r(559,222,3,16,paper);r(541,234,9,2,sun);r(509,227,6,4,paper);
    block('case',504,218,77,26);
    point('trumpet','Brass section',541,251,'The velvet lining has a perfect trumpet-shaped dent. A pencil fits exactly in the narrow end.',[501,201,84,44]);
  }

  // Car occupants belong to the junior and senior classes even on visits
  // during Jason’s freshman year. Cache their poses with the car body.
  function sedan(color,kind,beat,driverAge){
    const shy=kind==='note'&&beat===3;
    if(!(driverAge>=16))kind=null;
    const canvas=sheet(80,42),{r,e,f,box,line}=FarmPlacesArt.kit(canvas);
    e(40,37,37,4,shade);
    f([[5,33],[5,16],[14,16],[24,3],[51,3],[63,16],[75,19],[79,32]],ink);
    f([[7,32],[7,17],[16,17],[25,5],[51,5],[62,17],[74,20],[76,30]],color);
    box(21,6,35,15,'#31415b',ink);
    for(let i=0;i<2;i++){
      if(!kind||(kind==='drive'&&!i))continue;
      const x=i?47:30,y=14+(beat===i?1:0);
      const dir=shy?(i?1:-1):i&&kind!=='drive'?-1:1;
      r(x-5,18,12,5,i?blue:sun);
      const hair=kind==='mix'?(i?'#c37b44':ink):(i?ink:brown);
      e(x,y-1,6,6,hair);
      if(kind==='mix'&&i)r(x-5,y,11,7,hair);
      e(x+dir,y,4,4,kind==='mix'?(i?'#ffcb90':'#ad6246'):(i?'#db915a':'#ffd39f'));
      r(x+3*dir,y-1,1,2,ink);r(x+dir,y+2,2,1,brown);
      if(beat===i&&kind!=='drive')r(x+3*dir,y+1,1,1,paper);
      if(shy)r(x+dir*2-1,y+1,3,1,'#ff796a');
      if(kind==='mix'){
        r(x-3*dir,y-1,2,3,paper);line(x-3*dir,y+1,38,22,paper);
      }
    }
    r(37,6,3,17,ink);r(6,21,70,11,color);r(8,22,65,1,'#ffe9c193');r(7,30,69,2,ink);
    for(const x of [18,62]){
      e(x,32,7,7,ink);e(x,32,4,4,'#abb4bc');r(x-1,31,3,3,ink);
      r(x+6,24,6,2,paper);
    }
    r(6,23,4,5,red);r(71,23,6,4,paper);r(38,22,1,8,shade);
    if(kind==='note'&&!shy){
      const x=33+beat*5;
      // A folded note travels between the two windows until someone walks by.
      box(x-5,14,11,8,paper,ink);r(x-3,15,6,1,sand);
      r(x-2,16,2,2,red);r(x+1,16,2,2,red);r(x-1,17,3,2,red);r(x,19,1,1,red);
    }
    return canvas;
  }
  function vikings(a,point,block,move,day){
    const {r,e,f,line,box,text}=a;
    box(0,113,137,229,'#706c73',ink,'#aea597');
    for(let j=0;j<=4;j++)r(14,134+44*j,91,2,paper);
    for(let y=125;y<332;y+=17)r(123,y,2,9,sun);
    text(66,119,'STUDENT PARKING',paper);
    const students=[
      [red,16,'radio','Car radio','Two juniors sit in the car talking. The driver turns the volume down halfway through a story, then reaches over and turns it right back up for the chorus.'],
      [blue,17,'mix','One earbud each','Two seniors are listening to the same song, one earbud apiece. One of them mouths the wrong line and they both start laughing.'],
      ['#65af95',17,'note','A folded note','There’s a tiny red heart on the outside. As soon as you walk up, both seniors find something very interesting to look at out the opposite windows.']
    ];
    for(const [i,[color,age,kind,title,words]] of students.entries()){
      const y=164+i*44;
      r(13,y-14,5,21,sand);r(14,y-13,2,19,paper);
      if(!day.open&&i!==2)continue;
      const note=day.open&&kind==='note';
      const frames=(note?[0,1,2,3]:[0,1]).map(beat=>sedan(color,day.open&&kind,beat,age));
      block('parked-car',23,y-13,74,21);
      move.push((d,p,n,player)=>{
        const beat=Math.floor(n*1.5+i);
        const near=note&&player&&Math.hypot(player.x-58,player.y-y)<54;
        d.drawImage(frames[near?3:note?[0,1,2,1][beat%4]:beat%2],19,y-30);
      });
      if(day.open)point('car-'+kind,title,103,y,words,[20,y-30,79,40]);
    }
    if(day.open){
      const car=sedan('#edab47','drive',-1,17);
      move.push((d,p,n)=>d.drawImage(car,Math.floor(n*54%830)-80,320));
    }
    // The ditch is shallow but the bank is too steep for a shortcut.
    f([[571,94],[619,94],[617,289],[579,290]],'#896942');
    f([[576,94],[612,94],[611,286],[585,286]],'#b79151');
    f([[587,95],[605,95],[601,287],[590,287]],'#4c897f');
    for(let j=0;j<60;j++){
      const y=102+noise(j,26)%182,x=j%2?575:613;
      line(x,y,x+noise(j,31)%9-4,y-6-noise(j,48)%6,j%2?pine:leaf,2);
      r(x-2,y-3,4,1,lime);r(590+noise(j,23)%8,y,3,1,'#8ebfb0');
    }
    block('ditch',578,96,33,193);
    point('ditch','The ditch',564,225,'The grass bends where people stand. Down in the water a pine needle turns slowly in a little whirlpool.',[574,96,43,194]);
    for(const u of [487,521])box(u,101,4,42,navy,ink);
    box(479,92,55,33,navy,ink,glint);
    text(506,97,'VIKINGS',paper);text(506,107,'14  7',sun,2);
    block('scoreboard',480,136,53,8);
    point('score','Scoreboard',507,153,'The scoreboard still says fourteen to seven. The clock ran out a long time ago.',[478,91,57,54]);
  }

  function make(id,t){
    const w=640,h=360,day=FarmSchoolDays.at(id,t),spawn={x:320,y:309};
    const canvas=sheet(w,h),a=FarmPlacesArt.kit(canvas),blocks=[],move=[];
    const targets=[{kind:'portal',id:'exit',label:'Wilmington streets',to:'crossroads',dir:'down',x:320,y:335,
      townLink:true,backToStreet:true,arrival:spawn,hitbox:{x:284,y:322,w:72,h:38}}];
    const block=(key,x,y,w,h)=>blocks.push({key,x,y,w,h});
    function point(key,label,x,y,text,[u,v,w,h]){
      targets.push({kind:'look',id:'school-'+key,label,text,x,y,hitbox:{x:u,y:v,w,h}});
    }
    grounds(a,id,t);school(a,id,day);
    for(const x of [130,424])block('bench',x,281,46,10);
    block('school-sign',176,298,104,17);
    point('doors',names[id],320,118,day.open?'You can hear a whole roomful of chairs scraping across the floor. Then one last chair.':
      'The doors are locked. Cup your hands around your eyes and you can see the far end of the hall.',[268,32,104,78]);
    point('bench','Under the trees',151,303,'A line of initials runs along the bottom slat. The last two letters are still the color of fresh wood.',[129,272,51,22]);
    if(id==='winter-park')recess(a,point,block,day.open?move:[]);
    else if(id==='roland-grise')knights(a,point,block);
    else{
      vikings(a,point,block,move,day);
      FarmWilmingtonCars.parking('hoggard',t,a.d,blocks,targets);
    }
    return {name:names[id],w,h,targets,blocks,seats:[],spots:{},spawn,bounds:{x:8,y:108,w:624,h:235},
      paint(d,p,n,time,sprites,player){
        d.drawImage(canvas,0,0);
        for(const effect of move)effect(d,p,n,player);
        if(t.night)p.rect(0,0,w,h,'#19143872');
      }};
  }
  return {make};
})();
