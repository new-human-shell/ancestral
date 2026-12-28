/* Fictional trades. What crosses a year or enters the children's little town
   is a tracing or a page from the book, never the object in the real room. */
'use strict';
window.FarmSwapBook=(()=>{
  const sites={
    wash:['Debbie','row-wash','The wash house','Station Row','Printing on a pair of feet','ink',0],
    lunch:['Hayley','loop-counter','The extra place','Glass Market','A table on wheels','tray',0],
    night:['Inez','exchange-office','The night shift','San Diego','The first bell west','wheel',0],
    sail:['Ada','reach-loft','The sail loft','Reach','The lantern with two handles','tray',1],
    press:['Tamsin','noon-press','Read twice','West arcade','Tomorrow’s timetable','ink',1],
    voice:['Breezy','row-signal','Radio Room B','Station Row','The station that isn’t there','wheel',1],
    leaf:['Serina','loop-garden','The winter garden','Glass Market','Opening night','wheel',2],
    wire:['Charles','bindery-wire','The listening gallery','The bindery','A change of gate','tray',2],
    bridge:['Sakura','row-river','Three Lines Footbridge','Station Row','A bridge of words','ink',2],
    yard:['Susie','neighbor-yard','Susie’s garden','The side street','A Saturday of our own','parade',3]
  };
  const links={
    sock:['home','wash','A sock print','The other sock','A grain of sand in the cuff. The heel has a row of little white dots.'],
    cup:['home','lunch','A ring from a cup','The mug','Turn it upside down. One tiny chip makes a break in the circle.'],
    truck:['home','night','A tire rubbing','The truck','A bump every few inches. One of the red wheels is a little flat.'],
    ribbon:['wash','sail','A long pink ribbon','With a little stretch in it. If you let go it comes straight back.'],
    dots:['wash','press','A dotted stencil','A row of holes on the heel. Five dots, an empty space and five more.'],
    ring:['lunch','sail','Two curved handles','The cup traced twice, with a little gap at the bottom.'],
    hum:['lunch','voice','A humming saucer','A note caught inside the little cup when someone passed it over a spoon.'],
    count:['night','press','A column of figures','One turn of the wheel for a block. Twelve for the ride across town.'],
    clack:['night','voice','A red ratchet','It takes one more tick to get over that flat place.'],
    shade:['sail','leaf','A striped lantern','It lets just enough light through to open a flower.'],
    sleeve:['sail','wire','An empty sleeve','Out of each scrap of cloth Ada cut a pocket. This one has two places to put your hand.'],
    schedule:['press','wire','A row of tickets','A line of tiny blank tickets with room for a new destination.'],
    type:['press','bridge','A page of type','The printer’s last proof. All the words except one are in place.'],
    chime:['voice','bridge','A three-note chime','There’s a gap between the second and third notes exactly as long as a word.'],
    beat:['voice','leaf','The waking beat','Someone plays the counter with two spoons. Then comes the odd little skip of a wheel.'],
    arch:['leaf','yard','A living arch','Every flower opens a little later than the one before.'],
    seats:['wire','yard','A row of seats','Small, large, in between. Each with the ticket in its own pocket.'],
    sign:['bridge','yard','A bridge sign','The last word is missing. Sakura left the space deliberately.']
  };
  const stories={
    wash:{
      first:'My sock is here without its other one. Yours too? I have a theory. They’re all on the same train.',
      need:'Could you find me the print from the heel? The washer’s left a little pattern on it that nobody could ever draw twice.',
      arrived:'Oh, I know this one. It’s the stamp on the back of my old transfer. For all I know I’ve been riding free on a sock.',
      do:'Debbie cuts out squares of sponge and sets them on little wood blocks. There’s just room for a tiny print on the cuff.',
      done:'She stretches the cuff. The five dots become a line of dashes. “Here, hold that end. Ada wanted something with a little give. Who wanted the dots?”',
      reply:'There’s a new thing on the washing instructions. Only put in an even number of socks. Anyone found with an odd number must bring a book and stay for a chat.',
      home:'One sock is sufficient for a journey. Two for the trip back.'
    },
    lunch:{
      first:'Would you be willing to sit right here for a moment? The table rocks when you get up. There’s an entire train running on table manners.',
      need:'I want a ring the size of a little cup. I’ve looked in the cupboard. They’re all enormous.',
      arrived:'A chip on the bottom. Good. If the circle were perfect we’d have an awful time telling where we started.',
      do:'Hayley wants to take a trolley of drinks the length of the car. The little pails hanging off the edge have to pull exactly as hard as the cups.',
      done:'She lets go with both hands. The trolley stays level. “Look. I can wave.” She draws around the cup for Ada. She gives it a tap and holds it up to the phone.',
      reply:'I got a call from the radio room. The person who played the spoons is asking about royalties. I said I could do breakfast.',
      home:'This cup will hold more if you put it down before you start laughing.'
    },
    night:{
      first:'It’s still Friday at this end of the table. Can you bring me something that turns? I’m trying to make Saturday happen.',
      need:'There used to be a little red truck on my desk. I only need the print from the tire.',
      arrived:'Here’s that flat place. I used to turn the wheel under the desk to stay awake. Do you think a machine can miss a beat on purpose?',
      do:'A paper wheel, a finger on the desk and the bell on the other coast. The whole shift starts on a click.',
      done:'There’s the bell. Inez circles a column of numbers and slips it under the page. She leaves the little wheel on top so you can find it from the other side.',
      reply:'There’s a note on the blotter in a script so small you have to put your eye right up to it. “It got here. Saturday.”',
      home:'An uneven wheel tells you how far you’ve come, even in the dark.'
    },
    sail:{
      first:'I used up all the handles on the first lantern. The new one has to have two. Otherwise how are you going to walk with somebody?',
      need:'Something that stretches, something that fits a hand. Have you looked in the dining car?',
      halves:[
        'Ada loops the ribbon over the door. “When it pulls tight you know you’re going too fast for the other person.”',
        'She holds the handles up to her eyes and goes to look out of the window. One pane is full of people. The other is all sky.'
      ],
      arrived:'Ada puts one loop in each hand. “The lantern goes in between. Can you make it hang straight?”',
      do:'Three stiff little hoops. A bag of buttons from the bottom of the sewing box. The light should fall between two sets of feet.',
      done:'She asks you to walk exactly as slowly as a snail. Your light and hers run together on the floor. When you get to the end of the loft, she doesn’t let go.',
      reply:'One new rule in the sail loft. When someone offers you a handle you have to say which end of the walk you want.',
      home:'You can pick up the light. Take the other handle.'
    },
    press:{
      first:'If the train hasn’t been built, is the timetable late or early?',
      need:'A way to put a blank after every fifth mark. And something to tell me how long the ride is.',
      halves:[
        '“You’ve just brought me a very nice full stop.” Tamsin holds the stencil against the type. “In fact you’ve brought me ten.”',
        'She runs a finger down the column. “Twelve blocks. And how many of them will the passenger sleep through?”'
      ],
      arrived:'A line of dots joins each station to the next. At the untidy end of the page a row of white squares waits for an hour.',
      do:'Set the little blocks of type. It takes two runs through the press to get the corners right.',
      done:'The first ticket is for the person who made the next ticket possible. Tamsin puts two names on it. She keeps a third copy above the press, just to look at.',
      reply:'I got a note from a man in a departure lounge. He wants a blank at the end of every ticket. In case he changes his mind on the way.',
      home:'Every day except Saturday. On Saturday, all day.'
    },
    voice:{
      first:'We have seven seconds between the end of the news and the first commercial. I keep wanting to announce the arrival of a train.',
      need:'Do you have a noise with a nice long tail? And something quite sharp to interrupt it?',
      halves:[
        '“I could play the whole weather forecast over that.” The note dwindles to a fine thread. She turns up the dial as far as it goes.',
        '“It keeps missing a beat.” The wheel goes round again. Breezy smiles. “Oh, the same beat.”'
      ],
      arrived:'Two spoons against a mug. A little wheel. Breezy holds up one finger and switches on the light over the studio door.',
      do:'One pass round the dial in the news break. At the little gold notches all three sounds come in together.',
      done:'The light goes out. A voice in the other room says, very politely, “Which platform?” For a moment even Breezy looks through the glass for the train.',
      reply:'Just got a very nice letter from a lady with a greenhouse. Apparently we have a considerable audience among the small pink flowers.',
      home:'This is a very short announcement. It’s here.'
    },
    leaf:{
      first:'All those people coming to hear a flower open. I can’t tell you what a relief it is to see you.',
      need:'I need something that lights up, and something that lets us all start at once. The flowers will take it from there.',
      halves:[
        'Serina holds the shade over one end of the bed. A dozen little heads turn. “See? We have a very small public.”',
        'The spoons go on the shelf, perfectly still. In the corner one white bud trembles. A little door closes in the wall.'
      ],
      arrived:'“That one always opens first.” The flower she points to is still shut. “Always, right up until I tell somebody.”',
      do:'The light comes around on a wheel. As the three holes line up it reaches the very back of the bed.',
      done:'A pale flower opens and then another. In the dark under the last one a whole arch of little yellow flowers has opened while nobody was looking.',
      reply:'Serina has put a pair of little headphones down in the soil. One of them has a tendril around it.',
      home:'The flowers were ready before the audience.'
    },
    wire:{
      first:'I’ve been saving this seat for somebody for so long I’ve nearly missed three planes. Would you mind sitting in it?',
      need:'Tickets would be nice. And a little pocket at the back of each seat to put them in. I’m losing them faster than I can write them.',
      halves:[
        '“There are two openings.” A hand pokes in from the other side of the cloth and takes his pencil. He laughs so hard he misses an announcement.',
        'He holds a ticket up to the light. Through the dotted line you can just see the plane pulling away from the gate.'
      ],
      arrived:'He’s been drawing a carriage full of empty chairs. One has an apple on it. Another has the beginning of somebody’s book.',
      do:'One axle for each little row of seats. Arrange the bags so that nobody slides into the aisle.',
      done:'The rows are balanced. He writes on the last seat with the soft end of the pencil. “Anyone who hasn’t decided where to go yet.”',
      reply:'My chair has come back to me. Apparently the apple was for me. If you see Hayley, tell her thank you.',
      home:'Gate open. No last call.'
    },
    bridge:{
      first:'I know what to put on this sign. It’s the amount of space between the words that’s giving me trouble.',
      need:'Could I borrow the last page from the press? And the little thing that comes on the radio just after the news.',
      halves:[
        'Sakura folds the page in half. A black line on one side is the beginning of a different word on the other.',
        'The sound comes back at you from the water. “That long.” She marks a space in the air with her thumb.'
      ],
      arrived:'A bridge has two ends. The sign ought to make sense whichever way you approach it.',
      do:'Every block leaves a mark. One space must stay blank, just long enough for somebody to say a word.',
      done:'The sign says “Going to __”. When you walk under it and turn around it says “Coming from __”. “Let them write in both sides,” she says.',
      reply:'It was a long night for the little sign. In the morning, on each side, someone had written exactly the same word.',
      home:'The space in the middle belongs to the traveler.'
    }
  };
  const spots=Object.fromEntries(Object.entries(sites).map(([id,[name,area,where,town,title,game,level]])=>[
    id,{id,name,area,where,town,title,game,level,
      need:Object.keys(links).filter(k=>links[k][1]===id),
      give:Object.keys(links).filter(k=>links[k][0]===id)}
  ]));
  const origins=['sock','cup','truck'],stations=Object.keys(spots);
  const names={home:'The kitchen',...Object.fromEntries(stations.map(id=>[id,spots[id].name]))};
  const returns={
    wash:['sail','Debbie’s running a string of tiny lanterns down the line. Each one is hanging from a single unmatched sock.'],
    lunch:['voice','From under the counter, the first notes of the station chime. Hayley has been playing it with the cutlery between orders.'],
    night:['press','Tucked under the blotter is an envelope of tickets. The very first one says “Saturday, any time.”'],
    sail:['wire','A chair from a man in an airport. Somebody’s put it by the door. It has an empty sleeve like an invitation to take an arm.'],
    press:['bridge','The top line of the timetable has an extra little space now. Anybody with a pencil can suggest a place to stop.'],
    voice:['leaf','A small yellow flower opens every time the red light comes on. The weather report gets interrupted by an enormous sneeze.'],
    leaf:['yard','Serina clips two flowers to the strap of your bag. “Don’t tell them the show is over. They get very cross.”'],
    wire:['yard','For once, the little drawing of a chair on the arrivals board has a person in it. He’s reading with both feet up.'],
    bridge:['yard','An extra board on the near side of the bridge. It says “This way too.”']
  };
  return {spots,links,stories,names,stations,origins,returns};
})();
