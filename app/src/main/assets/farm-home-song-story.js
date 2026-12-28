/* A possible afternoon at each of the five marks on the door.
   New conversations, for a fictional house. */
'use strict';
window.FarmHomeSongStory=(()=>{
  const pages=[
    [3,'The last spin','Ramya','There are four dots on a bit of paper under the kettle. Ramya picks it up by the one dry corner. “I meant to write down the tune before I forgot it. I think I wrote down when it happens.”',
      'The washing machine opens with a little gasp. In the kitchen somebody starts to sing the four notes. They stop just where the door opens.',
      'There was a sock over the microphone. I’ve kept this piece of paper because when you turn it over you can see exactly what size the sock was.'],
    [5,'The yellow key','Luna','Luna has set up her concert under the kitchen table. The ticket is a raisin. “You go first. Then you do the part I did. Then I get another turn.”',
      'The lowest key has come off. When Luna hits the empty space, Daddy sings the note. She tries it a second time. The key works from the other end of the house.',
      'I used to think the yellow key worked by electricity. Once I played it very late, almost everybody asleep. It went off in the hall. I recognized the sound of bare feet.'],
    [8,'The spool cupboard','Ari','There are two tape machines at school. Mark pulls the tape out of one. “We can use this like a piece of string.” Ari pulls the tape out of the other. “Now we have a pair of shoelaces.”',
      'Mark is on the floor, following a piece of tape under the piano. Ari has put it around a pencil at the far end. You hear the note gather itself up and go back inside the hammer.',
      'In the photograph of that class you can’t see Mark anywhere. There’s a mirror on top of the piano. If you hold it up to the light you can just make out the top of his head.'],
    [15,'The wall near the stairs','Luna','Luna is upstairs with the door almost shut. A radio on the other side of the wall is playing the same four notes over and over. “Would you mind trying something downstairs? Only the left hand.”',
      'Luna sits down on the other side of the door. Through the gap she pushes a pencil. “I thought you might want to write this bit down.”',
      'I liked that I could play with somebody when all I wanted in the world was to be left alone. There was a whole staircase between the two parts of that song.'],
    [28,'The other chair','Luna','The washer in the kitchen is much quieter now. I’ve been standing here ten minutes waiting for it to make a sound I know. Then the new machine stops and I make the sound myself.',
      'From this chair I can still see the empty space where the pedal on the toy piano went. On the edge of the table there’s a row of tiny dents, and one that goes right through the wood.',
      'On the last bit of tape I can hear somebody walk over and press the button. A very small click. Imagine doing that, thinking you’ve got everything.']
  ].map(([age,title,person,opening,close,margin])=>({age,title,person,opening,close,margin}));
  const cuts=[
    ['The note that didn’t fit','“I can play it,” says Mark. “I can’t play it that fast.” Ari has left a space four ticks wide. Mark’s piece of tape is twice as long.','Two things happened. It went twice as fast, and the same wiggle came by twice as often. Mark is listening to the high part with an expression of great interest.',{speed:2,start:4,flip:false}],
    ['A piano that breathes in','“Can I hear the end of the note first?” asks Luna. This time Ari wants to use all sixteen ticks.','Very slowly the note stands up. Just before it gets loud it disappears. “That’s what a piano sounds like on the other side of the mirror.”',{speed:.5,start:0,flip:true}],
    ['The second bell','Ari’s first pupil wants the bell to start in the space after the other bell. “And I want the part where it gets louder. I can’t sing that bit yet.”','The pupil carries the spool all the way to the end of the corridor. Now the children are running between the two bells to see where they can hear both.',{speed:1,start:3,flip:true}]
  ];
  const choruses=[
    ['Luna at five','There’s an extra note where I never put one. I can hear myself insist it belongs there. I still agree.'],
    ['Mei','Mom always said there was time for a breath there. I find the breath, and a moment later I can hear her smile.'],
    ['Ramya','If you take the guitar out it sounds like a melody with holes in it. If you take out my part you can hear a whole person having an excellent afternoon.'],
    ['Mark','It takes me three tries to come in at the right time. Mark’s hand arrives just ahead of mine and waits for it.'],
    ['Ari','In the hall a class is waiting for the bell. One of the children keeps her hand in the air through the whole last bar.']
  ];
  const closing=[
    ['Leave it open','I reach out to stop the recording and leave it going. A chair slides over the floor. Somebody two rooms away starts humming the next bit.'],
    ['A high bell','My finger comes down on the yellow key. A long way off, almost exactly in time, the school day ends.'],
    ['Give the “Oh!” back','It’s my own voice that comes out when the washer stops. For a moment I know where everybody was standing.']
  ];
  const lines=[
    'First, a shoe knocking against the side of a drum.',
    'Somebody balancing a pencil on the one dry edge.',
    'A table just high enough to sit under.',
    'Four hands and thirty feet of tape.',
    'The radio is on the landing. I stay upstairs.',
    'I leave a space for the second player.',
    'You can fit a whole house in a song.',
    'The last light goes off in the kitchen.'
  ];
  return {pages,cuts,choruses,closing,lines};
})();
