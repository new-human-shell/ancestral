/* The two scheduled cabin layouts. No bookings or airline seat assignments
   are changed. Family choices are kept per flight on this device. */
'use strict';
window.FarmReturnCabins=(()=>{
  const roles=['jason','mei','ramya','luna'];
  const planes={
    'return-aa6089':{name:'AA6089 · ERJ-145',last:18,destination:'charlotte',letters:'ABC',x:[78,146,176],aisle:112,
      family:['10A','10B','11B','10C'],
      row:n=>n<3?'A':'ABC'},
    'return-aa1847':{name:'AA1847 · Airbus A321',last:36,destination:'austin',letters:'ABCDEF',x:[32,62,92,160,190,220],aisle:126,
      family:['18C','18D','18B','18E'],
      row:n=>n<=5?'ACDF':n<=7?'':n===10?'ABCDE':n===23?'DEF':'ABCDEF'}
  };
  for(const plane of Object.values(planes)){
    plane.seats=new Map();
    let index=0;
    for(let row=1;row<=plane.last;row++){
      const letters=plane.row(row);
      if(!letters)continue;
      for(const letter of letters)plane.seats.set(row+letter,{row,letter,x:plane.x[plane.letters.indexOf(letter)],y:92+index*38,face:'down',fixed:true});
      index++;
    }
    plane.height=92+(index-1)*38+116;
  }
  const has=id=>Object.hasOwn(planes,id);
  const key=id=>'ancestral.jan2.seats.'+id;
  function saved(id){
    let data;
    try{data=JSON.parse(localStorage.getItem(key(id)));}catch{}
    const seats={},used=new Set();
    for(const role of roles){
      const seat=data?.[role];
      if(planes[id].seats.has(seat)&&!used.has(seat)){seats[role]=seat;used.add(seat);}
    }
    // Keep partial assignments from the older seat picker, then fill in the
    // rest of the family around the aisle. These are in-game seats only.
    const plane=planes[id];
    for(const [i,role] of roles.entries()){
      if(seats[role])continue;
      const seat=[plane.family[i],...plane.family,...plane.seats.keys()].find(k=>!used.has(k));
      seats[role]=seat;used.add(seat);
    }
    return seats;
  }
  function spots(id){
    const seats=saved(id),p=planes[id];
    return Object.fromEntries(roles.map(role=>[role,p.seats.get(seats[role])]));
  }
  function choose(id){
    if(!has(id)||!FarmReturnTrip.eligible())return;
    // Back and X abandon the draft. Apply a completed edit to the chart,
    // the room and the family together, so the old poses never linger.
    const plane=planes[id],chosen=saved(id);
    const root=FarmPage.show(plane.name,FarmPage.text('Tap a traveler, then a seat. You can also drag their portrait. These seats are just for the game.')+
      '<div class="trip-seats"><div class="trip-party"></div><div class="trip-rows" aria-label="Seat map"></div></div>',[
      ['Save seats and return',()=>{
        try{localStorage.setItem(key(id),JSON.stringify(chosen));}
        catch{return toast('Couldn’t save the seating chart.');}
        closeModal();
        if(FarmGame.inspect().area===id)FarmReturnTrip.place({map:id,townId:FarmReturnTrip.city(id),label:plane.name});
      },'seat-done']]);
    const party=root.querySelector('.trip-party'),grid=root.querySelector('.trip-rows');
    let selected=FarmLife.role,drag;
    function draw(){
      for(const b of party.children){
        const role=b.dataset.passenger;
        b.setAttribute('aria-pressed',String(role===selected));
        b.lastChild.textContent=FarmLife.names[role]+' '+(chosen[role]||'—');
      }
      for(const b of grid.querySelectorAll('[data-seat]')){
        const role=roles.find(r=>chosen[r]===b.dataset.seat);
        b.replaceChildren();
        if(role)b.innerHTML=FarmPage.portrait(role);else b.textContent=b.dataset.seat;
        b.setAttribute('aria-label',b.dataset.seat+(role?' · '+FarmLife.names[role]:''));
      }
    }
    function assign(role,seat){
      if(!roles.includes(role)||!plane.seats.has(seat))return;
      const other=roles.find(r=>chosen[r]===seat);
      if(other&&other!==role)chosen[other]=chosen[role];
      chosen[role]=seat;
      draw();
    }
    for(const role of roles){
      const b=document.createElement('button');b.type='button';b.dataset.passenger=role;
      b.innerHTML=FarmPage.portrait(role)+'<span></span>';party.append(b);
      b.onclick=()=>{selected=role;draw();};
      b.onpointerdown=e=>{selected=role;drag=e.pointerId;b.setPointerCapture(drag);draw();};
      b.onpointerup=e=>{
        if(drag!==e.pointerId)return;
        drag=null;
        const seat=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-seat]');
        if(grid.contains(seat))assign(role,seat.dataset.seat);
      };
      b.onpointercancel=()=>{drag=null;};
    }
    for(let n=1;n<=plane.last;n++){
      if(!plane.row(n))continue;
      const row=document.createElement('div');row.className='trip-row';grid.append(row);
      for(const letter of plane.letters){
        if(letter===(plane.letters==='ABC'?'B':'D')){
          const aisle=document.createElement('small');aisle.textContent=n;row.append(aisle);
        }
        const el=document.createElement(plane.seats.has(n+letter)?'button':'span');row.append(el);
        if(el.tagName==='BUTTON'){
          el.type='button';el.dataset.seat=n+letter;el.onclick=()=>assign(selected,el.dataset.seat);
        }
      }
    }
    draw();
    const seat=grid.querySelector('[data-seat="'+chosen[selected]+'"]');
    if(seat)grid.scrollTop=seat.offsetTop-grid.offsetTop-grid.clientHeight/2;
  }
  const ink='#1a283e',cream='#fff2cd',gold='#ffca60',navy='#31435f';
  function uniform(variant){
    const look={...AvatarMaker.preset(variant,'Female'),shirt:1,shirtColor:'#314a78',pantsColor:'#283e67',shoeColor:ink};
    return FarmSprites.create(look,variant,32);
  }
  function attendant(d,r,person,x,y,step){
    d.drawImage(person.frame('down',step),x-12,y-32);
    // Crimson neckerchief and a brass pin.
    r(x-3,y-14,6,2,'#d44748');r(x+1,y-13,2,3,'#ff776a');r(x-4,y-11,2,1,gold);
  }
  function trolley(d,p,person,x,y,step){
    const {rect:r,ellipse:e}=p;
    e(x,y,11,3,'#253148');
    attendant(d,r,person,x,y-7,step);
    for(const dx of [-8,5])r(x+dx,y-4,4,5,ink);
    r(x-10,y-17,21,15,ink);r(x-9,y-16,19,13,'#a8b2bb');r(x-7,y-12,15,8,'#536178');
    r(x-7,y-8,15,1,'#8892a3');r(x-3,y-11,7,1,cream);r(x-3,y-7,7,1,cream);
    for(const [i,color] of ['#e36e4d',gold,'#d45052','#80e5ef'].entries()){
      const u=x-9+5*i,v=y-20-i%2;
      r(u,v-1,5,8,ink);r(u+1,v,3,6,color);r(u+1,v+2,3,1,cream);
    }
    r(x-10,y-14,21,2,'#ede6cd');
  }
  function order(id){
    const snacks=['Pretzels','Cookies','Apple juice','Water'];
    const root=FarmPage.show('Snack cart',FarmPage.canvas(152,54,'Pretzels, cookies, apple juice and water')+
      FarmPage.text('“Anything to eat or drink?”'),snacks.map((name,i)=>[name,()=>{
        FarmReturnScreen.serve(id,name);
        closeModal();FarmGame.note(name+' on your tray.',3);
      },'snack-'+i]));
    const {r,e,box,line}=FarmPlacesArt.kit(root.querySelector('canvas'));
    r(0,0,152,54,navy);r(0,6,152,4,'#516988');r(0,37,152,17,'#8f6a5e');r(0,38,152,2,'#f0c48c');
    for(const x of [22,58,95,130])e(x,43,14,3,'#66494b');
    // Crimped bag, a pair of cookies, a juice box with a straw and an ice cup.
    box(9,12,27,31,'#bf4344',ink,'#f78c5d');r(10,17,24,20,'#ea7145');
    for(const x of [17,26]){e(x,26,6,5,cream);e(x,26,3,3,'#b84c3a');}
    line(13,32,27,23,gold,2);line(29,32,16,23,gold,2);
    for(const [x,y] of [[54,27],[63,33]]){
      e(x,y,11,10,'#653829');e(x,y-1,10,9,'#e6a657');e(x-2,y-2,8,7,'#ffd284');
      for(const [u,v] of [[-5,1],[1,-6],[3,2],[-2,5],[5,-3]])r(x+u,y+v,2,2,'#8b412c');
    }
    box(85,16,21,28,'#edc366',ink,cream);r(86,20,19,20,'#fdedb6');
    e(95,31,6,6,'#d75138');r(96,23,5,3,'#568d5c');r(91,6,2,11,'#fff');r(86,6,6,2,'#fff');
    box(119,17,23,27,'#add9e3',ink,cream);r(120,25,21,16,'#65b9d4');r(122,21,2,18,'#e4fcff');
    for(const x of [125,132])box(x,22,7,7,'#d9f1ed','#7bb4ce',cream);
  }
  function use(t){
    const id=t.tripScene;
    if(!has(id)||FarmGame.inspect().area!==id)return;
    if(t.id==='cart'||t.id==='galley')return order(id);
    if(t.id==='seatback'){
      const seat=saved(id)[FarmLife.role],at=planes[id].seats.get(seat);
      if(!at)return choose(id);
      // A tap from the aisle first walks up to the seat, then settles the
      // player into the exact seated pose before the screen fills the view.
      const player=FarmGame.inspect().player;
      if(player.x!==at.x||player.y!==at.y)
        FarmReturnTrip.place({map:id,townId:FarmReturnTrip.city(id),label:planes[id].name});
      return FarmReturnScreen.open(id,seat);
    }
    return choose(id);
  }
  function paintSeat({r,box},x,y,family,own){
    const edge=family?gold:'#718eaa';
    r(x-11,y-25,23,32,ink);r(x-13,y-22,27,26,ink);
    box(x-11,y-24,23,22,'#406697',ink,edge);
    r(x-9,y-21,19,14,'#365586');r(x-7,y-18,15,10,'#344c74');
    r(x-9,y-23,19,5,edge);r(x-7,y-22,15,3,family?cream:'#c4d9df');
    r(x-10,y-3,21,7,'#5084ad');r(x-9,y-2,19,4,'#45638a');
    for(const a of [x-13,x+10]){
      box(a,y-11,4,15,'#879ab0',ink,cream);r(a+1,y-8,2,7,'#576983');
    }
    if(family)r(x+9,y+2,4,4,gold);
    // The bright monitor marks the active passenger’s seat in a full row.
    if(own){
      box(x-9,y+3,19,12,'#116d85',gold,ink);r(x-7,y+5,15,8,'#5bb9d9');
      r(x-5,y+6,5,1,cream);r(x-4,y+7,6,1,cream);r(x-7,y+11,15,2,'#295774');
      r(x+2,y+8,1,3,'#fff');r(x+3,y+9,1,1,'#fff');
    }
  }
  function map(id){
    // Leave space beyond the rear bulkhead so the phone's tool belt never
    // covers the lavatory or the exit when the camera reaches its limit.
    const plane=planes[id],w=252,h=plane.height+69,chairs=spots(id),mid=plane.aisle;
    const aft=plane.height-116,lav=126;
    const me=chairs[FarmLife.role]||chairs.jason,night=plane.destination==='austin';
    const left=plane.x[0]-15,right=plane.x.at(-1)+16;
    const c=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const art=FarmPlacesArt.kit(c),{r,box,e,text,line,f}=art,d=c.getContext('2d');
    const blocks=[],targets=[];
    const solid=(key,x,y,w,h)=>blocks.push({key,x,y,w,h});
    const look=(key,label,verb,x,y,u,v,w,h)=>{
      const t={kind:'look',id:key,label,verb,x,y,tripScene:id,returnTrip:true,hitbox:{x:u,y:v,w,h}};
      targets.push(t);return t;
    };
    const sky=night?'#26345b':'#67acdc',light=night?'#a5c9e8':'#ffecbb';
    r(0,0,w,h,sky);
    // Only the narrow regional jet leaves enough sky for a visible wing.
    if(!night){
      for(let y=9;y<h;y+=43){
        const x=FarmArt.noise(y,7)%46+(y%2?0:209);
        e(x,y,22,4,'#d5e4df');e(x-5,y-4,11,6,cream);e(x+6,y-2,13,5,cream);
      }
      for(const [x,s] of [[left,-1],[right,1]]){
        const y=plane.seats.get(plane.family[0]).y;
        f([[x,y-40],[x+s*68,y+24],[x+s*68,y+73],[x,y+40]],'#97abbc');
        line(x,y-40,x+s*68,y+24,cream,3);line(x,y+24,x+s*68,y+56,'#687d9c',2);
      }
    }
    const tail=plane.height;
    f([[left-16,tail-2],[right+16,tail-2],[right-11,h],[left+10,h]],ink);
    f([[left-14,tail-2],[right+14,tail-2],[right-13,h],[left+12,h]],'#95a8b7');
    f([[left-11,tail-2],[right+11,tail-2],[right-9,tail+31],[left+9,tail+31]],'#b9c4c6');
    for(const x of [left+16,right-29])box(x,tail+6,14,20,'#748491','#5c677c','#dfe3d6');
    box(left-16,0,right-left+32,tail,'#d3d5cb',ink,cream);
    r(left,0,right-left,tail-6,night?'#444e68':'#707e90');
    r(mid-21,0,42,aft+40,navy);
    for(let y=4;y<aft+40;y+=6)for(let x=mid-18;x<mid+19;x+=6)r(x+y%4,y,2,1,'#394d6a');
    for(const x of [mid-21,mid+20])r(x,0,1,aft+40,'#b79b6a');
    const guests=new Map();
    for(const {x,y,row,letter} of plane.seats.values()){
      if(letter===plane.row(row)[0]){
        for(const [u,s] of [[left-15,1],[right+2,-1]]){
          r(u,y-28,13,1,'#99a7ae');r(u+2,y-26,9,1,cream);
          box(u+1,y-20,11,19,'#9baaba','#61768a',cream);
          box(u+3,y-18,7,15,sky,ink,light);r(u+4,y-14,1,5,'#b8e5ee');
          r(u+5,y-8,4,1,light);r(u+6,y-9,2,1,light);
          r(u+(s===1?12:0),y-21,1,21,light);
        }
        text(mid,y-9,String(row),'#93a8bd');
        // Seat backs are solid. A clear footwell opens each row to the aisle.
        solid('seats',left,y-25,mid-21-left,17);
        solid('seats',mid+21,y-25,right-mid-21,17);
      }
      const family=Object.values(chairs).some(p=>p.x===x&&p.y===y);
      paintSeat(art,x,y,family,x===me.x&&y===me.y);
      const seed=FarmArt.noise(x,y,21);
      if(!family&&Math.abs(y-me.y)>38&&seed%5<2){
        const n=(seed>>5)&15;
        if(!guests.has(n)){
          const look={...AvatarMaker.preset(n,n%3?'Female':'Male'),hat:0};
          guests.set(n,FarmSprites.create(look,n,36,n%4===0).frame('down',0));
        }
        d.drawImage(guests.get(n),0,0,24,27,x-12,y-25,24,27);
      }
    }
    // Forward divider and seating chart.
    box(left,0,right-left,36,'#838fa0',ink,'#bfcbd2');
    box(mid-29,6,59,18,navy,ink,cream);text(mid,13,night?'AA1847':'AA6089',cream);
    for(const x of [left+5,right-23]){box(x,6,18,23,'#c0c8c8',ink);r(x+6,16,6,2,navy);}
    box(mid-27,26,55,15,'#336976',ink,'#8ed1c7');text(mid,31,'SEAT MAP',cream);
    look('choose-seats','Family seating chart','Choose seats',mid,45,mid-28,25,56,22);
    look('seatback','Seat '+me.row+me.letter,'Movies',me.x,me.y,me.x-10,me.y-24,21,40);
    for(const [role,spot] of Object.entries(chairs))
      look('chart-'+role,'Family seating chart','Seats',spot.x+11,spot.y+4,spot.x+9,spot.y-6,7,14);
    const crew=uniform(3),reserve=uniform(2);
    // The service cart starts a couple of rows away, stops by the family,
    // then shuttles between the two galleys. It yields to walkers in the aisle.
    const cart=look('cart','Snack cart','Snacks',mid,me.y,mid-12,me.y-40,25,44);
    const galley=left+20,door=right-22;
    box(left,aft+40,right-left,67,'#6c8193',ink,cream);
    if(night)for(const x of [left+45,right-81]){
      box(x,aft+44,36,58,'#a4b2b9',navy,cream);
      for(let y=aft+47;y<aft+99;y+=13){
        box(x+3,y,30,11,'#8d9aa7',navy,'#bdc8c9');r(x+13,y+4,10,3,navy);
      }
    }
    box(galley-21,aft+42,43,63,'#6c8193',ink,'#bacbd4');
    box(galley-19,aft+43,39,12,navy,ink);text(galley,aft+47,'GALLEY',cream);
    attendant(d,r,reserve,galley,aft+82,0);
    box(galley-20,aft+75,41,26,'#8294a4',ink,cream);
    for(const x of [galley-17,galley+2])box(x,aft+81,16,17,'#a5afb9',navy,'#d8dfd7');
    for(const x of [galley-16,galley-9,galley+4,galley+11]){
      box(x,aft+68,6,9,'#ecddc2',ink);r(x+1,aft+72,4,2,x<galley?'#c2593e':'#3e92b6');
    }
    look('galley','Flight attendant','Snacks',galley,aft+37,galley-21,aft+41,43,63);
    // Compact rear lavatory. The door closes over the cutaway during use.
    const lavY=aft+51;
    box(lav-21,lavY,43,53,'#bac6c3',ink,cream);
    box(lav-20,lavY-11,41,13,navy,ink);text(lav-2,lavY-7,'WC',cream);r(lav+10,lavY-7,5,5,'#80e7a4');
    box(lav-17,lavY+6,19,11,cream,navy);
    e(lav-8,lavY+25,10,11,cream);e(lav-8,lavY+25,7,8,'#77919c');e(lav-8,lavY+26,6,5,'#bcdbe4');
    box(lav+6,lavY+4,13,21,cream,navy);e(lav+12,lavY+16,4,5,'#7096a7');r(lav+11,lavY+6,3,6,'#80929e');
    box(lav-19,lavY+42,39,9,'#8b9ba2',navy);r(lav+10,lavY+45,5,2,cream);
    targets.push({kind:'restroom',id:'lavatory',label:'Rear lavatory',verb:'Pee',spot:'lavatory',x:mid,y:aft+37,
      hitbox:{x:lav-22,y:aft+39,w:45,h:68}});
    box(door-19,aft+42,39,63,'#a9b4bd',ink,cream);
    box(door-18,aft+43,37,12,'#9b4345',ink);text(door,aft+47,'EXIT',cream);
    box(door-11,aft+59,23,18,sky,navy,light);text(door,aft+65,night?'AUS':'CLT',cream);
    r(door-4,aft+84,12,3,navy);r(door-15,aft+96,31,3,'#898c94');
    targets.push({kind:'portal',id:'exit',label:'Arrivals · '+(night?'AUS':'CLT'),flightArrival:plane.destination,
      x:door,y:aft+37,dir:'down',arrival:{x:door,y:aft+27},hitbox:{x:door-20,y:aft+41,w:41,h:64}});
    let start;
    return {name:plane.name,w,h,viewWidth:w,targets,blocks,seats:[],spots:{...chairs,lavatory:{x:lav,y:lavY+34,face:'up'}},
      spawn:me,bounds:{x:left,y:39,w:right-left,h:aft+1},
      paint(d,p,clock,time,sprites,player){
        d.drawImage(c,0,0);
        start??=clock;
        const elapsed=clock-start,first=Math.max(60,me.y-68),end=aft+29,speed=20;
        const distance=(elapsed-6)*speed+me.y-60;
        const cycle=Math.abs((distance%(2*(end-60)))-(end-60));
        const y=Math.round(elapsed<4?first+(me.y-first)*elapsed/4:elapsed<6?me.y:end-cycle);
        const gap=Math.max(0,Math.min(1,(54-Math.abs(player.y-y+5))/18));
        const x=mid+(player.x<mid?1:-1)*Math.round(gap*11*Math.max(0,1-Math.abs(player.x-mid)/30));
        cart.x=x;cart.y=y-5;cart.hitbox.x=x-12;cart.hitbox.y=y-40;
        sprites.push({y,draw:()=>trolley(d,p,crew,x,y,elapsed>=4&&elapsed<6?0:1+Math.floor(elapsed*6)%4)});
      },
      drawSelf(d,p){
        if(!this.occupied)return false;
        p.rect(lav-20,lavY+2,41,49,'#526579');p.rect(lav-18,lavY+3,37,46,'#94a3ac');
        p.rect(lav-1,lavY+3,2,46,'#687a89');p.rect(lav+8,lavY+24,7,3,cream);
        p.rect(lav+10,lavY-7,5,5,'#ff6960');return true;
      }};
  }
  return {has,spots,choose,map,use};
})();
