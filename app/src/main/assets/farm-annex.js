/* There is no bell here until a child writes one. The building can be
   visited on either side of Ari's envelope in the book. */
'use strict';
window.FarmAnnex=(()=>{
  const {get,set,event,show,scene,text,fine,open,turn,canvas,animate}=FarmPage;
  const rooms={
    annex:['New Human School','The neighborhood',[['first-room','The first classroom'],['coat','The cloakroom']]],
    clocks:['The mathematics room','School hall',[['clockwork','Six pendulums'],['chalk','A question in chalk'],['ramp','The rolling table'],['mark-tape','Two tracks'],['ledger','The question book']]],
    bits:['The computer room','School hall',[['rack','Inside the cabinet'],['computer','A machine for one'],['game-desk','Play a creation'],['parcel','Special delivery'],['ledger','The question book']]],
    bindery:['The workshop','School hall',[['engine','A broken music box'],['shuttle','Mei’s loom'],['offcuts','Paper and cloth'],['parcel','Special delivery'],['ledger','The question book']]],
    stacks:['The lending library','School hall',[['shelf','The books people argued with'],['borrow','The returns desk'],['shelf','Books by the window'],['chalk','The lost question'],['ledger','The question book']]]
  };
  const has=id=>Object.hasOwn(rooms,id);
  const later=()=>FarmYears.age()>=15||get('graduate');
  const cast={annex:['Ari','Kit'],clocks:['Nellie','Mark'],bits:['Pip','Ramya'],bindery:['Ada','Mei'],stacks:['Lin','Aster']};
  const kids={Ari:[8,'Female',3],Kit:[17,'Female',4],Nellie:[9,'Female',8],Pip:[7,'Male',12],Ada:[11,'Female',2],Lin:[10,'Male',9],Aster:[56,'Female',10]};
  function locals(id,t,local){
    const list=cast[id].slice();
    if(t.night)return id==='annex'?[local('night-sol','Sol',40,'Male',3,{})].map(p=>({...p,annex:true})):[];
    if(id==='annex'&&later())list[1]='Pip';
    return list.map(name=>{
      const [age,sex,look]=kids[name]||[name==='Mark'?69:35,name==='Mark'?'Male':'Female',name.toLowerCase()];
      const grown=later()&&age<18&&name!=='Pip';
      const whom=local('nhs-'+name.toLowerCase(),name,age+(grown?12:0),sex,look);
      whom.annex=true;whom.teacher=grown;return whom;
    });
  }
  function make(id,t){
    const hall=id==='annex',w=hall?422:320,h=246;
    const [name,out,things]=rooms[id],blocks=[],targets=[],points=[];
    const door=(key,to,label,x,y,dir)=>{
      const up=dir==='up';
      targets.push({kind:'portal',id:key,to,label,dir,x,y,arrival:{x,y:y+(up?19:-26)},
        hitbox:up?{x:x-37,y:12,w:75,h:95}:{x:x-25,y:y-6,w:50,h:20}});
    };
    door('exit',hall?'neighborhood':'annex',out,w/2,h-20,'down');
    if(hall)for(const [i,key] of ['clocks','bits','bindery','stacks'].entries()){
      const x=58+102*i;
      blocks.push({key,x:x-37,y:85,w:75,h:21});
      door(key,key,rooms[key][0],x,112,'up');
    }
    if(hall&&window.FarmReach){
      blocks.push({key:'model',x:129,y:185,w:52,h:19});
      targets.push({kind:'portal',id:'model',to:'reach-square',label:'Reach · under the long table',dir:'up',x:155,y:211,
        arrival:{x:155,y:227},hitbox:{x:123,y:159,w:65,h:48}});
    }
    if(id==='bindery')targets.push({kind:'portal',id:'optimal',to:'optimal-studio',label:'Mei’s workshop',dir:'up',x:216,y:114,
      arrival:{x:216,y:135},hitbox:{x:198,y:24,w:34,h:83}});
    if(window.FarmSpool&&(id==='bits'||id==='bindery')){
      blocks.push({key:'spool',x:86,y:196,w:38,h:17});
      targets.push({kind:'look',id:'spool',label:id==='bits'?'Spool · the first disk':'A bird on a wire',annex:true,
        x:105,y:219,hitbox:{x:85,y:169,w:41,h:44}});
    }
    const coords=hall?[[76,210],[346,210]]:[[52,106],[160,106],[268,106],[54,213],[267,213]];
    things.forEach(([key,label],i)=>{
      const [x,y]=coords[i],width=key==='parcel'?38:76,tall=['ledger','borrow','parcel','first-room'].includes(key)?36:key==='shelf'?80:64;
      const uid=key==='shelf'&&i===2?'window-shelf':key;
      blocks.push({key:uid,x:x-width/2,y:y-20,w:width,h:20});
      points.push({id:key,x,y});
      targets.push({kind:'look',id:uid,label,x,y:y+6,annex:true,hitbox:{x:x-width/2,y:y-tall,w:width,h:tall}});
    });
    const seats=t.night?hall?[{x:132,y:156,fixed:true}]:[]:[
      {x:hall?124:95,y:148,path:[{x:hall?124:95,y:148},{x:hall?180:135,y:148}]},
      {x:hall?290:218,y:165,fixed:true,face:'left'}];
    return {name,w,h,targets,blocks,bounds:{x:12,y:89,w:w-24,h:h-97},seats,spots:{},spawn:targets[0].arrival,
      paint:FarmAnnexArt.make(id,t,w,h,points)};
  }
  const questions=()=>get('chalkQuestions',[]);
  const samples={
    Pip:'If I take my machine home, will school still be in it?',
    Ari:'If you put two songs on top of each other, what happens to the holes?',
    Nellie:'Would a really long clock tick once a year?',
    Ada:'If I unravel the strip, at what point does it stop being a rabbit?',
    Lin:'Which page in this book had the longest life outside it?'
  };
  const focus=()=>get('chalkSelected',0);
  const qFor=()=>questions().find(q=>q.id===focus())||questions().at(-1);
  const students=['Ari','Pip','Nellie','Ada','Lin'];
  function book(msg=''){
    const q=qFor(),all=questions();
    const list=[];
    if(q){
      if(all.length>1)list.push(['Turn the page',()=>{set('chalkSelected',all[(all.indexOf(q)+1)%all.length].id);book();},'turn']);
      if(!q.with)list.push(['Leave it on a desk',()=>pass(q),'pass']);
      if(q.with&&!q.after)list.push(['Look twelve years later',()=>answer(q),'answer']);
      if(q.after)list.push(['Visit the room they made',()=>open(q.room),'where']);
      if(q.after)list.push(window.FarmReach?.pageOption?.(q));
    }
    const html=(q?'<article class="life-paper">'+fine('Leaf '+(all.indexOf(q)+1)+' of '+all.length+' · '+q.who+' · '+q.date)+text(q.line)+(q.with?fine('Picked up by '+q.with):'')+
      (q.after?'<hr>'+fine('Twelve years on · '+q.with)+text(q.after):'')+'</article>':
      text('The first page is an apology for the coffee ring. All the other pages are blank.'))+
      (msg?fine(msg):'')+'<textarea id="nhs-line" aria-label="Leave a question" maxlength="480" placeholder="Something I keep wondering…"></textarea>';
    const root=show('The question book',html,[
      ['Leave this page',()=>{
        const line=root.querySelector('textarea').value.trim();
        if(!line)return book('Pip has a pencil if you need one.');
        if(all.length>=100)return book('This volume is full.');
        const item={line,id:all.length+1,who:FarmYears.future()?'Luna':FarmLife.profile?.name||'A visitor',date:FarmLife.today()};
        set('chalkSelected',item.id);set('chalkQuestions',[...all,item]);pass(item);
      },'leave'],...list]);
  }
  function pass(q){
    scene('An open book',q.line,students.map((k,i)=>[k,()=>{
      q.with=k;q.room=['annex','bits','clocks','bindery','stacks'][i];
      set('chalkQuestions',questions().map(it=>it.id===q.id?q:it));
      event('nhs-first-question','Somebody left a question in a school that doesn’t give out questions.');
      book(k+' folded the corner down.');
    },'ask-'+k,samples[k]]));
  }
  function answer(q){
    const future={
      Ari:'Your page was under the short leg of the table. I was very small and down there often. Now I always leave paper under tables. You wouldn’t believe what I find there on Fridays.',
      Pip:'I typed this into a machine before I knew how to make the letters come out. I remember waiting for the answer. We made a key that prints it again, so the next visitor can have a go.',
      Nellie:'I started to draw in the margin. Then I ran out of margin. We took all the clocks down and painted the whole wall green. There’s a box of chalk by the window.',
      Ada:'Someone put a pin through this and the first strip of cloth I made. I still have the strip. It’s the bookmark in the box I take to my first class tomorrow.',
      Lin:'I used to borrow books just to see who else had. The children have started borrowing questions. The due date stamp has no numbers on it now.'
    };
    q.after=future[q.with];set('chalkQuestions',questions().map(it=>it.id===q.id?q:it));
    set('guestTeacher',q.with);event('nhs-returns-'+q.with,q.with+' found an old page and came back to teach.');book();
  }
  function meet(p){
    const k=p.name;
    if(k==='Sol')return scene('Sol','“I keep finding questions inside the things I have to fix. One day somebody’s going to take the door off while I’m on the other side.”',[['Show me','questions']]);
    const saved=questions().filter(q=>q.with===k).at(-1);
    if(saved&&(later()||saved.after)&&!saved.after)return answer(saved);
    const more=saved?.after?['Show the page again',()=>{set('chalkSelected',saved.id);book();},'page']:null;
    const lines={
      Ari:['“The tables in my first classroom were very high. You could build a house under one without a grown-up finding out.”','“For the first year we opened the door with a key. Then we took the lock home to see how it worked.”'],
      Kit:['“I like it here after the bell. People start talking in the hallway and forget where they were supposed to go.”'],
      Pip:['“I just invented a way of writing the entire first day of school. It takes about a day to read it.”'],
      Lin:['“The library is the only place where Mum lets me bring the maximum number of things home.”'],
      Nellie:['“One of them is slow. I’ve been staring so long I don’t remember which one.”'],
      Ada:['“I made a piece of cloth so ugly we used it as a rag. I’m making another one exactly like it.”'],
      Aster:['“I was the first librarian. I used to mend the books with tape. The children hid the tape. Apparently I was removing the evidence.”'],
      Mark:['“Can you keep one hand steady and do something completely different with the other one? If you can, I’ve got two jobs for you.”'],
      Mei:['“If you show her the rabbit upside down first, what do you think she’ll call it the second time?”'],
      Ramya:['“Pip has asked me to leave one of the bugs in. I’ve spent all morning making sure it fails exactly the same way every time.”']
    };
    const lesson={Ari:'school',Kit:'questions',Pip:'tiny',Lin:'lending',Aster:'lending',Nellie:'waves',Ada:'music-box',Mark:'waves',Mei:'workshop',Ramya:'tiny'};
    scene(k+(p.teacher?' · back to teach':''),turn('campus-'+k,lines[k]),[more,window.FarmReach?.lessonOption?.(k),
      window.FarmSpool&&['Pip','Ada','Ramya'].includes(k)&&
        (FarmSpool.summary().delivered?['The envelope on the sill','spool-tray','spool']:
          k==='Ada'?['A bird on a wire','spool-bird','spool']:['The first disk','spool','spool']),
      ['Come and see',lesson[k],'see'],samples[k]&&['What was your first question?',()=>scene(k,samples[k],[['Open the question book','questions']]),'first']]);
  }
  function cloak(){
    const q=questions().find(x=>x.with==='Ari'&&x.after);
    const html=canvas(152,70,'Three coats and a child’s satchel')+text(q?'There is a question under the table. “'+q.line+'”':
      'Three familiar coats on a single hook. One sleeve has been turned inside out. In it is a permission slip signed in crayon.');
    const root=show('After hours',html,[['Try the first classroom','school','old'],['Look inside the satchel','lending','library'],['Read the question book','questions','book'],
      ['Crawl under the long table','reach-square','model']]);
    animate(root,({rect:r,ellipse:e,poly:f},n)=>{
      r(0,0,152,70,'#583543');
      for(let i=0;i<152;i+=7){r(i,0,1,70,'#915041');r(i,2,2,64,'#65353c');}
      r(0,11,152,6,'#b36a43');r(0,10,152,1,'#ffc56d');
      for(const [x,c,d] of [[41,'#275160','#549b9e'],[104,'#5d3557','#ac6981'],[73,'#98413a','#e58147']]){
        e(x,14,3,3,'#f4ba61');r(x,13,1,10,'#f5e3b2');
        f([[x,18],[x-19,26],[x-26,52],[x-16,54],[x-13,42],[x-14,68],[x+15,68],[x+13,40],[x+18,54],[x+24,52],[x+18,26]],c);
        r(x-9,26,18,40,d);r(x,27,1,40,c);r(x-3,18,8,8,c);
        for(let y=31;y<62;y+=8)r(x+2,y,2,2,'#ffe599');
      }
      const y=49+Math.round(Math.sin(n/4));
      r(96,y,29,20,'#452439');r(98,y+2,25,16,'#d89745');r(97,y+2,27,7,'#ffd872');r(108,y+6,5,6,'#8f4b33');
    });
  }
  const destinations={'clockwork':'waves','ramp':'race','ledger':'questions','chalk':'questions',
    'first-room':'school','coat':'cloak','computer':'tiny','rack':'insides','game-desk':'tiny-game',
    'shuttle':'workshop','engine':'music-box','offcuts':'scraps','shelf':'lending','window-shelf':'lending-more',
    'borrow':'returns','parcel':'school-parcel','mark-tape':'duet-table'};
  function use(key){
    if(key==='spool')return open(FarmGame.inspect().area==='bits'?'spool':'spool-bird');
    open(destinations[key]);
  }
  FarmLife.register({questions:book,cloak});
  return {has,make,locals,meet,use,questions};
})();
