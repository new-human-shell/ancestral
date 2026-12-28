/* A minute at each door. People may take the lift as far as the next
   landing. The names, rooms and encounters here belong to the game. */
'use strict';
window.FarmLiftPassengers=(()=>{
  const {get}=FarmPage;
  const D=()=>FarmLiftLandings;
  const looks={
    nita:['Nita',71,'Female',8,'#317678'],mark:['Mark',69,'Male','mark','#46887d'],
    mei:['Mei',FarmAge.mei+2,'Female','mei'],ramya:['Ramya',57,'Female','ramya'],
    jing:['Jing Lin',22,'Female',5],mika:['Mika',24,'Female',9,'#a45548'],
    breezy:['Breezy',FarmAge.breezy+5,'Female',6],mavis:['Mavis',51,'Female',12,'#c78141'],
    nellie:['Nellie',9,'Female',8,'#b66b42'],older:['Nellie',21,'Female',8,'#417e6e'],
    moss:['Moss',9,'Male',5,'#637c84'],debbie:['Debbie',FarmAge.debbie+5,'Female',4],
    danielle:['Danielle',57,'Female',9],susie:['Susie',67,'Female','susie-older','#b34c56'],
    gage:['Gage',42,'Male','gage'],campbell:['Campbell',41,'Male','campbell'],
    fifteen:['Luna',15,'Female','luna'],luna:['Luna',28,'Female','luna'],
    five:['Luna',5,'Female','luna'],eight:['Luna',8,'Female','luna'],small:['Luna',3,'Female','luna'],
    driver:['Orla',48,'Female',7,'#597466'],worker:['A mover',34,'Male',2,'#ba5944']
  };
  function actor(k){
    const [name,baseline,sex,preset,shirtColor]=looks[k];
    const stop=k==='breezy'||k==='debbie'?FarmRow.person(k,8):null;
    const age=stop?.age??baseline;
    let a=typeof preset==='string'?AvatarMaker.namedPreset(preset,sex):AvatarMaker.preset(preset,sex,age>=60?4:3);
    if(stop)a=stop.appearance;
    if(k==='jing')a={...FarmJing.person().appearance,hair:8,hairColor:'#251d31'};
    if(k==='danielle')a={...FarmNoon.actor('danielle').appearance,hairColor:'#806865'};
    if(k==='ramya')a={...a,hairColor:'#655a60'};
    if(k==='fifteen')a={...a,hair:20,shirt:1,shirtColor:'#605d94',detail:2};
    if(k==='luna')a={...a,hair:9,shirt:3,shirtColor:'#306b69',detail:2};
    if(k==='five')a={...a,hair:22,shirt:5,shirtColor:'#eda05c',detail:3};
    if(k==='eight')a={...a,hair:10,shirt:2,shirtColor:'#bd5869',detail:3};
    return {name,age,sex,id:'lift:'+k,liftPort:k,appearance:{...a,...(shirtColor?{shirtColor}:{}),visualAge:age}};
  }
  // First sight, a minute to spend, two actions, an ordinary detail
  // in the lift, and one thing that can make the trip all the way.
  const minutes=[
    ['The back step',
      'Nita has a screwdriver in her pocket with a bright green handle. She’s standing on the back step of the truck to see how big a piano is.',
      '“Have they told you how long you’re allowed to have the truck? They told me till noon. Then they put it in writing and I had it till Tuesday.”',
      ['Read the small print together','Tuesday. Nita takes out the screwdriver. “In that case, do you mind? This step has been loose for three years.”','The step that didn’t give'],
      ['Let her try the lowest note','The step rattles. She puts a shoe on it. “Again.” This time you get a very good note.','A shoe on the step'],
      'Nita hasn’t taken her foot off the truck yet. “It’s my day off. Take your time bringing the key back. I’ve got a few buttons to sort.”',
      'Under the low A, a little rubber pad cut to exactly the right size.'],
    ['A place to begin',
      'Mark has a piece of music open at a page with no notes on it. There’s a square penciled in at the top.',
      '“It’s a picture of a chair. Somebody has to go get a chair before this starts. I’d like to include the length of time it takes them to do that.”',
      ['Fetch a chair','“About eight bars. Very good. When I went, I got talking to somebody out there.”','Eight bars for a chair'],
      ['Pull the bench up instead','“I hadn’t counted on you being able to do it that quickly.” He makes a very short line across the page.','A short line of pencil'],
      'Mark leans on the end of the piano. “You can hear it through your elbow. Here. It’s quite a bit louder than it is in the room.”',
      'Before the first line of music there’s a very small empty square.'],
    ['A pocket in the blanket',
      'Mei has made a soft cover for a piano with a little pocket halfway down the back. Luna comes in and puts a crayon in it without breaking stride.',
      '“That was going to be for the key.” Mei feels the bottom of the pocket. “There’s already quite a lot of stuff in here.”',
      ['Turn it inside out','A crayon, a washer, two buttons and one very small pink sock. “Oh my god. I’ve been saving the other one.”','The pair of socks'],
      ['Sew a second one','You hold the cloth flat while Mei goes round three sides. Luna waits patiently until she’s clipped the last thread and puts her other crayon in it.','A pocket on a pocket'],
      'Mei puts two fingers up against the gate where the cloth catches. Her nails are exactly the same red as the thread.',
      'The pocket from the moving blanket, sewn to the underside of the bench.'],
    ['The other desk',
      'Ramya is looking under the second desk. “Everything we own is on wheels except this table. I keep trying to remember who wanted a really heavy table.”',
      'She holds out a thumb drive the size of a fingernail. “Also whether this belongs to either of us.”',
      ['Read the label on the back','The label says THE OTHER COMPUTER. “We were very confident about how many computers there would be.”','The other computer'],
      ['Lean on the table','It doesn’t move. “Oh. It was me.” She leans on it too. “I stand right here while I’m waiting for things to finish.”','The weight of a desk'],
      'The lift stops for a moment between floors. Ramya closes her eyes. “This is the longest I’ve stood still with you in ages.”',
      'A little square of desk felt between the piano and the wall.'],
    ['Somebody leaving',
      'Jing Lin sits on the steps outside a classroom. It’s raining hard enough to come in under the roof. Her little bell goes once as she moves her bag.',
      '“I’m going to see how long it takes to say goodbye to a room. I think you have to start when you begin to put your things away.”',
      ['Put your pencil away','She starts a watch. When you take the pencil back out again she goes on timing you.','A pencil out again'],
      ['Ask if it counts from outside','Jing moves over so you can sit down. “I was hoping you’d ask.”','An unclaimed minute'],
      'Jing puts her bag on the floor between her shoes and listens to the rain coming off the wheels. Before the gate opens she takes the watch out and stops it.',
      'The pencil on top of the piano rolls to the edge and rests there.'],
    ['A dry bit of mitten',
      'Mika is working her way along a row of windows with one mitten. At every third pane she clears a little hole in the frost at the height of a small child.',
      '“There’s a bus that comes up the hill on the other side of the road. A boy on it goes by here every morning looking in.”',
      ['Clear the next one','“You see how much further down you have to go?” You end up on your knees. There’s a very good view of the wheels of a bus.','Wheels at eye level'],
      ['Watch from the hall','The bus passes. Six pairs of hands held up in six windows. Mika waves at each one in turn.','Six bus windows'],
      'Mika blows on her fingers. “Six little portraits in ice, and I forgot to get one of the driver. I ought to ask what time they come back.”',
      'The lower half of the kitchen window is beautifully clean.'],
    ['On the air',
      'Breezy is reading out the names of the stops on a tram line with her finger on a switch. In the headphones, you can hear what she’s doing with her other hand.',
      '“I try to leave enough room between them for a person to tell somebody they’re getting off.”',
      ['Try getting by with a bag','“Excuse me.” “You’re fine.” She starts the next name right in the middle of your thank you. “Oh, I need another second.”','Another second for thank you'],
      ['Give her both headphones','Breezy closes her eyes while the names go by. “There.” She opens them. “That’s where I’d ring it.”','A bell just in time'],
      'Breezy tries the stops in reverse order for the return trip. You get all the way to the bottom before she notices she’s tapping each one on your wrist.',
      'In the space between the first two notes there’s room for a little conversation.'],
    ['The end of the route',
      'Mavis comes up the aisle with a very old grocery sack. She’s collecting things passengers tucked between the seats. “Sometimes it’s just where you put something when you’re holding a sleeping child.”',
      'At the very back, somebody’s stuck the top half of a page from a calendar to the window.',
      ['Try the seat','The sun would be right in your eyes. You leave the calendar up. Mavis straightens it a little.','A month on the window'],
      ['Go round the outside','It’s a picture of the bus from exactly where you’re standing. Mavis has to come out and see for herself.','A picture of this bus'],
      'Mavis catches a coin rattling in the gate. “That’s my whole first job right there.” Her old map still has a little circle round a good place to eat lunch.',
      'A piece of last year’s calendar shades the little glass of water.']
  ];

  minutes.push(
    ['The person on the pier',
      'Nellie is tying a blue ribbon around all the piles on the wharf. The nearest one comes undone in the first breath of wind.',
      '“Which do you think you could see first from a ship? Me waving or the blue thing?”',
      ['Go to the end of the pier','The ribbon, easily. “Good.” She takes it off the post and ties it round her wrist.','A ribbon on her wrist'],
      ['Climb the little stairs','The whole harbor fits inside a single pane of glass. A blue dot is running all the way round it as fast as she can.','A blue dot on the map'],
      'Nellie is on a coil of rope reciting the sevens to the harbor master. “Can you lower a bucket on the way back? I want to see how many sevens deep it is.”',
      'A short piece of blue ribbon marks the page.'],
    ['The first crossing',
      'Nellie is a grown woman now. She’s teaching a boy called Moss to bring a ship in. He’s very good at it. He’s brought it in five times.',
      '“Would you tell him how far back you could see me? He keeps wanting to let go of the wheel to wave.”',
      ['Tie a ribbon to the wheel','Moss turns it half a turn each way. Out in the channel a little sailboat changes course twice.','A wave at the helm'],
      ['Stand next to him','You wave every time he tells you to. Soon the people on the pier are waving back with both hands.','Somebody to wave'],
      'Nellie keeps a hand up by the opening while you rise, keeping track of the waterline in the well.',
      'A square of blue cloth on the chair by the window.'],
    ['A whole sky of sheets',
      'Debbie is taking things off a clothesline in a rising sea. A dish towel the color of a lemon is wrapped twice around the end of her umbrella.',
      '“If you’re going upstairs, can I give you something? I just got all this dry.”',
      ['Take a stack of towels','She passes you the whole stack through the bars, one towel at a time. It’s still warm in the middle.','The warmest one'],
      ['Make room on top','One by one she lays the folded things on top of the piano. You’ve been looking at the back of it for hours and now it looks like a piano in a house.','Towels on the piano'],
      'Debbie puts the back of one hand under the ceiling. “Do you feel that? Something just went over us.”',
      'A folded towel under a vase on the piano.'],
    ['The last minute',
      'Danielle has a big clock face propped up against the wall. On the back somebody has written FRONT in black marker.',
      '“When they take the clock down for repairs everybody in the arcade asks me for the time. I’ve been giving them the time it is where they’re trying to go.”',
      ['Ask for the time upstairs','She turns the face a few degrees to the left. “It’s five to. You’ll just catch her.”','Five to upstairs'],
      ['Ask for the time here','She checks a tiny watch under her sleeve. “Oh. I was wondering when I’d get to use this.”','The little clock'],
      'Danielle asks everybody in the lift to put their hands over the dial. No one remembers to take them away until the bell goes.',
      'The minute hand on a little paper clock points at the window.'],
    ['Before the show',
      'Susie is getting people to come in through the side gate so nobody has to walk in front of the projector. Nobody has arrived yet. She gets you to try it.',
      '“Now how would you do it if you were carrying two plates?”',
      ['Ask her to hold the gate','“I could do that.” She sits down on the low wall with one toe against it. “I think I might do that.”','A shoe against a gate'],
      ['Walk through the picture','Susie watches you go by. “Well, now I know what it’ll look like.” She gets up and makes the same trip herself.','A woman in the picture'],
      'All the way up Susie’s been holding two imaginary plates, trying to figure it out. She catches you looking and hands you one.',
      'A little plate for the two keys and the screws off the lid.'],
    ['Coming back for it',
      'Gage has got the rear end of a bicycle up in the air. Campbell’s been turning the pedals by hand. “It only does it when you’re coming home,” says Gage.',
      '“There’s a man who’s been bringing his bike in for years. He says he likes it that way. He just wants to know what it is.”',
      ['Try it with the lamp on','The little generator sings under your hand. Campbell stops the wheel with his sleeve. “Well, I’m not going to spoil that for him.”','A little generator'],
      ['Put the empty basket back','There’s a second sound from the latch. Gage runs round to the other side of the bike to hear them together.','Two sounds in the latch'],
      'Gage says, “I never have the same conversation on a ride back.” He looks at the other gate. “Are you going back this way?”',
      'A little wire basket for the music that won’t fit on the stand.'],
    ['The end of rehearsal',
      'Luna, fifteen, is working on the last four notes of a song in the empty gym. You get there right in the middle. She lifts both hands off the keys.',
      '“I wanted to do it once with nobody here.”',
      ['Step into the hall','The door has a little window in it. You stand on the side with the hinges. In a minute she comes out. “I thought you might actually go.”','The hinge side of the door'],
      ['Go put the chairs away','You carry them over to the rack in pairs. She plays it six times while you’re doing that. The fifth time she’s singing too.','Six times through'],
      'Luna walks you to the gate. “I know you heard it,” she says. “I just didn’t want to see you hearing it.”',
      'Six small bars in pencil at the bottom of a piece of music.'],
    ['Outside number three',
      'Luna, twenty-eight, opens the front door and walks around it to see how much of the landing is left.',
      '“I just found out the door comes off. Somebody went to a lot of trouble to make sure I could move in here. I’d like to know who it was.”',
      ['Look at the hinges','There are two sets of screw holes in the frame. The door used to open the other way. There’s a little blue line on that side too.','The second set of holes'],
      ['Look at the other doors','Somebody at the far end of the hall has put a little arrow on the floor pointing at the right end of a piano.','An arrow pointing in'],
      'Luna lets you get your end of the piano inside before she says, “Take a good look at the bit of floor under my end. I forgot we’d never see it again.”',
      'A little arrow in pencil on the bottom of the door.']
  );

  // When both doors are held open, a tiny service space remains
  // between them. It belongs to the overlap, not to either date.
  const inBetween=[
    ['The returns counter',
      'Mark has been trying to return a chair. Nita’s busily writing him out a receipt. There’s a little line of people behind him, every one of them holding a chair.',
      '“They’re from a concert we put on in the parking lot. We let everybody hold on to them till the next one.”',
      ['Sit in line','As soon as Mark does it everybody else does it too. Nita sets the pen down and walks out from behind the counter to face them.'],
      ['Take one to the piano','Mark sits down. “Bear with me. The first part of this I have to do standing up.”']],
    ['The little print run',
      'Mei puts a scrap of fabric inside a book. Ramya feeds the book through the press. On the other side she opens it to a perfect white copy of the weave.',
      '“We’ve been trying to do a whole book this way. We’re up to the things in Luna’s pockets.”',
      ['Try a piece of thread','When the book comes out, the thread runs right across the gutter and on into the next day.'],
      ['Try a blank page','You can see the way the last person who read it pushed a thumb into the paper to turn it.']],
    ['The clock in the lab',
      'Jing is timing a drop of water on the inside of a window. Mika has spent most of the morning freezing the other end of its route.',
      '“I told her when I started,” says Jing. “I’d like her to tell me when I’m done.”',
      ['Wait with Jing','The drop reaches the cold patch. In another room, a bell goes. Both women start writing at once.'],
      ['Wait with Mika','“We’ve got people going up and down these stairs every day.” Mika stands back. “I wonder how many of them know it’s the same staircase.”']],
    ['The station clock',
      'Breezy and Mavis have been playing a game with the timetable. You put a penny down anywhere, then you have to say what you’d be doing at that minute.',
      'Only real things count. Making the bed. Finding a stamp. Holding the gate for someone.',
      ['Put it on the first bus','Breezy’s trying to remember whether that was before she’d got the button done up on the sleeve of her coat.'],
      ['Put it on the last bus','“Still here,” says Mavis. “But I’d have turned the seat round to face you.”']],
    ['Under the folding table',
      'There’s a patch of dry sand under the table. Nellie has left herself a note in it in letters about a foot high.',
      'The woman who comes along to read it takes her shoes off.',
      ['Leave the letters alone','She stands beside them with her feet in the prints where a child stood to see how they came out.'],
      ['Draw the ship','“Oh, that’s right. I didn’t know how to do the other side of the sail.” She gets down beside you.']],
    ['The flying clock',
      'Danielle has had a look inside the clock. Debbie has had a look under the sea. There’s a little brass wheel loose in each place.',
      'They’ve each been carrying the other one’s part around in a pocket.',
      ['Take the heavier one across','“Of course.” Danielle looks at the clock. “It must have been going a little bit fast for years.”'],
      ['Take the lighter one across','Debbie lets the wheel go and it rolls straight up the side of the sky. “That’s how high it is,” she says.']],
    ['The shadow of a bicycle',
      'Susie needs a wheel that will keep on going for about a minute after Gage gets off the bike. Gage needs to see the film before he’ll tell her what to use.',
      'She puts it on. It’s one minute of him arriving on his bicycle.',
      ['Start the picture again','Gage stands beside the screen and reaches out to catch the handlebars.'],
      ['Ask him how he’d do it','“I’d come round again.” He goes out the side gate with the bike. When he gets back it’s still going.']],
    ['The other end of the bench',
      'There’s a piano bench at each end of the room. A person of fifteen could spend quite a lot of time sitting on one of them before she found out what the other one was for.',
      'One is just long enough to seat two people. The other is full of blankets.',
      ['Sit on the short one','There’s room for somebody else, if both of you agree that there is.'],
      ['Get the blankets out','They’re folded up in order of size. The last one is hardly big enough for a doll.']]
  ];

  const any=v=>v&&typeof v==='object'&&Object.keys(v).length;
  // A hook holds a copy in this room. No work, invented name, letter or
  // other object is moved out of the original game. Old saves can borrow
  // an ordinary moving pad at every landing. No outside story is required.
  const props=[
    [
      ['record',s=>s.pattern,'The blank label','Eight little marks in Mark’s handwriting. You can hear the piano bench in the gaps.'],
      ['halfway',s=>s.n,'A pink receipt','There’s a tiny extra bit on the end of the tape. You can lift it with one finger.'],
      ['seventhTable',s=>s.active||any(s.album),'A chipped cup','There’s a circle the same size as the cup on the lid of the piano.'],
      ['markEvenings',any,'A spare coffee sleeve','Two names written upside down to each other. The sleeve fits over the handle of the crank.']
    ],[
      ['spool',s=>s.rig||s.bug||s.sent,'A little disk','A paper bird made a complete circuit of the table and stopped exactly here.'],
      ['desk',s=>s.freeMorning||any(s.projects),'A blunt pencil','The listing for this piano is circled on a folded sheet of jobs.'],
      ['loomRoom',s=>any(s.orders)||s.job,'A woven offcut','Mei has finished all four edges of the scrap. The pattern goes on over your thumb.'],
      ['bookbindery',s=>any(s.books)||s.draft,'Book thread','The same stitch that held the cover on makes a good place for your hand.']
    ],[
      ['campus',s=>s.layers||s.taught,'Three sheets of paper','Three different weeks of the same class. The sheets make a very good feeler for the gap under the gate.'],
      ['campus',s=>s.stars||s.bent||s.heavy,'A lens in a cloth','Through the blue glass a drop of water gets big enough to see the other side of the room in it.'],
      ['quietForest',s=>s.met||any(s.answers),'A pear bookmark','There’s a hole through it where the stem should go. A green thread passes through to another page.'],
      ['timeRead',any,'An envelope','Nothing written on this side of it. A little impression where someone shut the flap.']
    ],[
      ['stationRow',s=>s.breezy?.piece||any(s.night),'A bus transfer','One end points to the station. One is still good for the trip back.'],
      ['greenLine',s=>Object.values(s).some(v=>v?.piece),'A tram punch','A tiny triangular hole in the middle throws a perfect spot of light on the floor.'],
      ['christmas',any,'A glass star','Somebody’s coiled a string of Christmas lights inside a hat box. One is still going.'],
      ['everyThursday',s=>s.meal||any(s.marks),'A place card','One corner folded over so you can tell that somebody is coming back for their seat.']
    ],[
      ['reach',s=>any(s.homes),'A model pier','Small enough to fit in your hand. Someone had to go all the way out on it.'],
      ['lowerRiver',s=>s.trace,'A clay tablet','A boat mark pressed into the clay is just big enough for the nail of your little finger.'],
      ['signalHill',s=>s.letter?.sent,'The far lamp','It takes a while after you turn it on for the light to get all the way down to the water.'],
      ['books',s=>any(s.fold?.paths?.post),'The cork from a bottle','A line around it marks where the blue ink ended and the sea began.']
    ],[
      ['upstairsOcean',s=>any(s.ports)||any(s.visits)||s.ocean?.path,'A red umbrella rib','If you hold it up to the light, a line of little drops goes marching up the ceiling.'],
      ['westArcade',s=>s.walk,'Half a clock face','On the back are the first few minutes after noon.'],
      ['dawnwatch',s=>s.prints?.comma||s.reunion,'The white notch','On this side the mark is hardly big enough to see. On the other there’s a whole morning.'],
      ['nocturne',any,'A strip of wallpaper','Someone has written the height of a window sill in the margin.']
    ],[
      ['sideStreet',s=>any(s.shows)||s.seed,'A folding chair','Still a bit of lawn on the back leg. The chair folds flat against the side of the lift.'],
      ['lightRide',s=>s.progress||s.bell||s.runs,'A bicycle lamp','A line of little lights runs across the handrail as you go by.'],
      ['briar',s=>any(s.plates),'A clean glass plate','Just for a second the reflection of a bicycle on the screen looks like a gate in an old pasture.'],
      ['familySwap',s=>s.started,'A little basket','A place for loose parts. It’s worn smooth on both sides of the handle.']
    ],[
      ['homeSong',s=>s.air&&s.shared,'An eight-note part','Somebody has been copying out the kitchen song in the margin of a delivery docket.'],
      ['fourLights',s=>s.sent||any(s.faces),'A window ticket','It’s much shorter than the window it shows. The bottom half has been folded underneath.'],
      ['papertrain',s=>s.current||s.ran,'A card engine','There’s a slot underneath, just the right size for a key.'],
      ['familySupper',s=>s.count||s.pack||s.hatch,'A blue saucer','A little mark on the underside tells you which way round it goes.']
    ]
  ];
  const spare=[
    ['A square of felt','Orla cuts a notch for the end of the crank. “It’ll stay there the whole way if you let it.”'],
    ['A cotton strap','The strap comes off a crate that used to carry little glass bottles.'],
    ['A dry pencil','“I keep one under the window,” Mika says. “You can write with a cold one.”'],
    ['A ticket stub','The floor number’s on the back. Keep it for the ride down.'],
    ['A short line','There’s a piece of blue wool on each end so you can see how far it’s traveled.'],
    ['An empty spool','Whatever it held has come all the way off. There’s room for a piece of string.'],
    ['A blue reflector','The patch of light from the bicycle lamp travels all over the wall.'],
    ['A little key','Orla’s written THIRD on it in nail polish the exact color of the door.']
  ];
  function inventory(f){
    return props[f].map(([key,test,name,line],id)=>{
      const s=get(key,null);
      return s&&test(s)?{id,name,line}:null;
    }).filter(Boolean);
  }
  function borrowed(f){const [name,line]=spare[f];return {id:4,name,line};}
  function prop(f,id){return inventory(f).find(p=>p.id===id)||borrowed(f);}
  return {actor,looks,minutes,inBetween,inventory,prop,borrowed};
})();
