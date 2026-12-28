/* An evening at table seven. Everything on the laptop and in Howse
   belongs to this save. The visit has no win state and no real alarm. */
'use strict';
window.FarmBooth=(()=>{
  const {get,set,event,open,say,show,actions,fine,text,canvas,animate}=FarmPage;
  const A=FarmBoothArt,C=FarmCallClock;
  const memory=()=>get('seventhTable',{});
  const change=part=>set('seventhTable',{...memory(),...part});
  const current=()=>memory().active;
  const last=()=>memory().album?.[0];
  const keep=part=>{const active={...current(),...part};change({active});return active;};
  const eligible=()=>FarmLife.household&&!FarmLife.visiting&&FarmLife.role==='jason'&&FarmYears.age()===3;
  const today=()=>C.day(FarmDay.time());
  const names=['Chapter one','One word','The torn edge','Another computer','Two copies','A page of your own'];
  const scenes=[
    {
      begin:'If somebody invented all of mathematics, there must have been a morning when nobody had invented any of it.',
      question:'Did they know it was morning?',
      aside:'If your first example is counting things I’m going to ask you how many things there were and you’re going to get mad at me.',
      replies:['Let’s start before morning.','Give them something they want back.'],
      next:['When it was dark again she went around the room touching everything to see if it was still there.',
        'She let the animals out. Now she had to get all of them back.'],
      later:['I thought you were going to say “Let there be light.” I was about to tell you somebody already did that.',
        'I used to count her fingers when she was asleep. I don’t know what I thought had happened to them.'],
      morning:'Mei lets Luna hide a spoon in one of her hands. Luna hides it behind her back instead and announces that both hands are empty.'
    },{
      begin:'She said “again” before the song had finished.',
      question:'Was she asking you to go back to the beginning, or was she telling you the part she liked was about to happen?',
      aside:'I watched her when you played it. She got excited just before the thing. Then she got excited that you were excited.',
      replies:['Play only the beginning.','Let her make the sound.'],
      next:['We stopped the song one note early.','She did the bit with the bell. I was the audience.'],
      later:['So now we have an unfinished song and an angry child. This is science.','She made me sit down. She went out of the room, came back in and did it again.'],
      morning:'Luna asks for the same song. Mei has both hands full, so she makes the sound herself. Luna points to the very top of Mei’s head.'
    },{
      begin:'Two people told the story of what happened by the well. In one telling they gave it a name.',
      question:'What do you do with the other name?',
      aside:'I want to read the one you were about to delete. It might be the only one somebody went to all that trouble to tell us.',
      replies:['Give each name its own page.','Leave the two of them side by side.'],
      next:['Turn the page. We’re going back to the well.','On this side of the fold, it happened the other way.'],
      later:['Are they going to be annoyed they’ve already been there? Good.','Now if you close the book they kiss.'],
      morning:'The book is lying open at the gutter. A dried drop of coffee has left half a circle on each of the facing pages.'
    },{
      begin:'A program is a thing you can tell a machine to do again when you’re no longer there to tell it.',
      question:'Does it have to do the same thing?',
      aside:'If you want her to be able to take the computer apart, can we please make the part where she puts it back together work?',
      replies:['Save a small mistake.','Give her the switch.'],
      next:['The first program drew a square. There was a door in it because I forgot one line.','The second time, she got the box to ask her what to do.'],
      later:['Leave the door.','It took you six hours to get it to ask a question she’s been asking since breakfast.'],
      morning:'On the little laptop, the cursor is still blinking in exactly the same place. There is a new lowercase l next to it.'
    },{
      begin:'The first copy went to the printer. We folded up the other one and put it in a pocket.',
      question:'Whose pocket?',
      aside:'Somebody’s going to pick it up one day and wonder which one we meant to keep.',
      replies:['The person who wrote it.','The person who has to read it.'],
      next:['I was going to change one thing on the way home.','Halfway home she unfolded it and read it out loud.'],
      later:['You were going to change everything on the way home.','Did he like it? No, I meant the fellow sitting next to her on the bus.'],
      morning:'The folded page is on top of a pile of laundry. The corner that stuck out of the pocket is softer than the rest.'
    },{
      begin:'',question:'Can I sit here while you figure out what comes next?',
      aside:'You do a thing with your eyebrows when you think the next sentence is going to be really good.',
      replies:['I want to get this one right.','Tell me when your tea gets cold.'],
      next:['',''],later:['Take your time. Nobody’s reading over your shoulder. I’ve been trying very hard.','It was cold when you got here.'],
      morning:'There’s a little penciled mark in the margin, just where you stopped. It’s long enough to point to any word on the line.'
    }
  ];
  const exit=['Leave it here',()=>closeModal(),'close'];
  const home=['Return to the present',()=>FarmDay.present(),'present'];
  const atPlay=()=>FarmDay.time().preview||FarmYears.future()||FarmGame.inspect().area==='booth-lane';
  const routeHome=()=>atPlay()&&home;
  function panel(title,body,opts,paint,label,delay=105,song='outlet'){
    const html=(song?'<span data-score="'+song+'"></span>':'')+
      (paint?canvas(208,112,label):'')+(Array.isArray(body)?body.filter(Boolean).join(''):body);
    const root=show(title,html,opts,'outlet');
    if(paint)animate(root,(_,n,d)=>paint(FarmPlacesArt.kit(d.canvas),n),
      matchMedia('(prefers-reduced-motion: reduce)').matches?0:delay);
    return root;
  }
  const booth=(mode,rain=true)=>(a,n)=>A.booth(a,n,mode,rain);
  const pages=(j,done=false)=>(a,n)=>A.note(a,n,j,done);
  function next(t=FarmDay.time()){
    for(let d=0;d<=7;d++){
      const day=C.day(t)+d;
      const minute=day*1440+21*60+26;
      if(new Date(day*86400000).getUTCDate()%5===2&&minute>=C.number(t))return minute;
    }
  }
  const when=n=>C.date(n)+' · '+C.display(n);
  function push(s,kind,who,body){
    const log=get('chat',[]),stamp='booth-'+s.serial+'-'+kind;
    if(log.some(row=>row.stamp===stamp))return;
    const d=new Date(s.date*86400000);
    const date=FarmLife.today({year:d.getUTCFullYear(),month:d.getUTCMonth(),day:d.getUTCDate()});
    const at=s.start;
    set('chat',[...log,{date,at,who,body,stamp}].slice(-100));
  }
  function option(){
    if(!eligible())return false;
    const s=current(),l=last();
    const caption=s?'Go back to the booth':l&&today()>l.date&&!l.read?'What we left on the table':'The corner by the outlet';
    return [caption,menu,'booth',s?'IHOP · '+C.date(s.date*1440):'An evening with Ramya'];
  }
  function menu(){
    if(!eligible())return;
    const t=FarmDay.time(),s=current(),l=last(),n=next(t);
    const there=FarmGame.inspect().area==='ihop'&&t.lateLaptop;
    const textHere=s?'Two loops of charging cable. One of the plugs has been tilted up to keep it in contact with the wall.':
      there?'When you get to the booth Ramya is already sliding her bag over to make room.':
      'Some nights, after the house gets quiet, the two of you carry the laptops over to IHOP.';
    panel('The corner by the outlet',[
      text(textHere),s&&fine(C.date(s.date*1440)+' · '+(s.subject||'Table seven')),
      !s&&!there&&fine('Visit in time · '+when(n)+' · The clock can bring you back whenever you like.')
    ],[
      s?['Pick up where we left off',resume,'resume']:['Sit with Ramya',()=>begin(there?C.number(t):n),'meet'],
      l&&['The next morning',()=>morning(l),'morning',l.subject],
      l&&['The receipts',album,'album'],
      FarmGame.inspect().area==='ihop'&&['Order something to eat',()=>FarmOutings.look('ihop',{id:'order'},t),'order'],
      routeHome(),exit
    ],booth(s?'work':'empty',s?.rain),'An empty booth by a wet window, with two mugs of coffee.');
  }
  function visit(s){
    const t=FarmDay.time();
    if(C.day(t)!==s.date||!t.lateLaptop){if(!FarmDay.waitUntil(s.date*1440+s.start))return;}
    if(FarmGame.inspect().area!=='ihop')FarmGame.visitPlace('ihop');
  }
  function begin(n){
    if(!eligible()||current())return;
    const serial=(memory().serial||0)+1;
    const s={serial,date:Math.floor(n/1440),start:n%1440,rain:serial%3!==0,phase:'arrive',stops:[],distance:0};
    change({serial,active:s});visit(s);
    push(s,'hello','ramya','Got the table. Bring the other plug.');
    arrive();
  }
  function resume(){
    if(!eligible())return;
    const s=current();
    if(!s)return menu();
    if(s.phase==='home')return upstairs();
    visit(s);
    const which={arrive,choose,read:readPage,edit,phone:incoming,'late-edit':()=>edit(true),more:()=>moreTime(false),reply,closed:fold,lane:lane};
    (which[s.phase]||arrive)();
  }
  function arrive(){
    const s=current();
    const moods=[
      ['You know the ones who go to a café to write a book? What do you suppose they think we’re doing in here?',
       'The waitress sets down the water without asking which side you want it on.'],
      ['I need you to look at the last line. No, wait. I need you to look at it after I change it.',
       'There’s an enormous cup of tea by her mouse and another one that’s been cold for hours.'],
      ['Before you open that. Can I have the part of your pancake with the face?',
       'The cook sees you and holds a hand up from the other side of the kitchen window.'],
      ['Your leg, please.',
       'There’s about a foot of free bench. Ramya slides her feet under your leg and turns her screen around.']
    ];
    const [line,pic]=moods[(s.serial-1)%moods.length];
    panel('Table seven',[text(pic),say('ramya',line)],[
      ['Get the laptops out',choose,'open'],['Sit for a moment',()=>linger(0),'sit'],['Take the other seat',()=>linger(1),'change'],
      routeHome(),exit
    ],booth('work',s.rain),'Jason and Ramya beside the window with two computers open.');
  }
  function linger(i){
    const s=current();
    const moments=[
      [text('A car goes by. For a moment you can see all the way through the two of you.'),say('ramya','It looks like we’re sitting out there in the rain.')],
      [text('You both get up. You find out neither cord is long enough. You both sit down on the same side.'),say('ramya','This works.')],
      [text('There’s a very long stretch of typing. A little “hm.” You look over. She shakes her head without looking up.')],
      [say('ramya','Boop.'),text('You feel a foot come to rest on the top of your shoe.')],
      [text('Neither of you is looking at the screen. In the window you can see the chef leaning on the same elbow you are.')]
    ];
    panel('Still here',moments[i],[
      ['Stay a little longer',()=>linger((i+1)%moments.length),'stay'],['Show me what you’re working on',choose,'work'],
      ['Listen for the phone',()=>{keep({topic:5,subject:names[5],side:1,body:'',startBody:''});incoming();},'phone'],
      routeHome(),exit
    ],booth(i===1?'over':i===0?'outside':'work',s.rain),'Two people in a lit window.');
  }
  function choose(){
    const s=keep({phase:'choose'});
    const desk=FarmDesk.pagesForBooth();
    const n=(s.serial-1)%5;
    panel('Two screens',[
      say('ramya','I have three things open. I’d like to be able to show you exactly one of them.'),
      text('There’s a receipt under the short leg of the table. There’s another between the computers, covered in notes.')
    ],[
      desk.length&&['Something I was writing',files,'mine',desk.length+' on this laptop'],
      ...Array.from({length:5},(_,i)=>{
        const j=(n+i)%5;
        return [names[j],()=>work(j),'topic'+j,scenes[j].begin];
      }),
      ['An empty page',()=>work(5),'blank'],['No laptops for a minute',()=>linger(1),'sit'],routeHome(),exit
    ],booth('over',s.rain),'Two open laptops and a wide receipt.');
  }
  function files(){
    const files=FarmDesk.pagesForBooth();
    panel('A fresh copy',[text('Pick a page to put between you. You’ll have your original on the laptop in the morning.')],[
      ...files.map(({path,value},i)=>[path,()=>work(5,path,value),'file'+i,value.slice(0,76)]),
      ['The other screen',choose,'topics'],routeHome(),exit
    ]);
  }
  function work(topic,source='',content=''){
    const startBody=source?content:scenes[topic].begin;
    keep({topic,source,subject:source?source.split('/').at(-1):names[topic],startBody,body:startBody,side:0});
    readPage();
  }
  function readPage(){
    const s=keep({phase:'read'}),p=scenes[s.topic];
    panel(s.subject,[
      s.startBody&&'<div class="booth-page">'+esc(s.startBody)+'</div>',
      say('ramya',p.question)
    ],[
      ...p.replies.map((line,side)=>[line,()=>{
        const append=p.next[side];
        keep({side,body:s.startBody+(append?'\n\n'+append:'')});
        edit();
      },'answer'+side]),
      ['Try the other screen',choose,'desk'],routeHome(),exit
    ],pages(s.topic),'Two drafts and a scribble on a receipt.',158);
  }
  function edit(after=false){
    const s=keep({phase:after?'late-edit':'edit'}),topic=scenes[s.topic];
    const root=panel(s.subject,[
      say('ramya',after?topic.later[s.side]:topic.aside),
      '<label class="booth-type">The page between you<textarea maxlength="2400" data-booth-page rows="5"></textarea></label>',
      fine('The receipt stays here if you close the book. The original file stays as it was.'),
      '<div class="booth-phone" role="status" aria-live="polite"></div>',
      '<div class="booth-copy" role="status"></div>'
    ],[
      after?['Let her read it',moreTime,'done']:['Show her the page',incoming,'done'],
      ['Save a copy on the laptop',()=>savePage(root),'save'],
      ['Read it out loud',()=>reading(after),'read'],
      after?['Close the lid',fold,'close-lid']:['Leave it unfinished',incoming,'pause'],routeHome(),exit
    ],null);
    const field=root.querySelector('textarea');
    field.value=s.body;field.scrollTop=field.scrollHeight;
    field.addEventListener('input',()=>{
      if(current()?.serial!==s.serial)return;
      keep({body:field.value});root.querySelector('.booth-copy').textContent='';
    });
    if(s.path)root.querySelector('.booth-copy').textContent='Copy on the laptop · '+s.path;
    if(after)return;
    const notify=()=>{
      if(!root.isConnected||!modal.open||current()?.serial!==s.serial||current()?.phase!=='edit')return;
      if(document.hidden){setTimeout(notify,1000);return;}
      const m=receive();
      FarmScore.chime(4);
      const box=root.querySelector('.booth-phone');
      actions([['Mei · '+m.msg,incoming,'notification','Read in Howse']],box);
    };
    // Let the text arrive in the room without stealing focus from a keyboard.
    setTimeout(notify,s.msg?0:16000);
  }
  function savePage(root){
    const s=current();
    const area=root.querySelector('.booth-copy');
    if(s.path&&s.saved===s.body){area.textContent='Already saved · '+s.path;return;}
    const result=FarmDesk.keepBoothCopy(s.body,s.serial);
    if(result.error){area.textContent=result.error;return;}
    keep({path:result.path,saved:s.body});
    area.textContent='Saved a new copy · '+result.path;
  }
  function reading(after){
    const s=current();
    const textOnPaper=s.body.trim().split(/[.!?\n]+/).filter(Boolean);
    panel('Under her breath',[
      text('Ramya takes the laptop and mouths the words.'),
      textOnPaper.length?'<div class="booth-page">'+esc(textOnPaper.at(-1).slice(-240))+'</div>':'',
      say('ramya',!textOnPaper.length?'You left me out of it entirely. Very diplomatic.':
        s.body===s.startBody?'I don’t know how you do that. You just spent ten minutes changing everything back to the way it was.':
        'There. When I say it I can tell where I want to take a breath. That’s where the comma goes.')
    ],[
      ['Move the comma',()=>edit(after),'edit'],after?['Put it away',fold,'close-lid']:['Leave it in',incoming,'leave'],exit
    ],booth('over',s.rain),'The two people read the same screen.');
  }
  const calls=[
    ['Come to bed.','Both of you.','Solomon is asleep right in the middle. I’m not moving him.'],
    ['Bunny?','She asked me where you were. I said you were writing. She said she’s writing too.','I put it on your pillow. Come home.'],
    ['Can you bring two waters up?','One for Ramya. She’s going to say she has one.','She has one downstairs.'],
    ['Are you still at the pancake place?','Come lie down with me. You can leave the computers downstairs.','Please don’t put the cold side of your leg on me again.']
  ];
  function receive(){
    const s=current();
    if(s.msg)return s;
    const [msg,second,end]=calls[(s.serial-1)%calls.length];
    push(s,'mei','mei',msg);
    return keep({msg,second,end});
  }
  function incoming(){
    receive();
    const s=keep({phase:'phone'});
    push(s,'answer','mei',s.second);
    panel('Howse',[
      say('mei',s.msg),say('mei',s.second),
      say('ramya',s.serial%4===1?'I got one too. Did you get the “both of you” one?':'She typed the same thing to me. I can see it coming in on yours.')
    ],[
      ['“Coming.”',()=>give(0),'coming'],['“One more line.”',()=>give(1),'minute'],
      ['Slide the phone across the table',()=>give(2),'together'],
      ['Look out the window first',()=>give(3),'still'],routeHome(),exit
    ],(a,n)=>A.quiet(a,n),'Mei’s picture glows on a phone between two mugs.');
  }
  function give(i){
    const who=i===2?'ramya':'jason',body=['Coming.','One more line.','I’ll bring him.','We’re still here. We’ll be quiet.'][i];
    const s=keep({answer:i,who,reply:body});
    push(s,'reply',who,body);push(s,'late','mei',s.end);
    reply();
  }
  function reply(){
    const s=keep({phase:'reply'});
    panel('In the little window',[
      say(s.who,s.reply),say('mei',s.end),
      say('ramya',['We said that the last time she asked. Let’s do it while we still mean it.',
        'Whose line?','Look at me. I didn’t say when.',s.rain?'We could stay until the rain stops. Or we could get wet.':'Can we walk home? It’s so clear out.'][s.answer])
    ],[
      s.answer===1&&['Just that line',()=>edit(true),'edit'],
      ['Close the laptops',fold,'fold'],['A little longer',moreTime,'stay'],routeHome(),exit
    ],booth('phone',s.rain),'The phone lights both faces for a moment.');
  }
  function moreTime(advance=true){
    const previous=current();
    const skip=previous.phase==='late-edit'&&!previous.extra;
    const s=keep({phase:'more',extra:(previous.extra||0)+(advance?(skip?2:1):0)});
    const words=[
      [say('ramya',scenes[s.topic].later[s.side]),text('She puts her feet on the bench and reads a little more.')],
      [text('Both cursors blink. For once they’re in time.'),say('ramya','Do you ever think about how many nights we’ve spent doing this?')],
      [text('A waitress walks by with an armful of menus. She lays two of them down without stopping.'),say('ramya','She thinks it’s tomorrow.')],
      [say('ramya','I can’t remember which one of us decided to come down here.'),text('Neither of you ever looks up when the other one starts a sentence.')],
      [text('The plates are gone. There’s a little ring of water where yours was. Ramya traces the ring with one finger.')]
    ];
    panel('A little longer',words[(s.extra-1)%words.length],[
      ['Stay here',moreTime,'stay'],['One line',()=>edit(true),'edit'],['Home',fold,'fold'],routeHome(),exit
    ],booth(s.extra%3?'work':'outside',s.rain),'Light from a passing car sweeps the window.');
  }
  function fold(){
    const s=keep({phase:'closed'});
    const root=panel('The last person out',[
      text('Ramya pulls the cord out of the wall. Under the hum of the restaurant you can hear one of the fans winding down.'),
      say('ramya',s.extra?'I want to read that when we wake up. Leave it where I can find it.':'You don’t have to put it away. We can pick this up in the morning.'),
      '<div class="booth-copy" role="status"></div>'
    ],[
      ['Walk with her',()=>{keep({quiet:false});lane();},'walk'],
      ['Walk home without saying anything',()=>{keep({quiet:true});lane();},'quiet'],
      ['Go straight home',upstairs,'home'],
      s.body.trim()&&['Keep a copy on the laptop',()=>savePage(root),'save',s.path||''],
      ['One more look',()=>edit(true),'edit'],routeHome(),exit
    ],booth('close',s.rain),'Two closed laptops and a folded piece of paper.');
  }
  function lane(){
    const s=keep({phase:'lane'});
    if(!s.stops.length)event('table-seven-street','The road home was longer than I remembered.');
    open('booth-lane');
  }
  const little={
    receipt:['The red sign','The last of the steam has gone from your side of the window. From here you can see the two empty seats.',
      'Look. They’ve already wiped us off.'],
    puddle:['The other window','The upstairs light in the building across the street has fallen into a puddle. A bicycle goes right through it.',
      'Hold on. I want to see if the window comes back.'],
    bus:['Number fourteen','A paper turtle is sitting in the shelter with a wet corner of an old transfer sticking out of its mouth.',
      'You realize we’d have been home by now if we’d taken the bus in the other direction.'],
    shop:['Someone is still up','Through a gap in the blinds you see a hand turn the page of a book and go back to the beginning.',
      'You turn it like that too. Like you’re lifting the corner to see who’s in there.'],
    middle:['The dry half','The rain has reached half of the bench. Ramya wipes a little square of it with the sleeve of her sweater.',
      'Scoot.'],
    tree:['Duck','A low branch catches on the back of your collar. She untangles it very carefully. A bead of water slides all the way down your back.',
      'I’m sorry. I was trying not to laugh until I got it off.'],
    porch:['The kitchen light','A woman in a pale shirt is at the kitchen sink. You raise your hand. For a moment the window gives it back to you.',
      'That’s her. She’s waiting.']
  };
  function use(t){
    const s=current();
    if(!eligible()||s?.phase!=='lane')return FarmDay.present();
    if(t.booth==='home')return upstairs();
    const id=t.booth,entry=little[id];
    if(!entry)return;
    keep({stops:Array.from(new Set([...s.stops,id]))});
    const dry={
      puddle:'Someone has just watered the planter. The kitchen window has fallen into a puddle.',
      bus:'A paper turtle sits in the shelter. An old transfer sticks out of its mouth.',
      middle:'Ramya brushes a little pile of yellow leaves off the seat.',
      tree:'A low branch catches on the back of your collar. She untangles it very carefully. One small leaf falls down your back.'
    };
    const line=!s.rain&&dry[id]||entry[1];
    panel(entry[0],[
      text(line),s.quiet?text('She squeezes your hand.'):say('ramya',entry[2]),
      id==='bus'&&window.FarmRow?.entry?.('debbie')?.piece&&text('There’s a tiny drawing on its back. You recognize the crooked legs.'),
      id==='shop'&&get('bookbindery')&&text('There is still a thread caught in the hinge of the upstairs window.')
    ],[
      id==='middle'&&['Sit close',bench,'sit'],
      id==='receipt'&&['Go back inside',()=>{visit(s);fold();},'back'],
      ['Keep walking',()=>closeModal(),'walk'],['Go in together',upstairs,'home'],routeHome()
    ],id==='receipt'?booth('empty',s.rain):null,'Empty seats and the lights from the street.',139,'crossing');
  }
  function bench(){
    const s=keep({bench:true});
    panel('A little way from home',[
      text('There’s room at the far end of the bench for the two bags, one on top of the other. You sit like that for a long time.'),
      s.quiet?text('Her knee is against yours. It’s warm.'):
        say('ramya','We had all that room at the table and I was trying to think of an excuse to come sit on your side.')
    ],[['Keep walking',()=>closeModal(),'walk'],['Time to go in',upstairs,'home'],routeHome()],null,'',0,'crossing');
  }
  function meet(){
    const s=current();
    if(!eligible()||s?.phase!=='lane')return FarmDay.present();
    const bits=[
      'She turns to see where you’ve got to. Her step matches yours for a little while.',
      'She takes your bag off your shoulder and puts it on her own. You take hers. Somehow nothing has changed.',
      'There’s a stretch of sidewalk where the two of you can’t walk side by side. She reaches back for your hand.'
    ];
    const i=s.crossings||0;
    keep({crossings:i+1});
    panel('Half a step',[
      text(bits[i%3]),s.quiet?null:say('ramya',s.bench?'I like that little bench. I’ve gone by it a hundred times.':
        ['What do you think the two of them are doing?','This one’s heavier. What have you got in here?','Watch that bit. It’s sticking up.'][i%3])
    ],[['Keep walking',()=>closeModal(),'walk'],[s.quiet?'Say something':'Walk quietly',()=>{keep({quiet:!s.quiet});closeModal();},'quiet'],
      ['Go in together',upstairs,'home'],routeHome()],null,'',0,'crossing');
  }
  function upstairs(){
    const s=keep({phase:'home'});
    // The late work shift is over. This is an explicit clock visit and
    // Present still restores the original current day from the doorway.
    const t=FarmDay.time();
    if(C.day(t)!==s.date||t.minutes<1320){if(!FarmDay.waitUntil(s.date*1440+Math.min(1370,s.start+70)))return;}
    FarmGame.goHome();
    panel('The floorboard',[
      text('The front door opens without a sound. The little stretch of floor in front of the stairs makes enough noise for the whole trip.'),
      say('mei',s.serial%4===3?'Did you bring the water?':'Hi.'),
      say('ramya',s.serial%4===3?'I already have one.':'Hi.'),
      text('Mei lifts the corner of the blanket without opening her eyes.')
    ],[['Get in',()=>end(false),'bed'],['Leave a light on over the papers',()=>end(true),'light'],
      ['Return to the present',()=>{end(false,true);},'present']
    ],(a,n)=>A.familiar(a,n,false),'Three pillows, one cat, and just enough room.',203,'arms');
  }
  function end(light,now=false){
    const s=current(),story={...s,light,read:false,shared:false};
    delete story.phase;
    delete story.saved;
    // Slips tucked away for her survive the ordinary stack turning over.
    const album=[story,...(memory().album||[])].filter((t,i)=>i<24||t.shared);
    change({active:null,album});
    event('booth-home','I came home and Mei was holding up one corner of the blanket.');
    if(now)return FarmDay.present();
    panel('When the house is quiet',[
      text(light?'The lamp makes a thin yellow line under the door.':'The last thing that goes out is the little light on the end of the charger.'),
      s.bench&&text('A leaf from the bench has come to bed in the cuff of your pants.'),
      say('mei','Your feet are freezing.'),say('ramya','Those are mine.')
    ],[
      ['The next morning',()=>morning(story),'morning','Visit in time · 8:16 AM'],
      ['Keep the receipt',()=>receipt(story),'paper'],['Stay here',()=>closeModal(),'stay'],home
    ],(a,n)=>A.familiar(a,n,false),'The pillows settle in the lamplight.',204,'arms');
  }
  function amend(s,part){
    const album=(memory().album||[]).map(t=>t.serial===s.serial?{...t,...part}:t);
    change({album});return album.find(t=>t.serial===s.serial);
  }
  function morning(s){
    if(!eligible())return;
    {if(!FarmDay.waitUntil((s.date+1)*1440+496))return;}
    FarmGame.goHome();
    const first=!s.read;
    s=amend(s,{read:true});
    const morning=scenes[s.topic].morning;
    const lastLine=s.body.trim().split('\n').filter(Boolean).at(-1)||'';
    panel('The page in the kitchen',[
      text(morning),s.light&&text('You can’t tell if anyone turned off the lamp. In daylight the bulb looks white either way.'),
      s.stops.includes('shop')&&say('ramya','Did you see the one in the window? I wonder if they finished it.'),
      lastLine&&'<div class="booth-page">'+esc(lastLine.slice(-196))+'</div>',
      say('ramya',!lastLine?'Can I have the receipt? I know what goes there.':
        s.answer===1?'That was your one line?':'Read the last bit to me again. I want to see if I hear it the same way.'),
      first&&s.path&&fine('Your copy · '+s.path)
    ],[
      ['Turn it over',()=>receipt(s),'paper'],
      s.path&&['Open my copy',()=>FarmDesk.open('editor',()=>receipt(s),s.path),'file'],
      ['Another evening',menu,'more'],home,exit
    ],(a,n)=>A.familiar(a,n,true,s.light),'A scribbled page lies between two cups at breakfast.',132,'mornings');
  }
  function album(){
    const older=FarmYears.future();
    if(FarmLife.visiting||!FarmLife.household||!older&&!eligible())return;
    const pile=(memory().album||[]).filter(s=>!older||s.shared);
    panel(older?'In the lining of a bag':'Table seven',[
      text(older?'There’s a slit in the lining. Something slides to the bottom when you pick up the bag.':
        'The corners are turning up. Two consecutive evenings would look exactly alike if you didn’t turn the receipts over.'),
      !pile.length&&fine('No folded receipts here yet.')
    ],[
      ...pile.map(s=>[s.subject,()=>receipt(s),'paper'+s.serial,C.date(s.date*1440)]),
      eligible()&&['Meet at the booth',menu,'booth'],routeHome(),exit
    ],booth('empty'),'Two mugs left on a table beside a window.',150,'edges');
  }
  function receipt(s){
    const older=FarmYears.future();
    if(FarmLife.visiting||!FarmLife.household||older&&!s.shared)return;
    panel(s.subject,[
      fine(when(s.date*1440+s.start)+' · Table seven'),
      text(s.rain?'Rain.':'A very clear night.'),
      s.body?'<div class="booth-page">'+esc(s.body)+'</div>':text('There’s a large blank space in the middle.'),
      s.stops.includes('tree')&&text((s.rain?'A wet mark in the fold. ':'')+'A very small leaf has dried there.'),
      say('mei',s.msg),say(s.who,s.reply),
      older?text('On the bottom, in a different hand, “I made them come home.”'):
        fine('Only the receipts you tuck in the lining appear on Luna’s future phone in this save.')
    ],[
      !older&&[(s.shared?'Take it out of the lining':'Tuck this one in the lining'),()=>receipt(amend(s,{shared:!s.shared})),'share'],
      older&&['What was the house like?',()=>open('growing'),'house'],
      !older&&['Breakfast',()=>morning(s),'morning'],
      ['Other receipts',album,'album'],routeHome(),exit
    ],pages(s.topic,true),'A sheet from an old computer and the receipt it was folded into.',179,'edges');
  }
  const has=id=>id==='booth-lane';
  const tucked=()=>!FarmLife.visiting&&memory().album?.some(t=>t.shared);
  FarmLife.register({'corner-booth':menu,'booth-papers':album});
  return {has,make:FarmBoothLane.make,locals:FarmBoothLane.locals,use,meet,menu,option,eligible,current,tucked};
})();
