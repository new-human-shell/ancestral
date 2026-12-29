/* The Hall Pass reads the official transcript. The kids were actually there. */
'use strict';
window.FarmSixTrial=(()=>{
  const exhibits=['Floppy disk · campus map','Dented locker','Two sets of footprints','Borrowed cartridge'];
  const hearing=[
    {
      witness:[
        'clock ROLAND-GRISE. After the bell. Two boys charged with leaving school grounds without a pass.',
        'luna I will be the judge. I have a hammer.',
        'mei That’s a juice box.',
        'luna Order.',
        'youngjason He went out for the bus. I went out for the bus. We got to talking about our band.',
        'clock Both boys took the direct route to the bus. No stops. No detours.'
      ],
      question:'The report says they walked straight to the bus. Which exhibit shows the route they actually took?',
      answer:2,
      objections:[
        'ramya The map shows where you CAN walk. We need to see where their shoes went.',
        'jarrod I can confirm the locker stayed put. Any luck tracking the two guys with legs?',
        null,
        'youngjason The game came with a map, too. Neither one of us walked through a volcano.'
      ],
      finding:[
        'mei Two sets of prints in the dust, right around the court. One set keeps turning sideways.',
        'youngjarrod I was walking backwards. He had to see the drum solo.',
        'youngjason He was pretty good. There was a part where he had to go pick up a stick. There weren’t any sticks.'
      ]
    },
    {
      witness:[
        'ramya I’ve got the campus map open. The court is inside the fence. So is that oak.',
        'clock At 3:14 the witness heard a metal door slam. The boys had opened the gate.',
        'youngjarrod I heard it. Loudest E minor I’ve ever played.',
        'jason You were trying to put the guitar away.'
      ],
      question:'The court and the oak are on campus. What explains the crash without either boy opening the gate?',
      answer:1,
      objections:[
        'ramya I tried opening the sound file. It’s a picture of a speaker. We need the metal that got hit.',
        null,
        'youngjason I was wearing sneakers. If I could make that noise with my shoes, we wouldn’t need a drummer.',
        'luna That door is too little for a guitar. Next door please.'
      ],
      finding:[
        'youngjarrod That dent is the exact shape of the tuning pegs. You can even see the one I fixed with a wing nut.',
        'luna Did the guitar fit?',
        'youngjarrod It fit more after that.'
      ]
    },
    {
      witness:[
        'clock Amended charge. Loitering. The boys stayed after school with absolutely no business together.',
        'youngjason I was supposed to take something home. He told me to bring it back Wednesday.',
        'youngjarrod I wrote my name on the back because my mom made me.'
      ],
      question:'What did Jason carry home that gave him a reason to see Jarrod again?',
      answer:3,
      objections:[
        'ramya Property of Roland-Grise. We’re looking for a name written by an eighth grader.',
        'jarrod Returning that would’ve taken two Wednesdays and a hand truck.',
        'mei They left those behind. What fit in a backpack?',
        null
      ],
      finding:[
        'jason There it is. JARROD in silver marker. I had to give the game back.',
        'clock Exchange of property established. What was the purpose of staying another forty-three minutes?',
        'youngjarrod He’d already put it in his bag. I just liked talking to him.',
        'youngjason I knew the bus was leaving.',
        'youngjarrod You did?',
        'youngjason Yeah.',
        'luna You can stay. Both of you.',
        'clock MOTION TO OVERRULE THE JUICE BOX.',
        'luna Shake me first.'
      ]
    }
  ];
  function start({say,choose,done}){
    function call(i){
      const round=hearing[i];
      function present(){
        choose('Hall Pass  ·  '+(i+1)+' of 3',round.question,exhibits.map((label,index)=>[label,()=>{
          if(index!==round.answer)return say([round.objections[index]],present);
          say(round.finding,()=>i+1<hearing.length?call(i+1):done());
        }]));
      }
      say(round.witness,present);
    }
    call(0);
  }
  return {start};
})();
