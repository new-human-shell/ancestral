/* London on foot. One continuous floor, with distance compressed to keep
   stations, river crossings and the Temple Bar boundary in walking range. */
'use strict';
window.FarmLondon=(()=>{
  const bounds={w:2540,h:1360},border=1350;
  const nodes=[
    ['paddington',170,346,'Paddington','Paddington'],
    ['hyde',249,707,'Hyde Park','Hyde Park Corner'],
    ['palace',564,968,'Buckingham Palace',''],
    ['victoria',545,1190,'Victoria Station','Victoria'],
    ['piccadilly',686,753,'Piccadilly Circus','Piccadilly Circus'],
    ['soho',726,424,'Soho',''],
    ['chinatown',828,585,'Chinatown',''],
    ['trafalgar',886,796,'Trafalgar Square',''],
    ['bloom',963,322,'British Museum',''],
    ['covent',1093,612,'Covent Garden','Covent Garden'],
    ['westminster',957,1054,'Big Ben','Westminster'],
    ['eye',1191,1234,'London Eye',''],
    ['islington',1578,158,'Islington','Angel'],
    ['arms',1428,348,'The Queen’s Arms',''],
    ['pub',1465,541,'The Cock and Gobbler',''],
    ['wick',1619,485,'Wickersham’s Clocks',''],
    ['city',1532,735,'St Paul’s Cathedral','St Paul’s'],
    ['host',1774,332,'Youth hostel',''],
    ['jewry',1798,552,'Old Jewry',''],
    ['moorgate',1982,399,'Moorgate · WeWork','Moorgate'],
    ['bank',2006,594,'Bank of England','Bank'],
    ['lane',1997,777,'New Court',''],
    ['eat',1748,747,'EAT',''],
    ['ankles',2299,533,'Shakespeare’s Ankles',''],
    ['tower',2255,777,'Tower of London','Tower Hill'],
    ['bridge',2392,1004,'Tower Bridge','']
  ].map(([id,x,y,name,station])=>({id,x,y,name,station}));
  const byId=id=>nodes.find(s=>s.id===id),has=id=>id==='london-city'||id==='london-bank'||!!window.FarmSquareMile?.has(id);
  const bankIds=['paddington','hyde','piccadilly','covent','westminster','moorgate','bank','tower','islington'];
  const river=x=>{
    const points=[[0,1520],[600,1450],[818,1250],[957,1142],[1030,1138],[1191,1041],[1450,920],[1800,897],[2160,949],[2540,949]];
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[u,v]=points[i];
      if(x<=u)return Math.round(b+(x-a)*(v-b)/(u-a));
    }
    return 949;
  };
  const bridges=[963,1190,1510,1996,2392];
  let guideTo=null,front=null;
  function here(){
    const s=FarmGame.inspect(),p=s.player;
    if(window.FarmSquareMile?.has(s.area))return FarmSquareMile.key(s.area);
    if(s.area==='london-bank')return 'bank';
    if(!has(s.area))return s.area==='london-river'?'eye':'westminster';
    return nodes.reduce((a,b)=>Math.hypot(p.x-b.x,p.y-b.y-20)<Math.hypot(p.x-a.x,p.y-a.y-20)?b:a).id;
  }
  function travel(id){
    const s=byId(id);if(!s)return;
    guideTo=null;
    FarmGame.standWhere({scene:'inside',map:'london-city',x:entrance(s)?.x??s.x,y:s.y+34,face:'down'});
    FarmGame.note(s.name,3);
  }
  function guide(id){
    const s=byId(id);if(!s)return;
    if(modal.open)closeModal();
    if(FarmGame.inspect().area!=='london-city')travel(here());
    guideTo=s;FarmGame.note('On foot · '+s.name,3);
  }
  function map(){FarmLondonMap.open(null);}
  const hasMap=()=>FarmTowns.key==='london';
  function underfoot(p){
    return p.x>=border&&p.y>=265&&p.y<=river(p.x)-26&&(p.x<2175||p.x<2410&&p.y>=395&&p.y<=625);
  }
  function tick(p){
    const inside=underfoot(p);
    if(front!==null&&inside!==front)FarmGame.note(inside?'Now entering City of London':'Leaving City of London',4);
    front=inside;
    if(guideTo&&Math.hypot(guideTo.x-p.x,guideTo.y+12-p.y)<27){
      FarmGame.note(guideTo.name,3);guideTo=null;
    }
  }
  function compass(a,p,c,w,h){
    if(!guideTo)return;
    let x=guideTo.x,y=guideTo.y+12;
    if((p.y>river(p.x))!==(y>river(x))){
      const cross=bridges.reduce((best,u)=>Math.abs(u-p.x)+Math.abs(x-u)<Math.abs(best-p.x)+Math.abs(x-best)?u:best);
      x=cross;y=river(x)+(p.y>river(p.x)?-49:49);
    }
    const dx=x-p.x,dy=y-p.y,n=Math.hypot(dx,dy)||1;
    const u=Math.max(c.x+13,Math.min(c.x+w-13,p.x+dx/n*40)),v=Math.max(c.y+24,Math.min(c.y+h-16,p.y-10+dy/n*40));
    a.ellipse(u,v,10,10,'#192e4a');a.ellipse(u,v,9,9,'#fbcd58');
    a.poly([[8,0],[-5,6],[-2,0],[-5,-6]].map(([x,y])=>[u+(dx*x-dy*y)/n,v+(dy*x+dx*y)/n]),'#5c2a2c');
  }
  const ink='#212339',cream='#fff1c5',red='#bb3436',gold='#ffc05b',blue='#223e70';
  const east=s=>s.x>border||s.id==='eye';
  const art=s=>east(s)?FarmLondonEast:FarmLondonWest;
  const noise=(i,j)=>FarmArt.noise(i,j);
  function roundel(a,x,y){
    a.r(x-2,y-22,4,23,ink);
    a.e(x,y-20,11,11,red);a.e(x,y-20,7,7,cream);
    a.box(x-15,y-25,31,10,blue,ink);a.text(x,y-23,'TUBE',cream);
  }
  function atm(a,x,y){
    a.box(x-18,y-29,37,30,'#115342',ink,'#92dcbb');
    a.box(x-22,y-41,45,20,'#127652',ink,'#44ac75');
    a.text(x-2,y-36,'BANK','#fff');a.text(x+13,y-39,'TM','#fff');
    a.text(x,y-29,'MACHINE','#fff');
    a.box(x-14,y-19,19,11,'#9ff3ad');
    a.r(x-11,y-16,11,1,ink);a.r(x-11,y-13,6,1,ink);a.r(x+7,y-15,8,2,cream);
    for(let i=0;i<6;i++)a.r(x+7+i%3*3,y-10+3*Math.floor(i/3),2,2,cream);
    a.r(x-11,y-6,12,2,ink);
  }
  // Keep the approaches level with the pavement. St Paul's has three
  // doors, and the bridge engine room sits beside the open footpath.
  function entrance({id,x}){
    const to=id==='bank'?'london-bank':window.FarmSquareMile?.ids.includes(id)?'london-room-'+id:'';
    if(!to)return;
    if(id==='bridge')x+=32;
    return {to,x,paper:x+(id==='city'?-43:31)};
  }
  function notice({r,box,e},x,y,night){
    if(night)e(x,y-21,15,13,'#ffc15c34');
    r(x-11,y-26,23,3,ink);r(x-10,y-25,21,1,gold);
    if(night){
      box(x-6,y-28,13,5,'#f3a747',ink,gold);
      r(x-4,y-24,9,2,'#fff3bb');
    }
    for(const dx of [-6,6])r(x+dx,y-23,1,4,ink);
    box(x-10,y-20,21,23,'#854932',ink,gold);
    box(x-8,y-18,17,19,cream,'#d39655','#fffbe2');
    for(let j=0;j<3;j++)r(x-5,y-14+j*3,10-j,1,'#684036');
    e(x+4,y-4,2,2,'#92293c');r(x+3,y-5,2,1,'#ff8261');
  }
  function pave(a,x,y,w,h){
    const dark=x>=border;
    a.r(x-3,y-3,w+6,h+6,dark?'#262733':'#a37d66');
    a.r(x,y,w,h,dark?'#5e5c66':'#cea68c');
    for(let i=0;i<h;i+=6)for(let j=0;j<w;j+=13){
      const k=noise(i+y,x+j)%4;
      a.r(x+j,y+i,12,5,(dark?['#73717a','#686773','#727080','#676270']:['#e6c59a','#e1bc8e','#deb58c','#ecd29f'])[k]);
    }
  }
  // Local streets share their walkable geometry with the phone map.
  function landscape(a,t,blocks){
    const {r,e,w,h,box,text,line}=a;
    r(0,0,border,h,'#9dbf75');r(border,0,w-border,h,'#4b5258');
    for(let i=0;i<21000;i++){
      const x=noise(i,1)%w,y=noise(i,2)%h;
      r(x,y,2+i%5,2,x<border?i%2?'#80ad62':'#b2ce7e':i%2?'#565865':'#414953');
    }
    for(let i=0;i<2;i++){
      const lo=i?border:0,hi=i?w:border;
      for(const y of [200,382,478,639,815,988,1091,1274])pave(a,lo,y,hi-lo,28);
      for(const s of nodes)if((s.x>=border)===!!i){
        const x=s.x,y=s.y;
        pave(a,x-102,y+3,204,48);
        pave(a,x-103,y-129,26,180);
        pave(a,x+80,y-129,26,180);
      }
    }
    // Terraces seen over the garden walls, street trees and iron lamp posts.
    for(let y=141;y<1320;y+=172)for(let x=59;x<w;x+=120){
      if(y>river(x)-45||Math.abs(x-border)<67||nodes.some(s=>Math.abs(s.x-x)<143&&Math.abs(s.y-y+23)<147))continue;
      const dark=x>=border;
      if((noise(x,y)%3===1&&!dark)||x<370&&y>432){
        a.stamp('tree',x,y,1);a.flowers(x-20,y+7,8);
        blocks.push({key:'tree',x:x-6,y:y-5,w:12,h:6});continue;
      }
      const c=dark?'#383947':noise(x,4)%2?'#9d5250':'#b17a57';
      e(x,y,51,4,'#1a183655');box(x-39,y-65,78,65,c,ink,'#dc9970');
      for(let j=0;j<3;j++)for(let k=0;k<5;k++){
        const l=x-34+14*k,v=y-55+j*18;
        box(l,v,9,12,dark?noise(k,j)%6===0?'#cca370':'#252a39':t.night?'#ffd48a':'#89c9ce');
        r(l+4,v,1,12,c);r(l-1,v+11,11,2,dark?'#696872':'#ffcc93');
      }
      box(x-43,y-71,86,9,dark?'#646373':'#664954',ink,'#b89a86');
      for(const j of [-1,1])box(x+j*27,y-82,7,12,c);
      blocks.push({key:'terrace',x:x-39,y:y-57,w:78,h:57});
    }
    for(let x=0;x<w;x+=6){
      const y=river(x);
      r(x,y-36,6,72,'#292e47');r(x,y-32,6,64,x<border?'#458ea6':'#30455d');
      r(x,y-30+noise(x,y)%59,6,2,'#8bc7ca');
      if(!bridges.some(u=>Math.abs(u-x-3)<18))blocks.push({key:'thames',x,y:y-32,w:6,h:64});
    }
    // Loose cobbles on dry ground, clear of the bridge approaches.
    for(const x of [915,1062,1261,1604,1841,2120,2333]){
      for(const [kind,dx,dy,size] of [['limestone',-16,-43,.5],['sandstone',3,-39,.35],['granite',13,49,.6]]){
        const u=x+dx,y=river(u)+dy;
        if(window.FarmMaterials?.prop(kind,u,y,{w:18,h:14,size})!==false)FarmTown.creekStone({rect:r,ellipse:e},{kind,x:u,y});
      }
    }
    for(const x of bridges.slice(0,-1)){
      const y=river(x);box(x-19,y-45,39,91,'#977f77',ink,cream);
      for(let j=-41;j<=42;j+=7)r(x-16,y+j,33,6,'#d6bba0');
      for(const j of [-18,17])r(x+j,y-44,2,88,ink);
    }
    for(let x=85;x<w;x+=143)for(let y=193;y<h;y+=186){
      if(Math.abs(river(x)-y)<58||nodes.some(s=>Math.abs(s.x-x)<103&&Math.abs(s.y-y)<130))continue;
      r(x-1,y-25,3,26,ink);box(x-5,y-32,11,12,gold,ink,cream);a.f([[x-7,y-32],[x,y-39],[x+7,y-32]],ink);
      if(x<border)a.flowers(x+5,y,5);
      else e(x,y-26,12,12,'#ecab4622');
    }
    for(let y=275;y<938;y+=55)FarmLondonEast.draw(a,'dragon',border,y,t);
    a.sign(border,664,'CITY OF LONDON','#682734');
    for(const s of nodes){
      const {x,y,id}=s;
      if(id==='wick')window.FarmSquareMile?.shop(a,x,y);
      else art(s).draw(a,id,x,y,t);
      if(id!=='bridge')blocks.push({key:id,x:x-72,y:y-89,w:144,h:90});
      if(s.station)roundel(a,x-68,y+24);
      if(bankIds.includes(id))atm(a,x+68,y+24);
      const short={city:'ST PAULS',moorgate:'MOORGATE',eye:'LONDON EYE',bloom:'BRITISH MUSEUM',tower:'THE TOWER'};
      const entry=entrance(s);
      if(entry){
        // The other shops already have lettering just above their doors.
        if(id==='bridge'){
          const u=entry.x;
          box(u-13,y-30,27,31,blue,ink,cream);box(u-9,y-26,19,25,'#355869',ink,gold);
          e(u,y-18,6,6,ink);e(u,y-18,5,5,gold);e(u,y-18,4,4,'#95d1ce');
          r(u+4,y-9,3,2,gold);r(u-15,y,31,3,ink);r(u-14,y,29,1,cream);
          a.sign(x,y-54,'TOWER BRIDGE',blue);
        }else if(['city','tower','moorgate'].includes(id))a.sign(x,y-45,short[id],'#422d42');
      }else a.sign(x,y-9,short[id]||s.name.toUpperCase(),east(s)?'#422d42':'#205650');
    }
    for(const x of [122,405,576,868,1120,1379,1689,1940,2188]){
      if(x>1290)FarmLondonEast.draw(a,'dragon',x,river(x)-44,t);
    }
    a.sign(883,1093,'JUNCTION',blue);a.sign(1254,1261,'THAMES',blue);
    if(t.night)r(0,0,w,h,'#16143544');
    // The notices have their own lamps. A broken reflection marks the
    // wet threshold, keeping the walkable door distinct from the paper.
    for(const s of nodes){
      const entry=entrance(s);
      if(!entry)continue;
      const {x,paper}=entry,y=s.y;
      notice(a,paper,y,t.night);
      if(!underfoot(s))continue;
      const tint=t.night?'#ffca7573':'#e2edff3b';
      e(x,y+8,19,5,t.night?'#ffc06026':'#d1efff16');
      r(x-10,y+1,21,1,tint);
      for(let j=0;j<6;j++){
        const width=12-j*2;
        r(x-(width>>1)+noise(x,j)%7-3,y+4+j*2,width,1,tint);
      }
      if(t.night){
        e(paper,y+10,12,4,'#ffb6462d');
        for(let j=0;j<4;j++)r(paper-4+noise(y,j)%5,y+6+3*j,7-j,1,'#ffdf955c');
      }
    }
  }
  const pedestrians=[
    ['Theatre usher',791,800,'Oi! Curtain’s in five. You’re going the wrong way.'],
    ['Commuter',2011,449,'Backpack on the front, mate. The train’s absolutely rammed.'],
    ['Market trader',1088,668,'What are you on about? This is the *short* queue.'],
    ['Night porter',1458,596,'Lovely weather. Nearly saw the sun on Tuesday.'],
    ['Busker',946,1092,'Cheers, love. Any requests that aren’t for the rain to stop?']
  ];
  function locals(id,t,local){
    if(window.FarmSquareMile?.has(id))return FarmSquareMile.locals(id,local);
    if(id==='london-bank')return [];
    const people=pedestrians.map(([name],i)=>({...local('ldn-'+i,name,25+i*6,i%2?'Male':'Female',i+3,{hat:i===1?2:0}),londonWalk:true,ldn:i}));
    return people.concat(FarmLondonVisitors.porters(t,local));
  }
  function meet(p){
    if(p.squareMile)return FarmSquareMile.meet(p);
    if(p.cabRank)return FarmLondonVisitors.talk(p.cabRank);
    FarmDay.showText(p.name,pedestrians[p.ldn][3]);
  }
  let lastBump=-9;
  function bump(a,n){
    if(a?.person?.londonWalk&&!a.person.squareMile&&n-lastBump>3){
      lastBump=n;FarmGame.note(a.person.cabRank?'Someone in the cab wants a word.':pedestrians[a.person.ldn][3],3);
    }
  }
  let memory;
  function make(id,t){
    if(window.FarmSquareMile?.has(id))return FarmSquareMile.make(id,t);
    if(id==='london-bank')return FarmBank.hall(t);
    const {w,h}=bounds;front=null;lastBump=-9;
    if(!memory||memory.night!==t.night){
      const floor=document.createElement('canvas');floor.width=w;floor.height=h;
      const blocks=[];landscape(FarmPlacesArt.kit(floor),t,blocks);
      memory={night:t.night,floor,blocks};
    }
    const {floor,blocks}=memory,targets=[];
    const stop=(id,label,x,y,l,u,width,height,verb)=>targets.push({id,label,verb,kind:'look',londonWalk:true,x,y,hitbox:{x:l,y:u,w:width,h:height}});
    for(const s of nodes){
      const {x,y,id,name}=s;
      const entry=entrance(s);
      if(entry){
        const {x:u,paper,to}=entry;
        for(const dx of id==='city'?[0,-23,23]:[0]){
          const half=id==='city'?12:18;
          const side=dx<0?'-left':dx>0?'-right':'';
          targets.push({kind:'portal',id:'door-'+id+side,label:name,enter:true,to,
            x:u+dx,y:y+17,dir:'up',arrival:{x:u,y:y+29},hitbox:{x:u+dx-half,y:y-34,w:2*half,h:44}});
        }
        stop(id,name+' · Notice',paper,y+17,paper-12,y-28,25,34,'Read notice');
      }else stop(id,name,x,y+11,x-76,y-109,152,118);
      if(s.station)stop('tube-'+id,'Tube · '+s.station,x-68,y+32,x-87,y-4,38,42,'Take the Tube');
      if(bankIds.includes(id))stop('atm-'+id,'Bank Machine™',x+68,y+32,x+45,y-18,46,55,'Use ATM');
    }
    const portal=(id,to,label,x,y,ax,ay)=>targets.push({kind:'portal',id,to,label,x,y,arrival:{x:ax,y:ay},hitbox:{x:x-32,y:y-12,w:64,h:26}});
    portal('exit','london-street','Westminster · Return to junction',883,1104,957,1088);
    portal('south','london-river','Thames riverboat',1254,1270,1191,1265);
    const seats=pedestrians.map(([,x,y])=>({x,y,path:[{x,y},{x:x-41,y},{x:x+38,y}]}));
    seats.push(...FarmLondonVisitors.routes(t));
    return {name:'London · On foot',w,h,bounds:{x:10,y:22,w:w-20,h:h-32},blocks,targets,seats,spots:{},spawn:targets[targets.length-2].arrival,
      paint(d,p,n,time,sprites,player){
        const a=FarmPlacesArt.kit(d.canvas),x=player.x,y=player.y;
        d.drawImage(floor,0,0);
        if(matchMedia('(prefers-reduced-motion: reduce)').matches)n=0;
        for(const s of nodes)if(Math.abs(s.x-x)<470&&Math.abs(s.y-y)<395)art(s).motion?.(a,s.id,s.x,s.y,time,n);
      }};
  }
  const stories={
    paddington:'A porter has saved a little bundle of lost snapshots. Come back in 1936 to see the one tucked under the lining.',
    hyde:'A boat drifts out on the Serpentine. For a moment every other sound is drowned out by one very small duck.',
    palace:'A guard is standing perfectly still. Beside him, a pigeon tries doing it too.',
    victoria:'The departures board clatters. Platform 8 has suddenly become Platform 14.',
    piccadilly:'You stand under the lights at Piccadilly Circus. A bus sighs to a stop. The whole pavement turns red.',
    soho:'You find a record shop by following the double bass coming up the stairs.',
    chinatown:'Gerrard Street. The lanterns sway over a little bakery. The last warm bun is in the window.',
    trafalgar:'From the steps you can see the fountains, four lions and a child trying very hard to be a fifth.',
    bloom:'A school group files past the Egyptian galleries. The last kid is walking backwards to get one more look.',
    covent:'A violinist catches a falling coin in her case on the last beat of the tune.',
    westminster:'The bell sounds. It takes a little longer than you expect for the echo to come back across the river.',
    eye:'At the top of the wheel you can almost trace your whole walk through the city.',
    islington:'Angel, Islington. Beyond the Square Mile, the last bus of the evening has just turned into a replacement bus for itself.',
    wick:'Three clocks in the window. The middle one has a small card on it. PLEASE DO NOT SET YOUR WATCH BY THE OTHERS.',
    city:'St Paul’s. The cathedral clock chimes. Across the street a machine prints out a bill for the noise.',
    jewry:'Old Jewry runs between Poultry and Gresham Street, west of Bank. Its name remembers the medieval Jewish community who lived here.',
    bank:'Threadneedle Street. Behind the great bronze doors, a bell rings twice. Something on iron wheels rattles under your feet.',
    lane:'New Court, St Swithin’s Lane. In 1809 Nathan Mayer Rothschild took a lease here for his home and London business.',
    moorgate:'120 Moorgate · WeWork. Somebody has booked the entire floor for a meeting called “Can we do this by email?”',
    eat:'One panini press. One panini. On the counter, a form from the Office of Sandwiches requesting £8,000,000,000 for permission to turn it over.',
    host:'“Ten quid. One night. Out at eight.” The clerk slides a key across the desk, then starts writing your eviction notice.',
    pub:'The Cock and Gobbler · Since 1531. The landlady says they’re still waiting on the first delivery of crisps.',
    arms:'The Queen’s Arms. A retired bus driver is drawing the entire night bus network on the back of a coaster.',
    ankles:'Shakespeare’s Ankles. A chalkboard reads “To be, or two for the price of one?”',
    tower:'Tower Hill. From the battlements you can see Tower Bridge just to the southeast.',
    bridge:'The two halves of the bridge meet under your feet. A gull makes it across without using either of them.'
  };
  const done=['Step away',()=>closeModal(),'done'];
  function portrait(){
    const {show,canvas,text,fine}=FarmPage;
    const root=show('Paddington · 1936',canvas(140,83,'A sepia baby photograph of Alan Turing')+
      text('A baby photograph slips out of a book. On the back, in pencil, “Alan, Paddington, 1912.”')+
      fine('Someone has filed it under 1936. A small error in a very large machine.'),[done]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas')),{box,r,e}=a;
    a.plank(0,0,140,83);box(29,2,82,78,cream);box(34,6,72,64,'#9b704c');
    e(70,41,31,27,'#7a5442');e(70,54,26,15,'#cfb485');e(70,32,17,18,'#fff1c9');
    for(const dx of [-1,1])e(70+dx*13,34,4,4,'#e7ac79');
    e(70,33,13,13,'#edbd8a');e(67,21,6,2,'#774032');
    for(const x of [65,74]){r(x,32,2,3,ink);r(x-1,29,4,1,oak());}
    function oak(){return '#71412e';}
    r(69,39,3,1,oak());for(let i=0;i<3;i++)a.line(51+i*5,49,72+i*4,67,cream,3);
    a.text(70,72,'ALAN   1912',ink);
  }
  // The old receipt is the save-file item. Keep it even for multipacks so
  // earlier purchases and a full bag behave exactly like a fresh purchase.
  const snacks={
    eat:{item:'One panini',price:4,art:'sandwich',energy:4},
    pub:{item:'A bag of crisps',price:1,art:'crisps',energy:2},
    arms:{item:'Ginger beer',price:3,art:'ginger',energy:3,drink:true},
    ankles:{item:'Two pies',price:5,art:'pie',energy:5,single:'Pie',count:2},
    chinatown:{item:'A warm pineapple bun',price:2,art:'bun',energy:3}
  };
  function snackOption(k){
    const snack=snacks[k];
    if(!snack)return;
    return [snack.item+' · £'+snack.price,()=>{
      if((state.farm?.coins??1000)<snack.price)return toast('Not enough game money.');
      if((state.farm?.pantry||[]).length>=100)return toast('The family bag is full.');
      if(FarmOutings.persist(f=>{f.coins=(f.coins??1000)-snack.price;(f.pantry??=[]).push(snack.item);})){
        closeModal();FarmGame.note(snack.item+' · Phone → Bag',3);
      }
    },'order'];
  }
  function use(o,t){
    const {scene,get,set}=FarmPage,k=o.id;
    if(k.startsWith('tube-'))return FarmLondonMap.open(k.slice(5));
    if(k.startsWith('atm-'))return FarmBank.machine();
    if(o.bank)return FarmBank.use(o);
    if(o.squareMile)return FarmSquareMile.use(o);
    if(k==='paddington'&&t.preview&&t.year===1936)return portrait();
    const day=Date.UTC(t.year,t.month,t.day)/86400000,opts=[];
    if(!o.inside&&window.FarmSquareMile?.ids.includes(k))
      opts.push(['Enter '+byId(k).name,()=>FarmGame.visitPlace('london-room-'+k),'enter-'+k]);
    if(k==='bank')opts.push(['Enter the Bank of England',()=>FarmGame.visitPlace('london-bank'),'enter-bank']);
    if(k==='host'){
      if(get('londonCheckout',-1)===day)return scene('No vacancies','“But that’s my bed.” “Exactly. Off you go.”',[...opts,done]);
      opts.push(['Stay one night · £10',()=>{
        if((state.farm?.coins??1000)<10)return toast('The clerk counts your change twice. Still short.');
        if(!FarmOutings.persist(f=>{f.coins=(f.coins??1000)-10;}))return;
        set('londonCheckout',day+1);FarmDay.waitUntil((day+1)*1440+480);travel('host');
        scene('8 AM · Out you go','A knock, a paper bag with one piece of toast, and your backpack is already outside. Nobody will tell you why.',[done]);
      },'sleep']);
    }
    if(snacks[k])opts.push(snackOption(k));
    if(k==='moorgate')opts.push(['Use the hot desk',()=>FarmLife.open('laptop'),'work'],['Sudocode · by the keyboard',()=>FarmWeBooks.open('sudocode'),'book']);
    if(byId(k)?.station)opts.push(['Take the Tube',()=>FarmLondonMap.open(k),'tube']);
    scene(byId(k).name,stories[k],[...opts,['London map',map,'atlas'],done]);
  }
  function connect(room,id){
    const river=id==='london-river',x=river?53:61,y=191;
    room.targets.push({kind:'portal',id:'london-city',label:'London · Walk and take the Tube',to:'london-city',
      x,y,arrival:{x:x+22,y},hitbox:{x:x-39,y:y-29,w:78,h:34}});
    const paint=room.paint;
    room.paint=(d,p,...rest)=>{
      paint(d,p,...rest);
      const a=FarmPlacesArt.kit(d.canvas);
      a.sign(x,y-14,'LONDON',blue);roundel(a,x-29,y);
    };
  }
  return {nodes,snacks,snackOption,bounds,river,underfoot,here,travel,guide,map,hasMap,has,make,locals,meet,use,connect,tick,bump,compass};
})();
