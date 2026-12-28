/* A day at Grandma’s kitchen table. Following up uses calendar days so
   the slips still turn up when the app has been shut for a while. */
'use strict';
(()=>{
  const {get,set,event,show,text,fine,canvas,animate,group}=FarmPage;
  // Every choice has an immediate reply and two later glimpses of what
  // people did on their own. No one has to wait here for the phone to ring.
  const questions=[
    {
      title:'The spare chair',
      ask:'Tess comes to Panera to practice tomorrow’s lesson. Sid works on his novel by the only outlet. There’s one chair between them, and they’ve been offering it to each other for ten minutes.',
      gram:'“Ask the kid. Pip carried a chair halfway across the schoolyard yesterday.”',
      who:'Pip',reply:'“Why do they both have to sit down? You stand up when you’re the teacher.”',
      choices:[
        ['Give Tess the first half hour','Sid takes his coffee outside. “I’ve got a particular tree I need to look at anyway.”',
          'The tree has made it into chapter four. Tess put a folded copy of her lesson under the wobbly table leg.',
          'Sid brought a folding stool from home. It’s still by the counter, for anybody who wants it.'],
        ['Ask Jo for another chair','“I’ve got one with a funny back leg.” Jo hands me a wad of old menus.',
          'Cal cut a little wedge to fit the short leg. Jo sends a picture of two people working in absolute silence.',
          'On Friday the chair goes missing. Jo borrowed it to sit down on her break. Nobody had ever seen her do that.'],
        ['Ask Sid to be the class','Sid closes the laptop. “I was a terrible student. Will that do?”',
          'Tess says Sid spent the whole lesson with his hand up. She finally got to the end without looking at her notes.',
          'Tess has offered to listen to chapter one. Sid is dressed as though he’s going to a wedding.']
      ]
    },
    {
      title:'One quiet room',
      ask:'Mark promised to show everyone a bit of piano he’s working on. Mei just got the little one to sleep on her shoulder in the next room.',
      gram:'“Ask Mei. She walked the floor for forty minutes. She might have an opinion.”',
      who:'Mei',reply:'“She fell asleep in the first place because he was playing. Can he do that part again?”',
      choices:[
        ['Have Mark write down the tune','Mark pats all his pockets. Ramya slides over the back of a grocery receipt.',
          'Susie found the tune in the shopping bag. “I think these last four notes are bananas.”',
          'The melody’s on the fridge now. Someone has written a second part in purple crayon.'],
        ['Go out on the porch and hum it','Mark takes the low part. I spend the first verse trying to figure out which part is mine.',
          'June says she heard us from the pavement. She supplies the last two notes we couldn’t remember.',
          'An envelope comes through the door. June has written words for it.'],
        ['Play the soft part again','Mei sits where Mark can see her. With one free finger, she conducts.',
          'Mark has begun a second verse. He’s left in the little gap where Mei shifted her weight.',
          'I catch Mei humming the new part with both hands in the sink. Mark hasn’t played it for anyone else yet.']
      ]
    },
    {
      title:'The Thursday bins',
      ask:'There’s a green bin in front of every house. There are two blue ones in front of ours. The truck has gone round the bend.',
      gram:'“Ask the kid. Luna watches the whole thing from the window.”',
      who:'Luna',reply:'“That’s Dipper’s. See the little moon?” A crescent of blue plastic is missing from one corner.',
      choices:[
        ['Leave a note on the blue lid','Ramya writes “Here until you want it.” We hold the tape down together in the wind.',
          'The bin is gone. Someone stuck our note on a bowl of oranges by the door.',
          'The empty bowl comes back with a little crescent drawn on the bottom. Now we know where to return it.'],
        ['Walk the street with Grandma','We stop at every gate. Grandma is very thorough. It takes us an hour to go four houses.',
          'We found the owner on the way back. By then Grandma had arranged a walk for the next morning.',
          'There are four of them walking now. They’ve gone all the way to the school.'],
        ['Roll it back to Dipper’s gate','Dipper inspects the wheels. Luna points out the little missing moon to him too.',
          'There’s a chalk crescent on the pavement at Dipper’s house. The bin fits right over it.',
          'Somebody has drawn the rest of the solar system. Saturn takes up half the drive.']
      ]
    },
    {
      title:'The damp book',
      ask:'A shower came through an open window at school. Two pages in the class story are stuck together. Ms. Rose wants to read it aloud this afternoon.',
      gram:'“Ask Daisy. She can tell you what everybody in that story was wearing.”',
      who:'Daisy',reply:'“Those are the pages where they’re lost. We could get lost too.”',
      choices:[
        ['Ask Bea for her copy','Bea looks over her glasses. “If you can carry the whole box, you can have the whole box.”',
          'There are three copies of the story in the box. Each one has a different picture on the front.',
          'The class voted for a fourth cover. Bea is on it, carrying a box of books.'],
        ['Let Ramya fill in the missing bit','“Do we know how far they’ve walked? And did they bring lunch?” Ramya gets out a pencil.',
          'The children spent story time working out how many sandwiches would fit in a small boat.',
          'A paper boat arrives at lunch. Inside is a sandwich for Ramya.'],
        ['Follow Daisy’s detour','Daisy leads the class down the hall. The drinking fountain becomes a waterfall.',
          'Sol found a tiny sign that said WATERFALL. He put a blue mat underneath.',
          'There’s a new sign on the classroom door. “If you find your way back, come in.”']
      ]
    },
    {
      title:'Breakfast at two',
      ask:'The chef has finished his night shift. His friends are meeting for breakfast right about the time he’ll finally be asleep.',
      gram:'“Has anybody asked the man who’s been making everybody else’s breakfast?”',
      who:'Chef',reply:'“I’m wide awake at two in the afternoon. I’d like somebody to make me a pancake for once.”',
      choices:[
        ['Save him a place next time','Jo takes out her calendar. “I’ve got a late start next Wednesday.”',
          'The chef has circled Wednesday twice. Jo says he wants to know if there’ll be coffee.',
          'He’s started a second breakfast club. You can come in your slippers.'],
        ['Leave him a breakfast parcel','Mei wraps up a bun. I write “Good morning” on the bag so it’ll be true whenever he sees it.',
          '“Good morning,” he tells us at six in the evening. He’s saved the bag.',
          'The same bag appears at the end of a long afternoon. There’s a warm bun each for Mei and me.'],
        ['Invite everybody over at two','I make a batch of pancakes. The first one folds in half when I turn it over.',
          'The chef ate the folded one first. “That’s where all the butter went.”',
          'At the diner a little stack of folded pancakes comes out of the kitchen. The chef holds up one hand for a high five.']
      ]
    }
  ];
  const day=()=>{const t=FarmDay.time();return Date.UTC(t.year,t.month,t.day)/86400000;};
  const label=n=>new Date(n*86400000).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
  const slips=()=>get('grandmaSlips',[]);
  const order=n=>((n%questions.length)+questions.length)%questions.length;
  function kitchen(root,offHook=false){
    animate(root,({rect:r,ellipse:e},tick,d)=>{
      const a=FarmPlacesArt.kit(d.canvas),ink='#47303c',cream='#ffeebf',oak='#964831',red='#c54745';
      r(0,0,154,68,'#edb77b');
      for(let i=0;i<154;i+=7)r(i,0,2,43,'#d69664');
      a.window(12,1,38,32,FarmDay.time().night);
      a.box(109,2,29,24,cream,oak);a.text(123,6,'CALL',oak);
      for(let i=0;i<3;i++)r(114,15+i*3,16-i*2,1,oak);
      a.plank(0,33,154,44);a.box(50,37,95,26,cream,oak);
      for(let i=0;i<11;i++)r(54+i*8,38,3,24,'#f3bc8b');
      for(let i=0;i<3;i++)r(51,41+8*i,93,3,'#fc966579');
      e(32,50,23,5,oak);a.box(11,30,42,22,red);r(14,34,36,3,'#e9674a');
      e(32,40,12,9,ink);e(32,39,10,8,cream);e(32,39,4,3,oak);
      for(let i=0;i<10;i++)e(32+8*Math.sin(.628*i),39+6*Math.cos(.628*i),1,1,ink);
      const y=offHook?8:20+(tick%15===2?1:0);
      a.box(7,y,50,9,ink);a.box(5,y+4,13,11,ink);a.box(46,y+4,13,11,ink);
      r(10,y+1,44,2,'#7d5356');
      for(let i=0;i<17;i++)r(54+4*Math.sin(i*1.6),y+11+i*1.7,2,3,ink);
      for(let i=0;i<2;i++){
        const x=63+i*10,b=35-i*6;a.box(x,b,26,19,cream,oak);
        for(let j=0;j<4;j++)r(x+4,b+4+j*3,15-j*2,1,oak);
      }
      e(123,49,14,5,oak);e(123,48,14,5,cream);e(132,39,6,6,ink);e(132,39,4,4,cream);
      a.box(113,34,19,15,'#39867b');e(122,34,9,4,cream);e(122,34,7,3,oak);
      for(let j=0;j<3;j++)r(118+4*j+Math.sin(tick+j),30-(tick+j*5)%14,2,3,'#fffae9b0');
    },260);
  }
  const picture=()=>canvas(154,68,'A red rotary phone and tea on Grandma’s kitchen table');
  const home=['Back to the table',()=>table(),'table'];
  function table(){
    const n=day(),today=slips().find(s=>s.day===n);
    if(today)return read(today);
    const q=questions[order(n)],seen=get('grandmaHeard')===n;
    const earlier=slips().find(s=>s.day<n);
    const root=show('When in doubt, ask Grandma',picture()+fine(label(n)+' · '+q.title)+text(q.ask)+
      text('Grandma  '+q.gram)+(seen?text(q.who+'  '+q.reply):''),[
      !seen&&['Ask '+q.who,()=>{set('grandmaHeard',n);table();},'ask'],
      group('Tell Grandma what you’d do',q.choices.map(([title],i)=>(seen||i!==2)&&[title,()=>resolve(n,i),'idea'+i])),
      group('Look through her papers',[
        ['The blue envelope','loose-prints','prints'],earlier&&['What happened next?',drawer,'drawer',questions[order(earlier.day)].title]
      ])
    ]);
    kitchen(root,seen);
  }
  function resolve(n,choice){
    if(n!==day()||slips().some(s=>s.day===n))return table();
    const entry={day:n,choice,heard:get('grandmaHeard')===n};
    set('grandmaSlips',[entry,...slips()].slice(0,60));
    event('grandma-'+order(n),'We asked Grandma about '+questions[order(n)].title.toLowerCase()+'.');
    read(entry);
  }
  function read(s){
    const elapsed=day()-s.day,q=questions[order(s.day)],answer=q.choices[s.choice];
    const root=show(q.title,picture()+fine(label(s.day)+' · '+answer[0])+
      (s.heard?text(q.who+'  '+q.reply):'')+text(answer[1])+
      (elapsed>=1?fine('The next day')+text(answer[2]):'')+
      (elapsed>=3?fine('Three days later')+text(answer[3]):fine('Grandma puts a slip in the kitchen drawer. There’ll be more to it '+(elapsed?'in a few days.':'tomorrow.'))),[
      group('Look through her papers',[['Open the kitchen drawer',drawer,'drawer'],['The blue envelope','loose-prints','prints']]),
      elapsed>0&&home,
      ['Another day on the farm','seasons','calendar']
    ]);
    kitchen(root,true);
  }
  function drawer(){
    const n=day();
    show('The kitchen drawer',fine('Grandma files the most recent sixty slips by date.'),[home,
      ...slips().filter(s=>s.day<=n).map(s=>[questions[order(s.day)].title,()=>read(s),'slip'+s.day,
        label(s.day)+' · '+(n-s.day>=3?'Two notes':n>s.day?'One note':'From today')])]);
  }
  FarmLife.register({'ask-grandma':table});
})();

// The blue envelope. The labels contradict each other. Each witness keeps
// a separate slip, even after you find the missing stretch of shutter cord.
(()=>{
  const {show,scene,canvas,text,fine,event,group}=FarmPage;
  const {read,write,drawing}=FarmNeighbors;
  const sources={
    'plants-a':['A clay pot','Nothing in it but a little heap of dirt. The yellow tag sticks out on the right.'],
    'plants-b':['The same clay pot','The tag is on the other side. Susie says she turned the pot around every day so the plant would grow straight.'],
    'sheet-a':['In the breeze','A shadow on the sheet. There’s a hand in it, hiding behind the dark fingers of the fence.'],
    'sheet-b':['No wind today','A patch of sunlight. Someone has drawn two little crosses in chalk where the legs of the camera should go.'],
    'bench-a':['The first coat','Wet green paint. A hair from the brush has made a long curve through the drips.'],
    'bench-b':['On the step','A ladder leans against the bench. The green paint is dry except for a little crescent under the arm.'],
    'camera-a':['The shutter','There’s a socket on the side with a little string caught in the thread. The rest of the string is missing.'],
    'camera-b':['Behind the camera','A long cord runs round behind the flowerpot, through a little loop and right up to the bench. You could take the picture without leaving your seat.'],
    'susie-a':['Susie','“I had to run all the way back here before it went off. Ask Grandma. She was sitting right here.”'],
    'grams-b':['Grandma','“I wouldn’t have been sitting down. I was holding the camera. I remember how heavy it was.”']
  };
  function evidence(key){
    const [name,line]=sources[key],seen=read().slips||[];
    if(!seen.includes(key))write({slips:[...seen,key]});
    const a=key.endsWith('-a');
    const cord=key==='camera-b'&&read().slips.includes('camera-a');
    if(cord)event('blue-shutter','A cord can run from a camera to a bench. Grandma left both names on the envelopes.');
    scene(name,[line,...(cord?['The socket on the other camera was so small. A cord like this would fit.']:[])],[
      ['Keep looking',closeModal,'look'],['Show Grandma',()=>prints(a?0:1,true),'prints'],
      [a?'Look in the second print':'Back to the first print',a?'neighbor-second':'neighbor-first','swap']]);
  }
  function opinion(i,answer){
    const labels={...read().labels,[i]:answer};write({labels});
    event('blue-opinion','Grandma wrote what I thought on a separate piece of paper.');
    prints(i,true);
  }
  function prints(index=0,back=false){
    const s=read(),third=!!s.souvenir,which=Number(index)===2&&third?2:Number(index)===1?1:0;
    const n=third?3:2,picture=canvas(160,66,'The garden, a green bench and a white sheet');
    const people=['Grandma','Susie','Both of them','Whoever was holding the cord'];
    const guess=s.labels?.[which],list=(s.slips||[]).filter(k=>k.endsWith(which?'-b':'-a'));
    const labels=['“Mother’s garden. Susie took this one. Bench still drying.”',
      '“The day we painted the bench. Taken by Mother.”'];
    const copy=['Grandma finds two copies of the same picture in different envelopes. “Well. I thought they were the same.”',
      '“My mother wrote on the first one. This is my handwriting. I think that’s my mother on the bench.”',
      '“And who took this one? We can put something on the back before we forget.”'][which];
    const thirdBack=third?['Picture night · '+new Date(s.souvenir.day*86400000).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}),
      s.souvenir.guest?'We saved a place for '+s.souvenir.guest+'.':'Somebody came in late.',
      s.souvenir.music?'Mark played our tune.':'Mark brought the guitar.'].join(' '):'';
    const reverse='<article class="nb-back">'+text(which===2?thirdBack:labels[which])+
      (guess?fine('Your slip · '+guess):'')+'</article>'+
      list.map(key=>'<details><summary>'+esc(sources[key][0])+'</summary>'+text(sources[key][1])+'</details>').join('');
    const ready=s.slips?.includes('camera-a')&&s.slips.includes('camera-b');
    const body=fine('From the blue envelope · '+(which+1)+' / '+n)+(back?reverse:'<div class="nb-print">'+picture+'</div>'+text(copy))+
      '<div class="nb-thirds" data-flip></div>';
    const root=show('Loose prints',body,[
      [which===2?'Go back to picture night':'Step into this print',['neighbor-first','neighbor-second','neighbor-screening'][which],'there'],
      group('About the photographer',[
        back&&!guess&&['Tell her who took it',()=>scene('Grandma gets a pencil','“Here, on a slip. There’s no need to rub out what’s already there.”',
          (which===2?['I did','A friend','We never did find out']:people).map((name,i)=>[name,()=>opinion(which,name),'guess-'+i])),'slip'],
        ['Lay both pictures down',compare,'compare',ready?'About that long cord…':'Which details changed?']
      ]),
      group('Back to today',[['Susie’s garden today','neighbor-yard','now'],['Grandma’s kitchen table','ask-grandma','table']])
    ],'neighbors');
    FarmPage.actions([['‹ Earlier',()=>prints((which+n-1)%n,back),'prev'],
      [back?'Front':'Turn over',()=>prints(which,!back),'flip'],['Next ›',()=>prints((which+1)%n,back),'next']],root.querySelector('[data-flip]'));
    if(!back)drawing(root,a=>FarmNeighborsArt.garden(a,which===2?{...s,belt:true,strip:true}:{},0,which));
  }
  function compare(){
    const s=read(),both=s.slips?.includes('camera-a')&&s.slips.includes('camera-b');
    const body=[0,1].map((i)=>'<div class="nb-print"><canvas width="160" height="66" class="life-pixel" aria-label="Print '+(i+1)+'"></canvas></div>'+
      fine((i?'Taken by Mother':'Taken by Susie')+(s.labels?.[i]?'  /  Your slip · '+s.labels[i]:''))).join('');
    const heard=both?'“Oh, of course. A shutter release.” Grandma takes a length of yarn from the basket. “Here, sit on this end. Pretend I’m the camera.”':
      '“Well, look at that. A whole ladder. How do you suppose I missed it?”';
    const root=show('Side by side',body+text(heard),[
      both&&['Give the yarn a tug',()=>{
        write({shutter:true});event('blue-yarn','I was the bench. Grandma was the camera. Neither of us was sure who took the picture.');
        scene('Click','“In that case I could have taken it. So could she.” Grandma lets go. “There ought to be a picture of us trying to work this out.”',
          [['Make one at the picture show','susie','invite'],['Put both names back',()=>prints(0,true),'prints']]);
      },'yarn'],
      ['First print',()=>prints(0),'first'],['Second print',()=>prints(1),'second']
    ],'neighbors');
    root.querySelectorAll('canvas').forEach((c,i)=>FarmNeighborsArt.garden(FarmPlacesArt.kit(c),{},0,i));
  }
  FarmLife.register({'loose-prints':prints,'photo-detail':evidence});
})();
