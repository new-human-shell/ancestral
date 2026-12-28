/* The buyer wanted a film to show the condition of the furniture. */
'use strict';
window.FarmThursdayEnd=(()=>{
  const T=FarmThursday,A=FarmThursdayArt,R=FarmRow;
  const {state,update,page,faces,mark,nextYear,others,exit,served,age,home}=T;
  const {paper,ink,red,cream,coffee,honey,dark,blue,tint,duck,wood,light,lime,peach,pine,sand,shade,steel,pink}=A.C;
  const {event,open}=FarmPage;
  const scenes=[
    ['The screws','There are four legs and three screws left on the table. They look for the last screw for so long the man taking the table has time to walk down to the river.'],
    ['The light','A square of pink light crawls across the floor. There’s a little interruption in it where the phone used to be.'],
    ['Two people talking','Debbie, from another room. “She’s going to be so mad.” A long pause. Breezy, right behind the camera. “I know.”'],
    ['A girl getting taller','Luna stands on tiptoe to reach the clock. You see her decide to let herself down. She gets a chair.'],
    ['One word','The camera is pointing at a coat. There’s a laugh you’d recognize anywhere. “Thursday.”'],
    ['The door','A screen door covers the view. It comes all the way open and slams. It swings open a little and shuts. It does it two more times.']
  ];
  function film(a,n,j){
    const {r,e,line,box}=a;
    A.hills(a,15,48);r(0,48,202,58,wood);
    for(let i=0;i<8;i++)r(0,51+i*8,202,1,coffee);
    for(let x of [13,83,175])r(x,0,6,53,dark);
    if(j===0){
      for(let x of [56,141])line(x,51,x+14,84,ink,5);
      r(22,36,155,22,coffee);r(22,36,155,4,sand);
      for(let i=0;i<3;i++){r(69+i*20,33,7,3,steel);r(71+i*20,27,2,6,cream);}
    }else if(j===1){
      a.f([[29,52],[113,52],[174,96],[85,96]],'#ffcca679');r(53,52,21,11,wood);
      r(86,23,16,16,ink);r(89,25,10,6,tint);
    }else if(j===2){
      A.person(a,'debbie',n%24<12?46:48,73,'right',0,1.46,15);
      A.person(a,'breezy',154,102,n%24<16?'left':'up',0,2,15);
    }else if(j===3){
      A.clock(a,117,27);
      const step=Math.min(12,Math.floor(n/5));
      A.person(a,'luna',81+step*2,86-Math.max(0,step-8)*3,'up',0,1.4,15);
      A.bench(a,137,92,red);
    }else if(j===4){
      r(78,8,4,55,ink);r(52,21,55,6,ink);
      a.f([[54,25],[111,25],[135,86],[22,86]],duck);
      for(let i=0;i<5;i++)e(81,37+10*i,2,2,honey);
      r(122,31,48,57,red);
    }else{
      const v=Math.round(56*Math.abs(Math.cos(4.5*Math.exp(-n/12))));
      box(68,6,v+3,89,shade,coffee);
      for(let i=0;i<v;i+=3)r(69+i,9,1,83,steel);
      r(66,29,v+6,4,coffee);
    }
    for(let y of [0,96]){
      r(0,y,202,10,ink);for(let x=3;x<201;x+=12)r(x,y+2,6,5,cream);
    }
    for(let j=0;j<11;j++)r(FarmArt.noise(j,n)%202,11+FarmArt.noise(n,j)%83,1,1,'#fff8d2c4');
  }
  function movie(){
    faces('avery',[
      '“The guy who’s buying the tables wants me to show him what condition they’re in.”',
      '“What condition are they in?”','“They’re fine. He could have just asked me that.”',
      'She gives Luna the camera. “Shoot whatever you want.”'
    ],[
      ['Take the camera',()=>edit(state().cuts||[]),'cut'],['What about the sound?',audio,'sound'],
      state().film&&['Play our film',()=>view(0),'watch'],others,exit
    ]);
  }
  function edit(cuts){
    update({cuts});
    const row=cuts.map(i=>scenes[i][0]).join(' · ');
    page('Three lengths of film',[
      'The man has given her enough film for three shots. An old spool turns on a pencil.',
      row?'In the camera · '+row:'The leader slips through your fingers.'
    ],[
      cuts.length===3&&['Splice them together',audio,'sound'],
      ...scenes.map(([title],i)=>cuts.length<3&&!cuts.includes(i)&&[title,()=>preview(cuts,i),'scene'+i]),
      cuts.length>0&&['Take the last one out',()=>edit(cuts.slice(0,-1)),'undo'],exit
    ],(a,n)=>film(a,n,cuts.at(-1)??1),'The last little bit in the camera.');
  }
  function preview(cuts,i){
    page(scenes[i][0],scenes[i][1],[
      ['Keep this',()=>edit([...cuts,i]),'yes'],['Shoot something else',()=>edit(cuts),'no'],exit
    ],(a,n)=>film(a,n,i),scenes[i][1]);
  }
  function audio(){
    faces('avery',[
      '“The best part is what you can hear behind everybody talking. The glasses and stuff.”',
      '“I didn’t get any of that till everybody left. When I played it back for the man he asked if I could turn the people back on.”'
    ],[
      ['Keep the room',()=>finish(0),'room'],['Turn the people back on',()=>finish(1),'people'],
      ['Look at the film',()=>edit(state().cuts||[]),'back'],exit
    ]);
  }
  function finish(v){
    const roll=[...new Set([...(state().cuts||[]),0,3,5])].slice(0,3);
    mark('avery',v);update({film:roll,cuts:[]});view(0);
  }
  const sounds=[
    ['The faint squeal of a drawer being opened.','“Is this your kid’s? Oh, that’s a screw. HEY!”'],
    ['A car going over a piece of loose metal in the road.','“If that moves another six inches I’m going to get up.”'],
    ['A clink, then a spill. Someone reaches over and switches off a fan.','“I was RIGHT HERE the entire TIME.”'],
    ['The chair scrapes. The clock ticks once.','“Honey. You’re allowed to stand on the furniture today.”'],
    ['A seam tearing.','“I was hoping you’d say Thursday.”'],
    ['The latch catches on the fourth swing. Quite a complicated sound.','“Let go of that for a second. I want to get just the door.”']
  ];
  function view(i){
    const j=(state().film||[1,3,4])[i],v=T.marks().avery||0;
    const words=!v&&j===2?'You can just see the backs of two heads.':!v&&j===4?'The camera is pointing at a coat.':scenes[j][1];
    page(scenes[j][0],[words,sounds[j][v]],[
      i<2?['The next few feet',()=>view(i+1),'next']:['The last three seconds',tail,'tail'],
      age()===15&&['Back to the splicer',()=>edit(state().film||[]),'edit'],exit
    ],(a,n)=>film(a,n,j),words,v?'supperbell':'edges',104);
  }
  function tail(){
    page('That’s everything',[
      'The picture goes white. The motor slows down. In the last few seconds, when there’s no picture left, there’s a small voice.',
      '“What time next Thursday?”',
      age()===28?'“That’s me.” Luna gets up to switch the light on. “I remember asking. I don’t remember what anybody said.”':
        'Avery runs her finger along the end of the tape. “I cut it right there. I didn’t think we’d need the answer.”'
    ],[
      age()===28&&['Pick up the phone',()=>phone(),'ring'],nextYear(),['Play it again',()=>view(0),'play'],others,exit
    ],(a,n)=>{
      a.r(0,0,202,106,cream);a.r(0,0,202,8,ink);a.r(0,98,202,8,ink);
      if(n<11)a.r(22+n*11,8,1,90,sand);
    },'The last three seconds of a reel of film.','edges');
  }
  const calls={
    debbie:['“Hi honey, I know what time it is. It’s the first time anybody’s asked me to dinner at that particular time in thirteen years.”',
      '“We’re moving the last of the washers tonight. I can’t leave till they’re off the truck.”','The old wash house'],
    breezy:['“Oh, you never call. You’re just like your dad. You okay?”',
      '“I’ve got the weather at six and again at half past. I could probably take the microphone outside.”','Radio B'],
    erin:['“You remember me?” There’s a little laugh. “That’s funny. I remember somebody explaining to you who I was.”',
      '“I have to be on the other side of the river by seven. Would I have to get off at the same place I got on?”','The steps'],
    sakura:['“Can I meet you halfway?”',
      '“I’m walking with somebody who walks about a third as fast as you do. She has to look at all the dogs.”','The little bridge'],
    leda:['“Would it be very much trouble to put me next to Erin? I’ve been meaning to ask her a question.”',
      '“I’ll be at the south library. There used to be some stairs there down into the water.”','The south library'],
    isha:['“A Thursday picture! I’m going to have to find my other shoe.”',
      '“All my things are set up at the end of the breakwater. I’ve only got until the moon moves.”','The camera stand'],
    avery:['“If it’s a surprise, make sure everybody gets off at different stops. Does that make sense?”',
      '“Sorry. I’m watching the ending while I’m talking to you. Could you come by the little theater? There’s a landing on this side.”','The movie house']
  };
  const aboard=()=>state().aboard||[];
  function table(){
    if(served())return evening();
    const contacts=state().calls||[],here=aboard();
    page('One blue dining car',[
      'It’s been put on two enormous floats. The sign in the window says FOR HIRE. The table is still attached to the floor.',
      state().film?'There’s a film canister where the ketchup used to be.':'Avery left you the keys. She’s been showing films on the side of it in the summer.',
      here.length?'At the table · '+here.map(R.name).join(' and '):contacts.length>1?
        'Everyone is free on Thursday. They can’t be in the same place at the same time.':null
    ],[
      here.length===7&&['Set the table',setTable,'eat'],['Call somebody',()=>phone(),'call'],
      ['Take the table to them',launch,'boat',here.length?'Go back to the landing':'Cast off'],
      ['Watch the last reel',()=>view(0),'film'],state().picture&&['The one Isha’s in',print,'photo'],
      ['Have a quiet supper',solo,'one'],others,home,exit
    ],T.cover,'A diner floating on two black pontoons.','supperbell');
  }
  function print(){
    page('Somebody held the door',[
      T.marks().isha===1?'There’s a shoe in the middle of the air. That’s how Luna knows whose picture this is.':
        'Luna turns the photograph over. Under the date she finds a line of writing about the person who held the door.',
      'For the first time she thinks to wonder where her father was standing.'
    ],[['Ask Isha',()=>phone('isha'),'isha'],['Turn it over',table,'table'],exit],FarmThursdayPhoto.kept,'An old photograph on the landing.','supperbell');
  }
  function phone(k){
    if(age()!==28)return T.album();
    const called=state().calls||[];
    if(!k||!Object.hasOwn(calls,k))return page('In the back of the book',[
      'The page has fallen out. The names are in different handwriting. A few numbers are crossed out and written again.',
      served()?'Somebody has added the number for the phone in the car.':null
    ],[
      ...R.keys.map(j=>[R.name(j),()=>phone(j),j,called.includes(j)?calls[j][2]:'']),
      !served()&&['I’ve got an idea',launch,'boat'],['Back to the table',table,'table'],home,exit
    ]);
    update({calls:[...new Set([...called,k])]});
    if(served())return T.talk(k);
    const [a,b,destination]=calls[k];
    faces(k,aboard().includes(k)?['“Hang on. I see you.” The little bell over the phone rings in the same room.']:[a,b],[
      !aboard().includes(k)&&['We’ll come to you',()=>launch(k),'boat',destination],
      ['Call somebody else',()=>phone(),'again'],['Sit down',table,'table'],others,exit
    ],'The old number still works.');
  }
  function launch(k){
    page('Thursday service',[
      '“The funny thing,” says Avery, “is the tables don’t come out anymore. But the car does.”',
      'The motor turns over. A whole dinner service rattles in the cupboard.',
      'Use the walking controls to steer, or tap a landing. Press Y for the route. Follow the yellow lamps. You can go home and finish another night.'
    ],[
      ['Take the wheel',()=>FarmThursdayRiver.sail(k),'go'],['Who’s where?',()=>phone(),'book'],home,exit
    ],T.cover,'A blue dining car on the river.');
  }
  function solo(){
    page('The table by the window',[
      'The man at the counter brings you a cup and the old menu with the thumbprint. He leaves you alone with them.',
      'Out the window there’s a house with its lights on. For a long time you can’t place it. Then the light in the bathroom goes out. You’ve been looking at the same house from the other side your whole life.'
    ],[['Call Avery',()=>phone('avery'),'avery'],['Start the motor',launch,'boat'],home,exit],T.cover,'The last table in the car.');
  }
  const seating=()=>state().seating||['breezy','debbie','sakura','avery','isha','erin','leda'];
  function setTable(){
    update({meal:true});T.travel(28,'car');
    event('all-thursday','The dining car came to pick everybody up.');evening();
  }
  function photograph(a,n){
    const {r}=a;A.hills(a,28,49);r(0,49,202,57,wood);
    for(let y=55;y<=104;y+=8)r(0,y,202,1,coffee);
    r(0,43,202,5,duck);
    const s=seating();
    s.slice(0,4).forEach((k,i)=>A.person(a,k,56+i*30,57,n%18<9?(i%2?'left':'right'):'down'));
    A.table(a,102,80,28,3);
    s.slice(4).forEach((k,i)=>A.person(a,k,68+i*30,94,n%23<6?'left':'up'));
    A.person(a,'luna',157,91,'up');A.glow(a,25,22);A.glow(a,178,22);
  }
  function evening(){
    page('The eighth seat',[
      'Luna starts to give the man at the counter her name. He doesn’t move. Then he slides a plate in front of her. It’s empty.',
      '“A very large piece,” he says.',state().meal5===1?'It’s wrapped in paper.':'“Careful.”',
      'There’s a fork with it. Eight people are watching to see what she’ll do.'
    ],[
      ['Cut it into eight pieces',()=>pie(0),'cut'],['Ask for a box',()=>pie(1),'box'],
      ['Give him the whole thing',()=>pie(2),'man'],['Where they sat',chairs,'seats'],
      state().picture&&['The earlier picture',print,'picture'],['Avery’s film',()=>view(0),'film'],
      ['Take the car back out',()=>FarmThursdayRiver.sail(),'again'],others,home,exit
    ],photograph,'Seven friends and Luna at a table in a car on the water.');
  }
  function chairs(j=-1){
    const s=seating().slice();
    const shift=i=>{
      if(j<0)return chairs(i);
      [s[i],s[j]]=[s[j],s[i]];update({seating:s});chairs();
    };
    const near=(u,v)=>Math.abs(s.indexOf(u)-s.indexOf(v))===1&&Math.max(s.indexOf(u),s.indexOf(v))!==4;
    page('Two sides of a table',[
      j<0?'Pick two people to change places. The first four sit by the window.':'Who will swap seats with '+R.name(s[j])+'?',
      near('breezy','debbie')?'Debbie pulls the cuff of Breezy’s sleeve out of the syrup without interrupting what she’s saying.':
        'A single French fry travels all the way from Debbie’s side of the table to Breezy’s.',
      near('leda','erin')?'“I’ve been wanting to ask you this for twenty years.” Leda turns to Erin. “What did you say to her to get her to get in the car?”':
        'Leda sends a folded note to Erin. It comes back with the letter Y on it.'
    ],[
      ...s.map((k,i)=>[R.name(k)+(j===i?' ✓':''),()=>shift(i),'chair'+i]),['Bring the pie',evening,'eat'],home,exit
    ],photograph,'Dinner underway. People are finding the places they want.');
  }
  function pie(j){
    const first=state().pie===undefined;update({pie:j});
    page('Thursday',[
      ['Avery gets the piece with all the crust. Debbie insists Breezy’s is bigger than hers.','He brings you a box. He’s already written your name on it.','He takes a bite. “You know, I never did get the hang of making this one.”'][j],
      'Halfway through supper, Luna puts the fork down.',
      '“I thought somebody would have told me when it was going to be the last time.”',
      'Breezy looks across at Debbie. “Would we have known?”',
      'From under the table comes the sound of a pencil falling. Luna reaches down and picks it up.',
      first?'She turns the menu over and writes down the date.':'There’s a date on the back of the menu. She puts another one under it.'
    ],[
      ['Leave the table where it is',()=>closeModal(),'stay','You can talk to everyone here.'],
      ['What’s on next week?',()=>encore(j),'return'],others,home
    ],photograph,'The lights in the windows go on along the shore.','supperbell',210);
  }
  function encore(j){
    const cast=seating(),i=(state().next||0)%7;update({next:i+1});
    const who=cast[i];
    faces(who,[
      {debbie:'“Somebody bring me an apple.”',breezy:'“Can we take a different route? There’s this thing I want you to see.”',
        sakura:'“I’ll meet you halfway. Don’t tell me which way you’re coming.”',leda:'“I’d like to sit with the person who’s in charge of the pie.”',
        isha:'“I have a new camera. Can I try it on you first?”',erin:'“I said I’d drive. But I think that was when it was a train.”',
        avery:'“I’m going to need two volunteers and the loan of a very long cord.”'}[who],
      j===1?'You put the box on top of the fridge.':'You fold the menu along the old crease.'
    ],[['Talk to '+R.name(who),()=>T.talk(who),'talk'],['Move the chairs',chairs,'move'],others,home,exit]);
  }
  return {movie,view,phone,table,launch,aboard,setTable,calls,evening,photograph};
})();
