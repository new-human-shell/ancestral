/* The back fields. Each print is a walkable reconstruction. Their dates are
   local to the album, and a new caption never erases a previous account.
   Adapted from the Wilkes family's history.dog book and encyclopedia.
   The committee, the long exposure and the new dialogues belong to this game. */
'use strict';
window.FarmBriar=(()=>{
  const rolls=[
    ['barn','190_','The ambassador','Petie’s barn','Carry the sticks past three doors.','court','The gate hinges'],
    ['wire','191_','Separate pages','The post office','Give the two diaries their leaves back.','letters','A fold in a letter'],
    ['signals','1944','Operation Retriever','The signal station','Find the pilot after the flare goes out.','rescue','Three warm towels'],
    ['garden','1973','Sunday drivers','The blue camper','Get Buddy in his own picture.','timer','A blue reflection'],
    ['woods','199_','The wrong dog','The old road','Finish the map that sent Jack astray.','comic','The other side of a window'],
    ['yard','June 4','The fence committee','The swing','Keep Roxy in the yard long enough for a picture.','fence','Half a tube sock']
  ].map(([key,date,title,place,task,action,mark],i)=>({key,date,title,place,task,action,mark,i}));
  const order=[4,5,0,3,2];
  const residents={barn:['petie'],wire:['charles','mickey','piper'],signals:['buddy','yogi','whiskers'],
    garden:['yogi','whiskers','buddy'],woods:['oscar','jack','archie'],yard:['roxy','oscar'],
    fields:['petie','jack','roxy'],kitchen:['grandma','archie']};
  const area=k=>'briar-'+k;
  const has=id=>id===FarmDogs.pasture||typeof id==='string'&&id.startsWith('briar-')&&Object.hasOwn(residents,id.slice(6));
  const room=k=>rolls.find(rec=>rec.key===k);
  const visit=k=>FarmGame.visitPlace(area(k));
  const state=()=>FarmLife.get('briar',{});
  const save=patch=>FarmLife.set('briar',{...state(),...patch});
  const plates=()=>state().plates||[];
  const event=(key,caption)=>FarmLife.event('briar-'+key,caption);
  const printAt=i=>rolls[order[i]]?.place,enterPrint=i=>visit(rolls[order[i]].key);
  function visitDog(dog){
    const record=rolls.find(q=>residents[q.key].includes(dog));
    if(record)visit(record.key);
  }
  const faces={buddy:'Buddy',yogi:'Yogi',whiskers:'Whiskers',petie:'Petie',roxy:'Roxy',mickey:'Mickey',
    piper:'Piper',charles:'Charles',jack:'Jack',archie:'Archie',oscar:'Oscar'};
  function locals(id,t,local,dog){
    if(id===FarmDogs.pasture)return FarmDogs.locals(id,t);
    const key=id.slice(6);
    // Album scenes belong to their own plates. In the fields and kitchen
    // the actual date determines which dogs have arrived at the farm.
    const cast=residents[key].filter(name=>name==='grandma'||room(key)||
      FarmDogs.day(t)>=FarmDogs.records[name].arrived||
      (FarmDogs.records[name].home==='briarwood'&&FarmDogs.alive(name,t)));
    return cast.map(name=>{
      const actor=name==='grandma'?local('grandma','Grandma',83,'Female',5,{hair:11,hairColor:'#dedad3',glasses:10,shirtColor:'#8870a2'}):dog(name);
      return {...actor,name:faces[name]||actor.name,briar:key};
    });
  }

  function make(id,t){
    if(id===FarmDogs.pasture)return FarmDogs.make(t);
    const key=id.slice(6),rec=room(key),field=key==='fields';
    const w=field?614:348,h=field?306:248;
    const targets=[],blocks=[],seats=[];
    const block=(key,x,y,w,h)=>blocks.push({key,x,y,w,h});
    const seat=(x,y,face='down')=>seats.push({x,y,face,fixed:true});
    const pace=(x,y,u,v)=>seats.push({x,y,path:[{x,y},{x:u,y:v}]});
    const base=(id,label,x,y,w,h,depth=15)=>{
      if(depth)block(id,x-(w>>1),y-depth,w,depth);
      targets.push({kind:'look',id,briar:key,label,x,y:y+7,hitbox:{x:x-(w>>1),y:y-h,w,h}});
    };
    function portal(id,label,to,x,y,width,height){
      block(id,x-width/2,y-18,width,18);
      targets.push({kind:'portal',id,label,to:area(to),dir:'up',x,y:y+6,arrival:{x,y:y+22},
        hitbox:{x:x-width/2,y:y-height,w:width,h:height}});
    }
    const exit={kind:'portal',id:'exit',label:field?'Briarwood Farm':'The back fields',to:field?'briarwood':area('fields'),
      dir:'down',x:w/2,y:h-18,arrival:{x:w/2,y:h-44},hitbox:{x:w/2-25,y:h-31,w:50,h:30}};
    targets.push(exit);
    switch(key){
      case 'fields':
        for(const [i,x] of [58,159,255,361,461,556].entries()){
          const q=rolls[i];
          portal(q.key,q.date+' · '+q.place,q.key,x,115,82,74);
        }
        portal('kitchen','The kitchen darkroom','kitchen',121,251,108,96);
        base('field-map','A camera on a long string',307,201,49,54);
        base('deposit','The Russell bank',470,244,72,55);
        base('socks','A moving basket',553,245,38,32);
        block('apple',57,218,15,15);block('apple',226,218,15,15);block('stone',388,222,24,12);
        pace(176,160,260,160);pace(459,158,526,184);pace(336,219,405,172);
        break;
      case 'barn':
        base('court','Three diplomatic missions',176,111,82,74);
        base('deed','The deed to Briarwood',52,108,59,37);
        base('boots','Six boots',287,109,61,35);
        base('deposit','A small branch bank',61,210,76,52);
        base('correction','A letter from Catherine',283,209,62,47);
        pace(106,146,216,146);
        break;
      case 'wire':
        base('west','A page in the west',49,105,68,48);
        base('letters','The sorting office',175,105,79,51);
        base('east','A page in the east',294,105,66,47);
        base('pocket','Piper’s stationery',64,212,69,43);
        base('roster','One print, two margins',288,210,58,39);
        // Charles and Michael stay on their own side of the reconstruction.
        pace(37,144,102,144);pace(247,145,314,145);seat(116,193,'left');
        break;
      case 'signals':
        base('cuff','The station telephone',54,107,66,49);
        base('rescue','Tin opener and compass',170,108,69,51);
        base('medal','Service record',290,109,56,47);
        base('towels','Warm towels on the line',60,208,78,57);
        base('dispute','A damp shirt cuff',282,206,67,40);
        pace(48,136,106,142);seat(206,145);pace(244,163,300,140);
        break;
      case 'garden':
        base('volkswagen','The blue Volkswagen',75,109,108,59);
        base('timer','Buddy’s self-timer',194,110,47,46);
        base('collars','Two floral collars',293,107,63,33);
        base('pond','Wood Stock Full',54,209,78,41,26);
        base('quote','Words attributed to Yogi',284,212,55,40);
        seat(113,144);seat(156,145);pace(198,151,267,151);
        break;
      case 'woods':
        base('negative','The dog at the edge',57,109,76,56);
        base('comic','Archie’s drawing board',174,110,71,41);
        base('window','A very familiar window',286,112,71,73);
        base('bark','Five different trees',56,211,78,50);
        base('street','The street directory',287,209,65,42);
        pace(54,139,112,156);pace(241,148,241,187);seat(186,153,'left');
        break;
      case 'yard':
        base('swing','Old red swing',60,109,70,56);
        base('fence','Board of containment',170,105,83,56);
        base('cap','Roxy’s red car',283,108,87,47);
        base('socks','Soccer kit',59,209,58,31);
        base('visitor','A second fence',289,206,73,48);
        pace(60,151,261,151);seat(230,190,'left');
        break;
      case 'kitchen':
        base('kettle','Grandma’s tea tray',56,104,66,48);
        base('negative-tray','A century on one sheet',174,109,80,54);
        base('editor','The editors’ desk',286,110,65,46);
        base('album','The old envelope',57,210,66,39);
        base('field-map','Back fields map',286,210,67,47);
        seat(93,141,'right');pace(197,139,252,146);
        break;
    }
    const name=field?'Back fields · Waxhaw':rec?rec.place+' · '+rec.date:'Kitchen darkroom';
    const floor=document.createElement('canvas');floor.width=w;floor.height=h;
    const animate=FarmBriarArt.floor(floor,key,targets);
    function paint(d,p,clock,now,sprites){
      d.drawImage(floor,0,0);
      animate(d,p,clock,now,sprites,state());
    }
    return {name,w,h,bounds:{x:9,y:field?96:90,w:w-18,h:h-(field?104:98)},blocks,targets,seats,spots:{},spawn:exit.arrival,paint};
  }

  // The two upper rows are a photographic contact sheet. All the paths
  // can also be followed on foot, and nothing requires a particular order.
  function map(){
    const {canvas,panel,action}=FarmElsewhere.ui;
    const done=plates();
    let body=canvas('Six prints, the kitchen and a red line through the pastures',178,78);
    const commands={walk:()=>visit('fields'),kitchen:()=>visit('kitchen'),expose:()=>FarmBriarStories.expose()};
    body+='<p>'+(done.length===6?'All six plates are here. Bring them to the kitchen enlarger.':
      'Archie wants everybody in one picture. Grandma says we’ll need an exposure of about a hundred years.')+'</p>'+
      '<div class="br-actions">'+action('walk','Walk the fields','green')+action('kitchen','The kitchen')+'</div>'+
      '<h3 class="br-count">Glass negatives · '+done.length+' / 6</h3><div class="br-rolls">';
    for(const q of rolls){
      commands[q.key]=()=>visit(q.key);
      body+='<button type="button" class="btn" data-away="'+q.key+'"><span><small>'+(done.includes(q.key)?'✓ ':'')+esc(q.date)+'</small>'+esc(q.place)+'</span></button>';
    }
    body+='</div>'+(done.length===6?'<div class="br-actions">'+action('expose','Develop the sitting','green')+'</div>':'');
    const root=panel('The Russell family sitting',body,commands,'briar');
    FarmBriarArt.print(root.querySelector('canvas'),'map',{done});
  }
  function use(target,t){
    if(target.briar==='pasture')return FarmDogs.use(target,t);
    if(target.id==='field-map')return map();
    FarmBriarStories.use(target.id,target.briar);
  }
  function meet(person,t){
    if(person.briar==='pasture'||person.briar==='yard-visit')return FarmDogs.meet(person,t);
    if(person.id==='past:grandma')return FarmBriarStories.use('kettle','kitchen');
    FarmBriarStories.meet(person.placeDog,person.briar);
  }
  FarmLife.register({'briar-map':map,'briar-fence':()=>use({id:'fence',briar:'yard'}),
    'briar-court':()=>use({id:'court',briar:'barn'})});
  return {has,locals,make,use,meet,map,enterPrint,printAt,visitDog,visit,room,rolls,state,save,event,plates,faces};
})();
