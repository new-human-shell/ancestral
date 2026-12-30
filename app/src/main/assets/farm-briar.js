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
  // Only the six photographs recreate their cast. Outside them each dog
  // lives in one place, either at home or in Grandma's pasture.
  const residents={barn:['petie'],wire:['charles','mickey','piper'],signals:['buddy','yogi','whiskers'],
    garden:['yogi','whiskers','buddy'],woods:['oscar','jack','archie'],yard:['roxy','oscar'],
    fields:[],kitchen:['grandma'],cabin:[]};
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
  // The dogs' snapshots stay in your hands. The story behind each one
  // can be played here too. Only a labelled trip ever changes the map.
  const snapshots={
    mickey:['wire','Piper’s letter',
      'Mickey has his paw on the envelope. The crease runs straight across the little green paw print.',
      '“Mick would let me take the letter out to read it to him. He’d put his foot down if I tried to turn the page.”',
      'Grandma tucked the letter between two diaries. Six pages have come loose. The Wilmington postmark will help you find Mickey’s.'],
    piper:['wire','The last stamp',
      'Piper has lined up the envelopes by the window. One carries a green paw print where the stamp should go.',
      '“She was writing to Mickey. The post office was farther from the house than Mickey was.”',
      'Look for the Wilmington postmark and the creases from Mickey’s pocket when you sort the diary pages.'],
    charles:['wire','The missing portrait',
      'Grandma kept a picture of Charlie’s spectacles on his diary. Archie drew the rest of Charlie in pencil.',
      '“I remember how low he wore them. If he wanted to see you properly, he’d look over the top.”',
      'There are loose pages from two diaries in this sleeve. Charlie wore the glasses and kept the diary from the west.'],
    petie:['barn','A tight fit',
      'The stick runs all the way out of the picture. Grandma took two steps back for the next shot. That one cuts it off too.',
      '“He got through the cattle gate with it once. He stood there waiting for me to open it so he could show me again.”',
      'Try carrying the stick through the gates on Grandma’s little board. You’ll need room to turn it.'],
    buddy:['signals','A note on his cuff',
      'Buddy sits beside the radio. His wet shirt is hanging up to dry. There are pencil marks on one cuff.',
      '“He heard Whiskers go down off the coast. The pencil was tied to the telephone and the logbook was just out of reach.”',
      'In the family rescue story, the stations that heard the call can help you find the boat.'],
    yogi:['garden','The left seat',
      'Yogi got to the blue camper first. Whiskers is already leaning over to share his seat.',
      '“You can tell which Sunday it was. Buddy brought that camera with a timer. He got a dozen lovely pictures of his tail.”',
      'Try the timer and see if you can get Buddy into the picture with the brothers.'],
    whiskers:['garden','A Sunday drive',
      'Whiskers has his chin on Yogi’s shoulder. If you look just below their feet, you can see the photographer’s shadow.',
      '“It took a long time to get those two to stay. Every time Buddy walked back to the camera they went along to help.”',
      'Work the shutter timer so Buddy can join the two brothers before the camera goes off.'],
    oscar:['woods','The name on the sleeve',
      'Somebody wrote “Jack” on the sleeve. Oscar keeps nosing the corner where the black patch over his ear shows through.',
      '“We spent that whole afternoon calling for Jack. When I got the pictures back I put his name on everything.”',
      'Archie tried drawing a map to get Jack home. His comic panels have slipped out of order.'],
    jack:['woods','Across the road',
      'Jack is standing in front of his own house. The page in his mouth is a map of the way home.',
      '“He stopped every few yards to turn the paper round. He knew the trees. He couldn’t get them in the right order.”',
      'Help Archie put the panels of Jack’s walk in order. Look for the window across the road.'],
    archie:['woods','The artist at work',
      'There’s a drawing of a window on the paper. Through the real window you can just make out Jack.',
      '“Archie meant to draw him directions. By the time he finished the first panel Jack had come home for supper.”',
      'Archie’s comic strip got jumbled in the envelope. Put it back together to trace Jack’s walk.'],
    roxy:['yard','The new fence',
      'Grandma was trying to get the red swing and the new gate in one frame. That blur above the gate is Roxy.',
      '“She always came back. What I wanted to know was how she got out while I was standing there with the latch in my hand.”',
      'Try the fence puzzle. Watch where Roxy goes when the ball lands on the other side.']
  };
  const activities={barn:'Try the gate puzzle',wire:'Sort the diary pages',signals:'Plot the rescue',
    garden:'Try the camera timer',woods:'Reassemble the comic',yard:'Try the fence puzzle'};
  function photograph(dog,back,reverse=false,returnLabel='Back to '+faces[dog]){
    const {panel,canvas,action}=FarmElsewhere.ui;
    const [key,title,caption,inscription,clue]=snapshots[dog],q=room(key),found=plates().includes(key);
    const photo=canvas(title+' · '+caption,168,88);
    const print='<div class="away-photo">'+(reverse?
      '<div class="away-back">'+esc(inscription)+'<small>Grandma’s handwriting</small></div>':
      photo+esc(title))+'</div>';
    const earned=found?'<div class="away-pencil">Glass negative found · '+esc(q.title)+'</div>':'';
    const root=panel(faces[dog]+' · Family album',print+'<p>'+esc(reverse?clue:caption)+'</p>'+
      (reverse?earned:'')+'<div class="away-actions">'+action('flip',reverse?'See the photograph':'Turn it over','green')+
      (reverse?action('activity',(found?'Play again · ':'')+activities[key]):'')+
      action('return',returnLabel)+'</div>',{
        flip:()=>photograph(dog,back,!reverse,returnLabel),
        activity:()=>FarmBriarStories.use(q.action,key),
        return:back
      },'album');
    if(!reverse){
      FarmBriarArt.print(root.querySelector('canvas'),'snapshot',{dog,room:key});
      window.FarmKeepsakes?.keep?.('dog-photo:'+dog,faces[dog]+'’s photograph',caption);
    }
  }
  function locals(id,t,local,dog){
    if(id===FarmDogs.pasture)return FarmDogs.locals(id,t);
    const key=id.slice(6);
    if(key==='cabin'){
      const cast=[];
      const add=(name,sex,preset,look)=>{
        const p=FarmPeople.profile(name),age=FarmPeople.age(name,t);
        if(age===null)return;
        const person=local('briar-'+name,p.called||p.first,age,sex,preset,look);
        cast.push({...person,cardKey:name,historyId:name,briar:key});
      };
      add('beth','Female',5,{skin:'#f5c499',hair:9,hairColor:'#9b6850',hat:0,shirt:11,shirtColor:'#518d80',pantsColor:'#445071'});
      add('jerry','Male',2,{skin:'#eab18a',hair:3,hairColor:'#a28b7b',hat:0,shirt:2,shirtColor:'#a04032',pantsColor:'#384c67'});
      const grown=FarmPeople.age('chris',t)>=18;
      add('chris','Male',1,{skin:'#f8cfaa',hair:27,hairColor:'#dbab62',glasses:grown?2:0,glassesColor:'#393440',
        hat:0,facial:0,shirt:0,shirtColor:'#a5a8ae',pantsColor:'#475442',shoeColor:'#704632'});
      return cast;
    }
    return residents[key].map(name=>{
      const actor=name==='grandma'?local('grandma','Grandma',FarmPeople.age('helen',t)??83,'Female',5,
        {hair:11,hairColor:'#dedad3',glasses:10,shirtColor:'#8870a2'}):dog(name);
      return {...actor,name:faces[name]||actor.name,briar:key};
    });
  }

  // The home place and the cabin share a continuous walk. The six old
  // photographs still open from the same exhibits along the path.
  function farm(t){
    const floor=document.createElement('canvas'),w=floor.width=968,h=floor.height=306;
    const targets=[],blocks=[],seats=[];
    const spawn={x:222,y:222};
    targets.push({kind:'portal',id:'exit',label:'The neighborhood',to:'neighborhood',dir:'down',
      x:222,y:288,arrival:spawn,hitbox:{x:198,y:274,w:48,h:32}});
    function house(id,to,label,x,width){
      blocks.push({key:id,x:x-width/2,y:103,w:width,h:31});
      targets.push({kind:'portal',id,label,to,dir:'up',x,y:140,arrival:{x,y:160},
        hitbox:{x:x-width/2,y:21,w:width,h:118}});
    }
    function look(id,label,x,y,width,height,local=false){
      blocks.push({key:id,x:x-width/2,y:y-14,w:width,h:14});
      targets.push({kind:'look',id,label,x,y:y+6,...(local?{briar:'farm'}:{place:true}),
        hitbox:{x:x-width/2,y:y-height,w:width,h:height}});
    }
    house('grandma','grandma','Helen’s farmhouse',222,204);
    house('cabin','briar-cabin','Beth and Jerry’s log cabin',713,178);
    look('big-stick','Big Stick diplomacy',62,132,82,71);
    look('papers','The Silent Generation',107,247,68,46);
    look('retriever','Operation Retriever',442,132,72,54);
    look('map-home','Archie’s street map',523,132,66,46);
    look('field-book','The Russell Dynasty',365,132,60,48);
    look('field-map','Gate to the back fields',326,246,66,44,true);
    look('hens','The chicken coop',895,133,86,62,true);
    blocks.push({key:'pond',x:395,y:220,w:158,h:60});
    for(const [x,y,u,v] of [[242,174,176,181],[116,159,72,178],[295,156,315,183],[453,166,426,182],
      [359,203,392,186],[581,153,546,179],[332,161,345,181],[142,193,166,213]]){
      seats.push({x,y,path:[{x,y},{x:u,y:v}]});
    }
    const animate=FarmBriarArt.farm(floor,t);
    return {name:'Briarwood Farm · Waxhaw',w,h,bounds:{x:9,y:113,w:w-18,h:h-124},
      blocks,targets,seats,spots:{},spawn,paint(d,p,clock,now,sprites){
        d.drawImage(floor,0,0);
        animate(p,clock,now,sprites,state().hens===FarmDogs.day(now));
      }};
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
      case 'cabin':
        exit.to='briarwood';exit.label='Back to the farm';
        base('abbey','Abbey’s photographs',58,107,68,68);
        base('hearth','The stone fireplace',174,110,74,83);
        base('eileen','Postcard from Eileen',292,107,66,62);
        base('notch','A hand-cut corner',44,199,46,44);
        base('eggs','An egg basket',286,204,62,47);
        seat(106,139);seat(203,139);seat(244,158,'left');
        break;
      case 'kitchen':
        base('kettle','Grandma’s tea tray',56,104,66,48);
        base('negative-tray','A century on one sheet',174,109,80,54);
        base('editor','The editors’ desk',286,110,65,46);
        base('album','The old envelope',57,210,66,39);
        base('field-map','Back fields map',286,210,67,47);
        seat(93,141,'right');
        break;
    }
    const name=field?'Back fields · Waxhaw':key==='cabin'?'Beth and Jerry’s log cabin':rec?rec.place+' · '+rec.date:'Kitchen darkroom';
    const floor=document.createElement('canvas');floor.width=w;floor.height=h;
    const animate=key==='cabin'?FarmBriarArt.cabin(floor,t):FarmBriarArt.floor(floor,key,targets);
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
      'Each stop opens a story you can walk through. Help the dogs in each one to collect six glass negatives for Grandma’s family portrait.')+'</p>'+
      '<div class="br-actions">'+action('walk','Walk the fields','green')+action('kitchen','Visit the kitchen')+'</div>'+
      '<h3 class="br-count">Glass negatives · '+done.length+' / 6</h3><div class="br-rolls">';
    for(const q of rolls){
      commands[q.key]=()=>visit(q.key);
      body+='<button type="button" class="btn" data-away="'+q.key+'"><span><small>'+(done.includes(q.key)?'✓ ':'')+esc(q.date)+'</small>'+esc('Visit '+q.place.replace(/^The /,'the '))+'</span></button>';
    }
    body+='</div>'+(done.length===6?'<div class="br-actions">'+action('expose','Develop the sitting','green')+'</div>':'');
    const root=panel('The Russell family sitting',body,commands,'briar');
    FarmBriarArt.print(root.querySelector('canvas'),'map',{done});
  }
  function use(target,t){
    if(target.briar==='pasture')return FarmDogs.use(target,t);
    if(target.id==='field-map')return map();
    if(target.briar==='farm'||target.briar==='cabin')return FarmBriarStories.family(target.id,t);
    FarmBriarStories.use(target.id,target.briar);
  }
  function meet(person,t){
    if(person.briar==='pasture'||person.briar==='yard-visit')return FarmDogs.meet(person,t);
    if(person.briar==='cabin')return FarmBriarStories.family(person.cardKey,t,person);
    if(person.id==='past:grandma')return FarmBriarStories.use('kettle','kitchen');
    FarmBriarStories.meet(person.placeDog,person.briar);
  }
  FarmLife.register({'briar-map':map,'briar-fence':()=>use({id:'fence',briar:'yard'}),
    'briar-court':()=>use({id:'court',briar:'barn'})});
  return {has,locals,make,farm,use,meet,map,photograph,hasPhoto:dog=>Object.hasOwn(snapshots,dog),enterPrint,printAt,visitDog,visit,room,rolls,state,save,event,plates,faces};
})();
