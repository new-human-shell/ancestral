/* Small changes to the same six objects. One version can lie behind the
   other for years, waiting for someone to turn it around. */
'use strict';
window.FarmNocturneMorning=(()=>{
  const settings={
    frame:[264,21,239,99,23,22,'window','on the left of the bedroom picture',['Run it back','Hold it','Let it go']],
    glass:[122,16,112,68,19,23,'kettle','above the kettle',['Blue','Gold','Pink']],
    scale:[121,140,120,147,23,22,'table','beside the dining table',['Left pan','Handle','Right pan']],
    patch:[114,282,104,270,27,24,'rug','on the playroom rug',['Knee','Pumpkin','Floor']],
    road:[182,216,182,235,35,21,'clock','in the middle of the hall',['Left turn','Brake','Right turn']],
    breath:[326,24,293,109,25,25,'blanket','on the right of the bedroom picture',['Blow','Wait','Breathe in']]
  };
  const effects={
    frame:{
      mei:[
        'A pale oval of light moves on the wall behind the camera. When the room is very quiet there’s a faint sound in the motor like someone trying not to laugh.',
        'At the end of every revolution the whole kitchen tilts. From the doorway the cat appears to be holding onto his chair.'
      ],
      ramya:[
        'The corner of a red ticket peeps out from under the page, goes back in and peeps out again.',
        'The first little page turns bright red. A woman high in the window is frantically waving goodbye.'
      ]
    },
    glass:{
      mei:[
        'In the light on the cupboard there are two moons. They touch for a moment and grow bright together.',
        'The fourth little pane is the quietest. In the fifth there’s a very good chance you’ll hear somebody say “Bop.”'
      ],
      ramya:[
        'A pair of paper hands grasps two of the legs of a very precarious chair.',
        'A little chair runs right around the edge of the window and sits very firmly on the ceiling.'
      ]
    },
    scale:{
      mei:[
        'A second spoon has appeared. You can see a distorted but recognizable ceiling in both of them.',
        'The arm of the balance moves. A spoon passes right through the middle of a red circle.'
      ],
      ramya:[
        'There’s a little paper flag in the left pan, just heavy enough to make the right side come up.',
        'A tiny drawer opens and a slip of paper leans out. Another one immediately takes its place.'
      ]
    },
    patch:{
      mei:[
        'The pumpkin mouths a word and a second much smaller pumpkin over by the blocks tries to copy it.',
        'Every third time the mouth opens the whole pumpkin jumps and settles back a little to the left.'
      ],
      ramya:[
        'Two little arms point to the same thing in the sky. They’re bent at very different angles.',
        'You turn the receiver over. There’s a tiny carton of milk on the other end.'
      ]
    },
    road:{
      mei:[
        'Two beams of light cross at the bend in the road. Neither one travels the last few inches by itself.',
        'The lights go out before the last turn. In their place there’s a very small patch of moving water.'
      ],
      ramya:[
        'There’s a hole punch on the roof of the bus. The little red circles come out all over the floor.',
        'The bus turns its lights off. A small figure in pink pajamas appears in the driver’s seat.'
      ]
    },
    breath:{
      mei:[
        'The copper sail keeps missing a beat and coming back in between the other two.',
        'A little orange motor turns over. It has ears.'
      ],
      ramya:[
        'Two small chairs hold an open book between them. A hand is keeping the place on either side.',
        'An empty space between the chairs. If you hold still for just a moment a kettle begins to steam.'
      ]
    }
  };
  const crossed={
    frame:[
      'Ramya pushes a strip of paper between the two wheels. It comes out with a little orange face in the corner of every page.',
      'You’ve got him in the wrong order. He’s walking backwards into the kitchen.',
      'Have you ever seen him come out when there’s food on the floor?',
      'She turns the book over. The last cat comes in first.'
    ],
    glass:[
      'The light from the window has fallen across the music. Mei stands very still with both hands straight out.',
      'If you turn it again I can sing the other part.',
      'I was going to see how far I could get it up the wall. Would you sing it up there?',
      'The last word is so high that it comes down with a little whistle.'
    ],
    scale:[
      'One spoon is now full of folded paper. The other is full of cereal.',
      'Can I borrow the word “definitely”?',
      'Of course. I took that one out yesterday. What are you measuring?',
      '“How many of these will fit.” There’s a very professional-looking sheet of paper beside the bowl.'
    ],
    patch:[
      'The pumpkin has been stuffed with two paper cups. There’s a piece of string between them about an inch long.',
      'We can’t have any more string. She says we’ll be too far away.',
      'Ask her if she wants to go for a walk.',
      'The pumpkin comes on the walk. The two grown-ups have to keep their heads very close together.'
    ],
    road:[
      'Ramya kneels down in the hall. Mei is using her sleeve to wipe a little patch of blue so that the water will shine.',
      'She’s asking if we can take the bus all the way.',
      'How many times would we have to change?',
      '“She says just once, when we go from the floor to the car.” They both look at the front door.'
    ],
    breath:[
      'Mei is trying to get the sails to turn by reading the book aloud.',
      'This is a terrible book for this. Nothing happens for forty pages.',
      'Give me the boring part. You take the bits with weather.',
      'Mei lays her head on the arm of the chair and listens. She stays awake right through the long part about the contract.'
    ]
  };
  const grown={
    frame:[
      'A cardboard flap. You can make the picture stop any place you like and draw what should go next.',
      'Each picture has an arrow pointing out of it, in the direction of the person holding the camera.',
      'I found all the bits at the end of old movies where somebody reaches to turn the phone off. It looks like they’re trying to climb out.',
      'I’ve got an envelope full of two-second endings now. I like the moment before somebody takes the camera down. Everybody knows they’re going to be allowed to move again.'
    ],
    glass:[
      'A blue thumbprint in each corner, low enough to find without a chair.',
      'Each piece of glass is marked with a word. Two words have had to share one piece.',
      'There’s a line through the key of the song. Somebody wanted to hear it in a lower voice.',
      'One of the panes came loose. I put it in the window where I live now. At four in the afternoon a certain little patch of light comes back.'
    ],
    scale:[
      'The weighing pans are full of identical buttons. One has a flower on the other side.',
      'An experiment with two cereals. The result is very clearly “both.”',
      'The balance has been used to settle an argument about which book contains more words. A disappointed note underneath says “Same paper next time.”',
      'On the bottom in my own handwriting is a list of things I was sure I knew. I was right about the heavy spoon.'
    ],
    patch:[
      'A little letter inside the pumpkin. It’s addressed to somebody at the other end.',
      'The question on a slip inside is “What question would you like me to ask you?”',
      'One of the earholes has been mended with a piece of green cloth. Someone has made a little stem out of the excess.',
      'A letter in here begins “I know you’re just in the other room.” I don’t remember writing it. I know exactly which room I meant.'
    ],
    road:[
      'A folded blue washcloth has become the ocean. No two people agree where the beach is.',
      'There are cardboard stops at every place in the house where you can put your feet up.',
      'The whole road has been laid out again so that there’s a long stretch of nothing between two of the houses.',
      'I took the road up once, intending to put it back in a straight line. Somebody came in just then and I told them how you used to wake up at the last bend.'
    ],
    breath:[
      'A fourth little piece of silver paper. It turns on a length of hair.',
      'There’s a place to put your ear and a drawing of the whole household sitting in a circle around it.',
      'According to the card you get to sit here for as long as you like and nobody is allowed to ask how your day was until you stand up.',
      'I remember when it began to be possible to sit with them for an hour without anyone asking me how I was doing. I came in much more often after that.'
    ]
  };
  const posts={
    frame:['The cat’s been back and forth on the same chair all morning.','Do we have a pencil small enough for the next page?'],
    glass:['Which one of you put the moon on the fridge?','I think I’ve got it high enough now.'],
    scale:['Nobody wash the spoons until I get back.','Your adverb is in the left pan.'],
    patch:['It’s awake. Go around to the other side.','I know where the milk is. Ask me anyway.'],
    road:['Come stand in the hall. I can see water from here.','The next bus is at ten after. Shoes optional.'],
    breath:['Go say something near the bed. Watch what happens.','I saved you a chair.']
  };
  return {settings,effects,crossed,grown,posts};
})();
