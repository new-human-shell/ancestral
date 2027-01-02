/* A public side street and other walkable places. Historic scenes make
   their own cast. They never alter ages, households, mail or the farm clock. */
'use strict';
window.FarmElsewhere=(()=>{
  const point=(x,y)=>({x,y}),rect=(x,y,w,h)=>({x,y,w,h});
  const areas={
    neighborhood:['The neighborhood',568,248],
    grandma:['Grandma’s house',292,224],
    briarwood:['Briarwood Farm · Waxhaw',968,306],
    oakhurst:['Oakhurst · the backyard',336,238],
    elsewhen:['Elsewhen',526,236],
    edmonton:['Edmonton · winter term',372,240],
    santabarbara:['Santa Barbara · by the sea',396,232],
    garden:['An imagined garden',354,254],
    california:['California · eight hours',474,228],
    apartment:['California · the early apartment',302,232],
    trading:['New York · before the bell',360,232],
    escondido:['Escondido · before Texas',352,234],
    carolina:['North Carolina · a Christmas to come',384,246]
  };
  // Each new region supplies its own map, cast and interactions. A missing
  // region cannot accidentally handle an unrelated household or town target.
  const regions={terminalStop:'FarmReturnTerminals',returnTrip:'FarmReturnTrip',carlsbad:'FarmCarlsbad',laJolla:'FarmLaJolla',seoul:'FarmSeoul',pyongyang:'FarmPyongyang',alumni:'FarmAlumni',carolinaCampus:'FarmCarolina',bodega:'FarmBodega',visits:'FarmVisits',wilmOuting:'FarmWilmingtonOutings',wilmSchools:'FarmWilmingtonSchools',nhrmc:'FarmHospital',teeter:'FarmTeeter',jarrodHouse:'FarmJarrod',endOfTime:'FarmEndOfTime',weHall:'FarmWeRegion',downtown:'FarmDowntown',pineValley:'FarmPineValley',monterey:'FarmMonterey',mall:'FarmMall',chinaCoast:'FarmChinaCoast',chinaSouth:'FarmChinaSouth',londonWalk:'FarmLondon',supperRow:'FarmFood',asia:'FarmAsia',sanDiego:'FarmSanDiego',abroad:'FarmAbroad',townRoads:'FarmTowns',geography:'FarmGeography',iv:'FarmIV',northCampus:'FarmCampusNorth',cherokee:'FarmCherokee',cep:'FarmCep',atlas:'FarmAtlas',neighbor:'FarmNeighbors',briar:'FarmBriar',onTime:'FarmOnTime',call:'FarmCall',jing:'FarmJing',coast:'FarmCoast',campus:'FarmCampus',escondidoPort:'FarmEscondido',exchange:'FarmExchange',stationRow:'FarmRow',optimalPort:'FarmOptimal',reach:'FarmReach',hoursPort:'FarmHours',tram:'FarmLoop',winter:'FarmWinter',noon:'FarmNoon',bindery:'FarmBindery',cordPort:'FarmCord',booth:'FarmBooth',liftPort:'FarmLift',lotPort:'FarmLot',midnightPort:'FarmMidnight',dayoffPort:'FarmDayOff',measure:'FarmMeasure',flatPort:'FarmFlats',skyPort:'FarmSky',nocturnePort:'FarmNocturne',hillScript:'FarmHillScript',backroad:'FarmBackroad',riverCity:'FarmRiverCity',dawnPort:'FarmDawn',thursday:'FarmThursday'};
  function region(id){
    if(typeof id!=='string')return null;
    for(const name of Object.values(regions)){
      const module=window[name];if(module?.has?.(id))return module;
    }
    return null;
  }
  const isArea=id=>Object.hasOwn(areas,id)||FarmAnnex.has(id)||!!region(id);
  const get=(k,def=null)=>FarmLife.get('elsewhere',{})?.[k]??def;
  function put(k,v){FarmLife.set('elsewhere',{...FarmLife.get('elsewhere',{}),[k]:v});}
  const milestone=(id,text)=>FarmLife.event('away-'+id,text);
  const day=t=>Date.UTC(t.year,t.month,t.day)/86400000;
  const action=(id,label,extra='')=>'<button type="button" class="btn '+extra+'" data-away="'+id+'">'+esc(label)+'</button>';
  const canvas=(label,w=144,h=74)=>'<canvas class="away-picture" width="'+w+'" height="'+h+'" role="img" aria-label="'+escAttr(label)+'"></canvas>';
  function panel(title,body,commands={},kind='visit'){
    showModal(esc(title),'away-'+kind,'<section class="away-panel">'+body+'</section>',closeModal);
    const root=modal.querySelector('.away-panel');
    for(const b of root.querySelectorAll('[data-away]')){
      const id=b.dataset.away;
      b.onclick=()=>commands[id]?.(b);
    }
    const pad=root.querySelector('.away-controls');
    if(pad){
      const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',r:'turn',R:'turn'};
      for(const dir of ['up','down','left','right']){
        const button=pad.querySelector('[data-away="'+dir+'"]');
        button.setAttribute('aria-label','Move '+dir);
        button.classList.add('away-arrow');
      }
      pad.addEventListener('keydown',e=>{
        if(e.ctrlKey||e.metaKey||e.altKey)return;
        const id=keys[e.key];
        if(id&&commands[id]){e.preventDefault();commands[id]();}
      });
      pad.querySelector('[data-away="turn"],[data-away="chart"]').focus({preventScroll:true});
    }
    modal.scrollTop=0;modalContent.scrollTop=0;
    return root;
  }
  function page(title,copy,choices=[],top='',folders){
    const commands={},buttons=choices.map(([name,fn],i)=>{
      commands[i]=fn;return action(i,name);
    }).join('');
    const root=panel(title,top+'<p>'+esc(copy)+'</p><div class="away-actions">'+buttons+btn('Done','close-modal')+'</div>',commands);
    const box=root.querySelector('.away-actions');
    // Group story choices, never the directional pads or copier switches.
    if(box.childElementCount>4){
      const done=box.lastElementChild;
      done.dataset.dismiss='';
      const rows=[...box.children].slice(0,-1);
      FarmPage.arrange(box,[...(folders?folders(rows):rows),done]);
    }
    return root;
  }
  function motion(node,draw,fps=15){
    let last=-1000,begin;
    function frame(now){
      if(!node.isConnected||!modal.open)return;
      if(begin===undefined)begin=now;
      if(now-last>=1000/fps){last=now;if(draw((now-begin)/1000)===false)return;}
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  const adultLuna=()=>FarmLife.get('age',3)===28;
  const ui={get,put,milestone,day,action,canvas,panel,page,motion,adultLuna};
  const dogNames={petie:'Petie',charles:'Charles',mickey:'Mickey',whiskers:'Whiskers',yogi:'Yogi',
    buddy:'Buddy',archie:'Archie',jack:'Jack',roxy:'Roxy',oscar:'Oscar',dipper:'Dipper'};
  function dog(key){
    return {id:'past:'+key,name:dogNames[key],placeDog:key,pet:{species:'dog',
      breed:key==='buddy'||key==='dipper'?'golden-retriever':'jack-russell'}};
  }
  const dogCache=new Map();
  function petFrame(person,face,pose){
    if(person.dogStage)return FarmDogs.frame(person,face,pose);
    const key=person.placeDog,cacheKey=[key,face,pose].join('.');
    if(dogCache.has(cacheKey))return dogCache.get(cacheKey);
    const src=PetArt.frame(person,face,pose);
    if(!src)return null;
    const c=document.createElement('canvas');c.width=24;c.height=32;
    const d=c.getContext('2d');d.drawImage(src,0,0);
    FarmPlacesArt.markings(d,key,face,pose);
    dogCache.set(cacheKey,c);return c;
  }
  function local(key,name,age,sex,preset,extra={}){
    const look=typeof preset==='number'?AvatarMaker.preset(preset,sex,ageStage({age})):AvatarMaker.namedPreset(preset,sex);
    return {id:'past:'+key,name,age,sex,appearance:{...look,visualAge:age,...extra}};
  }
  const jason=(age,part)=>local(part,'Jason',age,'Male','jason',{hair:age<30?3:16,facial:age<26?0:8,shirtColor:age<26?'#38678b':'#4d505e'});
  const mei=()=>local('early-mei','Mei',27,'Female','mei',{hair:8,shirtColor:'#b84b57'});
  // A separate visitor from Daniel at the arcade and his flat.
  const sneezer=()=>({id:'past:daniel-sneezer',cardKey:'daniel-sneezer',name:'Daniel Sneezer',sex:'Male',
    appearance:{...AvatarMaker.preset(6,'Male'),shirtColor:'#277671',hat:2,hatColor:'#db803a'}});
  function neighborName(t){
    if(get('knowNell')||FarmLife.get('discoveries',[]).includes('away-nell'))return 'Nell';
    if(!FarmDogs.alive('dipper',t))return 'A neighbor';
    const met=new Date(get('dipperDay',day(t))*86400000);
    const month=met.getUTCMonth()+18,year=met.getUTCFullYear();
    const end=Math.min(met.getUTCDate(),new Date(Date.UTC(year,month+1,0)).getUTCDate());
    return day(t)*86400000>=Date.UTC(year,month,end)?'Nell':'Dipper’s person';
  }
  function locals(id,t){
    const other=region(id);
    if(other){
      const list=other.locals(id,t,local,dog);
      if(window.FarmHometown)list.push(...FarmHometown.locals(id,t,local));
      if(id===FarmJing.early(t))return [...list,{...FarmJing.person(t),chinaVisit:id}];
      return list;
    }
    if(FarmAnnex.has(id))return FarmAnnex.locals(id,t,local);
    switch(id){
      case 'neighborhood':return [
        ...(FarmDogs.alive('dipper',t)?[FarmDogs.actor('dipper',t)]:[]),local('neighbor',neighborName(t),46,'Female',10,{hat:2,hatColor:'#9d4936'}),
        t.night?local('custodian','Sol',40,'Male',3):local('student','Kit',17,'Female',4),sneezer()];
      case 'grandma':return [local('grandma','Grandma',FarmPeople.age('helen',t)??83,'Female',5,{hair:11,hairColor:'#dedad3',glasses:10,shirtColor:'#8870a2'})];
      case 'briarwood':case 'oakhurst':return FarmDogs.locals(id,t);
      case 'elsewhen':{
        const waiting=[local('conductor','Conductor',64,'Female',12,{hat:13,hatColor:'#24485e',shirtColor:'#23435b'})];
        if(FarmYears.future())waiting.push({...local('right-brace','Clark',46,'Male',9,{shirtColor:'#398689',hair:3}),onTime:true});
        return waiting;
      }
      case 'edmonton':return [jason(22,'student-jason'),local('lab','Lee',22,'Female',7)];
      case 'santabarbara':return [jason(28,'grad-jason'),local('pupil','Nora',19,'Female',2),local('grad','Sangin',30,'Male',8,FarmCEPPeople.actor('sangin',2016).appearance)];
      case 'california':return [mei(),jason(30,'road-jason')];
      case 'apartment':return [local('first-mei','Mei',26,'Female','mei',{hair:8,shirtColor:'#ba4348'}),jason(29,'first-jason')];
      case 'trading':return [jason(36,'floor-jason'),local('floor','Bev',51,'Female',7)];
      case 'escondido':return [local('little-luna','Luna',1,'Female','luna'),local('before-mei','Mei',30,'Female','mei')];
      case 'carolina':return adultLuna()?[]:[local('grown-luna','Luna',28,'Female','luna',{hair:9,shirt:3,shirtColor:'#306b69',detail:2})];
      default:return [];
    }
  }

  // Coordinates are floor contact points. Keep a separate tap rectangle for
  // the picture itself, e.g. a print hanging several feet above an armchair.
  function make(id,t){
    const map=FarmDogs.attach(id,makeArea(id,t),t);
    return window.FarmGeography?.attach(id,map)||map;
  }
  function makeArea(id,t){
    const other=region(id);if(other)return other.make(id,t);
    if(FarmAnnex.has(id))return FarmAnnex.make(id,t);
    const [name,w,h]=areas[id],targets=[],blocks=[],seats=[],props={};
    const block=(key,x,y,w,h)=>blocks.push({key,x,y,w,h});
    const stop=(id,label,x,y,box)=>targets.push({kind:'look',id,label,x,y,hitbox:rect(...box),place:true});
    const door=(id,label,to,dir,x,y,ax,ay,box)=>targets.push({kind:'portal',id,label,to,dir,x,y,arrival:point(ax,ay),hitbox:rect(...box)});
    const fixed=(x,y,face='down')=>seats.push({x,y,face,fixed:true});
    const pace=(x,y,u,v)=>seats.push({x,y,path:[point(x,y),point(u,v)]});
    const front=(to,label,x,y=111)=>door(to,label,to,'up',x,y+5,x,y+24,[x-42,y-82,85,83]);
    const west=(label,to)=>door('exit',label,to,'left',14,160,35,160,[3,130,40,27]);
    const exit=(label,to,x)=>door('exit',label,to,'down',x,h-19,x,h-40,[x-23,h-32,46,29]);
    const base=(key,label,x,y,width,height,depth=12)=>{
      block(key,x-(width>>1),y-depth,width,depth);
      stop(key,label,x,y+6,[x-(width>>1),y-height,width,height+1]);
    };
    let bounds=rect(10,54,w-20,h-65);
    switch(id){
      case 'neighborhood':
        bounds=rect(6,99,w-16,112);west('Main Street','town');
        for(const [to,title,x] of [['grandma','Grandma’s house',97],['briarwood','Briarwood Farm',235],['elsewhen','Elsewhen station',500]]){
          block(to,x-44,93,88,25);front(to,title,x,118);
        }
        block('new-school',304,93,128,25);front('annex','The New Human School',368,118);
        stop('notice','A note by the path',183,184,[161,181,43,25]);
        block('notice',179,198,8,9);
        block('tree',297,197,12,9);
        props.bench=window.FarmMaterials?.prop('bench',390,206,{block:'bench',w:37,h:21})!==false;
        if(props.bench){
          block('bench',373,196,35,10);
          stop('bench','Warm seat',390,188,[370,183,40,24]);
        }
        if(FarmDogs.alive('dipper',t))pace(82,178,158,178);
        pace(56,196,136,196);pace(339,140,408,140);pace(429,166,532,166);break;
      case 'grandma':
        exit('The neighborhood','neighborhood',132);
        door('farm','Briarwood Farm','briarwood','down',192,205,192,183,[170,192,44,30]);
        base('album','Loose photographs',72,99,70,44,27);
        base('notes','Notes from the family',226,83,49,55,24);
        base('kettle','Kettle',36,182,41,44,23);
        base('boxed','Things in boxes',241,173,62,49,21);
        block('chair',139,60,35,21);fixed(156,t.night?87:103);
        break;
      case 'briarwood':return FarmBriar.farm(t);
      case 'oakhurst':
        bounds=rect(10,78,w-20,148);exit('Grandma’s house','grandma',144);
        base('swing-print','The swing',73,112,65,90,23);
        base('fence','The fence',181,99,88,52,20);
        base('socks','Laundry basket',279,112,38,34,18);
        base('woods','At the edge of the woods',264,197,79,50,19);
        pace(95,145,183,145);pace(219,134,274,134);break;
      case 'elsewhen':
        bounds=rect(6,96,w-16,127);west('The neighborhood','neighborhood');
        for(const [x,to,title] of FarmPlacesArt.stops){
          block(to,x-34,91,68,23);
          door(to,title,to,'up',x,121,x,138,[x-34,44,68,71]);
        }
        base('timetable','Departures',116,205,69,35,13);
        base('years','The White Spot · diner in the Void',330,201,45,33,16);
        base('capsule','Letters across time',447,203,27,47,18);
        pace(191,181,259,181);
        if(FarmYears.future())pace(411,155,364,155);
        break;
      case 'edmonton':
        bounds=rect(9,93,w-18,132);exit('Elsewhen','elsewhen',176);
        base('physics','The frozen fountain',64,137,82,67,21);
        base('pendulum','The physics lab',184,117,72,82,20);
        base('snow','A warm window',302,115,74,72,20);
        block('pine',332,190,10,8);pace(100,168,166,168);fixed(265,152);break;
      case 'santabarbara':
        bounds=rect(9,75,w-18,146);exit('Elsewhen','elsewhen',195);
        base('whiteboard','Grad office whiteboard',66,99,85,55,18);
        base('copier','Copy room',172,108,60,48,20);
        base('lecture','A class by the sea',301,101,115,55,18);
        base('dissertation','Unfinished dissertation',72,201,71,42,21);
        base('archive-2017','2017',325,200,66,47,22);
        base('seminar','Leda and John · seminar',147,189,48,42,9);
        door('cep-court','Center for Evolutionary Psychology','cep-court','left',17,135,39,135,[0,108,40,42]);
        door('garden','Memorial garden','garden','right',380,130,357,130,[339,112,57,38]);
        fixed(121,139);pace(270,126,298,145);fixed(224,128);break;
      case 'garden':
        bounds=rect(9,89,w-18,155);exit('Back to campus','santabarbara',177);
        // The court and this garden show the same stone. Flowers and the book
        // stay accessible even if all that remains here is a bed of flowers.
        props.stone=window.FarmMaterials?.prop('granite',177,118,{key:'john-grave',block:'john-grave',w:54,h:46,label:'Headstone'})!==false;
        if(props.stone)base('john-grave','John’s grave',177,118,54,46,30);
        else stop('john-grave','Flowers for John',177,124,[150,101,54,21]);
        base('cut-flowers','Choose flowers',84,155,70,42,26);
        base('garden-book','Pressed flowers',262,136,52,51,19);
        props.bench=window.FarmMaterials?.prop('bench',244,211,{block:'garden-bench',w:69,h:34})!==false;
        if(props.bench)base('garden-bench','Sit a while',244,211,69,34,22);
        break;
      case 'california':
        bounds=rect(10,91,w-20,124);exit('Elsewhen','elsewhen',144);
        base('drive','The eight-hour drive',82,125,112,60,26);
        base('breakfast-menu','Breakfast for two',258,114,102,83,26);
        base('two-books','Books on the passenger seat',277,202,64,42,21);
        block('apartment',353,92,99,29);front('apartment','The early apartment',402,121);
        fixed(230,149);fixed(186,151);break;
      case 'apartment':
        bounds=rect(11,65,w-22,156);exit('The diner','california',147);
        base('first-tea','Tea for two',53,100,68,63,25);
        base('first-lamp','A lamp by the books',248,99,68,60,19);
        base('first-calendar','The first year',166,72,46,61,12);
        base('first-sofa','The sofa',63,193,73,48,31);
        base('first-books','The dictionary',243,198,79,44,25);
        pace(71,128,135,116);fixed(196,148);break;
      case 'trading':
        bounds=rect(9,75,w-18,145);exit('Elsewhen','elsewhen',193);
        base('ticker','The overnight desk',73,108,112,64,26);
        base('bell','The opening bell',225,108,86,70,23);
        base('name-tag','Visitor badges',318,109,45,42,18);
        base('tape','A long strip of paper',91,202,72,37,18);
        fixed(130,139);pace(245,162,297,162);break;
      case 'escondido':
        bounds=rect(10,65,w-20,158);exit('Elsewhen','elsewhen',166);
        door('inner-door','Through the house','escondido-house','up',205,79,205,105,[187,10,37,67]);
        base('moving','Things going to Texas',68,96,83,60,22);
        base('height','Pencil marks',171,90,30,71,19);
        base('key','An empty hook',286,96,62,60,19);
        base('blocks','Luna’s blocks',80,194,65,38,19);
        base('fruit','An orange in the garden',279,195,79,89,23);
        pace(73,137,153,147);fixed(198,124);break;
      case 'carolina':
        bounds=rect(10,75,w-20,157);exit('Elsewhen','elsewhen',194);
        base('gift','Under the tree',72,134,93,117,27);
        base('future-letter','An envelope for later',204,112,52,46,20);
        base('window','Porch light',313,118,78,80,23);
        base('place-setting','An extra place',298,212,87,46,22);
        pace(123,164,216,155);break;
    }
    const spawn=targets.find(q=>q.id==='exit').arrival;
    const floor=document.createElement('canvas');floor.width=w;floor.height=h;
    const motion=FarmPlacesArt.paint(floor,id,t,targets,props);
    // Post the local connections directly on the walkable map.
    const signs={
      elsewhen:['boone','Boone · Appalachian State','BOONE',47,207],
      edmonton:['ualberta','University of Alberta','CAB',350,153],
      santabarbara:['iv-street','Isla Vista','IV',377,207],
      // The painted sign needs its own patch of ground beside the tree.
      // Overlapping the canopy makes tapping the lettering pick an orange.
      escondido:['cherokee-lane','Cherokee Lane','CHEROKEE',207,183]
    };
    if(signs[id]){
      const [to,title,short,x,y]=signs[id],p=FarmPlacesArt.kit(floor);
      const r=short.length*3+4;
      p.box(x-2,y-14,5,15,'#a85b35','#643522');
      p.box(x-r,y-22,2*r,14,'#236057','#362338','#ffcf71');
      p.text(x,y-18,short,'#fff0bc');
      door(to,title,to,'up',x,y,x-12,y+4,[x-r,y-23,r*2,26]);
      targets.at(-1).post={x,y};
    }
    function paint(d,p,clock,now,sprites){
      d.drawImage(floor,0,0);
      motion(d,p,clock,now,sprites);
      if(now.night&&['neighborhood','briarwood','oakhurst','grandma'].includes(id))
        sprites.push({y:h+1,draw:()=>p.rect(0,0,w,h,'#24235a49')});
    }
    return {name,w,h,bounds,blocks,targets,spots:{},seats,spawn,paint};
  }

  const walkOptions=t=>[window.FarmNeighbors?.walk?.(t)].filter(Boolean);
  function neighbor(t){
    const where=FarmDogs.location('dipper',t);
    if(!where)return page(neighborName(t),'“Can you hear the wind chimes? They’re three houses down.”');
    if(where===FarmDogs.pasture)return page(neighborName(t),
      '“I saw Dipper at Grandma’s. He still sits on your foot if he thinks you’re about to leave.”',
      [['Visit Grandma’s pasture',()=>FarmGame.visitPlace(FarmDogs.pasture)]]);
    const since=get('dipperDay');
    if(since===null)put('dipperDay',day(t));
    if(neighborName(t)==='Nell'){
      put('knowNell',true);
      milestone('nell','After eighteen months of good mornings, I know Dipper’s person’s name.');
      page('Nell','“Nell. It just occurred to me that when we’re both at the store without him you have no idea what to call me.”',walkOptions(t));
    }else page('Dipper’s person',['“He waits here for you even on days you don’t come by.”','“I know every dog on this street. I’m pretty sure the people have names too.”','“I brought him over to meet your dog. Now he goes looking for you.”'][(day(t)%3+3)%3],walkOptions(t));
  }
  function trainWhistle(person,t){
    const finish=early=>{
      milestone('daniel-sneezer','Daniel Sneezer and the train at Elsewhen finished a sneeze together.');
      FarmPage.scene(person.name,[
        early?'“A little early,” he whispers. “Listen.”':'Daniel points to the station.',
        '“Ah… ah…” The train whistles. CHOO CHOO!',
        early?'“I’ll pass the blessing along to the train.”':'“We finally got the timing right.”'
      ],[
        !FarmLife.visiting&&['Exchange cards',()=>FarmCards.exchange(person,'neighborhood',t),'cards'],
        ['Visit Elsewhen station',()=>FarmGame.visitPlace('elsewhen'),'station']
      ]);
    };
    FarmPage.scene(person.name,'“Ah… ah…” Daniel holds up one finger.',[
      ['Wait for it',()=>finish(false),'wait'],['Say “Bless you”',()=>finish(true),'bless']
    ]);
  }
  function talk(actor,t){
    if(actor.person.hometown){FarmHometown.meet(actor.person,t);return true;}
    for(const [key,name] of Object.entries(regions))if(actor.person[key]&&window[name]){window[name].meet(actor.person,t);return true;}
    if(actor.person.annex){FarmAnnex.meet(actor.person);return true;}
    const id=actor.id;
    if(!id.startsWith('past:'))return false;
    const key=id.slice(5);
    if(key==='neighbor')neighbor(t);
    else if(key==='daniel-sneezer')trainWhistle(actor.person,t);
    else if(key==='dipper'){
      if(!FarmDogs.alive('dipper',t))return false;
      if(get('dipperDay')===null)put('dipperDay',day(t));
      page('Dipper','He sits on my foot. This is how we agreed I would stay a little longer.',walkOptions(t));
    }else if(actor.person.placeDog)FarmAlbum.dog(key,t);
    else if(key==='grandma')FarmAlbum.grandma(t);
    else if(key==='conductor')departures();
    else if(key==='student'||key==='custodian'){
      page(actor.person.name,key==='student'?'“We ran out of room on the board, so we took the chalk outside.”':'“I leave the lights on until the last question is out of the building.”',
        [['Visit the school',()=>FarmLife.open('school')]]);
    }else FarmLessons.talk(key,t);
    return true;
  }
  function departures(){
    const atlas=FarmLife.visiting?'':action('atlas','Places I remember');
    const body='<p>Take any train. You’ll come back to the life you left.</p><div class="away-actions">'+FarmPlacesArt.stops.map(
      ([x,id,title])=>action(id,title)).join('')+action('boone','Boone')+action('iv-street','Isla Vista')+action('ualberta','University of Alberta')+action('cherokee-lane','Cherokee Lane')+atlas+'</div>';
    const root=panel('Elsewhen',body,{...Object.fromEntries(FarmPlacesArt.stops.map(([,id])=>[id,()=>FarmGame.visitPlace(id)])),...Object.fromEntries(['boone','iv-street','ualberta','cherokee-lane'].map(k=>[k,()=>FarmGame.visitPlace(k)])),atlas:()=>FarmLife.open('atlas')});
    const box=root.querySelector('.away-actions'),trains=new Set(box.querySelectorAll('[data-away]'));
    const line=(name,ids)=>{
      const stops=[...trains].filter(b=>ids.includes(b.dataset.away));
      for(const stop of stops)trains.delete(stop);
      return FarmPage.group(name,stops,stops.map(b=>b.textContent).join(' · '));
    };
    FarmPage.arrange(box,[
      line('Mountain and prairie',['boone','ualberta','edmonton']),
      line('Santa Barbara',['santabarbara','iv-street']),
      line('Two homes out west',['california','escondido','cherokee-lane']),
      line('East Coast',['trading','carolina']),
      ...trains
    ]);
  }
  function use(target,t){
    for(const [key,name] of Object.entries(regions))if(target[key]&&window[name]){window[name].use(target,t);return true;}
    if(target.annex){FarmAnnex.use(target.id);return true;}
    if(!target.place)return false;
    switch(target.id){
      case 'notice':page('On the neighborhood board','Grandma needs help with the photographs. The family dogs are holding office hours at Briarwood. The train at the far end of this street stops at years as well as towns.',[['Down the side street',()=>FarmLife.open('neighbor-street')]]);break;
      case 'bench':page('By the school',t.night?'The cleaning cart squeaks. A single classroom window glows.':'Someone has covered the sidewalk in chalk. Every square of the hopscotch court has a fraction in it.');break;
      case 'timetable':departures();break;
      case 'years':case 'capsule':FarmLife.open(target.id);break;
      default:if(!FarmAlbum.use(target.id,t))FarmLessons.use(target.id,t);
    }
    return true;
  }
  return {isArea,make,locals,talk,use,petFrame,ui,sneezer};
})();
