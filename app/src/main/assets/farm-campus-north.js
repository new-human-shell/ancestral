// Remembered campuses, open in every year. The rooms share the farm's civil
// clock. The walk through Chemistry and the distances downtown are compressed.
'use strict';
window.FarmCampusNorth=(()=>{
  const art=FarmCampusNorthArt;
  const {scene,show,text,fine,canvas,animate}=FarmPage;
  const ink='#38293c',wood='#793b33',oak='#ba6438',gold='#ffc659',cream='#ffedbf',
    snow='#f3ffff',pine='#1a544d',teal='#297e78',leaf='#6ba74e',navy='#303857',
    slate='#627995',sky='#83c8de',ice='#b4e5eb',red='#cb4846',sand='#d6aa78';
  const away=['Step away',()=>closeModal(),'leave'];
  const faculty={
    jeff:['Jeff Hirst','“What did you need to assume?” Jeff hands you the chalk. He sits back down. He’s quite prepared to wait.',
      ['Erase an assumption','He gives you a minute to try the proof again. “Good. Now see whether you can get that assumption back from the conclusion.”'],
      ['Ask about reverse mathematics','“When you come out of the woods, it’s easy to say which trail you took. Which bit of that trail did you actually need?”'],
      'Under a postcard marked Reverse Mathematics, two names in the margin. Harvey Friedman and Stephen Simpson.'],
    rick:['Richard Klima','Rick lifts a stack of papers off the other chair. “You came just in time. I need somebody to break a tie.”',
      ['What’s up for a vote?','“Which two of the three problems to put on the quiz. You see my difficulty. Everyone voted for the one they’d like me to leave off.”'],
      ['Ask about the NSA','“That was a while ago.” He hands you a clean page and a pen. “You know what I’d love to hear about? The course you’d teach, given the chance.”'],
      'Two books lie spine up. One on algebraic cryptography, one on voting. There’s a ballot tucked in the wrong book.'],
    vicky:['Vicky Klima','Vicky taps out four beats on her desk. “What if this were the first one?” She moves the accent over a beat.',
      ['Tap it back','She taps along with you, then takes her hand away. Your fingers keep going. “There. You made the whole thing sound different.”'],
      ['Draw it','“A circle! Oh, that’s nice.” She turns the page a quarter turn. “Now do you see why I wanted a circle?”'],
      'Somebody’s drawn a clock face with more than twelve divisions. On the next page there’s a tiny piano keyboard.'],
    eric:['Eric Marland','Eric points out a window at the ridge. “I want you to count the trees up there. How long have you got?”',
      ['Ten minutes','He cuts a small square out of an index card. “Hold it up to the window. How many can you see through that?”'],
      ['The whole semester','“In that case, come back in November. It’ll be a little easier to see where one tree ends and the next begins.”'],
      'A little square is missing from the cover of a notebook marked Mathematical Modelling. The first page is a sketch of the ridge.']
  };
  const first=key=>key==='rick'?'Rick':faculty[key][0].split(' ')[0];
  const cardPerson=key=>({name:first(key),cardKey:key,id:'north:'+key,sex:key==='vicky'?'Female':'Male'});
  const stops={ualberta:'University','ualberta-legislature':'Government Centre','ualberta-churchill':'Churchill'};
  // width, height, label, south exit, short label on the path
  const rooms={
    boone:[360,252,'Boone · Appalachian State University','elsewhen','ELSEWHEN'],
    'boone-walker':[346,198,'Walker Hall · Mathematical Sciences','boone','RIVERS ST'],
    'boone-garwood':[278,202,'Garwood Hall · Physics and Astronomy','boone','RIVERS ST'],
    ualberta:[360,252,'Edmonton · University of Alberta','edmonton','FOUNTAIN'],
    'ualberta-cab':[414,254,'Central Academic Building · U of A','ualberta','MAIN QUAD'],
    'ualberta-churchill':[360,252,'Edmonton · Churchill Square','ualberta','UNIVERSITY'],
    'ualberta-legislature':[360,252,'Edmonton · Legislature grounds','ualberta','UNIVERSITY']
  };
  for(const [key,[name]] of Object.entries(faculty))rooms['boone-'+key]=[242,196,name+' · Walker Hall','boone-walker','WALKER'];
  const has=id=>Object.hasOwn(rooms,id);

  function weather(t,boone=false){
    const m=t.month,report=FarmClimate.local(boone?'boone':'edmonton',t);
    const temp=report.temp,ice=report.kind==='snow',wet=ice||report.kind==='rain';
    const frost=ice||(!boone&&Number.isFinite(temp)&&temp<0);
    const dusk=(boone?1140:1110)-Math.round((boone?80:161)*Math.cos((m+.45)*Math.PI/6));
    const dark=t.minutes>=dusk||t.minutes<1530-dusk;
    return {temp,wet,ice,frost,dark,fall:!frost&&(boone?m===9:m===8||m===9),
      description:!Number.isFinite(temp)?report.sky:temp+'°C · '+(report.kind==='clear'&&dark?'clear night':report.sky.toLowerCase())};
  }
  // A route is a list of [first minute, room, feet x, feet y]. Use the
  // same entries for the chalkboard directory, actors and their seats.
  const ridge={
    beth:['Beth',[0,'boone-walker',98,142],[660,'boone',125,153],[1020,'boone-walker',82,126]],
    leslie:['Leslie',[0,'boone',234,160],[840,'boone-walker',264,122],[1020,'boone',224,194]],
    friend:['Jason',[0,'boone-garwood',175,148],[720,'boone',208,194],[900,'boone-garwood',95,146],[1080,'boone',129,151]]
  };
  const valley={
    kira:['Kira',[0,'ualberta-cab',317,144],[540,'ualberta',224,151],[900,'ualberta-cab',308,146],[1080,'ualberta-legislature',134,154]],
    student:['Jason',[0,'ualberta-cab',123,146],[720,'ualberta',130,147],[810,'ualberta-cab',102,143]]
  };
  const booneYear=t=>t.year+FarmYears.age()-3;
  function term(id,t){
    if(id.startsWith('boone')){
      const y=booneYear(t);
      if(y>=2005&&y<=2009)return ridge;
    }
    if(id.startsWith('ualberta')&&t.year===2010)return valley;
  }
  function visitors(id,t){
    const route=term(id,t);
    if(!route)return [];
    const list=Object.entries(route).map(([key,[name,...stops]])=>{
      const [,room,x,y]=stops.filter(stop=>stop[0]<=t.minutes).at(-1);
      const pearson=key==='friend'&&!!FarmPeople.student('pearson',t);
      return {name,key,room,x,y,pearson};
    });
    // Keep the physics lab partner and the visitor’s own college years
    // separate. The Wilkes route begins when the shift at Tilt ends.
    if(route===ridge&&t.preview){
      const md=100*(t.month+1)+t.day,stamp=10000*booneYear(t)+md;
      if(stamp>=20050815&&stamp<=20090531&&(md>=815&&md<=1218||md>=108&&md<=531)&&
        t.minutes>=480&&t.minutes<1200){
        const [room,x,y]=t.minutes<690?['boone-walker',210,124]:
          t.minutes>=810&&t.minutes<1020?['boone-garwood',194,149]:['boone',292,170];
        list.push({name:'Jason Wilkes',key:'wilkes',room,x,y});
      }
    }
    return list;
  }
  function current(id,t){return visitors(id,t).filter(v=>v.room===id);}
  function classmate({key,name,room,pearson},t,local){
    let person;
    if(key==='kira'){
      const {id,age,sex,appearance}=FarmBinderyCast.actor('kira',{atAge:3});
      person={id,name,age,sex,appearance};
    }else if(key==='wilkes'){
      person=local('boone-wilkes',name,FarmSchoolDays.jasonAge(t),'Male','jason',
        {hair:3,facial:0,hat:0,glasses:0,shirtColor:'#38678b'});
      person.historyId='jason';
      person.student='jason';
    }else if(pearson){
      // The original lab partner keeps his timetable, bench and journal entry.
      const {appearance,sex}=FarmSixGuests.look('pearson');
      const age=FarmPeople.age('pearson',t)??FarmSchoolDays.jasonAge(t);
      person=local('boone-friend',name,age,sex,2,{...appearance,visualAge:age});
      person.historyId=person.cardKey=person.student='pearson';
    }else if(key==='student'){
      person=local('student-jason',name,22,'Male','jason',{hair:3,facial:0,shirtColor:'#38678b'});
    }else{
      const style={
        beth:{hair:8,hairColor:'#7b452e',shirt:11,shirtColor:'#ac384e'},
        leslie:{hair:10,hairColor:'#503227',shirt:8,shirtColor:'#367a9e'},
        friend:{hair:3,hairColor:'#4d3028',shirt:7,shirtColor:'#8c592a',pants:5,pear:true,pockets:true}
      };
      person=local('boone-'+key,name,19+booneYear(t)-2005,key==='friend'?'Male':'Female',2,{...style[key],hat:0});
    }
    return {...person,northCampus:true,room,termKey:key};
  }
  function directory(id,t){
    const pairs=visitors(id,t),app=term(id,t)===ridge;
    const labels={'boone':'Rivers Street','boone-walker':'Walker Hall','boone-garwood':'Garwood Hall',
      'ualberta':'Main Quad','ualberta-cab':'Inside CAB','ualberta-legislature':'Legislature grounds'};
    const go=v=>()=>{
      const person=classmate(v,t,(k,name)=>({id:'past:'+k,name}));
      if(v.room!==id)FarmLife.open(v.room);else closeModal();
      FarmGame.walkTo({kind:'person',id:person.id});
    };
    const rows=pairs.map(v=>[v.pearson?'Jason Pearson':v.key==='friend'?'The other Jason':v.name,go(v),v.key,labels[v.room]]);
    scene((app?'Rivers Street':'North Campus')+' · '+(app?booneYear(t):t.year),
      app?'Someone’s pencilled in where to find everybody beside each name.':
      'A map folded to the width of a bookmark. Kira’s marked her route in green. Jason’s left a coffee ring on the Quad.',[...rows,away]);
  }
  const finished=key=>FarmLife.get('discoveries',[]).includes('north-'+key);
  function record(key,line){
    if(!FarmLife.visiting)FarmLife.event('north-'+key,line);
  }
  function conversation(p,t){
    const key=p.termKey,app=term(p.room,t)===ridge;
    const done=finished(key),morning=t.minutes<720;
    const say=(words,rows)=>show(p.name,fine((app?'App State':'U of A')+' · '+(app?booneYear(t):t.year))+
      '<div class="life-speaker">'+avatar(p,'life-portrait')+'<div><b>'+esc(p.name)+'</b>'+text(words)+'</div></div>',[...rows,away],'talk');
    if(key==='wilkes'){
      const lines={
        'boone-walker':'“Philosophy, physics and mathematics. Three majors, and I keep getting the same question in all three rooms.”',
        'boone-garwood':'“We can measure where the ball is. We can do it again. Where in those two measurements is the speed right now?”',
        boone:'“I used to work on this between customers at Tilt. Now there’s a whole building full of people I can ask.”'
      };
      return say(lines[p.room],[
        ['What’s in the notebook?',()=>say('“Calculus. I’m plotting distance against time for the trip up the mountain. The steeper the line, the faster the car. I can see that. Now I’ve got to add these stupid fractions.”',[]),'notebook'],
        ['Heard from Jarrod?',()=>say('“He’s still in Wilmington. He played me his new song over the phone. I could hear the drummer three rooms away.”',[]),'jarrod']
      ]);
    }
    const entry={
      beth:[done?'Beth runs her thumb down the join. “I can still feel it, even with my eyes shut.”':
        'Beth opens an archaeology book across both your knees. “The page ripped right through the picture. Here, hold this half.”',
        'Put the page together',()=>pottery(t),'Look at the bookmark',
        'A strip cut from an old envelope. There’s a pencil line where you both stopped reading. Beth moves it down one sentence.'],
      leslie:[done?'“See, we got them both. The little one looks like it’s walking on the big one’s back.”':
        'Leslie makes a rectangle with her thumbs and forefingers. “Stand here. For one second they’re going to fit in the same picture.”',
        'Frame the two ducks',()=>pond(t),'Walk round the pond',
        'Halfway round, you reach for her hand at exactly the same moment she reaches for yours. You bump elbows. Neither of you says anything.'],
      friend:[done?'“You’re in charge of the books. I’ll take the end that doesn’t weigh anything.”':
        FarmLife.role!=='jason'?'“Have you seen Jason? I got his lab sheet again. Here, help me with this while I wait for him.”':
        '“Jason?” You both turn. He grins. “I got your lab sheet again. I think we need to start signing these with little pictures.”',
        'Share the physics bench',()=>lever(t),'Sign your name',
        'He draws a big square beside his name. You draw a little circle next to yours. The lab sheet now appears to be signed by two planets.'],
      kira:[done?'Kira taps her handlebars. “All the way back and the last digit rolled over just as I stopped.”':
        morning?'“I brought the bike up the hill. Come look at the map. I think I can get the odometer to turn over right at the bridge.”':
        'Kira has her bike map spread over a physics notebook. “I want the last kilometre to finish right on the bridge. Help me count?”',
        'Plan a ride',()=>bicycle(t),'What’s in the notebook?',
        '“Physics. Every time I try to explain something to somebody, I find the bit I didn’t understand. So. Have you got ten minutes?”'],
      student:[done?'“I’ve just realised. I’ve been doing that calculation on the backs of all my coffee receipts.”':
        'The younger Jason has a stack of graph paper. “They let me do the maths upstairs. I come down here to see if I can draw it.”',
        'Try a square of graph paper',()=>squares(t),'Which way to the library?',
        '“The little maths library’s up on five. For Cameron just head east through the pedway. Leave your coat here if you like.”']
    }[key];
    const [line,action,play,ask,answer]=entry;
    const start=[action,play,'play'];
    if(p.historyId==='pearson'){
      const math=()=>say('“In math we called it a weighted average. I got to physics and they handed me three textbooks and a ruler. Same problem.”',[
        start,!FarmLife.visiting&&['Exchange cards',()=>FarmCards.exchange(p,p.room,t),'cards']]);
      const question=['What’s on the lab sheet?',math,'math'];
      return say(line,[start,FarmLife.role==='jason'?[ask,()=>say(answer,[start,question]),'ask']:question]);
    }
    say(line,[start,[ask,()=>say(answer,[start]),'ask']]);
  }
  function game(title,caption,words,rows){
    return show(title,'<p>'+canvas(164,66,caption)+'</p>'+text(words),[...rows,away]);
  }
  function pottery(t,step=0,miss=false){
    const answer=(t.year+t.day+step)%2,done=step===2;
    const bands=['high and middle','middle and low','low and high'];
    const choose=i=>()=>pottery(t,step+(i===answer?1:0),i!==answer);
    if(done)record('beth','Beth and I put the torn picture in her archaeology book back together.');
    const root=game('Beth’s book',done?'The restored bowl':'Two stripes cross a torn page. Choices A and B.',done?
      'Both stripes go all the way round. Beth closes the book to flatten the tape. “Hold it a minute.” She puts her hand on top of yours.':
      (miss?'One stripe jumps at the join. ':step?'One more tear. ':'')+'Match both stripes on the torn page. They run '+bands[step]+'.',
      done?[['Turn back a page',()=>pottery(t),'again']]:[
        ['A · '+bands[step+answer],choose(0),'a'],
        ['B · '+bands[step+1-answer],choose(1),'b']]);
    art.pottery(root,step,answer,done);
  }
  function pond(t,beat=-2){
    const done=beat===0,delta=Math.abs(beat);
    const shoot=()=>pond(t,beat+1);
    const snap=()=>{
      if(!done)return scene('The edge of the picture','Two little tips of two beaks. Leslie turns the camera over. “Let’s try that again.”',[
        ['Wind back the film',()=>pond(t),'retry'],away]);
      record('leslie','Leslie and I caught both ducks in one picture at the Duck Pond in Boone.');
      const picture=game('One print for each of us','Both ducks in the same frame',
        'One duck in front, one behind. The mountains go all the way down to the bottom of the picture.',
        [['Take another picture',()=>pond(t),'again']]);
      art.ducks(picture,beat,true,weather(t,true).frost);
    };
    const root=game('The Duck Pond','Two ducks moving in opposite directions',done?
      'Both ducks are between the gold lines.':'The ducks are '+delta+' step'+(delta===1?'':'s')+(beat<0?' from the centre.':' past the centre.'),
      [['Take the picture',snap,'snap'],[beat===2?'Wind back the film':'Wait one beat',beat===2?()=>pond(t):shoot,'wait']]);
    art.ducks(root,beat,false,weather(t,true).frost);
  }
  function lever(t,right=1){
    const left=2+(t.year+t.day)%3,done=left===right;
    if(done)record('friend','Two Jasons balanced three textbooks on a ruler in Garwood Hall.');
    const root=game('The two Jasons','A ruler balances one book against two of equal weight.',done?
      'Level. One book twice as far from the pivot as two. He signs the page for both of you. A square and a circle.':
      'One book sits '+left*2+' marks to the left. Two sit '+right+' to the right. '+(left>right?'The left end dips.':'The right end dips.'),
      done?[['Reset the ruler',()=>lever(t,1),'again']]:[
        right<5&&['Move the pair out',()=>lever(t,right+1),'out'],
        right>1&&['Move the pair in',()=>lever(t,right-1),'in']]);
    art.balance(root,left*2,right);
  }
  function bicycle(t,km=0){
    const goal=9+(t.month+t.day)%4,done=km===goal,over=km>goal;
    if(done)record('kira','We worked out a route for Kira that ended right on the bridge over the North Saskatchewan.');
    const root=game('Kira’s bike map','A bike crossing the North Saskatchewan River',done?
      'The odometer clicks over at the railing. Kira leans her bike against it. “Now, how do we get home?”':over?
      'You’ve gone '+(km-goal)+' km too far. Rub out the route and try the other loop first.':
      'Two loops from the bridge. Pick a route that adds up to exactly '+goal+' km. So far, '+km+' km.',
      done||over?[[done?'Another ride':'Start again',()=>bicycle(t),'again']]:[
        ['River loop · 3 km',()=>bicycle(t,km+3),'river'],['Campus loop · 4 km',()=>bicycle(t,km+4),'campus']]);
    art.cycle(root,km,goal,weather(t));
  }
  function squares(t,n=3,miss=false){
    const done=n===6;
    if(done)record('student','We drew the odd numbers around the edges of a square in Edmonton.');
    const step=()=>squares(t,n+1),wrong=()=>squares(t,n,true);
    const choices=[[2*n+1+' squares',step,'edge'],[2*n+' squares',wrong,'sides']];
    if(n%2)choices.reverse();
    const root=game('At the maths board','Graph paper showing a filled square with an empty border on two sides.',done?
      'One, three, five, seven, nine, eleven. Together they make six squared. Jason folds the page to the size of a coffee receipt.':
      (miss?'The new corner needs a square too. ':'')+'Make a '+(n+1)+' by '+(n+1)+' square from a '+n+' by '+n+'. How many squares do you need to add?',
      done?[['Start at one',()=>squares(t,1),'again']]:choices);
    const {r,box,text}=FarmPlacesArt.kit(root.querySelector('canvas'));
    r(0,0,164,66,pine);
    for(let i=0;i<6;i++)for(let j=0;j<6;j++){
      const edge=Math.max(i,j);
      box(20+i*10,3+j*10,10,10,edge<n?(edge%2?sky:gold):edge===n?teal:pine,edge<=n?cream:teal);
    }
    text(119,19,n+' X '+n,cream);text(119,32,String(n*n),gold,2);
  }
  function make(id,t){
    const [w,h,name,to,sign]=rooms[id],cx=w/2,boone=id.startsWith('boone');
    const outdoor=Object.hasOwn(stops,id)||id==='boone',c=weather(t,boone);
    const floor=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const a=FarmPlacesArt.kit(floor),{r,e,f,line,box,text:label}=a;
    const targets=[],blocks=[],seats=[];
    const bounds={x:12,y:outdoor?135:58,w:w-24,h:h-(outdoor?145:68)};
    const spawn={x:cx,y:h-51};
    const block=(key,x,y,w,h)=>blocks.push({key,x,y,w,h});
    function point(key,title,x,y,width,height,depth=0,dest){
      const left=x-(width>>1);
      if(depth)block(key,left,y-depth,width,depth);
      const kind=dest?{kind:'portal',to:dest,arrival:{x,y:y+25},dir:'up'}:{kind:'look',northCampus:true,room:id};
      targets.push({...kind,id:key,label:title,x,y:y+6,hitbox:{x:left,y:y-height,w:width,h:height+2}});
    }
    targets.push({kind:'portal',id:'exit',to,dir:'down',label:rooms[to]?.[2]||(boone?'Elsewhen':'The frozen fountain'),
      x:cx,y:h-18,arrival:spawn,hitbox:{x:cx-29,y:h-33,w:58,h:32}});
    function board(x,y,title){
      box(x-34,y-47,68,46,pine,wood,sand);
      box(x-36,y-5,72,5,oak,wood,gold);
      label(x,y-41,title,cream);r(x-26,y-31,53,1,teal);
      for(let i=0;i<25;i++)r(x-25+2*i,y-19+Math.round(7*Math.sin(i/3)),2,2,ice);
      r(x+15,y-7,9,2,snow);
    }
    function notes(x,y){
      box(x-10,y-22,22,14,sand,wood);
      for(const i of [-9,1]){
        r(x+i,y-23,9,13,cream);
        for(let j=0;j<4;j++)r(x+i+1,y-21+j*3,j===3?3:6,1,j?slate:red);
      }
    }
    function tree(x,y){
      if(window.FarmMaterials?.prop('tree',x,y,{w:36,h:44})!==false)art.tree(a,x,y,c);
    }
    function bench(x,y){
      e(x,y,23,4,'#31446a48');
      for(const i of [-18,14])box(x+i,y-22,4,22,slate,ink);
      for(const i of [-21,-15,-9])box(x-22,y+i,44,6,oak,wood,c.frost?snow:gold);
    }
    if(outdoor){
      art.outside(a,c,boone);
      if(boone){
        for(const [x,key,tag] of [[108,'walker','MATH'],[252,'garwood','PHYSICS']]){
          art.building(a,x,tag,c,'college');
          point(key,rooms['boone-'+key][2],x,132,126,85,0,'boone-'+key);
        }
        tree(181,126);
        e(289,222,53,24,pine);e(289,221,51,22,c.frost?ice:'#498f9a');
        for(let i=0;i<13;i++)r(260+FarmArt.noise(i,5)%52,208+2*i,8,1,i%3?sky:ice);
        for(const x of [274,301]){
          e(x,221,8,4,wood);e(x,219,7,3,cream);e(x-4,215,4,4,pine);
          r(x-10,216,5,2,gold);r(x-5,214,1,1,snow);
        }
        a.sign(288,230,'DUCK POND',pine);point('pond','The Duck Pond',289,239,101,43,39);
        targets.at(-1).y=193; // Stand on the north bank.
      }else{
        const campus=id==='ualberta',city=id==='ualberta-churchill';
        const key=campus?'cab':city?'city':'dome',title=campus?'CENTRAL ACADEMIC':city?'CITY HALL':'LEGISLATURE';
        art.building(a,166,title,c,campus?'cab':city?'hall':'dome');
        point(key,campus?'Maths, physics & the pedway':city?'City Hall':'The Legislature',166,132,166,108,0,campus?'ualberta-cab':null);
        art.station(a,257,217);point('lrt',stops[id]+' · LRT',257,217,68,48,21);
        tree(49,138);tree(340,139);
        if(campus)a.sign(294,136,'MAIN QUAD',pine);
        else a.sign(294,136,city?'CHURCHILL':'GROUNDS',pine);
      }
      if((id==='boone'||id==='ualberta')&&term(id,t)){
        const bx=boone?180:104;
        art.termBoard(a,bx,143,boone?booneYear(t):t.year);
        point('term','Where is everybody?',bx,143,48,30,6);
      }
      if(window.FarmMaterials?.prop('bench',70,216,{block:'bench',w:46,h:26})!==false){
        bench(70,216);point('bench',boone?'Rivers Street':'The weather on the bench',70,216,46,26,10);
      }
      a.sign(69,179,boone?'RIVERS ST':'EDMONTON',navy);
      seats.push({x:118,y:178,path:[{x:118,y:178},{x:238,y:178}]});
    }else{
      a.room('#d9b883','#eacfa1');
      if(id==='boone-walker'){
        let x=44;
        for(const [key,[person]] of Object.entries(faculty)){
          const tag=key==='rick'?'R KLIMA':key==='vicky'?'V KLIMA':person.split(' ')[1].toUpperCase();
          box(x-24,10,48,71,wood,ink,sand);box(x-21,14,42,66,oak,ink,gold);
          for(const offset of [-17,2])box(x+offset,47,15,28,wood,ink,oak);
          box(x-16,18,32,23,sky,wood,ice);r(x-9,20,4,18,ice);r(x+15,45,4,4,gold);
          box(x-29,30,58,13,navy,ink,cream);label(x,34,tag,snow);
          point(key,person+'’s office',x,81,59,72,23,'boone-'+key);
          x+=86;
        }
        a.rug(49,113,248,25);a.sign(173,94,'MATHEMATICAL SCIENCES',pine);
        art.shelf(a,22,178);point('preface','A familiar book',46,178,53,56,15);
        a.table(291,176,57);notes(291,168);point('directory','Office directory',291,176,55,33,19);
      }else if(id==='ualberta-cab'){
        // A single continuous floor. Walk east to Cameron, north through
        // Chemistry to the physics atrium without touching an outside door.
        a.rug(21,116,372,27,[pine,teal,gold]);
        board(59,82,'MATHEMATICS');point('math','Mathematical and Statistical Sciences',59,82,68,46,21);
        box(122,11,148,76,navy,ink,sky);
        for(let j=0;j<64;j++)r(124+FarmArt.noise(j,6)%144,16+FarmArt.noise(j,7)%64,1,1,snow);
        let x=135;
        for(const [rad,color] of [[9,gold],[3,sand],[5,sky],[4,red],[8,oak],[6,cream],[4,teal]]){
          const y=33+(x*5)%27;
          line(x,12,x,y,slate);e(x,y,rad+1,rad+1,ink);e(x,y,rad,rad,color);
          if(rad===6){line(x-10,y+4,x+10,y-4,gold,2);}
          x+=20;
        }
        a.sign(196,69,t.year<2011?'PHYSICS':'CCIS  PHYSICS',teal);
        a.sign(151,98,'MATH',navy);a.sign(263,98,'CAMERON',navy);
        a.sign(151,169,'MITCHELL',pine);a.sign(263,169,'COFFEE',wood);
        for(const y of [101,172])for(let i=0;i<4;i++){
          r(126-i,y+i,1,7-2*i,gold);r(287+i,y+i,1,7-2*i,gold);
        }
        point('physics','Physics · via Chemistry',196,87,148,77,28);
        for(const x of [285,373])a.window(x,15,23,35,c.dark);
        art.shelf(a,312,80);a.table(337,102,60);notes(337,96);
        point('cameron','Cameron Library · east pedway',337,102,62,76,44);
        a.sign(337,108,'CAMERON',pine);
        art.shelf(a,25,215,21);a.sign(67,200,'MITCHELL',navy);
        point('mitchell','Mitchell Mathematics Library',67,215,88,55,18);
        box(286,164,107,50,red,wood,cream);box(287,179,105,19,navy,wood);
        label(339,169,'TIM HORTONS',cream);
        for(let j=0;j<4;j++)for(let i=0;i<2;i++){
          const u=296+j*11,v=184+i*8;e(u,v,5,3,sand);e(u,v,3,2,j%2?red:gold);r(u-1,v,3,1,ink);
        }
        for(const x of [351,364,377]){box(x,183,8,14,red,ink,cream);r(x-1,181,10,3,cream);r(x+2,189,4,3,cream);}
        box(283,197,113,9,sand,wood,cream);point('coffee','Tim Hortons',339,214,112,51,23);
        seats.push({x:263,y:155,fixed:true});
      }else if(id==='boone-garwood'){
        a.window(23,11,58,35,c.dark);a.window(197,11,58,35,c.dark);
        board(139,62,'SPECTRUM');
        a.table(77,108,95);
        f([[67,88],[79,63],[91,88]],ice);
        line(31,75,74,75,snow,2);
        for(const [i,color] of [red,oak,gold,leaf,teal,navy].entries())line(82,75,116,61+i*5,color,2);
        point('prism','Optics bench',77,108,95,48,22);
        for(const [x,y] of [[185,109],[256,109]])r(x,y-58,4,58,wood);
        box(182,48,80,7,navy,ink,slate);
        for(const x of [208,236]){const y=x===208?78:97;line(x,55,x,y,ink);e(x,y,6,6,wood);e(x-1,y-1,4,4,gold);}
        point('pendulum','Pair of pendulums',222,109,83,62,44);
        a.sign(139,134,'PHYSICS AND ASTRONOMY',navy);
      }else{
        const key=id.slice(6);
        a.window(94,10,54,34,c.dark);board(51,74,key==='vicky'?'RHYTHM':key==='eric'?'MODELS':key==='jeff'?'REVERSE':'ALGEBRA');
        art.shelf(a,174,80);point('shelf','On the shelf',198,80,53,57,19);
        a.rug(63,98,109,35,key==='vicky'?[navy,teal,ice]:undefined);
        box(95,48,52,52,oak,wood,gold);box(98,51,46,46,cream,ink);
        a.d.drawImage(art.portrait(key),101,54);
        a.table(121,123,91);notes(138,114);a.books(83,101,4);
        a.sign(121,111,key.toUpperCase(),pine);
        point('desk','Talk to '+first(key),121,123,93,75,32);
        targets.at(-1).cardPerson=cardPerson(key);
        a.stamp('planter',37,168);
      }
    }
    for(const {x,y} of current(id,t))seats.push({x,y,fixed:true});
    if(term(id,t)&&id==='boone-walker'){
      art.book(a,220,152);point('clay','Beth’s torn picture',220,152,30,18);
    }
    if(term(id,t)&&id==='boone-garwood'){
      art.book(a,39,164);point('ruler','The two Jasons · the ruler',39,164,30,18);
    }
    if(term(id,t)&&id==='ualberta-cab'){
      art.book(a,208,150);point('bike','Kira’s bike map',208,150,30,18);
    }
    a.sign(cx,h-29,sign,pine);
    for(let j=0;j<4;j++)r(cx-4+j,h-14+j,8-2*j,1,gold);
    return {w,h,name,bounds,targets,blocks,spawn,seats,spots:{},paint(d,p,clock,now,sprites){
      d.drawImage(floor,0,0);
      if(outdoor)sprites.push({y:h+1,draw:()=>art.weather(p,clock,{...c,wet:false},w,h)});
    }};
  }

  function locals(id,t,local){
    const people=current(id,t).map(v=>classmate(v,t,local));
    if(id==='boone'||id==='ualberta-cab'||Object.hasOwn(stops,id)){
      const app=id==='boone',c=weather(t,app);
      people.unshift(local(app?'reach-aster':'lab',app?'Aster':'Lee',app?56:22,'Female',app?10:7,
        {hat:c.frost?2:0,shirtColor:app?'#b94d38':'#2c7261'}));
    }
    return people.map(person=>({...person,northCampus:true,room:id}));
  }
  function meet(person,t){
    const id=person.room;
    if(person.termKey)return conversation(person,t);
    if(term(id,t)===ridge)return scene('Aster','Aster has two copies of the same calculus book. “We’ll need the other one in Walker. Last time I lent it out I had to ask which Jason.”',[
      ['Where is everybody?',()=>directory(id,t),'term'],['Find the math offices','boone-walker','walker'],away]);
    if(term(id,t)===valley)return scene('Lee','“You can tell who’s working late from the windows. Maths is still lit up and I can see a green bike by the door.”',[
      ['Check the board',()=>directory(id,t),'term'],['The air table','campus-rink','rink'],away]);
    if(id==='boone')return scene('Aster','Aster has two copies of Burn Math Class from the used book sale. “The one with clean pages is for the library. This one has all four names underlined. Show me their offices?”',[
      ['Find the math offices','boone-walker','walker'],['Back to the lending desk','reach-hall','reach'],away]);
    if(id==='ualberta-cab')return scene('Lee','“I got here before sunrise. I’ve had two lectures, lunch and a trip to Cameron. I’ve still got dry socks.”',[
      ['How do I get to physics?',()=>use({id:'physics',room:id},t),'physics'],['Find a book',()=>use({id:'cameron',room:id},t),'books'],away]);
    scene('Lee','“You know the moment on the train when the lights in the glass turn into the whole river valley? I always want to go right back and see it again.”',[
      ['Catch the train',()=>platform(id,t),'train'],['Check the weather',()=>use({id:'bench',room:id},t),'bench'],away]);
  }
  function office(key){
    const [,words,a,b]=faculty[key],name=first(key);
    const picture='<img class="life-portrait" alt="'+escAttr(name)+'" src="'+art.portrait(key).toDataURL()+'">';
    const page=(copy,actions)=>show(name,fine('Walker Hall · Office hours')+
      '<div class="life-speaker">'+picture+'<div><b>'+esc(name)+'</b>'+text(copy)+'</div></div>',[...actions,away],'talk');
    page(words,[a,b].map(([label,reply],i)=>[label,()=>page(reply,[
      ['Stay a minute',()=>office(key),'again'],['Back to the hall','boone-walker','hall']]),'reply-'+i]));
  }
  function platform(id,t){
    const destinations=Object.keys(stops).filter(k=>k!==id).map(key=>
      [stops[key],()=>ride(id,key,t),key,key==='ualberta'?'North Campus':key.endsWith('churchill')?'City Hall':'Legislature grounds']);
    scene(stops[id]+' · LRT','The station clock ticks forward. Two white lights appear in the tunnel.',[...destinations,away]);
  }
  function ride(id,to,t){
    const river=[id,to].includes('ualberta'),back=Object.keys(stops).indexOf(to)<Object.keys(stops).indexOf(id);
    const root=show('Capital Line · '+stops[to],'<p>'+canvas(164,58,'Through the train window')+'</p>'+
      text(river?'For a few seconds the tunnel falls away. There’s the North Saskatchewan River, a long way below your seat.':
        (back?'Central. Bay. Corona.':'Corona. Bay. Central.')+' Each platform light crosses the book on your knees.'),[
      ['Get off at '+stops[to],to,'arrive'],['Back to the platform',()=>platform(id,t),'platform'],away]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas')),c=weather(t);
    animate(root,(_,n)=>art.ride(a,n,river,back,c),matchMedia('(prefers-reduced-motion: reduce)').matches?0:80);
  }
  function use({id,room},t){
    const key=room.slice(6),app=room.startsWith('boone'),c=weather(t,app);
    const view=(title,body,...choices)=>scene(title,body,[...choices,away]);
    if(term(room,t)){
      if(id==='term')return directory(room,t);
      if(id==='clay')return pottery(t);
      if(id==='ruler')return lever(t);
      if(id==='bike')return bicycle(t);
    }
    switch(id){
      case 'desk':
        if(!FarmLife.visiting&&window.FarmYard?.selected==='card'&&window.FarmCards)
          return FarmCards.exchange(cardPerson(key),'boone-walker',t);
        return office(key);
      case 'shelf':return view(first(key)+'’s shelf',faculty[key][4],['Ask about it',()=>office(key),'desk']);
      case 'preface':return view('Burn Math Class','Four names in the acknowledgments. Four doors in the hall.', ['Open the book','math','math']);
      case 'directory':return view('Walker Hall','From the left, Jeff Hirst, Richard Klima, Vicky Klima and Eric Marland. Garwood Hall is just across the way.', ['Go outside','boone','outside']);
      case 'prism':return view('Garwood Hall','A triangle of glass has split a patch of sunlight into a whole rainbow. Move your finger and you can pluck out a colour.',
        ['Cover the blue',()=>view('A blue fingertip','The blue stripe ends at your finger. Under your nail the light is pink.'),'blue'],
        ['Try the optical bench','campus-glass','light']);
      case 'pendulum':return FarmLessons.use('pendulum',t);
      case 'pond':return view('The Duck Pond',c.frost?'A pair of tracks come down the bank. At the ice the footprints turn into two long scratches.':'The mountain has turned upside down. A duck swims through the top of it.',
        term(room,t)&&['Take a picture with Leslie',()=>pond(t),'photo'],
        ['Wait for the ripples',()=>view('The Duck Pond','For one breath you can see the bare tip of every branch reflected in the water.'),'wait']);
      case 'bench':return view(c.description,app?'Rivers Street curls away from campus. Above King Street, another ridge comes into view.':
        c.frost?'Every tree casts a long blue shadow. You can hear the squeak of someone’s boots a block away.':
        'A cyclist shoulders a bike down the stairs towards the river.',
        app?['Check the office directory',()=>use({id:'directory',room},t),'directory']:['Find the LRT',()=>platform(room,t),'lrt']);
      case 'lrt':return platform(room,t);
      case 'city':return view('Churchill Square',c.frost?'A skate blade traces an enormous cursive e outside City Hall.':'On the far side of the square, the glass pyramid holds a small upside-down sky.',
        ['Look across the square',()=>view('City Hall','The hour rings out. A little flock of pigeons rises and settles one paving stone to the left.'),'listen'],
        ['Back to the train',()=>platform(room,t),'lrt']);
      case 'dome':return view('The Legislature grounds','You come up from the pedway into a stand of trees. Between two branches, a glimpse of the dome.',
        ['Take the long path',()=>view('Above the river','A train crosses the valley far below you. From here the cars look the size of postage stamps.'),'path'],
        ['Back to the train',()=>platform(room,t),'lrt']);
      case 'math':return view('Mathematical and Statistical Sciences','The chalk tray is full of little white stubs. Someone’s worked out the sum of the odd numbers in the space above the door.',
        term(room,t)&&['Draw with Jason',()=>squares(t),'square'],
        ['Try the chalk',()=>FarmLessons.use('whiteboard',t),'chalk'],['Find the math library',()=>use({id:'mitchell',room},t),'library']);
      case 'physics':return view(t.year<2011?'Physics':'Physics · CCIS',t.year<2011?
        'At the end of the hall a narrow shaft of light spills out of the optics lab. There’s a cloth over the telescope.':
        'Walk through Chemistry and down the ramp. In the west atrium the whole solar system hangs above you. The lifts are over by Saturn.',
        ['Up to the telescope','campus-glass','glass'],['Down to the air table','campus-rink','rink']);
      case 'mitchell':return view('Mitchell Mathematics Library','Fifth floor. A soft click as the door shuts, and suddenly you can hear the scratch of a pencil three tables away.',
        ['Read Burn Math Class','math','math'],['Browse the shelves','library','library']);
      case 'cameron':return view('Cameron Library','An indoor walk east from CAB. Through the pedway glass you can see '+(c.frost?'footprints in the snow.':'someone sprawled on the grass.'),
        ['Open the card catalogue','campus-shelves','shelves'],['Read by the window','library','library']);
      case 'coffee':return view('Tim Hortons · CAB','A red cup slides over the counter. The person ahead of you left a perfect circle on the laminate.',
        ['Double-double',()=>view('Coffee','Two creams, two sugars. By the time you get to the pedway your hands are warm again.'),'coffee'],
        ['A box of Timbits',()=>view('One of each','The box has a little paper handle. Two places left to sit. You put the box between them.'),'timbits']);
    }
  }
  return {has,make,locals,use,meet,weather,visitors};
})();
