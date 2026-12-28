/* The wash house and Radio Room B. The two sides of a shared wall. */
'use strict';
window.FarmRowPrint=(()=>{
  const {show,scene,open,text,fine,animate,canvas,turn}=FarmPage;
  const {entry,remember,setPiece,panel,go,back,done}=FarmRow;
  const A=FarmRowArt;
  const ink='#271e34',paper='#fff3d1',gold='#ffce72',sky='#7dbdc3',blue='#34506a',aqua='#479987',
    green='#79974c',leaf='#bad471',red='#c15041',pink='#e3817e',dark='#613946',wood='#a96448';
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state=()=>entry('debbie'),station=()=>entry('breezy');
  const write=patch=>remember('debbie',patch),record=patch=>remember('breezy',patch);
  const paint=['Tomato','Swimming pool','Butter','Grape','Ink'];
  const tones=[red,sky,gold,'#8a5079',blue];
  function view(title,alt,lines,choices,draw,rate=0){
    const root=show(title,canvas(176,86,alt)+(Array.isArray(lines)?lines:[lines]).filter(Boolean).map(text).join(''),choices,'row-print');
    animate(root,(_,n,d)=>draw(FarmPlacesArt.kit(d.canvas),n),still()?0:rate);
    return root;
  }
  const sheets=[
    ['A','Put B on the bottom. No, wait. The bottom of the other pile.'],
    ['B','Draw the passenger. Now find the page with his ticket.'],
    ['C','Put the door here. Leave it open until he gets here.'],
    ['D','A ticket. Next page has a bus stop.'],
    ['E','Start with the passenger. Put this note at the very end.'],
    ['F','A bus stop. Don’t put the door on until you’ve put on the wheels.'],
    ['G','Two wheels. Got the door?']
  ];
  const order=[1,3,5,6,2,4];
  const items=['a very small passenger','a paper ticket','a tin bus stop','a pair of wheels','an open door','the note'];
  function turtle(a,x,y,leg=0){
    const {r,e}=a;
    e(x,y,12,3,dark);
    for(const [i,s] of [-1,1].entries())r(x+5*s+(leg?1:-1)*s,y-4,4,5,green);
    e(x+10,y-6,5,4,leaf);r(x+10,y-9,2,2,ink);r(x+12,y-5,3,1,dark);
    e(x,y-8,10,8,ink);e(x,y-7,9,7,green);r(x-9,y-5,18,2,leaf);
    for(let i=-1;i<=1;i++)e(x+5*i,y-10+Math.abs(i)*2,2,2,leaf);
  }
  function print(a,count,frame=0,inkColor=blue){
    const {r,e,box}=a;
    r(0,0,176,86,dark);
    for(let i=0;i<9;i++)r(0,i*11,176,10,wood);
    box(6,5,164,76,paper,ink,gold);
    r(11,10,154,49,'#a3d6c8');e(143,23,9,9,paper);r(11,58,154,15,'#d7a665');
    r(86,6,2,72,'#71463238');
    if(count>=3){r(65,33,2,31,dark);box(54,27,24,12,inkColor,ink,paper);a.text(66,31,'BUS',paper);}
    if(count>=4){
      for(const x of [105,146]){e(x,61,8,8,ink);e(x,61,4,4,blue);r(x-2,60,2,2,paper);}
    }
    if(count>=5){
      box(84,24,76,36,inkColor,ink,paper);box(88,19,65,8,inkColor,ink,paper);
      r(86,45,72,4,gold);
      for(let i=0;i<4;i++)box(103+i*13,29,12,13,sky,ink,paper);
      box(86,29,14,31,ink);r(88,32,11,27,gold);
      if(count===6)r(78,59,22,3,dark);
    }
    if(count>=1){
      const x=count===6?Math.min(90,18+Math.floor(frame*.75)):26;
      if(x<89)turtle(a,x,66,Math.floor(frame/4)%2);
      else {e(109,38,4,3,green);r(111,37,1,1,ink);}
      if(count>=2&&x<89){box(x-6,44,14,8,paper,ink);r(x-4,46,10,2,red);}
    }
  }
  function instructions(hint=''){
    const q=state(),fold=q.pages||[],i=fold.length;
    if(i===6)return bind();
    const next=order[i];
    const ask=i?sheets[fold.at(-1)][1]:sheets[4][1];
    const pick=j=>{
      if(j!==next)return instructions(j===0?'“Dude. I meant to cross that one out.”':
        'Debbie holds the sheet up to the light. “We’re missing something. Look.”');
      write({pages:[...fold,j]});instructions();
    };
    view('READ THIS FIRST · '+(i+1), 'A turtle waits for the picture of a bus to be finished.',[
      'Debbie has left six pages on the counter. Seven if you count the one she tried to throw away.',
      '“'+ask+'”',hint
    ],[
      ...['An extra note','Passenger','Door','Ticket','READ THIS FIRST','Stop','Wheels']
        .map((label,j)=>!fold.includes(j)&&[sheets[j][0]+' · '+label,()=>pick(j),'sheet'+j]),
      i>0&&['Take off the top sheet',()=>{write({pages:fold.slice(0,-1)});instructions();},'undo'],
      ['Look through the paper',()=>instructions('On the underside you can just make out '+items[i]+'.'),'hint'],back
    ],a=>print(a,i,0,tones[station().paint??4]));
  }
  function bind(){
    const q=state(),tint=station().paint??4;
    view('The missing page','A turtle holding a ticket and walking to an open bus.',[
      'You read to the end and turn the book over. On the back cover is a picture of the back of the bus.',
      q.piece?'The little step below the door gets longer in every edition.':
        '“Oh, dude. He can’t get up the step.”'
    ],[
      ['Fold down a corner of the page',()=>finish('A ramp folded out of the page.'),'ramp'],
      ['Let the driver come down',()=>finish('A driver kneeling down with his hand open.'),'hand'],
      ['Put a little bell on a string',()=>finish('A bell that can be rung from the pavement.'),'bell'],
      ['Mix ink next door',()=>paintbox(),'paint'],
      ['Start with a clean stack',()=>{write({pages:[]});instructions();},'redo'],back
    ],(a,n)=>print(a,6,n,tone(tint)),90);
  }
  const tone=i=>tones[i]||blue;
  function finish(detail){
    write({edition:detail});setPiece('debbie',detail);
    panel('debbie',['“Wait. Don’t turn it yet.”',
      'The turtle gets on the bus. She looks at the little piece of pavement where he was standing.',
      '“Somebody should probably take that home. He’s been there such a long time.”'],[
      ['Leave the book in the window',()=>open('last-bus'),'bus'],['Go next door',go('signal'),'radio'],
      ['Read it again',bind,'again'],done]);
  }
  function hurry(){
    const q=state();
    view('The turtle','A turtle in a little cardboard run.',[
      q.turtle?'There’s a second finish line. Someone drew it on the underside of the first.':'The turtle’s name is Hurry. He has all afternoon.',
      'You lay a clean sheet of paper down in front of him.'
    ],[window.FarmHelen?.entry?.('turtle'),['Watch him for a little while',()=>{write({turtle:true});watch();},'wait'],
      FarmPage.group('Around the shop',[['What’s in the press?',instructions,'sheets'],back])],(a,n)=>{
      a.r(0,0,176,86,wood);a.box(8,8,160,70,paper,ink);a.r(136,9,1,68,red);
      turtle(a,31+Math.min(101,Math.floor(n/3)),48,Math.floor(n/6)%2);
    },130);
  }
  function watch(){
    panel('debbie',['“He only goes in that direction because Breezy’s over there.”',
      'Breezy sits down on the floor, way over at the other end of the shop.',
      '“Beep.”','From the other side of the room, “Meep.”',
      'He turns.'],[['Visit Breezy’s booth',go('signal'),'booth'],['Put on the timer',clock,'timer'],done]);
  }
  function clock(){
    const q=state();
    panel('debbie',[q.car?'The timer has a new strip of tape over the five. It says “Now”.':
      '“We have five minutes before I take the car to get checked. That’s enough time to learn how to do something terribly grown-up.”',
      'She has two pumpkin coffees and no free hands. Breezy has the keys between her teeth.'],[
      ['Hold the coffees',()=>ride('I managed to put a seat belt on both coffees. Neither of them spilled.'),'coffee'],
      ['Get the door',()=>ride('I opened the passenger side. They both got in the back.'),'car'],
      ['The things on the counter',instructions,'read'],done]);
  }
  function ride(line){
    write({car:true});
    scene('The long way',['Halfway through the drive, Debbie reaches over to turn up the radio.','“That’s us.”',
      line,'Breezy sings the harmony a little too loud, right into Debbie’s ear.'],[['Listen to their station',booth,'radio'],done]);
  }
  function paintbox(){
    const current=station().paint??1;
    view('On the sill','Five little cans of paint, a wet brush and a strip of color drying on a card.',[
      'Breezy has written “Will this set in direct sunlight?” on five little cans of paint.',
      'Under that, “How do you say syrup?”',
      'The color drying on the card is '+paint[current].toLowerCase()+'.'
    ],[...paint.map((s,i)=>[s+(i===current?' ✓':''),()=>{record({paint:i});paintbox();},'color'+i]),
      ['Take the card to the booth',booth,'radio'],['Print the little book',instructions,'book'],back],(a,n)=>{
      a.r(0,0,176,86,sky);a.e(104,17,12,12,gold);a.r(0,34,176,52,wood);
      a.box(14,5,63,42,paper,ink);a.r(18,10,54,30,tone(current));a.r(25,14,3,30,tone(current));
      for(let j=0;j<5;j++){
        const x=25+j*31;
        a.box(x-12,47,24,27,tone(j),ink,paper);a.e(x,48,11,4,ink);a.e(x,48,9,3,tone(j));
        if(j===current){a.line(x,47,x+6+3*Math.sin(n*.1),19,ink,4);a.line(x+1,46,x+8+3*Math.sin(n*.1),18,gold,2);}
      }
    },140);
  }
  // A sung station identifier. The rhythm and pickup depend on which
  // syllable Breezy and the player put on the beat.
  const words=[['sir','up','after','dark'],['seer','up','after','dark']];
  const tune=()=>station().notes||[0,2,1,3];
  function booth(){
    const q=station();
    if(q.syrup===undefined)return panel('breezy',['“Okay. I have a tune. I have a word. We’re in trouble.”',
      '“Say syrup. Without thinking about it.”'],[
      ['SIR-up',()=>{record({syrup:0});booth();},'sir'],['SEER-up',()=>{record({syrup:1});booth();},'seer'],
      ['Ask why there’s paint on the microphone',paintbox,'paint'],done]);
    const notes=tune();
    const change=i=>{const v=[...notes];v[i]=(v[i]+1)%5;record({notes:v});FarmScore.phrase([v[i]],q.syrup);booth();};
    const sound=FarmScore.inspect().enabled;
    const buttons=notes.map((note,i)=>[words[q.syrup][i]+'   ·   '+['do','mi','sol','la','do ↑'][note],()=>change(i),'note'+i]);
    view('Radio Room B','A little four-note melody on tape. Each word has its own pitch.',[
      '“I’m painting the name on the window backwards so it’ll come out right from the street.”',
      'Each tap raises one syllable. It goes round again at the top.'
    ],[[sound?'Play the tune':'Listen · turn music on',()=>{FarmScore.listenHere();FarmScore.phrase(notes,q.syrup);if(!sound)booth();},'play'],
      ...buttons,['Put this one on the air',broadcast,'air'],['Try the other pronunciation',()=>{record({syrup:1-q.syrup});booth();},'other'],back],(a,n)=>{
      a.r(0,0,176,86,ink);a.box(4,4,168,78,blue,ink,sky);
      for(let i=0;i<5;i++)a.r(11,20+i*10,154,1,sky);
      notes.forEach((value,i)=>{
        const x=28+i*37,y=60-value*10;
        if(Math.floor(n/5)%4===i)a.r(x-14,11,30,64,'#f9f3d925');
        a.e(x,y,6,4,tone(q.paint??2));a.r(x+4,y-13,2,13,paper);
        a.text(x,70,words[q.syrup][i].toUpperCase(),paper);
      });
    },90);
  }
  function broadcast(){
    const q=station();
    record({sent:tune(),pronounced:q.syrup});
    setPiece('breezy',q.syrup?'A four-note jingle with a long first syllable.':'A four-note jingle that starts on the offbeat.');
    FarmScore.phrase(tune(),q.syrup);
    panel('breezy',['“Hang on.”','She opens the door. A second, smaller version of the tune is coming out of the radio on the drying rack in the wash house.',
      'A voice through the wall, a fraction of a second behind, sings along.',
      '“I did not tell her how it went.”'],[
      ['Go through to the wash house',go('wash'),'wash'],['Hear it from the bus',()=>open('last-bus'),'ride'],
      ['Make another take',booth,'edit'],done]);
  }
  function spools(){
    const q=station();
    panel('breezy',[q.sent?'“We should put a whole show between those two notes.”':'“Hear that? Wait, I’ll turn the whole thing up.”',
      'There’s the sound of somebody coming into the room and trying very hard to open a bag of chips quietly.',
      '“I’ve saved that one under percussion.”'],[
      q.sent&&['Play the last good take',()=>{FarmScore.listenHere();FarmScore.phrase(q.sent,q.pronounced);},'play'],
      ['Record four notes',booth,'record'],done]);
  }
  function weather(){
    panel('breezy',['“Good morning. Just a quick update for the woman who called about her laundry.”',
      'She sticks her arm all the way out the window.',
      '“I’d give it ten minutes.”'],[
      ['Go to the wash house',go('wash'),'wash'],['Ask about the paint',paintbox,'paint'],done]);
  }
  function use(id,k){
    const routes={ink:paintbox,instructions,press:instructions,clock,turtle:hurry,voice:booth,lights:booth,spools,chime:booth,window:weather};
    routes[k]();
  }
  return {use,instructions,booth,paintbox};
})();
