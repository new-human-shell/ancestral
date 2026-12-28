/* A question can sound quite different just before sleep and at the sink
   the next morning. These scenes live entirely in the little world. */
'use strict';
window.FarmNocturneStories=(()=>{
  const roles=['mei','ramya'];
  const names={mei:'Mei',ramya:'Ramya',luna:'Luna',jason:'Jason'};
  const rooms={
    landing:['The strip under the door','DOOR','The place where somebody let go of the sentence.',['Sheet','Keyhole','Stairs'],'A little door'],
    frame:['Past the edge of the picture','REEL','A film ends here every two seconds. The people stay a little longer.',['Sleeve','Window','Chair'],'The turning picture'],
    glass:['The upside-down conservatory','GLASS','A glass roof beneath your feet. A path of colored light through the leaves.',['Stem','Glass','Sky'],'A folded lantern'],
    scale:['The stall at the end of the market','MARKET','A row of brass pans. A row of books. One small thing missing from each.',['Cup','Paper','Spoon'],'The dancing spoons'],
    patch:['The fields that answer back','FIELD','Someone is telling a secret to a pumpkin. From down the row comes an indignant reply.',['Seed','Leaf','Vine'],'A listening pumpkin'],
    road:['Highway through the carpet','ROAD','The white line runs off the edge of the rug, turns in the hall and goes all the way to the coast.',['Sign','Hill','Porch'],'A little road'],
    breath:['A roomful of air','AIR','Three curtains moving at three different speeds. The floor goes up a little and down a little too.',['Warm','Quiet','Close'],'A mobile over the pillows'],
    eaves:['Between the eaves','ROOF','Here you can see into every bright window. Four of them look in on the same kitchen.',['Left','Right','Home'],'The borrowed hour']
  };
  const parts=Object.keys(rooms),paths=parts.slice(1,-1);
  const scenes={
    frame:{
      mei:{
        title:'Leave the camera running',
        question:'Do you know why I keep watching the last two seconds of that video?',
        arrive:'Mei holds the telephone so close to her ear that all you can see of the movie is a patch of orange fur. “After his ear goes back. That’s the bit.”',
        play:'A cat crosses a chair. A pair of hands comes through the kitchen door. Find the little shake in the picture just as somebody behind the camera starts laughing.',
        finish:'The last bit of the film moves up and down. You can hear somebody trying to hold very still and failing.',
        choices:[
          ['Let the next second in','The screen goes dark. A sound like someone catching their breath. “Yes,” says Mei. “That’s my mother.”','laugh'],
          ['Stay with the shake of the camera','“I was laughing too.” She moves the phone away from her ear. “I never noticed I was in it.”','shake']
        ],
        prop:'A strip of moving pictures',
        activity:'Trying to hold the camera still',
        morning:'I took a movie of my hands trying to keep the phone still. I had to ask somebody to hold it for me.',
        together:'She leans into the frame. When you both start to laugh the picture moves in exactly the old way.',
        lulu:'“Do it again. Now make the hand laugh.”',
        later:'The little orange ear moves. Whoever held this camera laughed so hard the corner of the room did a little dance.'
      },
      ramya:{
        title:'A reader at both ends',
        question:'What if the person who wrote the first line had already read the last one?',
        arrive:'The woman in the first picture is getting off a bus. In the last picture she is reaching for the bell. Ramya has put a finger in the book to keep the two pages together.',
        play:'The bus is about to start again. Catch the first frame that tells you where the story ends.',
        finish:'The corner of a red ticket is sticking out of her coat pocket. It’s the one she’ll buy at the very end of the book.',
        choices:[
          ['Leave it in her pocket','“It’s going to take the reader a year to find that.” Ramya puts the book on the little shelf beside the bed. “I have a year.”','pocket'],
          ['Put the ticket on the first page','“Now it’s a different story.” She goes back to the beginning to find out what kind.','ticket']
        ],
        prop:'A book with a turning page',
        activity:'Watching the beginning change',
        morning:'I was going to show you that ticket. Then I thought I might like to watch you find it.',
        together:'She puts a finger at the top of your page. You hold the bottom of hers. Turning a page takes a surprising amount of agreement.',
        lulu:'“That lady forgot her stop. I’m going to put a place for her to get off right here.”',
        later:'The page turns by itself if you breathe on the corner. I know this because I’ve been sitting here making the bus go around again.'
      }
    },
    glass:{
      mei:{
        title:'One tune, two mouths',
        question:'How do you sing the same line twice if the words don’t fit the second tune?',
        arrive:'“月亮出来了.” Mei taps the five sounds out on the glass with a fingernail. She taps out “Here comes the moon.” There’s a little bit of the tune left over.',
        play:'Send the gold note through the leaves to the fifth pane. There’s a place for a breath between the two languages.',
        finish:'The last pane lights up. Mei sings the English again, this time holding the word “moon” until the light reaches the floor.',
        choices:[
          ['Take the first four notes','She comes in just before the end of your line. For one note you’re singing the same tune with two different mouths.','join'],
          ['Let Lulu take the extra beat','From upstairs comes a very distinct “Bop.” Mei has to sit down to finish the song.','bop']
        ],
        prop:'A five-note lantern',
        activity:'Fitting the words into the air',
        morning:'月亮出来了. Here comes the moon. How did you get that into my head before breakfast?',
        together:'She holds the last note until you put a hand up to stop her. Then she takes your hand and sings it again.',
        lulu:'“You do the one with the moon. I’ll do the other moon.”',
        later:'I still have to take a breath in exactly the same place, even when I say it instead of singing it.'
      },
      ramya:{
        title:'The right way up',
        question:'Why did we turn the sheet over instead of standing on our heads?',
        arrive:'Ramya has climbed onto the back of a chair. Through a pinhole in the leaf above her you can see a perfectly good sky at the bottom of the room.',
        play:'Turn the mirrors until the little sky reaches the window under your feet.',
        finish:'A tiny cloud passes directly under the chair. For a moment her socks are standing on the sky.',
        choices:[
          ['Hold the chair','“I trust your hands. I have some questions about this chair.” She climbs down into your arms.','chair'],
          ['Turn the room over','Ramya sits cross-legged on the ceiling. “I’d like to report a problem with the furniture.”','ceiling']
        ],
        prop:'A window that turns over',
        activity:'Checking the position of the sky',
        morning:'There’s a blue square on the floor under the sink. If I stand in it you can see the sky on my socks.',
        together:'She holds the little window level so you can walk through a patch of white cloud without getting either foot wet.',
        lulu:'“Rain should go up. That’s how the sky gets all the water back.”',
        later:'I had forgotten how often she was willing to look ridiculous for the sake of a very good question.'
      }
    },
    scale:{
      mei:{
        title:'The beautiful result',
        question:'Do you want to see how good the model gets if I leave one thing out?',
        arrive:'At the end of the market Mei has laid out cups in rows. “Look. Every time I put the red cup on the left she takes it.” A spoon sticks out of the red cup.',
        play:'Trade one thing at a time. Find out what’s getting picked up, and give the spoon a chance on both sides.',
        finish:'The little hand follows the spoon, right across the table. Mei writes something in very large letters at the top of the page.',
        choices:[
          ['Read it out loud','“BUY A SECOND SPOON.” Under it, very small, “Try again.”','second'],
          ['Ask what she expected','“Oh, I already had a story about the red. I liked it a lot.” She draws a spoon straight through the middle of it.','red']
        ],
        prop:'Two spoons that keep changing sides',
        activity:'Giving each side a turn',
        morning:'It’s very difficult to arrange a fair test with a small person who keeps eating the test.',
        together:'You turn your back while she moves the spoons. When you turn around there are two spoons on one side and somebody’s finger in the jam.',
        lulu:'“It’s the shiny one because I can see the other me in there. The long me.”',
        later:'On the back, in a different pencil, somebody has written “She picked the one with the good reflection.”'
      },
      ramya:{
        title:'The part we took out',
        question:'Could we print the first draft right next to the last one?',
        arrive:'Ramya has two pages from the same book on the pans of a scale. The second page is shorter. It’s the first page that keeps rising into the air.',
        play:'Move the loose strips between the pages. Keep the little interruption that made somebody laugh.',
        finish:'The word “anyway” has turned up between two very serious sentences. The second sentence has become a little less certain of itself.',
        choices:[
          ['Put it back in the book','She moves it to the end of the line. “Now read the next paragraph and tell me you still believe him.”','inside'],
          ['Keep a little drawer for lost words','She labels it “Anyway.” The drawer is already half full of very useful things.','drawer']
        ],
        prop:'A balance for missing words',
        activity:'Putting back the awkward part',
        morning:'I put your “anyway” back in. Now would you take a look at my “probably”?',
        together:'She reads the old sentence. You read the new one. Halfway through the second you both see what the first one was trying to say.',
        lulu:'“I don’t want you to throw any words out. I’m going to need those.”',
        later:'I lift a corner of the paper. There it is, still tipping the whole paragraph a fraction of an inch.'
      }
    },
    patch:{
      mei:{
        title:'A goodnight for the other side',
        question:'She came in to say goodnight to the pumpkin. Did you hear what happened next?',
        arrive:'A row of small orange lanterns leads all the way up the hill. Mei has her ear pressed to the first one. “She said I had to stand on the other side to hear it.”',
        play:'There are two little knocks coming down the row. Send them back to the lantern that answered Lulu.',
        finish:'On the far side of the pumpkin somebody whispers “晚安.” On the near side there’s a little intake of breath and then a sneeze.',
        choices:[
          ['Say goodnight in both languages','The reply takes a very long time. It appears that quite a few things have been waiting for someone to say goodnight to them.','both'],
          ['Leave a gap for the sneeze','The pumpkin sneezes on cue. From somewhere behind Mei’s knee comes a muffled and entirely satisfied laugh.','sneeze']
        ],
        prop:'A pumpkin with a listening hole',
        activity:'Waiting on the other side',
        morning:'She made me say good morning to all of them. At the end she asked why I hadn’t done the little one.',
        together:'She leans over to tell you the answer and finds that you have already put your ear to the other side.',
        lulu:'“You have to wait. Pumpkins have to walk a very long way to get to their mouths.”',
        later:'There’s a thumb-sized hole behind one ear. You have to be very small to see that it’s there.'
      },
      ramya:{
        title:'A question with a known answer',
        question:'Why does she keep asking us things she knows the answer to?',
        arrive:'At every bend in the path the same small voice asks where the moon is. Each time Ramya starts to point at it the question comes again.',
        play:'Follow the question back toward the person it was meant for. You’ll hear one answer from each side.',
        finish:'“She wants us to talk to each other,” says Ramya. Another voice, very close to the ground, says, “Again.”',
        choices:[
          ['Ask Ramya where the moon is','She points at the moon and then, very deliberately, asks you where the moon is.','point'],
          ['Ask what she wants to ask you','“Have we got any milk?” She waits. “I know we have. It’s a very good system.”','milk']
        ],
        prop:'A two-ended telephone',
        activity:'Trying out a very good system',
        morning:'Have we got any milk? I want to sit at the table and have the kind of conversation that starts with that.',
        together:'You tell her where the milk is. She makes the long walk to the fridge, turns around and comes all the way back to tell you you’re right.',
        lulu:'“I know. I was asking you to say it.”',
        later:'I remember thinking a conversation would end if nobody asked another question. I must have been exhausting.'
      }
    },
    road:{
      mei:{
        title:'The last turn before California',
        question:'When did we stop noticing the road to California getting longer?',
        arrive:'Mei knows the last turn with her eyes shut. “I’d wake up because you were turning the wheel with one hand and the other one was on my knee.”',
        play:'Find the last turn in a road that keeps folding over itself. Follow the light on the passenger side.',
        finish:'There’s a little string of yellow lights across the hill. The road turns and the lights spread out all the way down to the water.',
        choices:[
          ['Stay up for the last turn','“You always said you could do this bit on your own.” She pushes the cold drink back into your hand. “I know you could.”','awake'],
          ['Let her sleep until the sea','She wakes up exactly one corner early. Two people sit very still and watch the whole coast arrive.','sea']
        ],
        prop:'A string of lights on the floor',
        activity:'Following the coast in her socks',
        morning:'I walked down the hall in the dark and there was a little patch of California in front of the laundry.',
        together:'You start at opposite ends of the road. At the last turn the two yellow beams pass over each other.',
        lulu:'“How many corners is it until we can take our shoes off?”',
        later:'That little turn is on the wrong side of the road. I can’t bring myself to fix it.'
      },
      ramya:{
        title:'The second remote',
        question:'I left her a second one to see where the first one went. Now where are they?',
        arrive:'The highway is only two inches wide. Two dark rectangles with red lights are traveling down the white line at a very respectable speed.',
        play:'Give one a head start. Let both arrive at the same seat before the picture begins.',
        finish:'On the underside of each one, written very faintly in crayon, is the number of a bus.',
        choices:[
          ['Ask for a transfer','Ramya stamps the back of your hand. “You have twenty minutes to get from the sofa to the bed.”','transfer'],
          ['Wait at the end of the line','The little red lights go out. A tired driver says, “Can one of you carry me the rest of the way?”','driver']
        ],
        prop:'A bus stop for two remotes',
        activity:'Running a very short route',
        morning:'There’s been a change in the timetable. The bus to the fridge is going by way of the toy basket.',
        together:'She puts one foot across the white line. A small vehicle stops at her toes. “Are you going my way?”',
        lulu:'“One’s the bus. One’s for when the bus has to come back.”',
        later:'I still think this is a perfectly reasonable explanation for where things disappear to.'
      }
    },
    breath:{
      mei:{
        title:'Which one of us is awake?',
        question:'Do you know I can tell who’s who by the way you’re breathing?',
        arrive:'The curtains rise and fall. “That one is Ramya. That one is you pretending to be asleep.” She waits. “There. You just stopped pretending.”',
        play:'Turn the little sails until each shadow keeps time with its own curtain.',
        finish:'For a few seconds all three strips of light fall in the same place. Then they go their separate ways again.',
        choices:[
          ['Listen for Mei','“What’s mine like?” You give her a very poor imitation. She’s laughing too hard to show you the right one.','listen'],
          ['Leave room for one more sound','A little mechanical purr starts up in the corner. The whole bed appears to have acquired a motor.','purr']
        ],
        prop:'Three sails above the pillows',
        activity:'Finding a very small draft',
        morning:'You were right. There’s a little catch in the middle of mine. I was waiting to hear what you’d say.',
        together:'She puts a finger under the still sail. It turns at the smallest puff of air and then keeps going on its own.',
        lulu:'“There need to be four. I come in sometimes.”',
        later:'The little sails hardly move until you talk to somebody. Then it’s very easy to tell where everyone is sitting.'
      },
      ramya:{
        title:'All day in the same room',
        question:'We were together all day. When was I supposed to tell you I missed you?',
        arrive:'Two chairs sit on either side of the curtain. When the curtain moves you can see that one has an open book on it. The other has the same open book on it.',
        play:'Give the chairs one ordinary minute in the same patch of light. No need for the rest of the day to agree.',
        finish:'A line of sun reaches both chairs at once. “There. I think that’s when I would have told you.”',
        choices:[
          ['Put the book down','She keeps a finger in your place while you find out about the part of her day you were sitting right next to.','book'],
          ['Ask for tomorrow’s minute too','“Tomorrow I want that bit after the kettle clicks and before you actually get up to pour the tea.”','kettle']
        ],
        prop:'Two chairs in the same light',
        activity:'Keeping one minute free',
        morning:'There’s a spot in my day that I didn’t put anything in. I’d like to sit next to you for that part.',
        together:'For a minute nobody is getting up to find a charger or answer the door. She rests her hand on the same page as yours.',
        lulu:'“If you put one more chair in there it will be just enough chairs.”',
        later:'I used to think people who lived in the same house knew what everybody else did in a day.'
      }
    }
  };
  const clues={
    frame:['A corner of a sleeve just inside the frame.','Two bright squares wobble on the glass.','There’s a folded ticket on the empty seat.'],
    glass:['A little leaf has grown through a hole in the floor.','Your own face is looking up at you.','Five high notes and four low ones.'],
    scale:['Two cups made from the same blue clay.','A piece of paper weighs almost nothing.','The spoon is full of the room, upside down.'],
    patch:['A small dry rattle at one end.','Somebody is hiding a giggle behind a leaf.','The sound goes on around the corner.'],
    road:['A town with the first letter worn off.','Two lights come over the hill.','The little step where everybody takes off their shoes.'],
    breath:['A little puff of warm air.','The page is still turning, just barely.','A place where two sleeves touch.']
  };
  return {rooms,parts,paths,roles,names,scenes,clues};
})();
