/* Small habits at home. A child grows through the story years.
   The lights, the books and the people in the room are all ordinary
   parts of play. Secret scenes, sleep and embraces get the room to
   themselves. Neither letters nor names from a profile are read here. */
'use strict';
(()=>{
  const {solo,duo,when,thread}=FarmPassingData;
  solo.mei={
    day:[
      ['make','wrap','Mei tests a new fold.','“Look, I can do it one-handed.”','clip'],
      ['inspect','photo','Mei enlarges a picture.','“Those two dots are ears.”'],
      ['play','spoon','Mei conducts with a teaspoon.','The spoon gets a big solo.'],
      ['write','notebook','Mei adds a dot to the graph.','“I’m starting to like this one.”','pen']
    ],
    morning:[
      ['sip','tea','Mei waits out the steam.','“I had the whole tune just now.”'],
      ['tune','phone','Mei rewinds a line of a song.','She sings over the hard note.']
    ],
    lunch:['choose','bread','Mei weighs the two end pieces.','“Crunchy side or soft side?”','half'],
    night:['quiet','scarf','Mei has gone very quiet.','One foot is still in the chorus.','shoe'],
    wet:['watch','drop','Mei counts drops on a sleeve.','“That’s hardly a random sample.”'],
    fog:['draw','paper','Mei suggests a shape in the fog.','Whiskers appear.','pen'],
    cold:['stitch','mitten','Mei repairs a tiny mitten.','She leaves the gold thread in.'],
    touch:[
      ['wink','phone','Mei turns the phone around.','“I knew you’d laugh there.”'],
      ['offer','cup','Mei turns the handle toward you.','The warm side is yours.']
    ],
    jobs:{
      music:['tune','spoon','Mei takes the chorus up a key.','The kettle stays where it was.'],
      phone:['wink','photo','Mei plays the last second again.','“Watch the little ear.”'],
      paper:['draw','notebook','Mei plots the outlier twice.','“I wanted to see if I still did.”','pen'],
      wrap:['step','bear','Mei checks the tiny passenger.','“Can we see out all right?”'],
      book:['watch','bookmark','Mei says a word two ways.','Same place on the page.'],
      tea:['warm','cup','Mei makes another cup.','“This one’s for company.”']
    },
    ages:{
      3:['grow','wrap','Mei adjusts the little knot.','“Teddy likes to look out.”','bear'],
      5:['make','paper','Mei writes a word twice.','“You get both names.”','pen'],
      8:['hold','book','A bookmark inside Mei’s book.','It’s a drawing of the bookmark.','drawing'],
      15:['quiet','tea','Mei pours a cup for later.','She sets the spoon down softly.'],
      28:['inspect','photo','Mei is sorting old pictures.','“I’m the one holding the phone.”']
    },
    recall:({loom,mei,bird})=>[
      loom&&['stitch','pattern','Mei checks the last row.','“There. Both ears line up.”','needle'],
      mei&&['play','tin','Mei taps a little walking tune.','She keeps the last bar for later.'],
      bird&&['watch','feather','Mei keeps the window clear.','“I think we have a regular.”']
    ]
  };
  solo.ramya={
    day:[
      ['read','pages','Ramya reads the two beginnings.','Both get a bookmark.','bookmark'],
      ['turn','phone','Ramya tests a new wallpaper.','One ear peeks out.','rabbit'],
      ['press','laptop','Ramya hits one last key.','“Oh, you ridiculous thing.”','button'],
      ['make','paper','Ramya puts the mistake back.','“I want to keep how we got out.”','pen']
    ],
    morning:[
      ['inspect','mug','Ramya holds a mug in both hands.','“My first meeting is with this.”'],
      ['step','sock','One sock still in its pajamas.','Ramya lets it sleep in.']
    ],
    lunch:['choose','sandwich','Ramya chooses the crust.','“For structural reasons.”','half'],
    night:[
      ['read','book','Ramya reaches the last chapter.','She checks how long the next is.'],
      ['play','headsets','Ramya rewinds the commentary.','“You can hear the set move.”']
    ],
    wet:['watch','drop','Ramya watches a drop hesitate.','“A little help?”'],
    fog:['inspect','phone','Ramya compares phone and sky.','“Clear. Very convincing.”'],
    cold:['quiet','blanket','Ramya tucks her feet in.','The book gets a corner too.','book'],
    touch:[
      ['wink','rabbit','One small bunny on the screen.','“Boop.”'],
      ['offer','paper','Ramya saves you the margin.','“For objections.”']
    ],
    jobs:{
      laptop:['nod','rabbit','Ramya moves a window over.','There’s the other ear.'],
      phone:['pulse','button','Ramya sends one word.','She is right there.'],
      paint:['turn','pumpkin','Ramya checks the other side.','A face for the dark.'],
      book:['inspect','bookmark','Ramya reads the footnote first.','“Oh. That changes things.”'],
      paper:['draw','ruler','Ramya draws a straight line.','“That’s my only assumption.”','chalk'],
      tea:['quiet','spoon','Ramya fishes for the spoon.','“I was going to say something.”']
    },
    ages:{
      3:['turn','pumpkin','Ramya angles the lantern down.','An excellent view from two feet.'],
      5:['count','pencil','Ramya counts the crayons.','“We’re short a sky.”'],
      8:['repair','laptop','Ramya undoes the last change.','“Now she gets to see it happen.”','disk'],
      15:['read','pages','A new note in Ramya’s margin.','She gets out a different color.','pen'],
      28:['open','box','Ramya sorts the old cables.','“Finally. Somebody asked.”','charger']
    },
    recall:({ramya,receiver,rail})=>[
      ramya&&['turn','notebook','Ramya consults her field notes.','“There’s a whole morning here.”'],
      receiver&&['watch','phone','Ramya puts down the phone.','She listens a little longer.'],
      rail&&['repair','train','Ramya bends over the engine.','“I like the route with a wait.”','pencil']
    ]
  };
  solo.jason={
    day:[
      ['write','book','Jason adds one small bracket.','He turns over for more space.'],
      ['inspect','laptop','Jason looks for a missing line.','“I think I put it in a book.”'],
      ['quiet','pages','Jason has stopped in mid-page.','He’s following a thought.']
    ],
    morning:['turn','notebook','Jason checks the morning page.','“Oh, that’s what that meant.”'],
    night:['write','paper','Jason reaches for a pen.','“It was a whole book just now.”'],
    wet:['count','drop','Jason watches the drops merge.','“Let’s start counting again.”'],
    touch:['offer','pencil','Jason rolls a pencil your way.','“Want to try the other end?”'],
    recall:({future,receiver})=>[
      future&&['warm','mug','Jason reads something twice.','The coffee is cold now.'],
      receiver&&['watch','phone','Jason holds the line a moment.','One hand over the other ear.']
    ]
  };
  solo.luna={
    day:[
      ['turn','ticket','Luna turns a ticket over.','There’s a drawing on the back.','drawing'],
      ['quiet','pencil','Luna holds a pencil very still.','A dot spreads across the paper.'],
      ['step','shoe','Luna is going somewhere.','She tests the first step twice.']
    ],
    morning:['shine','glass','Luna watches the light bend.','“It moved when I did.”'],
    lunch:['choose','bread','Luna lines up the two halves.','“There’s an edge missing.”','half'],
    night:['quiet','book','Luna holds her place.','One finger. Then two.'],
    wet:['watch','drop','Luna has picked a favorite drop.','“Don’t go into the big one!”'],
    cold:['step','sock','Luna matches a sock with itself.','“I know where both ends are.”'],
    touch:['offer','paper','Luna folds a piece of paper.','It opens in your direction.'],
    ages:{
      3:[
        ['race','truck','Luna backs up a tiny truck.','“Beep. Beep. Beep. Beep.”'],
        ['drop','spoon','Luna lets the spoon go.','“Again.”'],
        ['press','block','Luna checks the block for doors.','“Somebody home?”','button'],
        ['step','duck','Luna walks a duck on the floor.','“Water later.”']
      ],
      5:[
        ['turn','card','Luna checks a little badge.','“Which one of us is in charge?”'],
        ['fold','paper','Luna folds a paper ticket.','“This one goes everywhere.”','ticket'],
        ['draw','paper','Luna draws a door around a dot.','“Now you can come in.”','marker']
      ],
      8:[
        ['write','notebook','Luna labels an empty page.','“Things we need to find out.”'],
        ['measure','ruler','Luna checks a moving shadow.','“Stay still for one second!”','pencil'],
        ['make','wheel','Luna tries a smaller axle.','There. It coasts by itself.','stick']
      ],
      15:[
        ['read','pages','Luna turns back three pages.','She circles the second ending.','pen'],
        ['play','headsets','Luna hums a line under her breath.','There’s a gap for another part.'],
        ['shine','lamp','Luna tries a new light cue.','The room is briefly a stage.']
      ]
    },
    recall:({rail,receiver,supper})=>[
      rail&&['race','train','Luna stops at the little station.','She waits for the last passenger.'],
      receiver&&['hush','phone','Luna puts the receiver down.','She picks it right back up.'],
      supper&&['shine','china','Luna sets out the blue plate.','“Who’s sitting here?”']
    ]
  };
  solo.solomon={
    day:[
      ['step','mouseToy','Solomon stalks the toy mouse.','It makes a very small escape.'],
      ['pet','thread','Solomon has found a loose thread.','Nobody is helping.'],
      ['watch','box','His whole attention on a box.','One corner has moved.']
    ],
    morning:['watch','sparrow','Solomon counts birds.','One. The same one. One.'],
    night:['quiet','tail','Solomon is almost asleep.','The last inch is very awake.'],
    wet:['step','paw','One wet paw.','Solomon declines a second.'],
    touch:['wink','paw','Solomon taps you back.','A formal exchange of paws.'],
    recall:({paws})=>[paws&&['race','ball','Solomon takes the long way round.','He gets there first.']]
  };
  solo.cat={
    day:['pet','tail','A tail flicks once.','A small decision has been made.'],
    night:['quiet','paw','One paw tucked away.','Then another.'],
    touch:['step','mouseToy','One little pounce.','The mouse waits for another.']
  };
  solo.dog={
    day:['step','ball','A ball rolls into view.','Someone has a suggestion.'],
    wet:['step','paw','A damp paw print.','Another right on top of it.'],
    touch:['wink','ball','There’s still time for a game.','Somebody is sure of it.']
  };

  // An explicit role is required for this one. It never presumes a
  // particular sibling, age, name, backstory, or another resident.
  solo.sibling={
    day:[
      ['choose','cookie','Your sibling studies two cookies.','“Do you still want the corner?”','half'],
      ['offer','pencil','A pencil rolls toward you.','“No, use the good end.”'],
      ['shine','photo','An awkward pose in a picture.','“Don’t you dare turn it over.”']
    ],
    morning:['quiet','mug','Your sibling holds up a cup.','A silent morning toast.'],
    night:['turn','blanket','A blanket gets tugged your way.','“You get that half.”'],
    wet:['offer','towel','A towel comes flying your way.','“Heads!”'],
    touch:['wink','cookie','Your sibling breaks a cookie.','You get the bigger piece.']
  };

  duo('mei','ramya',
    ['trade','phone','Mei and Ramya swap screens.','One cat. One rabbit.','rabbit'],
    ['echo','spoon','Mei starts the tune with a spoon.','Ramya adds the bass line.','mug'],
    ['copy','book','Ramya holds up both beginnings.','Mei sings one in a different key.','note'],
    ['same','blanket','They both take the short end.','Neither lets go.','blanket'],
    ['together','tea','A quiet minute with two cups.','The handles turn toward each other.','cup'],
    ['signal','phone','Mei signals from across the room.','Ramya answers from three feet away.','phone']);
  duo('jason','mei',
    ['trade','paper','Jason has a question for Mei.','She has a better question.','notebook'],
    ['together','mug','Two cups cooling.','Mei remembers the next verse.','tea'],
    ['teach','photo','Mei points out the cat.','Jason finds a second one.','photo']);
  duo('jason','ramya',
    ['check','pencil','Ramya borrows Jason’s pencil.','“You left the good part out.”','paper'],
    ['together','pages','Two very different books.','They turn the page together.','book'],
    ['trade','charger','Jason found the missing charger.','Ramya found the other one.','cord']);
  for(const [key,role] of [['mei','Mei'],['ramya','Ramya'],['jason','Jason']]){
    duo(key,'luna',
      ['copy','shoe',role+' taps one toe.','Luna taps twice.','shoes'],
      ['same','pencil','Two people drawing quietly.','They’ve drawn each other.','pencil']);
  }
  when('mei','luna',q=>q.age<=5,
    ['teach','cup','“杯子. Cup.”','Luna cups her hands.','mug'],
    ['together','wrap','Mei checks who’s in the wrap.','“Teddy has a ticket.”','bear'],
    ['echo','note','Mei leaves the last note out.','Luna puts three in.','spoon']);
  when('ramya','luna',q=>q.age<=5,
    ['trade','pumpkin','Ramya draws the pumpkin’s mouth.','Luna gives it a sandwich.','sandwich'],
    ['signal','rabbit','Ramya raises a floppy ear.','Luna supplies the other.','mitten'],
    ['copy','phone','A tiny call from across the room.','“Boop.” “Boop.”']);
  when('jason','luna',q=>q.age<=5,
    ['roll','ball','Jason rolls the ball slowly.','Luna stops it with a duck.','duck'],
    ['teach','pencil','Jason draws a very small door.','Luna puts a house around it.','drawing']);
  when('mei','luna',q=>q.age===8,
    ['check','ruler','Mei records the distance.','Luna moves the starting line.','chalk'],
    ['duet','note','Mei changes keys.','Luna stays in the first one.','flute']);
  when('ramya','luna',q=>q.age===8,
    ['check','laptop','Ramya starts the program.','Luna checks under the table.','flashlight'],
    ['copy','book','Ramya asks for the first line.','Luna starts a chapter earlier.','pages']);
  when('jason','luna',q=>q.age===8,
    ['teach','paper','Jason estimates.','Luna actually measures it.','ruler']);
  when('mei','luna',q=>q.age===15,
    ['same','needle','Mei hands over the last seam.','Luna sews a tiny star into it.','star'],
    ['duet','note','Mei comes in on the third beat.','Luna keeps the first two for her.','headsets']);
  when('ramya','luna',q=>q.age===15,
    ['signal','lamp','Ramya asks for a light cue.','Luna gives her the whole stage.','star'],
    ['trade','notebook','Luna has a note for the margin.','Ramya has one for the note.','pen']);
  when('jason','luna',q=>q.age===15,
    ['check','paper','Jason hands over a draft.','Luna asks for a red pencil.','pencil']);
  when('mei','ramya',q=>q.age===28,
    ['check','photo','A corner of a room in a photo.','“I remember folding that.”','wrap'],
    ['pourtwo','tea','Mei and Ramya sit with the tea.','A third cup waits between them.','cup']);
  when('jason','ramya',q=>q.age===28,
    ['copy','paper','Ramya recognizes the diagram.','Jason remembers the mistake.','pencil']);
  duo('mei','solomon',
    ['check','camera','Mei gets a perfect picture.','Solomon gives her the tail.','tail'],
    ['roll','wool','Mei puts down a ball of wool.','One paw. Nothing left.','paw']);
  duo('ramya','solomon',
    ['same','laptop','Ramya has a new keyboard.','Solomon tests it for warmth.','paw'],
    ['check','rabbit','“I can explain the wallpaper.”','Solomon turns around.','tail']);
  duo('jason','solomon',['same','book','Jason needs a bookmark.','A tail will do.','tail']);
  duo('luna','solomon',
    ['roll','truck','Luna brings a truck to a halt.','One paw in the road.','paw'],
    ['copy','mitten','Luna tucks a hand away.','Solomon tucks one too.','paw']);
  duo('cat','dog',['same','tail','The little tail goes once.','The other one goes four times.','paw']);
  duo('sibling','sibling',
    ['trade','cookie','Two cookies carefully compared.','Two cookies quietly switched.','cookie'],
    ['signal','photo','A picture held up in evidence.','An immediate objection.','sign']);
  thread('mei','ramya','ribbon','Mei cuts a narrow strip of cloth.','Ramya has found Mei’s offcut.','It marks her place in the book.');
  thread('ramya','mei','rabbit','Ramya sketches a floppy ear.','Mei has the sketch of the rabbit.','“I can weave that.”');
  thread('jason','ramya','pencil','Jason caps the good pencil.','Ramya has found the good pencil.','“Did he leave me any lead?”');
  thread('luna','mei','ticket','Luna clips a tiny ticket.','Mei has the little ticket.','Good for one trip on foot.');
  thread('solomon','luna','paw','Solomon steps on a page.','Luna examines a paw print.','“It’s signed.”');
})();
