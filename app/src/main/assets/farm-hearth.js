/* Routines are picked from the local calendar, then played in space. Someone
   entering halfway through the morning finds the same shared activity. */
'use strict';
window.FarmHearth=(()=>{
  const {get,set,event,today,scene,show,say,text,fine,open,turn,canvas,animate,group}=FarmPage;
  const sites={
    kettle:[98,66],sink:[63,69],fridge:[25,66],table:[48,135],other:[82,135],
    library:[312,276],chair:[340,285],couch:[273,314],paper:[252,283],
    blocks:[55,256],train:[83,253],rug:[104,270],door:[177,278],clock:[184,162],window:[239,99],basket:[230,188],
    lamp:[237,80],blanket:[292,111],books:[284,273]
  };
  const plans={
    jason:[
      ['chair','laptop','Ancestral','Come look. I finally got the little me to sit down and work on the game. Now he won’t get up.'],
      ['kettle','tea','Waiting for coffee','I put our houses five minutes apart. You can walk the whole way before this gets cold.'],
      ['table','paper','The book is open to Genesis','I keep thinking about the strangers in the doorway. Who gets up to let them in?'],
      ['rug','book','One more page','Luna wants me to put her in the book. She’s got her finger on the exact spot.'],
      ['window','phone','A smaller screen','I put your window over here so I can tell when you’re home.'],
      ['paper','laptop','Ancestral','You can open my laptop in there. Here, try it.']
    ],
    mei:[
      ['kettle','music','Just a little song','I made up the end because I couldn’t remember it. Then Lulu sang it back. Now whose song is it?','Song from the kitchen','song'],
      ['couch','phone','A remarkably long video','Three minutes. Watch the ears at the end. The entire first two minutes and fifty-nine seconds are important.','Watch with her','cat'],
      ['library','paper','A study of one','If I always put her favorite bowl on her favorite side, what have I learned?','Run the experiment','research'],
      ['table','wrap','The other side of the wrap','This one has a completely different back, Bunny. Turn it over.','Examine the weave','wraps'],
      ['rug','book','In two languages','Lulu translated “I don’t want it” as “Daddy wants it.” The result is the same.','Ask about her words','words'],
      ['sink','tea','Half a cup','There’s a word I only remember when I’m washing this particular cup.','Remember breakfast in California','california'],
      ['books','book','Closed for editing','“The 80s was the Japan of time.” I still think this explains it.','Sit together','couch'],
      ['fridge','paper','An important acquisition','I have bought a magnet to hold up the other magnets.','See the gallery','gallery'],
      ['lamp','tea','Morning light','I woke up with a song stuck in my head. Can you tell which part I invented?','Listen','song'],
      ['blocks','wrap','A smaller passenger','She says Teddy wants to face both forwards and backwards. He would like to see me and everything else.','Try a new wrap','wraps'],
      ['other','paper','The outlier','I took one observation out and the whole model changed. Guess which observation I want to understand.','Look at the notes','research'],
      ['clock','phone','Kitty logic','“Schrödinger’s cat’s owner is definitely dead.”','Ask about Solomon','cat']
    ],
    ramya:[
      ['chair','book','Two beginnings','Bun, I think I found the seam. Why would you introduce somebody twice, ten lines apart?','Compare the pages','margins'],
      ['library','laptop','A very small program','I got it down to a blank file. It still crashes. Come see before I fix it.','Try the empty file','sudo'],
      ['other','laptop','A calendar with a hole in it','If we take this one, we lose the mornings. What were we going to build with the mornings?','Look at the books','company'],
      ['couch','phone','Question for the board','Boop. One of these needs to be our new wallpaper.','Vote on bunnies','wallpaper'],
      ['train','paint','A small commission','Lulu wants a pumpkin with an inside face too. For when the light goes out.','Make a lantern with them','lantern'],
      ['paper','book','Just one more page','You told me you were almost ready. So I started a book. I’m on page eighty.','Read together','library'],
      ['table','paper','A different proof','If you erase the part where you were wrong, the next person has to be wrong all by themselves.','Put the missing stair back','math'],
      ['books','laptop','The disappearing step','I made the installer shorter. Then it occurred to me we could get rid of the installer.','See the projects','projects'],
      ['rug','paint','A grammar of rabbits','Half the characters on this page started out as pictures. Where do you think she’ll put the ears?','Make a sign','writing'],
      ['sink','tea','Two cups','I made tea for whoever got here first. Good timing, Bun Bun.','Take a minute','couch'],
      ['door','book','Reading on the way out','I didn’t know if we were leaving immediately or Jason immediately.','Walk to school','school'],
      ['blanket','phone','The commentary track','The throwaway line was an accident. Imagine getting to watch the whole thing again, but with the people who made it.','Find the little mistakes','commentary']
    ],
    luna:[
      ['blocks','paint','Two hands','爸爸，我可以拿一个吗？我用两个手。','Count the eggs','numbers'],
      ['rug','book','Lulu is reading','It says Daddy. And this one says Daddy. This one says DON’T TOUCH, DADDY.','Read together','words'],
      ['door','phone','A business call','Hello? Yay Yay Yay House? Daddy is here now!','Take the call','toy'],
      ['train','paint','The law','Daddy, stop! You’re going to jail. Can you open the jail for me?','Report for duty','police'],
      ['blocks','book','A little problem','If I put it here then it falls down. I want it to fall UP.','Try it at the workbench','lab'],
      ['rug','paint','A portrait','You stand there. Don’t move. Now move so I can draw that.','Draw with her','draw'],
      ['table','tea','A new color','¡Azul! 蓝色! Can I have that one too?','Learn another word','words'],
      ['door','book','Outside','DADDDYYYY! Come see. Come see. You have to bring your feet.','Follow Lulu to the workbench','lab']
    ]
  };
  const couples=[
    ['mei','The box said “some assembly required.”','ramya','I think that’s what they meant by having a child.','What are you two talking about?','Nothing.','Nothing.'],
    ['ramya','She said she can do it on her own.','mei','She can. She just wants me to be standing right here when she does.','Offer to stand there too','You have to look away.','We’re both looking away very carefully.'],
    ['mei','We can have a rule that everybody has to ask before touching somebody else’s things.','ramya','Is he going to get his charger back?','Ask whose charger it is','What charger?','The motion has failed.'],
    ['ramya','I bought the wrong size.','mei','No, you bought my size.','Offer a solution','We solved it already.','We’re going back for another one.'],
    ['mei','He’s been writing the same sentence since breakfast.','ramya','He’s deleted three words. That’s a good morning.','Read them the sentence','I liked the other one.','It was funnier with the three words.'],
    ['ramya','Should we watch the next one?','mei','We’re supposed to wait for him.','Tell them you’re here','Great. We only have to go back one.','Two.'],
    ['mei','She wanted us to draw the house.','ramya','So we did. And then she asked where everybody was.','What happened?','We turned the page over.','She only wanted the people.']
  ];
  function index(t){return t.day+t.month*3+t.dayOfWeek*2+Math.floor(t.minutes/30);}
  function together(t){
    return !t.bedtime&&!t.breakfast&&!t.nap&&!t.outing&&!t.ihopBreakfast&&
      ((t.minutes>=1080&&t.minutes<1170)||(t.minutes>=840&&t.minutes<900)||index(t)%6===0);
  }
  function company(t,phase){
    if(phase%3===2||t.bedtime||t.breakfast||t.ihopBreakfast||t.outing)return;
    const child=FarmDay.location('luna','rabbit',t)==='rabbit';
    if(child&&((t.minutes>=1020&&t.minutes<1080)||(t.minutes>=1140&&t.minutes<1170)||phase%3===1)){
      return [(Math.floor(t.minutes/30)+phase+t.day)%2?'ramya':'mei','luna'];
    }
    if(together(t))return ['mei','ramya'];
  }
  // At different times on different days the closet is occupied. It's
  // possible to cross the whole room without hearing the end of a sentence.
  function atSafe(t){
    if(!FarmLife.household||FarmLife.role!=='jason'||FarmYears.future())return false;
    const when=[870,870,690,840,630,870,840][t.dayOfWeek];
    return t.minutes>=when&&t.minutes<when+20&&!t.nap&&!t.outing;
  }
  function safe(){
    const times=get('safeSightings',0);
    const encounter=[
      ['Get the other end.','Wait. I can see him in the doorknob.','We were trying to see if the key still works.','It works.'],
      ['What did we write on it last time?','Hi, Bun. Could you turn around and come in again?','Oh look! A safe.','Have you ever seen that before?'],
      ['Does it still fit?','It would if you stopped laughing.','We’re measuring the closet.','With a key.']
    ][times%3];
    set('safeSightings',times+1);
    const root=show('The walk-in closet',canvas(146,72,'Two people turn to look at you. A key disappears into a pocket.')+
      say('mei',encounter[0])+say('ramya',encounter[1])+fine('Only the girls have the key to this.'),[
      ['What’s in there?',()=>{
        event('safe','The conversation in the closet ended the instant I came in.');
        show('The walk-in closet',say('mei',encounter[2])+say('ramya',encounter[3]),
          [['Close the door behind you',closeModal,'bye'],['Ask them in the family group','family']]);
      },'ask'],
      ['Back out slowly',closeModal]]);
    const faces=['mei','ramya'].map(k=>FarmSprites.create(AvatarMaker.namedPreset(k,'Female'),0,null,false));
    animate(root,({rect:r,ellipse:e},n,d)=>{
      d.imageSmoothingEnabled=false;
      r(0,0,146,72,'#795547');r(0,0,146,53,'#594157');
      for(let i=0;i<24;i++){
        const x=i*6,y=33+i%5;r(x+1,8,5,y,['#b64754','#63826b','#a05578','#d89352'][i%4]);
        r(x+1,8,1,y,'#ffffff52');
      }
      r(0,6,146,3,'#ecb458');e(70,61,62,6,'#5c3948');
      r(61,16,41,42,'#2a2643');r(63,18,37,38,'#5d7489');r(67,21,30,33,'#31435a');
      e(81,36,9,9,'#708a99');e(81,36,6,6,'#493e59');r(80,31,2,5,'#f6d788');r(94,33,3,11,'#e19954');
      for(let i=0;i<2;i++)d.drawImage(faces[i].frame(n<7?(i?'left':'right'):'down',0),i?89:23,12,36,48);
      if(n<9){r(59,34+n,8,2,'#fff3ad');e(58,35+n,3,3,'#ffd780');r(65,36+n,2,2,'#efae4d');}
      const w=36-Math.min(23,n*3);
      for(const x of [0,146-w]){r(x,0,w,72,'#513549');r(x+3,0,w-6,72,'#a65f48');}
    },125);
  }
  function catVisit(actors,clock){
    if(!FarmLife.household||FarmYears.future())return;
    const tom=actors.find(a=>a.species==='cat'&&a.person.name?.trim().toLowerCase()==='solomon');
    if(!tom||tom.trip||clock<(tom.visitAt??5))return;
    tom.visitAt=clock+21;
    const busy={laptop:7,paper:6,book:5,paint:4,wrap:3,phone:2,tea:1};
    let best=null,score=0;
    for(const a of actors){
      if(a.trip||a.walking||a.carried||a.task?.secret||!a.task||a.species)continue;
      const rank=busy[a.task.prop];
      if(rank>score){best=a;score=rank;}
    }
    if(!best)return;
    const x=best.x+(best.x<40?10:-9),y=best.y+5;
    tom.task={x,y,prop:'purr',title:'Helping '+FarmLife.names[best.role],visiting:best.role};
    tom.trip={goal:tom.task,task:true,until:clock+16};tom.rest=0;
  }
  function passing(a,player,clock){
    if(!player||a.role==='luna'||a.species||a.trip||a.task?.pair||a.walking||a.bed||FarmLife.role!=='jason'||FarmYears.future())return;
    const x=player.x-a.x,y=player.y-a.y;
    if(player.walking&&Math.abs(x)<=14&&Math.abs(y)<5&&clock>(a.touchAfter||0)){
      a.touchUntil=clock+1.15;a.touchAfter=clock+25;a.gesture=x<0?-1:1;
    }
    if(clock<a.touchUntil){
      a.face=a.gesture<0?'left':'right';
      a.lean=Math.round(a.gesture*Math.sin((a.touchUntil-clock)*2.7)*2);a.tender=true;
    }else if(a.touchUntil){a.face='down';a.touchUntil=0;}
  }
  // Walk beats change independently of the player's dialogue. The two
  // sprites lean towards one another only after both reach the same spot.
  function invite(a,clock,player,t){
    if(!player||!t||FarmLife.role!=='jason'||FarmYears.future()||t.bedtime||a.bed||a.trip||a.task.secret||
       !['mei','ramya'].includes(a.role)||Math.hypot(a.x-player.x,a.y-player.y)>49)return;
    const id=t.day+'-'+t.month+'-'+Math.floor(t.minutes/60);
    if(clock<4||get('callToMe')===id||a.walking)return;
    const ideas=a.task?.pair?[
      ['Can you come sit with us a minute?','Sit with them','couch'],
      ['We’re going shopping. Did you see our list?','Check the fridge','shopping-list'],
      ['Come watch the part where her hand gets into the picture.','See the movie','matinee']
    ]:a.role==='mei'?[
      ['Bunny! I need you to listen to the last three notes.','Listen to Mei’s song','matinee'],
      ['Hold this end of the wrap for me?','Help with the wrap','wraps'],
      ['Bunny, I need another pair of eyes. Watch which hand she uses.','Watch the bowls','research']
    ]:[
      ['Bun, will you try something on my computer?','Look at the empty file','sudo'],
      ['I think the lamp needs one more tooth. Come see.','Help with the pumpkin','lantern'],
      ['I have a question about the translation. Do you have ten minutes?','Read with her','margins']
    ];
    set('callToMe',id);a.invitation=ideas[index(t)%ideas.length];a.called=clock;
    FarmGame.note(FarmLife.names[a.role]+' · '+a.invitation[0],4);
  }
  // A change of clothes for the in-game sprite only. Each drawing gets its
  // own cache key, leaving both the actor's identity and the portrait intact.
  function outfit(person,a,t){
    if(a.role!=='ramya'||!FarmLife.household||FarmYears.future())return;
    const sleep=a.bed||t.minutes<540||t.minutes>=1170;
    const work=t.weekday&&t.minutes>=540&&t.minutes<1020||a.task?.prop==='laptop';
    if(!sleep&&!work)return;
    const clothes=sleep?{shirt:8,shirtColor:'#bd84ad',pants:5,pantsColor:'#a579aa',shoeColor:'#f9d8af'}:
      {shirt:5,shirtColor:'#52547c',pants:6,pantsColor:'#393955',shoeColor:'#503449'};
    return {...person,id:person.id+(sleep?'#ramya-night':'#ramya-work'),appearance:{...person.appearance,...clothes}};
  }
  function wardrobe(evening=FarmDay.time().minutes>=1170||FarmDay.time().minutes<540){
    const root=show('Mei and Ramya’s clothes',canvas(144,81,'Two full rails and two very different outfits')+
      text('One rail for Mei, one for Ramya. Both full.')+
      say('ramya',evening?'These have pockets. One for my phone and one for whichever stuffed animal is having trouble sleeping.':
        'The jacket goes over the pajamas for calls. Then I have to remember to stay sitting down.'),[
      [evening?'The meeting jacket':'The bunny pajamas',()=>wardrobe(!evening),'change'],
      evening?['Make the phone match','wallpaper','match']:['Read the notes for the meeting','company','meeting'],
      ['What’s on the other rail?','wraps','wraps']]);
    const ramya=outfit({id:'wardrobe',appearance:AvatarMaker.namedPreset('ramya','Female')},{role:'ramya'},{minutes:evening?1170:600,weekday:true});
    if(!ramya)return;
    const sprite=FarmSprites.create(ramya.appearance,0,null,false);
    animate(root,({rect:r,ellipse:e,poly:f},n,d)=>{
      r(0,0,144,81,'#6f4444');r(2,1,140,73,'#b6754a');r(4,3,136,63,'#673649');
      r(4,5,136,3,'#fac376');r(4,66,136,3,'#f0a756');
      for(let i=0;i<17;i++){
        const x=4+i*8,y=15+i%3,c=['#ab485f','#c67145','#794269','#747ca7','#85a48a'][i%5];
        r(x+4,7,2,7,'#e2b674');f([[x+4,11],[x+12,y],[x-2,y]],'#f2c77a');
        r(x,y,10,32+4*(i%4),c);r(x,y+1,2,31,'#ffffff30');r(x+6,y+1,1,29,'#39182d43');
      }
      r(43,1,58,72,'#5f3a41');r(46,3,52,68,'#c68965');r(48,5,48,65,evening?'#886990':'#84a5ac');
      f([[49,49],[95,9],[95,19],[49,59]],'#fff8e025');
      e(72,69,19,3,'#58364e80');d.imageSmoothingEnabled=false;
      d.drawImage(sprite.frame(n%54>45?'left':'down',0),48,9,48,64);
      const x=evening?107:11;
      r(x,54,24,11,'#614156');r(x+2,54,20,9,'#a26683');r(x+7,56,10,2,'#fcc878');
    },100);
  }
  function beat(actors,clock,player,t){
    window.FarmDawn?.wake?.(actors,clock,player,t);
    catVisit(actors,clock);
    for(const a of actors){
      if(!a.task)continue;
      a.lean=0;a.tender=false;a.bubble=0;
      if(a.task.secret){
        a.face=player?.x>577?'left':'right';
        a.bubble=player?.x<=577&&a.role==='mei'?1:0;
        continue;
      }
      passing(a,player,clock);invite(a,clock,player,t);
      if(a.invitation&&clock-a.called<5)a.bubble=1;
      if(!a.task.pair||!a.task.left||a.trip||a.carried)continue;
      const b=actors.find(b=>b.role===a.task.other);
      if(!b||b.task?.other!==a.role||b.carried||b.trip||Math.abs(b.x-a.x)>23||Math.abs(b.y-a.y)>6)continue;
      a.face='right';b.face='left';
      const time=(clock+1)%16,n=Math.min(1,Math.max(0,Math.min(time-6,11-time)));
      a.lean=Math.round(n*4);a.bubble=time>2&&time<5?1:time>12&&time<14?2:0;
      a.tender=n>.65;
    }
    for(const a of actors){
      if(a.lean&&a.task?.left){
        const other=actors.find(b=>b.role===a.task.other);other.lean=-a.lean;
      }
    }
  }
  function plan(key,t,phase=0){
    if(!plans[key])return;
    if(key!=='jason'&&atSafe(t)&&key!=='luna'&&phase===0){
      const first=key==='mei';
      return {site:'closet',x:first?636:655,y:first?158:165,secret:true,prop:'key',
        title:'In the closet',line:first?'Would you mind shutting the door?':'From the other side, Bun.',
        label:'What’s in the safe?',action:'safe-secret',pair:true,left:first,other:first?'ramya':'mei'};
    }
    const nocturne=key!=='jason'&&window.FarmNocturne?.plan?.(key,t,phase);
    if(nocturne)return nocturne;
    const rows=plans[key],n=(index(t)+(key==='mei'?2:key==='ramya'?5:0)+phase)%rows.length;
    let choice=rows[n];
    if(key==='luna'&&get('age',3)>3){
      const older={5:['door','paint','I can reach'],8:['rug','book','Class is in session'],15:['library','phone','Working on a song']};
      choice=[...(older[get('age')]||older[15]),'I’m still working on it.','Show me','growing'];
    }
    if(key==='ramya'&&t.minutes<600&&window.FarmDesk?.summary?.().freeMorning)
      choice=['kettle','tea','Nothing at nine','I woke up trying to remember which call we’re late for. And then I remembered. There isn’t one.','Stay here','couch'];
    if(key==='mei'&&get('wrap',false)&&phase===0)choice=['table','wrap','The first wash','Feel the edge now, Bunny. It’s softer. She knows it’s hers even when it’s folded up.','See her weave','wraps'];
    const [station,prop,title,line,label,action]=choice;
    const meeting=company(t,phase),left=key===meeting?.[0],pair=!!meeting&&(left||meeting[1]===key);
    if(pair){
      const child=meeting[1]==='luna';
      const [x,y]=child?[78,266]:index(t)%2?[263,316]:[51,134];
      return {site:child?'rug':'couch',x:x+(left?0:20),y,prop,title,line,label,action,pair,other:meeting[left?1:0],left};
    }
    return {site:station,x:sites[station][0],y:sites[station][1],prop,title,line,label,action,pair:false};
  }
  function position(role,t,zone){
    if(zone==='panera'&&['jason','ramya'].includes(role)){
      const task=role==='jason'?
        {title:'Working on Ancestral',line:'Look. I put us in the booth. Now I have to give the little us something to do.'}:
        {title:'Reading two translations',line:'Look at the word they both left out. What if it was the important one?',label:'Read with her',action:'margins'};
      return {x:66,y:161,face:'down',fixed:true,task:{...task,prop:'laptop'}};
    }
    if(zone!=='rabbit'||t.bedtime||t.breakfast||!plans[role])return null;
    const task=plan(role,t);return {x:task.x,y:task.y,face:'down',task};
  }
  function attach(a,t,clock){
    a.task=a.anchor.task;a.phase=0;a.nextTask=clock+14+a.seat*4;a.rest=0;
    if(a.anchor.fixed)a.nextTask=Infinity;
    a.face=a.task.pair?(a.task.left?'right':'left'):'down';
    if(a.task.secret)a.nextTask=clock+86;
  }
  function routine(a,t,clock){
    if(!a.task||a.trip||a.bed)return false;
    a.walking=false;
    if(a.species||clock<a.nextTask)return true;
    const goal=plan(a.role,t,++a.phase);
    a.task=goal;a.nextTask=clock+28+(a.seat*5+a.phase*3)%16;
    a.trip={goal,task:true,until:clock+21};
    return true;
  }
  function arrive(a){
    a.anchor=a.task;a.rest=0;a.walking=false;
    a.face=a.task.pair?(a.task.left?'right':'left'):'down';
  }
  function item(p,a,clock){
    if(!a.task||a.bed||a.trip)return;
    const wearing=window.FarmOptimal?.wear?.(p,a);
    if(a.walking)return;
    window.FarmNocturne?.gesture?.(p,a,clock);
    const {rect:r,ellipse:e}=p,x=Math.round(a.x),y=Math.round(a.y)-(a.role==='luna'?7:10);
    const ink='#392239',cream='#fff0c1',col='#d15d47';
    const frame=Math.floor(clock*3);
    if(a.task.prop==='purr'){
      if(frame%11<6)for(const i of [0,1])r(x+5+i*3,y-11-(frame+i)%3,1,2,'#ffe9aa');
      return;
    }
    if(a.task.secret&&a.face==='left')return;
    if(a.role==='ramya'&&a.face==='down'&&!a.lean){
      if(a.task.prop==='laptop'){
        for(let j=0;j<4;j++)r(x-3+j,y-2+j,7-2*j,1,'#fff4cb');
        r(x,y+1,1,2,'#db9067');r(x+2,y,2,1,'#eddfc6');
      }else if(a.task.prop==='book'||a.task.prop==='phone'){
        r(x+1,y,4,4,'#bc83a7');r(x+1,y-1,1,2,'#f0bed5');r(x+3,y-1,1,2,'#f0bed5');
      }
    }
    if(a.touchUntil>clock){
      r(x+(a.gesture>0?5:-10),y-4,6,3,'#efae85');
    }
    if(a.bubble){
      const bx=x+(a.bubble===1?5:15),by=y-19;
      r(bx-6,by-4,13,7,ink);r(bx-5,by-5,11,9,ink);r(bx-5,by-3,11,5,cream);r(bx-4,by-4,9,7,cream);
      r(bx+(a.bubble===1?-3:2),by+2,2,2,cream);
      for(let i=0;i<3;i++)r(bx+i*3-3,by-(frame%3===i?1:0),1,1,ink);
    }
    if(a.tender){
      const bx=x+(a.touchUntil>clock?a.gesture*7:10),by=y-18+Math.round(Math.sin(clock*3));
      for(let j=0;j<4;j++)r(bx-4+j,by+j,8-j*2,1,'#d44060');
      r(bx-3,by-1,2,1,'#ed5576');r(bx+1,by-1,2,1,'#ed5576');r(bx-2,by,1,1,'#ffd8ba');
    }
    if(a.lean||wearing)return;
    switch(a.task.prop){
      case 'key':
        e(x+6,y-3,2,2,'#ffcc6f');r(x+6,y-3,7,1,cream);r(x+11,y-3,2,3,'#ffcc6f');break;
      case 'tea':
        r(x-5,y-3,6,5,cream);r(x+1,y-2,2,3,'#f3ba6a');r(x-4,y-3,4,1,'#8d573d');
        r(x-3+(frame%2),y-5-frame%4,1,2,'#fff9de97');break;
      case 'laptop':
        r(x-7,y-5,14,8,ink);r(x-6,y-4,12,6,'#476076');r(x-7,y+3,15,1,'#d9d5bd');r(x-1,y-2,2,2,cream);break;
      case 'phone':
        r(x+2,y-5,5,8,ink);r(x+3,y-4,3,5,'#a7e6fa');r(x+3,y-4+frame%5,3,1,'#447ba9');break;
      case 'music':
        r(x+7,y-10,1,6,cream);e(x+6,y-4,2,1,cream);r(x+8,y-10,2,2,cream);
        if(frame%4>1){r(x+11,y-13,1,4,cream);e(x+10,y-9,1,1,cream);}break;
      case 'wrap':
        for(let i=0;i<6;i++)r(x-8+i*2,y-3+(i%2),3,7,[col,'#84d6c8',cream][i%3]);break;
      case 'paint':
        r(x-6,y-4,11,7,cream);r(x-4,y-2,4,3,col);r(x+2,y-6+frame%2,1,6,'#32838c');break;
      default:
        for(let i=0;i<2;i++){r(x-6+i*6,y-3,6,6,'#994e45');r(x-5+i*6,y-3,5,5,cream);r(x-4+i*6,y-1,3,1,'#9f8495');}
    }
  }
  function familyMoment(k){
    const older=get('age',3)>3;
    const sayings=older?[
      ['If you could put one thing from this room into a book, what would it be?','The sound the stairs make when you come back.','her-book'],
      ['Do you remember how we ended it?','Yeah. I want to try a different ending.','mark']
    ]:k==='mei'?[
      ['再来一次？','You say it and I’ll be the echo.','words'],
      ['You have to let go of my neck so I can put my other arm in my coat.','No. This is how the coat goes.','wraps'],
      ['The yellow part goes in the middle.','This one is a moon. The yellow part goes outside.','draw'],
      ['What does Daddy do after he says goodnight?','He stands at my door and forgets to leave.','capsule']
    ]:[
      ['If I tell you a secret, do you promise to keep it?','Can I keep it in my car?','police'],
      ['Where did you learn that song?','I made it. You were asleep for the part where I made it.','song'],
      ['I’ll be at the table if you need me.','I need you at the floor. Right here.','duet'],
      ['You can put your sock back in your drawer. I’m staying.','Just leave it in the suitcase.','papers']
    ];
    const q=turn('overhear-'+k+(older?'-older':''),sayings);
    const root=show('Halfway through','<span data-score="arms"></span>'+canvas(132,61,'A little time together')+say(k,q[0])+say('luna',q[1]),[
      ['Sit down with them',older&&get('age')===5?'draw':q[2],'sit'],
      ['Take a picture','camera','snap'],['Go on past',closeModal]]);
    hugScene(root,'luna','pair',k);
    event('them-'+k,FarmLife.names[k]+' and Lulu had an entire conversation before they noticed you.');
  }
  function exchange(t){
    const lines=couples[index(t)%couples.length],a=lines[0],b=lines[2];
    show('In the other room',say(a,lines[1])+say(b,lines[3]),[
      [lines[4],()=>{event('pair'+index(t)%couples.length,'Part of a conversation you walked into halfway through.');show('Mei & Ramya',say(a,lines[5])+say(b,lines[6]),[['Stay a while','couch'],['Quietly withdraw',closeModal]]);}],
      ['Leave them to it',closeModal]
    ]);
  }
  function later(key){
    const effects=[
      ['wrap','mei','She keeps rubbing the little bit of fabric you made between her fingers when she’s falling asleep.'],
      ['schoolOpen','ramya','I walked by our school before anybody got there. There were two little bikes out front already.'],
      ['graduate','mei','Somebody told me they learned that trick from one of your students. She did it a different way.'],
      ['firstCopy','ramya','You keep picking it up. You know the print won’t disappear if you put the book down, right?'],
      ['art','mei','She asked if you could take a picture of the picture she drew. That makes two original works.'],
      ['bunnyCount','ramya','Every time I open the laptop I think we might still need one more rabbit.']
    ];
    for(const [flag,who,line] of effects)if(key===who&&get(flag)&&!get('heard.'+flag)){set('heard.'+flag,true);return line;}
    if(key==='luna'&&get('words',[]).length&&get('turn.lulucall',0)%3===1)return 'Daddy! '+get('words').at(-1)+'! I told the bear too.';
  }
  function greeted(a,t){
    const last=get('seen.'+a.role),now=today(t);
    const bye=get('goodbye.'+a.role);
    if(bye&&FarmLife.role==='jason'&&!FarmYears.future()){
      set('goodbye.'+a.role,null);
      if(bye.day===now&&bye.area===FarmGame.inspect().area)return a.role==='mei'?'Bunny, I knew you’d come back. You left your shoes here.':'We could save an enormous amount of time by just staying here and saying goodbye.';
      return a.role==='mei'?'There you are. Sit down. I saved you the other half.':'Boop. I missed you.';
    }
    if(last!==now)set('seen.'+a.role,now);
    if(a.role==='ramya'&&last&&(+new Date(now)-new Date(last))>=2*86400000){
      event('reunion','“WAMYA!” She made it across the hall before the suitcase did.');
      return 'Lulu saw me through the window and yelled “WAMYA!” She was trying to hug me through the glass.';
    }
  }
  function talk(a,t,zone,original,pillow){
    const key=a.role;
    if(!FarmLife.household||!plans[key])return false;
    const child=key==='luna'?window.FarmChildWorld?.hello?.(a,t,zone):null;
    const task=a.task||plan(key,t);
    if(key==='jason'){
      const work=zone==='parents-up'&&!a.bed?{title:'Working on Ancestral',line:'I just put this room in the game. Do you think the little laptop needs a little laptop?'}:task;
      show('Jason',fine(work.title)+say(key,pillow||work.line),[
        ['Let me play Ancestral',()=>FarmDesk.open('little',closeModal),'little'],
        ['Look at the laptop',()=>FarmDesk.open('desktop',closeModal),'laptop'],
        FarmLife.role==='luna'&&!pillow&&['Hug Daddy',()=>affection('jason','hug'),'hug'],
        original&&['Catch up',original,'personal']
      ].filter(Boolean),'talk');return true;
    }
    const own=FarmKeepsakes.learned(key,t,!!pillow);
    const invite=!pillow&&a.invitation;
    const first=own||pillow||child?.line||greeted(a,t)||invite?.[0]||later(key);
    if(invite)a.invitation=null;
    const older=key==='luna'&&get('age',3)>3;
    const visit=older&&get('age')>=8&&({school:'I let the little ones put the pictures in their own order. They came up with a better ending.',panera:'I’ve almost got it. The moon’s supposed to come up just as the cat goes to sleep.',upstairs:'I can hear you all the way down the hall. You can come in.'})[zone];
    const line=first&&(!older||own||child?.line)?first:(older?visit||FarmLulu.grownLine():key==='mei'&&t.breakfast?'The other side of the pancake looks like a rabbit. This side looks like the rabbit after it’s been run over.':task.line);
    const other=a.task?.other,childPair=key==='luna'||other==='luna';
    const pair=a.task?.pair&&!a.trip&&FarmGame.inspect().actors.some(b=>b.role===other&&b.partner===key&&!b.trip&&Math.hypot(b.x-a.x,b.y-a.y)<28);
    const listen=pair&&!task.secret&&['What are you two talking about?',()=>childPair?familyMoment(key==='luna'?other:key):exchange(t),'overhear'];
    // Reply to the person in front of you first. All the other topics belong
    // to this greeting, so looking through them mustn't greet her a second time.
    const join=[older?'What are you working on?':task.label,older?'growing':task.action,'join'];
    const messages=original&&['Read greetings and messages',original,'original'];
    const home=zone==='rabbit'&&!pillow;
    const windowTalk=group('By the window',[
      home&&!task.shimmer&&window.FarmNocturne?.hello?.(key),
      home&&window.FarmDawn?.hello?.(key)
    ]);
    let rows;
    if(key==='luna'){
      set('turn.lulucall',get('turn.lulucall',0)+1);
      const questions=(child?.actions||[]).filter(Boolean);
      const lead=questions.find(r=>r[2]==='dispatch')||listen||join;
      rows=[
        lead,
        group('Follow her lead',[
          group('What are you up to?',[lead!==join&&join,lead!==listen&&listen,...questions.filter(r=>r!==lead)]),
          older&&get('age')>=8&&[get('age')===8?'Read her pictures':'See the theater','her-book','her-book'],
          !older&&['Play together','lab','play'],windowTalk
        ]),
        group('Stay with her',[
          ['Hug',()=>affection(key,'hug'),'hug'],
          !older&&zone==='rabbit'&&['Pick her up',()=>FarmGame.carry(a.id),'carry'],
          group('Listen to her',[['Tell me something','words','words'],messages])
        ])
      ];
    }else{
      const talk=[pillow?'Pillow talk':'Ask what’s on her mind',()=>conversation(key,t,!!pillow),'talk'];
      const hug=[pillow?'Share the blanket':'Give her a hug',()=>affection(key,pillow?'bed':'hug'),'hug'];
      const phone=['Ask to see her phone',()=>open('borrow',key),'borrow'];
      const lead=invite?[invite[1],invite[2],'join-in']:listen||join;
      rows=pillow?[talk,hug,group('Still awake?',[listen,phone,messages])]:[
        lead,
        group('A minute together',[talk,hug,group('Join in',[lead!==listen&&listen,lead!==join&&join,windowTalk])]),
        group('Ask her about…',[
          group('Her day',[
            key==='ramya'&&['Ramya’s laptop',()=>FarmRamyaApp.desk(closeModal),'ramya-laptop','Walkies and Ancestral'],
            ['How’s '+FarmKeepsakes.current(key,t).row[0]+' going?',()=>open('undertaking',key),'project'],
            window.FarmHours?.entry?.(key)
          ]),
          ['Have you seen…?',()=>find(key),'find'],
          group('Her phone',[phone,messages])
        ])
      ];
    }
    show(FarmLife.names[key],fine(pillow?'In the dark':older?'A possible afternoon':task.title)+say(key,line),rows,'talk');
    return true;
  }
  // A reply can change rooms, start a game or open a book. Show what
  // will happen before a player commits to following the conversation.
  function follow(route){
    return ({
      words:'Open Lulu’s dictionary',california:'Go back to California',capsule:'Read or write a letter for later',
      family:'Check the family chat',gallery:'Look through her drawings',years:'Choose a year to visit',
      couch:'Sit together on the couch',math:'Open the math book',desktop:'Try the program on the laptop',
      company:'Look at the company books',school:'Visit the school',library:'Find a book in the library',
      recording:'Listen to Lulu’s tape',matinee:'Watch Little Pumpkin',research:'Try the bowl experiment',
      lantern:'Carve a face in the pumpkin',we:'Read the opening of We','third-window':'Build the window together'
    })[route]||'Follow the thought';
  }
  function conversation(key,t,bed){
    const left=get('unfinished.'+key);
    if(left&&left.day!==today(t)&&!bed){
      set('unfinished.'+key,null);event('morning-answer-'+key,FarmLife.names[key]+' finished last night’s sentence in the kitchen.');
      return show('The rest of the sentence',say(key,'I was halfway through telling you something last night.')+
        text(left.prompt)+say(key,left.answer),[[follow(left.route),left.route,'more'],['How did you sleep?',()=>affection(key,'hug')]]);
    }
    if(bed)return pillowTalk(key,t);
    const q=turn(key+'.day',key==='mei'?[
      ['I think I know when she’s about to invent a word. She looks at my mouth and then at the thing and then back at my mouth.','What did she call it?','She hasn’t said it yet. That’s the bit I’m trying to remember.','words'],
      ['Do you remember driving all that way and then we’d just sit and eat?','Which meal do you remember?','The one when we took the wrong exit. You tried to draw the right one on a napkin. I kept that napkin for years, Bunny.','california'],
      ['When nobody else knows a joke the two of us know, where is the joke?','Tell it to someone.','That’s exactly the problem. Then it’s a different joke.','capsule'],
      ['Suppose “home” is a verb.','Can you conjugate it?','I home. You home. We homed. He was going to home an hour ago but he is still at IHOP.','family'],
      ['She calls the drawings “pictures of us” even when she’s only drawn one person.','Which person?','It depends which way you turn it.','gallery'],
      ['Will the wrap still smell like her when she’s big?','Let’s keep a little piece.','We’ll put it between the pages.','years'],
      ['Bunny, I love yu.','I love yu too.','Good. Now move your elbow.','couch']
    ]:[
      ['I was thinking. What if we let the reader make the mistake before we tell them we made it?','Are we allowed to do that?','Bun. We own the publishing company.','math'],
      ['Sometimes I want to leave the code exactly as it is for ten minutes.','What would we do?','Use it.','desktop'],
      ['Today she asked if I was going away again.','What did you say?','I gave her the suitcase. She put one of her socks in it and told me I’d have to come back now.','capsule'],
      ['The first thing I want when our books pay for both of us is a Tuesday.','What’s on Tuesday?','Absolutely nothing. That’s why I want it.','company'],
      ['Somebody has to be the first person to walk into that school.','What will we teach?','I think we should ask what they brought.','school'],
      ['You know what would make this book easier to understand?','What?','If people could open it and walk around inside it.','library'],
      ['I’ve got the ending now. The two of them finally…','Finally what?','Move over. I have to show you. You’re sitting on the page.','couch']
    ]);
    show('A minute together',say(key,q[0]),[[q[1],()=>{
      event('line-'+key+'-'+q[3],FarmLife.names[key]+' — '+q[2]);
      show('A minute later',say(key,q[2]),[[follow(q[3]),q[3]],['Stay quiet',closeModal]]);
    }],['Sit with her',()=>affection(key,'hug')]]);
  }
  function pillowTalk(key,t){
    const topics=key==='mei'?[
      ['Do you know why I keep watching the last two seconds of that video?','The cat’s ears?','You can hear my mother laughing, just before it cuts. I wish the camera had stayed on.','recording'],
      ['I tried to translate the song today. When the words fit, the notes don’t.','What did you do?','Changed the rhyme in the first verse. Now she can sing it all the way round.','matinee'],
      ['I took one measurement out. Suddenly my model was beautiful.','Which measurement?','The spoon. Without it we’d be perfectly sure of the wrong thing.','research'],
      ['She came in to say goodnight to the pumpkin.','Did it say anything back?','She thinks so. She said I had to stand on the other side to hear it.','lantern'],
      ['When did we stop noticing the road to California getting longer?','I remember the last turn.','I always woke up at that turn. I could tell from the way you put your hand on my knee.','california'],
      ['I like this part of the day.','When it’s quiet?','When you’re both right here and I can tell who’s who by the way you’re breathing.','couch']
    ]:[
      ['I got all the way through the book and I think the person who wrote the first line…','Was a different person?','I think the person who wrote the first line had already read the last one.','we'],
      ['Why did we make the window upside down?','Because that’s where the light went.','No. I mean why did we turn the sheet over, instead of standing on our heads?','third-window'],
      ['What if we printed the first draft next to the last one?','So people could see how we fixed it?','So somebody could tell us where we took the good part out.','library'],
      ['I like it when she asks questions she knows the answer to.','Why?','She just wants us to talk to each other. Why do you think I keep asking you things?','words'],
      ['I have a theory about the disappearing remote.','The small suspect?','I tested it. I left her a second one. Now they’re both gone.','couch'],
      ['We spent the whole day together and I’m still trying to work out when to tell you…','Tell me now.','That I missed you today. I know. Move over.','couch']
    ];
    const page=get('turn.'+key+'.afterdark',0),q=turn(key+'.afterdark',topics);
    const sleepy=(page%3===1||t.minutes>=1335||t.minutes<390);
    const root=show('One more thing',canvas(132,61,'Three faces in a dark room')+say(key,q[0]),[
      [q[1],()=>{
        const answer=sleepy?q[2].split(' ').slice(0,4).join(' ')+'…':q[2];
        if(sleepy){
          set('unfinished.'+key,{prompt:q[0],answer:q[2],day:today(t),route:q[3]});
          event('nod-off-'+key,'The rest of the sentence would have to wait for morning.');
        }else event('pillow-'+key+'-'+page%topics.length,FarmLife.names[key]+' — '+answer);
        const after=show('A minute later',canvas(132,61,'Three heads on the same pillow')+say(key,answer)+
          (sleepy?text('Her hand goes heavy in yours. Ask her in the morning and she might remember the rest.'):''),[
          sleepy?['Let her sleep',closeModal,'sleep']:[follow(q[3]),q[3],'more'],
          group('Follow the thought',[window.FarmNocturne?.pillow?.(key,page,sleepy),
            !sleepy&&['Still awake?',()=>pillowTalk(key,t),'again']]),!sleepy&&['Stay quiet',closeModal]]);
        hugScene(after,key,'bed',null,sleepy?[key]:[]);
      },'answer'],['Sit with her',()=>affection(key,'bed'),'stay']]);
    hugScene(root,key,'bed');
  }
  function affection(key,mode){
    if(mode==='hug'&&(FarmLife.role==='jason'&&key==='luna'||FarmLife.role==='luna'&&key==='jason'))
      return daddyHug(key);
    const adult=FarmLife.role==='jason'&&!FarmYears.future()&&['mei','ramya'].includes(key);
    const goodbye=mode==='bye',bed=mode==='bed';
    const title=bed?'Under the same blanket':goodbye?'One foot out the door':'A little closer';
    const root=show(title,canvas(132,61,'Two people resting together')+
      text(key==='luna'?'She pats your back just as many times as you pat hers.':
        goodbye?key==='mei'?'She catches the edge of your sleeve and pulls you back for a second kiss.':'“You forgot something.” You check both pockets. She points to her cheek.':
        bed?'A cold foot finds the warmest part of the bed. The three of you solve the problem without speaking.':
        key==='mei'?'Mei puts her forehead against yours for a moment.':'“Boop.” She stays there a little longer than the word takes.'),[
        ['A little longer',()=>{root.querySelector('p').textContent=turn('affection',['The fridge kicks on in the other room.','A branch taps twice against the house.','A minute goes by. Nobody asks where it went.']);},'longer'],
        adult&&!bed&&!goodbye&&['Kiss her goodbye',()=>affection(key,'bye'),'goodbye'],
        adult&&bed&&['One last question',()=>pillowTalk(key,FarmDay.time()),'question'],
        goodbye&&['Take a walk','map','walk'],
        ['Let go',closeModal,'leave']]);
    if(goodbye){
      set('goodbye.'+key,{area:FarmGame.inspect().area,day:today()});
      event('bye-'+key,'It took three goodbyes to get as far as the front step.');
    }
    event('hug-'+key,'A quiet moment with '+FarmLife.names[key]+'.');hugScene(root,key,mode);
  }
  function daddyHug(key){
    const age=FarmYears.age(),small=age<13;
    const appearance=(k,sex)=>FarmYears.visual({appearance:AvatarMaker.namedPreset(k,sex)},k).appearance;
    const pose=FarmSprites.familyHug(appearance('jason','Male'),appearance('luna','Female'),age);
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame=0,release,extra=0;
    const root=show('Daddy & Luna',canvas(132,76,small?'Daddy kneels and Luna leans into his arms.':'Daddy and Luna share a hug.')+
      text((small?'Daddy gets down on one knee. ':'')+'Two pats on Luna’s back. Two little pats back.'),[
        ['A little longer',()=>{
          if(release!==undefined)return;
          extra=frame;
          root.querySelector('p').textContent=turn('luna-hug',['“One more squeeze, Daddy.”','“Can we stay here a minute?” “Of course.”','They stay like that for a little while.']);
        },'longer'],
        ['Let go',()=>{
          if(still||frame<3)return closeModal();
          release??=frame;
        },'leave']
      ]);
    event('hug-'+key,'Daddy and Luna shared a hug.');
    animate(root,({rect:r,ellipse:e},n,d)=>{
      frame=n;
      const phase=still?1:release===undefined?Math.min(1,n/16):Math.min(1,release/16)-(n-release)/9;
      if(phase<0)return closeModal();
      const beat=(n-extra)%38,pat=phase<1||still?0:[17,18,21,22].includes(beat)?1:[26,27,30,31].includes(beat)?2:0;
      // Warm lamplight, the window seat and a braided rug.
      r(0,0,132,76,'#87afa0');r(0,45,132,31,'#be7758');
      for(let y=46;y<76;y+=6){r(0,y,132,1,'#935047');r(y%12===4?11:30,y,1,6,'#a45d4a');}
      r(0,42,132,4,'#744145');r(0,42,132,1,'#ffc878');
      r(7,6,26,28,'#6e4140');r(9,8,22,24,'#34406a');e(17,15,4,4,'#fff1aa');
      r(19,8,2,24,'#a56049');r(9,21,22,2,'#a56049');r(5,33,30,3,'#fab975');
      r(24,34,83,22,'#693449');r(26,35,79,16,'#c85d53');r(24,45,83,3,'#e7805c');
      for(const x of [20,100]){r(x,41,12,15,'#683448');r(x+1,42,10,10,'#ba4847');r(x+1,42,10,2,'#fa9970');}
      r(116,20,3,34,'#653746');r(112,52,11,3,'#653746');
      for(let j=0;j<13;j++)r(112-Math.floor(j/3),10+j,11+2*Math.floor(j/3),1,j<11?'#ffe69f':'#e99a52');
      e(66,62,48,12,'#703b48');e(66,61,47,11,'#eab378');e(66,61,42,9,'#357275');e(66,61,38,7,'#54908b');
      e(66,small?63:67,phase<.5?34:26,4,'#25434e91');
      d.imageSmoothingEnabled=false;d.drawImage(pose(phase,pat),2,small?-8:-4,128,72);
      if(phase>.9){
        const y=3+(still?0:Math.round(Math.sin(n*.2)));
        for(let j=0;j<4;j++)r(62+j,y+j,8-2*j,1,'#be3451');
        r(63,y-1,2,1,'#be3451');r(67,y-1,2,1,'#be3451');r(63,y,2,1,'#ffab92');
      }
    },still?0:80);
  }
  function hugScene(root,key,mode,partner,sleepers=[]){
    const people=mode==='bed'||mode==='couch'?['mei','jason','ramya']:[partner||FarmLife.role,key];
    const faces=people.map(k=>{
      const a=AvatarMaker.namedPreset(k,k==='jason'?'Male':'Female');
      return FarmSprites.create(FarmYears.visual({appearance:a},k).appearance,0,k==='luna'?FarmYears.age():null,sleepers.includes(k));
    });
    animate(root,({rect:r,ellipse:e},n,d)=>{
      const bed=mode==='bed';
      r(0,0,132,61,bed?'#373350':'#79a9a0');r(0,43,132,18,bed?'#423356':'#ac6d4d');
      for(let j=0;j<4;j++)r(0,43+j*5,132,1,'#38213566');
      for(const x of [6,102]){r(x,5,24,26,'#63353d');r(x+2,7,20,22,'#273359');e(x+8,13,4,4,'#fff39f');r(x+11,7,2,22,'#936345');r(x+2,17,20,2,'#936345');}
      r(33,24,66,29,'#553448');r(35,25,62,24,bed?'#625282':'#bb5c54');
      faces.forEach((f,i)=>{
        const offset=i-(people.length-1)/2,dist=bed||mode==='couch'?18:Math.max(12,29-n*2);
        const asleep=sleepers.includes(people[i]),x=Math.round(54+dist*offset+(asleep?-offset*5:0)),y=15+(asleep?3:0)+Math.round(Math.sin(n/4+i));
        d.drawImage(f.frame(bed||mode==='couch'?'down':i?'left':'right',0),x,y);
        if(asleep){
          const px=x+(i?18:4),py=y-3-n%8;
          r(px,py,3,1,'#fff7d8');r(px+1,py+1,1,1,'#fff7d8');r(px,py+2,3,1,'#fff7d8');
        }
      });
      if(bed){r(34,36,64,15,'#8870ab');r(34,35,64,3,'#d4b8ec');for(let x=38;x<95;x+=7)r(x,41,4,4,'#ab8ec8');}
      if(mode==='couch'&&sleepers.length){r(34,38,64,12,'#8b67a3');for(let i=0;i<7;i++)r(34+9*i,39,6,8,'#ba99cd');}
      if(n>6&&!sleepers.length){const y=6+Math.round(Math.sin(n*.36));for(let j=0;j<4;j++)r(62+j,y+j,8-2*j,1,'#ff7a72');r(63,y-1,2,1,'#ff7a72');r(67,y-1,2,1,'#ff7a72');}
    });
  }
  const stuff={
    cup:['a mug','cup','#e9eeeb'],charger:['the charger','wire','#39486c'],sock:['the other sock','sock','#ed8cb1'],
    book:['the open book','paper','#efe5a7'],bottle:['a water bottle','bottle','#5687ba'],quilt:['the purple blanket','quilt','#976caa'],
    truck:['the truck','truck','#e64e39'],parcel:['an empty box','box','#daa46a'],remote:['the remote','remote','#302d42'],
    laundry:['the clean sheet','laundry','#fff4dd'],tea:['the cold tea','tea','#b46539']
  };
  const shelves={
    'the library chair':[351,292,327,302],'the kitchen counter':[57,93,51,117],'the front mat':[178,264,166,264],
    'the basket':[25,298,45,298],'the sofa':[284,299,281,319],'the nightstand':[343,59,343,81],
    'the dining table':[74,169,72,144],'the pile by the steps':[252,193,264,189],
    'the rug in the library':[268,280,274,273]
  };
  const rug='the rug in the library',materials=['parcel','quilt','laundry'];
  const defaults={cup:'the kitchen counter',charger:'the library chair',sock:'the basket',book:'the dining table',
    bottle:'the front mat',quilt:'the sofa',truck:'the basket',parcel:'the pile by the steps',remote:'the nightstand',
    laundry:'the library chair',tea:'the kitchen counter'};
  const things=()=>({...defaults,...get('objects',{})});
  // These are the same small things everyone else can pick up. Do not let
  // the cat take a toy out of a pocket, a letter, or an unfinished fort.
  function catThings(){
    if(!FarmLife.household||FarmYears.future())return {};
    const live=things();
    return Object.fromEntries(['remote','sock','truck','charger']
      .filter(k=>!['in use','your pocket',rug].includes(live[k])).map(k=>[k,live[k]]));
  }
  function catMove(k,from,to){
    const loose=catThings();
    if(!Object.hasOwn(loose,k)||loose[k]!==from||from===to||!Object.hasOwn(shelves,to)||to===rug)return false;
    moveItem(k,to,'solomon');
    return true;
  }
  const materialsReady=positions=>materials.every(k=>positions[k]===rug);
  function moveItem(id,place,who){
    const positions=things(),from=positions[id];
    if(place===from)return;
    const path=get('thingPath',[]);
    set('thingPath',[{id,from,place,who,at:today()},...path].slice(0,24));
    set('objects',{...positions,[id]:place});
    set('movedBy',{...get('movedBy',{}),[id]:who});
  }
  function rearrange(t){
    const date=today(t),bucket=date+' '+Math.floor(t.minutes/180)+(t.bedtime?' · bedtime':'');
    if(get('lastTidy')===bucket&&get('objects',{}).laundry)return;
    const locations=Object.keys(shelves).filter(x=>x!==rug),items=Object.keys(stuff).filter(k=>k!=='remote');
    const moved=things();
    if(t.minutes>=405&&t.minutes<1230&&!FarmYears.future()){
      const k=FarmArt.noise(t.day+31*t.month,Math.floor(t.minutes/180))%items.length,id=items[k];
      if(!['your pocket',rug].includes(moved[id])){
        const destination=locations[(index(t)+k+3)%locations.length];
        if(Object.values(moved).filter(s=>s===destination).length<3&&moved[id]!==destination){
          moveItem(id,destination,t.school?'mei':['mei','ramya','luna'][k%3]);
          moved[id]=destination;
        }
      }
    }
    if(t.bedtime&&t.minutes>=1230&&t.day%9===3&&get('hidRemote')!==date){
      if(moved.remote!=='your pocket')moved.remote=['under the quilt','behind Mei’s pillow','in the toy basket'][(t.month+t.dayOfWeek)%3];
      set('hidRemote',date);
    }else if(!t.bedtime&&moved.remote==='in use')moved.remote='the nightstand';
    set('objects',moved);set('lastTidy',bucket);
  }
  // Draw and hit-test with identical coordinates. Extra items on the same
  // surface form a shallow pile instead of stretching into the next room.
  function arranged(positions){
    const items=[],offsets={};
    for(const [id,where] of Object.entries(positions)){
      if(!Object.hasOwn(shelves,where)||!Object.hasOwn(stuff,id))continue;
      const [a,b,tx,ty]=shelves[where],n=offsets[where]||0;
      offsets[where]=n+1;
      items.push({id,where,x:a+n%3*9,y:b-Math.floor(n/3)*6,tx,ty});
    }
    return items;
  }
  function touch(point){
    if(!FarmLife.household)return;
    const state=FarmGame.inspect();
    if(state.area!=='rabbit'||state.sitting||state.asleep)return;
    if(state.actors.some(a=>Math.abs(point.x-a.x)<9&&point.y>=a.y-26&&point.y<=a.y+2))return;
    const bird=window.FarmDawn?.touch?.(point);if(bird)return bird;
    const positions=things();
    if(materialsReady(positions)&&point.x>=261&&point.x<304&&point.y>=260&&point.y<=282)
      return {kind:'look',id:'third-window',x:278,y:272,label:'The third window'};
    if(FarmYears.future())return;
    for(const {id,x,y,tx,ty} of arranged(positions).reverse()){
      if(Math.abs(point.x-x)<=(id==='quilt'?8:5)&&point.y>=y-9&&point.y<=y+2){
        return {kind:'look',id:'item-'+id,x:tx,y:ty,label:stuff[id][0]};
      }
    }
  }
  function decorate(p,zone,t,clock){
    const {rect:r,ellipse:e}=p;
    FarmYears.decorate(p,zone);
    if(zone==='upstairs'){
      if(t.bedtime&&Math.floor(clock/9)%4===1)r(96,97,2,2,'#fffaa9');
      return;
    }
    if(zone!=='rabbit')return;
    window.FarmHours?.decorate?.(p,clock);
    window.FarmSupper?.decorate?.(p,t,clock);
    window.FarmDawn?.decorate?.(p,t,clock);
    const positions=get('objects',{}),ready=materialsReady(positions);
    for(const {id,where,x,y} of arranged(positions)){
      if(where===rug&&ready&&materials.includes(id))continue;
      const c=stuff[id][2],ink='#59374a';
      e(x,y+1,4,1,'#34204050');
      switch(id){
        case 'charger': r(x-3,y-5,4,4,c);r(x,y-3,1,4,c);r(x+1,y,3,1,c);r(x+3,y-2,1,2,ink);break;
        case 'sock': r(x-2,y-6,3,6,c);r(x-3,y-7,5,2,'#fff1db');r(x-2,y-1,6,2,c);break;
        case 'remote':r(x-2,y-7,4,8,c);r(x-1,y-6,1,1,'#ff4143');r(x-1,y-3,2,2,'#eaf1ef');break;
        case 'bottle':r(x-2,y-7,5,7,c);r(x-1,y-10,3,3,c);r(x-1,y-10,3,1,'#e14548');r(x-1,y-6,1,5,'#a0f1fa');break;
        case 'parcel':r(x-6,y-9,13,10,ink);r(x-5,y-8,11,8,c);r(x-1,y-8,3,5,'#ffeab9');break;
        case 'truck':r(x-5,y-5,9,4,c);r(x,y-8,3,4,c);for(const u of [-3,2])e(x+u,y,2,2,ink);break;
        case 'book':r(x-6,y-6,12,7,ink);for(const u of [-5,1])r(x+u,y-5,4,5,c);break;
        case 'cup':r(x-3,y-5,5,5,c);r(x-2,y-5,3,1,ink);r(x+2,y-4,2,3,c);break;
        case 'laundry':for(let j=0;j<3;j++){r(x-6,y-7+j*3,12,3,'#957f88');r(x-5,y-7+j*3,11,2,c);r(x+2,y-7+j*3,1,2,'#537eaf');}break;
        case 'tea':r(x-3,y-9,6,9,'#a0e5eb');r(x-2,y-6,4,6,c);r(x-2,y-7,2,2,'#ffecd0');r(x,y-11,1,6,'#ed6354');break;
        case 'quilt':for(let j=0;j<4;j++)r(x-11,y-4+j*2,17,2,j%2?c:'#cdc0ef');break;
      }
      window.FarmSwap?.badge?.(p,id,x,y,clock);
    }
    if(ready)FarmHabits.smallFort(p,clock);
    if(get('pumpkin'))FarmHabits.smallLantern(p,clock,t.night);
    if(get('wrap',false))for(let i=0;i<9;i++)r(95+i,163,1,10,i%2?'#ec7679':'#84b3dc');
    if(get('art')){r(17,36,10,12,'#fff7df');r(21,35,3,3,'#db5e5d');FarmLulu.tiny(r,18,39);}
    if(t.minutes>=480&&t.minutes<1215&&get('deliveryDay')!==today(t)){
      r(201,304,18,13,'#844432');r(202,305,16,10,'#dda869');r(208,305,4,10,'#f7e39b');
      if(Math.floor(clock*2)%3===0){r(208,294,3,6,'#ffe485');r(208,301,3,1,'#fffdd0');}
    }
  }
  function where(body){
    if(!/where|lost|find|seen|missing|put|moved/i.test(body))return;
    const types={cup:/cup|mug/,charger:/charg|cable/,sock:/sock/,book:/book/,bottle:/water|bottle/,
      quilt:/blanket|quilt/,truck:/truck|toy/,parcel:/box|parcel/,remote:/remote/,laundry:/sheet|laundry/,tea:/tea/};
    const id=Object.keys(types).find(k=>types[k].test(body.toLowerCase()));
    if(!id)return;
    const loc=things()[id];
    if(loc==='your pocket')return 'The last place you’ll look. Your pocket, Bunny.';
    if(loc==='in use')return 'You JUST turned the volume up with it.';
    return 'I saw it '+(/^(behind |under |in )/.test(loc)?'':'by ')+loc+'.';
  }
  function find(role){
    const items=things(),movers=get('movedBy',{});
    const ask=id=>[
      stuff[id][0],()=>{
        const s=items[id];
        const message=s==='your pocket'?'Check your pocket, Bunny.':s==='in use'?'It’s in your hand.':movers[id]===role?'I moved it. Try '+s+'.':'Last time I saw it? Try '+s+'.';
        show('Have you seen '+stuff[id][0]+'?',say(role,message),[['Look around',()=>house(s)],['Ask about something else',()=>find(role)]]);
      },id];
    show('Where is it?',say(role,role==='mei'?'Which one?':'Let me think.'),[
      group('Something to drink',['cup','bottle','tea'].map(ask)),
      group('Something soft',['sock','quilt','laundry'].map(ask)),
      group('Something we left lying around',[
        group('Electronics',['remote','charger'].map(ask)),
        group('Books and toys',['book','truck'].map(ask)),ask('parcel')
      ])
    ]);
  }
  function house(where,what){
    const positions=things(),items=Object.keys(stuff),pocket=items.find(k=>positions[k]==='your pocket');
    const gathering=get('collectWindow',false)&&!get('thirdWindow');
    function move(id,place){
      moveItem(id,place,FarmLife.role);
      event('moved','Tomorrow someone will ask where you put '+stuff[id][0]+'.');
      if(place===rug&&materials.includes(id))return supplies();
      house(place);
    }
    const walkBack=['Walk it to the library',()=>{
      closeModal();FarmGame.walkTo({kind:'look',id:'papers'});
    },'carry-home'];
    const pick=k=>[stuff[k][0],()=>{
      const s=positions[k],owner=get('movedBy',{})[k];
      const clues={book:'A folded page. Somebody’s underlined the phrase about the wind twice.',
        sock:'Inside the cuff, a single grain of sand.',remote:'A faint row of teeth marks along the back.',
        laundry:'A folded white sheet with a small blue ink stain in one corner.',
        parcel:'Two handles cut in the sides. A moving box, according to the label.',
        quilt:'Held up to the light, the purple looks almost black. No light comes through the middle.',
        tea:'One sip left. Half a moon of lip balm on the rim.',cup:'Dry now. Somebody washed it and put it back exactly where they found it.'};
      const who=owner?(owner==='solomon'?'Solomon was here.':owner===FarmLife.role?'You put it here.':FarmLife.names[owner]+' was here.'):'';
      scene(stuff[k][0],[(clues[k]||'You find it by '+s+'.'),who].filter(Boolean),[
        group('Take a closer look',[
          window.FarmSwap?.entry?.(k),
          k==='book'&&['Read it','math'],k==='remote'&&['Put it by the bed',()=>move(k,'the nightstand')],
          materials.includes(k)&&FarmLife.household&&['What’s it for?',supplies,'plans']
        ]),
        !pocket&&['Pick it up',()=>move(k,'your pocket'),'take'],
        pocket&&pocket!==k&&['Leave '+stuff[pocket][0]+' and take this',()=>{
          moveItem(pocket,s,FarmLife.role);move(k,'your pocket');
        },'swap'],
        ['Leave it here',()=>house(s)]]);
    },k];
    if(what&&items.includes(what))return pick(what)[1]();
    if(where&&Object.values(positions).includes(where)||shelves[where]){
      const held=where==='your pocket';
      show(held?'In your pocket':where,text(held?'You’re carrying '+stuff[pocket][0]+'.':'You can still see a little ring where a glass once stood.'),
        [pocket&&gathering&&materials.includes(pocket)&&held&&FarmGame.inspect().area==='rabbit'&&walkBack,
          pocket&&gathering&&materials.includes(pocket)&&held&&['Lay it on the rug',()=>move(pocket,rug),'lay'],
          pocket&&shelves[where]&&['Leave '+stuff[pocket][0]+' here',()=>move(pocket,where),'put'],
          group('Look closer',[where===rug&&['What they’re making',supplies,'plans'],
            ...items.filter(id=>positions[id]===where&&!held).map(pick)]),
          ['Elsewhere in the house',()=>house(),'elsewhere']]);
      return;
    }
    const spot=s=>[s,()=>house(s),null,items.filter(k=>positions[k]===s).map(k=>stuff[k][0]).join(' · ')];
    const hidden=[...new Set(Object.values(positions))].filter(k=>k!=='your pocket'&&!Object.hasOwn(shelves,k));
    show('Around the house',text(pocket?'You’re carrying '+stuff[pocket][0]+'.':'Pick a room to see what someone left there. You can carry one thing at a time.'),[
      group('Kitchen and hallway',[
        group('In the kitchen',['the kitchen counter','the dining table'].map(spot)),
        group('By the steps',['the front mat','the pile by the steps','the basket'].map(spot))
      ]),
      group('Library and bedroom',[
        group('In the library',['the library chair','the sofa',rug].map(spot)),
        spot('the nightstand'),group('Hiding places',hidden.map(spot))
      ]),
      group('What’s everyone doing?',[
        FarmLife.household&&[get('thirdWindow')?'Climb inside the third window':'A note from Mei and Ramya',supplies,'plans'],
        window.FarmSwap?.entry?.(),
        get('thingPath',[]).length&&['Who put that there?',history,'trail']
      ])
    ]);
  }
  function history(){
    const path=get('thingPath',[]);
    const list=path.map(({id,from,place,who,at})=>{
      const start=from==='your pocket'?'out of a pocket':'from '+from;
      const end=place==='your pocket'?'into a pocket':'to '+place;
      return '<div class="life-paper">'+fine(at)+text((who==='solomon'?'Solomon':FarmLife.names[who]||'Somebody')+' took '+stuff[id][0]+' '+start+' '+end+'.')+'</div>';
    });
    show('Who put that there?',list.join(''),[['Go looking',()=>house()]]);
  }
  function supplies(){
    if(!FarmLife.household)return;
    if(FarmYears.future()){
      if(get('thirdWindow'))return FarmHabits.inside();
      return scene('On the back of a label','In Mei’s handwriting, “Can we get a whole room into this box?” A smaller hand has put a tick beside the question.',[['Show the waitress the label',()=>FarmVoid.ticket(3)]]);
    }
    if(!get('collectWindow'))set('collectWindow',true);
    const obj=things(),packed=materials.filter(k=>obj[k]===rug);
    if(packed.length===materials.length)return FarmHabits.inside();
    const root=show('The third window',canvas(148,70,'A fort coming together in the library')+
      (packed.length===0?say('mei','We have a hole in a box and an idea. Can you bring these to the rug in the library?'):
      packed.length===1?say('ramya','The box keeps shrinking. Or there are more of us in here than we planned for.'):
      say('mei','If you can see your hand in here, it’s too bright.'))+
      fine('One thing at a time. You can tap the objects in the house too.'),[
        group('Bring something to the rug',materials.filter(k=>!packed.includes(k)).map(k=>{
          const carried=obj[k]==='your pocket';
          return [carried?'Leave '+stuff[k][0]+' on the rug':stuff[k][0],()=>{
            if(carried){moveItem(k,rug,FarmLife.role);supplies();}else house(obj[k],k);
          },'bring-'+k,carried?'Here in the library':obj[k]];
        })),
        ['The rest of the house',()=>house(),'elsewhere'],
        ['Leave them to it',closeModal]]);
    FarmHabits.fort(root,packed);
  }
  const fridgeRows=[
    ['Top shelf','For everybody',['Milk','Strawberries','Half a watermelon','A jar with one pickle left']],
    ['The little shelf','Ask first',['Mei’s tea','Ramya’s leftovers','Lulu’s chocolate milk','Jason’s increasingly theoretical sandwich']],
    ['Back of the drawer','Origins uncertain',['An optimistically sealed container','The thing from California','A very old lemon']]
  ];
  function currentList(){
    const rows=get('onList',['Eggs','Bread','Something for the cat']);
    return [...new Set([...get('eaten',[]),...rows])];
  }
  const groceryName=k=>k==='Lulu’s chocolate milk'?'Chocolate milk':k;
  function shopping(){
    const bag=state.farm?.pantry||[],items=currentList(),checked=get('checkedOff',[]);
    const done=k=>checked.includes(k)||bag.includes(groceryName(k));
    const root=show('On the back of an envelope',
      fine('H-E-B · '+(bag.length?bag.slice(-5).join(' · '):'The bag is empty.'))+
      '<div class="life-line"><input type="text" maxlength="54" aria-label="Add to the shopping list" placeholder="Something else…"><button type="button" class="life-option" data-add>Add</button></div>'+
      fine('Tap a line to cross it off. The bag checks off matching items.'),[
        group('Cross something off',items.map((key,i)=>[(done(key)?'✓  ':'□  ')+key,()=>{
          if(bag.includes(groceryName(key)))return toast('Already in the bag.');
          set('checkedOff',checked.includes(key)?checked.filter(k=>k!==key):[...checked,key]);shopping();
        },'line-'+i]),items.filter(done).length+' of '+items.length+' checked'),
        group('The grocery bag',[
          items.some(done)&&['Put away the checked items',()=>{
            const ready=new Set(items.filter(done));
            set('eaten',get('eaten',[]).filter(k=>!ready.has(k)));
            set('onList',items.filter(k=>!ready.has(k)));set('checkedOff',[]);
            event('groceries','The shopping list has three different kinds of handwriting. The last one is still figuring out the pencil.');
            fridge();
          },'unpack'],
          !FarmLife.visiting&&!FarmYears.future()&&['Order from H-E-B',()=>FarmOutings.look('heb',{id:'groceries'},FarmDay.time()),'order','Use game coins. Reopen the list to see the bag.']
        ]),
        group('At the fridge',[['Back to the magnets','fridge-door','magnets'],['Open the fridge',fridge,'inside']])
      ]);
    const input=root.querySelector('input');
    const add=()=>{
      const value=input.value.trim().slice(0,54);
      if(!value||items.includes(value))return;
      if(items.length>=22)return toast('Only room for the food from the fridge now.');
      set('onList',[...items,value]);shopping();
    };
    root.querySelector('[data-add]').onclick=add;
    input.onkeydown=ev=>{if(ev.key==='Enter'&&!ev.isComposing){ev.preventDefault();add();}};
  }
  function fridge(){
    const eaten=get('eaten',[]),bought=state.farm?.pantry||[];
    function inspect(i,j){
      const k=fridgeRows[i]?.[2]?.[j];if(!k||eaten.includes(k))return;
      if(i===2)return scene('At the very back',k==='The thing from California'?'There’s a piece of masking tape with an E on it. Escondido? Eggs? Neither of you wants to open it.':'The container gives a little when you press it. You put it back.',[['Close the drawer',fridge],['Remember the old kitchen','escondido']]);
      const take=()=>{
        set('eaten',[...eaten,k]);
        event('fridge','You made a shopping list on the back of an envelope.');fridge();
      };
      if(i===1){
        const role=['mei','ramya','luna','jason'][j];
        const answer=['Yes, Bunny. You need to leave me enough to keep saying I’m drinking it.','Half. Wait. Give me the fork, I’ll show you which half.','I’m going to have the top half. You can have the bottom half after.','I was wondering if it would be a sandwich before I finished this sentence.'][j];
        show('Ask first',say(role,answer),[['Split it',take,'split'],['Save it',fridge]]);
      }else take();
    }
    function browse(){
      show('Take out…','',fridgeRows.map(([s,who,items],i)=>
        group(s,items.map((k,j)=>!eaten.includes(k)&&[k,()=>inspect(i,j),'food-'+i+'-'+j]),who)));
    }
    const root=show('The refrigerator',canvas(152,84,'Three shelves. Tap any of the food to take a closer look.')+
      fine('Touch the food, or take a look behind the magnets.')+
      '<details><summary>What’s in the fridge?</summary>'+
      fridgeRows.map(([s,who,items])=>'<div class="life-paper"><b>'+s+'</b> · '+who+text(items.filter(i=>!eaten.includes(i)).join(' · ')||'Just the little light.')+'</div>').join('')+
      (bought.length?fine('From H-E-B · '+bought.slice(-7).join(', ')):'')+fine('Shopping list · '+(currentList().join(' · ')||'All crossed off.'))+'</details>',[
      ['Get something',browse,'take-food'],
      group('On the door',[['Magnets','fridge-door','magnets'],['Shopping list',shopping,'list'],['See the drawings','gallery']]),
      group('Back to the kitchen',[window.FarmSupper?.entry?.('fridge'),eaten.length&&['Put the groceries away',shopping,'away'],['Sit down to eat','table']])
    ],'fridge');
    const c=animate(root,({rect:r,ellipse:e})=>{
      r(0,0,152,84,'#417277');r(4,3,144,78,'#a7d8cc');r(9,6,134,71,'#f6f8df');
      fridgeRows.forEach((row,i)=>{
        const y=26+24*i;r(7,y,138,3,'#88bdb6');r(8,y,136,1,'#fff');
        row[2].forEach((k,j)=>{
          if(eaten.includes(k))return;
          const x=25+33*j;
          if(i===0&&j===1){for(let a=0;a<5;a++){e(x-7+a*4,y-5-a%2*4,4,4,'#de5044');r(x-8+a*4,y-9-a%2*4,3,2,'#377b42');}return;}
          if(i===0&&j===2){
            e(x,y-9,13,8,'#307956');e(x,y-10,12,6,'#f3df9b');e(x,y-10,11,5,'#ec665b');
            for(let a=0;a<6;a++)r(x-8+a*3,y-11+a%2*2,1,2,'#683244');return;
          }
          if(i===2&&j===2){
            e(x,y-4,8,4,'#b6ad49');e(x,y-6,7,4,'#ffdc69');r(x-8,y-8,4,2,'#ffeea8');r(x+3,y-11,5,3,'#71844b');return;
          }
          if(j===0||j===2&&i===1){r(x-6,y-15,12,15,'#4b839b');r(x-5,y-14,10,13,i===1?'#b57853':'#fffeff');r(x-4,y-19,8,4,'#e1604c');r(x-5,y-10,10,5,'#7fc3af');}
          else{r(x-11,y-10,22,10,'#b9896b');r(x-10,y-8,20,7,i===2?'#91a463':'#ffbd54');r(x-12,y-12,24,3,'#528d86');r(x-7,y-7,13,5,'#fff1bf');}
        });
      });
    },0);
    c.style.cursor='pointer';c.onclick=ev=>{
      const box=c.getBoundingClientRect();
      inspect(Math.floor(((ev.clientY-box.y)*84/box.height-5)/24),Math.floor(((ev.clientX-box.x)*152/box.width-9)/33));
    };
  }
  function door(){
    const t=FarmDay.time();
    if(FarmYears.future()&&get('firstCopy'))return open('author-copy');
    if(get('firstCopy')&&!get('copyOpened'))return open('author-copy');
    if(window.FarmSideRide?.knock?.(t))return;
    if(t.minutes<480||t.minutes>=1215)return scene('The front step','A moth is working on the porch light. A quiet street beyond.',[['Check the morning post','calendar'],['Look at the stars','radical']]);
    if(get('deliveryDay')===today(t))return scene('The front step','Just an empty square where the parcel kept the dust off.',[
      get('firstCopy')&&['The first book','author-copy','copy'],['Sort the boxes',()=>house('the pile by the steps')],['Take a walk','map']]);
    const events=[
      ['A letter from Jorge','An envelope addressed to the author. “I got to the last page. My kid wants to know what happens if the wind blows the other way. We’re going to go find out.”','reader','Show me that page','math'],
      ['Some assembly required','The box is completely empty except for a smaller box and a diagram of how to open the first one.','parcel','See who ordered this','family'],
      ['Delivery','Mei swears the pattern is different. She is correct.','package','Compare them','wraps'],
      ['Grandma','Grandma is here with an envelope of photographs. She thinks she remembers the dog.','photos','Sit down with her','grandma'],
      ['Solar panels','He has a clipboard and your roof already drawn on it. You end up talking about the angle of the sun until his ride comes.','solar','Try the light experiment','light'],
      ['An extra chair','One of the preschool families brought dinner. They’ve been trying to meet you for weeks.','dinner','Pull up a chair','table'],
      ['A bag of takeout','The note says “I put the extra ketchup in the other bag.” There is only one bag.','supper','Put it in the fridge','fridge']
    ];
    const [title,body,id,label,go]=get('firstCopy')?events[get('visits',0)%events.length]:
      ['Author copy','A box just the width of the book. It takes three tries to get your finger under the tape. There it is. The whole thing weighs something.','firstCopy','Open the book','we'];
    show('Someone at the door',text('Two little knocks.'),[['Open the door',()=>{
      set('deliveryDay',today(t));set(id,true);set('visits',get('visits',0)+Number(id!=='firstCopy'));
      event('door-'+id,body);
      if(id==='firstCopy')return open('author-copy');
      scene(title,body,[[label,go],['Bring it inside',closeModal]]);
    },'answer'],['One minute',closeModal]]);
  }
  function table(count=4,phase=0){
    const guests=['Jason','Mei','Luna','Ramya','Mark','Susie','Pip','June'];
    const lines=[
      ['What made the record famous?','What happens when you say the wrong word exactly right?','“I invented a word. It’s for my shoe.”'],
      ['How far is it to the moon?','Is that in car hours or in walking hours?','“I’m taking the police car.”'],
      ['Who remembers that picture?','The dog had a white ear.','“That’s the other dog.”']
    ][phase%3];
    const groups=count>4?[guests.slice(0,Math.ceil(count/2)),guests.slice(Math.ceil(count/2),count)]:[guests.slice(0,count)];
    const root=show('One more chair',canvas(154,78,'Dinner table and conversation paths')+
      groups.map((g,i)=>'<div class="life-paper">'+fine(g.join(' · '))+text(lines[i]+(i===0&&count<=4?' '+lines[2]:''))+'</div>').join('')+
      fine(count<=4?'For the moment everybody can hear everybody.':'There’s still one table. How many conversations?'),
      [group('Move the chairs',[
        count<8&&['Pull up a chair for '+guests[count],()=>table(count+1,phase),'invite'],
        count>2&&['Make the table smaller',()=>table(count-1,phase),'less']
      ]),
      group('Join the conversation',[['Stay for another story',()=>table(count,phase+1)],['Who first asked this?','mail'],['Ask Grandma','ask-grandma','grandma']]),
      group('Bring something to the table',[window.FarmSupper?.entry?.('table'),['Bring the board to the table','duet','duet'],window.FarmSwap?.entry?.()])]);
    if(count>=5)event('whyFour','We had one table until we brought in the fifth chair. Then we had two conversations.');
    animate(root,({rect:r,ellipse:e},n)=>{
      r(0,0,154,78,'#764336');for(let j=0;j<78;j+=7)r(0,j,154,1,'#a55f41');
      e(77,39,54,28,'#542d33');e(77,37,53,27,'#f4bf71');e(77,37,25,9,'#b94350');
      const seats=Array.from({length:count},(_,i)=>[Math.round(77+62*Math.cos(2*Math.PI*i/count)),Math.round(38+30*Math.sin(2*Math.PI*i/count))]);
      seats.forEach(([x,y],i)=>{
        e(x,y,8,8,['#32283c','#463240','#22253a','#493253','#b36648','#e4b086','#802641','#d3c481'][i]);e(x,y+2,5,5,'#f2b578');
        r(x-3,y+1,1,2,'#351f38');r(x+2,y+1,1,2,'#351f38');
        e(Math.round(x*.68+24),Math.round(y*.64+13),5,3,'#fff3d7');
      });
      groups.forEach((g,j)=>{
        const k=Math.floor(n/12)%g.length;
        const [x,y]=seats[guests.indexOf(g[k])],[u,v]=seats[guests.indexOf(g[(k+1)%g.length])];
        for(let i=1;i<8;i++){const z=(i+n%12/12)/9;r(x+(u-x)*z,y+(v-y)*z,2,2,j?'#45e9f0':'#564177');}
      });
    });
  }
  function wraps(){
    const n=get('wrapIndex',0),pattern=['Ice plum','Plum ice','The other ice plum','Bunny at dusk'][n];
    const made=!get('compareWraps')&&window.FarmOptimal?.sample?.();
    const root=show('Just look at the back',canvas(128,60,'Handwoven fabric with a reversible figure')+say('mei',made?'Look right here. That’s the very first row of “'+made.title+'”.':'This one is '+pattern+'. Completely different.'),
      [group('Look at the fabric',[
        ['Turn it over',()=>{set('weft',!get('weft',false));wraps();},'flip'],
        ['Compare the next one',()=>{set('compareWraps',true);set('wrapIndex',(n+1)%4);wraps();},'next'],
        !made&&window.FarmOptimal?.sample?.()&&['Compare ours',()=>{set('compareWraps',false);wraps();},'ours']
      ]),
      group('At the loom',[['Optimal · Mei’s workshop','optimal','optimal'],['Weave a new one','workshop']]),
      ['A walk with Mei and Lulu','wrap-walk','walk']]);
    animate(root,({rect:r})=>{
      if(made)return FarmOptimalArt.cloth(r,made,0,0,128,60,3,get('weft'));
      for(let x=0;x<128;x+=2)for(let y=0;y<60;y+=2){
        const a=(Math.abs(x%32-16)+Math.abs(y%28-14)+n*2)%14<7;
        const k=Number(a!==!!get('weft',false));
        r(x,y,2,2,[['#703761','#83cac9'],['#432e5a','#8fc6b9'],['#5e3c68','#9bddcb'],['#364572','#dba869']][n][k]);
        r(x,y,1,1,(x+y)%4?'#ffffff50':'#00000055');
      }
    },0);
  }
  function couch(){
    const root=show('Room for three','<span data-score="arms"></span>'+canvas(132,61,'The three of you on the sofa')+text(turn('couch',[
      'You move a stack of laundry. Mei leans against you and Ramya marks her page with your finger.',
      'A very small orange paw appears between two cushions.','Nobody has said a word in six minutes. The book is still open to the same page.'])),
      [['Tell me what I missed',()=>exchange(FarmDay.time())],['Play a game on the rug','duet','duet'],
       group('Settle in',[['Stay for a song','song'],
         FarmLife.role==='jason'&&!FarmYears.future()&&['Stay until somebody falls asleep',()=>couchNap(),'drift'],
         ['Fold the blanket',()=>house('the sofa')]])]);
    hugScene(root,'ramya','couch');event('couch','The book stayed on the same page for six minutes.');
  }
  function couchNap(round=0,first=FarmDay.time().day%2?'mei':'ramya'){
    const other=first==='mei'?'ramya':'mei';
    const line=round===0?FarmLife.names[first]+'’s head rolls slowly onto your shoulder. '+FarmLife.names[other]+' stops reading and looks at you.':
      round===1?'A second head arrives on your other shoulder. The book settles into the crease where the cushions meet.':
      'You wake to a page turning. The lamp is on. Somebody has taken your glasses off for you.';
    const root=show(round<2?'The last page':'A little later',canvas(132,61,'Three people snuggled up on the sofa')+text(line),[
      round<2&&[round?'Close your eyes too':'Wait for the page to turn',()=>couchNap(round+1,first),'wait'],
      round<2&&['Ease a pillow into place',()=>scene('A little engineering','You roll the blanket. The heads find each other in the middle.',[['Go on tiptoe',closeModal]])],
      round===2&&['Read a little to them','library'],['Leave the lamp on',closeModal]]);
    if(round===2)event('sofa-nap','Three people fell asleep on the same page.');
    hugScene(root,first,'couch',null,round===2?[]:round?[first,other]:[first]);
  }
  function remote(){
    const sites=['under the quilt','behind Mei’s pillow','in the toy basket'];
    const place=get('objects',{}).remote,correct=sites.indexOf(place);
    if(correct<0)return false;
    const tried=new Set();
    const root=show('Where’s the remote?',canvas(150,86,'A quilt, a pillow and a basket of toys. Look for the red light.')+
      text('The last person to touch it was considerably shorter than the rest of you.')+fine('Tap a hiding place. Something red catches the light.'),[]);
    function search(i){
      if(tried.has(i))return;
      if(i===correct){
        set('objects',{...get('objects'),remote:'in use'});event('remote','We found the remote '+place+'.');FarmOutings.tv();return;
      }
      tried.add(i);
      root.querySelector('p').textContent=[
        'Five cracker crumbs in a line. The first piece of evidence.',
        'A rectangle! A small book, open to a page about someone looking for something.',
        'A toy phone. The receiver is warm. Somebody has been making calls.'
      ][i];buttons();
    }
    function buttons(){
      const box=root.querySelector('.life-actions');box.replaceChildren();
      FarmPage.actions([...sites.map((s,i)=>!tried.has(i)&&[s,()=>search(i),'try'+i]),window.FarmPaws?.entry?.('remote')],box);
    }
    buttons();
    const c=animate(root,({rect:r,ellipse:e},n)=>{
      r(0,0,150,86,'#433757');r(0,54,150,32,'#895347');
      for(let y=55;y<86;y+=7)r(0,y,150,1,'#673a44');
      r(4,8,99,60,'#482e45');r(6,10,94,20,'#a05c50');
      for(let x=8;x<100;x+=5)r(x,13,2,16,'#743b42');
      r(7,28,94,31,'#d0b5c2');r(7,55,94,10,'#80608e');
      const y=tried.has(1)?9:22;
      r(48,y,46,21,'#805479');r(49,y,44,19,'#f6e4c5');r(52,y+1,38,12,'#fff4d7');
      if(tried.has(1)){r(63,32,22,11,'#863651');r(64,33,20,9,'#fff5bb');r(74,33,1,9,'#b27558');}
      const u=tried.has(0)?48:32;
      r(8,u,43,65-u,'#795597');
      for(let j=0;j<3;j++)for(let i=0;i<5;i++)r(10+i*8,u+j*5,6,4,(i+j)%2?'#9d76bc':'#74588c');
      if(tried.has(0))for(let i=0;i<5;i++)r(15+i*6,39+i%3,2,2,'#bd7744');
      r(8,u,43,4,'#fff0cb');
      const h=tried.has(2)?14:0;
      e(120,37-h,8,9,'#cf7953');e(112,30-h,4,4,'#cf7953');e(125,29-h,4,4,'#cf7953');
      r(114,35-h,2,2,'#3a2131');r(121,34-h,2,2,'#3a2131');
      e(135,39-h,7,7,'#83bae3');r(133,32-h,3,14,'#e5d98c');
      r(107,42,36,24,'#965745');r(105,40,40,4,'#e5aa60');
      for(let i=0;i<6;i++)r(109+i*6,44,4,19,'#ce904a');
      if(tried.has(2)){r(115,50,18,12,'#ffdb6e');r(113,48,22,4,'#b33242');e(124,55,4,4,'#ca5346');}
      const [x,b]=[[19,u-4],[84,y-4],[129,37]][correct];
      r(x,b,6,5,'#322537');r(x+1,b+1,2,2,n%9<4?'#f4544b':'#913447');r(x+4,b+1,1,1,'#9b9486');
      if(n%9===2)e(x+2,b+1,5,4,'#ff5f6555');
    },120);
    c.style.cursor='pointer';c.onclick=ev=>{const b=c.getBoundingClientRect();search(Math.floor((ev.clientX-b.x)/b.width*3));};return true;
  }
  function look(t,zone,now){
    const id=t.id;
    if(['library','art','bear'].includes(id)&&FarmDay.clue()?.id===id){
      FarmDay.look(t);
      const b=document.createElement('button');b.className='btn';b.type='button';b.textContent=id==='library'?'Open a book':id==='art'?'Draw with Lulu':'Listen to the toy phone';
      b.onclick=()=>open(({library:'library',art:'draw',bear:'toy'})[id]);modal.querySelector('#editor').appendChild(b);return true;
    }
    if(id==='wardrobe'&&FarmLife.household&&!FarmYears.future())wardrobe();
    else if(id==='safe'&&atSafe(now)&&FarmGame.inspect().actors.filter(a=>a.activity==='In the closet').length===2)safe();
    else if(id.startsWith('item-')&&FarmLife.household)house(null,id.slice(5));
    else if(id==='third-window')supplies();
    else if(id==='dawn-sill'&&zone==='rabbit'&&FarmLife.household)window.FarmDawn?.sill?.();
    else if(id==='papers'&&get('collectWindow')&&materials.some(k=>things()[k]==='your pocket'))house(rug);
    else if(id.startsWith('scar-')&&['parents','parents-loft'].includes(zone))return FarmScarborough.open(id.slice(5));
    else if(id==='wilm-tv'&&zone==='parents')return FarmScarborough.open('broadcast');
    else if(id==='wilm-puppy-love'&&zone==='parents-up')FarmUpstairsBookcase.open();
    else if(id==='history-dog')FarmHistoryDog.shelf(zone==='parents'?'wilmington':'pflugerville');
    else if(id==='library')open('library');
    else if(id.startsWith('desk-'))open('laptop');
    else if(id==='car'&&FarmLife.household){open('police',t);}
    else if(id==='toys'||id==='art')open('draw');
    else if(id==='aquarium')open('fish');
    else if(id==='tree')open(window.FarmWinter?'christmas-tree':'years');
    else if(id==='kitchen')open('kitchen');
    else if(id==='bear')open('toy');
    else if(['fridge','lab','toy','years','capsule','doorbell','mark','table','couch','papers','ideas','gallery'].includes(id))open(id);
    else return false;
    return true;
  }
  function kitchen(){
    function coffee(){
      event('coffee','Before anybody came down, coffee.');
      scene('A small kitchen','There’s enough time to read a page or two.',[['Open a book','library'],['Work on a sentence','editor'],['Stay with the quiet',closeModal]]);
    }
    const root=show('While the kettle boils',canvas(128,52,'A little kettle in the light of the kitchen window')+
      text(FarmDay.time().minutes<390?'For a minute the fridge is the only thing awake with you.':'Four cups. The smallest one has handles on both sides.')+
      fine('Tap a cup for coffee, the kettle for tea, or the window for a little light.'),[
      group('By the kettle',[
        ['Put coffee on',coffee],['Make a pot of tea','radical'],
        group('The first cup of the day',[FarmLife.household&&!FarmYears.future()&&['Before anybody else','first-light','dawn'],window.FarmHours?.entry?.()])
      ]),
      group('At the window',[
        group('The kitchen sill',[window.FarmDawn?.entry?.(),window.FarmDawn?.sillEntry?.(),FarmLife.household&&['The kitchen window','afternoon','afternoon']]),
        ['Play with light','light'],
        window.FarmWinter&&FarmDay.time().christmas&&['A glass star','christmas-tree','christmas']
      ]),
      group('Across the kitchen',[
        ['Open the refrigerator','fridge'],window.FarmSupper?.entry?.(),window.FarmNocturne?.entry?.()
      ])
    ]);
    const c=animate(root,({rect:r,ellipse:e},n)=>{
      r(0,0,128,52,'#ba7350');r(4,3,120,33,'#543444');
      r(7,5,114,29,FarmDay.time().night?'#3b355a':'#e99c65');e(92,14,7,7,'#ffe595');
      for(let i=0;i<20;i++){r(7+6*i,25+Math.round(Math.sin(i*4)*3),6,9,'#41584d');}
      for(let x=14;x<128;x+=27)r(x,5,3,29,'#624246');
      r(0,34,128,18,'#745040');r(0,34,128,2,'#d9a561');
      for(let x=19;x<67;x+=13)r(x,33,8,9,'#f4c388');
      e(91,36,15,10,'#a43e33');r(82,25,19,3,'#f5b14d');r(71,29,10,5,'#b94a37');
      for(let i=0;i<3;i++){const d=(n+i*7)%20;e(73+Math.round(3*Math.sin(d/4)),27-d,2,2,'#fffdd699');}
    });
    c.style.cursor='pointer';
    c.onclick=ev=>{
      const box=c.getBoundingClientRect();
      const x=(ev.clientX-box.left)*128/box.width,y=(ev.clientY-box.top)*52/box.height;
      if(x>68&&y>=23)open('radical');
      else if(y>=30)coffee();
      else open('light');
    };
  }
  FarmLife.register({'safe-secret':safe,'third-window':supplies,'shopping-list':shopping,doorbell:door,table,couch,wraps,fridge,papers:house,kitchen,song:()=>FarmDevices.home('mei')});
  return {touch,where,outfit,sleepIn:FarmNight.sleepIn,quilt:FarmNight.quilt,snuggle:FarmNight.snuggle,beat,position,attach,routine,arrive,item,talk,look,hugScene,affection,rearrange,decorate,remote,exchange,catThings,catMove};
})();
