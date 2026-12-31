/* The spare reel. Story prompts belong to the game, not the biography
   shown on a person's phone. An undated tape never assigns anyone a DOB,
   a major, a degree or a college in the world directory. */
'use strict';
window.FarmSixGuests=(()=>{
  const voices={
    // Campus, track, two playable sounds, arrival, clue, discovery, final
    // direction, final line, question for the player, example, playback.
    'jeff-keller':['ecu','Cut','Roll','Stop',
      'Somebody left my camera running on the steps of Joyner. Four hours of people’s feet.',
      'Jake wants to cut it down. Listen to the bit where the picture goes dark.',
      'That thump is somebody setting the camera down. Then the strap hits the steps.',
      'There. That’s me asking if he needs a hand. Can we get the rest from the other mic?',
      'He said yes. I’ve got four hours of pavement because we both carried his stuff.',
      'What would you keep from a video you took by accident?','The laugh before we were ready.',
      'Jeff turns the viewfinder toward you.','“That’s the part I’d have cut. Here, you take the camera.”'],
    mandi:['unknown','Charcoal','Draw','Lift',
      'The paper’s blank. Why would I sign a blank sheet of paper?',
      'Hold it up to the light. See how hard somebody pressed on the page above it?',
      'A little charcoal and we’ve got a river. Look at the space under the bridge.',
      'Can you hear the pencil through the paper? Follow it back to the first line.',
      'It’s us on the Riverwalk. I must’ve given somebody the original.',
      'What could you draw from memory with your eyes closed?','The bend in the river.',
      'Mandi shades the paper with the side of the stick.','“I’ll keep the copy. The original’s yours.”'],
    scott:['unknown','Drive','Left','Right',
      'There’s a road on this tape. I can hear the turn signal.',
      'Count the clicks before the driver turns. We used to play this with our eyes closed.',
      'That second click is too fast. Someone in the back is doing it with their mouth.',
      'I’d forgotten that. The driver starts laughing and misses the turn. Do it again.',
      'We went around the block three times just to get him to do it again.',
      'Which turn means you’re almost home?','The one by the leaning mailbox.',
      'Scott lets the blinker run.','“There it is. Say when.”'],
    sheila:['river','Roll call','Here','Wait',
      'You can tell it’s a school hallway. Listen to the little shoes.',
      'Somebody’s calling the roll. They’ve gone right past one name.',
      'He was late. You can hear him running all the way down the hall.',
      'Leave a space after the last name. Give him time to get here.',
      'There. Out of breath, but he made it.',
      'Who used to wait for you?','The bus driver with the yellow scarf.',
      'Sheila keeps one finger on the last name.','“I know. I saved you a seat.”'],
    helen:['unknown','Gate','Lift','Push',
      'Somebody’s tied the wrong piece of string to the gate. Give me the recorder.',
      'Hear that squeak? Take the weight off the hinge before you push.',
      'Well, that’s better. Now you can hear the dogs on the other side.',
      'I can tell you who’s out there by the sound of their feet. Let’s check.',
      'You can leave the gate open now. They all came in with you.',
      'What was the first sound you heard when you got to a familiar house?','Claws on the porch boards.',
      'Helen holds the latch just above the catch.','“Go on. They know you.”'],
    jim:['unknown','Still','Drop','Wait',
      'See that dot in the water? I thought it was a bit of dust. Then it turned left.',
      'The microscope’s fine. What I need is a clock. Put a tick on the tape every time it moves.',
      'We stopped the tape for lunch. It’s still in exactly the same place.',
      'Try the other reel. Look at the scratch on the slide. The whole slide has moved.',
      'Ha! We spent all afternoon measuring the person leaning on the table.',
      'What tiny thing made you curious enough to take a closer look?','A speck that turned left.',
      'Jim slides the eyepiece toward you.','“Good. Now tell me what would change your mind.”'],
    eileen:['sonoma','Ink','Dot','Line',
      'I had my back to the room, taking notes on the wall. Everybody went quiet at once.',
      'Put the marker and the voices on separate channels. Where did I stop drawing?',
      'The line runs right off the edge. I’d filled the last sheet of paper.',
      'Listen past the silence. Somebody started tearing pages out of a notebook.',
      'By the end there were thirty people at the wall drawing with me.',
      'What would you draw to explain something without words?','Two chairs pulled close.',
      'Eileen tapes a fresh sheet over the seam.','“Keep going. We’ve got a whole wall.”'],
    'janelle-keller':['unknown','Paws','Black','White',
      'I shut the piano lid. How is somebody still playing?',
      'The high notes are louder. Try putting them in the order you’d hear them walking across the keys.',
      'Four at a time. And there’s a little jingle just before the low C.',
      'Play it slower. I want to hear what happens when the tune gets to the end of the piano.',
      'A thud, then the exact same tune backwards. The cat turned around.',
      'Which sound would give away an animal you know?','A collar against the water bowl.',
      'Janelle puts the music on the stand.','“Go ahead. Apparently we have an accompanist.”'],
    samia:['unknown','Window','Near','Far',
      'Funny. I can hear the same bell twice. Once in the room and once out the window.',
      'Turn off the room mic. Listen to how long the outside one takes to ring.',
      'That delay gets shorter every time. One of us is moving.',
      'Turn the room mic back up. I want to hear what’s making that ticking noise.',
      'Suitcase wheels. I was recording the walk home.',
      'What can you hear from an open window?','The far side of Main Street.',
      'Samia opens the window a little farther.','“There. That’s how I know where I am.”'],
    'cynthia-clegg':['miami','Margin','Keep','Cut',
      'Somebody cut the last word off every sentence. I’ve got the pieces in an envelope.',
      'The words fit in any order. Listen for the breaths between them instead.',
      'There are two people reading. One of them keeps getting a line ahead.',
      'Try the version with all the mistakes left in. Especially that long pause.',
      'Right there. She waited until the other one caught up so they could read the last line together.',
      'What word would you put back into an old letter?','Again.',
      'Cynthia looks at the word in the margin.','“That changes the whole ending. Keep it.”'],
    abbey:['gw','Balance','Land','Breathe',
      'The floor routine’s on this tape. I know the music. I don’t know who’s counting.',
      'Try taking out the music for a second. Can you hear the count under my feet?',
      'It’s a little kid in the stands. She knows every step.',
      'She loses count on the landing. Give her one more beat to find me.',
      'There we go. We stuck it.',
      'What did someone teach you to do one step at a time?','How to land quietly.',
      'Abbey holds her arms out until the room is still.','“Ready? I’ll count you in.”'],
    chris:['unknown','Ridge','Step','Rest',
      'I left a recorder in the top pocket of my pack. The whole climb’s on here.',
      'The buckle hits the frame every other step. Use that to get us back to the ridge.',
      'I thought I was hiking alone. Those other steps stop whenever I stop.',
      'Listen to the bit after I take off the pack. The wind dies down for a second.',
      'That’s my sister laughing. She got to the top first.',
      'What would you carry all the way up a hill?','A second sandwich.',
      'Chris unclips the pack and looks down the trail.','“We’ve got time. Let’s wait for the others.”'],
    mullis:['river','Tilt','Coin','Start',
      'A token fell out of the pay phone. I know exactly which machine takes these.',
      'That high note means the cabinet’s got power. Try the coin switch.',
      'Two credits. I only put in one.',
      'I can hear the other button click. Bring up the sound on the second player’s side.',
      'Somebody’s been standing there with their finger on Start this whole time.',
      'What game did you learn by watching someone else?','The one beside the change machine.',
      'Jason sets a token on the glass.','“That means you’ve got next.”'],
    sarah:['unknown','Room tone','Voice','Air',
      'I recorded a whole empty room. It was the best take we got.',
      'Play just the air between the notes. Hear the room singing along?',
      'When the door opens, the pitch drops. That’s where the second voice comes in.',
      'Leave the door open this time. I want to see how far the sound goes.',
      'Somebody down the hall has been singing the harmony.',
      'Where do you like the sound of your own voice?','The tiled passage under the street.',
      'Sarah steps back from the microphone.','“Now you can hear the whole place.”'],
    beth:['unknown','Porch','Tap','Call',
      'I was trying to record the rain on the roof. Something keeps answering.',
      'It always comes from the right side of the house. Split the two tracks.',
      'Little taps. A hen’s pecking at the kitchen window.',
      'Let me call her. She knows what it means when I tap twice.',
      'I did say one hen. I see we’ve brought the entire family.',
      'What would bring everybody into your kitchen?','The old mixing bowl.',
      'Beth taps the glass.','“Better get a bigger bowl.”'],
    jerry:['unknown','Grain','Knock','Saw',
      'There’s one board on the porch that sounds different from all the others.',
      'Knock along the grain. I want to hear the space underneath.',
      'Hollow. Somebody slid a little tin box under there.',
      'I’ve got the lid loose. Catch the tune before the spring winds down.',
      'A music box. I’ll put that board back the way it was.',
      'What would you hide under a floorboard?','A note for the next kid.',
      'Jerry sets the last nail.','“You’ll know where to find it.”'],
    stephen:['unknown','Duet','One','Two',
      'The tape starts with a count of four. Then nothing.',
      'Try counting with it. The blank stretch is exactly four beats too.',
      'Someone left half the song for us to fill in.',
      'Take the first four. I’ll come in when you leave off.',
      'Funny how easy it is once you know who’s listening.',
      'Who would know when to come in?','My favorite dance partner.',
      'Stephen counts you in under his breath.','“Your turn.”'],
    rob:['unknown','Outtake','Cue','Cut',
      'Somebody taped over the whole show. We’ve got eight seconds of chairs scraping.',
      'Let it run a second. There’s a voice behind the chairs.',
      'It’s Samia. I’d know that laugh in a room full of people.',
      'Leave the chairs in. Otherwise you’ll never hear what she’s laughing at.',
      'There I go. Sat right down where mine used to be.',
      'Whose laugh would you recognize anywhere?','The one that sets me off too.',
      'Rob backs up the tape eight seconds.','“There. Hear it?”'],
    pearson:['boone','Period','Tick','Tock',
      'We’ve got two Jasons and one stopwatch. Wilkes, you swing the weight.',
      'Meet me in Walker. My stopwatch only reads whole seconds. How do we time one swing?',
      'Don’t time one. Time ten. Now we need a recording of the pendulum.',
      'Play those clicks under the ducks. There’s one who comes in right on the beat.',
      'I did the math twice. I think that duck knows more physics than I do.',
      'What did you figure out with a friend?','How to measure a swing with a lousy clock.',
      'Pearson turns the tape over. Somebody has drawn a duck on the label.','“He gets a writing credit.”'],
    katharine:['unknown','Hold','Ring','Click',
      'The phone in the hall is ringing. Every time I pick it up, the music stops.',
      'It’s coming through the receiver. Put the microphone right up against it.',
      'Hear that? Somebody on the other end is humming along to the hold music.',
      'I’ll hum the high part. Leave the line open for them.',
      'We got to the end of the song and neither of us wanted to hang up.',
      'Who could you sit in silence with?','Someone who lets me finish a thought.',
      'Katharine listens to the last few seconds.','“You can hear us both smiling.”']
  };
  const ids=Object.keys(voices),names={},prompts={},roles={},pairs={},moves={},special={};
  // The source order assigns moves and arrangements. Only reorder menus.
  const jasons=['mullis','pearson'];
  const displayOrder=list=>[...list.filter(id=>!jasons.includes(id)),...jasons.filter(id=>list.includes(id))];
  const styles={
    'jeff-keller':[1,3,'#412228','#3d4658',0,1],mandi:[0,8,'#e3c17e','#4287aa'],
    scott:[1,16,'#895945','#ba3e43'],sheila:[0,9,'#e8c27a','#f0eddd'],
    helen:[0,11,'#795245','#836398',10],jim:[1,3,'#84674a','#344c67',1],
    eileen:[0,7,'#dbb477','#c6cbd2',9],'janelle-keller':[0,9,'#d2ad70','#4774a2'],
    samia:[0,5,'#903c29','#edd6b8',1],'cynthia-clegg':[0,9,'#853619','#473848'],
    abbey:[0,8,'#aa7145','#5e6349',0],chris:[1,2,'#e4c67e','#637361',1],
    mullis:[1,28,'#392929','#713556',0,15],sarah:[0,19,'#dbad73','#282536'],
    beth:[0,10,'#7e4b30','#c96c33'],jerry:[1,1,'#5f483b','#416358',0,3],stephen:[1,3,'#503931','#483657'],
    rob:[1,3,'#a46b49','#2c3d61',1,3],pearson:[1,3,'#49302c','#292530',1],
    katharine:[0,19,'#bd9368','#e7dfd0']
  };
  const labels=['Jump Cut','Arts','Detour','Recess','Home Call','Focus','Outline','Four Paws',
    'Homeward','Revision','Stick It','Switchback','Free Play','Overtone','Gather','Dovetail','Count In','Rewind','Pendulum','Hold Music'];
  const effects=['jing','mandi','brian','mark','mark','kite','susie','brian','mark','jing','kite','brian','brian','susie','mark','kite','jing','mandi','kite','mark'];
  const tips={jing:'Hit + delay',mandi:'Hit + shield',brian:'All + shield',mark:'Heal all',kite:'Heavy hit',susie:'Delay all'};
  for(const [i,id] of ids.entries()){
    const p=FarmPeople.profile(id),v=voices[id];
    names[id]=jasons.includes(id)?p.first+' '+p.family:id==='cynthia-clegg'?p.first:p.called||p.first;
    prompts[id]=[names[id],v[9]];
    moves[id]=effects[i];special[id]=tips[moves[id]];
    roles[id]=[names[id],70+i%5*2,16+i%3,88+i%6*3,['#eebd75','#9acbff','#8eeac9','#efb8ed'][i%4],labels[i]];
    pairs[id]=[v[1]+' duet',moves[id]==='mark'?'Heal all + revive':moves[id]==='susie'?'Hit everyone':special[id]];
  }
  function look(id,modern=false){
    if(!Object.hasOwn(styles,id))return;
    const [male,hair,hairColor,shirtColor,glasses=0,facial=0]=styles[id];
    const sex=male?'Male':'Female',p=FarmPeople.profile(id);
    const age=modern?(FarmPeople.age(id,p.died||20261230)??(id==='mandi'?38:36)):19;
    const later=modern?({
      scott:{hairColor:'#c9cbcd',facial:7,hat:2,hatColor:'#243251'},
      sheila:{hat:2,hatColor:'#faf5ea'},jim:{hair:16,hairColor:'#e8e7dc'},
      helen:{hairColor:'#dedad3'},abbey:{shirtColor:'#f6f6fc'},
      mandi:{detail:2,faceShape:5,smoothSkin:true,eyes:'#52856e',eyeShape:9,brows:6,noseShape:1,expression:1},'jeff-keller':{hat:2,hatColor:'#473651'}
    })[id]:null;
    return {sex,age,appearance:{...AvatarMaker.preset(male?2:5,sex),hat:0,skin:'#f2c3a5',eyes:'#59757c',
      shirt:male?1:11,pantsColor:'#434961',hair,hairColor,shirtColor,glasses,facial,...later,
      ...(id==='mullis'?FarmHometown.mullis:null),visualAge:age}};
  }
  function add(campuses,routes,food,moments,examples){
    const extra=[
      ['ecu','Greenville','East Carolina University','Todd Dining Hall','On College Hill.',['Todd','Joyner Library','Wright Auditorium','The Mall','Wright Circle']],
      ['gw','Washington','George Washington University','Dining hall','On the west path.',['Dining hall','Studio','Hall','West radio','East radio']],
      ['sonoma','Sonoma','Sonoma State University','Dining hall','Follow the west path.',['Dining hall','Studio','Workshop','West radio','East radio']],
      ['miami','Miami','University of Miami','Dining hall','Take the west path.',['Dining hall','Newsroom','Press','West radio','East radio']]
    ];
    for(const [key,city,school,counter,location,stops] of extra)
      campuses[key]={...campuses.unknown,city,school,food:counter,location,stops,cue:key==='ecu'?'oak':'bridge'};
    for(const [i,id] of ids.entries()){
      const [campus,track,a,b,arrival,ask,found,answer,reply,,example,setting,after]=voices[id],name=names[id];
      const school=campuses[campus],study=FarmPeople.profile(id).study;
      const words=s=>name+'   ·   '+s;
      const bars=['112212','121221','212112','111212','221122','211212','121112','112122'];
      const terms=[food(campus)];
      const short=campus==='river';
      if(!short){
        terms.push({campus,ask:words(ask),orders:[[2,'mix',i%14+1],[4,'sample',a,b,bars[i%8]]],reply:words(found)});
        terms.push({campus,ask:'Elwood   ·   The phone only plays one channel. The other reel is at '+school.stops[2]+'.',
          orders:[[3,'guard',[14,19,23,20][i%4]],[5,'mix',(i+6)%14+1]],
          reply:'Jake   ·   We’ve got both channels now. How do you want them to fit together?'});
      }
      terms.push({campus,ask:short?[ask,found,answer].map(words).join('\n'):words(answer),
        orders:[...(short?[[2,'guard',20]]:[]),[short?3:(i%2?3:2),'mix',(i+2)%14+1],[i%2?4:5,'sample',a,b,bars[(5*i+1)%8]]],
        reply:words(reply)});
      routes[id]={name,start:study?.start||(id==='abbey'?2003:null),
        major:study?.major||'Take '+(i+1)+' · '+track,track,arrival,terms,story:true};
      moments[id]=[2,school.stops[1],setting,after];examples[id]=example;
    }
  }
  return {ids,displayOrder,names,prompts,roles,pairs,special,moves,add,look};
})();

