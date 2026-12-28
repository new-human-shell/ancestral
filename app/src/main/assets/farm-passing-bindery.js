/* Sometimes a margin starts on one side of the Bookbindery and
   doesn't end until the far end of the dinner table. */
'use strict';
(()=>{
  const {solo,duo,thread}=FarmPassingData;
  solo.charles={
    day:[
      ['read','notebook','Charles reads the new page aloud.','A gate number sneaks in.'],
      ['shake','headsets','Charles checks the headphones.','“That’s where my sentence went.”']
    ],
    morning:['fold','ticket','Charles tries a boarding pass.','It makes a tolerable plane.','plane'],
    night:['quiet','phone','Charles cups the receiver.','A whole airport goes quiet.'],
    wet:['watch','drop','Charles listens to the roof.','“Is that our flight?”'],
    touch:['offer','headsets','Charles offers you one ear.','“Start when the noise stops.”'],
    memory:[
      ['tune','can','Charles taps out a bass line.','Even the handle hums along.'],
      ['play','hornbell','Charles plays a little variation.','The geraniums get the encore.','flower']
    ]
  };
  solo.max={
    day:[
      ['turn','book','Max looks for a back cover.','“I did it again.”'],
      ['measure','scissors','Max checks the margin twice.','“That’s the bit I want to keep.”','ruler']
    ],
    morning:['count','card','Max weighs two new titles.','The shorter one feels heavier.'],
    night:['read','pages','Max reads a page from each end.','Just one left in the middle.'],
    wet:['fold','paper','Max catches a damp corner.','It makes its own bookmark.','bookmark'],
    touch:['offer','book','Max offers you the second front.','“That’s a fine place to start.”'],
    memory:[
      ['watch','chair','Max checks the weather.','The view is better sitting down.'],
      ['quiet','newspaper','Max folds the newspaper shut.','No news allowed by the pool.','towel']
    ]
  };
  solo.tracy={
    day:[
      ['read','pages','Tracy has a whole page free.','“Wait. Give me a second.”'],
      ['press','paper','Tracy tests the new ink.','One bright print on a thumb.','marker']
    ],
    morning:['sip','mug','Tracy lets the press warm up.','“Me too.”'],
    night:['sleep','book','Tracy tries one more paragraph.','A finger saves the line.'],
    wet:['shine','jar','Tracy sets a jar by the leak.','“We’ll put that to use.”'],
    touch:['offer','bookmark','Tracy lends you a strip of paper.','“Hold my place?”'],
    memory:[
      ['grow','jar','The vine has moved again.','Tracy has a much bigger jar.','fern'],
      ['coil','twig','Tracy unwinds the washing line.','The curly half stays green.','leaf']
    ]
  };
  solo.eva={
    day:[
      ['open','book','Eva checks the dictionary.','A petal under P.','petal'],
      ['write','card','Eva has one more line to fill.','She leaves it for the reader.']
    ],
    morning:['count','bookmark','Eva sorts the bookmarks.','“Ready for a fresh start.”'],
    night:['quiet','lamp','Eva turns a lamp toward the aisle.','A little room to read by.'],
    wet:['stitch','patch','Eva saves a damp book cover.','It gets a little cloth spine.'],
    touch:['offer','card','Eva has a card for next time.','The due date’s in pencil.'],
    memory:[
      ['warm','pancakes','Eva checks underneath.','Crisp side, as usual.'],
      ['pulse','platebell','A little ring from Eva.','Breakfast gets a second sitting.']
    ]
  };
  solo.kira={
    day:[
      ['inspect','drawing','Kira compares the two views.','“Those are the same stairs!”','photo'],
      ['measure','ruler','Kira checks the old doorway.','A little taller than the tree.','twig']
    ],
    morning:['watch','sun','Kira faces the morning light.','“That’s where the clock was.”'],
    night:['shine','lamp','Kira tests a lantern.','The steps appear one by one.'],
    wet:['step','boot','Kira checks the pattern of mud.','“There’s the old path.”'],
    touch:['offer','photo','Kira turns a picture your way.','“See yourself in that door?”'],
    memory:[
      ['count','ball','Kira lays out two more colors.','Two new players on the lawn.'],
      ['kick','ball','Kira tries the low way around.','It slips under the last hoop.','hoop']
    ]
  };
  solo.linn={
    day:[
      ['inspect','sign','Linn looks through a letter.','“You’d fit through the O.”'],
      ['shine','lamp','Linn shifts the stage light.','The shadow gets a speaking part.']
    ],
    morning:['shake','case','Linn shakes the costume case.','A moon rolls out.','moon'],
    night:['pulse','lamp','The light comes up slowly.','Linn bows to an empty house.'],
    wet:['tune','tin','Linn gets the rain on cue.','“Hold it right there.”'],
    touch:['offer','moon','Linn hands you the little moon.','“Hold it up by the string.”'],
    memory:[
      ['count','tin','Linn taps the three buckets.','A tune from tallest to shortest.'],
      ['play','broom','Linn pauses between knocks.','A floorboard answers back.']
    ]
  };
  solo.kathy={
    day:[
      ['write','plate','Kathy writes around the rim.','The last line curls underneath.','pen'],
      ['count','spoon','Kathy counts the spoons twice.','“There’s always room for one.”']
    ],
    morning:['fold','napkin','Kathy tests a new fold.','A little sail takes shape.','sail'],
    night:['warm','soup','Kathy stirs the last bowl.','“I’ll wait till you’re through.”'],
    wet:['float','duck','Kathy lets a little duck loose.','The puddle has a tenant.'],
    touch:['offer','chair','Kathy moves your chair along.','“We can turn the table.”'],
    memory:[
      ['race','boat','Kathy pilots the little ferry.','The city has drifted west.','duck'],
      ['quiet','boat','Kathy pulls the ferry in.','Halfway is a fine place to sit.']
    ]
  };
  solo.diana={
    day:[
      ['write','paper','Diana tries a long sentence.','“I ran out of street.”'],
      ['turn','envelope','Diana weighs the reply.','It needs one more stamp.']
    ],
    morning:['step','shoes','Diana sets off on a new letter.','A very short first word.'],
    night:['quiet','envelope','Diana has come to the last line.','One more walk before the end.'],
    wet:['fold','paper','Diana folds the dry part in.','Every word fits.','envelope'],
    wind:['float','kite','Diana tries a little silk.','Her hand lifts with it.','cord'],
    touch:['offer','envelope','Diana points to the far box.','“See you at the other end.”'],
    memory:[
      ['stitch','fabric','Diana follows the crooked seam.','A stripe of sky-blue silk.'],
      ['measure','cord','Diana saves a length of line.','Just room for two hands.','kite']
    ]
  };
  solo.jenni={
    day:[
      ['open','basket','Jenni has a full lunch basket.','“You have five minutes?”','bun'],
      ['draw','book','Jenni draws beside the name.','A little pear, with a leaf.','pen']
    ],
    morning:['hold','toast','Jenni brings an extra corner.','“In case anybody’s late.”','half'],
    night:['quiet','basket','Jenni packs the basket for home.','One last slice for the walk.','bread'],
    wet:['shine','snail','Jenni checks a damp shell.','“You can stay till tomorrow.”'],
    touch:['offer','pear','Jenni has picked a green pear.','It’s just beginning to give.'],
    memory:[
      ['grow','wood','Jenni checks in at the log.','Full house tonight.','beetle'],
      ['tag','sign','Jenni straightens the hotel sign.','A snail moves in.','snail']
    ]
  };

  duo('kathy','jenni',
    ['pass','basket','Kathy clears a place for lunch.','Jenni needs the whole table.','plate'],
    ['share','toast','Jenni likes the corner.','Kathy gives her two.']);
  duo('kathy','max',
    ['measure','napkin','Kathy needs a longer tablecloth.','Max has saved both ends.','ruler'],
    ['check','plate','Kathy reads from a plate.','“Max, can I lose a word?”','scissors']);
  duo('kathy','kira',['trade','pear','Kathy sends Kira a pear.','Kira returns a drawing of it.','drawing']);
  duo('kathy','diana',['measure','ribbon','Diana measures a sentence.','Kathy has plates to spare.','plate']);
  duo('kathy','tracy',['pass','plate','Kathy has saved Tracy a plate.','A good place for a book.','book']);
  duo('kathy','eva',['teach','napkin','Kathy tries a napkin fold.','Eva makes it into a bookmark.','bookmark']);
  duo('kathy','charles',['duet','spoon','Kathy raps a spoon on a plate.','Charles announces dinner.','headsets']);
  duo('kathy','linn',['signal','plate','Kathy holds up a white plate.','Linn raises a matching moon.','moon']);
  duo('jenni','tracy',
    ['share','sandwich','Jenni asks for five minutes.','Tracy makes it ten.'],
    ['same','basket','Tracy hid a book in the basket.','Jenni has packed it a lunch.','book']);
  duo('jenni','max',['trade','bread','Jenni brings the two end pieces.','Max has a use for both.','book']);
  duo('jenni','eva',['exchange','toast','Two corners of toast for Eva.','“I’ll press them under T.”','book']);
  duo('jenni','diana',['check','pear','Jenni offers a little snack.','Diana writes a five-line review.','paper']);
  duo('jenni','charles',['same','bun','Jenni makes a boarding call.','“Last bun for Charles.”','ticket']);
  duo('jenni','kira',['roll','pear','Jenni rolls a pear to Kira.','It finds the low spot.']);
  duo('jenni','linn',['signal','basket','Linn gives the light cue.','Jenni opens the basket.','lamp']);
  duo('eva','diana',
    ['pass','envelope','Eva sends a blank envelope.','Diana takes it for a walk.'],
    ['copy','book','They both mark the page.','“After you.”','bookmark']);
  duo('eva','max',['trade','book','Eva offers the first half.','Max has another first half.','book']);
  duo('eva','kira',['check','bookmark','Eva finds a little staircase.','Kira knows where it leads.','drawing']);
  duo('eva','tracy',['pass','book','Eva slips Tracy a short book.','“One tea break long.”','mug']);
  duo('eva','charles',['echo','platebell','Eva rings for a late reader.','Charles calls the flight home.','headsets']);
  duo('eva','linn',['signal','book','Eva holds the book up higher.','Linn gives it a little light.','lamp']);
  duo('tracy','max',['pass','pages','The fresh pages go to Max.','Tracy asks for the ending.']);
  duo('tracy','diana',['measure','ruler','Tracy checks the line length.','Diana needs another block.','ribbon']);
  duo('tracy','kira',['teach','paper','Kira traces an old doorway.','Tracy finds the line of a roof.','pencil']);
  duo('tracy','charles',['signal','headsets','“I can’t hear a word!”','Charles gives a thumbs up.','clip']);
  duo('tracy','linn',['same','paper','Tracy holds up a blank page.','Linn projects a tiny sunrise.','sun']);
  duo('max','kira',['check','book','Max considers a third cover.','Kira suggests a door.','photo']);
  duo('max','linn',['pass','sign','Max has a large question mark.','Linn has the perfect spot.','lamp']);
  duo('max','diana',['trade','paper','Diana’s sentence came in two.','Max joins the ends.','thread']);
  duo('max','charles',['check','ticket','Max asks for the last flight.','“Page thirty. Near the top.”','pages']);
  duo('charles','diana',['signal','plane','A paper plane from Charles.','Diana signals the landing.','flag']);
  duo('charles','kira',['same','ticket','Charles calls out a gate.','Kira has a picture of it.','photo']);
  duo('charles','linn',['duet','headsets','Charles reads out the arrivals.','Linn gives each one a fanfare.','bell']);
  duo('linn','kira',['check','lamp','Linn lights up the old stairs.','“There’s one more!”','photo']);
  duo('linn','diana',['copy','moon','Diana walks as far as the moon.','Linn gives it a little lift.','shoe']);
  duo('diana','kira',['signal','envelope','Diana sends word from the sea.','Kira holds up an old view.','photo']);

  thread('charles','tracy','headsets','Charles turns the volume down.','Tracy takes the headphones off.','“Now I know how the story ends.”');
  thread('tracy','kira','paper','Tracy saves the palest sheet.','Kira holds it to the window.','A doorway shows right through.');
  thread('kira','jenni','pear','Kira picks the greenest pear.','Jenni has saved the green pear.','“Tomorrow I think.”');
  thread('jenni','eva','toast','Jenni cuts off the corners.','Eva checks under T.','Two little corners of toast.');
  thread('eva','diana','envelope','Eva puts a stamp on a spare.','Diana pockets the spare stamp.','Time for another sentence.');
  thread('diana','charles','drawing','Diana sketches the shortest walk.','Charles takes a shortcut.','“I’ve made the flight!”');
  thread('max','linn','sign','Max draws a big question mark.','Linn hangs the question mark.','It’s the right shape for a hook.');
  thread('linn','kathy','moon','Linn brings down the wooden moon.','Kathy has the moon on the table.','“It makes a nice serving spoon.”');
  thread('kathy','max','napkin','Kathy hems a little tablecloth.','Max has the little tablecloth.','“A cover that goes all the way.”');
})();
