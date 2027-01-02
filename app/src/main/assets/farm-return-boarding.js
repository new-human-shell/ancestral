/* January 2 only. Ground-side play never changes the ordinary Flights ticket,
   charges, or landing timers. The connection starts inside security. */
'use strict';
window.FarmReturnBoarding=(()=>{
  const ink='#172f48',slate='#3d5a71',teal='#146574',jade='#43afa3',ice='#ace4e4',
    gold='#ffd567',paper='#fff2cf',white='#fffcee',coral='#bd5045',oak='#9c5d48';
  const legs={
    wilmington:{from:'ILM',to:'CLT',flight:'AA6089',city:'Charlotte',time:'4:11 PM',cabin:'return-aa6089'},
    charlotte:{from:'CLT',to:'AUS',flight:'AA1847',city:'Austin',time:'6:59 PM',cabin:'return-aa1847'}
  };
  const sprite=(n,color)=>FarmSprites.create({...AvatarMaker.preset(n,n%2?'Female':'Male'),shirtColor:color},0,32);
  const canvas=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
  const point=(x,y,face='down')=>({x,y,face,fixed:true});
  function spots(city,room){
    if(room==='bridge')return {jason:point(84,129,'right'),mei:point(57,115,'right'),luna:point(42,131,'right'),ramya:point(64,143,'right')};
    if(city!=='wilmington')return {jason:point(148,147,'up'),mei:point(121,143),luna:point(102,150),ramya:point(81,144)};
    return {jason:point(107,146,'up'),mei:point(136,142),luna:point(153,151),ramya:point(82,151)};
  }
  const action=(id,verb,label,x,y,hitbox,terminalAction)=>({id,kind:'look',verb,label,x,y,hitbox,terminalStop:true,terminalAction});
  function bag({box,r},x,y,tint){
    r(x+2,y+11,2,2,ink);r(x+12,y+11,2,2,ink);
    box(x+5,y-3,6,5,ice,ink);box(x,y,16,12,tint,ink,paper);
    for(const dx of [3,11])r(x+dx,y+2,2,9,'#1b223759');
    r(x+6,y+3,4,3,paper);
  }
  function pass(city,checkIn){
    const leg=legs[city],{show,canvas,text}=FarmPage;
    const root=show(checkIn?'Checking in':'Boarding · '+leg.flight,
      canvas(176,56,leg.from+' to '+leg.to+' · '+leg.flight+' · '+leg.time+' Eastern')+
      text(checkIn?'“All four of you are checked through to Austin. Pick up your bags there.”':
        '“'+leg.city+'? Let me scan those passes. You can all go together.”'),[
      checkIn?['Take the passes and join the line',()=>{closeModal();checkIn();},'take-pass']:
        ['Show boarding passes',()=>{FarmGame.visitPlace(city+'-terminal-bridge');FarmGame.note('Walk right to the plane.',4);},'scan-pass']
    ]);
    const {box,r,line,text:print}=FarmPlacesArt.kit(root.querySelector('canvas'));
    r(0,0,176,56,ink);box(2,1,172,54,paper,slate);r(3,2,170,12,teal);
    print(60,5,'BOARDING PASS   JAN 2',white);print(148,5,leg.flight,gold);
    print(25,21,leg.from,ink,2);print(94,21,leg.to,ink,2);
    line(45,25,72,25,coral,2);line(65,20,72,25,coral,2);line(65,30,72,25,coral,2);
    print(60,40,'4 TRAVELERS   '+leg.time.replace(':','.'),teal);
    for(let y=3;y<54;y+=4)r(122,y,1,2,'#ce9d76');
    for(let i=0;i<19;i++)r(130+i*2,20,1+Number(i%5===0),15,ink);
    print(149,40,'FAMILY',ink);
  }
  // The wait belongs to this open page. Back, a clock jump, or a different
  // modal cancels the animation without scheduling a later scene change.
  function security(){
    const {show,canvas,text,animate}=FarmPage;
    const root=show('Security',canvas(176,76,'Two people ahead of you at the scanner')+
      text('“Backpacks in a bin, please.”'),[
        ['Two people ahead…',()=>{FarmGame.visitPlace('wilmington-terminal-lounge');FarmGame.note('Charlotte · Show your pass at the gate.',5);},'screen']
      ]);
    const next=root.querySelector('[data-choice=screen]');next.disabled=true;
    const a=FarmPlacesArt.kit(root.querySelector('canvas')),{r,box,d,e}=a;
    const figures=[sprite(1,coral),sprite(4,teal),FarmSprites.create(FarmLife.profile.appearance,0,FarmLife.role==='luna'?3:32)];
    const start=performance.now();
    animate(root,()=>{
      const elapsed=(performance.now()-start)/1000,done=elapsed>=1.6;
      r(0,0,176,76,'#b5d6d6');r(0,34,176,42,'#dbb893');
      for(let x=0;x<176;x+=15)r(x,35,1,41,'#c89d7a');
      box(85,6,44,48,slate,ink,ice);r(91,13,32,40,teal);r(91,34,32,20,'#be9274');
      r(95,8,24,3,done?jade:gold);
      a.text(40,9,done?'NEXT':'SECURITY',ink);
      figures.forEach((body,i)=>{
        const move=i===2?0:Math.max(0,Math.min(1,elapsed*1.25-i)),x=Math.round(80-29*i+move*98+Math.min(i,elapsed*1.25)*29);
        if(x>167)return;
        e(x,50,9,2,'#5c403d78');d.drawImage(body.frame('right',done?0:Math.floor(elapsed*7)%4),x-12,20);
      });
      box(123,6,6,49,slate,ink,ice);
      box(0,59,176,14,slate,ink,ice);
      for(let x=0;x<176;x+=6)r(x+Math.floor(elapsed*35)%6,62,2,9,ink);
      for(let i=0;i<3;i++)bag(a,Math.round((elapsed*35+i*65)%195)-18,51,[coral,teal,'#e591ae'][i]);
      if(next.disabled){
        if(done){next.disabled=false;next.textContent='Walk through the scanner';}
        else if(elapsed>=.8)next.textContent='One person ahead…';
      }
    },70);
  }
  function backdrop(a,city,aircraft){
    const {box,r,e,line,f,text,horizon,w,h}=a;
    const night=city!=='wilmington';
    horizon(57,night);
    r(0,55,w,24,slate);r(0,56,w,1,ice);
    for(let x=0;x<w;x+=23){r(x,62,11,1,paper);r(x+5,67,2,2,gold);}
    // Tower and red tail through the windows.
    box(111,30,9,29,paper,ink);r(112,38,7,3,coral);r(112,49,7,3,coral);
    box(104,23,23,11,teal,ink,ice);r(102,22,27,3,ink);r(115,12,1,10,slate);
    for(let i=0;i<4;i++)r(107+5*i,27,3,4,ice);
    if(aircraft){e(152,64,28,2,ink);aircraft(a,125,51);}
    for(let x=3;x<w;x+=45){
      r(x,0,4,78,ink);r(x+1,0,1,78,ice);
      f([[x+4,2],[x+15,2],[x+4,27]],'#ffffff44');
    }
    for(const y of [0,70])box(0,y,w,8,slate,ink,ice);
    r(0,78,w,h-78,'#b49278');
    for(let y=78;y<h;y+=13)for(let x=0;x<w;x+=17){
      const seed=FarmArt.noise(x,y);
      r(x,y,16,12,['#edd19e','#eac796','#e8c795'][seed%3]);
      r(x,y,16,1,'#ffe4b0');r(x+4+seed%5,y+6,3,1,'#ceaa83');
    }
    for(const x of [6,w-9]){r(x,78,4,h-78,teal);r(x,78,1,h-78,jade);}
    for(const x of [27,w-27]){line(x,0,x,13,ink);box(x-10,12,20,7,oak,ink,gold);r(x-8,17,16,2,paper);}
    box(131,0,45,20,teal,ink,jade);text(153,5,{wilmington:'ILM',charlotte:'CLT',austin:'AUS'}[city],paper,2);
    box(1,h-8,w-2,8,slate,ink,ice);
  }
  function counter(a,x,title,subtitle,shop){
    const {r,box,text,d}=a;
    box(x+1,31,84,28,ink,slate,gold);text(x+43,36,title,gold);text(x+43,46,subtitle,paper);
    if(shop){
      r(x+4,58,78,22,oak);
      for(let i=0;i<7;i++){
        box(x+4+i*11,55,12,7,i%2?paper:coral,ink);
        if(i!==3)box(x+7+i*11,70,6,9,i%2?ice:gold,ink,white);
      }
    }
    d.drawImage(sprite(3,teal).frame('down'),x+31,57);
    box(x,84,86,18,oak,ink,paper);box(x-2,80,90,7,'#d79665',ink,paper);
    for(let dx=4;dx<84;dx+=5)r(x+dx,87,2,14,'#cd8153');
    box(x+11,88,64,12,shop?teal:coral,ink,gold);
    text(x+43,92,shop?'ORDER':'CHECK IN',white);
    if(shop){
      for(let i=0;i<3;i++){box(x+9+i*8,76,6,7,paper,ink);r(x+10+i*8,77,4,2,coral);}
      box(x+64,68,13,15,slate,ink,ice);r(x+68,72,5,4,gold);
    }else{
      for(const u of [x+15,x+59]){r(u+6,76,3,7,ink);box(u,71,16,10,slate,ink,ice);r(u+3,74,10,4,ice);}
      r(x+37,82,12,2,white);
    }
  }
  function checkpoint(a){
    const {r,box,text,d,e}=a;
    box(169,30,77,17,ink,slate,gold);text(207,34,'SECURITY',paper,2);
    box(207,51,35,49,slate,ink,ice);r(212,59,25,41,ink);r(215,60,20,37,teal);r(216,54,15,3,gold);
    box(166,61,37,30,teal,ink,jade);r(171,67,26,19,ink);
    box(156,86,50,13,slate,ink,ice);for(let x=160;x<204;x+=5)r(x,89,2,8,ink);
    bag(a,170,77,coral);
    for(const [x,n] of [[224,1],[199,4]]){
      e(x,119,10,3,'#79472f80');d.drawImage(sprite(n,n===4?coral:slate).frame('right'),x-12,88);
    }
    box(177,114,66,4,coral,oak,paper);
    for(const x of [177,208,241]){box(x-2,111,5,18,slate,ink,ice);box(x-4,128,9,3,slate,ink);}
    box(146,120,33,13,ink,slate,gold);text(162,124,'LINE',paper);
  }
  function gate(a,leg){
    const {box,r,d,text}=a;
    box(168,32,80,22,ink,slate,gold);text(208,36,leg.flight,gold);text(208,45,leg.city.toUpperCase(),white);
    for(const x of [210,227]){
      box(x,54,18,49,teal,ink,jade);r(x+3,57,3,31,ice);r(x+13,82,3,5,gold);r(x,91,18,2,ink);
    }
    d.drawImage(sprite(5,slate).frame('down'),176,58);
    box(166,79,45,25,teal,ink,ice);r(164,81,49,4,slate);text(188,91,'BOARD',white);
    box(166,73,14,10,ink,slate,ice);r(169,76,8,4,jade);
    box(210,99,36,5,slate,ink,ice);
  }
  function chairs(a,whiteRocker){
    const {box,r,e,line}=a;
    for(let i=0;i<3;i++){
      const x=25+i*17;
      e(x,147,10,3,'#6a434577');
      if(whiteRocker){
        for(const dx of [-5,-2,1,4])line(x+dx-2,124,x+dx,139,paper,2);
        for(const dx of [-5,4])line(x+dx,135,x+dx-1,146,white,2);
        box(x-7,123,13,4,white,slate);box(x-6,136,14,5,white,slate);
        line(x-8,147,x+7,146,white,2);
      }else{
        for(const dx of [-5,4])r(x+dx,135,2,12,ink);
        box(x-8,124,17,14,teal,ink,jade);box(x-8,136,17,7,slate,ink,ice);r(x-5,138,11,3,teal);
      }
    }
  }
  function carousel(a){
    const {r,e,box,text}=a;
    box(161,36,89,17,ink,slate,gold);text(205,42,'BAGGAGE CLAIM',paper);
    for(const x of [165,238])box(x,53,6,49,slate,ink,ice);
    for(const x of [167,242]){e(x,96,16,17,slate);e(x,96,13,14,ink);}
    box(164,79,80,35,slate,ink,ice);
    for(let x=166;x<242;x+=6)r(x,83,4,26,ink);
    box(164,89,79,11,teal,ink,jade);text(203,92,'AUSTIN',white);
    // A suitcase sprite is cached once, then carried around the belt.
    return [coral,slate,oak,'#493e59'].map(color=>{
      const image=canvas(16,16);bag(FarmPlacesArt.kit(image),0,3,color);return image;
    });
  }
  function terminal(s,portal,aircraft){
    const {city,room}=s,leg=legs[city],lobby=city==='wilmington'&&room!=='lounge';
    const w=262,h=221,c=canvas(w,h),a=FarmPlacesArt.kit(c),{box,r,text}=a;
    const targets=[],blocks=[],party=spots(city,room);
    const block=(key,x,y,w,h)=>blocks.push({key,x,y,w,h});
    backdrop(a,city,aircraft);chairs(a,city==='charlotte');
    block('chairs',16,137,53,11);block('counter',15,80,86,23);
    let bags=null;
    const walkTo=id=>FarmGame.walkTo({kind:'look',id});
    if(lobby){
      counter(a,15,'AA6089    CLT','CHARLOTTE   4.11 PM');checkpoint(a);
      block('scanner',156,80,90,27);block('ropes',178,111,66,20);
      let checked=false;
      const checkIn=()=>pass(city,()=>{checked=true;walkTo('security');});
      targets.push(action('check-in','Check in','Family check-in · Charlotte',58,110,{x:12,y:29,w:91,h:78},checkIn),
        action('security','Join line','Security line',163,133,{x:147,y:29,w:101,h:108},()=>{
          if(checked)return security();
          FarmPage.scene('Security','“You’ll need boarding passes first.”',[
            ['Walk to check-in',()=>{closeModal();walkTo('check-in');},'to-check-in']]);
        }));
    }else{
      counter(a,15,s.sign,city==='austin'?'ICE CREAM':'COFFEE   SNACKS',true);
      targets.push(action('store','Order',s.store,58,110,{x:12,y:29,w:91,h:78},()=>order(s)));
      if(leg){
        gate(a,leg);block('gate',166,78,79,26);
        targets.push(action('scan-pass','Show pass',leg.flight+' · '+leg.city,189,112,{x:164,y:29,w:85,h:78},()=>pass(city)));
      }else{
        bags=carousel(a);block('belt',151,80,106,35);
        targets.push(action('claim','Get bags','Baggage claim',201,124,{x:151,y:34,w:107,h:89},()=>claim(s)));
      }
    }
    const airside=room==='lounge',exit=airside?'airport':'town-walk';
    const concourse=city+'-terminal-'+(airside?'gate-':'')+'hall';
    for(const [x,title] of [[43,'RESTROOMS'],[121,exit==='airport'?'LOBBY':'EXIT'],[207,leg?'FLIGHTS':'RED GARAGE']]){
      box(x-32,187,65,19,teal,ink,jade);text(x,192,title,paper);
      for(let j=0;j<4;j++)r(x-3+j,199+j,7-2*j,1,gold);
    }
    const door=(id,label,to,x)=>({...portal(id,label,to,x,197,'down',{x,y:169}),hitbox:{x:x-32,y:186,w:65,h:22}});
    targets.push(door('concourse','Shops, restrooms and baggage claim',concourse,43),
      door('exit',airside?'Back to check-in':'Walk into town',exit,121));
    if(!leg)targets.push(door('red-garage','Walk to Red Garage','return-garage',207));
    // Keep a second, ordinary kiosk in reach even on a family travel day.
    box(180,151,55,25,slate,ink,ice);
    for(const x of [184,209]){box(x,155,22,11,ink,teal);r(x+3,158,16,2,jade);r(x+3,162,11,1,ice);}
    text(194,168,'BUY',paper);text(220,168,'GATE',gold);block('kiosk',180,162,55,15);
    for(const [id,x,label] of [['tickets',194,'Tickets'],['board',220,'Gate 1']]){
      targets.push({kind:'look',flights:true,id,label,verb:label,x,y:181,hitbox:{x:x-13,y:149,w:26,h:leg?57:33}});
    }
    return {name:s.code+' · '+(lobby?'Check-in':leg?'Gate · '+leg.flight:'Baggage claim'),
      w,h,targets,blocks,spots:party,tripParty:party,seats:[],spawn:party[FarmLife.role]||party.jason,
      bounds:{x:7,y:81,w:w-14,h:h-88},paint(d,p,clock){
        d.drawImage(c,0,0);p.rect(114,11,3,3,clock%1<.6?coral:gold);
        bags?.forEach((img,i)=>{
          const u=(clock*.72+i*Math.PI/2);
          d.drawImage(img,Math.round(196+46*Math.cos(u)),Math.round(85+13*Math.sin(u)));
        });
      }};
  }
  function order(s){
    const ice=s.city==='austin';
    FarmPage.scene(s.store,s.feature,[
      [ice?'Mexican vanilla':'Coffee, please',()=>{closeModal();FarmGame.note(ice?'A scoop for the walk to the car.':'Careful. It’s hot.',4);},'order'],
      [ice?'Chocolate':'Something for Luna',()=>{closeModal();FarmGame.note(ice?'Chocolate on the first bite. And on your shirt.':'A banana and a carton of milk.',4);},'treat']
    ]);
  }
  function claim(s){
    if(!FarmDay.time().returnTrip)return FarmPage.scene('Baggage claim','Suitcases circle on the belt. Ground transport is by the curb.',[]);
    const austin=s.city==='austin';
    FarmPage.scene('Baggage claim',austin?'Four suitcases. There’s the last one now.':'The belt turns. Your suitcases are checked through to Austin.',[
      austin&&['Take the bags to the Red Garage',()=>{closeModal();FarmGame.walkTo({kind:'portal',id:'red-garage'});},'collect-bags']
    ]);
  }
  function bridge(s,portal){
    const leg=legs[s.city],w=347,h=212,c=canvas(w,h),a=FarmPlacesArt.kit(c),{box,r,text,line,e,f}=a;
    const party=spots(s.city,'bridge'),from=s.city==='wilmington'?'wilmington-terminal-lounge':'airport';
    a.horizon(80,s.city==='charlotte');
    r(0,77,w,135,'#7e8b98');r(0,79,w,2,gold);
    for(let x=0;x<w;x+=28)r(x,183,18,3,paper);
    // A cutaway bridge, yellow center marks and a fuselage at the far end.
    f([[257,0],[w,0],[w,h],[295,h],[283,95]],ink);
    f([[260,0],[w,0],[w,h],[298,h],[286,95]],white);
    for(let y=8;y<201;y+=25){
      const x=284+Math.round(y*.15);box(x,y,12,16,ice,slate);r(x+2,y+2,7,4,teal);
    }
    for(let u=70;u<218;u+=25){
      box(u,74,25,8,slate,ink,ice);bag(a,u+4,63,u%2?coral:teal);
      for(const x of [u+4,u+20])e(x,83,3,3,ink);
    }
    for(let x=0;x<310;x+=30){
      r(x,40,30,62,'#9de6ec40');r(x,40,2,62,ink);line(x+2,96,x+27,45,slate,2);
      line(x+3,96,x+28,45,ice);
    }
    for(const y of [29,92,156])box(0,y,314,12,slate,ink,ice);
    r(0,104,312,52,'#456779');
    for(let x=0;x<311;x+=8)r(x,105,1,50,'#3d596c');
    for(const y of [107,151])r(0,y,311,1,gold);
    for(let x=102;x<267;x+=38){
      line(x,123,x+8,129,gold,2);line(x,136,x+8,130,gold,2);
    }
    for(let x=269;x<309;x+=5){box(x,74,6,106,slate,ink,ice);r(x,104,6,52,'#627684');}
    box(304,81,35,91,white,slate,ice);r(309,87,25,73,ink);r(309,131,25,29,teal);
    e(317,145,11,3,'#20374d');a.d.drawImage(sprite(3,slate).frame('left'),305,113);
    box(240,52,95,19,ink,slate,gold);text(287,59,leg.flight+'  '+leg.to,white);
    box(3,70,47,16,ink,slate,gold);text(26,75,'GATE',paper);
    const targets=[portal('exit','Back to gate',from,15,129,'left',party[FarmLife.role]||party.jason),
      action('plane-door','Board','Get on '+leg.flight,303,130,{x:281,y:76,w:63,h:105},()=>FarmReturnTrip.board(leg.cabin))];
    return {name:'Jet bridge · '+leg.flight,w,h,targets,blocks:[],spots:party,tripParty:party,seats:[],
      spawn:party[FarmLife.role]||party.jason,bounds:{x:6,y:104,w:312,h:52},paint(d){d.drawImage(c,0,0);}};
  }
  return {spots,terminal,bridge,order,claim};
})();
