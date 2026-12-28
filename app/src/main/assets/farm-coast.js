/* Four Hours to Breakfast. This loop lives inside a recollection. Its
   odometer, calendar and letters never touch the household clock or inbox. */
'use strict';
window.FarmCoast=(()=>{
  const locations=[
    ['turnout','The blue phone','A turnout above the water. The phone is in a little shelter with its open side facing the rain.'],
    ['grove','An orange stand','The lights come on one at a time in a row of little green sheds.'],
    ['station','The first train','A train goes by with every window lit. There are only three people on it.'],
    ['breakfast','Table by the window','From here I can see the corner of a book. It rises a little when its owner laughs.'],
    ['library','A library after hours','There’s an open book painted on the sign. After closing time it still looks open.'],
    ['laundry','Last wash','The dryer lights make little orbits of color on the road.'],
    ['sky','The ridge','The road flattens out for a few minutes on the spine of a hill. I’ve come to know the stars here.'],
    ['porch','The apartment light','The light over the door is still on. There’s a collection of tiny flying things around it.']
  ].map(([id,title,detail],i)=>({i,id,title,detail}));
  const weekends=['A car in French','One square foot','Two halves of a bowl','An extra key'];
  const songs=[['Auto',''],['Night','lamps'],['Morning','orange'],['Coast','west'],['Quiet','mute']];
  const period=30,distance=310,all=31;
  const times=[4,5,6,7,16,17,18,19];
  const laneWords=['Left','Center','Right'],lanes=['left','center','right'];
  const stops=()=>FarmCoastStops;
  const fromState=()=>FarmLife.get('coast',{trips:[],radio:0,ride:false});
  const save=s=>FarmLife.set('coast',s);
  const readTrip=(s=fromState())=>s.trips[s.albumStop]||s.trips.at(-1);
  const milestone=(key,title)=>FarmLife.event('coast-'+key,title);
  const score=(leg,choice=fromState().radio)=>songs[choice]?.[1]||([1,2,3].includes(leg)?'orange':'lamps');
  const count=mask=>[1,2,4,8,16].reduce((n,k)=>n+Number(!!(mask&k)),0);
  const total=trip=>trip.marks.reduce((n,b)=>n+count(b),0);
  const active=s=>s.practice||s.trips.at(-1);
  const current=()=>active(fromState());
  const title=trip=>'Weekend '+(trip.week+1)+' · '+weekends[trip.week];
  const room=k=>'coast-'+k;
  const visit=k=>FarmGame.visitPlace(room(k));
  const car=()=>['wheel','Back to the car',open];
  const photo=(k,n,alt,extra={})=>({key:k,n,alt,...extra});
  function clock(leg,dist=0){
    const t=times[leg]*60+10+Math.floor(60*dist/distance),h=Math.floor(t/60);
    return (h%12||12)+':'+String(t%60).padStart(2,'0')+(h>=12?' PM':' AM');
  }
  function page(heading,words,links,pic,detail='',tag=''){
    const {action,canvas,panel,motion}=FarmElsewhere.ui,commands={};
    const buttons=links.filter(Boolean).map(([id,label,fn,main])=>{
      commands[id]=()=>fn();
      return action(id,label,main?'green':'');
    }).join('');
    const audio=tag||score(current()?.leg??0);
    const content='<span data-score="'+audio+'" hidden></span>'+
      (pic?canvas(pic.alt||heading,pic.w||180,pic.h||88):'')+
      (words?'<p class="cr-page">'+esc(words)+'</p>':'')+(detail?'<p class="cr-note">'+esc(detail)+'</p>':'')+
      '<div class="cr-actions">'+buttons+'</div>';
    const root=panel(heading,content,commands,'coast');
    if(pic){
      const image=root.querySelector('canvas'),draw=t=>stops().illustrate(image,pic,t);
      draw(0);
      if(pic.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches)motion(root,draw,8);
    }
    return root;
  }

  // Each trip has its own handwriting and its own arrangement of letters.
  // The same code places the markers on resumed trips and in the album.
  const patterns=[
    ['CLLRC','LLRCL','RRCLC','LCCRL','CCLRR','RCLRC','LRCCL','CRRLC'],
    ['LRCLC','CCLLR','LRRLC','CCRLR','RLRCL','LCCLL','CLCRL','RCRLC'],
    ['RRCLR','LCRLR','CLCLR','CCRRL','RCCLL','LLCCR','RCLRC','LCRRL'],
    ['CRLCL','LCLRC','CRCRC','CLLRC','LCRLC','RLRCR','CCRLR','LLRLC']
  ];
  function placeMarkers(trip){
    return Array.from(patterns[trip.week][trip.leg],(v,i)=>({
      at:[42,96,152,207,266][i],lane:v==='L'?-1:v==='R'?1:0,
      hit:!!(trip.mask&(1<<i)),gold:i===3
    }));
  }
  function enter(ride){
    const s=fromState(),week=s.trips.length;
    if(week>=weekends.length||week&&s.trips[week-1].mode!=='home')return open();
    s.ride=ride;
    s.trips.push({week,leg:0,mode:'road',dist:0,lane:0,target:0,mask:0,manual:0,marks:[],steered:[],choices:[],stamps:[],found:[],day:[]});
    save(s);road();
  }
  function turnPage(){
    const s=fromState(),trip=s.trips.at(-1);
    if(!trip||trip.mode!=='parked'||trip.leg>=7||trip.leg===3&&!trip.word)return open();
    delete s.albumStop;
    trip.leg++;trip.mode='road';trip.dist=0;trip.target=trip.lane=trip.mask=trip.manual=0;
    save(s);road();
  }
  function arrive(){
    const s=fromState(),trip=active(s),n=trip.leg;
    if(trip.mode!=='road')return;
    if(s.practice){
      const record=s.trips[trip.week],improvement=count(trip.mask&~record.marks[n]);
      record.marks[n]|=trip.mask;
      record.steered[n]|=trip.manual;
      delete s.practice;save(s);
      return page(locations[n].title,improvement?
        'This time I see something at the side of the road I missed on the first trip. I put it in the envelope with the others.':
        'Exactly as I remembered it. Even the place where I thought the song would change.',
        [['hour','See the envelope',()=>mail(trip.week,n,true)],['again','Another hour',()=>replayMenu(trip.week)],car()],
        photo('scene',n,locations[n].detail,{week:trip.week,motion:true}),count(record.marks[n])+' / 5 letters');
    }
    trip.marks[n]=trip.mask;trip.steered[n]=trip.manual;trip.dist=distance;trip.mode='parked';
    save(s);
    if(trip.mask===all)milestone('mail','Every envelope on a quiet stretch of California highway.');
    if(trip.manual===all)milestone('helm','I steered the little red car through all five letters in an hour.');
    parked();
  }
  function road(){
    const s=fromState(),trip=active(s),leg=trip.leg;
    const {action,canvas,panel}=FarmElsewhere.ui;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const markers=placeMarkers(trip),progress=trip.dist/distance;
    const feel=Math.floor(progress*100);
    const state={leg,dist:trip.dist,turn:0,lane:trip.lane,markers,paused:false};
    const available=()=>root.isConnected&&modal.open;
    const draw=()=>FarmCoastArt.road(image,state);
    const hud='<div class="cr-meter"><time></time><span class="cr-km"></span><b class="cr-caught"></b></div>';
    const nav='<div class="cr-lines">'+lanes.map((id,i)=>action(id,['←  Left','↑  Center','Right  →'][i])).join('')+'</div>'+
      '<div class="cr-actions cr-controls">'+action('pause','Pause')+action('pilot','Ride along')+
      action('station','Radio')+action('stop','Save & stop')+'</div>';
    const body='<section class="cr-hud" data-score="'+score(leg)+'">'+
      '<div class="cr-glass">'+canvas('Three lanes beside the Pacific. The sign shows where the next letter lands.',194,126)+hud+
      '<progress max="100" value="'+feel+'" aria-label="Through this hour"></progress></div>'+
      '<div class="cr-pad"><p class="cr-next" role="status"></p>'+nav+
      '<div class="cr-express">'+action('skip','Continue to the next stop')+'</div></div></section>';
    const actions={
      left:()=>steer(-1),center:()=>steer(0),right:()=>steer(1),station:()=>{s.radio=(s.radio+1)%songs.length;refresh(true);},
      stop:()=>{stopDriving();open();},skip:()=>{
        if(!s.ride)return;
        for(const m of markers)if(m.at>=trip.dist)m.hit=true;
        trip.mask=markers.reduce((mask,m,i)=>m.hit?mask|(1<<i):mask,trip.mask);
        stopDriving();arrive();
      },
      pause:()=>pause(!state.paused),pilot:()=>{s.ride=!s.ride;refresh(true);}
    };
    const root=panel((leg<=3?'To Mei':'Back home')+' · '+(leg+1)+' / 8',body,actions,'coast-road');
    const get=sel=>root.querySelector(sel),button=id=>get('[data-away="'+id+'"]');
    const image=get('canvas'),next=get('.cr-next'),hudTime=get('time'),km=get('.cr-km'),caught=get('.cr-caught');
    const bar=get('progress'),express=get('.cr-express'),tag=get('.cr-hud');
    const abort=new AbortController(),life={signal:abort.signal};
    let frame=0,then=performance.now(),painted=0,saved=0,shown='',stopped=false;
    const watch=new MutationObserver(()=>{if(!available())stopDriving();});
    watch.observe(modal,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
    const persist=()=>{
      trip.dist=state.dist;trip.lane=state.lane;
      // Do not let a detached drive override a newly opened save slot.
      if(current()===trip)save(s);
    };
    function stopDriving(){
      if(stopped)return;
      stopped=true;abort.abort();watch.disconnect();cancelAnimationFrame(frame);persist();
    }
    function pause(on=true){
      state.paused=on;then=performance.now();refresh(true);
      if(on)cancelAnimationFrame(frame);else run();
    }
    function steer(lane){
      trip.target=lane;s.ride=false;
      refresh(true);
    }
    function refresh(immediate=false){
      const m=markers.find(mark=>!mark.hit&&mark.at>state.dist);
      const prompt=state.paused?'Parked · '+locations[leg].title:
        m?(m.gold?'Gold envelope':'Next envelope')+'   ·   '+laneWords[m.lane+1]:
        'Next stop   ·   '+locations[leg].title;
      if(next.textContent!==prompt)next.textContent=prompt;
      const time=clock(leg,state.dist);
      if(time!==shown||immediate){
        shown=time;
        hudTime.textContent=time;
        km.textContent=Math.floor(87*state.dist/distance)+' km';
        caught.textContent=count(trip.mask)+' / '+markers.length;
        bar.value=Math.floor(100*state.dist/distance);
      }
      if(immediate){
        tag.dataset.score=score(leg);
        button('pause').textContent=state.paused?'Resume':'Pause';
        button('pilot').textContent=s.ride?'Take the wheel':'Ride along';
        button('pilot').setAttribute('aria-pressed',String(s.ride));
        button('station').textContent='Radio · '+songs[s.radio][0];
        express.hidden=!s.ride;
        lanes.forEach((name,i)=>button(name).setAttribute('aria-pressed',String(trip.target===i-1)));
        persist();draw();
      }
    }
    function run(){
      if(stopped||state.paused)return;
      frame=requestAnimationFrame(step);
    }
    function step(now){
      if(!available()){stopDriving();return;}
      if(state.paused||stopped)return;
      const dt=Math.min(.125,Math.max(0,(now-then)/1000));
      then=now;
      if(s.ride){
        const upcoming=markers.find(m=>m.at>=state.dist);
        const lane=upcoming?.lane??0;
        if(trip.target!==lane){trip.target=lane;refresh(true);}
      }
      const offset=trip.target-state.lane;
      const motion=Math.sign(offset)*Math.min(Math.abs(offset),dt*3.6);
      state.turn=motion?Math.sign(offset):0;
      state.lane+=motion;
      const last=state.dist;
      state.dist=Math.min(distance,state.dist+distance*dt/period);
      let crossed=false;
      for(let i=0;i<markers.length;i++){
        const m=markers[i];
        // The front of the car meets the postmark at the bottom of the
        // visible road. Test the whole frame interval so no letter is lost
        // on a slow render.
        if(!m.hit&&last<m.at&&state.dist>=m.at){
          if(Math.abs(m.lane-state.lane)<.51){
            m.hit=true;trip.mask|=1<<i;
            if(!s.ride)trip.manual|=1<<i;
          }
          crossed=true;
        }
      }
      if(state.dist>=distance){stopDriving();arrive();return;}
      if(crossed||now-painted>(reduced?190:34)){
        refresh(crossed);
        if(!crossed)draw();
        painted=now;
      }
      if(now-saved>=1200){saved=now;persist();}
      run();
    }
    image.addEventListener('click',e=>{
      const b=image.getBoundingClientRect(),k=(e.clientX-b.left)/b.width;
      steer(k<.365?-1:k>.635?1:0);
    },life);
    window.addEventListener('keydown',e=>{
      if(!available()||e.metaKey||e.ctrlKey||e.altKey)return;
      const key={ArrowLeft:'left',ArrowUp:'center',ArrowDown:'center',ArrowRight:'right',
        a:'left',s:'center',d:'right','1':'left','2':'center','3':'right',p:'pause',r:'station'}[e.key];
      if(!key)return;
      e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)actions[key]();
    },{capture:true,...life});
    window.addEventListener('blur',()=>pause(),life);
    window.addEventListener('pagehide',()=>pause(),life);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();},life);
    refresh(true);run();
  }

  // The stops along this road are inventions. They repeat with variations
  // the way a familiar view changes when you know who lives at the far end.
  const windows=[
    [
      ['It says BONJOUR when I turn the key. Somebody a long time ago got the dashboard into French. I’ve found it easier to learn French than to get it out.',
        'A driver’s manual/has a diagram/of a finger/pressing the one button/this car doesn’t have.'],
      ['The orange man offers to put a second straw into my juice. I look at the empty seat, where the two books are keeping one another company.',
        'I say yes/and he understands/without asking/what anyone would want/with a spare straw.'],
      ['A man in a blue coat is waiting for someone. Every time a door opens he grows about two inches taller. I feel myself doing it too.',
        'Somebody comes down/the train steps/and now he is/exactly/the right height.'],
      ['The car has hardly stopped. Mei is standing up in the booth with her knees on the seat so I can see her through the window.',
        'She looks down/at her watch/with a brilliant smile./Apparently she’s won/a bet with herself.'],
      ['The library has a steel mouth for returning books. I stand there holding hers, feeling how absurd it is that I’ll drive another eight hours on account of a borrowed novel.',
        'I can mail it./I can think/of exceptionally few/things I’d less/like to do.'],
      ['I find a little laundry that sells coffee. Every chair faces a different washing machine. Everyone turns to look when mine stops.',
        'The machine/is empty./I put/a quarter in/for the company.'],
      ['The town is a small orange constellation below the ridge. I try to see which of the lights is still hers.',
        'One window/goes out./Just in case,/I blink/the headlights.'],
      ['My key makes the usual two clicks in the door. I set the books on the table. One of them has a drinking straw in it, exactly where I left off.',
        'The other straw/is tucked/beside it./She has marked/a different page.']
    ],
    [
      ['Last night, on the phone, Mei asked how much room I had in my apartment. I said about a square foot. She said that was probably enough.',
        'I get halfway/down the stairs/before I wonder/what goes/in a square foot.'],
      ['There is a lot of room in the trunk if I take the emergency blanket and all the things I’ve been meaning to return up front with me.',
        'The largest thing/on the seat/is a bag/labelled SMALL/at considerable length.'],
      ['Two people at the station are trying to get a bookcase onto the train. I don’t like where this is going.',
        'One of them/takes a shelf out./They board/just as easily/as two people.'],
      ['Mei has a paper bag under the table. I put my foot against something cool and round. It moves alarmingly easily.',
        '“Please don’t water it,”/she says/into the menu./“I’m telling you now/so you don’t help.”'],
      ['I borrow a field guide to houseplants. Its previous borrower has carefully underlined “neglect.”',
        'I can do this./I take notes/on what not to do/until I catch myself/planning a schedule.'],
      ['I’m sitting in the laundry with a small flowerpot balanced on my knees. Somebody asks how old it is. I tell her I’ve only had it since breakfast.',
        'She regards the plant/for some time./“You’re doing great,”/she says./I thank her.'],
      ['At the first bend a little soil comes out over the edge. I scoop it up with a receipt. On the back she has drawn the place for it.',
        'Two dots/and a rectangle./The window./The table./Someone looking out.'],
      ['The plant fits exactly between the two books. I move the books. In the morning the only thing in my kitchen in direct sunlight is one leaf.',
        'I measure/the shadow/on the wall./It’s just under/a square foot.']
    ],
    [
      ['We had a bad call on Thursday. She was describing her day and I kept saying “I know” until she asked me what she had just said. I pull off at the blue phone.',
        'I find/a loose quarter./I have about/two sentences’ worth/of nerve.'],
      ['The man at the orange stand hands me a paper sack with a little hole where he put his thumb through it. He gets me another. I keep both.',
        'Through the hole/I can see/one orange./It looks exactly/like the sun.'],
      ['I sit on the platform with my coffee for a while, listening to the accidental conversations you have with people’s luggage.',
        'A wheel/squeaks past./For the first time/in a couple of days/I laugh.'],
      ['Mei waves me in. There’s an empty place where the sugar bowl used to be. “I broke it,” she says. “I was rehearsing.”',
        '“Rehearsing what?”/“Telling you/I’m still mad.”/She looks relieved./“That’s it.”'],
      ['The librarian lets me use the good tape. There are two big pieces of a paper sack on the desk. We’ve drawn one half of the day on each.',
        'There is a piece/missing right/through the middle./We leave/that part clear.'],
      ['On the dryer next to me a boy is folding his shirts so carefully I feel embarrassed about the heap in my bag. I take them all back out.',
        'I get/one shirt perfect./For the rest/I have/a witness.'],
      ['The sky is cloudy. I eat an orange in the car and listen to six minutes of a baseball game. I find I want to hear what happened next on Thursday.',
        'At the end/of the inning/I pull over./There’s a phone/in the lobby.'],
      ['Somewhere in the middle of a sentence she yawns. I say I can let her go. “Wait. I haven’t got to the best part yet.”',
        'I sit/in my coat/on the kitchen floor/and get to/the best part.']
    ],
    [
      ['The phone at the turnout is gone. Four shiny bolts and a rectangle on the paint. I can still dial her number with my eyes closed.',
        'On the wall/where it was/there is a little rust/in the shape/of a mouth.'],
      ['The orange man asks if I want a whole crate this time. “You two going to be cooking?” The question catches me off guard.',
        'I buy/a whole crate./It takes both/of us to/get it in.'],
      ['The timetable in the station window shows all the trains I could have taken. I add up the hours I’ve spent on this road. Then I start again and count breakfasts.',
        'It’s quite/a different number./I think/I prefer/the smaller one.'],
      ['There’s a key on a little paper napkin between the cups. The napkin is folded into a pocket, like a shirt.',
        '“I know/you know/where I keep it./But now/I can move it.”'],
      ['I leave the borrowed book in the slot and listen to it slide. Every Sunday I’ve had something of hers that I had to take back.',
        'For a moment/I can’t think/what to put/on the seat/beside me.'],
      ['I stop to put the blanket in the wash. Mei has drawn a map of the laundromat on an envelope. There is an X where I’m sitting.',
        'X is where/you are,/she’s written./In case you/get lost.'],
      ['In the rearview mirror the road is lit up for a second. I recognize this bend. On my first trip I tried to turn into a driveway here.',
        'The mark/on the gate/is still there./I think the gate/remembers me too.'],
      ['My own key makes its usual two clicks. I can hear the new one hanging against it. There’s a little more to the sound of getting home.',
        'I hang up/the ring./The quiet/starts one second/later tonight.']
    ]
  ];
  const pockets=[
    ['A brass quarter','I turn it over between my fingers. On the edge is one tiny flat place where it stuck in the slot.'],
    ['A curl of orange peel','Mei rolls it up and puts it on my finger. For about a minute and a half it fits.'],
    ['A platform ticket','Admit one. The man at the gate puts a hole in the middle of the word ONE.'],
    ['A spoon','The waitress gave us this when I asked how she kept the coffee from making a ring on the table.'],
    ['A paper bookmark','On the back, as if the next borrower were bound to know, somebody has written “Did she come?”'],
    ['A stray blue button','Four holes. No thread. Mei looks at the cuff of my coat and then at me.'],
    ['A map of the night sky','In daylight you can see the dots on the other side. Apparently there are stars under the ground too.'],
    ['A bent key tag','The little ring catches at my sleeve every time I take it out.']
  ];
  function parked(){
    const trip=current(),q=locations[trip.leg],n=q.i,hits=trip.marks[n];
    const sentence=windows[trip.week][n][0],mark=trip.stamps.includes(n),gold=!!(hits&8)||mark;
    const progress=clock(n,distance)+'   ·   '+(mark?'Stamped':count(hits)+' envelopes')+(gold?'   ·   '+pockets[n][0]:'');
    page(q.title,sentence,[
      ['exit',mark?'Visit again':'Take this exit',()=>visit(q.id)],
      ['mail',gold?'Open the gold envelope':'Look through the mail',()=>mail(trip.week,n)],
      n===3&&['meet',trip.word?'Read with Mei':'Breakfast with Mei',()=>stops().breakfast(),!trip.word],
      n===3?trip.word&&['go','Drive home · 4:10 PM',turnPage,true]:
        n===7?['key','Turn the key',end,true]:['go','Hour '+(n+2)+' · '+locations[n+1].title,turnPage,true]
    ],photo('scene',n,q.detail,{week:trip.week,motion:true}),progress);
  }
  function stamp(id){
    const s=fromState(),trip=readTrip(s),q=locations.find(k=>k.id===id);
    if(!trip||!q||trip.marks[q.i]==null||trip.stamps.includes(q.i))return false;
    trip.stamps.push(q.i);save(s);
    milestone('detour-'+id,'A postmark from '+q.title.toLowerCase()+'.');
    if(trip.stamps.length===8)milestone('all','I left the highway in eight different places one weekend. Every letter turned up.');
    return true;
  }
  function mail(week,n,archive=false){
    const s=fromState(),trip=s.trips[week],bits=trip.stamps.includes(n)?all:trip.marks[n],gold=bits&8;
    const scraps=windows[week][n][1].split('/').map((line,i)=>bits&(1<<i)?line:'···').join(' ');
    const note=bits===all?'All five parts of this letter are here.':'At the stop, find the lost letters to fill in the gaps.';
    page(locations[n].title,scraps+(gold?'\n\n'+pockets[n][0]+'   ·   '+pockets[n][1]:''),
      [['exit',archive?'Walk back into the picture':'Take this exit',()=>{
        if(archive){s.albumStop=week;save(s);}
        visit(locations[n].id);
      }],
       archive?['index','Glove box',()=>index(week)]:car()],
      photo('letter',n,'An envelope with '+count(bits)+' scraps, and '+(gold?pockets[n][0]:'an empty pocket')+'.',{bits}),archive?title(trip):note);
  }
  function index(week){
    const s=fromState(),trip=s.trips[week];
    if(!trip)return open();
    page(title(trip),'There’s room in the glove box for exactly one more envelope.',[
      ...trip.marks.map((mask,i)=>['hour-'+i,(i+1)+' · '+locations[i].title+(trip.stamps.includes(i)?' ✓':mask&8?' ✦':''),()=>mail(week,i,true)]),
      week>0&&['earlier','Earlier weekend',()=>index(week-1)],
      week<s.trips.length-1&&['later','Next weekend',()=>index(week+1)],
      trip.word&&['word','Two open books',()=>stops().margin(week,true)],
      stops().tapeReady()&&['tape','A hidden cassette',()=>stops().tape()],
      FarmYears.future()&&trip.word&&['future','Luna at 28',()=>stops().later()],car()
    ],photo('glove',week,'A paper road map, a kitchen key and a little stack of letters.'),
      total(trip)+' / 40 on the road   ·   '+trip.steered.reduce((a,b)=>a+count(b),0)+' by hand\n'+stops().postmarks().size+' / 8 postmarks across all weekends. Open an envelope to revisit a stop.');
  }
  function end(){
    const s=fromState(),trip=s.trips.at(-1);
    if(trip.mode==='parked'&&trip.leg===7){
      trip.mode='home';trip.reader=FarmYears.future()?'Luna':FarmLife.profile?.name||'Reader';
      trip.age=FarmLife.get('age',3);save(s);
      milestone('week-'+trip.week,'Four hours to breakfast and four to get home. '+weekends[trip.week]+'.');
    }
    const last=trip.week===weekends.length-1;
    const future=FarmYears.future()&&trip.age<28;
    const note=trip.place==='booth'?'On my copy of the check the waitress has written “Table for two.”':trip.place==='flat'?
      'The sleeve of my coat smells like the dish soap in her apartment.':'There’s a little sand from the beach between the pages.';
    const endings=[
      'I pick up the phone. “I made it.”\n\n“I know.”\n\n“How do you know?”\n\n“You only say ‘I made it’ when you’re already taking your shoes off.”',
      'Over the next week I learn to leave the plant alone. Every morning I wake up and have a look at it before I put my glasses on.',
      'We start trying an experiment. One thing from the day, every day, that the other person hasn’t seen. For a while mine are mostly about a plant.',
      'A long time from now I’ll find that little paper shirt inside a book. I’ll want, with an intensity that surprises me, to drive for four hours to have breakfast with the person asleep beside me.'
    ];
    page(future?'A pocket made of paper':last?'After the road':'Home · '+clock(7,distance),
      future?'Luna can feel the shape of the old key through two layers of paper. Between the folds is a sentence she recognizes. Her mother still says it when anyone walks in.':endings[trip.week],
      [future&&['turn','Let Luna take a look',()=>stops().later()],
       ['index','Open the glove box',()=>index(trip.week)],['room','Go inside',()=>visit('porch')],
       last?['again','Drive a favorite hour',replayMenu,true]:['next','Next weekend',()=>start(trip.week+1),true]],
      photo(last?'key':'home',trip.week,'A lit kitchen window above a red car.',{motion:true}),
      future?'A journey tucked away by '+trip.reader+'.':note);
  }

  function start(week=0){
    const intros=[
      'There are eight hours between my apartment and my apartment. Halfway round, at a table by the window, I’ll have breakfast with Mei.',
      'Friday again. Beside the door, a bag of things I’ve thought of to tell her since the last trip. None of them seems very important. I take them all.',
      'I sit in the parked car for almost twenty minutes before I turn the key. I’m having trouble finding an opening sentence.',
      'She’s asked me to bring a screwdriver, a clean shirt and the blue book. I could have sworn I gave that back in May.'
    ];
    page('Four Hours to Breakfast',intros[week],[
      ['drive','Take the wheel',()=>enter(false),true],['ride','Ride along',()=>enter(true)],
      week>0&&['album','Earlier weekends',()=>index(week-1)],
      week>0&&['back','Back to the kitchen',end]
    ],photo('dash',week,'A little red car under a streetlight. The dashboard says BONJOUR.',{motion:true}),
      title({week})+'\nTap a lane or use ← ↑ → to collect letters. Each hour lasts 30 seconds. Ride along can take you straight to the next stop. You can always get missed mail at the exit.');
  }
  function open(){
    const s=fromState();
    if(s.albumStop!=null){delete s.albumStop;save(s);}
    const t=current();
    if(!t)return start();
    if(t.mode==='home')return end();
    if(t.mode==='parked')return parked();
    page('The road is waiting',locations[t.leg].detail,[
      ['resume','Take the wheel',()=>{const s=fromState();s.ride=false;save(s);road();},true],
      ['ride','Ride along',()=>{const s=fromState();s.ride=true;save(s);road();}],
      t.marks.length&&['box','Glove box',()=>index(t.week)],
      t.practice&&['quit','Leave this replay',()=>{const s=fromState();delete s.practice;save(s);end();}]
    ],photo('scene',t.leg,locations[t.leg].detail,{week:t.week,motion:true}),
      title(t)+'\nHour '+(t.leg+1)+' / 8   ·   '+clock(t.leg,t.dist)+'   ·   '+Math.floor(t.dist/distance*87)+' km');
  }

  function replayMenu(week=0){
    const s=fromState(),trip=s.trips[week];
    page('An hour to go back to',title(trip),[
      ...locations.map(q=>['leg-'+q.i,q.title+' · '+count(trip.marks[q.i])+'/5',()=>{
        s.practice={week,leg:q.i,mode:'road',dist:0,lane:0,target:0,mask:0,manual:0,marks:[],practice:true};
        s.ride=false;save(s);road();
      }]),
      ['later','Next weekend',()=>replayMenu((week+1)%4)],car()
    ],photo('glove',week,'Four remnants of a long drive.'),
      'Missed letters go into the original envelope when you find them.');
  }
  // Crossing one of the doorways keeps the car and all the pieces of the
  // trip in the album. The weekend can be resumed from the car or garage.
  function has(id){return typeof id==='string'&&id.startsWith('coast-')&&!!window.FarmCoastStops?.has(id.slice(6));}
  FarmLife.register({'coast-drive':open});
  return {has,make:(id,t)=>stops().make(id.slice(6),t),
    locals:(id,t,local)=>stops().locals(id.slice(6),local),
    use:target=>stops().use(target.id,target.coast),meet:person=>stops().meet(person),
    open,page,car,current,get:fromState,readTrip,save,visit,photo,stamp,milestone,turnPage,index,mail,locations,pockets};
})();
