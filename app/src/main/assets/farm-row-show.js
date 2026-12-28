/* The other five stops. A piece of furniture is a way into somebody’s
   work. People can be out when you get there. */
'use strict';
window.FarmRowShow=(()=>{
  const {show,open,scene,canvas,animate,fine,text,turn,event}=FarmPage;
  const {entry,remember,panel,setPiece,back,done,go,route}=FarmRow;
  const ink='#241932',cream='#fff1c2',gold='#ffd279',red='#c85148',blue='#407591',water='#42868a',
    green='#5b8f6c',aqua='#86d7b8',dark='#383055',pink='#d87c88',wood='#895045',orange='#f0984e';
  const from=k=>['Where is '+FarmRow.name(k)+'?',()=>route(k),'where'];
  const shot=(title,alt,story,options,draw,rate=0,track='')=>{
    const root=show(title,(track?'<span data-score="'+track+'"></span>':'')+canvas(176,87,alt)+
      (Array.isArray(story)?story:[story]).filter(Boolean).map(text).join(''),options,'row-show');
    animate(root,(_,n,d)=>draw(FarmPlacesArt.kit(d.canvas),n),matchMedia('(prefers-reduced-motion: reduce)').matches?0:rate);
    return root;
  };

  // Unit 14. A two-sided stopwatch and the part of the conversation
  // that happens before either of them reaches for it.
  const events=[
    [4,'A chair scrapes.'],[9,'A hand rises a few inches above the table.'],[11,'Someone opens their mouth.'],
    [13,'“I think…”'],[16,'“Go ahead.”'],[18,'“I’ve forgotten what I was going to say.”'],
    [24,'The conversation goes on.']
  ];
  function stopwatch(i=0,start=-1){
    const [stamp,line]=events[i];
    const result=n=>{
      const a=events[start][0],b=events[n][0],span=b-a;
      remember('erin',{from:start,to:n,span});
      panel('erin',['“Okay, '+span+' seconds. I got four.”',
        'You put your tapes side by side. On hers the first mark is at the chair. On yours, '+events[start][1].toLowerCase(),
        start===0?'“Same start. Different ends. Good.”':'“Oh, look. That’s where we disagree.”'],[
        ['Why start at the chair?',chairs,'why'],['Measure another stretch',()=>stopwatch(),'again'],done]);
    };
    shot('Something too weird for the meeting','An empty place, a hand and two stopwatches.',[
      i===0?'Erin is timing how long it takes somebody to let another person speak. You have the other watch.':'',
      stamp+' seconds · '+line,start>=0?'Your watch reads '+(stamp-events[start][0])+' seconds.':'Your watch hasn’t started.'
    ],[
      start<0&&i<6&&['Start my watch here',()=>stopwatch(i+1,i),'start'],
      start>=0&&['Stop my watch here',()=>result(i),'stop'],
      i<6&&['Listen',()=>stopwatch(i+1,start),'next'],
      ['Rewind',()=>stopwatch(),'rewind'],back
    ],(a,n)=>{
      const {r,e,box,line}=a;r(0,0,176,87,dark);
      for(const j of [0,1,2]){
        const x=41+j*44;
        box(x-17,27,34,33,wood,ink,orange);
        e(x,45,16,14,[blue,green,red][j]);
        e(x,24,10,10,cream);e(x,19,11,8,[ink,wood,dark][j]);
        r(x-5,25,2,2,ink);r(x+4,25,2,2,ink);
      }
      r(18,50,140,12,wood);r(18,50,140,2,orange);
      if(i>=1&&i<=4)line(59,46,64,39-i*3,gold,4);
      if(i>=2&&i<=3)e(41,30,2,1,red);
      for(let j=0;j<24;j++)r(16+j*6,70,5,6,j+1>stamp?blue:j+1<(events[start]?.[0]??26)?orange:aqua);
      r(16+stamp*6-4,68,2,10,cream);
    });
  }
  function chairs(){
    setPiece('erin','An empty chair, pushed out a few inches.');
    panel('erin',['“I was about to say something, and I pulled my chair in a little.”',
      '“Nobody looked at me, so I pushed it back.”',
      '“When I got home I realized I’d been counting all the people who spoke.”',
      'She threads four inches of tape back onto the reel. “Let’s go back and see who moved.”'],[
      ['Play the tape to Leda',()=>slides(0),'table'],['Find the other chair',locker,'crate'],done]);
  }
  function locker(){
    const old=entry('erin');
    scene('Unit 14',['Erin’s list of what’s left in storage. Two chair legs, five lids, a kettle with no plug, the box the kettle came in.',
      old.lid?'There’s a small round table made out of the biggest lid. The kettle fits exactly.':'At the bottom, “Please tell me why we’re paying to keep the box.”'],[
      !old.lid&&['Lay a lid across the box',()=>{remember('erin',{lid:true});locker();},'lid'],
      ['Find the tea',tea,'tea'],['Try her stopwatch',()=>stopwatch(),'measure'],from('erin'),back]);
  }
  function tea(){
    const flag=entry('erin').lid;
    panel('erin',[flag?'“A table! Dude, this is the first time anything in this room has had a place to go.”':
      '“Alas. The plug is in the other unit. I’ve got tea in the thermos, though.”',
      '“Hot pot tonight? They give you a whole extra bowl if they see you making up your mind.”'],[
      ['Is Bagel going?',()=>supper(),'supper'],['The thing from the meeting',()=>stopwatch(),'measure'],done]);
  }

  // A cut of a movie. Put the ending anywhere, then let the interval
  // make an entirely different story out of the same handful of frames.
  const scenes=[
    ['One wheel','A woman pushes a grocery cart down to the river. One wheel squeaks all the way there.'],
    ['The bridge','A second woman stands on the footbridge. When she hears the squeak she starts to run.'],
    ['Blueberry','A pie cools on the windowsill. There’s a car key in the empty space where a slice ought to be.'],
    ['The empty theater','The lights come up. The only thing in the front row is a grocery cart.']
  ];
  function film(a,shot,n){
    const {r,e,box,line}=a;
    r(0,0,176,87,ink);
    for(let j=0;j<14;j++)for(const y of [2,80])r(j*13,y,8,5,cream);
    box(7,9,162,69,dark,ink);
    const x=shot===0?37+Math.min(96,n*2):90;
    if(shot===2){
      box(43,13,94,41,blue,ink,gold);r(88,14,4,39,ink);r(18,50,140,20,wood);
      e(80,50,33,15,orange);e(80,48,30,12,ink);e(80,47,28,10,'#774878');
      for(let i=0;i<16;i++)e(57+FarmArt.noise(4,i)%48,43+FarmArt.noise(i,72)%9,2,2,blue);
      a.f([[80,47],[114,46],[105,58]],wood);r(85,50,21,2,cream);e(87,51,3,3,gold);
    }else if(shot===1){
      r(8,54,160,23,water);r(8,49,160,6,wood);
      for(let i=0;i<12;i++){r(i*13+11,35,2,15,wood);r(12+i*10+(n+i)%23,59+i%5*3,9,1,aqua);}
      r(8,36,160,2,orange);e(147,23,9,9,gold);
      const u=Math.max(23,130-2*n);e(u,29,5,6,ink);r(u-6,34,12,13,ink);
      line(u,42,u-7,49,ink,3);line(u,42,u+5,49,ink,3);
    }else{
      if(shot===0){r(8,51,160,25,water);r(8,61,160,15,green);e(x-18,35,6,6,cream);r(x-23,41,9,24,red);}
      else for(let j=0;j<2;j++)for(let i=0;i<8;i++)box(10+i*20,21+j*19,18,19,red,ink,orange);
      box(x-13,44,29,17,blue,ink,cream);line(x-19,41,x-12,46,cream,2);
      for(let j=-2;j<3;j++)r(x+j*5,47,2,11,dark);
      for(const u of [x-8,x+10]){e(u,64,4,4,ink);r(u,63,2,2,cream);}
    }
  }

  function cut(order=[],i=0){
    const editing=order.length<4;
    if(!editing&&i===4)return review(order);
    const shotId=editing?order.at(-1)??0:order[i];
    const intro=order.length===0?'Avery went to the bathroom twenty minutes ago. She comes back with an extremely detailed account of the ending, which the projectionist hasn’t put on yet.':'';
    shot(editing?'The Interval · Cut '+(order.length+1):'The Interval · Reel '+(i+1),'A frame of a four-scene movie in a lightbox.',
      [intro,editing?(order.length?'On the reel · '+order.map(j=>scenes[j][0]).join(' / '):'“Here. Cut it together. Give me a reason to be wrong.”'):scenes[shotId][1]],
      editing?[
        ...scenes.map(([name,summary],j)=>!order.includes(j)&&[name,()=>cut([...order,j]),'cut'+j,summary]),
        order.length&&['Take one off',()=>cut(order.slice(0,-1)),'undo'],back
      ]:[['Run the next reel',()=>cut(order,i+1),'next'],['Stop the projector',()=>cut(),'stop']],
      (a,n)=>film(a,shotId,n),110);
  }
  function review(q){
    const last=q[3],before=q.indexOf(0)<q.indexOf(1);
    const words=[
      '“Oh. She comes back for the cart. I thought she came back for her friend.”',
      before?'“We never find out whether she gets there. That squeak is going to keep me up all night.”':'“How did she know which cart it was? Oh, right. The wheel.”',
      '“The key was in the pie the whole time? I’d have taken that to my grave.”',
      '“The two of them are gone and somehow they’ve managed to get the cart a better seat than mine.”'
    ];
    remember('avery',{cut:q});setPiece('avery','A piece of film ending on '+scenes[last][0].toLowerCase()+'.');
    panel('avery',[words[last],'“I hate it. Can you save me a copy?”'],[
      ['Choose a different ending',()=>cut(),'again'],['Look at the pictures on her wall',photo,'frame'],done]);
  }
  function photo(){
    const q=entry('avery');
    shot('Above the pie case','A photo with two bent corners, taped up over the counter.',[
      'Avery has pinned up a picture of two people shopping. One is pushing the cart. The other is sitting in it.',
      q.cut?'Beside it is the last scene of the movie you cut.':'A little label has been peeled off. The only letters left are H and A.'
    ],[['Let me see the movie',()=>cut(),'movie'],['Who printed this?',go('studio'),'print'],from('avery'),back],
      (a,n)=>film(a,q.cut?.at(-1)??0,Math.min(n,23)),130);
  }
  function pie(){
    panel('avery',['“Have you seen the price of a mixing bowl?”',
      'She holds up a perfectly clean pie tin.',
      '“This one came with a pie. I think we’d better go back before they figure it out.”'],[
      ['Push the cart back',photo,'cart'],['Take a seat',()=>cut(),'movie'],done]);
  }
  // A way home that doubles as a reading lesson. The words on these
  // signs still mean the same things as the cards inside Friendbook.
  const signs=[
    ['川','kawa','river','The road ends at the water. Which sign goes on the bridge?'],
    ['本','hon','book','The woman at the little lending shelf is looking for a label.'],
    ['月','tsuki','moon','There’s a round light in the window. Then a cloud crosses it.']
  ];
  function bridge(a,n,i){
    a.horizon(46,true);a.r(0,45,176,42,water);
    a.e(126,21,12,12,cream);a.e(121,15,10,10,blue);
    for(let j=0;j<16;j++){
      a.r(111+Math.sin(j+n*.1)*7,49+j*2,19,1,j%2?aqua:cream);
      a.r((n*.6+76*j)%174,50+j*2,7,1,aqua);
    }
    for(let j=0;j<9;j++){
      const y=46+Math.floor(11*Math.cos(j*.6+1));a.r(j*11,y,10,6,wood);a.r(j*11,y-13,2,18,ink);a.r(j*11,y-13,11,2,ink);
    }
    a.r(23,45,4,39,ink);a.box(8,16,35,34,cream,ink,gold);
    // Give the printed sign its own square, independent of UI scaling.
    const d=a.d;d.font='23px "Ancestral Pixel",sans-serif';d.fillStyle=ink;d.fillText(i<3?signs[i][0]:'帰',14,41);
  }
  function supper(i=0,note=''){
    if(i===3)return meal();
    const [glyph,reading,meaning,question]=signs[i];
    const choose=j=>j===i?supper(i+1):supper(i,'“That’s '+signs[j][1]+'. I’d put it by the '+signs[j][2]+'. Look at this one again.”');
    const choices=[2,0,1].map(j=>[signs[j][0]+'   ·   '+signs[j][1],()=>choose(j),'tile'+j]);
    shot('The dinner hunt · '+(i+1),meaning+' by the water',[
      !i?'Bagel has drawn the route to supper on three cards. You’re supposed to put each one back as you go.':'',
      question,note
    ],[...choices,['Turn over the card',()=>supper(i,glyph+' · '+reading+' · '+meaning),'hint'],back],
      (a,n)=>bridge(a,n,i),135);
  }
  function meal(){
    shot('On the opposite bank','The word for returning, under a narrow crescent.',[
      'On the other side of the last card there’s one more character. 帰.',
      'Bagel comes out onto the step in her socks, a bag of takeout balanced on each wrist.',
      '“That’s for going home. Anyway, I caught dinner. Do you want to walk a little further?”'
    ],[
      ['One more block',()=>walk(0),'walk'],['Sit on the step with her',()=>walk(1),'sit'],done
    ],(a,n)=>bridge(a,n,3),110);
  }
  function walk(i){
    remember('sakura',{place:i});
    setPiece('sakura','A sign you can only read on the way home.');
    panel('sakura',i?['She puts the warm bags on your knees. “Wait. Don’t open them.”',
      'A little train goes all the way across the bridge. For a second you see yourselves in every window.']:
      ['“After this one.”','There’s another block.','“I just remembered a better way.”',
       'At the corner she hands you the lighter bag and moves everything in it into hers.'],[
      ['How do I write that?',wordbook,'words'],['Where’s the bus?',()=>open('last-bus'),'bus'],done]);
  }
  function wordbook(){
    scene('One word on the way home',[
      ...signs.map(([s,r,m])=>s+'    '+r+'    '+m),
      'Where someone would sign their name, she has drawn a jack-o’-lantern, a croissant and a very small pineapple.'
    ],[['Try them on the way to dinner',()=>supper(),'supper'],['See the eight mornings','window-pages','window'],
      entry('sakura').hummed&&['Look for the moon on the way back',moon,'two-moons'],from('sakura'),back]);
  }
  function lilac(hello){
    const person=FarmRow.person('sakura'),sprite=FarmSprites.create({...person.appearance,pockets:true},0,person.age);
    const view=(words,choices)=>shot('Bagel','Bagel walks along the river, stopping to look up at the moon.',
      words,choices,(a,n)=>FarmRowArt.lilac(a,n,sprite),100,'forest');
    const song=()=>panel('sakura',[
      '“Lilac. The Vampillia one with Jun Togawa.”',
      'She takes one hand out of her pocket to write it on the back of your hand.',
      'Lilac (Bombs Jun Togawa)'
    ],[['Look where she’s looking',moon,'two-moons'],['Say hello',hello,'greet'],done]);
    const listen=()=>{
      if(!entry('sakura').hummed)remember('sakura',{hummed:true});
      view(['There’s a loose board. It knocks once under your heel.',
        'On the way back she takes two extra little steps so it comes in exactly on the beat.'],[
        ['What’s that song?',song,'song'],['Look where she’s looking',moon,'two-moons'],done]);
    };
    view(['Both hands in her pockets. At the rail she looks up at the moon. She’s singing to herself.',
      '♪ 気持ちのいいことしよう'],[
      ['Fall into step',listen,'in-step'],['Say hello',hello,'greet'],['Let her finish',closeModal,'quiet']]);
  }
  // Leave the name off every sign, map and progress log. A familiar
  // piece of paper looks different once you've been to supper with her.
  function lowerRing(){
    if(!entry('sakura').piece)return scene('The lower ring',[
      'It’s a strip of paper torn from a takeout bag. Three little signs on one side.',
      '川　　本　　月'
    ],[['Follow the signs to supper',()=>supper(),'supper'],back]);
    scene('The lower ring',[
      'The same paper your supper came in. The ink has gone right through.',
      'There’s writing on the inside of the fold.'
    ],[['Hold it up to the moon',()=>{
      scene('In the fold',[
        'One name in pencil, for the person picking up the order.',
        'Sakura.',
        'Below that, in the same hand, “Extra chopsticks. He’s coming too.”'
      ],[['Slip it back over the rail',closeModal,'quiet']]);
    },'unfold'],back]);
  }
  function moon(){
    shot('Two moons','A night sky and its reflection on the water.',[
      'On the way out Bagel put a little ring of paper on the rail. If you bend way down you can see the moon through it.',
      'On the way back there’s another one, lower. This one is for the moon in the water.'
    ],[entry('sakura').hummed&&['Lift the lower ring',lowerRing,'ring'],
      ['See the signs',wordbook,'signs'],['Follow the river',()=>supper(),'walk'],back],(a,n)=>bridge(a,n,2),140,'forest');
  }

  // Leda's problem is a visit to an actual paper world. The projector
  // can be stopped indefinitely and each seat has different information.
  const captions=[
    'Two people came in. Leda put a plum in the white cup. Both were watching.',
    'The one with the hat went outside to hold the door.',
    'Leda moved the plum into the blue cup.',
    'The person with the hat came back in.'
  ];
  function frame(a,i,view=-1){
    const {r,e,box}=a;
    r(0,0,176,87,ink);box(7,6,162,75,cream,dark,gold);
    if(view===0&&[1,2].includes(i)){
      box(39,9,94,71,wood,ink,orange);e(115,48,3,3,gold);a.text(86,27,'DOOR',cream,2);return;
    }
    for(const [n,x] of [36,140].entries()){
      if(n===0&&i>0&&i<3||n===view)continue;
      e(x,36,12,14,wood);e(x,30,11,12,orange);r(x-10,43,20,22,n?blue:red);
      r(x-6,29,3,3,ink);r(x+3,29,3,3,ink);if(n===0){r(x-15,20,31,4,green);r(x-10,11,20,11,green);}
    }
    box(22,62,132,11,wood,ink,orange);
    for(const [n,x] of [68,108].entries())box(x-12,43,24,20,n===0?cream:blue,ink);
    e(i<2?68:108,44,7,6,'#743968');r((i<2?68:108)-1,36,4,3,green);
    r(11,10,5,5,red);a.text(88,13,'TAKE '+(i+1),ink);
  }
  function slides(i=0,view=-1){
    const viewName=['Both seats','From the hat','From the blue shirt'][view+1];
    const story=view===0&&i>0&&i<3?'There’s a door in the way.':captions[i];
    shot('Office hours','A plum moving between two cups while one person is away.',[
      i===0?'“There. It’s supposed to give you twenty seconds per slide. It was doing twenty slides per second.”':'',
      story
    ],[
      i<3?['Next slide',()=>slides(i+1,view),'next']:['Where will the hat look?',()=>plum(),'answer'],
      ['Change seats · '+viewName,()=>slides(i,view===1?-1:view+1),'view'],
      i>0&&['Back a slide',()=>slides(i-1,view),'prev'],from('leda'),back
    ],a=>frame(a,i,view));
  }
  function plum(){
    panel('leda','“Where would you expect the person in the hat to look first?”',[
      ['White',()=>evidence('white'),'white'],['Blue',()=>evidence('blue'),'blue'],
      ['I need to see the door',()=>evidence('door'),'door'],['See the slides again',()=>slides(0,0),'again'],done]);
  }
  function evidence(pick){
    const guess=pick==='white'?'“Good. What would have to be true about the door?”':
      pick==='blue'?'“How could they know? Can you see anything through that door?”':
      'Leda starts to laugh. “What did I leave off the drawing?”';
    remember('leda',{guess:pick});
    setPiece('leda','A little clear square where you expected a solid door.');
    panel('leda',[guess,'She takes a penknife out of the projector case and cuts a tiny window in the door.',
      '“Okay. Now run it again.”'],[
      ['Look through',()=>shot('The window','The same two cups through a small hole.',[
        'The window is exactly the right height for you.',
        'On your way out, you see where the person in the hat has been standing. There’s a step down.'
      ],[['Bring a chair',()=>open('seminar'),'chairs'],['Change seats',()=>slides(2,0),'again'],done],a=>{
        frame(a,2,0);a.box(52,33,71,30,cream,ink);a.box(57,46,20,12,cream,ink);a.box(97,46,20,12,blue,ink);a.e(107,46,5,4,'#743968');
      }),'see'],['The whole seminar','seminar','seminar'],done]);
  }
  function course(){
    panel('leda',['“Put the course names down. How would anybody know what you can teach from three numbers?”',
      'A row of numbers is crossed out in pencil. At the very bottom of the page, in much smaller letters, “Keep the numbers too. Somebody might need the room.”'],[
      ['Walk over to the classroom','campus-class','campus'],['Her projector',()=>slides(),'show'],done]);
  }

  // A cropped photograph. In the full print the hand in front of the
  // lens is the only thing in the frame that is the same in both years.
  function print(a,side,crop,hand){
    const {r,e,box,f}=a;
    a.horizon(54,side===1);r(0,52,176,35,wood);
    box(15,12,58,45,side?blue:green,ink,gold);
    for(let i=0;i<3;i++)r(25,21+i*8,23+i*4,2,cream);
    r(0,53,176,4,orange);
    FarmRowArt.cups(a,104,70,3);
    if(side===1){
      e(116,39,14,12,orange);f([[103,36],[105,20],[118,36],[126,21],[129,39]],orange);
      r(110,37,2,2,ink);r(123,37,2,2,ink);r(115,42,4,1,red);
    }
    if(hand){
      const x=side?38:32;
      e(x,87,21,19,'#df9565');
      for(let j=0;j<4;j++){const h=[17,26,23,17][j];r(x-19+j*8,79-h,7,h,orange);e(x-16+j*8,79-h,3,4,orange);}
      e(x+17,74,8,5,orange);r(x+2,68,7,2,cream);
    }
    if(crop){r(0,0,65,87,ink);r(148,0,29,87,ink);box(63,42,4,4,gold);}
  }
  function hand(side=0,crop=true){
    const old=entry('isha');
    shot('The other photograph','The print includes a book, three cups, and the corner the photographer had cropped off.',[
      side?'A later print. An orange cat has replaced the person who was sitting at the table.':'The picture was supposed to be of the book.',
      crop?'The paper mask covers the edges.':'Somebody reached over as the picture was taken. There’s a strip of tape around one finger.'
    ],[
      [crop?'Take off the mask':'Put the mask back',()=>hand(side,!crop),'crop'],
      [side?'The first print':'The second print',()=>{remember('isha',{both:true});hand(1-side,crop);},'swap'],
      !crop&&old.both&&['Keep the hand in',()=>enlarge(side),'keep'],
      ['The model on her desk',()=>predict(),'model'],from('isha'),back
    ],a=>print(a,side,crop,true));
  }
  function enlarge(side){
    remember('isha',{side});setPiece('isha','The print with the hand still in it.');
    panel('isha',['“Thank you. You keep taking that part out.”',
      '“I can get another picture of the book whenever I want.”',
      'She pins both copies up with the edges touching.'],[
      ['See the computer','lost-photo','photos'],['Tell me about your weekend',weekend,'weekend'],done]);
  }
  function predict(){
    const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    shot('The little green lights','Five tall columns of light followed by two short columns.',[
      'Isha has written a program to predict how many people will sit on a particular bench.',
      '“It’s amazing. Every day I’ve looked, it says exactly six.”'
    ],[
      ['Look on a Saturday',()=>panel('isha',['“Two. I forgot about the weekend.”',
        '“Well, one. The other one’s me.”'],[['Sit down too',weekend,'sit'],done]),'sat'],
      ['See the photograph',()=>hand(),'photo'],from('isha'),back
    ],(a,n)=>{
      a.r(0,0,176,87,ink);
      for(let i=0;i<7;i++){
        const x=20+i*22;
        for(let j=0;j<(i<5?6:i===5?2:1);j++)a.r(x-6,62-j*9,13,7,i<5?green:gold);
        a.text(x,74,days[i].toUpperCase(),cream);
      }
      a.r(8,17,160,1,aqua);
    });
  }
  function weekend(){
    panel('isha',['She takes one earphone out and offers it to you. “Don’t tell me what it is until you hear the bass part.”',
      'For the length of a whole record neither of you has to be clever.'],[
      ['Listen','score','music'],['Back to the enlarger',()=>hand(0,false),'photo'],done]);
  }
  function use(id,key){
    const scenes={tea,crate:locker,measure:()=>stopwatch(),tags:locker,stool:chairs,
      pie,film:()=>cut(),plot:()=>cut(),cart:pie,photo,post:wordbook,moon,word:wordbook,supper:()=>supper(),waves:moon,
      slides:()=>slides(),course,question:()=>slides(),paper:()=>open('seminar'),cup:()=>open('seminar'),
      model:predict,hand:()=>hand(),screen:()=>hand(1),case:predict,print:()=>hand()};
    scenes[key]();
  }
  return {use,film,bridge,print,frame,lilac};
})();
