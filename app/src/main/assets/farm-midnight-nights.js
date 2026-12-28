/* Halfway Grocery. Each shift is a night in the shop's book. The tiny
   clock inside the cover leaves the rest of town where the player left it.
   Everyone here has something else to do when they get home. */
'use strict';
window.FarmMidnightNights=(()=>{
  const goods=[
    ['Coffee',125],['Tea',105],['Bread roll',75],['Pear',60],
    ['Milk',145],['Lemonade',95],['Notebook',170],['Tape',80]
  ];
  const sections=['The two pots','Bread and fruit','The cooler','Odds and ends'];
  const cast={
    worker:['The clerk',28,'Female',3,'#276f72'],
    nita:['Nita',46,'Female',8,'#317678'],rafi:['Rafi',25,'Male',7,'#a75542'],
    mavis:['Mavis',26,'Female',12,'#c78141'],pat:['Vic',45,'Female',6,'#515e83'],
    mark:['Mark',69,'Male','mark','#46887d'],susie:['Susie',67,'Female','susie-older','#b34c56'],
    jing:['Jing Lin',22,'Female',5,'#8f71a7'],eli:['Eli',24,'Male',11,'#46689a'],
    ruth:['Ruth',68,'Female',12,'#6a677d'],leon:['Leon',37,'Male',7,'#415991'],
    breezy:['Breezy',FarmAge.breezy,'Female'],avery:['Avery',32,'Female'],isha:['Isha',32,'Female'],
    juneau:['Mrs. Vale',55,'Female',4,'#994058'],gil:['Gil',29,'Male',2,'#55716c'],
    polly:['Polly',34,'Female',9,'#932b42'],fernando:['Fernando',49,'Male',10,'#517483'],
    kirti:['Kirti',28,'Female',14,'#ca7746'],otto:['Otto',40,'Male',1,'#417580']
  };
  const title=k=>cast[k]?.[0]||'A neighbor';
  // Time in minutes since the preceding midnight. Some nights run past it.
  const nights=[
    [3,1256,'The sticky end','The woman behind the counter has taken the drawer out of the register. She’s using it to sort buttons.',
      '“I’m Nita. They gave me the night off. I got as far as the door and remembered the buttons. Can you give me a hand?”',
      'Two little squares of tape are stuck to the counter. One has a fingerprint in it.'],
    [3,1427,'Between two machines','A man at the end of the aisle is holding a cup under the spout. There’s no coffee coming out.',
      'Nita says, “He’s already had his. He’s listening.”',
      'The man drove off ten minutes ago. Nita catches herself keeping time with the tongs.'],
    [3,1218,'Hands in the picture','There’s a strip of masking tape on the floor and a second strip three feet away.',
      '“I promised Susie she could try something between the two lines. I said it would depend on how big it was.”',
      'The masking tape comes away in one long piece. The tile underneath is a much lighter color.'],
    [3,1353,'The short way','All evening people have been coming through the back door. Someone moved the bus stop sixteen yards.',
      '“That earns me a new sign,” Nita says, “and a visit from every person in this town who has ever taken a bus.”',
      'One man comes through, takes off his hat, turns around and walks back the long way.'],
    [5,1182,'A spring onion','Two years later. A dab of icing on a black coat. Someone puts a small cardboard box beside the register.',
      'Nita holds it against her ear. “No, I know it’s cake. I think I’ve lost an earring.”',
      'The earring is in her other ear. That’s where she keeps it when the back comes off.'],
    [5,1501,'The closing number','The ice machine finishes making ice. In the silence after the crash there’s a little squeak.',
      'Rafi has come in with a hand truck piled so high he has to walk beside it to see where he’s going.',
      'A pair of wheels draws two long commas on the wet pavement.'],
    [8,1267,'The back of the screen','The price of a roll has gone up on the board three times. Somebody has changed it back three times.',
      '“If the artists are here for the screening, I said they could use the white wall by the loading bay.”',
      'There’s a perfect little rectangle of clean concrete where everybody’s feet were.'],
    [8,1384,'The door is on the bus','A pencil on a string stretches from the counter to the street map but falls two inches short.',
      'Someone has voted for a longer pencil by writing LONGER PENCIL on the wall.',
      'When you go to put the map away, all the little streets have been traced over twice.'],
    [8,1492,'The hole in the sleeve','There’s a record under the counter. On the sleeve, two words in black pencil. SIDE TWO.',
      'Nita turns it over. “That’s what it says on this side too.”',
      'The record goes in a bag marked TAKE HOME. In the morning it’s still here, being played.'],
    [15,1168,'The first minute','Years later. A new coffee machine, an old stool. The counter has been cut down at one end.',
      '“Lower than the old one,” says Nita. “Children keep coming in to see if I really have feet.”',
      'A small shoe print comes off the glass. There’s one just like it two inches higher up.'],
    [15,1348,'Next one’s yours','The longest evening of the summer. The light has been going for an hour and a half.',
      'Two people are waiting for each other in different aisles. It takes them the better part of a song to work it out.',
      'There’s a new recording in the drawer. In the silence before it starts, someone pulls a chair up beside somebody else.'],
    [28,1380,'A roll of tape','Luna, twenty-eight, checks the little mark on the floor where she used to stand to see over the counter.',
      '“You’ll know most of it,” Nita says. “The key sticks now. Lift it first.”',
      'Luna puts the drawer back. It takes her three tries to get it quite level.']
  ];
  // An observation, a request, two ways to help, then (occasionally)
  // an earlier gesture seen again. No choice is a relationship score.
  const guests=[
    {k:'jing',want:[7,6],task:'fold',
      in:'A tiny bell. A woman in a purple sweater has a notebook tucked under one arm and a paper sack tucked under the other.',
      ask:'“May I see the quiet tape?” She tries peeling half an inch off each roll. “Doctor comes running when he hears the other kind.”',
      work:'She’d like to be able to open the parcel with one hand. The other one, she says, is generally under a cat.',
      out:'Jing slides a thumb under the paper to see if it works. “Could I have one more piece?”',
      choices:[
        ['Turn the sticky end back on itself','“An ear.” She folds another one, much smaller, for the spare roll.','A little ear of tape'],
        ['Make a loop big enough for a finger','She hooks it on her little finger. “Now I can carry a cup, too.”','A loop for one finger']
      ]},
    {k:'mavis',want:[0,2,3],task:'tray',
      in:'The woman coming in holds the door for Jing. They both keep hold of it for longer than necessary.',
      ask:'“The roll and the pear are mine. The cup is going about fourteen miles. I’m Mavis. I’ve got the bakery route.”',
      work:'The seat in the van tips toward the door. A cardboard carrier will keep the cup level.',
      out:'Mavis goes outside. She comes back in. “How did you do the thing on the end of her tape?”',
      choices:[
        ['Show her on the bag','She tries opening it with one hand behind her back. “Good. That’s good.”','A bag opened one-handed'],
        ['Give her the last few inches to try','At the red light she’s still sitting up there folding it.','A piece for the road']
      ]},
    {k:'mark',want:[4],task:'beat',
      in:'Mark is standing between the coffee pot and the refrigerator. “Come here a second. Stand where I was standing.”',
      ask:'“That’s the two of them together. If you go over by the milk you’ll only get the bass.”',
      work:'He wants to write the rhythm down before the refrigerator cuts out.',
      out:'“I thought if I could get the beginning of it, I could finish it at the piano.” He writes a title on the milk carton.',
      choices:[
        ['Call it Whole Milk','“First time I’ve ever had the cover before the record.”','Whole Milk'],
        ['Call it Two Percent','He crosses out the brand name. “That’s about how much of it I’ve got.”','Two Percent']
      ]},
    {k:'breezy',want:[1,7],task:'dials',
      in:'Breezy comes in holding a pair of headphones together at the top. “I have to keep my head exactly this big.”',
      ask:'“I do the station breaks. Could I put the sound of this door between the weather and the first song?”',
      work:'She has a little sound board and a very definite idea of how loud a door should be.',
      out:'Mark holds the door at different angles. Breezy points to the one she likes.',
      choices:[
        ['Keep the squeak before the bell','“Yep. Now it sounds like somebody’s actually coming.”','The squeak first'],
        ['Keep the soft click after it','“Oh my god. Can you hear the latch catch?”','The catch at the end']
      ]},
    {k:'susie',want:[5,6],task:'crop',
      in:'Susie sets a camera on a stack of notebooks. “Would you be willing to do that again?”',
      ask:'It takes a minute to work out that she means the way you open a paper bag. “Just the hands. I don’t want anybody’s face.”',
      work:'Frame the counter. Susie has put little white corners around the pieces she wants in the picture.',
      out:'“I keep getting to the end of a roll with one picture left. I’ve decided to use it up on a minute at work.”',
      choices:[
        ['Ask if she wants your hands in it','“I do. You open a bag as if you’re afraid a bird will come out.”','Hands opening the bag'],
        ['Offer to take one of her hands instead','She takes her watch off. Then she puts it back on. “I always have that on when I work.”','Susie’s watch']
      ]},
    {k:'isha',want:[2,7],task:'hang',
      in:'Isha is squinting along the edge of the counter. “It goes downhill. Do you know that?”',
      ask:'Susie’s prints are sliding toward the register. Isha has borrowed the cord from the blinds for a clothesline.',
      work:'Hang the prints where Susie wants them. The edges of the prints have curled up.',
      out:'Isha likes the one with the empty counter. “She said she had to wait forty-five minutes for that one.”',
      choices:[
        ['Put it at the very end','“You know what I keep expecting? Somebody to come back in.”','An empty counter at the end'],
        ['Hang it outside, facing in','Isha runs out to see the back of it. “Oh, good. It’s got her shopping list on it.”','A photograph in the window']
      ]},
    {k:'ruth',want:[3,2],task:'route',
      in:'Ruth from the hospital has a paperback in her cart. It has two bookmarks. “We’re reading it together. I’m only allowed to get a page ahead.” The rest of the cart is full of umbrellas.',
      ask:'“There was a perfectly good umbrella stand over there yesterday. I hope somebody’s using it.”',
      work:'She’ll be taking the cart past three places where people can borrow one. Find a way through with no steps.',
      out:'One of the umbrellas is a little too short for the stand when it turns up. Ruth hands it to you.',
      choices:[
        ['Hang it low on the outside of the door','“There’s a little boy who’ll find it there.”','A small umbrella hung low'],
        ['Put a hook under the counter','“All right. You’ll have to make a sign so I can see it from this side.”','A hook and a sign']
      ]},
    {k:'eli',want:[6,7],task:'fold',
      in:'A young man sets a damp library card in the middle of the counter. He’s holding it with a pair of chopsticks.',
      ask:'“Locked my book up for safekeeping and left the card out in the rain. Could I have some brown paper? Jing and I are making it a little coat.”',
      work:'Eli draws a line around the card. Leave room for it to slide out at the short end.',
      out:'“It’s particularly important to be able to get the thing out of this one.”',
      choices:[
        ['Draw a tree on the front','“She’ll know which one that is. Mine’s got the instructions on it.”','One little tree'],
        ['Leave the print on the outside','“Oh. I’ll be able to look up my number without getting it out.”','The number on the outside']
      ]}
,
    {k:'jing',want:[1,1,6],task:'tags',
      in:'Jing and Eli come in together. When she hangs her bag on his coat the two bells touch.',
      ask:'“We’re trying to find the lady who wanted the recipe for the icing. Everybody went home with one piece and we’ve still got half a cake.”',
      work:'Jing is making a sign with the four little letters from the price board. The cake is for anybody who comes in.',
      out:'“Eli thought we might as well keep our wedding clothes on to come out for a spring onion.”',
      echo:[7,'The little tree on the card case has another tree beside it now.','He shows her the number through the side of the case. She knows it off by heart.'],
      choices:[
        ['Get down a saucer for the first slice','Jing gets another one. “I like it when people can see somebody’s already had a piece.”','A slice already out'],
        ['Give her a knife to leave with it','She ties a pencil to the handle. “People can draw the size of the piece they want.”','Draw your slice']
      ]},
    {k:'mavis',want:[5,3,2],task:'tray',
      in:'Mavis has changed jobs. She’s driving the little bus that takes people the last half mile from the station.',
      ask:'“I’ve got somebody on board who says she’ll come in for cake as soon as I find a way to level the table.”',
      work:'There’s a tray that fits over the arm of the first seat. The cup has to stay in the middle.',
      out:'Jing goes out to the bus with the cake. The person on the first seat is a doll in a yellow dress. Behind her is a very small girl.',
      echo:[1,'Mavis opens the bag behind her back. She says it’s one of her better tricks.','There’s still a little cloud of tape pressed flat on the inside of her route book.'],
      choices:[
        ['Set out a second piece for the doll','The doll’s piece goes into a napkin for the trip home.','Something for the doll'],
        ['Give them the box to take on board','Mavis writes BUS on the box so no one will get off with it.','Cake for the bus']
      ]},
    {k:'mark',want:[0,7],task:'beat',
      in:'Mark’s tried the beginning of the song on three different instruments. “It goes very well on the kitchen table.”',
      ask:'“I keep wanting to stop right here and let somebody else come in. Would you tap this part?”',
      work:'He tears eight little tabs off a strip of tape. Put the missing beats on the counter.',
      out:'He leans across the counter to get his ear down by your fingertips. “There. What did you hit with your ring finger?”',
      echo:[2,'The words WHOLE MILK are still on the music in capital letters.','Somebody has written 98% TO GO at the top of the page.'],
      choices:[
        ['The metal strip on the edge','He plays it once with each hand. “Could we get six feet of this stuff?”','The aluminum edge'],
        ['The hollow under the cash drawer','“All right. I’ll have to take the money out each time.”','An empty drawer']
      ]},
    {k:'rafi',want:[4,2],task:'dials',
      in:'Rafi tips the hand truck up and spins a wheel. “It does a whole verse. Wait for the last squeak. That’s where the little man pops out.”',
      ask:'He’s heard Mark practicing. “I’ll lend him this one. I was going to have it fixed.”',
      work:'Put the little wheel in the mix. Keep enough room for the noise from the door.',
      out:'Rafi stands still for the length of the new verse. “I can tell you exactly how far the last box has to go.”',
      echo:[3,'The squeak in Breezy’s station break is in the same key.','Breezy’s click makes a clean end to the verse.'],
      choices:[
        ['Try it with a full load','Rafi puts the milk back on the truck. The whole piece drops a little.','A low verse'],
        ['Try it with the truck empty','He spins the last wheel with a finger. “It’s got a bit of a tail on it.”','A long last note']
      ]},
    {k:'susie',want:[6,3],task:'crop',
      in:'“Things you do with your hands all day. I’ve got eighty-two now.” Susie has labeled every envelope with a verb.',
      ask:'“I’ve been trying for a week to get this particular woman to stand where I want her.” She turns the camera around.',
      work:'Set up the shot. Susie will take her own picture with the timer. Leave the rest of the shop out of it.',
      out:'The first one is too early. The second one shows her reaching up to push her glasses back up her nose.',
      echo:[4,'She pins the old print up by the till. Your hands, just before the bag comes open.','She turns her wrist to the camera. “That watch has had three straps since the first time.”'],
      choices:[
        ['Print the one of her glasses','“Well, if we’re going by the number of times I do it, that’s probably the right one.”','Pushing up her glasses'],
        ['Give her the whole roll','“Thank you. I think I want to be a little unreasonable about this.”','A whole roll for Susie']
      ]},
    {k:'avery',want:[5,5],task:'hang',
      in:'Avery arrives with a reel of film and a pillowcase. “We got as far as the title before somebody said the screen should be bigger.”',
      ask:'“Susie says you know where the first picture goes. I thought they were all the first picture.”',
      work:'Clip the stills together for the projection booth. The hands must be doing one thing all the way across.',
      out:'“Could you keep the drinks for a minute? I love waiting in the back to see who comes in late.”',
      echo:[5,'The blank counter still comes last. One person in the audience whispers, “She’ll be back.”','There’s a list of groceries in reverse on the wall. Avery leaves it in.'],
      choices:[
        ['Save a spot at the back','Avery puts her drink on the floor to hold it. She spends the show standing next to it.','Room at the back'],
        ['Ask her to run it twice','“Oh, good. I’ve been waiting all evening to see it.”','A second showing']
      ]},
    {k:'jing',want:[1,6],task:'tags',
      in:'Jing is carrying a small black laptop with a rubber band around it. She asks whether you still have the letters from the price board.',
      ask:'“We’re drawing doors. From this end of the bus you can see the shop door open before the driver can see you. At what point are you waiting for each other?”',
      work:'Set out the word her class chose for the spot where both views begin.',
      out:'She looks at the sign. “I think I’ll bring them here and see if they stand in the same place.”',
      echo:[8,'On the bottom of the sign there’s a little triangle missing. Just the size of a slice.','Somebody has drawn a very fine triangle around the letters.'],
      choices:[
        ['Mark the spot inside the door','Jing leaves a second pencil at the bus stop. “For objections.”','A mark on the tile'],
        ['Mark the spot on the pavement','“I’ll have to buy chalk.” She’s back again a minute later. “Do you sell chalk?”','A mark on the curb']
      ]},
    {k:'leon',want:[0,3],task:'route',
      in:'Leon needs paper bags. The book cart has a loose wheel. “I used to walk home from the library with all I could carry. Same walk now. Twenty more houses.”',
      ask:'“One of those students over there says I’ve been waiting for a bus for six minutes. I’ve already got a car.”',
      work:'Trace a short walk from this corner to the three book drops without doubling back.',
      out:'The last bag has nothing in it. “I’ve got a lady on this route who leaves me tomatoes.”',
      echo:[6,'The small umbrella has got mixed up with his books. Leon hangs it back on the low hook.','The sign under the counter has an extra line in his writing. PLEASE SHAKE OUTSIDE.'],
      choices:[
        ['Give him a second bag for the books','The tomatoes come back in a hat. “I let somebody keep the bag.”','A bag that stayed'],
        ['Give him a little box for the tomatoes','Two days later it comes back with a smaller box folded up inside.','One box inside another']
      ]},
    {k:'mark',want:[4,2],task:'dials',
      in:'Mark bought a single-sided pressing so he could have an entire blank side to work with. “It came with the wrong side blank.”',
      ask:'“When you turn it up all the way, I can hear one of the stools being pulled out. That may be the best thing on it.”',
      work:'Bring up the quiet channel until you can hear the stool. Leave the two machines where they were.',
      out:'“I can tell you who came in, too. Listen to the way she sets the stool back down.”',
      echo:[10,'In the middle of all that metal there’s your one high note on the edge of the counter.','Right before the last bar, you hear the little hollow under the drawer.'],
      choices:[
        ['Let the record play through','From the far side of the room Susie says, “I did that.”','The sound at the end'],
        ['Lift the needle and play it again','Susie puts both hands up. “Honestly, Mark. I was trying to be quiet.”','Twice through the last bar']
      ]},
    {k:'susie',want:[1,0,2],task:'tray',
      in:'Susie is trying to get two cups of opposite temperatures home in one piece.',
      ask:'“I like the song. I’ve told him I like the song. I don’t want another copy of the song.”',
      work:'Balance the tray for the walk home. A camera bag hangs off one end.',
      out:'She opens the camera bag. “I’d like a good picture for the back of it.”',
      echo:[12,'In her favorite photograph she’s pushing her glasses up her nose.','She lays out the prints. One whole roll’s worth. They’re all of the same pair of hands.'],
      choices:[
        ['Use the picture of the coffee pots','She turns the picture upside down. “From where the cups are, you mean?”','What the cups saw'],
        ['Use a picture of the stool','“I think that’s fair. It was on the record before I was.”','A portrait of the stool']
      ]}
,
    {k:'susie',want:[6,7],task:'crop',
      in:'There’s a picture of the shop on the wall. Directly underneath it Susie is setting up another photograph of the shop.',
      ask:'“I got a girl to lend me the camera. She wants to take my picture doing it. I said she could, provided I get a print.”',
      work:'Fit one familiar thing from the old print inside the new one. Keep the other side of the glass clear.',
      out:'The shutter goes twice. The girl behind the second camera asks if it would be all right to have a copy of the first picture.',
      echo:[17,'The coffee pots are still on the record sleeve. Under the picture, “From below.”','Susie sets her camera on the stool. The one on the record sleeve.'],
      choices:[
        ['Give them the one on the wall','“I’ll bring it back. I’ve been meaning to take it down and write the date on the back for twelve years.”','An old print with a new date'],
        ['Ask for one more print for the wall','They stand side by side deciding where to leave room for a third.','Two hands, twelve years apart']
      ]},
    {k:'jing',want:[3,7],task:'hang',
      in:'Jing arrives with a large envelope of contact prints. “Doctor sat down in front of the camera while it was running.”',
      ask:'“You can see how far it’s got into the film by the stripe he’s on. I think it makes quite a good clock.”',
      work:'Put the strips up in order. There’s an orange tail going straight through the join.',
      out:'In the last frame an orange paw lands on a very familiar pair of hands. “Luna lent Susie her camera,” says Jing.',
      echo:[14,'You can still see a pencil mark on the tile. Jing rests the toe of one shoe against it.','There are six chalk marks on the curb. “I make them decide for themselves.”'],
      choices:[
        ['Put Doctor’s name in the credits','“Fine. He’ll have to come to the opening.” She sizes up the width of the door.','Doctor in the credits'],
        ['Leave a little space after his paw','She slips a piece of blank film into the sleeve. “A minute for the chair.”','A minute for the chair']
      ]},
    {k:'mark',want:[2,2,4],task:'beat',
      in:'“I wonder if you remember the little pickup we did in here.” Mark has a pencil behind his ear and another pencil in his hand.',
      ask:'“Luna likes to come in on that last beat. If I leave it out she plays the whole thing with me. If I put it in she just listens.”',
      work:'He wants a copy with room for her. Keep the last beat clear.',
      out:'“There’s a tendency to help a person when you know what comes next.” He tries the last bar once more with both hands in his pockets.',
      echo:[16,'He waits through the sound of the stool this time, too.','You listen to the last bar twice. It still comes as a surprise.'],
      choices:[
        ['Leave both pencils on the piano','He lays one on each end. “She’ll know where to sit.”','A pencil at both ends'],
        ['Make a little mark where she comes in','“She’ll ignore it,” he says with some satisfaction.','A mark before the rest']
      ]},
    {k:'mavis',want:[0,6],task:'route',
      in:'Mavis sets a driver’s cap over the notebook. “I’ve circled a place on the map. That bit’s just for you. I eat my lunch up there.”',
      ask:'“I’m showing somebody the route. I’ve also got to show them the route when the road’s up.”',
      work:'The late bus has to get to the same three stops, even if it comes round in a different order.',
      out:'“I’ll have to go round once with her when it’s dark. She doesn’t know which windows are which yet.”',
      echo:[9,'The little girl who brought her doll for cake has just applied for a job with the bus company.','There’s an old cake box under the table. BUS. Mavis keeps spare timetables in it.'],
      choices:[
        ['Put a light by the new door','Mavis walks to the corner to see if she can see it. You get a thumbs-up from the end of the block.','The light by the door'],
        ['Leave the blinds open above the counter','She counts the panes from the pavement. “Five. I thought there were six.”','Five squares of light']
      ]},
    {k:'jing',want:[7,1],task:'fold',
      in:'Jing Lin takes her glasses out of her pocket. “Luna.” She says it again at the same volume, as if trying out the acoustics.',
      ask:'“Could I buy a bit of the paper as well? I’ve got something to send home with you.”',
      work:'Fold a paper case for an old negative. Hold it by the edges and keep the picture clear.',
      out:'A photograph of an orange chair. Behind it, reflected in the television, Luna sees herself at fifteen holding a camera.',
      echo:[19,'On the back is a very long list of names. Doctor’s is first.','In the envelope, beside the print, there’s a short length of perfectly clear film.'],
      choices:[
        ['Ask who took the picture','“You did.” Jing turns it round. “You gave Eli the little button to press.”','The button in Eli’s hand'],
        ['Ask to keep the paper too','“Of course.” Jing folds the end back while Luna is still looking at the picture.','The folded paper']
      ]},
    {k:'mavis',want:[3,2,0],task:'tags',
      in:'A woman in a driver’s cap comes in. She moves over a little so Jing and Eli can get past her. “Thank you,” Jing says.',
      ask:'“Have you got the little sign we used to leave out for the first bus? The print has gone.”',
      work:'Set the four letters on the board. The first bus stops here even when the station is closed.',
      out:'Luna reaches for the tape. “I can do that,” says Mavis. “I used to drive a bread van. Someone showed me a trick.”',
      echo:[21,'The light by the door is on. Mavis says you can see it from half a block away.','She still looks for five squares of light in the dark glass.'],
      choices:[
        ['Hand her the roll','Luna watches her get exactly the right length on the first try.','The roll'],
        ['Hold the board for her','“A little higher. There.” For a moment they’re both holding the door open with a foot.','The board']
      ]}
  ];
  const parts=['fold','tray','beat','dials','crop','hang','route','tags'];
  for(let j=0;j<guests.length;j++){
    const q=guests[j];q.v=guests.slice(0,j).filter(t=>t.task===q.task).length;
  }
  function relay(s,j){
    const q=guests[j];if(!q?.echo)return '';
    const [prev,a,b]=q.echo;
    return s.answers?.[prev]===1?b:s.answers?.[prev]===0?a:'';
  }
  function last(s){
    const ear=s.answers?.[0]===0;
    return [
      ear?'Mavis folds a little bit of tape back on itself. “You give it an ear,” she says.':
        'Mavis makes a loop in the tape just big enough for one finger.',
      s.answers?.[1]===0?'She does it with her other hand behind her back.':
        '“I did hundreds of these before I got the hang of it. Used the whole roll.”',
      '“Who showed you?”',
      '“Somebody in here. There was a young woman buying a notebook.”',
      'Outside, Jing has stopped to do up Eli’s coat. There’s a very small noise as she brings the zipper up to his chin.'
    ];
  }

  // The same window also opens on the actual town clock. All eight
  // visitors have a duplicate order on a hook. None requires waiting.
  const windowOrders=[
    ['gil',[1,2],'“It’s just me and a very large printing press until three. Have you got a bag that stands up by itself?”',
      'Gil sets the bag on the ledge. It wobbles until he opens it another inch. “There. If I can get the press to do that by midnight I’m ahead.”'],
    ['rafi',[4,3],'“A pear, please. And my wife says if I come home without milk the truck and I can come right back out again.”',
      'He wedges the milk in behind the steering wheel of a tiny wooden truck sitting on the dash.'],
    ['polly',[0,7],'“The coffee’s for the crossing guard. The tape’s for the corner of her sign.”',
      'Polly has tied a bow around the coffee cup. “She said she wanted something pretty.” The sign under her arm is a very large duck.'],
    ['otto',[6,2],'“I found a place with exactly the right kind of table. Can I have a notebook and something to eat while I’m writing?”',
      'Otto sits on the low wall with the notebook on his knee. The first line reads HOW TO GET MORE WRITING DONE. He crosses it out and starts his story.'],
    ['kirti',[5,3],'“I’ve been in an office with no windows for six hours. Can I buy a piece of fruit and a cold drink and sit out there?”',
      'She turns the chair toward the trees on the median. Out comes a sheet of homework. She holds it down with the fruit.'],
    ['juneau',[1,2,2],'“A roll for me and one for the person who said she didn’t want one.”',
      'By the stop the second roll is half gone. Mrs. Vale has a rule about supper. You can go as soon as you finish telling her about your day.'],
    ['fernando',[0,6],'“There’s a man over there who knows how to draw a bicycle. I’m going to get him to show me.”',
      'Fernando comes back for a pencil. Two good wheels on the first page. “Tomorrow I want the handlebars. One lesson a day, otherwise I get lost.”'],
    ['pat',[5,7],'“The gift shop sign fell down. I’m making a new one the same color as this lemonade.”',
      'Vic holds the bottle against the streetlight to get the shade right. She takes a picture. “I’ll write the words straight onto that.”']
  ];
  const parcels=[
    ['jing-landing',154,213,'Pear Tree Court','A stack of spare paper','The papers have to be stiff enough for a small theater. Jing has a particular actor in mind.',
      ['Leave it flat','Jing draws two little curtains, with an orange tail sticking out below one of them.'],
      ['Stand it on edge','There’s a hole shaped like an ear in the wall. Two whiskers are sticking through it.'],
      'A pair of striped paper curtains for the shop window.'],
    ['row-signal',221,218,'Radio Room B','A bell on a board','The sound of the grocery door, on a hinge small enough for the radio booth.',
      ['Mount it by the microphone','Breezy tries it out. The engineer comes in from next door and says, “Can I help you?”'],
      ['Stand it by the weather map','There’s a chance of rain and a very good chance of somebody coming in.'],
      'Two little screws and a note. “I kept the other six.”'],
    ['neighbor-yard',113,211,'Susie’s garden','Eight spring clips','A piece of string with a row of little green clips for pictures that need time to dry.',
      ['Pass it through the trees','There’s a tree in every picture if you stand in the right place.'],
      ['Put it low enough for children','There are three new pictures. They’ve all been taken from the height of a bicycle seat.'],
      'A photo of the shop, with Nita taking down the blinds.'],
    ['call-hall',256,215,'The hospital hall','A wooden umbrella stand','A new stand for Ruth. Two of the pegs are just the right size for the little umbrellas.',
      ['Face the pegs toward the seats','Somebody on their way out has left a place for the next umbrella.'],
      ['Face them toward the street','It starts to rain. The stand is empty in eleven minutes.'],
      'A little brass ferrule from the bottom of an umbrella.'],
    ['jing-club',126,213,'The reading room','A packet of folded cards','One side says COME IN and the other says BACK IN FIVE. Eli has drawn trees on both.',
      ['Clip them beside the door','There’s a date on each tree so you can tell how long five minutes is.'],
      ['Save one for each table','Every card says COME IN. The room fills up.'],
      'One extra card, printed on a slice of cardboard cake.'],
    ['neighbor-music',207,210,'Mark’s music room','A wheel from the old cart','The wheel is lying on a little felt pad. Turn it with a finger and you can hear the last four bars of a tune.',
      ['Set it by the piano','Two little crescents of felt on the keys. There must have been a duet.'],
      ['Put it on the record shelf','A note underneath reads “45 revolutions a minute if you can manage it.”'],
      'A spare felt pad. The register shuts very quietly now.'],
    ['row-cinema',133,216,'The Interval','A stack of tickets','No date on them. Avery says you can come and see the last minute of a film again if you missed it.',
      ['Leave them at the back','One ticket remains. It’s being used to mark the back row.'],
      ['Put them by the projector','Avery saves herself one. “I’m always changing the reel just about then.”'],
      'A movie ticket with a second stub.'],
    ['call-street',140,214,'The hospital stop','A little light','The post at the stop casts a shadow over the bottom half of the timetable.',
      ['Point it at the times','For the first time you can see the very last bus without borrowing a light.'],
      ['Light the curb','There are three separate sets of shoe prints in the wet pavement.'],
      'A route map with every light marked on it.']
  ];
  function partner(j){
    return ({3:'mark',5:'susie',8:'eli',9:'jing',11:'mark',16:'susie',22:'eli'})[j];
  }
  const stops=['crossing','market','dock','porch'];
  const names=['Halfway Grocery','The night counter','The stockroom','The loading bay'];
  return {goods,sections,title,cast,partner,nights,guests,parts,relay,last,windowOrders,parcels,stops,names};
})();
