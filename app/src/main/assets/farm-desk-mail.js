/* Fictional correspondence. No real messages, addresses or live contact
   records are used. Only this perspective's game save holds typed replies. */
'use strict';
window.FarmDeskMail=(()=>{
  // Lines carry original game dates. A later postmark can belong to the
  // very same thought, even when everyone involved has moved twice.
  const archive=[
    {id:'four',from:'Jaimie · Coauthor',subject:'One more chair',attachment:['dinner','Try the seating plan'],
      lines:[[2014,'Four of us were talking over dinner. Somebody pulled up a fifth chair. Before he’d even ordered we were having two conversations. Did you notice?'],
        [2014,'I noticed you took the bread with you when you left my conversation.','You'],
        [2017,'We have two stories about who thought of this. In yours it was you. In mine I was sitting where you remember sitting.'],
        [2026,'Found a napkin with two circles and a grease stain. We may have to offer first authorship to the restaurant.']],
      replies:['Fine. But if there are five authors we’ll have to write two papers.','I showed the napkin to my class. Somebody asked what happens at a round table. I should have kept the napkin.']},
    {id:'weather',from:'Daniel · A model builder',subject:'What does the fourth person think?',wait:4,attachment:['model','Run the little model'],
      lines:[[2012,'Suppose everybody wants to stand near somebody who’s already laughing. Can I get a party out of that?'],
        [2016,'I spent an evening on this. In my version everybody gets stuck in the hallway.','You'],
        [2019,'That’s the first realistic model of a party I’ve seen. Give the man in the doorway a folding chair. See if he lets anybody through.'],
        [2025,'I just read the second half of your message. What if they only move when two neighbors are laughing?']],
      replies:['I left the model running overnight. They elected a hallway.','I thought of a reason to try it on a ring. I’ve put it right here so I’ll see it next time I check my mail.']},
    {id:'seminar',from:'Leda & John · Santa Barbara',subject:'The projector has moved',wait:2,attachment:['seminar','Open the projector case'],
      lines:[[2013,'Tuesday at four. The sign on the door says Wednesday. That’s the previous sign.'],
        [2013,'Will the room have a blackboard?','You'],
        [2013,'Yes. Both rooms do. We’ll know which one is ours when the speaker gets here.'],
        [2018,'Found your chalk in the projector case. It’s been giving a seminar upstairs every Tuesday.']],
      replies:['The chalk still works. The projector hasn’t for years.']},
    {id:'mentor',from:'Leda · An old mentor',subject:'The paragraph at the bottom',wait:2,attachment:['files','Open the manuscript folder','/drafts'],
      lines:[[2012,'I liked the last sentence on page nine. How long would the paper be if you started there?'],
        [2015,'Eight pages shorter. I’ve been using this trick on everything.','You'],
        [2024,'I took my own advice today. The paper disappeared. I’m going to the beach.']],
      replies:['The page you crossed out was doing useful work for you while you wrote it. The reader gets to skip that part.','I kept a copy of the long one. I do that now.']},
    {id:'chair',from:'Department office',subject:'Reimbursement for the folding chair',wait:1,
      lines:[[2011,'Can you indicate on this form whether the chair is an expense for teaching, travel, or entertainment?'],
        [2011,'I carried it to class and fell off it during the lecture. All three.','You'],
        [2011,'I checked all three. That seems to have gotten us a second chair.']],
      replies:['Found the form in a box. The box is labeled CHAIRS, MISC.']},
    {id:'student',from:'A former student',subject:'I thought I’d never need this',attachment:['lesson','Draw the old example'],
      lines:[[2016,'Is there going to be a formula sheet?'],[2016,'Let’s spend the first five minutes making one.','You'],
        [2026,'My kid wanted to know why the odd numbers keep making squares. I’d forgotten every formula from that class. Then my hand started drawing the dots, just like yours. She made me go up to eleven.']],
      replies:['She wants to know if she can build cubes in layers too. She has taken all the sugar cubes off the table.','I told her you were interested. She wants to know if it’s going to be on the exam.']},
    {id:'pdf',from:'Another former student',subject:'That handout',wait:1,attachment:['handout','Find the old syllabus'],
      lines:[[2016,'Where did you put the notes?'],[2016,'Attached. Let me know if you ever have another question about any of this.','You'],
        [2026,'Hi again. Sorry it took me so long to get back to you. I can’t open the PDF.']],
      draft:'Try the plain text version. I’ll put the whole thing right here.\n\n',
      replies:['It opened! One more question. Do you remember which class this was?']},
    {id:'reader',from:'A reader',subject:'An exercise in the margin',attachment:['math','Open Burn Math Class'],
      lines:[[2017,'You asked us to pick our own names for things. I did.'],
        [2018,'It turns out “the little bit sticking out on the right” is a wildly inconvenient name for a thing you have to write eighty times.'],
        [2025,'I finally see why people invented letters.']],
      replies:['The whole class uses my name for it now. We abbreviate it LBSOOR.']},
    {id:'translation',from:'Foreign editions',subject:'What did the diagram say?',wait:2,
      lines:[[2016,'Our translator has a question about a small arrow on page 82. Is it an instruction, or is it a joke?'],
        [2016,'An instruction. Which arrow?','You'],[2016,'The one pointing to the sentence that says to ignore the arrow.']],
      replies:['We are delighted to report that the arrow is equally confusing in both languages.']},
    {id:'proof',from:'Copy desk',subject:'Proofs for Tuesday',attachment:['editor','Open actually-final','/drafts/actually-final'],
      lines:[[2015,'The text refers to the figure below. It’s above.'],[2015,'I changed “below” to “above.”','You'],
        [2015,'That extra letter moved the figure onto the next page.']],
      replies:['I changed it to “the figure.” Coffee?']},
    {id:'two',from:'The Tuesday group',subject:'Are we still doing this?',wait:3,attachment:['photo','Open the picture'],
      lines:[[2011,'I’m at the usual table.','Window seat'],[2011,'We changed the usual table last week.','Door seat'],
        [2017,'Is everybody in this thread still in town?','Window seat'],[2020,'No.','Door seat'],
        [2026,'I drove past. The table’s still there.','Window seat']],
      replies:['I took that photo. You can see my finger in the corner.','I’m at the usual table. The other usual table.']},
    {id:'out',from:'A friend who moved away',subject:'Along the coast',wait:104,attachment:['photo','Two people, one camera'],
      lines:[[2012,'The timer on this thing is about one second too short.'],
        [2017,'I like how we’re both still running in the first one.','You'],
        [2021,'I kept the blurry one. That walk comes back to me every time I see it.'],
        [2026,'Same road last weekend. The grass was exactly the same color.']],
      replies:['It’s been a little while. I had a dream we were walking back to the car, trying to remember where we left it.','I was writing you a very long answer. This is a shorter answer so you know I’m here.']},
    {id:'song',from:'Back seat',subject:'Listen to this on the way home',wait:52,attachment:['song','Play the eight notes'],
      lines:[[2010,'Here’s the part of the song I could remember. I recorded it in the parking lot.'],
        [2014,'I thought the car door closing was the downbeat.','You'],
        [2023,'I just listened again. The door is definitely in time.']],
      replies:['I play the door part on purpose now.','I found the second half on an old phone. First I have to find a charger.']},
    {id:'late',from:'A very patient friend',subject:'Next Thursday?',wait:1,
      lines:[[2019,'I’m here through the end of the week. Is there still a place that makes pancakes all night?']],
      draft:'Sorry for the late reply. Thursday would be great. Are you still in town?',since:2020,
      replies:['This is hilarious. As it happens, I just got back. Thursday?']},
    {id:'letter',from:'An author you admire',subject:'You got me to start',wait:5,lines:[],since:2018,
      draft:'I’ve started this letter four times. I keep trying to explain the whole thing that grew out of one sentence in your book. Maybe I should just tell you which sentence.\n\n',
      replies:['Thank you for writing. That sentence was the one I almost cut. What are you working on now?']},
    {id:'teach',from:'Office hours',subject:'The question after class',wait:1,since:2014,
      lines:[[2014,'I tried asking my question in class and got stuck halfway through. Can I try again?']],
      draft:'Of course. And if you only get halfway again, we can start there. ',
      replies:['I’m on the other side of the desk now. A kid stayed after class today. I think I know what to say.']},
    {id:'thanks',from:'An old mentor',subject:'About that afternoon',wait:13,since:2017,lines:[],
      draft:'You probably don’t remember sitting on the steps with me that day. I still think about it whenever I’m tempted to tell somebody the answer.',
      replies:['I remember the steps. We were sitting outside because I’d locked us out of my office.']},
    {id:'whistle',from:'The old study group',subject:'Re: Tuesday, probably',wait:17,since:2017,lines:[],
      draft:'I got a box in the mail today that I packed myself.\n\nI was going to give you the long explanation. I have been typing the long explanation, in fact. It was getting to be about the size of the thing it was supposed to explain.\n\nAnybody still around?',
      replies:['There’s a picture in the bottom drawer of that computer, I think. Does yours have two chairs or just the one?']},
    {id:'missing',from:'An address crossed out in pencil',subject:'I should have said',since:2017,lines:[],unsendable:true,
      draft:'I’m sorry I left you standing on the steps. I had somewhere I had to be and it wasn’t wherever I was going.'},
    {id:'isha',from:'Isha',subject:'Do you have the other one?',wait:31,since:2017,lines:[],attachment:['lost-photo','Two photographs'],
      draft:'Were we in the same place when we took these?',
      replies:['About four feet apart, if I remember right.']},
    {id:'keyboard',from:'Keyboard tester',subject:'Wrong on purpose',attachment:['project','Open We Board','weboard'],
      lines:[[2026,'I made up a name for my dog. Every time I type it the keyboard tries to give him a different name. Can I teach it the one he actually answers to?']],
      replies:['It learned the name. The dog is taking longer.']},
    {id:'loom',from:'Someone with a loom',subject:'The last row',attachment:['project','Inspect the pattern','optimal'],
      lines:[[2026,'The little rabbit is there on the paper. On the cloth he’s missing the tips of his ears. I’ve checked the thread three times.']],
      replies:['I hung it by the window. You can see the sun through his whiskers.']},
    {id:'job',from:'Recruiting desk',subject:'A role only two people can fill',attachment:['contracts','Read the offers'],
      lines:[[2026,'We’d love to speak to you about a principal engineering role. Can you bring the person who does all the work when you’re speaking to us?']],
      replies:['Entirely remote, apart from the commute. I’ll send you a calendar invitation to discuss flexibility.']},
    {id:'fund',from:'A quant with a notebook',subject:'The closing bell',attachment:['offer','Read the brief','fund'],
      lines:[[2019,'The backtest looks incredible. Can you run it one more time without tomorrow’s prices?'],
        [2026,'A new desk needs someone to tell them that story before they build anything. Do you two have time?']],
      replies:['The fellow who wrote the original test just sent me his notes. It was me.']},
    {id:'star',from:'Forge',subject:'Someone found ruler',attachment:['forge','Open the repository'],
      lines:[[2016,'First commit. Draw equally spaced ticks.'],[2026,'A stranger just starred this repository.']],
      replies:['No automatic replies are monitored. A real person might be hanging around the issue tracker.']}
  ];
  const world=new Set(['seminar','math','school','lab','phone','years','library','capsule']);
  function box(s){
    const m=s.mail??={records:{},offset:0};
    const week=(s.week||1)+m.offset;
    function record(a){return m.records[a.id]??={posts:[]};}
    const newest=a=>record(a).posts.at(-1);
    const isNew=a=>{
      const rec=record(a);
      return !rec.archived&&!rec.seen&&(newest(a)?!newest(a).mine:a.lines.at(-1)?.[0]===2026);
    };
    const draft=a=>record(a).draft??a.draft??'';
    function deliver(){
      let changed=false;
      for(const rec of Object.values(m.records)){
        if(rec.pending&&rec.pending.at<=week){
          rec.posts.push(rec.pending);delete rec.pending;rec.archived=false;rec.seen=false;changed=true;
        }
      }
      return changed;
    }
    return {m,week,record,isNew,draft,newest,deliver};
  }
  function unread(s){
    const {deliver,isNew}=box(s);
    deliver();return archive.filter(isNew).length;
  }
  function page(D,id,arg){
    if(['photo','song','dinner','model','lesson'].includes(id))return attachment(D,id);
    if(!['mail','drafts','thread','sent','archive','starred'].includes(id))return null;
    const {s,session,go,swap,back,btn,link,render,save,event,travel}=D;
    const {m,week,record,draft,isNew,newest,deliver}=box(s);
    if(deliver())save();
    const stamp=w=>new Date(Date.UTC(2026,11,28+(w-1)*7)).toLocaleDateString('en-US',{month:'short',year:'numeric',timeZone:'UTC'});
    const next=Math.min(...Object.values(m.records).map(r=>r.pending?.at??Infinity));
    const jump=next===Infinity?'':btn('Next letter · +'+(next-week)+' weeks',()=>{
      m.offset+=next-week;session.find='';save();event('desk-postmark','In the mailbox, years can pass between the halves of a thought.');swap('mail');
    },'wide')+'<small>Only the mailbox clock moves.</small>';
    if(id!=='thread'){
      const filter={mail:a=>!record(a).archived&&(a.lines.length||newest(a)),
        drafts:a=>draft(a).trim()||(!a.lines.length&&!record(a).turn&&a.draft),sent:a=>record(a).posts.some(p=>p.mine),
        archive:a=>record(a).archived,starred:a=>record(a).starred}[id];
      const folders=[['mail','Inbox'],['drafts','Drafts'],['sent','Sent'],['starred','Stars'],['archive','Archive']];
      const ordered=archive.filter(filter).sort((a,b)=>(newest(b)?.at||0)-(newest(a)?.at||0)||
        (b.lines.at(-1)?.[0]||0)-(a.lines.at(-1)?.[0]||0));
      const rows=ordered.map(a=>{
        const last=newest(a),tag=id==='drafts'?(a.since||'Draft'):last?stamp(last.at):a.lines.at(-1)?.[0]||'Draft';
        const sample=id==='drafts'?draft(a):last?.body||a.lines.at(-1)?.[1]||'';
        return link('<b>'+(record(a).starred?'★ ':'')+esc(a.from)+'</b><span>'+esc(a.subject)+'</span><small>'+tag+' · '+esc(sample.slice(0,48))+'</small>',
          ()=>{record(a).seen=true;save();go('thread',a.id);},'mail'+(isNew(a)?' dx-new':''));
      });
      const body='<div class="dx-bar">'+folders.map(([k,label])=>btn(label,()=>{session.find='';swap(k);},k===id?'action':'')).join('')+'</div>'+
        '<input id="dx-search" aria-label="Search all years" value="'+escAttr(session.find||'')+'" placeholder="Search by year, sender or words">'+
        '<div class="dx-line"><small>'+stamp(week)+'</small><small>'+unread(s)+' unread</small></div>'+
        (id==='mail'||id==='starred'||id==='sent'?link('<b>★ &nbsp;On Time</b><small>Dec 2016 · 5 letters</small>',()=>FarmOnTime.front(render),'kept'):'')+
        btn(FarmCorrespondence.badge(s),()=>go('old-mail'),'drawer')+jump+
        '<div id="dx-letters">'+rows.join('')+'</div><p id="dx-empty">Nothing here yet.</p>';
      return {title:'Gmail · all years',body,ready:root=>{
        const input=root.querySelector('#dx-search'),els=root.querySelectorAll('.dx-mail');
        function filter(){
          const q=session.find=input.value;
          let count=0;
          els.forEach((node,i)=>{
            const a=ordered[i],r=record(a);
            const text=[a.from,a.subject,a.since||'',...a.lines.flat(),...r.posts.map(p=>p.body),draft(a)].join(' ').toLowerCase();
            node.hidden=!text.includes(q.toLowerCase().trim());if(!node.hidden)count++;
          });
          const kept=root.querySelector('.dx-kept');
          if(kept){
            kept.hidden=!'2016 on time yet another fan email burn math class a reader jason december isla vista'.includes(q.toLowerCase().trim());
            if(!kept.hidden)count++;
          }
          root.querySelector('#dx-empty').hidden=!!count;
        }
        input.oninput=filter;filter();
      }};
    }
    const a=archive.find(a=>a.id===arg)||archive[0],rec=record(a);
    const note=(date,body,by)=>'<article class="dx-letter'+(by==='You'?' mine':'')+'"><time>'+esc(date)+'</time><b>'+esc(by||a.from)+'</b><p>'+esc(body)+'</p></article>';
    const attached=a.attachment?btn(a.attachment[1],()=>{
      const [dest,,x]=a.attachment;
      if(world.has(dest))FarmLife.open(dest);else go(dest,x);
    },'wide'):'';
    function send(){
      const field=modal.querySelector('#dx-reply'),body=field.value.trim();
      if(!body){field.focus();return;}
      const turn=rec.turn||0;
      rec.posts.push({mine:true,body,at:week});rec.turn=turn+1;
      rec.draft='';rec.archived=false;rec.seen=true;
      rec.posts=rec.posts.slice(-11);
      if(a.id==='pdf'&&s.drawer?.repaired&&!s.drawer.received&&/sugar cubes/i.test(body)){
        s.drawer.received=true;
        rec.pending={at:week+1,body:'She built it! It took her a while to work out the extra cube in the corner. We’re saving the sugar for the next one.'};
      }else if(!rec.pending&&a.replies[turn]){
        let text=a.replies[turn];
        if(a.id==='four'&&/napkin|restaurant|chair/i.test(body))text='Fine, give the restaurant first authorship. Are you going to tell the bread?';
        if(a.id==='pdf'&&!/text|copy|paste|plain/i.test(body))text='Could you paste the first paragraph right here? I appear to have the same computer.';
        rec.pending={at:week+(a.wait||1),body:text};
      }
      save();event('desk-letter-'+a.id,a.since?'Finished a letter I started in '+a.since+'.':'Wrote back to '+a.from.toLowerCase()+'.');
      render();
      modal.querySelector('.dx-view').scrollTop=modal.querySelector('.dx-view').scrollHeight;
    }
    const body='<div class="dx-bar">'+btn('Mail',back)+btn(rec.starred?'Unstar':'Star',()=>{rec.starred=!rec.starred;save();render();})+
      btn(rec.archived?'Move to inbox':'Archive',()=>{rec.archived=!rec.archived;save();back();})+'</div><h3>'+esc(a.subject)+'</h3>'+
      a.lines.map(line=>note(...line)).join('')+attached+FarmCorrespondence.related(D,a.id)+
      rec.posts.map(p=>note(stamp(p.at),p.body,p.mine?'You':null)).join('')+
      (rec.pending?'<small>Sent in game · '+stamp(week)+'</small>'+jump:'')+
      '<label>'+(a.since&&!rec.turn?'Draft started in '+a.since+' · ':'')+'To '+esc(a.from)+
      '<textarea id="dx-reply" maxlength="1400" rows="5" placeholder="Write back…">'+esc(draft(a))+'</textarea></label>'+
      '<small id="dx-saved" role="status">Fictional mail · saved on this device</small>'+
      '<div class="dx-bar">'+btn('Keep draft',back)+(a.unsendable?'<small>The address no longer works. The paper is still here.</small>':btn('Send in game',send,'action'))+'</div>';
    return {title:a.from,body,ready:root=>{
      const field=root.querySelector('#dx-reply');
      field.oninput=()=>{
        rec.draft=field.value;
        root.querySelector('#dx-saved').textContent=FarmLife.set('desk',s)?'Draft saved here':'Draft kept until close';
      };
    }};
  }
  function attachment(D,id){
    const {s,session,render,go,btn,save,event,travel,back}=D;
    function keep(key){
      return btn(s[key]?'Show in Files':'Keep a copy',()=>{s[key]=true;save();if(key==='savedPhoto')event('desk-photo','We kept the blurry one.');go('files','/media');});
    }
    const canvas='<canvas class="dx-attachment" width="146" height="80" role="img" ';
    if(id==='photo')return {title:'Coast · frame 2',body:canvas+'aria-label="Two friends on a cliff at dusk"></canvas>'+
      '<p>One of us is looking at the camera. The other one is still trying to get back in time.</p>'+
      '<div class="dx-bar">'+keep('savedPhoto')+travel('years','Take the photo to the diner')+'</div>',ready:root=>D.scene(root.querySelector('canvas'),'coast')};
    if(id==='song'){
      const melody=[60,64,67,69,67,64,62,60],beats=[0,2,3,4,6,8,9,12];
      function play(){
        const Audio=window.AudioContext||window.webkitAudioContext,info=modal.querySelector('#dx-sound');
        if(!Audio){info.textContent='Audio unavailable. Tap along with the dots.';return;}
        const audio=new Audio();
        audio.resume().catch(()=>{info.textContent='This player can’t start audio.';});
        const start=audio.currentTime+.03;
        melody.forEach((note,i)=>{
          const at=start+beats[i]*.21,osc=audio.createOscillator(),gain=audio.createGain();
          osc.frequency.value=440*2**((note-69)/12);osc.type='triangle';
          gain.gain.setValueAtTime(.001,at);gain.gain.linearRampToValueAtTime(.1,at+.015);
          gain.gain.exponentialRampToValueAtTime(.001,at+.4);
          osc.connect(gain).connect(audio.destination);osc.start(at);osc.stop(at+.41);
        });
        const b=modal.querySelector('.dx-action');b.disabled=true;
        info.textContent='Playing eight notes…';
        setTimeout(()=>{audio.close();b.disabled=false;info.textContent='That last one is the car door.';},3100);
        event('desk-song','Played the eight notes an old friend remembered.');
      }
      return {title:'Parking lot',body:canvas+'aria-label="Eight notes, spaced to the beat"></canvas>'+
        '<p id="dx-sound" role="status">Eight notes, recorded on the way home.</p><div class="dx-bar">'+btn('Play',play,'action')+keep('savedSong')+btn('Take to Tabulate',()=>go('project','tabulate'))+'</div>',
        ready:root=>{
          const {rect:r,ellipse:e}=FarmArt.brush(root.querySelector('canvas').getContext('2d'));
          r(0,0,146,80,'#23394a');
          for(let i=0;i<5;i++)r(5,23+8*i,136,1,'#708290');
          for(let i=0;i<4;i++)r(6+i*44,23,1,33,'#bb9287');
          melody.forEach((m,i)=>{const x=13+beats[i]*10,y=58-(m-60)*3;e(x,y,4,3,'#ffcd68');r(x+3,y-17,1,17,'#fff7b3');});
        }};
    }
    if(id==='dinner'){
      const n=session.chairs??s.chairs??4,group=n<=4?n:Math.ceil(n/2);
      function seats(x){
        session.chairs=s.chairs=Math.max(2,Math.min(8,x));
        if(x===5){
          (s.drawer??={}).split=true;
          event('desk-fifth','A fifth chair appeared and the conversation split in two.');
        }
        save();render();
      }
      function credit(by){s.byline=by;save();event('desk-credit','Our paper has a byline.');render();}
      return {title:'The fifth chair',body:canvas+'aria-label="'+n+' chairs around a dinner table"></canvas>'+
        '<div class="dx-bar">'+btn('− Chair',()=>seats(n-1))+'<b>'+n+' seats</b>'+btn('+ Chair',()=>seats(n+1))+'</div>'+
        '<p>'+(n<=4?'One conversation. Everybody is still talking about the bread.':
          group+' people are talking about the bread. The other '+(n-group)+' are discussing the first group.')+'</p>'+
        '<small>A little model to argue about over dinner.</small><details'+(s.byline?' open':'')+'><summary>Whose idea was it?</summary>'+
        ['Both of us','The fifth guest','The restaurant'].map((x,i)=>btn(x,()=>credit(i+1))).join('')+
        (s.byline?'<blockquote>'+['','Equal contributions. Each author independently believed the idea was theirs.','Special thanks to the last person to arrive.','Bread &amp; colleagues. Table 5.'][s.byline]+'</blockquote>':'')+'</details>'+
        btn('Jaimie’s napkin',()=>go('five-chairs'),'drawer')+btn('Back to the letter',back),
        ready:root=>{
          const {rect:r,ellipse:e}=FarmArt.brush(root.querySelector('canvas').getContext('2d'));
          const colors=['#81dac3','#f6ab73'];r(0,0,146,80,'#473c51');e(73,41,49,25,'#2d273e');e(73,39,48,24,'#ad6747');e(73,38,46,22,'#d99750');
          e(73,38,12,5,'#fff3c5');e(73,37,9,4,'#ba653a');for(const x of [68,72,76])r(x,35,1,4,'#ffe09a');
          for(let i=0;i<n;i++){
            const a=i*2*Math.PI/n+.15,x=73+Math.cos(a)*58,y=39+Math.sin(a)*29;
            const c=colors[Number(i>=group)];
            e(x,y+3,8,5,c);e(x,y-3,6,6,'#352339');e(x,y-2,5,4,i%2?'#bc7244':'#f4bd77');
            r(x-2,y-3,1,2,'#372938');r(x+2,y-3,1,2,'#372938');
            e(73+Math.cos(a)*37,39+Math.sin(a)*16,6,4,'#ffefc3');e(73+Math.cos(a)*37,39+Math.sin(a)*16,4,2,c);
          }
        }};
    }
    if(id==='model'){
      const m=s.party??={cells:[1,1,0,0,0,1,1,0],need:1,n:0};
      const change=fn=>{fn();delete m.previous;m.streak=0;save();render();};
      const step=()=>{
        const prev=m.cells.join('');
        m.cells=m.cells.map((_,i,v)=>Number(v[(i+7)%8]+v[(i+1)%8]>=m.need));
        const next=m.cells.join('');
        m.streak=prev!==next&&next===m.previous?1:0;m.previous=prev;
        if(m.streak){
          const drawer=s.drawer??={};
          (drawer.cycles??={})[m.need]=[next,prev];
          event('laughter-'+m.need,'Eight people laughed in turns. Nobody had to hear the whole joke.');
        }
        m.n++;if(m.n===4)event('desk-model','A model of eight people ran for four turns.');save();render();
      };
      return {title:'Contagious laughter',body:'<p>Eight people in a ring. Tap a face to change it. Each laughs if enough neighbors were laughing on the last beat.</p>'+
        '<div class="dx-party">'+m.cells.map((on,i)=>btn(on?'◡':'–',()=>change(()=>m.cells[i]^=1),on?'action':'')).join('')+'</div>'+
        '<div class="dx-bar">'+btn('Needs '+(m.need===1?'one neighbor':'both neighbors'),()=>change(()=>m.need=3-m.need))+btn('Next beat',step,'action')+'</div>'+
        '<p>Beat '+m.n+' · '+m.cells.filter(Boolean).length+' laughing.</p>'+
        '<blockquote>'+(s.drawer?.cycles?.[1]&&s.drawer.cycles[2]?'Daniel  “I’ve got both films here. Which is which? I think I’ve lost the labels.”':
          m.streak?'Daniel  “They’re taking turns. I’ve kept both frames. Can we get that with the other rule?”':
          'Daniel  “Can you make the same two different pictures alternate forever? Try two beats.”')+'</blockquote>'+
        btn('Daniel’s notebook',()=>go('five-chairs'),'drawer')+
        '<details><summary>Hint</summary><p>Start with every other person laughing. Go round the outside of the table. The second row reads right to left.</p></details>'+
        btn('Start over',()=>{delete s.party;save();render();})+travel('lab','Visit the lab'),
        ready:root=>root.querySelectorAll('.dx-party button').forEach((el,i)=>{el.setAttribute('aria-label','Seat '+(i+1));el.setAttribute('aria-pressed',String(!!m.cells[i]));})};
    }
    if(id==='lesson'){
      const n=session.square??2;
      const answer=x=>{
        session.lesson=x===2*n+1?'Yes. Two sides of length '+n+', and one corner.':'Look at the corner. How many times did you count it?';
        if(x===2*n+1){session.square=n===11?2:n+1;event('desk-odd','Taught a square to grow by odd numbers.');}
        render();
      };
      return {title:'The next square',body:canvas+'aria-label="A square of dots and two new edges"></canvas>'+
        '<p>We have '+n+' × '+n+' dots. How many more make the next square?</p><div class="dx-bar">'+
        [2*n,2*n+1,2*n+2].map(x=>btn(x,()=>answer(x))).join('')+'</div>'+
        '<p role="status">'+esc(session.lesson||'')+'</p>'+travel('school','Take this to school'),
        ready:root=>{
          const {rect:r,ellipse:e}=FarmArt.brush(root.querySelector('canvas').getContext('2d'));
          const step=Math.min(16,Math.floor(72/(n+1)));
          r(0,0,146,80,'#233e37');
          for(let i=0;i<=n;i++)for(let j=0;j<=n;j++)
            e(73+(i-n/2)*step,40+(j-n/2)*step,Math.floor(step/3),Math.floor(step/3),i===n||j===n?'#ffbd62':'#d6eee1');
        }};
    }
  }
  return {page,unread};
})();
