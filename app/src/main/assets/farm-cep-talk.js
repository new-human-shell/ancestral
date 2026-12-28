/* The lab on a Wednesday and the same people caught between things.
   These conversations are local to the visit. Nothing here moves the clock. */
'use strict';
window.FarmCepTalk=(()=>{
  const {show,text,fine}=FarmPage;
  // Each person has a line for the meeting, one for a quieter moment,
  // and two things you can do with them before you go.
  const voices={
    daniel:[
      '“Che, a man gets up to bring in another chair. You don’t know him. You don’t know who’s coming. What have you learned?”',
      'Daniel unfolds a chair. In his grandest voice, “I love America. A perfectly good chair that you can put away like a letter.”',
      ['Who’s the chair for?','“Ah, this one was for my coat.” He takes it off the chair as soon as you come in.'],
      ['Help him open another one','“God bless America and all her little hinges.” Daniel holds the chair for you. You’ve stopped being able to tell where the voice ends.']
    ],
    joel:[
      'Joel is behind the last row with a spare cable looped over his elbow. “If you can hear me, I’ve fixed the wrong microphone.”',
      '“I called last week’s speaker a special guest. I’ve been trying to write this week’s announcement ever since.”',
      ['Try the microphone','Your sleeve brushes the little clip. Across the room a very large sleeve brushes a very large clip. Joel nods.'],
      ['What about next Wednesday?','“I’ve got it. Our guest this week is especially special.” He changes one word. “Exceptionally.”']
    ],
    danielle:[
      '“One sentence each about what you’ve been working on.” Danielle reaches over the top of the board for a pen. “I’ll start.”',
      'Danielle is putting the room back together. “I can reach all the windows from here. Would you mind doing the little latch under the desk?”',
      ['Open the window','The top page of every pile lifts a little. Danielle closes the window exactly halfway. “That’ll do.”'],
      ['What’s your sentence?','“I’m finding out how long it takes a roomful of people to say one sentence each.” She looks at the clock. “I have some very good data.”']
    ],
    max:[
      'Max has a question. You can tell by the way the two people next to him have leaned in to listen.',
      'Max is reading a paragraph aloud, very softly. When he gets to the end he goes back and reads it with half the words missing.',
      ['Lean in','“Suppose I never see you again. Does that change what I ought to do for you today?” He waits for the whole answer.'],
      ['Can I read the short version?','“It’s the bit in pencil.” Danielle has drawn a tiny star beside it. So has Max, in a different pencil.']
    ],
    baby:[
      'Baby is watching whoever has the floor. The instant the speaker stops, Baby raises one sock.',
      'Baby holds a sock out to you. Danielle and Max are watching to see what happens next.',
      ['Offer a finger','An entire hand closes around the tip of your finger. You spend the next little while standing perfectly still.'],
      ['Offer a sock in return','Max takes a very small, very serious voice vote. The socks change hands.']
    ],
    sangin:[
      'Sangin has drawn a rectangle on the board. “This is quite a good invention. I’m still trying to find something it’s good for.”',
      'Sangin has a small mirror taped to a ruler. “It’s for seeing who’s behind you at a talk. Look.”',
      ['Look over your shoulder','“You see? You’ve just made my entire invention unnecessary.” He looks delighted.'],
      ['Borrow the ruler','The mirror catches the top of Sangin’s head. He moves it three inches. There you both are. “There’s the picture.”']
    ],
    john:[
      'John rests his suitcase against the table. A loop of beige suspender has slipped off the shoulder of his white shirt. “May I ask a very small question?”',
      'John opens his suitcase to put one piece of paper inside. “One small question,” he says. The whole conversation starts up again.',
      ['How small?','“Well. What would the animal have to know?” He puts down the suitcase. Somebody at the board starts erasing.'],
      ['Wait by the door','John is still talking when he gets to you. “Come along. I want to hear how you were going to finish that sentence.”']
    ],
    leda:[
      'Leda has drawn two buttons. “Before we show anybody the experiment, tell me what you think happens if you press this one.”',
      'Leda has a bag on each shoulder. From the lighter one she produces a page covered in little squares.',
      ['Press the square on the paper','“See, I thought you’d point to it. You actually pressed it.” She draws a little hand on her copy.'],
      ['What are the squares for?','“A choice you can make without having to read a paragraph first. I’ve got it down to half a paragraph.”']
    ],
    mei:[
      'Mei is taking notes between two slides on evolutionary psychology. “They left out the best part.”',
      'Mei empties a thick evolutionary psychology folder onto her knees. “I’m putting the slides in order. I keep stopping to see if I still know the answers.”',
      ['What did you write down?','“The part where she said, ‘Wait a minute.’ Everything after that was new.”'],
      ['Hold the next page','She answers the first two without looking. “Okay. Now cover the picture too.”']
    ],
    debbie:[
      'Debbie takes off her glasses to clean them. “If that arrow’s still pointing the wrong way when I put these back on, I’m going to ask.”',
      'Debbie is trying out a description of a book on you. She’s halfway through the second chapter before it occurs to you whose book it is.',
      ['Which way does that arrow go?','“That’s exactly what I’m going to ask.” She puts her glasses back on and her hand goes straight up.'],
      ['Tell me about the book','“Well, somebody has to tell people about it. You always start by telling them what you’d change.”']
    ],
    rachel:[
      'Rachel turns a little pendant between her fingers. “We’ve been on this slide for quite a while, eh?”',
      'Rachel is halfway down the hall when she turns back. “I’ve got a talk to practise. Do you have a minute?”',
      ['I can be the audience','She starts over. This time she looks straight at you. “There. I’ve been giving the whole talk to the light switch.”'],
      ['What’s on the pendant?','“It’s Hebrew.” She holds it out by the chain and turns it so you can see which way to read it.']
    ],
    bagel:[
      'From her desk Bagel can see the board reflected in the window. “I’ve been trying to read the last word backwards.”',
      'There are two notes on Bagel’s desk. One says UPSTAIRS. The other says I’M UP HERE TOO.',
      ['Look up','Bagel looks up with you. “If there’s another floor above this one, somebody ought to tell us how to get there.”'],
      ['Sit at her desk','From here you can see the reflection of the door opening. “That’s how I always know it’s you.”']
    ]
  };
  function meet(id,year,meeting){
    const person=FarmCEPPeople.actor(id,year);
    const [during,between,first,second]=voices[id];
    let line=meeting?during:between,a=first,b=second;
    if(id==='leda'&&year>=2014){
      line=meeting?'Leda slides her CrossFit bag under the table and draws two buttons. “Which would you press?”':
        'Leda has her gym shoes tied to the strap of a carry-on. “Try the buttons on this page for me? I’ve got CrossFit, then I have to finish packing.”';
      b=['Where are you going?','“Santiago, in Chile. Ricardo’s an economist. We’ve spent hours on what you see when you press one little button. I want to try it sitting next to him.”'];
    }
    if(id==='max'&&year>=2015){
      b=['You’re off to Harvard?','“Come here a minute.” He shows you a photograph of a desk. “Same paragraph. Different window. I’m back for Wednesday.”'];
    }
    if(id==='mei'&&year>=2018){
      line='“My first folder as a grad student.” Mei opens it. “Look. My old undergrad notes fit right inside.”';
      a=['Read the first page','In the margin, in Mei’s handwriting, is a question. “That’s the one I came back for.”'];
    }
    if(id==='daniel'&&year>=2024){
      line='Daniel has a little folding chair under each arm. “The kids tell me there’s a very good reason I have to carry both.”';
      a=['What’s their reason?','“Each one, independently, explained that the other one was too little to carry a chair.”'];
    }
    function page(words,choices){
      const portrait=avatar(person,'life-portrait');
      show(person.name,fine((meeting?'Lab meeting':'Between classes')+' · '+year)+
        '<div class="life-speaker">'+portrait+'<div><b>'+esc(person.name)+'</b>'+text(words)+'</div></div>',choices,'talk');
    }
    const away=['Step away',closeModal,'leave'];
    function reply([label,answer],key){
      return [label,()=>page(answer,[['Stay a minute',()=>meet(id,year,meeting),'again'],away]),key];
    }
    const baby=id==='max'&&year<=2012&&['Say hi to Baby',()=>meet('baby',year,meeting),'baby'];
    page(line,[reply(a,'cep-first'),baby||reply(b,'cep-second'),away]);
  }
  return {meet};
})();
