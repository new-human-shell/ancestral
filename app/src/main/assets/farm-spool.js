/* The letter bird. Each desk has a separate startup card and four pages
   of storage. Pick up a child's card, change it, and the machine runs your
   version. The little emergency handle never consults the startup card. */
'use strict';
window.FarmSpool=(()=>{
  const {get,set,event,open,text,fine,show,scene,canvas,actions,today,animate}=FarmPage;
  const C=()=>FarmSpoolCore,A=()=>FarmSpoolArt;
  const me=()=>get('experiment.student','Pip');
  const tiny=k=>get('experiment.device.'+k,{code:[4,0,4,0,4,1,4,1,4,2,4,7],broken:false,slot:0});
  const tape=k=>FarmExperiments.trace(tiny(k)).at(-1).bits;
  const day=()=>C().day(FarmDay.time());
  const now=()=>get('spool',{rig:C().route(),boards:{},sent:[]});
  function board(s,k=me()){
    const b=s.boards[k]??=C().board(k);
    b.keys??=[1,2,3,4,5];
    return b;
  }
  const keep=s=>set('spool',s);
  const tomorrow=s=>!!s.sent[0]&&(day()>s.sent[0].day||FarmYears.age()>=15||s.opened);
  const more=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rig=s=>{
    const offcut=get('optimalOffcut'),q=s.rig;
    return q.cloth&&offcut?.colors?{...q,scarf:offcut.colors}:q;
  };
  const nav=(name='Back to Spool')=>[name,'spool','home'];
  const birdLink=()=>['Ada’s letter bird','spool-bird','workshop'];
  const row=(key,n=2)=>'<div class="sp-row sp-col-'+n+'" data-sp="'+key+'"></div>';
  const keys=(root,key,choices)=>{
    const box=root.querySelector('[data-sp="'+key+'"]');box.replaceChildren();actions(choices,box);return box;
  };
  const photo=(type,txt)=>type==='rail'?canvas(190,118,txt):canvas(180,112,txt);
  const paper=(title,line)=>'<article class="life-paper">'+fine(title)+text(line)+'</article>';
  const status='<div class="sp-note" role="status" aria-live="polite"></div>';
  function page(title,html,choices,music='sparks'){
    const root=show(title,'<div class="sp-panel" data-score="'+music+'">'+html+'</div>',choices,'spool');
    root.classList.add('spool');
    return root;
  }
  const frame=root=>root.querySelector('canvas');
  function summary(){
    const s=now();return {delivered:s.sent.length,arrived:tomorrow(s),built:!!s.rig.coil,
      kept:s.bug?.name||'',note:s.sent[0]?.file.name||'',returned:!!s.coda};
  }
  function home(){
    const s=now(),k=me(),b=board(s),off=tiny(k).broken;
    if(off)return hardware();
    if(s.on)return power();
    const root=page(k+'’s first disk',photo('case','A pocket computer with the pattern from '+k+'’s first tape.')+
      text('Pip has taped a round button next to the arrows. “Can I show you what it does if you leave it on overnight?”'),[
      ['Slide in Spool',()=>{s.on=true;keep(s);power();},'insert','Games, a paint box and the words that make them run'],
      birdLink(),['Lift the lid',hardware,'board'],['Back to the first tape','tiny','tiny']]);
    A().machine(frame(root),b,{bits:tape(k)},k);
  }
  function chooseDesk(){
    const s=now();
    page('Five little computers',text('Under each desk is a hook for a satchel. The computers go home at the end of the day, if anyone remembers.'),[
      ...C().people.concat(s.boards.Bo?['Bo']:[]).map(k=>[k+(me()===k?' · here':''),()=>{set('experiment.student',k);home();},'sit-'+k,
        s.boards[k]?.files.gift?.name|| (tiny(k).broken?'Battery out':'Spool · '+(s.boards[k]?.files.start.src||'').split('\n')[0].replace(/^say\s+/i,''))]),
      nav()]);
  }
  function power(){
    const s=now(),b=board(s),k=me();
    if(tiny(k).broken)return hardware();
    const key=b.rom||'start';
    play(key,{boot:true});
  }
  const diskName=(k,b)=>b.files[k]?.name||'Unmarked';
  const roster=b=>Object.keys(b.files).filter(k=>k!=='start');
  function hardware(){
    const s=now(),k=me(),b=board(s),battery=tiny(k),bare=battery.broken,files=Object.keys(b.files);
    const root=page(k+' · under the keys',photo('case','Battery pocket, three sliders and chips marked CPU, ROM and RAM.')+
      (bare?text('The battery is out. Both the first tape and Spool are dark.'):fine('The first switch chooses a card to run at power on. If it gets stuck, lift the lid to get back here.'))+
      row('parts'),[
      [bare?'Fit the battery':'Switch on',()=>{if(bare){battery.broken=false;set('experiment.device.'+k,battery);}s.on=true;keep(s);power();},'on'],
      ['Wire the keyboard',wiring,'wire'],['Read the first card',()=>editor(b.rom||'start'),'rom'],['Recovery drawer',drawer,'drawer'],
      !bare&&['Unclip the battery',()=>{battery.broken=true;set('experiment.device.'+k,battery);hardware();},'unplug'],
      ['Find the three wires','insides','wires'],['Sit at another desk',chooseDesk,'desks']
    ]);
    function paint(){
      A().board(frame(root),b,k,bare);
      keys(root,'parts',[
        ['Boot · '+diskName(b.rom||'start',b),()=>{b.rom=files[(files.indexOf(b.rom||'start')+1)%files.length];keep(s);paint();},'boot-switch'],
        ['Clock · '+['slow','steady','quick'][b.speed],()=>{b.speed=(b.speed+1)%3;keep(s);paint();},'clock-switch'],
        ['Glass · '+['jade','amber','ice'][b.color],()=>{b.color=(b.color+1)%3;keep(s);paint();},'glass'],
        ['First card · reset',()=>{b.rom=0;keep(s);hardware();},'rom-reset']]);
    }
    paint();
  }
  const arrows=['←','↑','↓','→','●'],keyNames=['Left','Up','Down','Right','Round'];
  function wiring(){
    const s=now(),k=me(),b=board(s),bo=k==='Bo';
    let chosen=Math.max(0,b.keys.indexOf(0));
    const root=page(k+' · five wires',row('from',5)+canvas(180,74,'Five colored leads connect the keys above to the signals below.')+row('to',5)+status+
      fine('Choose a key above. Then choose what it should do below. Tap a connected pair to pull the plug.')+
      (bo?text('“Can we put the round button under my left thumb?” Bo wants the two outside wires crossed.'):''),
      [['Try this keyboard',power,'on'],['Wire them in order',()=>{b.keys=[1,2,3,4,5];keep(s);paint();},'reset'],
       ['Back to the case',hardware,'board']]);
    function paint(){
      const from=keys(root,'from',arrows.map((a,i)=>[a,()=>{chosen=i;paint();},'from-'+i]));
      const to=keys(root,'to',arrows.map((a,i)=>[a,()=>{
        const old=b.keys.indexOf(i+1);
        if(old>=0)b.keys[old]=0;
        if(old!==chosen)b.keys[chosen]=i+1;
        if(b.keys.includes(0))chosen=b.keys.indexOf(0);
        keep(s);paint();
      },'to-'+i]));
      const output=b.keys[chosen],linked=b.keys.join('')==='52341';
      for(const [i,label] of keyNames.entries()){
        from.children[i].setAttribute('aria-label',label+' wire');
        from.children[i].setAttribute('aria-pressed',String(i===chosen));
        to.children[i].setAttribute('aria-label',label+' signal');
        to.children[i].setAttribute('aria-pressed',String(i+1===output));
      }
      const wires=b.keys.map((v,i)=>keyNames[i]+' to '+(v?keyNames[v-1]:'nothing')).join(', ');
      frame(root).setAttribute('aria-label',wires);
      A().keyboard(frame(root),b.keys,chosen);
      root.querySelector('[role=status]').textContent=bo&&linked?'“Oh, good. Now you can hold the other side.”':
        keyNames[chosen]+' · '+(output?'sends '+keyNames[output-1]+' ('+output+')':'no signal');
      if(bo&&linked)event('spool-built','Bo’s first computer takes two people to hold. We tried resting it on a table. It wasn’t as good.');
    }
    paint();
  }
  function drawer(){
    const s=now(),b=board(s);
    page('The recovery drawer',text('The latch works even with the battery out. Pick a card to read it or make a fresh copy.'),[
      ...Object.keys(b.files).map(k=>[b.files[k].name,()=>editor(k),'edit-'+k,(b.rom||'start')===k?'First at power on':null]),
      ['Lift the lid',hardware,'board'],nav()]);
  }
  function shelf(root,s,b,select){
    const which=roster(b);
    const box=keys(root,'shelf',which.map((k,i)=>[b.files[k].name,()=>select(i+1),'file-'+k]));
    box.classList.add('sp-files');
    const visit=s.sent.length&&!s.sent[1]&&tomorrow(s);
    const more=root.querySelector('.life-actions');more.replaceChildren();
    actions([visit&&['There’s a disk in the return tray',()=>correspondence(),'letter'],
      s.coda&&['The other end of the wire',ending,'coda'],
      ['Change a program',drawer,'drawer'],['Lift the lid',hardware,'board'],
      ['Sit at another desk',chooseDesk,'desks'],['The first tape','tiny','tiny'],
      FarmDesk.summary().schoolParcel&&['The school copy of ix','sudo','ix']],more);
  }

  // The only two cases that execute a motor program are a fresh trial on
  // this bench and a read-only replay of the card somebody kept.
  function task(s){
    if(!s.sent[0])return {from:0,to:5,key:'bird',title:'The first post'};
    if(!s.sent[1])return {from:5,to:2,key:'reply',title:'The return ticket'};
    const n=s.post||0,jobs=[[3,1],[6,0],[2,5],[1,4],[4,2],[5,6],[0,3],[6,4]];
    const [from,to]=jobs[n%jobs.length];
    return {from,to,key:'round',title:'School post · '+(n%jobs.length+1)+' / '+jobs.length};
  }
  function routeFile(s){
    const b=board(s),t=task(s);
    if(t.key==='reply'&&!b.files.reply)b.files.reply={name:'The return ticket',src:'move 5\ngrab\nmove -3'};
    if(t.key==='round'&&!b.files.round)b.files.round={name:'School post',src:'move mail\ngrab\nmove goal\ndrop'};
    keep(s);return t;
  }
  function work(note=''){
    const s=now(),q=s.rig;
    if(!q.frame)return carve();
    const t=task(s),recipient=s.recipient||partner(me());
    const w=C().carriage(t.from,t.to,q.spool*q.polarity),built=!!q.coil;
    const second=s.sent.length===1;
    const root=page('The letter bird',photo('rail','A wooden carriage hangs on a string over seven numbered postboxes.')+
      status+row('hand',3)+row('parts')+fine(note||(built?
      'The crank is for practice. Press Grab right over the envelope. Your program always starts at 0.':
      'Ada wound the copper wire around a nail. Can you make it pick up a paper clip?')),[
      !built&&['Wind the copper wire',()=>{q.coil=true;keep(s);work('The nail has become a magnet. Try the crank.');},'coil'],
      built&&!second&&['Run the card',()=>trial(),'trial',s.sent.length?t.title:'The first trip · 0 to 5'],
      built&&!second&&['Read the card',()=>{const t=routeFile(s);editor(t.key);},'program'],
      !s.sent.length&&['Pack a disk for '+recipient,packing,'pack',s.packed?.name||'The little moon on your last card'],
      second&&[tomorrow(s)?'Read the return address':'The envelope on the sill',correspondence,'letter'],
      s.sent.length===2&&['Twelve years later',ending,'coda'],
      s.bug&&['The mistake we kept',mistake,'bug'],['Cut another wing',carve,'shape'],nav(),['Lift the lid',hardware,'board']
    ],'gear');
    const out=root.querySelector('[role=status]');
    function paint(hint=''){
      A().rail(frame(root),rig(s),w);
      out.textContent=(hint?hint+' ':'')+position(w);
      keys(root,'hand',[['‹ Crank',()=>step('move',-1),'left'],[w.on?'Drop':'Grab',()=>step(w.on?'drop':'grab'),'magnet'],
        ['Crank ›',()=>step('move',1),'right']]);
      keys(root,'parts',[
        [(q.polarity>0?'Red':'Blue')+' on top',()=>{q.polarity*=-1;keep(s);w.gear*=-1;paint('The motor turns the other way.');},'polarity'],
        [q.spool+' per turn',()=>{q.spool=q.spool===1?2:1;keep(s);w.gear=q.spool*q.polarity;paint('A different pair of gears.');},'gears']]);
    }
    function step(op,d){
      if(!q.coil&&op==='grab')return paint('The bare nail won’t hold a clip.');
      if(w.delivered)return work();
      const hint=C().act(w,op,d);
      paint(hint||(w.delivered?'Right box. Can the computer do it?':w.on&&!w.held?'Press Drop, then Grab over the clip.':''));
    }
    paint();
  }
  function position(w){return 'Bird '+w.at+' · '+(w.held?'carrying the letter':'letter '+w.mail)+' · to '+w.goal;}
  function carve(){
    const s=now(),q=s.rig,w=C().carriage(),offcut=get('optimalOffcut');
    const root=page('A piece of cedar',photo('rail','A cedar bird on a wire, above the drive motor and its gears.')+
      text('“You know what’s wrong with letting someone borrow a disk?” Ada draws a line from one desk to another. “They bring it back when you aren’t here.”')+row('cut',3),[
      ['Fit the wings',()=>{q.frame=1;keep(s);work();},'fit'],
      offcut?.colors&&[q.cloth?'Leave the scrap':'Tie on Mei’s offcut',()=>{q.cloth=!q.cloth;keep(s);carve();},'cloth'],
      ['Back to the music box','music-box','box'],nav(),['Lift the lid',hardware,'board']
    ],'gear');
    function shape(){
      A().rail(frame(root),{...rig(s),frame:1},w);
      const box=keys(root,'cut',['Wren','Owl','Hoopoe'].map((name,i)=>[name,()=>{q.shape=i;keep(s);shape();},'shape-'+i]));
      [...box.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===q.shape)));
    }
    shape();
  }
  function partner(k){return C().people[(C().people.indexOf(k)+1)%C().people.length];}
  function packing(){
    const s=now(),k=me(),b=board(s);
    const kid=!s.recipient||s.recipient===k?partner(k):s.recipient;
    const root=page('A disk for '+kid,text('Make a copy for the desk at the other end of the wire. They can change theirs. Yours stays here.')+
      '<label class="sp-label">Slip in a note<input type="text" maxlength="96" placeholder="Try holding it upside down"></label>'+row('cards'),[
      ['Another desk',()=>{s.recipient=partner(kid);if(s.recipient===k)s.recipient=partner(k);s.line=input.value;keep(s);packing();},'friend'],
      ['Back to the workshop','spool-bird','workshop']
    ]);
    const input=root.querySelector('input');input.value=s.line||'';
    keys(root,'cards',roster(b).filter(key=>key!=='bird').map(key=>[b.files[key].name,()=>{
      s.line=input.value;s.packed={...b.files[key]};s.recipient=kid;keep(s);work('There’s a disk in the envelope. '+s.packed.name+'.');
    },'pack-'+key]));
  }
  function trial(debug=false){
    const s=now();
    if(!s.rig.coil)return work();
    if(s.sent.length===1&&!s.opened)return correspondence();
    const t=routeFile(s);play(t.key,{route:t,debug});
  }
  function explain(w,m,t){
    const lead=m.error?m.error+' ':'';
    if(w.held&&w.at===w.goal)return 'The magnet is still on. End with drop.';
    if(w.gear<0)return lead+'Blue is on top. Swap the leads to make positive steps go right.';
    if(w.gear===2)return lead+'The big gear skips odd numbers. Try one per turn.';
    if(!w.at&&m.error)return lead+'A minus sign points left. There’s nothing left of 0.';
    if(!w.held&&w.mail===t.from)return lead+'Line the bird up with the letter before grab.';
    if(t.key==='round')return lead+'Move by the distance still to go. Try set a goal, then sub a at, then move a. Put each on its own line.';
    if(m.error)return lead+'Each turn begins where the last one left off.';
    return 'The letter belongs at '+t.to+'. Try moving '+Math.abs(t.to-w.mail)+' more step(s) '+(w.mail<t.to?'right.':'left.');
  }
  function workCopy(s,card,t){
    if(s.bug)return;
    s.bug={...card,from:t.from,to:t.to,q:{...s.rig},day:today()};
    keep(s);
  }
  function send(s,card,t){
    if(t.key==='bird'){
      const k=me(),recipient=!s.recipient||s.recipient===k?partner(k):s.recipient;
      const file=s.packed||board(s).files.new;
      board(s,recipient).files.gift={...file};
      s.sent.push({file:{...file},kid:k,to:recipient,day:day(),line:s.line||'',program:card.src});
      event('spool-post','For the first time a disk went across the room without anyone getting up.');
    }else if(t.key==='reply'){
      s.sent.push({kid:me(),day:day(),program:card.src});
      event('spool-home','The letter bird turned around. This time there was something on the other side.');
    }else{
      const same=card.src===s.routeCode;
      s.run=same?(s.run||0)+1:1;s.routeCode=card.src;
      s.post=(s.post||0)+1;
      if(s.run>=8){
        s.all=true;
        event('spool-all','One little program can take the letter from any desk to any other desk.');
      }
    }
    keep(s);
  }
  function mistake(){
    const s=now(),b=s.bug;
    if(!b)return work();
    const root=page('The one that didn’t work',paper(b.day,'“Don’t fix this copy. I want to show somebody tomorrow.”')+
      '<pre class="sp-list"></pre>',[
      ['See it again',()=>play('bird',{bug:b,route:b}),'replay'],['Show the disk to somebody',correspondence,'letter'],
      ['Back to the workshop','spool-bird','workshop']
    ]);
    root.querySelector('pre').textContent=b.src;
  }
  function correspondence(){
    const s=now(),q=s.sent[0],bug=s.bug;
    if(!q)return work('Deliver the first letter. In the morning someone else can see your mistake.');
    const ready=tomorrow(s);
    if(ready){s.opened=true;keep(s);}
    const lines={
      Ada:'I made a nest out of copper wire. I put your disk in it. Nothing came out. The next day I put it in a computer.',
      Pip:'I made all my keys do the same thing so my little sister could play. Guess which thing.',
      Ari:'There was a hole in your envelope. I have patched it with the best part of a permission slip.',
      Lin:'The librarian thought this was a book. It has a due date now.',
      Nellie:'I tried it while the clocks were all swinging together. I’m still waiting to try it again.'
    };
    const title=ready?'The other desk':'Tomorrow morning';
    page(title,paper(q.kid+' → '+q.to+' · '+q.file.name,q.line||'A disk wrapped in a page torn from an exercise book.')+
      (ready?paper(q.to,lines[q.to]+(bug?' I saw the one that broke. I’m sending that one back. Promise you won’t write on it.':'')):
      text('Nobody’s at the other desk yet. The last thing you hear is a paper clip falling into an empty drawer.')),[
      ready&&!s.sent[1]&&['Run the return ticket',()=>trial(),'return','From box 5 to box 2'],
      ready&&s.sent[1]&&['Follow the second piece of string',ending,'coda'],
      !ready&&['Visit the next morning',()=>{FarmDay.previewMoment((q.day+1)*1440+9*60);correspondence();},'tomorrow','Preview 9 AM at school · your real clock stays put'],
      ['Play the copy at '+q.to+'’s desk',()=>{set('experiment.student',q.to);play('gift');},'gift'],
      ready&&bug&&['Show '+q.to+' the mistake',mistake,'bug'],
      ['Back to the workshop','spool-bird','workshop'],nav()
    ],'brass');
  }
  function ending(){
    const s=now(),q=s.sent[0];
    if(!s.sent[1])return correspondence();
    s.coda=true;keep(s);
    event('spool-coda','The new piece of string disappears under the next door.');
    const root=page('The second piece of string',canvas(190,126,'Two birds passing above a young teacher and a child in a sunny schoolroom.')+
      fine('Twelve years later · the computer room')+
      text('Pip is standing on a chair. Somebody has tied a second piece of string to the old one. It runs through a little hole in the wall.')+
      text('“They moved the desks,” he says.')+
      text('A bird comes through. The disk still says “'+q.file.name+'”. Underneath, in much smaller letters, somebody has written “You can keep it. We can make another.”'),[
      ['Give the disk to Bo',()=>fork(),'fork'],['Carry the post for the whole school',()=>trial(),'round','A single program for eight trips'],
      ['The signal box beneath the town','reach-tram','town'],nav()
    ],'spool');
    animate(root,(_,n,d)=>A().room(d.canvas,rig(s),more()?n:33),more()?105:0);
  }
  function fork(){
    const s=now(),q=s.sent[0];
    if(!s.boards.Bo){
      const b=s.boards.Bo=C().board('Pip');
      b.color=2;b.keys=[0,2,3,4,0];b.files.gift={...q.file};
      b.files.start.src='say Bo · Spool\nload 0\nmenu\nopen';
      b.files.new={name:'Two desks',src:'set x 0\n:over\nwipe\nset y 7\nsub y x\nstamp x 2 1\nstamp y 5 2\nnote x\nwait 1\nadd x 1\nif x < 8 over\nend'};
      b.pages[0]='0000000000100100011111100101101000111100000110000000000000000000';
      keep(s);
    }
    set('experiment.student','Bo');wiring();
  }

  function live(root){return root.isConnected&&modal.open;}
  function play(key,opt={}){
    const k=me(),s=now(),b=board(s),card=opt.bug||b.files[key],path=opt.route;
    if(!card)return drawer();
    if(tiny(k).broken)return hardware();
    if(key==='bird'&&!path)return work();
    if((key==='round'||key==='reply')&&!path&&task(s).key===key)return trial(opt.debug);
    const q=opt.bug?.q||rig(s),car=path?C().carriage(path.from,path.to,q.polarity*q.spool):null;
    const m=C().make(card.src,{tape:tape(k),time:FarmDay.time().minutes,pages:b.pages,car});
    const src=card.src.split('\n'),intro=key==='start'||opt.boot;
    const cap=opt.bug?'The kept copy':path?path.title:intro?k+'’s computer':card.name;
    let paused=!!opt.debug,steady=paused,timer=0,closed=false,finish='',previous='';
    let sound=get('spoolSound',!!get('score',{}).enabled),notes=0;
    const root=page(cap,photo(car?'rail':'case',car?'Bird on a wire and numbered postboxes.':'Eight by eight display. Arrows move, round acts.')+
      '<div class="sp-readout" role="status"></div>'+row('shelf')+row('keys',5)+
      '<div class="sp-instrument" hidden><output></output><pre class="sp-list"></pre>'+row('rom',1)+'</div>'+
      row('tools')+'<small class="life-note" data-hint></small>',[],car?'gear':'sparks');
    const output=root.querySelector('.sp-readout'),hint=root.querySelector('[data-hint]'),
      cpu=root.querySelector('.sp-instrument'),choices=root.querySelector('.life-actions');
    let wheels=0;
    function paint(){
      if(!car)return A().machine(frame(root),b,m,k);
      const t=performance.now(),from=wheels,to=car.at;
      wheels=to;
      function motor(ns){
        if(!live(root)||to!==wheels)return;
        const f=more()&&from!==to?Math.min(1,Math.max(0,ns-t)/([240,140,80][b.speed])):1;
        A().rail(frame(root),q,car,from+(to-from)*f,ns/90|0);
        if(f<1)requestAnimationFrame(motor);
      }
      motor(t);
    }
    function controls(){
      keys(root,'tools',[
        !m.stopped&&!m.waiting&&[paused?'Continue':'Pause',()=>{paused=!paused;steady=true;advance();},'resume'],
        !m.stopped&&!m.waiting&&['One step',()=>{steady=true;paused=true;advance(0,true);},'next-instruction'],
        !opt.bug&&['Read the code',()=>editor(key,m.line),'code'],
        !steady&&['Look inside',()=>{steady=true;paused=true;advance();},'inspect'],
        steady&&m.waiting&&[paused?'Run after input':'Step after input',()=>{paused=!paused;advance();},'after-key']
      ]);
      if(m.waiting==='key'){
        const pad=keys(root,'keys',arrows.map((label,i)=>[label,()=>respond(i+1),'key-'+(i+1)]));
        for(const [i,name] of keyNames.entries()){
          const v=b.keys[i];
          pad.children[i].setAttribute('aria-label',name+(i+1===v?'':v?', sends '+keyNames[v-1]:', unplugged'));
        }
      }else keys(root,'keys',[]);
      const el=root.querySelector('[data-sp=shelf]');
      if(m.waiting==='menu')shelf(root,s,b,respond);
      else el.replaceChildren();
      cpu.hidden=!steady;
      if(steady){
        const row=m.rom[m.pc];
        const next=row?'#'+row.line+'  '+row.raw:'End of card';
        const active=row?row.code.toString(2).padStart(5,'0')+'   ':'';
        cpu.querySelector('output').textContent=active+next;
        const regs=Object.entries(m.regs).map(([a,v])=>a+' '+v);
        if(car)for(const a of ['at','mail','goal','held','gear'])regs.push(a+' '+car[a]);
        cpu.querySelector('pre').textContent='Address '+m.pc+' · '+(regs.join('  ')||'All letters hold zero');
        keys(root,'rom',[row&&!opt.bug&&paused&&['Set the five switches',()=>switches(key,row),'switches']]);
      }
      if(m.waiting==='menu')return;
      choices.replaceChildren();
      const stop=m.stopped,failed=stop&&car&&!car.delivered&&!opt.bug;
      let extras=[];
      if(stop&&car?.delivered&&!opt.bug){
        extras=path.key==='round'?[
          [s.all?'Keep carrying the post':'Run it on the next trip',()=>trial(),'round'],
          s.all&&['Try Bo’s computer',fork,'fork']]:
          [path.key==='reply'?['Follow the second string',ending,'coda']:['See who got it',correspondence,'letter']];
      }
      if(car){
        actions([...extras,opt.bug&&['Back to the kept copy',mistake,'bug'],
          failed&&['Inspect the wires and gears','spool-bird','workshop'],
          failed&&s.bug&&['Show somebody tomorrow',mistake,'bug'],
          !opt.bug&&(!car.delivered||!stop)&&['Rewind and step',()=>play(key,{...opt,debug:true}),'slow'],
          !failed&&['Back to the workshop','spool-bird','workshop'],nav()],choices);
      }else{
        actions([[sound?'Quiet keys':'Hear the notes',()=>{sound=!sound;set('spoolSound',sound);if(sound)FarmDevices.sound([4]);controls();},'sound'],
          key==='draw'&&['Take this to the loom',()=>weave(m.bits),'weave'],
          key==='music'&&['Punch a roll for the music box',()=>roll(m.bits),'roll'],
          m.error?.includes('unplugged')&&['Bring this program to the bird',()=>install(key),'install'],
          intro&&['Recovery drawer',drawer,'drawer'],
          ['Start over',()=>play(key,{...opt,debug:false}),'again'],
          ['Rewind and step',()=>play(key,{...opt,debug:true}),'slow'],
          ['Lift the lid',hardware,'board'],['Sit at another desk',chooseDesk,'desks'],nav()],choices);
      }
    }
    function update(){
      paint();
      if(m.dirty&&!opt.bug){
        const changed=Object.entries(m.pages).some(([i,v])=>b.pages[i]!==v);
        if(changed){b.pages={...m.pages};keep(s);}
        m.dirty=false;
      }
      if(m.stopped&&!closed){
        closed=true;
        if(car&&!opt.bug){
          if(car.delivered){
            send(s,card,path);
            finish=path.key==='round'?'Arrived · '+Math.min(8,s.run)+' of 8 trips with this program.' :
              path.key==='reply'?'The bird came home with a second piece of string.':'The clip gives way. There’s a little thump at the other desk.';
          }else{
            finish=explain(car,m,path);
            workCopy(s,card,path);
          }
        }else if(!car){
          if(key==='pond'&&m.phrase==='Still water'){
            b.best.pond=Math.min(b.best.pond||Infinity,m.number||Infinity);keep(s);
            finish='Still water · best '+b.best.pond+' taps';
            event('spool-pond','The ripples met one another and the pond went quiet.');
          }
          if(key==='rain'&&m.phrase==='All six grew'){
            event('spool-rain','A school computer grew eight little things on its bottom row.');
          }
        }
      }
      const detail=m.error?'Line '+m.line+' · '+m.error:
        [m.phrase,m.number==null?'':String(m.number)].filter(Boolean).join(' · ');
      output.textContent=car?(finish||position(car)):(finish||detail||(m.stopped?'End of card':m.waiting==='menu'?'Pick a card':'Spool'));
      output.classList.toggle('sp-error',!!m.error);
      const wiringNote=m.waiting==='key'&&b.keys.join('')!=='12345'?'Keys · '+b.keys.map(i=>arrows[i-1]||'–').join(' ')+' · ':'';
      hint.textContent=car?(finish?position(car):(opt.bug&&m.stopped?m.error||'This disk is read only.':
        (m.stopped?'End of card.':(m.waiting==='key'?'Pick a button. ':'')+'Line '+m.line+' · '+(src[m.line-1]||'')))):
        m.waiting==='menu'?'':m.error?'Change the line or try a fresh copy.':wiringNote+(C().tips[key]||(m.waiting==='key'?'The next line is waiting for a button.':''));
      const shape=[m.waiting,m.stopped,paused,steady].join('/');
      if(shape!==previous||steady){controls();previous=shape;}
    }
    function advance(button=0,one=false){
      clearTimeout(timer);
      if(!live(root))return;
      if(!m.stopped&&(!paused||one||button)){
        m.next(button,paused);
        if(button)notes=0;
        if(m.sound!=null&&!m.error&&sound&&!document.hidden&&notes++<48)FarmDevices.sound([m.sound]);
      }
      if(m.launch){
        const to=roster(b)[m.page-1];
        if(to)return play(to);
      }
      update();
      if(!paused&&!m.waiting&&!m.stopped)timer=setTimeout(()=>advance(),Math.max(1,m.pause)*[175,100,60][b.speed]);
    }
    function respond(i){
      if(!m.waiting)return;
      const n=m.waiting==='key'?b.keys[i-1]:i;
      if(!n){output.textContent=keyNames[i-1]+' is unplugged. Lift the lid to reconnect it.';return;}
      advance(n);
    }
    root.tabIndex=-1;
    root.addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      const n={ArrowLeft:1,ArrowUp:2,ArrowDown:3,ArrowRight:4,x:5,X:5}[e.key];
      if(n&&m.waiting==='key'){e.preventDefault();respond(n);}
    });
    advance();
    if(!m.waiting||m.waiting==='key')root.focus({preventScroll:true});
  }
  function weave(bits){
    const design=bits.map(v=>+!!v).join('');
    if(!design.includes('1'))return scene('A blank square','Make a mark with the round key first.',[['Back to Draw',()=>play('draw'),'draw']]);
    const b=get('books',{});
    scene('One piece of cloth','Everything lit becomes one thread. The old draft goes under the cutting table.',[
      ['Trace the lit squares',()=>{
        if(b.workshop?.draft)set('wrapBeforeDuet',b.workshop.draft);
        b.workshop={...b.workshop,page:0,rows:0,draft:design};set('books',b);
        event('spool-cloth','We drew something on a computer and followed a thread right through it.');open('workshop');
      },'trace'],['Back to Draw',()=>play('draw'),'draw']]);
  }
  function roll(bits){
    const song=bits.slice(24,32).map(n=>+!!n).join('');
    scene('Eight holes','This will replace the strip on the music box. It won’t change the school bell until you hang it up.',[
      ['Cut this pattern · '+song,()=>{set('paperRoll',song);open('duet-table');},'cut'],['Back to Music',()=>play('music'),'music']]);
  }
  function install(key){
    const s=now(),b=board(s),t=routeFile(s);
    scene('A spare card','Replace '+b.files[t.key].name+' with a copy of '+b.files[key].name+'? The earlier program stays under Undo.',[
      ['Make a copy',()=>{b.undo={...b.undo,[t.key]:b.files[t.key].src};b.files[t.key].src=b.files[key].src;keep(s);work();},'copy'],
      ['Keep this card',()=>play(key),'cancel']]);
  }

  function switches(key,instruction){
    const s=now(),b=board(s),c=C(),n=instruction.line;
    if(b.drafts?.[key])return editor(key,n);
    let code=instruction.code;
    const root=page('Five switches',paper('Line '+n,instruction.raw)+row('bits',5)+status+
      fine('The switches choose a word. You can still change its numbers on the card before it runs.'),[
      ['Put this word in the draft',()=>{
        if(!c.codes[code])return;
        const lines=b.files[key].src.split('\n');
        lines[n-1]=replacement();
        b.drafts??={};b.drafts[key]={...b.files[key],src:lines.join('\n')};keep(s);
        editor(key,n);
      },'write'],['Leave the switches',()=>editor(key,n),'cancel']]);
    function replacement(){
      const before=c.verbs[c.codes[instruction.code]][0],op=c.codes[code],after=c.verbs[op][0];
      if(before===after)return instruction.raw.replace(/^\S+/,op);
      return [op,...Array.from(after,x=>({v:'1',r:'x',l:'again',c:'=','*':'hello'})[x])].join(' ');
    }
    function paint(){
      const box=keys(root,'bits',[16,8,4,2,1].map(n=>[code&n?'1':'0',()=>{code^=n;paint();},'bit-'+n]));
      for(const [i,b] of [...box.children].entries()){
        b.setAttribute('aria-label','Switch '+(16>>i));
        b.setAttribute('aria-pressed',String(!!(code&(16>>i))));
      }
      const op=c.codes[code];
      root.querySelector('[role=status]').textContent=op?code+' · '+replacement()+'\n'+c.verbs[op][1]:code+' · Unused. Try another switch.';
      root.querySelector('[data-choice=write]').disabled=!op;
    }
    paint();
  }
  function editor(key,n=1){
    const s=now(),b=board(s),q=b.files[key],c=C();
    if(!q)return drawer();
    const motor=['bird','reply','round'].includes(key),t=task(s);
    const d=b.drafts?.[key]||q,custom=['gift','new'].includes(key)||key.startsWith('hill');
    const root=page(q.name+' · edit',
      (custom?'<label class="sp-label">Name<input type="text" maxlength="18"></label>':'')+
      '<label class="sp-label">One instruction per line<textarea class="sp-code" rows="'+(motor?5:8)+'" maxlength="'+c.maxChars+'" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false"></textarea></label>'+
      status+row('saves')+row('shortcuts')+
      '<details class="sp-words"><summary>Instruction card</summary>'+guide()+'</details>',[
      ['Keep changes',()=>commit(false),'save'],
      b.undo?.[key]!=null&&['Undo last save',()=>{const v=q.src;q.src=b.undo[key];b.undo[key]=v;if(b.drafts)delete b.drafts[key];keep(s);editor(key);},'undo'],
      ['Get a fresh copy',restore,'restore'],
      ['Pick another card',drawer,'drawer'],motor&&birdLink(),nav()
    ]);
    const area=root.querySelector('textarea'),name=root.querySelector('input'),out=root.querySelector('[role=status]');
    if(name)name.value=d.name;
    area.value=d.src;
    const number=()=>area.value.slice(0,area.selectionStart).split('\n').length;
    function choose(line){
      const lines=area.value.split('\n'),i=Math.max(0,Math.min(lines.length-1,line-1)),at=lines.slice(0,i).join('\n').length+(i>0?1:0);
      area.setSelectionRange(at,at+lines[i].length);
      area.scrollTop=Math.max(0,i-2)*22;
      explainLine();
    }
    function explainLine(msg=''){
      const n=number(),line=area.value.split('\n')[n-1]||'',op=line.trim().split(/\s+/)[0].toLowerCase();
      const desc=Object.hasOwn(c.verbs,op)?c.verbs[op][1]:op[0]===':'?'The next instruction starts here.':'Try a word on the instruction card.';
      out.textContent=msg||'Line '+n+' · '+desc;
    }
    const draft=()=>({name:name?.value.trim()||q.name,src:area.value});
    function saveDraft(){
      b.drafts??={};b.drafts[key]=draft();keep(s);explainLine();
    }
    area.oninput=saveDraft;area.onkeyup=()=>explainLine();area.onclick=()=>explainLine();
    if(name)name.oninput=saveDraft;
    function commit(go){
      const v=draft(),p=c.compile(v.src);
      if(p.msg&&go){choose(p.line);explainLine('Line '+p.line+' · '+p.msg);return;}
      if(v.src!==q.src){b.undo??={};b.undo[key]=q.src;}
      b.files[key]=v;
      if(b.drafts)delete b.drafts[key];
      s.on=true;keep(s);
      if(!go)return drawer();
      if(motor&&key===t.key)return trial();
      play(key);
    }
    function restore(){
      let old;
      if(b.hillOriginal?.[key])old=b.hillOriginal[key];
      else if(key==='gift')old=s.sent[0]?.file;
      else if(key==='reply')old={name:q.name,src:'move 5\ngrab\nmove -3'};
      else if(key==='round')old={name:q.name,src:'move mail\ngrab\nmove goal\ndrop'};
      else old=c.card(me(),c.files.indexOf(key));
      if(!old)return;
      area.value=old.src;if(name)name.value=old.name;
      saveDraft();choose(1);explainLine('A fresh copy is on the table. Keep it to replace the old one.');
    }
    function add(line){
      const lines=area.value.trimEnd().split('\n'),before=lines.at(-1).trim().toLowerCase()==='end';
      if(!lines[0]&&lines.length===1)lines.length=0;
      const n=lines.length-Number(before);
      lines.splice(n,0,line);
      const next=lines.join('\n');
      if(next.length>c.maxChars)return explainLine('The disk is full.');
      area.value=next;
      saveDraft();choose(n+1);
    }
    function flip(){
      const lines=area.value.split('\n');
      const at=lines.findIndex(x=>/^\s*move\s+-?\d+\s*$/i.test(x));
      if(at<0)return explainLine('Try “move 1” on its own line first.');
      lines[at]='move '+(-Number(lines[at].trim().split(/\s+/)[1]));
      area.value=lines.join('\n');saveDraft();choose(at+1);
      explainLine('Line '+(at+1)+' · '+lines[at]+'. With red on top, positive steps go right.');
    }
    function remove(){
      const lines=area.value.split('\n'),i=number()-1;lines.splice(i,1);area.value=lines.join('\n');saveDraft();choose(i+1);
    }
    keys(root,'saves',[['Keep & run',()=>commit(true),'run'],['Remove line',remove,'remove']]);
    keys(root,'shortcuts',motor?[
      ['Reverse first move',flip,'flip'],['＋ Drop',()=>add('drop'),'drop'],
      ['＋ Grab',()=>add('grab'),'grab'],['＋ Move one',()=>add('move 1'),'move']
    ]:[
      ['＋ Light',()=>add('stamp 4 5 1'),'stamp'],['＋ Note',()=>add('note 6'),'note'],
      ['＋ Wait',()=>add('wait 3'),'wait'],['＋ Button',()=>add('key k'),'key']
    ]);
    choose(n);
  }
  function guide(){
    const {verbs,ports}=C();
    const shape={r:'x',v:'2',c:'=',l:'again','*':'hello'};
    const samples={if:'if x = 2 again',do:'do again',peek:'peek x 2 3',point:'point 2 3',stamp:'stamp 2 3 1'};
    return fine('Numbers run from −9999 through 9999. Every letter a–z holds a number. All start at zero. Change a number in the examples to a letter, or read a port.')+
      fine('Read only · '+ports.join(', ')+'. At is the bird’s position. Mail follows the letter. On means the coil is live. Held means it’s carrying something.')+
      '<pre class="sp-list"># Make a new word\n:again\ndo wink\nkey k\ngo again\n:wink\nflip 2 3\nnote 4\nback</pre>'+
      Object.entries(verbs).map(([op,[args,tip]])=>'<div><code>'+esc(samples[op]||[op,...Array.from(args,k=>shape[k])].join(' '))+'</code> '+esc(tip)+'</div>').join('');
  }
  FarmLife.register({spool:home,'spool-bird':()=>work(),'spool-tray':correspondence});
  return {summary};
})();
