/* A lunch break you can start again. One choice per minute. The only
   clock being wound back is the one on the back of the invitation. */
'use strict';
window.FarmNoonBell=(()=>{
  const N=FarmNoon,B=FarmNoonArt,A=FarmLoopArt;
  const {book,keep,change,read,name,day,go,back,bye,panel,finish,here,keys}=N;
  const {ink,pitch,slate,plum,berry,red,pink,rose,peach,gold,sun,cream,white,sage,green,pine,foam,sea,lake,dusk,purple,brown,wood,cedar,flax}=A.colors;
  const people={
    tadeg:[['Everybody’s going. Well. I have asked everybody.',
      'I’m downstairs at twelve. If you want to walk with me, subtract the walk.',
      'No lunch Friday. They’re feeding us at the meeting. I mean, there will be lunch. I should send this again.'],
      'Walk to lunch together',()=>start(),'How long is a minute?',watch,'It’s fine. I tell them five to twelve. Some of them need a month’s notice for lunch.'],
    joel:[['I really hate to cancel my own invitation. Would one of you mind going anyway?',
      'I’m eating. I’ve eaten. There was an orange somewhere.',
      'There are two things left on top of my desk. One of them is what I was looking for all morning.'],
      'I kept a place for you',desk,'What can I take?',()=>stack(),'I was going to thank you. And then I got to eat while the food was hot, and I forgot. Thanks.'],
    jami:[['Oh! She wrote back. She actually wrote back!',
      'If the door locks at five, what happens to somebody who comes at five?',
      'Let me see. You can have the small room all to yourself. I’ll move the piano.'],
      'Help with the late class',()=>doors(),'Which door will you use?',keysafe,'We went down to see if the door locked behind her. We both forgot to bring a key.']
  };
  function start(){
    const s=book('walk'),adj=s.queue||[];
    panel('Five to twelve',[
      ['tadeg','I’m leaving at eleven fifty-five. We’ll be there at noon.'],
      'A lunch invitation has come to the whole building. Joel has crossed out his name and written “can’t, sorry.”',
      'There are five minutes on the back. Each errand takes one. You can take another walk whenever you like.',
      s.last&&'You left '+s.last+' in the photograph.'
    ],[
      s.active&&['Continue · '+time(adj.length),()=>walk(adj),'resume'],
      [s.active||s.last?'Begin again at 11:55':'Leave with Tadeg',()=>walk([]),'start'],
      ['Go up to Joel’s desk',desk,'joel'],s.pictures?.length&&['The lunch photographs',album,'album'],
      ['Who’s around today?',N.directory,'directory'],back
    ],(a,n)=>face(a,n,adj),'An invitation showing the seven doors.',141,'noon');
  }
  const time=i=>i<5?'11:'+(55+i):'12:00';
  const errands={
    mark:['Put my name on a bag','Tadeg folds a little triangle in the bag so the ink won’t rub off.'],
    lunch:['Pick up two hot lunches','Two bags. A little steam is coming out of one.'],
    note:['Knock on the office door','“Leave it there,” says a voice from somewhere behind a mountain of work. “I mean, hi.”'],
    table:['Pull the tables together','A small lake of salt has collected in the seam. Janelle draws a line down the middle of it.'],
    cart:['Borrow the handcart','Vanessa shows you which wheel to lift when it starts to make that noise.'],
    chairs:['Set out a row of chairs','You can’t see one end from the other. Chris gets up and moves one so he can look straight down the row.'],
    tune:['Ask for some music','Danielle turns a knob. A warm-up scale gets away from someone in the back.'],
    date:['Put the next lunch on the calendar','Jami circles it twice and draws a little key. This time everyone will be able to get in.'],
    kite:['Stop under the tree','A purple flower drops into your shirt. Up above it, for just a little while, a red kite holds perfectly still.'],
    invite:['Ask him to come anyway','“Yeah. Let me finish just this one.” He turns the page. There’s another one underneath.'],
    offer:['Take one of the piles','Joel is out the door before you can change your mind.'],
    wheel:['Put the lunches on the cart','Janelle grabs the handle. There’s room on the bottom shelf for the rest of lunch.'],
    sit:['Pull up a chair beside Joel','He keeps writing. With his free hand he takes the bag.'],
    ride:['Bring everybody up','The elevator operator says, “It’s a very small office.” The elevator starts up.'],
    quiet:['Stay on the steps','Somebody walking the other way remembers your name. You both get the giggles because you called each other the same thing.']
  };
  function face(a,n,q){
    const {r,e,box}=a;
    a.horizon(58);r(0,55,192,45,flax);
    for(let i=0;i<8;i++){
      const x=i*27-9;
      box(x,36,27,30,peach,brown,cream);a.f([[x-3,38],[x+13,26],[x+30,38]],red);
      r(x+10,48,8,18,pine);
      if(i<q.length)r(x+10,48,8,18,sun);
    }
    B.tree(a,14,72,.42);
    const v=19+q.length*29+Math.sin(n/5)*1.6;
    r(0,77,192,2,cedar);r(0,87,192,2,cedar);
    for(let i=0;i<6;i++)A.ring(a,19+i*29,84,5,5,i<q.length?red:i===q.length?gold:cream);
    B.bag(a,v,77,.6,q.includes('mark')?'J':'');
    A.clock(a,146,32,26,{minutes:715+q.length});
    a.sign(63,8,time(q.length).replace(':',' '),pine);
  }
  function choices(q){
    const has=k=>q.includes(k);
    const opts=[];
    if(has('note')&&book('joel').sorted)opts.push('offer');
    if(has('note')&&has('lunch'))opts.push('sit');
    if(has('note')&&has('lunch')&&has('cart')&&(has('table')||has('wheel')))opts.push('ride');
    if(has('cart')&&has('lunch'))opts.push('wheel');
    if(has('note'))opts.push('invite');
    opts.push('lunch','note','table','cart','mark');
    if(book('vanessa').done)opts.push('chairs');
    if(book('danielle').done)opts.push('tune');
    if(book('jami').done)opts.push('date');
    const settled=['offer','sit','ride'].some(has);
    return [...opts,'kite','quiet'].filter(k=>!has(k)&&!(settled&&['offer','sit','ride','invite'].includes(k)));
  }
  function walk(q){
    keep('walk',{active:true,queue:q});
    if(q.length===5)return noon(q);
    const prev=q.at(-1);
    panel(time(q.length)+' · '+['The steps','The corner','Across the bricks','At the turn','One minute left'][q.length],[
      prev?errands[prev][1]:['tadeg','Oh, good. I was going to walk by myself.'],
      q.includes('note')&&!book('joel').sorted?'The piles need sorting before anyone else can take one.':null,
      q.length<3?'A handcart holds two lunches and a whole table’s worth of people if they follow along beside it.':'',
      q.length?time(0)+'   ›   '+q.map(k=>errands[k][0]).join('   ›   '):''
    ],[
      ...choices(q).map(k=>[errands[k][0],()=>walk([...q,k]),k]),
      q.length&&['A minute earlier',()=>walk(q.slice(0,-1)),'undo'],
      ['Go straight to noon',()=>noon(q),'skip'],['Save my place',()=>closeModal(),'save']
    ],(a,n)=>face(a,n,q),'A bag travels below the clock tower.',109,'noon');
  }
  const scenes={
    terrace:['two tables in the sun','Tadeg finds a second napkin under his plate. It has Joel’s name on it in black pen.',
      ['tadeg','It’s the first time all these people have been here together. He managed to do it. I wish he could see.']],
    pocket:['two lunches and a closed door','The bag makes a spot of light on the dark wood of the office door.',
      ['joel','I heard the bag. It does make a noise. I was going to say something.']],
    tree:['a purple flower','You can still see the window where Joel is working. A shadow stands up and leans on the glass.',
      ['tadeg','Oh, there he is. Hold on. I’ll get everybody to wave.']],
    two:['two chairs on the wrong side of a desk','You hold the paper flat for him while he eats. Somewhere outside, everybody you were going to eat with starts to laugh.',
      ['joel','Can we just leave the door open?']],
    down:['a man holding a page of his own invitation','The front door opens. Joel comes down the steps still holding the last sheet. There is a great deal of exaggerated clapping.',
      ['joel','You realize now I’ve been to every single one of these lunches. Once.']],
    up:['an open window and twelve elbows','There isn’t enough room in the office for a table. There is exactly enough room in the hall. Every time someone needs to get through, all twelve elbows lift at once.',
      ['joel','For a second I thought I’d put the wrong room on the invitation.']]
  };
  function ending(q){
    if(q.includes('ride'))return 'up';
    if(q.includes('offer'))return 'down';
    if(q.includes('sit'))return 'two';
    if(q.includes('lunch')&&q.includes('note'))return 'pocket';
    if(q.includes('kite'))return 'tree';
    return 'terrace';
  }
  function noon(q){
    const code=ending(q),[caption]=scenes[code],s=book('walk');
    const photo={code,q,day:day()};
    const pictures=[photo,...(s.pictures||[]).filter(p=>p.code!==code)];
    keep('walk',{active:false,queue:[],last:caption,pictures});
    finish('tadeg','At eleven fifty-five we took the long way to lunch.');
    if(['up','two','down'].includes(code))finish('joel','He ate the food while it was still hot.');
    FarmPage.event('noon-photo-'+code,'Lunch · '+caption+'.');
    view(photo);
  }
  function photo(a,n,code,q){
    const {r,e,box}=a;
    const indoor=code==='up'||code==='two';
    if(indoor){
      r(0,0,192,100,sea);r(0,57,192,43,wood);
      box(75,6,48,41,foam,brown,white);r(98,6,2,41,brown);r(75,23,48,2,brown);
      B.stack(a,27,54,7);B.stack(a,163,50,4);
    }else{
      a.horizon(54);r(0,54,192,46,sage);
      B.tree(a,25,59,.64);B.tree(a,171,62,.68);
      if(q.includes('kite'))B.kite(a,58,16,.35);
    }
    const count=code==='two'?2:code==='pocket'?1:code==='up'?12:code==='down'?9:q.includes('chairs')?8:6;
    const seated=code==='two'||count===1?count:Math.ceil(count/2);
    function person(i,len,y,back){
      const x=96+(i-(len-1)/2)*27+(back?6:0);
      if(back&&code==='terrace'&&i===0)return B.bag(a,x,y,.66,'J');
      const guests=keys.filter(k=>k!=='joel'||['up','down','two'].includes(code));
      const k=guests[(i+(back?seated:0))%guests.length],c=N.cast[k];
      const dy=(i+n)%22===2?2:0;
      r(x-7,y-18+dy,15,16,c[6]);e(x,y-22+dy,7,7,c[4]);e(x,y-22+dy,6,6,back?c[4]:c[5]);
      const top=y-26+dy;
      if(c[3]>=7){
        e(x-6,top+5,2,7,c[4]);e(x+6,top+4,2,6,c[4]);
        if(c[3]%2)e(x+6,top-1,3,4,c[4]);
      }
      e(x,top-1,7,3,c[4]);
      if(c[3]%3===1)e(x-3,top,4,2,c[4]);
      if(!back){
        if(['tadeg','jami','chris','amelie'].includes(k)){
          box(x-5,top+2,5,4,flax,slate);box(x+1,top+2,5,4,flax,slate);
        }
        r(x-3,top+3,1,2,ink);r(x+2,top+3,1,2,ink);r(x-1,top+7,2,1,brown);
      }
      for(const side of [-1,1]){
        const up=code==='up'&&n%23>17||code==='tree'&&side>0&&n%9<5;
        a.line(x+side*6,y-13+dy,x+side*10,y-(up?23:7),c[5],3);
      }
    }
    for(let i=0;i<seated;i++)person(i,seated,59,false);
    B.table(a,96,81,Math.min(181,34+seated*25));
    for(let i=0;i<seated;i++){
      const x=96+(i-(seated-1)/2)*25;
      e(x,58,8,3,cream);e(x,58,5,2,gold);
    }
    if(q.includes('mark'))B.bag(a,17,65,.7,'J');
    for(let i=0;i<count-seated;i++)person(i,count-seated,91,true);
    r(0,94,192,6,cream);
    if(q.includes('tune'))a.text(105,12,'LUNCH',berry);
  }
  function view(p,old=false){
    const {code,q}=p,[caption,description,reply]=scenes[code];
    panel('Noon · '+caption,[
      !old&&q.length===5?errands[q[4]][1]:'',
      description,reply,
      q.includes('mark')?'He keeps the piece of the bag with his name on it.':'',
      q.includes('date')?['jami','I can do Thursday. I’ve checked the door.']:'',
      q.includes('chairs')?'Nobody has to stand up to eat.':'',
      q.includes('tune')?'The last note from the test in the lecture hall has got into somebody’s head.':'',
      q.includes('invite')&&code==='pocket'?'He is still on the first page.':''
    ],[
      ['Another photograph',album,'album'],['Try a different walk',()=>walk([]),'start'],
      ['What was on his desk?',desk,'desk'],['Wait for everyone to leave',()=>after(code),'after'],bye
    ],(a,n)=>photo(a,n,code,q),'A table at noon. '+caption+'.',138,'noon');
  }
  function after(code){
    const text=code==='two'?'I can’t tell which of us was the one keeping the other one company.':
      code==='up'?'I think the last person to leave is coming back. She left her shoe under the table.':
      code==='down'?'Would you mind if I invited you again? I’m going to be very, very free.':
      'What were you all laughing at? I was laughing too, and I couldn’t hear a word.';
    panel('A little later',[
      'Joel has stayed to clean the table. All he has is a corner of the invitation. He lines the crumbs up on it and folds it down the middle.',
      ['joel',text]
    ],[['I’ll come next time',()=>{keep('joel',{asked:day()});closeModal();},'again'],bye]);
  }
  function album(){
    const photos=book('walk').pictures||[];
    panel('Lunch photographs',[photos.length?'A date and a word in pencil on the back.':'A strip of gum is still on the first page.'],[
      ...photos.map((p,i)=>[scenes[p.code][0],()=>view(p,true),'photo'+i,FarmCallClock.date(p.day*1440)]),
      ['Take a walk',start,'start'],back]);
  }
  function desk(){
    const v=book('joel');
    panel('In the doorway',[
      ['joel',v.sorted?'See how much smaller the left-hand pile is? It’s the same size it was. You can see the table around it.':
        'Oh, I’m sorry. Are you here for the meeting? There is no meeting. You’d think there was.'],
      'To get out of his chair Joel would have to move two tall piles and one very small orange. The orange is balanced on the edge of the desk.',
      v.asked&&day()>v.asked?['joel','Can you make next Thursday? I’ve put you on the list.']:''
    ],[
      [v.sorted?'Look through the piles again':'I’ve got a few minutes',()=>stack(),'stack'],['Pick up the orange',orange,'orange'],
      ['The walk downstairs',start,'walk'],back
    ],(a,n)=>{
      a.r(0,0,192,100,pine);a.r(0,59,192,41,wood);B.table(a,96,83,174);
      B.stack(a,27,53,9);B.stack(a,57,53,7);B.stack(a,127,53,5);
      A.ring(a,166+Math.sin(n/5),44,9,9,gold,brown);a.r(165,34,6,3,green);
      A.cup(a,90,54,cream);
    },'An orange almost falling off a desk.',175);
  }
  function orange(){
    const found=book('joel').orange;
    keep('joel',{orange:true});
    panel('The orange',[
      found?'There’s another one.':'Just under it, in his handwriting, “Tell them not to cancel.”',
      ['joel',found?'I bring two. They’ve been putting the first one back in my bag.':'Would you mind peeling it? I always feel bad getting that stuff on the paper.'],
      'By the time you’ve got the peel off, he has stopped writing.'
    ],[['Give him half',()=>panel('Two clean hands',[
       'He eats his half carefully, one piece at a time. He waits while you eat yours.',
       ['joel','There. I thought it would take the whole afternoon.']
    ],[['The papers',()=>stack(),'stack'],bye]),'half'],bye]);
  }
  const stacks=[
    ['THE QUARTET','There are four. Put the names in the program in any order.',0],
    ['LETTER','I was in your class a long time ago. I don’t know if you’ll remember…',1],
    ['COPIES','Please make a set for the room next door.',0],
    ['ENVELOPE','A picture of three people and a dog. Nothing on the back.',1],
    ['ROOMS','Would you collect the keys before five?',0]
  ];
  function stack(q=[],hint=''){
    if(q.length===stacks.length){
      keep('joel',{sorted:true});
      return panel('An even division',[
        'Your pile is a lot taller. Joel’s is going to take longer.',
        ['joel','The dog, by the way. I can tell you right now who that is.'],
        'When you pass here on the lunch walk you can offer to take the pile by the door.'
      ],[['Take the walk now',start,'walk'],['Tell me about the dog',dog,'dog'],bye]);
    }
    const [title,line,pile]=stacks[q.length];
    function sort(n){
      if(n!==pile)return stack(q,n?'Could I give that one to somebody else?':'Wait, sorry. That one’s for me.');
      stack([...q,n]);
    }
    panel('Can anybody do it?',[
      ['joel',hint||'Let me keep the ones that need me. Anything else can go by the door.'],
      title+' · '+line
    ],[
      ['By the door',()=>sort(0),'out'],['On his desk',()=>sort(1),'keep'],q.length&&['Take it back',()=>stack(q.slice(0,-1)),'undo'],back
    ],a=>{
      a.r(0,0,192,100,wood);a.r(0,9,192,1,cedar);
      B.stack(a,23,79,q.filter(k=>!k).length);B.stack(a,169,79,q.filter(Boolean).length);
      B.paper(a,96,8,80,78,title);a.text(23,88,'DOOR',cream);a.text(169,88,'DESK',cream);
    },'The papers split into two smaller piles.');
  }
  function dog(){
    panel('The picture',[
      ['joel','This is the first picture of him after they got the fence up.'],
      'He points to a blur of grass in the top left corner.',
      ['joel','The people don’t know yet.']
    ],[['See if the fence is still there','briarwood','farm'],back]);
  }
  function watch(){
    const root=panel('A watched clock',[
      ['tadeg','Do you have any idea how long five seconds takes when everybody is waiting for you?'],
      'Tap once to start. Tap again when you think it’s been five seconds.'
    ],[['Start',first,'tap'],['Walk to lunch',start,'walk'],back],a=>{
      a.r(0,0,192,100,pine);A.clock(a,96,50,39,{minutes:715});
    },'A watch with no second hand.');
    function first(){
      const t0=performance.now(),button=root.querySelector('[data-choice="tap"]');
      button.textContent='Now';
      button.onclick=()=>{
        const sec=Math.max(.01,(performance.now()-t0)/1000);
        const old=book('tadeg').best;
        keep('tadeg',{best:!old||Math.abs(old-5)>Math.abs(sec-5)?sec:old});
        panel(sec.toFixed(2)+' seconds',[
          ['tadeg',Math.abs(sec-5)<.25?'Come with me. I think we can walk in step.':
            sec<5?'I see you’ve been waiting a long time.':'That was nice. I forgot which one of us was counting.'],
          'Closest so far · '+book('tadeg').best.toFixed(2)
        ],[['Once more',watch,'retry'],['Leave at 11:55',start,'walk'],bye]);
      };
    }
  }
  function doors(offer=0,explain=''){
    const startAt=17*60+offer,door=17*60;
    const stamp=m=>{const n=Math.floor(m/60);return (n%12||12)+':'+String(m%60).padStart(2,'0')+' PM';};
    function tryIt(){
      if(startAt+10>=door)return doors(offer,'From the bus to the door is ten minutes. By the time she gets here it will have locked.');
      if(startAt<16*60+40)return doors(offer,'Oh, the little bus won’t be there yet. The first one is at 4:40.');
      finish('jami','There was time for everyone to get inside before the doors locked.');
      keep('jami',{slot:stamp(startAt)});
      panel('A minute to spare',[
        'She arrives just as Jami gets to the front door with two pencils, a clock, a glass of water and the wrong key.',
        ['jami','That’s all right. It’s still open.'],
        'After that she sits in the hallway outside the classroom, in case somebody else comes.'
      ],[['Keep her company',keysafe,'stay'],['Another time',()=>doors(),'time'],bye]);
    }
    panel('The late class',[
      ['jami',explain||'The first bus is at 4:40. It takes ten minutes to walk here. The door locks at five on the dot.'],
      'The bus stop · '+stamp(startAt),'The classroom · '+stamp(startAt+10)
    ],[
      offer>-35&&['Five minutes earlier',()=>doors(offer-5),'earlier'],
      offer<10&&['Five minutes later',()=>doors(offer+5),'later'],
      ['Try the door',tryIt,'try'],back
    ],a=>{
      a.r(0,0,192,100,slate);A.clock(a,42,49,31,{minutes:startAt});A.clock(a,149,49,31,{minutes:startAt+10});
      B.key(a,96,38);a.text(42,89,'BUS');a.text(149,89,'DOOR');
    },'The clock at the bus stop and the one inside the door.');
  }
  function keysafe(){
    panel('A key on a string',[
      ['jami','Listen to the sound it makes when you do this.'],
      'She lets the key go just before it gets to the wall. You can hear it knock back and forth on the other side.',
      ['jami','There’s nobody there. That’s how I can tell what’s in a room.']
    ],[['Knock three times',()=>{
      FarmScore.phrase([2,1,2],false);
      panel('Six knocks',[
        'Three from the key. Three little knocks from right behind it.',
        ['jami','Well, good. I hate it when there’s nobody there.']
      ],[['Check on Joel',desk,'joel'],bye]);
    },'knock'],['Take a key',()=>doors(),'door'],bye]);
  }
  function lunch(){
    const who=here('lunch');
    panel('The end seat',[
      who.length?'There’s room at the end. '+who.map(name).join(', ')+'.':'Two chairs are still out in the sun.',
      who.length>1?'A conversation stops just long enough to let you in.':'The table is warm, right up to the shadow of the tree.'
    ],[...who.map(k=>['Talk to '+name(k),()=>N.visit(k),k]),['Take the lunch walk',start,'walk'],
      ['Find Joel',()=>N.find('joel'),'find'],['Make room for five',FarmNoonClass.seats,'seats'],back],
      (a,n)=>photo(a,n,'terrace',[]),'Two tables just pushed together.',200);
  }
  function object(id,j){
    ({office:[keysafe,desk,()=>doors(),orange,()=>stack()],tower:[start,start,album,watch,lunch],
      lunch:[lunch,start,lunch,desk,()=>stack()]})[id][j]();
  }
  function pair(k,crew){
    if((k==='joel'||k==='jami')&&crew.includes('joel')&&crew.includes('jami'))return ['The spare key',()=>panel('On a blue cord',[
      ['jami','Why does your door say “Wait here”?'],['joel','That’s for me. I’m always getting up and forgetting where I was going.'],
      'He stops her just outside the door.',['joel','Oh. Would you mind taking this with you?']
    ],[['Take the spare',keysafe,'spare'],bye])];
    if(k==='tadeg'&&crew.includes('danielle'))return ['A very loud reminder',()=>panel('The entire arcade',[
      ['danielle','You can do it yourself. You only have to push the top one.'],
      'Tadeg looks at the microphone. His voice drops to a confidential whisper.',
      ['tadeg','Meet downstairs.']
    ],[['Try the speakers',FarmNoonClass.sound,'sound'],bye])];
  }
  return {start,walk,view,object,people,pair,choices,ending,album,desk};
})();
