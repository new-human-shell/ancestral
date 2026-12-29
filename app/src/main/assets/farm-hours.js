/* Two Mornings. These nine rooms borrow the painted storefronts. Their
   residents, phone, errands and calendar belong only to this local story.
   A viewpoint never changes the player's profile or their house key. */
'use strict';
window.FarmHours=(()=>{
  const {get,set,open,show,text,fine,event,canvas,animate,actions}=FarmPage;
  const art=FarmHoursArt;
  const people=['ramya','mei'],who={ramya:'Ramya',mei:'Mei'};
  const names={home:'Our kitchen',town:'Main Street',panera:'Panera',heb:'H-E-B',school:'Preschool',ihop:'IHOP',
    reading:'The reading room',sound:'Sound studio',garden:'The pear garden'};
  const room=k=>'hours-'+k;
  const has=id=>typeof id==='string'&&id.startsWith('hours-')&&Object.hasOwn(names,id.slice(6));
  const s=()=>get('duetHours',{});
  const focus=()=>people.includes(s().focus)?s().focus:'ramya';
  const mine=(key=focus())=>s()[key]||{};
  const other=(key=focus())=>key==='ramya'?'mei':'ramya';
  const day=(key=focus())=>mine(key).day||0;
  const dates=['Tuesday morning','Thursday morning','Saturday evening'];
  const allowed=()=>!!FarmLife.household&&FarmYears.age()===3;
  const view=area=>has(area)&&allowed()&&focus()||null;
  const current=()=>FarmGame.inspect().area;
  const active=()=>view(current());
  const go=k=>()=>{if(allowed())open(room(k));};
  const leave=['Stand up',()=>closeModal(),'leave'];
  const present=['Return to the present',()=>FarmDay.present(),'present','Home · My own phone and clock'];
  const note=['My plans',()=>phone(),'plans'];
  const play=notes=>FarmDevices.sound(notes);
  function save(patch){return allowed()&&FarmLife.merge({duetHours:{...s(),...patch}});}
  function write(patch,key=focus()){return save({[key]:{...mine(key),...patch}});}
  const persons={};
  function player(area){
    const k=view(area);if(!k)return;
    const i=mine(k).outfit??(day()===2?2:area===room('home')?0:1);
    const id='hours:'+k+':'+i;
    if(!persons[id]){
      const clothes=k==='ramya'?
        [[8,'#bc85a7',5,'#945ca1'],[5,'#52628c',6,'#3b3659'],[7,'#a43c60',6,'#413a58']]:
        [[7,'#db876c',6,'#4e4e69'],[6,'#387d76',6,'#423649'],[5,'#724774',5,'#4f3a58']];
      const [shirt,shirtColor,pants,pantsColor]=clothes[i];
      const age=cast[k][1];
      persons[id]={name:who[k],id,age,sex:'Female',appearance:{...AvatarMaker.namedPreset(k,'Female'),
        shirt,shirtColor,pants,pantsColor,visualAge:age}};
    }
    return persons[id];
  }
  const base='<div data-hour-note></div>',keys='<div class="hours-keys"></div>',tools='<div class="hours-tools"></div>';
  function card(title,alt,html='',choices=[],nav=true,stamp=true){
    const role=active();
    const by=role&&stamp?fine(who[role]+' · '+dates[day(role)]):'';
    return show(title,'<span data-score="mornings"></span>'+canvas(168,92,alt)+by+html,
      [...choices,nav&&role&&note,nav&&role&&leave,role&&present],'hours');
  }
  function draw(root,method,ms=100){
    let a;
    return animate(root,(p,n,d)=>{a??=FarmPlacesArt.kit(d.canvas);method(a,n,d);},ms);
  }
  function copy(root,content){root.querySelector('[data-hour-note]').innerHTML=content;}
  function touch(el,method){
    el.onclick=e=>{
      const b=el.getBoundingClientRect();
      method(Math.floor(168*(e.clientX-b.left)/b.width),Math.floor(92*(e.clientY-b.top)/b.height));
    };
  }
  function fill(root,list,cls='.hours-tools',selected=[]){
    const slot=root.querySelector(cls);
    slot.replaceChildren();actions(list,slot);
    if(selected.length)for(const b of slot.children)b.setAttribute('aria-pressed',String(selected.includes(b.dataset.choice)));
  }
  const kit={s,mine,write,save,focus,active,other,who,day,dates,go,current,names,play,card,base,keys,tools,draw,
    copy,touch,fill,leave,present,note,phone:()=>phone(),switcher:()=>begin(other()),shelf:()=>shelf()};
  const story=FarmHoursDays(kit);
  function entry(k){
    if(!FarmLife.household)return;
    const saved=people.some(p=>mine(p).done||mine(p).day);
    if(FarmYears.age()!==3)return saved&&['The little tin by the kettle',shelf,'two-mornings','Two mornings in one week.'];
    const only=people.includes(k);
    return [only?'Walk as '+who[k]:'Two Mornings',()=>only?begin(k):select(),'two-mornings',
      saved?'The tin by the kettle.':only?'A little time to herself.':'Play as Ramya or Mei.'];
  }
  function select(){
    if(!allowed())return;
    const root=card('Two Mornings','Two mugs, a little red tin and the sun coming in over the sink',
      text('Each of them had written “leave me the key” on the calendar. Neither of them had said what for.')+
      fine('Two mornings and a Saturday evening. Walk either side of the same week. The farm keeps its own time.'),[
        ...people.map(k=>['Walk as '+who[k],()=>begin(k),k,story.guide(k).title]),
        s().started&&['Open the tin',shelf,'tin'],['Leave it here',closeModal,'stay']
      ],false);
    draw(root,(a,n,d)=>art.kettle(a,n,d,s()));
  }
  function begin(k){
    if(!allowed()||!people.includes(k))return;
    const clue=story.guide(k),q=mine(k);
    const root=card(who[k]+' · '+dates[day(k)],'Morning light and a portrait of '+who[k],
      text(story.start(k))+fine('Look under Local guide on the clock for my plans and directions.'),[
        ['Start in my kitchen',()=>enter(k,'home'),'home'],
        q.begun&&clue.place!=='home'&&['Pick up at '+names[clue.place],()=>enter(k,clue.place),'resume',clue.hint],
        ['The other side of the week',select,'switch'],['Maybe later',closeModal,'stay']
      ],false,false);
    draw(root,(a,n,d)=>art.intro(a,n,d,k,day(k)));
  }
  function enter(k,to){
    if(!save({started:true,focus:k,[k]:{...mine(k),begun:true}}))return;
    event('hours-'+k,'I walked a few mornings in '+who[k]+'’s shoes.');
    go(to)();
  }
  function phone(){
    if(!active())return select();
    const k=focus(),guide=story.guide(k),q=mine();
    const root=card(who[k]+'’s day','A handwritten map of the places on Main Street',
      text(guide.hint)+fine('Tap the map to walk there.'),[
        [guide.title,go(guide.place),'next',names[guide.place]],
        ['Messages from town',story.inbox,'inbox',story.latest()],
        ['What’s in my bag?',story.bag,'bag'],['All the doors',directory,'map'],
        ['Walk as '+who[other()],()=>begin(other()),'switch','This page will keep my place.'],
        q.day>0&&['The tin by the kettle',shelf,'tin'],['Keep walking',closeModal,'walk']
      ],false);
    paintedMap(root,guide.place);
  }
  function paintedMap(root,dest){
    const here=current().slice(6);
    const c=draw(root,(a,n)=>art.map(a,n,here,dest));
    touch(c,(x,y)=>{
      const best=Object.entries(art.stops).map(([key,[u,v]])=>[key,Math.hypot(x-u,y-v)]).sort((a,b)=>a[1]-b[1])[0];
      if(best?.[1]<18)go(best[0])();
    });
  }
  function directory(){
    const places=['home','town','panera','school','heb','ihop','reading','sound','garden'];
    const root=card('All the doors','The small map, in my pocket',keys+fine('The reading room and studio are on the south side of the street. The garden is at the east end.'));
    fill(root,places.map(k=>[names[k],go(k),'go-'+k]),'.hours-keys');
    paintedMap(root,story.guide(focus()).place);
  }
  function shelf(){
    if(!FarmLife.household)return;
    const older=FarmYears.age()!==3;
    const root=card('The tin by the kettle','Two rolls of film in a biscuit tin',
      text(older?'I thought it was for cookies. Behind a layer of baking paper I find a bus ticket and something wrapped in an old map.':
        'There’s room in the tin for a book of tickets and a reel. Neither of them has put the lid back on straight.')+
      fine('From the same week · '+people.filter(k=>mine(k).done).length+' of 2 evenings'),[
        ...people.map(k=>mine(k).day&&[who[k]+'’s side',()=>story.after(k),k+'-after']),
        people.some(k=>mine(k).done)&&['Put the reel on',()=>story.playback('home'),'watch'],
        people.every(k=>mine(k).done)&&['An extra minute',story.postscript,'after'],
        window.FarmHomeSong&&mine('mei').tune&&['Sing it back to Mei','home-song-tin','home-song'],
        !older&&['Walk a morning',select,'days'],['Put it back',closeModal,'stay'],!active()&&older&&present
      ],false);
    draw(root,(a,n,d)=>art.kettle(a,n,d,s()));
  }
  function decorate(p,clock){
    if(!FarmLife.household||!s().started)return;
    const {rect:r}=p;
    r(63,87,11,6,'#572237');r(64,87,9,5,'#bf3e43');r(63,86,11,2,'#fec377');
    if(mine('ramya').day)r(66,83,4,4,'#ffedb1');
    if(mine('mei').day){r(70,82,3,5,'#295963');r(71,82,1,6,'#9ac9b1');}
    if(Math.floor(clock)%6===0)r(64,85,2,2,'#fff9bc');
  }


  // The version of Tuesday on the map has its own call sheet. Familiar
  // people have the same faces as on Main Street. No contact is consulted.
  const cast={
    mei:['Mei',FarmAge.mei,'Female','mei'],ramya:['Ramya',FarmAge.ramya,'Female','ramya'],luna:['Luna',3,'Female','luna'],
    jason:['Jason',40,'Male','jason'],june:['June',35,'Female',6],olive:['Olive',59,'Female',11],
    kit:['Kit',19,'Male',9],jo:['Jo',27,'Female',12],bea:['Bea',71,'Female',14],cal:['Cal',32,'Male',10],
    tess:['Tess',21,'Female',2],mara:['Mara',41,'Female',13],sid:['Sid',49,'Male',8],
    pip:['Pip',4,'Male',7],daisy:['Daisy',4,'Female',13],lin:['Lin',29,'Female',6]
  };
  const here=(k,when)=>({
    home:[other(),'luna','jason'],
    town:when===2?['kit']:['kit','olive'],
    panera:when===2?['jo']:['jo','bea','tess'],
    heb:['lin'],school:['pip','daisy'],ihop:['mara'],
    reading:when===2?['cal']:['june','cal'],
    sound:when===2?[]:['sid'],
    garden:when!==2?[]:['june','olive',...(mine().invite==='bea'?['bea']:mine().invite==='tess'?['tess']:['sid'])]
  })[k];
  function locals(id,t,local){
    if(!view(id))return [];
    return here(id.slice(6),day()).map(key=>({...local('hours-'+key,...cast[key]),hoursPort:key}));
  }
  const familiar=['town','panera','heb','school','ihop'];
  const fixtures={
    home:[['kettle','By the kettle'],['shelf','The little red tin'],['coats','Wear something else'],
      ['wallet','The shopping bag'],['window','A note behind the glass']],
    reading:[['margins','The two accounts'],['viewer','A hand-cranked viewer'],['machine','The caption machine'],
      ['reading-chair','A chapter to myself'],['proof','Proof strips']],
    sound:[['spools','Sound diary'],['duet','Sing it both ways'],['listen','A listening game'],
      ['poster','The old poster'],['bench','Put on the headphones']],
    garden:[['snacks','Paper cups'],['screen','Under the pear trees'],['mix','The last check'],
      ['swing','Two seats'],['lights','The orchard lights']]
  };
  function interior(k,t){
    const targets=[{id:'exit',kind:'portal',label:'Main Street',to:room('town'),x:186,y:239,dir:'down',
      arrival:{x:186,y:215},hitbox:{x:155,y:225,w:64,h:31}}],blocks=[];
    const spots=[[61,109],[186,107],[311,109],[71,207],[302,207]];
    fixtures[k].forEach(([id,label],i)=>{
      const [x,y]=spots[i],w=i<3?93:88,h=i<3?90:59;
      targets.push({id,label,kind:'look',hoursPort:true,x,y:y+7,hitbox:{x:x-(w>>1),y:y-h,w,h}});
      blocks.push({key:id,x:x-(w>>1),y:y-23,w,h:23});
    });
    const seats=[[135,155],[242,150],[62,143]].map(([x,y])=>({x,y,path:[{x,y},{x:x+37,y:y+3},{x:x+32,y:y-11}]}));
    return {w:372,h:254,targets,blocks,spots:{},seats,spawn:targets[0].arrival,
      bounds:{x:9,y:89,w:354,h:156},paint:art.room(k,t,spots,s)};
  }
  function make(id,time){
    if(!view(id)){
      const door={kind:'portal',id:'exit',to:'town',dir:'down',x:93,y:127,label:'Back to town',arrival:{x:93,y:108}};
      return {name:'A quiet morning',w:186,h:146,bounds:{x:6,y:59,w:174,h:73},targets:[door],blocks:[],
        spots:{},seats:[],spawn:door.arrival,paint:(d,p)=>{p.rect(0,0,186,146,'#55334c');p.rect(76,116,34,18,'#edbb75');}};
    }
    const k=id.slice(6),when=day(),night=when===2;
    const t={...time,night,minutes:[448,570,1167][when],lateLaptop:false,school:!night,trivia:false};
    const old=familiar.includes(k),m=old?FarmTown.make(k,t):interior(k,t);
    m.seats=m.seats.slice(0,here(k,when).length);
    m.name=who[focus()]+' · '+names[k];m.roomAt=()=>m.name;
    const keys={hospital:'reading',court:'sound',neighborhood:'garden',lane:'home'};
    if(old){
      const paint=m.paint;
      m.paint=(d,p,clock,now,sprites)=>{
        paint(d,p,clock,t,sprites);
        if(k==='town')art.markers(d,p,clock,sprites);
      };
      m.targets=m.targets.map(q=>{
        // Borrow the storefronts, but only link rooms in this story. New
        // buildings on Main Street can still show the current directions.
        const to=keys[q.id]||q.to;
        if(q.kind==='portal'&&has(room(to))){
          return {...q,id:q.id==='lane'?'exit':to==='town'?'exit':to,to:room(to),label:names[to]};
        }
        return {...q,kind:'look',label:story.label(q.id)||q.label,hoursPort:true};
      });
    }
    const paint=m.paint;
    let last,goal;
    m.paint=(d,p,clock,now,sprites)=>{
      paint(d,p,clock,now,sprites);
      if(last!==s()){
        last=s();
        const guide=story.guide();
        goal=m.targets.find(q=>guide.place===k?q.id===guide.id:q.to===room(guide.place));
      }
      if(goal)sprites.push({y:20000,draw:()=>art.guide(p,clock,goal)});
    };
    return m;
  }
  function use(target){
    if(!active())return;
    story.use(target.id,current().slice(6));
  }
  function meet(person){
    if(active())story.meet(person.hoursPort,person);
  }
  FarmLife.register({'two-mornings':select});
  return {has,make,locals,use,meet,entry,player,phone,decorate,view};
})();
