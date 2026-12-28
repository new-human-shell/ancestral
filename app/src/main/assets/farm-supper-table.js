/* One conversation is easy to follow. At a crowded table you can catch
   the other story by passing the dish right across the middle. */
'use strict';
window.FarmSupperTable=H=>{
  const {page,paint,touch,update,draft,write,sound,text,fine,menu,s}=H;
  const A=FarmSupperArt;
  const family=['Ramya','Mei','Luna','Jason'];
  const guests={alone:[],parents:['Mark','Susie'],train:['Pip','Nell'],kite:['Daisy','Sal'],cafe:['Jo','Cal']};
  function chairs(k){
    const [a,b]=guests[k];
    return a?['Ramya','Luna',a,b,'Mei','Jason']:family;
  }
  const snippets={
    Ramya:'“Boop.” One drop of sauce on her fingertip.',
    Mei:'“The first time I made that I pulled it through a hole in my sleeve.”',
    Jason:'He puts his fork down so he can explain what he meant by half.',
    Luna:'“I want the little one. And the big one for my little one.”',
    Nell:'“Pip says I’m allowed a short bridge with mine.”',
    Pip:'“Don’t take that one. It’s holding up the plate.”',
    Daisy:'“I think the blue is on the other side.”',
    Sal:'He turns it over to see if Daisy was right.',
    Jo:'“I’ve brought a jug. I’ll tell you what’s in it when I find out.”',
    Cal:'“It’s amazing how loud a fork is if you’re trying to be quiet.”',
    Mark:'He takes the smallest piece and draws a tiny baseball diamond in the sauce.',
    Susie:'“I remember ordering this. I’m pretty sure it was a Tuesday in May.”'
  };
  const dinners={
    alone:[
      [['Mei','Lulu put a spoon by the kitchen door. Three times I put it back.'],['Luna','It’s for the person who comes when everybody’s eating.'],['Jason','We could put a paper napkin there.'],['Ramya','We could put a chair there.']],
      [['Ramya','If you say “set one more place” in the right tone of voice, the person who’s coming always turns up.'],['Mei','Let’s try it.'],['Luna','One more place, please.'],['Jason','Solomon is at the door.']]
    ],
    parents:[
      [['Mark','An umpire calls the runner safe before he gets home. What’s he seen?'],['Luna','A little piece of him was already there.'],['Ramya','The rest of him was just bringing the spoon back.']],
      [['Susie','He packed two lunches when he only played one game a day.'],['Mei','Did he eat the other one in the car?'],['Susie','It was for the boy who had to stay behind and put the bases away.']]
    ],
    train:[
      [['Pip','You said the track can’t go through the kitchen. It’s going across it.'],['Luna','Where does it stop?'],['Pip','It only stops if you order something.']],
      [['Nell','A railway full of people going home from work. If it stops serving food at five, when does the driver eat?'],['Jason','What if we just sent a plate along the track?'],['Mei','We need an engine that can corner with soup.']]
    ],
    kite:[
      [['Daisy','Let’s fold the napkins so they look like the birds in my tree.'],['Ramya','Which birds?'],['Daisy','The folded ones.']],
      [['Sal','I used a sheet of paper from the kitchen. Now I can only remember the first half of my shopping list.'],['Mei','What was on the other half?'],['Sal','Something with feathers, apparently.']]
    ],
    cafe:[
      [['Cal','I wrote a timer for the kitchen. It only goes off if you’re still waiting.'],['Luna','How does it know?'],['Cal','I was hoping you could tell me.']],
      [['Jo','I bring a cup out to Cal when he’s nearly finished.'],['Jason','How do you know he’s nearly finished?'],['Jo','I’ve seen him finish that program thirty times.']]
    ]
  };
  const interleaved={
    alone:'Luna shoves the spoon under the door. A paw reaches in and takes it.',
    parents:'Mark gets up. The kitchen door is just ajar. “Here,” he says, sliding a plate through, “for the last one off the field.”',
    train:'Nell ties a piece of string to a tray. Pip pulls it all the way to the kitchen, stopping only once for a small landslide of butter.',
    kite:'A blue swallow lands in the empty dish. Inside one wing, in Sal’s writing, is the end of a shopping list. “Remember to eat.”',
    cafe:'Jo leans over Cal’s shoulder and shuts the laptop. “There,” she says. “That’s the sound it should make.”'
  };
  const replies={
    alone:['A chair beside the little door','A paw print in the margin'],
    parents:['One page of baseball rules in crayon','A tiny sandwich for the boy on the field'],
    train:['A railway timetable with only mealtimes on it','The saucer with the long string'],
    kite:['A paper swallow made from a napkin','Half a grocery list'],
    cafe:['A drawing of an extremely patient timer','The last cup of the day']
  };
  const cross=(a,b,len)=>Math.abs(a-b)===len/2;
  function moves(trail,len){
    const x=trail.at(-1);
    return [(x+1)%len,(x-1+len)%len,(x+len/2)%len].filter(i=>!trail.includes(i));
  }
  function crossed(trail,len){return trail.some((x,i)=>i&&cross(x,trail[i-1],len));}
  function way(trail,len){
    if(trail.length===len)return crossed(trail,len)?trail:null;
    for(const next of moves(trail,len)){
      const solution=way([...trail,next],len);
      if(solution)return solution;
    }
    return null;
  }
  function company(){
    const {plate}=draft();
    const root=page('How many plates?',menu[plate.dish].name+' on a blue saucer',
      text(plate.description)+fine('Our four. Or two more places at the corners. A little dinner story, in its own hour.'),[
      ...Object.entries(guests).map(([key,extra])=>[extra.length?extra.join(' and '):'Just the four of us',()=>{
        if(write({guest:key,stage:'pass',trail:[0]}))pass();
      },'chairs-'+key,key==='alone'?'One conversation.':'Two stories at once.']),
      ['Leave the plate on the table',()=>closeModal(),'leave']
    ]);
    paint(root,(a,n)=>A.served(a,n,plate));
  }
  function pass(){
    const q=draft(),list=chairs(q.guest),len=list.length;
    let trail=q.trail.slice(),clue='';
    const root=page('Pass it round','A table seen from above. Pass to either neighbor or straight across.');
    const legal=()=>moves(trail,len),extra=()=>crossed(trail,len);
    function send(i){
      if(!legal().includes(i))return;
      const next=[...trail,i];
      if(!write({trail:next}))return;
      trail=next;clue='';sound([0,3,5,7,10,12].slice(trail.length-1,trail.length));refresh();
    }
    function reset(t){
      if(!write({trail:t}))return;
      trail=t;clue='';refresh();
    }
    function help(){
      const seq=way(trail,len);
      clue=(seq?'The serving spoon points to ':'From the start, try ')+(seq||way([0],len)).map(i=>list[i]).join(' → ')+'.';
      refresh();
    }
    function sit(){
      if(trail.length<len)return;
      if(write({stage:'talk',side:null,read:[],joined:extra(),turn:0}))talk();
    }
    function refresh(){
      const last=trail.at(-1),full=trail.length===len,options=legal();
      const message=!full?(trail.length===1?'Serve everyone once. Pass to a neighbor or straight across. A crossing carries one story to the other side.':
        options.length?snippets[list[last]]:'The last plate is out of reach. You can go back a step.'):
        len===4?'The table goes very quiet. There’s the sound of a spoon scraping the bottom of a bowl.':
        extra()?'One dish has been across the middle. You can hear both stories.':'You can hear one end. The other end can write you a note.';
      update(root,fine(trail.map(i=>list[i]).join(' → '))+text(clue||message),[
        ...options.map(i=>[list[i],()=>send(i),'pass'+i,cross(i,last,len)?'Across':'Beside']),
        full&&['Sit down',sit,'sit']
      ],options.length===3?3:2,[],[
        trail.length>1&&['Go back one',()=>reset(trail.slice(0,-1)),'undo'],
        !full&&['A little help',help,'help'],
        trail.length>1&&['From the start',()=>reset([0]),'again'],
        ['Change the chairs',()=>{if(write({stage:'chairs'}))company();},'chairs']
      ]);
    }
    refresh();
    const c=paint(root,(a,n,d)=>A.table(a,n,d,q.plate,list,'pass',legal(),trail));
    touch(c,(x,y)=>{
      const i=A.positions[len].findIndex(([u,v])=>Math.hypot(x-u,y-v)<21);
      if(i!==-1)send(i);
    });
  }
  function talk(){
    const q=draft(),list=chairs(q.guest),small=list.length===4;
    const stories=dinners[q.guest],seen=q.read;
    let highlight=[];
    const root=page('Who’s talking?','A story passes from one end of the table to the other.');
    const choices=()=>{
      const line=small?'There’s time for a story before the dishes go in.':seen.length?
        'There’s still something going on at the other end of the table.':'Two conversations start at once.';
      const labels=small?['The spoon at the door','One more place']:['By the wall','By the window'];
      update(root,text(line)+fine(small?'Both will fit.':q.joined?'Lean over the dish to hear both sides.':'You can follow one end. They’ll save the other on a napkin.'),[
        ...stories.map((v,i)=>!seen.includes(i)&&[labels[i],()=>choose(i,0),'hear'+i,v[0][0]+' · '+v[0][1]]),
        seen.length&&['Take the plates in',()=>end(seen),'end']
      ],1);
    };
    function choose(side,turn){
      if(!write({side,turn}))return;
      const words=stories[side],[who,phrase]=words[turn];
      highlight=[list.indexOf(who)];
      const last=turn===words.length-1;
      update(root,fine(who+'  ·  '+(turn+1)+' / '+words.length)+text('“'+phrase+'”'),[
        [last?'Wait for the laugh':'Keep listening',()=>{
          if(!last)return choose(side,turn+1);
          const read=[...seen,side];
          if(read.length===2||!q.joined&&!small)return end(read);
          if(write({read,side:null,turn:0}))talk();
        },'next']
      ],1);
    }
    function end(read){
      if(write({stage:'clear',read,side:null,turn:0}))clear();
    }
    if(q.side==null)choices();else choose(q.side,q.turn);
    paint(root,(a,n,d)=>A.table(a,n,d,q.plate,list,'talk',highlight,null,draft().side));
  }
  function clear(){
    const q=draft(),collected=q.read.length===2;
    const note=collected?interleaved[q.guest]:replies[q.guest][q.read[0]];
    const root=page('The blue plate','The little tin waits for the last serving',
      text(collected?note:'Between the dishes and the sink · '+note+'.')+
      text('Luna goes round offering everyone one more bite. Then she gets the blue plate. “For the person who makes the sandwiches. Who makes their sandwich?”')+
      '<label class="sup-title">A name for this recipe<input type="text" maxlength="40" autocomplete="off" placeholder="'+escAttr(menu[q.plate.dish].alias)+'"></label>',[
        ['Wrap up the extra serving',()=>save(true),'pack',s().pack?'Replace the serving of “'+s().pack.title+'” on the plate.':'The blue plate comes home after each visit.'],
        ['Keep it here',()=>save(false),'save','A little breakfast for tomorrow.']
      ]);
    function save(pack){
      const entered=root.querySelector('input').value.trim();
      H.remember({...q.plate,title:entered||menu[q.plate.dish].alias,guest:q.guest,read:q.read,note},pack);
    }
    paint(root,(a,n)=>A.served(a,n,q.plate,true));
  }
  const offstage=p=>p.read.length===1?dinners[p.guest][1-p.read[0]]:null;
  return {company,pass,talk,clear,offstage,guests};
};
