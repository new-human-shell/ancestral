/* A small interruption in ordinary household movement. The paths here
   share the walker's collision grid. A child can abandon a game to go
   and greet somebody, then carry on with it when the hug is over. */
'use strict';
window.FarmChildWorld=(()=>{
  const {get,set,event,today,text,fine,say,show,scene,animate,canvas,actions,open}=FarmPage;
  const ink='#35263b',cream='#fff2cf',gold='#ffc95d',sea='#418997';
  const age=()=>FarmYears.age(),minute=t=>Date.UTC(t.year,t.month,t.day)/60000+t.minutes;
  const homeAreas=['rabbit','upstairs','yard'];
  let room=null;
  function target(id,label,x,y,dx=0,dy=0,w=20,h=23){
    room.map.targets.push({kind:'look',id,label,x,y,hitbox:{x:x+dx-Math.round(w/2),y:y+dy-h,w,h}});
  }
  function remove(id){
    const items=room.map.targets,index=items.findIndex(t=>t.id===id);
    if(index>=0)items.splice(index,1);
  }
  function pinTarget(key,q){
    if(!room||room.area!==q.room)return;
    const id='lulu-page-'+key;
    remove(id);target(id,q.name,q.x,q.y,q.dx,q.dy,16,14);
  }
  function prepare(here){
    room=null;
    if(!FarmLife.household)return;
    if(!homeAreas.includes(here.area)){
      const key=FarmLife.role,missing=get('absentFromRoom',{});
      if(!FarmLife.visiting&&age()<8&&names.includes(key)&&!missing[key]){
        set('absentFromRoom',{...missing,[key]:minute(here.time)});
      }
      if(!['school','town'].includes(here.area))return;
    }
    const {actors,area,time:t,clock}=here;
    room={...here,lulu:actors.find(a=>a.role==='luna'),claimed:new Set(),check:clock+25};
    FarmChild.prepare?.(room,target);
    yardFriends(room);
    if(!homeAreas.includes(area))return;
    if(area==='rabbit'){
      target('little-station',age()===28?'Her first casebook':'Police station',124,285,6,-8,21,22);
      if(age()<8)homecoming(t,clock);
    }
    const id=get('patrolNow');
    if(id&&age()<8)dispatch(id);
    else if(area==='rabbit'&&get('casebook',[]).length&&age()===28)room.oldBook=true;
  }
  const names=['ramya','mei','jason'];
  const calls={
    ramya:['WAMYA!','I was saving up all my hugs!'],
    mei:['MAMA!','妈妈回来啦！ I found your other sleeve.'],
    jason:['DADDY!','You came back! Watch how fast I can get to you!']
  };
  const adult=k=>k===FarmLife.role?room.player:room.actors.find(a=>a.role===k&&!a.bed&&!a.trip&&!a.asleep);
  function homecoming(t,clock){
    if(FarmLife.visiting)return;
    const now=minute(t),seen={...get('lastUnderRoof',{})},missing={...get('absentFromRoom',{})};
    const pending=get('welcomeHome',[]).slice();
    let changed=false,overnight;
    for(const key of names){
      const who=adult(key);
      if(!who){
        // Only an actual outing counts. A parent in bed is still home.
        if(!missing[key]&&!homeAreas.includes(FarmDay.location(key,'rabbit',t))){missing[key]=now;changed=true;}
        continue;
      }
      if(missing[key]&&now-missing[key]>=60&&!pending.includes(key)){
        pending.push(key);changed=true;
      }
      if(!overnight&&seen[key]&&now-seen[key]>=24*60)overnight=key;
      if(missing[key]){delete missing[key];changed=true;}
      if(!seen[key]||now!==seen[key]){seen[key]=now;changed=true;}
    }
    // After a gap in the save, play one welcome. A real outing always
    // takes precedence over guessing who has been away.
    if(overnight&&!pending.length&&room.lulu&&!room.lulu.bed&&!room.lulu.trip){
      pending.push(overnight);changed=true;
    }
    if(changed){set('lastUnderRoof',seen);set('absentFromRoom',missing);set('welcomeHome',pending);}
    if(pending.length&&room.lulu&&!room.lulu.bed&&!room.lulu.trip&&!room.lulu.carried){
      const k=names.find(k=>pending.includes(k)&&adult(k));
      if(k)room.door={k,at:clock+.5};
    }
  }
  function withBreak(a){
    const old={task:a.task,trip:a.trip,face:a.face,rest:a.rest};
    a.trip=null;a.task=null;a.bubble=0;a.lean=0;a.walking=false;a.rest=0;
    return ()=>{
      if(a.carried)return;
      Object.assign(a,old,{walking:false,rest:0});
      if(old.trip)old.trip.path=null;
    };
  }
  function welcome(key,ctx){
    const {clock,player,note,actors}=ctx,l=room.lulu,parent=adult(key);
    room.door=null;
    if(!l||l.carried||l.bed||l.asleep||!parent)return;
    const kid=withBreak(l),grown=parent===player?()=>{}:withBreak(parent);
    if(parent!==player){
      const preferred=[{x:177,y:300},{x:190,y:284},{x:165,y:283}].find(p=>room.passable(p.x,p.y,parent));
      if(preferred)Object.assign(parent,preferred,{face:'up'});
    }
    room.greeting={key,l,parent,kid,grown,start:clock};
    if(room.patrol)room.patrol.path=null;
    note('Lulu · '+calls[key][0],4);
  }
  function walk(s,who,to,speed,ctx){
    const {dist,travel,animate,pathTo,dt,clock}=ctx;
    // Stick to the last route while the destination is nearby. Never queue
    // the expensive grid search on every frame if somebody blocks the hall.
    if(dist(who,to)<=11){animate(who,0);return true;}
    if((!s.path?.length||dist(s.end,to)>12)&&clock>=(s.nextSearch||0)){
      s.end={x:to.x,y:to.y};s.nextSearch=clock+.48;
      s.path=pathTo(to,null,who);
      if(!s.path.length)s.path=pathTo(to,{kind:'person',x:to.x,y:to.y},who);
    }
    const dest=s.path?.[0],step=dest?travel(who,dest.x,dest.y,speed*dt):0;
    if(dest&&(dist(who,dest)<.05||step===0))s.path.shift();
    animate(who,step);
    return dist(who,to)<13;
  }
  function reunion(ctx){
    const s=room.greeting,{parent,l,key}=s,{clock,animate,note}=ctx;
    room.claimed.add(l);room.claimed.add(parent);
    if(!s.hug&&!l.carried){
      const there=walk(s,l,parent,62,ctx);
      if(parent!==ctx.player)parent.face=l.x<parent.x?'left':'right';
      if(there){
        s.hug=clock;animate(l,0);l.face=l.x<parent.x?'right':'left';
        if(key==='jason'){
          const dad=parent===ctx.player?FarmLife.profile:parent.person;
          s.pose=FarmSprites.familyHug(dad.appearance,l.person.appearance,age());
          s.pair=new Set([parent,l]);s.left=l.x<parent.x;
          s.still=matchMedia('(prefers-reduced-motion: reduce)').matches;
          s.anchor={x:parent.x,y:parent.y};
          // Make room beside Dad for the release, even when Luna ran
          // straight down the hall and would otherwise be hidden behind him.
          const side=s.left?-15:15;
          const dx=[side,-side].find(dx=>room.passable(parent.x+dx,parent.y,l));
          if(dx){s.left=dx<0;s.spot={x:parent.x+dx,y:parent.y};}
        }
        set('welcomeHome',get('welcomeHome',[]).filter(k=>k!==key));
        set('lastWelcome',{key,when:today(room.time)});
        event('homecoming-'+key,'Everything stopped when '+FarmLife.names[key]+' came through the door. “'+calls[key][0]+'”');
        FarmLulu.learn(key==='ramya'?'Wamya':calls[key][0]);
        note('Lulu · '+calls[key][1],4);
      }
    }
    const moved=s.pair&&parent===ctx.player&&(ctx.dist(parent,s.anchor)>3||ctx.sitting);
    if(s.spot&&!l.carried&&!moved&&clock-s.hug<.7)
      ctx.travel(l,s.spot.x,s.spot.y,40*ctx.dt,true);
    if(l.carried||moved||s.hug&&clock-s.hug>3.75||clock-s.start>15){
      s.kid();s.grown();
      if(parent!==ctx.player&&!parent.trip&&parent.task){
        parent.trip={goal:parent.task,task:true,until:clock+20};parent.nextTask=clock+26;
      }
      if(l.task&&!l.carried)l.nextTask=clock+2;
      room.greeting=null;
    }
  }
  function step(ctx){
    if(!room||ctx.area!==room.area)return;
    if(ctx.actors!==room.actors){
      room.actors=ctx.actors;
      room.lulu=ctx.actors.find(a=>a.role==='luna');
    }
    const {clock,sitting}=ctx;
    room.clock=clock;room.time=ctx.time;
    room.claimed.clear();
    if(room.door&&clock>=room.door.at&&!sitting)welcome(room.door.k,ctx);
    if(room.greeting)reunion(ctx);
    else if(room.patrol)drive(ctx);
    else if(room.area==='rabbit'&&clock>=room.check&&room.lulu&&!sitting){
      room.check=clock+65;
      const a=room.lulu,t=ctx.time;
      if(age()<8&&!a.bed&&!a.trip&&!a.carried&&!a.task?.pair&&!t.bedtime&&!t.countdown&&
         get('discoveries',[]).includes('police')&&get('lastDispatch')!==today(t)){
        set('lastDispatch',today(t));
        const id=nextCase();set('patrolNow',id);dispatch(id);
        ctx.note('Officer Lulu · '+cases[id].call,5);
      }
    }
    return room.claimed;
  }
  function hello(a,t,zone){
    const k=room?.greeting?.key;
    const call=room?.patrol;
    const line=k?calls[k][0]+' '+calls[k][1]:call?'Stop, Daddy! '+cases[call.id].call:FarmChild.speech?.(t,zone);
    return {line,actions:[
      call&&['What happened, Officer?',station,'dispatch'],
      zone==='school'&&['Who are you playing with?',()=>school(),'schoolday'],
      get('kidSketches',[]).length&&['What did you draw today?',()=>FarmChild.sketch(),'picture']
    ]};
  }
  function paint(ctx){
    if(!room||ctx.actors!==room.actors||ctx.area!==room.area)return;
    const {sprites,p,clock}=ctx;
    FarmChild.paint?.(ctx);
    schoolArt(ctx);
    if(ctx.area==='rabbit')smallStation(p,clock);
    const s=room.greeting;
    if(s?.pair){
      // Keep the shared pose out of the way of a real visitor who has
      // just taken over either character.
      if(!ctx.actors.includes(s.l)||s.parent!==ctx.player&&!ctx.actors.includes(s.parent))return;
      const x=Math.round((s.parent.x+s.l.x)/2),y=Math.round((s.parent.y+s.l.y)/2);
      const elapsed=clock-s.hug,amount=s.still?1:Math.min(1,elapsed/.7,(3.75-elapsed)/.6);
      const beat=Math.floor(elapsed*5),pat=s.still||amount<1?0:[5,7].includes(beat)?1:[10,12].includes(beat)?2:0;
      sprites.push({y:Math.max(s.parent.y,s.l.y),draw:()=>{
        const d=ctx.d;
        p.ellipse(x,y,13,3,'#39213655');
        d.save();d.translate(x,y);if(s.left)d.scale(-1,1);
        d.drawImage(s.pose(amount,pat,15),-32,-36);d.restore();
        if(amount>.8){
          p.rect(x-3,y-34,2,2,'#f65663');p.rect(x+1,y-34,2,2,'#f65663');
          p.rect(x-2,y-33,4,2,'#f65663');p.rect(x-1,y-31,2,1,'#f65663');
        }
      }});
      return s.pair;
    }
    if(s)sprites.push({y:s.l.y+12,draw:()=>greetArt(ctx,s)});
    else if(room.patrol)carArt(ctx,room.patrol);
  }
  function greetArt({d,p,clock},s){
    const {rect:r,ellipse:e}=p,l=s.l,x=Math.round(l.x),y=Math.round(l.y);
    if(s.hug){
      const rise=(clock-s.hug)*8%11;
      for(const j of [-1,1]){
        const x1=x+10*j,y1=y-19-rise;
        r(x1-3,y1,6,2,'#e84a58');r(x1-2,y1+2,4,1,'#e84a58');r(x1-1,y1+3,2,1,'#e84a58');
        r(x1-2,y1-1,1,1,'#ffa570');r(x1+1,y1-1,1,1,'#ffa570');
      }
      const mid=Math.round((s.parent.x+x)/2);
      r(mid-5,y-8,10,3,'#eea379');r(mid-4,y-8,7,1,'#ffdbac');
    }else if(l.walking){
      for(let i=0;i<3;i++)e(x-7+i*6,y+1+(i%2),1+(i%2),1,'#ffedb388');
    }
    d.save();
    d.font='bold 7px monospace';d.textAlign='center';
    const word=calls[s.key][0],w=Math.ceil(d.measureText(word).width)+6;
    r(x-w/2-1,y-37,w+2,13,ink);r(x-w/2,y-36,w,11,cream);
    r(x-1,y-25,3,3,cream);d.fillStyle=ink;d.fillText(word,x,y-28);
    d.restore();
  }
  function welcomeBook(){
    const last=get('lastWelcome'),t=FarmDay.time(),here=room?.area==='rabbit'&&room.lulu&&!room.lulu.bed&&!room.lulu.carried&&age()<8;
    show('One shoe off',last?fine(last.when)+text(calls[last.key][0]+' '+calls[last.key][1]):
      text('You can hear her from the street. She always gets to the door before you’ve taken off your second shoe.'),[
        ...(here&&!room.greeting?names.map(k=>adult(k)&&['Play coming home · '+FarmLife.names[k],()=>{
          room.door={k,at:0};closeModal();
        },'home-'+k]):[]),
        !here&&['Visit while Lulu’s downstairs','clock','clock','After preschool, just after three.'],
        ['Back to the workbench','lab','lab']
      ]);
  }

  // The original sock maze earns her badge. The cases below take place on
  // the ordinary maps, so the same route can cross the house and the yard.
  const cases={
    daddy:{call:'Daddy, you’re going to jail!',subject:'Daddy',scene:'rabbit',spot:[179,266],trail:'One grown-up shoe on the front mat. Find its owner.',
      notice:'The suspect has been found in possession of TWO feet. One of them is on the other side of the door.',
      ask:'Can you put two feet in jail if you only catch one?',options:['Wait for the other foot','Arrest the door'],right:0,
      reply:'The second foot arrives. It’s attached to the first foot by a Daddy. That explains a lot.',verdict:'Released on his own recognizance. Must bring a snack.'},
    chair:{call:'The chair moved.',subject:'The library chair',scene:'rabbit',spot:[334,288],trail:'Four footprints by the books. One is shorter than the other three.',
      notice:'The floor has four dents. The fourth is very faint. A thin book has disappeared.',
      ask:'How did the chair stop wobbling?',options:['It got tired','Look under the short leg'],right:1,
      reply:'A paperback has been serving a two-week sentence under the chair. We trade it for a coaster.',verdict:'The chair is ordered to sit down.'},
    solomon:{call:'I saw a tail!',subject:'Solomon',scene:'rabbit',spot:[265,309],trail:'Orange fur in a path from the toy basket to the purple sofa.',
      notice:'The cushion has a warm, perfectly circular dent in it. A tail waves from an empty box.',
      ask:'What can we offer the suspect?',options:['An even smaller box','The expensive cat bed'],right:0,
      reply:'He gets in immediately. His tail refuses to come quietly.',verdict:'Solomon detained in a box of his own choosing.'},
    picnic:{call:'Somebody ate my lunch.',subject:'A thief at the picnic',scene:'yard',spot:[217,193],trail:'Half an apple and a pile of very small crumbs behind the picnic basket in the yard.',
      notice:'There are two semicircles of tiny tooth marks. You hold what’s left up to her smile.',
      ask:'The thief has a piece of apple on her chin.',options:['Interview the ducks','Get her a mirror'],right:1,
      reply:'She looks into the side of the spoon. “Oh. I WAS hungry.”',verdict:'The chief of police ate her own lunch. Internal affairs notified.'},
    shadow:{call:'An unidentified suspect!',subject:'An unidentified suspect',scene:'yard',spot:[43,153],trail:'There’s somebody under the tree by the bench in the yard. They move whenever she moves.',
      notice:'Officer Lulu raises her right hand. So does the suspect. Then the sun goes behind a cloud.',
      ask:'Where did the suspect go?',options:['Across the creek','Wait for the sun'],right:1,
      reply:'“There you are!” She puts a foot on its foot. It steps on her at the same time.',verdict:'The shadow is allowed to follow her home.'},
    blue:{call:'It ate my paper.',subject:'The blue recycling bin',scene:'rabbit',spot:[692,263],trail:'A tiny torn corner in the garage. Check the parking space by the blue bin.',
      notice:'Three drawings have disappeared. One was of the blue bin. There is a piece of tape on the lid.',
      ask:'What’s hanging on the inside of the lid?',options:['A picture gallery','A list of suspects'],right:0,
      reply:'It’s all three pictures. They face in. “He couldn’t see them on the outside, Daddy.”',verdict:'The bin is a museum now.'}
  };
  const caseIds=Object.keys(cases);
  function nextCase(){
    const rows=get('casebook',[]);
    return caseIds.find(id=>!rows.some(r=>r.id===id))||caseIds[(caseIds.indexOf(rows[0].id)+1)%caseIds.length];
  }
  function smallStation({rect:r,ellipse:e},clock){
    const x=119,y=258;
    r(x,y+9,22,12,ink);r(x+1,y+10,20,8,'#e6ae67');r(x-1,y+8,24,3,'#a45940');
    r(x+14,y+10,6,8,'#8f4a42');r(x+7,y+2,10,7,'#fff1b8');r(x+9,y+4,6,1,sea);r(x+10,y+6,3,1,sea);
    r(x+1,y+5,5,3,ink);r(x+2,y+3,3,2,Math.floor(clock*3)%2?'#f65b47':'#55bce3');
    if(get('casebook',[]).length)e(x+7,y+14,2,2,'#ffe377');
  }
  function dispatch(id){
    if(!room||!homeAreas.includes(room.area)||!cases[id]||age()>=8)return;
    const {lulu:l,area,player,clock}=room;
    if(room.patrol)stopDriving();
    const current=cases[id],driver=l&&!l.bed&&!l.carried&&!l.asleep&&!l.trip&&!room.greeting&&area==='rabbit'?l:null;
    const unit=driver||{child:true,face:'down',x:player.x,y:player.y,walking:false,stride:0};
    if(!driver){
      for(const [dx,dy] of [[12,0],[-12,0],[0,10],[0,-10]])if(room.passable(unit.x+dx,unit.y+dy,unit)){
        unit.x+=dx;unit.y+=dy;break;
      }
    }
    const [x,y]=current.spot,goal=current.scene===area?{x,y}:room.map.targets.find(t=>t.to===(area==='upstairs'?'rabbit':current.scene));
    room.patrol={id,unit,driver,goal,path:null,putBack:driver?withBreak(driver):null};
    if(current.scene===area)target('patrol-clue','Officer Lulu · '+current.subject,x,y,0,-3,20,20);
  }
  function stopDriving(){
    if(!room?.patrol)return;
    const p=room.patrol;
    if(p.putBack){
      p.putBack();p.unit.nextTask=room.clock+2;
    }
    remove('patrol-clue');room.patrol=null;
  }
  function drive(ctx){
    const s=room.patrol,{driver,unit,goal}=s;
    if(driver){
      if(driver.carried||driver.bed||!ctx.actors.includes(driver)){stopDriving();return;}
      room.claimed.add(driver);
    }
    if(!goal||s.parked)return;
    const distance=ctx.dist(unit,goal);
    if(!walk(s,unit,goal,41,ctx)&&distance>18)return;
    s.parked=true;ctx.animate(unit,0);
    if(!ctx.sitting)ctx.note(cases[s.id].scene===room.area?'Over here! Look for the flashing badge.':'The trail leads '+(room.area==='rabbit'?'out to the yard.':'back downstairs.'),4);
  }
  function badge({rect:r,poly:f},x,y){
    f([[x,y-5],[x+2,y-2],[x+5,y-2],[x+3,y+1],[x+4,y+4],[x,y+2],[x-4,y+4],[x-3,y+1],[x-5,y-2],[x-2,y-2]],gold);
    r(x-1,y-2,3,3,cream);
  }
  function patrolCar({rect:r,ellipse:e},x,y,n,driver=false){
    e(x,y+2,13,2,'#281f3855');
    for(const side of [-1,1]){
      e(x+side*7,y,3,3,ink);r(x+side*7-1,y-1,2,2,'#a2b3ad');
    }
    r(x-12,y-8,24,7,ink);r(x-10,y-9,20,5,ink);r(x-6,y-8,12,7,cream);
    r(x-2,y-7,4,4,sea);r(x+9,y-7,3,2,gold);r(x-12,y-6,2,2,'#e65d50');
    if(!driver){r(x-8,y-12,16,5,ink);r(x-6,y-11,12,3,'#79b8d3');r(x,y-11,1,3,ink);}
    const c=n%2?'#ef3d5f':'#6b9cff',a=x-(driver?9:2),b=y-(driver?11:15);
    r(a-1,b,6,3,ink);r(a,b-1,4,3,c);r(a+1,b-1,1,1,cream);
    if(n%3===0)e(a+2,b,5,4,c+'44');
  }
  function carArt({sprites,p,clock},s){
    const x=Math.round(s.unit.x),y=Math.round(s.unit.y),n=Math.floor(clock*4);
    sprites.push({y:y+1,draw:()=>patrolCar(p,x,y,n,!!s.driver)});
    if(cases[s.id].scene===room.area){
      const [a,b]=cases[s.id].spot;
      sprites.push({y:b+6,draw:()=>{
        p.ellipse(a,b-2,8,3,'#ffe27e66');badge(p,a,b-14+Math.round(Math.sin(clock*5)*2));
        if(n%4===0)p.rect(a+7,b-18,1,3,cream);
      }});
    }
  }
  function station(){
    if(age()>=8)return casebook();
    const active=get('patrolNow'),id=active||nextCase(),q=cases[id];
    const here=room&&room.area===FarmGame.inspect().area&&homeAreas.includes(room.area);
    const near=here&&room.area===q.scene;
    const root=show('The police department',canvas(146,65,'A little black and white car, a toy badge and a book of extremely small writing')+
      say('luna',q.call)+text(q.trail)+fine('Case '+(caseIds.indexOf(id)+1)+' / 6 · '+(q.scene==='yard'?'Backyard':'Downstairs')),[
        !active&&here&&['Send the patrol car',()=>{
          set('patrolNow',id);set('lastDispatch',today());
          dispatch(id);closeModal();FarmDevices.sound([0,9,0]);FarmGame.note(q.trail,5);
        },'drive'],
        active&&near&&['Walk to the flashing badge',()=>{closeModal();FarmGame.walkTo({kind:'look',id:'patrol-clue'});},'follow'],
        (!here||here&&!near&&room.area!=='rabbit')&&['Come home',()=>FarmGame.goHome(),'back'],
        active&&here&&!near&&room.area==='rabbit'&&['Go to the yard',()=>{
          const door=room.map.targets.find(t=>t.to==='yard');closeModal();if(door)FarmGame.walkTo(door);
        },'yard'],
        ['The book of findings',casebook,'files'],['The missing sock','police','sock'],
        active&&['Park the car for now',()=>{stopDriving();set('patrolNow',null);closeModal();},'park'],
        ['Back to the workbench','lab','lab']
      ]);
    animate(root,(p,n)=>{
      const {rect:r,ellipse:e}=p;
      r(0,0,146,65,'#9acac1');r(0,4,146,2,'#c8eeca');r(16,6,53,34,'#835446');r(18,8,49,31,'#eeaf76');
      for(let j=0;j<5;j++){r(21+j*9,9,3,28,'#d08755');r(23+j*9,10,1,28,'#f9be8a');}
      r(0,40,146,25,'#b46a4b');r(0,40,146,2,'#f9b85b');r(0,60,146,5,'#6d3942');
      r(87,14,45,38,'#5a3c52');r(89,12,41,37,cream);r(91,14,1,34,'#e27964');
      for(let i=0;i<6;i++)for(let j=0;j<26;j++)r(96+j,17+i*5+FarmArt.noise(i,j)%3,1,2,sea);
      for(let i=0;i<3;i++)e(123+i*4,44,2,2,'#da9666');
      badge(p,42,21);patrolCar(p,24+Math.abs(n%96-48),52,n>>1);
    },100);
  }
  function question(id,again=false){
    const q=cases[id];
    const root=show('An arrest',canvas(142,62,'Lulu at the wheel. The evidence is on the right.')+
      fine(q.subject)+text(q.notice)+say('luna',q.ask)+(again?fine('She looks at you over the top of her notebook. Try another theory.'):''),
      q.options.map((v,i)=>[v,()=>i===q.right?writeReport(id):question(id,true),'guess'+i]));
    const f=FarmSprites.create(AvatarMaker.namedPreset('luna','Female'),0,3,false);
    animate(root,(p,n,d)=>{
      const {rect:r,ellipse:e}=p;
      r(0,0,142,62,'#6f809c');r(0,42,142,20,'#c78554');r(0,41,142,3,'#eda36a');
      d.imageSmoothingEnabled=false;d.drawImage(f.frame('right',0),12,-3,48,64);
      d.save();d.scale(2,2);patrolCar(p,19,26,n>>1,true);d.restore();
      r(71,6,62,49,ink);r(73,8,58,45,'#ffebbe');
      clueArt(p,id,n);
    });
  }
  function clueArt({rect:r,ellipse:e,poly:f},id,n){
    switch(id){
      case 'solomon':
        r(85,30,34,16,'#b77745');r(84,29,36,3,'#da9c56');r(99,31,5,14,cream);
        for(let i=0;i<17;i++)e(108+6*Math.sin(n*.13+i*.15),27-i,3,2,i>13?'#ffeec6':i%5?'#ec9643':'#bf5736');break;
      case 'daddy':
        for(let i=0;i<2;i++){r(84+i*22,20+i*4,15,19,ink);r(86+i*22,18+i*4,12,14,'#a56d4d');
          e(91+i*22,36+i*4,9,5,ink);e(91+i*22,35+i*4,8,4,'#97513b');r(88+i*22,28+i*4,7,2,cream);}
        break;
      case 'chair':
        r(86,14,27,20,'#b76a45');r(85,28,36,5,'#874a40');r(93,41,24,4,'#b54d56');
        for(const x of [89,111])r(x,32,4,x===89?13:9,'#78403b');break;
      case 'picnic':
        for(const x of [96,108])e(x,32,10,12,'#df4b4a');
        r(101,14,3,11,'#75523c');e(108,16,6,3,'#608948');
        for(const [x,y] of [[115,26],[110,30],[114,36]])e(x,y,5,4,'#ffebbe');break;
      case 'shadow':
        e(101,39,18,5,'#574758');e(99,24,8,10,'#574758');r(93,28,14,13,'#574758');
        for(let i=0;i<12;i++)e(102+i,32-i+Math.round(2*Math.sin(n*.3)*i/12),2,2,'#574758');break;
      case 'blue':
        r(89,17,26,26,'#274f78');r(91,18,21,23,'#4777af');r(87,14,30,5,'#317bb5');
        f([[100,21],[108,33],[96,33]],cream);f([[101,26],[104,31],[98,31]],'#4777af');
        for(const x of [92,111])e(x,44,3,3,ink);break;
    }
  }
  function scrawl({rect:r},seed,count){
    for(let i=0;i<count;i++){
      const j=i%90,line=Math.floor(i/90),x=24+j,y=13+line*9;
      const speed=2+FarmArt.noise(line,seed)%7;
      if(j%27>24||line===4&&j>58)continue;
      const base=Math.round(2*Math.cos(j*.14));
      const h=base+Math.round(3*Math.sin((j+seed)*speed*.17));
      r(x,y+h,1,2,ink);
      if(j%17===6){r(x,y+h-4,1,1,sea);r(x-1,y+h+1,5,1,ink);}
    }
  }
  function writeReport(id){
    const q=cases[id],seed=FarmArt.noise(today().length+get('casebook',[]).length,caseIds.indexOf(id));
    const root=show('In her own handwriting',canvas(146,65,'Nearly illegible handwriting on five little lines')+
      text(q.reply)+say('luna',q.verdict),[
        ['Stamp the report',()=>{
          const reports=[{id,seed,day:today()},...get('casebook',[]).filter(row=>row.id!==id)];
          set('casebook',reports);set('patrolNow',null);stopDriving();
          event('arrest-'+id,'Officer Luna · '+q.verdict);
          if(reports.length===caseIds.length)event('all-cases','The youngest detective in the department filled every page.');
          casebook();
        },'stamp']]);
    animate(root,(p,n)=>paper(p,seed,Math.min(n*15,450)),65);
  }
  function paper(p,seed,count){
    const {rect:r}=p;
    r(0,0,146,65,'#915542');r(12,3,122,59,ink);r(15,3,116,57,cream);
    for(let i=0;i<5;i++)r(16,16+i*9,114,1,'#b4c5b0');r(21,4,1,55,'#e38a75');scrawl(p,seed,count);
    if(count>=450)badge(p,114,51);
  }
  function casebook(index=0){
    const files=get('casebook',[]),row=files[index],older=age()>=8;
    if(!row)return scene('An empty casebook','Across the first page there are five carefully ruled lines. She hasn’t decided what any of them are for.',[
      older?['Walk to the diner',()=>FarmVoid.ticket(3),'three']:['Take a case',station,'station']]);
    const q=cases[row.id];
    const root=show('Case '+(files.length-index)+' / '+files.length,canvas(146,65,'A gold star below an illegible report')+fine(row.day+' · '+q.subject)+
      text(older?'I was very precise. I underlined that last word twice. I wish I knew which word it was.':q.verdict),[
        older&&['Read the note Daddy left',()=>show('On the back',text(q.reply)+text(q.verdict),[['Back to the file',()=>casebook(index)] ]),'read'],
        index+1<files.length&&['An earlier case',()=>casebook(index+1),'past'],
        index>0&&['The next case',()=>casebook(index-1),'later'],
        !older&&[files.length===caseIds.length?'Another shift':'Next case',station,'station'],
        older&&['At the diner',()=>FarmVoid.ticket(3),'three'],
        ['Visit the workbench','lab','lab']
      ]);
    animate(root,p=>paper(p,row.seed,450),0);
  }

  // A very small company of players. Pip and Daisy live in FarmRegulars
  // already. Their tower and their giraffe ticket have a second life here.
  const roster={
    Pip:{id:7,sex:'Male',parent:'Nell',adult:10,adultSex:'Female',color:'#c85844',cue:'Build the trestle',
      hours:'Nell is at the cubbies Monday and Friday at 2:30. She comes to the square on Saturday mornings.',
      club:'Pip is drawing elevations of the block tower. He insists on a tunnel one finger taller than the tallest passenger.',
      gift:'Pip gave Luna a block he painted to look like a little station.',
      meet:'I draw actual railway bridges. He’s made me read the same page about girders five nights in a row. Any chance of a Saturday at the swings?',
      later:'We got to talking about the two ends of a bridge. Nell brought a piece of graph paper back with three streets on it.',
      memory:'Pip grew up to be the sort of person who takes a measuring tape on a walk. The last time we did that, I caught him adding the width of one finger to a doorway.'},
    Daisy:{id:13,sex:'Female',parent:'Sal',adult:8,adultSex:'Male',color:'#437aab',cue:'Fold the blue kite',
      hours:'Sal walks over on Tuesday and Thursday mornings at eight. He sets up by the town clock on Sunday mornings.',
      club:'Daisy only wants the blue crayon. If you hold it on its side, she says, you can have the sea and the sky on the same page.',
      gift:'Daisy left Luna a sky-blue ticket on which she had carefully drawn all four of the giraffe’s feet.',
      meet:'I make paper birds for the theater. All the scraps go to Daisy. She wants to hang them in your trees and see which way they fly.',
      later:'Sal taught the grown-ups to fold paper swallows. We were still talking when the paper ran out.',
      memory:'I once saw a kite going up from the far side of the square. It was the exact shade of blue she had to have every day. It really was Daisy.'},
    Miko:{id:6,sex:'Female',parent:'Ivo',adult:4,adultSex:'Male',color:'#497958',cue:'Give the train a beat',
      hours:'Ivo comes on Wednesday at 2:30 and Friday morning at eight. You can hear him in the square on Saturday afternoons.',
      club:'Miko is lying under the drawing table to listen to the taps of everyone’s feet. She plays them back on the bottom of a tin.',
      gift:'Miko taught Luna a rhythm to play on the windowsill when it rains.',
      meet:'She keeps bringing me lids. I fix drumheads, and she thinks every lid is a drum somebody hasn’t put together yet. Can we bring them over to try?',
      later:'Ivo taught us to hear the different notes in a rainstorm. He came back next week, when it was quiet, to finish the conversation.',
      memory:'We kept the signal. Two short knocks, a pause, two more. She did it the day she came to visit me in my first apartment.'}
  };
  const friends=Object.keys(roster);
  const schoolBack=['Back to the cubbies',()=>school(),'class'];
  function record(name,changes){
    const group=get('littleClass',{}),s={...group[name],...changes};
    set('littleClass',{...group,[name]:s});return s;
  }
  const stateOf=name=>get('littleClass',{})[name]||{};
  function scheduled(t,k,place){
    const day=t.dayOfWeek,h=t.minutes;
    if(place==='school'&&t.school){
      if(k==='Pip')return (day===1||day===5)&&h>=870;
      if(k==='Daisy')return (day===2||day===4)&&h<540;
      return day===3&&h>=870||day===5&&h<540;
    }
    if(place==='town')return k==='Miko'?day===6&&h>=840&&h<1020:
      day===(k==='Daisy'?0:6)&&h>=540&&h<720;
    return false;
  }
  function classSprite(k,adult=false){
    const q=roster[k],years=adult?35:4,n=adult?q.adult:q.id;
    return FarmSprites.create(AvatarMaker.preset(n,adult?q.adultSex:q.sex,ageStage({age:years})),n,years,false);
  }
  function yardFriends(s){
    const {area,time:t}=s;
    if(area==='school'){
      target('class-cubbies','Preschool cubbies',109,70,0,-9,92,17);
      if(t.school&&age()<8){
        target('class-miko','Miko',67,136,-6,-7,16,21);
        s.miko=classSprite('Miko');
      }
    }
    if(age()>=8)return;
    let k=friends.find(k=>scheduled(t,k,area));
    if(area==='yard'&&!t.school&&!t.bedtime&&!t.night){
      const visits=get('invited',[]);
      k=visits.find(k=>!stateOf(k).tea)||visits[(t.day+Math.floor(t.minutes/60))%visits.length];
    }
    if(!k)return;
    const [x,y]=area==='yard'?[189,164]:area==='school'?[154,172]:[271,146];
    s.family={name:k,x,y,parent:classSprite(k,true),kid:area==='school'?null:classSprite(k)};
    target('class-parent',roster[k].parent+' · '+k+'’s family',x-1,y,0,1,32,32);
  }
  function schoolArt({area,p,sprites,d,time,clock}){
    const {rect:r,ellipse:e}=p;
    const n=Math.floor(clock*5);
    if(area==='school'){
      for(let i=0;i<3;i++){
        const x=71+i*36;
        r(x,44,10,9,cream);r(x+2,44,5,2,roster[friends[i]].color);
        if(stateOf(friends[i]).friend)badge(p,x+5,49);
        else{r(x+1,47,6,1,'#a96e5b');r(x+2,49,5,1,'#a96e5b');}
      }
    }
    if(room.miko)sprites.push({y:128,draw:()=>{
      e(61,128,9,2,'#39163750');d.drawImage(room.miko.frame('down',0),49,97);
      r(56,123,10,5,ink);r(57,123,8,4,sea);r(57,124,8,1,gold);
      for(const a of [-3,3])r(61+a,119+(n+a)%4,1,4,cream);
      if(n%12<5){r(68,111,1,4,cream);r(67,115,2,1,gold);}
    }});
    if(!room.family)return;
    const {x,y,kid,parent}=room.family;
    sprites.push({y,draw:()=>{
      e(x,y,14,3,'#39163750');d.drawImage(parent.frame(kid?'right':'down',0),x-18,y-31);
      r(x-4,y-9,7,5,'#b3624b');r(x-3,y-10,5,3,gold);
      if(kid)d.drawImage(kid.frame('left',0),x-4,y-32+(n%6===1?1:0));
      const rise=n%6>2?1:0;
      r(x-2,y-33-rise,11,7,ink);r(x-1,y-32-rise,9,5,cream);
      for(let i=0;i<3;i++)r(x+i*3,y-30-rise,1,1,ink);
    }});
  }
  function schoolInvite(name,t){
    if(!FarmLife.household)return;
    if(name==='Ms. Rose')return ['The notes by the cubbies',()=>school(),'class'];
    if(roster[name])return [stateOf(name).friend?'What’s '+name+' making today?':roster[name].cue,()=>meet(name),'friend'];
  }
  function school(){
    const lived=friends.filter(k=>stateOf(k).friend);
    const older=age()>=8;
    const root=show(older?'One small class':'Three little cubbies',canvas(144,70,'Three coat hooks, tiny coats, drawings and a train')+
      text(older?'We kept in touch in the oddest ways.':'Ms. Rose unrolls a paper railway. “Where does it go?”'),[
      FarmABCTablets.entry(),
      FarmPage.group('Classmates',friends.map(k=>[k,()=>meet(k),k.toLowerCase(),stateOf(k).tea?'A friend of the family':stateOf(k).friend?'A note from '+roster[k].parent:roster[k].cue]),friends.join(' · ')),
      FarmPage.group('The railway',[lived.length&&['Run the paper railway',showTrain,'rail'],window.FarmPaperTrain?.entry?.()]),
      ['The workbench','lab','lab']
    ],'cubbies');
    FarmABCTablets.markEntry(root);
    animate(root,({rect:r,ellipse:e},n,d)=>{
      r(0,0,144,70,'#ad6650');r(3,2,138,65,'#edb56e');
      for(let i=0;i<3;i++){
        const x=6+i*45,k=friends[i],q=roster[k];
        r(x,5,42,56,'#7d4245');r(x+2,7,38,52,'#97554c');r(x+1,15,40,3,'#ffd380');
        r(x+9,20,2,9,'#603647');r(x+9,26,5,2,cream);
        r(x+8,25,15,23,q.color);r(x+5,27,21,11,q.color);
        r(x+15,27,1,20,'#faf6b992');r(x+18,36,4,4,'#28153660');r(x+22,19,16,18,cream);
        if(stateOf(k).friend)badge(FarmArt.brush(d),x+30,28);
        else for(let j=0;j<10;j++)r(x+25+j,24+FarmArt.noise(i,j)%7,2,3,q.color);
        for(let j=0;j<2;j++){const u=x+8+j*11;r(u,51,7,5,q.color);r(u,54,10,3,ink);}
      }
      const u=140-(n*2%170);
      r(u,57,21,8,'#ae3546');r(u+8,52,11,9,'#c84838');r(u+11,53,5,5,cream);
      for(let j=0;j<2;j++)e(u+5+j*11,65,3,3,ink);
    });
  }
  function meet(k){
    const q=roster[k],s=stateOf(k),older=age()>=8;
    if(older)return scene(k,s.friend?q.memory:'A name I remember from the cubbies. I wonder if we ever sat at the same table.',[
      s.friend&&['Run our paper railway',showTrain,'rail'],
      window.FarmPaperTrain?.entry?.(),
      s.tea&&['What the grown-ups remember',()=>scene(q.parent,q.later,[schoolBack]),'tea'],
      ['Take the yearbook to the diner',()=>FarmVoid.ticket(3),'three'],schoolBack]);
    const story=s.friend?q.gift:q.club;
    const root=show(k,canvas(138,64,k+' and Luna sitting together with a long roll of paper')+text(story)+
      (s.friend?fine(q.hours):''),[
      [s.friend?'Make another one':q.cue,()=>project(k),'make'],
      s.friend&&['A note from '+q.parent,()=>visitParent(k),'note'],
      s.invited&&!s.tea&&['Meet in the yard',()=>playdate(k),'visit'],
      s.tea&&['The family table',()=>open('table',6),'table'],
      s.friend&&['Try the railway',showTrain,'rail'],schoolBack]);
    const child=classSprite(k),lulu=FarmSprites.create(AvatarMaker.namedPreset('luna','Female'),0,3,false);
    animate(root,({rect:r,ellipse:e},n,d)=>{
      r(0,0,138,64,'#85b396');r(0,38,138,26,'#cc7f53');r(0,37,138,2,'#77514d');
      for(let j=0;j<5;j++){r(0,39+6*j,138,1,'#b56950');r(7+j*30,4,15,26,q.color);r(7+j*30,4,15,2,cream);}
      r(51,4,35,24,ink);r(53,6,31,19,'#acd1d2');r(68,5,2,21,'#8a554c');r(52,14,34,2,'#8a554c');
      d.imageSmoothingEnabled=false;
      d.drawImage(child.frame('right',0),13,-7,43,58);d.drawImage(lulu.frame('left',0),82,-7,43,58);
      r(31,46,76,12,cream);e(108,52,4,6,'#e2b976');e(108,52,2,4,cream);
      for(let a=0;a<Math.min(n,45);a++)r(39+a,51+Math.sin(a*.2)*3,2,2,q.color);
    },90);
  }
  function visitParent(k,here=false){
    const q=roster[k],s=stateOf(k);
    if(!s.friend)return scene(q.parent,'“Your little one plays with '+k+'? Ask what they’re building. I have to get through the hallway sideways now.”',[
      ['Go see '+k,()=>meet(k),'friend'],schoolBack]);
    if(s.invited)return playdate(k);
    const invite=()=>{
      record(k,{invited:true});set('invited',[...new Set([...get('invited',[]),k])]);
      event('family-'+k,q.parent+' left an invitation tucked inside the coat sleeve.');
      scene('An extra place','The answer comes back later on the same sheet. “See you by the swings!” The families will also visit your yard on free afternoons.',[
        ['Play that afternoon',()=>playdate(k),'visit'],schoolBack]);
    };
    show(here?q.parent:'A note from '+q.parent,'<div class="life-paper">'+text(q.meet)+'</div>'+fine(q.hours),[
      ['Invite them over',invite,'invite'],schoolBack]);
  }
  function playdate(k){
    const q=roster[k],s=stateOf(k);
    if(s.tea)return scene(q.parent,q.later,[['What the children made',showTrain,'rail'],['Come in for dinner',()=>open('table',6),'table'],schoolBack]);
    const root=show('By the swings',canvas(144,74,'Two families meet at the swing set')+text([
      'Nell has a pencil behind her ear and graph paper sticking out of a pocket. Pip asks how long a street can be.',
      'Sal brought exactly one swallow. Daisy made copies. The whole tree is blue.',
      'Four people are standing under a tree in a rainstorm, listening to three different sizes of saucepan.'
    ][friends.indexOf(k)]),[
      ['Make tea for '+q.parent,()=>{
        record(k,{tea:true});event('tea-'+k,q.later);playdate(k);
      },'tea'],[q.cue,()=>project(k),'again'],schoolBack]);
    const people=[classSprite(k,true),classSprite(k),FarmSprites.create(AvatarMaker.namedPreset('luna','Female'),0,3,false),FarmSprites.create(AvatarMaker.namedPreset('jason','Male'),0,null,false)];
    animate(root,({rect:r,ellipse:e},n,d)=>{
      r(0,0,144,74,'#9ed6d7');r(0,43,144,31,'#7eae63');
      for(let i=0;i<9;i++){e(i*19,40,10,10,'#578857');r(10+i*17,68,5,2,'#c3d469');}
      for(const x of [12,126]){r(x,16,5,45,'#804e44');e(x,15,22,18,'#4f7c52');e(x+7,9,17,11,'#75a258');}
      r(42,12,60,5,ink);for(const x of [42,98])r(x,14,4,45,'#b9573e');
      for(let i=0;i<4;i++){
        const kid=i===1||i===2,dx=kid?Math.round(6*Math.sin(n*.16+i*2)):0;
        const x=[23,60,85,120][i]+dx,y=kid?54-Math.abs(dx/2|0):61;
        if(kid)for(const a of [-7,7]){for(let j=0;j<35;j++)r(x+a-(1-j/35)*dx,16+j,1,1,'#79444c');r(x-9,y,18,3,ink);}
        d.drawImage(people[i].frame(kid?'down':i===0?'right':'left',0),x-12,y-31);
      }
    },80);
  }
  function project(k){
    return k==='Pip'?trestle():k==='Daisy'?kite():drums();
  }
  function finish(k){
    const s=stateOf(k);
    record(k,{friend:true,first:s.first||today(),games:(s.games||0)+1});
    FarmLulu.learn(['小火车','风筝','小鼓'][friends.indexOf(k)]);
    event('classmate-'+k,roster[k].gift);
    if(friends.every(name=>stateOf(name).friend))event('one-class','Everybody’s bit of the railway fits on the same long piece of paper.');
    showTrain(k);
  }
  function engine({rect:r,ellipse:e},x,y,n){
    r(x,y-11,26,9,ink);r(x+1,y-10,24,7,'#bd3f47');r(x+2,y-17,11,10,'#ce4d41');r(x+4,y-16,7,6,cream);
    r(x,y-19,15,3,ink);r(x+18,y-14,5,7,ink);r(x+17,y-16,7,2,ink);r(x+24,y-10,3,5,gold);
    for(let i=0;i<3;i++){
      const a=(n+i*6)%18;
      e(x+20-a,y-19-a,2+(a>>3),2+(a>>3),'#fffadcbb');
      const u=x+5+8*i;e(u,y-3,4,4,ink);e(u,y-3,2,2,gold);r(u-1+2*Math.sin(n*.38),y-4+2*Math.cos(n*.38),1,1,'#fff');
    }
  }
  function trestle(){
    const heights=[0,3,1];let last=-1;
    const root=show('Pip’s trestle',canvas(154,82,'Three columns between fixed ends of a wooden railway bridge')+
      '<div class="kid-controls"></div><div data-idea></div>'+
      fine('Each lever lifts two columns. After four blocks the stack starts over. Level the track with both banks.'),[schoolBack]);
    function buttons(){
      const done=heights.every(h=>h===2),box=root.querySelector('.kid-controls');
      box.replaceChildren();actions([
        ['Lift left',()=>turn(0),'left'],['Lift right',()=>turn(1),'right'],
        [done?'Go!':'Test',()=>{
          if(done)return finish('Pip');
          last=heights.findIndex(h=>h!==2);buttons();
        },'test']
      ],box);
      root.querySelector('[data-idea]').innerHTML=fine('Need 3 blocks · '+heights.map(h=>h+1).join('  /  '))+
        text(done?'“Ready! Now it can go both ways.”':
          last!==-1?'The train gets stuck at the '+['first','second','last'][last]+' column. It’s too '+(heights[last]<2?'low.':'high.'):
          '“That one’s still got to come up. Can you make them all meet in the middle?”');
    }
    function turn(i){
      for(const j of [i,i+1])heights[j]=(heights[j]+1)%4;
      last=-1;buttons();FarmDevices.sound([3+heights[i]*2]);
    }
    buttons();
    animate(root,(p,n)=>{
      const {rect:r,ellipse:e}=p;
      r(0,0,154,82,'#90cdd6');e(124,12,8,8,'#ffec9c');
      for(let j=0;j<10;j++)e(j*18,47+j%2*3,15,9,'#558166');
      r(0,65,154,17,'#428aaa');
      for(let j=0;j<18;j++)r((j*13+n)%154,68+3*(j%4),6,1,'#a1e3dd');
      function rail(x,y,w){r(x,y,w,4,ink);r(x,y,w,1,cream);for(let i=0;i<w;i+=7)r(x+i,y+2,3,3,'#996141');}
      for(const x of [0,119]){r(x,39,35,43,'#b46a47');r(x,39,35,9,'#7b9e55');rail(x,34,35);}
      for(let j=0;j<3;j++){
        const x=35+j*28,h=heights[j];
        for(let i=0;i<=h;i++){
          r(x+3,56-i*10,22,10,ink);r(x+4,57-i*10,20,8,['#9a5e86','#edbe59','#528f80'][j]);
          r(x+6,59-i*10,15,1,'#fff4b96c');
        }
        rail(x,54-h*10,28);
        if(h!==2)for(let u=0;u<27;u+=5)r(x+u,34,3,1,cream);
      }
      engine(p,last<0?4:8+28*last,33,n);
    },90);
  }
  function kite(){
    const shades=['#416695','#479ba4','#a4e8e2'],names=['Deep','Sea','Sky'];
    const goal=[2,0,1],left=[1,1,0];
    const root=show('Daisy’s sky',canvas(150,97,'Three paper strips on each side of a folded kite. Match both sides.')+
      '<div class="kid-controls"></div><div data-idea></div>'+
      fine('Touch the left half or use the buttons. Match the colors from the tip down.'),[schoolBack]);
    const done=()=>left.every((v,i)=>v===goal[i]);
    function refresh(){
      const box=root.querySelector('.kid-controls');box.replaceChildren();
      actions(done()?[['Give it some string',()=>finish('Daisy'),'fly']]:
        left.map((v,i)=>[['Top','Middle','Tail'][i]+' · '+names[v],()=>cycle(i),'fold'+i]),box);
      root.querySelector('[data-idea]').innerHTML=text(done()?'“Hold on tight. Now the sky has a string.”':'“I only need blue. Three different blues. I folded it so you can copy my side.”')+
        fine('Daisy’s side · '+goal.map(v=>names[v]).join(' / '));
    }
    function cycle(i){left[i]=(left[i]+1)%3;FarmDevices.sound([0,4,7].slice(left[i],left[i]+1));refresh();}
    refresh();
    const c=animate(root,({rect:r,ellipse:e,poly:f},n)=>{
      r(0,0,150,97,'#b46954');for(let i=0;i<10;i++)r(i*18,0,1,97,'#693d4a');
      r(18,4,112,89,'#f4d596');r(20,7,108,84,'#fff2ca');
      f([[75,9],[120,36],[75,89],[30,36]],ink);
      for(const side of [-1,1]){
        const x=75+side*40,y=75+side*20,v=side<0?left:goal;
        f([[75,12],[x,36],[75,36]],shades[v[0]]);
        f([[75,37],[x,37],[y,60],[75,60]],shades[v[1]]);
        f([[75,61],[y,61],[75,85]],shades[v[2]]);
        for(let i=0;i<3;i++)for(let j=0;j<=v[i];j++)e(76+side*8-j*side*4,30+i*20,1,1,cream);
      }
      r(74,12,2,74,'#fcbe5d');r(33,36,84,1,gold);
      if(!done())for(let i=0;i<3;i++)if(left[i]!==goal[i])f([[26,25+i*22],[33,28+i*22],[26,31+i*22]],'#d95b4a');
      if(done())for(let j=0;j<26;j++)r(75+j,86+Math.sin(n*.22+j*.25)*3,1,1,ink);
    });
    c.onclick=ev=>{
      const box=c.getBoundingClientRect(),x=(ev.clientX-box.x)*150/box.width,y=(ev.clientY-box.y)*97/box.height;
      if(!done()&&x>=18&&x<75&&y>7&&y<90)cycle(y<36?0:y<61?1:2);
    };
  }
  function drums(){
    const answer=[0,0,2,1,2],labels=['Tin','Block','Bell'],notes=[0,5,9];
    let taps=[],echo=0;
    const root=show('Under the drawing table',canvas(144,75,'A tin, a block and a bell with little flashes above each one')+
      '<div class="kid-controls"></div>'+fine('Miko · '+answer.map(i=>labels[i]).join('   '))+
      '<div data-idea></div>',[['Listen again',listen,'listen'],schoolBack]);
    function listen(){echo=1;taps=[];FarmDevices.sound(answer.map(i=>notes[i]));refresh();}
    function press(i){
      if(taps.length===answer.length)taps=[];
      echo=0;taps.push(i);FarmDevices.sound([notes[i]]);refresh();
    }
    function refresh(){
      const box=root.querySelector('.kid-controls');box.replaceChildren();
      const win=taps.length===5&&taps.every((n,i)=>n===answer[i]);
      actions(win?[['Take the rhythm to Pip',()=>finish('Miko'),'go']]:
        labels.map((v,i)=>[v,()=>press(i),'hit'+i]),box);
      root.querySelector('[data-idea]').innerHTML=fine('You · '+(taps.map(i=>labels[i]).join('   ')||'…'))+
        text(win?'“There. Now it sounds like it’s going somewhere.”':taps.length===5?'Miko saves your beat for another train. Try hers again.':'“The first two are the train waking up.”');
    }
    refresh();
    const c=animate(root,({rect:r,ellipse:e},n)=>{
      r(0,0,144,75,'#6c4557');r(0,0,144,10,'#a8644d');r(0,10,144,2,ink);
      r(0,54,144,21,'#ab664f');r(0,54,144,2,'#d98e5c');
      const current=echo?answer[(echo-1)/3|0]:taps.at(-1);
      if(echo&&++echo>15)echo=0;
      for(let j=0;j<3;j++){
        const x=24+48*j;
        if(current===j){e(x,44,22,21,'#fff6bb3f');for(const a of [-1,1])r(x+6*a,16+n%3,2,5,cream);}
        e(x,59,17,4,'#6225416a');
        if(j===0){
          r(x-13,38,27,18,sea);e(x,55,13,4,sea);e(x,39,14,5,cream);r(x-13,50,27,2,'#f0b354');
        }else if(j===1){
          r(x-14,43,29,15,ink);r(x-13,44,27,13,'#e1774c');r(x-13,44,27,5,'#f3b95b');r(x-7,51,15,2,ink);
        }else{
          e(x,40,10,11,gold);r(x-10,41,21,12,gold);r(x-13,51,27,4,'#ffda6e');e(x,56,3,3,ink);
        }
      }
    },60);
    c.onclick=ev=>{
      const b=c.getBoundingClientRect(),i=Math.floor((ev.clientX-b.x)*3/b.width);
      if(i>=0&&i<3&&taps.length<5)press(i);
    };
  }
  function showTrain(k){
    const classList=friends.filter(k=>stateOf(k).friend),full=classList.length===3;
    const flags=get('loomRoom',{}).orders?.[1]?.cloth;
    const root=show('The paper railway',canvas(154,80,'A paper train crossing a bridge with all the pieces the children made.')+
      fine('On board · '+['Luna',...classList].join(', '))+
      (flags?text('Twelve of Mei’s flags hang over the line. Ivo waves at the very last one. It takes its time waving back.'):'')+
      text(full?'The train went past every cubby. On the way back the grown-ups had to lift their feet.':
        k?roster[k].gift:'The paper goes all the way round the room. There’s space for more tracks.'),[
      window.FarmPaperTrain?.entry?.(),k&&['Meet '+roster[k].parent,()=>visitParent(k),'parent'],
      classList.includes('Miko')&&['Play the signal',()=>FarmDevices.sound([0,0,9,5,9]),'signal'],
      age()>=8&&['The page that grew into a play','her-book','page'],schoolBack]);
    animate(root,(p,n,d)=>{
      const {rect:r,ellipse:e,poly:f}=p;
      r(0,0,154,80,'#ffe9b3');
      for(let i=0;i<12;i++)r(0,i*8,154,1,'#95705528');
      e(125,22,10,10,'#ec9b52');
      if(flags)for(let i=0;i<12;i++){
        const u=1+i*13,v=1+Math.round(4*Math.sin(Math.PI*i/11));
        r(u,v,13,1,ink);
        for(let y=0;y<8;y++)for(let x=0;x<8;x++){
          const flutter=Math.round(Math.sin((n-i-(i===11?6:0))*.2)*y/3);
          r(u+x+flutter,v+1+y,1,1,flags.colors[Number(flags.design[x+8*y])]);
        }
      }
      for(let j=0;j<9;j++){
        const x=j*23-n%23;
        f([[x,59],[x+10,35+(j%3)*4],[x+24,59]],'#7aa17e');
        for(let i=0;i<3;i++)r(x+3+i*5,45-i%2*5,3,2,'#6d946c');
      }
      r(0,68,154,12,'#62aaaf');
      r(0,57,154,5,ink);r(0,58,154,2,'#c9834f');
      if(classList.includes('Pip'))for(let j=0;j<6;j++)r(8+j*27,62,6,14,'#a4523f');
      const x=n%232-25;
      engine(p,x,55,n);
      classList.forEach((name,i)=>{
        const a=x-23*(i+1);
        r(a,43,20,11,roster[name].color);r(a+2,45,16,5,cream);r(a+9,45,2,5,ink);
        for(const j of [4,16])e(a+j,55,3,3,ink);
      });
      if(classList.includes('Daisy')){
        const y=13+Math.round(3*Math.sin(n*.1));
        f([[x-15,y+3],[x-14,y+3],[x+5,39]],ink);
        f([[x-15,y-6],[x-4,y],[x-15,y+11],[x-26,y]],'#3c789c');
        f([[x-15,y-6],[x-4,y],[x-15,y+11]],'#6dc7cc');
      }
      if(classList.includes('Miko'))for(let i=0;i<3;i++){
        const u=x+26+10*i,v=33-(n+i*5)%16;
        r(u,v,2,8,ink);e(u-2,v+7,3,2,ink);r(u,v,5,2,ink);
      }
    },55);
  }
  function look(t,area){
    if(!room||room.area!==area)return false;
    if(t.id==='class-cubbies')school();
    else if(t.id==='class-parent'&&room.family)visitParent(room.family.name,true);
    else if(t.id==='class-miko')meet('Miko');
    else if(t.id==='little-station')station();
    else if(t.id==='patrol-clue'&&room.patrol)question(room.patrol.id);
    else return FarmChild.look?.(t,area)||false;
    return true;
  }
  FarmLife.register({'play-home':welcomeBook,'police-station':station,'little-preschool':school,'little-cases':casebook});
  return {prepare,step,paint,look,hello,schoolInvite,pinTarget};
})();
