/* Wilmington's real hospital, with a fictional staff and a very unofficial directory. */
'use strict';
window.FarmHospital=(()=>{
  const floors=[
    {id:'lobby',n:'L',name:'Lobby',color:'#80dbbb',desk:'Information',left:'Gifts',extra:'Coffee',
      directory:'Information · Gift shop · Way out',
      line:'“Stroke? Take the elevator to Head. Ask for Anita at the desk on the right. If you get to Second Thoughts, you’ve gone too far.”',
      side:'The get-well cards are sorted by how well you know the person. The last divider just says “We can sit here and say nothing.”',
      aside:'Two mugs, one pot. The sign says “Free refills if you stay and keep somebody company.”'},
    {id:'heart',n:'1',name:'Heart',color:'#ff9483',desk:'Cardiology',left:'Connection',extra:'Lost & found',
      directory:'Cardiology · Connection · Vulnerability · Breakups & loss',
      line:'“Cardiology is here. For palpitations that stop as soon as they text you back, try Connection.”',
      side:'Vulnerability has a new check-in system. You have to go first.',
      aside:'In the box under “Breakups & loss” are eleven hoodies, two toothbrushes and an entire record collection. Someone has come back for the dog.'},
    {id:'head',n:'2',name:'Head',color:'#ffcc62',desk:'Stroke',left:'Neurology',extra:'Laikazo',
      directory:'Neurology · Stroke · Laikázō',
      side:'“Stroke is over at the desk on the right. Anita’s got something for your phone.”',
      // λαικάζω, LSJ supplement. The extra department is an in-world joke.
      aside:'Laikázō  ·  λαικάζω\n\nAncient Greek for giving head. The sign used to be in English, but the line went all the way down the stairs.'},
    {id:'body',n:'3',name:'Body',color:'#9dd1ff',desk:'Internal Med',left:'Gym',extra:'Rear entry',
      directory:'Internal medicine · Gym · Gluteus maximus',
      line:'“Internal medicine. If it’s on the outside, just turn around a minute. We’ll think of something.”',
      side:'The gym has a new personal trainer. So far he’s learned everybody’s name and forgotten to count a single rep.',
      aside:'Gluteus Maximus has moved. Please use the rear entrance.'},
    {id:'mind',n:'4',name:'Mind',color:'#cfafff',desk:'Psychiatry',left:'Second thoughts',extra:'Lost trains',
      directory:'Psychiatry · Second thoughts · Lost trains of thought',
      line:'“Looking for Second Thoughts? It’s on the left. Unless you’d rather go right.”',
      side:'Your appointment was canceled. Then it was put back. Then they called to see if you were sure.',
      aside:'The last train of thought left the station at 4:12. It’ll be back the moment you stop trying to remember where it went.'}
  ];
  const area=f=>f.id==='lobby'?'nhrmc':'nhrmc-'+f.id;
  const find=id=>floors.find(f=>area(f)===id);
  const has=id=>!!find(id);
  const app=()=>FarmDevices.strokeApp;
  const leave=['Step away',()=>closeModal(),'leave'];
  // This is the fictional ward in Ancestral. Everyone takes the job seriously.
  const nurses=[
    {name:'Anita Handy',role:'Head of Stroke',
      line:'I’ve put the reading, the research and the people you can call in one place. Would you like Go Stroke Yourself on your phone?',
      ask:'Sorry, your name again?',
      reply:'Anita Handy. There are two Anitas on this ward. If you ask for me by my first name, you may get a Johnson.'},
    {name:'Ophelia Cox',role:'Admissions',
      line:'When you fill this in, put down what you’d like us to call you. You’d be surprised how few people want their full name read out over the loudspeaker.',
      ask:'Even the staff?',
      reply:'Especially the staff. My mother, on the other hand, insists on the full Ophelia.'},
    {name:'Mona Little',role:'Night shift',
      line:'If you’re awake at three in the morning and you want some company, ring. Being awake at three in the morning is what they pay me for.',
      ask:'What if I just feel like complaining?',
      reply:'Oh, good. I’ll bring two chairs. I’ve got a few things of my own.'},
    {name:'Jackie Offerman',role:'Workshop',
      line:'A man brought in a toolbox last week. He and his son spent all afternoon taking that chair apart and putting it back together.',
      ask:'What was wrong with the chair?',
      reply:'Nothing. They’re coming back Thursday to do the other one.'},
    {name:'Anita Johnson',role:'Family visits',
      line:'When a family asks me what to bring, I tell them to bring the dog. Then I have to explain that the hospital and I disagree on this point.',
      ask:'Are you the Anita in charge?',
      reply:'You want a Handy. I’m a Johnson. Happens all the time.'},
    {name:'Rhoda Dickson',role:'Transport',
      line:'The ride home is on me. The music is up to you. The last gentleman picked a song so long we had to go around the block twice.',
      ask:'Which song?',
      reply:'Free Bird. We were in his driveway when the guitar solo started. He looked at me and said, “Keep going.”'},
    {name:'Felicia Goodhead',role:'Discharge',
      line:'Before you go, tell me one thing you’ve been looking forward to doing at home. I’ll give you a minute.',
      ask:'What do people usually say?',
      reply:'Their own bed, mostly. One gentleman said his wife. She was standing right there. Very good answer.'}
  ];
  const nurseName=i=>app().allowed()?nurses[i].name:nurses[i].name.split(' ')[0]+(i===0?' H.':i===4?' J.':'');
  const stationId=i=>i?'nhrmc-nurse-'+i:'nhrmc-stroke';
  const team=['Who’s on duty?',()=>roster(),'ward-team'];
  function roster(){
    const badges=nurses.map((n,i)=>'<button type="button" data-ward-nurse="'+i+'">'+
      '<canvas width="40" height="44" aria-hidden="true"></canvas><span>'+esc(nurseName(i))+
      '<small>'+esc(n.role)+'</small></span><b aria-hidden="true">›</b></button>').join('');
    const root=FarmPage.show('Stroke Ward','<div class="nh-roll"><div>ON DUTY &nbsp; · &nbsp; HEAD &nbsp; / &nbsp; 2</div>'+badges+'</div>',[leave],'nh-roll');
    for(const button of root.querySelectorAll('[data-ward-nurse]')){
      const i=Number(button.dataset.wardNurse);
      FarmHospitalArt.portrait(button.querySelector('canvas'),find('nhrmc-head'),i);
      button.onclick=()=>{
        closeModal();
        FarmGame.walkTo({kind:'look',id:stationId(i)});
      };
    }
  }
  function badge(i,line){
    return '<div class="nh-speaker"><canvas width="40" height="44" aria-hidden="true"></canvas><div>'+
      '<strong class="nh-id">'+esc(nurseName(i))+', RN</strong><span class="nh-role">'+esc(nurses[i].role)+'</span></div></div>'+
      '<p class="nh-quote">“'+esc(line)+'”</p>';
  }
  function talk(i,reply=false){
    if(!i&&!reply)return desk(visible(find('nhrmc-head')));
    const n=nurses[i],adult=app().allowed();
    const rows=[reply?['Back to the desk',()=>talk(i),'ward-back']:
      (adult||![1,4].includes(i))&&[n.ask,()=>talk(i,true),'ward-ask'],team,leave];
    const root=FarmPage.show('Stroke Ward',badge(i,reply?n.reply:n.line),rows,'nh-desk');
    FarmHospitalArt.portrait(root.querySelector('canvas'),find('nhrmc-head'),i);
  }
  function visible(f){
    if(f.id==='lobby'&&app().allowed())return {...f,line:f.line.replace('Ask for Anita','Ask for Anita Handy, Head of Stroke')};
    if(f.id!=='head'||app().allowed())return f;
    return {...f,extra:'Word games',directory:'Neurology · Stroke · Word games',
      aside:'The shortest word in the hospital is on the way out. It’s the little green sign that says “GO.”'};
  }
  function elevator(current){
    const buttons=floors.map(visible).map(f=>{
      const here=f.id===current.id;
      return '<button type="button" data-floor="'+f.id+'"'+(here?' aria-current="location"':'')+'>'+
        '<span class="nh-key">'+f.n+'</span><span class="nh-floor">'+f.name+'</span><span class="nh-depts">'+esc(f.directory)+'</span></button>';
    });
    const root=FarmPage.show('Elevator',
      '<div class="nh-panel"><div class="nh-indicator"><span>NHRMC</span><output aria-live="polite"></output></div>'+
      '<div class="nh-floors">'+buttons.slice(1).reverse().join('')+buttons[0]+'</div></div>',[],'nh-lift');
    const screen=root.querySelector('output');
    screen.textContent=current.n+'  '+current.name;
    let moving=false;
    for(const button of root.querySelectorAll('[data-floor]')){
      button.onclick=()=>{
        if(moving)return;
        const f=floors.find(row=>row.id===button.dataset.floor);
        if(f===current){closeModal();return;}
        moving=true;
        button.classList.add('nh-pushed');
        screen.textContent=(floors.indexOf(f)>floors.indexOf(current)?'▲ ':'▼ ')+f.n+'  '+f.name;
        const arrive=()=>{
          if(!modal.open||!root.isConnected||FarmGame.inspect().area!==area(current))return;
          FarmScore.chime();
          FarmGame.visitPlace(area(f),'nhrmc-elevator');
          FarmGame.note(f.id==='head'?'Head · Stroke desk on the right →':f.n+' · '+f.name,3);
        };
        if(matchMedia('(prefers-reduced-motion: reduce)').matches)arrive();
        else setTimeout(arrive,460);
      };
    }
  }
  function desk(f,justInstalled=false,failed=false){
    const stroke=f.id==='head',info=f.id==='lobby';
    const allowed=stroke&&app().allowed(),ready=allowed&&app().installed();
    const name=info?'Evelyn':f.id==='heart'?'Kit':f.id==='body'?'Lou':'Pearl';
    const title=stroke?'Stroke Ward':info?'Information':f.name;
    const line=!stroke?f.line:!allowed?'Welcome to Stroke. I’m Anita. Would you like to meet the other nurses?':
      justInstalled?'All set. Look for Stroke on your phone. If you need anything else, I’m right here.':
      ready?'You still have Go Stroke Yourself on your phone. Would you like me to open it for you?':
      nurses[0].line;
    const offer=allowed?'<div class="nh-offer"><strong>Go Stroke Yourself</strong><span>'+
      (ready?'On your Ancestral phone · Opens in your browser':'Recovery ideas, new studies and dirty jokes. Free on your Ancestral phone.')+'</span></div>':'';
    const rows=[];
    if(allowed)rows.push(ready?['Open Go Stroke Yourself',()=>app().open(),'stroke-open']:
      ['Add to my phone',()=>{
        if(!app().install()){desk(f,false,true);return;}
        FarmScore.chime();
        desk(f,true);
      },'stroke-install']);
    if(allowed)rows.push([nurses[0].ask,()=>talk(0,true),'ward-ask']);
    if(stroke)rows.push(team);
    if(info)rows.push(['Take the elevator',()=>{closeModal();FarmGame.walkTo({kind:'look',id:'nhrmc-elevator'});},'take-lift']);
    rows.push(leave);
    const speaker=stroke?badge(0,line):'<div class="nh-speaker"><canvas width="40" height="44" aria-hidden="true"></canvas><div><strong>'+name+' · '+f.desk+'</strong>'+FarmPage.text(line)+'</div></div>';
    const root=FarmPage.show(title,speaker+offer+
      (failed?FarmPage.fine('Couldn’t save this right now. Please try again.'):''),
      rows,'nh-desk');
    FarmHospitalArt.portrait(root.querySelector('canvas'),f);
    if(allowed)root.querySelector('.nh-offer').prepend(FarmDevices.iconCanvas('goStrokeYourself'));
  }
  function use(t){
    const f=visible(find(t.ward));
    if(t.id==='nhrmc-elevator')return elevator(floors.find(row=>row.id===f.id));
    if(t.station==='desk')return desk(f);
    if(t.station==='team')return roster();
    if(t.station==='nurse')return talk(t.nurse);
    const side=t.station==='left';
    FarmPage.scene(t.label,side?f.side:f.aside,[
      f.id==='head'&&side&&['Walk to Stroke',()=>{closeModal();FarmGame.walkTo({kind:'look',id:'nhrmc-stroke'});},'to-stroke'],leave]);
  }
  function make(id,time){
    const f=visible(find(id)),lobby=id==='nhrmc';
    const map=FarmHospitalArt.room(f,time);
    const {targets}=map;
    const look=(station,name,x,y,bounds,verb='Read')=>targets.push({kind:'look',ward:id,nhrmc:true,
      station,id:'nhrmc-'+(station==='desk'&&f.id==='head'?'stroke':station),label:name,x,y,face:'down',verb,hitbox:bounds});
    look('elevator','Elevator',150,93,{x:110,y:8,w:80,h:77},'Ride');
    look('desk',f.id==='head'?'Stroke · '+nurseName(0):f.desk+' · Front desk',240,117,{x:197,y:36,w:92,h:74},'Talk');
    look('left',f.left,53,101,{x:11,y:31,w:84,h:61},'Visit');
    look('extra',f.extra,63,174,{x:13,y:120,w:83,h:45});
    targets.push({kind:'portal',id:'exit',label:lobby?'Wilmington streets':'Return to lobby',to:lobby?'crossroads':'nhrmc',
      arriveAt:lobby?undefined:'nhrmc-elevator',arrival:map.spawn,dir:'down',x:150,y:202,hitbox:{x:113,y:185,w:74,h:28}});
    if(f.id==='head'){
      look('team','Stroke Ward · On duty',245,177,{x:209,y:126,w:64,h:47});
      const labels=nurses.map((_,i)=>nurseName(i));
      FarmStrokeWard.extend(map,f,time,labels,(i,x)=>{
        targets.push({kind:'look',ward:id,nhrmc:true,station:'nurse',nurse:i,id:stationId(i),
          label:labels[i]+' · '+nurses[i].role,x,y:117,face:'down',verb:'Talk',
          hitbox:{x:x-39,y:25,w:78,h:83}});
      });
    }
    return map;
  }
  return {has,make,use,locals:()=>[]};
})();
