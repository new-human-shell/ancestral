/* Isla Vista is always on the map. The people at the balcony and the room
   on Abrego belong to particular visits, on the ordinary farm calendar. */
'use strict';
window.FarmIV=(()=>{
  const {open,scene,show,text,fine,get,set,event,group}=FarmPage;
  const areas={
    'iv-houses':['Isla Vista · The rental office',452,298,114],
    'iv-erin':['The duplex',306,244,59],
    'iv-lease':['Abrego Road · September',306,244,59],
    'iv-bungalow':['The blue bungalow',306,244,59],
    'iv-hive':['The Beehive · Upstairs',306,244,59],
    'iv-street':['Isla Vista · Pardall',538,288,114],
    'iv-plaza':['Isla Vista · Trigo',498,278,112],
    'iv-abrego':['Abrego Road',420,278,114],
    'iv-room':['Mei’s room · Abrego',294,244,59],
    'iv-beehive':['The Beehive',426,302,146],
    'iv-coast':['Del Playa',468,320,95],
    'iv-labyrinth':['The bluff · Lagoon Island',370,326,66]
  };
  const has=id=>Object.hasOwn(areas,id);
  const room=(t=FarmDay.time())=>t.year===2016&&t.month>=7||t.year===2017;
  const hive=t=>t.year===2015&&t.month>=8||t.year===2016;
  const keys=['erin','avery','helen','breezy','bagel','michelle','lauren','debbie','mei','solomon','student','friend'];
  // One IV stop per person at any given time. Overnight pacing belongs
  // to the day that just began, so midnight is part of the first hour.
  function where(key,t=FarmDay.time()){
    if(FarmCep.atMeeting(key,t))return null;
    const special=FarmIVHistory.where(key,t);
    if(special!==undefined)return special;
    const h=t.minutes/60;
    if(key==='student'||key==='friend'){
      if(h>=19||h<2)return 'iv-coast';
      return where('bagel',t)==='iv-plaza'?'iv-plaza':null;
    }
    if(key==='solomon')return t.year===2017?'iv-room':null;
    if(key==='bagel'&&(t.year===2015||t.year===2016)&&h>=6&&h<11&&!(t.dayOfWeek===3&&h>=10))return 'iv-plaza';
    if(hive(t)){
      if(t.year===2016&&key==='avery'&&h<1&&t.day%3!==1)return 'iv-beehive';
      if(t.year===2016&&key==='mei'&&t.month>=8&&(h>=19||h<1)&&t.day%3!==1)return 'iv-beehive';
      if(h>=17||h<1){
        if(['helen','breezy','bagel'].includes(key))return 'iv-beehive';
        if(t.year===2015&&['michelle','lauren'].includes(key))return 'iv-beehive';
        if(t.year===2016&&(key==='debbie'||key==='avery'&&h>=17))return 'iv-beehive';
      }
    }
    if(key==='mei'&&room(t))return 'iv-room';
    if(key==='mei'&&t.year<=2016&&FarmFamilyHistory.residence('mei',t)==='santabarbara'&&h>=7&&h<21)
      return h<11?'iv-plaza':h<17?'iv-street':'iv-coast';
    return null;
  }
  function roster(id,t=FarmDay.time()){return keys.filter(k=>where(k,t)===id);}
  function actor(key,t=FarmDay.time()){
    const base={id:'iv:'+key,iv:true,ivKey:key};
    if(key==='solomon')return {...base,name:'Solomon',age:0,pet:{species:'cat',breed:'orange-tabby'}};
    if(['mei','bagel','debbie','avery','breezy','erin'].includes(key)){
      const {name,age,appearance,sex}=['avery','breezy','erin'].includes(key)?FarmRow.person(key,3):FarmCEPPeople.actor(key,t.year);
      if(key==='mei'){
        const years=FarmFamilyHistory.age(key,FarmDogs.day(t));
        return {...base,name,age:years,appearance:{...FarmIVHistory.style(key,t,appearance),visualAge:years},sex};
      }
      return {...base,name,age,appearance:FarmIVHistory.style(key,t,appearance),sex};
    }
    const names={michelle:'Michelle',lauren:'Lauren',helen:'Helen',student:'Undergrad',friend:'Roommate'};
    const sex=key==='friend'?'Male':'Female';
    const a=AvatarMaker.preset(key==='friend'?8:key==='student'?12:6,sex,3);
    const style={
      michelle:{...FarmLoop.actor('michelle',{atAge:3}).appearance,hair:10,hairColor:'#573831',shirt:5,shirtColor:'#263b6a',stature:'short',stocky:true},
      helen:{skin:'#eeb48a',hair:20,hairColor:'#241728',shirt:11,shirtColor:'#f2dfc7',background:'#d878a0'},
      lauren:{hair:20,hairColor:'#181321',shirt:15,shirtColor:'#392738',pantsColor:'#242235',stature:'tall',shoeColor:'#291d32'}
    };
    return {...base,name:names[key],sex,age:22,appearance:{...a,hat:0,glasses:0,facial:0,...style[key],visualAge:22}};
  }
  function locals(id,t){return roster(id,t).map(k=>actor(k,t));}
  const stop=(x,y,face='down')=>({x,y,face,fixed:true});
  const walk=(x,y,u,v)=>({x,y,path:[{x,y},{x:u,y:v}]});
  function seat(k,t){
    const place=where(k,t);
    if(k==='mei'&&place==='iv-street')return walk(355,195,443,195);
    if(k==='mei'&&place==='iv-plaza')return walk(178,202,292,202);
    if(k==='mei'&&place==='iv-coast')return walk(188,181,244,181);
    if(place==='iv-labyrinth')return walk(268,100,335,99);
    if(place==='iv-erin')return walk(80,129,144,123);
    if(place==='iv-street')return {breezy:walk(297,140,350,140),bagel:stop(233,135),michelle:walk(195,145,118,130)}[k];
    if(place==='iv-abrego')return {breezy:walk(252,141,293,139),bagel:stop(174,144),michelle:walk(131,130,95,149)}[k];
    if(place==='iv-houses')return {michelle:walk(375,164,393,209),erin:stop(67,138),breezy:walk(304,153,346,158),bagel:stop(126,159),
      avery:walk(139,224,308,222),debbie:walk(181,142,252,145)}[k];
    if(place==='iv-plaza')return {student:stop(402,136,'up'),bagel:stop(437,141,'left'),friend:stop(469,146,'left')}[k];
    if(place==='iv-beehive')return {
      avery:t.minutes<60?walk(130,196,297,196):walk(76,202,126,202),
      helen:walk(142,158,165,158),bagel:stop(246,158,'left'),breezy:walk(288,171,339,171),
      michelle:walk(157,208,113,228),lauren:walk(275,225,334,214),
      debbie:walk(148,223,177,231),mei:walk(279,222,260,237)
    }[k];
    return {mei:stop(142,108,'right'),solomon:walk(99,162,190,145),
      student:walk(67,127,155,117),friend:walk(268,116,195,134)}[k];
  }
  function make(id,t=FarmDay.time()){
    const [name,w,h,floor]=areas[id],targets=[],blocks=[];
    const still=matchMedia('(prefers-reduced-motion: reduce)');
    const canvas=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const a=FarmPlacesArt.kit(canvas),seats=roster(id,t).map(k=>seat(k,t));
    function look(id,label,x,y,w,h,depth=12){
      const left=x-w/2;
      if(depth)blocks.push({key:id,x:left,y:y-depth,w,h:depth});
      const door=id==='bell'?{enter:!FarmIVHistory.blocked('iv-hive',t),to:'iv-hive',arrival:{x,y:y+20}}:id==='bell-note'?{verb:'Read note'}:{};
      targets.push({kind:'look',iv:true,id,label,x,y:y+6,hitbox:{x:left,y:y-h,w,h:h+2},...door});
    }
    function gate(id,label,to,x,y,dir='down',distance=30){
      const dx=dir==='right'?-distance:dir==='left'?distance:0;
      const dy=dir==='down'?-distance:dir==='up'?distance:0;
      targets.push({kind:'portal',id,label,to,dir,x,y,arrival:{x:x+dx,y:y+dy},hitbox:{x:x-30,y:y-26,w:60,h:33}});
    }
    const detail=FarmIVArt.paint(a,id,t,{look,gate,blocks,room:room(t)});
    const weather=FarmIVArt.weather(a,id,t);
    const bounds={x:9,y:floor,w:w-18,h:(id==='iv-coast'?241:h-9)-floor};
    // A White Spot ticket should frame its subject even in portrait mode.
    const arrivals={'iv-plaza':{x:364,y:145},'iv-street':{x:253,y:214}};
    if(FarmIVHistory.shared(t))arrivals['iv-houses']={x:97,y:158};
    const spawn=arrivals[id]||targets.find(b=>b.id==='exit').arrival;
    return {name,w,h,targets,blocks,seats,spots:{},bounds,spawn,
      paint(d,p,clock,now,sprites){
        d.drawImage(canvas,0,0);
        const elapsed=still.matches?0:clock;
        detail?.(d,p,elapsed,sprites);
        weather?.(p,elapsed,sprites);
      },
      accessories(d,actor,clock){
        FarmIVArt.accessories(d,actor,still.matches?0:clock,t);
      }};
  }

  const leave=['Walk on',()=>closeModal(),'leave'],tickets=['How to visit another day',()=>FarmVoid.iv(),'iv-times'];
  function guide(){
    show('Isla Vista',text('The bike lane runs straight to UCSB. For the ocean go south until the streets run out.')+
      fine('Breakfast on Trigo · Evenings at the Beehive in 2015–16 · Abrego from August 2016 through 2017'),[
      group('Through town',[
        group('Pardall and the houses',[
          ['Pardall · the corners','iv-street','street'],['The duplex · rental office','iv-houses','houses'],
          ['Check the key ring',()=>FarmIVHistory.keyring(),'keys']]),['Trigo · Bagel Cafe','iv-plaza','plaza'],['Abrego Road · playground','iv-abrego','abrego']]),
      group('Behind the houses',[
        ['The Beehive','iv-beehive','beehive'],['Del Playa · beach stairs','iv-coast','coast'],['The stone labyrinth','iv-labyrinth','stones']]),
      group('On another day',[tickets,['11:33 · On Time','isla-vista','late'],['The early apartment','apartment','apt']])
    ],'iv');
  }
  function one(title,line){return scene(title,line,[leave],'iv');}
  function say(p,line,rows=[leave],aside=''){
    const t=FarmDay.time(),gesture=FarmIVHistory.gesture(p,t);
    if(rows.length>1&&rows.includes(leave)&&gesture){
      rows=[...rows.filter(r=>r!==leave),gesture];
    }
    return show(p.name,(aside?text(aside):'')+'<div class="life-speaker">'+avatar(p,'life-portrait')+
      '<div><b>'+esc(p.name)+'</b>'+text('“'+line+'”')+'</div></div>',rows,'iv');
  }
  function bagel(p,t){
    const cafe=where('bagel',t)==='iv-plaza';
    const warrior=['Are you and the warrior together?',()=>say(p,'NO. Never. I have NEVER been in a relationship with the warrior.',[
      ['Sorry, I meant Jason.',()=>say(p,'Who? I don’t know a Jason.'),'jason'],leave]),'warrior'];
    return say(p,FarmIVHistory.words('bagel',t,cafe?'I heard there was a free bagel.':'The warrior said the line starts here. I can’t even SEE the cafe.'),[
      [cafe?'Who told you?':'What are you waiting for?',()=>say(p,cafe?'The warrior. Which one do you think he meant?':'A free bagel. I heard about it this morning.',[warrior,leave]),'free'],
      ['Do you know Jason?',()=>say(p,'I don’t know anybody named Jason.',[warrior,leave]),'jason'],leave],
      cafe?'Bagel is in line at Bagel Cafe. The line moves up one person. So does she.':'');
  }
  function meet(p,t=FarmDay.time()){
    switch(p.ivKey){
      case 'erin':return say(p,FarmIVHistory.shared(t)?'I left a mug for you on the shelf.':'Hi.',[
        FarmIVHistory.gesture(p,t)||leave],FarmIVHistory.shared(t)?'Erin is home. Your key is still warm in your pocket.':'Erin has dyed her hair blue.');
      case 'bagel':
        if(where('bagel',t)==='iv-labyrinth')return FarmRowShow.lilac(()=>say(p,
          'The moon moves if you walk. Watch.',[
            ['Walk with her',()=>one('Lagoon Island','Three steps to the left. She waits for the reflection to catch up.'),'moon-walk'],leave]));
        return bagel(p,t);
      case 'solomon':return scene('Solomon','A baby orange tabby is sitting in the lid of a shoebox. He has very serious eyebrows.',[
        ['Slide a pencil toward him',()=>{event('iv-paw','Solomon helped with the homework on Abrego Road.');one('One orange paw','The pencil rolls right back to you. He waits for you to take your turn.');},'pencil'],
        ['Offer a fingertip',()=>one('A small engine','He bumps your hand so hard he has to put a foot out.'),'pat'],leave]);
      case 'mei':return ['iv-plaza','iv-street','iv-coast'].includes(where('mei',t))?
        say(p,'I’m studying evolutionary psychology. See those two bikes? How long do you have to watch before you know if the riders are friends?',[
          ['Watch the slower one',()=>one('Two bicycles','The one in front has stopped pedaling. “Now watch what happens when they get to the corner.”'),'bikes'],
          ['Walk over to Psychology','cep-court','psychology'],leave]):
        where('mei',t)==='iv-room'?say(p,'Can you see whether I put the minus sign inside the parentheses?',[
        ['Look over the desk',()=>use({id:'homework'},t),'homework'],['What’s in the boxes?',()=>use({id:'herbs'},t),'herbs'],leave]):
        say(p,'I went around the block and came back from the other side. Same people. Different order.',[
          ['Walk back to Abrego','iv-abrego','abrego'],leave]);
      case 'avery':return say(p,FarmIVHistory.words('avery',t,t.minutes<60?'I’m going to walk to that palm tree. And come back. You can come if you want.':'Come back at midnight. Sometimes I get a lot of walking done.'),[
        ['Keep her company',()=>one('A turn together','At the palm she waits for you to catch up. You walk back at the same speed.'),'pace'],leave]);
      case 'helen':return say(p,'🐢  ➡️  🏠  ❓',[
        ['🐝',()=>say(p,'🐝🐝🐝'),'bee'],['🐢',()=>say(p,'💚'),'turtle'],leave]);
      case 'michelle':return say(p,FarmIVHistory.words('michelle',t,'Race you to the corner. Ready?'),[
        ['Go!',()=>one('Too late','The little blue stone at her neck flashes once. She’s already around the corner.'),'race'],leave],
        'Michelle, sturdy and quick in a navy sweater, has one foot off the curb.');
      case 'lauren':return say(p,'I can see over the gate. Want to know what’s back there?',[
        ['Tell me.',()=>say(p,'Another gate.'),'tell'],leave],
        'Lauren stands six feet tall in black boots. A moth has landed in her long black hair.');
      case 'debbie':return say(p,FarmIVHistory.words('debbie',t,'If you take a picture of the balcony, hold the camera sideways. I’ll get everybody in.'),[
        ['Stand back',()=>one('Two fingers','Debbie flashes a peace sign. Somebody behind her does it too, up on the balcony.'),'pose'],leave]);
      case 'breezy':return say(p,FarmIVHistory.words('breezy',t,'If you see my sunglasses will you call me?'),[
        ['Point to her head',()=>say(p,'Oh. Well, now I have to call everybody back.'),'glasses'],
        FarmIVHistory.phone(t)||['Ask about the bracelets',()=>say(p,'We made them at church. This one’s yours. It was the prettiest one, so naturally I had to wear it first.'),'bracelet'],leave]);
      default:
        if(where(p.ivKey,t)==='iv-plaza')return say(p,p.ivKey==='student'?'Sesame. Toasted. Sorry, I’m practicing.':'I’m just here because there’s a line.');
        return say(p,p.ivKey==='student'?'We’re walking home together. The part we haven’t figured out is whose home.':'Hang on. The sidewalk’s going a little faster than me.',[
        ['Point out the way back',()=>one('Del Playa','They link elbows and set off inland, singing the bass line.'),'back'],leave],
        'Two tipsy undergrads are making slow progress along Del Playa.');
    }
  }
  function books(t){
    const read=(title,line)=>[title,()=>scene(title,line,[['Another book',()=>books(t),'books'],leave]),title];
    scene('The bookshelf','The statistics books open flat. There’s still a thin band of paper around the biography.',[
      group('Homework',[read('R programming','There’s a pencilled arrow from a very long loop to one short line. “Oh.”'),
        read('Psychological statistics','Every fourth page has the corner turned down. One corner is turned back up.')]),
      group('The other end',[read('How the Mind Works','She’s been using the receipt as a bookmark. It’s halfway through.'),
        read('A biography of Mao','Pristine. Even the dust jacket creaks. It looks as if nobody’s ever opened it.'),
        t.year>2016&&read('Burn Math Class','Where did this come from? Nothing written inside. No receipt.')]),leave]);
  }
  function use(target,t=FarmDay.time()){
    const id=target.id;
    switch(id){
      case 'guide':return guide();
      case 'freebirds':return scene('Freebirds','The burrito is almost closed. The person folding it looks up at you.',[
        ['A little more rice',()=>one('Freebirds','Another tortilla comes out. They’ve done this before.'),'rice'],
        ['That’s perfect',()=>one('Freebirds','A silver cylinder, warm enough to hold with both hands.'),'foil'],leave]);
      case 'silvergreens':return scene('Silvergreens · the corner','Every time a bike goes by, the napkin under your fork lifts up.',[
        ['Count bikes for a minute',()=>one('Pardall','You lose track at the tandem. Does it count twice?'),'count'],['Follow the bikes to UCSB','santabarbara','ucsb'],leave]);
      case 'drip':return scene('IV Drip','The grinder stops. Somebody behind you whispers, “Both.”',[
        ['Coffee',()=>one('IV Drip','A warm paper cup. A little ring of bubbles around the inside.'),'coffee'],
        ['Ice cream',()=>one('IV Drip','Two spoons. The second one is for the friend who said they didn’t want any.'),'cream'],
        ['Both',()=>{set('ivFloat',true);one('IV Drip','The espresso cuts a deep brown canyon through the vanilla.');},'both']]);
      case 'laundry':return scene('The laundromat','One sheet has swallowed a whole load of clothes. It goes around like a pale blue planet.',[
        ['Wait through the spin cycle',()=>one('A miracle','Two matching socks drop out together.'),'spin'],leave]);
      case 'naan':return scene('Naan Stop','The smell of Indian food gets all the way into the laundromat next door.',[
        ['Tear the naan in half',()=>one('Naan Stop','The little pocket of steam gets out first.'),'naan'],leave]);
      case 'pizza':return scene('Across the street','From the pizza place you can see the old wrap counter, right by the laundry and the Indian place.',[
        ['Back to Owner Guy’s',()=>use({id:'owner'},t),'owner'],leave]);
      case 'owner':return scene('Owner Guy’s · ONAGIAI',
        'The old wrap place has turned into a little Japanese counter. Somebody has written ONAGIAI under Owner Guy’s on the takeout menu.',[
          ['Orange chicken',()=>one('Fire & Ice','A mountain of orange chicken on rice. The last piece has exactly enough sauce to stick to the lid.'),'orange'],
          ['Stay until 11:33 · On Time','isla-vista','late'],leave]);
      case 'cafe':return scene('Bagel Cafe',where('bagel',t)==='iv-plaza'?'The line doubles back. Bagel is in it.':'Somebody comes by most mornings to check on a rumor about a free bagel.',[
        where('bagel',t)==='iv-plaza'&&['Say hi to Bagel',()=>bagel(actor('bagel',t),t),'bagel'],
        ['Ask for a free bagel',()=>one('Bagel Cafe','“You’re the second person to ask me that.”'),'free'],leave]);
      case 'play':return scene('Children’s Park','Two swings. The lower one is going all by itself.',[
        ['Take the other swing',()=>one('Over the fence','At the very top of the arc you can see a little stripe of Pacific.'),'swing'],leave]);
      case 'door':return FarmIVHistory.chapter(t)?FarmIVHistory.abrego(t):!FarmIVHistory.blocked('iv-room',t)?open('iv-room'):scene('Abrego Road','A different name on the bell. Mei lives here from August 2016 through the end of 2017.',[tickets,leave]);
      case 'bell':case 'bell-note':
        if(id==='bell'&&!FarmIVHistory.blocked('iv-hive',t))return open('iv-hive');
        return scene('The Beehive','“Who lives here?” you ask. Nobody seems entirely sure. A cord runs from the bell up to the second-floor balcony.',[
        FarmIVHistory.entry(t),['Pull the cord',()=>one('A buzz',hive(t)?'A voice from upstairs calls “She’s outside!” You didn’t say who.':'One short buzz. A longer one from somewhere under the tiles.'),'ring'],
        ['Read the flyers',()=>use({id:'flyers'},t),'flyers'],leave]);
      case 'flyers':return scene('Caught under a thumbtack',['A party flyer from late 2015. Another from 2016, with a bee over each letter i.',
        'In the margin, “Avery walks here around midnight. Try another night if you miss her.”'],[tickets,leave]);
      case 'mattress':return one('Right on the floor',t.year===2017?'A kitten-shaped hollow in the quilt. A second, smaller one in the pillow.':'A quilt tucked in on the wall side. A line of light from the blinds crosses the pillow.');
      case 'homework':return scene('Mei’s homework','A neat row of numbers. The last one has been erased until the paper is almost clear.',[
        ['Check the parentheses',()=>one('The minus sign','Inside, exactly where she wanted it. She writes a very small checkmark.'),'check'],
        ['Look for a reference',()=>books(t),'books'],leave]);
      case 'books':return books(t);
      case 'herbs':return scene('Chinese herbs','Little folded paper parcels inside a much bigger box. Orange peel, fine roots and something that smells like anise.',[
        ['Look in the next box',()=>use({id:'boxes'},t),'boxes'],leave]);
      case 'boxes':return scene('An open box',t.year===2017?'Solomon has made two neat punctures in the packing tape.':'A mug, a sock and a postcard of an apartment in California.',[
        ['Follow the postcard','apartment','apt'],leave]);
      case 'stairs':return scene('The beach stairs','Del Playa is the last street. After that, steps and the Pacific. To the east a path climbs back onto the bluff.',[
        ['Down to the sand',()=>one('Below Del Playa',get('ivFloat')?'You finish the last of the melted vanilla. There’s a grain of sand under the lid.':'The waves sound exactly the same down here, only louder.'),'sand'],
        ['East to Lagoon Island','iv-labyrinth','stones'],leave]);
      case 'center':{
        const n=get('ivStone',0)+1;
        set('ivStone',n);
        event('iv-center','I followed the stones to the center of the labyrinth above the sea.');
        return scene('The center',n===1?'The river stones are warm. There’s only one way back, and you know the whole thing by heart.':
          'Back again. You can pick out the sound of a bicycle bell over the surf.',[
          ['Stay a moment',()=>one('Lagoon Island','One pelican, then seven more, just above the surface.'),'stay'],
          ['Back to Del Playa','iv-coast','coast'],leave]);
      }
      default:return FarmIVHistory.use(id,t);
    }
  }
  FarmLife.register({'iv-guide':guide});
  return {room,has,make,locals,roster,actor,where,meet,use,guide,
    blocked:(id,t)=>FarmIVHistory.blocked(id,t),keys:t=>FarmIVHistory.keys(t),
    storm:(t=FarmDay.time())=>FarmIVHistory.storm(t),chat:()=>FarmIVHistory.chat(),
    phone:t=>FarmIVHistory.phone(t),affection:(k,t)=>FarmIVHistory.affection(k,t)};
})();
