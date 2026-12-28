/* On the Green Line a few everyday things tend to make the circuit
   faster than the tram does. The apple starts at the lunch counter. */
'use strict';
(()=>{
  const {solo,duo,thread}=FarmPassingData;
  solo.hayley={
    day:[
      ['choose','apple','Hayley chooses a red one.','“For the sound it makes.”','pear'],
      ['fold','napkin','Hayley makes a tiny pocket.','There’s room for a cherry.','cherry']
    ],
    morning:['shine','spoon','Hayley looks into the spoon.','“My ears are enormous!”'],
    night:['quiet','jar','Hayley saves a little light.','It just fits under the lid.'],
    wet:['open','bag','Hayley has a waterproof lunch.','It’s a whole cucumber.','cucumber'],
    touch:['offer','apple','Hayley holds up an apple.','“Hey. Listen to this one.”'],
    memory:[
      ['drift','plane','Hayley steadies the blue glider.','It flies at walking speed.'],
      ['watch','cloud','“See that one? Look up a bit.”','Hayley has found another wing.']
    ]
  };
  solo.emily={
    day:[
      ['measure','sandwich','Emily estimates the lunch break.','“About half a sandwich more.”','watch'],
      ['stack','plate','Emily piles up the dishes.','The small one goes underneath.','saucer']
    ],
    morning:['catch','egg','Emily tests the ceiling height.','The egg lands in her palm.'],
    night:['write','paper','A new name for the last meal.','Emily settles on “early lunch.”'],
    wet:['quiet','tea','Emily waits out a shower.','Plenty of room under here.'],
    touch:['offer','napkin','Emily has saved you a napkin.','It has two eyeholes.'],
    memory:[
      ['choose','pancakes','One for the blue plate.','Emily keeps the crisp one.','china'],
      ['count','pancakes','Emily counts up to twelve.','A thirteenth lands on top.']
    ]
  };
  solo.michelle={
    day:[
      ['repair','chair','Michelle levels a chair.','A folded menu does it.','card'],
      ['stitch','towel','Michelle mends a little tear.','A red cross on a tea towel.']
    ],
    morning:['grow','plant','Michelle turns the plant round.','“That’s your good side.”','flower'],
    night:['stack','box','Three boxes by the doorway.','Michelle has marked one MAYBE.'],
    wet:['step','boot','Michelle wriggles a wet boot.','A small lake starts a river.','drop'],
    touch:['offer','chair','Michelle nudges a chair over.','Just enough to get through.'],
    memory:[
      ['hang','sweater','Michelle holds up the sleeve.','“You can see it from the road.”','clip'],
      ['quiet','cushion','The cushion has a sunny stripe.','“Our window faces this way.”']
    ]
  };
  solo.rae={
    day:[
      ['inspect','clock','Rae compares two clocks.','“I’m going with this one.”','watch'],
      ['turn','sign','Rae changes the hours.','NOW and IN A MINUTE.']
    ],
    morning:['pour','kettle','Eight fifty-nine and a half.','Rae tips the kettle.','cup'],
    night:['quiet','jar','Rae screws a lid on the jar.','The very last bit of honey.'],
    wet:['tune','umbrella','Rae finds a rhythm in the rain.','Even the handle’s humming.'],
    touch:['signal','watch','Rae taps the watch face.','“Let’s give it another minute.”'],
    memory:[
      ['play','horn','Rae plays the three notes.','Somebody said yes.'],
      ['quiet','horn','Rae tests the echo again.','It keeps the last note.']
    ]
  };
  solo.madeleine={
    day:[
      ['pulse','bell','Madeleine rings half a chime.','The other half is still loose.'],
      ['write','ticket','Madeleine marks a way home.','“That line is for walking.”']
    ],
    morning:['mix','cup','Madeleine stirs out a rhythm.','Three short, one very long.'],
    night:['shine','lamp','Madeleine checks the far light.','She waves one back at it.'],
    wet:['turn','clock','Madeleine watches a drop fall.','“Almost exactly a second.”','drop'],
    touch:['offer','bell','Madeleine offers you the bell.','“Easy. It carries.”'],
    memory:[
      ['draw','drawing','Madeleine colors a square blue.','The waiting room gets a door.','chalk'],
      ['draw','drawing','Madeleine adds leafy curtains.','“We can live under the tree.”','leaf']
    ]
  };
  solo.jocelyn={
    day:[
      ['coil','cord','Jocelyn unwinds the handset.','“I have a longer answer.”','phone'],
      ['repair','wheel','Jocelyn bends to check a tire.','A nail? No. A button.','button']
    ],
    morning:['shake','key','Jocelyn has the morning keys.','All but one wake up.'],
    night:['turn','flashlight','Jocelyn checks the spare light.','“That’s the way back.”'],
    wet:['inspect','boot','A bit of gravel in the tread.','Jocelyn teases it out.','stick'],
    touch:['open','paper','Jocelyn unfolds the street plan.','“You have a minute?”','drawing'],
    memory:[
      ['float','boat','Jocelyn lets the tugboat run.','One tree farther every time.'],
      ['quiet','boat','The tugboat rests on the bank.','Jocelyn has the long version.']
    ]
  };
  solo.marjorie={
    day:[
      ['measure','watch','Marjorie has time to spare.','“Enough to make a second trip.”','ribbon'],
      ['write','card','A label for the spare wheel.','Marjorie writes FEELS LEFT OUT.']
    ],
    morning:['shine','china','Marjorie dries the best china.','A face in every cup.'],
    night:['warm','tea','Marjorie warms her fingers.','Twenty-five minutes to go.'],
    wet:['watch','umbrella','Marjorie points the handle up.','“The other end leaks.”'],
    touch:['offer','cookie','Marjorie fetched the biscuit tin.','“Try to leave me a corner.”'],
    memory:[
      ['grow','china','Marjorie has a windowsill cup.','A leaf just clears the rim.','leaf'],
      ['hold','china','The cup has two handles now.','Marjorie calls them ears.','cup']
    ]
  };
  solo.kara={
    day:[
      ['step','shoe','Kara tries someone else’s step.','“Oh, they have longer legs.”'],
      ['turn','record','Kara holds the record still.','The song keeps turning.']
    ],
    morning:['measure','lace','Kara evens out the laces.','One dance to a double knot.','shoe'],
    night:['play','record','Kara starts the last song.','A tune for walking home.'],
    wet:['step','boot','Kara dances the mud off.','It takes several turns.'],
    touch:['offer','record','Kara tips you the record sleeve.','“See? That’s your foot.”'],
    memory:[
      ['draw','paper','A little chalk line goes east.','Kara points the matching toe.','chalk'],
      ['hang','ribbon','Kara brings the two lines close.','They just touch.','ribbon']
    ]
  };
  solo.rachel={
    day:[
      ['count','photo','Rachel tries to count the faces.','“Does an ear count?”'],
      ['inspect','camera','Rachel inspects the viewfinder.','An eyebrow comes into focus.']
    ],
    morning:['wash','bowl','Rachel rinses a strip of film.','Morning appears at one end.','photo'],
    night:['shine','camera','Rachel is waiting for a flash.','She thinks she left it on a bus.'],
    wet:['quiet','photo','Rachel dries the picture.','The people in it are still wet.','towel'],
    touch:['wink','photo','Rachel holds up the last frame.','“Got you on the way out.”'],
    memory:[
      ['float','bowl','One floating bowl finds another.','Rachel keeps very still.','china'],
      ['inspect','peach','Rachel examines a peach.','“We’ll have to put it to a vote.”','hat']
    ]
  };
  solo.serina={
    day:[
      ['grow','plant','Serina turns over a leaf.','A whole audience of beetles.','beetle'],
      ['measure','twig','Serina checks a little branch.','“Tall enough for a nest.”','ruler']
    ],
    morning:['play','flower','Serina opens the early show.','One very attentive flower.'],
    night:['watch','lamp','Serina dims the little lamp.','“They sleep at this hour.”'],
    wet:['shake','leaf','Serina shakes the leaves out.','Another shower starts below.','drop'],
    touch:['offer','seed','Serina taps one seed loose.','“You saw the beginning.”'],
    memory:[
      ['quiet','cushion','Serina checks on the visitor.','Ladybird. Party of one.','beetle'],
      ['race','truck','Serina tests the rooftop road.','A good time for a small truck.','cushion']
    ]
  };
  solo.michael={
    day:[
      ['read','pages','Michael tries a word out loud.','“It’s longer with the wind.”'],
      ['write','book','Michael draws a short arrow.','“Same word, different street.”']
    ],
    morning:['turn','newspaper','Michael opens the paper.','The headlines take a full breath.'],
    night:['quiet','bookmark','Michael keeps a place by hand.','One finger for each language.','book'],
    wet:['turn','envelope','Michael checks the postmark.','“The city has washed away.”'],
    touch:['offer','paper','Michael slips you a blank page.','“In case it comes to us.”'],
    memory:[
      ['play','horn','Michael leaves an empty bar.','The canal takes its turn.'],
      ['hush','wool','Michael tries the low note.','The wool catches most of it.','hornbell']
    ]
  };
  solo.nazanin={
    day:[
      ['fold','paper','Nazanin creases the last corner.','“Now it has a place to sit.”','boat'],
      ['inspect','shell','Nazanin holds up a shell.','“That’s the third floor.”']
    ],
    morning:['watch','sparrow','A sparrow tries out one note.','Nazanin gives it a second.'],
    night:['play','flute','One last song for the stairs.','Every other note goes upstairs.'],
    wet:['float','sail','Nazanin lets a small sail go.','“The sea came up to see us.”'],
    touch:['offer','shell','Nazanin holds out the shell.','“Can you hear the balcony?”'],
    memory:[
      ['sip','tea','Nazanin has an extra slice.','A lemon from inside the house.','lemon'],
      ['shine','leaf','A palm print against the glass.','Nazanin holds a leaf beside it.']
    ]
  };

  duo('hayley','rae',
    ['roll','apple','Hayley rolls an apple to Rae.','“If it stops it’s yours.”'],
    ['pourtwo','mug','Rae asks for another minute.','Hayley pours one.','tea']);
  duo('hayley','michelle',
    ['check','apple','A bruise on Hayley’s apple.','Michelle has a little patch.','patch'],
    ['signal','chair','Hayley saves an end seat.','Michelle saves the other end.','chair']);
  duo('hayley','serina',['trade','apple','Hayley sends over the red one.','Serina sends back the seeds.','seed']);
  duo('hayley','emily',
    ['share','sandwich','Emily asks for half.','Hayley takes the middle out.'],
    ['throw','pancakes','Hayley calls for the next stack.','Emily makes a daring catch.','plate']);
  duo('hayley','rachel',['check','pear','Rachel takes the pear’s portrait.','Hayley wants two copies.','camera']);
  duo('hayley','kara',['teach','apple','Kara is learning a new balance.','Hayley lets go first.','apple']);
  duo('hayley','marjorie',['pass','napkin','Hayley offers a soft landing.','Marjorie unpacks the china.','china']);
  duo('emily','serina',
    ['same','pancakes','Serina brings a lunch guest.','Emily puts out a tiny plate.','snail'],
    ['trade','spoon','Emily needs a spoon back.','Serina has planted it.','leaf']);
  duo('emily','kara',['copy','plate','Kara tries to copy Emily’s turn.','A standing ovation for the plate.','record']);
  duo('emily','michelle',['measure','ruler','“How many people for lunch?”','Michelle measures in chairs.','chair']);
  duo('emily','rachel',['signal','cake','Emily holds her breath.','Rachel gets the icing in focus.','camera']);
  duo('emily','nazanin',['pourtwo','tea','Emily has brought the tea.','Nazanin adds a little music.','cup']);
  duo('emily','jocelyn',['check','bun','Emily pats a very round bun.','Jocelyn checks the pressure.','wheel']);
  duo('michelle','rae',
    ['exchange','key','Michelle has the wrong key.','Rae has another wrong key.','key'],
    ['same','jar','Rae has brought the lids.','“What are the odds?”','tin']);
  duo('michelle','serina',['pass','cushion','Michelle lends a spare cushion.','Serina checks under it for eggs.']);
  duo('michelle','nazanin',['trade','box','Michelle needs to move the sea.','Nazanin starts with a shell.','shell']);
  duo('michelle','jocelyn',['signal','box','Michelle says it needs wheels.','Jocelyn has a matching pair.','wheel']);
  duo('michelle','rachel',['teach','photo','Michelle shows one good angle.','Rachel has eight.','camera']);
  duo('michelle','marjorie',['same','box','A box marked FRAGILE.','Marjorie makes a nest inside.','towel']);
  duo('michelle','kara',['copy','chair','Kara copies Michelle’s chair lift.','Both ask what it’s called.']);
  duo('rae','madeleine',
    ['echo','bell','Rae rings in the hour.','Madeleine adds the minutes.','platebell'],
    ['check','watch','Rae is three minutes ahead.','Madeleine asks what it’s like.','clock']);
  duo('rae','michael',['duet','horn','Rae takes the high part.','Michael makes up the words.','book']);
  duo('rae','rachel',['signal','bell','One ring for a portrait.','Rachel poses with the camera.','camera']);
  duo('rae','serina',['trade','jar','Rae sends a jar with a hole.','Serina sends it back in bloom.','flower']);
  duo('rae','jocelyn',['echo','bell','Rae rings the bell for service.','Jocelyn answers with the horn.','horn']);
  duo('madeleine','marjorie',
    ['check','clock','“How much time have I got?”','Marjorie decides it’s enough.','watch'],
    ['pass','card','Madeleine leaves instructions.','Marjorie follows the arrows.']);
  duo('madeleine','michael',['duet','bell','Madeleine rings twice.','Michael translates. “Get on.”','notebook']);
  duo('madeleine','jocelyn',['measure','cord','Madeleine measures the delay.','Jocelyn blames a loose wire.','cord']);
  duo('madeleine','kara',['teach','bell','Madeleine counts out the bells.','Kara steps between them.','shoe']);
  duo('jocelyn','marjorie',
    ['roll','wheel','Jocelyn sends a wheel ahead.','“Marjorie, stop that one!”'],
    ['trade','watch','Jocelyn takes the early shift.','Marjorie promises fresh tea.','tea']);
  duo('jocelyn','rachel',['signal','wheel','Jocelyn holds the wheel still.','Rachel gets the whole sunset.','camera']);
  duo('jocelyn','kara',['measure','cord','Kara tries a travelling turn.','Jocelyn feeds out the cable.','lace']);
  duo('jocelyn','nazanin',['pass','boat','Jocelyn sends Nazanin a boat.','“Is it meant to go backwards?”']);
  duo('marjorie','rachel',['same','china','Marjorie stacks the cups.','Rachel lines up the handles.','camera']);
  duo('marjorie','michael',['teach','cup','Marjorie points at a cup.','Michael has three words for it.','notebook']);
  duo('kara','rachel',
    ['copy','shoe','Kara shows a little half turn.','Rachel gets the other half.','photo'],
    ['signal','record','Kara hasn’t moved in a minute.','Rachel takes the picture at last.','camera']);
  duo('kara','michael',
    ['echo','shoe','Kara tries a step in three.','Michael’s word has four beats.','book'],
    ['teach','ribbon','Michael follows the ribbon.','“You’re meant to step over it.”','lace']);
  duo('kara','serina',['copy','shoe','Kara waits for the big finish.','Serina’s snail takes a bow.','snail']);
  duo('rachel','serina',['pass','photo','Rachel has a group photograph.','Serina names each little plant.']);
  duo('rachel','michael',['trade','photo','A face in the corner of a print.','Michael’s written the caption.','card']);
  duo('serina','nazanin',['same','plant','Serina brings the audience.','Nazanin gives them a concert.','flute']);
  duo('michael','nazanin',['duet','book','Michael leaves out the hard word.','Nazanin sings it.','flute']);

  thread('hayley','emily','apple','Hayley picks a cooking apple.','Emily has thin slices of apple.','“We can put these on anything.”');
  thread('emily','michelle','napkin','Emily folds a paper napkin.','Michelle tucks in Emily’s napkin.','The wobbly chair sits level.');
  thread('michelle','rae','chair','Michelle sets one good chair out.','Rae tries Michelle’s chair.','“Good. I can see over the top.”');
  thread('rae','madeleine','bell','Rae tries a bell in C.','Madeleine has found the bell.','“It rings in B in the rain.”');
  thread('madeleine','jocelyn','ticket','Madeleine clips a test ticket.','Jocelyn checks the test ticket.','“Ah, the hole is on the move.”');
  thread('jocelyn','marjorie','wheel','Jocelyn sets out a spare wheel.','Marjorie has the wheel ready.','“You never know.”');
  thread('marjorie','kara','ribbon','Marjorie knots a long ribbon.','Kara has untied the ribbon.','She needs all of it for a turn.');
  thread('kara','rachel','shoe','Kara has polished one shoe.','Rachel lines up a photograph.','“I can see myself in that shoe.”');
  thread('rachel','serina','photo','Rachel prints the last frame.','Serina has the last frame.','“I planted that tree!”');
  thread('serina','michael','leaf','Serina tucks a leaf in a book.','Michael has found the leaf.','“That’s more of a definition.”');
  thread('michael','nazanin','paper','Michael writes out the long word.','Nazanin is humming syllables.','The last one goes up an octave.');
  thread('nazanin','hayley','lemon','Nazanin has one lemon to spare.','Hayley slices the lemon.','“Keeps the apple bright.”');
})();
