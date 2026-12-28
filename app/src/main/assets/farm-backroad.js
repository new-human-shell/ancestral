/* The back roads. Six short walks also form eight different rides to
   class. Time on Jocelyn's watch advances at a choice, never on a timer.
   Invitations check the same schedules as the people in their rooms. */
'use strict';
window.FarmBackroad=(()=>{
  const {get,set,open,event,show,canvas,animate,text,fine,group}=FarmPage;
  const art=()=>FarmBackroadArt,clock=()=>FarmCallClock,now=()=>FarmDay.time();
  const read=()=>get('backroad',{}),write=q=>set('backroad',{...read(),...q});
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const directions={
    yard:['The yard behind the wheels','Rack','bike','A bicycle with two bells','RACK'],
    lights:['The green wave','Lights','lantern','Four lights in a row','LIGHTS'],
    hill:['Library Hill','Hill','library','The little chain ring','HILL'],
    ferry:['The rope ferry','Ferry','port','A ferry with a pedal crank','FERRY'],
    bank:['The path by the water','Bank','garden','A zigzag of dry planks','BANK'],
    gate:['The gate behind the classrooms','Gate','school','The school bell','GATE']
  };
  const road=k=>'backroad-'+k;
  const has=id=>typeof id==='string'&&id.startsWith('backroad-')&&Object.hasOwn(directions,id.slice(9));
  const go=area=>()=>FarmGame.visitPlace(area);
  const visit=(area,id)=>()=>{
    FarmGame.visitPlace(area);
    FarmGame.walkTo({kind:'look',id});
  };
  const stop=k=>visit(road(k),'rider');
  const home=stop('yard');
  const leave=['Step away',()=>closeModal(),'leave'];
  function panel(title,picture,lines,buttons,caption,rate=0){
    const root=show(title,'<div class="bk" data-score="backroad">'+
      canvas(208,100,picture.label)+lines.filter(Boolean).map(text).join('')+
      (caption?fine(caption):'')+'</div>',buttons.concat([leave]),'backroad');
    animate(root,(_,n,d)=>art().card(FarmPlacesArt.kit(d.canvas),picture,n),still()?0:rate);
  }
  // FarmDay only changes on a labeled time-travel button. Some schedules
  // depend on weekdays, visits, a particular shift or how long we've known
  // a neighbor. Search those schedules instead of copying them here.
  const conditions={
    photo:t=>t.weekday&&t.minutes>=705&&t.minutes<720&&FarmLoop.place('jocelyn',t)==='garage'&&
      FarmSideRide.at('gage',t)==='shed'&&FarmSideRide.at('campbell',t)==='glass',
    bread:t=>t.minutes<480&&FarmSideRide.at('oona',t)==='oven'&&FarmRegulars.locals('panera',t).some(v=>v[0]==='Bea'),
    eva:t=>FarmBinderyCast.place('eva',t)==='stacks',
    michael:t=>FarmLoop.place('michael',t)==='book',
    jing:t=>FarmJing.where(t)==='jing-club',
    breezy:t=>FarmRow.location('breezy',t)==='signal'
  };
  function nextTime(id){
    const n=clock().number(now()),block={photo:[706],bread:[370],eva:[550,815],michael:[550,730,1150],jing:[1000],breezy:[370,730,850]}[id];
    for(let offset=0;offset<=14;offset++)for(const minutes of block){
      const stamp=(Math.floor(n/1440)+offset)*1440+minutes;
      if(stamp<=n)continue;
      const d=new Date(stamp*60000),dayOfWeek=d.getUTCDay(),weekday=dayOfWeek>0&&dayOfWeek<6;
      if(conditions[id]({minutes,weekday,dayOfWeek,day:d.getUTCDate(),month:d.getUTCMonth(),year:d.getUTCFullYear()}))return stamp;
    }
  }
  function wait(id,act){
    const n=nextTime(id);
    return n&&['Visit at '+clock().display(n)+' · '+clock().date(n),()=>{
      {if(!FarmDay.waitUntil(n))return;}act();
    },'time','Preview the farm clock'];
  }
  function door(id,to,label,x,y,dir,sign){
    const dx=dir==='left'?28:dir==='right'?-28:0,dy=dir==='up'?24:dir==='down'?-24:0;
    const width=Math.max(38,sign.length*5+10);
    return {kind:'portal',id,to,label,x,y,dir,roadSign:sign,arrival:{x:x+dx,y:y+dy},
      hitbox:{x:x-width/2,y:y-27,w:width,h:36}};
  }
  const shortcuts={
    town:['row-square','Station Row',483,209,'down','STAIRS'],
    neighborhood:['neighbor-street','The side street',534,158,'right','SIDE ST'],
    'row-river':['loop-strand','Footbridge to the Strand',319,145,'right','STRAND'],
    'loop-strand':['row-river','Station Row footbridge',40,279,'left','BRIDGE'],
    'loop-garage':[road('yard'),'The back roads',362,160,'right','RACK'],
    'neighbor-cutting':[road('yard'),'The back roads',508,160,'right','RACK'],
    annex:[road('gate'),'Science gate',39,148,'left','GATE']
  };
  // Labels remain visible without needing to meet someone first.
  const objects={
    'neighbor-glass':['light','A blue contact print',198,214,'photo'],
    'neighbor-oven':['loaf','Bread for the morning paper',201,214,'loaf'],
    panera:['classifieds','Yesterday’s paper',125,148,'paper'],
    'row-signal':['receiver','A radio tuned to the tower',180,212,'radio'],
    'bindery-stacks':['flower','The dictionary · D',218,226,'flower'],
    'loop-book':['stem','The dictionary · S',236,225,'stem'],
    'bindery-press':['plate','A tiny press for bookmarks',218,226,'plate'],
    'jing-club':['chair','A space at the table',173,195,'chair']
  };
  const extra=id=>visit(id,objects[id][0]);
  function prepare(area,map){
    if(map.targets.some(v=>v.roadSign||v.roadArt))return;
    const portal=shortcuts[area];
    if(portal)map.targets.push(door('backroad',...portal));
    const object=objects[area];
    if(object){
      const [id,label,x,y,roadArt]=object;
      map.targets.push({id,label,x,y:y+7,kind:'look',roadArt,hitbox:{x:x-18,y:y-33,w:36,h:38}});
    }
  }
  function paint({area,map,d,clock:seconds,sprites}){
    if(!shortcuts[area]&&!objects[area])return;
    const a=FarmPlacesArt.kit(d.canvas);
    for(const t of map.targets){
      if(t.roadSign)art().route(a,t);
      if(t.roadArt)sprites.push({y:t.y-7,draw:()=>art().object(a,t.roadArt,t.x,t.y-7,still()?0:Math.floor(seconds*7),read())});
    }
  }
  function interact(t,area){
    if(!t.roadArt||!objects[area]||t.id!==objects[area][0])return false;
    const g=read().gift;
    if(g&&g.day===undefined&&parcels[g.i]?.[1]===area&&full(read())){deliver();return true;}
    ({light:lightTable,loaf:loaf,classifieds:paper,receiver:radio,
      flower:()=>dictionary('eva'),stem:()=>dictionary('michael'),plate:press,chair:chair})[t.id]();
    return true;
  }
  function make(area,time){
    const k=area.slice(9),[name,,,label]=directions[k],w=430,h=276;
    const targets=[],blocks=[],seats=[],center=215;
    const side=(id,to,caption,x,y,dir,sign)=>targets.push(door(id,to,caption,x,y,dir,sign));
    function turn(dest,east,lower,single=false){
      const [title,,,,sign]=directions[dest];
      side(dest,road(dest),title,east?398:32,single?178:lower?225:150,east?'right':'left',sign);
    }
    if(k==='yard'){
      side('exit','loop-garage','Bell Street garage',32,177,'left','GARAGE');
      side('cutting','neighbor-cutting','Through the cutting',215,260,'down','CUTTING');
      turn('lights',true,false);turn('hill',true,true);
    }else if(k==='gate'){
      turn('ferry',false,false);turn('bank',false,true);
      side('exit','annex','New Human School',398,178,'right','SCHOOL');
    }else if(k==='lights'||k==='hill'){
      turn('yard',false,false,true);
      turn('ferry',true,false);turn('bank',true,true);
    }else{
      turn('lights',false,false);turn('hill',false,true);turn('gate',true,false,true);
    }
    function look(id,label,x,y,width,height){
      const left=x-width/2;
      blocks.push({key:id,x:left,y:y-17,w:width,h:17});
      targets.push({kind:'look',id,label,x,y:y+7,backroad:k,hitbox:{x:left,y:y-height,w:width,h:height}});
    }
    look('rider',label,center,121,108,92);
    look('parcel',bench[k][0],118,235,78,56);
    look('basket','In the bicycle basket',312,235,74,48);
    const floor=Object.assign(document.createElement('canvas'),{width:w,height:h});
    art().floor(FarmPlacesArt.kit(floor),k,time,targets);
    const quiet=still();
    return {name,w,h,blocks,targets,spots:{},seats,bounds:{x:7,y:101,w:w-14,h:h-106},spawn:{x:center,y:161},
      paint(d,p,seconds,t,sprites,player){
        d.drawImage(floor,0,0);
        const a=FarmPlacesArt.kit(d.canvas),n=quiet?0:Math.floor(seconds*8),s=read();
        art().motion(a,k,t,n,s);
        if(s.ride&&player)sprites.push({y:player.y+1,draw:()=>art().cycle(a,Math.round(player.x),Math.round(player.y)-3,player.walking?n:0,true,player.face==='left')});
      }};
  }
  function use(t){
    if(t.id==='rider')station(t.backroad);
    if(t.id==='parcel')bench[t.backroad][1]();
    if(t.id==='basket')basket();
  }
  // The shutters on these six stalls are clues about where to go next.
  const bench={
    yard:['A bread bag',()=>trail('bread')],lights:['A dial with four notches',()=>trail('radio')],
    hill:['The book under the bench',()=>trail('book')],ferry:['The last passenger',()=>trail('light')],
    bank:['A wind-up bird',()=>bird()],gate:['A school photograph',()=>trail('light')]
  };

  // The watch is shared with the shorter conversation in the garage.
  const stages=[['lights','hill'],['ferry','bank'],['gate']];
  const names=[['Lights','Hill'],['Ferry','Bank'],['Gate','Song']];
  const costs=[[4,6],[3,7],[3,5]];
  const elapsed=path=>path.reduce((sum,k,i)=>sum+costs[i][k],0);
  const itin=path=>path.map((k,i)=>names[i][k]).join(' · ');
  function receipt(path,minutes,held=false,roadRide=false){
    const s=read(),last={path:[...path],minutes,held};
    const states={tickets:{...s.tickets,[path[1]]:true},last,routes:{...s.routes,[path.join('')]:true}};
    if(roadRide)Object.assign(states,{ride:null,ran:true});
    if(minutes===15)states.exact=true;
    write(states);
  }
  function adopt(){
    const p=FarmLoop.book('jocelyn');
    if(!read().last&&p?.path?.length===3&&p.path.every(k=>k===0||k===1))receipt(p.path,p.minutes,p.held);
  }
  function start(k){
    write({ride:[]});
    if(k==='yard')station(k);else home();
  }
  const riderPic=(k,path=[])=>({kind:'ride',place:k,path,label:'A red bicycle at '+directions[k][0]+'. '+itin(path)});
  function station(k){
    const q=read().ride;
    if(!q)return panel(directions[k][0],riderPic(k),[
      k==='yard'?'Two bells, a stopwatch and a pencil tied to the handlebars. “It’s fifteen minutes to class. Meet me at the other end?”':
        'There’s a red wheel painted on the ground. Its other half is at the rack between the cutting and Bell Street.',
      read().last?'Pencil scratches under the bell. '+itin(read().last.path)+' · '+read().last.minutes+' min.':''
    ],[[k==='yard'?'Borrow Jocelyn’s bicycle':'Start at the rack',()=>start(k),'start'],
      ['In the bicycle basket',basket,'basket'],['Ride with Jocelyn in the garage',()=>FarmSignal.bike(),'garage']],
    'Walk the red signs, or take a short ride here.',110);
    if(stages[q.length].includes(k)){
      if(k==='gate')return gate(q);
      if(k==='lights')return lights(q);
      if(k==='hill')return hill(q);
      if(k==='ferry')return ferry(q);
      if(k==='bank')return bank(q);
    }
    fork(q,k);
  }
  function fork(q,k){
    const i=q.length;
    panel(i===0?'Behind the garage':i===1?'At the water':'Across the river',riderPic(k,q),[
      ['“Don’t go early. I’m practicing how to be exactly on time.”',
        q[0]?'At the top, the little river appears to be flowing uphill.':'Green all the way. The last light is still green in your eyes.',
        q[1]?'A line of silver mud goes up your sleeve.':'They punch your ticket in the shape of a wheel.'][i],
      'Watch · '+elapsed(q)+' of 15 min'+(i?' · '+itin(q):'')
    ],[
      ...stages[i].map((v,j)=>[directions[v][0],stop(v),'ride-'+v,i===2?'3 or 5 min':costs[i][j]+' min']),
      group('Stop the ride',[
        i>0&&['Try a different route',()=>start(k),'again'],
        ['Leave the bike here',()=>{write({ride:null});closeModal();},'park']
      ])
    ],'Or follow the red signs yourself. Only the watch advances.',94);
  }
  function passed(path,k){
    write({ride:path});fork(path,k);
  }
  // Each choice has an action of its own. No dexterity checks. Color
  // and sound are redundant with the words and numbers on the card.
  function lights(q,d=0){
    const state=['red','red','yellow','green','green','green'];
    const row=[0,1,2].map(i=>state[(i+d)%6]);
    const ok=row.every(v=>v==='green');
    panel('The green wave',{kind:'lights',row,label:'Three traffic signals. '+row.join(', ')},[
      'You can slip through all three lights in one go. Wind the toy clock until the windows agree.',
      row.join('  ·  ')+(ok?'   —   now!':'')
    ],[ok&&['Ride through · 4 min',()=>passed([...q,0],'lights'),'cross'],
      ['One tick ahead',()=>lights(q,(d+1)%6),'tick'],['One tick back',()=>lights(q,(d+5)%6),'back'],
      ['Try the hill',stop('hill'),'other']],'The little clock only tests the lights.');
  }
  function hill(q,a=1,b=2){
    const okay=a*2===b&&b===6;
    panel('Two turns, one wheel',{kind:'hill',a,b,label:'A chain connects two sprockets. '+a+' and '+b+' teeth.'},[
      'A toy bicycle on the library steps. The back sprocket needs six teeth. The cranks have to go round twice for every turn of the wheel.',
      okay?'The chain seats itself with a little sigh.':'Two turns pull '+2*a+' teeth. The back wheel takes '+b+'.'
    ],[okay&&['Ride up · 6 min',()=>passed([...q,1],'hill'),'cross'],
      ['Pedals · '+a+' teeth',()=>hill(q,a%4+1,b),'pedals'],['Wheel · '+b+' teeth',()=>hill(q,a,b%8+2),'wheel'],
      ['Try the lights',stop('lights'),'other']],'Tap a gear to put on the next size.');
  }
  function ferry(q,d=0){
    const value=2*d-6;
    panel('The rope ferry',{kind:'ferry',d,label:'A bicycle six spaces to the left and two sacks '+d+' spaces to the right.'},[
      'The bicycle is six planks out. These two sacks each weigh as much as one bike. Slide them together until the ferry rides level.',
      'Bike · 6 left. Sacks · 2 × '+d+' right. '+(value===0?'Even keel.':value>0?'Right side low.':'Left side low.')
    ],[!value&&['Pull across · 3 min',()=>passed([...q,0],'ferry'),'cross'],
      d<5&&['Slide one plank right',()=>ferry(q,d+1),'right'],
      d>0&&['Slide one plank left',()=>ferry(q,d-1),'left'],['Try the bank',stop('bank'),'other']]);
  }
  function bank(q,step=0,wet=false){
    const dry=[1,0,0,1,1];
    const move=i=>()=>bank(q,i===dry[step]?step+1:step,i!==dry[step]);
    panel('Keep your cuffs dry',{kind:'bank',dry,step,label:'Dry boards from here. '+dry.slice(step).map(j=>j?'right':'left').join(', ')},[
      wet?'That one tips! A frog tumbles indignantly into the river.':'Follow the yellow grain. The green boards are slippery.',
      step===5?'Your foot slips on the very last step.':'Dry boards from here · '+dry.slice(step).map(j=>j?'right':'left').join(', ')
    ],step===5?[['Wheel it up · 7 min',()=>passed([...q,1],'bank'),'cross']]:
      [['Left board',move(0),'left'],['Right board',move(1),'right'],['Try the ferry',stop('ferry'),'other']]);
  }
  function gate(q){
    panel('Behind the science building',riderPic('gate',q),[
      'Jocelyn’s music is coming over the wall. Somewhere behind that wall, she’s singing the trumpet part.',
      'Watch · '+elapsed(q)+' of 15 min. There’s somebody coming up behind you.'
    ],[
      ['Go round the gate · 3 min',()=>finish([...q,0]),'gate'],
      ['Listen to the last chorus · 5 min',()=>finish([...q,1]),'song'],
      ['Start from the rack',()=>start('gate'),'again']
    ],'There’s time to hold the gate if you get there a minute early.',104);
  }
  function finish(path,held=false){
    const minutes=elapsed(path)+Number(held),onTime=minutes===15;
    receipt(path,minutes,held,true);
    FarmLoop.save('jocelyn',{path,minutes,held});
    FarmLoop.mark('jocelyn','We took '+minutes+' minutes getting to class.');
    event('backroad-ride','Jocelyn lent me her bicycle. The whole ride to school takes one song.');
    panel('The other side of the gate',riderPic('gate',path),[
      held?'A rider comes round the corner standing up on the pedals. She conducts the whole last chord with both hands.':
      path[2]?'The bushes around the school are full of trumpets.':'The bell inside the science building goes off in the middle of a verse.',
      onTime?'“Fifteen minutes! I thought that was a made-up amount of time.”':minutes<15?'You can hear a bicycle chain coming closer.':'Jocelyn is sitting in the hall. “Good. How does it end?”',
      'Watch · '+minutes+' min  ·  '+itin(path)
    ],[
      minutes===14&&['Hold the gate · 1 min',()=>finish(path,true),'hold'],
      [path[1]?'Look at your sleeve':'Turn the ticket over',()=>trail('light'),'light'],
      group('At the gate',[['Try another way',()=>start('gate'),'again'],['Into school',go('annex'),'school']])
    ],'Routes in pencil · '+Object.keys(read().routes).length+' of 8',110);
  }

  // A blue print has its own clock. At a real overlap in the three
  // friends' working hours, each can occupy one pane of the photograph.
  const titleOf=v=>v?'The muddy sleeve':'The ferry ticket';
  function lightTable(){
    adopt();
    const s=read(),q=s.last,known=FarmSideRide.summary().known;
    if(!q)return panel('Campbell’s blue room',{kind:'print',label:'Two empty panes on a light table.'},[
      'A note in the corner. “I need a piece of the river. You’ll find it on the way to school. Ask Jocelyn.”'
    ],[['Through the cutting to the rack',home,'rack']]);
    const marks=s.prints||{},both=marks[0]&&marks[1];
    panel('Below the light table',{kind:'print',marks,label:'A blue print. '+(marks[0]?'A wheel. ':'')+(marks[1]?'A raised hand.':'')},[
      s.photo?'Three windows in one exposure. Jocelyn’s waving with the hand that’s holding the ticket.':both?
        'Under the two pictures there’s a whole strip of tiny windows. You can see somebody getting ready to wave.':
        'The ticket is the right shape for the little square. There’s a longer gap beside it, exactly the size of a cuff.',
      !known?'The bottom of the drawer is lined with invitations to a ride. One is for you.':
        s.exact?'An appointment in three places. Weekdays, quarter to twelve, when Gage is in the shed and Campbell is working upstairs.':
        'On the clock face a little pencil star beside 15. “Come back on the ride that gets here in exactly fifteen minutes.”'
    ],[
      group('On the glass',[
        ...[0,1].map(v=>s.tickets[v]&&!marks[v]&&[titleOf(v),()=>registerPrint(v),'print'+v]),
        s.photo&&['Look at the finished print',reveal,'reveal'],
        !s.photo&&(marks[0]||marks[1])&&s.exact&&known&&
          (conditions.photo(now())?['Open all three shutters',()=>expose(),'shoot']:wait('photo',extra('neighbor-glass')))
      ]),
      group('A bicycle ride',[
        !known&&['Read the invitation','ride-invite','invite'],
        !s.exact&&['Try a fourteen-minute ride',home,'rack','Lights • bank • gate, then hold the gate'],
        s.exact&&!both&&['Try the other side of the river',home,'rack']
      ]),
      ['In the basket',basket,'basket']
    ],both?'There’s room enough on the glass for both sides of the river.':'One print and a fifteen-minute ride make an appointment.');
  }
  function registerPrint(v,offset=0){
    const want=v?1:-2,aligned=offset===want;
    panel(titleOf(v),{kind:'print',offset,want,v,label:'The tracing sits '+(aligned?'in place.':Math.abs(want-offset)+' spaces '+(offset>want?'right':'left')+' of the white dot.')},[
      v?'The curve of a thumb and a fine line of mud.':'A wheel has gone through this ticket and left the spokes behind.',
      aligned?'The two stars fit inside one another.':'Slide the blue pane '+(offset>want?'left':'right')+' '+Math.abs(want-offset)+' '+(Math.abs(want-offset)===1?'place.':'places.')
    ],[
      aligned&&['Make a contact print',()=>{write({prints:{...read().prints,[v]:true}});lightTable();},'burn'],
      offset>-3&&['Left',()=>registerPrint(v,offset-1),'left'],
      offset<3&&['Right',()=>registerPrint(v,offset+1),'right']
    ]);
  }
  function expose(i=0){
    if(!conditions.photo(now()))return lightTable();
    const words=[
      'Gage has a mirror outside the cycle shed. He leans out to adjust it. The sun hits a little round window on the far side of the water.',
      'In the garage on Bell Street, Jocelyn has taken her hands off the handlebars. The reflection of the mirror catches in the bell.',
      'In the blue room, Campbell lines the corners up with her hands. “Leave me in,” she says. “I want to see how it works.”'
    ];
    panel(['The shed','Across the water','In the blue room'][i],
      {kind:'photo',i,label:'The '+['mirror','silver bell','blue shutter'][i]+' lights up in the next window.'},[words[i]],[
      [[ 'Tilt the mirror','Turn the bell','Lift your fingers'][i],()=>{
        if(i<2)return expose(i+1);
        write({photo:true});
        event('backroad-photo','Campbell made a picture at quarter to twelve. Everybody got to be in it.');
        reveal();
      },'next']
    ],'11:45 to noon',140);
  }
  function reveal(){
    const p=read().prints;
    panel('Three places at once',{kind:'photo',i:3,label:'The developed print shows a hand waving through all three panes.'},[
      'It’s a picture of somebody getting ready. Gage is tipping forward. Jocelyn is just getting up. Campbell’s hands are in the middle of the sky.',
      p?.[0]&&p?.[1]?'You can turn it over. In the other half of the print everybody waves back.':
        p?.[0]?'There’s a bright round hole in the sky above the ferry.':'All along the bottom, through three neighborhoods, runs the river.'
    ],[['Look for the other half',lightTable,'again'],['Take it to the basket',basket,'basket']],null,140);
  }
  const baked={kind:'bread',label:'A little red bag, two warm loaves and a newspaper.'};
  function loaf(){
    const s=read(),away=!conditions.bread(now());
    if(s.loaf||s.pressRun)return panel('Oona’s bread bag',baked,[
      s.pressRun?'The recipe has been cut out of the paper and folded into the lining of the bag. There’s a copy hanging by the oven.':
        'The bag has two handles. One of them’s for somebody who doesn’t know they’re coming yet.'
    ],[['Over to Bea’s paper',extra('panera'),'paper'],['The bicycle basket',basket,'basket']]);
    if(away)return panel('By the night oven',baked,[
      'A red bag under a little clock. On its flap, “Panera, window table. After six but before eight.”'
    ],[wait('bread',extra('neighbor-oven'))]);
    panel('The first two loaves',baked,[
      '“I need Bea to run a correction. She said I worked all night to make the best bread in town.”',
      'Oona slips two small loaves, one burnt quite black, into the sack. “Take the evidence to the window table.”'
    ],[['Pick up the red bag',()=>{write({loaf:true});loaf();},'take']]);
  }
  function paper(){
    const s=read();
    if(s.pressRun)return paperDone();
    if(!s.loaf)return panel('The classified ads',baked,[
      'Somebody has circled a little notice. “Wanted. One piece of toast that will make it from the oven to Panera without being eaten.”',
      'Up in the cutting there’s a baker who might be able to help.'
    ],[['Visit Oona’s night oven',extra('neighbor-oven'),'oven']]);
    if(!conditions.bread(now()))return panel('On top of the paper',baked,[
      'The bag keeps the loaves warm. Bea takes corrections at this table between six and eight.'
    ],[wait('bread',extra('panera'))]);
    correction();
  }
  function correction(order=[],bad=false){
    const tiles=['ON ONE SIDE','THE BEST BREAD','IN TOWN'],solution=[1,2,0];
    const aligned=order.every((j,i)=>j===solution[i]);
    panel('A small correction',{...baked,order,label:'Newspaper strips. '+order.map(i=>tiles[i]).join(' / ')},[
      'Bea turns the loaf over. The other side is perfect. “Three words about the bread. Then where it came from. Then the correction.”',
      order.length?order.map(i=>tiles[i]).join('  /  '):'Three strips of type beside the cup.',
      bad?'“That makes it sound like it’s the town that’s burnt.” Bea takes the strips apart again.':''
    ],[
      ...tiles.map((title,j)=>!order.includes(j)&&[title,()=>correction([...order,j]),'strip'+j]),
      order.length===3&&['Run the correction',()=>{
        if(!aligned)return correction([],true);
        write({pressRun:true,loaf:false});
        event('backroad-paper','Bea printed a correction. Oona makes the best bread in town on one side.');
        paperDone();
      },'run'],
      order.length>0&&['Lift the last strip',()=>correction(order.slice(0,-1)),'undo']
    ]);
  }
  function paperDone(){
    panel('The second edition',{...baked,order:[1,2,0]},[
      'THE BEST BREAD IN TOWN, ON ONE SIDE.',
      'Oona has sent a correction to the correction. “Both, if you put them together.” There is a warm sandwich inside your copy.'
    ],[['Take the paper along',basket,'basket'],['On to the night oven',go('neighbor-oven'),'oven']]);
  }

  // The dictionary sits over a seam between the Bookbindery and the
  // Green Line. A completed loan is enough, even if Jing later lends
  // another book. Never reset or copy her loan from here.
  const loan=()=>get('quietForest',{}).returned||read().eva||read().michael;
  const stampArt=s=>({kind:'flower',head:s.eva,stem:s.michael,ink:s.bookmark,
    label:[s.eva?'A daisy.':'',s.michael?'A stem.':'',s.bookmark?'A green bookmark.':''].join(' ')||'A dog-eared paperback.'});
  function dictionary(k){
    const s=read(),eva=k==='eva',title=eva?'D for daisy':'S for stem';
    const next=eva?'loop-book':'bindery-stacks',here=eva?'bindery-stacks':'loop-book';
    if(!loan())return trail('book');
    if(s[k])return panel(title,stampArt(s),[
      eva?'The slip in the empty space reads “See also S.”':'Somebody has written “Go to D” under the definition of a stem.',
      s.eva&&s.michael?'The pieces have little ridges on the back. They’ll fit the press across the yard.':'The other dictionary is right through the door.'
    ],[s.eva&&s.michael?['Go to the press hall',extra('bindery-press'),'press']:
      [eva?'Through to Michael’s dictionary':'Through to Eva’s dictionary',extra(next),'other'],
      s.bookmark&&['Find the reading room',extra('jing-club'),'chair']]);
    if(!conditions[k](now()))return panel(title,stampArt(s),[
      eva?'The big dictionary is open at D. Eva is the only one who can turn a page without shaking all the flowers out.':
        'The dictionary stops at R. Michael carries S to Z underneath his arm.'
    ],[wait(k,extra(here))]);
    panel(title,{...stampArt(s),[eva?'head':'stem']:true},[
      eva?'“A daisy, look. Whoever returned the book marked the page with it. When I tried to pick it up it rattled.”':
        'Michael hands you a thin green stem. “It’s made of lead. Now why would anyone go to the trouble?”',
      'It’s a little piece of type.'
    ],[[eva?'Take the flower':'Take the stem',()=>{write({[k]:true});dictionary(k);},'take']]);
  }
  function press(a=0,b=0){
    const s=read();
    if(!s.eva||!s.michael)return trail('book');
    if(s.bookmark)return chairTrail();
    const fit=a===1&&b===3,sides=['up','right','down','left'];
    panel('The little press',{...stampArt(s),a,b,label:'Flower pin points '+sides[a]+'. Stem pin points '+sides[b]+'.'},[
      'The two pins must face one another. One word is cut into the brass, backwards. “AGAIN.”',
      fit?'The pins touch. A line of green runs up the stem.':'Turn the flower to the right and the stem to the left.'
    ],[
      fit&&['Pull a proof, and one extra',()=>{
        write({bookmark:true});chairTrail();
      },'pull'],
      ['Flower · '+sides[a],()=>press((a+1)%4,b),'head'],
      ['Stem · '+sides[b],()=>press(a,(b+1)%4),'stem']
    ],'Each tap turns a piece a quarter turn.');
  }
  function chairTrail(){
    panel('One to lend',stampArt(read()),[
      'The second impression is a little lighter. The word goes the right way up now. It fits inside a very small paperback.',
      'There’s an empty place at Jing’s table between half past four and half past six.'
    ],[['Over to the reading room',extra('jing-club'),'chair']]);
  }
  function chair(){
    const s=read();
    if(!s.bookmark)return trail('book');
    if(s.daisy){
      const later=clock().day(now())>s.daisy.when;
      return panel('Again',stampArt(s),[
        later?(s.daisy.seat?'There’s a new slip under the lamp. “I’d been saving your place. I didn’t know you were saving mine.”':
          'The window is full of daisies. They’ve been printed directly onto the glass.'):'The empty place at the table is occupied by a very little book.',
        later?'A few flakes of green ink come off on your sleeve.':'It can take a day for something to grow here.'
      ],[['Keep the other copy',basket,'basket'],['A new loan','reading-room','library']]);
    }
    if(!conditions.jing(now()))return panel('An empty seat',stampArt(s),[
      'Jing has taken the lamp with her. The next study group starts at half past four.'
    ],[wait('jing',extra('jing-club'))]);
    panel('One empty seat',stampArt(s),[
      'Jing pulls her chair up beside you. “If we move over, someone will think there’s a place.”',
      'Room for the extra bookmark. Where?'
    ],['By the window','Under the lamp'].map((label,seat)=>[label,()=>{
      write({daisy:{seat,when:clock().day(now())}});
      event('backroad-daisy','We moved over and made room for another reader.');
      chair();
    },'seat'+seat]));
  }

  // A four-note phrase was already a real thing in the tower. Its return
  // is played backwards from the far side of town. A new call can always
  // be answered, and the old recording stays in the basket until then.
  const bellNames=['do','mi','sol','la','high do'];
  function ring(){
    const notes=FarmLoop.book('madeleine').ring;
    return Array.isArray(notes)&&notes.length===4&&notes.every(i=>Number.isInteger(i)&&bellNames[i])?notes:null;
  }
  const score=notes=>notes.map(i=>bellNames[i]).join(' · ');
  const play=notes=>()=>{FarmScore.listenHere();FarmScore.phrase(notes,false);};
  const radioArt=(call=[],reply=[])=>({kind:'radio',call,reply,label:'Radio. Call '+score(call)+'. Reply '+score(reply)});
  function radio(){
    const q=ring(),s=read();
    if(!q)return trail('radio');
    if(s.echo?.call.join('')===q.join(''))return recorded();
    if(!conditions.breezy(now()))return panel('Between programs',radioArt(q),[
      'Breezy’s microphone is off. Four long marks in the margin of the log. Someone’s been waiting for the tower.'
    ],[wait('breezy',extra('row-signal')),['Listen to the tower',play(q),'listen']]);
    answer(q);
  }
  function answer(q,row=[],bad=false){
    const pos=row.length,note=q[3-pos];
    const hit=i=>{
      FarmScore.phrase([i],false);
      if(i!==note)return answer(q,row,true);
      answer(q,[...row,i]);
    };
    panel('From the other end of town',radioArt(q,row),[
      bad?'There’s a little whine of feedback. The tape backs itself up one note.':
        'Breezy flips the reel over. “She’ll know it’s me if it comes back in reverse.”',
      'Tower · '+score(q),
      'Radio · '+(row.length?score(row):'—')+(pos<4?'   (next · '+bellNames[note]+')':'')
    ],[
      pos===4&&['Put it on the air',()=>{
        write({echo:{call:q,reply:row}});
        event('backroad-echo','Breezy played the tower bells backwards. A bicycle bell answered.');
        FarmScore.phrase(row,false);recorded();
      },'send'],
      pos<4&&['Hear the call',play(q),'listen'],
      ...(pos<4?[...new Set(q)].sort().map(i=>[bellNames[i],()=>hit(i),'note'+i]):[])
    ],'Read the top row from right to left.',120);
  }
  function recorded(){
    const {call,reply}=read().echo;
    panel('After the last bell',radioArt(call,reply),[
      'Breezy holds her headphones over the receiver. Somewhere high up a flight of stairs a bell goes twice. It’s somebody’s bicycle.',
      '“Leave it in,” she says, when you reach for the scissors.'
    ],[['Hear it come back',play(reply),'listen'],['Go back to the tower',visit('loop-tower','object0'),'tower'],
      ['Put the reel in the basket',basket,'basket']],null,140);
  }
  function bird(i=0){
    const q=read().echo?.reply||[0,2,1,4],n=q[i];
    panel('The bird at the bend',{kind:'bird',n,i,label:'A little tin bird. Its key is at '+(i+1)+' of 4.'},[
      read().echo?'Somebody has taught the bird the tune from the radio. There’s a tiny whistle where its beak ought to be.':
        'Four turns on a brass key. A tin bird nods in time to the current.',
      score(q.slice(0,i+1))
    ],[['Turn the key',()=>{const j=(i+1)%4;FarmScore.phrase([q[j]],false);bird(j);},'turn'],['Listen',play(q),'listen'],
      ['Find the broadcast',()=>trail('radio'),'wave']],null,130);
  }

  function trail(k){
    const s=read();
    if(k==='light'){
      adopt();
      const last=read().last;
      return panel('Below the handlebar',{kind:'print',v:last?.path?.[1],label:'A blue window and a bicycle wheel.'},[
        last?(last.path[1]?'Your sleeve comes away from the rail with a copy of the river.':'The back of the ticket is blue, the color of the window above the cutting.'):
          'An old receipt. “One crossing, payable on the next photograph.”',
        'Campbell keeps a light table under that window. Take her the ticket, or wear that shirt.'
      ],[last&&['Take a print to the blue room',extra('neighbor-glass'),'glass'],['Borrow the bicycle',home,'rack']]);
    }
    if(k==='bread')return s.loaf||s.pressRun?extra('panera')():extra('neighbor-oven')();
    if(k==='radio'){
      const q=ring();
      return panel('The long aerial',radioArt(q||[]),[
        q?'The tower’s last four notes are still hanging in the air. The receiver at Station Row is getting them back to front.':
          'A little wire is tied to the last bell in the tower at Bell Street. It goes all the way to Radio Room B.'
      ],[q&&['Find the radio',extra('row-signal'),'radio'],['Climb the signal tower',visit('loop-tower','object0'),'tower']]);
    }
    const ready=loan();
    panel('The book under the bench',stampArt(s),[
      ready?'A slip from the little library. “D in the lending library, S in the shop next door. Neither will grow without the other.”':
        'There’s a rubber band around two covers. On the inside it says “Please return to Jing’s reading room.”',
      ready?'The doors of the two rooms open onto each other.':'The book has to catch a school bus before it can come home.'
    ],[
      ready&&!s.eva&&['D · Eva’s lending library',extra('bindery-stacks'),'eva'],
      ready&&!s.michael&&['S · Michael’s dictionary',extra('loop-book'),'michael'],
      s.eva&&s.michael&&!s.bookmark&&['The little press',extra('bindery-press'),'press'],
      s.bookmark&&['Find the empty place',extra('jing-club'),'chair'],
      ['Jing’s library',visit('jing-club','catalog'),'library']
    ]);
  }
  const full=s=>!!(s.photo&&s.daisy&&s.echo&&s.pressRun);
  const parcels=[
    ['The window table','panera','Bea','The picture’s been cut out of a newspaper and stapled back on. Someone needed to see the other side.'],
    ['The reading room','jing-club','Jing','In the space where the name should be, someone’s written “Again” in little green letters.'],
    ['The blue room','neighbor-glass','Campbell','A second set of fingers holds the sky apart. They’re your own, quite unmistakably.'],
    ['The radio room','row-signal','Breezy','A red pencil line runs underneath the rooftops. It goes up and down with the bells.']
  ];
  function basket(){
    adopt();
    const s=read(),ready=full(s);
    panel('In the bicycle basket',{kind:'basket',s,label:'A wicker basket with a space for a reel, a print, a bookmark and a sandwich.'},[
      ready?'A sandwich wrapped in a photograph. A green bookmark sticking out of it and a reel of tape, for a bow. It looks like a present.':
        'On the lining someone has drawn four things to take on a long ride. Somebody else has made little pockets to fit them.'
    ],[
      group('At the rack',[
        ready&&[s.gift?'The present on the rack':'Wrap it up',gift,'gift'],
        s.ride&&['Get back on the bike',()=>fork(s.ride,'yard'),'ride',itin(s.ride)||'At the rack']
      ],'The bicycle and the present'),
      group('The two left pockets',[
        [s.photo?'Three places at once':'A picture on blue paper',s.photo?reveal:()=>trail('light'),'photo',s.photo?'Campbell’s print':'The cutting'],
        [s.pressRun?'A warm sandwich':'A red bread bag',()=>trail('bread'),'bread',s.pressRun?'The second edition':'Oona’s oven, before eight']
      ],'The photograph and the bread'),
      group('The two right pockets',[
        [s.daisy?'A green bookmark':'The dog-eared book',()=>trail('book'),'book',s.daisy?'One extra copy':'From Jing’s little library'],
        [s.echo?'A reel of tape':'A piece of wire',()=>trail('radio'),'radio',s.echo?score(s.echo.reply):'The tower at Bell Street']
      ],'The book and the radio')
    ],s.last?'Pencil · '+itin(s.last.path)+' · '+s.last.minutes+' min':'Four drawings in a child’s hand.');
  }
  function gift(){
    const s=read(),g=s.gift;
    if(!full(s))return basket();
    if(!g)return panel('For the next passenger',{kind:'gift',s,label:'The four things, wrapped in blue paper.'},[
      'A two-person bike is leaning against the wall. There’s room for one present on the second seat. A tag attached to the string says “I saw this and thought of you.”'
    ],parcels.map(([place,area,name],i)=>[name,()=>{write({gift:{i}});gift();},'for'+i,place]));
    const [place,area,name,after]=parcels[g.i];
    if(g.day===undefined)return panel('For '+name,{kind:'gift',s,label:'A present on the back of a red bicycle.'},[
      'The end of the string keeps slipping under the wheel. As long as you hold onto it you can hear all four bells.'
    ],[['Carry it to '+place.toLowerCase(),extra(area),'bring'],['Retie the tag',()=>{write({gift:null});gift();},'again']]);
    const later=g.day<clock().day(now());
    panel('The second seat',{kind:'gift',s,later,label:later?'Two bicycles lean against the school gate.':'A little bicycle with a long shadow.'},[
      later?after:'The back seat weighs nothing at all on the way home.',
      later?'There’s another bicycle at the rack. On it is a present addressed to the next passenger. The knot is exactly the one you use.':
        'Just inside the gate a cyclist comes alongside and walks the last few steps with you. “How long do you think it takes on foot?”'
    ],[
      ['Hear the bells',play(s.echo.reply),'listen'],
      later?['Choose another passenger',()=>{write({gift:null});gift();},'again']:
        ['Visit the rack tomorrow',()=>{{if(!FarmDay.waitUntil((g.day+1)*1440+480))return;}go(road('yard'))();gift();},'tomorrow','Preview the farm clock · 8 AM'],
      ['Walk the back roads',go(road('yard')),'yard']
    ],null,155);
  }
  function deliver(){
    const g=read().gift,[place,area,name]=parcels[g.i];
    panel('The spare seat',{kind:'gift',s:read(),label:'String over blue paper. The label says '+name+'.'},[
      'There’s a little patch of sunlight in '+place.toLowerCase()+'. You can put the present down right in the middle of it.'
    ],[['Leave it for '+name,()=>{
      write({gift:{...g,day:clock().day(now())}});
      event('backroad-gift','I brought a piece of every neighborhood back to town on the second seat of a bicycle.');
      gift();
    },'leave-gift'],['Keep it in the basket',()=>{write({gift:null});basket();},'keep']]);
  }
  function offer(k){
    const s=read();
    const offers={
      jocelyn:['The bicycle behind the garage',home],
      madeleine:ring()&&['Someone is listening',()=>trail('radio')],
      breezy:ring()&&['The last four bells',extra('row-signal')],
      eva:loan()&&['Under D',extra('bindery-stacks')],
      michael:loan()&&['Under S',extra('loop-book')],
      jing:loan()&&['The dog-eared paperback',()=>trail('book')],
      gage:s.last&&['That mirror on the shed',()=>trail('light')],
      campbell:s.last&&['A picture of the river',extra('neighbor-glass')],
      oona:['The morning delivery',extra('neighbor-oven')],
      Bea:(s.loaf||s.pressRun||conditions.bread(now()))&&['The classified ads',extra('panera')]
    };
    const row=offers[k];
    return Array.isArray(row)?[...row,'backroad']:null;
  }
  function map(){
    return {sheet:'town',label:'Back roads',icon:'bike',title:'The back roads',style:'river',
      terms:'Jocelyn bicycle ride ferry river cutting road rack',places:Object.entries(directions).map(([k,[title,label,icon]])=>({id:road(k),title,label,icon}))};
  }
  function install(){
    window.FarmOverworld?.register('backroad',map);
    window.FarmBowl?.register({key:'backroad',id:'backroad',icon:'wheel',name:'A bicycle bell',title:'The back roads',district:'backroad',place:'Behind the garage',
      read:s=>Object.keys(s).length&&{what:s.ride?'The ride to class · '+elapsed(s.ride)+' minutes':s.gift?'A present on the second seat.':full(s)?'There’s something in every pocket.':'Someone drew four things on the lining.',
        hint:s.ride?'Ride as far as the gate behind the school.':s.gift?'Look for the other passenger.':'Follow the drawings in the basket.',
        action:'Look in the basket',route:'backroad-basket',finished:s.gift?.day!==undefined}});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
  FarmLife.register({'backroad-basket':basket,'backroad-daisy':()=>trail('book'),'backroad-ride':home,'backroad-bells':()=>trail('radio')});
  return {has,make,locals:()=>[],use,meet:()=>false,paint,prepare,interact,receipt,map,offer};
})();
