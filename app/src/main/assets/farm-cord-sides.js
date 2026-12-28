/* The second walker and two small detours. The exchange never quite
   explains which side of the telephone the player is walking on. */
'use strict';
window.FarmCordSides=H=>{
  const {A,s,age,write,play,ring,codes,where,page,refresh,tap,paint,still,text,fine,info,
    route,go,phone,stay,folded,choice,pad}=H;
  const {ink,deep,indigo,blue,slate,iris,lav,light,cream,gold,amber,rust,red,pink,rose,wine,violet,
    ocean,pool,sea,ice,pine,fern,mint,leaf,oak,cedar,wood,sand}=A.palette;
  const {event}=FarmPage;
  const stamp=i=>[0,1,3,3,0,1][i];
  const mate=i=>[4,5,3,2,0,1][i];
  const side=i=>i<3?'left':'right';
  const place=i=>pad(i<3?0:1,i%3);
  const label=i=>codes[stamp(i)]+' · '+side(i);
  let avatar,profile,avatarAge;
  function companion(){
    if(!avatar||profile!==FarmLife.profile||avatarAge!==age()){
      profile=FarmLife.profile;avatarAge=age();
      const person=FarmYears.player(profile,'cord-stairs');
      const appearance=typeof appearanceFor==='function'?appearanceFor(person):person.appearance||{};
      avatar=FarmSprites.create(appearance,Number(person.avatar)||0,person.age||null,false);
    }
    return avatar;
  }
  function leader({k,player,clock,q,a,d,sprites}){
    if(!q.started||q.held!=null&&k!=='stairs')return;
    const parked=k==='stairs'&&q.held!=null;
    const u=Math.round(player.x),v=Math.round(player.y),f=player.face||'down';
    const anchor=parked?place(q.held):null;
    const x=anchor?.x??(u+(f==='left'&&u<428||u<30?17:-17));
    const y=anchor?.y??Math.min(v+4,286);
    const face=parked?(q.held<3?'right':'left'):f,step=!parked&&player.walking;
    A.lead(a,x,y-6,u,v-6,clock*3,red,parked?Math.min(12,Math.abs(x-u)/8):4);
    sprites.push({y,draw:()=>{
      if(q.folded){
        const frame=companion().frame(face,step?1+Math.floor(player.stride/6)%4:0);
        d.drawImage(frame,x-12,y-31);
      }else A.fold(a,x,y,face,clock*5,step);
    }});
  }

  // Each pair physically spans one stair. A walker always has the option
  // to let go or to come back on another night in exactly the same state.
  function sketch(a,n){
    const q=s(),{r,e,box,line}=a;
    A.sky(a,A.w,A.h,1);
    r(53,0,70,A.h,ocean);
    for(let j=0;j<20;j++)r(57+A.noise(j,22)%52+A.wave(j+n*.2,2),A.noise(76,j)%103,8,1,sea);
    for(let i=0;i<3;i++){
      const lit=q.grips?.includes(stamp(i));
      const y=19+i*33,u=19+(mate(i)%3)*33;
      const held=q.held===i||q.held===mate(i);
      line(32,y,144,u,ink,lit?7:3);
      line(32,y,144,u,lit?gold:held?pink:slate,lit?4:2);
    }
    for(let i=0;i<6;i++){
      const x=i<3?31:145,y=19+(i%3)*33;
      if(q.held===i)e(x,y,15,15,pink);
      if(q.held===mate(i))e(x,y,15+A.wave(.35*n),15,cream);
      A.key(a,x,y,stamp(i),q.grips?.includes(stamp(i)),n);
    }
    A.fold(a,88,88,'left',n,true);
  }
  const walk=i=>['Walk to '+label(i),()=>{closeModal();FarmGame.walkTo({kind:'look',id:'grip'+i});},'cross'];
  const release=['Call the other walker back',()=>{
    const before=!!s().beforeFold;
    if(write({held:null,folded:before}))closeModal();
  },'release'];
  function stairs(){
    const q=s();
    if(!q.dialed)return info('A quiet stair','There are two pairs of footprints, one on either side of the dial. Find the four keys and call the number from the toy.',[
      route('office','Find the dial'),['Show me the keys',phone,'keys']
    ],sketch);
    if(q.paired)return info('The three crossings','Under the water you can still hear someone counting steps. A receiver is ringing above the rail.',[
      route('far','Up the last few steps')],sketch);
    const here=where()==='stairs';
    const i=q.held!=null?mate(q.held):[0,1,2].find(i=>!q.grips?.includes(stamp(i)));
    info('The double stair',[
      q.held!=null?'The other walker is at '+label(q.held)+'. Find the same mark on the opposite bank.':
        'Each mark has a twin across the water. Leave one walker on a mark, then walk the other to its twin. Each crossing moves the bridges.',
      (q.grips?.length||0)+' / 3 crossings. '+(here?'Try the '+label(i)+'.':'The first step is at the top of the exchange.')
    ],[here?walk(i):route('stairs','To the double stair'),q.held!=null&&release],sketch);
  }
  function grip(i){
    const q=s(),j=q.held,grips=q.grips||[],icon=stamp(i);
    if(!q.dialed||q.paired)return stairs();
    if(grips.includes(icon))return info(label(i),'Warm underfoot. You can already hear the other side through this one.',[
      ['Read the stair rail',stairs,'rail']
    ],sketch);
    if(j==null)return info(label(i),folded()?
      'The floor hums under my paper feet. I think it will bear my weight.':
      'I stand on the mark. The paper leans against my leg and begins to unfold.',[
        ['Hold this side',()=>{
          if(!write({held:i,beforeFold:folded(),folded:!folded()}))return;
          ring([icon]);closeModal();
        },'hold','Now walk the other person to '+label(mate(i))+'.'],
        ['Read the stair rail',stairs,'rail']
      ],sketch);
    if(mate(j)!==i)return info(label(i),i===j?'Somebody is standing here already. Which one of us is it?':
      'Two different sounds. The one at the far end is '+codes[stamp(j)].toLowerCase()+'.',[
        walk(mate(j)),release
      ],sketch);
    info('One more step','When one of you lifts a foot, so does the other. Make the same sound at exactly the same time.',[
      ['Step down together',()=>{
        const next=[...grips,icon],paired=next.length===3;
        if(!write({grips:next,held:null,folded:!!q.beforeFold,paired}))return;
        ring([icon,icon,2]);FarmGame.recast();
        if(paired)event('receiver-stairs','We traded places three times. Only one of us could feel the water.');
        info(paired?'The last stair':'A stair turns over',paired?
          'The third stair is the width of a hallway. From where we stand, it looks a very long way across.':
          'The bridges are now somewhere else. '+next.length+' / 3 crossings.',[
            paired?route('far','Cross the hall'):['Find the next pair',stairs,'rail']
          ],sketch);
      },'together'],release
    ],sketch);
  }

  // Roxy runs five posts while Petie runs seven. No timing is required.
  // The little chalkboard tests possible next calls from the current posts.
  function laps(){
    const goal=[2,5],start=[0,0],span=[5,7];
    const step=(p,id)=>[(p[0]+(id?2:1))%5,(p[1]+(id?1:2))%7];
    const good=p=>p.every((v,i)=>v===goal[i]);
    const solve=p=>{
      const seen=new Set(),queue=[[p,[]]];
      for(const [pos,calls] of queue){
        if(good(pos))return calls;
        if(seen.has(pos.join()))continue;
        seen.add(pos.join());
        for(const id of [0,1])queue.push([step(pos,id),[...calls,id]]);
      }
    };
    const names=['Clap','Whistle'];
    const root=page('The fence committee','Two terriers run clockwise around five and seven posts. Two posts carry gold bells.');
    const path=[start],last=()=>path[path.length-1];
    const move=id=>{
      if(good(last()))return;
      path.push(step(last(),id));play(id?[4,9]:[2,0]);render();
    };
    function render(hint=false){
      const p=last(),ok=good(p);
      refresh(root,fine('Roxy · '+(p[0]+1)+' of 5    /    Petie · '+(p[1]+1)+' of 7')+
        text(ok?'For one second the two bells strike together. Something falls from the sky.':
          'Get both to the gold posts at once. Roxy wants 3, Petie wants 6. After the last post they go around again.')+
        (hint&&!ok?fine('Roxy scratches a suggestion in the dirt. '+names[solve(p)[0]]+' next. '+solve(p).length+' calls to go.'):''),
        ok?[]:[
          ['Clap',()=>move(0),'clap','Roxy +1 · Petie +2'],
          ['Whistle',()=>move(1),'whistle','Roxy +2 · Petie +1']
        ],2,[
          ok&&['Catch it',()=>prize('wire'),'catch'],
          path.length>1&&['One call back',()=>{path.pop();render();},'undo'],
          path.length>1&&['Back to 1',()=>{path.splice(1);render();},'again'],
          !ok&&['Ask Roxy',()=>render(true),'hint']
        ]);
    }
    render();
    paint(root,(a,n,d)=>{
      const {r,e,text,line,box}=a;
      A.sky(a,A.w,38,1);r(0,34,A.w,70,pine);
      for(let i=0;i<34;i++)r(A.noise(42,i)%176,35+A.noise(i,66)%70,2,2,fern);
      const p=last();
      for(let i=0;i<2;i++){
        const u=i?132:43,v=53;
        const pos=j=>[u+A.wave((j/span[i])*Math.PI*2,32),v-A.wave((j/span[i]+.25)*Math.PI*2,32)];
        e(u,v,38,38,ink);e(u,v,36,36,fern);e(u,v,29,29,pine);
        for(let j=0;j<span[i];j++){
          const [x,y]=pos(j);
          e(x,y,9,9,ink);e(x,y,8,8,j===goal[i]?gold:j===p[i]?ice:sand);
          text(x,y-2,String(j+1),ink);
          if(j===goal[i]){
            e(x,y,10,10,gold);e(x,y,8,8,ink);e(x,y,6,6,gold);
            text(x,y-2,String(j+1),ink);
          }
        }
        const [x,y]=pos(p[i]);
        A.lead(a,u,v,x,y,n,red,2);
        e(x,y,6,6,cream);text(x,y-2,String(p[i]+1),ink);
        A.pup(a,d,i?'petie':'roxy',Math.round((2*u+x)/3),Math.round((2*v+y)/3)+10,i?'left':'right',good(p)?1+(Math.floor(n/2)%4):0);
        box(u-18,92,37,11,deep,ink,lav);text(u,95,i?'PETIE':'ROXY',light);
      }
      if(good(p))A.lead(a,42,6,132,6,n*.4,red,25);
    });
  }
  function portrait(id){
    return (a,n,d)=>{
      A.section(a,n,id==='whiskers'?'office':'field');
      A.pup(a,d,id,125,91,'left',Math.floor(n/5)%3,2);
    };
  }
  const run=['Try two signals',laps,'race'];
  const read=['See the other side of the ledger',ledger,'ledger'];
  function pet(id){
    if(id==='whiskers')return info('The operator',[
      'He takes the plug out of his mouth. This is evidently the official signal that it’s your turn to speak.',
      s().fifth?'Whiskers has folded the page back over the key.':'Four keys, four holes. Why is there a fifth plug?'
    ],[read,route('field','Ask the other dogs')],portrait(id));
    const roxy=id==='roxy';
    info(roxy?'Roxy':'Petie',roxy?
      'She has made a small hole in the fence, through which she is watching you stand outside it. A tube sock comes through the hole.':
      'There are seven bite marks down the length of the stick. He has used the same one twice to make the eighth.',[
        run,['An old photograph',()=>FarmBriar.visit(roxy?'yard':'barn'),'negative']
      ],portrait(id));
  }
  function field(id){
    if(id==='bar')return s().wire?prize('wire'):laps();
    const [title,line,who]={
      gate:['A model fence','Five white posts in a circle. Roxy is trying to set a personal best for entering the yard.','roxy'],
      barn:['A long way from the barn','The end of a stick is holding the door open. Both hinges are on the same side as the handle.','petie'],
      mail:['A one-way windsock','A very long sock. There is a hole at each end. Somebody has pulled the telephone cord right through it.','roxy'],
      print:['Minutes of the meeting','It is moved that when Roxy reaches the third post and Petie the sixth, the two lines be put through. Carried unanimously, by mouth.','petie']
    }[id];
    info(title,line,[run,['Call '+(who==='roxy'?'Roxy':'Petie'),()=>pet(who),'dog']],portrait(who));
  }

  // A drawing stays in the save it came from. The six tiny page numbers
  // make the picture solvable even with just one crayon mark on the page.
  const first=[3,5,0,1,4,2];
  const puzzle=['Fit the drawing together',pieces,'pieces'];
  function framed(a,n,d){
    A.sky(a,A.w,A.h,3);A.frame(a,d,88,49,2,s().cells);
    A.fold(a,31,97,'right',n,true);
  }
  function pieces(){
    const root=page('A fold in the sky','Six numbered pieces of a picture. Put them in order across two rows.');
    const base=A.picture(s().cells),order=[...(s().cut||first)];
    const done=()=>order.every((j,i)=>j===i);
    let selected=null,looking=false;
    function swap(i){
      if(done())return;
      looking=false;
      if(selected==null)selected=i;
      else{
        [order[i],order[selected]]=[order[selected],order[i]];selected=null;
        write({cut:order});
      }
      ring([order[i]%4]);update();
    }
    function update(){
      const ok=done(),loc=selected!=null?order[selected]+1:0;
      refresh(root,text(ok?'One stubborn seam remains. It runs exactly down a line which was there before the paper was cut.':
        looking?s().drawing:
        loc?'You have piece '+loc+'. Pick a second piece and they’ll trade places.':
          'Pick two scraps to swap them. Put 1, 2, 3 on the first row and 4, 5, 6 underneath.')+
        fine(ok?'Turn the picture over.':order.filter((j,i)=>j===i).length+' of 6 in the right place.'),
        ok||looking?[]:order.map((j,i)=>['Piece '+(j+1),()=>swap(i),'scrap'+i]),3,[
          ok&&['Look behind it',()=>prize('ink'),'turn'],
          !ok&&[looking?'Back to the pieces':'See the whole picture',()=>{looking=!looking;update();},'look'],
          !ok&&['Gather up the scraps',()=>{order.splice(0,6,...first);selected=null;looking=false;write({cut:order});update();},'reset']
        ],selected==null?[]:['scrap'+selected]);
    }
    update();
    const c=paint(root,(a,n,d)=>{
      if(done()||looking)return framed(a,n,d);
      const {r,e,box,text}=a;
      r(0,0,A.w,A.h,oak);for(let y=0;y<A.h;y+=8)r(0,y,A.w,1,cedar);
      for(let i=0;i<6;i++){
        const j=order[i],x=21+(i%3)*51,y=4+50*Math.floor(i/3);
        const c=selected===i?gold:i===j?mint:cream;
        box(x-4,y-4,40,40,c,ink,light);
        d.drawImage(base,(j%3)*16,Math.floor(j/3)*16,16,16,x,y,32,32);
        box(x+8,y+29,16,12,selected===i?red:deep,ink,cream);
        text(x+16,y+33,String(j+1),light);
      }
    });
    tap(c,(x,y)=>{if(!looking&&x>11&&x<165)swap(Math.min(2,Math.floor((x-11)/51))+(y>49?3:0));});
  }
  function paper(id){
    const q=s();
    if(id==='glass')return q.ink?prize('ink'):pieces();
    if(id==='rack')return info('A print, still drying',q.drawing,[puzzle,choice('house')],framed);
    if(id==='rules')return info('Two rules for turning into paper',[
      'First, get somebody to hold one corner while you go under.',
      'Second, no matter how thoroughly you are folded, you will always be the same size when you open.'
    ],[['Trade places',H.lead,'change'],puzzle]);
    if(id==='stack')return info('The paste pot',[
      'A spoon stands straight up in the paste. It has preserved a perfect reflection of the face that was looking down when the paste set.',
      'On closer inspection it is mostly nostril.'
    ],[puzzle,choice('cup')]);
    info('No stamp',q.ink?[
      'The address is written on the wrong side. The little walker fits herself inside and sticks one foot back out.',
      'For walking. In case they don’t collect on Sundays.'
    ]:'On the front, in purple, “To anyone downstairs.” The envelope has an extra flap for returning the sky.',[puzzle,choice('office')]);
  }
  function prize(id){
    const wire=id==='wire';
    if(!s()[id]){
      if(!write({[id]:true}))return;
      event('receiver-'+id,wire?'The two dogs ran into each other’s time. A slender bit of wire came down.':
        'There was a number on the back of the drawing. It looked like half a circle.');
      play(wire?[0,2,7,9,12]:[0,2,9,7,12]);
      FarmGame.recast();
    }
    const both=s().wire&&s().ink;
    info(wire?'A curl of wire':'A curl of pencil',[
      wire?'A thin loop of copper. Someone with very small teeth has bitten through it in the middle.':
        'The graphite follows the grain of the paper in a long, slow curve before it runs off the page.',
      both?'Side by side, they make a perfect ring. Whiskers in the exchange has been keeping a place for it.':
        wire?'There’s a second half on a piece of paper. See the folding table on the other shore.':
          'Deep indentations at both ends. The other half seems to have teeth. Try the field.'
    ],[both?route('office','Find the book by Whiskers'):choice(wire?'paper':'field'),both&&read,wire&&run],
    (a,n,d)=>{
      if(wire)portrait('roxy')(a,n,d);else framed(a,n,d);
      const {e,line}=a;
      e(88,47,24,24,indigo);e(88,47,22,22,deep);
      for(const i of [0,1])if(s()[i?'ink':'wire']){
        const gap=both?0:3;
        for(let j=0;j<18;j++){
          const arc=j=>[88+A.wave((i+j/18)*Math.PI,16)+(i?-gap:gap),47-A.wave((.5+i+j/18)*Math.PI,16)];
          line(...arc(j),...arc(j+1),i?ice:amber,3);
        }
      }
      if(both)e(88,47,4+A.wave(.21*n),4,cream);
    });
  }
  function ledger(){
    const q=s();
    if(!q.ink||!q.wire)return info('The book of wrong numbers',[
      'Call placed by one little girl to find out if it is raining down the hall. Call placed by one dog to find out if he is indoors.',
      'Below the last entry there’s a faint circle. Half of it looks chewed. The other half comes off on your thumb.'
    ],[!q.wire&&choice('field'),!q.ink&&choice('paper')],portrait('whiskers'));
    if(!q.answered)return info('An unfinished entry','The pieces fit into the cover exactly. The operator has his paw firmly on the book. “One call still in progress.”',[
      q.paired?route('far','Go to the other end'):['Read the handset',phone,'keys']
    ],portrait('whiskers'));
    function connect(){
      if(!s().fifth){
        if(!write({fifth:true}))return;
        event('receiver-gap','We tried a number with no sound in it. Everyone in the house was on the line.');
      }
      play([0,null,7,null,4]);
      info('A party line',[
        'At least six receivers come off their hooks. Under the bed. Out by the gates. A roof with three chimneys and two orange tails.',
        'Jing says, “If anyone has my cat, tell him his food’s getting cold.”',
        'There’s the sound of a scuffle and every receiver goes dead at once.'
      ],[route('cat','Find out what happened to Doctor'),route('far','Try the receiver again')],(a,n,d)=>{
        A.sky(a,A.w,A.h,2);A.receiver(a,89,81,n,5);A.lead(a,0,25,175,36,n,red,34);
        for(const [i,who] of ['petie','roxy','whiskers','doctor','solomon'].entries())A.pup(a,d,who,24+i*32,98,i<2?'right':'left',Math.floor(n/4+i)%4);
      });
    }
    info('A fifth key',q.fifth?'There’s a damp nose print where the fifth key used to be. Try pushing it again.':
      'Whiskers turns the ledger over. There is a little brass button on the bottom. Someone has printed a single round hole on it. The number for nobody in particular.',[
        ['Put a finger through the ring',connect,'fifth']
      ],portrait('whiskers'));
  }


  // The call is a decision, not a test. A message can travel in either
  // direction. Replay never silently changes the first answer.
  const replies={
    word:q=>['Say “'+q.word+'”','A little intake of breath. The same word comes back, pronounced quite differently. It sounds just as certain of itself.'],
    song:q=>['Play our number','I let each note fall all the way down the wire. Halfway through, someone joins in a third below.'],
    room:q=>['Hold it out to the room','A fork on a plate. Giggles in a room above this one. Somebody calls, “Do you want me to leave this light on?”'],
    wait:q=>['Leave it off the hook','A long pause. The paper sits down beside me. We let the phone listen to both of us getting comfortable.']
  };
  const messages={
    word:q=>'The word comes back first. “'+q.word+'” I had forgotten how it went up at the end when I was tired.',
    song:q=>'Four keys. A tiny pause after the third, exactly the way I used to play them. I know where to come in.',
    room:q=>'A plate, a fork. Somebody has just unloaded the dishwasher in the wrong order. I can smell the steam.',
    wait:q=>'The big, easy quiet of having somebody else in the room while I do my own thing.'
  };
  const answers={
    minute:'“I’ve got a minute. What are you making?”',
    soon:'“I’m on my way. You can start without me.”',
    stay:'I take my book out and turn to the place I marked on the bus. I put the phone on the chair beside me.'
  };
  function windowView(a,n,d){
    const q=s(),{r,e,box,line}=a,t=age()===28;
    const frames=[deep,violet,t?blue:cedar];
    r(0,0,A.w,A.h,frames[1]);
    for(let i=0;i<11;i++)r(i*17,0,8,83,frames[0]);
    box(46,3,85,76,oak,ink,wood);
    d.save();d.beginPath();d.rect(50,7,77,68);d.clip();d.translate(50,7);
    A.sky(a,77,67,t?3:1);A.moon(a,t?22:55,17,13,t?2:0);
    r(0,53,78,16,t?pine:indigo);r(0,53,78,2,t?mint:iris);
    if(!q.answered)A.fold(a,t?55:21,63,t?'left':'right',n,true);
    else A.cottage(a,t?49:27,62,red,n,true);
    d.restore();
    r(87,6,3,70,cedar);r(49,34,79,3,cedar);
    box(43,74,91,6,wood,ink,sand);r(0,84,A.w,20,oak);
    for(const x of [0,115])for(let j=0;j<9;j++)r(x,85+j*4,64,1,cedar);
    A.receiver(a,87,99,n,q.answered?2:5+A.wave(.4*n,2));
    A.lead(a,60,88,160,92,n,rose,8);
    A.fold(a,150,91,'left',n,!q.later);
    if(q.ink)A.frame(a,d,23,43,1,q.cells);
    if(q.wire)A.bell(a,150,26,n,gold);
  }
  function answer(){
    const q=s();
    if(q.answered)return age()===28&&!q.later?later():replay();
    function leave(id){
      if(!write({answered:id,answeredAt:age(),firstFold:folded()}))return;
      event('receiver-hello','The hallway was exactly long enough to hear one room through the wall of another.');
      if(id==='song')ring(q.phrase);else play([7,4,null,9,2]);
      FarmGame.recast();
      info('The other room',[
        replies[id](q)[1],
        'The last few inches of cord slip out of the wall and lie in a loose coil at my feet. The call is still going.'
      ],[age()===28?['Stay for one more minute',later,'later']:['Take the sound home',replay,'listen'],
        q.ink&&q.wire&&read
      ],windowView);
    }
    info('Yay Yay Yay House',[
      folded()?'There’s a slit in the side of the receiver exactly as wide as a sheet of paper. I can get my whole head in.':
        'It’s the same toy, down to the tooth marks. The red string comes out of the wrong side.',
      '“Hello? Is this the room where I am?”'
    ],Object.entries(replies).map(([id,lines])=>[lines(q)[0],()=>leave(id),id]),windowView);
  }
  function later(){
    const q=s();
    if(!q.answered||age()!==28||q.later)return replay();
    function say(id){
      if(!write({later:id}))return;
      play([2,4,7,2,null,0]);
      event('receiver-later','I called a room I used to live in and told it how long I could stay.');
      replay();
    }
    info('I’m between things',[
      'I’ve been on two buses. The ink from a stamp on the back of my hand has printed itself on my cheek. I’m late, but nobody here can tell.',
      messages[q.answered](q),
      'At the other end somebody puts a foot down on a very squeaky board. “Do you have time?”'
    ],[['I have a minute',()=>say('minute'),'minute'],['I have to go',()=>say('soon'),'soon'],['Settle in',()=>say('stay'),'book']],windowView);
  }
  function replay(){
    const q=s();
    if(!q.answered)return answer();
    const late=age()===28;
    const message=q.later?({
      minute:'“Okay, then I’ll only show you one thing.” For the next full minute there is the distinct sound of a drawing being held up to the telephone.',
      soon:'“Okay!” A very small person puts the phone carefully down on an empty chair, to save it.',
      stay:'Every now and then, from one side or the other, a page turns. It is a perfectly good conversation.'
    })[q.later]:late?'The phone is still ringing at the end of the hall.':
      'The two wheels turn a little further each time you go past. A year, perhaps, for each turn. There’s another end to this at twenty-eight.';
    info(q.later?'The sound that came home':'A long distance call',[
      q.later?answers[q.later]:replies[q.answered](q)[1],message,
      !late&&q.later&&'Lulu picks up the warm receiver and asks if it can be her turn again.',
      q.fifth&&'A faint jangle from the fifth key. A purr. A tin being opened.'
    ],[late&&!q.later&&['Answer it',later,'later'],['Play the number',()=>ring(q.phrase),'number',q.phrase.map(i=>codes[i]).join(' · ')],
      !q.fifth&&q.ink&&q.wire&&read,!late&&!q.later&&['Visit the house at twenty-eight',()=>FarmLife.open('era',28),'future'],
      !H.has(FarmGame.inspect().area)&&['Back to the toy','toy','toy']
    ],windowView);
  }
  function echo(){
    if(!s().answered)return;
    return [s().later?'The sound that came home':'The wheels have turned',replay,'echo',
      s().later?'The red string still feels warm.':'A little of the other room was caught in the receiver.'];
  }
  function far(id){
    if(!s().paired)return stairs();
    if(id==='end')return answer();
    const q=s();
    const [title,line]={
      glass:['The window at the far end',age()===28?
        'There’s the old kitchen. There’s the clock that was always six minutes fast. It has just struck thirteen.':
        'The windows of the crayon house are on the wrong floor. Someone is moving them up as you watch.'],
      part:['How to make a long distance call','Tie two knots in the cord. Put one end under the rug. Leave the other end loose in case somebody wants to come home early.'],
      seat:['A place to sit',q.firstFold?'The paper has remembered how heavy a person can be. It has left a little square hollow in the cushion.':
        'A warm chair. In the pocket on the back, a piece of paper folded into the shape of a person sitting in this chair.'],
      pocket:['Smaller on the inside',q.fifth?'A fifth hole has been chewed into the pocket. Any good dog could have done that.':
        q.ink||q.wire?'There’s just enough room in here for the two halves of the ring.':
        'Two pockets. In one, traces of graphite. In the other, a long white hair and a nick in the lining.']
    }[id];
    info(title,line,[[q.answered?'Listen at the sill':'Try the phone',answer,'answer'],id==='pocket'&&read],windowView);
  }
  function use(k,id){
    if(k==='stairs'&&/^grip[0-5]$/.test(id))return grip(+id.slice(-1));
    if(k==='field')return field(id);
    if(k==='paper')return paper(id);
    if(k==='far')return far(id);
  }
  return {leader,use,pet,stairs,ledger,echo};
};
