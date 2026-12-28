/* Five to Twelve. Much of this neighborhood eats in the same small
   room for a few minutes. Most business can wait until after lunch. */
'use strict';
(()=>{
  const {solo,duo,thread}=FarmPassingData;
  solo.tadeg={
    day:[
      ['inspect','watch','Tadeg checks the minute hand.','“Plenty of time for half a pear.”','pear'],
      ['fold','card','Tadeg folds a tiny chair.','A seat for the next arrival.','chair']
    ],
    morning:['shine','clock','Tadeg dusts the clock face.','“Have to go with the grain.”'],
    night:['quiet','mug','Tadeg puts down the watch.','Tea with both hands for once.','watch'],
    wet:['measure','drop','Tadeg times a raindrop.','“Nearly a personal best.”','watch'],
    touch:['offer','watch','Tadeg lets you hear the watch.','The little tick between ticks.'],
    memory:[
      ['play','flag','Tadeg waves a small flag.','“That was my half of the cheer.”'],
      ['step','ball','Tadeg sets a ball down.','“I’ll get the other two.”','chair']
    ]
  };
  solo.joel={
    day:[
      ['write','envelope','Joel copies down the address.','“Wait. This is here.”'],
      ['open','box','A very big box arrives for Joel.','Inside, one little key.','key']
    ],
    morning:['turn','key','Joel gets out the silver key.','He likes the sound of this one.'],
    night:['quiet','envelope','Joel puts the invitation away.','“I think I’ll go.”'],
    wet:['grow','plant','Joel checks the water level.','“A little too much of a drink.”','drop'],
    touch:['offer','card','Joel slips you a place card.','“This one has a view.”'],
    memory:[
      ['grow','pea','Joel checks the green tendrils.','“I left the gate open for them.”','twig'],
      ['hold','book','Joel has a book for the balcony.','A shelf high in the peas.','pea']
    ]
  };
  solo.jami={
    day:[
      ['count','key','Jami counts the keys by feel.','“There’s a coin in there.”','coin'],
      ['tag','paper','A fresh label on the spare key.','Jami has written TRY ME FIRST.','key']
    ],
    morning:['shake','mug','Jami looks into an empty cup.','A key falls out.','key'],
    night:['shine','lamp','Jami leaves a lamp on low.','For the last one out.'],
    wet:['wash','glove','Jami has a glove full of water.','“I thought I closed the lid.”','drop'],
    touch:['offer','key','Jami holds the door a little.','“You’ve got time.”'],
    memory:[
      ['grow','clay','Jami sets a leaf on the roof.','A very small tenant moves in.','leaf'],
      ['press','clay','Jami tests the little hollow.','A thumbprint fits a penny.','coin']
    ]
  };
  solo.danielle={
    day:[
      ['play','headsets','Danielle listens for the back row.','Somebody there has a cold.'],
      ['measure','cord','Danielle reels out a cable.','“Just to the edge, I promise.”','clip']
    ],
    morning:['count','card','Danielle sorts the call sheets.','The very last one goes first.'],
    night:['pulse','lamp','Danielle tries the aisle lights.','“That’ll get you to the door.”'],
    wet:['tune','umbrella','A drum solo on the umbrella.','Danielle waits for the coda.'],
    touch:['offer','ticket','Danielle finds a ticket for you.','“All the way in the back.”'],
    memory:[
      ['step','shoe','Two soft taps from Danielle.','The third one’s a good one.'],
      ['echo','drum','Danielle plays the far side.','There’s an echo under the floor.']
    ]
  };
  solo.vanessa={
    day:[
      ['write','ticket','Vanessa marks the last seat.','“Twenty-five. We’re full!”'],
      ['turn','chair','Vanessa turns an empty chair.','“That one likes the aisle.”']
    ],
    morning:['stack','card','Vanessa numbers the rows.','She leaves space for latecomers.'],
    night:['quiet','lamp','Vanessa dims the little light.','One more row still to go.'],
    wet:['inspect','chair','Vanessa wipes a seat dry.','“It’s reserved.”','towel'],
    touch:['offer','ticket','Vanessa saves your ticket.','An extra seat in pencil.'],
    memory:[
      ['measure','ruler','Vanessa marks six inches.','A little room for a big splash.','chalk'],
      ['drop','hoop','Vanessa lets a ring settle.','It could be here all afternoon.']
    ]
  };
  solo.tamsin={
    day:[
      ['write','pages','Tamsin finds the missing word.','“Here it is, in the index.”','marker'],
      ['inspect','eraser','Tamsin checks the eraser.','One little comma left alive.']
    ],
    morning:['shine','pen','Tamsin shakes out some ink.','The first dot of the morning.'],
    night:['quiet','book','Tamsin holds the book shut.','“It keeps going in there.”'],
    wet:['catch','tissue','Tamsin catches an inkblot.','A small black island forms.'],
    touch:['offer','pen','Tamsin passes the red pen.','“Any word you like.”'],
    memory:[
      ['draw','paper','Tamsin draws a low gate.','“At high tide it’s underwater.”','chalk'],
      ['turn','drawing','Tamsin follows the finished road.','“Whoever did it got us home.”']
    ]
  };
  solo.chris={
    day:[
      ['choose','card','Chris considers two answers.','“Can I use both sides?”','card'],
      ['press','paper','Chris dots an i with great care.','“I’ve got another one to do.”','pen']
    ],
    morning:['watch','sparrow','Chris waits for the vote.','One sparrow abstains.'],
    night:['shine','lamp','Chris shades the lamp.','Two answers in one pool of light.'],
    wet:['grow','bowl','Chris finds a tiny beach.','A twig just clears the surface.','twig'],
    touch:['offer','card','Chris turns the answer over.','“How about this side?”'],
    memory:[
      ['hold','bowl','Chris puts out a second bath.','There’s a queue for the first.','sparrow'],
      ['grow','bowl','Chris makes a little island.','The beach for bees stays dry.','leaf']
    ]
  };
  solo.jaimie={
    day:[
      ['write','paper','Jaimie circles one little word.','And adds a question to the edge.','pen'],
      ['turn','notebook','Jaimie reads the notes backwards.','“That’s much kinder.”']
    ],
    morning:['inspect','glove','Jaimie counts the fingers.','“Could’ve sworn there were six.”'],
    night:['sleep','book','Jaimie fights a yawn.','One small paragraph wins.'],
    wet:['shake','mitten','Jaimie shakes a wet mitten.','“I’d like a second opinion.”','drop'],
    touch:['offer','pencil','Jaimie offers you a pencil.','The eraser’s barely used.'],
    memory:[
      ['pulse','glove','Jaimie makes the puppet wave.','“After you. Oh, after you.”'],
      ['step','glove','Jaimie bows very low.','Applause from under the table.','shoe']
    ]
  };
  solo.daniel={
    day:[
      ['draw','card','Daniel adds a careful arrow.','“I think this is who you mean.”','pen'],
      ['count','pages','Daniel looks up the reference.','Three people on the same page.']
    ],
    morning:['turn','book','Daniel taps the spine twice.','“I like it when they open flat.”'],
    night:['quiet','lamp','Daniel has the last lamp.','A name comes into focus.'],
    wet:['float','sail','Daniel watches a little sail.','“We’ve got a following wind.”'],
    touch:['offer','card','Daniel slides you a diagram.','One helpful arrow points here.'],
    memory:[
      ['float','boat','Daniel launches a bathtub boat.','Plenty of room between corks.','seed'],
      ['play','headsets','Daniel calls the tiny race.','“And by a nose! A small nose!”']
    ]
  };
  solo.janelle={
    day:[
      ['write','card','Janelle writes HAPPY ALMOST.','“I’ll fill it in later.”'],
      ['make','envelope','Janelle makes a tiny envelope.','Only room for two initials.','clip']
    ],
    morning:['count','spoon','Janelle sets out the spoons.','“Somebody always has seconds.”'],
    night:['turn','clock','Janelle holds off midnight.','“I was enjoying today.”'],
    wet:['shine','tin','Janelle checks the lid’s tight.','“The middle has to stay dry.”'],
    touch:['offer','card','Janelle holds a card out to you.','“You’re just in time.”'],
    memory:[
      ['shine','cake','Janelle has baked again.','“In honor of a Thursday.”'],
      ['choose','cake','Janelle marks the first slice.','And the other first slice.','pie']
    ]
  };
  solo.andy={
    day:[
      ['fold','paper','Andy folds up a challenge.','“See who gets it first.”','plane'],
      ['measure','cord','Andy tests a knot in the line.','The knot tests Andy.','clip']
    ],
    morning:['watch','cloud','Andy takes the sky’s measure.','“It’s covering the whole place.”'],
    night:['shine','star','Andy holds a light up high.','It’s almost another star.'],
    wet:['bounce','ball','Andy checks the bounce.','The ball leaves a wet circle.'],
    wind:['float','kite','Andy gives the kite a bit more.','One wholehearted tug.','cord'],
    touch:['offer','card','Andy holds a challenge out.','“You can pick the first rule.”'],
    memory:[
      ['kick','ball','Andy tests a small kick.','“New record for the league.”'],
      ['choose','ball','Andy proposes a split game.','“Half of each. As agreed.”','hoop']
    ]
  };
  solo.amelie={
    day:[
      ['hang','ribbon','Amelie holds the ribbon level.','“The wind’s on the other side.”','clip'],
      ['stitch','fabric','Amelie sews two blues together.','A very small seam in the sky.']
    ],
    morning:['watch','sun','Amelie takes a sun reading.','“Warmer on the left.”'],
    night:['float','kite','Amelie tests a black kite.','The string gives it away.','cord'],
    wet:['shake','umbrella','Amelie shakes the umbrella.','Another cloud gets away.','cloud'],
    wind:['drift','ribbon','Amelie lets the ribbon climb.','“There’s the upstairs wind.”'],
    touch:['offer','ribbon','Amelie gives you a loose end.','“Can you feel it?”'],
    memory:[
      ['tag','ticket','Amelie clips a return ticket.','“I’m expecting the wind back.”','umbrella'],
      ['watch','umbrella','Amelie checks the corner.','Somebody there is looking up.']
    ]
  };

  duo('tamsin','chris',
    ['trade','paper','Tamsin finds two correct answers.','Chris has a question for each.','card'],
    ['signal','pen','Tamsin signals for a new word.','Chris has drawn a little bird.','drawing']);
  duo('tamsin','jaimie',['pass','pen','A red pen heads toward Jaimie.','“Just a pencil, please.”','pencil']);
  duo('tamsin','vanessa',['measure','ruler','Vanessa needs five extra rows.','Tamsin starts a new page.','book']);
  duo('tamsin','amelie',['same','paper','Tamsin opens the proof.','Amelie tests it for wind.','ribbon']);
  duo('tamsin','joel',['check','card','Tamsin underlines YOUR OFFICE.','Joel looks around.','key']);
  duo('tamsin','tadeg',['signal','sign','Tamsin calls for another minute.','Tadeg politely holds up five.','watch']);
  duo('tamsin','jami',['trade','envelope','Tamsin needs a word for “open.”','Jami offers the key.','key']);
  duo('tamsin','daniel',['same','book','Two bookmarks in one story.','Daniel’s on the wrong chapter.','bookmark']);
  duo('tamsin','janelle',['signal','card','Tamsin holds up the last word.','Janelle has the first one.','card']);
  duo('tamsin','andy',['throw','plane','Tamsin tests the paper stock.','Andy tests the wings.']);
  duo('chris','vanessa',
    ['check','card','Chris has two tickets.','Vanessa has one chair.','chair'],
    ['share','toast','They split the toast exactly.','“Who got more butter?”']);
  duo('chris','andy',['roll','ball','Chris rolls Andy a question.','“What if there’s no goal?”']);
  duo('chris','amelie',['teach','leaf','Chris lets a leaf drop.','Amelie tells the wind to wait.','ribbon']);
  duo('chris','tadeg',['pass','watch','Chris borrows a second.','Tadeg wants both hands back.']);
  duo('chris','jami',['trade','key','Two copies of the same key.','Jami insists this one’s happier.','key']);
  duo('chris','jaimie',['signal','paper','“There’s a question in back.”','Jaimie has two.','card']);
  duo('chris','daniel',['check','book','Chris points out a footnote.','Daniel finds a whole family.','pages']);
  duo('chris','janelle',['same','pie','Two volunteers for dessert.','Janelle has enough plates.','cake']);
  duo('chris','joel',['trade','pea','Joel wants something to plant.','Chris gets a pea in return.','seed']);
  duo('daniel','amelie',
    ['measure','cord','Daniel asks where the sky ends.','Amelie keeps paying out line.','kite'],
    ['signal','lamp','Daniel tries the lights.','Amelie signals from the roof.','flashlight']);
  duo('daniel','jaimie',
    ['trade','book','Daniel asks Jaimie for a name.','Jaimie sends back a description.','card'],
    ['same','paper','Both turn to the same page.','“Oh! That’s me.”','pages']);
  duo('daniel','janelle',['check','card','Janelle has a card for Daniel.','“Which Daniel?”','envelope']);
  duo('daniel','andy',['roll','ball','“Which one of us is on goal?”','Andy lets the ball decide.']);
  duo('daniel','tadeg',['same','watch','Daniel speeds up the hands.','Tadeg very gently slows them.','clock']);
  duo('daniel','jami',['pass','key','The key is for Daniel.','The label just says THAT ONE.']);
  duo('daniel','danielle',['check','card','The name tags are out again.','“That one’s missing two letters.”','pen']);
  duo('daniel','vanessa',['teach','ticket','Daniel points to his seat.','Vanessa points two rows back.','chair']);
  duo('jami','danielle',
    ['echo','key','Jami rattles the keys softly.','Danielle gets it on tape.','tape'],
    ['check','key','Jami waits with the key.','Danielle checks the far end.','flashlight']);
  duo('jami','janelle',['pass','cake','Jami saves a slice for Janelle.','“Happy nearly twelve.”','plate']);
  duo('jami','tadeg',['exchange','key','Jami has the key for the tower.','Tadeg has an armful of clocks.','clock']);
  duo('jami','jaimie',['check','key','“Jami, which key is this?”','Jaimie waves from the other end.','glove']);
  duo('jami','vanessa',['measure','ruler','Jami holds the door.','Vanessa measures the chair.','chair']);
  duo('jami','joel',['trade','key','Jami has an extra key.','Joel has an extra office.','card']);
  duo('jami','andy',['roll','coin','Andy calls heads.','Jami rolls it on its edge.']);
  duo('jami','amelie',['teach','cord','Jami tries a new knot.','Amelie can do it one-handed.','ribbon']);
  duo('danielle','vanessa',
    ['signal','lamp','Danielle finds the last row.','Vanessa adds one behind it.','chair'],
    ['echo','bell','One ring in the back.','Vanessa hears it in the front.','platebell']);
  duo('danielle','janelle',['signal','card','Danielle points to the clock.','Janelle signals ALMOST.','sign']);
  duo('danielle','joel',['pass','ticket','Danielle finds Joel a seat.','“You can see the door from it.”']);
  duo('danielle','tadeg',['duet','drum','Danielle drums on the table.','Tadeg comes in a second late.','spoon']);
  duo('danielle','jaimie',['copy','glove','Danielle bows to the back row.','Jaimie’s glove bows back.']);
  duo('danielle','andy',['teach','shoe','Andy tries a quiet entrance.','Danielle hears both shoes.','shoes']);
  duo('danielle','amelie',['signal','ribbon','A breeze from the far end.','Amelie blames the door.','fan']);
  duo('janelle','jaimie',
    ['trade','card','Janelle’s almost-birthday card.','Jaimie’s almost-thank-you note.','envelope'],
    ['share','cake','Jaimie asks for a little cake.','Janelle cuts two big slices.','pie']);
  duo('janelle','amelie',['throw','plane','Janelle sends a greeting.','Amelie calls for more runway.']);
  duo('janelle','andy',['trade','card','Andy accepts the invitation.','Janelle accepts the challenge.','paper']);
  duo('janelle','tadeg',['check','cake','Janelle lights an early candle.','Tadeg calls it close enough.','watch']);
  duo('janelle','vanessa',['pass','ticket','A ticket for Janelle.','“Seats for two, cake included.”']);
  duo('janelle','joel',['same','envelope','Joel and Janelle both brought mail.','Both addressed to Joel.']);
  duo('andy','amelie',
    ['race','plane','Andy challenges the wind.','Amelie backs the wind.','feather'],
    ['measure','cord','Andy wants one more foot.','Amelie lends him two.','clip']);
  duo('andy','tadeg',['roll','ball','Tadeg times the ball.','“I’m afraid that’s walking.”','watch']);
  duo('andy','jaimie',['throw','ball','Andy throws the soft one.','Jaimie catches it left-handed.','glove']);
  duo('andy','vanessa',['check','ball','Vanessa checks the seat number.','“No, that’s for the ball.”','ticket']);
  duo('andy','joel',['pass','pea','Andy finds a pea on the floor.','Joel checks it for roots.']);
  duo('joel','jaimie',['trade','envelope','Joel needs an invitation read.','Jaimie adds a careful YES.','card']);
  duo('joel','tadeg',['check','watch','Joel checks how long is left.','Tadeg saves him a minute.','clock']);
  duo('joel','amelie',['signal','leaf','Joel holds up a leaf.','Amelie calls a northerly wind.','ribbon']);
  duo('joel','vanessa',['same','chair','Joel saves Vanessa a seat.','Vanessa saves Joel a row.','ticket']);
  duo('tadeg','jaimie',['pass','watch','Tadeg lends Jaimie the watch.','“Two hands, both left.”','glove']);
  duo('tadeg','vanessa',['signal','clock','Tadeg signals five to go.','Vanessa opens another row.','chair']);
  duo('tadeg','amelie',['same','watch','Tadeg checks the time.','Amelie checks the sky.','cloud']);
  duo('vanessa','jaimie',['signal','ticket','Vanessa asks for the tickets.','Two very polite gloves appear.','glove']);
  duo('vanessa','amelie',['copy','fan','Vanessa fans a warm seat.','Amelie sends over a breeze.','ribbon']);
  duo('jaimie','amelie',['measure','glove','Jaimie holds the loose end.','Amelie starts a long blue seam.','thread']);

  thread('tadeg','jami','watch','Tadeg sets out the little watch.','Jami tries the little watch.','“The doors can wait a minute.”');
  thread('jami','joel','key','Jami tags a key with a red J.','Joel checks the key with the J.','“Could be any one of us.”');
  thread('joel','danielle','card','Joel writes a seat request.','Danielle grants Joel’s request.','“Anywhere near the peas.”');
  thread('danielle','vanessa','ticket','Danielle marks the last seat.','Vanessa finds the marked ticket.','“Better start another row.”');
  thread('vanessa','tamsin','paper','Vanessa pencils in another row.','Tamsin has the extra row.','“Needs one more sentence.”');
  thread('tamsin','chris','pen','Tamsin uncaps the red pen.','Chris has found the red pen.','“We’ll use both ends.”');
  thread('chris','jaimie','glove','Chris lays a glove on the table.','Jaimie finds the lost glove.','“He was out for a walk.”');
  thread('jaimie','daniel','book','Jaimie leaves one page marked.','Daniel turns to the marked page.','“That’s the person I meant.”');
  thread('daniel','janelle','envelope','Daniel addresses the envelope.','Janelle opens Daniel’s card.','It’s almost time.');
  thread('janelle','andy','cake','Janelle cuts a careful slice.','Andy got the corner slice.','“Two sides of icing!”');
  thread('andy','amelie','plane','Andy tests a paper wing.','Amelie catches the little plane.','“I know that fold.”');
  thread('amelie','tadeg','ribbon','Amelie knots a blue ribbon.','Tadeg ties it to the clock.','Now it tells the wind as well.');
})();
