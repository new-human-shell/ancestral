/* Thursday service. The party is visible at every landing, and once
   aboard a passenger lights one more little yellow window. */
'use strict';
window.FarmThursdayRiver=(()=>{
  const T=FarmThursday,A=FarmThursdayArt,R=FarmRow,E=FarmThursdayEnd;
  const {page,faces,update,state,home,exit,others,age}=T;
  const {paper,ink,red,cream,coffee,honey,dark,blue,tint,duck,wood,light,lime,peach,pine,sand,shade,steel,pink,slate,leaf,wine,pool}=A.C;
  const w=880,h=512,{noise}=FarmArt,id='thursday-river';
  const safe=()=>T.allowed()&&age()===28;
  const op=()=>FarmGame.inspect().area===id;
  const where=[
    ['debbie','WASH',112,119],['breezy','RADIO',335,119],['isha','MOON',584,119],['leda','BOOKS',785,119],
    ['avery','MOVIES',795,386],['sakura','BRIDGE',558,386],['erin','STEPS',225,386],['home','PIER',72,386]
  ];
  function shore(a,k,title,x,y){
    const {r,e,line,box,f,text}=a;
    const south=y>250,ground=y+(south?62:-31),v=ground-8;
    for(let i=-2;i<=2;i++){const u=x+i*14;r(u,ground-7,5,13,coffee);r(u+1,ground-7,1,11,sand);}
    r(x-46,ground-6,92,8,coffee);r(x-47,ground-8,94,4,sand);r(x-40,ground-10,80,3,wood);
    const col={debbie:tint,breezy:wine,isha:steel,leda:sand,avery:red,sakura:pine,erin:blue,home:duck}[k];
    if(k==='sakura'){
      for(let i=-39;i<=39;i+=13){r(x+i,v-16,3,31,ink);r(x+i+1,v-13,1,16,red);}
      for(let j=0;j<2;j++)for(let i=-46;i<46;i++){
        const u=x+i,hi=v-25+17*i*i/2116+j*15;
        r(u,hi,1,5,j?coffee:red);r(u,hi,1,1,honey);
      }
      e(x-35,v-5,11,7,pine);e(x-29,v-13,9,5,leaf);
    }else if(k==='isha'){
      r(x-22,v-7,44,8,dark);r(x-19,v-11,38,5,blue);
      for(let j of [-1,1])line(x,v-21,x+j*14,v,ink,2);
      line(x-12,v-12,x+18,v-33,steel,7);line(x-12,v-13,x+18,v-34,tint,2);
      r(x+21,v-34,3,7,cream);r(x-12,v-13,5,5,honey);
    }else if(k==='erin'){
      for(let i=0;i<5;i++)box(x-15-i*4,v-28+6*i,30+i*8,7,blue,ink,tint);
      for(let j of [-1,1]){r(x+j*30,v-28,2,26,ink);r(x+j*16,v-42,2,28,ink);line(x+j*30,v-28,x+j*16,v-42,ink,2);}
    }else{
      box(x-33,v-29,66,29,col,ink,paper);
      f([[x-40,v-29],[x-29,v-41],[x+29,v-41],[x+40,v-29]],coffee);
      r(x-39,v-30,78,3,ink);r(x-32,v-37,63,2,red);
      for(let j=-2;j<=2;j++){
        const u=x+j*12;
        if(j===0)box(u-5,v-16,11,17,coffee,ink,honey);
        else if(k==='debbie'){e(u,v-9,6,6,ink);e(u,v-9,4,4,blue);r(u-3,v-12,4,2,cream);}
        else box(u-4,v-17,9,12,Math.abs(j)===2?honey:peach,ink,paper);
      }
      if(k==='breezy'){
        for(let j of [-1,1])line(x,v-63,x+8*j,v-40,ink,2);
        r(x-1,v-70,3,22,steel);e(x,v-69,2,2,red);
      }
      if(k==='avery')for(let i=-4;i<=4;i++)e(x+i*7,v-27,2,2,honey);
      if(k==='leda')for(let i=-2;i<=2;i++)r(x+i*14,v-26,3,26,cream);
    }
    A.sign(a,x,v-(k==='breezy'?58:k==='sakura'?44:53),title,col===tint?blue:dark);
    const base=south?y+7:y-20;
    for(let j=0;j<5;j++)box(x-17,base+j*5,34,6,wood,coffee,sand);
    for(let j of [-19,16])r(x+j,base,4,27,coffee);r(x-21,base+11,43,2,sand);
  }
  const shoals=[[181,192,129,55],[445,119,59,99],[430,289,127,48],[654,237,95,39],[87,297,63,43]];
  function paint(a){
    const {r,e,f}=a;
    r(0,0,w,h,dark);
    for(let y=0;y<h;y+=9){
      const c=[blue,'#365f7a','#2f5670','#30546c'][noise(y,12)%4];
      r(0,y,w,10,c);
      for(let j=0;j<17;j++){const x=noise(j,y)%w;r(x,y+1,noise(y,j)%25+6,1,noise(j,2)%2?dark:'#74c7b432');}
    }
    for(let y of [0,432]){
      r(0,y,w,80,slate);
      for(let i=0;i<80;i++){
        const x=i*11,v=y+10+noise(i,45)%32;
        r(x,v,11,78+y-v,ink);
        for(let j=v+4;j<y+70;j+=5)if(noise(i,j)%6===0)r(x+4,j,2,2,sand);
      }
      for(let j=0;j<96;j++){
        const x=noise(j,32)%w,v=y+(y?18:58)+noise(j,2)%20;
        e(x,v,9,8,dark);e(x,v-4,7,6,pine);r(x-3,v-8,7,1,leaf);
      }
    }
    for(let [x,y,u,v] of shoals){
      e(x+u/2,y+v/2,Math.floor(u/2)+4,Math.floor(v/2)+2,dark);
      for(let i=0;i<u;i+=8){
        const z=noise(i,9)%6;
        r(x+i,y+z,9,v-z*2,slate);r(x+i,y+z,9,3,steel);
      }
      r(x+4,y+7,u-8,v-15,pine);
      for(let j=0;j<8;j++){
        const a=x+10+noise(j,x)%(u-19),b=y+13+noise(y,j)%(v-20);
        e(a,b,8,7,dark);e(a,b-4,7,6,leaf);e(a-1,b-7,5,2,lime);
        if(j%3===1)r(a,b-9,2,4,pink);
      }
      r(x+4,y+8,12,1,tint);r(x+u-27,y+v-3,19,1,tint);
    }
    for(const place of where)shore(a,...place);
  }
  function boat(d,p,actor,t){
    const {rect:r,ellipse:e}=p,{walking,face}=actor;
    const x=Math.round(actor.x),y=Math.round(actor.y)-Math.floor(1.5*Math.sin(t/310));
    const side=face==='left'?-1:1;
    e(x,y+3,29,6,'#1f2747aa');
    if(walking)for(let j=0;j<4;j++){
      const f=(Math.floor(t/35)+j*8)%32;
      const dx=face==='left'?1:face==='right'?-1:0,dy=face==='up'?1:face==='down'?-1:0;
      for(const edge of [-1,1])r(x+dx*(f+20)+edge*dy*(8+(f>>2)),y+dy*(f+2)+edge*dx*(5+(f>>2)),6,1,tint);
    }
    r(x-25,y-5,51,7,ink);r(x-22,y+2,45,2,coffee);
    r(x-26,y-7,53,3,paper);r(x-21,y-23,43,17,ink);r(x-19,y-22,39,16,blue);
    r(x-23,y-24,47,3,red);r(x-19,y-26,39,2,honey);
    r(x-19,y-11,39,2,duck);r(x-16,y-8,32,1,cream);
    const count=E.aboard().length;
    for(let j=0;j<7;j++){
      const u=x-17+j*5;
      r(u,y-19,4,7,ink);r(u+1,y-18,3,5,j<count?honey:steel);
      if(j<count){r(u+1,y-18,2,2,paper);r(u,y+6+(j%3),3,2,'#ffdb8861');}
    }
    r(x+side*23,y-15,2,9,ink);r(x+side*23-1,y-16,4,4,light);
    r(x-28,y+1,7,1,tint);r(x+22,y,7,1,tint);return true;
  }
  function make(){
    const c=Object.assign(document.createElement('canvas'),{width:w,height:h});
    paint(FarmPlacesArt.kit(c));
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets=where.map(([key,title,x,y])=>key==='home'?
      {kind:'portal',id:'exit',to:'thursday-pier',dir:'down',x,y:y-1,label:'The landing',arrival:{x:420,y:163},hitbox:{x:x-38,y:y+5,w:76,h:89}}:
      {kind:'look',id:key,label:R.name(key)+' · '+E.calls[key][2],x,y:y+(y<250?13:-14),thursday:'passenger',
        hitbox:{x:x-52,y:y+(y<250?-93:-9),w:104,h:103}});
    const buoys=[[128,241],[396,223],[683,323]];
    buoys.forEach(([x,y],i)=>targets.push({kind:'look',id:'chart'+i,label:'The route',thursday:'route',x,y,hitbox:{x:x-15,y:y-31,w:31,h:39}}));
    const blocks=shoals.map(([x,y,u,v])=>({x:x-17,y:y-4,w:u+34,h:v+17}));
    const last=where.find(([k])=>k===state().moored);
    const spawn=last?{x:last[2],y:last[3]+(last[3]<250?32:-29)}:{x:72,y:365};
    return {name:'Thursday service',w,h,targets,blocks,seats:[],spots:{},spawn,bounds:{x:24,y:121,w:w-48,h:269},
      drawSelf:(d,p,actor,t)=>boat(d,p,actor,still?0:t*1000),paint(d,p,clock){
        d.drawImage(c,0,0);
        const a=FarmPlacesArt.kit(d.canvas),{r,e}=a,t=still?0:clock*1000;
        for(let j=0;j<55;j++){
          const x=noise(j,15)%w+Math.round(7*Math.sin(j+t/850)),y=noise(j,12)%243+132;
          if(!blocks.some(b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h))r(x,y,6+(j%7),1,'#8adecf68');
        }
        for(let [x,y] of buoys){
          y+=Math.round(Math.sin(x+t/460));
          e(x,y+1,9,3,dark);r(x-5,y-6,11,6,red);r(x-3,y-9,7,5,paper);
          r(x-1,y-21,3,13,ink);r(x-2,y-23,6,5,red);r(x-1,y-22,3,2,cream);
        }
        const party=E.aboard();
        for(let [k,,x,y] of where){
          const upper=y<250,v=upper?y-6:y+16,wait=k!=='home'&&!party.includes(k)&&safe();
          if(wait)A.person(a,k,x-2,v+5,upper?'down':'up');
          const u=x+20;
          r(u,v-12,3,19,ink);
          if(wait||k==='home'&&party.length===7)A.glow(a,u,v-14);
          else{e(u,v-14,6,6,ink);r(u-3,v-17,7,7,k==='home'?pink:pool);}
          for(let j=0;j<5;j++)r(u-5+Math.round(Math.sin(t/430+j)*4),y+(upper?1:-1)*(8+j*4),8-j,1,wait?'#fbd38b86':'#91edd571');
        }
      }};
  }
  function sail(k){
    if(!safe())return T.now();
    if(!op())FarmPage.open(id);
    if(modal.open)closeModal();
    if(R.keys.includes(k))FarmGame.walkTo({kind:'look',id:k});
  }
  const take=['Take the wheel',()=>sail(),'go'];
  const dinner=['Set the table',E.setTable,'eat'];
  const route=['The yellow lamps',phone,'route'];
  const landing=['Tie up at the pier',T.land,'dock'];
  function phone(){
    const party=E.aboard(),rest=R.keys.filter(k=>!party.includes(k));
    page('Thursday service',[
      rest.length?'Go by the yellow lamps. Pick a landing to steer there.':'Everyone’s aboard. All seven windows are lit.',
      party.length?'At the table · '+party.map(R.name).join(', '):'In the cupboard with the plates there’s a little brass bell. It rings every time you turn.'
    ],[
      !rest.length&&dinner,
      ...rest.map(k=>[R.name(k),()=>sail(k),k,E.calls[k][2]]),
      take,landing,others,home,exit
    ],T.cover,'The dining car on the river.','ferryride');
  }
  const docks={
    debbie:[
      'Debbie’s standing on the ramp of an empty moving truck. “You’re going to have to back up a little.”',
      '“How many did you take out of here?”',
      '“All but one. There’s a man who went down the street to get something to eat. His things are going around in it.”'
    ],
    breezy:[
      'Breezy has the cord of a microphone over her shoulder. You can hear her describing a patch of fog. With her other hand she spells something in the air.',
      'D. E. B.',
      'The patch of fog is expected to lift.'
    ],
    erin:[
      'Erin, on the bottom step, is looking over your head. “You can take that thing under the bridge if you do it now.”',
      '“What if we can’t get back?”',
      '“Then we’ll have to have breakfast.”'
    ],
    sakura:[
      'A woman is holding the back of Sakura’s coat at the crossing. When the light changes, Sakura keeps her hands in her pockets and lets the woman take her across.',
      '“That’s where we said goodbye the first time. Right there. It took us a long time to figure out we could just say goodbye once.”'
    ],
    leda:[
      'Leda waves you in with a book. “I had to go upstairs and ask. Did anybody know how it was going to end?”',
      '“The book?”',
      '“The stairs. They just keep going down.”'
    ],
    isha:[
      'The light’s just right. You wait for Isha to finish. She comes down in her stocking feet.',
      '“Can it stay still for a whole second?”',
      '“The boat?”',
      '“No. You.”'
    ],
    avery:[
      'Avery has been showing a movie on the white wall of the building opposite. Somebody on the second floor of the movie has opened a window and leaned out.',
      '“Leave it running,” she calls up. “I know how it ends.”'
    ]
  };
  const entry={
    debbie:'“If I could just find a socket. I brought a toaster.”',
    breezy:'“You’re listening to the river. Mind if I put you next to the window?” She lays the microphone on the sill.',
    erin:'“I’m going to stand next to the bell till I can get it to do that again.”',
    sakura:'She gives the woman her arm. There’s an empty chair by the till. A hand reaches past you to take their coats.',
    leda:'She takes the pepper shaker and moves it one place closer to the salt.',
    isha:'A photograph develops under a tea towel. Somebody has a shoe on the wrong foot.',
    avery:'“Did they ever come and get the tables?” A second later she starts laughing. “I mean the other tables.”'
  };
  function pickup(k,party){
    const on=j=>party.includes(j);
    if(k==='breezy'&&on('debbie'))return 'Debbie breathes on the glass and writes YES backwards with her finger.';
    if(k==='debbie'&&on('breezy'))return 'From the windowsill the weather report begins again. Debbie answers it. “Yes, honey. I know.”';
    if(k==='isha'&&on('avery'))return '“She can’t,” says Avery. “I have about four miles of film as evidence.”';
    if(k==='avery'&&on('isha'))return 'Isha turns the camera round. The man in the window has already got his face ready.';
    if(k==='erin'&&on('leda'))return 'Leda slides her book onto an empty chair. “I saved you the seat next to me.”';
    if(k==='leda'&&on('erin'))return 'Erin taps a place next to her. “I came down those stairs once. I can tell you.”';
    if(k==='sakura'&&on('erin'))return 'Erin puts two cups out. “I know that coat.”';
    return party.length?R.name(party.at(-1))+' holds the door with one foot.':'The bell over the door rings when the boat touches the landing.';
  }
  function use(k){
    if(!safe())return T.now();
    if(k==='route')return phone();
    const party=E.aboard();
    if(party.includes(k))return faces(k,[
      'The light on the dock is blue. '+R.name(k)+' leans out to see what you’re looking at.',
      entry[k]
    ],[party.length===7&&dinner,route,take,landing,home]);
    const board=()=>{
      const aboard=[...new Set([...E.aboard(),k])];update({aboard,moored:k});
      FarmScore.chime((aboard.length-1)%5);
      const full=aboard.length===7;
      faces(k,[
        entry[k],full?'The last dark window goes yellow. In the kitchen the man at the counter starts taking plates off the top shelf.':
          aboard.length===1?'The first light comes on.':'Another window goes yellow.'
      ],[full&&dinner,route,take,landing,home],E.calls[k][2]);
    };
    faces(k,[...docks[k],pickup(k,party)],[['Come aboard',board,'aboard'],route,take,home],E.calls[k][2]);
  }
  return {make,phone,sail,use,op};
})();
