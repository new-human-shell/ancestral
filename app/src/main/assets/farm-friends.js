/* A fictional inbox on the game laptop. No Ancestral contacts, device
   messages or relay calls are involved. The time gap is in the dates. */
'use strict';
window.FarmFriends=(()=>{
  const friends=[
    ['breezy','Breezy','Dec 12','I had to tell you first. I’m a mom!','I love you. You’re the best thing ever.'],
    ['avery','Avery','Nov 26','I still have that picture of us in the grocery cart.','I love you, you’re the best thing ever.'],
    ['jing','Jing','Nov 3','You remembered the exact day.','I love you. You’re the best thing ever.'],
    ['eran','Eran','Oct 1','I’m keeping this note forever.','I love you. You’re the best thing ever.'],
    ['bagel','Bagel','Sep 22','Just got home. My cheeks still hurt from laughing.','I love you, you’re the best thing ever.'],
    ['kite',FarmPeople.profile('kite').first,'Aug 18','can u send me a pic from where u sit at breakfast? with all the stuff on the table pls','i love u. ur the best thing ever'],
    ['debbie','Debbie','Aug 15','I just read the last page.','I love you, you’re the best thing ever.'],
    ['sakura','Bagel · 月','Aug 4','Did you see 月 on the way back?','Look up. There’s another one.']
  ].map(([id,name,day,first,last])=>({id,name,day:day+', 2026',portrait:id,first,last}));
  const old=[
    ['Cal','Nov 24','Hey. Are you okay?'],
    ['Sasha','Nov 13','Can you just send a thumbs up when you see this?'],
    ['Nick','Nov 9','You’ve been posting a lot lately. How are you doing?'],
    ['Elena','Nov 2','We’re worried about you. Call when you can.'],
    ['Tom','Oct 29','Haven’t seen you around. Everything all right?'],
    ['Maggie','Oct 26','I’m going to the store. Can I bring you anything?'],
    ['Lee','Oct 17','Was that last post meant to be public?'],
    ['Sam','Oct 8','Hey, it’s late. You still up?'],
    ['Rachel','Oct 3','We’re really worried about you.'],
    ['Paul','Sep 30','You posted more this week than in the last five years. You good?'],
    ['Annie','Sep 22','You don’t have to explain anything. Just checking in.'],
    ['Chris','Sep 10','I read the whole thing. Are you okay?'],
    ['Nina','Sep 1','I’m over by your place if you want to go for a walk.'],
    ['Will','Aug 29','I kept refreshing and there was another one every time.'],
    ['Mel','Aug 21','I know we haven’t talked in a while. Everything okay?'],
    ['Daniel','Aug 16','You’ve been posting a lot recently.'],
    ['Jo','Aug 6','Hey. How have you been?']
  ].map(([name,day,last],i)=>({id:'old-'+i,name,day:day+', 2017',last,portrait:['lake','flower','sunset','mountain'][i%4]}));
  const contacts=[...friends,...old];
  const blocked=new Set(['debbie','eran','bagel']);
  // Each group arrives together, on Kite’s own calendar. A gap is a recall.
  const letters=[
    ['just submitted structural. its 3 here','the bridge is fine haha the group is falling apart',
     'can u take a pic of what everybody is doing rn? i mean from ur chair so i can see it the way u see it',
     'i kinda wanna sit there and do the rest of my degree at ur table'],
    ['btw how much maths is in coding?? we have to use arcgis this semester and i spent like 4 hrs trying to get this stupid river to go where it belongs',
     'then i zoomed all the way out and found ur house :)','well the street','i have a whole map due in the morning and i just kept looking at the street'],
    ['my prof just asked if i wanna stay for a phd in structural fire. dad is so happy bc there would be funding and everything. i got an a+ on that paper and now im scared i did too well lol. when i was doing it i was imagining where all the energy goes every second as the building gets hotter, i could almost see it moving. thats what i wanna study. he wants me to do the same test on 60 more beams',
     'can u be nearly finished w an engineering degree and still wanna start over in physics','i wish i could walk into the kitchen and ask u this'],
    ['midterm break is 9 days if i miss one lab','i checked the flights','', 'i think i cant come. sorry','can we leave that week empty for a bit tho','i really really wanna come'],
    ['the guy in my design group gave himself the job of telling us what our jobs are','thats all he does 😭','anyway i finished my part on the bus',
     'tell me one of the weird things u thought about today pls. even if its only half a thought. i miss that so much'],
    ['do u think the dog knows when im coming home','i opened that pic of us on the grass in the middle of soil mechanics and for a second i could actually feel the heat on my arm',
     'i wanna be there so bad','i have two more exams and i cant read a single line rn'],
    ['i was supposed to record my bit for the structures presentation. i did 11 takes and in the last one i just started talking to u instead lol',
     '', 'i was gonna send it','i think i just wanted to hear somebody moving around in the other room while i studied'],
    ['everyone is ordering the graduation gown. how did these four yrs go so fast?? i keep thinking if i change my major now how much money my family spent getting me here',
     'do u ever get homesick for a day that didnt happen yet','like u working on ur laptop and me doing my stupid calculations next to u and nobody has to go anywhere']
  ];
  // Scrollback belongs to the fictional laptop, independent of the reply
  // queue. Opening an old attachment never delivers a message to anyone.
  const early={
    debbie:[
      ['Aug 5','You left a bus stop in the margin of chapter four.','Do you mind if I put somebody at it?'],
      ['Aug 6','It’s a snail.','Yes I know it’s raining. He’s on his way to see the moon.'],
      ['Aug 10','Your bus goes straight past him. I’ve been sitting here for seven minutes.','I know he’s very small but there has to be some way for him to ring the bell.'],
      ['Aug 11','OH.','You ran a second piece of string along the floor.'],
      ['Aug 14','I did the windows. You’ll have to turn a few pages to see what I did with the light in the last one.','I’m putting our copy here. I keep forgetting which folder it’s in.']
    ],
    sakura:[
      ['Aug 1','What made me laugh was you making a whole timetable for learning Japanese.','How many hours were you going to spend on making the timetable?'],
      ['Aug 3','Try just one word on the way home.','I drew what I could see out the window. Well. The important parts.']
    ],
    avery:[
      ['Oct 15','We went to buy a mixing bowl and came out of that store with a pie.','The pie came in a perfectly good bowl. I still count that as a win.'],
      ['Nov 25','Somebody sent me a picture of a normal trip to the grocery store. Both people walking.']
    ],
    breezy:[
      ['Oct 9','Can you do me a favor and say “rural juror” out loud?','Okay now sing it.','It’s going in the song. I’ve decided.'],
      ['Nov 20','You know what rhymes with orange if you’re singing quietly enough?','Anything.']
    ],
    jing:[
      ['Sep 9','The bakery put a candle in my bag. I only bought a loaf of bread.'],
      ['Oct 31','I kept it.','We should have a birthday for something that doesn’t usually get one. I vote for the little table we fixed.']
    ],
    bagel:[
      ['Sep 11','We got a second napkin so I could draw the route back to the car.','Do you know where the first napkin is?','In the car.']
    ],
    eran:[
      ['Sep 29','I have a whole drawer full of bookmarks.','What I actually use is the receipt for the sandwich I ate on page 85.','This one’s going to live on page 86.']
    ]
  };
  const words=[
    ['川','kawa','river','The three lines run downhill together.'],
    ['本','hon','book','The little crossbar near the bottom is my favorite part.'],
    ['月','tsuki','moon','You can practice this one on the way home tonight.']
  ];
  function wordIn(message){
    const tokens=message.toLowerCase().split(/[^a-z]+/);
    return words.findIndex(([sign,sound,noun])=>message.includes(sign)||tokens.includes(sound)||tokens.includes(noun));
  }
  function sakuraPicture(canvas){
    const {rect:r,ellipse:e}=FarmArt.brush(canvas.getContext('2d'));
    r(0,0,24,24,'#3d477d');r(0,10,24,14,'#966e99');r(0,16,24,8,'#f5a783');
    e(17,7,4,4,'#fff4cb');e(15,6,3,3,'#3d477d');
    for(const [x,y] of [[2,3],[10,6],[19,2],[14,13]])r(x,y,1,1,'#ffe9ca');
    for(let i=0;i<24;i++){
      r(i,15+Math.round(Math.sin(i*.33)*2),1,2,'#423352');
      r(i,19,1,5,'#2e617d');
    }
    for(const x of [3,7,19]){r(x,9,1,10,'#3d2c47');e(x,10,4,2,'#ef8b9c');e(x-1,9,3,2,'#ffbec0');}
    for(const y of [19,21,23])r(13+y%3,y,4,1,'#ffe5bc');
  }

  // Five illustrated spreads. The rain lifts when the moon comes out.
  const stops=['The washhouse','The bridge','The library','The puddle','End of the line'];
  const riders=[
    ['Duck','My stop has water running under it.','Duck folds her ticket into a boat. It beats her to the other side.'],
    ['Rabbit','I’ve got a book due back before midnight.','Rabbit stands on his book to reach the return slot. This takes some thought.'],
    ['Snail','I’ll know it when I see two moons.','The little string along the floor goes tight. Ding!']
  ];
  function illustration(canvas,stop,departed,n){
    const {rect:r,ellipse:e,poly:f}=FarmArt.brush(canvas.getContext('2d'));
    const ink='#25213b',gold='#f9bf5a',pale='#fff1ad',berry='#b43c50',stone='#635675';
    const wet=stop<3,frame=Math.floor(n/3);
    for(const [j,c] of ['#29284f','#41437b','#5b5b95','#996d96','#ee9b82'].entries())r(0,j*9,144,10,c);
    for(let j=0;j<27;j++)r((j*49)%144,(j*j*43)%24,1,1,j%3?'#9694bf':pale);
    if(!wet){
      e(110,16,12,12,'#ffe58822');e(110,16,8,8,pale);
      r(105,13,2,3,'#ffdb8c');r(111,19,3,1,'#ffdb8c');
    }
    for(let i=0;i<15;i++){
      const x=i*10,y=25+i*i*19%13;
      r(x,y,11,23,stone);r(x+1,y+2,8,20,ink);
      for(let j=0;j<5;j++)r(x+2+j%2*4,y+4+Math.floor(j/2)*5,2,2,(j+i)%3?stone:gold);
    }
    r(0,48,144,24,ink);r(0,51,144,2,'#8d718a');
    for(let i=0;i<12;i++)r(12*i,64,8,1,stone);
    function building(x,w,y){
      r(x,y,w,52-y,ink);r(x+2,y+2,w-4,50-y,'#994458');
      r(x-2,y,w+4,3,ink);r(x-1,y,w+2,1,gold);
      for(let i=0;i<3;i++)r(x+7+i*14,y+7,11,12,pale);
    }
    if(stop===0){
      building(84,55,18);
      for(let i=0;i<3;i++){
        const x=96+i*14;
        r(x-6,36,13,15,'#f1c3a2');e(x,43,5,5,ink);e(x,43,4,4,'#557698');
        r(x+Math.sin(n*.5+i)*2,43+Math.cos(n*.5+i)*2,2,2,'#a5ebed');
      }
    }else if(stop===1){
      r(0,35,144,18,'#427297');
      for(let i=0;i<32;i++)r((i*41+n)%148-4,36+(i*19%16),3+i%4,1,i%7?'#74a4bb':gold);
      r(0,44,144,2,ink);r(0,51,144,2,ink);
      for(let x=1;x<144;x+=6)r(x,45,2,7,ink);
      f([[109,41],[118,41],[114,43],[111,43]],pale);f([[113,40],[113,36],[117,40]],pale);
    }else if(stop===2){
      building(82,58,17);
      for(let i=0;i<24;i++){
        const x=86+i*2,h=5+(i*i)%5;
        for(const y of [34,44])r(x,y-h,2,h,[berry,stone,'#3d918f',gold][i%4]);
      }
      r(105,31,13,21,ink);r(107,32,9,18,'#805168');r(107,38,9,2,pale);
      f([[79,17],[111,6],[143,17]],ink);r(100,12,23,3,pale);
    }else if(stop===3){
      e(110,64,31,6,'#484882');e(110,64,7,4,pale);
      for(let i=0;i<3;i++)r(96+(frame+i*3)%8,61+i*3,15,1,'#484882');
    }else{
      building(84,54,24);
      r(87,31,47,20,ink);r(94,33,17,15,'#784a65');r(112,33,17,15,pale);
      r(112,39,17,2,'#683450');r(119,33,2,15,'#683450');
      if(n>=10){r(94,33,17,15,pale);r(94,39,17,2,'#683450');}
      r(101,33,2,15,'#683450');r(94,39,17,2,'#683450');
      for(const x of [96,110]){r(x,46,2,8,ink);r(x,46,10,3,berry);r(x+8,46,2,8,ink);}
    }
    // The bus and the three passengers. Snail has his own bell cord.
    e(42,61,35,3,'#191b31');r(6,33,68,26,ink);r(9,31,60,29,ink);
    r(7,34,66,23,berry);r(9,32,60,3,gold);r(7,50,66,2,gold);
    for(const x of [10,25,40,55]){r(x,36,14,13,ink);r(x+1,37,12,11,stop===4?stone:'#ed9c74');}
    if(departed<=0){
      e(17,43,4,4,pale);r(19,43,5,2,'#e7793a');r(18,42,1,1,ink);
    }
    if(departed<=1){
      e(31,45,4,3,'#fff3cb');r(28,38,2,6,'#fff3cb');r(32,39,2,6,'#fff3cb');r(33,44,1,1,ink);
    }
    if(departed<=2){e(45,45,3,3,'#764466');r(43,47,8,1,pale);r(50,44,1,4,pale);r(51,46,2,1,ink);}
    if(stop!==4){e(61,43,4,5,ink);r(58,39,8,2,'#55577e');r(64,42,2,4,'#ffc490');}
    for(const x of [19,62]){e(x,58,5,5,ink);e(x,58,2,2,'#a4949f');}
    if(stop!==4){r(70,53,3,2,pale);f([[73,53],[91,57],[93,63],[73,55]],'#ffe27c44');}
    if(stop===1&&departed>0){
      const x=86+frame%28;
      e(x,43,4,2,pale);e(x+3,40,2,2,pale);r(x+4,40,1,1,ink);r(x+5,41,2,1,gold);
    }
    if(stop===2&&departed>1){
      e(101,45,4,5,pale);r(98,37,2,6,pale);r(102,35,2,8,pale);r(103,43,1,1,ink);
      r(96,50,10,2,berry);r(97,49,9,1,pale);
    }
    if(wet)for(let i=0;i<48;i++)r((i*41+144-(n%144))%144,(i*17+n*3)%72,1,2,'#acdbeb80');
  }
  const dateLabel=d=>d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
  const replies={
    sakura:['I found another word for your walk. Try 本.','Say it out loud before you look it up. I want to know what you think it means.','I did a terrible drawing of a river for you. Then I wrote 川 and it looked much more like a river.','Do you still sound things out under your breath? I do it in the grocery store.'],
    avery:['Hey you! I was just thinking about you.','Wait, tell me the long version. I have time.','I miss talking like this.','We should get pancakes again. You still go at midnight?'],
    breezy:['Hi! I’m typing this with one thumb and a baby asleep on my other arm.','She learned to clap yesterday. Now she claps every time I sneeze.','How’s your little one doing?','I’m laughing so quietly right now. I just got her down.'],
    jing:['Hi. I wondered if you still checked this.','I remember that too.','I have a little time. What’s up?','I’m here. Go on.']
  };
  function reply(id,body,turn){
    if(!replies[id])return '';
    if(id==='sakura'){
      const w=words[wordIn(body)];
      if(w)return w[0]+' · '+w[1]+' · '+w[2]+'. '+w[3];
      if(/japanese|learn|teach|card/i.test(body))return 'Scroll up a little. I left three cards there for you. No timetable required.';
    }
    if(id==='avery'&&/pie|bowl|cart/i.test(body))return 'Blueberry. I know because it never came out of my shirt.';
    if(id==='breezy'&&/rhyme|song|sing/i.test(body))return 'It’s a lullaby now. She waits for me to mess up that one line and laughs.';
    if(id==='jing'&&Math.random()<.5)return 'Don’t talk to me.';
    if(id==='jing'&&/birthday|candle|table/i.test(body))return 'I measured that leg three times. You folded up a receipt and fixed it in two seconds.';
    if(id==='avery'&&/midnight|booth/i.test(body))return 'You sit facing the door. I need a clear view of the pie case.';
    if(id==='breezy'&&/clap|sneeze/i.test(body))return 'She’s clapping at the pepper grinder now. I think she knows where sneezes come from.';
    if(id==='breezy'&&/\b(baby|kid|daughter|mom|congrats|congratulations)\b/i.test(body))
      return turn%2?'Somehow her socks are in every room but the one she’s in.':'Thank you! She has my nose. I check every morning.';
    if(id==='avery'&&/\b(coffee|pancakes|lunch)\b/i.test(body))return 'Yes! Same booth by the window?';
    return replies[id][turn%replies[id].length];
  }
  const portrait=c=>'<canvas data-portrait="'+c.portrait+'" width="24" height="24" aria-hidden="true"></canvas>';
  function label(c){
    const age=FarmPeople.age(c.id,FarmDay.time());
    return '<strong>'+c.name+'</strong>'+(c.first?'<small>best friend'+(age?' · '+age:'')+'</small>':'');
  }
  function open(profile){
    const key='ancestral.pixel.friends.'+JSON.stringify([profile.id,profile.name]);
    const drafts=new Map();
    let history={studied:[],bus:{rider:0,stop:0,title:''}},selection=null,offset=0;
    try{
      const data=JSON.parse(localStorage.getItem(key));
      if(Array.isArray(data?.studied))history.studied=[0,1,2].filter(i=>data.studied.includes(i));
      if([0,1,2,3].includes(data?.bus?.rider)&&[0,1,2,3].includes(data.bus.stop)){
        history.bus={rider:data.bus.rider,stop:data.bus.stop,title:typeof data.bus.title==='string'?data.bus.title.slice(0,40):''};
      }
      if(Number.isSafeInteger(data?.due))history.due=data.due;
      if(Number.isSafeInteger(data?.letter)&&letters[data.letter])history.letter=data.letter;
      if(Array.isArray(data?.recent))history.recent=data.recent;
      for(const c of friends)if(Array.isArray(data?.[c.id])){
        history[c.id]=data[c.id].filter(m=>m&&typeof m.body==='string'&&typeof m.day==='string'&&typeof m.mine==='boolean').slice(-80);
      }
    }catch{}
    function save(){
      try{localStorage.setItem(key,JSON.stringify(history));return true;}catch{return false;}
    }
    function bump(id){
      history.recent=[id,...(history.recent||[]).filter(x=>x!==id)].slice(0,friends.length);
    }
    // Opening the inbox collects at most one missed delivery. Neither sending
    // nor reading a thread schedules a delivery or selects its contents.
    function checkMail(){
      const now=new Date(),day=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000;
      if(history.due>day)return;
      if(history.due===undefined){
        history.due=day+Math.floor(Math.random()*12);
        if(history.due>day){save();return;}
      }
      const i=history.letter??Math.floor(Math.random()*letters.length);
      const burst=letters[i].map(body=>({body,mine:false,day:dateLabel(now)}));
      history.kite=[...(history.kite||[]),...burst].slice(-80);
      history.letter=(i+1)%letters.length;
      history.due=day+6+Math.floor(Math.random()*15);
      bump('kite');
      offset=0;
      save();
    }
    function mount(root){
      // Travelling to an earlier year cannot deliver a message from a
      // later one or advance the delivery clock in the present.
      const day=FarmPocket.date(),earlier=day<'2026-12-12';
      const stamps=FarmVoid.postmarks().filter(s=>s.date<=day).reverse();
      const kiteButton=()=>'<button type="button" class="fb-stamp" data-kite-card>'+
        (FarmCards.people().some(c=>c.key==='kite')?'View contact':'Add to Contacts')+'</button>';
      function post(){
        const sheets=stamps.map(s=>'<article><time>'+s.date+'</time><strong>'+s.names+'</strong>'+
          '<h3>'+s.title+'</h3><p>'+s.detail+'</p>'+(s.names==='Kite'?kiteButton():'')+'</article>').join('');
        paint('<header>'+(earlier?'':'<button type="button" class="fb-back" aria-label="Back to messages">‹</button>')+
          '<b>Postmarks</b><span>'+day+'</span></header><div class="fb-paper">'+
          (sheets||'<p>Nothing tucked in here yet.</p>')+'</div><footer>Saved pages</footer>');
        const back=root.querySelector('.fb-back');
        if(back)back.onclick=list;
        for(const b of root.querySelectorAll('[data-kite-card]'))b.onclick=FarmCards.kite;
      }
      if(earlier)return post();
      checkMail();
      function paint(html){
        root.innerHTML='<div class="friendbook">'+html+'</div>';
        for(const canvas of root.querySelectorAll('[data-portrait]')){
          if(canvas.dataset.portrait==='sakura')sakuraPicture(canvas);
          else FarmPortraits.draw(canvas,canvas.dataset.portrait);
        }
      }
      function list(){
        selection=null;
        const rank=c=>history.recent?.includes(c.id)?history.recent.indexOf(c.id):friends.length;
        const cards=[...contacts].sort((a,b)=>rank(a)-rank(b)).map(c=>{
          const last=history[c.id]?.at(-1);
          return '<button type="button" data-friend="'+c.id+'">'+portrait(c)+
            '<span>'+label(c)+'<span class="fb-snippet">'+(last?.mine?'You: ':'')+esc(last?.body||c.last)+'</span></span>'+
            '<time>'+esc(last?.day||c.day)+'</time></button>';
        }).join('');
        paint('<header><b>friendbook</b>'+(stamps.length?'<button type="button" class="fb-stamp">Postmarks</button>':'<span>Messages</span>')+'</header>'+
          '<div class="fb-list">'+cards+'</div><footer>Conversation history</footer>');
        const folder=root.querySelector('.fb-stamp');
        if(folder)folder.onclick=post;
        const list=root.querySelector('.fb-list');
        list.scrollTop=offset;
        for(const b of list.children)b.onclick=()=>{
          offset=list.scrollTop;
          thread(contacts.find(c=>c.id===b.dataset.friend));
        };
      }
      let fromHistory=false;
      function fileView(c,title,body){
        paint('<header><button type="button" class="fb-back" aria-label="Back to thread">‹</button>'+
          '<span><strong>'+esc(title)+'</strong><small>'+c.name+'</small></span></header>'+
          '<div class="fb-pages">'+body+'</div><footer role="status">Your copy</footer>');
        root.querySelector('.fb-back').onclick=()=>thread(c,fromHistory,fromHistory);
      }
      function keepFile(){
        if(!save())root.querySelector('footer').textContent='Couldn’t save on this device.';
      }
      function lesson(c,i=0,feedback=''){
        const [sign,sound,noun,hint]=words[i],known=history.studied.includes(i);
        const next=words.findIndex((_,j)=>!history.studied.includes(j));
        fileView(c,'On the way home',
          '<section class="fb-study"><b lang="ja">'+sign+'</b><i>'+sound+'</i>'+
          '<p>'+esc(feedback||(known?noun+' · '+hint:'What does it mean?'))+'</p></section>'+
          '<div class="fb-picks">'+words.map(([, ,label],j)=>'<button type="button" data-guess="'+j+'">'+label+'</button>').join('')+
          '</div><div class="fb-picks">'+words.map(([k,t],j)=>'<button type="button" data-card="'+j+'" aria-pressed="'+(i===j)+'">'+
          (known&&j===next?'Next · '+k:k+' · '+t)+'</button>').join('')+
          '</div><p>'+history.studied.length+' of 3'+(next<0?' · Watch for these words on Debbie’s bus.':'')+'</p>');
        for(const b of root.querySelectorAll('[data-card]'))b.onclick=()=>lesson(c,+b.dataset.card);
        for(const b of root.querySelectorAll('[data-guess]'))b.onclick=()=>{
          if(+b.dataset.guess!==i)return lesson(c,i,'Try again. '+hint);
          if(!known)history.studied.push(i);
          lesson(c,i);keepFile();
        };
      }
      function bus(c,notice='',edit=false){
        const page=history.bus,done=page.rider===3,stop=done?4:page.stop;
        const rider=riders[page.rider];
        let body='<canvas class="fb-bus" width="144" height="72" role="img" aria-label="'+escAttr(stops[stop])+'"></canvas>';
        let caption=stops[stop];
        if(done)caption=page.title||'End of the line';
        else if(history.studied.includes(stop-1)){
          const [sign,sound,noun]=words[stop-1];
          caption+='   /   '+sign+' · '+sound+' · '+noun;
        }
        body+='<b class="fb-stop">'+esc(caption)+'</b>';
        if(notice)body+='<p class="fb-detail" role="status">'+esc(notice)+'</p>';
        if(done){
          body+='<p>The driver turns off the little light over his seat. In the house across the street a second light comes on.</p>'+
            '<p class="fb-detail">Pencil on the back cover, in Debbie’s handwriting.<br>“I put my desk next to yours so you could tell when I was still up.”</p>';
          if(edit||!page.title)body+='<label>Name the last stop<input type="text" autocomplete="off" maxlength="40" value="'+escAttr(page.title)+'"></label>';
          body+='<div class="fb-picks"><button type="button" data-title>'+(edit||!page.title?'Pencil it in':'Rename stop')+'</button><button type="button" data-loop>Ride again</button></div>';
        }else{
          body+='<p>'+rider[0]+'  “'+rider[1]+'”</p>'+
            '<div class="fb-picks"><button type="button" data-bell>Ring for '+rider[0]+'</button><button type="button" data-next>Next stop ›</button></div>';
        }
        fileView(c,'The last bus for small things',body);
        if(!done)root.querySelector('footer').textContent=page.rider+' of 3 home · Bus loops back';
        const pic=root.querySelector('.fb-bus'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
        let tick=still?10:0;
        function run(){
          if(!pic.isConnected)return;
          illustration(pic,stop,page.rider,tick++);
          if(!still&&(stop<4||tick<=10))setTimeout(run,125);
        }
        run();
        function saveStop(){
          if(!edit&&page.title)return bus(c,'',true);
          const name=root.querySelector('.fb-pages input').value.trim();
          if(!name)return root.querySelector('.fb-pages input').focus();
          page.title=name;bus(c);keepFile();
        }
        if(done){
          root.querySelector('[data-title]').onclick=saveStop;
          const field=root.querySelector('input');
          if(field)field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();saveStop();}};
          root.querySelector('[data-loop]').onclick=()=>{page.rider=0;page.stop=0;bus(c);keepFile();};
        }else{
          root.querySelector('[data-next]').onclick=()=>{page.stop=(stop+1)%4;bus(c);keepFile();};
          root.querySelector('[data-bell]').onclick=()=>{
            if(stop!==page.rider+1){
              const wrong=['A whole basket of socks goes round behind the glass. Nobody gets off.',
                'The driver waves to Duck, halfway under the bridge.','The light in the return slot goes out.','The moon quivers. Everybody looks.'];
              return bus(c,wrong[stop]);
            }
            page.rider++;bus(c,rider[2]);keepFile();
          };
        }
      }
      function thread(c,expanded=false,returnToFile=false){
        selection=c;
        const messages=history[c.id]||[];
        let date=c.day;
        let html='';
        if(early[c.id]){
          html+='<button type="button" class="fb-earlier" aria-expanded="'+expanded+'">'+(expanded?'Latest messages':'Earlier messages')+'</button>';
          if(expanded){
            for(const [day,...rows] of early[c.id])html+='<time>'+day+', 2026</time>'+rows.map(line=>'<p>'+esc(line)+'</p>').join('');
            const file=c.id==='debbie'?'The last bus for small things':c.id==='sakura'?'On the way home':'';
            if(file)html+='<button type="button" class="fb-file">'+esc(file)+'<small>'+(c.id==='debbie'?'Picture book · our copy':'Three Japanese words · cards')+'</small></button>';
          }
        }
        html+='<time>'+date+'</time>'+(c.first?'<p>'+esc(c.first)+'</p>':'')+'<p>'+esc(c.last)+'</p>';
        for(const m of messages){
          if(m.day!==date){date=m.day;html+='<time>'+esc(date)+'</time>';}
          if(!m.body&&!m.mine&&c.id==='kite'){html+='<small class="fb-recall">'+esc(c.name)+' recalled a message</small>';continue;}
          html+='<p'+(m.mine?' class="mine"':'')+'>'+esc(m.body)+'</p>';
        }
        const sent=messages.at(-1)?.mine;
        if(sent)html+='<small class="fb-sent">Sent</small>';
        // Surface the two playable attachments beside the latest message.
        // Opening the original letter still brings you back to that letter.
        if(!expanded){
          if(c.id==='debbie')html+='<button type="button" class="fb-play">Ride the bus · Get 3 friends home</button>';
          if(c.id==='sakura')html+='<button type="button" class="fb-play">Play cards · 3 Japanese words</button>';
        }
        paint('<header><button type="button" class="fb-back" aria-label="Back to messages">‹</button>'+
          portrait(c)+'<span>'+label(c)+'</span>'+(c.id==='kite'&&stamps.length?kiteButton():'')+'</header><div class="fb-log" aria-live="polite">'+html+'</div>'+
          (c.first?'<div class="fb-compose"><input type="text" maxlength="400" placeholder="Write a message…" aria-label="Write a message" autocomplete="off"><button type="button" class="fb-send">Reply</button></div>':'')+
          '<footer role="status">'+(c.first?'Conversation history':'Archived conversation')+'</footer>');
        const card=root.querySelector('[data-kite-card]');
        if(card)card.onclick=FarmCards.kite;
        const log=root.querySelector('.fb-log');
        log.scrollTop=expanded?0:log.scrollHeight;
        const earlier=log.querySelector('.fb-earlier'),file=log.querySelector('.fb-file,.fb-play');
        if(returnToFile&&file)log.scrollTop=file.getBoundingClientRect().top-log.getBoundingClientRect().top-40;
        if(earlier)earlier.onclick=()=>thread(c,!expanded);
        if(file)file.onclick=()=>{
          fromHistory=expanded;
          if(c.id==='debbie')return bus(c);
          const next=words.findIndex((_,i)=>!history.studied.includes(i));
          lesson(c,expanded?0:Math.max(0,next));
        };
        root.querySelector('.fb-back').onclick=list;
        if(!c.first)return;
        const field=root.querySelector('input');
        field.value=drafts.get(c.id)||'';
        field.oninput=()=>drafts.set(c.id,field.value);
        function send(){
          const body=field.value.trim(),status=root.querySelector('footer');
          if(blocked.has(c.id)){
            status.className='fb-blocked';
            status.textContent='You cannot respond to this conversation.';
            return;
          }
          if(!body){field.focus();return;}
          const day=dateLabel(new Date());
          const turn=messages.filter(m=>m.mine).length,answer=reply(c.id,body,turn);
          drafts.delete(c.id);
          if(c.id==='sakura'){
            const i=wordIn(body);
            if(i>=0&&!history.studied.includes(i))history.studied.push(i);
          }
          messages.push({body,mine:true,day});
          if(answer)messages.push({body:answer,mine:false,day});
          history[c.id]=messages.slice(-80);
          bump(c.id);
          offset=0;
          const stored=save();
          thread(c);
          if(!stored)root.querySelector('footer').textContent='Couldn’t save on this device.';
        }
        root.querySelector('.fb-send').onclick=send;
        field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();send();}};
      }
      if(selection)thread(selection);else list();
    }
    return mount;
  }
  return {open};
})();
