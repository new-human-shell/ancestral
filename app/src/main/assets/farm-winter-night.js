/* Stations beneath the river. The clock at the platform only selects a
   view in the glass. No family member is moved from their real schedule. */
'use strict';
window.FarmWinterNight=(()=>{
  const {open,text,fine,actions,event}=FarmPage;
  const W=()=>FarmWinter,A=()=>FarmWinterArt;
  const id=k=>'winter-'+k;
  const area=()=>FarmGame.inspect().area?.slice(7);
  const go=k=>()=>open(id(k));
  const names={yard:'The thirteenth stop',glass:'Under Glass Market',bell:'The silent belfry',rink:'A ballroom of ice',tide:'The tide overhead'};
  const has=s=>typeof s==='string'&&s.startsWith('winter-')&&Object.hasOwn(names,s.slice(7));
  const read=()=>W().read(),write=patch=>W().write(patch);
  const back=()=>W().back;
  const row=()=>'<div class="wx-row" data-nite></div><p class="wx-status" role="status"></p>';
  const card=(title,alt,body,links)=>W().page(title,W().art(alt)+body,[...links,back()],true);
  const live=(root,fn,ms=180)=>W().draw(root,fn,ms);
  const mirrorIndex=k=>W().mirrors.indexOf(k);
  const guests=[
    ['Mei',26,'Female','mei','A car in the dark','Two lamps behind the glass. The road is reflected in the roof.',
      'The passenger window comes down. There’s a bag with a piece of toast in it. I know how many miles she had to go to get here.',
      '“I brought something for the ride. We can have it now if you’re hungry.”','A bag of toast','california','One window in a little red car'],
    ['Mark',34,'Male','mark','A window still lit','A brass bell. The clapper swings through empty air.',
      'A hand takes a little coil of wire out of the bell. He’s wearing the watch I used to borrow. The strap is brand new.',
      '“It ought to sound rather nice at the other end of the house. Go ahead. I’ll listen from here.”','A small bell','neighbor-music','A brass bell with no clapper'],
    ['Ramya',25,'Female','ramya','A turn on the ice','There are two lines cut into the ice. One goes underneath the other.',
      'She has written a word on the ice, in reverse. From the warm seats on the far side of the glass you could read it.',
      '“You’re standing on the last letter. Lift your foot a little.”','A note in reverse','laptop','Two silver lines in the ice'],
    ['Jason',23,'Male','jason','The stars at his feet','Someone’s put a chair out here. On the seat is a stack of exams.',
      'A man in shirtsleeves takes a photograph of the sky with the lens cap on. I lift my hand. He lifts the other one.',
      '“You’re going to need a coat.” He takes his off the chair and puts it over my shoulders. It fits.','A borrowed coat','campus-snow','An empty chair beneath a tide of stars']
  ];
  const home=k=>W().stops[mirrorIndex(k)];
  const who=k=>guests[mirrorIndex(k)];
  const caught=k=>!!read().windows?.[k];
  const waiting=k=>!!read().chairs?.[k];
  const ready=()=>W().mirrors.every(caught);
  const shared=()=>{
    const s=window.FarmHomeSong?.summary?.();
    return s?.ready&&s?.shared?s:null;
  };
  const phrase=()=>{
    const tune=shared()?.steps||[0,7,4,2,0,-3,4,7];
    return tune.slice().reverse();
  };
  function board(place){
    return ['The car across the tracks',()=>{
      if(!W().midnight())return W().timetable(W().year(),place);
      write({platform:place});
      const root=card('The last tram','A car running backward in rising snow',
        text('The driver’s coat hangs on the hook. All the seats face the window at the back.'),[
          ['Pull the cord',()=>{
            const t=W().clock();
            if(t.preview&&W().day(t)===24&&t.minutes===1439){if(!FarmDay.waitUntil(W().stamp(W().year(),25,0)))return;}
            open(id('yard'));
          },'cord'],['Listen at the glass',()=>FarmDevices.sound(phrase()),'listen']]);
      live(root,(a,n)=>A().car(a,n,place,true),120);
    },'board','13'];
  }
  function locals(full,t,local){
    const k=full.slice(7),s=read(),w=W();
    if(k==='yard'){
      const guests=w.mirrors.filter(waiting);
      const list=guests.map(j=>cast(j,local));
      if(!list.length)list.push({...local('winter-luna','Luna',5,'Female','luna'),winter:'luna'});
      if(s.sky&&w.number()===12)list.push({...local('winter-later','Luna',28,'Female','luna'),winter:'older'});
      return list;
    }
    const i=mirrorIndex(k),friends=w.keys.filter(key=>w.home(key)===home(k));
    const friend=friends.find(key=>w.done(key))||friends[i%3];
    const helper=FarmLoop.actor(friend);
    return [cast(k,local),{...helper,id:'past:winter-'+friend,tram:false,winter:'friend',friend}];
  }
  function cast(k,local){
    const [name,age,sex,preset]=who(k);
    const p=local('winter-'+preset,name,age,sex,preset,preset==='jason'?{hair:3,facial:0}:preset==='mark'?{hairColor:'#784931'}:{});
    return {...p,winter:k};
  }
  function make(full,t){
    const k=full.slice(7),yard=k==='yard',w=yard?634:474,h=yard?312:288;
    const targets=[],blocks=[],seats=[],index=mirrorIndex(k);
    function door(key,to,label,x,y,hitbox,dir='up'){
      const dx=dir==='left'?21:dir==='right'?-21:0;
      targets.push({kind:'portal',id:key,to,label,x,y,dir,hitbox,arrival:{x:x+dx,y:y+(dx?0:dir==='up'?19:-24)}});
    }
    function point(key,label,x,y,width,height,to){
      const box={x:x-width/2,y:y-height,w:width,h:height};
      blocks.push({key,x:x-width/2,y:y-19,w:width,h:19});
      if(to)door(key,id(to),label,x,y+7,box);
      else targets.push({kind:'look',id:key,x,y:y+7,label,hitbox:box,winter:k});
    }
    const platform=read().platform||'market';
    door('exit',yard?'loop-'+platform:id('yard'),yard?W().label(platform):names.yard,w/2,h-20,{x:w/2-33,y:h-32,w:66,h:28},'down');
    if(yard){
      W().mirrors.forEach((v,i)=>point(v,names[v],93+149*i,137,121,118,v));
      point('sky','A little map of the sky',111,261,97,77);
      point('place','The Christmas table',221,262,80,59);
      point('watch','A clock without hands',410,260,76,71);
      point('train','A car at the end of the line',535,259,129,65);
    }else{
      for(let i of [-1,1]){
        const next=W().mirrors[(index-i+4)%4];
        door(i===1?'east':'west',id(next),names[next],i===1?w-15:15,172,
          {x:i===1?w-34:0,y:141,w:34,h:69},i===1?'right':'left');
      }
      point('glass',who(k)[4],237,127,132,106);
      point('gift','On the other side of the string',70,126,85,64);
      point('bell','One chime under the river',403,126,83,74);
      point('chair','An extra place',90,239,92,56);
      point('trace','On the ice',386,239,85,58);
    }
    const y=yard?181:166;
    for(const [dx,dy] of [[-74,0],[66,-1],[-155,-9],[153,6],[0,18]]){
      const x=w/2+dx;seats.push({x,y:y+dy,path:[{x,y:y+dy},{x:x+13,y:y+dy+7},{x:x+4,y:y+dy-5}]});
    }
    return {name:names[k],w,h,targets,blocks,spots:{},seats,bounds:{x:9,y:114,w:w-18,h:h-122},
      spawn:targets[0].arrival,paint:A().under(k,w,h)};
  }
  function meet(person){
    const k=person.winter;
    if(k==='older')return thirteenth();
    if(k==='luna'){
      const root=card('Luna','Four lights on the underside of the water',text('“I put a chair for everybody. Look up there. That’s the bottom of ours.”'),[
        ['Look up',sky,'sky'],['Follow her footprints',go('glass'),'glass']]);
      return live(root,(a,n)=>A().skyMap(a,n,read(),[]));
    }
    if(k==='friend'){
      const j=person.friend;
      return W().page(W().name(j),W().story(j,W().done(W().keys[(W().index(j)+11)%12])?
        'Somebody left this at the lamp. The knot’s come through the ice.':'Look. The other end of my shadow is getting on the tram.'),[
        ['The glass',()=>windowView(area()),'glass'],['The lantern upstairs',W().toStop(W().home(j)),'above'],back()],true);
    }
    return caught(k)?chair(k):windowView(k);
  }
  function use(t){
    const k=t.winter||area();
    const actions={sky,place:breakfast,watch:clock,train,glass:()=>windowView(k),
      chair:()=>chair(k),gift:()=>string(k),bell:()=>bell(k),trace:()=>trace(k)};
    actions[t.id]?.();
  }
  function string(k){
    const w=W(),place=home(k),s=read(),list=w.keys.filter(v=>w.home(v)===place);
    const line=list.some(v=>w.done(v))?'The strings are tied underneath the parcels. Somebody has been pulling them up through the ice.':
      'Little ends of string. One has a knot in it.';
    const root=card('The other end',place+' under the ice',text(line),[
      w.carrying(place),...list.map(v=>[w.name(v),()=>w.ask(v),'open-'+v,w.title(v)]),
      ['Over the water',w.toStop(place),'up']]);
    live(root,(a,n)=>A().lantern(a,n,place,s,true));
  }
  function bell(k){
    const title=shared()?.title,order=mirrorIndex(k);
    const root=card('A sound through the ice','A little bell in the snow',
      text(title?'The last few notes of “'+title+'”. It takes a minute to recognize them in this order.':
        'The last sound a bell makes lists upward through the water. A moment later the hammer strikes.'),[
        ['Play the ringing backward',()=>FarmDevices.sound(phrase()),'reverse'],
        ['Strike the bell',()=>FarmDevices.sound([0,[0,4,7,12][order],0]),'note'],
        title&&['From the other end',()=>window.FarmHomeSong?.play?.(root),'family'],
        ['Back to the glass',()=>windowView(k),'glass']]);
    live(root,(a,n)=>A().echo(a,n,1,0));
  }
  function trace(k){
    const [name,,,,title,line,reply,,,room]=who(k);
    const root=card(title,who(k)[10],text(caught(k)?reply:line),[
      ['The other side of the glass',()=>windowView(k),'glass'],
      ['Go back with '+name,room,'past'],['To the thirteenth stop',go('yard'),'yard']]);
    live(root,(a,n)=>A().echo(a,n,mirrorIndex(k),0));
  }
  // Two images slip past one another in a frosted clock face. Each dial
  // runs backwards. The player has both a visible outline and a text cue.
  function windowView(k){
    const i=mirrorIndex(k),[name,,,,title,line,reply]=who(k),fixed=caught(k);
    let pos=read().dials?.[k]??[4,9,6,2][i];
    const root=card(title,who(k)[10],fine(fixed?reply:line)+row(),[
      ['Touch the two lights',touch,'touch'],fixed&&['The empty chair',()=>chair(k),'seat'],
      ['Walk out of the picture',go('yard'),'yard']]);
    const a=W().kit(root),note=root.querySelector('[role=status]');
    function draw(){
      A().echo(a,0,i,pos);
      const n=pos>6?12-pos:pos;
      note.textContent=pos?(n===1?'One mark apart.':n+' marks apart.')+' The one in the glass moves backward.':
        'Only one light now. There’s a face on the other side.';
    }
    function shift(t){
      pos=(pos+t+12)%12;W().update('dials',k,pos);draw();
      if(!pos)FarmDevices.sound([0,7,12]);
    }
    function touch(){
      if(pos){
        note.textContent='Two cold spots under one hand. '+['The car is still moving.','The bell is still swinging.',
          'The skater hasn’t reached the crossing.','The stars are floating above the water.'][i];
        return;
      }
      W().update('windows',k,true);event('winter-window-'+k,'There was a trace of '+name+' on the glass below the river.');chair(k);
    }
    actions([['‹ Earlier',()=>shift(1),'earlier'],['Later ›',()=>shift(-1),'later']],root.querySelector('[data-nite]'));
    a.d.canvas.onclick=e=>{const r=e.currentTarget.getBoundingClientRect();shift(e.clientX-r.left<r.width/2?1:-1);};draw();
  }
  function chair(k){
    if(!caught(k))return windowView(k);
    const i=mirrorIndex(k),[name,,,,,,line,reply]=who(k),joining=waiting(k);
    const root=card(name,who(k)[10],text(line)+text(reply)+(joining?fine('There’s a place saved at the table.'):''),
      [[joining?'Let them stay here':'Save a seat at breakfast',()=>{
        W().update('chairs',k,!joining);open(id('yard'));
      },'chair'],['Look up',sky,'sky'],['Follow the track',()=>trace(k),'trace']]);
    live(root,(a,n)=>A().echo(a,n,i,0));
  }
  function train(){
    const s=read(),k=s.platform||'market';
    const root=card('The first tram','Light on the rails',text('All the seats face the front now.'),[
      s.sky&&['Breakfast time',morning,'morning','Visit Dec 25 · 7:50 AM'],
      ['Get off at '+W().label(k),W().toStop(k),'up'],['Look at the sky',sky,'sky'],W().present()]);
    live(root,(a,n)=>A().car(a,n,k,false));
  }
  function clock(){
    const root=card('The clock has struck none','Thirteen stops in a ring',
      text('A drop of melted snow runs up my sleeve and turns into a little star.'),[
        ['Turn the clock over',sky,'sky'],['The first tram',train,'up'],
        ...W().mirrors.filter(k=>!caught(k)).map(k=>[names[k],go(k),'go-'+k,who(k)[4]])]);
    live(root,(a,n)=>A().skyMap(a,n,read(),read().sky?.order||[]));
  }
  const notes=[0,7,4,12];
  function sky(){
    const w=W(),s=read();
    if(!ready()){
      const root=card('On the underside of the ice','Hollow stars arranged over four windows',
        text('The stars with a hole in the middle move when I move. The others sit quite still.'),[
        ...w.mirrors.map(k=>[names[k],go(k),'go-'+k,caught(k)?who(k)[0]:'Two lights in the glass'])]);
      return live(root,(a,n)=>A().skyMap(a,n,s,[]));
    }
    const order=[];
    const root=card('A sky of our own','Join four stars in the order you want them to sound.',
      fine('Touch the four stars in any order.')+row(),[
        ['Tie the ends together',tie,'tie'],['Take one out',()=>{order.pop();draw();},'undo'],s.sky&&['See the old one',lights,'see']]);
    const a=w.kit(root),note=root.querySelector('[role=status]'),el=root.querySelector('[data-nite]');
    function add(i){if(!order.includes(i))order.push(i);FarmDevices.sound([notes[i]]);draw();}
    function draw(){
      A().skyMap(a,0,s,order);
      note.textContent=order.length?order.map(i=>guests[i][0]).join(' · '):'The sky is listening.';
      [...el.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(order.includes(i))));
    }
    function tie(){
      if(order.length<4){note.textContent='There’s still a loose piece of thread.';return;}
      write({sky:{order:order.slice(),chord:order.map(i=>notes[i])}});
      event('winter-sky-'+w.year(),'We tied a piece of thread between four stars under the water.');lights();
    }
    actions(guests.map(([name],i)=>[name,()=>add(i),'star-'+i]),el);
    a.d.canvas.onclick=e=>{
      const b=e.currentTarget.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
      add((x>.5?1:0)+(y>.5?2:0));
    };
    draw();
  }
  function lights(){
    const s=read(),song=shared();
    const root=card('The other way up','A new constellation, lit from below',
      text('In the window of the moving train I see our tree. At the very top, something I tied together a minute ago.'),[
        ['Hear the stars',()=>FarmDevices.sound([...s.sky.chord,...s.sky.chord.slice().reverse()]),'hear'],
        song&&['Play it from the house',()=>window.FarmHomeSong?.play?.(root),'song',song.title],
        W().number()===12&&['One more light',thirteenth,'older'],
        ['Catch the first tram',morning,'morning','Visit Dec 25 · 7:50 AM'],['Leave a different sky',sky,'again'],
        ['Stay here',go('yard'),'stay']]);
    live(root,(a,n)=>A().skyMap(a,n,s,s.sky.order),135);
  }
  function morning(){
    {if(!FarmDay.waitUntil(W().stamp(W().year(),25,470)))return;}open('loop-'+(read().platform||'market'));breakfast();
  }
  function oldStar(year){
    const w=W(),s=w.read(year),first=s.sky.order.find(i=>s.chairs?.[w.mirrors[i]]);
    const line=first===undefined?'Four points of light, in the same order I remember.':
      ['A spot of butter on the string. The toast is warm.','A little brass bell. The old leather strap is starting to go.',
        'The word is back on the glass. I slide over.','I put my hand in my own coat pocket. There’s an orange in it.'][first];
    const root=card('Christmas '+year,'The stars you tied together under the ice',text(line),[
      ['Play it again',()=>FarmDevices.sound(s.sky.chord),'hear'],
      ['See the table',()=>{{if(!FarmDay.waitUntil(w.stamp(year,25,470)))return;}breakfast();},'table','Visit Dec 25 · '+year],
      ['The box of ornaments','christmas-tree','tree']]);
    live(root,(a,n)=>A().skyMap(a,n,s,s.sky.order));
  }
  function thirteenth(){
    const root=card('The last seat','The window at the back of the train',
      text('A woman gets on carrying an armful of packages. “Can I sit here, Daddy?”')+
      text('A piece of red string has got caught in the button of her coat. She leaves it there.'),[
      ['Save the last seat',()=>{write({later:true});breakfast();},'save'],
      ['Follow her to the door','carolina','carolina','One possible Christmas'],['Stay on this train',train,'stay']]);
    live(root,(a,n)=>A().car(a,n,'quay',false));
  }
  function breakfast(){
    const w=W(),s=read(),guestsHere=w.mirrors.filter(waiting);
    if(!s.sky)return sky();
    const root=card('The breakfast table','Cups in the places saved at midnight',
      text(!guestsHere.length?'Someone left the table set for tea. There’s a star on the butter.':
        'The places I saved are warm. There’s a wet ring under every cup.')+
      (s.later?text('A long piece of red string runs all the way around the table. Luna has tied it to the smallest chair.'):''),
      [...guestsHere.map(k=>[who(k)[8],()=>gift(k),'seat-'+k,who(k)[0]]),
        ['A little music',()=>FarmDevices.sound(s.sky.chord),'tune'],
        w.number()===12&&!s.later&&['The thirteenth place',thirteenth,'more'],
        ['The tree','christmas-tree','tree'],['Follow the train',()=>w.timetable(),'tram'],
        ['North Carolina','carolina','carolina','One possible Christmas'],w.present()]);
    live(root,(a,n)=>A().breakfast(a,n,s),270);
  }
  function gift(k){
    const [name,,,,,,,,title,room]=who(k);
    const line=['Two slices of toast in a paper bag. The butter has made a little map on one side.',
      'The bell rings once at this end. From the kitchen a teaspoon strikes a cup in reply.',
      'Steam from my mug has brought the writing out. I can read it now. “Slide over.”',
      'There are two little oranges in the pocket. I know that coat.'][mirrorIndex(k)];
    const root=card(name+' · '+title,who(k)[10],text(line),[
      ['Look out of their window',room,'window'],['Back to breakfast',breakfast,'table']]);
    live(root,(a,n)=>A().echo(a,n,mirrorIndex(k),0));
  }
  return {has,locals,make,meet,use,board,breakfast,oldStar};
})();
