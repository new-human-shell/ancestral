/* A fictional inbox on the game laptop. No Ancestral contacts, device
   messages or relay calls are involved. The time gap is in the dates. */
'use strict';
window.FarmFriends=(()=>{
  const friends=[
    ['breezy','Breezy','Dec 12','I had to tell you first. I’m a mom!','I love you. You’re the best thing ever.'],
    ['avery','Avery','Nov 26','I still have that picture of us in the grocery cart.','I love you, you’re the best thing ever.'],
    ['jing','Jing','Nov 3','You remembered the exact day.','I love you. You’re the best thing ever.'],
    ['eran','Eran','Oct 1','I’m keeping this note forever.','I love you. You’re the best thing ever.'],
    ['bagel','Bagel','Sep 22','Just got home. My cheeks still hurt from laughing.','I love you, you’re the best thing ever.'],
    ['kite','Kite','Aug 18','can u send me a pic from where u sit at breakfast? with all the stuff on the table pls','i love u. ur the best thing ever'],
    ['debbie','Debbie','Aug 2','I just read the last page.','I love you, you’re the best thing ever.']
  ].map(([id,name,day,first,last])=>({id,name,day:day+', 2026',portrait:id,first,last}));
  const old=[
    ['Cal','Nov 24','Hey. Are you okay?'],
    ['Sasha','Nov 13','Can you just send a thumbs up when you see this?'],
    ['Nick','Nov 9','You’ve been posting a lot lately. How are you doing?'],
    ['Elena','Nov 2','We’re worried about you. Call when you can.'],
    ['Tom','Oct 29','Haven’t seen you around. Everything all right?'],
    ['Maggie','Oct 26','I’m going to the store. Can I bring you anything?'],
    ['Lee','Oct 17','Was that last post meant to be public?'],
    ['Sam','Oct 8','Hey, it’s late. You still up?'],
    ['Rachel','Oct 3','We’re really worried about you.'],
    ['Paul','Sep 30','You posted more this week than in the last five years. You good?'],
    ['Annie','Sep 22','You don’t have to explain anything. Just checking in.'],
    ['Chris','Sep 10','I read the whole thing. Are you okay?'],
    ['Nina','Sep 1','I’m over by your place if you want to go for a walk.'],
    ['Will','Aug 29','I kept refreshing and there was another one every time.'],
    ['Mel','Aug 21','I know we haven’t talked in a while. Everything okay?'],
    ['Daniel','Aug 16','You’ve been posting a lot recently.'],
    ['Jo','Aug 6','Hey. How have you been?']
  ].map(([name,day,last],i)=>({id:'old-'+i,name,day:day+', 2017',last,portrait:['lake','flower','sunset','mountain'][i%4]}));
  const contacts=[...friends,...old];
  const blocked=new Set(['debbie','eran','bagel']);
  // Each group arrives together, on Kite’s own calendar. A gap is a recall.
  const letters=[
    ['just submitted structural. its 3 here','the bridge is fine haha the group is falling apart',
     'can u take a pic of what everybody is doing rn? i mean from ur chair so i can see it the way u see it',
     'i kinda wanna sit there and do the rest of my degree at ur table'],
    ['btw how much maths is in coding?? we have to use arcgis this semester and i spent like 4 hrs trying to get this stupid river to go where it belongs',
     'then i zoomed all the way out and found ur house :)','well the street','i have a whole map due in the morning and i just kept looking at the street'],
    ['my prof just asked if i wanna stay for a phd in structural fire. dad is so happy bc there would be funding and everything. i got an a+ on that paper and now im scared i did too well lol. when i was doing it i was imagining where all the energy goes every second as the building gets hotter, i could almost see it moving. thats what i wanna study. he wants me to do the same test on 60 more beams',
     'can u be nearly finished w an engineering degree and still wanna start over in physics','i wish i could walk into the kitchen and ask u this'],
    ['midterm break is 9 days if i miss one lab','i checked the flights','', 'i think i cant come. sorry','can we leave that week empty for a bit tho','i really really wanna come'],
    ['the guy in my design group gave himself the job of telling us what our jobs are','thats all he does 😭','anyway i finished my part on the bus',
     'tell me one of the weird things u thought about today pls. even if its only half a thought. i miss that so much'],
    ['do u think the dog knows when im coming home','i opened that pic of us on the grass in the middle of soil mechanics and for a second i could actually feel the heat on my arm',
     'i wanna be there so bad','i have two more exams and i cant read a single line rn'],
    ['i was supposed to record my bit for the structures presentation. i did 11 takes and in the last one i just started talking to u instead lol',
     '', 'i was gonna send it','i think i just wanted to hear somebody moving around in the other room while i studied'],
    ['everyone is ordering the graduation gown. how did these four yrs go so fast?? i keep thinking if i change my major now how much money my family spent getting me here',
     'do u ever get homesick for a day that didnt happen yet','like u working on ur laptop and me doing my stupid calculations next to u and nobody has to go anywhere']
  ];
  const dateLabel=d=>d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
  const replies={
    avery:['Hey you! I was just thinking about you.','Wait, tell me the long version. I have time.','I miss talking like this.','We should get pancakes again. You still go at midnight?'],
    breezy:['Hi! I’m typing this with one thumb and a baby asleep on my other arm.','She learned to clap yesterday. Now she claps every time I sneeze.','How’s your little one doing?','I’m laughing so quietly right now. I just got her down.'],
    jing:['Hi. I wondered if you still checked this.','I remember that too.','I have a little time. What’s up?','I’m here. Go on.']
  };
  function reply(id,body,turn){
    if(!replies[id])return '';
    if(id==='jing'&&Math.random()<.5)return 'Don’t talk to me.';
    if(id==='breezy'&&/\b(baby|kid|daughter|mom|congrats|congratulations)\b/i.test(body))
      return turn%2?'Somehow her socks are in every room but the one she’s in.':'Thank you! She has my nose. I check every morning.';
    if(id==='avery'&&/\b(coffee|pancakes|lunch)\b/i.test(body))return 'Yes! Same booth by the window?';
    return replies[id][turn%replies[id].length];
  }
  const portrait=c=>'<canvas data-portrait="'+c.portrait+'" width="24" height="24" aria-hidden="true"></canvas>';
  const label=c=>'<strong>'+c.name+'</strong>'+(c.first?'<small>best friend</small>':'');
  function open(profile){
    const key='ancestral.pixel.friends.'+JSON.stringify([profile.id,profile.name]);
    let history={},selection=null,offset=0;
    try{
      const data=JSON.parse(localStorage.getItem(key));
      if(Number.isSafeInteger(data?.due))history.due=data.due;
      if(Number.isSafeInteger(data?.letter)&&letters[data.letter])history.letter=data.letter;
      if(Array.isArray(data?.recent))history.recent=data.recent;
      for(const c of friends)if(Array.isArray(data?.[c.id])){
        history[c.id]=data[c.id].filter(m=>m&&typeof m.body==='string'&&typeof m.day==='string'&&typeof m.mine==='boolean').slice(-80);
      }
    }catch{}
    function save(){
      try{localStorage.setItem(key,JSON.stringify(history));return true;}catch{return false;}
    }
    function bump(id){
      history.recent=[id,...(history.recent||[]).filter(x=>x!==id)].slice(0,friends.length);
    }
    // Opening the inbox collects at most one missed delivery. Neither sending
    // nor reading a thread schedules a delivery or selects its contents.
    function checkMail(){
      const now=new Date(),day=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000;
      if(history.due>day)return;
      if(history.due===undefined){
        history.due=day+Math.floor(Math.random()*12);
        if(history.due>day){save();return;}
      }
      const i=history.letter??Math.floor(Math.random()*letters.length);
      const burst=letters[i].map(body=>({body,mine:false,day:dateLabel(now)}));
      history.kite=[...(history.kite||[]),...burst].slice(-80);
      history.letter=(i+1)%letters.length;
      history.due=day+6+Math.floor(Math.random()*15);
      bump('kite');
      offset=0;
      save();
    }
    function mount(root){
      checkMail();
      function paint(html){
        root.innerHTML='<div class="friendbook">'+html+'</div>';
        for(const canvas of root.querySelectorAll('[data-portrait]'))FarmPortraits.draw(canvas,canvas.dataset.portrait);
      }
      function list(){
        selection=null;
        const rank=c=>history.recent?.includes(c.id)?history.recent.indexOf(c.id):friends.length;
        const cards=[...contacts].sort((a,b)=>rank(a)-rank(b)).map(c=>{
          const last=history[c.id]?.at(-1);
          return '<button type="button" data-friend="'+c.id+'">'+portrait(c)+
            '<span>'+label(c)+'<span class="fb-snippet">'+(last?.mine?'You: ':'')+esc(last?.body||c.last)+'</span></span>'+
            '<time>'+esc(last?.day||c.day)+'</time></button>';
        }).join('');
        paint('<header><b>friendbook</b><span>Messages</span></header>'+
          '<div class="fb-list">'+cards+'</div><footer>In-game messages · saved here</footer>');
        const list=root.querySelector('.fb-list');
        list.scrollTop=offset;
        for(const b of list.children)b.onclick=()=>{
          offset=list.scrollTop;
          thread(contacts.find(c=>c.id===b.dataset.friend));
        };
      }
      function thread(c){
        selection=c;
        const messages=history[c.id]||[];
        let date=c.day;
        let html='<time>'+date+'</time>'+(c.first?'<p>'+esc(c.first)+'</p>':'')+'<p>'+esc(c.last)+'</p>';
        for(const m of messages){
          if(m.day!==date){date=m.day;html+='<time>'+esc(date)+'</time>';}
          if(!m.body&&!m.mine&&c.id==='kite'){html+='<small class="fb-recall">Kite recalled a message</small>';continue;}
          html+='<p'+(m.mine?' class="mine"':'')+'>'+esc(m.body)+'</p>';
        }
        const sent=messages.at(-1)?.mine;
        if(sent)html+='<small class="fb-sent">Sent</small>';
        paint('<header><button type="button" class="fb-back" aria-label="Back to messages">‹</button>'+
          portrait(c)+'<span>'+label(c)+'</span></header><div class="fb-log" aria-live="polite">'+html+'</div>'+
          (c.first?'<div class="fb-compose"><input type="text" maxlength="400" placeholder="Write a message…" aria-label="Write a message" autocomplete="off"><button type="button" class="fb-send">Reply</button></div>':'')+
          '<footer role="status">'+(c.first?'In-game messages · saved here':'Archived conversation')+'</footer>');
        const log=root.querySelector('.fb-log');
        log.scrollTop=log.scrollHeight;
        root.querySelector('.fb-back').onclick=list;
        if(!c.first)return;
        const field=root.querySelector('input');
        function send(){
          const body=field.value.trim(),status=root.querySelector('footer');
          if(blocked.has(c.id)){
            status.className='fb-blocked';
            status.textContent='You cannot respond to this conversation.';
            return;
          }
          if(!body){field.focus();return;}
          const day=dateLabel(new Date());
          const turn=messages.filter(m=>m.mine).length,answer=reply(c.id,body,turn);
          messages.push({body,mine:true,day});
          if(answer)messages.push({body:answer,mine:false,day});
          history[c.id]=messages.slice(-80);
          bump(c.id);
          offset=0;
          const stored=save();
          thread(c);
          if(!stored)root.querySelector('footer').textContent='Couldn’t save on this device.';
        }
        root.querySelector('.fb-send').onclick=send;
        field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();send();}};
      }
      if(selection)thread(selection);else list();
    }
    return mount;
  }
  return {open};
})();
