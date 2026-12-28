/* All the weight on one side of the clock. Leaving the scene at any
   stage is safe. A crossing and the decision after it save separately. */
'use strict';
window.FarmSkyTale=(()=>{
  const S=FarmSky,F=FarmSkyFilm,A=FarmSkyArt;
  const {name,page,film,state,crew,ports,port,book,leave,now,cleared,group,mark}=S;
  const {noise}=FarmArt;
  const {ink,black,shadow,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright}=A.C;
  const tides=['Twice a day','Whenever you call','Out the long way'];
  const squad=['debbie','breezy','erin'];
  const doors=['The weather vane','The buoy shed','The projection booth','The seed trays',
    'Room twenty-seven','The measuring loft','The reading balcony','A table laid for two'];
  const sights=[
    'A gray shirt is going up the drainpipe sleeve first. Someone high above the street is calling for two more pegs.',
    'The red light has been on all morning. There’s a baby asleep on the bus. The driver walks the length of the aisle and back, just to keep the little engine in the floor going.',
    'A woman in a blue uniform offers you a ticket. Through the hole punched in it you can see a luminous square the size of a field. Two people are trying to keep it from blowing away.',
    'A boy in bedroom slippers is taking eggshells full of little green leaves out of a burning hot glass room, one in each hand.',
    'The man at the door was supposed to retire on Friday. He’s got a fish on his tie and a tremendous bunch of flowers. All his students are holding on to the window ledge.',
    'The roof has a little fence around it with a hook for every apartment on this side of town. Someone has wound a long piece of string round all the hooks.',
    'The library is a ship. All the books are on the left. The librarian politely asks you to sit on the right.',
    'At the bottom of the sea you come out into daylight. A puddle, an empty boat ramp, salt shrinking to white little squares. Everything casts an ordinary shadow.'
  ];
  const waves=[
    'Tie the washing line to the ferry post.',
    'Free the bells caught at the traffic light.',
    'Take three reels to the projectionist.',
    'Carry three seeds out of the salt.',
    'Bring the slates in from the tide.',
    'Recover the kites snagged in the wind.',
    'Gather the pages beyond the library.',
    'Lift the four weights off the escapement.',
    'Pull six pins from the clock.'
  ];
  function first(i=0){
    const [title,picture,words,action]=[
      ['It’s raining up.','laundry',[
        'Debbie and Breezy are trying to sweep the water out of the wash house.',
        ['breezy','Look at the broom.'],
        'A drop hangs at the end of a bristle. It lets go. The two of them tip their heads back until it hits the ceiling.'
      ],'Look under the chairs'],
      ['Found','open',[
        'A child’s umbrella, red with a crooked handle. On the little white strip where a name should go somebody has written PLEASE BRING THIS BACK.',
        ['debbie','That’d be easier with the rest of the sentence.']
      ],'Open it'],
      ['Going up','lift',[
        'Erin, coming in with a load of whites, gets one hand on the handle. That’s three people. The umbrella turns inside out.',
        ['erin','Could somebody put a lid on the soap?']
      ],'Hold on'],
      ['Above Main Street','flight',[
        'Under the boat, every house in town. Over it, the deep blue underside of a sea.',
        ['breezy','This is Breezy with the weather. You’ll want something heavier than a hat.'],
        'Everywhere, little things coming up out of the houses. A paper bag. A book with the pencil still in it.'
      ],'Look up'],
      ['The public clock','whale',[
        'Something as big as a building draws breath. For a few seconds you can see the soles of your own shoes reflected in its eye.',
        ['debbie','That’s the clock from the square.'],
        'When the whale turns, the long leather strap around its middle pulls tight. All the washing lines break together.'
      ],'Catch the first line']
    ][i];
    const last=i===4,again=S.begun();
    page(title,words,[
      [last&&again?'Back to the log':action,()=>!last?first(i+1):again?S.log():S.land(0),'forward'],
      i>0&&['Go back',()=>first(i-1),'previous'],again&&book,
      !again&&i<4&&['Go straight to the roofs',()=>S.land(0),'skip'],['Leave it here',()=>closeModal(),'leave'],now
    ],film(picture,squad,0),{score:i<2?'teacup':i<4?'updraft':'columns',note:'The Upstairs Ocean · '+(i+1)+' / 5'});
  }
  // On the far side the houses stand the other way up. The girl is
  // upside down to us until the tide turns. She never turns her boat.
  function girl(a,x,y,n,up=1){
    const r=(u,v,w,h,c)=>a.r(x+u,y+(up===1?v:-v-h),w,h,c);
    const f=(points,c)=>a.f(points.map(([u,v])=>[x+u,y+v*up]),c);
    const e=(u,v,w,h,c)=>a.e(x+u,y+up*v,w,h,c);
    const b=A.pulse(n,2,.09);
    f([[-14,-3],[-10,-19],[3,-23],[13,-18],[17,-1]],ink);
    f([[-11,-2],[-8,-16],[2,-19],[11,-16],[14,-1]],orange);
    r(-3,-20,9,7,cream);r(0,-17,5,5,ink);r(1,-17,2,8,gold);
    for(let j of [-1,1]){
      e(11*j,-24+b,5,6,ink);r(9*j-1,-28+b,3,4,red);
    }
    e(0,-28,12,12,ink);e(0,-27,9,9,sand);
    r(-8,-29,14,7,cream);r(-4,-25,10,6,cream);
    f([[-11,-29],[-8,-36],[4,-38],[10,-30],[6,-31],[7,-27],[0,-31],[-3,-28],[-5,-32]],ink);
    for(let j of [-6,3]){
      r(j,-27,2,n%43===8?1:3,ink);r(j+1,-23,3,1,pink);
    }
    r(-2,-22,2,1,wood);
    const v=A.pulse(n,6,.13);
    f([[8,-10],[26,-11+v],[25,-8+v],[10,-6]],orange);r(22,-13+v,5,6,cream);
    f([[-33,-6],[34,-6],[23,5],[-22,5]],ink);
    f([[-29,-4],[29,-4],[22,3],[-21,3]],teal);
    r(-31,-4,61,2,mint);r(-2,-6,4,10,sand);r(-1,-5,2,8,cream);
    r(-23,-36,2,30,ink);r(-23,-34,1,19,cream);
    f([[-23,-36],[-8,-32],[-23,-29]],red);
  }
  function otherSide(a,n,wet=false){
    const {w,r,f,line,e}=a;
    a.fade(0,113,wet?[sea,blue,mint,mist,pearl]:[rust,sand,cream,pearl,mist,sky,sea]);
    for(let j=0;j<3;j++){
      const floor=j*5+6;
      for(let i=-1;i<14;i++){
        let x=i*18+j*6,y=floor+noise(i,j)%20+3;
        if(x<130&&x>45)y=Math.round(y*.55);
        if(wet){
          y=86-y;
          r(x,y,17,87-y,[pool,teal,pine][j]);
          f([[x-2,y+1],[x+8,y-10],[x+18,y+1]],j===2?wine:royal);
          r(x+2,y+2,4,6,j===2?gold:cream);r(x+9,y+2,4,6,deep);
          r(x+8,y-14,2,11,j===2?ink:sea);
          continue;
        }
        r(x,floor-19,17,y-floor+19,[rust,wood,plum][j]);
        f([[x-2,y-1],[x+8,y+10],[x+18,y-1]],j===2?ink:wine);
        r(x+2,y-8,4,6,j===2?gold:cream);r(x+9,y-8,4,6,deep);
        r(x+8,y+3,2,11,ink);
      }
    }
    for(let i=0;i<46;i++){
      const x=noise(i,21)%w,y=noise(i,23)%15;
      r(x,y,12,1,wet?pool:sand);
      if(i%2)line(x,y,x-5,y+3,wet?mint:cream);
    }
    const v=A.pulse(n,2,.12);
    if(wet){
      r(0,83,210,30,sea);
      for(let i=0;i<55;i++){
        const x=(noise(i,5)%w+n*.28)%w;
        r(x,84+noise(i,8)%29,11,1,i%4?blue:pool);
      }
      girl(a,102,82+v,n,1);
    }else{
      for(let i=0;i<9;i++)r((noise(i,7)%260+n*.35)%260-40,50+noise(i,2)%57,24,1,mist);
      girl(a,102,37+v,n,-1);
    }
    for(let j=0;j<5;j++)A.sparkle(a,31+j*39,20+noise(27,j)%86,n+6*j);
  }
  const minutes=[
    ['The hem of a sheet',
      'The sheet fills. Along its bottom edge, tiny stitches. From a few feet away they turn into a line of houses and then a map. The end house is familiar. It’s the wash house.',
      'There’s another wash house at the other end of the thread. Same number of windows. The puddle is outside.',
      ['Follow the thread','A little brass buoy bumps up against the sheet. You can feel the bell inside it ringing through your end of the thread.'],
      ['Send a clothes peg down','A small hand takes it. Someone on the other side of the sheet is pinching you very gently on the thumb.']
    ],
    ['The yellow bus',
      'The doors wheeze open. No passengers except the driver and a young woman with a sleeping baby, who thanks the driver and asks if he’d mind taking them around again.',
      'Outside the window there’s a white beach with an empty swing on it. As the bus turns the corner, you see that the beach is above your head.',
      ['Get off here','The driver gives you two tickets for getting back. “Hang on to the other one. Somebody’s going to ask you for it.”'],
      ['One more trip','On the second lap the mother falls asleep too. The driver puts one hand over the little bell as you pull the cord.']
    ],
    ['Intermission',
      'An old film. The public clock stands in the middle of a square. The sea comes in on the hour and goes out again. Two men in shirtsleeves throw a leather strap over the back of a very small whale.',
      'In the next reel the sea comes in and stays. Behind you somebody takes a tremendous breath.',
      ['Turn the handle backward','The strap comes off. You can see a worn patch where the very small whale has often rubbed up against the boat.'],
      ['Look up at the booth','The woman in uniform is crying. “My father took this. He liked to get down low so you’d see how big everything was.”']
    ],
    ['The spare bed',
      'The boy has a furrow ready for the seeds. The empty half of his greenhouse is all laid out in rows of neat little holes.',
      '“Somebody over there has got the other packet. We plant on the same day. She tells me when.”',
      ['Wait for the signal','Slowly, the sun goes out. Up through the hot glass you see three black dots. “Her fingers. Now.”'],
      ['Give him a hand','The last eggshell contains a note in pencil. IF YOU HAVE GROWN ANYTHING AT ALL PLEASE TELL ME HOW IT SMELLS. You put a mint leaf in with the answer.']
    ],
    ['The new arithmetic',
      'The retiring schoolmaster has written something on each slate. Twenty-six years ago the clock began to run fast. To make it keep time the two towns agreed to hold the whale at the surface.',
      '“For a day,” he says. “That’s my handwriting. That’s my beautiful four.”',
      ['What happened next?','“Well. Everybody got to school on time. It was the first time that had ever happened.” He sits on the edge of a desk.'],
      ['Lend him a wet rag','He erases the equation. From the other side of the window a child corrects him. “Sir, you can do that part on the back.”']
    ],
    ['Half a mile of string',
      'Every evening somebody in the dry town throws a boat into the air. Each evening it gets closer. The boy in slippers has been letting out a little more string.',
      'This time, a girl in a yellow coat sailing upside down comes almost close enough to touch.',
      ['Put out a hand','She slips something cold into it. Half a lemon. The little paper flag stuck in it says I WAS GOING TO START A STAND.'],
      ['Shout hello','“THE UMBRELLA!” she shouts. “I’VE BEEN LOOKING EVERYWHERE FOR YOU!” Her boat goes on past for another half a mile before she can turn around.']
    ],
    ['On the back of the page',
      'Two columns, in two different hands. On one side, the time the water arrives at your town. On the other, the time it leaves hers. The right-hand column stops twenty-six years ago.',
      'On the back, a diagram of the harness. Six tiny brass pins keep a very large animal turning in the same circle.',
      ['Trace it on your palm','There’s a way in through the minute hand. The little dot on the map where you’re standing has been drawn as a boat with two feet sticking out.'],
      ['Find the last entry','It’s in another, much less practiced hand. TODAY WE LOST A SMALL RED UMBRELLA. PLEASE KEEP AN EYE OUT. She’s used all the remaining space to draw it for you.']
    ],
    ['Hello, Ruth',
      'She’s very small in person. Ruth climbs out of her boat, carries it across the salt and props it up against the clock. She asks if you’ve found all the weights.',
      '“We’ve got to lift them together. Otherwise it’ll just pour all the water down on us at once. And we live on the ground floor.”',
      ['Take the heavy end','She tells you your end is the light end. Then she takes her end in both arms and lifts it off the ground.'],
      ['Count to three','“Wait. On three? Or is it one two three GO?” You practice once with a shoe. This turns out to be a very good idea.']
    ]
  ];
  const done=n=>!!state().ports?.[n];
  const landed=n=>S.aboard()&&port()===n&&S.area()!=='sky-sea';
  function guide(n=port()){
    if(n>S.furthest())return guide(S.furthest());
    if(!done(n))return cleared(n)?'Come ashore at '+ports[n]+'. '+minutes[n][0]+'.':waves[n]+' Look for a gold light on the pier.';
    if(n<7)return state().ending?'The next landing is '+ports[n+1]+'.':'Follow the current to '+ports[n+1]+'.';
    return state().ending?'Visit Ruth beyond the salt.':cleared(8)?'See the whale free. Decide where the tide will go.':waves[8];
  }
  const place=(floor,n)=>()=>{if(!landed(n))S.land(n);S.travel('sky-'+floor+n);};
  const walk=n=>landed(n)?leave:['Come ashore',()=>S.land(n),'dock'];
  const again=(n,team)=>['See it again',()=>shore(n,team,false),'memory',minutes[n][0]];
  const line=n=>['Follow the current',()=>S.land(n+1),'next',ports[n+1]];
  const trip=['Take the umbrella',()=>S.sail(),'sail','Choose your own course'];
  const chart=n=>['The blue stairs',place('deep',n),'deep','Five things lost at sea'];
  const top=n=>[doors[n],place('upper',n),'upper','Just beyond the landing'];
  const embark=n=>['Go to the crossing',()=>S.battle(n),'cross',FarmSkyWake.maps[n].name];
  const startEight=()=>cleared(8)?release(0):mouth();
  function arrive(n){
    if(n>S.furthest())return S.log();
    page(ports[n],[sights[n],guide(n)],[
      walk(n),!done(n)&&(cleared(n)?['Come back to the pier',()=>shore(n,crew(),false),'ashore']:embark(n)),
      done(n)&&n<7&&line(n),done(n)&&n===7&&['Into the clock',startEight,'machine'],
      top(n),chart(n),['Choose a crew',()=>S.pick(()=>arrive(n)),'pick'],book,now
    ],film('pier',crew(),n),{score:n<5?'updraft':'columns',note:'Landing '+(n+1)+' of 8 · '+FarmSkyHands.byPort(n).filter(S.found).length+' things found'});
  }
  function next(n){
    if(!done(n))return cleared(n)?shore(n,crew(),false):arrive(n);
    if(n===7&&!state().ending)return startEight();
    return wind(n);
  }
  function shore(n,team,first){
    if(!cleared(n))return S.log();
    if(n===8)return release(0);
    if(n>S.furthest())return S.log();
    const [title,a,b,l,r]=minutes[n],before=state().ports?.[n];
    const close=j=>{
      if(!done(n)){
        group('ports',n,j);
        mark('port'+n,ports[n]+' · '+title);
      }
      wind(n);
    };
    page(title,[a,b],[
      (!before||before===1)&&[l[0],()=>close(1),'left'],(!before||before===2)&&[r[0],()=>close(2),'right'],
      before&&['Back to the landing',()=>wind(n),'back'],leave,book,now
    ],film(n===2?'whale':n===5||n===7?'girl':n===6?'clock':'pier',team,n),
      {score:n===7?'minutehand':'teacup',note:first?'The crew comes ashore · '+team.map(name).join(' · '):ports[n]});
  }
  function wind(n){
    const row=minutes[n],m=state().ports?.[n];
    const nextTitle=state().ending?'Visit Ruth':cleared(8)?'Listen':'Into the minute hand';
    page(ports[n],[row[m+2][1],guide(n)],[
      n<7?line(n):[nextTitle,startEight,'machine'],trip,walk(n),top(n),chart(n),again(n,crew()),
      ['Row it again',()=>S.battle(n),'again'],S.amount()===40&&['One last delivery',rain,'forty'],book,now
    ],film(n===7?'clock':'flight',crew(),n),{score:n===7?'minutehand':'updraft'});
  }
  function mouth(){
    page('Inside the minute hand',[
      'At the top of its slow turn the hand lines up with the roof. You run along it. There’s just enough space between two enormous teeth for the open umbrella.',
      '“Six pins,” says Ruth. “There used to be a man who’d take them out every night so she could go where she liked.”',
      '“I’d like to do that job.”'
    ],[
      ['Go in',()=>S.battle(8),'clock','The ninth crossing'],['Choose three',()=>S.pick(mouth),'pick'],
      ['Back to the landing',()=>wind(7),'back'],leave,book,now
    ],film('clock'),{score:'minutehand'});
  }
  const choices=[
    ['Let it rise and fall','At dawn it will fill the harbor on one side. At dusk, the other. Ruth makes a little pencil mark on the wall at the height of her front teeth.',
      'At six the boats settle in the mud. At six the boats rise. For the rest of her childhood Ruth will tell you exactly how much she has grown by how far she can walk into the sea.'],
    ['Give each town a bell','A pull on the rope for a little water. Two for a lot. Three means the street is clear, bring the boats right up to the door.',
      'There’s an eager small sound from across the water. You answer the bell. A second later the little sound comes again. This can go on all afternoon.'],
    ['Dig a river between them','The two towns have a very long argument about which way it ought to go. A child dips a stick in the water and draws a loop.',
      'A slow bend by the library. A fast one under the school. People who meant to come the short way make a great many stops. The river takes two full days to get anywhere.']
  ];
  function release(i){
    if(!cleared(8))return mouth();
    if(i===0&&state().ending)return coda();
    const [title,lines,art,button]=[
      ['Six holes in the sky',[
        'There’s a little click. You can hear people talking in their kitchens again.',
        'The whale doesn’t move.',
        'Ruth puts one foot on the rim of the boat and starts to climb over. The boat goes sideways. Something nudges it upright.'
      ],'stop','Wait'],
      ['Her own time',[
        'A white seam opens in the surface. She rolls over onto her back. A thousand fish that had been living in the shade of the clock move the length of her, looking for a new patch of shade.',
        'She takes one last turn around the square. Then halfway around again. Then she changes her mind.'
      ],'free','Look for Ruth'],
      ['The umbrella',[
        'Ruth is trying to read the little white label on the handle. You tell her you’ve brought her umbrella back.',
        '“Oh,” she says. “That’s what it said.”',
        'She pulls at the stitching with her teeth. Under the fold are the last two words, in the tight careful handwriting of somebody who puts a child’s name in all her clothes.',
        'TO ME.'
      ],'girl','Turn the handle']
    ][i];
    page(title,lines,[
      [button,()=>i===2?divide():release(i+1),'more'],i>0&&['Go back',()=>release(i-1),'previous'],
      book,now
    ],film(art),{score:i===0?'minutehand':'daywater'});
  }
  function divide(){
    const saved=state().ending;
    if(saved)return coda();
    page('Where should the water go?',[
      'There’s enough for both towns if they’re willing to take turns. There’s a piece of chalk and the whole floor of the sea to work it out on.',
      'For once nobody asks what time it is.'
    ],[
      ...tides.map((v,j)=>[v,()=>test(j),'tide'+j,choices[j][0]]),['Read the label again',()=>release(2),'back'],book,now
    ],film('girl'),{score:'daywater'});
  }
  function test(j){
    if(state().ending)return coda();
    page(tides[j],choices[j][1],[
      ['Let the water come',()=>{
        if(!state().ending){
          S.update({ending:j+1});mark('end','The Upstairs Ocean · '+tides[j]);
        }
        coda(true);
      },'keep','Keep this tide in both towns'],['Try another way',divide,'again'],book,now
    ],(a,n)=>otherSide(a,n,true),{score:'daywater'});
  }
  function coda(first=false){
    const j=state().ending-1;
    const onLand=[
      'After six, one harbor full of water and one full of herons. Tomorrow, the other way around.',
      'A thin green rope runs through a hole in the wash house wall. One pull and you can hear a bell ring on the other side of the sea.',
      'The new river comes right up to the wash house door. There’s a little chalk mark there every time somebody gets out.'
    ];
    page(tides[j],[first?choices[j][2]:onLand[j],
      'Ruth hands you her new umbrella. Yellow, with a picture of a red umbrella on it. She takes the little red one home.',
      'At the last minute she comes running back.',
      '“It’s all right. You can come over even if you haven’t lost anything.”'
    ],[
      ['Under a yellow umbrella',()=>ending(0),'homeward'],['Stay by the water',()=>S.land(7),'stay'],
      !first&&['Remember the clock',()=>release(1),'recall'],
      ['Go sailing',()=>S.sail(),'sail'],book,now
    ],(a,n)=>otherSide(a,n,true),{score:'daywater',note:'Both towns will remember.'});
  }
  function ready(a,n,color=true){
    const {r,e,f,w}=a;
    A.skyline(a,n,0,113);
    F.lineOfRoofs(a,n,114);
    let x=107+A.pulse(n,21,.036),y=47+A.pulse(n+6,6,.071);
    for(let j=0;j<39;j++){
      let u=noise(j,23)%w,v=(n+noise(j,38))%115;
      r(u,v,1,j%5+2,white);
      if(v%30===2)e(u,v,4,1,mist);
    }
    F.boat(a,x,y,n,crew(),color);
  }
  function ending(i){
    const lead=crew()[0],second=crew()[1];
    const [title,lines]=[
      ['The short way home',[
        'The yellow umbrella knows a way through the back of the sky. You come down over the town in a fine warm rain.',
        name(lead)+' has been saving something all this way. In the palm of one hand is a very small brass pin.',
        name(second)+' unfastens the broken strap of a sandal and puts a foot up on the bow.'
      ]],
      ['At the wash house',[
        'Everybody’s clothes are dry. Erin is taking a sheet out of the machine.',
        ['erin','Do you want to help me for a second?'],
        'She hands you two corners and takes the other two. You walk toward each other until you meet.'
      ]],
      ['The Upstairs Ocean',[
        ['breezy','We’ve had an inch and a half overnight.'],
        ['debbie','Which way?']
      ]]
    ][i];
    page(title,lines,[
      i<2?[i?'Fold it again':'Touch down',()=>ending(i+1),'more']:['Go home',S.home,'home','Back to today'],
      i===2&&['Keep sailing',S.sail,'sail'],i===2&&S.amount()===40&&['One last delivery',rain,'forty'],
      i===2&&['What’s still out there?',()=>FarmSkyCrew.lost(0),'lost',S.amount()+' of 40 things found'],book,now
    ],i===0?(a,n)=>ready(a,n):i===1?film('dry',squad,0):film('free',squad,0),{score:'daywater'});
  }
  function rain(){
    if(S.amount()<40)return FarmSkyCrew.lost(port());
    const all=FarmSkyHands.keys;
    if(!state().delivery){
      S.update({delivery:true});mark('parcel','A package with forty return addresses.');
    }
    let position=0;
    const root=page('One last delivery',[
      'There’s a knock. The driver has left a package on the step with forty different return addresses. You need a knife to get through the tape.',
      'Inside is the sound, one after another, of forty different people coming in, calling out, putting their things down and checking to see if you’re home.',
      'At the bottom of the box there’s a little paper button marked AGAIN.'
    ],[
      ['Again',rain,'replay','Listen at the door'],['See everybody',()=>roll(0),'all'],
      state().ending&&['At the wash house',()=>ending(1),'wash'],book,now
    ],(a,n)=>{const k=all[position];F.draw(a,n,'object',[k],FarmSkyHands.at(k));},
      {score:'daywater',note:'Every lost thing is back in town.'});
    doorbell(root,i=>{position=i;});
  }
  let soundId=0;
  function doorbell(root,change){
    const token=++soundId;
    const keys=FarmSkyHands.keys;
    const card=document.createElement('p');
    card.className='sky-note';
    root.querySelector('canvas').after(card);
    let i=0;
    const play=()=>{
      if(token!==soundId||!root.isConnected||!modal.open)return;
      change(i);
      card.textContent=(i+1)+' / 40 · '+name(keys[i])+' · '+FarmSkyHands.stories[keys[i]][2];
      if(!A.motion())F.draw(FarmPlacesArt.kit(root.querySelector('canvas')),i,'object',[keys[i]],FarmSkyHands.at(keys[i]));
      FarmScore.arrival(i);
      if(++i<keys.length)setTimeout(play,i%5===0?1490:1040);
    };
    play();
  }
  function roll(j){
    const keys=FarmSkyHands.byPort(j);
    page(ports[j],'A package with forty return addresses.',[
      ...keys.map(k=>[name(k),()=>FarmSkyCrew.details(k,()=>roll(j)),'name-'+k,FarmSkyHands.stories[k][2]]),
      [j===7?'Open it again':ports[j+1],()=>j===7?rain():roll(j+1),'next'],book,now
    ],film('pier',keys,j),{score:'daywater'});
  }
  return {first,otherSide,arrive,next,guide,shore,tides,doors,sights,rain,release,girl,ready};
})();
