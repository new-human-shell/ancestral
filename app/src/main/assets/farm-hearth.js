/* Routines are picked from the local calendar, then played in space. Someone
   entering halfway through the morning finds the same shared activity. */
'use strict';
window.FarmHearth=(()=>{
  const {get,set,event,today,scene,show,say,text,fine,open,turn,canvas,animate}=FarmPage;
  const sites={
    kettle:[98,66],sink:[63,69],fridge:[25,66],table:[48,135],other:[82,135],
    library:[312,276],chair:[340,285],couch:[273,314],paper:[252,283],
    blocks:[55,256],train:[83,253],rug:[104,270],door:[177,278],clock:[184,162],window:[239,99],basket:[230,188],
    lamp:[237,80],blanket:[292,111],books:[284,273]
  };
  const plans={
    mei:[
      ['kettle','music','Just a little song','I made up the end because I couldn’t remember it. Then Lulu sang it back. Now whose song is it?','Song from the kitchen','song'],
      ['couch','phone','A remarkably long video','Three minutes. Watch the ears at the end. The entire first two minutes and fifty-nine seconds are important.','Watch with her','cat'],
      ['library','paper','A study of one','If I always put her favorite bowl on her favorite side, what have I learned?','Run the experiment','research'],
      ['table','wrap','The same wrap again','This one has a completely different back, Bunny. Turn it over.','Examine the weave','wraps'],
      ['rug','book','In two languages','Lulu translated “I don’t want it” as “Daddy wants it.” The result is the same.','Ask about her words','words'],
      ['sink','tea','Half a cup','There’s a word I only remember when I’m washing this particular cup.','Have breakfast again','california'],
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
      ['train','paint','A small commission','Lulu wants a pumpkin with an inside face too. For when the light goes out.','Paint with them','draw'],
      ['paper','book','Just one more page','You told me you were almost ready. So I started a book. I’m on page eighty.','Read together','library'],
      ['table','paper','A different proof','If you erase the part where you were wrong, the next person has to be wrong all by themselves.','Put the missing stair back','math'],
      ['books','laptop','The disappearing step','I made the installer shorter. Then it occurred to me we could get rid of the installer.','See the projects','projects'],
      ['rug','paint','A grammar of rabbits','Half the characters on this page started out as pictures. Where do you think she’ll put the ears?','Make a sign','writing'],
      ['sink','tea','Two cups','I made tea for whoever got here first. Good timing, Bun Bun.','Take a minute','couch'],
      ['door','book','Reading on the way out','I didn’t know if we were leaving immediately or Jason immediately.','Walk to school','school'],
      ['blanket','phone','The commentary track','The throwaway line was an accident. Imagine getting to watch the whole thing again, but with the people who made it.','Find the little mistakes','mark']
    ],
    luna:[
      ['blocks','paint','Two hands','爸爸，我可以拿一个吗？我用两个手。','Count the eggs','numbers'],
      ['rug','book','Lulu is reading','It says Daddy. And this one says Daddy. This one says DON’T TOUCH, DADDY.','Read together','words'],
      ['door','phone','A business call','Hello? Yay Yay Yay House? Daddy is here now!','Take the call','toy'],
      ['train','paint','The law','Daddy, stop! You’re going to jail. Can you open the jail for me?','Report for duty','police'],
      ['blocks','book','A little problem','If I put it here then it falls down. I want it to fall UP.','Try something','lab'],
      ['rug','paint','A portrait','You stand there. Don’t move. Now move so I can draw that.','Look at the paper','draw'],
      ['table','tea','A new color','¡Azul! 蓝色! Can I have that one too?','Learn another word','words'],
      ['door','book','Outside','DADDDYYYY! Come see. Come see. You have to bring your feet.','Investigate','lab']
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
  function beat(actors,clock,player,t){
    catVisit(actors,clock);
    for(const a of actors){
      if(!a.task)continue;
      a.lean=0;a.tender=false;a.bubble=0;
      if(a.task.secret){
        a.face=player?.x>577?'left':'right';
        a.bubble=player?.x<=577&&a.role==='mei'?1:0;
        continue;
      }
      passing(a,player,clock);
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
    if(atSafe(t)&&key!=='luna'&&phase===0){
      const first=key==='mei';
      return {site:'closet',x:first?636:655,y:first?158:165,secret:true,prop:'key',
        title:'In the closet',line:first?'Would you mind shutting the door?':'From the other side, Bun.',
        label:'What’s in the safe?',action:'safe-secret',pair:true,left:first,other:first?'ramya':'mei'};
    }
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
    if(zone!=='rabbit'||t.bedtime||t.breakfast||!plans[role])return null;
    const task=plan(role,t);return {x:task.x,y:task.y,face:'down',task};
  }
  function attach(a,t,clock){
    a.task=a.anchor.task;a.phase=0;a.nextTask=clock+14+a.seat*4;a.rest=0;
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
    if(!a.task||a.walking||a.bed||a.trip)return;
    const {rect:r,ellipse:e}=p,x=Math.round(a.x),y=Math.round(a.y)-(a.role==='luna'?7:10);
    const ink='#392239',cream='#fff0c1',col='#d15d47';
    const frame=Math.floor(clock*3);
    if(a.task.prop==='purr'){
      if(frame%11<6)for(const i of [0,1])r(x+5+i*3,y-11-(frame+i)%3,1,2,'#ffe9aa');
      return;
    }
    if(a.task.secret&&a.face==='left')return;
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
    if(a.lean)return;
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
    if(last!==now)set('seen.'+a.role,now);
    if(a.role==='ramya'&&last&&(+new Date(now)-new Date(last))>=2*86400000){
      event('reunion','“WAMYA!” She made it across the hall before the suitcase did.');
      return 'Lulu saw me through the window and yelled “WAMYA!” She was trying to hug me through the glass.';
    }
  }
  function talk(a,t,zone,original,pillow){
    const key=a.role;
    if(!FarmLife.household||!plans[key])return false;
    const task=a.task||plan(key,t);
    const own=FarmKeepsakes.learned(key,t,!!pillow);
    const first=own||pillow||greeted(a,t)||later(key);
    const older=key==='luna'&&get('age',3)>3;
    const visit=older&&get('age')>=8&&({school:'I let the little ones put the pictures in their own order. They came up with a better ending.',panera:'I’ve almost got it. The moon’s supposed to come up just as the cat goes to sleep.',upstairs:'I can hear you all the way down the hall. You can come in.'})[zone];
    const line=first&&(!older||own)?first:(older?visit||FarmLulu.grownLine():key==='mei'&&t.breakfast?'The other side of the pancake looks like a rabbit. This side looks like the rabbit after it’s been run over.':task.line);
    const other=a.task?.other,childPair=key==='luna'||other==='luna';
    const pair=a.task?.pair&&!a.trip&&FarmGame.inspect().actors.some(b=>b.role===other&&b.partner===key&&!b.trip&&Math.hypot(b.x-a.x,b.y-a.y)<28);
    const listen=pair&&!task.secret&&['What are you two talking about?',()=>childPair?familyMoment(key==='luna'?other:key):exchange(t),'overhear'];
    if(key==='luna')set('turn.lulucall',get('turn.lulucall',0)+1);
    const p=key==='luna'?[listen,
      [older?'What are you working on?':task.label,older?'growing':task.action,'join'],
      older&&get('age')>=8&&[get('age')===8?'Read her pictures':'See the theater','her-book','her-book'],
      !older&&['Play together','lab','play'],['Tell me something','words','words'],
      ['Hug',()=>affection(key,'hug'),'hug'],
      !older&&zone==='rabbit'&&['Up you go',()=>FarmGame.carry(a.id),'carry']
    ]:[
      listen,
      !pillow&&[task.label,task.action,'join'],
      [pillow?'Pillow talk':'Ask what’s on her mind',()=>conversation(key,t,!!pillow),'talk'],
      ['Ask to see her phone',()=>open('borrow',key),'borrow'],
      ['Come closer',()=>affection(key,pillow?'bed':'hug'),'hug'],
      !pillow&&['How’s '+FarmKeepsakes.current(key,t).row[0]+' going?',()=>open('undertaking',key),'project'],
      !pillow&&['Have you seen…?',()=>find(key),'find']
    ];
    show(FarmLife.names[key],fine(pillow?'In the dark':older?'A possible afternoon':task.title)+say(key,line),
      [...p,original&&['More · usual greeting and messages',original,'original']],'talk');
    return true;
  }
  function conversation(key,t,bed){
    const q=turn(key+'.'+(bed?'pillow':'day'),key==='mei'?[
      ['I think I know when she’s about to invent a word. She looks at my mouth and then at the thing and then back at my mouth.','What did she call it?','She hasn’t said it yet. That’s the bit I’m trying to remember.','words'],
      ['Do you remember driving all that way and then we’d just sit and eat?','Where did the time go?','A lot of it went on the road, Bunny. I liked the eating part.','california'],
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
      ['I’ve been thinking about the end of that story where the two of them finally…','Finally what?','…','couch']
    ]);
    show(bed?'One more thing':'A minute together',say(key,q[0]),[[q[1],()=>{
      event('line-'+key+'-'+q[3],q[2]==='…'?'The sentence Ramya finished in her sleep.':FarmLife.names[key]+' — '+q[2]);
      show('A minute later',say(key,q[2]),[['Keep that thought',q[3]],['Stay quiet',closeModal]]);
    }],['Sit with her',()=>affection(key,bed?'bed':'hug')]]);
  }
  function affection(key,mode){
    const root=show(mode==='bed'?'Under the same blanket':'A little closer',
      canvas(132,61,'Two people resting together')+
      text(key==='luna'?'She pats your back just as many times as you pat hers.':mode==='bed'?'A cold foot finds the warmest part of the bed. The three of you solve the problem without speaking.':
        key==='mei'?'Mei puts her forehead against yours for a moment.':'“Boop.” She stays there a little longer than the word takes.'),
      [['A little longer',()=>{root.querySelector('p').textContent=turn('affection',['The fridge kicks on in the other room.','A branch taps twice against the house.','A minute goes by. Nobody asks where it went.']);}],['Let go',closeModal]]);
    event('hug-'+key,'A quiet moment with '+FarmLife.names[key]+'.');hugScene(root,key,mode);
  }
  function hugScene(root,key,mode,partner){
    const people=mode==='bed'||mode==='couch'?['mei','jason','ramya']:[partner||FarmLife.role,key];
    const faces=people.map(k=>{
      const a=AvatarMaker.namedPreset(k,k==='jason'?'Male':'Female');
      return FarmSprites.create(FarmYears.visual({appearance:a},k).appearance,0,k==='luna'?FarmYears.age():null,false);
    });
    animate(root,({rect:r,ellipse:e},n,d)=>{
      const bed=mode==='bed';
      r(0,0,132,61,bed?'#373350':'#79a9a0');r(0,43,132,18,bed?'#423356':'#ac6d4d');
      for(let j=0;j<4;j++)r(0,43+j*5,132,1,'#38213566');
      for(const x of [6,102]){r(x,5,24,26,'#63353d');r(x+2,7,20,22,'#273359');e(x+8,13,4,4,'#fff39f');r(x+11,7,2,22,'#936345');r(x+2,17,20,2,'#936345');}
      r(33,24,66,29,'#553448');r(35,25,62,24,bed?'#625282':'#bb5c54');
      faces.forEach((f,i)=>{
        const offset=i-(people.length-1)/2,dist=bed||mode==='couch'?18:Math.max(12,29-n*2);
        d.drawImage(f.frame(bed||mode==='couch'?'down':i?'left':'right',0),Math.round(54+dist*offset),15+Math.round(Math.sin(n/4+i)));
      });
      if(bed){r(34,36,64,15,'#8870ab');r(34,35,64,3,'#d4b8ec');for(let x=38;x<95;x+=7)r(x,41,4,4,'#ab8ec8');}
      if(n>6){const y=6+Math.round(Math.sin(n*.36));for(let j=0;j<4;j++)r(62+j,y+j,8-2*j,1,'#ff7a72');r(63,y-1,2,1,'#ff7a72');r(67,y-1,2,1,'#ff7a72');}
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
    const date=today(t),bucket=date+' '+Math.floor(t.minutes/180);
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
    if(t.bedtime&&t.day%9===3&&get('hidRemote')!==date){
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
    const positions=things();
    if(materialsReady(positions)&&point.x>=261&&point.x<304&&point.y>=253&&point.y<=282)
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
    }
    if(ready)FarmHabits.smallFort(p,clock);
    if(get('wrap',false))for(let i=0;i<9;i++)r(95+i,163,1,10,i%2?'#ec7679':'#84b3dc');
    if(get('art')){r(17,36,10,12,'#fff7df');r(21,35,3,3,'#db5e5d');FarmLulu.tiny(r,18,39);}
    if(t.minutes>=480&&t.minutes<1215&&get('deliveryDay')!==today(t)){
      r(201,304,18,13,'#844432');r(202,305,16,10,'#dda869');r(208,305,4,10,'#f7e39b');
      if(Math.floor(clock*2)%3===0){r(208,294,3,6,'#ffe485');r(208,301,3,1,'#fffdd0');}
    }
  }
  function find(role){
    const items=things(),movers=get('movedBy',{});
    show('Where is it?',say(role,role==='mei'?'Which one?':'Let me think.'),Object.keys(stuff).map(id=>[
      stuff[id][0],()=>{
        const s=items[id];
        const message=s==='your pocket'?'Check your pocket, Bunny.':s==='in use'?'It’s in your hand.':movers[id]===role?'I moved it. Try '+s+'.':'Last time I saw it? Try '+s+'.';
        show('Have you seen '+stuff[id][0]+'?',say(role,message),[['Look around',()=>house(s)],['Ask about something else',()=>find(role)]]);
      },id]));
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
      const who=owner?(owner===FarmLife.role?'You put it here.':FarmLife.names[owner]+' was here.'):'';
      scene(stuff[k][0],[(clues[k]||'You find it by '+s+'.'),who].filter(Boolean),[
        k==='book'&&['Read it','math'],k==='remote'&&['Put it by the bed',()=>move(k,'the nightstand')],
        !pocket&&['Pick it up',()=>move(k,'your pocket'),'take'],
        pocket&&pocket!==k&&['Leave '+stuff[pocket][0]+' and take this',()=>{
          moveItem(pocket,s,FarmLife.role);move(k,'your pocket');
        },'swap'],
        materials.includes(k)&&FarmLife.household&&['What’s it for?',supplies,'plans'],
        ['Leave it here',()=>house(s)]]);
    },k];
    if(what&&items.includes(what))return pick(what)[1]();
    if(where&&Object.values(positions).includes(where)||shelves[where]){
      const held=where==='your pocket';
      show(held?'In your pocket':where,text(held?'You’re carrying '+stuff[pocket][0]+'.':'You can still see a little ring where a glass once stood.'),
        [pocket&&gathering&&materials.includes(pocket)&&held&&FarmGame.inspect().area==='rabbit'&&walkBack,
          pocket&&gathering&&materials.includes(pocket)&&held&&['Lay it on the rug',()=>move(pocket,rug),'lay'],
          pocket&&shelves[where]&&['Leave '+stuff[pocket][0]+' here',()=>move(pocket,where),'put'],
          where===rug&&['What they’re making',supplies,'plans'],
          ...items.filter(id=>positions[id]===where&&!held).map(pick),
          ['Elsewhere in the house',()=>house(),'elsewhere']]);
      return;
    }
    show('Around the house',text(pocket?'You’re carrying '+stuff[pocket][0]+'.':'The things we put down without thinking.'),
      [FarmLife.household&&[get('thirdWindow')?'Climb inside the third window':'A note from Mei and Ramya',supplies,'plans'],
       get('thingPath',[]).length&&['Who put that there?',history,'trail'],
       ...[...new Set([...Object.keys(shelves),...Object.values(positions)])].filter(k=>k!=='your pocket').map(s=>[s,()=>house(s),null,items.filter(k=>positions[k]===s).map(k=>stuff[k][0]).join(' · ')])]);
  }
  function history(){
    const path=get('thingPath',[]);
    const list=path.map(({id,from,place,who,at})=>{
      const start=from==='your pocket'?'out of a pocket':'from '+from;
      const end=place==='your pocket'?'into a pocket':'to '+place;
      return '<div class="life-paper">'+fine(at)+text((FarmLife.names[who]||'Somebody')+' took '+stuff[id][0]+' '+start+' '+end+'.')+'</div>';
    });
    show('Who put that there?',list.join(''),[['Go looking',()=>house()]]);
  }
  function supplies(){
    if(!FarmLife.household)return;
    if(FarmYears.future()){
      if(get('thirdWindow'))return FarmHabits.inside();
      return scene('On the back of a label','In Mei’s handwriting, “Can we get a whole room into this box?” A smaller hand has put a tick beside the question.',[['Look for the box at three',()=>open('era',3)]]);
    }
    if(!get('collectWindow'))set('collectWindow',true);
    const obj=things(),packed=materials.filter(k=>obj[k]===rug);
    if(packed.length===materials.length)return FarmHabits.inside();
    const root=show('The third window',canvas(148,70,'A fort coming together in the library')+
      (packed.length===0?say('mei','We have a hole in a box and an idea. Can you bring these to the rug in the library?'):
      packed.length===1?say('ramya','The box keeps shrinking. Or there are more of us in here than we planned for.'):
      say('mei','If you can see your hand in here, it’s too bright.'))+
      fine('One thing at a time. You can tap the objects in the house too.'),[
        ...materials.filter(k=>!packed.includes(k)).map(k=>{
          const carried=obj[k]==='your pocket';
          return [carried?'Leave '+stuff[k][0]+' on the rug':stuff[k][0],()=>{
            if(carried){moveItem(k,rug,FarmLife.role);supplies();}else house(obj[k],k);
          },'bring-'+k,carried?'Here in the library':obj[k]];
        }),
        ['The rest of the house',()=>house(),'elsewhere'],
        ['Leave them to it',closeModal]]);
    FarmHabits.fort(root,packed);
  }
  const fridgeRows=[
    ['Top shelf','For everybody',['Milk','Strawberries','Half a watermelon','A jar with one pickle left']],
    ['The little shelf','Ask first',['Mei’s tea','Ramya’s leftovers','Lulu’s chocolate milk','Jason’s increasingly theoretical sandwich']],
    ['Back of the drawer','Origins uncertain',['An optimistically sealed container','The thing from California','A very old lemon']]
  ];
  function fridge(){
    const eaten=get('eaten',[]),bought=state.farm?.pantry||[];
    const root=show('The refrigerator',canvas(152,84,'Three shelves, a jug of milk, bottles, strawberries and leftovers')+
      fridgeRows.map(([s,who,items])=>'<div class="life-paper"><b>'+s+'</b> · '+who+text(items.filter(i=>!eaten.includes(i)).join(' · ')||'Just the little light.')+'</div>').join('')+
      (bought.length?fine('From H-E-B · '+bought.slice(-7).join(', ')):'')+fine('Shopping list · '+(eaten.join(' · ')||'eggs, bread, something for the cat')),
      [['Get something',()=>show('Take out…','',fridgeRows.flatMap(([s,w,items],i)=>items.filter(k=>!eaten.includes(k)).map(k=>[k,()=>{
        if(i===2)return scene('At the very back',k==='The thing from California'?'There’s a piece of masking tape with an E on it. Escondido? Eggs? Neither of you wants to open it.':'The container gives a little when you press it. You put it back.',[['Close the drawer',fridge],['Remember the old kitchen','escondido']]);
        const take=()=>{set('eaten',[...eaten,k]);event('fridge','You made a shopping list on the back of an envelope.');fridge();};
        if(i===1)scene('Ask first','You hold it up. From the other room, “Leave me half.”',[['Split it',take],['Save it',fridge]]);else take();
      }]))),'take-food'],eaten.length&&['Put the groceries away',()=>{set('eaten',[]);fridge();}],
      ['See the drawings','gallery'],['Sit down to eat','table']],'fridge');
    animate(root,({rect:r,ellipse:e})=>{
      r(0,0,152,84,'#417277');r(4,3,144,78,'#a7d8cc');r(9,6,134,71,'#f6f8df');
      fridgeRows.forEach((row,i)=>{
        const y=26+24*i;r(7,y,138,3,'#88bdb6');r(8,y,136,1,'#fff');
        row[2].forEach((k,j)=>{
          if(eaten.includes(k))return;
          const x=25+33*j;
          if(i===0&&j===1){for(let a=0;a<5;a++){e(x-7+a*4,y-5-a%2*4,4,4,'#de5044');r(x-8+a*4,y-9-a%2*4,3,2,'#377b42');}return;}
          if(j===0||j===2&&i===1){r(x-6,y-15,12,15,'#4b839b');r(x-5,y-14,10,13,i===1?'#b57853':'#fffeff');r(x-4,y-19,8,4,'#e1604c');r(x-5,y-10,10,5,'#7fc3af');}
          else{r(x-11,y-10,22,10,'#b9896b');r(x-10,y-8,20,7,i===2?'#91a463':'#ffbd54');r(x-12,y-12,24,3,'#528d86');r(x-7,y-7,13,5,'#fff1bf');}
        });
      });
    },0);
  }
  function door(){
    const t=FarmDay.time();
    if(t.minutes<480||t.minutes>=1215)return scene('The front step','A moth is working on the porch light. A quiet street beyond.',[['Check the morning post','calendar'],['Look at the stars','radical']]);
    if(get('deliveryDay')===today(t))return scene('The front step','Just an empty square where the parcel kept the dust off.',[['Sort the boxes',()=>house('the pile by the steps')],['Take a walk','map']]);
    const events=[
      ['A reader','An envelope addressed to the author. “I got to the last page. My kid wants to know what happens if the wind blows the other way. We’re going to go find out.”','reader','Show me that page','math'],
      ['Some assembly required','The box is completely empty except for a smaller box and a diagram of how to open the first one.','parcel','See who ordered this','family'],
      ['Delivery','Mei swears the pattern is different. She is correct.','package','Compare them','wraps'],
      ['A visitor','Grandma is here with an envelope of photographs. She thinks she remembers the dog.','photos','Sit down with her','grandma'],
      ['Solar panels','He has a clipboard and your roof already drawn on it. You end up talking about the angle of the sun until his ride comes.','solar','Try the light experiment','light'],
      ['An extra chair','One of the preschool families brought dinner. They’ve been trying to meet you for weeks.','dinner','Pull up a chair','table'],
      ['A bag of takeout','The note says “I put the extra ketchup in the other bag.” There is only one bag.','supper','Put it in the fridge','fridge']
    ];
    const [title,body,id,label,go]=get('firstCopy')?events[get('visits',0)%events.length]:
      ['Author copy','A box just the width of the book. It takes three tries to get your finger under the tape. There it is. The whole thing weighs something.','firstCopy','Open the book','we'];
    show('Someone at the door',text('Two little knocks.'),[['Open the door',()=>{
      set('deliveryDay',today(t));set(id,true);set('visits',get('visits',0)+Number(id!=='firstCopy'));
      event('door-'+id,body);scene(title,body,[[label,go],['Bring it inside',closeModal]]);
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
      [count<8&&['Pull up a chair for '+guests[count],()=>table(count+1,phase),'invite'],count>2&&['Make the table smaller',()=>table(count-1,phase),'less'],['Stay for another story',()=>table(count,phase+1)],['Bring the board to the table','duet','duet'],['Who first asked this?','mail'],['Ask Grandma','ask-grandma','grandma']]);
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
    const root=show('Just look at the back',canvas(128,60,'Handwoven fabric with a reversible figure')+say('mei','This one is '+pattern+'. Completely different.'),
      [['Turn it over',()=>{set('weft',!get('weft',false));wraps();}],['Compare the next one',()=>{set('wrapIndex',(n+1)%4);wraps();}],['Weave a new one','workshop']]);
    animate(root,({rect:r})=>{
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
      [['Tell me what I missed',()=>exchange(FarmDay.time())],['Play a game on the rug','duet','duet'],['Stay for a song','song'],['Fold the blanket',()=>house('the sofa')]]);
    hugScene(root,'ramya','couch');event('couch','The book stayed on the same page for six minutes.');
  }
  function remote(){
    const place=get('objects',{}).remote;
    if(!place||['the nightstand','in use','your pocket'].includes(place))return false;
    const sites=['under the quilt','behind Mei’s pillow','in the toy basket'];
    const search=(tried=[])=>show('Where’s the remote?',text(tried.length?'Nothing here. Try somewhere else.':'The last person to touch it was considerably shorter than the rest of you.'),
      sites.filter(k=>!tried.includes(k)).map(s=>[s,()=>{
        if(s!==place)return search([...tried,s]);
        set('objects',{...get('objects'),remote:'in use'});event('remote','We found the remote '+s+'.');FarmOutings.tv();
      }]));
    if(!sites.includes(place))return false;
    search();return true;
  }
  function look(t,zone,now){
    const id=t.id;
    if(['library','art','bear'].includes(id)&&FarmDay.clue()?.id===id){
      FarmDay.look(t);
      const b=document.createElement('button');b.className='btn';b.type='button';b.textContent=id==='library'?'Open a book':id==='art'?'Draw with Lulu':'Listen to the toy phone';
      b.onclick=()=>open(({library:'library',art:'draw',bear:'toy'})[id]);modal.querySelector('#editor').appendChild(b);return true;
    }
    if(id==='safe'&&atSafe(now)&&FarmGame.inspect().actors.filter(a=>a.activity==='In the closet').length===2)safe();
    else if(id.startsWith('item-')&&FarmLife.household)house(null,id.slice(5));
    else if(id==='third-window')supplies();
    else if(id==='papers'&&get('collectWindow')&&materials.some(k=>things()[k]==='your pocket'))house(rug);
    else if(id==='library')open('library');
    else if(id.startsWith('desk-'))open('laptop');
    else if(id==='car'&&FarmLife.household){open('police',t);}
    else if(id==='toys'||id==='art')open('draw');
    else if(id==='aquarium')open('fish');
    else if(id==='tree')open('years');
    else if(id==='kitchen')open('kitchen');
    else if(id==='bear')open('toy');
    else if(['fridge','lab','toy','years','capsule','doorbell','mark','table','couch','papers','ideas','gallery'].includes(id))open(id);
    else return false;
    return true;
  }
  function kitchen(){
    const root=show('While the kettle boils',canvas(128,52,'A little kettle in the light of the kitchen window')+
      text(FarmDay.time().minutes<390?'For a minute the fridge is the only thing awake with you.':'Four cups. The smallest one has handles on both sides.'),
      [['Put coffee on',()=>{event('coffee','Before anybody came down, coffee.');scene('A small kitchen','There’s enough time to read a page or two.',[['Open a book','library'],['Work on a sentence','editor'],['Stay with the quiet',closeModal]]);}],['Make a pot of tea','radical'],FarmLife.household&&['The kitchen window','afternoon','afternoon'],['Open the refrigerator','fridge'],['Play with light','light']]);
    animate(root,({rect:r,ellipse:e},n)=>{
      r(0,0,128,52,'#ba7350');r(4,3,120,33,'#543444');
      r(7,5,114,29,FarmDay.time().night?'#3b355a':'#e99c65');e(92,14,7,7,'#ffe595');
      for(let i=0;i<20;i++){r(7+6*i,25+Math.round(Math.sin(i*4)*3),6,9,'#41584d');}
      for(let x=14;x<128;x+=27)r(x,5,3,29,'#624246');
      r(0,34,128,18,'#745040');r(0,34,128,2,'#d9a561');
      for(let x=19;x<67;x+=13)r(x,33,8,9,'#f4c388');
      e(91,36,15,10,'#a43e33');r(82,25,19,3,'#f5b14d');r(71,29,10,5,'#b94a37');
      for(let i=0;i<3;i++){const d=(n+i*7)%20;e(73+Math.round(3*Math.sin(d/4)),27-d,2,2,'#fffdd699');}
    });
  }
  FarmLife.register({'safe-secret':safe,'third-window':supplies,doorbell:door,table,couch,wraps,fridge,papers:house,kitchen,song:()=>FarmDevices.home('mei')});
  return {touch,sleepIn:FarmNight.sleepIn,quilt:FarmNight.quilt,snuggle:FarmNight.snuggle,beat,position,attach,routine,arrive,item,talk,look,hugScene,affection,rearrange,decorate,remote,exchange};
})();
