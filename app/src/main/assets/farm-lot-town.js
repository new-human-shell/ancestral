/* A calendar shared by a builder, a paper carrier and the girl at
   the station clock. Each entry can be visited from the first market. */
'use strict';
window.FarmLotTown=(()=>{
  const G=FarmLotGoods;
  // Name · headline · newsprint · wanted stock · favored venue · weather · host.
  const issues=[
    ['The long thaw','Track three opens again','The stationmaster drove a spike through the ice this morning. At ten, the little heap beside him got up and walked away. It was a dog.',
      'wood','read','Snow','Debbie'],
    ['A parcel for the wrong house','Kite string used for telephone','Two people on opposite sides of the park found they could feel each other say hello. They kept going after it started to snow.',
      'cloth','tea','Snow','Breezy'],
    ['First blossom','First pear tree in bloom','The first branch to bloom is the very lowest. The children were able to make a positive identification before the rest of us knew where to look.',
      'paper','air','Breeze','Isha'],
    ['April repairs','The river comes through the gate','We have been asked to say that the three boats tied up to the ticket office do not constitute a line.',
      'seat','horse','Rain','Erin'],
    ['Put your name down','A very short census','A small hand at the front of the room asked whether to count the baby. By the time the question reached the back, there were two.',
      'book','read','Sun','Leda'],
    ['Late light','Film to begin when dark','There was a round of applause for the sun going behind a cloud. It came out again and did an encore.',
      'pie','tea','Sun','Avery'],
    ['A race against the train','Freight loses to girl on a bicycle','She was on her way to the store. The engineer has requested a rematch when she has time.',
      'fruit','horse','Sun','Sakura'],
    ['The sky belongs to everybody','Clothes go up the wrong way','A gust caught a line of clean shirts. According to a reliable witness, for a minute it looked like a row of people leaving for work.',
      'kite','air','Breeze','Jing'],
    ['Study hall','School bell heard at the docks','A boat came all the way back. There were two passengers aboard who remembered being late for class, both over sixty.',
      'paper','read','Rain','Ramya'],
    ['Bring something warm','A bandage on the bridge','A child has stuck a little strip of gauze over a crack in the bridge. The highway department is looking for a way to do the repair without disturbing it.',
      'seat','tea','Breeze','Mark'],
    ['Somewhere to sit','An extra table runs the length of the lot','There are two ends to it. The gravy reached the opposite one at a quarter after three.',
      'pie','horse','Rain','Mei'],
    ['The last Saturday','Station clock turned back one minute','Just enough time for the last of the passengers to run down the stairs. We apologize for the early arrival of yesterday.',
      'book','air','Snow','Luna']
  ];
  const plans=[
    ['The mitten line',{cloth:2,wood:1},'There’s a cardboard box of lost mittens on my counter. If I put them out where you can see them from the train, somebody might recognize one.',
      ['Hang them in pairs','By evening there are three different people with one warm hand, standing around trying to work it out.'],
      ['Let them hang one at a time','At five a little boy points so hard at a green one that his whole arm comes out of his coat.']],
    ['Call boxes',{wood:2,paper:1},'You can hear someone whisper through a piece of string. i want one where i can call debbie from the other end of the market.',
      ['Run it low along the hedge','“Can you hear me?” comes back from very close by. They’ve both walked toward each other, talking.'],
      ['String it between the roofs','They leave the cups on their hooks all night. In the wind the line sings a single low note.']],
    ['The tree with a name',{paper:2,fruit:2},'I was showing a little girl which tree her pear came from. She asked me which pear her tree came from.',
      ['Write down as much as we know','The card on the tree has room at the bottom. Someone fills in the last line in very large pencil.'],
      ['Plant one in a cup','There is quite a gathering three weeks later to see the seed push the ground up with its back.']],
    ['Stepping stones',{wood:3,seat:1},'yo. there’s about four inches of water out front and i just saw somebody turn around and go home.',
      ['Build a low walk','Erin walks back across in the driest socks anybody has ever seen. The second person across has wheels.'],
      ['Set the benches end to end','Erin sits at one end, feet in the river. It slowly gets crowded down there.']],
    ['Names at the gate',{book:2,paper:2},'We’ve counted everybody who walked in. What if you could write down the name of somebody you would have brought?',
      ['Put the book by the gate','Before lunch somebody puts down the name of a dog. Very soon there are two pages of dogs.'],
      ['Give everyone a page to take home','A woman brings one back the next day and asks Leda to read it aloud. Leda gets halfway down and starts again, slower.']],
    ['The sheet screen',{cloth:3,seat:2},'There’s a movie in a tin under my desk. It’s mostly the station before they tore the old part down. You can see everybody getting off work.',
      ['Project it on a white sheet','When the wind catches the sheet the crowd takes two steps backward at the same time.'],
      ['Use the clean wall across the tracks','A man in the crowd starts waving. A man on the wall waves back. He must have seen the camera.']],
    ['The finish line',{cloth:2,kite:1},'First one to the gate gets to call the next race. I need a ribbon you can drive right through.',
      ['Line up by the bridge','Three kids on foot, a girl on a bike and an old man on a luggage cart make a surprisingly close finish.'],
      ['Let the engineer count us in','The whistle is so loud they all jump. One of the little ones gets a head start of about a foot.']],
    ['A perch for Doctor',{kite:1,seat:1,cloth:1},'I think the cat wants to be outside. He sort of watches the wind as if he were trying to learn how to do it.',
      ['Build a platform by the flags','Jing sits on the grass with her laptop. The cat looks from her to the clouds. Both of them stay till dark.'],
      ['Put a hammock in the shade','He goes straight through the hole meant for his tail. Jing makes a tiny bell sound when she laughs.']],
    ['The long desk',{book:2,wood:3},'We’ve got all these people trying to use one little table. I want a place to work where I can keep an eye on Lulu without moving the computer.',
      ['Build around a tree','Ramya gets a page written. Lulu gets a page written. They trade and go back to work.'],
      ['Face the station','“I’m good for another hour.” She scoots the computer over a little and pats the bench.']],
    ['The warm bench',{seat:2,cloth:2},'Somebody’s always waiting for the bus when I come back from the hospital. The seat’s made of metal. In October you can feel it through your coat.',
      ['Fit a pad to the bench','He tries one end of it. By the time you get back with the other half he’s asleep.'],
      ['Hang a row of blankets','A blanket disappears. Two nights later it comes back washed, folded and holding a second one.']],
    ['Dinner under cover',{pie:3,cloth:2},'There’s enough food now. What we don’t have is enough inside. It’s going to rain at three.',
      ['Sew the awnings together','At three-fifteen there’s a drip. Mei puts a bowl under it. Luna brings a spoon.'],
      ['Move into the ticket office','Three people eat behind the glass. Mei slides a warm dish through the little hole every few minutes.']],
    ['A little more time',{kite:2,book:1,pie:1},'When we do the lights can you let me do the last one? I’ll tell you when.',
      ['Give her the switch','She waits till the train comes all the way around the bend. Then she turns on the whole town.'],
      ['Wait beside her','You don’t know what you’re waiting for. For a minute you both listen to the electricity in the wires. “Okay. Now.”']]
  ];
  const issue=d=>issues[d%12],plan=d=>plans[d%12];
  const guests=['debbie','breezy','isha','erin','leda','avery','sakura','jing','ramya','mark','mei','luna'];
  return {issues,plans,guests,issue,plan};
})();
