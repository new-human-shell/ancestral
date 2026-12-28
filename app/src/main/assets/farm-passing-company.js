/* A book on the bus, a spare cup, a lamp left low. These follow
   existing story choices. Mark still goes in when the pager rings.
   Ruth's book and the two addresses still work exactly as before. */
'use strict';
(()=>{
  const {solo,duo,when,thread}=FarmPassingData;
  const overnight=q=>!FarmYears.future()&&(q.lived.echo||q.lived.shift==='kitchen'||q.lived.shift==='hall');
  const ordinary=q=>!(overnight(q)&&q.lived.hard)&&q.lived.shift!=='ring';
  solo.mark={
    day:[
      ['play','record','Mark turns the record by hand.','“Right there. Hear that?”'],
      ['step','shoe','Mark is playing the bass drum.','Only one shoe knows about it.'],
      ['inspect','watch','Mark checks the clasp.','His watch is five minutes fast.'],
      ['fold','newspaper','Mark folds the sports page.','A perfect little square.','paper']
    ],
    morning:['sip','mug','Mark stirs the coffee.','The spoon stays on the saucer.','spoon'],
    lunch:['open','bag','Mark opens the paper bag.','The sandwich has settled.','sandwich'],
    night:['quiet','key','Mark catches his keys mid-ring.','He closes a hand around them.'],
    wet:['step','shoe','Mark checks for a dry spot.','He puts one foot in it.'],
    touch:['play','spoon','Mark plays a little drum fill.','“Now you try that.”'],
    specific:q=>{
      const h=q.lived;
      if(FarmYears.future())return null;
      if(h.shift==='ring')return ['quiet','watch','One finger through the watchband.','Mark listens.'];
      if(q.area==='call-hall')return h.hard?[
        ['quiet','paper','Mark has folded a piece of paper.','He holds it by the crease.'],
        ['quiet','watch','Mark stands at the desk.','His thumb rests on the clasp.']
      ]:[
        ['turn','key','Mark turns the keys in his hand.','His other hand checks a pocket.'],
        ['watch','watch','Mark checks the time again.','The short hand moves a little.']
      ];
      if(!overnight(q))return null;
      if(h.space)return ['quiet','mug','Mark keeps the cup to himself.','The handle stays warm.'];
      if(h.second)return [
        ['quiet','tea','Mark checks the cup with a palm.','It’s still warm.'],
        ['quiet','spoon','A spoon moves a little closer.','Mark draws his hand back.']
      ];
      if(h.hard)return [
        ['quiet','watch','Mark loosens the band a notch.','The watch stays on.'],
        ['quiet','key','Mark lowers the keys gently.','They make almost no sound.']
      ];
      if(h.answered)return ['quiet','bag','Mark has a paper bag.','The bottom is still warm.'];
      return ['quiet','watch','Mark checks the time.','He leaves his hand on the table.'];
    },
    recall:({leftOn,stayed,morning})=>[
      leftOn&&['quiet','key','Mark has found the key bowl.','Just enough light to see by.'],
      stayed&&['quiet','chair','Mark leaves a second chair out.','There’s space beside it.'],
      morning&&['sip','mug','Mark stirs his coffee.','A few more turns than it needs.']
    ]
  };
  solo.susie={
    day:[
      ['stitch','patch','Susie mends the little loop.','“That clip goes right through.”'],
      ['count','napkin','Susie folds the good napkins.','One’s got a blue corner.'],
      ['choose','apple','Susie tests two apples.','“The little one’s louder.”','apple']
    ],
    morning:['hold','newspaper','Susie sits with the paper.','She’s skipped to the very back.','cup'],
    night:['shine','lamp','Susie checks the light switch.','She leaves it one turn up.'],
    wet:['hang','towel','Susie sets out another towel.','A dry bit for your glasses.','clip'],
    touch:['offer','cup','Susie turns a cup right side up.','“Here. There’s time.”'],
    specific:q=>{
      const h=q.lived;
      if(FarmYears.future())return null;
      if(h.shift==='ring')return ['quiet','watch','Susie finds the watch.','She holds it by the strap.'];
      if(h.away)return [
        ['quiet','book','Susie has a book on her knee.','Her thumb saves the page.'],
        h.leftOn?['quiet','lamp','Susie checks the stove light.','It’s on.']:
          ['quiet','towel','Susie folds the towel in half.','She smooths the corners.']
      ];
      if(overnight(q)&&h.hard)return ['quiet','cup','Susie sets a cup within reach.','She turns the handle out.'];
      return null;
    }
  };
  when('mark','susie',ordinary,
    ['duet','record','Mark taps the tricky bit.','Susie comes in on the spoons.','spoon'],
    ['trade','newspaper','Mark takes the sports page.','Susie gets the crossword.','pencil'],
    ['together','cup','Two hands rest on two cups.','Neither of them is in a hurry.','mug'],
    ['check','watch','Mark checks the clasp again.','Susie has the needle ready.','needle']);
  when('susie','mark',q=>overnight(q)&&q.lived.hard&&!q.lived.space,
    ['same','cup','Susie moves a cup over.','Mark turns it by the handle.','spoon'],
    ['same','lamp','Susie turns the light down.','Mark checks his watch.','watch']);

  solo.ruth={
    day:[
      ['read','pages','Ruth marks the next chapter.','A postcard stands up inside it.','card'],
      ['repair','wheel','Ruth tests a wheel on the cart.','One soft knock.','stick']
    ],
    morning:['count','book','Ruth counts the paperbacks.','“Room for one more.”'],
    night:['quiet','lamp','Ruth angles the little lamp.','One more chair in the light.'],
    wet:['hold','towel','Ruth dries a book cover.','“They ride the bus too.”','book'],
    touch:['offer','bookmark','Ruth slips you a bookmark.','“In case you have to go.”'],
    recall:({book,coffee})=>[
      book===1&&['inspect','book','A new book on Ruth’s cart.','She opens it to the middle.','card'],
      book===2&&['hang','book','Ruth slips on a rubber band.','A postcard stays inside.','ribbon'],
      coffee&&['quiet','cup','Ruth has a clean lid.','It fits on the second cup.']
    ]
  };
  solo.pat={
    day:[
      ['write','paper','Pat checks the appointment book.','One name gets a line of its own.'],
      ['count','card','Pat sorts a stack of cards.','The blue one goes on top.']
    ],
    night:['shine','lamp','Pat turns a light away.','There’s a chair in the shade.'],
    touch:['offer','pen','Pat uncaps a pen for you.','There’s no hurry.']
  };
  solo.leon={
    day:[
      ['turn','key','Leon tests the spare key.','The door gives a little sigh.'],
      ['quiet','watch','Leon has time for another run.','He leaves both hands free.']
    ],
    night:['shine','flashlight','Leon points out the curb.','One low step.'],
    wet:['hold','umbrella','Leon has an umbrella waiting.','The handle is still dry.'],
    touch:['offer','bag','Leon has a spare bag.','“It folds right up.”']
  };
  solo.reader={
    day:['read','pages','A reader turns a page.','One finger saves the last line.','card'],
    night:['quiet','lamp','A book under a small light.','The thin pages shine through.'],
    wet:['quiet','book','A coat over a paperback.','Not a drop on the cover.']
  };
  duo('ruth','pat',
    ['pass','card','Ruth passes a postcard to Pat.','“It fell out near the end.”'],
    ['same','watch','Two glances at two clocks.','Pat adjusts the little one.','clock']);
  when('ruth','mark',q=>!q.lived.hard,
    ['same','book','Ruth holds a book up.','Mark has a bookmark ready.','card'],
    ['check','watch','Ruth finds a minute to spare.','Mark takes a second look.','watch']);
  duo('leon','reader',
    ['same','umbrella','Leon holds an umbrella up.','A reader closes the book.','book'],
    ['signal','lamp','Leon puts a light on.','A reader marks the page.','bookmark']);

  solo.jing={
    day:[
      ['read','book','Jing reads a sentence twice.','The second time she’s smiling.'],
      ['write','card','Jing tries the question on a card.','She turns it over for the verb.'],
      ['inspect','bell','Jing puts a hand over the bell.','She listens past it.'],
      ['draw','paper','Jing draws two windows.','The same light through both.','pen']
    ],
    morning:['pour','kettle','Jing pours before the whistle.','“I like the first bit best.”','cup'],
    lunch:['choose','bun','Jing picks a bun by the fold.','“This one looks surprised.”','bun'],
    night:['quiet','moon','Jing holds a thumb to the moon.','It just fits behind her nail.'],
    wet:['watch','drop','Jing counts one patch of rain.','She begins again at the window.'],
    fog:['inspect','glass','Jing breathes on the glass.','A small forest appears.','twig'],
    touch:[
      ['offer','card','Jing has a question for later.','The back is completely blank.'],
      ['turn','receipt','Jing unfolds a receipt.','Two trees stand side by side.','tree']
    ],
    ages:{
      3:['inspect','card','Jing checks a library card.','Two long scratches on one side.'],
      5:['watch','kettle','Jing listens for the whistle.','“You can hear it down the road.”'],
      8:['quiet','book','Jing has the last word covered.','“Now read it.”'],
      15:['turn','photo','An orange blur in the picture.','Jing turns it toward the light.'],
      28:['quiet','cushion','Jing smooths an orange cushion.','She puts it in the sun.']
    },
    recall:({forest,bell,book,returned,bench})=>[
      forest&&['fold','receipt','Jing folds the forest away.','One leaf sticks out.','leaf'],
      bell&&['echo','bell','Jing rings the little bell once.','The last sound comes from nearby.'],
      book===0&&['hold','bag','A paperback in a shopping bag.','Jing points toward the bus.','book'],
      book===1&&['quiet','bookmark','Jing holds a place open.','“The bus has the book.”'],
      book===2&&['read','pages','A rubber band around a book.','Jing looks for the postcard.','card'],
      returned&&['write','card','Jing sets aside another card.','“Maybe another book.”'],
      bench&&['quiet','cup','Jing makes a little more room.','There’s enough light to share.']
    ]
  };
  solo.doctor={
    day:[
      ['step','book','Doctor steps on the right page.','He examines the left one.'],
      ['quiet','tail','Doctor keeps the chair warm.','The tail keeps time.']
    ],
    night:['watch','moon','Doctor reaches for the moon.','He gets as far as the glass.'],
    wet:['pet','paw','Doctor shakes out one paw.','His opinion of rain is clear.'],
    touch:['wink','paw','Doctor leans into the greeting.','He does most of the work.']
  };
  solo.mira={
    day:[
      ['play','bell','Mira tries for a little jingle.','She has a joke all ready.'],
      ['write','bookmark','Mira has room for one question.','She sneaks in two.']
    ],
    night:['quiet','book','Mira checks the last chapter.','The sound of one page turning.'],
    touch:['offer','pencil','Mira has a very short pencil.','“Make it a good question.”']
  };
  solo.eli={
    day:[
      ['turn','card','Eli checks his library card.','No scratches on this one.'],
      ['count','book','Eli checks the book bag.','The thin one’s underneath.']
    ],
    night:['warm','tea','Eli tests the tea.','“I got there before the whistle.”'],
    wet:['quiet','bag','A paper bag under Eli’s coat.','There’s one dry onion inside.'],
    touch:['offer','card','Eli holds the card by one end.','“I’m using both hands this time.”']
  };
  duo('jing','doctor',
    ['same','book','Jing holds a page open.','Doctor supplies the paperweight.','paw'],
    ['check','photo','Jing tries to take a picture.','Doctor is suddenly elsewhere.','tail'],
    ['roll','button','Jing rolls a button on its edge.','Doctor intervenes.','paw']);
  duo('jing','mira',
    ['echo','bell','Jing rings once.','Mira answers. “Jinglin’.”','platebell'],
    ['trade','card','Mira sends over a question.','Jing sends back another.','paper']);
  duo('jing','eli',
    ['same','book','Jing goes back to the beginning.','Eli has saved the last page.','bookmark'],
    ['signal','card','Eli points to his library card.','Jing checks the floor for holes.','key']);
  when('jing','eli',q=>q.age>=5,
    ['together','cup','Eli has the tea ready.','Jing shows him the moon.','tea'],
    ['pourtwo','mug','The kettle finally goes quiet.','“Oh, you were singing.”','tea']);
  duo('mira','eli',['signal','card','Mira holds up a question.','Eli points to the top shelf.','book']);
  duo('eli','doctor',['roll','wool','Eli rolls Doctor a ball of wool.','Doctor decides to let it live.','paw']);

  thread('jing','mira','bell','Jing cups the little bell.','Mira has the bell ready.','“I’m waiting for the right name.”');
  thread('mira','eli','card','Mira turns over a card.','Eli turns it right side up.','“Ah. The question’s on the back.”');
  thread('eli','jing','cup','Eli turns a cup upright.','Jing holds the cup up to her ear.','“I think he knows this tune.”');
  thread('doctor','jing','bookmark','Doctor saves the left page.','Jing has found the page again.','A little orange hair marks it.');
  thread('susie','mark','watch','Susie straightens the watchband.','Mark checks the little clasp.','“That’ll hold.”');
  thread('mark','susie','record','Mark leaves a record out.','Susie counts out the hard part.','She’s got the last beat right.');
  thread('pat','ruth','card','Pat leaves a card unmarked.','Ruth tucks it into a paperback.','A whole chapter to think it over.');
})();
