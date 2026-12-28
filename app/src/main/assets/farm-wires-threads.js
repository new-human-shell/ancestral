/* Still up? A night in ten overlapping group texts. These are entirely
   fictional exchanges. No account, contact list or real messages.
   Speakers index the participants of the thread, never a device contact. */
'use strict';
window.FarmWireThreads=(()=>{
  const nights=[
    {
      id:'spin',title:'who took these',street:'row-wash',spot:'The wash house',time:'7:42 PM',
      cast:['debbie','breezy','rachel','avery'],
      first:[
        [0,'breezy send me a picture of you at the beach'],
        [1,'okay?'],
        [0,'you in it'],
        [1,'oh'],
        [0,'dude'],
        [0,'i have 106 pictures of that weekend and the only one you’re in is of the little red mark that thing on the car door left on your leg'],
        [2,'Was it Breezy’s camera?'],
        [0,'yes.'],
        [1,'i had a really good time. was i supposed to put the camera down'],
        [3,'I think there’s one of all four of us outside the movies'],
        [1,'i took that one too lol']
      ],
      choices:[
        ['Where are you right now?',[[1,'folding literally every towel i own'],[0,'EVERYBODY GO DO LAUNDRY']]],
        ['Look in the windows behind us',[[2,'Hang on, I can see the parking lot.'],[3,'Oh hey. Whoever’s over by the car. That’s her shirt.']]],
        ['Let them talk',[[0,'are you at the wash house?'],[1,'yes. do NOT come here with your stupid camera'],[1,'i’ll meet you out front when i’m done']]]
      ],
      call:[[2,'Look at the door of the dryer.'],[1,'debbie don’t you dare'],[0,'i’m putting it down'],[0,'ok here. you’re allowed to take one of us.']],
      view:'Breezy has a towel over one shoulder. Debbie is trying to get it over both of them.',
      cue:'The round door. Just as it swings shut.',
      angles:['Breezy gets the towel','Both ends of the towel','A face in the glass'],
      answers:[
        [[1,'oh i like this one'],[3,'You’re halfway through saying something'],[1,'i was telling her to get off my foot']],
        [[0,'HAHAHA'],[1,'i’m not even mad. can i have the one right before it too'],[0,'i have 105 more of those']],
        [[0,'wait'],[0,'in the dryer door'],[1,'well well well'],[1,'look who got himself in the picture']]
      ],
      muchLater:[[0,'i had to replace that stupid dryer'],[1,'it’s at my place. just the door. i use it for a mirror.']],
      trace:'Somebody has polished a little circle of glass at exactly the height of a face.'
    },
    {
      id:'level',title:'please bring a ruler',street:'row-table',spot:'The long table',time:'8:03 PM',
      cast:['erin','leda','tadeg','chris'],
      first:[
        [0,'yo i need like four people real fast'],[2,'How fast?'],
        [0,'normal human speed. there’s a table outside the school. come sit down'],
        [1,'I’m sitting at it now. Erin says there’s a hill in it.'],
        [0,'i poured tea and it all went over to her end'],[3,'That sounds like a slope.'],
        [0,'you’ll be wanting to save that comment until you get here and try it from the other end'],
        [2,'Can I bring my dinner?'],[1,'Better bring it in something with a lid.']
      ],
      choices:[
        ['Try a marble',[[0,'that’s a really good idea'],[0,'chris get it out from under the car please']]],
        ['Look underneath',[[1,'There’s a small person under here, if that’s any help.'],[3,'Does the small person have a knee against the underside of the table?']]],
        ['Wait for the results',[[0,'ok a second independent trial has reproduced the wet pants']]]
      ],
      call:[[2,'I’ve got a very good view along it from the gate.'],[1,'All in favor of sitting still for a second?'],[0,'ready go']],
      view:'A cup is making a small journey across a very long table.',
      cue:'Look down. Somebody almost too small to see is pushing up.',
      angles:['Tea at the near end','Tea at the far end','The assistant'],
      answers:[
        [[0,'that one’s going in the paper'],[1,'I’d like a copy for the cleaners.']],
        [[3,'Look at my hand. I knew it was going to do that and I still tried to catch it.'],[0,'that’s why i gave you the empty cup']],
        [[1,'Well, there’s the hill.'],[0,'yo look at that little proud face'],[2,'I think we’re supposed to do it again.']]
      ],
      muchLater:[[1,'The assistant has written to say it was both feet.'],[0,'no way she remembers this'],[1,'She does. She wants us to put her name first.']],
      trace:'Under the table, in chalk, two little footprints and the names of four witnesses.'
    },
    {
      id:'moon',title:'Wolkes are you outside',street:'row-river',spot:'The river steps',time:'8:21 PM',
      cast:['sakura','isha','amelie','daniel'],
      first:[
        [0,'Wolkes!'],[0,'Go outside. Bring a little plate.'],[3,'Hi I think you added me by accident'],
        [0,'Do you have a little plate?'],[3,'yes'],[0,'Then no.'],
        [2,'She’s on the river steps. I have a plate and a pot lid.'],
        [1,'Wilkees ours is full of water. The moon is in it and you can see the inside of somebody’s kitchen at the same time.'],
        [3,'I’m outside. Which part of outside?'],[0,'The part with all of us in it.']
      ],
      choices:[
        ['I’ve got a soup bowl',[[0,'Good. I’m hungry.'],[1,'Is there any soup in it? We have all the equipment.']]],
        ['Whose kitchen?',[[2,'Top floor. The one with the very tall man drying dishes.'],[3,'oh. that’s me.']]],
        ['Walk down without answering',[[0,'I can HEAR you coming. You have the noisiest shoes.']]]
      ],
      call:[[2,'Look. There’s another one in the river.'],[1,'Wait until he puts his plate down.'],[0,'Everybody hold their breath. Even you upstairs.']],
      view:'The light in an upstairs apartment and two moons on two different bodies of water.',
      cue:'When the little bowl is full, line it up with the moon on the river.',
      angles:['The kitchen light','A bowl on the steps','An almost perfect eclipse'],
      answers:[
        [[3,'I can see myself in my own kitchen. That’s extremely peculiar.'],[0,'Have you ever seen your house from a boat?'],[3,'no'],[0,'Tomorrow.']],
        [[1,'You got Sakura’s thumb over one edge. Look how big it is compared with the moon.'],[0,'I have very strong thumbs.']],
        [[2,'There were three just then.'],[1,'Oh. I thought that was a reflection.'],[3,'It’s the little light on your phone.']]
      ],
      muchLater:[[3,'Went down there last night. The railing’s higher.'],[0,'You have to go down one more step.'],[3,'oh wow'],[3,'there it is']],
      trace:'An ordinary white plate. Under it somebody has written ONE MORE STEP.'
    },
    {
      id:'seat',title:'just one',street:'loop-counter',spot:'The glass counter',time:'8:58 PM',
      cast:['emily','michelle','hayley','vanessa'],
      first:[
        [0,'Do any of you ever go out to dinner by yourself?'],[2,'yes. why?'],
        [0,'I did today. At that place across the street.'],[0,'She took the other plate away while I was looking at the menu and I almost got up and went home.'],
        [1,'come over here. i’ll make you something'],[0,'It was GOOD. I sat and ate and read and they left me alone.'],
        [3,'What did you order?'],[0,'The thing for two.'],[2,'Excellent.'],
        [0,'Can we leave the other plate there when someone comes in? Just till they ask us to take it.']
      ],
      choices:[
        ['Leave it there',[[3,'I can put the menu on it. Then you don’t have that big white circle in front of you.']]],
        ['Let them choose when they sit down',[[1,'i’ll put a stack on the end. take what you need.'],[2,'I’ve seen you eat. Better make it a tall stack.']]],
        ['Read along',[[0,'I felt so dumb typing this.'],[3,'I’ve been thinking about that plate all the way home.']]]
      ],
      call:[[2,'look across the street.'],[1,'oh is that you again?'],[0,'They have a thing for four.']],
      view:'One person at a great big table by the window. There’s a book, a small lamp and quite a lot of food.',
      cue:'Watch the window opposite the table as the sign switches off.',
      angles:['At the window','Something for four','Four separate tables'],
      answers:[
        [[2,'You look so happy there.'],[0,'I am.']],
        [[1,'i can see what’s left under the napkin. i’ll be there in five.'],[0,'Good. Bring me another book.']],
        [[3,'We’re all there.'],[0,'All of you went out?'],[2,'yes. we went out by ourselves.'],[1,'the lady thinks we had a fight']]
      ],
      muchLater:[[0,'Somebody came in tonight. Sat down. Moved the other plate to the side and put her book on it.'],[3,'Did you tell her?'],[0,'No.']],
      trace:'A single place set by the window. The plate across from it holds a paperback.'
    },
    {
      id:'bike',title:'don’t let go',street:'loop-garage',spot:'The bicycle shed',time:'9:14 PM',
      cast:['jocelyn','marjorie','kara','madeleine'],
      first:[
        [2,'could somebody come hold the back of a bike'],[0,'I can. Whose bike?'],
        [2,'mine'],[1,'The wheel’s back on. Did something come loose?'],[2,'no'],
        [2,'i never actually learned how to ride it ok'],[0,'How have you been getting it here every day?'],
        [2,'i walk the whole way with it'],[3,'I used to take mine for walks. I had a little basket and I’d put my gloves in there.'],
        [2,'can we please do this now while it’s dark out']
      ],
      choices:[
        ['I’ll watch the road for cars',[[2,'thank you. can you stand with your back to me'],[0,'We can all do that. I’ll run backwards.']]],
        ['Take the pedals off first',[[1,'Just did.'],[2,'oh my god that’s so much easier']]],
        ['Give them some privacy',[[0,'All right. The light stays off till you say.']]]
      ],
      call:[[1,'We’ve got a lamp on the back. You’ll be able to see the bike go past the wall.'],[2,'i want a picture if i do it'],[2,'IF']],
      view:'A red tail light, two wheels and a rapidly lengthening shadow.',
      cue:'Catch the space between the back of the seat and Jocelyn’s hand.',
      angles:['Still holding on','On two wheels','The first inch'],
      answers:[
        [[2,'why are my shoulders way up there by my ears'],[3,'I love how fast her legs are going to keep up with you.']],
        [[2,'look at me'],[2,'look at me look at me look at me'],[0,'I’m looking.']],
        [[2,'stop'],[2,'back up one. that little bit there. were you already letting go?'],[0,'I was trying to catch you. You got away.']]
      ],
      muchLater:[[2,'do you guys remember how i made you all go outside at night'],[1,'You just passed me on the bridge. I waved.'],[2,'i saw. i still can’t take my hands off.']],
      trace:'A chalk mark where the other hand came off. The next mark is forty feet away.'
    },
    {
      id:'sing',title:'sound check',street:'loop-steps',spot:'The stone steps',time:'9:37 PM',
      cast:['nazanin','linn','danielle','serina'],
      first:[
        [1,'Anybody still at the hall?'],[2,'On the steps. Serina’s with me.'],
        [1,'We can hear the whole concert in the laundromat.'],[0,'Oh dear.'],[1,'It’s lovely.'],
        [0,'I was just practicing the bit I couldn’t get right this afternoon.'],
        [3,'The ladies getting their washing are singing it back to you.'],
        [0,'I thought that was the speakers.'],[2,'Do it again. I’ll leave the door open.']
      ],
      choices:[
        ['Ask them for the next line',[[1,'They don’t know the words.'],[0,'Oh thank goodness. I don’t either.']]],
        ['Let’s try it without the piano',[[0,'Here goes.'],[2,'Oh wow. You can hear them all the way up here.']]],
        ['Just listen',[[3,'Wait for the washers to go off. It’s absolutely beautiful.']]]
      ],
      call:[[1,'Wave something white when we’re supposed to come in.'],[0,'Would a sock do?'],[2,'I can see it!']],
      view:'One sock above a crowd on the steps. Four mouths and a whole street trying to come in together.',
      cue:'Wait for the hand with the sock to come down. Look up at the windows.',
      angles:['The conductor','On the downbeat','A little late'],
      answers:[
        [[0,'It’s a very good picture. I wish I’d had time to put the sock on my hand properly.'],[1,'You had an audience of eight, give or take a dryer.']],
        [[3,'The whole street is shaped like an O.'],[2,'My face hurts. Can we do that every Sunday?']],
        [[1,'Top window. See that hand?'],[3,'They’re always about half a second behind.'],[0,'So that’s how long it takes to get over there.']]
      ],
      muchLater:[[3,'I heard somebody whistling it on the tram.'],[1,'With the bit at the end?'],[3,'With the bit at the end.']],
      trace:'A white sock on a stick, waiting in a folded music stand.'
    },
    {
      id:'cake',title:'what day is it there',street:'noon-office',spot:'The little office',time:'10:02 PM',
      cast:['janelle','joel','jami','rae'],
      first:[
        [0,'quick everybody say happy birthday'],[1,'Happy birthday.'],[3,'happy birthday!!'],[2,'Whose?'],
        [0,'my brother. he’s asleep. i’m collecting them so the minute he wakes up i can send them all at once'],
        [3,'i’m about to be asleep too. what time is it there?'],[0,'tomorrow'],[1,'I can do better than that. Give me a minute.'],
        [0,'i’m sorry i know it’s a dumb thing to ask'],[1,'I’m in the office blowing up balloons. Please come help.']
      ],
      choices:[
        ['I can get the lights',[[1,'Leave the one over the sink. I’m making icing.'],[0,'wait are we making an actual cake']]],
        ['Can I say it tomorrow too?',[[0,'yes please he’s got like the whole day over there with absolutely nothing to do']]],
        ['Start walking',[[2,'I unlocked the side door. It sticks.'],[3,'you can climb in through the window. i did.']]]
      ],
      call:[[0,'ok there’s one candle because we collectively have one candle'],[3,'turn the cake around your sleeve is in it'],[0,'ready?']],
      view:'A small cake going round the world on a video call. Joel is holding the phone very steady.',
      cue:'There’s a tiny square of daylight on the phone. Wait for the room on the far side to wake up.',
      angles:['The candle','The kitchen crew','Tomorrow morning'],
      answers:[
        [[1,'You can see how little cake there is under that icing.'],[0,'he said save him the piece in front.']],
        [[3,'look at our faces. we’ve all got our mouths puckered up.'],[2,'We all helped.']],
        [[0,'you got him!'],[0,'that’s his face when he first realized he knew all the people at this end'],[1,'Keep that one. Please.']]
      ],
      muchLater:[[0,'every year i just send him that one now'],[3,'happy birthday!!'],[0,'i’ll tell him you said so. he always asks.']],
      trace:'A bent paper hat with two different dates on it.'
    },
    {
      id:'ink',title:'stop the press',street:'bindery-press',spot:'The printing floor',time:'10:49 PM',
      cast:['tamsin','max','tracy','jaimie'],
      first:[
        [2,'Max could you check page 11 in the green one'],[1,'What am I looking for?'],
        [2,'last line. mine says “when we were here”'],[0,'So does the one in my drawer.'],
        [1,'Mine says “when we were her.”'],[3,'hi hi. i think mine was the first one. it says “when we were here.”'],
        [0,'We’ve lost an e.'],[1,'That’s a spectacular sentence without it.'],
        [2,'my daughter read it that way the first time and she didn’t say anything. just went right on reading.']
      ],
      choices:[
        ['Read it aloud both ways',[[1,'I’ve done that about thirty times.'],[3,'we know. you’re beside a vent.']]],
        ['Has anybody asked your daughter?',[[2,'just did. she says how could they be here if they’re in the book']]],
        ['Wait for the editor',[[0,'I know what the author wrote. I don’t know what she’d have written if she’d seen this.']]]
      ],
      call:[[3,'oh! come downstairs. there’s this little shiny bit going round.'],[0,'Don’t touch the press. I’ll stop it.'],[1,'There goes page eleven.']],
      view:'A sheet flutters out of a green press. A tiny glint goes round and round on the belt.',
      cue:'The letter has fallen off. See where it lands when the paper comes out.',
      angles:['The line as it stood','The new sentence','The missing e'],
      answers:[
        [[2,'i’ll show her this one when she wakes up.'],[1,'I wouldn’t be surprised if she still read it the other way.']],
        [[0,'I put one copy aside. In the top drawer.'],[1,'For me?'],[0,'For the little girl. You have yours.']],
        [[3,'hi i have it on my sleeve apparently'],[2,'please don’t move'],[0,'We can fix it now.'],[1,'Could we wait a minute?']]
      ],
      muchLater:[[2,'she’s reading to me now.'],[1,'Which one?'],[2,'she goes “when we were me.” then she looks at me. every single time.']],
      trace:'In the drawer, a green book with one small letter sewn into the cuff of the dust jacket.'
    },
    {
      id:'seed',title:'return by Friday',street:'bindery-garden',spot:'The garden wall',time:'11:26 PM',
      cast:['eva','michael','kira','andy'],
      first:[
        [0,'Might be a little late with the garden book.'],[1,'How late?'],
        [0,'Well, something’s coming up in it.'],[3,'In the garden?'],[0,'In the book.'],
        [0,'I took it out to identify what was coming up in the garden and I left the book out there all week.'],
        [2,'Don’t move it! Is it the one with my name on the card?'],[0,'Yes.'],
        [2,'I used to put seeds in there. Beside the pictures so I’d remember what they were.'],
        [1,'I am going to need to have a look at this before I can renew it.']
      ],
      choices:[
        ['Which page?',[[0,'I can’t open it any further. There’s a root through the index.'],[3,'Excellent specimen of whatever that is.']]],
        ['Can we take it out of the book?',[[2,'Possibly we can take the book out of it.']]],
        ['Leave it alone',[[1,'I’ve renewed it.'],[1,'Please collect the book as soon as the weather permits.']]]
      ],
      call:[[0,'I’m trying to take a picture for the card. It’s quite dark.'],[3,'I shall illuminate it with the light on my hat.'],[2,'Oh, look what’s underneath.']],
      view:'A green shoot pushes up through a book. In the beam from Andy’s hat you can see the card.',
      cue:'Let the wind lift the page. Look for the old card beside the root.',
      angles:['A plant in a book','A picture of a plant','The last two borrowers'],
      answers:[
        [[1,'I believe we can keep it on the premises.'],[2,'Where?'],[1,'Somewhere between gardening and local history.']],
        [[2,'Thank you! I’ve been trying to remember for years.'],[0,'What is it?'],[2,'A nasturtium.']],
        [[0,'Kira you had it out just before me.'],[2,'Sixteen years before you.'],[0,'You were the last one. I thought we were both kids.']]
      ],
      muchLater:[[3,'Sir or madam. Kindly renew the nasturtium.'],[1,'Done.'],[3,'And the book.']],
      trace:'A library card in a pot under the garden tap. The dates run all the way over the edge.'
    },
    {
      id:'light',title:'still up?',street:'bindery-dinner',spot:'The long kitchen',time:'12:11 AM',
      cast:['diana','jenni','charles','kathy'],
      first:[
        [0,'Still up?'],[1,'yes honey'],[2,'Yes.'],[3,'I am. What is it?'],
        [0,'Nothing. I’m sorry. I didn’t realize everybody would get that.'],[1,'too late i already put something in the oven'],
        [0,'I was just going to ask you to leave the kitchen light on.'],
        [3,'Are you coming by?'],[0,'No, I’m home.'],
        [0,'I can see it in the distance from here. It’s nice sometimes when I’m up late.']
      ],
      choices:[
        ['I’ll put mine on too',[[2,'Hang on. Which way are we facing?'],[0,'Other way Charles.'],[2,'There.']]],
        ['Is this the one?',[[0,'I can see it. It’s the little orange one just under the clock.'],[3,'That’s the oven.']]],
        ['Stay on the line',[[3,'Of course I’ll leave it on.'],[1,'can you see me waving']]]
      ],
      call:[[2,'Quite a few have come on since you asked.'],[0,'Could somebody take a picture of it for me? My phone just makes a big white thing.'],[1,'come stand in the back yard']],
      view:'A whole row of dark kitchens on the far side of the water. One by one, someone is awake.',
      cue:'Hold the camera on the very last dark window, including a little of the water below.',
      angles:['The light over the sink','The street awake','This side of the water'],
      answers:[
        [[0,'Yes. That’s the one. Thank you.'],[1,'i’ll keep it on till you tell me.']],
        [[3,'That’s more people than we usually get for dinner.'],[2,'I didn’t realize how many of you I could see from here.']],
        [[0,'The one at the very bottom.'],[2,'Diana, is that yours?'],[0,'It’s the light from the phone. It’s the person taking the picture.']]
      ],
      muchLater:[[0,'Still up?'],[1,'yes honey'],[2,'Yes.'],[3,'Of course.']],
      trace:'On the switch by the sink a note in blue ink says PLEASE LEAVE ON.'
    }
  ];
  const where=k=>nights.findIndex(n=>n.cast.includes(k));
  const at=area=>nights.findIndex(n=>n.street===area);
  const is=n=>Number.isInteger(n)&&n>=0&&n<nights.length;
  return {nights,where,at,is};
})();
