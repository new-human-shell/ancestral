/* Side street. A visit, a second-hand projector and the neighborhood's
   first picture show. Original characters and stories, local to the save. */
'use strict';
window.FarmNeighbors=(()=>{
  const {get,set,show,text,scene,open,say,fine,canvas,animate,event}=FarmPage;
  const A=FarmNeighborsArt;
  const day=(t=FarmDay.time())=>Date.UTC(t.year,t.month,t.day)/86400000;
  const read=()=>get('sideStreet',{});
  const write=patch=>set('sideStreet',{...read(),...patch});
  const date=n=>new Date(n*86400000).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
  const drawing=(root,fn,rate=0)=>animate(root,(_,n,d)=>fn(FarmPlacesArt.kit(d.canvas),n),
    matchMedia('(prefers-reduced-motion: reduce)').matches?0:rate);
  const room=id=>'neighbor-'+id;
  const here=id=>()=>open(room(id));
  const exit=['Stand up',()=>closeModal(),'done'];
  // Keep both rooms in old saves. The only street entrance is the shared porch.
  const streetDoors=large=>[
    ['music',61,88],['yard',173,88],['gage',288,104],
    ['family-nc',399,108],['nash',494,70],large?['scott',610,134]:['scott',587,88]
  ];
  function household(t=FarmDay.time()){
    const year=t.year+FarmYears.age()-3;
    const pine=FarmKin.pine(t),large=year>=2001&&year<=2016;
    return {year,pine,large,roxy:large&&FarmDogs.location('roxy',t)==='neighbor-scott'};
  }
  // Temporary House visit. Keep the deck in Wilmington, outside the standalone app.
  function houseIdeas(){
    if(FarmGame.presence()?.place!=='neighbor-scott'||household().pine)return null;
    return [
      'Luna, can you find Ashley?',
      'Luna, can you find Grandma Sheila’s red ball?',
      'Luna, can you give Papa Scott a high five?',
      'Luna, can you tell Mommy “I love you”?',
      'Luna, can you go find Daddy and Mommy and make them kiss?',
      'Luna, can you give Ramya a hug?',
      'Luna, can you spin around five times?',
      'Luna, can you find a white couch and flop on it?',
      'Luna, can you go get one of your chicken nuggets and eat it?'
    ];
  }
  const hayesBirthday='2026-08-22';
  function hayesMonths(t=FarmDay.time()){
    const [year,month,day]=hayesBirthday.split('-').map(Number);
    return 12*(t.year+FarmYears.age()-3-year)+t.month+1-month-Number(t.day<day);
  }
  const rooms={
    street:['Wilmington · Side street','neighborhood','The neighborhood',[
      ['post','The bills on the gate'],['prints','A blue envelope']]],
    music:['Mark’s music room','street','Side street',[
      ['jacket','The record collection'],['keys','Play the piano'],['guitar','The guitar'],
      ['cabinet','Turntable and Tabulate'],['library','Books on the armchair']]],
    gage:['Gage and Campbell’s house','street','Side street',[
      ['tools','Two kitchen drawers'],['belt','The old projector'],['bike','A bicycle, upside down'],
      ['crate','The free pile'],['g-note','By the front door']]],
    campbell:['Campbell’s studio','gage','Gage and Campbell’s house',[
      ['wash','A row of prints'],['film','Four little pictures'],['hats','A coat stand'],
      ['lamp','Make a shadow'],['c-note','Under the doormat']]],
    nash:['Nash and Taylor’s place','street','Side street',[
      ['card','A card on the mantel'],['mobile','A little wooden mobile'],['quilt','A patchwork quilt']]],
    scott:['Scott and Sheila’s house','street','Side street',[
      ['rocker','A rocking chair'],['tea-tray','A pitcher of tea'],['family-frame','The photo by the window']]],
    yard:['Susie’s garden','street','Side street',[
      ['plants','The seed table'],['sheet','A clothesline'],['bench','An old bench'],
      ['basket','A picnic basket'],['prints','The blue envelope']]],
    first:['The garden · first print','grandma','Grandma’s house',[
      ['plants-a','A pot on the ledge'],['sheet-a','The clothesline'],['bench-a','A painted bench'],
      ['camera-a','Behind the camera'],['prints','Sit with Grandma']]],
    second:['The garden · second print','grandma','Grandma’s house',[
      ['plants-b','A pot on the ledge'],['sheet-b','The clothesline'],['bench-b','The bench, in the sun'],
      ['camera-b','Behind the camera'],['prints','Sit with Grandma']]],
    screening:['An open-air cinema','yard','Susie’s garden',[
      ['plants','The start of a garden'],['play','Start the picture'],['bench','Room on the bench'],
      ['snacks','Something to eat'],['camera-night','The old camera']]]
  };
  const has=id=>typeof id==='string'&&id.startsWith('neighbor-')&&
    (Object.hasOwn(rooms,id.slice(9))||!!window.FarmSideRide?.has(id));
  const cast={
    gage:['Gage',30,'Male','gage'],campbell:['Campbell',29,'Male','campbell'],
    nash:['Nash',30,'Male','nash'],taylor:['Taylor',30,'Female','taylor'],hayes:['Baby Hayes',0,'Male','hayes'],
    scott:['Scott',70,'Male','scott'],sheila:['Sheila',66,'Female','sheila'],jason:['Jason',7,'Male','jason'],
    mark:['Mark',69,'Male','mark'],susie:['Susie',67,'Female','susie-older'],
    grams:['Grandma',74,'Female',5],june:['June',35,'Female',6]
  };
  const tickets={
    Bea:[71,'Female',14,'I’m covering the premiere. Does anyone have a pencil?'],
    Cal:[32,'Male',10,'If you count the clicks, you can tell when to laugh.'],
    Tess:[21,'Female',2,'There’s a whole class in that one picture. Shall we watch it again?'],
    Sid:[49,'Male',8,'Would it be possible to get a bus on that little screen?'],
    Mara:[41,'Female',13,'I keep getting up to check if somebody needs something. You might have to hold me down.'],
    Chef:[42,'Male',4,'How long do we leave the light on before we turn the picture over?'],
    Jo:[27,'Female',12,'I made one little thermos. If I’d known there’d be this many people I’d have brought the urn.'],
    Roy:[73,'Male',14,'It said in the paper this was going to be good.'],
    Nell:[46,'Female',10,'Dipper has a thing about hats. He swallowed most of one.'],
    'Dipper and company':[46,'Female',10,'We’ll stay by the gate. He’s never seen a picture before.']
  };
  function guestFor(t=FarmDay.time()){
    const guest=read().plusOne;
    if(guest==='Dipper and company'&&!FarmDogs.alive('dipper',t))return;
    return guest;
  }
  // A pair of visiting hours. If someone leaves a house, their empty
  // workbench still invites you to try the thing they were figuring out.
  function visitors(place,t){
    if(place==='screening')return FarmKin.pine(t)?['gage','campbell','mark']:['gage','campbell','mark','susie'];
    if(place==='first')return ['susie'];
    if(place==='second')return ['grams'];
    if(t.minutes>=1380||t.minutes<420)return [];
    const {pine}=household(t);
    if(place==='scott'){
      if(!pine)return ['scott','sheila'];
      return FarmSchoolDays.atWinterPark(t)?['scott','susie']:['scott','susie','jason'];
    }
    if(place==='nash')return hayesMonths(t)<0?['nash','taylor']:['nash','taylor','hayes'];
    const home={mark:'music',susie:'yard',gage:'gage',campbell:'gage',june:'street'};
    if(t.minutes>=930&&t.minutes<1110&&t.dayOfWeek%2)home.gage=home.campbell='campbell';
    if(t.minutes>=1140&&t.minutes<1260){
      home.susie='music';
      if(read().belt&&read().strip){home.gage='yard';home.campbell='yard';}
    }
    if(t.minutes<570)home.susie='street';
    if(t.pineValley){delete home.susie;delete home.mark;}
    if(pine)delete home.susie;
    if(window.FarmCallClock?.location(t))delete home.mark;
    for(const k of ['gage','campbell'])if(window.FarmSideRide?.at(k,t))delete home[k];
    return Object.keys(home).filter(k=>home[k]===place);
  }
  function locals(id,t,local){
    if(window.FarmSideRide?.has(id))return FarmSideRide.locals(id,t,local);
    const place=id.slice(9);
    const group=visitors(place,t).map(k=>{
      let [name,age,sex,preset]=cast[k];
      if(k==='hayes'){
        age=Math.floor(hayesMonths(t)/12);
        if(age>=2)name='Hayes';
      }
      if(k==='nash'||k==='taylor')age+=FarmYears.age()-3;
      const person=local('neighbor-'+k,name,age,sex,preset,k==='grams'?{hair:11,hairColor:'#dedad3',glasses:10,shirtColor:'#8870a2'}:{});
      if(k==='hayes'){
        person.birthday=hayesBirthday;
        if(age===0)person.appearance.swaddled=true;
        else person.appearance.hair=age<5?2:3;
      }
      if(place==='scott'){
        const {year,pine}=household(t);
        person.age=person.appearance.visualAge=k==='jason'?FarmSchoolDays.jasonAge(t):(FarmPeople.age(k,t)??Math.max(18,age+year-2026));
        if(k==='scott'){
          person.appearance.cane=year>=2026;
          if(year<2017)person.appearance.hairColor=pine?'#664637':'#947258';
        }
        if(k==='susie')Object.assign(person.appearance,{hair:9,shirtColor:'#bb4b54'});
        if(k==='jason'){
          person.historyId='jason';
          Object.assign(person.appearance,{hair:3,facial:0,glasses:0,shirtColor:'#3779a5',pantsColor:'#c59562'});
        }
      }
      person.neighbor=place;person.neighborKey=k;return person;
    });
    if(place==='scott'){
      group.push(...FarmDogs.locals(id,t));
      if(household(t).year>=2026)group.push({id:'past:ashley',name:'Ashley',neighbor:place,
        neighborKey:'ashley',pet:{species:'cat',breed:'black'}});
    }
    const guest=place==='screening'?guestFor(t):null;
    if(Object.hasOwn(tickets,guest)){
      const [age,sex,avatar]=tickets[guest];
      group.push({...local('neighbor-guest',FarmCoffee.label(guest),age,sex,avatar),guestKey:guest,neighbor:place,neighborKey:'guest'});
    }
    if(window.FarmSideRide&&['gage','campbell'].includes(place))group.push(...FarmSideRide.locals(id,t,local));
    return group;
  }
  function make(id,t){
    if(window.FarmSideRide?.has(id))return FarmSideRide.make(id,t);
    const place=id.slice(9),street=place==='street';
    const [title,out,label,items]=rooms[place];
    const era=household(t),doors=streetDoors(era.large),family=place==='scott';
    const houseName=era.pine?'5005 Pine Street · Scott and Susie’s house':rooms.scott[0];
    const name=family?houseName:era.pine&&place==='yard'?'The garden':title;
    const things=[...items];
    if(family&&era.pine)things.push(['wood-train','Jason’s train'],['pencil','Pencil marks on the door']);
    if(family&&era.roxy)things.push(['roxy-bed','Roxy’s basket'],['cleats','A pair of muddy cleats']);
    const w=street?(era.large?694:648):family&&era.large?448:320,h=252,targets=[],blocks=[],points=[];
    function door(key,to,label,x,y,up=false){
      targets.push({kind:'portal',id:key,to,label,x,y,dir:up?'up':'down',
        arrival:{x,y:y+(up?19:-25)},hitbox:up?{x:x-44,y:19,w:88,h:92}:{x:x-24,y:y-6,w:48,h:20}});
    }
    door('exit',Object.hasOwn(rooms,out)?room(out):out,label,w/2,h-21);
    if(place==='gage'){
      targets.push({kind:'portal',id:'campbell',to:room('campbell'),label:rooms.campbell[0],x:303,y:153,
        dir:'right',arrival:{x:273,y:153},hitbox:{x:282,y:119,w:38,h:60}});
    }
    if(place==='music'&&window.FarmLift){
      targets.push({kind:'portal',id:'service',to:'lift-yard',label:'On three · The piano truck',
        x:303,y:153,dir:'right',arrival:{x:273,y:153},hitbox:{x:282,y:119,w:38,h:60}});
    }
    if(street)targets.push({kind:'portal',id:'food',to:'food-row',label:'Food · Sweet tea and burgers',
      x:18,y:154,dir:'left',arrival:{x:49,y:154},hitbox:{x:0,y:118,w:51,h:56}});
    if(street&&window.FarmSideRide){
      targets.push({kind:'portal',id:'cutting',to:'neighbor-cutting',label:'Through the cutting',x:w-17,y:154,
        dir:'right',arrival:{x:w-48,y:154},hitbox:{x:w-44,y:119,w:43,h:56}});
    }
    if(street)for(const [key,x,width] of doors){
      const parents=key==='family-nc';
      const title=parents?(era.pine?'Mark’s house':'Mark and Susie’s house'):
        key==='scott'?houseName:key==='yard'&&era.pine?'The garden':rooms[key][0];
      door(key,parents?key:room(key),title,x,119,true);
      const porch=targets.at(-1);
      if(parents){
        porch.townLink=true;
        // The red door still goes straight inside. The drive opens the grounds.
        door('driveway',key,'Front yard',x-26,126,true);
        const drive=targets.at(-1);
        drive.townLink=true;
        drive.hitbox={x:drive.x-12,y:114,w:25,h:24};
      }
      porch.hitbox={x:x-width/2,y:11,w:width,h:103};
      blocks.push({key,x:x-width/2,y:87,w:width,h:24});
    }
    const coords=street?[[82,211],[w-82,211]]:[[51,108],[w/2,108],[w-51,108],[51,216],[w-51,216]];
    things.forEach(([key,label],i)=>{
      const [x,y]=coords[i],width=key==='play'?96:74,height=i<3?78:43;
      points.push({key,x,y});
      blocks.push({key,x:x-width/2,y:y-20,w:width,h:20});
      targets.push({kind:'look',id:key,label,x,y:y+7,neighbor:true,hitbox:{x:x-width/2,y:y-height,w:width,h:height}});
    });
    const seats=place==='scott'?
      [{x:71,y:147,path:[{x:127,y:147},{x:127,y:177},{x:71,y:177},{x:71,y:147}]},
       {x:w-109,y:140,path:[{x:w-109,y:140},{x:w-71,y:140},{x:w-71,y:167},{x:w-109,y:167}]},
       era.pine?{x:105,y:181,path:[{x:105,y:181},{x:87,y:181}]}:
       {x:w/2,y:174,path:[{x:w/2,y:174},{x:w/2,y:132},{x:w/2-17,y:132},{x:w/2-17,y:174}]}]:
      place==='nash'?
      [{x:102,y:156,fixed:true,face:'right'},{x:218,y:156,fixed:true,face:'left'},{x:160,y:150,fixed:true,face:'down'}]:
      place==='screening'?
      [[63,146],[123,165],[198,165],[255,146],[222,193]].map(([x,y])=>({x,y,fixed:true,face:'up'})):
      [{x:street?174:87,y:150,path:[{x:street?174:87,y:150},{x:street?220:129,y:150}]},
        {x:street?305:221,y:153,fixed:true,face:'left'},{x:161,y:178,fixed:true,face:'up'}];
    const entry=street?targets.find(target=>target.id==='family-nc'):targets[0];
    return {name,w,h,targets,blocks,bounds:{x:11,y:89,w:w-22,h:h-97},seats,spots:{},spawn:entry.arrival,
      paint:A.room(place,w,h,t,points,read,doors,era)};
  }
  function meet(person){
    if(person.ride)return FarmSideRide.meet(person);
    const place=person.neighbor,k=person.neighborKey;
    if(k==='ashley')return scene('Ashley','Good kitty! Ashley purrs and bats a red ball under the white couch.',[
      ['Play ABC House',()=>{closeModal();ABCHouse.open();},'abc-visit'],['Bye, Ashley!',()=>closeModal(),'done']]);
    const s=read(),visits={...s.visits},d=day();
    const before=visits[k];visits[k]=before===undefined?d:before;
    write({visits});
    if(place==='nash')return familyVisit(person);
    if(place==='scott')return visitDad(person);
    if(place==='first'||place==='second')return open('photo-detail',place==='first'?'susie-a':'grams-b');
    if(place==='screening'){
      const seat={
        gage:'I’m directly below the beam. Can you tell how much taller I can sit?',
        campbell:s.ending?'Keep your eye on the flowerpot.':'I think I’ve got the height of the hat about right.',
        mark:s.tune?'When you hear the bit we wrote, watch Susie’s left hand.':'I’ll follow the crank with the guitar.',
        guest:person.guestKey==='Nell'&&!FarmDogs.alive('dipper',FarmDay.time())?
          'I always keep the seat by the gate. You get a good view of the whole garden.':tickets[person.guestKey||person.name]?.[3],
        susie:s.shows?.length?'Nobody got up. I suppose we have to run it again.':'If you sit by the screen you can watch the faces. That’s the best part.'
      };
      return scene(person.name,'“'+seat[k]+'”',[['Watch the film',play,'show'],exit]);
    }
    if(k==='june')return scene('June',s.shows?.length?
      '“We’ve put the date of your next show on the calendar. It’s the square with a tiny hat in it.”':
      '“Susie’s hanging the washing out. One white sheet, no pillowcases. Something’s up.”',
      [['Go round to the garden',here('yard'),'yard'],['Borrow my newspaper','street-paper','news'],exit]);
    if(k==='mark')return window.FarmCall?.intercept('mark',FarmDay.time())||open('mark');
    if(k==='susie')return susie();
    const g=k==='gage',away=place!==k,returning=before!==undefined&&before<d;
    const line=g?
      away?'I came in here to drop off some tracing paper. That was two hours ago.':
      s.shows?.length?'The kids want the bit where it broke down. How much trouble would it be to break it again?':
      s.belt?'Listen. That squeak on every fourth turn? It used to be on every turn.':
      returning?'I got the little wheel unstuck. I can’t for the life of me remember how the belts go.':
      'There’s a projector in my kitchen. Any chance the loose bits in this drawer go on it?':
      away?'I came for a screwdriver. Gage is showing me everything that ever needed one.':
      s.shows?.length?'I went to draw something else. Look what’s in the corner of the page. Same hat.':
      s.strip?'I got the ending. It was sitting in that pot the whole time.':
      returning?'I held the drawings up to the light. One page is two drawings. I can’t use them both.':
      'I can draw a hat standing still. When I try to make it move I keep drawing the wind.';
    scene(person.name,'“'+line+'”',[
      away&&['Stay and listen',()=>visitPair(g),'stay'],
      [g?'Help with the projector':'Look through the drawings',g?belts:film,'help'],
      window.FarmSideRide?.option(k),
      [away?(g?'Back to the kitchen':'Campbell’s studio'):'On the doormat',away?here(k):()=>note(g),'where'],
      s.invited&&['About the picture show',susie,'show'],exit]);
  }
  function visitPair(g){
    const s=read();
    write({visit:true});
    scene('Just for a minute',[g?'Gage and Campbell are tracing one another’s profiles. The line goes right off the page.':
      'They have the light on behind a bedsheet. There’s a rabbit on it with somebody’s watch on its wrist.',
      s.visit?'This time they’ve left a space for you.':'“If you come a little closer you can play a part.”'],[['Put a hand up to the light',shadow,'shadow'],exit]);
  }
  function note(g){
    const s=read();
    const name=g?'Gage':'Campbell';
    scene('A note from '+name,s.shows?.length?'“For the next one, can I sit in the audience for a change?”':
      (g?s.belt:s.strip)?'“Tell Susie I’ll bring it over. If I’m late it’s because I’m testing it outdoors.”':
      '“Try the '+(g?'studio':'kitchen')+' if I’m not here. Go ahead and have a try, I’ve left everything out.”',
      [window.FarmSideRide?.miss(g?'gage':'campbell'),[g?'Campbell’s studio':'Back to the kitchen',here(g?'campbell':'gage'),'next'],['Go see Susie',susie,'visit'],exit]);
  }
  function belts(){
    const s=read(),straps=s.belts||[0,0,0],dirs=[1];
    for(const b of straps)dirs.push(dirs.at(-1)*(b?-1:1));
    const solved=dirs.join()==='1,-1,-1,1';
    const next=()=>{write({belt:day()});event('side-belt','Two crossed belts and a straight one. The film wound on without a wrinkle.');belts();};
    const body=canvas(160,74,'The four wheels of a hand-cranked projector')+
      fine('Now   '+dirs.map(x=>x===1?'right':'left').join(' · '))+
      (s.belt?text('Gage threads a bit of blank film. The two little teeth fit neatly into the holes. “It’s ready. Where are the pictures?”'):
        text('The arrows scratched into the case go right, left, left, right. Cross a belt to make the next wheel turn the other way.')+
        '<div class="nb-thirds" data-belt></div>');
    const root=show('The projector',body,[
      !s.belt&&solved&&['Try the crank',next,'crank'],
      s.belt&&!s.strip&&['Campbell’s drawing table',here('campbell'),'campbell'],
      s.belt&&['Tell Susie',susie,'visit'],exit],'neighbors');
    if(!s.belt)FarmPage.actions(straps.map((b,i)=>[(b?'Uncross':'Cross')+' '+(i+1),()=>{
      straps[i]^=1;write({belts:straps});window.FarmDevices.sound([i*3-9]);belts();
    },'belt-'+i]),root.querySelector('[data-belt]'));
    drawing(root,(a,n)=>A.belts(a,dirs,n,s.belt),120);
  }
  const cards=['A gust lifts the hat','The hat clears the fence','It lands in a pot','A green shoot comes up'];
  function film(){
    const s=read(),strip=s.frames||[],active=strip.at(-1)??0;
    const move=i=>{write({frames:[...strip,i]});film();};
    const complete=strip.join()==='0,1,2,3',full=strip.length===4;
    const body=canvas(160,74,'A shadow of a hat and a fence')+
      (strip.length?fine(strip.map(i=>cards[i]).join(' / ')):text('Campbell’s drawings fell off the line. Put the pictures in the order they happened.'))+
      (s.strip?text(s.ending?'A flower comes up wearing a hat. Campbell cuts the last frame out of yellow paper.':
        'A hand reaches in. The hat goes back on its owner’s head. There’s a twig sticking out of it.'):
        full?text(complete?'“I’ve got two endings. Which one would you keep?”':
          '“The wind comes first. The pot’s on the far side of the fence. And I didn’t have to plant the hat.”'):'');
    const finish=ending=>{write({strip:day(),ending});event('side-strip','Four drawings. You can almost see the hat move.');film();};
    const root=show('Pictures on a string',body,[
      ...(!s.strip&&!full?[2,0,3,1].filter(i=>!strip.includes(i)).map(i=>[cards[i],()=>move(i),'frame-'+i]):[]),
      complete&&!s.strip&&['A new flower for the garden',()=>finish(1),'bloom'],
      complete&&!s.strip&&['A hat returned',()=>finish(0),'return'],
      !s.strip&&strip.length&&['Lift the last frame',()=>{write({frames:strip.slice(0,-1)});film();},'undo'],
      s.strip&&!s.belt&&['Back to Gage’s kitchen',here('gage'),'gage'],
      s.strip&&['Take the film to Susie',susie,'visit'],exit],'neighbors');
    drawing(root,a=>A.shadow(a,s.strip?4:active,s.ending));
  }
  function shadow(){
    const pick=id=>{write({hand:id});shadow();};
    const root=show('On the back of the sheet',canvas(160,74,'Your hand makes an animal in shadow')+
      text(read().hand?'“Do you think it lives in the hat?”':'Campbell moves the lamp closer. The finger on the wall reaches halfway to the ceiling.'),[
      ['A long beak',()=>pick(1),'bird'],['Two ears',()=>pick(2),'rabbit'],['Leave it in the film',film,'film'],exit],'neighbors');
    drawing(root,(a,n)=>A.hand(a,read().hand,n),180);
  }
  const goShow=()=>open(room('screening'));
  function susie(){
    if(!read().invited)write({invited:day()});
    const s=read(),ready=s.strip&&s.belt,last=s.shows?.[0],guest=guestFor();
    const line=last?'There were people standing at the gate who never came in. I’ve put the chairs on the other side of it this time.':
      ready?'I sent everybody a ticket. There’s no charge. I thought they’d like having something to hand me.':
      s.strip?'Campbell left the film in a biscuit tin. The biscuits are in a film tin now. Will you see how Gage is getting on?':
      s.belt?'Gage rolled the projector over here on a garden cart. Has Campbell finished drawing the pictures?':
      'We’ve got a sheet and a backyard. I asked Gage for a projector and Campbell for a picture. We’re having everybody over.';
    const root=show('A picture show',canvas(160,66,'A white sheet on the line under warm lights')+say('susie',line),[
      ready&&['Find a seat',goShow,'show'],
      !s.belt&&['Gage has the projector',here('gage'),'gage'],
      !s.strip&&['Campbell has the picture',here('campbell'),'campbell'],
      ['A place by the gate',gate,'gate',guest?'Saved for '+FarmCoffee.label(guest):'Who always misses the show?'],
      ['Susie’s seed packets',seeds,'seeds'],
      !s.tune&&['Ask Mark about music',here('music'),'music'],
      ['One of the old pictures','loose-prints','prints'],
      ['Walk around the garden',here('yard'),'yard']
    ],'neighbors');
    drawing(root,(a,n)=>A.garden(a,s,n),240);
  }
  function seeds(){
    const s=read(),d=day(),grown=s.seed&&d>s.planted;
    const line=!s.seed?'The bright packets all say to start indoors. Now where in this house do you suppose a seed can have a windowsill to itself?':
      grown?'Half the street has '+s.seed+' now. When I said I’d take a few I was thinking of a few seeds.':
      'Poke a hole in the bottom. We’ll use the other half of the carton for a saucer.';
    const root=show('Under the kitchen window',canvas(160,55,'A row of plants in cut-down cartons')+say('susie',line),[
      ...(!s.seed?['nasturtiums','sunflowers','sweet peas'].map((seed,i)=>[seed,()=>{
        write({seed,planted:d});event('side-seeds','Susie found a use for the empty milk cartons.');seeds();
      },'seed-'+i]):[]),
      grown&&!s.seedGift&&['Leave the extras at Panera',()=>{write({seedGift:true});scene('A sunny window','“Jasmine says we can have the windowsill if she gets to keep the first one that blooms.”',[exit]);},'gift'],
      ['About the picture show',susie,'show'],exit],'neighbors');
    drawing(root,a=>A.seed(a,s.seed,grown));
  }
  function gate(){
    const regulars=get('regulars',{}),s=read();
    const candidates=['Bea','Cal','Tess','Sid','Chef','Jo','Mara'].filter(name=>regulars.visits?.[name]||name==='Mara'&&s.nights?.length);
    if(s.pavement&&get('elsewhere',{}).knowNell)candidates.push('Nell');
    else if(s.pavement&&FarmDogs.alive('dipper',FarmDay.time()))candidates.push('Dipper and company');
    const pick=name=>{write({plusOne:name});scene('One handwritten ticket',name==='Mara'?'“I get off at six.” Susie turns the ticket over and writes “Also showing at breakfast.”':
      'Susie writes '+FarmCoffee.label(name)+' in very small letters. “Plenty of room in case they’re bringing someone.”',[['Back to Susie',susie,'back']]);};
    scene('One more chair','“Somebody who works when the rest of us play. Who do you know?”',[
      ...candidates.map((name,i)=>[FarmCoffee.label(name),()=>pick(name),'invite-'+i]),
      !candidates.length&&['The people at the counter','people','people','Try Panera by day or IHOP after eight.'],
      ['Back to Susie',susie,'back']]);
  }
  function play(frame=0){
    const s=read();
    if(!s.strip||!s.belt)return susie();
    const end=s.ending?'A flower comes up wearing a hat.':'The gardener takes the hat. There’s a twig in it.';
    const captions=[...cards,end];
    if(s.hand)captions.push(s.hand===1?'An enormous bird steals the picture.':'Two ears come up behind the fence.');
    const last=frame===captions.length-1;
    function done(){
      const d=day(),showings=[{day:d,guest:guestFor(),seed:s.seed,music:!!s.tune,power:!!s.cord,hand:s.hand},...(s.shows||[]).filter(v=>v.day!==d)].slice(0,12);
      write({shows:showings});
      event('side-show','The first night we hung a sheet in the garden and watched a hat fly.');
      credits();
    }
    const root=show('The travelling hat',canvas(160,74,'The film projected on the sheet')+
      text(captions[frame])+fine(s.cord?'The extension cord from IHOP reaches all the way to the fence.':'The crank clicks once between pictures.'),[
      [last?'Let the light come back':s.cord?'Next picture':'Turn the handle',last?done:()=>play(frame+1),'next'],
      frame>0&&['Run it backwards',()=>play(frame-1),'reverse'],exit],'neighbors');
    drawing(root,(a,n)=>frame===5?A.hand(a,s.hand,n):A.shadow(a,frame,s.ending,n),180);
    const notes=s.tune||[0,7,2,9,7,4];
    FarmDevices.sound([notes[frame],notes[(frame+1)%6]-12]);
  }
  function credits(){
    const s=read(),name=guestFor();
    const guest=({Mara:'Hayley has fallen asleep. Susie goes all the way around the garden to get a blanket without waking her.',
      Chef:'The chef high-fives the hand on the screen.',Tess:'Tess had the front two rows put the pictures back in order.',
      Sid:'Sid wants to know if we could do one with a bus.',Bea:'Bea asks who to credit for the wind.',
      Jo:'Jo is sitting down. Nobody has seen her sit down in weeks.',Cal:'Cal timed the whole picture. We beat the coffee.',
      Roy:'Roy says it was better than the book. You find out he’s seen it three times.',
      Nell:FarmDogs.alive('dipper',FarmDay.time())?'Her hand goes straight to Dipper’s collar when he sees the hat.':
        'Nell stays to help fold the sheet. The hat on the screen slips out of sight.',
      'Dipper and company':'Dipper went round the back to see where the hat came down.'})[name];
    show('Nobody leaves',say('susie','I didn’t know a picture that short could have an intermission.')+
      text(FarmCoffee.local(guest)||'The shadows of the people coming in late are still walking across the sheet.')+
      fine('Gage · projector   /   Campbell · pictures   /   '+(s.tune?'You and Mark · score':'Mark · guitar')),[
      ['Take a picture',snapshot,'camera'],['One more time',()=>play(),'again'],
      window.FarmSideRide?.rideLink(),
      ['Tomorrow’s paper','street-paper','news'],exit],'neighbors');
  }
  function snapshot(){
    const s=read();
    if(!s.shows?.length)return scene('The shutter','“We’ll take one after the show. That way we can be sure somebody came.”',[['Watch it',()=>play(),'show'],exit]);
    write({souvenir:s.shows[0]});open('loose-prints',2);
  }
  function walk(t=FarmDay.time()){
    if(!FarmDogs.alive('dipper',t))return null;
    return ['Walk to the corner together',()=>pavement(t)];
  }
  function pavement(t){
    const s=read(),n=day(t),who=get('elsewhere',{}).knowNell?'Nell':'Dipper’s person';
    const count=s.pavement?.length||0,already=s.pavement?.includes(n);
    if(!already)write({pavement:[...(s.pavement||[]),n].slice(-50)});
    const what=already?'He spends a while reading exactly the same patch of grass.':
      !count?'At the first driveway Dipper stops. At the second driveway you stop. He looks up at you.':
      count===1?'You stop at the second driveway together. He waits for you to start again.':
      s.plusOne?.startsWith('Dipper')?'He looks in the garden every time you pass. He’s still trying to find the hat.':
      s.seed?'You talk about the new '+s.seed+' coming up beside the steps.':
      ['A chalk drawing crosses the pavement. The rain spared a little piece of it under a parked car.',
       'The mail has gone already. You compare the number of envelopes you’ve had addressed to “Occupant.”',
       'Somebody is baking. Halfway down the block you both decide it must be bread.'][count%3];
    const root=show('Two driveways',canvas(160,64,'A golden dog waiting on the sidewalk')+
      text(what)+fine(who+' · '+(already?'Later that same day':date(n))),[
      count&&['Wait a little longer',()=>scene('Two driveways on the way back',
        get('elsewhere',{}).knowNell?'“Do you think he knows our names?” Nell asks. Dipper turns around twice.':
        'On the way back you see someone familiar without a dog. Neither of you is quite sure until the third wave.',[exit]),'wait'],
      ['Take the side street',here('street'),'street'],exit],'neighbors');
    drawing(root,(a,n)=>A.walk(a,n),240);
  }
  const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  function paper(fold=0){
    const t=FarmDay.time(),s=read(),v=get('regulars',{}),issue=days[t.dayOfWeek]+' · '+date(day());
    const lead=s.shows?.length?['A flying hat fills the garden','A white bedsheet drew a crowd to the side street this week. The picture is short enough to see on a lunch break. Watch for the shadow of a '+(s.hand===1?'bird':s.hand?'rabbit':'head')+' at the very end.',
      '“We still get requests for the bit where the picture jumps,” the projectionist said.']:
      v.published?['Story appears at a bus stop','A new short story arrived on Main Street overnight. It is free to read. Please put it back when the bus comes.',
      v.novel==='cake'?'We have received three letters about the flavor of the cake. The author declines to speculate.':'The driver confirms that his last passenger beat him to the next stop.']:
      ['A sheet left out in fine weather','Susie has hung one white sheet in the garden. It was dry before breakfast. It is still there.',
      'A local artist has been seen visiting the house with a biscuit tin.'];
    const seed=s.seedGift?'Free '+s.seed+' in the window at Panera. Bring a saucer.':
      'Wanted. A long extension cord. Ask at the counter after the breakfast crowd has gone home.';
    const rows=[
      lead,
      ['Notices',seed,v.hung?'One paper '+v.fold+' is on display at the preschool. The original paper is no longer available.':
        'Lost. Half a newspaper, last seen near a woman folding a hat.'],
      ['Corrections',s.shows?.length?'We called it a silent picture. The chair in the second row made a little noise throughout.':
        'The article about the pool was printed right side up. The photograph was upside down.',
        v.coffee==='chalk'?'The digital timer reported at Panera is in fact a small slate.':v.coffee==='clock'?'The digits above the counter refer to the age of the coffee. They are not the price.':
        FarmDogs.alive('dipper',t)?'The guest of honor at Tuesday’s breakfast was a dog. We misspelled his name. It is Dipper.':
        'The woman walking to the corner on Tuesday was walking home. We printed the photograph backwards.']
    ];
    const [title,first,last]=rows[fold];
    const root=show('The Three Streets',fine(issue)+'<article class="nb-news"><b>'+esc(title)+'</b>'+
      canvas(160,54,'An illustration from this morning’s local paper')+text(first)+text(last)+'</article>',[
      ['Fold to '+rows[(fold+1)%3][0].toLowerCase(),()=>paper((fold+1)%3),'fold'],
      window.FarmSideRide&&FarmSideRide.summary().known&&FarmSideRide.rideLink(),
      ['Go see for yourself',here('street'),'street'],exit],'neighbors');
    drawing(root,a=>A.paper(a,fold,s));
  }
  function customer(name,t){
    const s=read(),d=day(t),seen=s.readers||{},first=seen[name];
    if(first===undefined)write({readers:{...seen,[name]:d}});
    const old=first!==undefined&&d-first>=90;
    if(name==='Window seat'){
      const root=show('Randy · Window seat',canvas(160,54,'The paper is folded down the middle')+
        text(old?'“You know, I can tell the time by where the sun hits your half of the paper. That’s how long we’ve been doing this.”':
          first===undefined?'Randy offers you half his paper. “Ever notice a minute gets longer when you watch the clock?”':
          'Randy slides your half across the table. “I looked down for one headline and the rain stopped. Did you see it happen?”'),[
        ['Read my half',()=>paper(0),'paper'],
        ['Trade halves',()=>paper(2),'trade'],
        old&&['Invite Randy to the picture show',()=>{write({plusOne:'Roy'});susie();},'invite'],exit],'neighbors');
      drawing(root,a=>A.paper(a,0,s));return;
    }
    if(name==='Headset'){
      const shifts=s.calls||[],slot=d*3+Math.floor(t.minutes/480);
      if(!shifts.includes(slot))write({calls:[...shifts,slot].slice(-16)});
      const lines=[
        '“Yes, I can see the whole room. No, the coffee grinder is on this end.”',
        '“Could we keep a running list of who is speaking? The people at the next table would like to know too.”',
        '“I did book a breakout room. It’s the other side of the plant.”',
        '“We’ve merged with the call at the next table. There were three people on both calls and one of them was me.”',
        '“I’m asking for a show of hands. Including anyone in line for bread who’s been here the whole time.”',
        '“I’m going to need the table next to the outlet to abstain on this one.”'];
      const n=Math.min(lines.length-1,Math.max(0,shifts.length-Number(shifts.includes(slot))));
      return scene('Rachel · Headset',[
        old?'Rachel lifts one earphone. “We’ve saved you a spot in the meeting. It’s the one by the muffins.”':
          'Rachel waves you over. She’s still in a meeting.',lines[n]],[
        n>2&&['Raise a hand',()=>{write({proxy:true});scene('A unanimous vote','“That carries. We’ll leave the plant where it is.”',[exit]);},'vote'],exit]);
    }
  }
  function waitress(t=FarmDay.time()){
    const s=read(),nights=s.nights||[],shift=day(t)-Number(t.minutes<360),repeat=nights.includes(shift);
    const count=nights.length+Number(!repeat);
    if(!repeat)write({nights:[...nights,shift].slice(-30)});
    const first=FarmLife.role==='ramya'?'Ramya':'Jason',second=first==='Jason'?'Ramya':'Jason';
    const copy=s.cord?'“I’ve kept your cord behind the till. If Susie needs it she can take it, too.”':
      count>=3?'She sets down two glasses of water and a coil of orange cable. “There’s another outlet behind the sign.”':
      count===2?'“'+(FarmLife.household?first+', right? And that’s '+second+'’s seat. ':'')+'I remember the two laptops. Hang on, I can get you something for the laptop tomorrow night.”':
      repeat?'She fills both glasses from the same side of the table.':'“Two computers? I’d put them over here. If you run that cable across the aisle I’ll have to learn to jump.”';
    const root=show('Hayley · Overnight at IHOP',canvas(160,58,'A booth with two laptops under a neon sign')+
      text(copy),[
      count>=3&&!s.cord&&['Run the cord under the booth',()=>cord(0),'cord'],
      !s.cord&&count<3&&['Sit a little longer',()=>{
        write({booth:true});
        scene('The night shift',count===1?'She draws two tiny laptop computers on the check. “So I’ll know it’s you next time.”':
          'When the other customers go she does the crossword at the next table. The check is still upside down.',[exit]);
      },'sit'],
      s.cord&&['Invite Hayley to the show',()=>{write({plusOne:'Mara'});susie();},'ticket'],
      FarmLife.household&&['Open the laptop','laptop','work'],exit],'neighbors');
    drawing(root,(a,n)=>A.booth(a,s.cord,n),180);
  }
  function cord(side){
    const done=read().cord;
    const root=show('An orange extension cord',canvas(160,58,'Cable from a wall socket to the booth')+
      text(done?'“That’s it. Neither of you has to go home when the battery runs out.”':
        side?'“If it goes round the back, how do we get it to the other computer?”':'“Keep the aisle clear. And I have to be able to open that door.”'),[
      !done&&['Across the aisle',()=>scene('The short way','She steps right over the cord with four cups balanced on one arm. “Just the once.”',[['Try another way',()=>cord(0),'retry']]),'across'],
      !done&&!side&&['Along the wall',()=>cord(1),'wall'],
      !done&&side&&['Up behind the seat',()=>{write({cord:true});event('side-cord','At IHOP they keep an extension cord behind the till for us.');cord(2);},'back'],
      done&&['Thank her',()=>waitress(),'mara'],exit],'neighbors');
    drawing(root,(a,n)=>A.booth(a,done?2:side,n),180);
  }
  function visitDad(person){
    const dad=person.neighborKey==='scott',isJason=FarmLife.role==='jason';
    const era=household();
    if(era.pine){
      const child=person.neighborKey==='jason';
      const atSchool=FarmSchoolDays.atWinterPark(FarmDay.time());
      const words=atSchool?(dad?'“Jason left his train right across the hall on his way to school. Watch your step.”':
        '“Jason’s at Winter Park. Wait till he gets home and sees how tall he is now.”'):
        child?(person.age<5?'“Choo choo! Daddy, look!”':'“I made a railroad all the way to the kitchen. You have to buy a ticket to get a snack.”'):
        dad?'“Jason’s building a railroad. Susie and I have been taking the long way around the rug.”':
          '“Stand up straight for me, Jason. Let’s see how much you’ve grown since Christmas.”';
      return show(person.name,'<div class="life-speaker">'+avatar(person,'life-portrait')+'<div>'+text(words)+'</div></div>',[
        child?['Play trains',train,'train']:dad?['Sit with Scott',rocker,'sit']:['See the pencil marks',pencil,'height'],
        ['Look at the picture',familyFrame,'frame'],exit],'neighbors');
    }
    const s=read(),today=day();
    const words=dad?
      s.stayed===today?'“I was wondering if you were going to stay a little longer.”':
        isJason?'“Hey, son. Got a minute? I wanted to sit out here with you.”':'“Come on in. Did Jason tell you I’m his dad?”':
      s.tea===today?'“Don’t you hurry off, now. There’s plenty more where that came from.”':
        isJason?'“Well, hey, honey. Your daddy saw you coming up the walk. Y’all want some tea?”':
        '“I’m Sheila, Jason’s stepmom. Come on in, y’all. There’s fresh tea.”';
    const actions=dad?[['Sit with him',rocker,'sit'],['Look at the picture',familyFrame,'frame'],exit]:
      [['Have a glass',pourTea,'pour'],exit];
    show(person.name,'<div class="life-speaker">'+avatar(person,'life-portrait')+'<div>'+text(words)+'</div></div>',actions,'neighbors');
  }
  function rocker(){
    if(!visitors('scott',FarmDay.time()).length)return scene('Rocking chair','A folded throw across the back. The house is quiet.',[exit]);
    const s=read(),today=day();
    write({stayed:today});
    scene('Two chairs',s.stayed===today?'Scott rocks back. A moment later, you do too.':
      [s.tea===today?'The ice shifts in your glasses.':'The floorboards creak in the same two places.',
       '“What did you do today?” Scott asks. “Just today.”'],[
       ['Tell him about the walk',()=>scene('Scott','“Next time, come get me. We’ll walk it together.”',[exit]),'walk'],
       ['Stay a little longer',()=>scene('Two chairs','Somebody down the street starts a car. Neither of you gets up.',[exit]),'stay'],exit]);
  }
  function pourTea(){
    write({tea:day()});
    scene('The tea tray','A slice of lemon comes loose from the pitcher and slips into your glass.',[exit]);
  }
  function familyFrame(){
    const {pine,roxy}=household();
    scene('The photo by the window',pine?'Scott and Susie in front of the green house. Jason is between them, holding a wooden engine.':
      roxy?'Scott and Sheila have their good shoes on. Roxy has one muddy paw on each of them.':
        'Scott, Jason’s father, and Sheila, his stepmom. One corner of the print has faded in the sun.',[exit]);
  }
  function train(){
    scene('Pine Street station','A red engine with a cotton ball for steam. The last car is carrying three raisins.',[
      ['Blow the whistle',()=>{FarmDevices.sound([0,7,12]);scene('All aboard!','The train takes a wide turn around the rocking chair. One raisin makes it to the kitchen.',[exit]);},'whistle'],exit]);
  }
  function pencil(){
    const age=FarmSchoolDays.jasonAge(FarmDay.time());
    scene('The kitchen door','“Jason, '+age+'” in pencil. Just above it there’s a second mark, crossed out. Someone was standing on tiptoe.',[exit]);
  }
  function familyVisit(person){
    const key=person.neighborKey,months=hayesMonths();
    const first=months<0,small=months<12;
    const lines={
      nash:first?'“My wife Taylor made the moon. I got the job of hanging it.”':
        small?'“My wife Taylor thinks Hayes likes the yellow bird best. Watch what happens when the moon comes around.”':
        '“My wife Taylor made that little bird for Hayes. Every time we put it away somebody goes looking for it.”',
      taylor:first?'“I keep finding Nash standing on a chair, trying to get the moon level.”':
        small?'“Nash and I spent half the morning trying to get a laugh out of Hayes. Then I sneezed.”':
        '“That first yellow square on the quilt was a pair of baby pajamas. Nash saved the little feet.”',
      hayes:small?'':
        months<36?'“Moon!” Hayes points up with both hands.':'“Can you get them both to go around together?”'
    };
    if(key==='hayes'&&small){
      lines.hayes=FarmPage.turn('hayes-coo',months<2?['“Nnnh…”','“Eh… eh…”']:
        ['“Aaa… goo!”','“Ooooh… ah!”','“Brrr… pffft!”','“Hee… hee!”']);
      FarmScore.coo();
    }
    const age=key==='hayes'&&small?fine(months?months+(months===1?' month':' months')+' old':'Newborn'):'';
    show(person.name,'<div class="life-speaker">'+avatar(person,'life-portrait')+'<div>'+text(lines[key])+age+'</div></div>',[
      ['Turn the mobile',mobile,'mobile'],['Read the card',card,'card'],exit
    ],'neighbors');
  }
  function card(){
    const months=hayesMonths();
    scene('A card on the mantel',months<0?'Two little yellow footprints. The space for the date is still blank.':[
      'Baby Hayes · August 22, 2026','A tiny footprint in yellow ink. Nash and Taylor each added a thumbprint beside it.'
    ],[['Look at the mobile',mobile,'mobile'],exit],'neighbors');
  }
  function mobile(){
    const spin=bird=>{
      const baby=hayesMonths()>=0&&hayesMonths()<12&&visitors('nash',FarmDay.time()).includes('hayes');
      scene('One slow turn',[
        bird?'The bird sails through a patch of sunlight.':'The moon throws a crescent on the ceiling.',
        baby?'Hayes laughs. Nash and Taylor look at each other. “Again?”':'The string winds itself all the way back up.'
      ],[['Give it another turn',mobile,'again'],exit],'neighbors');
    };
    scene('A little wooden mobile','One yellow bird and a blue moon, balanced on a piece of thread.',[
      ['Send the bird around first',()=>spin(true),'bird'],['Start with the moon',()=>spin(false),'moon'],exit
    ],'neighbors');
  }
  function use(target){
    if(target.ride)return FarmSideRide.use(target);
    const id=typeof target==='string'?target:target.id;
    if(/-[ab]$/.test(id))return open('photo-detail',id);
    const s=read();
    const routes={'wood-train':train,pencil,rocker,'tea-tray':pourTea,'family-frame':familyFrame,post:()=>paper(),prints:()=>open('loose-prints'),cabinet:()=>open('mark'),card,mobile,
      belt:belts,film,lamp:shadow,'g-note':()=>note(true),'c-note':()=>note(false),sheet:susie,
      jacket:()=>open('record-shelf'),keys:()=>open('piano'),guitar:()=>open('strings'),
      library:()=>open('music-books'),play:()=>play(),plants:seeds,'camera-night':snapshot};
    if(routes[id])return routes[id]();
    const details={
      'roxy-bed':['Roxy’s basket','A very neat pile of socks, rolled up in the corner. Each one a different color.', ['Look for a match',()=>scene('One more sock','A very small twitch from under the cushion. The sock has a squeaker inside it.',[exit]),'sock']],
      cleats:['Cleats by the door','Two small cleat prints in the mud and four little paw prints between them.', ['Look at the picture',familyFrame,'frame']],
      quilt:['A patchwork quilt','Every square is a different size. Taylor stitched a little yellow bird into the corner of each one.', ['Find the bird on the mobile',mobile,'mobile']],
      tools:['The cutlery drawer','One side for forks and spoons. The other side for the things Gage couldn’t identify when he took the projector apart.', ['Try putting them back',belts,'fix']],
      bike:['The chain is on the counter','A loop of string goes around the two wheels. Twisting it once makes the front wheel run backwards.', ['Try it on the projector',belts,'fix']],
      crate:['Free to a good home',s.belt?'A sign reads “Belts, spare.” The box is empty except for a note. “I thought it said books.”':'Three old belts. There are marks on two of them where they’ve rubbed against themselves.', ['Lift the lid',belts,'fix']],
      wash:['The clothespins','The fence looks taller in each drawing. Then you notice the hat is getting smaller.', ['Try the pictures',film,'film']],
      hats:['A coat stand',s.strip?'There is potting soil in the brim.':'Five coats and no hat. A surprising number of coats for a film about a hat.', ['Look in the pictures',film,'film']],
      bench:['A crescent of green paint',s.souvenir?'There’s a little patch of green on the back of somebody’s shirt in the new picture too.':'The rest of the bench has weathered to silver. This little crescent is still bright green.', ['Open the blue envelope','loose-prints','prints']],
      basket:['A picnic basket','Susie has put the sugar at the bottom and the plates in the middle. On top, right where the napkins ought to be, are six little paper tickets.', ['Save one',gate,'gate']],
      snacks:['The interval',s.shows?.length?'Gage gives you the last biscuit. Nobody tells Campbell which tin it came out of.':'A voice behind you asks, “Is it all right if I eat the refreshments before the picture?”', ['Start the picture',()=>play(),'show']]
    };
    const [title,line,button]=details[id];
    const k=['bike','crate','tools'].includes(id)?'gage':['wash','hats'].includes(id)?'campbell':'';
    scene(title,line,[button,k&&window.FarmSideRide?.option(k),
      k&&window.FarmSideRide?.gifted(k==='gage'?'campbell':'gage')&&FarmSideRide.giftLink(k),exit]);
  }
  FarmLife.register({susie,'street-paper':()=>paper()});
  return {has,make,locals,visitors,houseIdeas,meet,use,walk,day,read,write,drawing,customer,waitress};
})();
