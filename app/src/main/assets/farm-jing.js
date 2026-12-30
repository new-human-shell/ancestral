/* 林静. All scenes are original fiction. Nothing here creates a contact,
   sends messages or runs commands on the device. */
'use strict';
window.FarmJing=(()=>{
  const {get,set,open,show,scene,text,fine,animate,canvas,turn,event}=FarmPage;
  const art=FarmJingArt;
  const saved=()=>get('quietForest',{});
  const keep=data=>set('quietForest',{...saved(),...data});
  // Only the year is known. Keep the three date boundaries together so
  // a real birthday can replace the year-only estimate without editing a save.
  const birthYear=2000,arrivalYear=2026;
  const year=t=>t.year+FarmYears.age()-3;
  const age=(t=FarmDay.time())=>Math.max(0,year(t)-birthYear);
  function early(t){
    const y=year(t);
    if(y<birthYear)return 'absent';
    if(y<birthYear+18)return 'fujian-home';
    if(y===2022&&t.month===10)return 'yunnan-hills';
    if(y<arrivalYear)return 'shanghai-bund';
    return '';
  }
  // Moving the birth year doesn't change the later family chapters.
  const married=()=>FarmYears.age()>=5;
  const today=()=>FarmCallClock.day(FarmDay.time());
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const flat='jing-flat',court='jing-landing',club='jing-club';
  const has=id=>id===court||id===flat||id===club;
  const leave=['See you later',()=>closeModal(),'leave'];
  const exit=['Put it back',()=>closeModal(),'leave'];
  const home=()=>open(court);
  const lunch=t=>!early(t)&&t.weekday&&t.minutes>=720&&t.minutes<780;
  function where(t=FarmDay.time()){
    if(early(t))return early(t);
    if(lunch(t))return 'town';
    if(t.minutes>=990&&t.minutes<1110)return club;
    if(t.minutes>=1260&&t.minutes<1380&&[1,3,5,6].includes(t.dayOfWeek))return 'bench';
    return flat;
  }
  function grown(){
    const p=FarmLife.profile;
    if(!p||p.pet||FarmLife.visiting||FarmLife.role==='luna'||FarmYears.age()!==3)return false;
    const years=currentAge(p);
    if(years!==null)return years>=18;
    return !/^(child|daughter|son|kid)$/i.test(p.relation||'')&&['jason','mei','ramya','mark','susie'].includes(FarmLife.role);
  }
  function person(t=FarmDay.time()){
    const sex='Female',years=age(t);
    return {id:'past:jing',name:'Jing Lin',sex,age:years,jing:true,ornament:true,
      appearance:{...AvatarMaker.preset(5,sex,ageStage({age:years})),hair:years<2?0:years<8?6:years>=34?20:8,hairColor:years>=47?'#51404d':'#251d31',
        shirt:2,shirtColor:'#8f71a7',pantsColor:'#34415e',skin:'#efb38a',eyes:'#47323f',eyeShape:3,
        brows:3,hat:0,facial:0,detail:0,glasses:0,visualAge:years}};
  }
  function doctor(){
    return {id:'past:doctor',name:'Doctor',sex:'Male',age:4+FarmYears.age()-3,jing:true,
      pet:{species:'cat',breed:'orange-tabby'}};
  }
  function locals(id,t,local){
    if(early(t))return [];
    const pos=where(t),roster=[];
    const add=(id,name,years,sex,look)=>roster.push({...local(id,name,years,sex,look),jing:true});
    if(id===flat){
      if(FarmYears.age()<=15)roster.push(doctor());
      if(pos===flat)roster.push(person());
      if(married()&&t.minutes>=1080)add('eli','Eli',age()+2,'Male',11);
    }
    if(id===court&&pos==='bench')roster.push(person());
    if(id===club){
      if(pos===club)roster.push(person());
      if(t.minutes>=480&&t.minutes<1200){
        add('reading-mira','Mira',age()+5,'Female',12);
        add('eli','Eli',age()+2,'Male',11);
      }
    }
    return roster;
  }
  function patrol(...pairs){
    const path=pairs.map(([x,y])=>({x,y}));
    return {...path[0],path};
  }
  function make(id,t){
    const pos=where(t),apartment=id===flat,street=id===court;
    const w=street?416:346,h=254,targets=[],blocks=[],seats=[];
    function thing(id,label,x,y,width,height,depth=16){
      const left=x-width/2;
      targets.push({kind:'look',id,label,x,y:y+8,jing:true,hitbox:{x:left,y:y-height,w:width,h:height}});
      if(depth)blocks.push({key:id,x:left,y:y-depth,w:width,h:depth});
    }
    const middle=street?202:173;
    targets.push({kind:'portal',id:'exit',label:street?'Main Street':'Pear Tree Court',to:street?'town':court,
      dir:'down',x:middle,y:243,arrival:{x:middle,y:220},hitbox:{x:middle-25,y:226,w:50,h:28}});
    if(street){
      thing('bell',pos===flat?'Jing Lin · Upstairs':'Jing Lin · Ring upstairs',202,125,58,78,0);
      blocks.push({key:'bell',x:157,y:109,w:90,h:16});
      Object.assign(targets.at(-1),{enter:pos===flat,to:flat,arrival:{x:202,y:148}});
      thing('bell-note','Jing Lin · Note by the door',247,125,32,58,0);
      targets.at(-1).verb='Read note';
      thing('pear','The pear tree',69,127,78,95);
      thing('bench','The bench',85,208,94,36,17);
      thing('notice','Neighborhood notices',348,222,54,60);
      targets.push({kind:'portal',id:'room',label:'Reading room',to:club,dir:'up',x:362,y:130,
        arrival:{x:361,y:148},hitbox:{x:284,y:35,w:120,h:85}});
      seats.push({x:110,y:187,face:'left',fixed:true});
    }else if(apartment){
      thing('arch','Old ThinkPad',61,118,87,68,27);
      thing('tv','The blue television',172,116,112,98,27);
      thing('print','On the wall',290,129,77,110,45);
      thing('shelf','Philosophy shelf',47,216,67,64,41);
      thing('chair',FarmYears.age()<=15?'Doctor’s chair':'The orange chair',291,220,69,52,35);
      if(FarmYears.age()<=15)seats.push(patrol([207,185],[220,168],[240,155],[263,165],[215,182]));
      if(pos===flat)seats.push(patrol([157,146],[102,141],[93,167],[139,179],[164,157],[175,137]));
      if(married()&&t.minutes>=1080)seats.push({x:295,y:155,face:'left',fixed:true});
    }else{
      thing('shelf','Things worth asking',48,114,74,44);
      thing('seminar','The bell and the blackboard',173,116,100,100);
      thing('catalog','Card catalog',297,114,76,44);
      thing('mail','A question for town',61,215,88,60,26);
      thing('folder','Blue folder',282,215,87,60,26);
      if(pos===club)seats.push(patrol([160,164],[126,149],[166,139],[198,165]));
      seats.push({x:68,y:147,face:'right',fixed:true},{x:263,y:147,face:'left',fixed:true});
    }
    const c=Object.assign(document.createElement('canvas'),{width:w,height:h});
    return {name:street?'Pear Tree Court':apartment?'林静 · Upstairs':'The reading room',w,h,targets,blocks,seats,
      spots:{},bounds:{x:11,y:street?118:103,w:w-22,h:street?128:143},spawn:targets[0].arrival,
      paint:art.paint(c,id,t,pos,married())};
  }
  function step(a,clock,player,distance){
    if(distance<.01)return;
    const moved=a.stride-(a.lastTinkle||0);
    if(moved<0)a.lastTinkle=0;
    if(moved<13||clock<(a.soundAfter||0))return;
    a.lastTinkle=a.stride;a.soundAfter=clock+1.08;
    if(Math.hypot(a.x-player.x,a.y-player.y)<124)FarmScore.chime(a.x<player.x?1:3);
  }
  function card(title,lines,choices,tag='',aside=''){
    return show(title,(tag?'<span data-score="'+tag+'"></span>':'')+
      (Array.isArray(lines)?lines:[lines]).filter(Boolean).map(text).join('')+
      (aside?fine(aside):''),choices,'jing');
  }
  function say(lines,choices,aside=''){
    const title='Jing Lin · 林静';
    const profile=avatar(person(),'life-portrait');
    const [first,...rest]=Array.isArray(lines)?lines:[lines];
    const root=show(title,'<div class="life-speaker">'+profile+'<div>'+text(first)+'</div></div>'+
      rest.filter(Boolean).map(text).join('')+(aside?fine(aside):''),choices,'jing');
    FarmScore.murmur?.();
    return root;
  }
  function later(min,zone,notice){
    const next=today()*1440+min+(min<FarmDay.time().minutes?1440:0);
    if(!FarmDay.waitUntil(next))return;
    open(zone);
    if(notice)FarmGame.note(notice,5);
  }
  function noTenant(){return card('Pear Tree Court','The name card for 2F is still blank.',[leave]);}
  function monday(min){
    const t=FarmDay.time(),days=(8-t.dayOfWeek)%7;
    if(FarmDay.waitUntil((today()+(days===0&&min<t.minutes?7:days))*1440+min))home();
  }
  function door(){
    if(early(FarmDay.time()))return noTenant();
    const at=where();
    if(at===flat){
      return card('Upstairs · 2F',
        [married()?'Two pairs of shoes and a loose bicycle bell.':'One pair of shoes. One sock drying on the rail.',
         'There’s a soft sound like the ornaments touching on a Christmas tree.',
         '“Oh. Hello. Come in.”'],[
        ['Go upstairs',flat,'enter'],['Go around to the reading room',club,'room'],leave]);
    }
    const stop=at===club?'The reading room. The bell goes at half past four.':at==='bench'?'A light under the pear tree. Someone is sitting at the far end of the bench.':'A scrap of paper under the bell reads “Main Street. Back at one.”';
    card('A blue window',[stop,FarmYears.age()<=15?'An orange cat looks down at you from the windowsill.':'Somebody left the television on.'],[
      at===club&&['Visit the reading room',club,'room'],
      at==='bench'&&['Walk over to the bench',()=>{closeModal();FarmGame.walkTo({kind:'look',id:'bench'});},'bench'],
      ['Wait until Jing gets home',()=>later(at===club?1120:at==='town'?782:1381,court,'There’s the sound of a little bell upstairs.'),'wait'],
      leave]);
  }
  function who(){
    const known=saved().name;
    keep({name:true});
    event('jing-name','Jing Lin · 林静 · Quiet Forest. Two trees make a forest.');
    say([known?'“It’s still a very small forest.”':'“Jing Lin. 林静. Quiet Forest.”',
      'On the back of a receipt she writes 木. Then she draws another tree beside it. 林.',
      '“Two is enough.”'],[
      ['Where did you grow up?',fujian,'home'],['The bell on your bag',bell,'bell'],['What are you studying?',major,'major'],['Talk a little longer',talk,'talk'],leave]);
  }
  function fujian(){
    say(['“Fujian. Shanghai just before here.”',
      saved().trees?.fields?'There is a folded drawing of the terraces in Yunnan tucked behind the receipt.':'',
      '“When I first got to Shanghai I kept going to the same noodle place. They’d call out my number in the way people do at home.”',
      '“I used to wait until they’d said it twice.”'],[
      ['Did you go there with your family?',father,'family'],['What did you order?',()=>say('“Oh, all sorts. You got a number even for tea.”',[[ 'Jing’s name',who,'name'],leave]),'order'],leave]);
  }
  function father(){
    say(['“My dad wasn’t around much when I was little.”',
      'She folds the receipt in half, with one tree on each side.',
      '“For ages I thought he had the same handwriting as my mother.”',
      '“She’d sign the birthday cards for both of them.”'],[
      ['Keep the receipt',()=>{keep({receipt:true});say('“You have to unfold it for the forest to work.”',[[ 'The little bell',bell,'bell'],leave]);},'keep'],leave]);
  }
  function bell(){
    keep({chime:true});
    say(['“It used to hang on a Christmas tree.”',
      'She catches a little glass bell between two fingers. As soon as she lets go it rings twice.',
      '“Mira calls it Jinglin’. She waited three weeks to tell me the joke.”'],
      [['Listen',()=>{FarmScore.listenHere();FarmScore.chime();},'listen','Turns on game music'],['The reading room',club,'room'],['Ask something else',talk,'talk'],leave]);
  }
  function major(){
    say([age()===22?'“I’m twenty-two. Philosophy major.”':age()<=27?'“I studied philosophy. I run the reading room now.”':'“I teach philosophy. We still meet over there in the afternoons.”',
      '“It’s the only place where I can take a week to answer a question and have somebody say, ‘Already?’”'],[
      ['Give me a question',seminar,'question'],['The reading room',club,'room'],['Back',talk,'talk'],leave]);
  }
  function job(){
    say('“Prostitute.”',[
      ['What are you studying?',major,'major'],['Who’s Doctor?',cat,'cat'],
      grown()&&!saved().refused&&where()===flat&&FarmGame.inspect().area===flat&&['Would you sleep with me?',refuse,'ask'],
      ['Ask something else',talk,'talk'],leave]);
  }
  function refuse(){
    if(!grown()||saved().refused||where()!==flat||FarmGame.inspect().area!==flat)return talk();
    keep({refused:true});
    home();
    say(['She gives a very quiet giggle.','“No.”','She picks up your coat. At the door she opens her arms a little. “A hug?”'],[
      ['A quick hug',()=>out(true),'hug'],['No, thank you',()=>out(false),'no']]);
  }
  function out(hug){
    closeModal();
    FarmGame.note((hug?'A brief hug. ':'')+'Jing shows you out. A tiny chime as she shuts the door.',6);
    FarmScore.chime();
  }
  function talk(){
    const first=!saved().met;
    if(first)keep({met:true});
    const room=FarmGame.inspect().area;
    const line=saved().again&&room!==court&&!saved().goodDay?['“I’m having a good day.”','She moves her book over to leave room for you.']:first?['“Oh. Hello.”','She speaks so softly you can hear the little glass ornament on her bag settle between words.']:
      married()?turn('jing-married',['“Have you seen Eli? I want to show him what the moon’s doing.”','“He’s just put the kettle on. It’s loud enough for the whole street.”','“I love that man. He’s gone out in the rain for one spring onion.”']):
      turn('jing',['“The cat’s made an appointment for you.”','“Is it still raining where you were?”','“I did have a question. I think it went home.”',
        '“You know that little pause before the bus lowers itself? I think that’s very polite.”']);
    if(saved().again&&room!==court&&!saved().goodDay)keep({goodDay:true});
    say(line,[
      [saved().name?'Quiet Forest':'Your name?',who,'name'],
      FarmPage.group('Get to know Jing',[
        ['What are you studying?',major,'major'],
        !married()&&grown()&&['What’s your job?',job,'job'],
        married()&&['Tell me about Eli',wedding,'eli'],
        ['Who’s Doctor?',cat,'doctor'],['Your family',fujian,'family']
      ]),
      FarmPage.group('Around Pear Tree Court',[
        room==='town'&&['Where do you live?',home,'flat','Pear Tree Court · 2F'],
        room===flat&&FarmPage.group('In the apartment',[
          ['What’s on the television?',tv,'tv'],['Is that a ThinkPad?',()=>terminal(),'arch']
        ]),
        ['The glass bell',bell,'bell'],['What’s happening in the reading room?',seminar,'seminar'],
        ['The pear tree',notices,'court']
      ]),leave
    ],age()+' · '+(age()===22?'Philosophy · Pear Tree Court':'Pear Tree Court'));
  }
  function cat(){
    if(FarmYears.age()>15)return oldChair();
    keep({cat:true});
    const inside=FarmGame.inspect().area===flat;
    const first=inside?turn('doctor',['Doctor, a big orange tabby, walks up your leg as far as the knee. He considers the rest of the trip.',
      'Doctor rests one paw on your wrist and looks at his other paw.',
      'Doctor’s orange stripes line up with the stripes on the cushion. He has arranged this.']):'“Doctor’s my cat. He’s the orange one in the window.”';
    card('Doctor',first,[
      inside&&['Hold out a finger',()=>card('Doctor','He puts the top of his head under your finger and does all the petting himself.',[
        ['Let him choose the program',()=>{keep({paws:true});tv();},'film'],exit]),'pet'],
      inside&&['See what he typed',()=>terminal('cat doctor'),'type'],
      doctorFilm(),
      ['Why Doctor?',()=>card('Doctor’s office','Jing has written the answer on a card. “He sits on the right page of a book and looks at the left page. He’s examining the patient.”',[leave]),'why'],leave]);
  }
  function oldChair(){
    card('A line of orange thread',['The cushion has been mended in two places. In one of them the patch has little stripes.',
      'Jing, forty-seven now, still calls this Doctor’s chair.'],[doctorFilm(),['Watch the television',tv,'tv'],exit]);
  }
  function tv(){
    const sound=FarmScore.inspect().enabled;
    const root=show('The Blue Hour in Room 2','<span data-score="blueGlass"></span>'+
      canvas(160,90,'A rose-pink silhouette dissolves into flecks on a bright blue field. A cat crosses the last frames.')+
      fine('A little film by 林静 · '+(sound?'Piano, flute and bells':'The sound is off'))+
      (saved().paws?text('There’s a little orange hair stuck under the glass. It stays put as the picture moves.'):''),[
      !sound&&['Listen · turn on music',()=>{FarmScore.listenHere();tv();},'listen'],
      ['Hold this frame',()=>freeze(),'pause'],
      doctorFilm(),
      ['About the film',filmNotes,'notes'],['The old ThinkPad',()=>terminal(),'arch'],exit
    ],'jing');
    const film=animate(root,(_,k,d)=>art.play(d.canvas,k),reduced()?0:111);
    function freeze(){
      const paused=show('Hold this frame','<span data-score="blueGlass"></span>'+canvas(160,90,'A still from Jing’s film')+
        text('She has let the music go on.'),[['Let it move',tv,'play'],['About the film',filmNotes,'notes'],exit],'jing');
      paused.querySelector('canvas').getContext('2d').drawImage(film,0,0);
    }
  }
  function filmNotes(){
    card('In the margin of a program',[
      '“This is my window in Fujian. We left when I was small. I can still put everything back exactly where it was.”',
      'Beneath that, in newer ink, “Mum says we never lived on that side of the building.”',
      'There is a little arrow pointing at both sentences. “Leave these in.”'],[
      ['Watch it again',tv,'play'],['Look through the program',()=>terminal('cat window'),'arch'],exit],'blueGlass');
  }
  // This little shell recognizes only its own files and words. There is
  // no bridge to a command interpreter, host files, or network.
  function terminal(command='ls'){
    if(!saved().arch)keep({arch:true});
    const prompt='<div class="jing-screen"><div class="jing-badge">▲  Arch Linux</div>'+
      '<pre aria-live="polite"></pre><div class="jing-input"><label for="jing-keys">jing@forest ~ $</label>'+
      '<input type="text" autocomplete="off" autocapitalize="none" spellcheck="false" id="jing-keys" aria-label="ThinkPad command" maxlength="80">'+
      '<button class="life-option">↵</button></div><i></i></div>';
    const root=show('Jing’s ThinkPad',prompt+fine('An old X220. Type help or tap a command.'),[
      ['cat doctor',()=>run('cat doctor'),'cat'],['cat window',()=>run('cat window'),'window'],
      ['cat thesis',()=>run('cat thesis'),'thesis'],['play blue',tv,'play'],
      ['The reading room',club,'room'],exit],'jing');
    const log=root.querySelector('pre'),input=root.querySelector('input');
    const files={
      doctor:'zzzzzzzzzzzzzzzzzzzzzzzzzz\n\nHe wrote this himself.\nI added the line break.  — J',
      window:'Cut 14 · bedroom facing west\nCut 15 · bedroom facing east\n\nBoth prints on the same reel.\nRun “play blue”.',
      thesis:'Is a bell still ringing if the only thing moving is a second bell?\n\nField work · Pear Tree Court.\nTry “ring”.',
      forest:'木  +  木  →  林\n林静\n\nPlease leave the rubber band on the lid. It holds the two sides of the hinge together.',
      ...(married()?{eli:'The keyboard has lost its E.\nA piece of paper reads\n“borrow mine”\n\nHis keyboard is missing its E.'}:{})
    };
    function run(raw){
      const cmd=raw.trim().toLowerCase().replace(/\s+/g,' ');
      if(!cmd)return;
      if(cmd==='play blue'||cmd==='mpv blue')return tv();
      if(cmd==='clear'){log.textContent='';return;}
      const replies={help:'ls · cat FILE · whoami · uname -a · pwd · date · ring · play blue · clear',
        ls:Object.keys(files).join('  '),whoami:'jing',pwd:'/home/jing',
        'uname -a':'Linux forest 6.12.1-arch1-1 x86_64 GNU/Linux',uname:'Linux',
        'cat /etc/os-release':'NAME="Arch Linux"\nID=arch\nPRETTY_NAME="Arch Linux"',
        'pacman -Q mpv':'mpv 1:0.39.0-2',date:FarmDay.time().label,
        ring:'The bell by the window rings. A second, quieter sound comes from the reading room.'};
      if(cmd==='ring'){FarmScore.chime();keep({rang:true});}
      const file=cmd.slice(4);
      const reply=cmd.startsWith('cat ')&&Object.hasOwn(files,file)?files[file]:Object.hasOwn(replies,cmd)?replies[cmd]:'This is Jing’s little shell. Try help.';
      log.textContent=(log.textContent+'$ '+raw+'\n'+reply+'\n').slice(-1200);
      log.scrollTop=log.scrollHeight;
    }
    root.closest('form').onsubmit=e=>{e.preventDefault();run(input.value);input.value='';};
    run(command);
  }

  // Use the actual farm sprites in a close-up of the far end of the
  // court. A minute here belongs to the player. There's no timer to beat.
  function picture(root,kind){
    const woman=person(),man={sex:'Male',appearance:AvatarMaker.preset(11,'Male',3)};
    const player=FarmYears.player(FarmLife.profile);
    const subjects=[woman,kind==='wedding'?man:player].map(p=>FarmSprites.create(p.appearance||AvatarMaker.preset(0),0,currentAge(p),false));
    animate(root,(_,frame,d)=>{
      const a=FarmPlacesArt.kit(d.canvas),{w,h,r,e,f,box,line}=a;
      const night=kind!=='wedding';
      a.horizon(53,night);
      for(let i=0;i<15;i++){
        const x=i*12,y=22+FarmArt.noise(i,5)%19;
        r(x,y,12,41,night?'#2d3753':'#a37373');
        for(let j=0;j<4;j++)r(x+2+j%2*5,y+4+Math.floor(j/2)*9,3,5,(i+j)%4?'#704769':'#fed18c');
      }
      r(0,55,w,h-55,'#292039');r(0,55,w,3,'#975463');
      if(night){
        e(128,14,9,9,'#fff5c6');e(125,12,8,8,'#293762');
        r(7,0,8,63,'#201932');r(12,0,47,4,'#201932');
        for(let i=0;i<10;i++)e(i*6,0,11,4+FarmArt.noise(i,81)%9,'#28384d');
        r(42,0,1,21,'#241c30');e(42,20,5,7,'#ef885e');e(42,20,3,6,'#fff3b9');
        f([[40,24],[45,24],[81,h],[13,h]],'#ffcb8826');
      }else{
        for(let i=0;i<9;i++){
          const x=5+i*19,y=4+9*Math.sin(i*.4);
          line(x,y,x+19,4+9*Math.sin((i+1)*.4),'#55354e');
          r(x,y,2,5,'#d6ae81');e(x,y+6,3,4,'#fff4c5');
        }
      }
      for(let i=0;i<3;i++)box(29,39+i*6,116,6,'#754451','#251932','#d77b59');
      box(26,56,122,6,'#714756','#241632','#d77b59');
      r(32,62,4,9,'#241632');r(139,62,4,9,'#241632');
      const paired=kind==='wedding',alone=kind==='alone';
      const x=paired?96:118;
      d.drawImage(subjects[0].frame(paired?'left':'right',0),0,0,24,28,x-12,31,24,28);
      if(!alone)d.drawImage(subjects[1].frame(paired?'right':'left',0),0,0,24,28,paired?62:34,31,24,28);
      if(!paired&&frame%55<10){r(x+3,41,3,3,'#ebb394');r(x+1,43,5,4,'#9588c4');}
      if(paired){r(81,49,8,2,'#eab284');r(84,48,2,2,'#ffdc8a');}
      for(let i=0;i<11;i++){
        const x=(i*71+frame)%w,y=(i*13+frame*.3)%h;
        r(x,y,1,1,i%2?'#ffe797':'#ffc6c4');
      }
    },reduced()?0:180);
  }
  function still(kind,title,lines,options){
    const root=show(title,'<span data-score="'+(kind==='wedding'?'forest':'mute')+'"></span>'+
      canvas(174,75,kind==='wedding'?'Jing and Eli on a bench under paper lanterns':'The two ends of a bench in a quiet street')+
      lines.map(text).join(''),options,'jing');
    picture(root,kind);
  }
  function bench(){
    if(where()!=='bench')return card('The bench',
      saved().sat?['Somebody has swept the fallen pears out from under the seat.','There’s still a little crescent of clean wood at either end.']:
      ['There’s a mark in the varnish where something warm has sat often enough to leave a ring.','In small writing on the underside, “The last bus comes by here even after it stops taking passengers.”'],[
        ['Visit on Monday evening',()=>monday(1270),'evening'],
        ['Look at the notices',notices,'notice'],exit]);
    const d=today();
    const sad=!married()&&FarmArt.noise(d,19)%4!==0;
    if(saved().sat===d)return quietBench(sad);
    still('alone','Under the pear tree',sad?
      ['Jing is crying. She sees you and turns to look at the timetables across the street. Her sleeve stays up by her face.',
       '“I can’t see what time the last one is,” she says.']:
      ['Jing is sitting at the far end of the bench with a pear wrapped in a paper napkin.',
       '“Listen. When one falls, you can hear all the others moving.”'],[
      ['“Can I sit here?”',()=>{keep({sat:d});quietBench(sad);},'sit'],
      ['Keep walking',()=>closeModal(),'walk'],
      sad&&['Read the timetable to her',()=>still('alone','The last one',[
        '“Eleven twenty.”','“Thank you.”','She puts her glasses back on. The lenses have fogged again.'
      ],[['Stay at the other end',()=>{keep({sat:d});quietBench(true);},'stay'],leave]),'time']
    ]);
  }
  function quietBench(sad){
    still('two','At the far end',[
      'She slides her book into her bag to make room for you.',
      sad?'A bus stops. Neither of you gets on. The woman driving leaves the doors open a few seconds longer.':
        'The pear comes apart in two pieces. You get the half with the sticker.'
    ],[['Stay a while',()=>still('two','Pear Tree Court',[],[
      ['A little later',()=>still('two','A little later',[
        '“Will you sit here again?”','She feels in her bag for her keys. “I mean, even if I’m having a good day.”'
      ],[['“Yes.”',()=>{keep({again:true});closeModal();},'yes'],leave]),'later'],['Head home',()=>FarmGame.goHome(),'home']]),'stay'],
      ['Leave her the rest of the bench',()=>closeModal(),'leave']]);
  }
  const questions=[
    {title:'The bell in the next room',problem:'I ring my bell. The one in the next room begins to ring too. I put a hand over mine. Where is the sound now?',
      answers:[['In the second bell','“I’m going to write that down. The second bell gets a very small part in most accounts of this.”'],
        ['Still travelling','“Then at some point it must have been in the doorway. Could you hold the door for a sound?”'],
        ['With the person who heard it','“I was hoping you’d say that. It means I get to keep one.”']],
      echo:'The next day a bell hangs on each side of the wall. The two clappers are different lengths.'},
    {title:'Two windows',problem:'I remember a bedroom facing west. My mother remembers an east window. We draw the room separately. We put the bed in the same place. What should I film?',
      answers:[['Both windows','“I can expose the same piece of film twice.”'],['The bed','“Of course. We both slept in it.”'],
        ['Your mother drawing','“I’d forgotten that I could ask her to do it again.”']],
      echo:'Somebody has laid two maps on top of one another and held them up to the light.'},
    {title:'The unclaimed book',problem:'I leave a book on a bus every Monday. Every Friday a different person brings it back. Am I running a library?',
      answers:[['Only on weekdays','“That seems reasonable. I do want Sundays off.”'],['Ask the readers','“It hadn’t occurred to me that they might have a name for it already.”'],
        ['You’re a reader too','“Oh. I wonder how many other books are going round.”']],
      echo:'There is a little shelf inside the bus stop now. On the underside of the shelf someone has written “Open Sundays.”'}
  ];
  function doctorFilm(){
    const q=FarmPaw.summary();
    return ['Doctor’s Other Morning','paw-arrive','paw',q.entered?
      'The projection desk · '+q.seen+' of 8 reels':'Jing’s second film · Play as Doctor'];
  }
  function seminar(){
    const replies=saved().answers||{};
    card('Jing’s reading room',['One page on every table. Under each question a space is left for a reply.',
      '“You can change your mind. Just put the date on both.”'],[
      ...questions.map((q,i)=>[q.title,()=>question(i),'q'+i,replies[i]?q.answers[replies[i].answer][0]:'']),
      doctorFilm(),
      ['Make a little lending library',library,'library'],
      ['Afternoon meeting · 4:30',()=>later(1000,club,'Jing is by the blackboard.'),'meet'],
      ['The blue folder',folder,'folder'],exit]);
  }
  function question(i){
    const q=questions[i],old=saved().answers?.[i];
    card(q.title,[q.problem,old&&'Your last answer was “'+q.answers[old.answer][0]+'”.',
      old&&old.day<today()&&q.echo],[
      ...q.answers.map(([label,reply],j)=>[label,()=>{
        const answers={...saved().answers,[i]:{day:today(),answer:j}};
        keep({answers});card('In violet ink',[reply,'— 林静'],[
          ['Another page',seminar,'next'],['Look for the book',library,'library'],exit]);
      },'answer'+j]),['Back to the table',seminar,'back'],exit]);
  }
  function library(){
    const q=saved();
    if(!q.loan)return card('The first book',['There are three paperbacks in a bag marked “Bus stop”.','Jing has left you the choice of which one goes first.'],[
      ...['A book of questions','A history of the pear','A manual for the X220'].map((book,i)=>[book,()=>{
        keep({loan:{book,day:today(),stop:0}});
        event('jing-library','Jing started a lending library at the Main Street bus stop. I chose the first book.');
        library();
      },'loan'+i]),exit]);
    const {book,stop,day}=q.loan;
    const next=stop===0?'The Main Street school bus':stop===1?'The hospital book cart':'The reading room';
    const sentence=[book+' is wrapped in paper. “Leave it by the bus, would you? On the little bench.”',
      'A person with a postcard for a bookmark has taken '+book+' to the hospital.',
      'Ruth has brought the book back with a rubber band round it. Somebody’s tucked a note inside.'][stop];
    card('A very small library',[sentence,...(stop===2&&q.returned?['“I saw you put this here.”','“I’d been riding all the way to the end of the line for weeks. This time I got off.”']:[])],[
      stop===0&&['Go to the bus',()=>FarmGame.streetAt('bus'),'bus'],
      stop===1&&['Look among the paperbacks','call-hall','hospital'],
      stop===2&&!q.returned&&['Read the note',()=>{keep({returned:true});library();},'read'],
      window.FarmBackroad?.offer?.('jing'),
      stop===2&&q.returned&&['The next loan',()=>{keep({loan:null,returned:false});library();},'another'],
      ['The blackboard',seminar,'back'],exit],'',next+(day<today()?' · From an earlier day':''));
  }
  function lend(at){
    const q=saved().loan;
    if(!q)return false;
    if(at==='bus'&&q.stop===0){
      card('The empty shelf','There’s a paperback-sized space at one end of the bench.',[
        ['Leave “'+q.book+'”',()=>{keep({loan:{...q,stop:1}});library();},'drop'],exit]);return true;
    }
    if(at==='book'&&q.stop===1){
      card('Among the paperbacks',['The book is open on Ruth’s cart. “I’ve always wondered where these come from.”',
        'She slides a postcard in between the pages.'],[
        ['It’s from Jing’s reading room',()=>{keep({loan:{...q,stop:2}});card('Ruth','“I’ll bring it back on my way home.”',[
          ['Visit the reading room',club,'visit'],exit]);},'ruth'],exit]);return true;
    }
    return false;
  }
  function folder(){
    if(married())return wedding();
    card('The blue folder',['A photo of Jing and a young man trying to get a library card out of a storm drain with two chopsticks.',
      '“His name is Eli. We’d better find him another card.”'],[
      FarmLife.household&&['Visit their wedding · two years later',()=>{
        FarmVoid.ticket(5,()=>{open(club);wedding();});
      },'future','A visit in time. ↶ Present returns home.'],
      ['Close the folder',()=>closeModal(),'leave']]);
  }
  function wedding(){
    if(!married())return folder();
    const guest=saved().guest;
    still('wedding',FarmYears.age()===5?'Two years later':'The wedding photograph',[
      'Jing has asked everyone to come to the reading room after the courthouse. Somebody has covered the blackboard in little trees.',
      '“It means I can stay here,” she says. “I love him. I want to be an old lady with him.”',
      'Eli is trying to cut a round cake into eleven equal pieces. She takes her shoes off and goes over to help.'
    ],[['A page in the guest book',guestbook,'guest',guest],
      ['A minute with Eli',eli,'eli'],['The years after',afterWedding,'after'],
      ['Return to the present',FarmDay.present,'present'],leave]);
  }
  function guestbook(){
    card('The guest book','There’s one blank page left. Jing’s glass bell is holding it open.',[
      ...['Two little trees','A diagram of the cake','A pear on a bench'].map((s,i)=>[s,()=>{
        keep({guest:s});event('jing-guest','Jing and Eli’s wedding. In the guest book, '+s.toLowerCase()+'.');
        card('In the crook of her elbow',['Jing passes the book to Eli without taking her finger off the page.',
          'He leans in until their heads touch.'],[['Keep the photograph',wedding,'wedding'],leave]);
      },'draw'+i]),leave]);
  }
  function afterWedding(){
    card('The years after',[
      saved().guest?'Jing opens the guest book to your page. '+saved().guest+'. The book opens there by itself now.':'They still keep the guest book on the same shelf as the dictionaries.',
      'Eli tells her the bus is here. They put their coats on, and for a moment you hear two little bells.',
      'She has given him one for his zipper.'
    ],[['The photograph',wedding,'photo'],['Visit their apartment',flat,'visit'],['Return to the present',FarmDay.present,'present'],leave],'forest');
  }
  function eli(){
    card('Eli',married()?['“She takes the bell off my coat on the nights I’ve got to leave early so I won’t wake her.”',
      '“I keep meaning to ask when she wakes up to put it back.”']:
      ['“Jing and I are trying to find a way to stop the door banging. So far we’ve tried three dictionaries.”'],[
      [married()?'The wedding photograph':'The blue folder',folder,'photo'],['The reading room',seminar,'room'],leave]);
  }
  function notices(){
    card('Pear Tree Court',[
      '2F · 林静 · Jing Lin'+(married()?' & Eli':' · Doctor'),
      'Main Street at noon on weekdays. Reading room every day from 4:30 to 6:30. Sometimes out under the pear tree after nine.',
      'If you need to borrow a screwdriver, knock twice.'
    ],[['Visit the reading room',club,'room'],['Next afternoon meeting',()=>later(1000,club),'meet'],
      ['Visit the courtyard on Monday night',()=>monday(1280),'night','9:20 PM · ↶ Present returns home'],
      ['Visit upstairs after supper',()=>later(1170,flat),'home','7:30 PM · ↶ Present returns home'],
      ['The blue folder',folder,'folder'],leave]);
  }
  function alongTheWay(p){
    const old=saved(),y=p.age,tag=p.chinaVisit;
    const place=tag==='fujian-home'?'Fujian':tag==='shanghai-bund'?'Shanghai':'Yunnan';
    const aside=place+' · '+(y===0?'A baby':y===1?'One year old':y+' years old');
    function page(words,choices=[]){
      const root=show('Jing Lin · 林静','<div class="life-speaker">'+avatar(p,'life-portrait')+
        '<div>'+text(words)+'</div></div>'+fine(aside),[...choices,leave],'jing');
      FarmScore.murmur?.();
      return root;
    }
    const ring=['Ring the little bell',()=>{FarmScore.chime();page(y<3?
      'Two fingers close around the string. For a moment, on the tin roof, you can hear every single drop of rain.':
      '“再来一次！” She waits until the last note is gone. “Once more.”');},'ring'];
    const tree=(name,part,after)=>[name,()=>{
      keep({trees:{...saved().trees,[part]:true}});
      event('jing-slip-'+part,after);
      page(after);
    },'tree'];
    if(y<3)return page(y<1?'Jing stretches a small, determined hand toward the bell hanging above her blanket.':
      '“铃铃。” Jing puts a spoon in your hand and points at the bell.',[ring]);
    if(tag==='fujian-home'){
      const greeting=y<7?'“木！” She draws a tree with a wet finger on the table. “Now you draw one. Quick, before mine dries.”':
        y<13?'“两个木字。” Jing has put two trees side by side on a scrap of paper. “That’s 林. Now fold it here and see how many are left.”':
        '“Shanghai is on the other side of this fold.” Jing has made a whole railway timetable fit in her pocket. “Do you think I’ll still hear the rain on the roof?”';
      return page(greeting,[tree('Draw a tree beside hers','home','Jing folds the scrap down the middle. On one side is your tree. On the other is hers.'),ring]);
    }
    if(tag==='shanghai-bund'){
      return page((y===18?'“First week in Shanghai.” ':y===22?'“I’m twenty-two. Philosophy major.” ':'')+
        '“Listen. The woman at the noodle stall calls out the numbers the way we say them in Fujian.” A voice from the queue calls, “三十七号！”',[
        ['Wait for number 37 again',()=>page('“三十七号！” Jing only gets up the second time. “Two chances to be home for the price of a bowl.”',[
          tree('Keep the number slip','bund',old.trees?.home?'She folds the slip in half. Two very familiar trees, one on each side.':'On the back of the ticket she has drawn a tiny forest. Two trees.')]),'wait'],
        ['Ask about the river',()=>page('“If I forget which side I’m on, I look for the clock. If I forget the time, I look at the water.”'),'river']]);
    }
    return page('“十一月。November.” Jing tips her notebook sideways. The terraces are full of water. “How many moons do you see?”',[
      ['Just the one',()=>page('“Good. You can take it with you, then. I’ve got another hundred down here.”'),'one'],
      tree('Sketch the terraces','fields',old.trees?.bund?'The ticket from the Shanghai noodle stall makes an excellent bookmark. A moon peeks out above the number 37.':'A white line of moonlight runs along each step of the folded paper.')]);
  }
  function meet(p){
    if(p.chinaVisit)return alongTheWay(p);
    if(p.id==='past:doctor')return cat();
    if(p.id==='past:eli')return eli();
    if(p.id==='past:reading-mira')return card('Mira','“I call her Jinglin’. I waited three weeks to tell her that. Oh, she told you?”',[
      ['The little library',library,'loan'],['The blackboard',seminar,'board'],leave]);
    if(where()==='bench'&&FarmGame.inspect().area===court)return bench();
    return talk();
  }
  function use(target){
    if(early(FarmDay.time()))return noTenant();
    switch(target.id){
      case 'bell':return where()===flat?open(flat):door();
      case 'bell-note':return door();
      case 'pear':case 'notice':return notices();
      case 'bench':return bench();
      case 'tv':return tv();
      case 'arch':return terminal();
      case 'print':return filmNotes();
      case 'chair':return cat();
      case 'seminar':case 'shelf':return seminar();
      case 'catalog':case 'mail':return library();
      case 'folder':return folder();
    }
  }
  FarmLife.register({'quiet-forest':notices,'blue-hour':tv,'reading-room':seminar});
  return {make,has,locals,meet,use,step,person,lunch,lend,where,early};
})();
