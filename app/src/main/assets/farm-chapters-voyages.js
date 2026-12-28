/* The Wind Ferry. Position, passengers and the second helmsman are all
   reconstructed from a short strip of orders, including on a resumed trip.
   No timers, clock previews, network calls or real messages decide a crossing. */
'use strict';
window.FarmVoyages=(()=>{
  const dirs={
    n:[0,-1,'↑','North'],w:[-1,0,'←','West'],s:[0,1,'↓','South'],e:[1,0,'→','East'],
    '.':[0,0,'·','Drift'],p:[0,0,'↺','Turn page']
  };
  const cell=name=>(name.charCodeAt(0)-65)+9*(Number(name[1])-1);
  const xy=i=>[i%9,Math.floor(i/9)];
  const coord=i=>String.fromCharCode(65+i%9)+(Math.floor(i/9)+1);
  function route(origin,stops,wind,budget,rocks,extra={}){
    // Stops include the last pier. A lowercase letter is a stop in blue ink.
    const sites=stops.split(' ').map(k=>({cell:cell(k.toUpperCase()),blue:k[0]===k[0].toLowerCase()}));
    const stones=s=>s?s.split(' ').map(cell):[];
    const pages=extra.blue!=null;
    return {start:cell(origin),sites,wind,budget,rocks:[stones(rocks),stones(extra.blue)],pages,
      options:pages?'nwse.p':'nwse.',loop:extra.loop||0,other:extra.twin?{
        start:cell(extra.twin[0]),end:cell(extra.twin[1]),wind:extra.twin[2]}:null};
  }
  const charts=[
    route('A4','D3 I2','e',6,'C4 D1 E4 H4'),
    route('A2','D4 G3 I4','e.se',8,'B3 C4 E2 H3'),
    route('B5','C2 F3 H1','n.e.',10,'A2 D4 E1 F5 G2'),
    route('A3','C2 f4 H4','e',8,'C3 D2 F4 F2',{blue:'A3 C3 D4 H2'}),
    route('B4','c2 G3 h1','e.n.',11,'B2 E2 F4 G2 I1',{blue:'A2 E4 F2 G3 H3'}),
    route('I4','g2 D4 a2','w.w.',12,'F4 G2 E2 C4 B3',{blue:'I4 E3 D4 C2 A3'}),
    route('A4','E3 H2','e.',6,'B3 D4 F2',{loop:3}),
    route('A3','E2 I1','e...',8,'C3 D4 G2 H3',{loop:4}),
    route('A5','d3 G1','e.e.',8,'D3 B4 F2',{loop:4,blue:'C4 E4 G1'}),
    route('A4','H2','e',7,'D4 F3 H3',{twin:['I5','B3','w']}),
    route('A1','A2 F4','eese',8,'C1 E3 F2 G4',{twin:['I5','B4','wnww']}),
    route('B5','D3 I5','e.ne',10,'C3 E4 G3 H1',{twin:['H5','C4','wnww']}),
    route('A5','C2 f3 h1','ne..',12,'C4 D2 F3 F5 H2',{blue:'C2 D4 G3 I2'}),
    route('B2','e2 G3','es.e',12,'D4 E4 F1 A2',{blue:'B2 C2 F2 G2',twin:['H2','A5','w.sw']}),
    route('A4','d2 g1 I2','en.e',15,'C4 D2 G1 F4 F2 H3',{blue:'A4 F3 G2 E4 C3',twin:['I4','C2','w.nw']})
  ];
  const origin=chart=>({at:chart.start,other:chart.other?.start,blue:false,n:0,time:0});
  const windAt=(schedule,n)=>schedule[n%schedule.length];
  function step(chart,state,order){
    const turn=order==='p',blue=turn?!state.blue:state.blue;
    if(!chart.options.includes(order))return {fault:'That order isn’t in this tide table.'};
    const [dx,dy]=dirs[order];
    function advance(at,schedule){
      const [x,y]=xy(at),[wx,wy]=dirs[windAt(schedule,state.time)];
      const i=x+dx+(turn?0:wx),j=y+dy+(turn?0:wy);
      if(i<0||i>=9||j<0||j>=5)return {fault:'ran off the chart.'};
      const dest=i+j*9;
      if(chart.rocks[Number(blue)].includes(dest))return {fault:'struck a rock at '+coord(dest)+'.'};
      return {dest};
    }
    const main=advance(state.at,chart.wind);
    if(main.fault)return {fault:'The red boat '+main.fault};
    const twin=chart.other&&advance(state.other,chart.other.wind);
    if(twin?.fault)return {fault:'The green boat '+twin.fault};
    const at=main.dest,other=twin?.dest;
    if(twin&&at===other)return {fault:'Both boats need the same square. Take another tack.'};
    const next=chart.sites[state.n];
    const n=state.n+Number(next?.cell===at&&next.blue===blue);
    const won=n===chart.sites.length&&(!twin||twin.dest===chart.other.end);
    // If the other boat is still travelling, the red one must be brought
    // back to its pier. It keeps the passengers it already picked up.
    return {at,other,blue,n:won?n:Math.min(n,chart.sites.length-1),time:state.time+1,won};
  }
  function sail(chart,orders){
    const history=[origin(chart)];
    const repeat=chart.loop&&orders.length===chart.loop;
    while(history.length<=chart.budget&&orders.length){
      const t=history.length-1;
      if(!repeat&&t===orders.length)break;
      const next=step(chart,history.at(-1),orders[t%orders.length]);
      if(next.fault)return {history,fault:next.fault,at:t+1};
      history.push(next);
      if(next.won)break;
    }
    return {history};
  }
  // Breadth first on an ordinary chart. For a loop, the full recorded
  // prefix matters because its exact strokes will play again.
  function course(chart,prefix=''){
    if(chart.loop){
      const search=strip=>{
        const {history,fault}=sail(chart,strip);
        if(fault)return null;
        if(history.at(-1).won)return strip;
        if(strip.length===chart.loop)return null;
        for(const k of chart.options){
          const found=search(strip+k);
          if(found)return found;
        }
        return null;
      };
      return search(prefix);
    }
    const start=sail(chart,prefix);
    if(start.fault)return null;
    const todo=[[start.history.at(-1),prefix]],seen=new Set();
    for(const [p,path] of todo){
      if(p.won)return path;
      if(path.length===chart.budget)continue;
      const key=[p.time,p.at,p.other,Number(p.blue),p.n].join(',');
      if(seen.has(key))continue;
      seen.add(key);
      for(const k of chart.options){
        const next=step(chart,p,k);
        if(!next.fault)todo.push([next,path+k]);
      }
    }
    return null;
  }
  // End of chart engine

  // A night crossing unwinds the player's *own* first trip, including
  // apparently wasted beats. Reverse each gust as well as the order.
  const inverse={n:'s',s:'n',e:'w',w:'e','.':'.',p:'p'};
  function homebound(chart,out){
    const last=sail(chart,out).history.at(-1);
    const reverseWind=wind=>Array.from({length:last.time},(_,i)=>inverse[windAt(wind,last.time-1-i)]).join('');
    const sites=[...chart.sites.slice(0,-1).reverse(),{cell:chart.start,blue:false}];
    const other=chart.other;
    return {...chart,start:last.at,wind:reverseWind(chart.wind),budget:last.time,loop:0,
      sites:sites.map(site=>({cell:site.cell,blue:site.blue!==last.blue})),
      rocks:last.blue?chart.rocks.slice().reverse():chart.rocks,
      other:other&&{start:other.end,end:other.start,wind:reverseWind(other.wind)}};
  }

  const parts=[
    ['After the last bus','The first three crossings','west'],
    ['Carbon paper','One shore in two inks','else'],
    ['A loop of tape','A short program for a long trip','gear'],
    ['Two boats','One helm, two different winds','road'],
    ['The return address','Before the first page','letter']
  ];
  // The last line of each scene is seen only on the night run.
  const scenes=[
    ['Minimum fare','Debbie drew a little jetty at the last bus stop. A snail is standing at the end with a coin almost exactly the size of his face.',
      'The snail pushes his fare across the counter. It’s a button with two holes. There’s a thread still attached. The other end disappears under the bus.',
      'You follow the thread. It goes all the way to the driver’s cuff. She’s been sitting there with her arm out the window so he could ring if he needed anything.'],
    ['Three words','Sakura has written three words on the ticket. 川 at the first stop. 本 at the second. 月 at the last. The river and the book are easy to spot.',
      'At the last pier you look down and find the moon. On the reverse of the ticket, in very small letters, she added a second moon for the person sitting opposite.',
      'On the way back, a pair of hands leans out of the upstairs window. For a second they’re cupping the moon. Then you hear a pillow being shaken.'],
    ['The hour that isn’t on the clock','The timetable has a short blank between two printed hours. Luna has been posting things through it. Three cups, a toy telephone and, yesterday, most of a sandwich.',
      'On this side of the blank, Mei and Ramya are finishing a conversation. They’ve been here six minutes. That was apparently all they needed.',
      'Luna is sitting under the timetable. She takes the crusts, nods gravely and files them under Wednesday.'],
    ['The sleeve','Grandma takes a photograph out of a paper sleeve. On the back, in one ink, “our kitchen.” In the other, “their kitchen.” Find it on both pages.',
      'She turns the photograph sideways. “Somebody’s always getting married or moving out. It matters when you wrote on the back.”',
      'Under the flap you find two addresses. It would have been a very short ferry ride. The kitchens shared a wall.'],
    ['A hole in a name','The copyist has made a hole in the page by scraping off a name. A child in the market has put a string through the hole and is flying it like a kite.',
      'Two different names show through when the paper crosses the sun. The child ties a second piece of string to the frame and hands it to you.',
      'At night the torn place is the only bit you can read through. The moon is behind the word “again.”'],
    ['Where to put the table','The surveyor needs the kitchen table marked on both charts. Mei remembers it flush against a wall. Ramya remembers being able to walk all the way round.',
      'You find a short arc scratched into the floor. Somebody dragged the table out and put it back. Someone else kept making room for another chair.',
      'Under the table are five pencil dots where four legs used to be. You can tell which one was made by a child. It has eyelashes.'],
    ['Splice','Mark hands you a loop of tape and a pencil to wind it with. “Three noises. Six beats. Somewhere in there’s a song.”',
      'On the second pass the same notes go somewhere different. The air changed underneath them. Mark immediately wants to play it again.',
      'In reverse you can hear the piano bench squeak just before the first note. Somebody sits down and the room fills up.'],
    ['Listen to the kitchen','One keeps asking Zero what happens when you stop speaking into a recorder. The ferry makes a little four-beat loop to find out.',
      'There’s a spoon against a sink. A page turning. Footsteps. Someone on the tape asks whether it’s recording. No one in the kitchen speaks for a while.',
      'One writes a program that does nothing for a whole measure. Zero copies it, very carefully, into /home.'],
    ['The eighth beat','There’s one bad splice in the tape. Every fourth beat the paper flips over. Ramya has a pencil behind each ear and is enjoying this more than she lets on.',
      'The two sides meet. On the last beat there’s a little intake of breath from the next reel. Now you have to choose where the song ends.',
      'With the tape running backward, a laugh starts as an exhalation and ends in a question. Mark asks you to keep that too.'],
    ['Two umbrellas','Mei is coming from one end of the harbor. Ramya is coming from the other. Each has brought the other an umbrella. Neither has remembered a coat.',
      'They put up both umbrellas, stand side by side and cross the last six feet together in the rain.',
      'On the way back the rain starts again. There is a dry line between the drops just wide enough for a hand.'],
    ['The door next door','An apartment light has been on across the water all night. You and the other pilot are trying to get a single extension cord to reach both desks.',
      'At the end of the cord is a small lamp. The person at the other desk switches it on and waits. You switch yours off and on. That’s the entire conversation.',
      'There’s a coffee ring on one desk and the other half of it on the other desk. Somebody moved the furniture a long time ago.'],
    ['A meeting that could have been a ferry','A call on the red boat is running late. Across the water a child has decided that today is the day to try the high slide. Both boats have the same captain.',
      'At the bottom of the slide she says, “Again.” Nobody was here for her first trip down. Everybody is here for her second.',
      'On what may be the forty-third trip, she stops at the top, waves, and waits for you to wave back.'],
    ['A thing with pockets','A blue coat has turned up in the ferry office. Left pocket in one edition, right pocket in the other. Each has a different return address.',
      'In the lining there’s a folded drawing of a boat with everybody it ever carried, drawn one on top of the next. The paper is wearing out where the hands meet.',
      'The left pocket has a hole. The right has, besides the address, every small thing that’s ever gone missing from the left.'],
    ['Under the landing','The landing used to be a staircase. A girl has come to see the spot where she remembers sitting with her father. The photograph shows the two of them sitting on thin air.',
      'You turn the page slowly. The stairs come through the water. She sits on the little step, now just high enough to rest her heels on.',
      'There is a date scratched under the step and a little drawing of the day the stairs were going to be built. They were sitting on a plan.'],
    ['The first pilot','The other boat knows every mistake you’re about to make. Across the water you can see somebody leaning over the tiller, trying to remember which way the wind went.',
      'The two boats draw level. The pilot on the other boat is you, on your first day. There’s the expression you used to make when you were deciding whether to try something.',
      'You put a hand on the tiller. For one stroke there are two hands exactly the same size. Then there is just yours, a little older.']
  ];
  const choices={
    2:['Where should the blank hour go?',[
      ['Before breakfast','Luna slides it in before anybody has to get up. Somebody gets to go on sleeping.'],
      ['After supper','She pencils it in after the plates have been cleared. “This part is for sitting.”']]],
    5:['What do you draw on the chart?',[
      ['The scratch','A crescent in the floor. Grandma puts your map in the sleeve with the photograph.'],
      ['The empty chair','A little chair out past the edge of the room. The next guest brings it back in.']]],
    8:['Where do you cut the tape?',[
      ['Leave the breath in','A little breath at the end of the loop. Listening to it feels like somebody’s about to say your name.'],
      ['Leave a beat of silence','Mark keeps holding up a finger in the gap, exactly where another person could come in.']]],
    11:['The call comes back.',[
      ['Let her answer','She explains the slide to a whole office of people, then hands it to Ramya for the difficult questions.'],
      ['Turn the phone over','The next person down the slide is considerably bigger. There are wood chips in your pockets for a week.']]],
    14:['What do you pass across?',[
      ['The key','The first pilot catches it. You both reach for the same pocket to make sure it’s there.'],
      ['The button','He looks through both little holes, one at a time, to make sure you’re real.']]]
  };
  function echo(c,l,index){
    const picks=l.choices;
    switch(index){
      case 1:return c.found('book-two-cups')?'Two cups are waiting by the landing.':'';
      case 2:return c.found('coffee')?'There’s an old coffee stain exactly the shape of the blank.':'';
      case 3:return c.found('two-photos')?'You know that trick of standing very still and waiting for the room to change around you.':'';
      case 4:return c.s.well?'Someone has written “'+c.s.well+'” alongside the hole.':'';
      case 5:return c.found('whyFour')?'You’ve seen what a fifth chair does to a conversation.':'';
      case 6:return c.found('mark-record')?'Mark has pasted your old record label onto the reel.':'';
      case 7:return picks[2]===0?'The recording starts in the hour before breakfast. Someone is still asleep upstairs.':'The tape was made in the little hour after supper. Listen for a chair sliding out.';
      case 8:return c.found('mark-tape')?'The tape still smells faintly of the old piano.':'';
      case 9:return c.found('reunion')?'From the pier you can hear a very small person shouting “WAMYA!”':'';
      case 10:return picks[5]===0?'The scratch in the surveyor’s chart points straight at the light.':'The chair from the surveyor’s chart is under the other desk.';
      case 12:return c.found('light')?'Even now there’s a square of sunlight in the pocket.':'';
      case 13:return c.s.op?'The staircase is labeled “'+c.s.op+'”.':'';
      case 14:return picks[8]===0?'Just before the crossing, you hear that little breath again.':'There’s the empty beat. Everything is waiting for you to come in.';
      default:return '';
    }
  }

  const islands=[[25,64],[47,29],[86,54],[124,24],[150,65]];
  const glyphs=strip=>Array.from(strip,k=>dirs[k][2]).join(' ');
  const cap=n=>'Crossing '+(n+1);
  function picture(c,label,prose,scene,alt,o={}){
    const {l,s}=c,index=l.index||0,part=Math.floor(index/3);
    c.scene(label,prose,'fold',{place:'voyage',scene,alt,index,vessel:s.vessel,part,picks:l.choices,
      night:l.night,older:FarmYears.future(),...o});
    const score=(o.night??l.night)?'night':scene==='port'?'ink':parts[o.part??part][2];
    c.add('<span data-score="'+score+'" hidden></span>');
  }
  const stub=(i,night)=>(night?'night':'out')+i;
  function launch(c,i,night=false){
    const {l,turn}=c;
    l.index=i;l.part=Math.floor(i/3);l.orders=l.held[stub(i,night)]||'';l.night=night;l.guide=false;
    turn(2);
  }
  function steer(c,moves,take){
    c.grid(c,moves.map(([k,next])=>['go-'+k,dirs[k][2],()=>take(k,next),null,dirs[k][3]]),moves.length,'vf-controls');
    c.tapArt(c,(x,y)=>{
      const i=Math.round((x-16)/18),j=Math.round((y-24)/17);
      if(i<0||i>8||j<0||j>4)return;
      const move=moves.find(([k,p])=>k!=='p'&&!p.fault&&p.at===i+9*j);
      return move&&'go-'+move[0];
    },true);
  }
  function forecast(wind,time,kind,pier){
    const signs=Array.from({length:4},(_,j)=>dirs[windAt(wind,time+j)]);
    return '<div class="vf-forecast vf-'+kind+'"><b>'+kind+' · '+coord(pier)+'</b>'+
      signs.map(([,,symbol,title])=>'<span aria-label="'+(symbol==='·'?'Calm':title)+'">'+symbol+'</span>').join('')+'</div>';
  }
  function play(c,q){
    const {l,action:a,turn,say,grid}=c;
    const {history,fault,at}=sail(q,l.orders),pos=history.at(-1),other=q.other;
    const locked=!!(pos.won||fault||pos.time>=q.budget||(q.loop&&l.orders.length===q.loop));
    const moves=locked?[]:Array.from(q.options,k=>[k,step(q,pos,k)]);
    const current=pos.blue?'Blue':'Amber';
    const label=l.night?'Back by night · '+(l.index+1):cap(l.index);
    const stops=q.sites.map((site,i)=>coord(site.cell)+(q.pages?(site.blue?' blue':' amber'):'')+(i<pos.n?' ✓':''));
    const target=stops.join(' → ')+(other?'   ·   Green '+coord(other.end):'');
    const red='Red boat at '+coord(pos.at),green=other?' Green boat at '+coord(pos.other)+'.':'';
    const alt=red+'.'+green+' Rocks at '+q.rocks[Number(pos.blue)].map(coord).join(', ')+'. Stops '+target;
    picture(c,label,'','sail',alt,{q,history,moves,locked});
    c.add('<div class="vf-weather"><b>'+(q.pages?current+' · ':'')+pos.time+' / '+q.budget+'</b><span>'+
      (pos.won?'At the pier':fault?'Tape snag':locked?'End of the strip':'Wind now')+'</span></div>');
    if(!locked)c.add(forecast(q.wind,pos.time,'Red',pos.at)+(other?forecast(other.wind,pos.time,'Green',pos.other):''));
    c.add('<p class="vf-route">'+esc(target)+'</p>');
    if(q.loop)c.add('<div class="vf-tape">Loop × 2   <b>'+esc(glyphs(l.orders).padEnd(2*q.loop-1,'_'))+'</b></div>');
    if(pos.won){
      c.note('The whole crossing in '+pos.time+' beat'+(pos.time===1?'':'s')+'. '+glyphs(l.orders));
      a('dock','Tie up at the pier',()=>{
        const saved=l.night?l.returns:l.out;
        saved[l.index]??=l.orders;
        delete l.held[stub(l.index,l.night)];
        if(l.night&&l.returns.filter(Boolean).length===charts.length){
          FarmLife.event('ferry-night','The ferry ran home from all fifteen crossings after dark.');
        }
        turn(4);
      },true);
      a('retrace','Watch the crossing again',()=>{});
      return;
    }
    if(!locked){
      function take(k,next){
        if(next.fault)return say(next.fault+' Try a different stroke.');
        l.orders+=k;l.guide=false;
      }
      steer(c,moves,take);
    }else if(fault)c.note('Beat '+at+' · '+fault+' Edit the strip and try again.');
    else c.note(other?'Both boats must reach their own flags on the same beat.':'The tide ran out. Undo as many strokes as you like.');
    grid(c,[['undo','Undo',()=>{l.orders=l.orders.slice(0,-1);l.guide=false;}],
      ['restart','Restart',()=>{l.orders='';l.guide=false;}],
      ['hint','Ask pilot',()=>{
        let prefix=l.orders,advice=course(q,prefix);
        while(advice==null&&prefix.length){prefix=prefix.slice(0,-1);advice=course(q,prefix);}
        if(advice==null)return say('No route left on this chart. Try the chart room.');
        const k=advice[prefix.length],undo=l.orders.length-prefix.length;
        say((undo?'Undo '+undo+' first. ':'')+'Try '+dirs[k][3]+'. '+(k==='p'?'The page turns. The boats stay put.':
          k==='.'?'Let the wind have this beat.':'The red boat should reach '+coord(sail(q,prefix+k).history[prefix.length+1].at)+'.'));
        l.guide=true;
      }]],3,'vf-tools');
    if(l.guide)a('assist','Let the pilot take one turn',()=>{
      const advice=course(q,l.orders);
      if(advice==null)l.orders=l.orders.slice(0,-1);
      else l.orders=advice.slice(0,l.orders.length+1);
      l.guide=false;
    });
    c.hint('Stop on each number in order, then the flag. Your stroke and the bright wind arrow both count. A dot means calm. Drift takes only the wind. Only the square you land on counts. Tap a pale landing dot or use the arrows.'+
      (q.pages?' Turn page spends one beat at anchor. Rocks and stops change color. Reach each stop on its own page.':'')+
      (q.loop?' Your strip plays twice. Undo edits the original strip.':'')+
      (other?' Both boats take your stroke. Each has its own wind. Green needs only its flag. The two boats can’t land on top of one another.':''));
  }

  function chartRoom(c){
    const {l,action:a,grid,tapArt,turn}=c,n=l.out.length,part=l.part||0,back=l.returns.filter(Boolean).length;
    const active=Math.min(4,Math.floor(n/3));
    picture(c,'The Wind Ferry','', 'port','Five ports marked on the page. '+n+' crossings complete and '+back+' return trips.',{islands,active,selected:part,n,back});
    const select=i=>{
      if(i>active)return c.say('Follow the little lights. The next stop is '+scenes[n][0]+'.');
      l.part=i;
    };
    grid(c,parts.map(([name],i)=>['port-'+i,String(i+1),()=>select(i),i===part,i>active?'···':i*3+3<=n?'✓':i===active?'Here':'']),5,'vf-ports');
    tapArt(c,(x,y)=>{
      const i=islands.findIndex(([u,v])=>Math.hypot(u-x,v-y)<21);
      if(i>=0)return 'port-'+i;
    });
    c.note(parts[part][0]+'   ·   '+parts[part][1]);
    for(let i=part*3;i<part*3+3&&i<=n;i++){
      const label=(l.out[i]?'✓ ':'')+(i+1)+'   '+scenes[i][0]+(l.held[stub(i,false)]?' · Resume':'');
      c.add('<div class="vf-list"><button '+c.bind('trip-'+i,()=>launch(c,i))+(i===n?' class="bk-main"':'')+'>'+esc(label)+'</button>'+
        (l.out[i]?'<button '+c.bind('night-'+i,()=>launch(c,i,true))+' aria-label="Return from '+escAttr(scenes[i][0])+' at night">'+(l.returns[i]?'✓ ':'')+'☾ '+(l.held[stub(i,true)]?'Resume':'Back')+'</button>':'')+'</div>');
    }
    if(n===charts.length)a('ledger','The captain’s log',()=>turn(6),true);
    else if(part!==active)a('resume','Next crossing',()=>launch(c,n),true);
    if(back===charts.length)a('watch','The midnight watch',()=>turn(7));
    a('post','Bottle Post · Draw a chart',()=>c.go('bottle-post'));
    c.hint('Tap a port above. Each trip opens another. A moon marks the homeward trip. The homeward winds unravel the exact crossing you made the first time, one beat at a time. There’s an extra story after each one.');
  }

  function arrive(c){
    const {l,action:a,turn}=c,i=l.index,[title,,land,back]=scenes[i];
    picture(c,title,l.night?back:land,'landing','The ferry’s passengers on shore after crossing '+(i+1)+'.');
    if(!l.night&&choices[i]&&l.choices[i]==null){
      const [ask,answers]=choices[i];
      c.note(ask);
      answers.forEach(([label],j)=>a('choose-'+j,label,()=>{
        l.choices[i]=j;
        FarmLife.event('ferry-part-'+i,answers[j][1]);
        turn(5);
      }));
      return;
    }
    if(!l.night&&choices[i])c.note(choices[i][1][l.choices[i]][1]);
    if(l.night){
      if(l.returns.filter(Boolean).length===charts.length)a('watch','The midnight watch',()=>turn(7),true);
      else if(i>0&&l.out[i-1])a('upstream','Continue upriver',()=>launch(c,i-1,true),true);
    }else{
      if(i+1<charts.length)a('next','Next · '+scenes[i+1][0],()=>launch(c,i+1),true);
      else a('ledger','The captain’s log',()=>turn(6),true);
      a('back','Sail home after dark',()=>launch(c,i,true));
    }
    a('ports','Chart room',()=>turn(1));
  }

  function read(c){
    const {s,l,action:a,turn}=c;
    l.out??=[];l.returns??=[];l.choices??={};l.held??={};
    const i=l.index||0,route=charts[i];
    if(!l.stage){
      picture(c,'After the last bus','A thin trail of silver crosses the inside cover of the book. At the end of it, a snail with a suitcase is studying the ferry schedule.',
        'arrival','A passenger, a suitcase, a pier and a little boat beneath a fat yellow moon.');
      c.note('The line stopped running years ago. The passengers keep coming.');
      c.input('vessel','Name your ferry',28,'sign');
      a('sign','Take the evening shift',()=>{
        s.vessel=s.vessel?.trim()||'The Little Elsewhere';
        l.captain=FarmYears.future()?'Luna':c.name;
        launch(c,0);
      },true);
      return;
    }
    if(l.stage===1)return chartRoom(c);
    if(l.stage===2){
      picture(c,scenes[i][0],l.night?'Run your old crossing backward by lamplight. Every gust is the opposite of one you met before. Your old landing is now the point of departure.':scenes[i][1],
        'arrival','A page of the captain’s picture log for '+scenes[i][0]+'.');
      const memo=!l.night&&echo(c,l,i);
      if(memo)c.note(memo);
      if(l.night)c.note('Outward   '+glyphs(l.out[i])+(route.loop?'   × 2':''));
      else c.note([
        'Touch the numbered stops, then the flag. Each stroke moves you one square, plus the wind.',
        'The wind changes. The bright arrow is this beat. A dot is calm water.',
        'Drift lets the wind take you along without a stroke.',
        'Two pages share one sea. Turn page to change ink. The boat stays put for one beat. Reach each stop in its own ink.',
        'You can turn the page at a stop. Watch for rocks in the other ink.',
        'The wind blows from the other side. A page turn is a fine way to let a gust pass.',
        'Record three strokes. Your strip will play twice. The current keeps its own time.',
        'Record four strokes. The winds repeat exactly on the second pass.',
        'Turn page counts as a stroke in the recording. Whatever you do on the first pass happens on the other side too.',
        'One helm, two boats. Both take the same stroke in different winds. Bring both to their flags on the same beat.',
        'Only red picks up passengers. Green needs only its own flag.',
        'A stroke against the wind will keep one boat still if you need to wait for the other.',
        'One boat again. The coat’s pockets open on different pages.',
        'Both pilots turn the page together. Bring both boats to their flags in the last stop’s ink.',
        'Find both passengers, then get both boats to the other side. There’s a pilot on duty if you get lost.'
      ][i]);
      a('sail',l.orders?'Resume crossing':'Cast off',()=>turn(3),true);
      a('ports','Chart room',()=>turn(1));
      return;
    }
    if(l.stage===3){
      play(c,l.night?homebound(route,l.out[i]):route);
      a('leave','Return to chart room',()=>{l.held[stub(i,l.night)]=l.orders;turn(1);});
      return;
    }
    if(l.stage===4||l.stage===5)return arrive(c);
    if(l.stage===6){
      const future=FarmYears.future();
      picture(c,'The captain’s log',future&&l.captain!=='Luna'?'Luna finds the name '+l.captain+' on the flyleaf. Under it, in the shaky handwriting of somebody very young, an application for the job.':
        'At the bottom of the last timetable someone’s written, “What did you do for a living?”\n\n“I went back.”',
        'book','An open book with a mother-of-pearl compass and fifteen stamps.',{count:l.out.length});
      c.note('Aboard '+s.vessel+'   ·   '+l.out.length+' passages   ·   '+l.returns.filter(Boolean).length+' by night');
      if(!l.note){
        c.input('captainDraft','Leave the next pilot a line',140,'write');
        a('write','Close the log',()=>{
          l.note=s.captainDraft?.trim()||'There’s room. Come aboard.';
          l.by=future?'Luna':c.name;
          FarmLife.event('ferry-log','A message for the next pilot of '+s.vessel+'.');
        },true);
      }else{
        c.note(l.by+'   “'+l.note+'”');
        if(future&&l.by!=='Luna'&&!l.signed)a('apply','Take over the evening run',()=>{
          l.signed=true;FarmLife.event('ferry-luna','Luna added her name under '+l.by+'’s in the ferry log.');
        });
        if(l.signed)c.note('Second pilot   ·   Luna\nIn the margin   “Lesson one. The snail is always early.”');
        a('launch','The last crossing, backwards',()=>launch(c,14,true));
      }
      if(l.returns.filter(Boolean).length===charts.length)a('watch','The midnight watch',()=>turn(7));
    }else if(l.stage===7){
      picture(c,'The midnight watch','The snail gives you the other end of the thread. The driver no longer needs it. She’s walking down the pier with a suitcase of her own.',
        'landing','Both ends of the string in the same hand. The driver has stepped out of the bus.',{index:0,night:true,final:true});
      c.note('“Sorry,” she says. “I’ve taken people to this spot my whole life. I’ve never been out on the water.”');
      a('escort','Give her the tiller',()=>turn(8),true);
    }else{
      picture(c,'A first trip','You see the little piece of land she always turned around at, lit up from the wrong side. She’s crying a bit, which she says is the wind. It probably is.',
        'first','A wake under a sky full of stars. The bus driver steers for the first time.',{night:true});
      c.note('The fare she leaves on the bench is a button. It matches the one from the first night.');
      a('ledger','The captain’s log',()=>turn(6));
    }
    a('ports','Chart room',()=>turn(1));
  }
  return {read};
})();
