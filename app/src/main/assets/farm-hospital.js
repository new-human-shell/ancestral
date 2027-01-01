/* Wilmington's real hospital, with a fictional staff and a very unofficial directory. */
'use strict';
window.FarmHospital=(()=>{
  const floors=[
    {id:'lobby',n:'L',name:'Lobby',color:'#80dbbb',desk:'Information',left:'Gifts',extra:'Coffee',
      directory:'Information · Gift shop · Way out',
      line:'“Stroke? Take the elevator to Head. Ask for June at the desk on the right. If you get to Second Thoughts, you’ve gone too far.”',
      side:'The get-well cards are sorted by how well you know the person. The last divider just says “We can sit here and say nothing.”',
      aside:'Two mugs, one pot. The sign says “Free refills if you stay and keep somebody company.”'},
    {id:'heart',n:'1',name:'Heart',color:'#ff9483',desk:'Cardiology',left:'Connection',extra:'Lost & found',
      directory:'Cardiology · Connection · Vulnerability · Breakups & loss',
      line:'“Cardiology is here. For palpitations that stop as soon as they text you back, try Connection.”',
      side:'Vulnerability has a new check-in system. You have to go first.',
      aside:'In the box under “Breakups & loss” are eleven hoodies, two toothbrushes and an entire record collection. Someone has come back for the dog.'},
    {id:'head',n:'2',name:'Head',color:'#ffcc62',desk:'Stroke',left:'Neurology',extra:'Laikazo',
      directory:'Neurology · Stroke · Laikázō',
      side:'“Stroke is over at the desk on the right. June’s got something for your phone.”',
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
  function visible(f){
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
    const name=stroke?'June':info?'Evelyn':f.id==='heart'?'Kit':f.id==='body'?'Lou':'Pearl';
    const title=stroke?'Stroke':info?'Information':f.name;
    const line=!stroke?f.line:!allowed?'“Welcome to Stroke. The grown-ups can ask me about a little something for their phone.”':
      justInstalled?'“There. Look for Stroke on your phone. And wash your hands.”':
      ready?'“It’s still on your phone, honey. Did you come back for a second opinion or a second helping?”':
      '“The last guy asked if his wife could do it for him. I said, ‘Sir, read the title.’”';
    const offer=allowed?'<div class="nh-offer"><strong>Go Stroke Yourself</strong><span>'+
      (ready?'On your Ancestral phone · Opens in your browser':'Recovery ideas, new studies and dirty jokes. Free on your Ancestral phone.')+'</span></div>':'';
    const rows=[];
    if(allowed)rows.push(ready?['Open Go Stroke Yourself',()=>app().open(),'stroke-open']:
      ['Add to my phone',()=>{
        if(!app().install()){desk(f,false,true);return;}
        FarmScore.chime();
        desk(f,true);
      },'stroke-install']);
    if(info)rows.push(['Take the elevator',()=>{closeModal();FarmGame.walkTo({kind:'look',id:'nhrmc-elevator'});},'take-lift']);
    if(stroke&&!ready&&allowed)rows.push(['Maybe later',closeModal,'leave']);
    else rows.push(leave);
    const root=FarmPage.show(title,'<div class="nh-speaker"><canvas width="40" height="44" aria-hidden="true"></canvas><div><strong>'+name+' · '+f.desk+'</strong>'+FarmPage.text(line)+'</div></div>'+offer+
      (failed?FarmPage.fine('Couldn’t save this right now. Please try again.'):''),
      rows,'nh-desk');
    FarmHospitalArt.portrait(root.querySelector('canvas'),f);
    if(allowed)root.querySelector('.nh-offer').prepend(FarmDevices.iconCanvas('goStrokeYourself'));
  }
  function use(t){
    const f=visible(find(t.ward));
    if(t.id==='nhrmc-elevator')return elevator(floors.find(row=>row.id===f.id));
    if(t.station==='desk')return desk(f);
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
    look('desk',f.desk+' · Front desk',240,117,{x:197,y:36,w:92,h:74},'Talk');
    look('left',f.left,53,101,{x:11,y:31,w:84,h:61},'Visit');
    look('extra',f.extra,63,174,{x:13,y:120,w:83,h:45});
    targets.push({kind:'portal',id:'exit',label:lobby?'Wilmington streets':'Return to lobby',to:lobby?'crossroads':'nhrmc',
      arriveAt:lobby?undefined:'nhrmc-elevator',arrival:map.spawn,dir:'down',x:150,y:202,hitbox:{x:113,y:185,w:74,h:28}});
    return map;
  }
  return {has,make,use,locals:()=>[]};
})();
