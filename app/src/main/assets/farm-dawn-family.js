/* One pair of field glasses. Three people's ideas of silence. */
'use strict';
window.FarmDawnFamily=H=>{
  const {A,q,write,env,here,age,who,together,lit,places,summary,clock,change,note,page,paint,info,route}=H;
  const {actions,text,fine,today,say}=FarmPage;
  const {w,h}=A;
  const {ink,dark,deep,teal,blue,sky,foam,pine,fern,leaf,cream,white,light,gold,sand,orange,red,rose,crimson,bark,wood,oak}=A.palette;
  const {names}=FarmLife;
  const people=['mei','luna','ramya','jason'];
  const withMe=()=>people.includes(together())&&together()!==who()?together():null;
  const notice=(id,who,body)=>{
    const t=clock(),date=today(t),at=t.minutes<389?t.minutes+1440:t.minutes;
    const messages=q().messages||[];
    if(!messages.some(m=>m.id===id&&m.date===date))write({messages:[...messages,{id,who,body,date,at}].slice(-24)});
  };
  const messages=key=>(q().messages||[]).filter(m=>m.date===key);
  const sheet=k=>FarmSprites.create(FarmYears.visual({
    appearance:AvatarMaker.namedPreset(k,k==='jason'?'Male':'Female')},k).appearance,0,k==='luna'?age():null,false);
  function warm(k,v=env(),home=false){
    const pair=[who(),k].filter((x,i,arr)=>people.includes(x)&&arr.indexOf(x)===i);
    const sheets=pair.map(sheet),where=here();
    return (a,n)=>{
      const {d,r,e,line,box}=a;
      if(home){
        r(0,0,w,h,wood);box(6,4,w-12,71,ink,bark,sand);
        d.save();d.beginPath();d.rect(11,8,w-22,62);d.clip();
        A.skyBand(a,w,69,v);A.tree(a,41,81,47,v,true);A.air(a,w,h,v,n);d.restore();
        for(let i=0;i<4;i++)box(17+49*i,7,4,64,oak,ink,sand);
        box(2,69,w-4,6,sand,bark,cream);box(6,78,176,36,oak,bark,sand);
        for(const x of [17,148]){
          box(x,78,24,17,teal,ink,foam);box(x+22,82,8,8,foam,ink);r(x+24,84,4,4,oak);
          for(let i=0;i<6;i++)r(x+11+A.wave(n*.2+i,2),75-(n+i*2)%14,2,2,'#fffada88');
        }
        A.animal(a,'comma',44,61,n*.5);
      }else{
        A.skyBand(a,w,78,v,where);A.lake(a,0,66,w,48,v);
        for(const x of [12,137,156,172])A.reeds(a,x,106,pine,n*.2+x);
        for(const x of [35,148])r(x,81,5,34,bark);
        box(15,83,158,13,wood,bark,sand);
        for(let j=0;j<18;j++)r(19+j*9,85,1,10,bark);
        A.animal(a,places[where][3][0],34,75,n*.4);
        A.air(a,w,h,v,n);
      }
      sheets.forEach((sprite,i)=>{
        const space=H.still()?7:Math.max(7,19-n*.8);
        const x=82+Math.round((i?1:-1)*space),y=54+A.wave(.24*n+i);
        e(x+12,86,9,2,'#33233e66');d.drawImage(sprite.frame(i?'left':'right',0),x,y);
      });
      if(n>13||H.still()){
        const y=40+A.wave(.29*n);
        e(92,y,3,3,rose);e(97,y,3,3,rose);line(91,y+1,94,y+5,red,2);line(98,y+1,94,y+5,red,2);
        r(91,y-1,2,1,white);
      }
    };
  }
  const lines={
    mei:[
      'I’ve been trying to film that little red one for three days. All I have is twelve excellent shots of an empty branch.',
      'Wait. Do you hear the tiny inhalation before the second whistle? That’s where I want the curtain to go up.',
      'I wrote the first line in Chinese. It’s funny how the bird gets all the best parts either way.'
    ],
    luna:[
      'Can you hear what it’s saying? I mean before you turn it into a bird noise.',
      'I think that bird is looking through the wrong end. We must be VERY small.',
      'I made a place for the next person who comes. It’s between our two names.'
    ],
    ramya:[
      'I’ve brought a very good book and I have tried to read this sentence eleven times. Something keeps happening in the grass.',
      'The author says “the stillness of the morning.” I’ve counted six different kinds of racket since the bottom of the page.',
      'I’m putting in a footnote. I respect this book too much to let this go.'
    ],
    jason:[
      'I had a very good thought on the way over here. Hang on. Can you give me the last thing we both looked at?',
      'There are fourteen little spaces on this sheet. Somebody’s drawn a fifteenth on the back for the person holding the glasses.',
      'If you want I can stay very still and you can draw the top of my head.'
    ]
  };
  const offer={
    mei:['Hold the strap for her','She films the empty branch for almost a minute. Then, for one frame at the very end, the whole screen is red.',
      'The blur at the end of my movie is a close-up. I am prepared to defend this.'],
    ramya:['Wait for the next sound','She puts the book facedown on her knee. The two of you stay there until a water drop falls very noisily off the end of a leaf.',
      'An amendment to page 61. Even a drop of water has an opinion.'],
    luna:['Give her the field glasses','She turns around. Through a pair of little round windows you can see that she’s going cross-eyed.',
      'There is a picture of YOU on the other side of the bird paper.'],
    jason:['Draw the top of his head','It takes nine strokes. He asks for three more, for the hair he distinctly remembers being there.',
      'I’ve been drawn from above. Could someone please find me a hat?']
  };
  function select(){
    info('Company for the walk',[
      'There’s just the one pair of field glasses. The strap stretches far enough for two.',
      withMe()?names[withMe()]+' is standing at the bend in the path.':'The only footsteps are your own.'
    ],[
      ...people.filter(k=>k!==who()).map(k=>[names[k],()=>invite(k),'with-'+k,offer[k][0]]),
      ['Take some time alone',()=>{if(change({guest:'alone'}))pause(here());},'alone']
    ]);
  }
  function invite(k){
    if(!H.own()||!people.includes(k)||k===who())return;
    const phase=Math.max(env().phase,({mei:2,luna:3,ramya:4,jason:0})[k]);
    if(change({guest:k,phase}))meet(k);
  }
  function meet(k){
    if(!H.own()||!people.includes(k)||k===who())return;
    const i=q().visits?.[k]||0;
    const root=page(names[k],names[k]+' on the walk',fine(summary(env()))+say(k,lines[k][i%3]),[
      [offer[k][0],()=>{
        if(!write({visits:{...q().visits,[k]:i+1}}))return;
        note('companion-'+k,offer[k][1]);notice('company-'+k,k,offer[k][2]);
        info('Two views',offer[k][1],[
          ['Stay close',()=>snuggle(k),'close'],['One more question',()=>meet(k),'ask'],
          route(here(),'Keep walking together','together')
        ],warm(k));
      },'share'],
      ['An arm around each other',()=>snuggle(k),'close'],
      ['A different companion',select,'company'],route(here(),'Set off together','together')
    ]);
    paint(root,warm(k));
  }
  function snuggle(k,home=false){
    if(!k)return select();
    write({held:{...q().held,[k]:true}});
    const line={
      mei:'A cold nose against your cheek. She pulls her sleeve down over your fingers and her own.',
      luna:age()<=5?'She hooks her little finger around yours. The other hand is busy keeping the field glasses warm.':
        'She holds on with her little finger, exactly the way she did when she could barely reach.',
      ramya:'“I am only leaning this hard because you’re on the right side of the sun.” She leans harder.',
      jason:'He rests his chin on the top of your head. You hear his laugh before you feel his shoulders move.'
    };
    info('Shh.',[line[k],'Two notes. A pause. The ones that follow sound very far away.'],[
      ['Whistle together',()=>H.calls('comma'),'duet'],['A little longer',()=>pause(here(),k),'linger'],
      home&&['Back to the window',sill,'window']
    ],warm(k,env(),home));
  }
  function pause(k,key=withMe()){
    const last=!!q().rest?.[k];
    const stillness={
      porch:'The lip of the cup is still hot. Inside, the little numbers on the stove change one at a time.',
      wood:'One of the trunks, quite gently, begins to creak.',
      bridge:'A spoonful of water is going over each of the stones. It must have been doing this before you woke up.',
      reed:'The wind goes around a corner. You can hear exactly where.',
      hide:'Somebody peeled the backing off a sticker and pressed the empty border to the wall. A whole hillside fits inside.',
      hill:'A pinprick light goes off in a house below. The one two windows down comes on.',
      orchard:'A pear lands at your feet. A small patch of blue has opened up in the tree.'
    };
    if(!last)write({rest:{...q().rest,[k]:true}});
    info(places[k][0],[stillness[k],key?names[key]+' says nothing. It’s nice to have somebody else here to hear it.':
      last?'There it is again.':'For the next few minutes nobody needs you to be anywhere.'],[
      key&&['A little closer',()=>snuggle(key),'close'],
      ['Listen',()=>H.calls(places[k][3][0]),'hear'],['Wait for another light',()=>{
        if(change({phase:(env().phase+1)%6}))pause(k,key);
      },'later'],['Some company',select,'company'],['At the striped table',()=>table(k),'table']
    ],key?warm(key):undefined);
  }
  function table(k){
    if(!H.own())return;
    if(k==='hill')return stick();
    if(k==='reed')return mud();
    if(k==='hide')return fold();
    return test(k);
  }
  function stick(){
    const phases=[1,2,3,4,5],goal=A.shadow({phase:2});
    const v={...env()};let i=phases.indexOf(v.phase);
    if(i<0)i=0;
    const root=page('How to keep a shadow','A stick standing up beside a chalk ring, casting a shadow.',
      text(H.age()>5?'In Lulu’s old drawing the shadow of a stick ends inside a little chalk ring. When was she here?':
        '“It moved when I got my chalk.” Lulu draws a ring where the shadow ended. Can you make it come back?')+
      '<div class="dawn-hint" aria-live="polite"></div><div class="dawn-three"></div>',[
        ['Mark the light',mark,'mark'],['Start again',stick,'again']
      ]);
    const hint=root.querySelector('.dawn-hint');
    const ready=()=>i===1&&v.sky==='clear';
    function update(){
      v.phase=phases[i];
      const dx=A.shadow(v)-goal;
      hint.textContent=H.hours[v.phase]+' · '+(v.sky!=='clear'?'No sharp shadow. Try the sun.':dx?
        'Tip '+Math.abs(dx)+' marks '+(dx>0?'right':'left')+' of the ring.':'The tip fits the ring!');
      root.querySelector('[data-choice="mark"]').disabled=!ready();
    }
    actions([['Earlier',()=>{i=(i+4)%5;update();},'earlier'],['Sun',()=>{v.sky='clear';update();},'sun'],
      ['Later',()=>{i=(i+1)%5;update();},'later']],root.querySelector('.dawn-three'));
    update();
    paint(root,(a,n)=>{
      const {box,r,e,line}=a;
      A.skyBand(a,w,58,v);
      r(0,56,w,58,leaf);box(14,61,160,46,sand,bark,cream);
      const x=78,y=87,u=x+A.shadow(v)*1.6,ring=x+goal*1.6;
      for(let k=-38;k<=50;k+=2)r(x+1.6*k,92,1,k%10?3:7,k%10?wood:bark);
      e(ring,y,7,5,ready()?teal:white);e(ring,y,5,3,sand);
      if(v.sky==='clear'){line(x,y-1,u,y-1,'#71464699',3);e(u,y,3,2,bark);}
      box(x-2,y-40,5,42,wood,bark,light);r(x-1,y-37,3,4,red);
      A.air(a,w,h,v,n);
    });
    function mark(){
      if(!ready()||!change({sun:true,phase:v.phase,sky:v.sky}))return;
      notice('stick','mei','A stick, a ring and the sun. Lulu has made a clock that only tells one time.');
      note('sun','There’s a clock on the hill that only says 6:30.');
      info('6:30 AM',['A perfect fit. “Can we leave it here? I want to come back and see if it remembers.”',
        'On the path back down, all the little posts are telling the same time.',H.guide()],[
          route('reed','Follow the tracks to the reeds'),['Look again',stick,'again']
        ]);
    }
  }
  function mud(){
    let step=0,error='';
    const v=env(),root=page('Where did she go?',
      'Three trails split. Follow the little scratches with three toes.',
      text('Lulu has pressed the point of a twig into every print except the little three-toed ones.')+
        '<div class="dawn-hint" aria-live="polite"></div><div class="dawn-three"></div>',
      [['Back to the start',()=>{step=0;error='';draw();},'reset']]);
    const order=[[2,1,0],[0,2,1],[1,0,2]],words=['three toes','four pads','a pair of boots'];
    const path=['To the reed','Over a flat stone','Under a rail','At the far bank'];
    function draw(){
      root.querySelector('.dawn-hint').textContent=error||path[step]+' · '+order[step].map((i,j)=>['left','middle','right'][j]+' '+words[i]).join(', ')+'.';
    }
    function pick(j){
      const kind=order[step][j];
      if(kind===0){
        error='';step++;FarmDevices.sound([2+step*2,7+step]);
        if(step===3){
          if(!write({track:true})){step--;return;}
          notice('mud','ramya','For the record, the prints leading to the big bird belonged to the small bird. There were two.');
          note('track','Across the mud, one trail crossed another.');
          return info('Two pairs of feet',[
            'The big white bird stands motionless in the shallows. The trail goes directly to those long feet, then right through them.',
            'A tiny brown wren comes out from behind one ankle. The big bird hasn’t moved.',
            H.guide()
          ],[['Follow the wren',()=>H.openGlass('wren'),'wren'],route('porch','Follow the wren back to the porch'),
              ['Look at the tracks again',mud,'again']],(a,n)=>{
            A.small(a,n,'reed',v,'heron');A.animal(a,'wren',85+A.wave(.17*n,33),93,n,.66);
          });
        }
      }else error=kind===1?'Four little pads. Whoever made these went home to a warm keyboard. Try the three toes.':
        'Two boot heels the size of apples. That’s the person following the bird! Try the three toes.';
      draw();
    }
    actions(['Left','Middle','Right'].map((label,j)=>[label,()=>pick(j),'path'+j]),root.querySelector('.dawn-three'));
    draw();
    paint(root,(a,n)=>{
      const {r,e,line}=a;
      A.lake(a,0,0,w,h,v);e(92,88,131,77,sand);e(95,92,122,72,'#d88f65');
      for(const x of [1,13,175,184])A.reeds(a,x,52,pine,x+n*.15);
      function trace(x,y,kind){
        if(kind===0){
          for(const dx of [-4,0,4])line(x,y,x+dx,y-5+Math.abs(dx)/2,bark,2);
          r(x,y,2,4,bark);
        }else if(kind===1){
          e(x,y+1,4,3,bark);for(let i=0;i<4;i++)e(x-4+i*3,y-3+(i%3?0:1),1,2,bark);
        }else{
          for(const dx of [-4,3]){e(x+dx,y-2,3,4,bark);r(x+dx-2,y+3,5,3,bark);}
        }
      }
      trace(94,101,0);trace(89,86,0);
      for(let j=0;j<3;j++)for(let t=0;t<4;t++)trace(94+(j-1)*(31+9*t)+(t%2?3:-3),70-13*t,order[step][j]);
      for(let j=0;j<3;j++){
        e(83+11*j,11,4,4,ink);e(83+11*j,11,3,3,j<step?gold:cream);
      }
    });
  }
  const experiments={
    porch:[
      'The pitcher is full of rainwater. A feather is stuck halfway up the neck. Lulu’s finger won’t fit.',
      ['Tip in a little water','Hold the handle still','Tap the table'],
      ['The floating feather rises to meet your finger. “You made my hand longer.”','The feather bobs, just out of reach.','The feather goes round, level with the same chip in the glass.'],0,
      'I found the glass pitcher. It was next to the sink with a note that says HAND EXTENDER.'
    ],
    wood:[
      'A hollow branch, a little brass nut and two ears. What changes if you put one ear right against the wood?',
      ['Flick the brass nut','Put your ear down','Listen from the path'],
      ['A sharp little tick. Is that all?','A hundred small ticks hidden inside that one. The tree is still ringing when you take your ear away.','At this distance you can barely hear it over your shoes.'],1,
      'Lulu walked over to the kitchen table and put her ear against it. Could somebody very gently put a cup down?'
    ],
    bridge:[
      'A leaf goes from the first post to the last in four ticks. How many ticks from the first post to the middle? Try counting the lanterns.',
      ['One','Two','Four'],
      ['That’s the first lantern past the post.','Two out, two home. Lulu marks the middle of the rail with a piece of string.','Four brings us to the far end.'],1,
      'There’s a piece of string on the bridge. Please leave it exactly where it is. It measures half a trip.'
    ],
    orchard:[
      'The flowers look the same. Which one has a visitor? Watch the stems when the wind drops.',
      ['Left','Middle','Right'],
      ['It bends when the wind blows. It springs back immediately.','This one too. Try the one that stays down.','A little striped bee crawls out. For just a second the three flowers are the same height.'],2,
      'I can tell which flower has a bee in it now. The thing to do is watch the stem.'
    ]
  };
  function test(k){
    const [line,labels,lines,answer,message]=experiments[k],v=env();
    let move=-1;
    const root=page(places[k][4],line,text(line)+'<div class="dawn-three"></div><div class="dawn-hint" aria-live="polite"></div>',[
      ['Try it again',()=>test(k),'again']
    ]);
    const hint=root.querySelector('.dawn-hint');
    hint.textContent=({porch:'Bring the water a little closer.',wood:'The sound travels through wood too.',
      bridge:'The leaf is halfway at the second tick.',orchard:'One stem, on the right, stays bent.'})[k];
    actions(labels.map((label,j)=>[label,()=>{
      move=j;hint.textContent=lines[j];
      if(k==='wood')FarmDevices.sound(j===1?[2,7,9,7,4,2]:[2]);
      if(j!==answer)return;
      if(!write({tried:{...q().tried,[k]:true}}))return;
      note('try-'+k,lines[j]);notice('try-'+k,k==='wood'||k==='orchard'?'mei':'ramya',message);
    },'try'+j]),root.querySelector('.dawn-three'));
    paint(root,(a,n)=>{
      const {r,e,line,box}=a;
      A.skyBand(a,w,85,v,k);
      const hit=move===answer;
      r(0,74,w,40,fern);
      if(k==='porch'){
        box(128,41,23,38,sand,bark,cream);box(132,47,13,23,fern,bark);
        box(54,22,79,79,'#eaf5edaa',deep,white);
        const y=hit?25:54+A.wave(.4*n,move===2?4:1);
        r(57,y,73,98-y,blue);r(57,y,73,2,foam);
        line(70,y+1,112,y-8,ink,2);
        for(let i=0;i<9;i++)line(73+i*4,y-i,68+i*4,y-6-i,white,3);
        r(61,28,3,57,'#faffff66');box(52,18,83,5,foam,deep,white);
      }else if(k==='wood'){
        box(32,57,102,38,wood,bark,sand);e(134,76,16,19,bark);e(134,76,12,15,sand);e(134,76,9,11,ink);
        box(43,49,11,9,gold,bark,light);
        for(let j=0;j<13;j++)r(39+A.n(43,j)%70,64+A.n(61,j)%25,11,1,oak);
        if(hit)for(let i=0;i<12;i++)r(53+i*6,71+A.wave(.6*n+i,6),4,3,light);
      }else if(k==='bridge'){
        A.lake(a,0,53,w,62,v);
        const travelled=move>=0?[1,2,4][move]*10:n%48;
        for(let i=0;i<5;i++){
          const x=24+35*i;
          box(x-3,39,6,26,wood,bark,sand);box(x-5,29,10,13,i<=travelled/10?gold:sky,bark,cream);
        }
        const x=24+3.5*Math.min(travelled,40);
        e(x,87,14,2,foam);e(x,84,10,5,orange);line(x-11,88,x+8,81,bark);
      }else{
        for(let i=0;i<3;i++){
          const x=37+56*i,u=x+A.wave(n*.22,6),y=i===2&&!hit?67:52;
          line(x,99,u,y,pine,4);
          for(let j=0;j<6;j++)e(u+11*Math.cos(j*1.047),y+10*Math.sin(j*1.047),7,7,cream);
          e(u,y,8,7,gold);e(x-6,83,10,4,leaf);
        }
        if(hit)A.animal(a,'bee',144+A.wave(n*.14,15),24+A.wave(n*.4,4),n);
      }
    });
  }
  function fold(){
    const all=H.seen().length===14,v=env();
    if(!all)return info('The folded page',['A fourteenth little slot on the paper. On the far side, a space for something much bigger.',
      H.seen().length+' of 14 pictures so far. Each stop has a second little neighbor.',H.guide()],[
        ['See the blanks',H.album,'album'],['Look through the glasses',()=>H.openGlass('swallow'),'glass']
      ]);
    let j=0;
    const ids=Object.keys(q().prints),root=page('The fifteenth picture','All fourteen pictures folded out to make a family panorama.',
      text('An extra sheet opens up at each end. In the gap between the two rows of birds, four people are passing the glasses back and forth.')+
      '<div class="dawn-hint" aria-live="polite"></div>',[
        ['Next voice',()=>{j=(j+1)%14;sing();},'next'],['The whole chorus',()=>{
          FarmDevices.sound(ids.flatMap(id=>[...H.birds[id].notes.slice(0,3),null]));
          write({chorus:true});note('chorus','Fourteen voices in the order they came to us.');
          notice('chorus','mei','From the next room it sounds like one animal saying an extraordinarily long thing.');
          hint.textContent='Listen from one end of the page to the other.';
        },'chorus'],['Take it home',sill,'window']
      ]);
    const hint=root.querySelector('.dawn-hint');
    function sing(){hint.textContent=H.birds[ids[j]].name;H.calls(ids[j]);}
    hint.textContent=H.birds[ids[0]].name;
    const family=people.map(sheet);
    paint(root,(a,n)=>{
      A.skyBand(a,w,87,v);a.r(0,70,w,44,fern);a.r(0,88,w,26,wood);
      family.forEach((s,i)=>a.d.drawImage(s.frame(i<2?'right':'left',0),41+i*27,39+A.wave(n*.17+i)));
      ids.forEach((id,i)=>{
        const x=17+25*(i%7),y=i<7?20:94;
        a.e(x,y,11,11,i===j?light:cream);
        A.animal(a,id,x,y,n*.25,id==='heron'?.51:.59);
      });
    });
  }
  const complete=()=>lit('comma')&&q().answered&&q().sun&&q().track&&q().marked;
  function sillEntry(){
    if(lit('comma'))return [complete()?'Two notes at the window':'A red tail at the window',sill,'dawn-sill',
      complete()?'Someone is answering from inside the kitchen.':'Before the next cup of coffee'];
  }
  function hello(k){
    if(!lit('comma')||!people.includes(k)||who()===k)return;
    const met=q().visits?.[k];
    return [met?'About our walk…':'Listen to the window',()=>sill(k),'dawn-together',
      met?offer[k][2]:'Two high notes, then a pause.'];
  }
  function sill(k=withMe()){
    if(!lit('comma'))return;
    if(!k||k===who())k=who()==='mei'?'ramya':'mei';
    const done=complete(),future=H.later(),v={...env(),phase:2};
    const line={
      mei:'You can tell the one we heard outside from the one in here. This one has to stop and swallow the toast.',
      ramya:'She’s been up here since six telling me to go back to sleep. Apparently I have to sleep through the beginning.',
      luna:age()>5?'Do you want to see how I did the echo? I had to be on this side of the glass.':
        'Wait, wait, I have to be in the OTHER room. Now do it.',
      jason:'The kettle has picked up the first two notes. I think we’ve had it long enough to count as family.'
    };
    const root=page('This side of the glass','A red bird outside the window. A cup on the counter for each of you.',
      fine(future?'A possible morning · Luna at 28':'The kitchen · 6:30 AM')+
      text(future?'There are three tiny red marks on the window frame, just where I remember them. The last one has a little white gap.':
        'Comma comes down backward. First the tail and its tiny white notch. Then a pair of feet. Then a suspicious eye.')+
      say(k,q().visits?.[k]?offer[k][2]:line[k])+(!done?fine(H.guide()):''),[
        done&&['Whistle the first two notes',()=>reply(k,true),'answer'],
        ['Wait for the whistle',()=>reply(k,false),'wait'],
        ['Put an arm around '+names[k],()=>snuggle(k,true),'close'],
        ['Take another walk',()=>invite(k),'together'],
        ...people.filter(id=>id!==who()&&id!==k).map(id=>['Ask '+names[id]+' to listen',()=>sill(id),'ask-'+id]),
        ['One more season on the porch',H.settings,'light'],
        ['At the kitchen table','kitchen','kitchen']
      ]);
    paint(root,warm(k,v,true));
  }
  function reply(k,answer){
    const done=complete(),future=H.later(),v={...env(),phase:2};
    if(!write({heard:true,reunion:done||!!q().reunion}))return;
    if(done){
      note('reunion','One whistle on each side of the glass. We never worked out who started it.');
      notice('reunion','ramya','Breakfast tomorrow. If you must sing please remember that the red bird likes a pause after two notes.');
    }else notice('tail','mei','Red bird in the kitchen window. There’s a little white mark at the end of the tail. Take a look before breakfast.');
    FarmDevices.sound(answer?[7,11,null,null,19,23,null,7,11,9,7,2]:[7,11,null,null,7,11]);
    info(done?'The other end of the song':'Is it the same one?',[
      future?'I fit my hand to the place where I used to stand on tiptoe. My fingers go halfway up the window now.':
        'The whistle from inside arrives just a little too early. A spoon clinks against a bowl in the next room.',
      done?future?'I remember being absolutely certain I’d taught a bird to sing. It’s quite possible I was the one getting lessons.':
        who()==='luna'?'You get the second note in before the little red bird does. Everyone turns to the window at once. It’s working.':
          'Behind a chair there’s a child in pajamas, puffing out both cheeks. Halfway through her second attempt the bird takes over. She puts her finger to her lips.':
        'There’s the white notch. Three seasons on the sill would make a good test. Then again, maybe several birds have it.',
      done?'Somebody has drawn a little comma after each of the four names in the field book. There’s room for a lot of morning after a comma.':H.guide()
    ],[
      ['Keep very quiet together',()=>snuggle(k,true),'close'],
      done&&['Draw it on the glass',()=>draw(k),'draw'],['The window',()=>sill(k),'window'],
      route('porch','Back to the field glasses')
    ],warm(k,v,true));
  }
  function draw(k){
    const root=page('The fifth name','Draw a white mark or a little comma in the steam on the glass.',
      text('The kettle clouds the window. Leave a little sign in it. They’ll see it the next time someone makes tea.'),[
        ['A little comma',()=>sign('comma'),'comma'],['The white notch',()=>sign('notch'),'notch'],
        ['A pair of eighth notes',()=>sign('notes'),'notes'],['Look back inside',()=>sill(k),'window']
      ]);
    function sign(mark){
      if(!write({mark}))return;
      note('mark','A sign for the next person up. It comes back in the steam.');
      notice('mark','mei','I turned the kettle on and something turned up on the window. Which of you did it?');
      root.querySelector('p').textContent='It disappears as the glass cools. Have a look before breakfast next time.';
    }
    paint(root,(a,n)=>{
      A.skyBand(a,w,h,{...env(),phase:2});
      A.animal(a,'comma',38,87,n,1.6);a.r(0,0,w,h,'#faf1ce9f');
      for(const x of [3,58,129,181])a.box(x,0,5,h,bark,oak,sand);
      a.box(0,105,w,9,wood,bark,sand);
      if(q().mark)glyph(a.r,a.e,94,49,4,q().mark);
    });
  }
  function glyph(r,e,x,y,z,mark){
    if(mark==='comma'){
      e(x,y,2*z,2*z,crimson);r(x,y+z,z,2*z,crimson);r(x-z,y+3*z,z,z,crimson);
    }else if(mark==='notes'){
      for(const j of [-2,2]){e(x+j*z-z,y+2*z,1.5*z,z,deep);r(x+j*z,y-2*z,z,4*z,deep);}
      r(x-2*z,y-2*z,z*5,z,deep);
    }else{
      r(x-3*z,y-z,6*z,3*z,red);r(x-z,y,z*2,z*2,white);
    }
  }
  function decorate(p,t,clock){
    if(!lit('comma'))return;
    const {rect:r,ellipse:e}=p;
    const z=H.still()?0:clock,x=76+A.wave(z*1.8),y=24-Math.max(0,A.wave(z*3.2,2));
    if(q().mark)glyph(r,e,65,16,1,q().mark);
    e(x,28,6,1,'#4e365755');r(x-2,y+1,1,4,ink);r(x+2,y+1,1,4,ink);
    r(x-8,y+1,7,2,crimson);r(x-7,y+2,1,1,white);
    e(x,y,5,3,red);e(x-1,y,3,2,crimson);e(x+3,y-3,3,3,red);
    r(x+2,y-7,2,3,red);r(x+4,y-4,1,1,ink);r(x+6,y-3,2,1,gold);
    if(Math.floor(z)%6===2){
      r(x+7,y-9,1,4,white);r(x+6,y-6,2,2,white);r(x+7,y-9,2,1,white);
    }
  }
  function touch(point){
    if(lit('comma')&&Math.abs(point.x-74)<12&&Math.abs(point.y-21)<10){
      return {kind:'look',id:'dawn-sill',x:77,y:114,label:'A red bird at the window'};
    }
  }
  let seenWake='',checkAfter=0,prevClock=0;
  function wake(actors,clock,player,t){
    if(!H.own()||!player||!t.breakfast)return;
    if(clock>=prevClock&&clock<checkAfter)return;
    prevClock=clock;checkAfter=clock+1;
    const id=today(t)+'-'+(q().mark||!!lit('comma'));
    if(seenWake===id)return;
    if(player.x>378||player.y>212||(!lit('comma')&&player.x>149)||FarmGame.inspect().asleep)return;
    seenWake=id;
    const line=q().mark?'A mark reappears in the steam. Look at the kitchen window.':
      lit('comma')?'Two notes from the kitchen. Someone’s back on the sill.':
      'A bright red tail over the sink. Try Dawn Chorus in the kitchen.';
    FarmGame.note(line,7);
    if(lit('comma')&&who()!=='mei')notice('wake','mei',q().mark?
      'There’s your sign on the glass again. I saved you the first cup.':'I put the kettle on. Come quickly, she’s on the sill.');
  }
  return {select,meet,pause,table,decorate,wake,sillEntry,sill,touch,hello,messages};
};
