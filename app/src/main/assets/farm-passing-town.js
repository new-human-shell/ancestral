/* The same tables change hands in the afternoon. The quiet signs of
   a finished favor outlast the conversation that started it. */
'use strict';
(()=>{
  const {solo,duo,when,thread}=FarmPassingData;
  solo.june={
    day:[
      ['watch','bread','June follows the warm smell.','“The corner. Every morning.”'],
      ['hold','bag','June looks inside a paper bag.','It smells like the bakery.','bun']
    ],
    night:['quiet','lamp','June waits by the warm light.','“The last tray’s the good one.”'],
    wet:['open','bag','June folds over the top.','The bread stays warm.','bread'],
    touch:['offer','bun','June tears off a corner.','A little steam escapes.'],
    recall:({chair,wall,fold})=>[
      chair&&['count','cup','June counts the cups again.','“They’ll need a second chair.”'],
      wall&&fold&&['watch',fold,'June remembers the newspaper.','“Bea’s got it on the fridge.”']
    ]
  };
  solo.kit={
    day:['step','shoe','Kit tries an extra step.','“A little longer this way.”'],
    night:['shine','lamp','Kit checks which lights are on.','A small change of route.'],
    wet:['kick','leaf','Kit nudges a leaf toward water.','It takes the long way home.'],
    touch:['offer','drawing','Kit shows you the longer route.','The last bit’s a loop.'],
    recall:({dots,seat})=>[
      dots&&['draw','napkin','Kit adds a row of dots.','One, three, five, seven …','pen'],
      seat&&['turn','chair','Kit checks the view from a seat.','“I can see the whole board.”']
    ]
  };
  solo.olive={
    day:['read','newspaper','Olive checks the time of the bus.','“I could walk.”'],
    wet:['shake','umbrella','Olive gives the handle a shake.','“Better here than on the bus.”'],
    touch:['offer','ticket','Olive has an extra ticket.','She marks which end is up.'],
    recall:({published,cake,stop})=>[
      published&&cake&&['turn','book','Olive knows the bus in Sid’s book.','She taps the page with the cake.','cake'],
      published&&stop&&['step','shoe','Olive times the walk.','“One stop early. Quite right.”']
    ]
  };
  solo.finn={
    day:['inspect','drawing','Finn traces the way west.','“Or you can just follow me.”'],
    wet:['watch','drop','Finn watches a little stream.','“That’s west too.”'],
    touch:['offer','cup','Finn knows a place for coffee.','He’s saved you the last sip.'],
    recall:({chalk,clock})=>[
      chalk&&['watch','chalkboard','Finn points out the time.','“I know when Jo made the pot.”'],
      clock&&['inspect','clock','Finn checks the coffee clock.','“Five. That’s fresh enough.”']
    ]
  };
  solo.rose={
    day:[
      ['make','paper','Ms. Rose paints a single line.','“Where does it go next?”','brush'],
      ['count','pencil','Ms. Rose sets out the pencils.','One left for the teacher.']
    ],
    morning:['shine','bell','Ms. Rose waits for the last coat.','A soft bell.'],
    wet:['hold','towel','Ms. Rose has a towel handy.','“For the puddle people.”','boot'],
    touch:['offer','paper','Ms. Rose offers a fresh sheet.','“You can use the back too.”'],
    recall:({wall,fold,pinned})=>[
      wall&&fold&&['watch',fold,'The newspaper has a new job.','Ms. Rose checks the folds.'],
      pinned&&['turn','drawing','Ms. Rose straightens a picture.','Just right for small eyes.']
    ]
  };
  solo.pip={
    day:[
      ['stack','block','Pip adds one more block.','He has to stand on tiptoe.'],
      ['drop','block','Pip tests the floor.','“It goes all the way down.”']
    ],
    touch:['offer','block','Pip holds a block out.','“You do the very top.”'],
    recall:({rail,pinned})=>[
      rail&&['race','train','Pip tries the long train.','“We need a bigger tunnel.”'],
      pinned&&['measure','block','Pip measures the frame in blocks.','The blue ones go on last.','block']
    ]
  };
  solo.daisy={
    day:[
      ['draw','paper','Daisy draws up to the edge.','She starts another page.','marker'],
      ['count','pencil','Daisy sorts by how long they are.','“Purple’s the shortest.”']
    ],
    touch:['offer','pencil','Daisy hands over a crayon.','“I have another green.”'],
    recall:({rail,pinned})=>[
      rail&&['draw','ticket','Daisy gives a ticket two eyes.','“Now it can see the train.”','pen'],
      pinned&&['inspect','drawing','Daisy sits down to look.','“It’s just my height.”']
    ]
  };
  solo.jo={
    day:[
      ['pour','kettle','Jo tops off the coffee.','“Say when.”','cup'],
      ['measure','cord','Jo tests the cord again.','“It reaches the corner.”','charger']
    ],
    morning:['shine','cup','Jo rinses a cup in hot water.','“Keeps it hot a little longer.”'],
    night:['quiet','lamp','Jo has left the corner light on.','One more page.'],
    wet:['warm','mug','Jo warms up the good mugs.','“For the walk back.”'],
    touch:['offer','mug','Jo tips the pot your way.','“You staying awhile?”'],
    recall:({chalk,clock,chair})=>[
      chalk&&['write','chalkboard','Jo marks the time in chalk.','“There. Nothing beeping.”','chalk'],
      clock&&['watch','clock','Jo checks the little timer.','“I can read it from here.”'],
      chair&&['count','cup','Jo sets out the second cup.','Both seats are taken now.']
    ]
  };
  solo.bea={
    day:['read','newspaper','Bea unfolds the paper.','She checks the fold for ink.'],
    morning:['turn','newspaper','Bea looks over the front page.','“Good. The rain missed it.”'],
    touch:['offer','newspaper','Bea has kept the Sunday section.','“Big enough for anything.”'],
    recall:({fold,wall})=>[
      fold&&['fold','newspaper','Bea remembers the fold.',wall?'“That one got its picture taken.”':'“The class gets the first one.”',fold]
    ]
  };
  solo.cal={
    day:['write','laptop','Cal tests the coffee timer.','“That is a lot of beeping.”','watch'],
    night:['quiet','mug','Cal shuts the laptop.','The coffee is perfectly still.'],
    touch:['offer','watch','Cal shows you the timer.','“I can make it quieter.”'],
    recall:({clock,chalk})=>[
      clock&&['watch','clock','Cal watches the little clock.','No beep this time.'],
      chalk&&['turn','chalk','Cal turns a piece of chalk over.','“Twelve hundred lines.”']
    ]
  };
  solo.tess={
    day:['read','notebook','Tess rehearses an opening line.','She looks up halfway through.'],
    night:['write','paper','Tess crosses out the first line.','Some room for a question.'],
    touch:['offer','notebook','Tess opens the lesson book.','“You can sit on this side.”'],
    recall:({dots,seat})=>[
      dots&&['draw','napkin','Tess lets the dots grow square.','“No need to count to a hundred.”','pen'],
      seat&&['turn','chair','Tess tries the student’s seat.','“Oh. I’m in the way.”']
    ]
  };
  solo.sid={
    day:['write','notebook','Sid puts down two words.','One more than at the last table.'],
    night:['quiet','paper','Sid tries a different table.','The sentence comes along.'],
    touch:['offer','pages','Sid has a first page for you.','“Take it for a ride?”'],
    recall:({cake,stop,published})=>[
      cake&&['draw','paper','Sid tries a shorter first line.','The candles still make it in.','cake'],
      stop&&['inspect','ticket','Sid checks the bus ticket.','“It’s one stop too long.”'],
      published&&['count','book','Sid counts out six copies.','A book at every stop.']
    ]
  };
  solo.mara={
    day:['repair','key','Mara checks the door.','“Still catches a little.”','stick'],
    night:['pour','thermos','Mara makes a quiet round.','The last refill is on its way.','mug'],
    touch:['offer','mug','Mara saves a warm cup.','“You driving far?”']
  };
  solo.chef={
    day:['catch','pancakes','The chef checks the ceiling.','One pancake, coming down!'],
    night:['pour','kettle','The chef starts another pot.','Someone’s here for the night.','cup'],
    touch:['signal','glove','One hand up over the counter.','“High five!”'],
    recall:({five})=>[five&&['shake','towel','The chef dries one hand.','Already up for another five.']]
  };
  solo.cashier={
    day:['open','bag','A paper bag opens with a pop.','“Eggs on top?”','egg'],
    touch:['offer','receipt','A very long receipt.','The last inch curls back up.']
  };
  solo.pharmacist={
    day:['watch','laptop','The pharmacist checks the screen.','“Still waiting on that other one.”'],
    touch:['turn','watch','Another look at the time.','The computer is thinking.']
  };
  solo.pit={
    day:['turn','plate','The pitmaster turns a plate.','“Best side toward you.”','bread'],
    night:['shine','lamp','A little light by the grill.','The last order’s still warm.'],
    touch:['offer','napkin','An extra napkin for later.','“You’ll thank me.”']
  };
  solo.window={day:['warm','mug','A cup in the morning light.','The steam makes a second window.']};
  solo.headset={day:['pulse','headsets','A quiet test of the mute button.','“Is everybody here?”']};
  solo.tuesday={day:['quiet','card','A blue folder, two places.','The outside chair stays open.','chair']};
  solo.host={day:['turn','card','The host checks the answer twice.','“I’ll accept either.”']};
  solo.team1={day:['draw','napkin','A team draws up its answer.','The question was about music.','pen']};
  solo.team2={day:['turn','phone','Someone tests a lifeline.','Nobody picks up.']};
  solo.team3={day:['write','card','The last table keeps changing it.','One member votes for both.']};
  duo('june','kit',
    ['pass','bun','June passes Kit a warm bun.','“For the long way.”'],
    ['signal','bag','June signals a fresh batch.','Kit takes the short way back.','shoe']);
  duo('olive','finn',
    ['trade','ticket','Finn has the timetable.','Olive has a faster route.','drawing'],
    ['signal','umbrella','Olive opens her umbrella.','Finn checks for rain.','cloud']);
  duo('kit','finn',['signal','drawing','Kit points out a long way west.','Finn points the other way.','sign']);
  duo('june','luna',
    ['same','bread','June offers the warm end.','Luna asks which end is first.','bun']);
  duo('kit','luna',['copy','shoe','Kit takes the longest step.','Luna gets there in three.','shoes']);
  duo('june','mei',['same','bag','June shows Mei the good bakery.','Mei shows June the good fold.','wrap']);
  duo('kit','mei',['signal','ticket','Mei asks the way to the bus.','Kit suggests a long walk.','drawing']);
  duo('rose','pip',
    ['pass','block','Ms. Rose finds a blue block.','Pip wants that one for the roof.'],
    ['teach','brush','Pip adds a second floor.','Ms. Rose puts in a window.','block']);
  duo('rose','daisy',
    ['teach','paper','Ms. Rose starts a long line.','Daisy gives it a whole town.','drawing'],
    ['trade','brush','Ms. Rose needs a smaller brush.','Daisy offers a little finger.','pencil']);
  duo('pip','daisy',
    ['roll','ball','Pip tests the tunnel.','Daisy stops traffic at the end.','flag'],
    ['trade','block','Pip needs a bridge.','Daisy hands over a blue crayon.','pencil'],
    ['same','train','Two trains reach the station.','“You can turn around here.”','train']);
  duo('luna','rose',
    ['pass','drawing','Luna sends over a picture.','Ms. Rose holds it at eye level.'],
    ['copy','brush','Luna makes a very small dot.','Ms. Rose puts one beside it.','pencil']);
  duo('luna','pip',
    ['pass','block','Luna offers a final block.','Pip asks for one more final one.'],
    ['race','train','The little express runs again.','Pip’s truck waits at the crossing.','truck']);
  duo('luna','daisy',
    ['trade','pencil','Daisy needs a bit of sky.','Luna borrows some grass.','marker'],
    ['same','paper','Two drawings, side by side.','The same house goes through both.','drawing']);
  when('pip','daisy',q=>q.lived.rail,
    ['signal','flag','Daisy clears the platform.','Pip waits for the whistle.','train']);
  duo('jo','bea',['trade','mug','A full mug for Bea.','Jo gets the front page.','newspaper']);
  duo('jo','cal',['check','clock','“Can you read it from there?”','Jo points at the coffee.','cup']);
  when('jo','cal',q=>q.lived.chalk,
    ['signal','chalkboard','Jo shows Cal the new timer.','“I know. I know.”','chalk']);
  duo('jo','tess',['copy','napkin','Jo tries the example.','“Have we got more napkins?”','pen']);
  duo('jo','sid',['pass','paper','Jo has found another first page.','Sid asks her to keep it.']);
  duo('jo','tuesday',['same','mug','Jo pours a very small cup.','The woman in blue takes both.','cup']);
  duo('jo','window',['same','cup','Jo adds a little more coffee.','A chair moves out of the way.','chair']);
  duo('jo','headset',['signal','mug','Jo signals a refill.','The meeting goes on mute.','headsets']);
  duo('cal','tess',['measure','watch','Cal times the lesson.','Tess crosses off the first line.','pen']);
  duo('cal','sid',['trade','watch','Cal times a sentence.','Sid shortens it by a minute.','paper']);
  duo('bea','tess',['pass','newspaper','Bea lends Tess the front page.','“Start with the weather.”']);
  duo('bea','tuesday',['signal','newspaper','Bea waves a folded paper.','A woman in blue waves back.','card']);
  duo('bea','window',['pass','newspaper','Bea passes the morning paper.','“Mind the wet corner.”']);
  duo('bea','headset',['signal','newspaper','Bea holds up a headline.','A meeting pauses for the news.','headsets']);
  duo('tess','sid',['exchange','notebook','Tess has a new opening line.','Sid asks to borrow it.','pages']);
  duo('sid','headset',['signal','paper','Sid finally gets a sentence.','Someone’s saying it aloud.','headsets']);
  duo('luna','jo',['signal','laptop','Jo points out a power outlet.','Luna holds up a spare cord.','charger']);
  duo('luna','cal',['check','paper','Luna needs a little more time.','Cal lends her the timer.','clock']);
  duo('luna','sid',['same','pages','Two manuscripts on one table.','Luna shifts hers an inch over.','book']);
  duo('chef','mara',
    ['pass','pancakes','One last plate for Mara.','The chef kept a corner warm.','plate'],
    ['signal','cup','Mara’s got the coffee.','The chef’s got the other pot.','kettle']);
  duo('chef','bea',['same','pancakes','The chef has a stack ready.','So has Bea.','newspaper']);
  duo('chef','cal',['check','mug','The chef pours another cup.','Cal resets the timer.','watch']);
  duo('chef','tess',['teach','pancakes','Tess counts the pancakes aloud.','“Class dismissed.”','pencil']);
  duo('chef','sid',['pass','pancakes','A plate goes to Sid’s table.','“You’ve earned a new chapter.”']);
  duo('chef','luna',['signal','glove','A hand over the counter.','A smaller one goes up.','mitten']);
  duo('chef','ramya',['signal','mug','The chef signals a refill.','Ramya raises a finger.','laptop']);
  duo('chef','mei',['same','plate','Mei asks for a smaller plate.','The chef has just the thing.','saucer']);
  duo('ramya','mara',['pourtwo','mug','Mara has the coffee ready.','Ramya makes room by the laptop.','tea']);
  duo('cashier','pharmacist',['signal','receipt','A very long receipt unrolls.','“Good, that computer’s awake.”','laptop']);
  duo('host','team1',['signal','card','The host asks for an answer.','A napkin goes up.','napkin']);
  duo('team2','team3',['same','phone','The two tables confer.','Neither has any idea.','notebook']);
  duo('host','pit',['pass','plate','The pitmaster gets a plate out.','“Final answer.”']);

  thread('jo','cal','cup','Jo sets an empty cup aside.','Cal checks the empty cup.','“That’s the time to start over.”');
  thread('cal','jo','watch','Cal adjusts his watch.','Jo has checked the time too.','“Right. Fresh pot.”');
  thread('bea','rose','newspaper','Bea sets the paper aside.','Ms. Rose has a piece of news.','It folds down to a square.');
  thread('tess','kit','napkin','Tess redraws the dots.','Kit has a napkin full of dots.','The next row makes a square.');
  thread('sakura','jing','feather','Sakura lets the wind decide.','Jing has picked up a feather.','“A bookmark with a handle.”');
  thread('jing','ruth','card','Jing checks the postcard.','Ruth slips a card in the book.','A new way to hold a place.');
  thread('ruth','jing','book','Ruth finds a rubber band.','Jing has found her paperback.','A postcard holds its place.');
  thread('mei','isha','photo','Mei holds a picture up to the sun.','Isha checks the light.','“The cat’s the sharpest part.”');
  thread('ramya','leda','pencil','Ramya saves room for a question.','Leda needs one more pencil.','The question’s just arrived.');
  thread('luna','kara','shoe','Luna taps both toes at once.','Kara invents a little hop.','Both toes at once.');
  thread('mark','madeleine','bell','Mark taps out three quick beats.','Madeleine rings three quick bells.','“That would work on a drum.”');
  thread('susie','kathy','napkin','Susie tries folding it sideways.','Kathy unfolds a good napkin.','“Oh, that’s how that works.”');
})();
