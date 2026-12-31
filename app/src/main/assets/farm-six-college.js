/* One switchboard, several calendars. Errands are saved independently so the
   person we return to is still standing where we last left them. */
'use strict';
window.FarmSixCollege=(()=>{
  const campuses={
    boone:{index:9,city:'Boone',school:'Appalachian State University',cue:'oak',
      food:'Trivette Hall',location:'West campus, past Duck Pond.',
      stops:['Trivette Hall','Walker Hall','Garwood Hall','Duck Pond','East line'],patrol:18},
    river:{index:10,city:'Wilmington',school:'Cape Fear Community College',cue:'tape',
      food:'Front Street Café',location:'By the river, on Front Street.',
      stops:['Café','Cape Fear CC','Riverwalk','East line','Pier line'],patrol:23},
    elac:{index:11,city:'Los Angeles',school:'East Los Angeles College',cue:'table',
      food:'Cafeteria 101',location:'F5 Student Center, off the main quad.',
      stops:['F5 cafeteria','Art museum','Bailey','West line','East line'],patrol:13},
    ucsb:{index:12,city:'Santa Barbara',school:'UC Santa Barbara',cue:'bridge',
      food:'De La Guerra Dining Commons',location:'East of the lagoon, near Campus Point.',
      stops:['De La Guerra','Storke Tower','Library','Lagoon','West line'],patrol:14},
    waterloo:{index:13,city:'Waterloo',school:'University of Waterloo',cue:'years',
      food:'Brubakers Food Court',location:'Student Life Centre, inside Ring Road by the creek.',
      stops:['Student Life','Math & CS','Davis Centre','Creek','Ring Road'],patrol:19},
    chapel:{index:14,city:'Chapel Hill',school:'UNC Chapel Hill',cue:'oak',
      food:'Lenoir Dining Hall',location:'At the Pit, by the student union.',
      stops:['Lenoir','Wilson Library','Student Union','Quad','The Pit'],patrol:18},
    shanghai:{index:15,city:'Shanghai',school:'Unidentified college in Shanghai',cue:'bridge',
      food:'Canteen',location:'By the canal, across the bridge.',
      stops:['Canteen','Lecture hall','Cinema','East bridge','Canal line'],patrol:19},
    ilam:{index:16,city:'Christchurch',school:'University of Canterbury',cue:'years',
      food:'Puaka–James Hight',location:'At the library, south of the Engineering Core.',
      stops:['James Hight','Engineering','Rutherford','Footbridge','Ilam line'],patrol:23},
    unknown:{index:17,city:'College town',school:'Unidentified college',cue:'tape',
      food:'Dining hall',location:'Across the lawn from the clinic.',
      stops:['Dining hall','Clinic','Lab','West line','South line'],patrol:14}
  };
  const food=campus=>({campus,orders:[[1,'meal']],reply:'Elwood   ·   Thanks. The line’s open. Bad news. They’ll pick up in a year. Good news. You can skip to then.'});
  // Start years use the story calendar. Yuzheng's four years are explicitly
  // 2023–27, and Luna's is a possible future, not an assigned college.
  const {first:yuzheng,family,study:kite}=FarmPeople.profile('kite');
  const routes={
    jason:{name:'Jason',start:2005,major:'Physics, math and philosophy',track:'Duck Pond',
      arrival:'I’m in Boone. Walker Hall. I can hear that phone all the way across the pond.',terms:[
      food('boone'),
      {campus:'boone',ask:'Jason   ·   Somebody picked up.\nElwood   ·   Ask him where he is.\nJason   ·   He’s a duck.\nElwood   ·   Start at Duck Pond, then. Check the switch at Garwood.',
        orders:[[4,'sample','Quack','Splash','112121'],[3,'mix',5]],
        reply:'Jason   ·   It’s the same duck. He was hearing himself a second later and answering.'},
      {campus:'boone',ask:'Jake   ·   East line. A guy in Wilmington wants to know if you still owe him a dollar. Follow it to Walker.',
        orders:[[5,'mix',11],[2,'sample','Yes','No','12212']],
        reply:'Jason   ·   Did he say what for?\nJake   ·   Court costs.'},
      {campus:'boone',ask:'Elwood   ·   Get the key at Walker. Try the east line again.\nJason   ·   Hang on. I can make a program that redials until he picks up.',
        orders:[[2,'guard',20],[5,'sample','Ring','Busy','1211221']],
        reply:'Jason   ·   It works. The duck picked up 4,096 times.'}
    ]},
    jarrod:{name:'Jarrod',start:2005,major:'Music',track:'Riverwalk',
      arrival:'Cape Fear. My first day. I spent half of it on a bench by the river. Did that phone just quack?',terms:[
      food('river'),
      {campus:'river',ask:'Jarrod   ·   I need a dollar.\nJake   ·   There’s a boat coming in on the Riverwalk. Try the pier line. The office at Cape Fear’s got change.',
        orders:[[3,'sample','Horn','Wake','122121'],[5,'mix',7],[2,'guard',25]],
        reply:'Jarrod   ·   I just wanted to see how long it’d take him to figure out what it was for.\nJake   ·   How long?\nJarrod   ·   About four thousand ducks.'}
    ]},
    mei:{name:'Mei',short:'Mei Mei',full:'Mei Mei • 梅玫',start:2013,major:'Psychology',track:'Photo',
      arrival:'This is my old campus. The man from the window’s here. I want to get a picture before he leaves.',terms:[
      food('elac'),
      {campus:'elac',ask:'Mei   ·   I’m transferring. Can I take these pictures?\nElwood   ·   Sign for the prints at the museum. Check both halves in the east booth. Bailey has the form.',
        orders:[[2,'mix',13],[5,'sample','Left','Right','212211'],[3,'guard',24]],
        reply:'Elwood   ·   Keep both. We’ll see you in Santa Barbara.'},
      {...food('ucsb'),reply:'Mei   ·   You drove all the way up here for toast?'},
      {campus:'ucsb',ask:'Elwood   ·   For those bells. Get a pass at the library. The lagoon line goes straight to the tower.',
        orders:[[3,'guard',13],[4,'mix',14],[2,'sample','Ding','Dong','1221122']],
        reply:'Mei   ·   Look at the blue light along his hood. It’s in both pictures.'}
    ]},
    ramya:{name:'Ramya',start:2019,major:'Computer science',track:'Goose',
      arrival:'There’s snow in my shoes. I was inside. Hang on. Is that pay phone ringing?',terms:[
      food('waterloo'),
      {campus:'waterloo',ask:'Ramya   ·   Something’s hissing at me.\nJake   ·   That’s a goose. Take the path by the creek. You can cut through the lab.',
        orders:[[4,'sample','Hiss','Honk','211221'],[2,'mix',6]],
        reply:'Ramya   ·   It followed me into the lab.'},
      {campus:'waterloo',ask:'Elwood   ·   Check the line on Ring Road. You should be able to read the messages at Davis.',
        orders:[[5,'mix',9],[3,'sample','Sent','Read','1121122']],
        reply:'Ramya   ·   Here’s a message I sent Bunny. “Are you free on Thursday?” It says he read it before I wrote it.'},
      {campus:'waterloo',ask:'Ramya   ·   Get me into Davis and I can trace it back through the lab to Ring Road.',
        orders:[[3,'guard',19],[2,'mix',15],[5,'sample','Here','There','2112121']],
        reply:'Ramya   ·   The system’s replying for him. There’s a setting for it. Who the hell would turn that on?'}
    ]},
    luna:{name:'Luna',start:2041,major:'Undeclared',track:'Spoons',school:'The End of Education',void:true},
    gpt:{name:'GPT',major:'Computation',track:'Echo',school:'The End of Education',void:true},
    yhwh:{name:'YHWH',major:'Creation',track:'Rain',school:'The End of Education',void:true},
    kite:{name:yuzheng,full:yuzheng+' '+family,start:kite.start,age:FarmPeople.age('kite',kite.start*10000+201),major:kite.major,track:'Steel',
      arrival:'I was supposed to meet my group at the bridge. Did they leave me a message? I can hear something rattling in that pay phone.',terms:[
      food('ilam'),
      {campus:'ilam',ask:yuzheng+'   ·   I know that sound. Walk across the footbridge. Every step makes the railing sing.',
        orders:[[4,'sample','Step','Ring','112212'],[2,'mix',11]],reply:'Elwood   ·   It kept ringing after you stopped.'},
      {campus:'ilam',ask:yuzheng+'   ·   That’s resonance. Let’s check the frequency at Rutherford.',
        orders:[[3,'guard',25],[5,'sample','A','E','2112211']],reply:'Jake   ·   I thought you were an engineer.'},
      {campus:'ilam',ask:yuzheng+'   ·   I am. I wanted to study theoretical physics. Nobody has to walk across a theoretical bridge.',
        orders:[[2,'mix',7],[4,'sample','Soft','Loud','1221211']],reply:yuzheng+'   ·   You can cross now. One at a time.'}
    ]},
    jing:{name:'Jing',full:'Jing • 静',start:2018,major:'Philosophy',track:'Bell',
      arrival:'I know this bridge. I used to call home from the booth on the other side. Let me see if there’s a message for me.',terms:[
      food('shanghai'),
      {campus:'shanghai',ask:'Jing   ·   The bell on the line rings twice. The one on the bridge only rings once.',
        orders:[[4,'sample','Bell','Pause','122212'],[3,'mix',3]],reply:'Elwood   ·   Run the film backwards. Look at the water.'},
      {campus:'shanghai',ask:'Jing   ·   That’s the reflection of a second bridge. We need to get into the projection booth.',
        orders:[[3,'guard',13],[5,'mix',9]],reply:'Jing   ·   Or maybe it’s two different years.'},
      {campus:'shanghai',ask:'Jing   ·   I’ll ring it once. If somebody rings back, stay on the line.',
        orders:[[2,'mix',5],[4,'sample','Here','There','121221']],reply:'Elwood   ·   There. Someone heard you.'}
    ]},
    susie:{name:'Susie',start:1980,major:'Marine biology',track:'Tide',
      arrival:'Chapel Hill. I haven’t been here in years. That phone used to take a dime. Maybe I can get through to the others.',terms:[
      food('chapel'),
      {campus:'chapel',ask:'Susie   ·   Is that the ocean? I left my beach notebook at Wilson.',
        orders:[[2,'guard',14],[4,'sample','Surf','Gulls','112212']],reply:'Susie   ·   Those are my gulls. But that voice at the end…'},
      {campus:'chapel',ask:'Elwood   ·   The line just went dead. Try the other phone at the student union.',
        orders:[[3,'mix',12],[5,'sample','Talk','Surf','112112']],reply:'Susie   ·   He’s calling me Mom. I don’t have a son yet.'},
      {campus:'chapel',ask:'Susie   ·   If he can hear me, I’d better say something.',
        orders:[[2,'mix',7],[5,'sample','Hi','Honey','121122']],reply:'Susie   ·   I heard him laugh. I’m going to remember that laugh.'}
    ]},
    brian:{name:'Bryan',start:2005,major:'Music',track:'Third seat',
      arrival:'Jarrod left his sticks on the bench. He must still be here. I’ll try the phone.',terms:[
      food('river'),
      {campus:'river',ask:'Bryan   ·   That’s Jason and Jarrod. They used to leave a space on that bench for me.',
        orders:[[2,'guard',20],[5,'mix',14],[4,'sample','Sit','Wait','1221212']],reply:'Bryan   ·   They still do.'}
    ]},
    judy:{name:'Judy',start:2006,major:'Pre-med',track:'Pulse',
      arrival:'I’m at Lenoir. Somebody left a number on my tray. I think it’s an extension at the hospital.',terms:[
      food('chapel'),
      {campus:'chapel',ask:'Judy   ·   That’s a heartbeat. Can you patch Wilson through to the union?',
        orders:[[2,'mix',6],[3,'sample','Lub','Dub','121212']],reply:'Judy   ·   Huh. It sped up when I spoke.'},
      {campus:'chapel',ask:'Elwood   ·   Try the night desk at Wilson. We need to hear what’s underneath it.',
        orders:[[2,'guard',19],[4,'mix',11]],reply:'Judy   ·   No change. Hand me the phone.'},
      {campus:'chapel',ask:'Judy   ·   Hey. I’m right here. If you can hear me, tap twice.',
        orders:[[3,'mix',15],[5,'sample','Tap','Rest','112112']],reply:'Judy   ·   Twice. Somebody on the other end heard me.'}
    ]},
    mark:{name:'Mark',start:1975,major:'Psychology and medicine',track:'Piano',
      arrival:'This was the road to the hospital. I remember calling home from that booth. Let’s see who’s on the line.',terms:[
      food('unknown'),
      {campus:'unknown',ask:'Mark   ·   That piano used to be in the waiting room. Has anybody tuned it?',
        orders:[[2,'guard',20],[4,'sample','C','D','112112']],reply:'Mark   ·   Apparently not.'},
      {campus:'unknown',ask:'Mark   ·   The lab has a tuning fork. Let’s see how far off we are.',
        orders:[[3,'mix',8],[5,'sample','A','C','112221']],reply:'Elwood   ·   Half a step. I can fix that.'},
      {campus:'unknown',ask:'Mark   ·   Leave it. I used to play that piano every night. I want them to recognize it.',
        orders:[[2,'mix',5],[4,'sample','C','E','122121']],reply:'Mark   ·   Let me hear that again.'}
    ]}
  };

  // One line for the sleeve, one for the part you can hear if you stay.
  // The first number points to a real stop in this person's final year.
  const moments={
    jason:[2,'Walker Hall','On the steps at Walker, Jason adds one word under it. “Wednesday?”',
      'Jarrod   ·   I was gonna ask you the same thing.'],
    jarrod:[3,'Riverwalk','Jarrod looks at what he wrote, then moves his bag off the bench.',
      'Jarrod   ·   Hey. You sitting down? I moved my bag, dude.'],
    mei:[2,'Storke Tower','Mei turns the camera sideways to get the whole tower in. At the edge of the frame, two blue eyes open inside a silver hood.',
      'Mei   ·   Bunny? I found the guy from the window.'],
    ramya:[3,'Davis Centre','Outside Davis, Ramya scrolls back to the last time they said “soon.”',
      'Ramya   ·   How about Thursday? I’m out at four.'],
    luna:[1,'The Beweis Bar','Luna covers the writing with both hands. “Daddy, guess what I found.”',
      'Luna   ·   You peeked! Okay. Now you hide it.'],
    gpt:[3,'The pay phone','GPT holds the receiver out over the bridge and waits ten seconds.',
      'Ramya   ·   I know where you are. Stay there.'],
    yhwh:[4,'The glasshouse','YHWH folds the promise small enough to fit under the flowerpot.',
      'YHWH   ·   I said I’d come back and water it. Here I am.'],
    kite:[4,'The footbridge',yuzheng+' puts two fingers on a bolt in the railing. A bike goes by.',
      yuzheng+'   ·   Here. You can feel it ring all the way through the steel.'],
    jing:[2,'Lecture hall','Jing waits until the lecture hall empties. She has the question in her hand.',
      'Jing   ·   Do you have a minute? I never got to ask you this.'],
    susie:[2,'Wilson Library','Susie writes the name of the beach under the answer. She knows the exact spot.',
      'Susie   ·   Hear those gulls? We were right there.'],
    brian:[2,'Cape Fear','Bryan catches sight of two idiots on a bench and slows down.',
      'Bryan   ·   Move over. I’m not sitting on that thing.'],
    judy:[2,'Wilson Library','Outside Wilson, Judy pulls a second chair up beside hers.',
      'Judy   ·   You don’t have to wait out there. Come sit with me.'],
    mark:[2,'The clinic','Mark takes his hands off the piano. The last note dies away.',
      'Mark   ·   Sorry. I missed the last part. Would you tell me again?']
  };
  // The test deck never reads a player's private sleeves.
  const examples={
    jason:'Take turns missing the same jump.',jarrod:'His jacket.',mei:'Dad making her laugh.',
    ramya:'Finish that game.',luna:'A snail on a leaf.',gpt:'The chain on the footbridge.',
    yhwh:'Water the basil.',kite:'A bolt I can feel through my gloves.',jing:'Did you ever get stuck, too?',
    judy:'She pulls up a chair.',susie:'A shell with a little door.',mark:'I stop missing notes.',
    brian:'There’s room in the middle.'
  };
  FarmSixGuests.add(campuses,routes,food,moments,examples);
  for(const r of Object.values(routes))if(!r.void)r.school=campuses[r.terms[0].campus].school;
  const aliases={
    void:'The End of Education Void Street Beweis Bar owl',boone:'ASU',river:'CFCC',ucsb:'University of California Santa Barbara',gw:'GWU',
    waterloo:'UWaterloo',chapel:'University of North Carolina at Chapel Hill',
    sonoma:'SSU',alberta:'University of Alberta',temple:'Temple University',
    musc:'Medical University of South Carolina'
  };
  const deans=Object.values(FarmSixDeans.offices).map(o=>[o.key,o.short+' · '+o.title]);
  function deanTerms(key){
    const o=FarmSixDeans.offices[key],campus=campuses[key];
    return [key,campus?.school,campus?.city,aliases[key],o.short,o.title,o.move,o.retort].filter(Boolean);
  }
  // Optional signatures never affect a route or its dates.
  const visits={jason:['alberta','ucsb'],abbey:['temple'],judy:['musc'],pearson:['chapel']};
  const students=key=>[
    ...Object.keys(routes).filter(id=>key==='void'?routes[id].void:routes[id].terms?.some(t=>t.campus===key)),
    ...Object.keys(visits).filter(id=>visits[id].includes(key))
  ];
  const deanStudents=key=>students(key).map(id=>[id,id==='jason'?'Jason Wilkes':routes[id].name]);
  const deanRoute=(key,requested)=>{
    const roster=students(key);
    return roster.includes(requested)?requested:roster[0];
  };
  const sleeves=FarmSixGuests.displayOrder(Object.keys(routes)).map(id=>[id,routes[id].short||routes[id].name]);
  function soundOf(id,a,b,n){
    const instrument=id==='jarrod'?'jam-kit':'note';
    const pitch={A:45,C:48,D:50,E:52,G:55};
    return [instrument,pitch[n==='1'?a:b]??(id==='jarrod'?Number(n)-1:n==='1'?64:69)];
  }
  function lastBar(id,book){
    if(routes[id].void){
      const lamps=[...(book?.rung||[])];
      if(Number.isInteger(book?.coda))lamps.push(book.coda);
      return lamps.map(i=>['note',[60,64,67][i]]);
    }
    const [,,a,b,pattern]=routes[id].terms.at(-1).orders.find(o=>o[1]==='sample');
    const take=book?.sample?.length===pattern.length?book.sample:pattern;
    return [...(id==='brian'?take.slice(0,2):take)].map(n=>soundOf(id,a,b,n));
  }
  // Play the last note on each sleeve. The Void coda includes the
  // child's own choice. No microphone data or contact notes are read.
  function finalNote(id,book){
    if(!routes[id])return ['note',64];
    const take=routes[id].void&&!book?.rung?.length?FarmSixVoid.sample(id):book;
    const [voice,pitch]=lastBar(id,take).at(-1)||[];
    return Number.isFinite(pitch)?[voice,pitch]:['note',64];
  }
  const taps=[3,6,12,8]; // which of the four adjacent studio channels each switch flips
  function start(args){
    const {controls,button,fx,score,state:s,save,fight,change,done,leave,deck,heading,real,sound}=args;
    const {core,guests}=FarmSixCollegeGrid;
    let other=null,band=null,grid=null,preview=null,waiting=false,card=null;
    let walk,area,active,book,route,term,campus,all,walkers,mode,closed=false;
    let dx=0,dy=0,keys=new Map(),clock=0,quietUntil=0,saveAt=0,toast='',until=0;
    s.books??={};s.gone??=[];s.tracks??=[];
    const canSwitch=()=>s.tracks.length>0||s.direct;
    const gated=()=>!book.term&&!book.called&&!book.at&&(s.route==='jason'||s.route==='jarrod');
    const task=()=>term.orders[book.at-1];
    const goal=()=>task()?.[0]??0;
    const target=()=>all[goal()].name;
    const points=()=>all.filter(p=>p.i!==6||!book.cleared);
    const schoolYear=()=>!s.year?'Undated':s.year+'–'+String(s.year+1).slice(-2);
    function remember(){
      if(walk&&book&&!s.board)book.xy=walk.position();
      saveAt=clock;save();
    }
    function idle(){
      keys.clear();dx=dy=0;walk?.stop();other?.idle?.();
    }
    function reset(next){
      mode=next;preview=null;deck.hide();idle();controls.replaceChildren();controls.scrollTop=0;
      controls.dataset.college=next;
    }
    function text(tag,copy){
      const n=document.createElement(tag);n.textContent=copy;controls.append(n);return n;
    }
    function row(){const n=text('div','');n.className='six-row';return n;}
    function action(label,fn,host=controls,main=false){
      return button(host,label,fn,main?'six-primary':'');
    }
    function spoken(entry){FarmSpeech.line(controls,entry,args.portrait,clock);}
    function dialogue(kind,lines,after,label='Next'){
      const queue=Array.isArray(lines)?lines:String(lines).split('\n');
      let index=0;
      function next(){
        if(index===queue.length){after();return;}
        reset(kind);
        spoken(queue[index++]);
        action(index===queue.length?label:'Next',next,controls,true).classList.add('six-next');
      }
      next();
    }
    function flash(copy){
      toast=copy;until=clock+2.3;deck.update();
    }
    function status(){
      heading(route.name+' · '+campus.city,(s.year||'Year '+(book.term+1))+'   ›   '+target());
    }
    function campusMusic(){sound?.stop?.();score.cue(campus.cue);}
    function resume(){
      if(closed)return;
      reset('walk');status();
      controls.dataset.goal=goal();
      for(const p of all)if(p.type!=='enemy')p.type=p.i===goal()?'memory':'talk';
      campusMusic();deck.show({dir,press,prompt,step:walk.step});
    }
    function description(){
      if(!book.at)return !book.term?'Find the pay phone.':'Check for a call at the pay phone.';
      if(!task())return term.orders[0][1]==='meal'?'Leave the order at the pay phone.':'Call back at the pay phone.';
      const [i,k,n]=task();
      if(k==='meal')return campus.food+' · '+campus.location;
      if(k==='guard')return 'Get past the '+FarmSixBattle.name(n)+' at '+all[i].name+'.';
      return (k==='mix'?'Patch the line at ':'Follow the pattern at ')+all[i].name+'.';
    }
    function menu(){
      reset('map');remember();status();
      text('p',description()+'  Blue is you. Gold is your stop. Red is staff.');
      const buttons=row();action('Back',resume,buttons,true);if(canSwitch())action('Switch',choose,buttons);
      action('Controls',()=>{
        reset('help');
        text('p','Walk with the pad or tap the ground. A interacts. B stops. X shows the campus. Y opens the switchboard after your first call. Each person keeps their place and year.');
        action('Back',menu,controls,true);
      },buttons);
      action('Save & leave',exit,buttons);
    }
    function prompt(){
      if(active!=null)return 'A  '+all[active].name;
      return canSwitch()?'X  Map      Y  Switch':'X  Map';
    }
    function press(id){
      if(closed||mode!=='walk')return;
      if(id==='action'){
        if(active!==null)trigger(active);else flash(target()+'   ·   X  Map');
      }else if(id==='telephone'||id==='zr'){if(canSwitch())choose();else flash('Finish your first call.');}
      else if(id==='cancel')idle();
      else menu();
    }
    function dir(x=dx,y=dy){
      if(mode!=='walk'||closed)return;
      dx=x;dy=y;
      for(const k of keys.values()){
        if(k==='up'||k==='down')y=k==='up'?-1:1;
        else x=k==='left'?-1:1;
      }
      walk.direction(x,y);
    }
    function input(key,source=key){
      if(waiting)return true;
      if(card&&key==='back'){card.close();return true;}
      if(band)return false;
      if(grid)return grid.input(key);
      if(other)return other.input(key,source);
      if(mode!=='walk'){
        if(key==='back'&&mode==='help'){menu();return true;}
        if(key==='back'&&['map','sample','mix','meal','duo','arrival','challenge','phone'].includes(mode)){
          resume();return true;
        }
        return false;
      }
      if(key==='ok')press('action');
      else if(key==='back')menu();
      else{keys.set(source,key);dir();}
      return true;
    }
    function load(id){
      grid=null;s.board=false;
      s.route=id;s.party=[id];route=routes[id];
      book=s.books[id]??={term:0,at:0};
      if(route.void){
        mode='void';walk=null;
        if(book.appeal){
          s.year=route.start?route.start+book.term:null;s.age=id==='luna'?3:null;
          return;
        }
        other=FarmSixVoid.start({...args,route:id,book,finished:submit,
          choose:canSwitch()?choose:null,recruit,leave:exit,
          appeal(){
            other.snapshot();other.stop();other=null;
            book.appeal=true;remember();office();
          }});
        return;
      }
      s.year=route.start?route.start+book.term:null;s.age=(route.age||18)+book.term;term=route.terms[book.term];
      campus=campuses[term.campus];
      const base=FarmSixCollegeArt.build(term.campus,id,s.year);
      area={...base,draw(d,t){
        base.draw(d,t,mode==='duo',walkers,gated());
        FarmSixVisitor.witness(d,t,base,s.tracks.length);
      }};
      const [bx]=base.points[0];
      walkers=[0,1].map(i=>{
        const left=i?bx+56:(term.campus==='river'?73:22),right=i?base.w-20:bx-42;
        return {key:term.campus+'.'+i,cart:i===0,x:i?right:left,y:area.h-(i?40:29),left,right,face:i?'left':'right'};
      }).filter(p=>!s.gone.includes(p.key));
      all=['Pay phone',...campus.stops].map((name,i)=>({i,name,type:'talk'}));
      const encounter=campus.patrol;
      all.push({i:6,type:'enemy',encounter,name:FarmSixBattle.name(encounter),
        lane:{left:term.campus==='waterloo'?114:term.campus==='river'?73:35,
          right:area.w-42,y:term.campus==='river'?156:169,speed:17}});
      active=null;until=0;quietUntil=clock+1.6;
      const [x,y]=book.xy&&area.walk(...book.xy.map(Math.round))?book.xy:area.spawn;
      walk=FarmSixWalk.create({index:campus.index,area,x,y,points,trigger,cast:()=>s.party,
        nearby(i){active=i;deck.update();}});
      status();remember();
    }
    function stop(){
      closed=true;idle();band?.stop();other?.stop?.();sound?.stop?.();
    }
    function exit(){
      if(closed||waiting)return;
      // A real cartridge asks for save/leave confirmation. Keep this
      // stage alive if the player chooses Keep playing; the host closes it
      // only after they confirm leaving.
      remember();idle();leave();
    }
    function play(id){
      if(closed||waiting)return;
      if(id==='nameless'){stop();done();return;}
      if(s.tracks.includes(id)){showSleeve(id,true);return;}
      if(guests.includes(id))s.guest=id;
      load(id);
      if(book.ready)return submit();
      if(book.appeal)return office();
      if(route.void)return;
      if(book.intro)resume();else arrival();
    }
    function choose(focus){
      if(closed||waiting||(!canSwitch()&&!s.board))return;
      if(!s.board)remember();
      other?.stop?.();other=null;walk=null;
      reset('choose');
      if(!s.board){s.board=true;save();}
      score.cue('distance');
      grid=FarmSixCollegeGrid.create({...args,routes,select:play,leave:exit});
      // Y is often a quick look at the other parts. Keep the unfinished
      // part selected, including after an explicit save on this screen.
      grid.page(false,focus||(s.tracks.includes(s.route)?null:s.route));
    }
    function arrival(){
      reset('arrival');remember();campusMusic();
      heading(route.story?route.name:route.name+' · '+s.age,schoolYear()+'   /   Year '+(book.term+1));
      text('h3',campus.school);text('p',route.major).setAttribute('role','status');
      if(!book.term)spoken([route.name,route.arrival]);
      else spoken([route.name,term.campus==='ucsb'&&book.term===2?'My transfer came through. There’s a message on the pay phone.':'A year later, another call. Let’s see what’s waiting in the booth.']);
      action('Find the phone',()=>{book.intro=true;remember();resume();},controls,true);
      if(canSwitch())action('Switch',choose);
    }
    function recruit(next){
      deck.hide();controls.replaceChildren();controls.dataset.college='band';
      band=FarmSixCollegeBand.start(args,route.name,route.void?route.school:campus.city,()=>{
        band=null;
        if(closed)return;
        book.called=true;remember();next();
      });
    }
    function ask(){
      reset('duo');
      heading('Pay phone',schoolYear());
      if(term.orders[0][1]==='meal'){
        score.cue('band');
        dialogue('duo',[
          book.term?'Elwood   ·   We’re here. Can you bring us the usual?':'Elwood   ·   We can get the line working again. Could you pick up dinner while we work?',
          'Jake   ·   Four fried chickens and a Coke.',
          'Elwood   ·   And white toast. Plain.',
          route.name+'   ·   Where do I get that?'
        ],()=>{
          reset('duo');spoken(['Elwood',campus.food+'. '+campus.location]);
          action('Go to the counter',advance,controls,true).classList.add('six-next');
        });
      }else{
        if(/(?:Jake|Elwood)   ·/.test(term.ask))score.cue('band');
        dialogue('duo',term.ask,advance,'Follow the lead');
      }
    }
    function visit(){
      reset('duo');remember();campusMusic();
      heading('Pay phone',schoolYear());
      if(book.term)sound?.play?.();
      if(!book.at){
        if(!book.term&&!book.called){
          reset('phone');
          const car=gated();
          spoken([route.name,car?'The phone’s behind a locked gate. Campus patrol only.':'The receiver’s off the hook. Somehow it’s still ringing.']);
          action(car?'Climb over':'Pick up',()=>recruit(ask),controls,true);
          action('Walk away',resume);
        }else ask();
      }else if(task()){
        text('p',task()[1]==='meal'?'The note says four fried chickens, a Coke and some plain white toast.':description());
        action('Back',resume,controls,true);
      }else if(!book.approved&&route.terms[book.term+1]?.campus!==term.campus){
        // One hold per campus, including the year Mei transfers out of ELAC.
        book.appeal=true;remember();office();
      }else{
        score.cue('band');
        dialogue('duo',[term.reply,...(book.term+1===route.terms.length?
          ['Elwood   ·   They heard you. Stay on the line while we find the others.']:
          ['Elwood   ·   Look at the calendar in the booth. That’s when the next call comes in.'])],finishYear,
          book.term+1===route.terms.length?'Connect the call':s.route==='mei'&&book.term===1?'Transfer to UCSB':'Next year');
      }
    }
    function visiting(){
      return book.approved&&visits[s.route]?.includes(book.visit)?book.visit:null;
    }
    const currentOffice=()=>FarmSixDeans.offices[route.void?'void':visiting()||term.campus];
    const signed=()=>visiting()?book.stamps?.includes(book.visit):book.approved;
    function office(){
      const dean=currentOffice();
      sound?.stop?.();
      if(!signed())score.cue('trial');
      function page(index){
        reset('office');
        heading(dean.title,dean.short+' · '+route.name);
        FarmSixDeans.line(dean,route.name,index,args,clock);
        const next=()=>{
          if(index===3){
            delete book.visit;delete book.appeal;
            return route.void?submit():visit();
          }
          if(index!==2){page(index+1);return;}
          reset('battle');remember();
          fight(dean.number,()=>{
            if(closed)return;
            if(visiting())(book.stamps??=[]).push(dean.key);
            else book.approved=true;
            remember();page(3);
          });
        };
        const finish=route.void?'Join the call':'Take the pass';
        action(index===2?'Appeal':index===3?finish:'Next',next,controls,true).classList.add('six-next');
        if(index!==3)return;
        // Keep the ordinary exit first. Only a deliberate second choice
        // takes a detour, and the same call comes back to the phone.
        const options=(visits[s.route]||[]).filter(key=>!book.stamps?.includes(key));
        if(options.length){
          const links=row();links.classList.add('six-visits');
          for(const key of options){
            action('Visit '+FarmSixDeans.offices[key].short,()=>{
              book.visit=key;remember();office();
            },links).dataset.visit=key;
          }
        }
      }
      page(signed()?3:0);
    }
    function finishYear(){
      const id=s.route;
      if(book.term+1<route.terms.length){
        s.books[id]={term:book.term+1,at:0};
        load(id);arrival();return;
      }
      submit();
    }
    function submit(){
      if(waiting||closed)return;
      const id=s.route;
      waiting=true;book.ready=true;deck.hide();sound?.stop?.();remember();
      function recorded(){
        if(closed||!waiting)return;
        waiting=false;delete book.ready;
        if(!s.tracks.includes(id))s.tracks.push(id);
        other?.stop?.();other=null;
        remember();fx('find');score.cue('victory',true);
        showSleeve(id,false);
      }
      if(real)real(id,recorded,()=>{
        if(closed||!waiting)return;
        remember();idle();leave();
      });else recorded();
    }
    // Revisiting a note only changes the picture and sound. In
    // particular, never load its route, rewrite the checkpoint or copy the
    // local note into the party's saved data.
    function showSleeve(id,revisit){
      const r=routes[id],name=r.short||r.name,record=s.books[id];
      const test=args.rehearsal&&s.listen===id;
      const note=args.outside?.note?.(id)||(test?examples[id]:''),bar=lastBar(id,record);
      const [stop,place,setting,reply]=moments[id];
      const school=r.void?r.school:campuses[r.terms.at(-1).campus].school;
      const year=r.start?r.start+(r.terms?.length||4):'';
      const index=s.tracks.indexOf(id)+1;
      reset('graduation');grid=null;
      heading(name+(year?' · '+year:''),'Line '+index+'   /   '+r.track);
      const degree=r.void&&record?.approved?'Diploma in Nothing':r.void||r.story?r.school:
        r.terms.length===2?'Associate’s degree':'Bachelor’s degree';
      text('h3',degree);
      const words=text('p',note?setting:school+'   ·   '+'Connected.');
      const buttons=row();
      function back(){
        card=null;
        choose(revisit?id:null);
      }
      const exitLabel=FarmSixCollegeGrid.recordedAll(s)?'Answer line nine':'Find the others';
      if(!test)action(revisit?'Back to the board':exitLabel,back,buttons,true);
      card={close:back,draw(d,t){FarmSixCollegeArt.sleeve(d,t,name,r.track,index,note);}};
      if(!note||!bar.length)return;
      let map;
      const replay=action('Visit again',()=>{
        score.cue('silence');heading(place,name+'   /   '+r.track);
        map??=r.void?FarmSixVoidArt.build(id,record):FarmSixCollegeArt.build(r.terms.at(-1).campus,id,year&&year-1);
        const start=clock,beat=id==='brian' ? .48 : .33;
        words.textContent=setting;replay.textContent='Play again';
        let played=0;
        card.draw=(d,t,live)=>{
          const position=(t-start)/beat,tick=Math.floor(position);
          if(live&&played<bar.length&&tick>=played)fx(...bar[played++]);
          if(live&&tick>=bar.length&&words.textContent!==reply)words.textContent=reply;
          FarmSixCollegeArt.playback(d,t,map,stop,id,note,bar.length,position,args.drawHero);
        };
      },buttons,test);
      replay.dataset.playTrack=id;
      if(test){
        action('Write a line',()=>args.real(id,()=>showSleeve(id,true)),buttons);
        action('Other friends',()=>args.root.querySelector('[aria-label="Replay a scene"]').click());
      }
    }
    function advance(){
      book.at++;book.food=0;book.sample='';book.mix=0;
      remember();fx('find');resume();flash(target());
    }
    function meal(wrong=false){
      reset('meal');
      heading(campus.food,route.name+'   ·   '+(s.year||'Undated'));
      if(book.food===2){
        spoken(['Matt','The toast’s on top.']);
        action('Take the order',advance,controls,true);
      }else{
        const toast=book.food===1;
        spoken(toast?'Matt   ·   Anything else?':'Aretha   ·   What can I get you?');
        const items=toast?['Butter on wheat','White toast, plain']:['Four fried chickens and a Coke','Four pieces and a Coke'];
        if(wrong)text('p',toast?'Elwood said plain.':'He said four chickens. Whole ones.');
        items.forEach((label,n)=>action(label,()=>{
          if(n!==book.food){meal(true);return;}
          book.food=n+1;fx('click');remember();meal();
        }));
      }
    }
    function mix(){
      reset('mix');
      const target=task()[2],show=n=>taps.map((_,k)=>n&(1<<k)?'●':'○').join('   ');
      heading(all[goal()].name,'Patch bay');
      text('p','Match the lights. Each switch flips the channels on its label.');
      const lamps=text('h3',show(book.mix)+'   →   '+show(target));
      lamps.setAttribute('aria-label','Current lights, then target');
      const buttons=row();
      taps.forEach((mask,i)=>action(['1 + 2','2 + 3','3 + 4','4'][i],()=>{
        book.mix^=mask;remember();fx('click');
        if(book.mix===target)advance();else mix();
      },buttons));
      action('Unplug',resume);
    }
    function sample(retry=false){
      reset('sample');
      const [,,a,b,pattern]=task(),tape=book.sample||'';
      score.cue('silence');
      const note=n=>n==='1'?a:b;
      const playNote=n=>fx(...soundOf(s.route,a,b,n));
      heading(all[goal()].name,'Try '+(book.takes||1)+'  ·  '+tape.length+'/'+pattern.length);
      text('p',retry?'Missed one. Start from the left.':'Repeat the pattern in order.');
      text('h3',[...pattern].map(note).join('  '));
      const buttons=row();
      for(const n of ['1','2'])action(note(n),()=>{
        if(pattern[tape.length]!==n){
          book.takes=(book.takes||1)+1;book.sample='';fx('step');remember();sample(true);return;
        }
        book.sample=tape+n;
        playNote(n);
        if(book.sample===pattern)advance();else{remember();sample();}
      },buttons);
      // Replay the phrase using the same notes, without spending a take or
      // losing an unfinished answer. Entering a note cuts straight back in.
      const listen=action('Listen',()=>{
        if(preview){preview=null;listen.textContent='Listen';return;}
        const start=clock;
        let previous=-1;
        listen.textContent='Cancel';
        preview=()=>{
          const i=Math.floor((clock-start)/.38);
          if(i>=pattern.length){preview=null;listen.textContent='Listen';return null;}
          if(i!==previous){previous=i;playNote(pattern[i]);}
          return i;
        };
      },buttons);
      action('Stop',resume,buttons);
    }
    function battle(n,patrol=false){
      reset('battle');remember();
      fight(n,()=>{
        if(closed)return;
        active=null;quietUntil=clock+2;
        if(patrol){book.cleared=true;walk.refresh();remember();resume();}
        else advance();
      });
    }
    function trigger(i){
      if(mode!=='walk'||closed)return;
      idle();
      if(i===6){battle(all[i].encounter,true);return;}
      if(i===0){visit();return;}
      if(i!==goal()){flash(all[i].name+'   ·   Try '+target());return;}
      const [,kind,n]=task();
      if(kind==='meal')meal();
      if(kind==='mix')mix();
      if(kind==='sample')sample();
      if(kind==='guard'){
        reset('challenge');remember();heading(all[i].name,schoolYear());
        const reason=({
          jason:'You need a pass before I can give you that key.',
          ramya:'You can’t bring that goose into the lab without a pass.',
          mei:book.term===1?'I can’t release these prints without a signature.':'You’ll need a pass for the tower.',
          jing:'The projection booth is for staff only.',
          kite:'The lab’s closed for the day.',
          susie:'You need permission to take a notebook out of the library.',
          judy:'That desk is reserved for staff. You’ll need a pass.',
          mark:'Visiting hours are over.'
        })[s.route]||'You need a pass for the switchboard.';
        spoken([FarmSixBattle.name(n),reason]);
        action('Challenge',()=>battle(n),controls,true);action('Leave',resume);
      }
    }
    function downtown(dt){
      const [x,y]=walk.position();
      for(const person of walkers){
        person.x+=dt*(person.face==='right'?1:-1)*(person.cart?6:9);
        if(person.x>=person.right)person.face='left';
        if(person.x<=person.left)person.face='right';
        if(person.retreat){
          if(Math.hypot(x-person.retreat[0],y-person.retreat[1])<40)continue;
          person.retreat=null;
        }
        if(clock<quietUntil||Math.hypot(x-person.x,y-person.y)>14)continue;
        reset('change');remember();
        change(person.key,gone=>{
          if(closed)return;
          if(gone){
            s.gone.push(person.key);walkers=walkers.filter(p=>p!==person);
          }else{
            person.retreat=[x,y];
            const left=x>(person.left+person.right)/2;
            person.x=left?person.left:person.right;person.face=left?'right':'left';
          }
          quietUntil=clock+3;remember();resume();
        });
        break;
      }
    }
    function backdrop(d,t){
      if(other)return other.backdrop?.(d,t);
      if(book?.appeal)FarmSixDeans.stage(d,t,currentOffice());
      else walk?.backdrop(d,t);
    }
    function draw(d,t,play){
      if(closed)return;
      const dt=Math.min(.1,Math.max(0,t-clock));clock=t;
      if(band)return band.draw(d,t,play&&!waiting);
      if(grid)return grid.draw(d,t);
      if(other)return other.draw(d,t,play&&!waiting);
      if(card)return card.draw(d,t,play);
      if(mode==='office'){
        backdrop(d,t);
        FarmSixDeans.scene(d,t,currentOffice(),s.route,args.drawHero,signed());
        return;
      }
      if(mode==='map'){walk.overview(d,t,goal());return;}
      if(mode==='meal'){FarmSixCollegeArt.counter(d,t,campus.food,book.food>0,book.food===2);return;}
      if(mode==='mix'||mode==='sample'){
        FarmSixCollegeArt.recorder(d,t,mode,task(),book.mix,book.sample,play?preview?.():null);return;
      }
      const live=play&&mode==='walk';
      walk.draw(d,t,dt,live);
      if(!live||mode!=='walk')return;
      downtown(dt);
      if(mode!=='walk')return;
      if(t-saveAt>1.4){
        const [x,y]=walk.position();
        if(x!==book.xy[0]||y!==book.xy[1])remember();else saveAt=t;
      }
      if(until>t){
        const y=8-(d.canvas.height-216)/2;
        d.save();d.fillStyle='#13273af2';d.fillRect(45,y,262,24);
        d.font='19px "Ancestral Pixel",monospace';d.textAlign='center';d.fillStyle='#fff2cb';
        d.fillText(toast,176,y+17,254);d.restore();
      }
    }
    function tap(x,y){
      if(closed||waiting||band)return;
      if(grid)return grid.tap(x,y);
      if(other)return other.tap?.(x,y);
      if(mode==='walk')walk.tap(x,y);else if(mode==='map')resume();
    }
    const valid=id=>core.includes(id)||guests.includes(id)&&id===s.guest;
    const first=valid(s.route)?s.route:valid(s.lead)?s.lead:'jason';
    if(args.rehearsal&&s.testBoss&&deanRoute(s.testBoss,first)===first){
      if(routes[first].void){
        s.books[first]={...FarmSixVoid.sample(first),term:3,at:0,intro:true,called:true,appeal:true};
      }else{
        const terms=routes[first].terms,match=terms.map(t=>t.campus).lastIndexOf(s.testBoss);
        const index=match<0?terms.length-1:match;
        s.books[first]={term:index,at:terms[index].orders.length+1,intro:true,called:true,appeal:true};
        if(match<0)Object.assign(s.books[first],{approved:true,visit:s.testBoss});
      }
      play(first);
    }else if(args.rehearsal&&s.listen===first&&s.tracks.includes(first)){
      s.books[first]=routes[first].void?FarmSixVoid.sample(first):{};
      showSleeve(first,true);
    }else if(s.board||s.tracks.includes(first)){
      s.board=true;choose();
    }else play(first);
    return {draw,input,up:key=>{if(other)other.up?.(key);else if(keys.delete(key))dir();},idle,tap,stop,
      snapshot(){if(other?.snapshot)other.snapshot();else if(walk&&book&&!s.board)book.xy=walk.position();},
      backdrop};
  }
  function recording(id,reunion){
    const route=routes[id],campus=route.terms?.at(reunion?-1:0).campus;
    return {campus,school:route.school||campuses[campus]?.school,city:campuses[campus]?.city,year:route.start,name:route.short||route.name,
      part:route.track,stop:route.void?3:campus==='elac'?1:2,
      sceneSchool:campuses[campus]?.school||route.school,
      sceneYear:route.start?route.start+(reunion?(route.terms?.length||4)-1:0):null,
      endYear:route.start?route.start+(route.terms?.length||4)-1:null,
      scenePoint:reunion?(moments[id]?.[0]||0):0,
      scenePlace:reunion?moments[id]?.[1]:route.void?'Last stop / Beweis Bar':'Pay phone',
      sceneEstimated:!!FarmPeople.profile(id)?.study?.estimated,
      termCount:route.terms?.length||4,
      undated:!route.start,void:!!route.void};
  }
  return {start,recording,finalNote,sleeves,deans,deanRoute,deanStudents,deanTerms};
})();

