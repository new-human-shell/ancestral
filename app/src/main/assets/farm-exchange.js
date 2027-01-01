/* A breakfast check with an older career on the back. The places,
   people, paper trials and photos are inventions around the bell. */
'use strict';
window.FarmExchange=(()=>{
  const {show,text,fine,canvas,scene,actions,event,get,set,open,animate}=FarmPage;
  const A=FarmExchangeArt,F=FarmExchangeFloor;
  const read=()=>get('paperExchange',{});
  const write=patch=>set('paperExchange',{...read(),...patch});
  const away=()=>get('elsewhere',{});
  const back=['Step away',()=>closeModal(),'back'];
  const old=k=>()=>FarmLessons.use(k,FarmDay.time());
  const kit=el=>FarmPlacesArt.kit(el);
  const draw=(root,f,delay)=>animate(root,(_,n,d)=>f(kit(d.canvas),n),
    matchMedia('(prefers-reduced-motion: reduce)').matches?0:delay);
  const inside=k=>'exchange-'+k;
  const has=k=>k==='exchange-gamestop'||typeof k==='string'&&k.startsWith('exchange-')&&Object.hasOwn(rooms,k.slice(9));
  const dest=k=>Object.hasOwn(rooms,k)?inside(k):k;
  const cast={
    west:['Jason · before dawn',34,'Male','jason',{shirtColor:'#324762',facial:8}],
    east:['Jason · on the balcony',36,'Male','jason',{shirtColor:'#324762',facial:8}],
    inez:['Inez',32,'Female',9],bev:['Bev',51,'Female',7],
    ken:['Ken',41,'Male',12],lou:['Lou',28,'Female',4],mo:['Mo',50,'Male',6],
    parker:['Parker',27,'Male',5],joan:['Joan',47,'Female',2]
  };
  // width, exit, people, then [thing, label, x, baseline, width, height, destination].
  const rooms={
    office:['San Diego · night shift',398,'ihop',['west','inez'],[
      ['terminal','Two envelopes',62,113,98,70],
      ['result','A yellow slip on the board',197,111,110,63],
      ['street','First flight east',338,115,74,106,'street'],
      ['archive','The other monitor',62,214,84,61],['invitation','In the pigeonhole',338,214,73,47]
    ]],
    street:['Wall Street · Lower Manhattan',1030,'office',['ken','mo'],[
      ['cart','Ken’s cart · Wall Street',65,147,99,75],['news','Mo’s early edition',175,135,77,93],
      ['floor','The exchange · Broad Street',314,126,140,110,'floor'],
      ['darkroom','One hour photo',469,124,99,107,'darkroom'],
      ['ferry','Whitehall Terminal',589,123,85,107,'ferry'],
      ['taxi','Cab to the ticker tape',126,226,118,48,'trading'],
      ['steam','Steam from a grate',535,227,68,24],
      ['bull','Charging Bull',718,149,124,82],['fearless','Fearless Girl',813,149,44,68],
      ['gamestop','GameStop · On Time',937,127,170,100,'exchange-gamestop']
    ]],
    floor:['The paper exchange',424,'street',['bev','parker'],[
      ['visitor','Bev’s visitor passes',66,112,74,55],['tickets','Parker’s practice orders',212,116,108,78],
      ['ticker','Official tape',361,114,91,79],
      ['next','Stamped envelopes',63,216,75,50],['balcony','Stairs to the bell',361,218,79,64,'balcony']
    ]],
    balcony:['Above the floor',364,'floor',['east','lou'],[
      ['camera','Lou’s press camera',59,121,64,70],['ring','The opening bell',182,121,96,73],
      ['prints','The proof sheet',306,121,74,66],
      ['rail','The brass rail',55,217,70,30],['lift','Down to the print shop',307,216,80,57,'darkroom']
    ]],
    darkroom:['One hour photo',346,'street',['lou'],[
      ['strip','Three negatives',57,115,78,62],['bath','Bring up a print',173,118,96,82],
      ['line','Drying line',288,115,80,67],
      ['box','An empty carton',58,216,74,50],['dock','Ferry at Whitehall',288,216,76,48,'ferry']
    ]],
    ferry:['Whitehall to St. George',458,'street',['joan'],[
      ['wake','Manhattan in the wake',60,121,84,59],['seat','An empty bench',228,121,91,47],
      ['ihop','A booth by the window',393,122,78,80,'ihop'],
      ['letter','The receipt in my pocket',64,217,71,50],['stand','Mo’s paper · an hour later',392,217,72,54]
    ]]
  };
  function make(id,t){
    if(id==='exchange-gamestop')return FarmGameStop.make(id);
    const k=id.slice(9),[name,w,next,people,objects]=rooms[k],h=258,targets=[],blocks=[];
    const exit=next==='ihop'?'Coffee at IHOP':rooms[next][0];
    function portal(key,label,x,y,to,hitbox,up){
      targets.push({kind:'portal',id:key,label,x,y,to:dest(to),dir:up?'up':'down',
        arrival:{x,y:y+(up?18:-23)},hitbox});
    }
    const west=k==='street'?325:w/2;
    portal('exit',exit,west,237,next,{x:west-33,y:226,w:66,h:24},false);
    if(k==='street'){
      portal('junction','New York streets',748,237,'crossroads',{x:723,y:226,w:50,h:25},false);
      portal('manhattan','Uptown · Manhattan',925,237,'newyork-street',{x:886,y:226,w:78,h:25},false);
    }
    for(const [id,label,x,y,dx,dy,to] of objects){
      const hitbox={x:x-dx/2,y:y-dy,w:dx,h:dy};
      blocks.push({key:id,x:x-dx/2,y:y-Math.min(24,dy),w:dx,h:Math.min(24,dy)});
      if(to)portal(id,label,x,y+6,to,hitbox,true);
      else targets.push({kind:'look',id,label,x,y:y+6,hitbox,exchange:true});
    }
    const seats=people.map((p,i)=>{
      const x=k==='street'?(i?400:131):Math.round(w*(i ? .68 : .32)),y=k==='street'?170:159;
      const to=k==='street'?x+53:x+(i?-28:32);
      return {x,y,path:[{x,y},{x:to,y:y+7}]};
    });
    return {name,w,h,blocks,targets,seats,spots:{},bounds:{x:9,y:k==='street'?120:100,w:w-18,h:k==='street'?128:148},
      spawn:k==='street'?{x:748,y:197,face:'up'}:targets[0].arrival,paint:A.make(k,w,h,objects,read,away)};
  }
  function locals(id,t,local){
    if(id==='exchange-gamestop')return FarmGameStop.locals(id,local);
    const k=id.slice(9);
    return rooms[k][3].map(key=>({...local('exchange-'+key,...cast[key]),exchange:key}));
  }
  const coffee={
    bev:['a cup of black coffee','black','I need a hand free when the bell goes. Keep the lid on.'],
    lou:['a clean, empty cup','empty','I’m going to cut the bottom out and put it over my lens. There’s a terrible reflection from the ceiling.'],
    parker:['coffee with milk','milk','The last guy here knew how much. I think he was measuring by color.']
  };
  const names={black:'Black coffee',empty:'An empty cup',milk:'Coffee with milk'};
  const raining=()=>FarmClimate.local('newyork',FarmDay.time()).kind==='rain';
  function cart(){
    const s=read(),list=s.requests||[],done=s.served||[];
    const root=show('Ken’s cart · Wall and Broad',canvas(162,60,'A coffee cart and folded newspapers')+
      text(s.cup?'“You’re still carrying something. Shall I swap that for you?”':'“Open at five. Sometimes earlier, if I see a light up there.”')+
      list.filter(k=>!done.includes(k)).map(k=>fine(cast[k][0]+' · '+coffee[k][0])).join(''),[
      ...Object.entries(names).map(([key,name])=>[name,()=>{
        write({cup:key});scene('With both hands',key==='empty'?'Ken puts two paper cups together'+(raining()?' so the rain can’t get in.':'.'):'Ken puts a lid on it and knots a napkin around your wrist.',[
          ['Walk over to the floor',inside('floor'),'floor'],['Up the stairs',inside('balcony'),'up'],back]);
      },key]),back],'exchange');
    draw(root,(a,n)=>A.cart(a,n),180);
  }
  function order(key){
    const [thing,drink,why]=coffee[key],s=read(),name=cast[key][0];
    if(s.served?.includes(key))return scene(name,({
      bev:'“It’s been cold for an hour. I won’t give up a drop.”',
      lou:'“Look. The glare’s gone. I can see the whole balcony, right out to the very ends.”',
      parker:'“I should’ve ordered two. It’ll be noon before I get outside again.”'
    })[key],[['Back to work',()=>meet({name,exchange:key}),'again'],back]);
    if(s.cup===drink){
      const served=[...(s.served||[]),key];
      write({cup:null,served});
      if(served.length===3)event('exchange-coffee','Three cups came up from the street. Only two had coffee in them.');
      return scene(name,'“Thanks.” '+why,[['Back to work',()=>meet({name,exchange:key}),'again'],back]);
    }
    write({requests:[...new Set([...(s.requests||[]),key])]});
    scene(name,'“If you’re heading downstairs, would you bring me '+thing+'? '+why+'”',[
      ['Down to the cart',inside('street'),'cart'],back]);
  }
  function meet(p){
    if(p.gameStop)return FarmGameStop.meet(p);
    const s=read(),k=p.exchange,bell=away().rang;
    const words={
      west:s.note?'I used to put a little star next to a good result. Tonight I put a star next to the second envelope.':
        'Cover the last four with your hand. Tell me what you’d have done if all you had to go on were the first six.',
      east:bell?'There’s a second right after it rings when you can hear all those people taking their first breath.':
        'I know what time it is. I just keep looking at my watch.',
      inez:s.note?'Do you want to keep both printouts? I draw a little circle round every change. This morning I caught myself correcting a circle.':
        'The fee slip is yellow because yellow is supposed to be an impossible color to overlook.',
      bev:bell?'Your hands are still shaking. Mine did too.':'My first morning here I brought the wrong shoes. My son brought the right ones on the train. I keep a whole second outfit in the booth now. Even the cardigan.',
      parker:s.stamped?.length===3?'I put one little rule in the box and now people think the box is in charge. I’m going to lend it to a class. Somebody there will ask me why.':'These are practice tickets. One piece of paper per share. Set a price everybody on your two piles can live with.',
      lou:s.print?'The picture you pick is the one they’ll think happened.':bell?'I leave the camera running after the bell. You should see the way people turn around to look at each other.':'I’ve got three frames left. When I go to the pictures I stay through the very last name. Save me one for after.',
      ken:s.served?.length===3?'She wanted an empty one? Why didn’t she say so? I’d have made it a large.':'I can tell time by the people who stop here. At a quarter to nine a man buys a coffee and draws his latest theory in the sugar.',
      mo:'Read a story all the way to the bottom. Sometimes there’s a name there that’ll lead you to a better one. I’ll keep yesterday’s for you.',
      joan:s.print?'I used to take pictures on this boat. Once I got so far out I couldn’t tell which day I’d taken them.':
        'I put my bookmark in at Whitehall. By St. George I’m usually a chapter further on. Today I’ve been watching the gulls and I’m still on the same line.'
    };
    const task={west:['The monitors',F.terminal],east:['The bell',bellMenu],inez:['The whiteboard',F.verdict],
      bev:['My visitor pass',old('name-tag')],parker:['Work the paper exchange',stacks],lou:['The negatives',strip],
      ken:['What’s fresh?',cart],mo:['The paper',news],joan:['Sit and watch',ferry]};
    scene(p.name,'“'+words[k]+'”',[[...task[k],'work'],
      coffee[k]&&[s.served?.includes(k)?'How was it?':s.cup?'Something from the cart':'Heading to the cart?',()=>order(k),'coffee'],
      s.stamped?.length&&k==='parker'&&['The other chart',F.terminal,'chart'],back]);
  }
  function news(){
    const s=read(),done=s.stamped?.length||0;
    const root=show('Mo’s early edition',canvas(158,80,'A folded newspaper and a strip of paper tape')+
      text(done?['PAPER EXCHANGE OPENS AT TEN','SECOND ROUND SETTLES AT ELEVEN','TIE RESOLVED BY HOUSE RULE'][done-1]:
        'PRICES TO BE DETERMINED')+fine('Practice edition · '+(s.note?'Night desk reports mixed results.':'Night desk still working.')),[
        ['Read the practice tickets',stacks,'read'],['Yesterday’s edition',old('ticker'),'old'],back],'exchange');
    A.news(kit(root.querySelector('canvas')),s.print);
  }
  function stacks(){
    const n=read().stamped?.length||0;
    return F.orders(n%3);
  }
  function bellMenu(){
    const s=read(),b=away();
    const root=show('Just above the floor',canvas(164,80,'A brass bell and two rows of lights')+
      text(b.rang?'The metal’s still warm where I touched it.':b.badge?'Bev is counting down.':'Bev leans over the counter to point out the strip of paper under your visitor pass.'),[
        !b.badge&&['Get a visitor pass',old('name-tag'),'pass'],
        b.badge&&[b.rang?'Listen again':'Up to the bell',old('bell'),'ring'],
        b.rang&&['See the three pictures',strip,'film'],['Take a place in the picture',camera,'place'],back],'exchange');
    draw(root,(a,n)=>A.bell(a,n,!!b.rang),120);
  }
  const angles=['Down at the floor','At the camera','Back at the clock'];
  const moments=['Before','At the bell','After'];
  function camera(){
    let pose=read().pose??1;
    const root=show('Through the finder',canvas(160,92,'A preview of the balcony. Choose where to look.')+
      '<div class="ex-row" data-frame></div><p class="ex-readout" role="status"></p>'+fine('Lou has enough film for three frames.'),[
        [away().rang?'Look at the negatives':'Stand there',()=>{
          write({pose});if(away().rang)strip();else bellMenu();
        },'pose'],back],'exchange');
    const a=kit(root.querySelector('canvas')),buttons=root.querySelector('[data-frame]');
    function paint(){
      A.photo(a,{pose,when:0,hood:read().served?.includes('lou')});
      root.querySelector('[role=status]').textContent=angles[pose];
      [...buttons.children].forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===pose));b.classList.toggle('chosen',i===pose);});
    }
    actions(['Floor','Camera','Clock'].map((name,i)=>[name,()=>{pose=i;paint();},'look-'+i]),buttons);paint();
  }
  function strip(){
    if(!away().rang)return scene('Lou’s camera','Three empty frames. It’s still a little before nine thirty.',[
      ['Up to the bell',inside('balcony'),'up'],['Look through the finder',camera,'finder'],back]);
    const s=read();
    const root=show('Three negatives',canvas(172,47,'From left to right, before, during and just after the opening bell')+
      text('Lou has marked three little crosses in grease pencil. “Which one belongs on paper?”'),[
        ...moments.map((name,i)=>[name,()=>{write({current:{pose:s.pose??1,when:i,hood:!!s.served?.includes('lou')}});expose();},'frame-'+i]),
        s.print&&['See the old print',print,'old'],['The print shop',inside('darkroom'),'room'],back],'exchange');
    A.negatives(kit(root.querySelector('canvas')),s.pose??1,!!s.served?.includes('lou'));
  }
  function expose(){
    const picture=read().current;
    if(!picture)return strip();
    const root=show('Under the red lamp',canvas(160,92,'A print in the enlarger. Use the two dials to bring out the details.')+
      '<div class="ex-row" data-sharp></div><div class="ex-row" data-light></div><p class="ex-readout" role="status"></p>',[
      ['Into the bath',finish,'bath'],['Choose another frame',strip,'strip'],back],'exchange');
    const a=kit(root.querySelector('canvas')),note=root.querySelector('[role=status]');
    const aim=2+picture.when,seconds=2+picture.pose;
    let focus=1,time=1;
    function paint(){
      A.expose(a,picture,Math.abs(focus-aim),time-seconds);
      note.textContent='Focus '+focus+' · '+time+' seconds. '+(focus===aim?'Edges sharp.':focus<aim?'Focus further out.':'Come a little closer.')+
        (time===seconds?' Good light.':time<seconds?' Very pale.':' Too dark.');
    }
    function finish(){
      if(focus!==aim||time!==seconds){note.textContent='“There’s only one sheet left. Find the sharp edges and the right light first.”';return;}
      write({print:picture});
      event('exchange-photo','A photograph of a face I know very well, above the New York Stock Exchange floor.');
      print();
    }
    const change=(k,t)=>{focus=Math.max(1,Math.min(5,focus+k));time=Math.max(1,Math.min(5,time+t));paint();};
    actions([['Focus in',()=>change(-1,0),'in'],['Focus out',()=>change(1,0),'out']],root.querySelector('[data-sharp]'));
    actions([['One second less',()=>change(0,-1),'less'],['One second more',()=>change(0,1),'more']],root.querySelector('[data-light]'));
    paint();
  }
  const backs=[
    'My mouth is open. I can see I’m in the middle of asking somebody what to do with my hands.',
    'I remember the sound. What I’d forgotten was that the person on the end had reached across to steady me.',
    'Everybody has turned to look at everybody else. The whole exchange is still watching the spot where we were.'
  ];
  function print(){
    const s=read(),p=s.print;
    if(!p)return strip();
    const root=show('The one to keep','<div class="ex-photo">'+canvas(160,92,'The print you chose for the diner')+
      fine('New York · '+moments[p.when]+' · '+angles[p.pose])+'</div>'+text(backs[p.when])+
      (p.hood?fine('No glare. Lou’s paper cup did the trick.'):'')+(s.inscription?text(s.inscription):''),[
      ['Turn it over',letter,'backside'],['Walk to the water',inside('ferry'),'ferry'],
      ['Another print',strip,'again'],back],'exchange');
    A.photo(kit(root.querySelector('canvas')),p);
  }
  function letter(){
    const s=read();
    const root=show('On the back',text(s.print?'The print is almost dry. Lou has left you the soft pencil she keeps for the backs of pictures.':'I have a pencil and half an inch of space on this check.')+
      '<textarea aria-label="A note for breakfast" maxlength="280" placeholder="Something to remember…"></textarea>'+
      fine('It goes in the booth at IHOP.'),[
      ['Fold it into the check',()=>{
        const inscription=field.value.trim();if(!inscription){field.focus();return;}
        write({inscription});ferry();
      },'fold'],back],'exchange');
    const field=root.querySelector('textarea');field.value=s.inscription||'';
  }
  function ferry(){
    const s=read();
    const root=show('The Staten Island Ferry',canvas(180,93,'Lower Manhattan from the deck')+
      fine('Whitehall to St. George · 25 minutes')+
      text(s.print?'It’s very hard to see any difference between the window with the bell in it and the ten thousand windows next door.':'The only clock I can see is on shore. It is getting smaller.'),[
      ['Across the deck to breakfast',inside('ferry'),'dock','Take the door on the right.'],
      ['Write something down',letter,'note'],s.print&&['One more look',print,'photo'],
      ['Under the ticket',()=>FarmFolds.photo(),'stub'],back],'exchange');
    draw(root,(a,n)=>A.ferry(a,n),115);
  }
  function receiptOption(){
    const s=read();
    return [s.print?'The photo under my plate':s.inscription?'Something written on my check':'Two receipts for breakfast',receipt,'exchange'];
  }
  function receipt(){
    const s=read(),p=s.print;
    if(p)event('exchange-return','At the pancake place they’ve put a picture of me ringing the bell up by the order window.');
    const root=show('The corner booth',p?'<div class="ex-photo">'+canvas(160,92,'Your old photograph above the counter')+'</div>'+
        text(['“That’s the same face you make when I ask how you want your eggs.”','“You rang that big thing? Try this one.” He slides me the little bell from the kitchen.',
          '“Everybody else turned around too. What did you see?”'][p.when]):
      text('“You left both of these under the computer.” The same three numbers are on the back of two different breakfast checks.')+
      '<div class="ex-print">TABLE 7     NIGHT SHIFT\nYesterday      close 100\nThis morning    open 110\nToday          close 104</div>',
      [s.inscription&&['Read the back',()=>scene('A line in pencil',s.inscription,[[p?'The photo':'The check',receipt,'again'],back]),'read'],
      p&&['The other two pictures',strip,'strip'],[p?'Back to the office':'Where did I write this?',inside('office'),'office'],
      ['Trace the three numbers',old('ticker'),'ticker'],back],'exchange');
    if(p)A.photo(kit(root.querySelector('canvas')),p);
  }
  function use(target){
    if(target.gameStop)return FarmGameStop.use(target);
    const key=typeof target==='string'?target:target.id;
    const call={terminal:F.terminal,result:F.verdict,archive:old('ticker'),
      invitation:()=>scene('An envelope with my name on it','A drawing of the exchange on Broad Street. Six columns, five strips of deep shadow.',[
        ['The old visitor passes',old('name-tag'),'old'],['The flight east',inside('street'),'street'],back]),
      cart,news,bull:()=>FarmGameStop.statue('bull'),fearless:()=>FarmGameStop.statue('fearless'),
      steam:()=>scene('Broad Street','The steam smells like the inside of a pencil sharpener. '+(raining()?'The cobblestones shine with rain. ':'')+'Everybody disappears up to the knee.',[
        ['Follow a pair of blue shoes',inside('floor'),'shoes'],['Cross to the cart',cart,'cart'],back]),
      visitor:old('name-tag'),tickets:stacks,ticker:old('ticker'),next:stacks,camera,ring:bellMenu,prints:strip,
      rail:()=>scene('At the railing',away().rang?'A small half moon where somebody gripped the rail. My thumbnail fits exactly.':
        'From up here I can tell which of the desks nobody has arrived at yet.',[['Stand at the bell',bellMenu,'bell'],back]),
      strip,bath:expose,line:print,box:()=>order('lou'),wake:ferry,seat:ferry,letter,stand:news};
    call[key]?.();
  }
  FarmLife.register({'exchange-check':receipt});
  return {has,make,locals,meet,use,receiptOption,read,write};
})();
