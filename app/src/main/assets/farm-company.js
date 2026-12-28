/* Back by Morning. Both little laptops live in the same company save.
   A job occupies company mornings, never wall-clock time or farm days.
   Routes are drawn on the street grid. The vans move a block per tick. */
'use strict';
window.FarmCompany=(()=>{
  const key='dispatch';
  const offer={id:key,name:'Back by Morning',job:'Founding engineers · two seats',days:4,pay:780,length:6,
    pitch:'“We need somebody to build the entire company in six weeks.”\n\n“How much of it have you built?”\n\n“We’ve got two vans.”',
    scope:'Three mornings, no meetings, and a piece of the company if the depot buys it.',
    note:'Six Fridays. Two sets of keys on the counter.'};
  // All characters, rates and prospects in this directory are fictional.
  const talent={
    ai:['Viv','Can you get a transcript out of a room with no signal?','Your partner can start the same day. There’s one meeting to come to. I hope it’s the last one.','yhwh','The transcript made it out of the elevator. The whole team wants the notebook.'],
    fund:['Nico','We keep attaching the right price to the wrong day.','Can you and your partner stay through four closes? I have a company T-shirt for each of you. Both are Medium.','think','It paired every trade with the right ticket. We’re taking it to the end of the row.'],
    director:['Lou','I need one of you to supervise the other one.','Yes, of course you can take turns. I’ll print the nameplates on both sides.','ancestral','Now I can find the intern who had that idea. He’s my boss.'],
    coop:['June','Can you keep a tally on the computer in our shed?','You can both come. Please shut the gate after you.','ix','The chickens ate the manual. We still have a copy on the box.']
  };
  const runs=[
    {title:'The machine at school',from:'Computer club',to:'School',gift:'an ix disk',
      streets:'A..../###.#/##..a/#.##./.....',due:[6],hint:'East along the top. Turn south before the last block.',
      intro:'A kid at the computer club put the entire machine on a disk. Ari has a computer at school, a very long cable and nothing to plug the cable into.',
      reply:'Ari unplugs the cable anyway. The screen lights up. HELLO. A small hand reaches for the keyboard. GOOD MORNING.',link:['school','Go to school']},
    {title:'One blue ear',from:'Mei',to:'Optimal',gift:'a rabbit on graph paper',
      streets:'....a/.###./..#../##.#./A....',due:[8],hint:'The short way follows the hem. Stay on the bottom row until the corner.',
      intro:'Mei has rolled up a sheet of graph paper. “If you find a little piece of blue pencil, that goes to the weaving room too.”',
      reply:'The paper springs shut on the table. We put a spool of thread on each corner. There’s a rabbit in the middle, with one blue ear.',link:['workshop','Visit the loom']},
    {title:'A quiet pot',from:'Cal',to:'Jo',gift:'a coffee timer',second:['Bea','Ms. Rose','the Sunday paper'],
      streets:'..B../.#.#./A...a/.#.#./..b..',due:[4,5],hint:'Both vans need the middle. Jason is due first. Set Ramya’s clock one tick later.',
      intro:'“You gave us a map,” says the driver. “Did you give the other fellow the same one?” Both vans have a dent in exactly the same place.',
      reply:'Bea rolls up the newspaper. Jo is trying to hear the timer from the far end of the counter. It takes a minute to realize how much she likes it quiet.'},
    {title:'Both sides of the page',from:'Mark',to:'Tabulate',gift:'eight beats',second:['Susie','Pip','the other side'],
      streets:'A.#.B/#...#/..#../#...#/b.#.a',due:[8,8],hint:'Both have to leave now. Let Jason take the lower street around the square. Ramya can cross above it.',
      intro:'Mark’s sheet music is on its way to the drummer. Susie finds a drawing on the back. Pip has been waiting all day for his train. Somebody runs to the copier.',
      reply:'Mark holds both sheets up to the light. The train has wheels for notes. He starts counting them and gets exactly the rhythm of a train.',link:['mark','Play a record']},
    {title:'The ferry bridge',from:'The ferry',to:'A reader',gift:'one account',second:['The library','The ferry','another account'],
      streets:'#A##B/#.##./#..../#.##./#b##a',due:[11,7],hint:'Headlights meeting between two blocks still count. Wait four ticks at Jason’s end until the second van leaves the bridge.',
      intro:'Two readers sent in corrections to the same page. Ramya wants to see both copies. The bridge is just wide enough for one van.',
      reply:'One copy says it rained for forty days. The other has a hundred and fifty days marked in blue. Ramya sharpens two pencils.',link:['we','Compare the accounts']},
    {title:'Nobody goes home empty',from:'IHOP',to:'The little house',gift:'a cake box',second:['The station','IHOP','a shift key'],
      streets:'A..#B/.#.#./..*../.#.#./b#..a',due:[9,8],hint:'Cross at the yellow post office. Jason travels north to south across it, a tick after Ramya passes west.',
      intro:'Both drivers have to pick up the last mail at the gold post office. One has a cake box. The other has a plastic key in a bag marked SHIFT.',
      reply:'There’s a slice missing from the cake. Under the lid someone has written, “For whoever gets up first.” The shift key fits Ramya’s laptop. The next line she types is all capitals.'},
    {title:'Two ends of the same street',from:'The old kitchen',to:'My room',gift:'a morning',second:['My room','The kitchen','a pair of slippers'],
      streets:'A...b/##.##/..*../.#.#./B...a',due:[8,11],hint:'Jason goes straight down the middle to the post office. The second van can follow three ticks later.',
      intro:'On the old map, the whole town fits between the kitchen and my room. Each van has to stop at the gold post office. I wonder why somebody put it on the third step.',
      reply:'In the box, two little paper shoes. One has a J underneath, one an R. The soles are nearly worn through. I put them together on the third step.',link:['capsule','Leave a letter']}
  ];
  for(const run of runs)run.grid=run.streets.replaceAll('/','');
  const extra=runs.length-1;
  const active=s=>s.job?.id===key;
  const count=n=>n?.done.slice(0,extra).filter(Boolean).length||0;
  function sign(s,shares){
    s.night={start:s.week,shares,draw:Math.floor(Math.random()*4),done:[],maps:[]};
  }
  function summary(s){
    const n=s.night;
    const nightRuns=count(n),nightService=!!n?.service;
    const schoolParcel=!!n?.done[0],loomParcel=!!n?.done[1],boughtMorning=!!s.stairs;
    // One saved draw per deal. A route repaired after the demonstration
    // helps the town but cannot change a bid the depot already received.
    const due=!!n?.shares&&n.start+7===s.week;
    const equity=due&&n.draw<Math.max(0,n.proved-3)?2400:0;
    const service=nightService?35:0,extraShift=n?.help===s.week?140:0;
    return {schoolParcel,loomParcel,boughtMorning,nightRuns,nightService,equity,service,extraShift};
  }
  function friday(s){
    const n=s.night;
    if(!n)return '';
    if(active(s)&&!n.done[s.week-n.start])
      return '<p class="dx-warning">The vans are still here. If you close the week now, this route will miss the trial. You can run it on your own time later.</p>';
    if(n.shares&&n.start+7===s.week)return '<p>The depot has written back. '+(summary(s).equity?'The sale went through. Your 4% adds 2,400 g to this week’s receipts.':'No sale. The shares paid nothing. The vans are still running.')+'</p>';
    return '';
  }
  function settle(s,row,event){
    const n=s.night;
    if(!n)return;
    const q=summary(s);
    row.service=q.service;row.extraShift=q.extraShift;row.equity=q.equity;
    if(active(s)){
      const i=s.week-n.start;
      row.note=n.done[i]?runs[i].reply:'A slip on the door. We’ll try again.';
      if(i===extra-1)n.proved=count(n);
    }
    if(n.shares&&n.start+7===s.week){
      n.sold=!!q.equity;
      row.note=(row.note?row.note+' ':'')+(n.sold?'The depot bought the company.':'The depot passed. No sale.');
      event('night-bid',n.sold?'The shares bought us a few more weeks together.':'No buyer for our shares. Somebody still needed a ride.');
    }
  }
  function banner(D){
    const {s,link,go}=D,n=s.night;
    let title='Back by Morning',note='Two laptops, two vans, six weeks';
    if(active(s)){
      const i=s.week-n.start;
      title='Night '+(i+1)+' · '+runs[i].title;
      note=n.done[i]?'Delivered · read the receipt':'The keys are on the counter';
    }else if(n){
      const due=n.start+7;
      title=n.service?'The night shift':count(n)===extra?'A key to the depot':'Second chances';
      note=n.shares&&s.week<=due?'The bid is due Friday of week '+due:count(n)+' of 6 routes open';
      if(FarmLife.get('age',3)===28&&n.service)note='A seventh map in the bottom drawer';
    }
    return link('<b>'+title+'</b><small>'+note+'</small>',()=>go('night-dispatch'),'nightlink');
  }
  function referral(D,job){
    const {s,btn,save,render,event}=D;
    const agent=talent[job.id];
    if(!agent)return '';
    const [name,ask,,project,thanks]=agent,rec=s.projects[project];
    if(s.referrals?.includes(job.id))return '<blockquote>'+name+'  “'+thanks+'”</blockquote>';
    const title=FarmDeskWork.projects.find(p=>p.id===project).name;
    return '<blockquote>'+name+'  “'+ask+'”</blockquote>'+
      (rec?.stage>=3?btn('Show them '+title,()=>{
        (s.referrals??=[]).push(job.id);rec.customers++;
        save();event('referral-'+job.id,'A client started using '+title+' every morning.');render();
      },'action'):btn('Try building '+title,()=>D.go('project',project)));
  }
  function page(D,id,q,i){
    if(id==='stairs'&&q.freeMorning)return stairs(D);
    if(!['night-run','night-dispatch','night-note'].includes(id))return null;
    const {s,go,btn,swap,link,save,event,session,back,travel}=D;
    const n=s.night,partner=FarmLife.role==='ramya'?'Jason':'Ramya';
    const bar=(...actions)=>'<div class="dx-bar">'+actions.join('')+'</div>';
    const ledge=()=>bar(btn('LD calendar',()=>go('company')),btn('Finish this week',()=>go('friday')));
    const desk=()=>'<canvas class="nx-desks" width="160" height="54" aria-label="Two desks in the window, a sleeping cat and the little vans"></canvas>';
    const scene=(title,body)=>({title,body:desk()+body,ready:root=>desks(root.querySelector('canvas'),q.nightRuns)});
    if(!n){
      const can=busy=>!s.job&&q.available>=busy;
      const take=shares=>{
        if(!can(offer.days-Number(shares))||s.night)return;
        s.job={id:key,short:shares,left:offer.length};
        sign(s,shares);
        save();event('night-start','We agreed to build a company in six weeks. They provided the vans.');swap('night-dispatch');
      };
      return scene('Back by Morning','<small>Founding engineers · Mira at the depot</small><h3>Six weeks from scratch</h3>'+
        '<p>'+offer.pitch+'</p><p>Get forgotten things across town at night. Each Friday, show the depot one route that works.</p>'+
        '<blockquote>'+partner+'  “What happens if we take part of it in shares?”</blockquote>'+
        '<p>4% of a possible 60,000 g sale, two weeks after the trial. The depot wants more than three working routes. It might pay nothing.</p>'+
        (s.job?'<p>Finish the current job first.</p>':
          (can(4)?btn('Both sign · 4 mornings · 780 g/week',()=>take(false),'wide'):'')+
          (can(3)?btn('Skip meetings · 3 mornings · 525 g/week + shares',()=>take(true),'wide'):
          '<p>You’ll need three or four free mornings. Try again next week.</p>'))+
        '<small>Six company weeks. You can still draw routes if all four mornings are booked.</small>'+ledge()+btn('Pass for now',back));
    }
    const current=active(s)?s.week-n.start:-1;
    const age28=FarmLife.get('age',3)===28;
    const allowed=Number.isInteger(i)&&i>=0&&i<runs.length&&(i===extra?age28&&n.service:current<0||i<=current);
    if(allowed&&id==='night-run')return board(D,runs[i],i);
    if(allowed&&id==='night-note'&&n.done[i]){
      const run=runs[i],letter=receipt(s,run,i);
      return {title:'Signed for',body:'<div class="dx-slip"><small>'+run.title+'</small><p>'+letter+'</p></div>'+
        (i===extra?'<p>'+(s.stairs?'On the inside, the date of their first free Monday. '+(s.stairs==='squeak'?'I remember the squeak.':'I remember pretending to be asleep.'):
          'Inside the lid somebody drew a little square for nine o’clock. It’s empty.')+'</p>':'')+
        bar(i===current?btn('Finish this week',()=>go('friday'),'action'):'',btn('Dispatch',()=>swap('night-dispatch')))+
        (run.link?travel(...run.link):'')+btn('Trace it again',()=>{delete session.practice;swap('night-run',i);})};
    }
    function launch(index){
      delete session.practice;
      go(n.done[index]?'night-note':'night-run',index);
    }
    function row(run,index){
      const done=n.done[index];
      return link('<b>'+(index+1)+' · '+run.title+'</b><small>'+(done?'Signed for':index===current?'Draw tonight’s route':index===extra?'Turn it over':'Catch up · 1 LD morning')+'</small>',()=>launch(index),'row');
    }
    let body='';
    if(current>=0){
      const run=runs[current];
      body='<small>Night '+(current+1)+' / 6 · '+(n.shares?'525 g and shares':'780 g')+' each week</small>'+
        '<h3>'+run.title+'</h3><p>'+run.intro+'</p>'+btn(n.done[current]?'Read the receipt':'Draw tonight’s route',()=>launch(current),'action')+
        (n.done[current]?btn('Finish this week',()=>go('friday')):'');
    }else{
      if(n.shares){
        const bid=n.sold===undefined?'The depot saw '+n.proved+' working routes. It will write back on Friday of week '+(n.start+7)+'.':
          n.sold?'The depot bought it. Our share came to 2,400 g.':'The depot passed. The shares never paid a thing.';
        body+='<p>'+bid+'</p>';
      }
      if(q.nightRuns<extra){
        body+='<h3>The things still here</h3><p>'+partner+' has a spare set of keys. You can deliver the missing parcels. Each one takes a morning away from LD.</p>';
      }else if(!n.service){
        body+='<h3>One key left</h3><p>Jo slides a key across the counter. The neighborhood wants to keep the vans running. They can pay 35 g a week for the software.</p>'+
          btn('Leave the key at the café',()=>{n.service=true;save();event('night-service','Jo keeps the spare key by the coffee pot. The night shift belongs to the town.');D.render();},'action');
      }else{
        const turn=(s.week-n.start)%4;
        const favors=['Jo needs a tray back before the dough rises.','Someone at preschool has forgotten which day is pajama day. Bring both.','Bea has printed a tiny correction for every copy of the paper.','Cal replaced the vans’ bells with one button marked “Shhh.”'];
        body+='<h3>The night shift</h3><p>'+favors[turn]+'</p>'+
          (q.extraShift?'<small>Covered. 140 g on Friday.</small>':q.available?btn('Take a shift · 1 morning · 140 g',()=>{
            if(n.help===s.week)return;
            n.help=s.week;s.used++;save();D.render();
          },'action'):'<small>There are no spare mornings this week.</small>');
        if(age28)body+='<p>A seventh map in the bottom drawer. The paper has gone soft at the folds.</p>'+row(runs[extra],extra);
        else body+='<p>There’s a map with “Luna, 28” in the bottom drawer.</p>'+travel('years','Follow the map to the diner');
      }
    }
    const history=runs.slice(0,current<0?extra:current).map(row).join('');
    return scene('Back by Morning',body+ledge()+(history?'<h3>On the clipboard</h3>'+history:''));
  }
  function receipt(s,run,i){
    const town=FarmLife.get('regulars',{});
    if(i===2&&town.coffee==='chalk')return 'Jo has Cal’s alarm in a drawer. She uses the back of the box to prop up her little slate. She asks the driver to bring more chalk.';
    if(i===2&&town.coffee==='clock')return 'Jo lifts up the clock. She can see its big numbers in the mirror over the ovens. Cal is timing the trip back.';
    if(i===1&&FarmLife.get('wrap'))return 'Mei holds the graph paper against the wrap. “Look where the ears meet.” Luna finds the same rabbit all the way along the edge.';
    if(i===0&&s.projects.ix?.stage>=3)return 'HELLO. It’s our copy of ix. Ari has added the name of everyone in computer club before the prompt. It takes a whole screen to say hello.';
    return run.reply;
  }
  const captains=['Jason','Ramya'],lights=['#ffd373','#7af1df'];
  const square=cell=>'ABCDE'[cell%5]+(1+Math.floor(cell/5));
  const xy=cell=>[cell%5*32+16,Math.floor(cell/5)*32+16];
  const adjacent=(a,b)=>Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5))===1;
  const at=(m,j,time)=>m.paths[j]?.[time-m.wait[j]];
  function simulate(run,m){
    let end=0;
    for(const [j,path] of m.paths.entries()){
      if(run.grid[path.at(-1)]!=='ab'[j])return {error:'Finish '+captains[j]+'’s road at the matching house.'};
      if(run.grid.includes('*')&&!path.includes(run.grid.indexOf('*')))return {error:captains[j]+' still needs to stop at the gold post office.'};
      const eta=m.wait[j]+path.length-1;
      if(eta>run.due[j])return {error:captains[j]+' gets there '+(eta-run.due[j])+' late. Try a shorter road or an earlier start.'};
      end=Math.max(end,eta);
    }
    if(m.paths.length===2)for(let t=1;t<=end;t++){
      const a=at(m,0,t),b=at(m,1,t);
      if(a===undefined||b===undefined)continue;
      if(a===b)return {end:t,error:'Both vans reach '+square(a)+' at tick '+t+'. Give one a head start.'};
      if(a===at(m,1,t-1)&&b===at(m,0,t-1))
        return {end:t-.5,error:'Headlights meet between '+square(a)+' and '+square(b)+'. Leave more time between starts.'};
    }
    return {end};
  }
  function board(D,run,i){
    const {s,btn,save,event,swap,session}=D;
    const n=s.night,practice=!!n.done[i],catchUp=!practice&&i<extra&&s.week>n.start+i;
    if(practice&&session.practice?.index!==i)session.practice={index:i,copy:structuredClone(n.maps[i])};
    const m=practice?session.practice.copy:(n.maps[i]??={});
    const k=run.due.length;
    const initial=()=>({selected:0,paths:run.due.map((_,j)=>[run.grid.indexOf('AB'[j])]),wait:[0,0]});
    if(!m.paths)Object.assign(m,initial());
    const controls=run.due.map((_,j)=>'<button type="button" data-nx-user="'+j+'"><b>'+['■ ','◆ '][j]+captains[j]+'</b><span></span></button>').join('');
    const grid=Array.from(run.grid,(tile,c)=>{
      const name=({A:'Jason’s van',B:'Ramya’s van',a:'Jason’s destination',b:'Ramya’s destination','#':'Closed','*':'Post office'})[tile]||'Road';
      return '<button type="button" data-nx-cell="'+c+'" aria-label="'+name+' '+square(c)+'"'+(tile==='#'?' disabled':'')+'></button>';
    }).join('');
    const clock=k===2?'<button type="button" data-nx-wait></button>':'';
    const launch=practice?'Replay':catchUp?'Run · 1 morning':k===2?'Send both':'Send van';
    const body='<div class="nx-board"><div class="nx-users">'+controls+'</div>'+
      '<div class="nx-map"><canvas width="160" height="160" aria-hidden="true"></canvas><div class="nx-grid">'+grid+'</div></div>'+
      '<div class="nx-tools"><button type="button" data-nx-undo>Undo</button>'+clock+
      '<button type="button" class="dx-action" data-nx-go>'+launch+'</button></div>'+
      '<div class="nx-msg" role="status"></div><details><summary>Help &amp; hint</summary>'+
      '<p>Draw from each van to the house with its mark. Each block takes one tick. Tap an earlier block to go back.</p>'+
      (k===2?'<p>Tap a name to switch laptops. “Wait” delays just that van. Cycle past four to reset. Vans can use the same street at different times.</p>':'')+
      '<blockquote>'+run.hint+'</blockquote><button type="button" data-nx-reset>Clear this map</button></details>'+
      btn('Dispatch',()=>swap('night-dispatch'))+'</div>';
    function ready(root){
      const el=root.querySelector('.nx-board'),canvas=el.querySelector('canvas'),d=canvas.getContext('2d');
      const ground=document.createElement('canvas');ground.width=ground.height=160;
      paintTown(ground,run,i);
      const users=Array.from(el.querySelectorAll('[data-nx-user]'));
      const cells=Array.from(el.querySelectorAll('[data-nx-cell]'));
      const status=el.querySelector('.nx-msg'),clock=el.querySelector('[data-nx-wait]');
      const send=el.querySelector('[data-nx-go]');
      let rolling=false;
      function paint(t){
        d.drawImage(ground,0,0);
        paintRoutes(d,m,t);
      }
      function refresh(message){
        const j=m.selected;
        for(const [r,b] of users.entries()){
          b.setAttribute('aria-pressed',String(r===j));
          b.querySelector('span').textContent=(m.paths[r].length-1+m.wait[r])+' / '+run.due[r]+' ticks';
        }
        for(const [c,b] of cells.entries()){
          b.setAttribute('aria-pressed',String(m.paths[j].includes(c)));
          const ourEnd=m.paths[j].at(-1),other=j?'Aa':'Bb';
          const next=adjacent(c,ourEnd)&&run.grid[c]!=='#'&&
            !'ab'.includes(run.grid[ourEnd])&&!other.includes(run.grid[c])&&!m.paths[j].includes(c);
          b.classList.toggle('nx-next',next);
          b.setAttribute('aria-description',next?'Reachable in one tick':m.paths[j].includes(c)?'Tick '+(m.paths[j].indexOf(c)+m.wait[j]):'');
        }
        if(clock)clock.textContent='Wait +'+m.wait[j];
        const [from,to,gift]=j?run.second:[run.from,run.to,run.gift];
        const done=run.grid[m.paths[j].at(-1)]==='ab'[j];
        const help=done&&k===2&&m.paths[1-j].length===1?'Pass to '+captains[1-j]+' or tap their name.':
          done?'Ready for a test run.':run.grid.includes('*')?'Go through the gold post office.':'Tap adjoining blocks toward the matching house.';
        status.textContent=message||from+' → '+to+' · '+gift+'. '+help;
        paint();
      }
      function update(message){
        if(!practice)save();
        refresh(message);
      }
      function tap(c){
        if(rolling)return;
        const j=m.selected,path=m.paths[j],tile=run.grid[c],index=path.indexOf(c);
        if(tile==='AB'[1-j]){m.selected=1-j;update();return;}
        if(tile==='ab'[1-j])return refresh('That’s the other address. Switch laptops to draw that route.');
        if(index!==-1){path.length=index+1;update();return;}
        if(run.grid[path.at(-1)]==='ab'[j])return refresh('Tap an earlier block to change this road.');
        if(!adjacent(c,path.at(-1))||tile==='#')return refresh('Take one block at a time from '+square(path.at(-1))+'.');
        path.push(c);update();
      }
      for(const [j,b] of users.entries())b.onclick=()=>{if(rolling)return;m.selected=j;update();};
      for(const [c,b] of cells.entries())b.onclick=()=>tap(c);
      if(clock)clock.onclick=()=>{if(rolling)return;m.wait[m.selected]=(m.wait[m.selected]+1)%5;update();};
      el.querySelector('[data-nx-undo]').onclick=()=>{
        if(rolling)return;
        const path=m.paths[m.selected];if(path.length>1)path.pop();update();
      };
      el.querySelector('[data-nx-reset]').onclick=()=>{if(rolling)return;Object.assign(m,initial());update();};
      send.onclick=()=>{
        if(rolling)return;
        if(catchUp&&FarmDeskWork.summary(s).available<1)return refresh('Keep this road. Try it next week with one free morning.');
        const {error,end}=simulate(run,m);
        if(!end)return refresh(error);
        rolling=true;send.disabled=true;
        const start=performance.now(),speed=matchMedia('(prefers-reduced-motion: reduce)').matches?0:190;
        function frame(){
          if(!el.isConnected||!modal.open)return;
          const t=speed?Math.min(end,(performance.now()-start)/speed):end;
          status.textContent='Tick '+Math.floor(t)+' · '+(k===2?'Two drivers on the line.':'On the road.');
          paint(t);
          if(t<end)return requestAnimationFrame(frame);
          if(error){rolling=false;send.disabled=false;status.textContent=error;return;}
          if(!practice&&!n.done[i]){
            if(catchUp)s.used++;
            n.done[i]=true;
            save();event('dispatch-'+i,'Back by Morning · '+run.title+'. '+receipt(s,run,i));
          }
          swap('night-note',i);
        }
        frame();
      };
      refresh();
    }
    return {title:run.title,body,ready};
  }

  // Each street is 32 art pixels. The road beneath both routes is cached once
  // per page, leaving just the vans and their lights to animate on a phone.
  const ink='#161931',pearl='#fff1cc';
  function paintTown(canvas,run,index){
    const {rect:r,ellipse:e,poly:f}=FarmArt.brush(canvas.getContext('2d'));
    const noise=(j,s)=>FarmArt.noise(j,index,s);
    const grid=run.grid;
    r(0,0,160,160,'#1f304b');
    function tree(x,y,size){
      e(x,y+3,size,2,ink);r(x-1,y-3,3,6,'#a9634b');
      e(x,y-6,size,size,ink);e(x,y-7,size-1,size-1,'#23605e');e(x-1,y-9,size-2,size-3,'#37817a');r(x-2,y-11,2,1,'#72b987');
    }
    function house(x,y,who){
      const roof=['#b85440','#3a7893','#a7793d'][who],trim=lights[who]||pearl;
      e(x,y+9,13,3,'#141a30');r(x-10,y-3,21,13,ink);r(x-9,y-3,19,12,'#d47e55');r(x-8,y-2,16,10,'#f6bf77');
      r(x-2,y+1,5,8,ink);r(x-1,y+2,3,7,roof);
      for(const u of [-7,4]){r(x+u,y,4,5,'#643548');r(x+u+1,y+1,2,3,pearl);}
      r(x+4,y-11,4,8,ink);r(x+5,y-10,2,5,'#c86a59');
      f([[x-13,y-2],[x,y-14],[x+13,y-2]],ink);
      f([[x-11,y-3],[x,y-13],[x+11,y-3]],roof);
      r(x-11,y-3,23,1,trim);r(x-9,y+10,19,1,trim);
      e(x,y-6,6,6,ink);mark(r,f,x,y-6,who);
    }
    for(const [c,tile] of Array.from(grid).entries()){
      const [x,y]=xy(c);
      r(x-16,y-16,32,32,noise(c,0)%2?'#284864':'#274560');
      r(x-15,y-15,30,30,'#1d344d');r(x-14,y-14,28,27,'#2e6060');
      for(let k=0;k<14;k++)r(x-13+noise(c,k+2)%26,y-13+noise(c,k+19)%25,2,1,k%2?'#336f68':'#2c565f');
      if(tile==='#'){
        if(noise(c,3)%3===0){
          r(x-10,y-10,20,21,'#153856');r(x-12,y-7,24,14,'#23516b');
          for(let j=0;j<6;j++)r(x-9+noise(c,j)%14,y-6+j*2,3,1,'#47909b');
          tree(x+6,y+11,5);
        }else{tree(x,y-3,6);tree(x-7,y+10,6);tree(x+7,y+9,7);}
        continue;
      }
      for(const n of [c-5,c+1,c+5,c-1])if(adjacent(c,n)&&grid[n]&&grid[n]!=='#'){
        const [u,v]=xy(n),dx=(u-x)/2,dy=(v-y)/2;
        r(Math.min(x,x+dx)-6,Math.min(y,y+dy)-6,13+Math.abs(dx),13+Math.abs(dy),ink);
        r(Math.min(x,x+dx)-5,Math.min(y,y+dy)-5,11+Math.abs(dx),11+Math.abs(dy),'#586283');
      }
      if(noise(c,2)%3===0)tree(x-10,y+10,4);
      else{
        e(x+10,y-9,5,5,'#ed9d4c28');r(x+10,y-9,1,7,ink);r(x+9,y-10,3,3,'#ffe799');
      }
    }
    for(const [c,tile] of Array.from(grid).entries()){
      const [x,y]=xy(c);
      if('ab*'.includes(tile))house(x,y,'ab*'.indexOf(tile));
      if('AB'.includes(tile)){e(x,y,12,12,ink);e(x,y,11,11,lights['AB'.indexOf(tile)]);e(x,y,10,10,'#41384e');}
    }
  }
  function mark(r,f,x,y,j){
    if(j===0)r(x-3,y-3,7,7,lights[0]);
    else if(j===1)f([[x-5,y],[x+.5,y-5],[x+6,y],[x+.5,y+5]],lights[1]);
    else {r(x-4,y-3,9,7,lights[0]);for(let u=0;u<4;u++){r(x-4+u,y-3+u,1,1,ink);r(x+4-u,y-3+u,1,1,ink);}}
  }
  function van(p,x,y,j){
    const {rect:r,ellipse:e,poly:f}=p;
    const c=lights[j];
    e(x,y+6,10,3,'#111431');r(x-10,y-8,16,14,ink);r(x+6,y-4,3,10,ink);r(x+9,y,2,6,ink);
    r(x-9,y-7,13,11,j?'#266977':'#a34e42');r(x-9,y-7,13,1,c);
    r(x+5,y-3,3,7,c);r(x+5,y-3,2,3,'#6da0b6');r(x+8,y+1,2,3,c);
    r(x+9,y+1,2,2,pearl);r(x-9,y+1,1,2,'#ff7973');
    mark(r,f,x-3,y-2,j);
    for(const u of [-5,6]){e(x+u,y+5,3,3,ink);e(x+u,y+5,1,1,'#c4cad2');}
  }
  function paintRoutes(d,m,time){
    const p=FarmArt.brush(d),{rect:r,ellipse:e}=p;
    for(const [j,path] of m.paths.entries()){
      const offset=j?2:-2;
      for(let step=1;step<path.length;step++){
        const [x,y]=xy(path[step-1]),[u,v]=xy(path[step]);
        for(let k=0;k<32;k++){
          if(j&&k%8>=5)continue;
          r(x+(u-x)*k/32+offset-1,y+(v-y)*k/32+offset-1,3,3,lights[j]);
        }
      }
      if(time===undefined&&path.length>1&&j===m.selected){
        const [x,y]=xy(path.at(-1));e(x,y,5,5,ink);e(x,y,3,3,lights[j]);
      }
    }
    for(const [j,path] of m.paths.entries()){
      const t=Math.min(path.length-1,Math.max(0,(time||0)-m.wait[j]));
      const k=Math.floor(t),[x,y]=xy(path[k]),[u,v]=xy(path[k+1]??path[k]);
      d.save();
      d.translate(Math.round(x+(u-x)*(t-k)),Math.round(y+(v-y)*(t-k)));
      if(u<x)d.scale(-1,1);
      van(p,0,0,j);
      d.restore();
    }
  }
  function desks(canvas,runs){
    const d=canvas.getContext('2d'),p=FarmArt.brush(d),{rect:r,ellipse:e,poly:f}=p;
    r(0,0,160,54,'#34304b');
    for(let i=0;i<4;i++)r(2,1+i*6,156,6,['#203758','#455281','#845477','#cb7263'][i]);
    e(101,9,6,6,'#ffe990');e(103,7,5,5,'#43527e');
    for(let i=0;i<25;i++)r(FarmArt.noise(i,2)%158,2+FarmArt.noise(i,0)%14,1,1,pearl);
    for(let i=0;i<15;i++){
      const x=i*11,y=13+FarmArt.noise(i,6)%11;
      r(x,y,10,28-y,'#342d49');f([[x-2,y],[x+5,y-5],[x+12,y]],'#342d49');
      r(x+2,y+1,2,3,i%2?'#ffd986':'#9b6865');
    }
    r(0,28,160,1,'#e98b64');
    van(p,62,25,0);van(p,88,25,1);
    for(const x of [0,41,115,156]){r(x,0,4,35,ink);r(x+1,0,1,35,'#a45f4d');}
    r(0,33,160,21,'#76434a');r(0,34,160,3,'#ce7c56');r(0,46,160,8,'#573049');
    for(const [j,x] of [15,112].entries()){
      r(x,17,33,23,ink);r(x+2,19,29,19,'#143547');r(x+3,20,27,2,lights[j]);
      for(let i=0;i<5;i++)r(x+4+(i%2)*3,24+i*2,5+FarmArt.noise(j,i)%12,1,i%3?lights[j]:pearl);
      r(x+5,34,2,2,pearl);
      f([[x,39],[x+33,39],[x+37,44],[x-4,44]],'#98a4aa');r(x-4,44,41,2,ink);
      for(let i=0;i<3;i++)r(x+1-i,40+i,31+i*2,1,i===1?'#aa9c9a':'#565e6a');
      const u=j?100:52;r(u,32,8,11,ink);r(u+1,33,6,9,lights[j]);r(u+1,33,6,1,'#6a3b47');
    }
    // Solomon is lying right on the warm power supply.
    e(80,44,16,3,'#4a3044');e(81,39,13,6,ink);e(81,39,12,5,'#e28045');
    for(let j=0;j<3;j++)r(80+j*4,34,2,3,'#ad462c');
    f([[65,40],[65,31],[69,35],[74,35],[78,31],[78,40]],'#e78843');
    e(71,40,7,5,'#f5a255');r(66,39,3,1,ink);r(73,39,3,1,ink);r(70,41,2,1,ink);
    e(76,44,4,1,pearl);e(93,42,3,2,'#ffb55f');
    for(let i=0;i<extra;i++)r(63+i*6,49,4,2,runs>i?lights[0]:'#987476');
  }

  // The pay-off is a playable, completely ordinary walk downstairs. No clock
  // or resident is moved. This is a memory and can be revisited from LD.
  function stairs(D){
    const {s,session,save,event,btn,render,swap}=D;
    const walk=session.downstairs??={step:0};
    const level=walk.step,done=level===5;
    const line=['The room is already light. The alarm is still set for a meeting that doesn’t exist.',
      'Ramya is awake. One eye is open. “Did you turn yours off?”',
      'It’s the third step. It’s always the third step.',
      walk.creak?'Somebody upstairs says “I heard you.”':'A little voice from upstairs. “I didn’t hear you.”',
      'The two of you stand on the last step. You can hear the coffee finishing.',
      walk.creak?'Three cups. One has milk in it. Almost every drop is on the table.':'Three cups. A tiny hand silently puts a fourth one next to them.'][level];
    function next(skip=false){
      if(level===2)walk.creak=!skip;
      if(++walk.step===5&&!s.stairs){
        s.stairs=walk.creak?'squeak':'quiet';save();
        event('bought-morning','We went downstairs. The whole morning was ours.');
      }
      render();
    }
    const choices=done?btn('Pull out a chair',()=>{delete session.downstairs;swap('coffee');},'action'):
      level===2?btn('Step on it',()=>next())+btn('Step over it',()=>next(true)):
      btn(['Turn off the alarm','Go downstairs','','One more step','Pour the coffee'][level],()=>next(),'action');
    return {title:'The first morning',body:'<canvas width="160" height="91" aria-label="The morning sun follows two people down the stairs"></canvas>'+
      '<p>'+line+'</p><div class="dx-bar">'+choices+'</div>',ready:root=>{
      const d=root.querySelector('canvas').getContext('2d'),{rect:r,ellipse:e,poly:f}=FarmArt.brush(d);
      r(0,0,160,91,'#f8c37b');
      for(let x=0;x<160;x+=8)r(x,0,2,70,'#f0b779');
      r(0,71,160,20,'#ac6048');r(0,70,160,4,'#744044');
      for(let y=75;y<91;y+=5)r(0,y,160,1,'#db8955');
      r(92,5,60,40,'#915043');r(94,7,56,36,'#ffecb1');r(95,8,54,33,'#8bc4bd');
      for(let i=0;i<5;i++)e(95+i*12,36,9,5,'#72a465');
      e(135,17,8,8,'#fff6ba');r(92,23,60,3,'#965240');r(121,6,3,38,'#965240');r(90,44,64,3,'#673c40');
      f([[94,44],[148,44],[100,91],[25,91]],'#ffffa957');
      for(let j=0;j<6;j++){
        const x=15*j,y=35+9*j;
        r(0,y,x+28,11,'#754141');r(0,y+2,x+27,7,'#c77343');
        r(0,y,x+29,2,'#f19b54');r(x+28,y,2,4,'#6f403c');
      }
      for(let j=0;j<4;j++){
        const x=8+j*17,y=33+10*j;r(x,y,3,23,'#6d3844');r(x+1,y,1,22,'#ce7e48');
      }
      for(const [j,who] of ['ramya','jason'].entries()){
        const step=Math.max(0,level-1+j),x=10+step*15+(level===0?j*14:0);
        const person=FarmSprites.create(AvatarMaker.namedPreset(who,j?'Male':'Female'));
        d.drawImage(person.frame(done?'right':'down',step%2),x-11,3+step*9);
      }
      r(110,63,45,19,'#774345');r(112,65,41,14,'#d59258');
      r(112,65,41,2,'#ffce80');r(110,78,45,2,'#9a593e');
      for(const u of [110,152])r(u,81,3,9,'#603845');
      for(const [j,x] of [115,133,124,143].entries()){
        if(j>1&&(!done||j===3&&walk.creak))break;
        const y=j<2?59:68,c=[lights[0],lights[1],pearl,'#e4867d'][j];
        e(x+3,y+7,6,2,'#a56743');e(x+7,y+3,3,3,'#6b3641');e(x+7,y+3,2,2,c);e(x+7,y+3,1,1,'#9c684a');
        r(x-1,y-1,9,9,'#6b3641');r(x,y,7,7,c);r(x+1,y,5,2,j<2?'#683641':'#fffbe7');r(x+1,y+2,1,4,pearl);
        if(j<2&&level>2)for(let k=1;k<=6;k++)r(x+(k<4?2:3),y-k-2,2,1,'#fff9c790');
      }
      if(done&&walk.creak)e(137,74,6,1,pearl);
      if(done){r(152,71,8,5,'#cd6650');e(150,73,3,2,'#fcd19c');r(147,72,3,1,'#ffe9a9');}
    }};
  }
  FarmLife.register({'night-dispatch':()=>FarmDesk.open('night-dispatch')});
  return {offer,active,talent,summary,friday,settle,banner,referral,page};
})();
