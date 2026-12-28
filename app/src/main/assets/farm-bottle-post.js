/* Bottle Post, a second ferry line. All charts, pilot preferences and
   letters stay in the reader's current story save. The pilots use local
   route tables and the strokes they were shown, with no network calls. */
'use strict';
window.FarmBottlePost=(()=>{
  const P=FarmBottlePilots,I=FarmBottleIslands,{islands,pilots}=I;
  const intro=0,home=1,atlas=2,visit=3,sea=4,arrival=5,shelf=6,crew=7,desk=8,
    weather=9,charts=10,mentor=11,returning=12,paper=13,invoice=14,instructions=15,
    night=16,after=17,request=18,whichTool=19,tiles=20,replay=21;
  const record=()=>FarmLife.get('books',{}).fold?.paths?.post||{};
  const reach=()=>window.FarmReach?.ferry?.()||{};
  const names=l=>Object.keys(l.receipts||{}).filter(k=>Number(k)<12);
  const shells=l=>names(l).filter(k=>l.receipts[k].shell);
  function summary(){
    const l=record();
    return {islands:names(l).length,cargo:l.cargo||0,taught:!!l.lesson,returned:!!l.returned,
      latest:l.lesson?.name||l.books?.at(-1)?.name||'',pupil:'Moss'};
  }
  const reader=c=>FarmYears.future()?'Luna':c.name;
  const event=(key,title)=>FarmLife.event('bottle-'+key,title);
  const moves=Array.from({length:6},(_,i)=>i);
  const painter=(c,heading,body,view,alt,opts={},track='west')=>{
    const {l}=c;
    const picture={place:'bottle',view,alt,count:names(l).length,found:shells(l).length,
      year:FarmYears.age(),wheel:reach().wheel,lights:reach().lights,...opts};
    c.scene(heading,body,'fold',picture);
    c.add('<span data-score="'+track+'" hidden></span>');
    return picture;
  };
  const go=(c,key,label,page,primary=false)=>c.action(key,label,()=>c.turn(page),primary);
  const harbour=c=>go(c,'port','Post office',home);
  const school=c=>go(c,'workshop','Chart workshop',desk);
  const badge=(c,copy,theme='')=>c.add('<div class="bp-note '+theme+'">'+esc(copy)+'</div>');
  const chosen=l=>l.sails[l.route];
  const unlocked=(l,i)=>i===12?shells(l).length===12:names(l).length>=[0,2,5,8][Math.floor(i/3)];
  const next=l=>islands.find(o=>unlocked(l,o.i)&&!l.receipts[o.i]);
  const winds=w=>[...w].map(k=>P.icons[P.dirs.indexOf(k)]).join(' ');
  const noun=(n,word)=>n+' '+word+(n===1?'':'s');
  const profile=l=>pilots.find(p=>p.id===l.pilot)||pilots[0];
  const chartsOpen=l=>Object.keys(l.sails).length;
  function sign(c,q){
    const start=(b)=>P.name(q.start[b])+' → '+P.letters(q.stops[b])+(q.stops[b].length?' → ':'')+
      P.name(q.lamp)+' → '+P.name(q.flags[b]);
    c.add('<div class="bp-sheet">'+[0,1].map(b=>'<div><b>'+P.boat[b]+'</b><span>'+start(b)+'</span><i>'+winds(q.wind[b])+'</i></div>').join('')+'</div>');
  }
  function pilotButton(c,where){
    c.action('pilots','Pilot · '+profile(c.l).name,()=>{c.l.backCrew=where;c.turn(crew);});
  }
  function booklet(c,from){
    c.action('guide','How to sail',()=>{c.l.beforeGuide=from;c.turn(instructions);});
  }
  function instructionsPage(c){
    const q=I.chart(0),back=c.l.beforeGuide??home;
    painter(c,'Two pilots, one lamp','Each pilot visits their own numbered piers in order. Meet at the golden lamp to exchange mail. The first boat there waits. Then bring both boats to their matching flags.',
      'chart','Red and green boats head toward the lamp at E3.',{q,state:P.initial(q),active:0});
    c.note('Tap a pale dot, an arrow or the arrow keys. Your stroke and this beat’s wind add together. Only your landing square matters. Drift takes the wind. Moor stays put.');
    c.note('Your partner chooses a stroke when you choose yours. Swap helms at any time. Signal lets you tell the partner which stroke to take next.');
    c.note('Gray rocks never open. On the striped bars you can land only on even beats. A shell is optional. Either boat can collect it before reaching the lamp.');
    c.note('One beat lets your pilot choose for both boats. Ride along sails the rest of the trip. You can take back a stroke or go back to the last place where a delivery was still possible.');
    go(c,'return','Back to the boats',back,true);
  }
  function postOffice(c){
    const {l,s,turn,action:a}=c,started=l.started,n=names(l).length,ready=reach(),m=next(l);
    if(!started){
      painter(c,'The Bottle Post','A school ferry is tied up beside the old night boat. The girl on the jetty has a half-size ruler and a very large bag of letters.\n\n“Can you steer? Good. Can you be in two places at once?”',
        'wharf','Two boats painted red and green. Nellie is working at the ferry landing.',{},'bottles');
      c.note('You take one boat. A second pilot steers the other. Meet at the lamp, exchange mail and find the islands omitted from the timetable.');
      a('start','Take the red boat',()=>{l.started=true;l.index=0;turn(visit);},true);
      a('desk','Ask about the ruler',()=>{l.started=true;turn(desk);});
      booklet(c,intro);
      return;
    }
    const nextJob=l.lesson&&FarmYears.future()&&!l.returned;
    const taste=n===12?'The lamp keeper is off duty. There’s a small crowd waiting on the steps for their first turn.':
      ready.taught?'Nellie has brought the ruler from the wharf. Moss has drawn a smaller ruler on the back of it.':
      s.vessel?'Nellie has painted “'+s.vessel+'” in tiny letters on the side of her launch. So nobody mistakes it for a big boat.':
      'The first launch is in. There’s a little seawater in the mailbag, and one very dry sock.';
    painter(c,'The Bottle Post',nextJob?'When Luna opens the desk, something slides out from behind the drawer. A chart in two different hands.':taste,
      'wharf','A busy pier with a school ferry, two pilot boats and a mail shed.',{},'bottles');
    badge(c,n+' / 12 islands   ·   '+noun(shells(l).length,'shell')+'   ·   '+noun(l.cargo,'letter'));
    if(chartsOpen(l))a('resume','Resume · '+(chosen(l)||Object.values(l.sails)[0]).name,()=>{
      if(!chosen(l))l.route=Object.keys(l.sails)[0];turn(sea);
    },true);
    if(nextJob)go(c,'student','A chart in two hands',returning,true);
    c.grid(c,[
      ['map','Island chart',()=>turn(atlas),false,m?m.name:'Sail again'],
      ['workshop','Draw a crossing',()=>turn(desk),false,l.lesson?'Moss’s school':'Nellie’s ruler'],
      ['cargo','Uncharted mail',()=>turn(request),false,'New routes'],
      ['album','The letter book',()=>turn(shelf),false,noun(Object.keys(l.receipts).length,'page')]
    ],2,'bp-main');
    pilotButton(c,home);booklet(c,home);
    if(n===12)go(c,'night','Take the lamp watch',night);
    if(window.FarmReach)a('reach','Nellie’s ferry works',()=>c.go('reach-dock'));
    if(s.paths.sea?.out?.length)a('ferry','Night ferry',()=>c.goLeaf('sea'));
    else a('ferry','The first ferry',()=>c.goLeaf('math'));
  }
  const atolls=[[23,35],[45,16],[66,35],[114,17],[150,23],[143,48],[143,80],[111,87],[107,64],[60,81],[27,85],[36,58],[87,50]];
  function archipelago(c){
    const {l,action:a,turn}=c,n=names(l).length,hidden=unlocked(l,12);
    const available=islands.filter(({i})=>unlocked(l,i));
    painter(c,'The island chart','', 'islands','Four groups of three islands. A lighthouse in the middle.',{
      atolls,available:available.length,receipts:l.receipts,hidden
    },'bottles');
    const reveal=n<2?2:n<5?5:n<8?8:12;
    badge(c,n===12?(hidden?'There is a sound under the lamp.':'Find all 12 shells. Pip will help.'):'Another stretch of water at '+reveal+' islands.   ·   '+n+' reached');
    c.grid(c,available.map(({name,i})=>['island-'+i,(i+1)+' · '+name,()=>{l.index=i;turn(visit);},
      !!l.receipts[i],l.sails['island'+i]?'At sea':l.receipts[i]?.shell?'✦ Shell':l.receipts[i]?'Delivered':'Unvisited']),2,'bp-list');
    c.tapArt(c,(x,y)=>{
      const i=atolls.findIndex(([u,v])=>Math.hypot(u-x,v-y)<13);
      if(i>=0&&unlocked(l,i))return 'island-'+i;
    });
    pilotButton(c,atlas);harbour(c);
  }
  function enter(c,id,q,name,kind,opts={}){
    const {l,turn}=c;
    if(!l.sails[id])l.sails[id]={name,q,kind,strip:'',active:0,over:null,...opts};
    l.route=id;turn(sea);
  }
  function visitIsland(c){
    const {l,turn,action:a}=c,i=l.index,island=islands[i],id='island'+i,record=l.receipts[i];
    const q=l.sails[id]?.q||I.chart(i);
    painter(c,island.name,record?island.returning:island.story,'land',island.person+' at '+island.name+'.',{i,done:!!record},I.radios[i]);
    const from=l.prev;
    if(from!=null&&from!==i&&l.receipts[from]?.choice!=null)c.note(I.follows[from][l.receipts[from].choice]);
    if(i===8&&c.s.bell)c.note('There’s a label on the bell. “'+c.s.bell+'”');
    sign(c,q);
    c.note(P.name(q.lamp)+' · Meet at the lamp   ·   '+q.budget+' beats   ·   '+(record?.shell?'✦ Shell found':'Shell '+P.name(q.shell)));
    a('sail',l.sails[id]?'Continue':'Cast off',()=>enter(c,id,q,island.name,'island',{index:i}),true);
    pilotButton(c,visit);go(c,'map','Island chart',atlas);harbour(c);
  }
  function pilotRoom(c){
    const {l,action:a,turn}=c,v=profile(l),dest=l.backCrew??home;
    painter(c,'Sailing partners',v.intro,'crew','The three pilots trading notes on their next crossing.',{partner:pilots.indexOf(v)},'road');
    c.grid(c,pilots.map(p=>['choose-'+p.id,p.name,()=>{
      if(p.id==='student'&&!l.lesson)return c.say('First let Moss learn a route in the chart workshop.');
      l.pilot=p.id;
    },v===p,p.id==='student'&&!l.lesson?'At school':p.style]),3,'bp-main');
    c.note('Nellie plans around the tides. Pip tries to collect an extra shell before the exchange. Moss borrows your favorite strokes from a chart you’ve taught.');
    if(v.id==='student'){
      const list=l.lesson.school.orders.map((k,i)=>k?P.icons[i]+' wind · '+P.names[P.dirs.indexOf(k[0])]:null).filter(Boolean);
      badge(c,'On “'+l.lesson.name+'”   ·   '+list.join('   '));
    }
    a('return','Sail with '+v.name,()=>{if(chosen(l))chosen(l).over=null;turn(dest);},true);
    if(!l.lesson)school(c);
  }
  const icon=d=>P.icons[d];
  function keepInk(c,key,label,{name,q,strip}){
    c.action(key,label,()=>{
      c.l.ink={name,q,strip,from:c.l.stage};c.turn(replay);
    });
  }
  // Time on this page belongs to the ink. Scrubbing never advances the
  // saved voyage, changes the pilot's preferences, or makes another delivery.
  function readInk(c){
    const {l}=c,{name,q,strip,from}=l.ink;
    const steps=P.play(q,strip),last=steps.length-1;
    const image=painter(c,name,'','chart','Red and green ink trace the two boats on the chart.',
      {q,state:steps[0]},'bottles');
    c.add('<div class="bp-status"><b data-ink="caption"></b><span data-ink="beat"></span></div>');
    c.add('<div class="bp-sheet">'+[0,1].map(b=>'<div><b>'+P.boat[b]+'</b><span data-ink="'+b+'"></span></div>').join('')+'</div>');
    c.add('<input class="bp-time" type="range" min="0" max="'+last+'" step="1" value="0" data-ink="time" aria-label="Beat of this crossing">');
    c.add('<div class="fold-grid fold-n3 bp-tools">'+[['prev','◀ Back'],['play','Play'],['next','Next ▶']].map(([key,v])=>
      '<button type="button" data-ink="'+key+'">'+v+'</button>').join('')+'</div>');
    c.note('Watch the two strokes together. Drag the marker to a beat to see the wind on each side of the lamp.');
    c.action('back','Put the ink away',()=>{delete l.ink;c.turn(from);},true);
    c.mount(root=>{
      const el=k=>root.querySelector('[data-ink="'+k+'"]'),art=root.querySelector('.bk-scene');
      const motion=matchMedia('(prefers-reduced-motion: reduce)');
      let timer=0,n=0;
      function pause(){
        clearTimeout(timer);timer=0;el('play').textContent=n===last?'Again':'Play';
      }
      function show(k,animate=false){
        n=Math.max(0,Math.min(k,last));
        const s=steps[n],prev=steps[n-1];
        image.state=s;image.history=steps.slice(0,n+1);
        image.glide=animate&&!motion.matches&&prev?{from:prev.at,start:performance.now()}:null;
        FarmChapterArt.draw(art,image,Math.floor(performance.now()/170));
        el('caption').textContent=s.won?'Home':!n?'Cast off':s.shell&&!prev.shell?'Picked up a shell':
          !prev.exchanged&&s.exchanged?'Mail changes hands':s.exchanged?'To the flags':'To the lamp';
        el('beat').textContent=n+' / '+last;
        for(let b of [0,1]){
          const route=n?P.name(prev.at[b])+' → '+P.name(s.at[b]):'Starts at '+P.name(s.at[b]);
          const wind=icon(P.breeze(q,b,n?n-1:0)),d=n?P.dirs.indexOf(strip[2*n-2+b]):-1;
          el(b).textContent=route+'   ·   Wind '+wind+(n?'   ·   '+P.names[d]:'');
        }
        el('time').value=n;el('prev').disabled=n===0;el('next').disabled=n===last;
        if(n===last||!timer)pause();
      }
      function start(){
        if(n===last)show(0);
        el('play').textContent='Pause';
        function tick(){
          if(!root.isConnected||!modal.open||document.hidden)return pause();
          show(n+1,true);
          if(n<last)timer=setTimeout(tick,900);
        }
        timer=setTimeout(tick,900);
      }
      el('prev').onclick=()=>{pause();show(n-1);};
      el('next').onclick=()=>{pause();show(n+1);};
      el('time').oninput=e=>{pause();show(Number(e.target.value));};
      el('time').onkeydown=e=>e.stopPropagation();
      el('play').onclick=()=>timer?pause():start();
      show(0);
      if(!motion.matches)start();
    });
  }
  function forecast(c,r,s){
    const {q,active}=r;
    c.add('<div class="bp-forecast">'+[0,1].map(b=>{
      const next=P.goal(q,s,b),route=P.docked(q,s,b)?'Waiting':P.name(s.at[b])+' → '+P.name(next);
      const gust=[0,1,2].map(k=>'<i>'+icon(P.breeze(q,b,k+s.t))+'</i>').join('');
      return '<div><b>'+P.boat[b]+(b===active?' ★':'')+'</b><span>'+route+'</span>'+gust+'</div>';
    }).join('')+'</div>');
  }
  function crossed(c,r){
    const {l,turn}=c,i=r.index,q=r.q,last=P.play(q,r.strip).at(-1);
    if(!last.won)return;
    const journey={...r,final:last,who:profile(l).name};
    delete l.sails[l.route];l.route='';
    l.opened=journey;
    if(r.kind==='island'){
      const note=l.receipts[i]??={visits:0};
      note.visits++;note.first??=r.strip;note.shell||=last.shell;
      if(!note.best||note.best.length>r.strip.length)note.best=r.strip;
      l.cargo++;l.prev=i;
      event('island-'+i,'Bottle Post · '+islands[i].name+'. '+islands[i].favor+'.');
      if(names(l).length===12)event('atlas','Mail delivered to every house on Nellie’s island chart.');
      if(shells(l).length===12)event('song','Twelve little sounds under the lamp.');
      turn(arrival);return;
    }
    if(r.kind==='dispatch'){
      l.cargo++;l.freight=(l.freight||0)+1;
      l.streak=(l.streak||0)+Number(last.shell);
      l.ticket++;
      event('freight','A sealed dispatch to a place missing from the chart.');
      turn(invoice);return;
    }
    if(r.kind==='return'){
      l.returned=true;
      event('pupil','Moss taught someone younger to read the chart Luna found.');
      turn(after);return;
    }
    if(r.kind==='school'){
      const draft=l.draft;
      if(draft&&r.version===draft.version)draft.trial=r.strip;
      turn(mentor);return;
    }
    turn(invoice);
  }
  function drive(c){
    const {l,turn,action:a,say}=c,r=chosen(l),q=r.q,history=P.play(q,r.strip),s=history.at(-1);
    const active=r.active,other=1-active,v=profile(l),plan=P.planner(q),finish=plan.fastest(s);
    const remaining=q.budget-s.t,stuck=finish===Infinity,partner=v.name;
    const wild=!s.won&&remaining>0;
    const instructions=wild?P.advise(q,s,active,v.id,l.lesson?.school,r.over):null;
    const plotting=wild&&r.signal,guide=instructions?.best;
    const movesToShow=wild?instructions.byMove.map(move=>move?.next.at[active]).filter(x=>x!=null):[];
    const escape=()=>{
      do{r.strip=r.strip.slice(0,-2);}while(r.strip&&plan.fastest(P.play(q,r.strip).at(-1))===Infinity);
      r.over=null;r.signal=false;
    };
    const alt=[0,1].map(b=>P.boat[b]+' at '+P.name(s.at[b])+', next '+P.name(P.goal(q,s,b))).join('. ')+
      '. Rocks '+P.letters(q.rocks)+'. Even tides '+P.letters(q.foam)+'.';
    painter(c,r.name,'','chart',alt,{q,state:s,active,history,moves:movesToShow,prev:history.at(-2)},'bottles');
    const status=s.won?'Delivered':s.exchanged?'To the flags':s.shell?'✦ To the lamp':'To '+P.name(q.lamp);
    c.add('<div class="bp-status"><b>'+status+'</b><span>'+(q.foam.length&&wild?((s.t+1)%2?'Bars shut':'Bars open')+'   ·   ':'')+s.t+' / '+q.budget+'</span></div>');
    forecast(c,r,s);
    function issue(choice){
      if(!choice)return say('That would put a boat on land.');
      r.strip+=choice.strokes;r.over=null;r.signal=false;
    }
    if(s.won){
      c.note('Both sacks in '+s.t+' beats. '+(s.shell?'The shell is safe in the chart box.':'The lamp is out for the night.'));
      a('dock',r.kind==='school'?'Bring the chart to class':'Deliver the mail',()=>crossed(c,r),true);
      keepInk(c,'trace','Watch both boats',r);
    }else if(!wild||stuck){
      c.note('The last bell will come too soon. Go back to the last position where there was enough time.');
      a('recover','Return to clear water',escape,true);
    }else if(plotting){
      c.note('Tell '+partner+' which stroke to take in '+P.boat[other].toLowerCase()+'. Choose your own afterward.');
      const options=moves.filter(i=>P.landing(q,s.at[other],s.t,other,i)>=0&&(!P.docked(q,s,other)||i===5));
      c.grid(c,options.map(i=>['tell-'+i,icon(i)+' '+P.names[i],()=>{
        r.over=i;r.signal=false;
      },r.over===i,'Reach '+P.name(P.landing(q,s.at[other],s.t,other,i))]),3,'bp-tools');
      a('release','Let '+partner+' decide',()=>{r.over=null;r.signal=false;});
    }else{
      const waiting=P.docked(q,s,active),swapping=history.at(-2)&&!history.at(-2).exchanged&&s.exchanged;
      const hint=r.over!=null?partner+' has your signal · '+P.names[r.over]:
        swapping?'The sacks changed hands. Head for the flags.':
        waiting?'You’re tied up. Moor or take the other helm.':
        v.id==='scout'&&instructions.seek>=0?'Shell '+P.name(q.shell)+' · '+P.boat[instructions.seek]+' can take it.':
        !s.t&&r.kind==='island'&&r.index===0?'Steer to the lamp. '+partner+' takes '+P.boat[other].toLowerCase()+'.':
        (s.exchanged?'Both boats need a flag.':partner+' · '+P.boat[other]+'   /   Lamp '+P.name(q.lamp));
      c.add('<p class="bp-hint">'+esc(hint)+'</p>');
      c.add('<div class="bp-helm">'+moves.map(i=>{
        const opt=instructions.byMove[i],to=opt?P.name(opt.next.at[active]):'—';
        return '<button '+c.bind('go-'+P.dirs[i],()=>issue(opt))+(opt?'':' disabled')+'><b>'+icon(i)+'</b>'+
          '<span>'+P.names[i]+'</span><small>'+to+'</small></button>';
      }).join('')+'</div>');
      c.tapArt(c,(x,y)=>{
        const i=locate(x,y);if(i==null)return;
        const k=instructions.byMove.findIndex(u=>u?.next.at[active]===i);
        if(k>=0)return 'go-'+P.dirs[k];
      },true);
      c.grid(c,[
        ['swap','Swap helms',()=>{r.active=other;r.over=null;}],
        ['signal','Signal '+partner,()=>{r.signal=true;}],
        ['advice','One beat',()=>{
          if(guide?.finish===Infinity)return say('The signal blocks our route. Ask the other pilot to choose again.');
          issue(guide);
        }],
        ['ride','Ride along',()=>{
          if(!guide||guide.finish===Infinity)return say('The signal blocks our route. Ask the other pilot to choose again.');
          const orders=P.course(q,v.id,l.lesson?.school,r.strip+guide.strokes);
          if(orders!=null){r.strip=orders;r.over=null;r.signal=false;}
        }]
      ],2,'bp-tools');
    }
    if(r.example&&!s.won)a('example','Follow the old ink',()=>{r.strip=r.example;r.over=null;r.signal=false;});
    if(r.strip.length)a('undo','Undo beat',()=>{r.strip=r.strip.slice(0,-2);r.over=null;r.signal=false;});
    if(!s.won)pilotButton(c,sea);
    if(r.kind==='school'&&l.draft?.version===r.version)go(c,'edit','Edit the chart',desk);
    a('save','Save & moor',()=>turn(home));
    if(!s.won)booklet(c,sea);
    if(r.strip)a('reset','Restart this route',()=>{r.strip='';r.signal=false;r.over=null;});
    c.hint('The bright arrow is this beat’s wind. It adds a square to your stroke. Drift takes only the wind. Moor stays put. Reach your own numbered piers, then meet at the lamp. Only even beats can land on striped bars. Swap helms to control the other boat.');
  }
  function locate(x,y){
    const i=Math.floor((x-7)/18),j=Math.floor((y-13)/17);
    return i<0||i>8||j<0||j>4?null:i+9*j;
  }

  function delivered(c){
    const {l,action:a,turn}=c,r=l.opened,i=r.index,q=islands[i],note=l.receipts[i],wanted=next(l);
    painter(c,q.person,q.letter,'land',q.name+'. '+q.favor+' at the landing.',{i,done:true,choice:note.choice},I.radios[i]);
    c.note(r.who+'   ·   '+r.final.t+' beats   ·   '+(note.shell?'✦   ':'')+q.favor);
    if(note.choice==null){
      q.choices.forEach(([line],j)=>a('pick-'+j,line,()=>{note.choice=j;}));
      return;
    }
    c.note(q.choices[note.choice][1]);
    if(names(l).length===12)go(c,'night','Take the lamp watch',night,true);
    else if(wanted)a('next','Next · '+wanted.name,()=>{l.index=wanted.i;turn(visit);},true);
    if(!note.shell)a('shell','Look for the shell with Pip',()=>{l.pilot='scout';l.index=i;turn(visit);});
    go(c,'map','Choose an island',atlas);harbour(c);
  }
  function log(c){
    const {l,action:a,turn}=c;
    if(l.stage===paper){
      const i=l.record,q=islands[i],rec=l.receipts[i];
      painter(c,q.name,q.letter,'land',q.favor,{i,done:true,choice:rec.choice},I.radios[i]);
      if(rec.choice!=null)c.note(q.choices[rec.choice][1]);
      c.note('First post   ·   '+rec.first.length/2+' beats\nQuickest   ·   '+rec.best.length/2+' beats\n'+rec.visits+(rec.visits===1?' delivery':' deliveries')+'   ·   '+(rec.shell?'Shell kept':'Still looking'));
      a('again','Sail again',()=>{l.index=i;turn(visit);},true);
      const card={name:q.name,q:I.chart(i),strip:rec.first};
      keepInk(c,'trace','First crossing',card);
      if(rec.best!==rec.first)keepInk(c,'quick','Quickest crossing',{...card,strip:rec.best});
      go(c,'album','Letter book',shelf);harbour(c);return;
    }
    painter(c,'The letter book',Object.keys(l.receipts).length?'A row of small ridges under the cover. The chart maker has sewn a pocket into every page.':
      'All the pockets are empty. The first boat is ready at Jam Jar Rock.','desk','An open log and an ivory ruler on the desk.');
    c.grid(c,islands.filter(q=>l.receipts[q.i]).map(q=>['page-'+q.i,q.favor,()=>{l.record=q.i;turn(paper);},!!l.receipts[q.i].shell,q.name]),2,'bp-list');
    if(names(l).length===12)go(c,'night','Under the lamp',night);
    go(c,'map','Island chart',atlas);harbour(c);
  }
  const dispatches=[
    ['A paper bag','A little paper bag marked DO NOT SHAKE. There’s a lot of shaking coming from the inside.','Two dice. They’ve come all this way to make up their minds.'],
    ['Last bus to the sea','A bus ticket kept dry in a folded handkerchief. The passenger has asked to be woken at the stop just before the end.','She sleeps all the way to the end. At the last stop you and the other pilot carry her back one.'],
    ['A library fine','One very small coin for a library. It’s the first installment on a fine incurred by someone’s great-grandmother.','The librarian looks up the book. It’s about shipbuilding. She would prefer a boat.'],
    ['One piece of music','A very long roll of paper brought aboard sideways. Both pilots have to duck.','The piano player doesn’t take it out of the tube. He puts the tube to his mouth and plays a low note that shakes the whole pier.'],
    ['Two point five','A pencil with a mark on the side exactly two and a half inches from the point. Nellie says the mark is the important part.','Moss saws it there, sharpens both pieces and puts a pencil in each pocket.'],
    ['A spare moon','A little round mirror wrapped in velvet. A child got used to going to sleep by moonlight and tonight’s a new moon.','From the hill you can see the last little light go off downstairs. The one upstairs stays on.'],
    ['The nineteenth question','A school exercise book. The first eighteen questions have answers in green ink. The nineteenth has a ferry ticket glued under it.','The whole class is on the bank. When you come into view, somebody starts a stopwatch.'],
    ['Out of the rain','A striped umbrella for somebody at the other end. The handle has a beautiful little brass door in it.','An ant steps out onto the dock. The umbrella goes on to another port.'],
    ['A very cold cake','There’s a note tucked under the lid. IT’S SUPPOSED TO LOOK LIKE THAT.','A perfect model of the local mountains. You get to eat one of the small ones.'],
    ['A house in pieces','A box of tiny painted slats is bound for a person who has just moved. There’s a second address written underneath.','The new house is smaller. They use the extra slats to make a model of the old one.'],
    ['An invitation','The envelope is open. It says all the people who made it possible to be here are invited.','The next name on the guest list is whoever brought the envelope.'],
    ['Proof of delivery','The only thing in the bottle is a little drawing of your boat. Someone on it is leaning over the side with a bottle.','At the other shore a girl has her pencil ready. You lean over the side so she can finish the drawing.']
  ];
  const levels=['Sheltered','Tidal','Reefs','Offshore'];
  function dispatch(c){
    const {l,turn,action:a}=c,r=l.sails.dispatch,index=(l.ticket*7)%dispatches.length,[title,story]=dispatches[index];
    const q=r?.q||P.generate(l.ticket*47+l.level+35,l.level);
    painter(c,'Uncharted mail · '+(l.ticket+1),story,'chart','A new two-boat relay for '+title+'.',{q,state:P.initial(q),active:0},'road');
    sign(c,q);
    if(!r)c.grid(c,levels.map((v,i)=>['level-'+i,v,()=>{l.level=i;},l.level===i]),2,'bp-tools');
    c.note(title+'   ·   '+q.budget+' beats   ·   '+(l.freight||0)+' delivered off the chart');
    a('sail',r?'Resume dispatch':'Carry the bottle',()=>enter(c,'dispatch',q,title,'dispatch',{dispatch:index}),true);
    pilotButton(c,request);harbour(c);
  }
  function receipt(c){
    const {l,action:a,turn}=c,r=l.opened,freight=r.kind==='dispatch',q=r.q;
    const story=freight?dispatches[r.dispatch][2]:'Both captains sign the little square in the corner of your chart. There are a few drops on the paper. They have become little blue islands.';
    painter(c,r.name,story,'chart','The completed crossing in two threads of ink.',{q,state:r.final,history:P.play(q,r.strip),finished:true},'orange');
    c.note(r.final.t+' beats   ·   '+r.who+(r.final.shell?'   ·   ✦ Shell':''));
    keepInk(c,'trace','Watch both boats',r);
    if(freight){
      c.note('Deliveries off the chart   '+l.freight+'   ·   Shells   '+l.streak);
      go(c,'next','Another dispatch',request,true);
    }else go(c,'books','My charts',charts,true);
    harbour(c);
  }

  // The workshop uses the same chart the boats will sail. Every accepted
  // edit starts a fresh immutable chart and invalidates the old trial.
  const tools=[
    ['rock','Rock'],['foam','Tidal bar'],['lamp','Lamp'],['shell','Shell'],
    ['red','Red pier'],['green','Green pier'],['boat0','Red start'],['boat1','Green start'],
    ['flag0','Red flag'],['flag1','Green flag'],['erase','Eraser']
  ];
  const sample=()=>P.landmarks(['A3 I3','I1 A5','E3','','','B1 H5','','D4','d','d']);
  function fresh(c,q=sample(),name=''){
    const {l,s}=c;
    l.version=(l.version||0)+1;
    l.draft={q,baseline:JSON.stringify(q),version:l.version,edits:[],tool:'rock'};
    s.postName=name;
    return l.draft;
  }
  function adjust(c,q){
    const {l}=c,d=l.draft;
    const fault=P.validate(q);
    if(fault)return c.say(fault);
    if(JSON.stringify(d.q)===JSON.stringify(q))return;
    d.edits.push(d.q);if(d.edits.length>26)d.edits.shift();
    d.q=q;d.version=++l.version;delete d.trial;
  }
  function place(c,k){
    const {tool,q}=c.l.draft,v=P.clone(q);
    if([...q.start,...q.flags,q.lamp].includes(k)){
      return c.say('That’s a main landing. Pick the matching tool and choose an empty square to move it.');
    }
    for(let arr of [v.rocks,v.foam,...v.stops]){
      if(arr.includes(k))arr.splice(arr.indexOf(k),1);
    }
    if(v.shell===k)v.shell=null;
    const use=(arr,before)=>{if(!before.includes(k))arr.push(k);};
    if(tool==='rock')use(v.rocks,q.rocks);
    if(tool==='foam')use(v.foam,q.foam);
    if(tool==='lamp')v.lamp=k;
    if(tool==='shell'&&k!==q.shell)v.shell=k;
    if(tool==='red'||tool==='green'){
      const b=tool==='red'?0:1;use(v.stops[b],q.stops[b]);
    }
    if(tool.startsWith('flag'))v.flags[Number(tool.at(-1))]=k;
    if(tool.startsWith('boat'))v.start[Number(tool.at(-1))]=k;
    adjust(c,v);
  }
  const label=d=>tools.find(row=>row[0]===d.tool)[1];
  const changed=d=>d.baseline!==JSON.stringify(d.q);
  function undo(c){
    const {l}=c,d=l.draft;
    if(d.edits.length){d.q=d.edits.pop();d.version=++l.version;delete d.trial;}
  }
  function timing(c,d){
    const plan=P.planner(d.q),eta=plan.fastest(),special=plan.fastest(P.initial(d.q),true);
    const fit=eta!==Infinity;
    badge(c,fit?'Quickest '+eta+'   ·   Bell '+d.q.budget+(d.q.shell==null?'':special===Infinity?'   ·   Shell out of reach':'   ·   Shell '+special):
      'No route by beat '+d.q.budget+'. Try more time or fewer rocks.',fit?'':'bp-late');
    return fit;
  }
  function toolsDrawer(c){
    const {l,turn,action:a}=c,d=l.draft;
    painter(c,'Nellie’s ruler','Pick a mark, then tap a square on the chart. Place a pier twice to lift it. Each boat can collect three pier stamps.',
      'desk','A hand-carved ruler, two pieces of string and sealing wax.');
    c.grid(c,tools.map(([k,v])=>['tool-'+k,v,()=>{d.tool=k;turn(desk);},k===d.tool]),3,'bp-tools');
    c.note('The lamp, starts and flags move when you pick a new spot. Erase a rock, a bar, a pier or a shell by touching it with the eraser.');
    go(c,'back','Back to my chart',desk);
  }
  function weatherDesk(c,d){
    const {l,action:a,turn}=c,q=d.q,b=d.b||0;
    painter(c,'The weather vane','Set the two winds independently. The strip repeats until both boats are tied up.',
      'chart','Two boats waiting at the marked ends of the chart.',{q,state:P.initial(q),active:b});
    sign(c,q);timing(c,d);
    c.grid(c,P.boat.map((v,i)=>['wind-'+i,v+' wind',()=>{d.b=i;},i===b]),2,'bp-tools');
    function change(pattern){
      if(pattern.length>10)return c.say('Room for ten beats on a strip. Lift one and try again.');
      const v=P.clone(q);v.wind[b]=pattern||'d';adjust(c,v);
    }
    c.grid(c,moves.slice(0,5).map(i=>['gust-'+i,icon(i),()=>change(q.wind[b]+P.dirs[i]),null,i===4?'Calm':P.names[i]]),5,'bp-gusts');
    c.grid(c,[
      ['shorter','Lift one',()=>change(q.wind[b].slice(0,-1))],
      ['pattern','Another wind',()=>change(P.winds[(P.winds.indexOf(q.wind[b])+1)%P.winds.length])],
      ['less','One beat less',()=>adjust(c,{...q,budget:q.budget-1})],
      ['more','One beat more',()=>adjust(c,{...q,budget:q.budget+1})]
    ],2,'bp-tools');
    a('fit','Find a fair time',()=>{
      const v=P.trim({...q,budget:P.maxTurns},2);
      if(!v)return c.say('No way past the rocks in 32 beats. Try moving a rock or the shell.');
      adjust(c,v);
    });
    go(c,'back','Back to my chart',desk,true);
  }
  function edit(c){
    const {l,s,action:a,turn}=c,d=l.draft||fresh(c,I.chart(0)),q=d.q;
    if(l.stage===weather)return weatherDesk(c,d);
    if(l.stage===whichTool)return toolsDrawer(c);
    if(l.stage===tiles){
      painter(c,'Choose a square','Tool · '+label(d),'chart','A grid from A1 to I5.',{q,state:P.initial(q),edit:true});
      for(let j=0;j<5;j++)c.grid(c,moves.concat([6,7,8]).map(i=>{
        const k=i+j*9;
        return ['tile-'+k,P.name(k),()=>{place(c,k);turn(desk);}];
      }),9,'bp-tiles');
      go(c,'back','Back to the chart',desk);return;
    }
    painter(c,'The chart workshop','','chart','Tap any square to use the '+label(d)+' tool. A1 at upper left, I5 at lower right.',{q,state:P.initial(q),edit:true});
    const fit=timing(c,d);
    for(let i=0;i<45;i++)c.bind('tile-'+i,()=>place(c,i));
    c.tapArt(c,(x,y)=>{const k=locate(x,y);return k==null?null:'tile-'+k;});
    c.add('<p class="bp-hint">Tap a square to place or lift a '+esc(label(d).toLowerCase())+'.</p>');
    c.grid(c,[
      ['tool','Tool · '+label(d),()=>turn(whichTool)],
      ['weather','Wind & time',()=>turn(weather)],
      ['tiles','A1 to I5',()=>turn(tiles)],
      ['undo','Undo edit',()=>undo(c)]
    ],2,'bp-tools');
    c.input('postName','Name this crossing',30,'test');
    if(!changed(d))c.note('Moss wants you to change at least one square, wind or time before the lesson.');
    a('test',l.sails['desk']?.version===d.version?'Resume trial':'Sail my chart',()=>{
      if(!fit)return c.say('Give the crews time to make the trip first.');
      if(l.sails.desk?.version!==d.version)delete l.sails.desk;
      if(l.sails.desk)l.sails.desk.name=s.postName?.trim()||'The ruler and the sea';
      enter(c,'desk',q,s.postName?.trim()||'The ruler and the sea','school',{version:d.version});
    },true);
    if(d.trial)a('class','Bring to class',()=>{l.opened={q,version:d.version,name:s.postName?.trim()||'The ruler and the sea',strip:d.trial};turn(mentor);});
    go(c,'books','Saved charts',charts);
    if(l.lesson)go(c,'student','The pupil’s chart',returning);
    harbour(c);
    c.hint('The two pilots test for a legal route after every change. The shell is optional. The bell is the latest possible arrival. Wind & time can find a fair time automatically.');
  }

  function saved(c){
    const {l,turn,action:a}=c;
    painter(c,'The drafting drawer',l.books.length?'Moss keeps a little check mark beside every chart somebody has sailed. Each copy stays as it was on the day you put it away.':
      'Bring a chart back from a successful trial to keep it here. You can also start with any island you’ve reached.',
      'desk','A row of corked jars. A small folded chart in each one.',{},'ink');
    for(const [i,book] of l.books.entries()){
      c.add('<div class="bp-book"><b>'+esc(book.name)+'</b><span>'+book.strip.length/2+' beats</span></div>');
      c.grid(c,[
        ['sail-'+i,'Sail it',()=>enter(c,'book'+i,book.q,book.name,'book')],
        ['copy-'+i,'Make a copy',()=>{l.copy={q:book.q,name:book.name};}]
      ],2,'bp-tools');
    }
    c.grid(c,[['blank','Quiet water',()=>{l.copy={q:sample(),name:''};}],
      ...names(l).map(i=>['clone-'+i,islands[i].name,()=>{l.copy={q:I.chart(i),name:islands[i].name};}])],2,'bp-tools');
    if(l.copy){
      c.note('Replace the current draft with '+(l.copy.name||'an empty chart')+'? Your saved charts and the school copy will stay here.');
      a('replace','Start a fresh draft',()=>{
        fresh(c,P.clone(l.copy.q),l.copy.name);delete l.copy;delete l.sails.desk;turn(desk);
      },true);
      a('cancel','Keep my draft',()=>{delete l.copy;turn(desk);});
    }else school(c);
    harbour(c);
  }
  function lesson(c){
    const {l,turn,action:a,s}=c,r=l.opened,d=l.draft;
    const happy=changed(d),kept=l.books.some(q=>q.version===r.version),earned=l.lesson?.version===r.version;
    painter(c,'The little teacher',earned?'Moss goes back to the window and tries the other end of the ruler. “There’s enough room here,” they say. “What for?” asks Nellie. “Another person.”':
      !happy?'“I know this crossing,” says Moss. “Can you change a piece of it? I want one I couldn’t have copied from Nellie.”':
      reach().taught?'Moss has learned how to balance a load with Nellie’s ruler. Now the ruler is balanced between two cups. “Show me which way you go when the wind turns.”':
      'Moss is lying on the floor with a ship at the end of each arm. It would be easy enough to show them the right answer. Nellie thinks it would be better to show them your answer.',
      'class','Nellie and Moss with a chart suspended between two cups.',{earned},'class');
    const orders=P.learn(r.q,r.strip).orders;
    c.note(r.name+'   ·   '+r.strip.length/2+' beats\n'+orders.map((seq,i)=>seq?icon(i)+' wind   →   '+P.names[P.dirs.indexOf(seq[0])]:'').filter(Boolean).join('   ·   '));
    if(!kept){
      a('keep','Keep a copy',()=>{
        if(l.books.length>=12)return c.say('All twelve pockets are full. The current draft stays on the desk.');
        l.books.push({q:r.q,name:r.name,strip:r.strip,version:r.version});
      });
    }else c.note('A copy has gone into the drafting drawer.');
    if(happy&&!l.lesson){
      c.note('Teach Moss this crossing. They’ll use your most familiar stroke to break ties, and keep this route for their own pupil.');
      c.input('postLesson','Leave Moss a line, if you like',100,'teach');
      a('teach','Let Moss take the helm',()=>{
        l.lesson={name:r.name,q:r.q,strip:r.strip,school:P.learn(r.q,r.strip),version:r.version,age:FarmYears.age(),
          by:reader(c),text:s.postLesson?.trim()||'If the other boat is late, leave the lamp burning.'};
        l.pilot='student';
        event('taught','Moss borrowed the chart called '+r.name+'.');
      },true);
    }
    if(l.lesson)go(c,'student','Moss’s school copy',returning,true);
    keepInk(c,'trace','Watch both boats',r);
    school(c);harbour(c);
  }
  function returnTrip(c){
    const {l,action:a,turn}=c,t=l.lesson,adult=FarmYears.future();
    const present=adult||l.returned;
    const old=t.age<28;
    const {chart:q,strip}=P.turnOver(t.q,t.strip,!!l.vertical);
    painter(c,present?'The other end of the ruler':'Moss’s school copy',present?
      old?'Luna finds two people at the landing. A child holding a ruler, and behind the child a teacher turning the world over. The ruler has two names scratched along its edge.':
        'Imagine the wharf some years from now. Moss is teaching at the other end of the table. The new pupil has started drawing islands on the back of the chart.':
      'Moss keeps the paper rolled up inside the handle of the ferry bell. Only one edge sticks out. You have to be about three feet tall to see it.',
      'class','The chart has a second signature on the back.',{older:present},'letter');
    c.note(t.by+'   “'+t.text+'”');
    keepInk(c,'trace','Read the original route',t);
    if(present){
      const reverse=!!l.vertical?'north and south':'east and west';
      c.note('The new chart exchanges '+reverse+'. Every wind and every stroke goes with it. The crossing you taught still works.');
      sign(c,q);
      const id=l.vertical?'mirrorN':'mirrorE';
      a('follow',l.sails[id]?'Resume the class crossing':'Sail with Moss',()=>{
        l.pilot='student';enter(c,id,q,'Back of '+t.name,'return',{example:strip,active:1});
      },true);
      a('turn','Turn the paper the other way',()=>{l.vertical=!l.vertical;});
    }else{
      c.note('Moss is a new sailing partner. Bring Luna back when she’s twenty-eight to see who their own pupil will be.');
      a('try','Sail together now',()=>{l.pilot='student';enter(c,'lesson',t.q,t.name,'book');},true);
    }
    school(c);harbour(c);
  }
  function newTeacher(c){
    const {l,action:a,turn}=c,t=l.lesson,r=l.opened;
    painter(c,'Sitting on the ruler','The child puts the ruler on the edge of the pier and sits on one end. “You never did tell me what happens if the lamp is late.”\n\nMoss looks at Luna. “That’s a very good question. Let’s wait and find out.”',
      'class','An adult Moss teaching the next pilot, looking out at the lamp.',{older:true,earned:true},'letter');
    const same=r.strip===r.example;
    c.note(same?'They’ve made every stroke of the old crossing, including the pauses.':
      'The crossing on the back took '+r.final.t+' beats. The first took '+t.strip.length/2+'. The pupil has kept both routes.');
    if(l.answer==null){
      a('wait','Wait with them',()=>{l.answer=0;});
      a('light','Bring a light down',()=>{l.answer=1;});
    }else{
      c.note(l.answer?'Luna walks down to the water with a flashlight. By the time she gets there the child is already on the other bank with one of their own.':
        'Very slowly it gets so dark that the water and the sky join. Then the little boy takes a jar of fireflies out of his coat.');
      c.note('The next notice at the ferry works has three names on it. An hour of every class has been left open for questions the teacher can’t answer.');
      go(c,'again','Read the chart again',returning);
    }
    harbour(c);
  }
  function watch(c){
    const {l,turn,action:a}=c,from=l.receipts[11],student=!!l.returned;
    const echo=from.choice===0?'On your first morning with the lamp you discover why the keeper always ate breakfast late. The jar is very difficult to open.':
      'By the time you reach the last step somebody has signed their name in the smallest handwriting you’ve ever seen. The china bird is waiting for instructions.';
    painter(c,'The lamp watch',echo+'\n\nUnder the lamp the sea is full of lights. From here you can see both boats wait, each at the edge of its own little pool of yellow.',
      'watch','Two boats near the lamp. A warm line connects all the islands.',{atolls,hidden:!!l.receipts[12]},'night');
    c.note(student?'The little teacher is here too. A pupil has left a flashlight for the first hour.':'There is a folding ruler on the sill. On the short side somebody has written “Half the distance from here to a friend.”');
    if(!l.watch){
      c.input('postLamp','A line for the next keeper',120,'write');
      a('write','Turn the lamp toward the water',()=>{
        l.watch={by:reader(c),text:c.s.postLamp?.trim()||'You can see the whole world if you wait for the other boat.'};
        event('watch','A new name in the book of lamp keepers.');
      },true);
    }else c.note(l.watch.by+'   “'+l.watch.text+'”');
    if(unlocked(l,12))a('ear','A little sound under the steps',()=>{l.index=12;turn(visit);},true);
    else c.note('There’s a hollow in the steps for each of twelve shells. '+shells(l).length+' are here. Pip knows how to find the others.');
    go(c,'map','The island chart',atlas);harbour(c);
  }
  function read(c){
    const {l}=c;l.receipts??={};l.books??=[];l.sails??={};l.pilot??='pilot';l.cargo??=0;
    l.level??=1;l.ticket??=0;
    switch(l.stage){
      case intro:case home:return postOffice(c);
      case atlas:return archipelago(c);
      case visit:return visitIsland(c);
      case sea:return drive(c);
      case arrival:return delivered(c);
      case shelf:case paper:return log(c);
      case crew:return pilotRoom(c);
      case desk:case weather:case whichTool:case tiles:return edit(c);
      case charts:return saved(c);
      case mentor:return lesson(c);
      case returning:return returnTrip(c);
      case request:return dispatch(c);
      case invoice:return receipt(c);
      case instructions:return instructionsPage(c);
      case night:return watch(c);
      case after:return newTeacher(c);
      case replay:return readInk(c);
    }
  }
  function open(){
    const books=FarmLife.get('books',{}),fold=books.fold??={};
    fold.leaf='post';fold.page=fold.paths?.post?.stage||0;
    FarmLife.set('books',books);
    FarmBooks.open('fold');
  }
  FarmLife.register({'bottle-post':open});
  return {read,open,summary};
})();
