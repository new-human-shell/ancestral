/* The hours between appointments on Station Row. Each second outing
   on Number Zero has four possible little consequences here. They can
   turn up at work or on a different shift in somebody else's room. */
'use strict';
(()=>{
  const {solo,duo,thread}=FarmPassingData;
  solo.debbie={
    day:[
      ['write','sign','Debbie makes a new sign.','IT WAS LIKE THAT WHEN I GOT HERE.','marker'],
      ['count','paper','Three copies for the printer.','One to fan herself with.'],
      ['step','snail','A snail cuts in line.','Debbie waves it through.']
    ],
    morning:['stack','toast','Debbie files her toast by color.','“That’s as brown as it gets.”','bread'],
    night:['fold','receipt','Debbie folds the closing figures.','A very good little boat.','boat'],
    wet:['wash','shoe','A mud print on Debbie’s shoe.','She tries to match it.','brush'],
    fog:['inspect','watch','Debbie checks her watch twice.','“I like it when the ones line up.”'],
    wind:['catch','paper','The last sheet gets away.','She catches it with her elbow.'],
    touch:['offer','sign','Debbie turns her sign around.','IT’S YOU.'],
    memory:[
      ['hang','chair','Debbie is measuring a chair.','“Do your feet touch the ground?”','ruler'],
      ['stitch','sweater','Two new stitches on the sweater.','“Tuesday’s in there somewhere.”']
    ],
    again:[
      ['shine','shoe','Debbie holds up a shoe.','“These ugly enough to win?”'],
      ['tag','card','Debbie takes out the spare card.','“For anybody who comes alone.”','chair'],
      ['step','bag','The bag waits by the gate.','“I walk in with the new ones.”'],
      ['write','chalkboard','Debbie adds another excuse.','WAS WATCHING THE TURTLE.','chalk']
    ]
  };
  solo.breezy={
    day:[
      ['tune','headsets','Breezy plays back the room.','“Whose stomach is that?”'],
      ['mix','cup','Breezy tries to stir silently.','The spoon has other plans.'],
      ['write','card','An ad for three seconds of quiet.','Breezy takes a very deep breath.']
    ],
    morning:['sip','mug','Breezy takes a test sip.','“Okay. You can ask me now.”'],
    night:['read','newspaper','Breezy reads the sports page.','Each team gets its own voice.'],
    wet:['play','tin','Rain on an empty tin.','“That’s our new station ID.”'],
    wind:['catch','scarf','Her scarf makes a break for it.','Breezy catches the middle.'],
    touch:['wink','tape','Breezy holds up a cassette.','“I left your laugh in.”'],
    memory:[
      ['press','clay','Breezy makes room for a thumb.','“Everybody gets a turn.”','stick'],
      ['quiet','bowl','Breezy covers the bowl.','There’s time to come back to it.','towel']
    ],
    again:[
      ['turn','sign','Breezy tests the sign.','“NOW still works.”'],
      ['step','shoes','Breezy nudges her shoes over.','There’s room here in the sun.'],
      ['open','ticket','Breezy knows the bus timetable.','“And at 2.14, the orange cat.”','orangeCat'],
      ['draw','paper','Breezy draws the cups again.','“Can you do the steam?”','pen']
    ]
  };
  solo.erin={
    day:[
      ['measure','ruler','Erin measures her own reach.','“Well, that explains a lot.”','clip'],
      ['write','ticket','Erin numbers the loose tickets.','Two of them get a seven.'],
      ['turn','key','Erin turns over a brass key.','“Oh, I have the other side.”']
    ],
    morning:['pour','thermos','Erin pours a little too much.','“Take the top half?”','cup'],
    night:['step','shoes','Erin taps the toe of each shoe.','Only one echoes.'],
    wet:['grow','boot','One boot has a little garden.','“I was wondering where that went.”','leaf'],
    snow:['inspect','mitten','Erin estimates the lost weight.','“Three snowflakes. Maybe four.”'],
    touch:['count','key','Erin counts the keys twice.','“Here, listen to this one.”'],
    memory:[
      ['play','shoe','Erin gets the first step wrong.','Right on purpose.'],
      ['quiet','chair','Erin takes a breather.','One heel is still dancing.','shoe']
    ],
    again:[
      ['draw','drawing','Erin adds another footprint.','The page has run out of floor.','pen'],
      ['step','shoe','Heel, toe. A little turn.','“Again? Oh, I hoped so.”'],
      ['turn','sign','Erin holds up her sign.','YES, YOU. TURN AROUND.'],
      ['turn','key','A click from the old latch.','“I can do one more.”']
    ]
  };
  solo.sakura={
    day:[
      ['inspect','card','Sakura reads the sign sideways.','“Oh! It’s dinner either way.”'],
      ['choose','plum','Sakura chooses the bigger plum.','The other stays in her pocket.','plum'],
      ['drift','petal','A petal falls into her sleeve.','She keeps very still.']
    ],
    morning:['shine','shoes','Sakura has polished her shoes.','“It’s a very long walk to lunch.”'],
    night:['shake','bag','Sakura tests a paper bag.','The last cookie has broken in two.','half'],
    wet:['float','boat','Sakura tries out a paper boat.','The first puddle is too shallow.'],
    fog:['watch','feather','“I think the river’s still there.”','A feather arrives as proof.'],
    touch:['fold','paper','Sakura folds a tiny river.','She gives it a bend.','ribbon'],
    memory:[
      ['float','feather','Sakura lets a feather choose.','Her feet are ready to follow.'],
      ['measure','cake','Sakura measures the last slice.','“Enough for the end seat.”','spoon']
    ],
    again:[
      ['hang','pattern','Sakura unrolls a strip of paper.','A whole street of wallpaper.','clip'],
      ['watch','paper','Sakura holds up a spotless map.','“That’s right where we are.”'],
      ['open','cookie','Sakura snaps a biscuit in two.','“Ready?”','half'],
      ['sip','tea','Sakura dips the last crumb.','“Don’t breathe.”','chip']
    ]
  };
  solo.avery={
    day:[
      ['read','ticket','Avery reads two ticket stubs.','“Oh. Same movie.”'],
      ['draw','paper','Avery draws a little moustache.','“That’s the whole second act.”','pen'],
      ['turn','record','Avery looks through the hole.','Now everything’s in widescreen.']
    ],
    morning:['hold','egg','Avery is watching an egg.','“It’s just getting good.”','toast'],
    night:['warm','mug','The credits go by in the glass.','Avery waits for the very end.'],
    wet:['shine','glass','Avery peers through the water.','“You look amazing in this.”'],
    wind:['catch','ticket','One ticket blows up into the air.','Avery applauds its return.'],
    touch:['offer','photo','Avery has a picture for you.','It’s a picture of the picture.'],
    memory:[
      ['choose','tomato','Avery holds up a small tomato.','“Which half has more summer?”','half'],
      ['grow','plant','Avery checks a leaning plant.','“This one gets the sunny step.”','tomato']
    ],
    again:[
      ['grow','seed','Avery counts the new leaves.','“Look. There’s two already.”','leaf'],
      ['shine','plate','Avery has two plates ready.','“We can always do this again.”','tomato'],
      ['measure','plant','Avery measures the gap.','“One more pot would fit.”','plant'],
      ['turn','sign','Avery updates the price board.','CUCUMBERS. TEN MINUTES EACH.','cucumber']
    ]
  };
  solo.leda={
    day:[
      ['inspect','photo','Leda checks a slide upside down.','“Oh. That actually helps.”'],
      ['read','notebook','Leda reads a pencilled question.','She gives it a whole new page.'],
      ['stack','cup','Leda stacks the empty cups.','A subject for another week.']
    ],
    morning:['write','book','Leda marks a place at the back.','“That’s where we’ll start.”','bookmark'],
    night:['quiet','pages','Leda lets the last page lie open.','She’s still on the first line.'],
    fog:['shine','photo','Leda checks the fog on the slide.','“Oh, good. That’s outside.”'],
    wet:['fold','paper','Leda dries the bottom corner.','“There. I saved the footnote.”','book'],
    touch:['offer','pencil','Leda passes you her pencil.','“Let’s have the silly question.”'],
    memory:[
      ['measure','cord','Leda spaces two fingers apart.','“One more board than last week.”','ruler'],
      ['read','pages','Leda marks a tide line.','“It’s crept up to chapter two.”','bookmark']
    ],
    again:[
      ['count','cord','Another knot in the cord.','“One for every length.”'],
      ['turn','card','A different way across the pool.','Leda traces the bend again.'],
      ['quiet','pages','A loose page in the book.','Leda slips it back in.'],
      ['write','bookmark','Leda writes on the back.','“Now I can find it both ways.”','pen']
    ]
  };
  solo.isha={
    day:[
      ['inspect','camera','Isha peers through the finder.','“Who put that hand there?”'],
      ['repair','laptop','Isha tilts the laptop.','“I’m looking for a loose idea.”','pen'],
      ['turn','photo','Isha turns a photograph over.','“This side came out great.”']
    ],
    morning:['shine','phone','Isha shows off a blurry cat.','“Bad picture. Excellent cat.”'],
    night:['pulse','laptop','The green light blinks twice.','Isha blinks back.'],
    wet:['inspect','drop','Isha photographs one raindrop.','“The whole street’s in there.”','camera'],
    wind:['catch','photo','Isha has hands full of pictures.','One gets a short flight.'],
    touch:['offer','camera','Isha hands you the camera.','“Your turn. Get my good elbow.”'],
    memory:[
      ['quiet','horn','Isha blows one very low note.','A little shade for the whole row.'],
      ['play','hornbell','An answering note from Isha.','One for each light on the block.']
    ],
    again:[
      ['play','horn','Isha plays a familiar phrase.','“Again?”'],
      ['quiet','tape','Isha listens all the way through.','Her fingers keep sliding.'],
      ['shine','brass','Isha polishes the little bell.','“Keep an eye out for me.”'],
      ['tune','horn','Isha counts out twenty notes.','“Two more hands, please.”']
    ]
  };

  // Every pair below actually shares at least one shift. Neither the
  // bus nor the people wait at a different address for this to happen.
  duo('debbie','breezy',
    ['exchange','paper','Debbie hands Breezy a correction.','“You can’t spell a cough!”','tape'],
    ['duet','bell','Debbie rings for the next person.','Breezy is the next person.','hornbell'],
    ['share','cookie','One cookie left between them.','They both choose the bigger half.'],
    ['signal','watch','Debbie signals ten seconds.','Breezy fills twelve.','headsets']);
  duo('debbie','avery',
    ['pass','ticket','Debbie saved Avery a seat.','“Behind the shortest person.”'],
    ['teach','sign','Avery reads Debbie’s instructions.','“I have to do all that to sit?”','chair']);
  duo('debbie','isha',
    ['same','photo','Two pictures of the same turtle.','Isha’s has a thumb in it.'],
    ['echo','bell','Two bells, a little out of step.','Debbie insists she’s right.','platebell']);
  duo('debbie','erin',
    ['measure','ruler','Erin checks Debbie’s arm span.','“Good. You can carry those.”','clip'],
    ['pass','tea','Debbie passes the tea along.','Erin tests it with one finger.']);
  duo('debbie','leda',
    ['trade','paper','Leda corrects an instruction.','Debbie corrects the correction.','pen'],
    ['copy','fan','Debbie fans the heated debate.','Leda borrows the idea.','paper']);
  duo('breezy','avery',
    ['duet','headsets','Breezy tries some new credits.','“And in the role of corn …”','record'],
    ['pass','pie','Avery asked for a small piece.','Breezy has seen smaller plates.']);
  duo('breezy','isha',
    ['check','camera','Breezy photographs a microphone.','Isha records a camera.','headsets'],
    ['echo','cup','A note from an empty cup.','Isha gets the lower one.','mug']);
  duo('erin','isha',
    ['signal','ruler','Erin holds up a ruler.','Isha shoots the empty space.','camera'],
    ['roll','coin','Erin rolls Isha a lucky coin.','“Measure the wobble!”','watch']);
  duo('erin','sakura',
    ['pass','feather','Sakura gets the lightest parcel.','“Can you weigh one more?”'],
    ['measure','cake','Erin divides a cake exactly.','Sakura takes the icing.','ruler']);
  duo('erin','avery',
    ['trade','ticket','Erin wants the exact runtime.','Avery sends back a watch.','watch'],
    ['roll','apple','A little rolling audition.','Avery asks for more feeling.']);
  duo('erin','leda',
    ['measure','ruler','“How long is the question?”','Leda starts at the other end.','pen'],
    ['pourtwo','tea','Erin pours one for each of them.','The quiet lasts half a cup.','mug']);
  duo('sakura','leda',
    ['trade','leaf','Sakura needs a second opinion.','“Yes. That is a small salad.”','plate'],
    ['teach','drawing','Leda copies Sakura’s last stroke.','Two rivers, one very long bridge.','pencil']);
  duo('sakura','avery',
    ['same','cake','They both brought dessert.','“It’s a very good sign.”','pie'],
    ['throw','plane','Sakura tries a paper airplane.','Avery supplies the engine noise.']);
  duo('isha','avery',
    ['check','camera','Avery blinks at the wrong time.','“Keep it. I look mysterious.”','photo'],
    ['pass','photo','Isha has a new close-up.','Avery wants to meet the elbow.']);

  // A transient prop can finish a thought across two ordinary visits.
  thread('debbie','breezy','sign','Debbie taps the little red sign.','Breezy has seen the sign.','“It says I’m on in ten!”');
  thread('breezy','debbie','tape','Breezy rewinds the second take.','Debbie hears the second take.','“That was my stomach.”');
  thread('erin','sakura','ruler','Erin puts a ruler by the cake.','Sakura has borrowed the ruler.','“Nope. Enough for one.”');
  thread('sakura','leda','leaf','Sakura sets a leaf aside.','Leda marks the place with a leaf.','“It’s the chapter on trees.”');
  thread('leda','isha','photo','Leda takes a slide out to clean.','Isha looks at the clean slide.','“That smudge is the moon.”');
  thread('isha','avery','photo','Isha has a print for the cinema.','Avery has framed the new print.','The credits get a little longer.');
  thread('avery','erin','ticket','Avery tears a narrow ticket.','Erin has the narrow ticket.','“It’s an aisle seat.”');
})();
