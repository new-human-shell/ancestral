/* The light in the spokes. The two households keep their own hours.
   A weekly ride can happen while the player is elsewhere. Only a real
   conversation, repair or outing writes anything to the family save. */
'use strict';
window.FarmSideRide=(()=>{
  const {get,set,open,show,fine,text,canvas,animate,event,actions}=FarmPage;
  const N=()=>FarmNeighbors,A=()=>FarmSideRideArt;
  const read=()=>get('lightRide',{});
  const write=patch=>set('lightRide',{...read(),...patch});
  const day=(t=FarmDay.time())=>N().day(t);
  const date=n=>new Date(n*86400000).toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});
  const hour='7:30 PM',start=1170,close=1275;
  const name=k=>k[0].toUpperCase()+k.slice(1);
  const room=k=>'neighbor-'+k;
  const go=k=>()=>open(room(k));
  const draw=(root,fn,rate=0)=>N().drawing(root,fn,rate);
  const finish=['Go on walking',()=>closeModal(),'done'];
  const cast={
    gage:[30,'Male','gage'],campbell:[29,'Male','campbell'],
    oona:[52,'Female',6,{hair:11,hairColor:'#543644',shirtColor:'#cf6144'}],
    ike:[66,'Male',9,{hairColor:'#aea499',glasses:5,shirtColor:'#315770'}],
    clem:[24,'Female',17,{hair:7,hairColor:'#42263c',shirtColor:'#426e5b'}]
  };
  const hosts=['gage','campbell'];
  const rooms={
    cutting:['Through the cutting','street',[
      ['wheelhouse','shed'],['bakehouse','oven'],['bluerow','glass'],['last','stairs']
    ],[['lamp','A bicycle with a headlamp'],['gate','Posters on the hoarding']]],
    shed:['The old cycle shed','cutting',[],[
      ['stand','A wheel in a stand'],['peg','The second key'],['carrier','A pair of wire baskets'],
      ['towel','The work rag'],['tin','A biscuit tin']]],
    glass:['The blue room','cutting',[],[
      ['mask','The cutting mat'],['expose','Light table'],['black','A square of black card'],
      ['tape','A strip of blue window film'],['portraits','Yesterday’s windows']]],
    oven:['Oona’s night oven','cutting',[],[
      ['bell','A bell in a paper sack'],['loaves','The oven doors'],['tray','Three cooling racks'],
      ['book','Breakfast ledger'],['paper','Thin white paper']]],
    stairs:['Beyond the last landing','cutting',[],[
      ['route','An old route number'],['glasshouse','A window with no glass'],['case','A record case'],
      ['bag','A pair of saddlebags'],['rail','The fire stairs']]]
  };
  const has=id=>id?.startsWith('neighbor-')&&Object.hasOwn(rooms,id.slice(9));
  const next=(k,label)=>[label||rooms[k]?.[0]||name(k)+'’s place',go(k),'to-'+k];
  const marks=(s=read(),t=FarmDay.time())=>{
    const old=N().read(),n=day(t);
    const a=Math.min(s.first??Infinity,old.visits?.gage??Infinity,old.visits?.campbell??Infinity,old.shows?.at(-1)?.day??Infinity);
    const met=Number.isFinite(a),origin=met?a:n,age=n-origin,first=origin+2;
    const base=first+Math.max(0,Math.floor((n-first)/7))*7;
    const today=base===n,open=today&&t.minutes>=start&&t.minutes<close;
    const past=base<n||(today&&t.minutes>=close);
    const last=past?base:base-7,night=past?base+7:base;
    return {met,age,n,first,base,night,origin,open,last:last>=first?last:null};
  };
  const plan=(s=read(),t=FarmDay.time())=>{
    const q=marks(s,t);
    return {
      key:s.key||(q.age>=5?'share':''),
      dark:s.dark||(q.age>=4?'shade':''),
      open:q.open,week:Math.max(0,Math.floor((q.age-2)/7)),
      bundle:s.bundle||(q.age>=3?'bread':''),
      color:s.color??((N().read().hand||0)%3),mask:s.mask,
      late:q.age>=7,fold:q.age>=2,ring:s.bell===4,met:q.met
    };
  };
  function seen(){
    const q=marks();
    if(read().first===undefined)write({first:q.origin});
    return q;
  }
  function isVisit(t,q,k){
    if(!FarmLife.household||FarmYears.future()||!q.met||q.age<1||q.age%7!==1)return false;
    return k==='gage'?t.minutes>=480&&t.minutes<605:k==='campbell'&&t.minutes>=990&&t.minutes<1160;
  }
  function at(k,t=FarmDay.time()){
    const q=marks(read(),t),p=plan(read(),t),m=t.minutes,n=t.dayOfWeek;
    if(p.open)return 'cutting';
    if(hosts.includes(k)){
      if(!p.met)return '';
      if(isVisit(t,q,k)&&!read().knocks?.includes(q.n+':'+k))return 'step';
      if(q.age<0)return '';
      if(k==='gage'){
        if(m>=300&&m<455)return p.bundle==='bread'?'oven':'cutting';
        if(m>=645&&m<765&&((n%2===0&&q.age>0)||p.key))return 'shed';
        if(m>=780&&m<865&&p.key==='carry')return 'cutting';
        if(p.late&&m>=1280&&m<1350)return 'stairs';
      }else{
        if(m>=450&&m<530&&p.late)return 'oven';
        if(m>=705&&m<900&&q.age>0)return 'glass';
        if(m>=1110&&m<1140)return 'stairs';
        if(m>=1260&&m<1380&&p.dark)return p.dark==='shade'?'glass':'stairs';
      }
      return '';
    }
    if(k==='oona'){
      if(m<480||m>=1220)return 'oven';
      if(m<575&&p.met&&q.age>=1)return 'gage';
      if(m>=800&&m<905)return p.key==='share'?'shed':'cutting';
      if(m>=1035)return 'oven';
    }
    if(k==='ike'){
      if(m>=400&&m<615)return 'stairs';
      if(m>=615&&m<720)return p.met&&q.age>=1?'campbell':'glass';
      if(m>=765&&m<960)return p.key==='share'?'shed':'stairs';
      if(m>=1100&&m<1300)return 'cutting';
    }
    if(k==='clem'){
      if(m>=1090&&m<1260)return 'stairs';
      if(m>=480&&m<620)return 'glass';
      if(m>=975&&m<1080)return 'cutting';
      if(m<180||m>=1330)return 'oven';
    }
    return '';
  }
  // Visitors use the game’s regular person IDs. The original screening
  // and photographs remain their own little moments, at any hour.
  function locals(id,t,local){
    const k=id.slice(9);
    return Object.keys(cast).filter(key=>at(key,t)===k).map(key=>{
      const [age,sex,preset,more]=cast[key];
      return {...local('neighbor-'+key,name(key),age,sex,preset,more),neighbor:k,neighborKey:key,ride:true};
    });
  }
  function make(id,t){
    const k=id.slice(9),[title,out,doors,things]=rooms[k],street=k==='cutting';
    const w=street?540:364,h=street?286:264,blocks=[],targets=[],points=[];
    const back=out==='street'?'The side street':rooms[out][0];
    targets.push({kind:'portal',id:'exit',to:room(out),label:back,dir:'down',x:w/2,y:h-22,
      arrival:{x:w/2,y:h-45},hitbox:{x:w/2-28,y:h-25,w:56,h:23}});
    for(const [i,[key,to]] of doors.entries()){
      const x=75+i*130;
      blocks.push({key,x:x-51,y:104,w:102,h:20});
      targets.push({kind:'portal',id:key,label:rooms[to][0],dir:'up',to:room(to),x,y:132,
        arrival:{x,y:151},hitbox:{x:x-51,y:20,w:102,h:104}});
    }
    for(const [i,[key,label]] of things.entries()){
      const x=street?(i?452:88):i<3?63+i*119:i===3?60:304,
        y=street?243:i<3?113:227,wide=street?86:90,tall=street?64:i<3?86:49;
      blocks.push({key,x:x-wide/2,y:y-21,w:wide,h:21});points.push({key,x,y});
      targets.push({kind:'look',id:key,label,x,y:y+7,ride:true,neighbor:true,
        hitbox:{x:x-wide/2,y:y-tall,w:wide,h:tall}});
    }
    const seats=(street?[[136,163],[365,158],[193,206],[418,176],[294,198]]:[[65,151],[253,163],[164,148],[313,159],[131,209]])
      .map(([x,y],i)=>({x,y,fixed:i>0,face:i%2?'left':'down',path:i?null:[{x,y},{x:x+58,y}]}));
    return {w,h,name:title,blocks,targets,seats,spots:{},bounds:{x:11,y:street?108:92,w:w-22,h:h-(street?115:99)},
      spawn:targets[0].arrival,paint:A().map(k,w,h,t,points,()=>plan())};
  }
  const panel=(title,html,rows,piece='wheel')=>show(title,'<div class="sr" data-score="'+piece+'">'+html+'</div>',rows,'ride');
  const art=(label,h=82)=>canvas(184,h,label);
  const group=(key,n=2)=>'<div class="sr-keys sr-'+n+'" data-sr="'+key+'"></div>';
  function buttons(root,key,rows){
    const group=root.querySelector('[data-sr="'+key+'"]');group.replaceChildren();actions(rows,group);
    return group;
  }
  const note='<div class="sr-tip" role="status"></div>';
  const label=root=>root.querySelector('[role=status]');
  const brush=root=>FarmPlacesArt.kit(root.querySelector('canvas'));
  const sheet=(title,body)=>'<article class="life-paper">'+fine(title)+text(body)+'</article>';
  const photo=()=>['A strip of yesterday’s windows',album,'album'];
  const rideLink=()=>['The light in the spokes',invite,'invite','Bike ride · '+date(marks().night)+' · '+hour];
  const tell=(title,body,rows=[])=>panel(title,(Array.isArray(body)?body:[body]).map(text).join(''),[...rows,finish]);
  function find(k){
    const t=FarmDay.time(),now=at(k,t);
    const place=(hosts.includes(k)?now||['street','gage','campbell','yard'].find(room=>N().visitors(room,t).includes(k)):now);
    if(place==='step')return ['At your front door','ride-knock','find'];
    if(!place)return null;
    return ['Look for '+name(k),()=>{
      open(room(place));FarmGame.walkTo({kind:'person',id:'past:neighbor-'+k});
    },'find',rooms[place]?.[0]||({street:'The side street',gage:'Gage and Campbell’s house',campbell:'Campbell’s studio',yard:'Susie’s garden'})[place]];
  }
  const miss=k=>['At '+name(k)+'’s door',()=>door(k),'knock-'+k];
  function door(k,s=read()){
    const q=seen(),g=k==='gage';
    const old=s.knocks?.includes(q.n+':'+k),here=isVisit(FarmDay.time(),q,k)&&!old;
    const title=here?'An unexpected visitor':g?'In the shape of a key':'A letter held to the light';
    if(here)write({knocks:[...(s.knocks||[]),q.n+':'+k].slice(-20)});
    const line=g?
      q.age>7?'I went by twice last night. Did you notice the second time I was in the back?':
      'Any chance I could borrow a chair? The basket needs to be the width of a lap. I can’t measure a lap and be the lap.':
      q.age>7?'I think I’ve finally got the blue right. Come out and tell me at half past seven.':
      'I left you a bit of paper. Try holding it between the lamp and the wall. Oh, hang on. The other way up.';
    const root=panel(title,art('A cut-out figure on translucent paper and an invitation to the ride.',70)+
      (here?text(name(k)+' is on the step. The other end of a bicycle is still in the street.'):'')+
      sheet(name(k)+' · '+date(q.n),line),[
        g?['Lend a lap',basket,'lap']:['Try the light',cut,'picture'],rideLink(),!here&&find(k),
        ['Leave a reply',()=>answer(k),'reply'],finish
      ]);
    draw(root,(a,n)=>A().ticket(a,plan(),g,n),200);
  }
  function knock(t=FarmDay.time()){
    const q=marks(read(),t);
    for(const k of hosts){
      if(!isVisit(t,q,k)||read().knocks?.includes(q.n+':'+k))continue;
      door(k);return true;
    }
    return false;
  }
  function answer(k){
    const g=k==='gage',answers=g?[
      ['I’ll bring the chair.','He sends back a little receipt for a chair and a drawing of a person sitting in it.'],
      ['Take the bench instead.','“You can fit three laps on that. We’ll have to go twice.”']
    ]:[
      ['I could hold the lamp.','“Good. You’ll have to hold it all the way to the end of the road.”'],
      ['Will you come sit with us?','“I’d like that. Can we sit where we can see the drivers?”']
    ];
    tell('On the back',g?'“How many people are you bringing?”':'“Where should I stand?”',answers.map(([line,reply],i)=>[line,()=>{
      write({answers:{...read().answers,[k]:i+1}});
      tell('A second knock',reply,[rideLink()]);
    },'answer-'+i]));
  }
  const greeting={
    gage:[
      'I think I can take the wheel off without interrupting the person riding the bicycle.',
      'It’s funny. People say they’ll come get a bicycle as soon as you fix it. It’s six months before I can get them out of here.',
      'Do you know how many things one person can take home on a bicycle? Yesterday it was a side of a piano.',
      'There was a note in the spoke this morning. Someone was sorry about the bell. I’d like them to know I was asleep when they rang it.'
    ],
    campbell:[
      'Hold still. Good. Now get out of the way. I’m trying to draw what used to be behind you.',
      'Everybody downstairs wants to be upstairs in the picture. I’m going to have to draw a taller house.',
      'I borrowed a ladder and all my guesses were wrong. That thing in Ike’s window is a tea towel.',
      'I put a square of paper over the lens. Half the people in my pictures have invited me in to take them again.'
    ]
  };
  function speak(k){
    const q=seen(),s=read(),p=plan(),g=k==='gage',where=at(k);
    const talks=s.talks?.[k]||[],count=talks.length;
    if(!talks.includes(q.n))write({talks:{...s.talks,[k]:[...talks,q.n].slice(-30)}});
    const answer=s.answers?.[k];
    const line=where==='cutting'&&q.open?g?'Take the middle seat. You’ll be able to see it coming and going.':
      'There’s a picture I can’t get on paper. Tonight it goes by your left ear.':
      where==='oven'?g?'Oh, good, hold this. Just the paper bag. The smell goes right through it.':
      'It’s a terrible place for tracing paper. I’ve done three loaves and I’ve eaten one of the drawings.':
      where==='stairs'?g?'I missed it. Did you see it? The lamp went past. That’s me down there, except I’m up here.':
      'The cutting room is across the street. If I stand up here I can see the back of my own head.':
      q.age>=1&&answer&&!s.answered?.[k]?g?
        (answer===2?'I measured the bench. We’re going to need another bicycle.':'I kept the chair warm. I hope that’s all right.'):
        (answer===2?'I’d love to sit with you tonight. I’m going to leave the lamp with Ike.':'I put in a new bulb for you. You can see right through three houses.'):
      p.late&&g&&p.key==='carry'?'When I close up at noon I’m a little sad. Then I remember I get to ride in whatever weather we’re having.':
      p.late&&!g&&p.dark==='shade'?'Someone left their curtains open all night. I put the lamp away and went across to tell them how good it looked.':
      greeting[k][(Math.max(0,q.age)+count)%4];
    if(answer&&!s.answered?.[k])write({answered:{...s.answered,[k]:true}});
    tell(name(k),'“'+line+'”',[
      g?['Come out to the shed',go('shed'),'work']:['Up to the blue room',go('glass'),'work'],
      g?['Why two keys?',keyStory,'key']:['Who lives behind the dark window?',shade,'shade'],
      ['Who did you invite?',()=>invitedBy(k),'guests'],rideLink(),
      q.age>=4&&giftLink(k),window.FarmBackroad?.offer?.(k),
      ['Sit with '+name(k),()=>sit(k),'sit']
    ]);
  }
  function option(k){
    if(!hosts.includes(k))return;
    const g=k==='gage',p=plan();
    return [g?p.key==='share'?'Who else has a key?':'The bicycle in the hall':p.dark?'The window upstairs':'A square of tracing paper',()=>speak(k),'spokes'];
  }
  // If nobody offers to carry the presents, they quietly change houses
  // on their own. A reply survives on the back of the other person's gift.
  const other=k=>k==='gage'?'campbell':'gage';
  function gifted(k){return !!read().passed?.[k]||marks().age>=14;}
  function giftLink(k){
    const received=gifted(other(k));
    const title=received?(k==='gage'?'A picture of the workshop':'The folding chair'):
      gifted(k)?'The other end of the street':(k==='gage'?'Something under the bench':'One last picture');
    return [title,()=>gift(k),'gift'];
  }
  function gift(k,source=gifted(other(k))?other(k):k){
    const g=source==='gage',to=other(source),arrived=gifted(source),both=arrived&&gifted(to);
    const desc=arrived?
      g?'There’s a folding chair under the blue window. Two of its feet are longer than the others. On the slope of the landing it’s exactly level.':
        'The picture above the parts drawer is a drawing of the shed from outside. In the doorway there’s a speck of blue the size of a pinhead.':
      g?'“Don’t put it on the floor. It’ll wobble. You’re going to think I don’t know how to make a chair.”':
        'Campbell has spent a week drawing the shed from the window. “Do you think you’d know what it was if you worked there?”';
    const turn=()=>tell('On the other side',both?
      'A pair of blue pencil marks. When you sit in the chair on the landing you can see straight into the shed. Gage has turned the picture to face out.' :
      g?'There’s a small patch of bicycle tire on each of the feet.':'“I couldn’t put you in the picture or it would look like you were working.”',
      [!both&&['At '+name(to)+'’s place',go(to),'go'],rideLink()]);
    const root=panel(arrived?name(to)+'’s place':name(source),art('A folding chair and the view across the street.',84)+text(desc),[
      !arrived&&['Take it to '+name(to),()=>{
        write({passed:{...read().passed,[source]:day()}});
        event('ride-gift-'+source,'We carried something from '+name(source)+'’s place to '+name(to)+'’s.');
        open(room(to));gift(to,source);
      },'carry'],arrived&&['Turn it over',turn,'turn'],
      source!==k&&!gifted(k)&&['Something for '+name(other(k)),()=>gift(k,k),'other'],
      !both&&['Leave it where it is',()=>closeModal(),'wait'],rideLink(),finish]);
    A().gifts(brush(root),g,both);
  }
  function sit(k){
    const g=k==='gage',s=read(),q=seen(),p=plan(),past=s.sit?.[k]||[];
    const count=past.filter(n=>n<q.n).length;
    if(!past.includes(q.n))write({sit:{...s.sit,[k]:[...past,q.n].slice(-50)}});
    const stories=g?[
      ['While you’re talking, Gage is checking the patches on a tire. There’s one for every time it went flat.','“It went round the block with me when I was learning. Which bit of it do you reckon was there?”'],
      ['Gage has been sewing bits of rubber onto the backs of the chairs.','You take turns moving a chair an inch. Suddenly one of them is silent. You both try it again.'],
      ['A child lets go of the handlebars right outside. Gage takes his hands out of his pockets and holds them up in the air, too.'],
      [p.key==='share'?'The bell over the door goes. Three people walk in at once and tell Gage to go home.':
        'An empty shed. Gage leaves one key on the hook. You take a different street home, slowly, walking the bicycle between you.']
    ]:[
      ['Campbell has a sheet of dark paper on each knee.','“One’s a drawing of that building at night. I’ve already forgotten which one.”'],
      ['You ask Campbell how much longer.','“I’m waiting till somebody up there turns a light on.” When they do, Campbell immediately goes home.'],
      ['You don’t see a single person go by. Over the course of half an hour you both move one seat closer to the end of the bench.'],
      [p.dark==='shade'?'Campbell shows you a finished picture. You lift the flap over the dark window. Underneath is a careful drawing of the two of you on a bench.':
        'Two figures on a bench. Campbell keeps starting over because in all the drawings one of them is drawing the other one.']
    ];
    const lines=stories[Math.min(count,3)];
    if(count===2)event('spokes-sit-'+k,'We stayed with '+name(k)+' a little past the time we meant to leave.');
    tell('A little longer',lines,[g?['Try moving the chair',basket,'lap']:['Look out of the window',shade,'shade'],rideLink()]);
  }
  function invitedBy(k){
    const g=k==='gage',other=g?'oona':'ike';
    const p=plan();
    tell(name(k),g?p.fold?'“Oona came by for her bell. Now she’s bringing her whole shift. I think somebody has to tell her how big this bicycle is.”':
      '“I asked Oona. She said, what time are you calling morning?”':
      p.fold?'“Ike wants to stop at every window. I asked Clem whether that included the top one.”':
      '“Ike used to give me the seat up front. He’s getting that one tonight. I’ve already told Gage.”',
      [find(other),next(g?'oven':'stairs'),['Who else is coming?',directory,'people']]);
  }
  function directory(){
    const rows=Object.keys(cast).map(k=>{
      const a=find(k),title=a?.[3]||(a?'The front step':({oona:'Night oven · after 5:15 PM',ike:'Last landing · after 6:40 AM',
        clem:'Last landing · after 6:10 PM',gage:'Home · after 7 AM',campbell:'Home · after 7 AM'})[k]);
      return [name(k),a?.[1]||go(({oona:'oven',ike:'stairs',clem:'stairs'})[k]||k),'person-'+k,title];
    });
    tell('The names on the spokes','On the way up someone signed every little strip of paper. On the way down half the letters blew off.',[...rows,rideLink()]);
  }
  function basket(){
    seen();
    const pick=key=>{
      write({bundle:key});
      tell('The width of a lap',key==='bread'?'A loaf fits perfectly in the basket. Oona has put a warm one in already.':
        'Gage turns on the lamp. For a moment the whole front of the bicycle disappears in its own shadow.',
        [['How’s the wheel?',()=>wheel(),'truing'],rideLink()]);
    };
    tell('A second passenger','Gage has two wire baskets and one rack on the front of the bicycle. A loaf would have to travel upright beside a lamp.',[
      ['A place for the bread',()=>pick('bread'),'bread'],['A place for the lamp',()=>pick('light'),'light']]);
  }
  function keyStory(){
    const q=seen(),s=read(),p=plan();
    function pick(key){
      write({key,keyDay:q.n});event('spokes-key','Gage found a use for the other key.');
      tell('The other key',key==='share'?'Gage gives the key to Oona with half an hour’s instructions. At the first lull she takes his hand and puts the key to the oven in it.':
        'Gage pockets it. The first time you go looking for him after lunch he’s halfway down the cutting with a spare wheel around each elbow.',[next('shed'),rideLink()]);
    }
    tell('Two keys for one door',s.key&&q.n>s.keyDay?
      p.key==='share'?'There’s a ring of fresh keys on the peg. Gage is outside attempting to find out who made them.':'The hook is empty. A chalk sign says “Afternoons on the road, wave me down.”':
      p.key==='share'?'You’ve been away. Oona’s let herself in with the second key. There are bread rolls in the spare parts drawer.':
      '“If I give Oona a key she’ll have this place open all afternoon. I thought I might go out and fix things where they broke.”',[
      ['Ask Oona if she wants it',()=>pick('share'),'share'],['Try closing at noon',()=>pick('carry'),'carry'],next('oven')]);
  }
  function shade(){
    const q=seen(),s=read(),p=plan();
    const pick=dark=>{
      write({dark,darkDay:q.n});
      tell('The top window',dark==='shade'?'Campbell patches the hole. “There. Clem can look at us without lighting up like a Christmas tree.”':
        'You cut a second hole, this one level with the empty chair beside Clem’s window. A slip of light lands on the armrest.',[next('stairs'),rideLink()]);
    };
    tell('The top window',s.dark&&q.n>s.darkDay?
      p.dark==='shade'?'You can see the moon in the dark square. Two hands emerge on the sill.':'Somebody has left a paper crown on the chair. Its shadow goes all the way to the ceiling.':
      p.dark?'There’s a bit of tape across the window. In Campbell’s handwriting, “Ask before taking off.”':
      '“They’ll all be able to see Clem if we point it up there. Not sure that’s what she was asking.”',[
      ['Leave the window dark',()=>pick('shade'),'shade'],['Light the empty chair',()=>pick('chair'),'chair'],find('clem'),next('stairs')]);
  }

  const stories={
    oona:[
      '“What do you mean is there any bread left? You’re early. Yesterday’s gone and tomorrow’s in that bowl.”',
      '“There’s a heel of bread for you under that cloth. Miss supper twice and I start putting your name on things.”',
      '“Somebody asked if I’d be making that one again. I said yes. Help me remember which one it was.”',
      '“I bought an alarm clock last week. Thought it would be nice to have it go off at five in the morning so I could turn it off and go to bed.”'
    ],
    ike:[
      '“I like a window you can open all the way. My hat is the only one who’s ever disagreed.”',
      '“I was looking for a book about trains. The fellow at the counter put me in touch with a fellow who had a train. Now I’m looking for a book about brakes.”',
      '“I’ve taken out the front seat and put it on the landing. If you know anybody with a spare ticket machine, I’m in business.”',
      '“Do you mind if I sit this trip out? I’ve never seen us go by.”'
    ],
    clem:[
      '“Do you hear the bicycle? No? That’s my part.”',
      '“I turned the ringer off so I could get some work done. Now I know every wheel on the street. The one with the funny click is three minutes early.”',
      '“Listen. Two taps on the ceiling. Next time go upstairs and see how much trouble you have to go to to make it that quiet.”',
      '“I drew the back of your head on that window. You’ve got to turn around before you can see it.”'
    ]
  };
  function nextTime(k){
    const dest={oona:['oven',1290,'Oona at 9:30 PM'],ike:['stairs',480,'Ike at 8 AM'],clem:['glass',520,'Clem at 8:40 AM']}[k];
    function arrive(){
      const t=FarmDay.time();
      {if(!FarmDay.waitUntil((day(t)+Number(t.minutes>=dest[1]))*1440+dest[1]))return;}go(dest[0])();
      FarmGame.walkTo({kind:'person',id:'past:neighbor-'+k});
    }
    return find(k)||['Catch '+dest[2],arrive,'find','Preview the next visit'];
  }
  function thread(){
    const s=read(),b=s.bell||0;
    return b>=4?['The new bicycle bell',bell,'bell']:
      b===0?['A bell in a paper sack',bell,'bell']:nextTime(['','ike','clem','oona'][b]);
  }
  function meet(person){
    const k=person.neighborKey;
    if(hosts.includes(k))return speak(k);
    const q=seen(),s=read(),p=plan(),history=s.guest?.[k]||[],count=history.filter(n=>n<q.n).length;
    if(!history.includes(q.n))write({guest:{...s.guest,[k]:[...history,q.n].slice(-30)}});
    const b=s.bell||0,pass=k==='ike'&&b===1||k==='clem'&&b===2||k==='oona'&&b===3;
    const previous=s.runs?.[0];
    const line=q.open?({oona:'“I’m along for the ride. Can we stop when the oven starts whistling?”',ike:'“Tell them not to pull the cord until we get round the corner.”',
      clem:'“I’ll give you a head start. I know a shorter way upstairs.”'})[k]:
      previous&&previous.day===q.n-1?({oona:'“See that loaf with the bicycle on it? I made it before I took my coat off.”',
        ike:'“My strip of paper got caught in the wheel. When I got home it was rolled all the way back up again.”',
        clem:previous.shown[2]==='quiet'?'“Did you hear me clapping? It was just my fingertips. I didn’t want to start anything.”':
          '“I liked the way the chair moved, very slowly, after you went round the corner.”'})[k]:
      k==='oona'&&count&&p.key==='share'&&person.neighbor==='shed'?'“If a tire’s been in this room for more than a week I put it to work. Rolls the dough out beautifully.”':
      stories[k][count%4];
    tell(name(k),line,[pass&&['Show the paper sack',()=>parcel(k),'parcel'],
      k==='oona'?['Stay for the first loaf',loaves,'stay']:k==='ike'?['Look at the last ticket',route,'stay']:
        ['Try two taps',quiet,'stay'],
      !pass&&thread(),rideLink(),window.FarmBackroad?.offer?.(k),['Who else is coming?',directory,'people']]);
  }
  function bell(){
    const s=read();
    seen();
    if(s.bell===4)return tell('The bell',s.felt?
      'A soft tick inside the handle. The first time it sounds, Gage looks behind him for the other bicycle.':
      'Pull the cord and a little red flag goes up. You can see it from the end of the block. The bell itself is busy holding the flag down.',[rideLink(),next('shed')]);
    if(s.bell)return tell('The paper sack',[
      '', 'A screw drops into your palm. There’s a little rectangle stamped into it. “ASK IKE AT THE LAST STOP.”',
      'Ike’s old ticket reads “Upstairs. Ask Clem for the quietest thing she has.”',
      'On the back someone has drawn a loaf of bread. “Return before breakfast.”'
    ][s.bell],[thread(),next('oven')]);
    tell('A bell in a paper sack','Someone left a bicycle bell at the oven. It has a little brass thumb and a number where the price ought to be.',[
      ['Turn it over',()=>{write({bell:1});bell();},'turn']]);
  }
  function parcel(k){
    if(k==='ike'){
      write({bell:2});
      return tell('A good fare',['Ike punches the rectangle with a blue ticket punch. For a moment the bell makes a terrible noise.',
        '“Right. Can’t be arriving at this time of morning making that sort of racket. Here’s your transfer.”'],[thread()]);
    }
    if(k==='clem'){
      const pick=felt=>{
        write({bell:3,felt});
        tell('A different kind of bell',felt?'Clem unpicks the inside of a piano key and wraps it round the clapper. You can feel it ring in your thumb.':
          'Clem pins the littlest flag you’ve ever seen to the inside of the bell. “If it’s dark, put a bit of tinfoil on the corner.”',[thread()]);
      };
      return tell('The quietest thing',['Clem opens a record case. Inside are two dozen little pieces of felt, sorted by thickness, and an old parade flag.'],[
        ['A key’s worth of felt',()=>pick(true),'felt'],['The corner of the flag',()=>pick(false),'flag']]);
    }
    write({bell:4});event('spokes-bell','Three people invented a bell that doesn’t wake the baker.');
    tell('Oona tries it',['Oona holds one finger up. “Wait.” She takes the little bag of screws into the room behind the oven.',
      '“Do it again.” You do it again. There’s no answer. After a while you hear someone snoring.'],[rideLink(),next('shed')]);
  }
  function loaves(){
    seen();
    const s=read(),n=day(),again=s.loaf?.day===n;
    const root=panel('A test loaf',art('Three loaves cut with different signs before they go into the oven.',64)+
      text(again?'One loaf is already wrapped. The mark on the end tells Oona who it’s for.':'Oona sets three little knives on the bench. “Tell me who’s coming by after midnight.”'),[
        ...['A wheel for Gage','A moon for Campbell','A row of windows for the whole street'].map((title,i)=>[title,()=>{
          write({loaf:{day:n,cut:i}});loaves();
        },'knife-'+i]),next('cutting'),rideLink()]);
    draw(root,(a,n)=>A().loaves(a,again?s.loaf.cut:-1,n),185);
  }
  function route(){
    const s=read(),q=seen();
    tell('The last stop',s.route&&q.n>s.route?
      'This time the ticket has two holes. Ike leans over the railing. “That’s how they know you’re on your way back.”':
      'A number four and a little crescent moon. “I kept it because it was a street I knew. They went and built another house at the end of it.”',[
      ['Use the ticket',()=>{write({route:q.n});go('cutting')();},'punch'],rideLink(),thread()]);
  }
  function quiet(){
    const s=read(),q=seen();
    tell('Two taps',s.quiet!=null&&q.n>s.quiet?
      'Two taps on the sill. From the other side of the street someone taps twice in reply. You can keep this up for a surprisingly long time.':
      'Clem shows you where to put your fingers. It’s a little place where the paint has gone shiny.',[
      ['Tap twice',()=>{write({quiet:q.n});tell('A reply','One tap. A pause. Then two together. Someone down there has both hands full.',[next('cutting'),rideLink()]);},'tap'],thread()]);
  }
  function wheel(){
    const s=read(),q=seen(),worked=s.trueDay!=null,tension=(s.wheel||[0,-1,1,0,0,1,-1,0]).slice();
    const root=panel('A wheel in the stand',art('Eight numbered spokes. Each end should just touch the white ring.',105)+
      group('spokes',4)+group('adjust')+note+
      fine('Set each spoke to 0, then spin.'),[
      ['Spin the wheel',spin,'spin'],FarmPage.group('Explore nearby',[['The other key',keyStory,'key'],rideLink(),finish])]);
    const a=brush(root);
    let sel=Math.max(0,tension.findIndex(v=>v!==0)),moving=0;
    const spokes=buttons(root,'spokes',tension.map((v,i)=>['',()=>{sel=i;render();},'spoke-'+i]));
    buttons(root,'adjust',[['Tighten −1',()=>change(-1),'tight'],['Loosen +1',()=>change(1),'loose']]);
    function render(msg=''){
      cancelAnimationFrame(moving);
      for(const [i,b] of [...spokes.children].entries()){
        b.textContent=(i+1)+' · '+(tension[i]>0?'+':'')+tension[i];
        b.setAttribute('aria-label','Spoke '+b.textContent);
        b.setAttribute('aria-pressed',String(sel===i));
      }
      const remain=tension.filter(v=>v).length;
      label(root).textContent=msg||(remain?'Spoke '+(sel+1)+' · '+remain+' left':'All lined up! Give it a spin.');
      root.querySelector('[data-choice=spin]').classList.toggle('sr-ready',!remain);
      A().wheel(a,tension,sel,0);
    }
    function change(d){
      tension[sel]=Math.max(-2,Math.min(2,tension[sel]+d));write({wheel:tension.slice()});
      if(tension[sel]===0&&tension.some(Boolean))sel=tension.findIndex(Boolean);
      render();
    }
    function spin(){
      cancelAnimationFrame(moving);
      const begin=performance.now();
      function tick(now){
        if(!root.isConnected||!modal.open)return;
        const f=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(now-begin)/930);
        A().wheel(a,tension,sel,(1-(1-f)**2)*Math.PI*4);
        if(f<1){moving=requestAnimationFrame(tick);return;}
        if(tension.some(Boolean)){
          sel=tension.findIndex(Boolean);render('There. Number '+(sel+1)+' needs '+(tension[sel]>0?'tightening.':'loosening.'));return;
        }
        write({trueDay:q.n});event('spokes-wheel','Gage stopped turning the bicycle wheel to make sure it was really going round.');
        tell('Round and round',worked?'Gage comes in with two mugs. You each take a turn keeping the wheel going while the other one drinks.':
          '“Hang on. It’s stopped.” Gage reaches for it. The wheel is still going round.',[
          ['Try the wire baskets',basket,'bundle'],rideLink(),next('glass')]);
      }
      tick(begin);
    }
    render();
  }
  const prints=['The runaway hat','A rabbit on the moon','A bird in a coat'];
  function cut(){
    seen();
    const s=read(),d=s.panes||{x:-2,y:1,i:plan().color};
    const root=panel('Two pieces of blue',art('The same silhouette on two pieces of glass. Slide one until the registration marks coincide.',95)+
      group('slide',4)+group('picture')+note+
      fine('Use the arrows to line up the crosses.'),[
      ['Trace the picture',print,'print'],FarmPage.group('Explore nearby',[['The dark window',shade,'shade'],rideLink(),finish])]);
    const a=brush(root);
    function change(x,y){
      d.x=Math.max(-4,Math.min(4,d.x+x));d.y=Math.max(-3,Math.min(3,d.y+y));write({panes:{...d}});paint();
    }
    function paint(){
      A().mask(a,d);
      root.querySelector('[data-choice=print]').classList.toggle('sr-ready',!d.x&&!d.y);
      label(root).textContent=prints[d.i]+' · '+(!d.x&&!d.y?'Ready to trace!':'Move '+[
        d.x?Math.abs(d.x)+(d.x>0?' left':' right'):'',d.y?Math.abs(d.y)+(d.y>0?' up':' down'):''].filter(Boolean).join(' and ')+'.');
    }
    function print(){
      if(d.x||d.y){label(root).textContent='Still two at the edges. Slide '+(d.x?d.x>0?'left.':'right.':d.y>0?'up.':'down.');return;}
      write({color:d.i,mask:day(),panes:{...d}});
      event('spokes-cut','Campbell lifted the paper. The light came through in one piece.');
      tell(prints[d.i],['Campbell props it up against the wheel. A hat goes all the way round the room.',
        'A rabbit comes up in the moon. One of its ears is the shape of the end of your thumb.',
        '“I had to make the coat bigger. Otherwise it wouldn’t have been able to fly.”'][d.i],[
        rideLink(),['The dark window',shade,'shade'],next('shed')]);
    }
    buttons(root,'slide',[['←',()=>change(-1,0),'left'],['↑',()=>change(0,-1),'up'],['↓',()=>change(0,1),'down'],['→',()=>change(1,0),'right']]);
    buttons(root,'picture',[['Other picture',()=>{d.i=(d.i+1)%3;change(0,0);},'other'],['Start over',()=>{d.x=-2;d.y=1;change(0,0);},'reset']]);paint();
  }
  function invite(){
    const q=seen(),s=read(),p=plan(),missed=q.last&&s.runs?.[0]?.day!==q.last;
    const title=q.open?'Half past seven':'The light in the spokes';
    const hasPhotos=missed||s.runs?.length;
    const startRide=q.open?['Pick a passenger',passenger,'ride']:
      ['Ride at '+hour,()=>{
        if(!FarmDay.waitUntil(q.night*1440+start))return;
        open(room('cutting'));passenger();
      },'night','Skip ahead to '+date(q.night)];
    const root=panel(title,art('A bicycle invitation cut from a piece of light blue paper.',70)+
      sheet(date(q.night)+' · '+hour+' · through the cutting',q.open?'“I told them you were coming. Try not to put your foot through the picture.”':
      '“We fixed a lamp to a bicycle. When it goes by, the pictures move on their own. Bring someone who doesn’t mind sitting backwards.”')+
      (missed?fine('There’s a picture from '+date(q.last)+' tucked in the envelope.'):'')+
      (s.promise&&!q.open?fine('An extra seat for '+s.promise+'.'):''),
      [s.progress&&['Continue with '+s.progress.person,()=>{
         if(!(q.open&&s.progress.day===q.n)&&!FarmDay.waitUntil(s.progress.day*1440+start))return;
         open(room('cutting'));ride(s.progress);
       },'resume',q.open&&s.progress.day===q.n?stops[s.progress.stage]:'Return to '+date(s.progress.day)+' · '+hour],
       startRide,FarmPage.group('Before the ride',[
         !q.open&&['Save a seat',passenger,'save'],next('shed'),next('glass'),['Who invited whom?',directory,'people']]),
       hasPhotos&&photo(),!(hasPhotos&&s.progress)&&finish]);
    draw(root,(a,n)=>A().ticket(a,p,false,n),210);
  }
  const family=['Luna','Mei','Ramya','Mark','Susie'];
  function passenger(){
    const q=seen(),s=read(),seats=FarmYears.future()?['Luna','Campbell','Gage']:family.concat('Campbell','Gage');
    const who=s.promise&&seats.includes(s.promise)?s.promise:null;
    const lines={
      Luna:FarmYears.future()?'I know where we’re going. Put me in front.':'I’m sitting where I can see it twice.',
      Mei:'I want to see what everybody else is looking at.',Ramya:'How fast do we have to go for it to work?',
      Mark:'I’ll bring the little guitar.',Susie:'I think we can get a picnic in there, too.',
      Gage:'I suppose I can take a night off from steering.',Campbell:'I’ve seen it on paper. What’s it like on a wall?'
    };
    const choose=k=>{
      write({promise:k});
      if(!q.open)return invite();
      ride({day:q.n,person:k,stage:0,step:0,shown:[],image:plan().color,carry:plan().bundle||'bread',
        trued:read().trueDay!=null,dark:plan().dark||'shade',ring:plan().ring,felt:s.felt,week:plan().week});
    };
    const root=panel(q.open?'Who’s riding with you?':'Save a seat',
      text(q.open?'Someone has put a cushion on the luggage rack.':'Write a name on the back of the ticket.')+
      group('seats'),[finish]);
    buttons(root,'seats',[who,...seats.filter(k=>k!==who)].filter(Boolean).map(k=>
      [k+(who===k?' · reserved':''),()=>choose(k),'seat-'+k,'“'+lines[k]+'”']));
  }
  const stops=['The night oven','The last stop','The empty chair'];
  const windowAt=r=>[3,6,8][r.stage]+(r.week%2?-1:0);
  function ride(r){
    const goal=windowAt(r),last=r.stage===2;
    write({progress:r});
    const root=panel(stops[r.stage],art('Street at night. The headlamp can line up with a window as the bicycle goes by.',111)+
      note+group('ride',3)+fine(last?'Light the empty chair or cover the lamp for Clem.':
        'Ride to the white mark. Turn on the lamp to show your picture.'),[
        ['Turn on the lamp',()=>fire(false),'fire'],last&&['Shield it with a hand',()=>fire(true),'shield'],
        ['Go by again',()=>{r.step=0;ride(r);},'again'],['Park here for now',()=>closeModal(),'park']
      ]);
    const a=brush(root);
    let motion;
    function render(from=r.step){
      const diff=goal-r.step;
      root.querySelector('[data-choice=fire]').classList.toggle('sr-ready',!diff);
      label(root).textContent=(diff?Math.abs(diff)+' step'+(Math.abs(diff)===1?'':'s')+(diff>0?' ahead':' behind'):last?'Lamp or shadow?':'Turn on the lamp!')+
        ' · '+r.person+(r.ring&&r.step===goal?(r.felt?' taps twice.':' waves the little flag.'):'');
      cancelAnimationFrame(motion);
      const start=performance.now();
      function tick(now){
        if(!root.isConnected||!modal.open)return;
        const f=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(1,(now-start)/330);
        A().ride(a,r,goal,from+(r.step-from)*f,false,0);
        if(f<1&&from!==r.step)motion=requestAnimationFrame(tick);
      }
      tick(start);
    }
    function move(n){
      const prev=r.step;r.step=Math.min(10,Math.max(0,r.step+n));write({progress:r});render(prev);
    }
    function fire(shield){
      const diff=Math.abs(goal-r.step),exact=diff===0||r.trued&&diff===1||r.carry==='light'&&diff===1;
      const how=shield?'quiet':exact?'lit':'wall';
      if(how==='wall'&&r.step===0){
        label(root).textContent='Just your own handlebars. Roll a little closer.';return;
      }
      r.shown[r.stage]=how;
      const line=how==='wall'?[
        'A shadow runs along the bricks. Somebody on the other side of the wall laughs anyway.',
        'You catch the tail end of the ticket. The rest of the picture goes over the parapet.',
        'The shadow lands on the railing. All those little pieces of light go on down the stairs.'][r.stage]:
        how==='quiet'?'Two fingertips on a dark window. You tap twice on the handlebars.':
        [r.carry==='bread'?'Oona holds up the loaf. A little picture runs all the way down the crust.':
          'Oona puts a sheet of flour paper in the window. For a moment you can see it from both sides.',
          'Ike has put a row of old seats on the landing. Every head turns at once as you go by.',
          r.dark==='shade'?'The picture runs across the chair. In the dark behind it two hands come together.':
          'There’s a crown on the chair. Its shadow crosses the moving picture and settles on the wrong head.'][r.stage];
      const scene=panel(stops[r.stage],art('Light on an upstairs window as a bicycle passes.',111)+text(line),[
        [last?'At the very end of the street':'On to the next window',()=>{
          if(last)return arrive(r);
          ride({...r,step:0,stage:r.stage+1});
        },'next'],['Ride by again',()=>ride({...r,step:0}),'retry'],finish]);
      draw(scene,(a,n)=>A().ride(a,r,goal,r.step,how,n),135);
    }
    buttons(root,'ride',[['Back −1',()=>move(-1),'back'],['Coast +1',()=>move(1),'coast'],['Pedal +2',()=>move(2),'pedal']]);render();
  }
  function arrive(r){
    const s=read(),runs=[r,...(s.runs||[]).filter(n=>n.day!==r.day)].slice(0,12);
    write({runs,progress:null,promise:null});
    event('spokes-ride','For three windows we were the moving picture.');
    const line={
      Luna:FarmYears.future()?'“That was the whole way? Do it again.” She turns the bicycle around herself.':
        'Luna draws the wheel in the air with a finger. “It was following us. Then we were following it.”',
      Mei:'Mei kept her eyes on the windows on the other side. “They had a picture over there too. It was us.”',
      Ramya:'“We’ve got the speed all wrong.” Ramya gives the wheel one slow turn. A little shadow sits down on a step.',
      Mark:'Mark puts the guitar back in its case. “I liked that one note at the end.” It was a loose spoke.',
      Susie:'Susie’s laid the picnic out on the steps. Nobody goes inside until the last of the ants has had a little something too.',
      Gage:'Gage climbs down from the back. “I didn’t have the slightest idea it did that.”',
      Campbell:'“Can you hold the bicycle for a minute?” Campbell stands in front of the lamp. There’s a face in the empty window now.'
    };
    const root=panel('The fourth window',art('One last lit house at the end of a very quiet street.',111)+
      text('The bicycle is leaning against a wall. The front wheel takes a very long time to stop turning.')+text(line[r.person])+
      (runs.length>=2?text('Across the way a second bicycle comes out. Oona is on it. She has brought chairs.'):''),
      [photo(),['Climb the fire stairs',go('stairs'),'stairs'],['Walk back with Gage',()=>sit('gage'),'gage'],
        ['Sit with Campbell',()=>sit('campbell'),'campbell'],finish]);
    draw(root,(a,n)=>A().ride(a,r,windowAt(r),r.step,'home',n),165);
  }
  function album(i=0){
    const s=read(),q=marks();
    const rows=(s.runs||[]).slice();
    if(q.last&&!rows.some(a=>a.day===q.last)){
      rows.unshift({absent:true,day:q.last,stage:1,step:6,image:plan().color,week:0,person:'Ike',shown:['lit','lit','quiet']});
    }
    if(!rows.length)return invite();
    const r=rows[i%rows.length];
    const root=panel('Yesterday’s windows',art('A strip of three little paper windows from a previous night.',82)+
      fine(date(r.day)+' · '+(r.absent?'In your letterbox':r.person+' rode with you'))+
      text(r.absent?'Campbell went past your house twice. In the picture there is an empty seat piled with warm bread.':
        r.shown.includes('quiet')?'Two tiny dents in the paper where someone tapped from behind.':
        r.shown.includes('wall')?'The best picture of the night missed the window entirely.':'Three little pictures. Gage has carefully numbered them in the wrong order.'),
      [rows.length>1&&['An earlier strip',()=>album((i+1)%rows.length),'older'],rideLink(),['At the light table',cut,'picture'],finish]);
    A().album(brush(root),r);
  }
  function use(target){
    seen();
    const fn={lamp:invite,gate:invite,stand:wheel,peg:keyStory,carrier:basket,towel:()=>sit('gage'),tin:bell,
      mask:cut,expose:cut,black:shade,tape:()=>sit('campbell'),portraits:album,
      bell,loaves,tray:loaves,book:directory,paper:()=>invitedBy('gage'),
      route,glasshouse:shade,case:quiet,bag:()=>invitedBy('campbell'),rail:album};
    return fn[target.id]?.();
  }
  function summary(){
    const s=read(),q=marks(s);
    return {next:q.night,visits:s.knocks?.length||0,trips:s.runs?.length||0,known:q.met,
      bell:s.bell===4,seat:s.promise||null,guest:s.runs?.[0]?.person||null};
  }
  FarmLife.register({'ride-invite':invite,'ride-knock':()=>{if(!knock())invite();},'ride-people':directory,
    'ride-shed':wheel,'ride-glass':cut,'ride-album':album});
  return {has,make,locals,meet,use,at,knock,option,miss,rideLink,summary,gifted,giftLink};
})();
