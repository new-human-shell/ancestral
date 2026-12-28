/* The same ten photographs on five different phones. These captions
   belong to the age at which they are read, not the last one visited. */
'use strict';
window.FarmWireAfter=(()=>{
  const L=FarmWireLife;
  const notes=[
    [
      'A little finger circles the glass without touching it.',
      '“Make it big.” She wants to see if his teeth are showing. They are.',
      'She draws a rectangle around his face. You can no longer tell he’s in a dryer.',
      'Luna texts it back to you without a word. She has put two very small arrows on the toes of Debbie’s shoes.',
      'I know the shape of the room. I used to come in and hold my hands under the dryer in the bathroom. The air smelled like hot pennies.'
    ],[
      'A very small pair of shoes is drying beside the back door.',
      '“What was I doing?” She points to the part of the picture below the table.',
      'She insists you try to lift the kitchen table with your feet. She spots you from underneath.',
      '“If I’d known you were doing an experiment I’d have tried to keep it the same every time.”',
      'I remember the chewing gum under the table. I remember there was a dime stuck in it. I got the dime.'
    ],[
      'A soup plate is missing.',
      'She carries a dish out to the porch. She comes back bow-legged with concentration. “Don’t turn the light on.”',
      'There’s an eclipse in the sink. Somebody is holding a cookie in front of the light.',
      'She sends back a black square, a tiny white dot and a question. “Can you see it from there?”',
      'For years I thought the river had steps all the way to the bottom.'
    ],[
      'There is a crescent of soup in the hinge of the book.',
      'She notices the book before anything else. “You’re allowed?”',
      'She’s taken a book to breakfast. She turns it around to show you every picture.',
      '“You can go. I’m gonna stay here for dessert.” Halfway to the car you turn and see her wave at you with her spoon.',
      'I have such a clear memory of a book I read there. I can tell you what was on every page. I don’t know who I was with.'
    ],[
      'The back wheel has a little red light.',
      'It takes a very long time to explain why anyone would take the little wheels off.',
      '“I won’t be able to tell when you let go.” She makes you walk where she can see both your hands.',
      '“Meet you there.” By the time you get your key out she’s halfway up the hill.',
      'Some mornings I’d pass her coming back from work. We’d both take a hand off for half a second. I never saw her do that for anybody else.'
    ],[
      'A sock goes missing in the wash.',
      'She starts conducting in earnest. The audience is required to stop the instant she puts her hand down.',
      'The second time through, she sings the part the other people are singing.',
      '“It’s fine if I go ahead of you guys, right?” You can hear whom she’s with from the bottom of the stairs.',
      'I knew all the words to this piece of music until I actually heard it. It has no words.'
    ],[
      'You can see the single flame in all their eyes.',
      '“If he’s in tomorrow how come he can still see us?”',
      'She fills in two days on the calendar for one birthday. She’s willing to consider the same arrangement for everyone else.',
      'An alarm goes off in the middle of the night. Somebody down the hall whispers a whole song.',
      'Every year we try to call together. Whoever gets up last gets the bit at the end where nobody knows how to hang up.'
    ],[
      'The letter is still warm.',
      'She pulls the book all the way up to her face. “That’s a little one. I know the big one.”',
      'Three e’s have been penciled in. One in the right place and two under the title.',
      '“It’s a much better ending without it.” She puts her thumb over the last letter.',
      'The library copy has two pages numbered eleven. I used to go back and forth and try to catch the word changing.'
    ],[
      'A crooked green stem has made a little hole in a page.',
      'She puts a bean in a picture book. It falls out. “There’s not enough dirt.”',
      'You find a stack of old cards carefully separated by leaves. A tiny bookcase made of summers.',
      'She draws a plant on the corner of the page. By the end of the book it’s in bloom.',
      'The dates go on the other side of the card now. I asked why they didn’t get a new card and Michael looked at me for quite a while.'
    ],[
      'You can see the phone in the water.',
      'Twice that night she gets up to move the curtain by an inch.',
      'She tries it with a flashlight. Halfway through dinner someone across the way flashes back.',
      'When you come home late there’s a light on over the sink. There’s a note on the switch that says I KNOW.',
      'From the kitchen of my first apartment I could see this little orange light three blocks away. I left mine on too. Just in case.'
    ]
  ];
  const label=()=>['At home','Luna at five','Luna at eight','Luna at fifteen','From Luna’s phone'][L.age()];
  function note(n,i=L.chosen(n)){
    if(i!==2){
      if(n===0&&L.age()<=2)return [
        'A bare foot pokes out from under the towel.',
        '“Were they both wet?” She finds it very funny that they went swimming with their shoes on.',
        'She draws two bodies and a red stripe connecting them. “One person.”'
      ][L.age()];
      if(n===1&&L.age()===1)return '“What was I doing?” She points to the part of the room just below the edge of the picture.';
      if(n===9&&!L.age())return 'Eleven lights if you count the oven.';
    }
    return notes[n][L.age()];
  }
  const echo=n=>L.age()>=2&&L.done(n)?L.nights[n].muchLater:[];
  function mark(n){
    if(!L.done(n))return;
    L.save(n,{ages:(L.row(n).ages||0)|(1<<L.age()),readAge:L.age()});
  }
  return {label,note,echo,mark};
})();
