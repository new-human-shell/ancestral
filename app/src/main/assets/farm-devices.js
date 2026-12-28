/* The phones on the farm are props with local lives of their own. No calls,
   contacts or messages here reach the real phone, inbox or another player. */
'use strict';
window.FarmDevices=(()=>{
  const {open,get,set,event,say,scene,show,turn,today,text,fine,canvas,animate,portrait}=FarmPage;
  const apps={
    family:['Howse','#2b8364'],journal:['Keepsakes','#ad593f'],map:['Walks','#219794'],photos:['Pictures','#ad5269'],
    memory:['Then','#595187'],notes:['Notes','#b27539'],desk:['LD','#3f5090'],pocket:['Ancestral','#41755a'],
    phone:['Landline','#447557'],album:['Solomon','#bb6555'],music:['Music','#973f66'],research:['Research','#715094'],
    loom:['Wraps','#307f77'],words:['Words','#8a546c'],kitchen:['Kitchen','#a94b49'],news:['Reading','#754975'],
    proofs:['Margins','#336396'],work:['Workshop','#a76337'],thoughts:['Bunny','#805675'],art:['Gallery','#8e4857'],
    people:['People','#b06554'],score:['Music','#b36d23'],lab:['With Lulu','#2d7974'],time:['Years','#644260'],friends:['Company','#497a97'],calendar:['Today','#895837'],shelf:['Books','#576b50']
  };
  const screens={
    jason:['family','photos','calendar','map','notes','journal','memory','shelf','desk','pocket','time','phone','lab','people','score'],
    mei:['family','album','loom','music','research','words','kitchen','photos','notes'],
    ramya:['family','proofs','desk','thoughts','news','work','photos','music','notes']
  };
  const icons={
    family:['..******....','.********...','.**.**.**...','.********...','..**...****.','..*..******.','.....******.','......*****.','.........**.'],
    map:['..*...**..*.','***.****.***','***.****.***','***.*..*.***','**..****..**','***.****.***','***.****.***','.*..****.*..'],
    photos:['....****....','..********..','.***....***.','.**..**..**.','.**.****.**.','.**..**..**.','.***....***.','..********..'],
    pocket:['.....**.....','....****....','...******...','..***..***..','.****..****.','..********..','..***..***..','..***..***..','..***..***..'],
    album:['.**......**.','.***....***.','.**********.','.**.****.**.','.**.****.**.','.****..****.','..***..***..','...******...'],
    phone:['.***........','.***........','.***........','..***.......','...***......','....***..**.','.....******.','.......****.'],
    music:['....*******.', '....**...**.', '....**...**.', '....**...**.', '....**...**.', '..****.****.', '.*****.****.', '..***...**..'],
    time:['..********..','...**..**...','....****....','.....**.....','....****....','...**..**...','..********..'],
    shelf:['.****..****.','.**********.','.****..****.','.****..****.','.****..****.','.****..****.','.****..****.','....****....'],
    thoughts:['..**...**...','..**...**...','..**...**...','..*******...','.*********..','.**.***.**..','.****.****..','..*******...'],
    loom:['.*.*.*.*.*..','***********.','.*.*.*.*.*..','.**********.','.*.*.*.*.*..','***********.','.*.*.*.*.*..','.**********.'],
    heart:['..***..***..','.**********.','.**********.','..********..','...******...','....****....','.....**.....']
  };
  function appIcon(el){
    const id=el.dataset.app,{rect:r,ellipse:e}=FarmArt.brush(el.getContext('2d'));
    const color=apps[id][1];
    r(2,1,14,16,'#172336');r(1,3,16,12,'#172336');r(2,1,14,15,color);r(1,3,16,11,color);
    r(3,1,12,1,'#ffffff66');r(3,15,12,1,'#00000030');
    const pattern=icons[id]||icons[({people:'family',score:'music',lab:'heart',journal:'heart',memory:'time',art:'photos',proofs:'shelf',work:'loom'})[id]];
    if(pattern)pattern.forEach((row,j)=>[...row].forEach((c,i)=>{if(c==='*')r(i+3,j+4,1,1,'#fff3c6');}));
    else if(id==='desk'){r(3,4,12,9,'#1b223e');for(let i=0;i<3;i++){r(5+i,6+i,1,1,'#6de3b0');r(5+i,10-i,1,1,'#6de3b0');}r(9,10,4,1,'#fff');}
    else if(id==='calendar'){e(9,9,6,6,'#fff1b5');r(9,5,1,5,color);r(10,9,3,1,color);}
    else if(id==='kitchen'){r(3,7,10,6,'#fff1b5');r(12,8,3,4,'#fff1b5');r(12,9,2,2,color);r(6,4,1,2,'#fff1b5');r(9,3,1,3,'#fff1b5');}
    else{r(4,3,10,11,'#fff1cb');r(4,3,10,2,'#ffc040');for(let i=0;i<3;i++)r(6,6+i*2,6-i,1,'#9b6250');}
  }
  function home(id=FarmLife.role){
    if(!FarmLife.household)return FarmDay.showClock();
    if(FarmYears.future())return show('Luna’s phone',fine('An imagined visit · 25 years later'),[
      ['The computer I grew up with','old-home','old-home'],['Things I recognize','growing'],['Letters in the house','capsule'],['The camera roll','photos','photos'],
      ['The family album','gallery'],['The kitchen window','afternoon','afternoon'],['An old recording','recording'],['The photograph','elsewhen'],
      ['Marks on the door','years','years'],['Music','score'],['Back to three',()=>open('era',3),'three']]);
    if(!screens[id])id='jason';
    const t=FarmDay.time(),title=FarmLife.names[id]+'’s phone';
    const root=show(title,'<div class="pocket-phone '+id+'"><div class="pocket-status"><span>▰ ▰ ▰</span><span>'+t.label+'</span><span>▰▰▱</span></div>'+
      '<div class="pocket-apps">'+screens[id].map(k=>'<button type="button" data-app="'+k+'"><canvas width="18" height="18" data-app="'+k+'" aria-hidden="true"></canvas>'+apps[k][0]+'</button>').join('')+'</div>'+
      '<div class="pocket-bar"></div></div>'+fine('In-game phone · everything here stays in this world.'),[],'phone');
    for(const c of root.querySelectorAll('canvas'))appIcon(c);
    if(id==='jason'&&window.FarmCircles?.unread?.())root.querySelector('button[data-app=people]').append(' •');
    const shortcuts={people:()=>open('people'),score:()=>open('score'),lab:()=>open('lab'),family:()=>family(id),notes:()=>notes(id),album:cat,music:()=>music(id),research:research,
      news:reading,proofs:margins,thoughts:wallpaper,calendar:calendar,photos:photos,pocket:()=>open('recursive'),
      desk:()=>open('company'),shelf:()=>open('library'),memory:()=>open('elsewhen'),work:()=>open('workshop'),
      kitchen:()=>open('fridge'),loom:()=>open('wraps'),map:map,phone:()=>FarmLife.visiting?FarmDay.showClock():Homestead.phone(),
      journal:journal,words:()=>open('words'),time:()=>open('years')};
    root.querySelectorAll('button[data-app]').forEach(b=>b.onclick=shortcuts[b.dataset.app]);
  }
  function borrow(id){
    if(!FarmLife.household)return FarmDay.showClock();
    if(id===FarmLife.role)return home(id);
    const ok=id==='mei'?'Here, Bunny. Look at the one where his ears go backwards.':'Here you go, Bun. Don’t close the tab with the two translations. I finally got them lined up.';
    show('Can I see your phone?',say(id,ok),[['Take a look',()=>home(id),'accept'],['Maybe later',closeModal]]);
  }
  function back(id){
    return FarmLife.household?['‹ Back to the phone',()=>home(id),'back']:['‹ Farm clock','clock','back'];
  }
  // Saved at household time. A late arrival sees the tail of a conversation
  // that started without them. Watching or closing the thread never rerolls it.
  const regular=[
    [389,'jason','Quiet. Even the compressor in the fridge is asleep.'],
    [393,'mei','Why are you texting this'],
    [406,'mei','Who put one tiny sock in the egg carton?'],
    [480,'ramya','Good morning good morning ☀'],
    [497,'ramya','Did you see the drawing by the door? I thought I was a tree. Apparently I’m the entire park.'],
    [581,'mei','Kitty is sitting in the box for the cat bed.'],
    [595,'ramya','Where’s the bed?'],
    [601,'mei','In his way.'],
    [740,'mei','I am taking a nap.'],
    [744,'mei','Do either of you remember the name of that musical?'],
    [750,'ramya','Excellent nap so far.'],
    [900,'mei','Look under the magnets when you come in.'],
    [935,'ramya','Lulu met me at the door. “WAMYA!” and then a full running hug. 🥹'],
    [1043,'ramya','Can we all be in the same room for a while? I’ll bring my book.'],
    [1180,'mei','Two more. She is negotiating the definition of “episode”.'],
    [1230,'mei','Bunny, come to bed!'],[1240,'ramya','Bunny, come see your goyls!'],
    [1305,'mei','Can you bring water too?'],[1380,'ramya','Volume down two clicks. She’s asleep on my arm.']
  ];
  const threads=[
    [['mei','Where is Luna’s other shoe'],['ramya','Which shoe?'],['mei','The other one']],
    [['ramya','Do you think somebody had to teach the first person to read aloud, or the first person to read quietly?'],['mei','I am reading this out loud.'],['ramya','I know. I can hear you.']],
    [['mei','Can someone put the rice on?'],['ramya','On it.'],['mei','There are two pots of rice now.'],['ramya','Bun this is somehow a distributed systems problem.']],
    [['ramya','I got all three dancers in one picture.'],['mei','Solomon doesn’t count.'],['ramya','He put in the hours.']],
    [['mei','Going to the store.'],['ramya','I’m coming too.'],['mei','I know. You’re driving.']],
    [['ramya','Found our old list of ideas.'],['mei','How many did we finish?'],['ramya','I found three more lists.']],
    [['mei','Is a picture of a duck a duck?'],['ramya','What happened?'],['mei','Lulu says we have ducks in the bathroom and I cannot argue with her.']]
  ];
  function family(id=FarmLife.role){
    if(!FarmLife.household)return FarmDay.showClock();
    const t=FarmDay.time(),key=today(t),minute=t.minutes<389?t.minutes+1440:t.minutes;
    const log=[...regular];
    threads[(t.day+t.month)%threads.length].forEach(([k,s],i)=>log.push([1060+i*2,k,s]));
    if(t.school||!t.weekday)log.splice(0,0,[580,'ramya',t.weekday?'Any word from school about the paint?':'Pancakes? I’m getting shoes.']);
    if(get('wrap'))log.push([579,'mei','Someone made me a wrap. And I know who.']);
    if(get('schoolOpen'))log.push([863,'ramya','Who has the key to the new school? The kids got here first.']);
    if(get('art'))log.push([914,'mei','Another masterpiece for the refrigerator. We need a bigger refrigerator.']);
    for(const m of get('chat',[]))if(m.date===key)log.push([m.at,m.who,m.body]);
    const rows=log.filter(m=>m[0]<=minute).sort((a,b)=>a[0]-b[0]).slice(-28);
    const root=show('Howse',fine('Family group · '+key)+'<div class="life-chat">'+rows.map(([at,k,body])=>
      '<div class="'+(k===id?'out':'in')+'"><b>'+FarmLife.names[k]+' · '+(Math.floor(at/60)%12||12)+':'+String(at%60).padStart(2,'0')+'</b>'+esc(body)+'</div>').join('')+'</div>'+
      '<div class="life-line"><input type="text" aria-label="Family group message" maxlength="280" placeholder="Write to the Howse"><button type="button" class="life-option" data-send>Send</button></div>',
      [['Where is the charger?',()=>send('Where is the charger?')],['Tea?',()=>send('Tea?')],back(id)],'family');
    const field=root.querySelector('input'),box=root.querySelector('.life-chat');box.scrollTop=box.scrollHeight;
    function send(body){
      body=body.trim();if(!body)return;
      const log=get('chat',[]),at=minute;
      const put=(who,value)=>log.push({date:key,at,who,body:value});
      const speaker=['mei','ramya','jason'].find(k=>k!==FarmLife.role&&(k==='mei'?!t.meiSleep:k==='ramya'?!t.ramyaSleep:!t.sleep));
      put(FarmLife.role||'jason',body);
      if(speaker){
        const item=get('objects',{})['charger'];
        put(speaker,/charg|where/i.test(body)?'Try '+(item||'the library chair')+'. I was there a minute ago.':
          /tea|coffee/i.test(body)?'Yes please. I’ll find the cups.':/love|miss/i.test(body)?'Come here. I want to tell you in person.':
          /school|lulu|luna/i.test(body)?'She’s been explaining the rules of her game to the cat. He keeps leaving.':
          /book|words?|writing/i.test(body)?'Read me a bit tonight? I like hearing it before you’ve decided.':
          turn('group',['Wait. Let me get everybody.','Tell me the rest over dinner?','You’re in the next room, Bunny.']));
      }
      set('chat',log.slice(-100));event('chat','A message sent across the kitchen.');family(id);
    }
    root.querySelector('[data-send]').onclick=()=>send(field.value);
    field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();send(field.value);}};
  }
  function notes(id){
    const pages={
      jason:['Make one small thing work before explaining what a world of them might look like.','What if you could get to a person through something they made?','Ask Mark about the bit just before the change.'],
      mei:['Ask Lulu again tomorrow without showing her the answer.','Compare the weave AFTER the first wash.','Find the photo where the cat looks just like the other cat.'],
      ramya:['Why does the second account begin in the middle of the first one?','Try the empty file before breakfast.','Make the first page small enough that somebody actually runs it.']
    };
    const key='memo.'+id,own=id===FarmLife.role;
    const root=show('Notes',pages[id].map(s=>'<div class="life-paper">'+esc(s)+'</div>').join('')+
      (own?'<textarea placeholder="Something to remember…">'+esc(get(key,''))+'</textarea>':''),
      [own&&['Keep on my phone',()=>{set(key,root.querySelector('textarea').value.slice(0,2800));home(id);},'save'],
        id==='jason'&&['Late ideas','ideas'],back(id)]);
  }
  function calendar(){
    const t=FarmDay.time(),jobs=window.FarmDesk?.summary?.();
    const events=['6:30 · Kitchen light','6:45 · Little feet',t.weekday?'8:00 · Preschool':'Morning · Pancakes','3:00 · Back together',t.dayOfWeek===4?'Today · Bins out':t.dayOfWeek===3?'6:00 · Trivia at the barbecue counter':'Thursday · Bins out','8:30 · Pinky promise'];
    if(jobs?.freeMorning)events.splice(2,0,'9:00 · Nothing on the calendar. At last.');
    scene(today(),events,[['Around the year','seasons'],['Try a different time','clock'],back('jason')]);
  }
  function map(){
    show('A walk from here',text('East along Homestead Lane is Main Street. Keep walking past IHOP. Turn at the wooden sign for Briarwood.')+
      fine('Choose a walk to go straight there. The little town runs on your local clock.'),
      [['Briarwood Road','neighborhood','neighborhood','Grandma, the school, a dog whose name you know.'],
       ['An old photograph','elsewhen','elsewhen','Go back to a place, then take the same road home.'],
       ['Grandma’s kitchen','grandma'],['The Russell Dynasty','briarwood'],['Christmas, one day','carolina'],FarmLife.household&&['Back to the house',()=>FarmGame.goHome(),'home'],['Find a nearby person or object','clock'],back('jason')]);
  }
  function journal(){
    const pages=get('journal',[]);
    const notes=rows=>rows.map(({caption,day})=>'<div class="life-paper">'+fine(day)+text(caption)+'</div>').join('');
    show('Things worth keeping',pages.length?notes(pages.slice(0,2))+(pages.length>2?'<details><summary>Earlier pages · '+(pages.length-2)+'</summary>'+notes(pages.slice(2))+'</details>':''):
      text('The first page is still warm from the printer. There’s room here for what happens next.'),
      [['While I was out','traces','traces'],['In our own words','my-words','remember'],['Letters for later','capsule','letters'],['Lulu’s first words','words'],['Family drawings','gallery'],['Keep a copy of this world','save-world','shelf'],back('jason')]);
  }
  function photos(){
    const items=[['A girl in a paper crown','gallery'],['Solomon’s box','solomon','solomon'],['The dog on the swing','oakhurst'],['A house in California','escondido'],
      ['Two breakfasts, eight hours apart','california'],['A little brass bell','trading'],['The picture with a name crossed out','grandma']];
    show('Camera roll',fine('A few photographs have a very long exposure.'),[['Take a picture','camera','take'],['My roll of twelve','roll','roll'],...items]);
  }
  // These are the cat's hiding places, in the order visitors tried them.
  // The order survives in a folded box long after the cat stopped using it.
  function solomon(){
    const older=FarmYears.future(),tucked=get('boxToys',[]);
    const toys=[['The red yarn','a length of red yarn'],['A bit of crinkly paper','a scrap of paper'],['One of Lulu’s socks','a very small sock']];
    const root=show('Solomon’s box',canvas(144,66,older?'A box in the light from the window':'An orange cat waits behind a box')+
      text(older?(tucked.length?'Under the flap I find '+tucked.map(i=>toys[i][1]).join(', then ')+'.':'A little row of tooth marks along the edge. Nobody ever used the bed that came inside it.'):
        tucked.length===3?'The box contains three toys. Solomon gets out and sits on the floor next to it.':tucked.length?'The tail waves once. Something has gone missing under the flap.':'The new cat bed has been empty for a week.'),[
        ...(!older?toys.map(([name],i)=>!tucked.includes(i)&&[name,()=>{
          set('boxToys',[...tucked,i]);event('solomon-toys','Somebody put '+toys[i][1]+' in Solomon’s box.');solomon();
        },'toy'+i]):[]),
        [older?'Play one of Mei’s videos':'Wait for his ears',()=>cat(true),'ears'],
        older&&['Find the person who took the video',()=>scene('In the corner of the picture',
          ['Sometimes I watch these with the sound turned up.','In the kitchen somebody says my name. Mom goes “Shhh.”','She’s trying to get the cat to make a noise.'],[['Play it again',()=>cat(true)],['Close the box',closeModal]]),'behind'],
        ['Leave the box alone',closeModal]]);
    animate(root,({rect:r,ellipse:e},n)=>{
      r(0,0,144,66,'#674654');r(0,0,144,33,'#ad7d6a');
      for(let i=0;i<6;i++)r(0,33+i*6,144,1,'#513749');
      r(13,0,39,29,'#554052');r(16,0,33,26,'#f4c77d');r(31,0,3,26,'#a16f57');r(16,12,33,2,'#a16f57');
      e(78,56,51,5,'#4a3342');r(30,25,81,29,'#955342');r(33,27,75,18,'#513146');
      if(!older&&tucked.length<3){
        const y=27-Math.round(7*Math.max(0,Math.sin(n*.16)));
        for(const x of [51,77])for(let j=0;j<10;j++)r(x+(x===51?0:-j),y+j,1+j,1,'#ea8b48');
        e(64,y+14,19,11,'#e68944');r(55,y+11,3,3,'#392336');r(69,y+11,3,3,'#392336');
      }
      if(!older)for(let i=0;i<28;i++)r(110+i*.6+Math.sin(i*.21+n*.28)*i*.14,43-i,6,4,i>23?'#ffd096':i%8>5?'#af5232':'#de7937');
      tucked.forEach((i,j)=>{const x=40+j*25;
        if(i===0){e(x,41,6,5,'#dc5143');r(x-3,39,5,1,'#ff9872');}
        if(i===1){r(x,35,7,7,'#fff0b4');r(x-2,38,9,3,'#d4a570');}
        if(i===2){r(x,33,6,12,'#8bcdb6');r(x,33,6,2,'#fff1ad');r(x-5,40,8,4,'#8bcdb6');}
      });
      r(30,44,81,12,'#d48b54');r(31,44,79,1,'#f1b975');r(56,46,27,8,'#f9d38d');
      for(let i=0;i<5;i++)r(69+6*i,44,1,2,'#784246');
    },older?0:105);
  }
  function cat(fromBox=false){
    const count=get('cats',302);const root=show('Solomon · '+count,canvas(144,85,'An orange tabby curled up inside the box his bed came in.')+
      text(turn('cat',['Wait for the ears.','Look. He’s never done exactly THAT before.','Bunny, this one is completely different.'])),
      [!FarmYears.future()&&['Take another picture',()=>{set('cats',count+1);event('cat','Mei had 302 pictures of Solomon. Now she has one more.');cat(fromBox);}],
       fromBox?['Back to the box',solomon,'box']:back('mei')]);
    animate(root,({rect:r,ellipse:e},n)=>{
      r(0,0,144,85,'#cc9e6b');for(let i=0;i<7;i++)r(0,i*14,144,1,'#ae774e');
      e(70,69,56,9,'#995c50');r(23,19,94,49,'#824431');r(27,23,86,41,'#592f35');
      const o='#d97436',y=40+Math.round(Math.sin(n*.36)),x=55;
      e(82,y+5,28,19,o);for(let i=0;i<4;i++)r(74+8*i,y-12,4,11,'#a84a2b');
      for(const a of [37,63])for(let i=0;i<16;i++)r(a,y-24+i+(n%22<3?4:0),3+i,1,o);
      e(x,y,26,19,o);e(x,y+8,16,9,'#ffda94');r(x-3,y+4,6,3,'#753536');
      for(const a of [43,63]){r(a,y-2,6,n%21<3?1:5,'#322031');r(a+2,y-2,2,1,'#fff');}
      r(23,55,94,17,'#ba7946');r(24,54,92,3,'#ebae65');r(62,58,19,14,'#ffdf8a');
      e(110,50,5,12,o);e(108+Math.round(4*Math.sin(n/5)),41,6,6,'#fff1af');
    });
  }
  function music(id){
    const melody=id==='mei'?[0,4,7,9,7,4,2,0]:[7,5,2,0,2,4,7,9];
    scene('Headphones',id==='mei'?'“I was humming it and then Luna started singing the wrong ending. Now I can’t remember the right one.”':'“If we turn the commentary on, we can find out why they left that bit in.”',
      [['Play a little tune',()=>sound(melody)],['Luna’s ending',()=>sound([...melody.slice(0,5),11,10,9,2,7])],['Take a melody to Mark','mark'],['Visit the fish tank','fish'],back(id)]);
  }
  let audio;
  function sound(notes){
    try{
      audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();
      const start=audio.currentTime+.02;
      notes.forEach((n,i)=>{if(n==null)return;const osc=audio.createOscillator(),gain=audio.createGain(),t=start+i*.18;
        osc.type='triangle';osc.frequency.value=293.66*2**(n/12);gain.gain.setValueAtTime(.06,t);gain.gain.exponentialRampToValueAtTime(.001,t+.34);
        osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+.35);});
    }catch{toast('This phone is on silent.');}
  }
  function research(){
    const round=get('study',0);
    const hit=round%3===2;
    scene('A study of one',['Mei sets two different bowls on the table. The red one is on the '+(round%2?'right':'left')+'.',
      '“She keeps picking red. Is it the color, or is she just reaching with one hand?”'],
      [['Switch the bowls',()=>{set('study',round+1);scene('One more observation',hit?'Luna reaches past both bowls for the spoon. Mei writes that down too.':'Luna reaches for the '+(round%2?'red bowl.':'bowl on the left.'),
        [['Run another trial',research],['Look at the notes',()=>{event('study','Mei recorded the trial where Luna took the spoon.');scene('Field notes','The smallest participant has eaten part of the protocol. We are keeping that observation.',[back('mei')]);}]]);}],back('mei')]);
  }
  function margins(){
    show('Two bookmarks',say('ramya','One copy says he took two. Now look over here where he takes seven pairs. Shall we try reading them apart?'),[['Open the two accounts','we'],['Her next question',reading],back('ramya')]);
  }
  function reading(){
    scene('Halfway down a page',turn('reading',['A reader has marked three places where the same person appears to be introduced for the first time.','A tiny note beside a compiler listing asks whether anybody ever tried giving it nothing.','Under a paragraph about group size she’s drawn five chairs and two speech bubbles.']),[['Try the compiler','sudo'],['See the dinner table','table'],back('ramya')]);
  }
  function wallpaper(){
    const n=get('bunnywall',0);
    const root=show('Wallpaper',canvas(126,62,'Bunnies in a meadow')+text('“I need an opinion on something extremely important.”'),
      [['More bunnies',()=>{set('bunnywall',(n+1)%7);wallpaper();}],['Keep this one',()=>{set('bunnyCount',n+1);event('bunnies','A meeting of the partners. The wallpaper was approved.');home('ramya');}]]);
    animate(root,({rect:r,ellipse:e},j)=>{
      r(0,0,126,62,'#8bdccc');r(0,32,126,30,'#629552');e(99,14,8,8,'#ffee8d');
      for(let i=0;i<=n;i++){
        const x=10+17*i,y=44+i%3*4-Math.round(8*Math.max(0,Math.sin(j*.25+i)));
        for(const u of [-3,2]){r(x+u,y-12,3,9,'#ffeacc');r(x+u+1,y-12,1,6,'#f8ada9');}
        e(x,y,6,6,'#fff3d2');e(x,y+6,5,4,'#ffeacc');r(x-3,y-1,1,2,'#322238');r(x+3,y-1,1,2,'#322238');r(x,y+1,1,1,'#d36483');
      }
    });
  }
  FarmLife.register({phone:home,song:()=>music('mei'),borrow,family,journal,map,photos,cat,solomon,wallpaper,margins,research,calendar});
  return {home,borrow,family,back,sound,wallpaper,map,journal};
})();
