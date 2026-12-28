/* The bottom drawer of the game laptop. The inbox, file viewer, model, Forge
   and the three little computers all use the same offline story save. */
'use strict';
window.FarmCorrespondence=(()=>{
  const machines=['turing','kleene','gates'];
  const names=['Jaimie','Daniel','Cook','You','Pianist'];
  const ink='#29223b',paper='#ffefbf',gold='#ffc865',mint='#7dd4c4',rose='#e97662',wood='#975640';
  const host=s=>machines.includes(s.host)?s.host:'turing';
  const week=s=>(s.week||1)+(s.mail?.offset||0);
  const stamp=n=>new Date(Date.UTC(2026,11,28+7*(n-1))).toLocaleDateString('en-US',{month:'short',year:'numeric',timeZone:'UTC'});
  const caption=(from,what)=>'<div class="cp-post"><small>'+esc(from)+'</small><p>'+esc(what)+'</p></div>';
  const bar=(...items)=>'<div class="dx-bar">'+items.join('')+'</div>';
  const canvas=(h,label)=>'<canvas class="cp-art" width="160" height="'+h+'" role="img" aria-label="'+escAttr(label)+'"></canvas>';
  const clip=(paper,route)=>({text:paper,path:route});
  function switchTo(D,name){
    if(!machines.includes(name))return false;
    D.s.host=name;D.session.cwd='/';D.save();return true;
  }
  function volume(s){
    const b=s.drawer||{},device=host(s);
    const files={
      turing:{
        '2014':'A napkin, folded in half\nFour people, one conversation. I pulled up another chair.',
        'rule':'ruler v.1\nI wrote a program to draw tick marks. I needed it once, to draw tick marks.'
      },
      kleene:{
        '2017':'Two photographs. No captions.\nI kept this machine because I couldn’t remember what I’d forgotten to copy.',
        'clock':'Eight people at dinner.\nEach person sees two neighbors and knows nothing about the rest of the table.'
      },
      gates:{
        '2016':'Office hours, by appointment\nI assume a few of you will find me even without an appointment.',
        'lunch':'IHOP inside IHOP\nI told it to draw the computer on the table.'
      }
    }[device];
    const links={2014:'five-chairs',rule:'ruler',2017:'lost-photo',clock:'model',2016:'handout',lunch:'recursive'};
    const disk=Object.fromEntries(Object.entries(files).map(([name,data])=>[name,clip(data,links[name])]));
    if(device==='kleene')disk.queue=clip('One page waiting\nDraft · 2017\nOut of paper','print-queue');
    if(b.published)disk.paper=clip(manuscript(s),'five-chairs');
    if(b.cycles)disk.experiment=clip('Observation log\n'+Object.entries(b.cycles).map(([n,seq])=>n+' needed   '+seq.join('   ')).join('\n'),'model');
    if(b.repaired)disk.cubes=clip(handoutText(b),'handout');
    return disk;
  }
  const notices={'five-chairs':['daniel','review'],'lost-photo':['photoMail'],ruler:['pr']};
  function waiting(s,path){
    const b=s.drawer||{},now=week(s);
    return (notices[path]||[]).filter(field=>b[field]&&now>=b[field]&&!b.opened?.includes(field));
  }
  const badge=s=>Object.keys(notices).some(path=>waiting(s,path).length)?'Bottom drawer •':'Bottom drawer';
  function related(D,id){
    const link={
      four:['five-chairs','Jaimie’s paper'],weather:['five-chairs','The experiment log'],
      seminar:['five-chairs','The manuscript'],mentor:['five-chairs','On Leda’s desk'],
      student:['handout','Her question about cubes'],two:['lost-photo','The other table'],
      whistle:['lost-photo','The picture with the chairs'],star:['ruler','Follow the open issue']
    }[id];
    return link?D.btn(link[1],()=>D.go(link[0]),'drawer'):'';
  }
  function tracker(D){
    const b=D.s.drawer||{};
    const label=b.installed?'The fifth chair · installed':b.merged?'A build for the phone':
      b.pr?'The pull request · '+(week(D.s)>=b.pr?'a reply':'waiting'):'ruler · The fifth chair is missing';
    return D.btn(label,()=>D.go('ruler'),'drawer');
  }
  function relic(s){
    const b=s.drawer;
    if(!b?.published&&!b?.installed&&!b?.aligned)return null;
    return {file:'napkin',title:'The extra chair',kind:'A folded sheet',by:'A booth at the back',to:'old-mail',link:'Open the bottom drawer',lines:[
      'There was always an extra chair. I thought it was for a jacket.',
      b.aligned?'Two pictures held together with tape. Same wet pavement. I can see Dad’s shoulder in one picture, the edge of somebody else’s camera in the other.':'There are two marks where someone set a glass down. Nobody thought to label them.',
      b.published?'This is the napkin that turned into their paper. He kept the bit with the butter on it.':b.installed?'I sit at the fifth chair on his phone. Somebody has already ordered me a pancake.':'A little circle in the margin. Five dots, one of them in a different color.']};
  }
  function later(D,at,label='Next postmark'){
    const gap=at-week(D.s);
    if(gap<=0)return '';
    return D.btn(label+' · +'+gap+' weeks',()=>{
      const m=D.s.mail??={records:{},offset:0};
      m.offset+=Math.max(0,at-week(D.s));
      D.save();D.render();
    },'wide')+'<small>Only the letters move forward.</small>';
  }
  function page(D,id,arg){
    if(id==='print-queue')return {title:'Print queue',body:caption('2017 · one job waiting','There’s a sheet folded in half in the bottom drawer.')+
      bar(D.travel('paper-queue','Feed it through'),D.btn('Put it back',D.back))};
    if(!['switchboard','old-mail','five-chairs','relay','abstract','lost-photo','handout','ruler','inside'].includes(id))return null;
    const {s,btn,link,go,render,save}=D;
    const b=s.drawer??={};
    if(id==='switchboard'){
      const captions=['A worn circle where a cup used to go.','There is a picture caught in the hinge.','Five chairs scratched into the lid.'];
      const chosen=machines.indexOf(host(s));
      return {title:'Three computers',body:canvas(67,'Three family laptops on the table')+
        '<div class="cp-hosts">'+machines.map((name,i)=>btn(name,()=>{
          switchTo(D,name);render();
        },i===chosen?'action':'')).join('')+'</div>'+
        '<pre class="cp-boot">ix    '+host(s)+'\n/@    local disk\n/desk shared work</pre><p>'+captions[chosen]+'</p>'+
        bar(btn('Open /@',()=>go('files','/@'),'action'),btn('Terminal',()=>go('terminal')),btn('Desktop',D.home),
          chosen===1?btn('One page waiting',()=>go('print-queue')):''),
        ready:root=>{computers(root.querySelector('canvas'),chosen);}};
    }
    if(id==='old-mail'){
      const rows=[
        ['five-chairs',b.published?'The fifth chair':'One more chair',b.published?'The paper · '+stamp(b.published):'Jaimie & Daniel · the dinner experiment'],
        ['handout','An attachment from 2016',b.repaired?'Plain text · the third dimension':'A syllabus that won’t open'],
        ['lost-photo','Two pictures, four feet apart','Isha · the Tuesday group'],
        ['drafts','Started years ago','An envelope with no address'],
        ['ruler','The missing tick','A stranger on the code forge']
      ];
      if(b.installed)rows.push(['recursive','Inside the little phone','Try the extra chair at IHOP']);
      return {title:'Bottom drawer',body:canvas(45,'A napkin, a disk and a stack of photographs')+
        rows.map(([path,title,detail])=>link('<b>'+title+'</b><small>'+(waiting(s,path).length?'New reply · ':'')+detail+'</small>',()=>go(path),'relic')).join('')+
        bar(btn('All mail',()=>go('mail')),btn('Other laptops',()=>go('switchboard'))),
        ready:root=>drawer(root.querySelector('canvas'))};
    }
    const opened=waiting(s,id);
    if(opened.length){(b.opened??=[]).push(...opened);save();}
    if(id==='five-chairs')return paperTrail(D,b);
    if(id==='relay')return relay(D,b);
    if(id==='abstract')return abstract(D,b);
    if(id==='handout')return handout(D,b);
    if(id==='lost-photo')return photograph(D,b);
    return forge(D,b,id);
  }

  // Jaimie's sketch has a testable claim. A conversation can split even if
  // everybody eventually hears the same story. People keep what they heard.
  function paperTrail(D,b){
    const {s,btn,save,event,render,go,travel}=D;
    const now=week(s),both=b.cycles?.[1]&&b.cycles[2];
    let body=canvas(54,'A paper napkin and a sketch of two groups');
    if(b.published){
      body+=caption('Jaimie · '+stamp(b.published),'Congratulations. They kept the joke about the bread. I went through the proofs looking for it before I checked my name.')+
        '<div class="dx-slip"><p>'+esc(manuscript(s))+'</p></div>'+
        bar(btn('See the saved copy',()=>go('files','/@')),btn('A student wrote',()=>go('handout')));
    }else if(b.review){
      if(now<b.review)body+=caption('You · '+stamp(b.review-5),'Here it is. Three sentences. I think this could have been a napkin.')+later(D,b.review);
      else body+=caption('Jaimie · proofs','They want us to add a limitation. I’ve written “We only ate dinner once.” Can you check the byline?')+
        '<p>'+esc(byline(s))+'</p>'+bar(btn('Send back the proofs',()=>{
          b.credit=byline(s);b.published=now;save();event('napkin-published','Jaimie wrote back. They left the joke in.');render();
        },'action'),btn('Change the credit',()=>go('dinner')));
    }else if(!b.split){
      body+=caption('Jaimie · 2014','I found the napkin. There are four people on it. Why do I remember there being two conversations?')+
        btn('Pull up another chair',()=>go('dinner'),'action');
    }else if(!b.heard){
      body+=caption('Jaimie · a pencil mark','All five remembered both halves of the joke. Doesn’t that mean we were in the same conversation?')+
        btn('Try it with five people',()=>go('relay'),'action');
    }else if(!b.daniel){
      body+=caption('Jaimie · in the margin','All five got the joke. Did you ever show Daniel how you did that?')+
        sendSketch(D,b);
    }else if(now<b.daniel){
      body+=caption('You · an old thread','They can get two halves of a joke at two different tables. Daniel, what would that look like if all I saw was people laughing?')+
        later(D,b.daniel,'Check after a few months');
    }else if(!both){
      body+=caption('Daniel · '+stamp(b.daniel),'Picking up in the middle of your sentence. Say I laugh if one other person does. You might wait for two. From the laughter alone, could anybody tell us apart?')+
        '<p>Find a pair of alternating beats for both rules.</p>'+btn('Run the model',()=>go('model'),'action');
    }else if(!b.verdict){
      body+=caption('Daniel · a thought experiment','A group has spent generations copying its neighbors. Maybe it pays to join in early. Maybe it pays to wait. Here’s our film. What can you infer about what they value?')+
        '<div class="cp-film">'+b.cycles[1].map(str=>'<div>'+Array.from(str,x=>'<i class="cp-beat'+x+'"></i>').join('')+'</div>').join('')+'</div>';
      for(const [i,label] of ['They join at the first laugh','They wait until both laugh','Both rules fit the same film'].entries()){
        body+=btn(label,()=>{b.verdict=i===2;b.claim=i+1;save();render();},'wide');
      }
      if(b.claim)body+='<p role="status">The other rule made the very same thing. Look at the log.</p>';
    }else{
      body+=caption('Leda · in the margin','What’s the shortest paper you can write without making a promise the data can’t keep?')+
        caption('John · underneath','If you send it today you can get back here in time to fill out the other form.')+
        btn('Arrange the manuscript',()=>go('abstract'),'action');
    }
    if(b.cycles)body+='<details><summary>Experiment log</summary><pre>'+esc(volume(s).experiment.text)+'</pre></details>';
    body+=bar(btn('At dinner',()=>go('dinner')),btn('Daniel’s ring',()=>go('model')),travel('seminar','The seminar'),travel('santabarbara','Walk to the office'));
    return {title:'One more chair',body,ready:root=>napkin(root.querySelector('canvas'),b)};
  }
  function sendSketch(D,b){
    return D.btn(b.daniel?'The note to Daniel':'Send the sketch to Daniel',()=>{
      if(!b.daniel){b.daniel=week(D.s)+19;D.save();}
      D.swap('five-chairs');
    },'action');
  }
  function relay(D,b){
    const {btn,save,render,event}=D;
    const r=b.table??={seats:[0,1,2,3,4],heard:[1,1,1,2,2],first:-1};
    const everyone=r.heard.every(v=>v===3),talkers=[0,4];
    function trade(i){
      if(everyone)return;
      if(r.first===i){r.first=-1;render();return;}
      if(r.first<0||(r.first<3)===(i<3)){r.first=i;render();return;}
      const j=r.first;[r.seats[i],r.seats[j]]=[r.seats[j],r.seats[i]];r.first=-1;
      for(const table of [r.seats.slice(0,3),r.seats.slice(3)]){
        const words=table.reduce((known,who)=>talkers.includes(who)?known|r.heard[who]:known,0);
        for(const who of table)r.heard[who]|=words;
      }
      if(r.heard.every(v=>v===3)){
        b.heard=true;
        event('napkin-heard','Everybody heard the joke. Nobody had been at the whole table.');
      }
      save();render();
    }
    function seats(a,z){return '<div class="cp-bench">'+r.seats.slice(a,z).map((who,k)=>
      D.link('<b>'+names[who]+'</b><small>'+['','A','B','A + B'][r.heard[who]]+'</small>',()=>trade(k+a),r.first===k+a?'action':'place')).join('')+'</div>';}
    const body='<small>A · “Waiter, will my pizza be long?”</small><small>B · “We usually make it round.”</small>'+
      canvas(62,'Two tables. Jaimie and the pianist are telling the joke.')+seats(0,3)+seats(3,5)+
      (everyone?'<p>Everybody knows both lines. You never needed more than three people at a table.</p>'+sendSketch(D,b):
      '<p>Only Jaimie and the pianist repeat what they’ve heard. Tap one person at each table to swap them. Can everyone hear both lines?</p>'+
      '<details><summary>Under the plate</summary><p>Try trading places with the cook first. Then sit the two storytellers together.</p></details>')+
      btn('Begin again',()=>{delete b.table;save();render();});
    return {title:'Two tables',body,ready:root=>tables(root.querySelector('canvas'),r)};
  }
  const lines=[
    'We put a fifth chair at dinner and heard two conversations.',
    'Two different rules for laughter produced the same film.',
    'The film alone cannot tell us which rule anyone used.',
    'All groups split when the fifth person arrives.'
  ];
  const byline=s=>['Jaimie, Daniel and a hungry collaborator','Equal contributions','With thanks to the fifth guest','Bread & colleagues · Table 5'][s.byline||0];
  function manuscript(s){
    return ['The fifth chair',s.drawer.credit||byline(s),'',...lines.slice(0,3),'','The restaurant declined to comment.'].join('\n');
  }
  function abstract(D,b){
    const {s,btn,save,render,event,go,swap}=D;
    if(b.review||!b.verdict)return paperTrail(D,b);
    const draft=b.strips??=[];
    const order=[2,3,0,1],full=draft.length===3,ok=full&&draft.join('')==='012';
    let body='<p>What we saw. What we built. Where the evidence stops.</p>'+
      '<div class="dx-slip">'+(draft.map(i=>'<p>'+lines[i]+'</p>').join('')||'<p>Pick three strips.</p>')+'</div>';
    if(!full)for(const i of order.filter(v=>!draft.includes(v)))body+=btn(lines[i],()=>{draft.push(i);save();render();},'wide');
    if(full)body+=ok?caption('Jaimie','That’s the paper. Did you save the other strip? I need something for a bookmark.'):
      caption('Leda',draft.includes(3)?'How many dinners did we observe?':'Start with the dinner. Save your caution for the last line.');
    if(ok)body+=btn('Send the paper in game',()=>{
      b.review=week(s)+5;save();event('napkin-proof','We sent the paper off. It fits on the napkin again.');swap('five-chairs');
    },'action');
    return {title:'The manuscript',body:body+bar(draft.length?btn('Lift the last strip',()=>{draft.pop();save();render();}):'',
      btn('Leave it on the desk',()=>go('five-chairs')))};
  }

  // The old PDF is deliberately unavailable. Rebuild a plain-text explanation
  // by adding three complete faces to a two-by-two-by-two cube.
  const handoutText=b=>'Start with eight sugar cubes. Grow one side at a time. The new faces have '+b.faces.map((_,i)=>[4,6,9][i]).join(', then ')+' cubes. That’s 27. See if you can build the next one without a formula.';
  function handout(D,b){
    const {s,btn,save,event,render,go,session}=D;
    const order=b.faces??=[],size=[2,2,2];
    for(const side of order)size[side]++;
    const total=size.reduce((a,c)=>a*c,1);
    let body='';
    if(!b.repaired){
      body+='<small>Office hours · syllabus.pdf · could not open</small>'+
        caption('A former student','I don’t know if you remember me. I took your class about ten years ago. Could you send the syllabus? My daughter wants to do the one with the sugar cubes.')+
        canvas(78,'A '+size.join(' by ')+' block of sugar cubes')+
        '<div class="dx-balance"><b>'+size.join(' × ')+'</b><span>'+total+' cubes</span></div>';
      if(order.length<3){
        const tools=['Wider','Deeper','Taller'].map((name,i)=>size[i]===3?'':btn(name,()=>{
          order.push(i);save();render();
        }));
        body+='<p>Add a whole face. Take the sides from two to three in any order.</p>'+bar(...tools);
      }else{
        body+='<p>How many cubes were in the second face you added?</p>'+bar(...[4,6,9].map(x=>btn(String(x),()=>{
          if(x!==6){session.faceHint=true;render();return;}
          b.repaired=true;save();event('handout-sugar','We made the syllabus out of sugar cubes.');render();
        })))+(session.faceHint?'<small>One edge had already grown to three. The other was still two.</small>':'');
      }
      if(order.length)body+=btn('Remove a face',()=>{order.pop();save();render();});
      return {title:'Handout · 2016',body,ready:root=>cube(root.querySelector('canvas'),size,order)};
    }
    const letter=handoutText(b);
    const m=s.mail??={records:{},offset:0};
    const r=m.records.pdf??={posts:[]};
    body+='<div class="dx-slip"><p>'+esc(letter)+'</p></div>';
    if(b.received){
      body+=caption('In the copy you sent','There is a row of tiny squares at the bottom of the page where you tried to count the last face.')+
        btn('Look for a reply',()=>go('thread','pdf'),'action');
    }else if(r.draft?.includes(letter))body+=btn('Read the draft',()=>go('thread','pdf'),'action');
    else if((r.draft||'').length+letter.length+2<=1400)body+=btn('Add the explanation to the draft',()=>{
      r.draft=(r.draft?r.draft+'\n\n':'')+letter;save();go('thread','pdf');
    },'action');
    else body+=btn('Make room in the draft',()=>go('thread','pdf'));
    return {title:'Plain text',body:body+bar(btn('The square version',()=>go('lesson')),D.travel('school','Visit the classroom'))};
  }

  function photograph(D,b){
    const {s,btn,save,event,go,render}=D;
    const now=week(s),f=b.frame??={x:6,y:-4};
    if(b.aligned){
      const late=now>=b.photoMail;
      const body=canvas(94,'Two empty chairs at a café, seen from the opposite sides of a wet window')+
        caption('Isha · 2017','The chairs are in the same place. We’re on different sides of the glass.')+
        '<div class="cp-chain"><small>Tuesday group · copies from an old disk</small><p>Window seat   You’re in the picture.</p>'+
        '<p>Door seat   So are you.</p><p>Window seat   Which one?</p><small>One attachment is no longer available.</small></div>'+
        (late?caption('Door seat · '+stamp(b.photoMail),'I had to go past there this morning. It’s a bicycle shop now. They kept the chairs.'):
          later(D,b.photoMail,'Come back to the thread'))+
        bar(btn('A note for Isha',()=>go('thread','isha')),btn('The eight notes',()=>go('song')),btn('2017 drafts',()=>go('drafts')));
      return {title:'The other side',body,ready:root=>photo(root.querySelector('canvas'),f,true)};
    }
    const arrow=(name,x,y)=>'<button type="button" data-cp-x="'+x+'" data-cp-y="'+y+'">'+name+'</button>';
    const body='<small>Two pictures from Isha · no caption</small>'+canvas(94,'Two overlapping pictures of the window, each with a bright crescent')+
      '<div class="dx-bar cp-nudge">'+arrow('Left',-1,0)+arrow('Right',1,0)+arrow('Up',0,-1)+arrow('Down',0,1)+'</div>'+
      '<p role="status" class="cp-info"></p><p>There’s only one moon. Slide the second picture until the two crescents meet.</p>'+
      '<details><summary>A pencil mark</summary><p>Move the little blue moon toward the yellow one. Each tap moves two pixels on the film.</p></details>';
    return {title:'Two negatives',body,ready:root=>{
      const c=root.querySelector('canvas'),note=root.querySelector('.cp-info');
      let drag;
      function shift(dx,dy){
        f.x=Math.max(-12,Math.min(12,f.x+dx));f.y=Math.max(-8,Math.min(8,f.y+dy));
        if(!f.x&&!f.y){
          b.aligned=now;b.photoMail=now+83;
          save();event('lost-photo','Two empty chairs, from four feet apart.');render();return;
        }
        note.textContent='Blue moon · '+(f.x?Math.abs(f.x)+' '+(f.x>0?'right':'left'):'centered')+' · '+
          (f.y?Math.abs(f.y)+' '+(f.y>0?'down':'up'):'level');
        photo(c,f,false);if(dx||dy)save();
      }
      for(const a of root.querySelectorAll('[data-cp-x]'))a.onclick=()=>shift(Number(a.dataset.cpX),Number(a.dataset.cpY));
      c.style.touchAction='none';
      c.onpointerdown=e=>{
        if(drag||e.button!==0)return;
        drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:f.x,startY:f.y};
        c.setPointerCapture(e.pointerId);
      };
      c.onpointermove=e=>{
        if(!drag||drag.id!==e.pointerId)return;
        const unit=80/c.getBoundingClientRect().width;
        shift(drag.startX+Math.round((e.clientX-drag.x)*unit)-f.x,drag.startY+Math.round((e.clientY-drag.y)*unit)-f.y);
      };
      c.onlostpointercapture=()=>{drag=null;};
      shift(0,0);
    }};
  }

  // A feature request, a neglected pull request and a very small deploy.
  // The running copy is a property of this game save. No app is installed.
  function forge(D,b,id){
    const {s,go,btn,link,save,event,render,swap,session,travel}=D;
    const now=week(s);
    function build(){
      b.built=true;save();event('fifth-build','Ancestral built inside Ancestral. The laptop fan hasn’t stopped.');swap('ruler');
    }
    if(id==='inside'&&b.merged){
      return {title:'ihop/ancestral',body:'<pre>ix  make ancestral\n5 seats       OK\n4 gaps        OK\nlast seat     OK\n\noutput        pocket.ix</pre>'+
        caption('Ramya','Can somebody tell me which of these three laptops is making that noise?')+btn('Keep this build',build,'action')};
    }
    if(b.installed)return {title:'In your pocket',body:canvas(64,'A tiny phone showing a blue booth with a fifth chair')+
      '<p>The little phone opens on a new copy of IHOP. Somebody’s pulled a chair up to the end of the booth.</p>'+
      bar(btn('Try the new copy',()=>go('recursive'),'action'),travel('phone','Put the laptop away'))+
      (b.heardAll?caption('On the back of the receipt','If you can read this, please tell the waitress in the first restaurant I’m ready for the check.'):'<small>There’s a voice at the spare chair on each floor.</small>'),
      ready:root=>pocket(root.querySelector('canvas'))};
    if(b.built)return {title:'pocket.ix',body:canvas(64,'A tiny phone and a copy of the game')+
      '<p>A new build for the phone inside the game. It adds the fifth chair at IHOP.</p>'+
      bar(btn('Install on the story phone',()=>{
        b.installed=true;save();event('pocket-chair','There’s an extra place at the table in the game on my phone.');render();
      },'action'),btn('Later',D.back)),ready:root=>pocket(root.querySelector('canvas'))};
    if(b.merged)return {title:'ruler · merged',body:caption('A note from an author you admire','I’ve been making diagrams with this for years. I thought the last mark was supposed to be missing.')+
      '<p>Go to the laptop in the little IHOP. Build Ancestral there.</p>'+btn('Run Ancestral',()=>go('recursive'),'action')};
    if(b.pr){
      const body='<small>Pull request 14 · '+stamp(b.pr-35)+'</small><h3>Keep both end marks</h3>'+
        caption('Automatic review','Thank you. Someone will look at this shortly.')+
        (now<b.pr?later(D,b.pr,'Look in eight months'):
        caption('A stranger · '+stamp(b.pr),'Your hand marks are right. For a ruler of any size, what if we measured every tick from zero? Otherwise a small error gets bigger with each hop.')+
        '<p>How far from zero is the third of four equal steps on a nine-pixel ruler?</p>'+
        bar(...[6,7,8].map(x=>btn(x+' pixels',()=>{
          if(x!==7){session.rulerMiss=true;render();return;}
          b.merged=true;save();event('ruler-merge','Someone else found a cleaner fix for the missing chair.');render();
        })))+(session.rulerMiss?'<p>3 × 9 ÷ 4, rounded once at the end.</p>':''));
      return {title:'Forge · review',body};
    }
    if(!b.linked){
      const choose=i=>{
        if(i===2){session.otherIssue=true;render();return;}
        b.linked=true;save();render();
      };
      const body='<small>ruler · 2016 · a new star</small><h3>Issue 11 · The fifth chair is missing</h3>'+
        '<p>“I asked for five chairs. The last one fell off the right edge of the booth.”</p>'+
        '<p>Which report would you link as a duplicate?</p>'+
        btn('12 · My coffee keeps refilling',()=>choose(2),'wide')+
        btn('13 · The last tick disappears on short rulers',()=>choose(3),'wide')+
        (session.otherIssue?caption('Reporter','Please don’t fix the coffee.'):'')+
        '<small>All reports and replies stay on the story laptop.</small>';
      return {title:'Two bug reports',body};
    }
    const t=b.ticks??=[],width=9,marks=[0,...t,width].sort((a,b)=>a-b);
    const okay=t.length===3&&marks.every((m,i)=>Math.abs(m-width*i/4)<=.5);
    const body=caption('Reporter · issue 13','I can make it happen every time. Nine pixels of table. Five chairs. One chair at each end.')+
      canvas(55,'A tiny tabletop ruler with a chair at each marked tick')+
      '<div class="cp-ticks">'+Array.from({length:width-1},(_,i)=>btn(String(i+1),()=>{
        if(t.includes(i+1))t.splice(t.indexOf(i+1),1);else if(t.length<3)t.push(i+1);
        save();render();
      },t.includes(i+1)?'action':'tick')).join('')+'</div>'+
      '<p>Put the other three chairs as close as you can to equal spacing. Tap a number again to lift a chair.</p>'+
      (okay?btn('Reply with the test and patch',()=>{
        b.pr=now+35;save();event('ruler-test','I sent five tiny chairs and a test to a stranger.');render();
      },'action'):t.length===3?'<p>Try measuring each mark from the left end. Half a pixel either way is fine.</p>':'')+
      '<details><summary>Show the arithmetic</summary><p>The four intervals are 2¼ pixels long. Try 2, 4 or 5, and 7.</p></details>';
    return {title:'Reproduce the bug',body,ready:root=>ruler(root.querySelector('canvas'),marks)};
  }

  function art(c){
    const d=c.getContext('2d'),{rect:r,ellipse:e,poly:f}=FarmArt.brush(d);
    const box=(x,y,w,h,color)=>{r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,color);};
    const line=(x,y,X,Y,color)=>{
      const n=Math.max(1,Math.abs(X-x),Math.abs(Y-y));
      for(let i=0;i<=n;i++)r(x+(X-x)*i/n,y+(Y-y)*i/n,1,1,color);
    };
    const table=()=>{
      r(0,0,160,c.height,wood);
      for(let y=0;y<c.height;y+=9){
        r(0,y,160,1,'#703d43');r(0,y+1,160,1,'#c67a4c');
        for(let n=0;n<8;n++)r(FarmArt.noise(n,y)%157,y+3+n%5,3+FarmArt.noise(n,y+1)%10,1,'#aa5d41');
      }
    };
    const cup=(x,y)=>{
      e(x,y+2,13,11,'#723843');e(x,y,12,11,paper);e(x+10,y,5,4,paper);e(x+10,y,2,2,'#a76445');
      e(x,y,9,9,'#b57354');e(x,y-1,8,8,paper);e(x,y-1,7,6,'#5f3540');r(x-4,y-4,4,1,'#b77b57');
    };
    return {d,r,e,f,box,line,table,cup};
  }
  function computers(c,selected){
    const {r,e,f,box,table}=art(c);table();
    for(let i=0;i<3;i++){
      const x=6+51*i,y=i===selected?7:13;
      const tint=[mint,rose,gold][i];
      e(x+21,y+39,24,4,'#5d3544');
      box(x,y,43,29,'#655975');r(x+3,y+3,37,22,'#152c45');
      r(x+5,y+5,33,2,tint);
      for(let j=0;j<4;j++)r(x+6+(j%2)*3,y+9+j*3,4+FarmArt.noise(i,j)%19,1,j%2?paper:tint);
      r(x+6,y+21,3,2,paper);
      f([[x,y+28],[x+43,y+28],[x+46,y+40],[x-3,y+40]],ink);
      f([[x+1,y+29],[x+42,y+29],[x+44,y+38],[x-1,y+38]],'#a39895');
      for(let j=0;j<3;j++)for(let k=0;k<9;k++)r(x+4+k*4-j%2,y+30+j*2,3,1,ink);
      r(x+17,y+36,9,1,'#f6d7ad');
      if(i===selected){r(x-1,55,46,2,tint);r(x+15,58,15,1,paper);}
      if(i===1){box(x+26,y+13,13,15,paper);r(x+28,y+15,9,9,'#624874');e(x+33,y+18,2,2,gold);}
      if(i===0)e(x+34,y+20,4,4,'#fdad5e');
    }
  }
  function drawer(c){
    const {r,e,f,box,line,table}=art(c);table();
    box(5,3,150,41,'#643542');r(8,6,144,35,'#412e41');
    f([[16,8],[68,12],[64,40],[11,36]],paper);
    for(let i=0;i<5;i++)line(21,14+i*4,47+3*(i%2),16+i*4,'#aa7c61');
    e(58,26,8,7,'#d8ac70');e(58,26,7,6,paper);
    box(74,9,30,29,'#41647a');box(81,9,16,11,'#a2bbbb');r(90,11,4,8,ink);
    r(79,24,20,12,paper);r(79,24,20,3,rose);r(82,29,12,1,wood);r(82,32,7,1,wood);
    box(117,8,31,27,paper);r(120,11,25,19,'#774762');
    box(109,14,33,26,paper);r(112,17,27,18,'#46487a');e(131,22,4,4,gold);
    f([[112,32],[119,24],[125,29],[130,26],[139,32],[139,35],[112,35]],ink);
    r(3,39,154,5,wood);r(5,39,150,1,gold);box(65,40,30,5,gold);
  }
  function napkin(c,b){
    const {r,e,f,table,cup}=art(c);table();cup(23,24);
    f([[48,4],[127,8],[122,51],[44,46]],paper);
    r(84,7,1,41,'#e3be97');
    e(106,26,15,15,'#dda771');e(106,26,14,14,paper);
    for(let j=0;j<(b.split?5:4);j++){
      const a=j*Math.PI*2/(b.split?5:4),x=70+15*Math.cos(a),y=24+12*Math.sin(a);
      e(x,y,4,4,ink);e(x,y,3,3,b.split&&j>=3?rose:'#47929a');
    }
    e(70,24,8,4,'#b97544');for(let i=0;i<3;i++)r(65+i*4,22,2,4,paper);
    if(b.heard)for(let j=0;j<4;j++)r(91,18+j*5,j===3?10:22,1,'#886c66');
    if(b.published){r(97,36,18,6,rose);r(100,39,11,1,paper);}
    r(139,6,5,34,'#6d3440');r(139,7,4,31,gold);r(139,6,4,4,rose);
    f([[139,38],[144,38],[141,45]],paper);
  }
  function tables(c,state){
    const {r,e,box,table}=art(c);table();
    for(const x of [43,120]){
      e(x,32,31,14,ink);e(x,31,29,13,'#874139');e(x,30,29,12,paper);
      e(x,29,9,4,'#ac5d3a');for(let k=-1;k<=1;k++)r(x+4*k,27,1,4,gold);
    }
    const pos=[[23,13],[62,13],[42,48],[118,12],[118,48]];
    for(const [i,who] of state.seats.entries()){
      const [x,y]=pos[i],knows=state.heard[who];
      if(state.first===i){e(x,y,12,12,gold);e(x,y,11,11,ink);}
      e(x,y+5,9,6,ink);e(x,y+4,7,5,[rose,mint,'#9d8ed2',gold,'#9bde70'][who]);
      e(x,y-3,7,7,ink);e(x,y-2,5,5,who%2?'#dd935c':'#ffce8b');
      r(x-3,y-3,1,2,ink);r(x+2,y-3,1,2,ink);
      r(x-1,y+1,3,[0,4].includes(who)?2:1,ink);
      if(knows&1)box(x+8,y-10,7,7,rose);
      if(knows&2)box(x+8,y-2,7,7,mint);
    }
  }
  function cube(c,size,order){
    const {r,f,line}=art(c);
    r(0,0,160,78,'#244b54');
    for(let i=-5;i<=5;i++){
      line(80-10*i-36,52+4*i-15,80-10*i+36,52+4*i+15,'#32646b');
      line(80+10*i+36,52+4*i-15,80+10*i-36,52+4*i+15,'#32646b');
    }
    const palettes=[['#ffefcb','#dcc592','#bc956b'],['#a8e5cf','#72cba6','#348c82'],['#ffcf92','#fd9260','#c7544c'],['#d3c0eb','#9581cc','#6358a5']];
    for(let z=0;z<size[2];z++)for(let x=0;x<size[0];x++)for(let y=0;y<size[1];y++){
      const u=80+12*(x-y),v=43+5*(x+y)-12*z;
      const layer=1+Math.max(...[x,y,z].map((k,i)=>k===2?order.indexOf(i):-1));
      const [top,left,right]=palettes[layer];
      f([[u,v-5],[u+12,v],[u,v+5],[u-12,v]],top);
      f([[u-12,v],[u,v+5],[u,v+17],[u-12,v+12]],left);
      f([[u+12,v],[u,v+5],[u,v+17],[u+12,v+12]],right);
      for(const d of [-1,1]){
        line(u,v+5,u+d*12,v,ink);line(u,v+17,u+d*12,v+12,ink);
        line(u+d*12,v,u+d*12,v+12,ink);
      }
      r(u,v+5,1,13,ink);r(u-4,v,2,1,left);r(u-6,v+6,1,2,top);
    }
  }
  function photo(c,frame,together){
    const {r,e,f,box,line,table,d}=art(c);table();
    box(5,2,150,90,paper);r(9,6,142,77,ink);
    for(let k=0;k<6;k++)r(10,7+k*9,140,9,['#303459','#4a4b7f','#745883','#b26888','#d97e7b','#f6a879'][k]);
    for(let i=0;i<29;i++)r(14+FarmArt.noise(i,8)%132,7+FarmArt.noise(i,1)%23,1,1,paper);
    const moon=(x,y,c)=>{e(x,y,7,7,c);e(x+3,y-2,6,6,'#454577');};
    moon(97,25,gold);
    r(10,52,140,29,'#35405b');
    for(let i=0;i<53;i++)r(14+FarmArt.noise(i,8)%126,54+FarmArt.noise(i,1)%26,6,1,i%3?'#59637b':'#967191');
    for(let i=0;i<14;i++){
      const y=40+FarmArt.noise(i,0)%10;
      r(10+i*10,y,10,53-y,'#303451');r(12+i*10,y+2,2,3,i%3?gold:'#e67970');
    }
    const chair=(x,y,side,tint)=>{
      for(const u of [x-6,x+5])r(u,y,2,13,ink);
      r(x-9,y-2,18,5,ink);r(x-8,y-1,16,2,tint);r(x+side*8-1,y-13,3,13,ink);
      r(x+side*8,y-12,1,10,tint);
    };
    chair(57,56,-1,rose);
    d.save();d.beginPath();d.rect(10,7,140,74);d.clip();
    if(!together){d.globalAlpha=.83;d.translate(frame.x*2,frame.y*2);moon(97,25,'#7cebf2');}
    chair(102,56,1,mint);
    r(68,53,23,3,ink);r(78,55,3,14,ink);r(72,68,15,2,ink);
    box(74,47,6,6,paper);box(82,47,6,6,paper);
    for(let i=0;i<43;i++){
      const x=10+FarmArt.noise(i,8)%138,y=7+FarmArt.noise(i,99)%65;
      line(x,y,x-1,y+3,'#e1efff57');
    }
    r(18,6,3,76,ink);r(132,6,3,76,ink);r(10,72,140,4,ink);
    if(together){
      for(const x of [29,121]){
        e(x,55,8,7,'#f7d4ae');f([[x-19,81],[x-7,59],[x+7,59],[x+15,81]],'#252e48');
        e(x,49,9,7,'#2e263d');box(x-9,53,18,10,'#5c5272');e(x,58,4,4,ink);e(x,58,2,2,'#7196aa');
      }
    }
    d.restore();
  }
  function ruler(c,marks){
    const {r,e,box,table}=art(c);table();
    box(6,33,148,19,'#f5cc82');
    for(let i=0;i<=9;i++){
      const x=12+i*15;
      r(x,34,1,i===0||i===9?14:6,ink);
      if(!marks.includes(i))continue;
      e(x,32,7,2,'#502c3b');box(x-6,10,13,12,mint);box(x-6,21,13,4,gold);
      r(x-5,24,2,8,ink);r(x+4,24,2,8,ink);
    }
  }
  function pocket(c){
    const {r,e,box,table,cup}=art(c);table();cup(23,27);
    box(45,5,86,54,'#655c6b');box(51,8,73,48,'#abc2c1');
    r(52,10,71,8,'#3a6a83');e(127,31,2,2,ink);
    for(const y of [21,42]){box(60,y,23,6,rose);box(94,y,23,6,rose);}
    box(59,29,58,11,wood);box(85,44,7,7,gold);
    for(const x of [67,79,92,106]){e(x,34,5,4,paper);e(x,34,3,2,gold);}
  }
  FarmLife.register(Object.fromEntries(['five-chairs','lost-photo','old-mail','ruler','handout'].map(id=>[id,()=>FarmDesk.open(id)])));
  return {page,related,host,switchTo,volume,badge,tracker,relic};
})();
