/* The experimenter in the experiment. */
'use strict';
window.FarmThursdayPhoto=(()=>{
  const T=FarmThursday,A=FarmThursdayArt;
  const {state,update,page,faces,mark,nextYear,others,exit}=T;
  const {paper,ink,red,cream,coffee,honey,dark,blue,tint,duck,wood,light,lime,peach,pine,sand,shade,steel,pink}=A.C;
  const names=['Blue','Yellow','Red'],colors=[blue,honey,red];
  const moves=[
    ['Ready?','Leda and Luna watch. A button goes under the yellow cup.','012',1,1],
    ['The switch','Luna pushes yellow past red. “Watch very carefully.”','021',1,1],
    ['At the window','Isha calls to Leda. Leda turns away. Luna takes the button out and puts it under blue.','021',0,1],
    ['One more switch','Leda turns back. Now Luna swaps blue and yellow right in front of her.','120',0,1]
  ];
  function roll(a,n,i,reveal,selected){
    const {r,e,box,text}=a;
    A.hills(a,8,51);r(0,51,202,60,duck);
    A.person(a,'leda',57,60,i===2?'left':n%13<6?'right':'down',0,1.18);
    A.person(a,'luna',129,58,'left',0,1.31);
    r(0,54,202,52,wood);r(0,55,202,2,honey);
    for(let x=6;x<196;x+=17){r(x,57,1,49,coffee);r(x+3,60,1,36,sand);}
    for(let q=0;q<3;q++){
      const j=Number(moves[i][2][q]),x=48+53*q;
      const up=reveal||j===selected,y=up?65:81;
      e(x,82,21,5,shade);
      if(j===moves[i][3]&&up){e(x,82,6,4,ink);e(x,81,6,3,light);r(x-2,80,1,2,coffee);r(x+1,80,1,2,coffee);}
      e(x,y,17,5,ink);box(x-13,y-17,27,19,colors[j],ink,paper);
      e(x,y-17,13,3,ink);e(x,y-17,12,2,colors[j]);r(x-9,y-14,2,11,'#fff5c968');r(x+8,y-13,2,11,shade);
      text(x,94,names[j].toUpperCase(),paper);
    }
  }
  function leda(i=0){
    const row=moves[i];
    page(row[0],[
      i===0?'“I’d like you to predict something,” says Leda. “Give me a moment. I don’t know what she’s going to ask yet.”':null,
      row[1],i===3?'Luna gives you a pencil. “Write down which one she’s going to look under.”':null
    ],i<3?[
      ['Watch',()=>leda(i+1),'watch'],i>0&&['A moment ago',()=>leda(i-1),'before'],exit
    ]:[
      ...row[2].split('').map(j=>[names[j],()=>bet(Number(j)),'guess'+j]),
      ['Watch again',()=>leda(),'again'],exit
    ],(a,n)=>roll(a,n,i,i===0||i===2),'Luna moves a button and three colored cups.');
  }
  function bet(j){
    const [,,,right,guess]=moves[3];
    update({choice:j});
    page('What Leda saw',[
      'You write '+names[j].toLowerCase()+'. Leda lifts the yellow cup and finds nothing.',
      j===guess?'That’s the one you picked.':j===right?'You picked the one with the button.':'She puts it back. “I had my eye on red for a while, too.”',
      'Luna checks something off on her paper. Leda says “Aha.”','Luna checks off another thing.'
    ],[
      ['Look at Luna’s paper',paperwork,'look'],['Look under the cups',()=>answer(right),'show'],
      ['Watch again',()=>leda(),'again'],exit
    ],(a,n)=>roll(a,n,3,false,guess),'The yellow cup is in the air. Under it the table is bare.');
  }
  function answer(right){
    page('The button',[
      'The button is under '+names[right].toLowerCase()+'. Leda missed the part when Luna moved it.',
      '“Very good,” says Leda. Luna makes a third mark.'
    ],[['What’s she writing?',paperwork,'look'],exit],(a,n)=>roll(a,n,3,true),'The button is under the blue cup.');
  }
  function paperwork(){
    faces('leda',[
      '“May I see?”','There are three little faces on the paper. A surprised mouth. A mouth halfway open. A mouth with a big smile.',
      '“I was doing when you say aha,” Luna tells her.','Leda points at the middle face. “And this?”',
      '“That’s when you know you’re going to say it.”'
    ],[['Let Luna try it on me',()=>again(0),'me'],['Can Leda try being eight?',()=>again(1),'her'],exit]);
  }
  function again(v){
    mark('leda',v);
    faces('leda',v===0?[
      '“I hope you haven’t been practicing.”','You make it through almost two trials before you get the giggles. Luna draws a fourth face. Leda numbers it.'
    ]:[
      '“I remember being extremely good at it.”','Leda sits on her hands and waits for the cups to stop moving. Her mouth goes into the exact shape of the second drawing.'
    ],[['How does it look from outside?',()=>T.travel(8,'pier','isha'),'pier'],['Try again',()=>leda(),'again'],nextYear(),others,exit]);
  }
  const photos=['One shoe','One second','The long route'];
  const routes=[
    [5,4,2,'Five ticks on the timer. Four steps from the camera. Two ticks before the door on the left swings shut.'],
    [7,3,1,'The latch slips at seven. It takes three ticks to get there. Only one tick with the door open.'],
    [10,6,2,'Six steps around the wet paint. Ten ticks. You can hear a little motor winding up.']
  ];
  const aim=(i,wait)=>{
    const [t,s,stay]=routes[i],step=t-wait;
    return step===s-1?'shoe':step>=s&&step<s+stay?'face':step>=s+stay?'door':'early';
  };
  function print(a,n,i,wait,run=false,done=false){
    const {r,e,box,text}=a;
    A.hills(a,8,58);
    r(0,58,202,48,duck);
    for(let x=0;x<202;x+=14){r(x,58,14,47,wood);r(x,59,2,46,coffee);}
    for(let v=0;v<3;v++)r(0,62+16*v,202,1,sand);
    const [t,s,b]=routes[i],frame=done?t:run?Math.min(t,Math.floor(n/3)):0;
    const step=Math.max(0,frame-wait),v=Math.min(1,step/s);
    for(let j=0;j<5;j++)r(58,17+j*14,1,9,cream);
    for(let j=0;j<10;j++)r(61+j*14,14,10,1,cream);
    ['breezy','debbie','sakura','erin','avery','leda'].forEach((k,j)=>{
      const x=71+j*22+(j>1?15:0);
      A.person(a,k,x,57+(j%2)*12,j===1?'left':'down',0,1,8);
    });
    A.person(a,'luna',157,81,'down',0,1,8);
    const x=33+78*v,y=96-25*v;
    if(step<s+b&&!(done&&step===s-1))A.person(a,'isha',x,y,v>=1?'down':'right',step&&v<1?1+step%2:0,1,8);
    if(step===s-1){r(95,73,9,3,ink);r(96,72,5,2,cream);}
    if(step>=s+b){box(96,28,29,49,coffee,ink,sand);r(119,52,3,3,honey);}
    if(done&&aim(i,wait)==='shoe'){
      box(85,26,12,47,blue,ink,tint);r(96,73,9,3,ink);r(97,72,5,2,cream);
    }
    A.prop(a,23,84,'isha',8);box(3,6,48,15,ink,cream);text(27,11,String(frame)+' - '+t,paper);
    if(run&&n===t*3)r(0,0,202,106,'#fff6d853');
    if(done){r(0,0,202,3,paper);r(0,103,202,3,paper);r(0,0,3,106,paper);r(199,0,3,106,paper);}
  }
  function isha(){
    faces('isha',['“Go on. Find me.”',
      'The photographs go back years. Isha is in the reflection of a car window. That’s the closest you come.',
      '“The gadget works now. Would you hold the door open? I have to be very fast.”'],[
      ...photos.map((q,i)=>[q,()=>timer(i,0),'photo'+i]),T.option('leda'),exit
    ]);
  }
  function timer(i,wait){
    const [t,s,b,story]=routes[i];
    page(photos[i],[
      story,'You can prop the door open with a shoe. Isha can wait by the camera before she runs. The shutter goes at '+t+'.',
      wait?'She’ll wait '+wait+' before she runs.':'She’ll run the instant you press it.'
    ],[
      wait<t&&['Wait one more tick',()=>timer(i,wait+1),'plus'],
      wait>0&&['Go one earlier',()=>timer(i,wait-1),'minus'],
      ['Press the button',()=>shoot(i,wait),'go'],['Try another spot',isha,'spots'],exit
    ],(a,n)=>print(a,n,i,wait),'Six people stand near the timer. A woman gets ready to sprint.',null,0);
  }
  function shoot(i,wait){
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    page('Get in!',[
      'She’s off. She gets six feet, shouts something at the camera and keeps going.','“Did I make it?”'
    ],[['Look at the picture',()=>result(i,wait),'look'],['Give it another try',()=>timer(i,wait),'retry'],exit],
      (a,n)=>print(a,still?100:n,i,wait,true),'The timer counts while Isha runs into the picture.',null,94);
  }
  function result(i,wait){
    const kind=aim(i,wait);
    const say={
      early:['She’s still on the wrong side of the post when the shutter goes.','“I should start a little earlier.”'],
      door:['There’s a very good picture of the door. Isha’s behind it.','“Give it a second. Send me in a little later.”'],
      shoe:['One of her shoes has come off. The light from the window catches the sole in midair.','“I recognize that shoe. I think this is the most I’ve ever been in one.”'],
      face:['Isha’s in the middle, looking back at the camera. Everybody else is looking at her.','“Why is everybody looking at me?”']
    };
    page(photos[i],say[kind],[
      ['face','shoe'].includes(kind)&&['Make a print',()=>keep(i,wait,kind),'print'],
      ['Adjust the timer',()=>timer(i,wait),'again'],['Try another spot',isha,'spots'],exit
    ],(a,n)=>print(a,n,i,wait,false,true),say[kind][0],null,0);
  }
  function keep(i,wait,kind){
    mark('isha',kind==='face'?0:1);update({picture:{i,wait}});
    faces('isha',[
      '“I told the man I wanted one for each of us and he counted people and made six.”',
      kind==='face'?'“I think it’s because that idiot in the middle is all blurry.”':'“I made him count the shoe.”',
      'She hands you one more print as you’re leaving. “For the one who held the door.”'
    ],[i<2&&[photos[i+1],()=>timer(i+1,0),'nextphoto'],['Try the other cameras',isha,'more'],nextYear(),others,exit]);
  }
  function play(k){return k==='leda'?leda():isha();}
  function kept(a,n){
    const {i,wait}=state().picture||{i:0,wait:1};
    print(a,n,i,wait,false,true);
  }
  return {play,kept,aim};
})();
