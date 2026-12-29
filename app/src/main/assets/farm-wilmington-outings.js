/* The public beach is open in every year. A high school outing belongs to
   one particular half-hour on the Wilmington clock, wherever we walk next. */
'use strict';
window.FarmWilmingtonOutings=(()=>{
  const has=id=>id==='wrightsville';
  const site={wrightsville:'beach','food-court':'lunch','food-downtown':'movie'};
  const civil=t=>(t.year+FarmYears.age()-3)*10000+(t.month+1)*100+t.day;
  const partner=t=>civil(t)<20040101?'judy':'mandi';
  function date(t){
    if(!t.preview)return null;
    const stamp=civil(t),m=t.minutes;
    if(stamp<20020824||stamp>=20050815||FarmSchoolDays.at('hoggard',t).open)return null;
    const senior=stamp>=20040824;
    if(senior&&m>=1260&&m<1320)return null; // the hour behind the locked glass
    const dow=new Date(Date.UTC(Math.floor(stamp/10000),t.month,t.day)).getUTCDay();
    if((dow===6||dow===0||dow===3)&&m>=660&&m<840)return m>=690&&m<810?'lunch':'drive';
    if(dow===5&&m>=1080&&m<1260)return m>=1110&&m<1230?'movie':'drive';
    if([0,2,4,6].includes(dow)){
      if(m>=1110&&m<1140)return 'drive';
      const late=dow===4||dow===6;
      if(m>=1140&&m<(late?1410:1260))return 'beach';
    }
    return null;
  }
  function locals(id,t,local){
    const kind=site[id];
    if(!kind||kind!==date(t))return [];
    const stamp=civil(t),age=Math.floor(stamp/10000)-1987-Number(stamp%10000<114);
    const key=partner(t),judy=key==='judy';
    const [x,y]=kind==='beach'?[260,182]:kind==='movie'?[340,195]:[396,235];
    const pair=[
      local('school-jason','Jason',age,'Male','jason',{hair:3,facial:0,hat:0,glasses:0,shirtColor:'#38678b'}),
      local('school-'+key,judy?'Judy':'Mandi',age-1,'Female',judy?0:5,{hat:0,...FarmStudents.friends[key]})
    ];
    const lines={
      beach:['“Wait for the next wave. It sounds like a whole crowd clapping.”',
        judy?'“It’s so quiet. I keep thinking I can hear Nero running up the beach.”':'“Listen. You can hear the ocean even with both earphones in.”'],
      movie:['“I saved the ticket stubs. Want to see the one where they printed the date upside down?”',
        judy?'“I like the previews. He likes watching the projection booth light come on.”':'“We went in for the movie. Now we’re trying to find out who did the last song.”'],
      lunch:['“We split the pizza. We’re negotiating over the last garlic knot.”',
        judy?'“One straw for my drink. Two for his. He’s testing something.”':'“He got a pretzel and I got pizza. Somehow we’re both eating pizza.”']
    };
    pair[0].historyId='jason';
    return pair.map((p,i)=>({...p,wilmOuting:true,outing:kind,student:i?key:'jason',line:lines[kind][i],
      studentSeat:{x:x+i*(kind==='lunch'?56:18),y,face:i?'left':'right'}}));
  }
  function meet(p){return FarmStudents.meet(p);}
  // Share the school sprites, hand/earphone detail and personal space rules.
  // The visitor may catch up with them when they stop to talk.
  function stroll(map,kind){
    const old=map.stepActor;
    let lead,started,depart;
    const stops=kind==='beach'?[[260,182],[331,172],[385,197],[272,202],[170,185]]:
      [[340,195],[382,186],[414,205],[342,208]];
    map.stepActor=(a,args)=>{
      if(!a.person.wilmOuting)return old?.(a,args);
      const {dt,clock,animate,travel,player,pathTo}=args;
      if(a.person.walkOff){
        if(a.person.walkOff==='laugh')a.laughUntil=clock+1.7;
        delete a.person.walkOff;
        depart={start:clock,x:kind==='lunch'?344:player.x>315?218:398};
      }
      if(kind==='lunch'&&!depart){animate(a,0);return true;}
      started??=clock;
      const index=Math.floor((clock-started)/7)%stops.length;
      let [x,y]=stops[index];
      if(depart){
        x=depart.x;y=kind==='lunch'?188:207;
        if(kind==='lunch'&&clock-depart.start<3)x=a.person.studentSeat.x;
        if(kind!=='lunch'&&clock-depart.start>10)depart=null;
      }
      const friend=a.person.student!=='jason';
      if(!friend)lead=a;
      else if(lead&&!(kind==='lunch'&&depart&&clock-depart.start<3)){x=lead.x+18;y=lead.y;}
      const goal=a.detour?.[0]||{x,y};
      const moved=travel(a,goal.x,goal.y,dt*(friend?30:19),true);
      animate(a,moved);
      if(a.detour?.length&&Math.hypot(a.x-goal.x,a.y-goal.y)<1)a.detour.shift();
      if(!moved&&Math.hypot(x-a.x,y-a.y)>4&&clock>(a.retryAt||0)){
        a.detour=pathTo({x,y},null,a);a.retryAt=clock+1;
      }
      if(!moved)a.face=friend?'left':'right';
      a.linked=friend&&lead&&Math.abs(a.x-lead.x-18)<2&&Math.abs(a.y-lead.y)<2&&lead.walking;
      return true;
    };
  }
  function attach(id,t,map,a){
    const kind=site[id];
    if(!kind||date(t)!==kind)return map;
    if(kind==='movie')movie(map,a,t);
    if(kind==='lunch'){
      const table=map.blocks.find(b=>b.key==='table-2');
      Object.assign(table,{x:400,w:48});
      delete map.spots['table-2'];
      map.targets=map.targets.filter(o=>o.id!=='table-2');
      for(const x of [409,440]){
        a.box(x,211,6,12,'#c44942','#573142','#f2efe5');
        a.r(x+1,210,5,2,'#faf4de');a.r(x+3,205,1,6,'#f9e8c9');
      }
    }
    stroll(map,kind);
    return map;
  }
  const ink='#201c37',gold='#ffc363',cream='#fff0c5',ruby='#bb474c',mint='#85d7c8';
  const noise=(i,j)=>FarmArt.noise(i,j);
  const leave=['Keep walking',()=>closeModal(),'done'];
  function look(map,id,label,text,x,y,u,v,w,h){
    map.targets.push({id,label,text,x,y,wilmOuting:true,kind:'look',hitbox:{x:u,y:v,w,h}});
  }
  function movie(map,a,t){
    const {box,r,text,e}=a;
    // The sandwich board on the sidewalk leaves Thalian Hall's door clear.
    e(296,246,33,5,'#171b3955');box(270,213,52,34,ruby,ink,gold);
    box(273,216,46,28,ink,ruby);text(296,219,'TONIGHT',gold);
    text(296,228,'THE LAST',cream);text(296,236,'FERRY',cream);
    for(const x of [271,319])for(let y=216;y<245;y+=5)r(x,y,2,2,gold);
    map.blocks.push({key:'poster',x:270,y:235,w:52,h:12});
    look(map,'film','The Last Ferry','Two ticket stubs stick out of Jason’s pocket.',296,255,268,210,55,40);
    FarmWilmingtonCars.parking('movie',t,a.d,map.blocks,map.targets);
  }
  // A short original loop projected over the silhouettes of the seats.
  function screening(){
    const {show,canvas,animate,text}=FarmPage;
    const root=show('The Last Ferry',canvas(176,101,'A small ferry at dusk')+
      text('The projector clicks. Someone two rows down opens a bag of candy one very careful inch at a time.'),[leave]);
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    animate(root,(_,n,d)=>{
      if(still)n=4;
      const {r,e,f,box,line,fade}=FarmPlacesArt.kit(d.canvas);
      r(0,0,176,101,ink);box(8,6,160,79,'#100f24','#472a45');
      for(let x=0;x<176;x+=6){
        const drape=Math.min(x,176-x)<16?80:12;
        r(x,0,5,drape,'#662446');r(x,1,2,drape,'#92344a');
      }
      fade(14,52,['#4e5186','#97729a','#d78b9a','#feb378',gold]);
      e(110,43,10,10,cream);fade(52,80,['#58598c','#384978','#233357']);
      for(let i=0;i<14;i++)r(101+5*Math.sin(i+n*2),53+i*2,13+3*Math.sin(i*.7+n),1,'#ffb471');
      for(const x of [0,160])r(x,10,16,70,'#73273b');
      for(let j=0;j<9;j++){
        const x=17+j*5,y=35+noise(j,7)%13;
        r(x,y,5,53-y,ink);r(x+1,y+3,2,2,gold);
      }
      const x=36+(n*8)%105,y=62+Math.round(Math.sin(n*2));
      f([[x-15,y],[x+16,y],[x+11,y+6],[x-11,y+6]],ink);
      box(x-9,y-9,18,9,cream,ink);line(x-10,y-10,x+10,y-10,ink,2);
      for(let i=-6;i<=6;i+=4)r(x+i,y-6,2,3,ruby);
      r(x,y-16,1,7,ink);r(x+1,y-16,5,3,ruby);
      for(let i=0;i<4;i++)r(x-16+i*6,y+6+i%2,5,1,cream);
      for(let j=0;j<2;j++)for(let i=0;i<11;i++){
        const u=i*18+9*j,v=90+j*9;
        e(u,v,8,11,j?'#23122a':'#492143');
      }
      for(const x of [83,99])e(x,80,7,8,'#17112a');
      if(!still&&Math.floor(n*10)%4===1)r(16,14,144,66,'#fff2c507');
    });
  }
  function sea(a,t){
    const {r,e,f,fade,w,h}=a,night=t.night,dusk=t.minutes>=1020&&t.minutes<1140;
    const sand=night?'#937e8a':'#f8d18b',foam=night?'#97bfd5':'#fffade';
    r(0,0,w,h,sand);
    fade(0,80,night?['#111a43','#172454','#213469','#304879','#445889','#655c87','#9b6b89']:
      dusk?['#656396','#ad7093','#ee8e77','#ffac69','#fed38f']:['#388cce','#54abde','#73c5e3','#93d9e9','#f9eaca']);
    const sx=306,sy=night?38:dusk?59:28;
    if(night)for(let i=0;i<136;i++){
      const x=noise(i,86)%w,y=1+noise(i,3)%64;
      r(x,y,1,1,i%3?'#a5c5da':cream);
      if(i%21===0){r(x-1,y,3,1,cream);r(x,y-1,1,3,cream);}
    }
    for(const size of [48,37,27,21])e(sx,sy,size,size,night?'#c7eaff0b':'#fffbcb23');
    e(sx,sy,15,15,night?'#ffefbf':'#fffcd0');
    if(night){
      e(sx-6,sy-4,4,3,'#f3dbaa');e(sx-3,sy+5,3,3,'#f4deba');e(sx+7,sy+2,3,2,'#f2dcac');
    }
    for(let i=0;i<14;i++){
      const x=noise(i,100)%w,y=24+noise(i,64)%54,c=night?'#767aaa77':'#ffffdfad';
      e(x,y,25,2,c);e(x+9,y-3,12,3,c);e(x-14,y-1,15,2,c);
    }
    fade(80,160,night?['#202d59','#213c63','#224971','#25557a','#376383','#467895','#62859f']:
      ['#296893','#287fa4','#2a99b1','#39b0b9','#5bc1bb','#80cec6','#9ad8cb']);
    for(let i=0;i<820;i++){
      const x=noise(i,78)%w,y=81+noise(i,23)%80;
      const outside=Math.abs(x-sx)>(y-64)*.43;
      r(x,y,2+noise(i,1)%12,1,outside?(night?'#a5e7ff30':'#f3fff74a'):'#ffeabda1');
    }
    for(const x of [246,390,474,518]){
      const y=79+noise(x,2)%7;
      f([[x-7,y],[x+9,y],[x+5,y+3],[x-5,y+3]],ink);r(x-2,y-4,5,4,cream);
      r(x,y-9,1,7,ink);r(x,y-9,2,2,gold);
      if(night)for(let j=0;j<4;j++)r(x-2+j%2,y+5+j*2,3,1,'#ffb66899');
    }
    for(let x=0;x<w;x++){
      const y=157+Math.round(5*Math.sin(x*.036)+2*Math.sin(x*.113));
      r(x,y-7,1,28,night?'#806f88':'#d1b387');
      r(x,y-7,1,14,night?'#567897':'#97dcd3');
      r(x,y+3,1,3,foam);r(x,y+10+noise(x,71)%4,1,1,foam);
      for(const dy of [12,28]){
        const z=y-dy+4*Math.sin(x*.02+dy);
        r(x,z,1,2,night?'#4d7c98':'#70c1c3');
        if(noise(x,71)%9)r(x,z-1,1,noise(x,8)%3,foam);
      }
    }
    for(let i=0;i<1090;i++){
      const x=noise(i,47)%w,y=169+noise(i,80)%130;
      r(x,y,1+noise(i,10)%4,1,i%2?'#fff0b744':'#604c6e44');
    }
    // A long trail of bare footprints runs parallel to the foam.
    for(let j=0;j<45;j++){
      const x=109+j*9,y=196+6*Math.sin(j*.32)+4*(j%2);
      e(x,y,3,1,'#53354e50');r(x+3,y,1,1,'#4c364c82');
    }
  }
  function pier(a,t){
    const {r,e,box,f,line,text}=a;
    const wood=t.night?'#593951':'#89543a',lit=t.night?'#ac7670':'#e8aa69';
    for(let i=0;i<12;i++){
      const x=i*17,y=82+i;
      r(x,y,5,53-i*3,ink);r(x+1,y+6,1,46-i*3,lit);
      line(x,y,x+16,y+15,wood,2);line(x+17,y+2,x,y+15,ink,2);
      r(x,y-12,2,13,ink);r(x+2,y-12,1,11,lit);
      e(x,y+53-i*3,8,2,'#f1f7ff60');
      if(i%3===0){r(x,y-20,2,20,ink);e(x+1,y-20,3,3,gold);if(t.night)e(x+1,y-20,9,9,'#ffc97a2e');}
    }
    for(const z of [-12,-7,0,3])line(0,82+z,191,93+z,z===0?lit:ink,z===0?3:2);
    box(136,64,53,29,wood,ink,lit);
    for(const x of [140,151,162,173])box(x,71,9,12,t.night?gold:mint,ink,cream);
    f([[131,67],[143,54],[178,54],[194,68]],ink);f([[135,65],[144,56],[177,56],[190,66]],ruby);
    line(143,55,178,55,lit,2);text(160,59,'PIER',cream);
    // Angled stairway and a rescue float slung on the rail of the stand.
    e(75,192,39,7,'#382b5255');
    line(51,151,42,194,ink,4);line(87,151,94,194,ink,4);
    for(const x of [57,78])line(x,153,x+8,192,wood,4);
    for(let i=0;i<5;i++)box(56+i*2,159+i*7,24,4,lit,ink,cream);
    box(41,131,56,29,wood,ink,lit);
    for(let i=0;i<5;i++)r(43,135+i*5,52,1,lit);
    for(const x of [45,89])box(x,111,4,24,wood,ink,lit);
    f([[35,117],[44,106],[92,106],[103,117]],ink);box(35,116,68,4,ruby,ink,lit);
    f([[39,115],[46,108],[91,108],[99,115]],ruby);
    r(40,110,56,2,'#ffe799');box(49,136,40,13,cream,ink);text(69,140,'RESCUE',ruby);
    line(88,145,100,159,ink,6);line(89,145,100,158,'#e34b42',4);line(90,146,99,157,gold);
    r(80,95,2,15,ink);f([[82,95],[99,99],[82,103]],gold);
  }
  function walkover(a,t){
    const {r,box,e,line,f,text}=a;
    const wood=t.night?'#714856':'#bd7549',sand=t.night?'#695771':'#e5aa68',light=t.night?'#bf8d86':'#ffd69c';
    for(const x of [0,78,173,375,428,522]){
      e(x,284,95,54,sand);e(x-30,279,72,41,t.night?'#5a5067':'#ebb670');
      for(let i=0;i<50;i++){
        const u=x+noise(x,i)%129-64,y=247+noise(i,x)%60;
        const stalk=9+noise(i,2)%23;
        for(const spread of [-8,-3,4,9]){
          const v=u+spread+i%6,z=y-stalk+Math.abs(spread);
          line(u,y,v,z,t.night?'#313d52':'#788143',2);
          if(i%4===0)line(v,z,v+1,z-4,t.night?'#ca9484':'#eec16a',2);
        }
      }
    }
    f([[238,219],[322,219],[346,306],[214,306]],ink);
    for(let j=0;j<12;j++){
      const x=240-j*2,y=220+j*8;
      box(x,y,80+4*j,9,wood,ink,light);r(x+17,y+3,14+j%4,1,'#442f4666');
      for(const u of [x+5,x+75+4*j])r(u,y+3,2,2,ink);
    }
    for(const side of [-1,1]){
      for(let j=0;j<4;j++){
        const x=280+side*(41+j*7),y=220+j*26;
        box(x-4,y-22,9,28,wood,ink,light);
        box(x-5,y-23,11,5,light,ink,cream);
      }
      line(279+side*41,199,279+side*69,305,ink,5);line(280+side*41,200,280+side*69,305,light,2);
    }
    for(const x of [124,204])box(x,244,6,41,wood,ink,light);
    box(109,225,116,37,'#21596a',ink,cream);
    text(167,231,'WRIGHTSVILLE','#fff2c3',2);text(167,247,'BEACH',cream,2);
    box(239,284,82,18,ink,light);text(280,290,'WILMINGTON',cream);
    f([[277,297],[283,297],[280,300]],gold);
    // A small paved turnout by the dune crossing.
    box(413,230,154,80,t.night?'#4a425e':'#81777a',ink,light);
    for(const y of [239,288])r(424,y,113,2,'#f5d597');
    box(543,187,6,94,wood,ink,light);line(520,189,545,189,ink,3);
    box(514,191,18,6,cream,ink,gold);
    if(t.night){
      f([[514,196],[531,196],[565,278],[467,278]],'#ffce7824');
      e(523,197,18,16,'#ffe28c30');e(523,196,9,6,'#ffe99964');
    }
  }
  function beach(t){
    const w=560,h=306,night=t.night,canvas=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const a=FarmPlacesArt.kit(canvas),spawn={x:280,y:255};
    sea(a,t);pier(a,t);walkover(a,t);
    for(const [x,y] of [[370,204],[381,208],[390,202]]){
      a.e(x,y+1,5,2,'#32273d70');a.e(x,y,4,2,cream);a.r(x-2,y-2,5,1,'#f3b298');
      for(const u of [-2,0,2])a.r(x+u,y-1,1,2,'#c67e73');
    }
    const blocks=[{key:'rescue',x:40,y:159,w:61,h:36},{key:'dune-sign',x:110,y:233,w:110,h:46},
      {key:'west-rail',x:222,y:222,w:19,h:80},{key:'east-rail',x:319,y:222,w:19,h:80},
      {key:'lamp',x:542,y:265,w:7,h:16}];
    const targets=[{kind:'portal',id:'exit',label:'Wilmington streets',to:'crossroads',dir:'down',x:280,y:292,
      townLink:true,backToStreet:true,arrival:spawn,hitbox:{x:238,y:279,w:83,h:27}}];
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const map={name:'Wrightsville Beach',w,h,blocks,targets,seats:[],spots:{},spawn,bounds:{x:6,y:157,w:w-12,h:141},
      paint(d,p,n){
        d.drawImage(canvas,0,0);
        if(still)n=0;
        for(let i=0;i<64;i++){
          const v=83+noise(i,17)%67,x=306+(noise(i,90)%100-50)*(v-64)/100;
          const pulse=Math.sin(i+n*2);
          if(pulse>-.3)p.rect(x+2*pulse,v,4+6*pulse,1,night?'#fff0bd':'#fffcdf');
        }
        for(let i=0;i<90;i++){
          const x=108+i*5,v=160+5*Math.sin(x*.036)+2*Math.sin(x*.113)+3*Math.sin(n*1.5+x*.011);
          p.rect(x,v,6,1,night?'#c1e8f8':'#fffde7');
          if(i%3===0)p.rect(x+2,v+2+Math.sin(n+i),3,1,night?'#afe3e6':'#fff9e0');
        }
      }};
    look(map,'pier','Fishing pier','A fishing line catches the light, all the way from the rail to the water.',157,164,111,52,90,66);
    look(map,'tower','Lifeguard stand',night?'An empty chair, a rescue float and a few grains of sand caught on the steps.':'Someone has marked high tide with a little line in the sand.',76,205,33,97,74,99);
    look(map,'surf',night?'Moon on the Atlantic':'Sparkling water',night?
      'A path of moonlight reaches almost to your shoes. When you walk along the beach it follows you.':
      'Count the white lines. Before you can finish, another one rolls in.',306,167,236,21,145,138);
    look(map,'shells','Coquina shells','One pink, one pale yellow, one hardly bigger than a fingernail. The next wave nearly takes them back.',381,216,359,194,43,20);
    FarmWilmingtonCars.parking('beach',t,a.d,blocks,targets);
    return attach('wrightsville',t,map,a);
  }
  function use(o){
    if(o.id==='film')return FarmPage.scene(o.label,o.text,[['Watch the short',screening,'screen'],leave]);
    return FarmPage.scene(o.label,o.text,[leave]);
  }
  function make(id,t){return beach(t);}
  return {has,make,locals,meet,use,date,partner,attach};
})();
