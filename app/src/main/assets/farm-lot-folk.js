/* The want ads. Speakers are town characters. Everyone here can
   still be found at their proper job and front door in the main game. */
'use strict';
window.FarmLotFolk=(()=>{
  const people={
    debbie:['yard',{wood:2,cloth:1},'A shorter counter','got a customer who comes in with exactly the right change every time. i’d like to see her face. so far it’s just five little fingers coming up over the edge.',
      'The little girl counts the coins into Debbie’s hand. Debbie counts them back. At the new counter it takes a good ten minutes to buy a stamp.','Five copper coins'],
    breezy:['loom',{kite:1,paper:1},'A very high microphone','debbie says the wind sounds different up there. i told her no it doesn’t. i was lying. can we send my little tape recorder up?',
      'For a long time the little speaker makes a sound like breathing. Then, very clearly and from a considerable distance, “BREEZY I TOLD YOU.”','A spool of blue thread'],
    erin:['shop',{seat:2},'One adjustable pair of legs','yo i’ve been making everything the same height. this has a serious flaw which is that the people are different heights.',
      'She has four people try a chair. On the fourth try a child sits perfectly still with both feet flat on the ground. Erin looks as pleased as if the thing had flown.','A pencil with two marks'],
    sakura:['oven',{fruit:3,pie:1},'Directions to the bakery','Wolkes. I need four pears and you’re allowed to eat one if you replace it with a pie. I have a very good idea for a sign.',
      'There is a trail of pears leading up to the window. The sign at the end is Sakura, sitting under the awning eating a pie.','Three pear stems'],
    leda:['read',{book:1,seat:2},'Office hours','I want to hold office hours on the platform. There’s a woman on the eleven forty who always has about a minute and a half to tell me what she thinks.',
      'At eleven forty the two of them sit down. The doors close. The train leaves. Neither of them looks up.','A timetable with one time circled'],
    avery:['book',{paper:2,cloth:1},'Somebody to do the tickets','We’re showing a movie that’s longer than the last train waits. If you have to go, I want to give you a ticket to come back and see the end.',
      'Two months later a boy holds out the stub. Avery recognizes the seat number and takes him to exactly the right place.','The perforated end'],
    isha:['pear',{fruit:2,book:1},'Two versions of a pear','Wilkees. I’m trying to draw one of these from memory. I ate the model. Have you got another one?',
      'The picture has a dent where her thumb was. The new pear doesn’t. She puts the two things side by side. “That’s interesting.”','A tiny yellow drawing'],
    rachel:['book',{paper:4},'A picture that takes a while','Can I try printing the same thing four times? I think I’m getting impatient about halfway through.',
      'On the fourth sheet you can just make out two faces. On the first you can see which way the rain is falling. She keeps both.','An empty border'],
    emily:['tea',{pie:2,seat:1},'An extra lunch break','I have to go home for a bit. I’d like the person watching the window to get a chance to sit down too.',
      'She comes back early. They take the rest of the break together, sitting on the same stool.','A clean fork'],
    jocelyn:['horse',{wood:3,cloth:1},'A ramp for the little horse','A girl keeps going around the outside of the fence on her bike. Can we make it so she can come all the way in?',
      'The horse goes round with a bicycle lashed to its sidecar. The girl is very firm about being allowed to pedal.','A spoke with a red ribbon'],
    michelle:['shop',{seat:1,wood:2},'A chair for a chair','it should be small. about six inches. i’m making a window display of the room the window’s in.',
      'There’s a tiny second window inside the first. Michelle is working on a chair about the size of a match head.','A very small cushion'],
    hayley:['pear',{fruit:3,cloth:1},'A pear sling','the good ones fall while i’m asleep. i want to catch them without having to be there.',
      'In the morning the sling contains one pear, two leaves and a very startled squirrel.','A little tooth mark'],
    vanessa:['kite',{cloth:2,paper:2},'Room for one more','I promised the children we’d make a kite with everybody’s name on it. Somebody came in after I’d already cut out the wings.',
      'There’s a long narrow tail covered in names. All the children wanted to sit with the new kid.','A scrap of the seating chart'],
    marjorie:['yard',{wood:2,paper:1},'A drawer you can’t spill','Every screw that falls on this floor goes straight between the boards. I know because I’ve looked underneath.',
      'The new tray slides out. Every screw is in a separate paper fold. At the back, under an old price tag, is somebody’s wedding band.','An old price tag'],
    kara:['air',{kite:1,cloth:2},'A flag for the back','i need one that can stick way up over a parked car. i don’t think anybody can see me coming out of the side street.',
      'A yellow pennant glides down the far side of a row of cars. When she turns at the corner the whole bicycle comes out from underneath it.','A yellow triangle'],
    madeleine:['horse',{seat:1,paper:2},'A place for a conductor','We’ll need one ticket for everybody still waiting when it shuts down. I’d like to sit beside the gate until they’ve all had a turn.',
      'Madeleine has the last ride. She sits sideways, holding her ring of keys out over the rail to make the bell go off every time around.','A punched ticket'],
    nazanin:['air',{kite:2},'A pair of high notes','I think if I can get two strings up there at the same time I can tune one to the other.',
      'The higher of the two notes bends. Nazanin lets out an inch of string. For a moment the air is perfectly still.','A tuning key'],
    linn:['loom',{cloth:3},'A curtain that goes up','I pulled on it and the whole thing came down. On the plus side I got the biggest laugh of the evening.',
      'This time it goes all the way up. Afterward she shows you the extra hook that makes it come down on purpose.','A brass hook'],
    danielle:['mill',{paper:2,wood:1},'One large ear','Can you make me a cone about the size of a dinner plate? I can hear someone singing through the floor.',
      'It’s the man loading the train one suitcase at a time. She lowers the cone out the window and asks for the first verse again.','A roll of brown paper'],
    serina:['tea',{pie:1,fruit:2},'Refreshments for the audience','I’m expecting six. Seven if the little one wakes up. Is there anything you can cut into seven?',
      'Six people eat a slice each. The seventh is halfway through a pear, sitting up in a box of clean towels.','A little paper bib'],
    amelie:['book',{book:1,paper:2},'Page with a view','I’d like to cut a small square through every page. The book is about my window and it makes more sense if you can see out.',
      'The old man on the next roof turns up on every page. On page seventeen he takes off his hat.','A square of blue paper'],
    daniel:['read',{book:1,wood:2},'A frame with hinges','I think you could hang a book like a picture and turn the page every morning. Anybody waiting for the train could read it.',
      'The man who catches the 6:15 has reached page nine. He comes down on Sunday in his slippers.','A tiny brass hinge'],
    tadeg:['yard',{wood:3,seat:1},'A seat under the clock','I’ve been trying to catch the minute hand at the exact instant it moves. I may be here for some time.',
      '“I got it.” The next time you walk past he’s still there. “I’d like to see it do it again.”','A single tick mark'],
    chris:['mill',{paper:3,cloth:1},'Something I can draw on twice','I painted the board black and all the chalk slid off. Does anybody have a piece of rough paper I can glue to the front?',
      'The first word on it is WET. The second, in smaller writing, is STILL.','A piece of damp chalk'],
    janelle:['oven',{pie:1,paper:1},'Breakfast to go','can i get one slice exactly the size of the little box the post office sells? i want to send my brother a piece.',
      'On the back of the address label she has drawn a fork and knife. On the inside flap, a whole kitchen.','A square of waxed paper'],
    joel:['book',{paper:4,wood:1},'A stamp of the station','Every invitation I’ve sent this month has a little empty square in one corner. I’d like to put a drawing of the building there.',
      'In the little empty square on the front of the building is a little empty square. Joel puts his glasses on.','A crooked block of wood'],
    jami:['shop',{seat:1,cloth:1},'A doorstop you can sit on','Every time I answer the door it tries to shut before I’ve said hello. I think a stool with some weight on it might do the trick.',
      'She ends up sitting in the doorway talking to the mail carrier. The next customer steps carefully over both of them.','A spring from a screen door'],
    rae:['tea',{pie:2,fruit:1},'Breakfast at four','i just got up. is there anywhere i can get a piece of pie and something that counts as breakfast?',
      'Rae sets the pear on a little saucer, moves it out of the way and has both slices. When she leaves she takes the pear for lunch.','A napkin folded like a pillow'],
    tamsin:['read',{book:2},'A second copy','I want a book to lend and another one I can write in. When I write in the one I lend I spend the whole week trying to remember what I wrote.',
      'She opens the clean copy and finds a long argument along the margin, in three different hands. She sits down to answer.','An extremely sharp pencil'],
    max:['book',{paper:2,book:1},'Two perfectly good beginnings','We need a cover on both sides and a blank page exactly in the middle. It’s all right if it costs twice as much.',
      'Two children start at opposite ends. Their heads meet with an audible knock just before the blank page.','A title printed upside down'],
    tracy:['read',{seat:1,book:1},'Half an hour','my daughter’s been asking me to sit with her while she reads. i keep getting up to do things. can i borrow one of the heavy chairs?',
      'Halfway down the next page the little voice stops. Tracy looks over. Her daughter has turned the book so they can both see.','A bookmark made of yarn'],
    jaimie:['mill',{paper:4},'A bag for the corrections','hi could i have some of the paper with a mistake on one side? any mistake. it’ll be on the inside of the bag.',
      'You can see a small word at the bottom of the bag when she holds it up to the light. She gives it a shake. The word stays.','A cutout letter'],
    eva:['pear',{fruit:2,paper:1},'The skin in one piece','I’m trying to flatten the peel out on a piece of paper. I’d like to show the children how much outside a pear has.',
      'She cuts a spiral, then another spiral going the other way. Somewhere in the middle the two children start giving her instructions.','A pale green spiral'],
    michael:['read',{book:1,cloth:1},'A raincoat for the dictionary','We are having to close the outdoor reading room rather a lot. I think if I can keep one book out there we can still call it open.',
      'A man is standing in the rain looking something up. Michael waits until he’s gone, then turns the book around to see which word.','A waterproof bookmark'],
    kira:['pear',{fruit:4},'A row by the wall','Do you mind if I take the seeds out before you make the pies? There used to be a whole row of trees by the garden wall.',
      'There are eight little sticks in a row. On the last one, in Eva’s handwriting, PLEASE BE A PEAR.','A label on a stick'],
    andy:['yard',{wood:2,cloth:1},'A handle for the hatch','I have contrived a way to open the roof hatch from the ground. Regrettably it requires someone to go up on the roof first.',
      'He gives the cord a little pull. A square of bright blue drops into the ceiling. Four people standing underneath put their heads back.','A knot you can untie with one hand'],
    diana:['loom',{cloth:2,paper:1},'A ribbon','I’ve been typing on the same piece of ribbon for so long I can read the letters on the cloth. Can I get a clean one?',
      'She gives the old ribbon to Jenni. They sit beside the window and turn it between them, one sentence at a time.','A blue thumbprint'],
    jenni:['oven',{pie:2,cloth:1},'An apron with a big pocket','i’ve got this idea that i can carry two plates in my hands and one in front of me. we’ll try it with something cold first.',
      'She makes the entire trip without dropping a crumb. At the last moment one of the customers stands up and takes the pie out of her pocket.','A pocket full of crumbs'],
    charles:['horse',{seat:2,wood:2},'A pair of platform seats','When the trains are late everyone ends up standing in the draft by the door. I’d like to move two seats a little farther down.',
      'The two seats face each other. The people in them miss a perfectly punctual train. Charles pretends not to notice.','A platform pass'],
    kathy:['tea',{pie:2,book:1},'Supper and a reading','I’ve been asked to read something at the end of the meal. Do you have anything that’s about as long as it takes to eat a piece of pie?',
      'She reads the last line twice. The second time through everybody puts down a fork.','A recipe in twelve lines']
  };
  const keys=Object.keys(people);
  const name=k=>FarmSkyHands.name(k);
  const has=k=>Object.hasOwn(people,k);
  const gift=k=>people[k][1];
  const ticket=k=>people[k][2];
  const job=k=>people[k][0];
  // Five people take a turn each Saturday. After eight Saturdays
  // everybody has had one, including the people whose errands are done.
  function shift(day){
    return Array.from({length:5},(_,i)=>keys[((day*5+i)*13)%keys.length]);
  }
  function turn(day,k){
    for(let i=0;i<8;i++)if(shift(day+i).includes(k))return i;
    return -1;
  }
  return {people,keys,has,name,gift,ticket,job,shift,turn};
})();
