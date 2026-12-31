/* The Church of We. One long room, three noisy tables. Everything on a
   child's workbench can be tried from either side of the conversation. */
'use strict';
window.FarmWeHall=(()=>{
  const W=648,H=286,C=W/2,ink='#362337',dark='#241d31',bark='#68353a',clay='#b95438',oak='#ad6038';
  const honey='#ec9e45',gold='#ffcf60',paper='#fff0bf',milk='#fffbe2',teal='#276568',lapis='#243c58',mint='#7be6bf',sky='#67bccc';
  const dyes=['#ff8052','#61d4d1','#ffda5a','#a48ad8','#99c853'];
  const titles={genesis:'We · The Nameless · Genesis',samuel:'We · The Nameless · Samuel',math:'Burn Math Class',sudocode:'Sudocode'};
  const profiles={
    church:['#b05c39','#dd8f48','#fdc76d','#1b5662','#4eafb2','Front steps'],
    sewer:['#385264','#628486','#84b8a1','#99402f','#f19549','Manhole'],
    cellar:['#755154','#a57056','#dba877','#324964','#5d9cba','Stone stairs'],
    attic:['#904433','#bf7343','#eba961','#4c3766','#b26181','Trapdoor'],
    shed:['#6b5142','#aa8054','#d2a456','#325437','#92b554','Garden door']
  };
  // These are classroom names, borrowed from the books, writers and
  // mathematicians. Every seat is a local student or teacher with their
  // own work, never the person on the badge or an address-book entry.
  const chapters={
    austin:[
      ['Sarah','I’m in twelfth grade. Noah’s five. He taught me that two wings of different sizes are a perfectly good way to turn left.'],
      ['Noah','I get to be Noah today. Who’s going to tell the dove when to come back?'],
      ['Hannah','In Samuel, Hannah moves her lips without making a sound. I can do that with a stamp.'],
      ['Samuel','We promised the tax lady a church. She stayed for two hours and made a bird that could turn left.'],
      ['Emmy','We’ve got a square rug and one more kid on each side. Help me make it fit.'],
      ['Isaac','My bit goes round the bend. Everybody else brought straight bits.'],
      ['Sophie','The sun used to be a cupboard knob. It takes me a quarter turn to get the biscuits out.'],
      ['Zero','I let One teach the class. We’re halfway through and I still have five birds on my desk.'],
      ['One','He counted the same finch twice. I’m moving the names so he can see.'],
      ['Ada','My machine starts with nothing, just like the first page of Sudocode. Want to give it a job?'],
      ['David','My bird’s going all the way to the moon. Could you give it a push?']
    ],
    wilmington:[
      ['Rachel','The Cape Fear’s right down the middle of this map. There’s your first crease.'],
      ['Joseph','Can mine carry a letter? Just one. A really little one.'],
      ['Abigail','I put a seal on two pages of Samuel. Same giant. Different names. See for yourself.'],
      ['Eli','We tried folding the map of the river. The first plane went straight into the Cape Fear.'],
      ['Katherine','The river took a corner of our picnic blanket. Let’s put a new edge on in tiles.'],
      ['Ben','Nine planks left on the pier. I bet we can make a whole new row and a column.'],
      ['Mary','Face the river. Turn towards the sea. How much of a circle did you walk?'],
      ['John','I wrote the birds down in the order they came off the pier. It’s a terrible order for counting.'],
      ['Grace','Sorting the list is easy. Getting the birds to stand still is the hard part.'],
      ['One','Zero put my first program in a bottle. The tide brought it back without the instructions.'],
      ['Dan','My paper boat sank. So I put the bottom on top and made wings.']
    ],
    edmonton:[
      ['Leah','I fold here by the pipe. You can feel the warm air pick up the paper.'],
      ['Seth','I made two birds for the ark. They keep going in opposite directions.'],
      ['Michal','I’ve got a stamp of a little window. Michal watched David dance from one.'],
      ['Nathan','Leave your boots by the hot pipe. It’s the only thing down here with a steady job.'],
      ['Ada','Cover this floor with squares. I’m tired of stepping on the cold bits in my socks.'],
      ['Levi','My snow fort needs two more walls. They can share this corner.'],
      ['Emmy','When the sun’s low, my shadow runs halfway across the yard. Let’s wind it round.'],
      ['Blaise','I put my mittens on and typed every bird twice. Can you spot the pairs?'],
      ['Eve','Snow prints all look alike. Good thing I saw who made them.'],
      ['Grace','You can tell a computer to start at zero. It doesn’t need to warm up.'],
      ['Asher','If my rocket goes above the snow, can we see what colour the roof is?']
    ],
    santabarbara:[
      ['Sara','A bird dipped a wing over the waves. Let’s see if we can make ours do that.'],
      ['Noé','The train scared my dove. Now I’m waiting for her to come home.'],
      ['Débora','My initials face out to sea on the stamp. Press down and they look inland.'],
      ['Elí','We can tell when the train goes past. All the hanging planets wobble at once.'],
      ['Sofía','We’re making a patio. I’ll lay the first square if you do the steps.'],
      ['Simón','A crab took this corner. All the other tiles fit!'],
      ['Julia','My planets are hanging from fishing line. Turn the little brass one towards the sea.'],
      ['Alan','The train went by in the middle of my bird count. I’ve got finches on both sides of it.'],
      ['Ada','I’m counting from the windowsill. Could you get the matching birds together?'],
      ['Grace','Zero and One are starting a computer club. They’ve got a switch. That’s it so far.'],
      ['José','I like how a gull can fly without flapping. Paper’s good at that.']
    ],
    escondido:[
      ['Rebeca','I opened a grocery bag for the wings. The little handles make excellent tails.'],
      ['Isaac','I drew lemons on both sides. Now it can fly upside down.'],
      ['Ana','Hannah’s little robe for Samuel had to get bigger every year. My thumbprint does too.'],
      ['David','We gave up hiding the key under a lemon. Someone kept taking the lemon.'],
      ['Emilia','The orchard’s square. Every year we add trees along two sides. See the pattern?'],
      ['Benjamín','My cousin counts the lemon trees twice at the corner. I sit there so he remembers.'],
      ['María','The sun’s a lemon today. Put Earth on the other side and see where you end up.'],
      ['Pablo','I can sort a crate of oranges. I have a much harder time sorting words.'],
      ['Luz','The first thing in the book was light. My first thing was a list of birds.'],
      ['Ada','Our computer knows every letter in lemon. It still needs telling what to do with them.'],
      ['Rubén','I’ve got the launch pad. It’s the lid of the lemonade jar.']
    ],
    boone:[
      ['Tamar','We throw from the pencil mark that says Dad. Nobody gets a head start.'],
      ['Abel','I folded mine over my knee. That’s why it has a hill.'],
      ['Hannah','The seal is backwards. Stand behind the paper and hold it up to the window.'],
      ['Jesse','That low beam has thirty years of pencil marks. See the one that says Dad?'],
      ['Florence','Our patchwork has to stay square. A strip down one side makes it a scarf.'],
      ['Ezra','I saved the corner piece. If I eat it, we can’t finish. It’s a biscuit.'],
      ['Jane','Put the sun behind the mountain. Another half turn and it’s breakfast.'],
      ['Claude','The ridge echoes. How do I tell a second wren from a second line of writing?'],
      ['One','I asked Zero to fetch the birds. He brought the list. He’s learning.'],
      ['Grace','I told the computer to go up. It’s still sitting there. Turns out it went up a folder.'],
      ['Gad','I want a bird that can get over the beam without ducking.']
    ],
    charlotte:[
      ['Dinah','Someone left a fiddle tune on the back of this sheet. Give it wings before they ask for it.'],
      ['Joey','When I throw it, will you hum the flying bit?'],
      ['Abigail','David used a lyre. We’ve got a fiddle and a stamp pad. Pick an instrument.'],
      ['Saul','We were supposed to give the shed back in April. The owner brought a fiddle instead.'],
      ['Sophie','The shed’s getting bigger. The fiddler says his chair stays exactly where it is.'],
      ['Dan','We need a new strip across the top. And a little bit down here for the cat.'],
      ['Grace','I wind the planets while they tune up. A whole turn brings us back to the first note.'],
      ['George','I’ve got the birds in order of pitch. She wants them in order of spelling.'],
      ['Ada','Listen. Two finches. I need the machine to say two as well.'],
      ['Eve','We found a root under the shed. The computer has one too. Shall we start there?'],
      ['Levi','Can we throw when the fiddle goes really high?']
    ],
    losangeles:[
      ['Eve','Take one. Our glider lands on the table. Take two. We turn the table into an airport.'],
      ['Adam','I can do my own stunts. I can’t do my own creases yet.'],
      ['Michal','Two different endings to the same fight. I’m saving both with a stamp.'],
      ['Nathan','My pigeon has a stunt double. Yours might want one too.'],
      ['Katherine','We’re building a dance floor. Give every dancer a square and keep one for the camera.'],
      ['Ben','The new row came round the corner. I got a seat in both rows!'],
      ['Mary','I turn the sky between takes. It’s cheaper than waiting for night.'],
      ['Dennis','The birds flew past the camera five times. I have to put the names in the credits.'],
      ['Grace','A bird can be in two scenes. Put its name in the list once and say how many.'],
      ['One','Our whole movie starts with one little switch. Want to turn it on?'],
      ['David','They need a rocket for the last scene. I’ve got this napkin.']
    ],
    seattle:[
      ['Sarah','I found a dry page. Quick, make the crease before the roof starts up again.'],
      ['Noah','I brought the dove inside. We’re going to see if she can find a leaf.'],
      ['Hannah','I printed the rain with the end of my pencil. Every drop came out round.'],
      ['Eli','That pattering is the rain on the grate. We recorded it so the kids could make drum loops.'],
      ['Ada','Put a square under every drip. Leave the old ones where they are or we’ll get wet.'],
      ['Asher','The puddle got bigger. Is five tiles enough for the new edge?'],
      ['Emmy','Nobody’s seen the sun today. I brought a brass one you can turn by hand.'],
      ['Ken','The rain keeps the beat. I need one drum sound for each kind of bird.'],
      ['One','A wren’s only four letters. It still gets a whole line.'],
      ['Grace','There’s a leak over the keyboard. The two dry keys are zero and one.'],
      ['Seth','My rocket has a roof. We live here.']
    ],
    waterloo:[
      ['Leah','The goose at the front door likes planes. Fold the corners in or she’ll eat them.'],
      ['Noah','I sent out a dove. If a goose comes back, do I let it on?'],
      ['Abigail','The goose signed my homework. I’m trying to make a stamp of her foot.'],
      ['Samuel','A goose has appointed itself head of admissions. I think you’ll find the side door easier.'],
      ['Sophie','If we add a row of desks and a column of desks, who gets the one in the corner?'],
      ['Isaac','The goose. The goose gets the one in the corner.'],
      ['Mary','Give Earth a quarter turn for every honk. I’ll tell you when the year’s up.'],
      ['Zero','I asked for a list of birds. The head of admissions wants her name on every line.'],
      ['Ada','I’m nine. Today I get to teach the grown-ups how to sort.'],
      ['One','My first program says hello. I’m still deciding what it ought to say to a goose.'],
      ['Dan','A flock makes a V. Can you make one side? I’ll make the other.']
    ],
    newyork:[
      ['Tamar','We tried a paper subway. It’s faster if you unfold the track and fly it.'],
      ['Joseph','I’m making a bird for the express train. No stops till the window.'],
      ['Hannah','I made a little seal for my ticket. Press it twice and I get a return trip.'],
      ['Saul','The train goes right over our heads. We used to pause the lesson. Now we count cars.'],
      ['Julia','The station floor is a puzzle. How many colours can you walk across in five steps?'],
      ['Levi','I can grow a square while the train’s still in the station. Time me.'],
      ['Evelyn','My little Earth goes round and round. People on the train pay a fare for that.'],
      ['Claude','I wrote down the birds between trains. Now I’d like to hear them in alphabetical order.'],
      ['Grace','The finch took the local. I’ve got its name twice and a wren in between.'],
      ['Ada','We put Zero and One in charge of the lights. They’ve already worked out a signal.'],
      ['Ben','Can we make my bird go all the way from here to the last car?']
    ],
    london:[
      ['Rachel','I’ve drawn the Thames where the wings meet. See if you can find the bend.'],
      ['Noah','The dove can borrow my umbrella when I’m finished with it.'],
      ['Michal','My stamp says M. It’s the one letter I can print in a mirror and still get right.'],
      ['Jonathan','We submitted a plan for an upstairs. Apparently we are already underneath somebody else’s upstairs.'],
      ['Ada','A square room costs a fortune here. Let’s grow ours one little strip at a time.'],
      ['Isaac','Nine new tiles. Don’t tell the landlord we’ve made the room bigger.'],
      ['Mary','I use the clock face as an orbit. How far round is half past?'],
      ['Alan','I can hear the birds through the pavement. I’m relying on her for the spelling.'],
      ['Eve','I’ve put the finches next to each other. Now the terminal can count them.'],
      ['Grace','We wrote a program to tell us when it’s raining. At the moment it just says yes.'],
      ['David','We’re underground. I think my rocket’s going to need a very good start.']
    ],
    paris:[
      ['Léa','Plie ici. A crease is a little bridge between the two wings.'],
      ['Noé','I sent my dove to find a leaf. She found a café.'],
      ['Anne','I carved an A like the first letter in Anne. The clay gets every little wobble.'],
      ['Samuel','The pigeons outside have started copying our designs. Fair play. We did start it.'],
      ['Sophie','I want the green border all the way round. Could we start with two sides?'],
      ['Blaise','Un, trois, cinq. Give me seven and I can make a square of sixteen.'],
      ['Émilie','My little Earth has a handle. You can turn the seasons while the tea cools.'],
      ['René','I’ve been filing the birds by the streets they live on. The children have a shorter way.'],
      ['Ada','A finch is a pinson at my house. Let’s agree on one name before we count.'],
      ['One','The machine says it’s here. Zero says he’s here. Are they in the same place?'],
      ['Joseph','I need a bird that can glide under the bridge without losing its hat.']
    ],
    hyderabad:[
      ['Sara','I folded a kite for the roof. The tail came off, so now we’re making a glider.'],
      ['Noah','If the dove finds a leaf, can I keep it in my book?'],
      ['Hanna','My stamp pad’s the same colour as the tea. I’ve put them at different ends of the table.'],
      ['Samuel','రా, come sit. The kettle whistles every time someone finishes a row of code. Or when the tea boils.'],
      ['Shakuntala','Start with a dot. Give it a corner of three more dots. Can you see the square?'],
      ['Srinivas','I can fit five chalk dots round these four. Tomorrow I’m going to try seven.'],
      ['Leela','Turn the little Earth while I pour. Stop when the spout points at you.'],
      ['Zero','I waited for the kettle before I started counting. The birds had other plans.'],
      ['One','ఒకటి, రెండు. One, two. I know the answer. Can the computer get it too?'],
      ['Ada','The whistle is the program telling us the tea is ready. Let’s teach it another sound.'],
      ['Isaac','My rocket’s got two wings and a teaspoon for a launch pad.']
    ],
    changchun:[
      ['夏娃','The bell’s our starting signal. One fold before it rings, one fold after.'],
      ['挪亚','My dove can find her way back along the tram wires.'],
      ['哈拿','I’ve made a stamp for the end of the line. You can ride all the way back on it.'],
      ['撒母耳','One night a tram bell rang through the wall. Now the little ones use it to start the races.'],
      ['小圆','One tile for the first stop. Three more for the next. Where do we put the fifth?'],
      ['小方','I drew a square with tram tracks. The noisy bit is the corner.'],
      ['苏菲','When the bell rings, turn the Earth one stop. Four stops get you home.'],
      ['阿零','I’ve listed the birds on the wires. My young teacher is trying to unsort my handwriting.'],
      ['小一','先排队！ Line up first! Otherwise the computer keeps losing count.'],
      ['阿达','Our tram has two commands. Stop and go. Want to try a machine with two keys?'],
      ['大卫','I’m racing the tram. You’ll have to do a really sharp fold.']
    ],
    shanghai:[
      ['拉结','The scales say the paper weighs the same. My little brother says the folded one feels faster.'],
      ['约瑟','I weighed the air. It got off before I could read the number.'],
      ['米甲','I weighed my stamp before and after. There’s a crumb of clay missing.'],
      ['大卫','We weighed a page before and after folding it. One of the children insisted we weigh the air too.'],
      ['苏菲','Cut the floor into squares. If we shuffle them, does the room get any smaller?'],
      ['小方','I put my nine tiles in a tower. Help me get the floor back.'],
      ['小圆','Our sun’s heavier than the table. Luckily the Earth turns with one finger.'],
      ['阿零','I have five bird slips. I’ll weigh them again when she’s sorted them.'],
      ['小一','You can’t weigh a song. You can count how many birds sang it.'],
      ['格蕾丝','Zero thinks the machine is empty. One’s going to ask it what it’s got.'],
      ['挪亚','If you hold the bird on the scales and let go really fast, does it weigh nothing?']
    ],
    fujian:[
      ['利亚','The wind got three of our birds. Give this one matching wings and a fighting chance.'],
      ['挪亚','My dove came back in a fishing net. I’m sending her out again.'],
      ['亚比该','We use the seal on our paper boats. That way we know whose comes back.'],
      ['以利','We tried flying the birds outside. The breeze from the water took three of them. We got one back in a fishing net.'],
      ['小圆','We’re mending the net. One more line of knots each way should do it.'],
      ['小方','There’s a hole in the very corner. I saved one knot for it.'],
      ['艾米','The fishing float makes a fine planet. A quarter turn takes it halfway to the other side.'],
      ['阿零','I’ve got a whole net full of names. My helper’s picking out the ones that match.'],
      ['小一','One bird on the boat. Two on the net. Don’t count the shadows!'],
      ['阿达','Our machine starts on a blank shore. What would you build first?'],
      ['约瑟','I made a paper fish. Pinch its fins and it can fly.']
    ],
    yunnan:[
      ['撒拉','This roof’s so low you can launch from it without letting go of the bird.'],
      ['以撒','I want to fly above the clouds and see if the sun went home.'],
      ['哈拿','My stamp is a mountain. The first print came out with the sun underneath it.'],
      ['拿单','From the road this looks like the tiniest room in town. Even the roof seems surprised.'],
      ['小方','Make a little square field. Now give it a new edge without covering the old field.'],
      ['亚设','I’ve got three tiles and a pebble. Does that count as four?'],
      ['小圆','The sun hides behind that peak. On this little model you can bring it right back.'],
      ['阿零','She counted the birds from the hilltop. I counted from the valley. We’ve got some of the same names.'],
      ['小一','I call out the names. He puts them in order. Then we swap jobs.'],
      ['艾米','The path up here has a fork. I’m teaching Zero to tell One which way he went.'],
      ['大卫','I threw mine downhill yesterday. I think it’s still going.']
    ],
    beijing:[
      ['利百加','The little one heard the scissors and came running. We’ll show him a fold that needs none.'],
      ['挪亚','Can we put a leaf in the dove’s beak before we let her go?'],
      ['米甲','山 and 三. A mountain and a three. I put them side by side and made our seal.'],
      ['撒母耳','The littlest one found this place by following the sound of scissors.'],
      ['小圆','What if we cut the border in one piece? I’ll show you where to turn the scissors.'],
      ['小方','I’ve got the corner! Now all the straight bits can come and sit by me.'],
      ['苏菲','I made the Earth from the button off my coat. Give it a turn while I sew on another one.'],
      ['阿零','I cut the list into strips. She says I’ve just invented sorting by hand.'],
      ['小一','一样的放一起。 Put the matching ones together. Now count.'],
      ['阿达','Zero’s lost a file. I’m drawing a map of the folders so it can find its way back.'],
      ['大卫','I followed the snip snip snip. Is this where we make rockets?']
    ],
    sandiego:[
      ['Ruth','Fold a wing down just a little. See how she skims the waves like a pelican?'],
      ['Jonah','My paper dove can fly all the way to the bunny pen!'],
      ['Miriam','The letters look backwards on the stamp. Try it on the corner of my page.'],
      ['Samuel','I stamped a row of paw prints. Can you guess who went this way?'],
      ['Emmy','Two squares for a bridge, then one more. Will your boat fit underneath?'],
      ['Felix','These four little tiles make one big square. Watch me turn it into a window.'],
      ['Caroline','Let’s turn the Earth until the sun comes up over the zoo.'],
      ['Zero','I counted the birds before they took off. You count them when they land.'],
      ['One','The smallest gull goes first. She knows where to find the fish.'],
      ['Grace','I’m teaching the computer to tell a paw print from a hoof print.'],
      ['David','Three, two, one… wait! We forgot to pack the rocket snacks.']
    ],
    saltlake:[
      ['Miriam','Hold the paper up to the mountains. See how the high folds go one way and the valleys go the other?'],
      ['Seth','The bird landed in the snow. I can see where its feet would be.'],
      ['Deborah','Try this stamp twice. Now there’s a mountain with its reflection underneath.'],
      ['Samuel','All these white scraps came from one sheet of blue paper. Look on the back.'],
      ['Emmy','A little salt crystal under the glass looks just like one of my tiles.'],
      ['Isaac','Turn your square on its corner. How many mountains do you see?'],
      ['Ada','We watch the shadow of the ridge climb the wall. I’ve marked noon in pencil.'],
      ['Zero','I asked for a list of every peak. He’s still counting.'],
      ['One','Does a little peak on a big peak get its own name?'],
      ['Grace','I told the computer to draw a mountain. It went up and never came down.'],
      ['David','My rocket made it over the ridge! The one on the table.']
    ],
    pasadena:[
      ['Leah','I’m trying to fly this thing all the way across the Arroyo. Hold the far end of the rug.'],
      ['Noah','I folded a bridge. It’s for the birds that want to walk.'],
      ['Ruth','Want to stamp a rose? Roll the edge of this bit of cardboard.'],
      ['Eli','You can have the whole box of scraps. We saved the red ones for petals.'],
      ['Emmy','On the map, every block is a square. My feet disagree.'],
      ['Ben','If I take this piece out, the bridge still stands. What’s holding it up?'],
      ['Sophie','The sun hits this side of the bridge first. Which way do we turn the globe?'],
      ['Blaise','We made a list of the birds under the bridge. She’s adding their shadows.'],
      ['Grace','I want a column for nests. There’s a whole family under one arch.'],
      ['Ada','A piano key is a button. Could we get the computer to sing?'],
      ['David','I drew a piano on my rocket. It plays on the way down.']
    ],
    woodstock:[
      ['Sarah','Open up the fold. That little hollow is the valley.'],
      ['Jonah','I tried folding the whole town. It won’t fit in my pocket yet.'],
      ['Abigail','Press the stamp here and you’ll have a clock face. You have to draw the hands yourself.'],
      ['Samuel','Listen for the bell. That’s when we all let go of the birds at once.'],
      ['Mary','I’m laying out Main Street on this table. Want to help me put in a sidewalk?'],
      ['Jacob','Can I borrow one square? The bakery’s got no front step.'],
      ['Emmy','The clock’s stopped. We’re using the shadow of the steeple until it gets fixed.'],
      ['George','We’re counting bells. The echoes are making things difficult.'],
      ['One','I know how to tell an echo. It always goes second.'],
      ['Ada','I wrote one instruction for the whole clock. Wait a minute and do it again.'],
      ['Dan','The rocket landed on the bakery. Everybody’s fine.']
    ],
    rockyriver:[
      ['Rachel','We should give the dove somewhere dry to land. Can you hold up a hand?'],
      ['Joseph','My bird came back with a wet nose. Do birds have noses?'],
      ['Mara','The blue seal is for fresh water. The gold one is where the river ends.'],
      ['Nathan','We put a map on the floor. It’s the only way we could fit the whole lake in this room.'],
      ['Katherine','We’ve made a square island. Can we add a beach all the way around it?'],
      ['Levi','Every time I finish my side of the beach, the island gets bigger.'],
      ['Caroline','Our lake’s a little blue mark on this globe. From the shore I can’t even see across it.'],
      ['Zero','I asked her how many boats we saw. She handed me a list of sails.'],
      ['One','That one has three sails. We’ll count it once.'],
      ['Grace','I gave every boat a number. Now we know when one comes back.'],
      ['David','I’m taking my boat to the moon. I heard there are seas.']
    ],
    chapel:[
      ['Rebecca','See that blue paper? Fold along the top of the trees and the rest is sky.'],
      ['Noah','I’d like a blue bird. Can I use the sky?'],
      ['Hannah','This stamp makes a little roof. Draw six columns underneath and you’ve got the well.'],
      ['Samuel','The first time we made the well we forgot to leave a way in.'],
      ['Sophie','I’ve got a round roof and a square floor. How much sticks out?'],
      ['Ben','I’m putting a new row of tiles in. You can help if you take your shoes off.'],
      ['Emmy','We walked all the way around the well. Can you do that on this globe with one finger?'],
      ['Zero','Two people in line. Three cups of water. We need two lists.'],
      ['One','One of those cups was for the dog.'],
      ['Ada','The computer keeps putting the dog at the front of the line. Fair enough.'],
      ['Dan','I got my rocket over the well. Now I need a ladder.']
    ],
    greenville:[
      ['Naomi','I fold mine on the line where the river bends. The bird turns there, too.'],
      ['Seth','I put a bike bell on my bird. It won’t fly anymore.'],
      ['Ruth','Stamp the wheels first. Now draw a bicycle that’ll fit them.'],
      ['Nathan','By the time we finished drawing the bridge, the children had built one.'],
      ['Ada','I’m making a path along the river. How many tiles for the bend?'],
      ['Isaac','You can have these little triangles. They fell off when I went around the corner.'],
      ['Caroline','The river looks straight from up here. Come closer.'],
      ['Blaise','We counted the bicycles on the greenway. He got twice as many as I did.'],
      ['One','He asked me to count wheels. I counted wheels.'],
      ['Grace','We could tell the machine to cut the number in half. What about tricycles?'],
      ['David','I’m building a rocket with three wheels. Just for the ride home.']
    ],
    carlsbad:[
      ['Sofia','I gave my bird two tail feathers so you can tell which way the wind blew it.'],
      ['Mateo','My dove landed on a flower. Can I leave it there?'],
      ['Liv','Hold your paper still. I want the stamp to land right at the end of the trail.'],
      ['Luis','The little curl on the head tells you it’s a quail. All that information in one stroke.'],
      ['Ruby','I used orange tiles for the poppies. We’re going to need another box.'],
      ['Noah','I made a bridge wide enough for two quail to go past each other.'],
      ['Pearl','Roll the hills flat for a second. How much longer did the trail get?'],
      ['Hugo','Two sets of tracks on the way out, three on the way back. Who joined us?'],
      ['Hope','These are the footprints. The long straight line is where I dragged my stick.'],
      ['Faye','My program counts all the flowers in a row. Except that one bee. It keeps moving.'],
      ['Max','I packed a flower in my rocket for the first person we meet.']
    ],
    lajolla:[
      ['June','When my paper gull gets to the cliff, the air coming up the face lifts it.'],
      ['Leo','I drew the ocean on both wings so you can still see it when I fold them.'],
      ['Nina','I printed the two towers in white ink. Watch them appear on blue paper.'],
      ['Ray','Try stamping the other end of that tube. See the circle the rim makes?'],
      ['Stella','One more blue tile and we’ll have a window on every floor.'],
      ['Jesse','I can make a round building if you let me borrow all your corners.'],
      ['Rosa','How much of the tower can you hide behind your thumb from here?'],
      ['Ira','Turn the disk one quarter turn. Where did the missing screw go?'],
      ['Ana','I counted four screws but that last one turned out to be a shadow.'],
      ['Jo','I took the same picture at sunset. Now my little program thinks the building is pink.'],
      ['Theo','I’m aiming for the gap between those two spires. Stand back!']
    ],
    seoul:[
      ['Hana','I bent the left wing. Now my bird circles the tower and comes back.'],
      ['Minho','Will a paper dove float? My boat needs a captain.'],
      ['Yuna','I stamped ㅎ, ㅏ and ㄴ together. Look, it says 한.'],
      ['Jisoo','Read the river’s name out loud. Can you hear the two beats in 한강?'],
      ['Eunji','I’m tiling a path to the stage. Want to put in the last corner?'],
      ['Jun','I turned my blue square sideways. Now it’s a kite over the river.'],
      ['Mira','When the sun sets in Seoul, where on this globe is it rising?'],
      ['Doyun','There are three ducks on the river. Why did the computer count six?'],
      ['Sora','Look below each duck. There’s another one swimming upside down.'],
      ['Bora','I gave the computer a drum. Now every time I press a key it claps back.'],
      ['Jiho','My rocket’s got a seat by the window. You can see all seven lights from here!']
    ]
  };
  function work(){
    const saved=FarmLife.get('weWorkshop',{})||{};
    return {wing:[1,2,3].includes(saved.wing)?saved.wing:0,square:[2,3,4,5].includes(saved.square)?saved.square:0,
      song:!!saved.song,stamp:!!saved.stamp};
  }
  function keep(values){
    const next={...work(),...values};
    FarmLife.set('weWorkshop',next);
    if(next.wing&&next.square===5&&next.song)
      FarmLife.event('we-flock','A paper bird of my own flew under the rafters of the Church of We.');
  }
  const fixed=(x,y,face)=>({x,y,face,fixed:true});
  function loop(...points){
    const path=points.map(([x,y])=>({x,y}));
    return {...path[0],path};
  }
  function make(city,t,door){
    const {area}=door,style=door.style==='planter'?'shed':door.style,colors=profiles[style]||profiles.church;
    const name=FarmTowns.all.find(x=>x.id===city)?.name||city;
    const canvas=Object.assign(document.createElement('canvas'),{width:W,height:H});
    const a=FarmPlacesArt.kit(canvas);
    hall(a,t,style,colors);
    const spawn={x:C,y:216},targets=[{kind:'portal',id:'exit',label:colors[5],to:area,dir:'down',x:C,y:263,
      hitbox:{x:C-26,y:245,w:52,h:41},arrival:spawn}];
    const blocks=[];
    function station(id,label,x,y,w,h){
      targets.push({kind:'look',weHall:true,city,id,label,x,y,hitbox:{x:x-w/2,y:y-h,w,h}});
    }
    for(const [id,x] of [['math',108],['genesis',C],['samuel',394],['sudocode',540]])
      station(id,titles[id],x,122,id==='samuel'?40:66,id==='samuel'?44:70);
    station('leaf','A loose page',254,122,44,54);
    station('glider','Fold a bird',265,222,52,47);
    station('square','Lay a mosaic',82,222,54,47);
    station('song','The bird terminal',535,222,38,55);
    station('desk-copy','Sudocode · desk copy',564,222,20,38);
    station('press','A tray of clay stamps',388,222,44,45);
    station('orbit','The turning planets',169,221,46,59);
    station('kettle','Share the tea',613,220,42,43);
    for(const [x,w] of [[82,48],[169,38],[265,48],[388,37],[543,56],[613,32]])
      blocks.push({key:'bench',x:x-w/2,y:198,w,h:21});
    for(const x of [216,432])blocks.push({key:'pillar',x:x-10,y:108,w:20,h:31});
    const seats=[
      fixed(235,205,'right'),fixed(292,206,'left'),fixed(362,206,'right'),
      loop([375,149],[347,164],[282,144],[252,162],[310,170]),
      fixed(53,204,'right'),fixed(112,205,'left'),loop([145,146],[85,161],[41,139],[66,151]),
      fixed(577,203,'left'),fixed(510,204,'right'),loop([586,146],[508,166],[475,139]),
      loop([14,241],[105,247],[195,235],[125,237]),fixed(425,178,'down')
    ];
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    return {name:'Church of We · '+name,w:W,h:H,spots:{},seats,targets,blocks,spawn,bounds:{x:10,y:120,w:W-20,h:147},
      accessories(d,actor,clock){if(actor.person.weHall&&!actor.person.weKeeper)hands(FarmArt.brush(d),actor,still?0:clock);},
      paint(d,p,n){
        d.drawImage(canvas,0,0);
        alive(p,still?0:n);
      }};
  }
  function locals(city,t,local){
    if(!chapters[city])return [];
    const room=chapters[city],offset=Object.keys(chapters).indexOf(city)*7;
    const ages=[17,5,11,68,16,7,74,62,9,15,6];
    const people=room.map(([name],i)=>{
      const sex=[1,3,5,7,10].includes(i)?'Male':'Female';
      const asian=['seoul','changchun','shanghai','beijing','yunnan','fujian'].includes(city);
      const extra={shirtColor:[teal,'#f09639','#c34c51','#599a93','#85518a','#458b49','#ab4270','#3b6585','#ffb445','#cf5147','#3878a7'][i],
        glasses:[3,6,8].includes(i)?2:0,hat:0};
      if(asian||city==='hyderabad'){
        extra.skin=(city==='hyderabad'?['#ac6446','#c9865a','#965637']:['#df9f76','#efb989','#f2bc96'])[i%3];
        extra.hairColor=ages[i]>60?'#b8aaa7':'#30202a';
      }
      return {...local('we-'+city+'-'+i,name,ages[i],sex,(i*5+name.length+offset)%16,extra),weHall:true,seat:i,city};
    });
    people.push({...local('we-'+city+'-keeper','The Nameless',40,'Male',0),
      weHall:true,weKeeper:true,seat:people.length,city});
    return people;
  }
  function hands(p,actor,n){
    const i=actor.person.seat,x=Math.round(actor.x),y=Math.round(actor.y)-(actor.child?9:12);
    const dir=actor.face==='left'?-1:1,u=x+dir*6,v=y+Math.round(1.2*Math.sin(n*3+i));
    // A question crosses the table, then the older student has an idea.
    if(n&&[0,1,4,5,7,8].includes(i)){
      const offset=i===1||i===5||i===7?0:1.7;
      const beat=(n+(i<4?0:i<7?1:2)*3)%11-offset;
      if(beat>0&&beat<1.5){
        const bx=x+dir*3,by=y-23-Math.round(Math.sin(beat*2));
        p.rect(bx-4,by-5,9,11,ink);p.rect(bx-5,by-4,11,9,ink);
        p.rect(bx-3,by-4,7,9,paper);p.rect(bx-4,by-3,9,7,paper);
        p.rect(bx-1,by+2,2,2,clay);
        if(!offset){
          p.rect(bx-2,by-3,4,1,ink);p.rect(bx+1,by-2,1,2,ink);
          p.rect(bx-1,by,3,1,ink);
        }else p.rect(bx-1,by-3,2,4,teal);
      }
    }
    if(i===1||i===10)return bird(p,u,v,i===10?mint:paper,1);
    if(i===2||i===9){p.rect(u-4,v-2,9,6,clay);p.rect(u-3,v-2,7,5,paper);p.rect(u,v-2,1,5,honey);return;}
    if(i===3||i===7){
      p.rect(u-4,v,9,4,bark);p.rect(u-4,v,9,1,mint);p.rect(u-2,v-5,1,3,'#fff5cdba');
    }else{
      const c=dyes[i%5];
      p.rect(u-2,v-2,5,5,ink);p.rect(u-1,v-1,3,3,c);p.rect(u-1,v-1,2,1,paper);
    }
  }
  function bird(p,x,y,color,s=1){
    const f=(pts,c)=>p.poly(pts.map(([u,v])=>[x+s*u,y+s*v]),c);
    f([[-7,-2],[8,0],[-1,4]],ink);f([[-7,-3],[8,0],[-3,1]],color);
    f([[-4,3],[0,-1],[8,0]],milk);f([[-3,1],[-1,4],[1,0]],honey);
  }
  // Lamps and paper birds sit over baked stonework, so even a room full of
  // tiny moving things needs only one copy of the scenery.
  function hall(a,t,style,colors){
    const {r,e,f,line,box,text}=a,p=FarmArt.brush(a.d),[base,face,lit,trim,tile]=colors;
    const piped=style==='cellar'||style==='sewer',timber=style==='attic'||style==='shed';
    const night=t.night||style==='sewer';
    // Quartered planks. Stagger the seams and paint an occasional dark knot.
    r(0,0,W,H,ink);
    const grain=['#ca7e4b','#db9359','#c87946','#db8b50','#ce844d'];
    for(let y=103;y<H-6;y+=9)for(let x=-(y%5)*10;x<W;x+=46){
      const k=FarmArt.noise(x,y);
      r(x,y,46,9,'#9a523c');r(x,y,45,8,grain[k%5]);r(x,y,45,1,'#f5ae69');
      r(x+3+k%13,y+5,7+k%14,1,'#a7613a6b');r(x+24+k%8,y+2,6+k%6,1,'#ffe09562');
      if(k%4===0){r(x+5,y+4,5,1,'#995438');r(x+6,y+3,3,3,'#995438');r(x+7,y+4,1,1,honey);}
    }
    for(const [w,k] of [[W,0],[W-12,6]])for(const y of [1,H-8])r(k,y,w,7,bark);
    for(const x of [0,W-8])box(x,1,8,H-2,bark,ink,honey);
    for(const y of [117,120,123,130])r(7,y,W-14,y===130?5:3,'#51273718');
    for(const [x,c] of [[108,'#873844'],[324,trim],[540,lapis]]){
      mat(a,x,132,114,132,c);
      r(x-106,0,213,106,base);
      for(let y=0;y<105;y+=9)for(let j=0;j<10;j++){
        const u=x-106+(y%2?11:0)+j*22,k=FarmArt.noise(u,y);
        const w=Math.min(21,x+107-u);
        r(u,y,w,8,face);r(u,y,w,1,lit+'97');
        if(k%3===0)r(u+1,y+5,Math.min(6,w),1,base+'80');
      }
      if(timber)for(let i=-106;i<106;i+=11){
        r(x+i,0,1,104,base);r(x+i+1,1,1,104,lit);
      }
      box(x-108,96,216,13,bark,ink,honey);r(x-107,99,214,5,oak);
      for(let u=x-105;u<x+104;u+=10){r(u,99,1,5,bark);r(u+1,99,1,5,clay);}
      if(piped){
        // Copper service pipes follow the old vault.
        for(let j=0;j<2;j++){
          const y=4+j*8;
          box(x-108,y,216,7,oak,ink,honey);r(x-107,y+2,214,1,paper);
          for(const u of [-76,14,71])box(x+u,y-1,6,9,teal,ink,sky);
        }
      }else{
        for(const s of [-1,1]){
          const u=x+s*105;
          f([[u,0],[x,0],[u,46]],ink);
          line(x,1,u,49,bark,7);line(x,4,u,52,honey,2);line(x,7,u,55,oak);
          for(let i=10;i<100;i+=14)r(x+s*i,4+Math.round(i*.46),2,2,gold);
        }
      }
      for(const s of [-1,1]){
        const u=x+s*72;
        if(!piped)archedWindow(a,u,55,night,trim,lit);
        else roundWindow(a,u,53,style==='sewer',trim);
        if(x===C)continue;
        shelf(a,u,112,43);
      }
    }
    for(const x of [10,216,432,638]){
      e(x,131,15,5,'#3623374a');
      box(x-6,8,13,124,bark,ink,honey);
      r(x-4,19,7,110,oak);r(x-4,19,1,110,honey);
      for(const [y,w,h] of [[16,25,6],[22,19,5],[102,18,5],[107,17,21],[127,21,5]])box(x-(w>>1),y,w,h,oak,ink,honey);
      for(let j=27;j<101;j+=10)r(x-2,j,3,2,clay);
      lantern(a,x,77);
    }
    // Three related arches. An old sun window, a chalkboard and a CRT.
    sun(a,C,56,colors);
    box(61,31,94,51,bark,ink,honey);box(64,34,88,45,'#24524e',ink,'#416c5c');
    text(108,39,'MATH',paper);
    for(let y=0;y<4;y++)for(let x=0;x<4;x++)r(73+x*6,49+y*6,4,4,dyes[Math.max(x,y)]);
    line(100,70,121,46,milk);line(121,46,121,70,milk);line(100,70,121,70,milk);
    r(117,65,4,1,gold);r(116,65,1,5,gold);
    for(let i=0;i<3;i++)for(let j=0;j<=i;j++)e(137-i*3+6*j,50+i*7,2,2,mint);
    r(72,76,8,2,milk);r(82,76,5,2,gold);
    box(495,30,91,52,bark,ink,gold);box(498,33,85,46,dark,ink,teal);
    text(540,38,'SHELL LAB',gold);
    for(let j=0;j<2;j++){
      const y=49+j*11;
      line(504,y,507,y+2,mint);line(507,y+2,504,y+4,mint);
    }
    text(531,49,'ECHO WE',mint);text(522,60,'WE',paper);r(531,65,5,1,mint);
    FarmWeMarks.ld(p,557,49,18,paper);
    for(const x of [108,324,540]){
      // A sloped copy desk. Two squat brass lamps flank the book.
      e(x,114,39,6,'#43253966');
      for(const d of [-1,1]){
        const u=x+d*26;
        box(u-3,99,7,17,oak,ink,gold);box(u-5,112,11,4,bark,ink,honey);
        lantern(a,u,88);
      }
      box(x-24,92,49,20,bark,ink,gold);box(x-21,96,43,12,x===324?trim:clay,ink,honey);
      f([[x-35,101],[x-30,84],[x+31,84],[x+36,101]],ink);
      f([[x-33,99],[x-29,86],[x+30,86],[x+34,99]],oak);
      r(x-32,98,65,1,honey);
      if(x===324)FarmWeBooks.drawOpen(p,x,91);
      else FarmWeBooks.draw(p,x,92,x===108?'math':'sudocode');
      text(x,101,x===324?'GENESIS':x===108?'BURN':'SUDOCODE',paper);
      for(const s of [-1,1]){
        const u=x+s*88;
        e(u,116,8,3,'#45233763');pot(a,u,114);
      }
    }
    // A page pinned to cork, and a companion volume on a low stand.
    box(234,72,41,35,bark,ink,gold);r(237,75,35,29,'#ca7d3f');
    for(const u of [239,254]){
      r(u,79,15,20,paper);r(u+6,78,3,3,clay);
      for(let j=0;j<3;j++)r(u+2,86+j*3,10-j,1,j?lapis:clay);
    }
    FarmWeMarks.we(p,243,83,11,ink);
    shelf(a,394,115,41);box(376,81,37,22,trim,ink,honey);
    FarmWeBooks.draw(p,394,88,'samuel');text(394,96,'SAMUEL',paper);
    // Both arrows fit in a phone viewport on arrival.
    for(const s of [-1,1]){
      const x=C+69*s;
      box(x-18,53,37,14,trim,ink,honey);
      text(x-s*4,58,s===1?'LAB':'MATH',paper);
      f([[x+s*16,60],[x+s*10,56],[x+s*10,64]],gold);
    }
    // Amber bulbs strung on sagging wires. A second row carries paper flags.
    for(let k=0;k<3;k++)for(let j=0;j<216;j++){
      const x=j+216*k,y=9+Math.round(Math.sin(j*Math.PI/216)*14);
      r(x,y,1,1,ink);
      if(j%16===0){
        r(x,y+1,1,3,bark);e(x,y+5,2,3,'#ffce5267');r(x-1,y+3,3,3,gold);r(x,y+4,1,2,milk);
      }else if(j%16===8)f([[x-4,y+1],[x+4,y+1],[x,y+8]],dyes[(k+(j>>2))%5]);
    }
    if(!night)for(const x of [36,185,257,395,470,610])for(let i=0;i<2;i++){
      const u=x+i*12;
      f([[u,112],[u+10,112],[u+45,185],[u+34,185]],'#fff0a52f');
    }
    // Broad aisles let the two classes trade supplies without walking
    // through the tables. Each worktop has its own silhouette.
    for(const [x,width] of [[82,50],[169,39],[265,48],[388,40],[543,58],[613,34]]){
      e(x,220,(width>>1)+5,6,'#4c263767');
      a.table(x,220,width);
      r(x-(width>>1)+1,205,width-2,4,clay);
    }
    for(let j=0;j<4;j++)for(let i=0;i<4;i++)box(64+i*4,186+j*4,5,5,dyes[Math.max(i,j)]);
    for(let j=0;j<3;j++)box(86+j*5,190+j%2*4,6,6,dyes[j],ink,paper);
    e(169,197,12,4,bark);r(167,178,5,19,honey);
    for(const radius of [12,19])for(let j=0;j<96;j++)r(169+Math.cos(j/15)*radius,175+Math.sin(j/15)*(radius>>1),1,1,bark);
    e(169,175,6,6,clay);e(168,174,5,5,gold);e(167,173,2,2,milk);
    for(let i=0;i<3;i++){r(246+i*2,190-i*2,16,12,ink);r(247+i*2,191-i*2,14,10,i?paper:milk);}
    bird(p,275,196,mint);
    for(let j=0;j<2;j++)for(let i=0;i<3;i++){
      const u=374+i*10,v=185+j*9;
      box(u,v,10,9,clay,ink,honey);r(u+2,v+2,5,4,bark);r(u+4,v+2,1,3,paper);
    }
    box(523,170,31,25,'#b5a68c',ink,paper);box(526,173,24,17,dark,ink,teal);
    r(528,176,4,2,mint);r(533,178,7,1,gold);r(528,181,12,1,mint);r(528,184,7,1,sky);
    box(519,194,30,8,'#c6b690',ink,paper);
    for(let i=0;i<8;i++)r(522+i*3,197,2,2,ink);
    FarmWeBooks.draw(p,562,196,'sudocode');
    e(611,193,8,8,ink);e(611,193,7,7,teal);e(610,192,5,4,sky);
    f([[613,192],[623,186],[617,196]],teal);r(606,185,11,2,ink);r(609,183,5,3,honey);
    for(const u of [600,620])box(u-3,195,7,6,milk,ink,gold);
    doorway(a,style,colors);
  }
  function mat(a,x,y,w,h,color){
    const {r,box,f}=a,l=x-w/2;
    for(let i=0;i<w;i+=3)r(l+i,y-2,1,h+4,paper);
    box(l,y,w,h,color,ink,honey);box(l+4,y+4,w-8,h-8,color,honey);
    for(const s of [-1,1])for(let i=0;i<10;i++){
      const u=x+s*(w/2-10),v=y+9+i*12;
      f([[u-4,v],[u,v-4],[u+4,v],[u,v+4]],gold);r(u-1,v-1,2,2,clay);
    }
    for(const j of [25,21,16,11]){
      const b=y+52;
      f([[x-j,b],[x,b-j],[x+j,b],[x,b+j]],j===25?gold:j===16?honey:color);
    }
  }
  function sun(a,x,y,colors){
    const {e,r,line}=a,[base,,,trim,tile]=colors;
    for(const [rad,c] of [[38,ink],[36,honey],[33,base],[31,ink],[29,trim]])e(x,y,rad,rad,c);
    for(let i=0;i<20;i++){
      const s=Math.sin(i*.31416),c=Math.cos(i*.31416);
      line(x+c*16,y+s*16,x+c*29,y+s*29,ink);
      const u=x+Math.cos((i+.5)*.31416)*24,v=y+Math.sin((i+.5)*.31416)*24;
      e(u,v,3,3,i%2?tile:gold);r(x+c*34,y+s*34,2,2,paper);
    }
    e(x,y,19,19,ink);e(x,y,17,17,paper);
    FarmWeMarks.we(FarmArt.brush(a.d),x-14,y-14,28,ink);
    // Incised cattle head, eye, reed, water and the raised arms of a
    // human figure. The Wadi motifs are pictures, not a transcription.
    const pict=[
      [[0,0],[2,3],[7,3],[9,0],[7,3],[4,9],[2,3]],
      [[0,5],[4,2],[9,5],[4,8],[0,5],[4,2],[4,7]],
      [[5,9],[5,1],[2,0],[5,4],[8,1],[5,5],[2,4],[5,7]],
      [[0,3],[2,7],[4,3],[6,7],[8,3]],
      [[1,9],[4,6],[8,9],[4,6],[4,2],[3,0],[5,0],[4,3],[1,3],[0,0],[1,3],[7,3],[8,0]]
    ];
    for(const side of [-1,1])for(let i=0;i<5;i++){
      const ox=x+side*46-4,oy=27+i*12,path=pict[side===1?4-i:i];
      for(let j=1;j<path.length;j++)for(const d of [1,0])
        line(ox+path[j-1][0],oy+path[j-1][1]+d,ox+path[j][0],oy+path[j][1]+d,d?gold:ink);
    }
  }
  function lantern(a,x,y){
    const {e,r,box}=a;
    e(x,y-3,11,12,'#ffda6544');box(x-4,y-10,9,14,gold,ink,paper);
    r(x-2,y-7,5,9,milk);r(x-5,y-10,11,2,bark);r(x-1,y-13,3,3,ink);
  }
  function pot(a,x,y){
    const {r,e,line,box}=a;
    for(let i=-2;i<=2;i++){
      const u=x+i*3,v=y-23+Math.abs(i)*4;
      line(x,y-7,u,v,'#1c5040',2);e(u,v,3,5,i%2?'#3e8549':'#76ac4e');r(u,v-4,1,4,'#b1ce5d');
    }
    box(x-6,y-10,13,11,clay,ink,honey);r(x-7,y-10,15,3,honey);r(x-2,y-6,4,3,paper);
  }
  function shelf(a,x,y,w){
    a.box(x-(w>>1),y-33,w,33,ink,bark,honey);
    for(const v of [y-17,y-2]){
      a.books(x-17,v-1,9);a.box(x-(w>>1),v-1,w,4,oak,bark,honey);
    }
  }
  function archedWindow(a,x,y,night,trim,lit){
    const {e,line,box,r}=a;
    e(x,y-3,19,19,bark);e(x,y-3,17,17,lit);e(x,y-3,15,15,trim);e(x,y-3,13,13,night?lapis:sky);
    box(x-17,y-4,35,33,night?lapis:sky,bark,paper);
    for(let j=0;j<4;j++)e(x-10+j*7,y+10-j*2,5,6,night?'#37526a':j%2?'#699852':'#89c457');
    for(const s of [-1,1])line(x,y-4,x+s*11,y-13,bark,2);
    if(night)r(x+5,y-7,2,2,paper);else line(x-13,y+7,x-8,y,ink+'42',2);
    r(x-1,y-18,2,44,bark);r(x-16,y+11,33,2,bark);box(x-20,y+24,41,5,oak,bark,paper);
  }
  function roundWindow(a,x,y,sewer,trim){
    for(const [radius,c] of [[20,ink],[19,honey],[16,bark],[14,sewer?lapis:trim]])a.e(x,y,radius,radius,c);
    for(let i=0;i<8;i++)a.r(x+Math.cos(i*.785)*17-1,y+Math.sin(i*.785)*17-1,2,2,ink);
    a.line(x-10,y,x+1,y-10,sky,2);a.line(x-7,y+3,x+2,y-6,sky);
    if(sewer)for(let j=-1;j<2;j++)a.r(x+j*7,y-12,2,25,ink);
  }
  function doorway(a,style,colors){
    const {r,e,box,line,text,f}=a;
    box(C-28,250,57,36,ink,bark,honey);
    if(style==='sewer'){
      e(C,266,24,13,sky);e(C,266,21,11,ink);e(C,266,19,9,dark);
      for(let i=-2;i<=2;i++)r(C+i*7,260,2,13,teal);
    }else{
      for(let j=0;j<4;j++)box(C-23+j*2,255+j*6,47-j*4,6,style==='attic'?oak:colors[0],ink,colors[2]);
      if(style==='cellar')for(const s of [-1,1])line(C+s*24,266,C+s*15,245,honey,2);
      if(style==='shed')for(const j of [-1,1])pot(a,C+j*27,273);
    }
    box(C-14,246,29,12,teal,ink,honey);text(C,250,'OUT',paper);
    f([[C-5,262],[C+6,262],[C,267]],gold);
  }
  function alive(p,n){
    const r=p.rect,e=p.ellipse,state=work();
    for(let j=0;j<3;j++){
      const u=n*(.6+j*.4)+j*2,rad=j===2?12:19;
      e(169+Math.cos(u)*rad,175+Math.sin(u)*(rad>>1),2,2,[mint,paper,sky][j]);
      const v=(n*6+j*4)%15;
      r(616+Math.sin(v*.52)*2,181-v,2,2,'#fffbdba3');
    }
    for(let i=0;i<3;i++){
      const x=108+i*216;
      for(const u of [x-26,x+26])e(u,85,8+Math.floor(Math.sin(n*3+u)),10,'#ffe66928');
      // Paper scraps caught in a high draft.
      for(let j=0;j<9;j++){
        const v=(n*(4+j%3)+j*23)%60;
        r(x+(j*43%164)-80+Math.sin(v*.1)*4,82+v,1,2,'#fffbd89c');
      }
    }
    if(n%1<.6)r(537,183,2,2,mint);
    if(state.square)for(let j=0;j<state.square;j++)for(let i=0;i<state.square;i++)
      r(101+i*3,177+j*3,2,2,dyes[Math.max(i,j)]);
    if(state.song){
      for(let i=0;i<3;i++)r(510+i*7,69,6*(1+i%2),3,[gold,sky,mint][i]);
      for(let i=0;i<3;i++)bird(p,564+i*7,143+2*Math.sin(n+i*3),dyes[i]);
    }
    if(state.stamp)FarmWeMarks.we(p,381,174,13,paper);
    const wings=state.wing&&state.square===5&&state.song?3:1;
    for(let i=0;i<wings;i++){
      const u=(n/10+i*.05)%1,x=245+165*u,y=186-59*Math.sin(Math.PI*u)+5*Math.sin(13*u)+i*6;
      if(!n||u<.97)bird(p,x,y,dyes[(i+(state.wing||1)-1)%5]);
    }
  }
  const done=['Step away',()=>closeModal(),'done'];
  const {show,text,canvas,scene}=FarmPage;
  function glider(w=0){
    const hints=['The smallest kid puts a square of paper in your hand. “Hold it like a diamond. We’ll make it fly.”',
      '“Bring the left point to the right. Pinch the fold. Open it back up so you can see the crease.”',
      '“Two corners to the crease. Looks like a kite, right? Fold the kite in half and bend the wings down.”',
      '“Throw it straight. The warm air from the kettle does the rest.”'];
    const root=show('The folding table',canvas(160,62,'The folds of a paper glider')+text(hints[w]),[
      w<3?[['Start folding','Crease the middle','Fold the wings'][w],()=>glider(w+1),'fold']:false,
      ...(w===3?['Vermilion','Turquoise','Sunflower'].map((name,i)=>['Fly it in '+name.toLowerCase(),()=>{
        keep({wing:i+1});closeModal();
      },'fly-'+i]):[]),done]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.plank(0,0,160,68);
    if(w===3)bird(FarmArt.brush(a.d),78,30,sky,6);
    else{
      a.f([[80,4],[109,31],[80,58],[51,31]],w===2?gold:paper);
      if(w===2){
        a.f([[80,4],[64,44],[80,52]],paper);a.f([[80,4],[96,44],[80,52]],milk);
      }
      if(w)for(let i=5;i<58;i+=3)a.r(80,i,1,2,clay);
    }
  }
  function tiles(n=work().square||1){
    const hint=n<5?'“I’ve got '+(2*n+1)+' tiles. Can you give me a bigger square without moving a single one of yours?”':
      'Five odd numbers make a square. The first grader tucks the last green corner into the floor.';
    const root=show('The tile cutters',canvas(160,74,'Successive L-shaped borders forming a square')+text(hint),[
      n<5?['Lay '+(n*2+1)+' tiles along two edges',()=>{if(n>=work().square)keep({square:n+1});tiles(n+1);},'lay']:
        ['Show me from the beginning',()=>tiles(1),'restart'],done]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.box(0,0,160,74,'#17433e',ink,teal);
    for(let x=0;x<n;x++)for(let y=0;y<n;y++)a.box(9+x*12,7+y*12,12,12,dyes[Math.max(x,y)],ink,milk);
    for(let j=0;j<n;j++){
      const v=9+j*9;
      a.text(86,v,''+(2*j+1),dyes[j]);
      for(let k=0;k<j*2+1;k++)a.r(96+k*6,v,5,5,dyes[j]);
    }
    a.text(102,57,n+' X '+n,milk);
    a.r(117,58,5,1,gold);a.r(117,60,5,1,gold);a.text(134,57,''+(n*n),milk);
  }
  function song(pipes=[]){
    // The five slips are the entire computer. No strings from a player
    // are ever evaluated or sent to a shell.
    const slips=['finch','lark','finch','wren','lark'];
    let rows=slips;
    for(const op of pipes){
      if(op==='sort')rows=[...rows].sort();
      else{
        const runs=[];
        for(const name of rows){
          const last=runs[runs.length-1];
          if(last?.name===name)last.n++;
          else runs.push({name,n:1});
        }
        rows=runs.map(row=>row.n+' '+row.name);
      }
    }
    const counted=pipes.includes('uniq -c'),won=counted&&rows.length===3;
    if(won)keep({song:true});
    const hint=won?'“Two finches, two larks, one wren. I’ll put the results on the wall.”':
      counted?'“Two lines for finch? Oh. It only counts neighbors. Can we get the twins together first?”':
      pipes.length?'“Look, the twins are together. Now we can count them.”':'“I wrote down every bird that landed on our windowsill. Can you give me a count for each kind?”';
    const cmd=['cat birds',...pipes].join(' | ');
    const root=show('The bird terminal',canvas(180,74,cmd+' · '+rows.join(', '))+text(hint),[
      !pipes.length&&['| sort',()=>song(['sort']),'sort'],
      !counted&&['| uniq -c',()=>song([...pipes,'uniq -c']),'count'],
      pipes.length&&['Start again',()=>song(),'retry'],['Open Sudocode',()=>FarmWeBooks.open('sudocode'),'open-sudocode'],done]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.box(0,0,180,74,dark,teal,mint);
    a.line(6,8,9,10,mint);a.line(9,10,6,12,mint);
    let x=15;
    for(const arg of ['cat birds',...pipes]){
      const w=arg.length*4-1;
      if(x>15){a.r(x,7,1,8,gold);x+=6;}
      a.text(x+(w>>1),8,arg.toUpperCase(),mint);x+=w+6;
    }
    rows.forEach((line,i)=>{
      const y=22+i*10;
      a.text(42,y,line.toUpperCase(),milk);
      bird(FarmArt.brush(a.d),83,y+2,dyes[slips.indexOf(line.split(' ').pop())]);
      if(line[0]==='2')bird(FarmArt.brush(a.d),101,y+2,mint);
    });
  }
  function press(city){
    const stamped=work().stamp;
    const root=show('A clay impression',canvas(160,63,'The We seal in clay')+
      text(stamped?'The older kid holds the seal up to the window. “It’s backwards on my stamp. Now look at the paper.”':
        'Someone has cut the mark from the round window into a rubber eraser. A small hand pushes the ink pad your way.'),[
      !stamped&&['Press it into clay',()=>{keep({stamp:true});press(city);},'press'],
      ['Read the loose page',()=>FarmWeNotices.leaf(city),'read-leaf'],done]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas'));
    a.plank(0,0,160,70);a.box(40,7,80,48,clay,bark,honey);
    for(let j=0;j<12;j++){
      const x=47+j*6;
      for(const y of [12,51]){a.r(x,y,3,2,bark);a.r(x,y+2,3,1,honey);}
    }
    if(stamped)FarmWeMarks.we(FarmArt.brush(a.d),63,14,34,bark);
    else{
      a.box(15,18,40,34,bark,ink,honey);a.box(17,20,36,30,paper,ink,honey);
      FarmWeMarks.we(FarmArt.brush(a.d),22,22,26,bark);
      a.box(114,13,31,39,teal,ink,gold);a.box(117,17,25,31,dark,ink,sky);
    }
  }
  // Genesis 8:8–12. Each trip changes the waterline and the evidence
  // available to a child at the window. Waiting here costs no farm time.
  function dove(stage=0){
    const clues=[
      'You’re looking out of the ark. Can the dove find a place to land?',
      'She comes straight back. There’s nowhere for her feet to rest.',
      'She comes back at sunset with a fresh olive leaf. What’s poking out of the water?',
      'This time the window stays empty. Can you see where she’s landed?'
    ];
    const root=show('Noah’s window',canvas(160,72,['Water all around the ark','The dove returns empty-beaked',
      'An olive leaf in her beak','The dove on an olive branch above dry land'][stage])+text(clues[stage]),[
      stage<3?[stage?'Wait 7 days and fly again':'Send out the dove',()=>dove(stage+1),'send-dove']:
        ['Fly again',()=>dove(),'again'],
      ['Fold your own bird',()=>glider(),'fold-bird'],done]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas')),{r,e,f,box}=a;
    const water=[31,34,46,57][stage],sunset=stage===2;
    a.fade(0,water,sunset?['#884e75','#d36962','#f69058','#ffcc81']:['#4285b4','#5eb0dc','#7fcdea','#a8e2ea']);
    e(93,sunset?42:14,10,10,sunset?gold:paper);
    for(const x of [8,135]){
      e(x,12,16,2,paper);e(x+5,9,8,4,milk);e(x-3,10,8,3,milk);
    }
    if(stage>=2){
      f([[86,61],[113,46],[141,46],[160,51],[160,67]],'#538952');
      r(125,39,4,16,bark);e(127,38,11,7,teal);e(123,36,7,5,'#72aa51');
    }
    r(0,water,160,72-water,'#287699');r(0,water,160,2,sky);
    for(let i=0;i<21;i++)r((i*37)%157,water+3+(i*7)%(68-water),6,1,i%3?sky:milk);
    const deck=water-5;
    f([[4,deck-3],[61,deck-3],[54,deck+7],[10,deck+7]],bark);
    r(7,deck,51,3,oak);box(14,deck-16,32,13,honey,ink,paper);
    f([[10,deck-15],[18,deck-21],[42,deck-21],[50,deck-15]],clay);
    box(29,deck-13,11,10,lapis,bark);
    const x=[51,71,68,127][stage],y=[deck-12,17,24,27][stage],dir=stage===0?1:-1;
    e(x,y,7,4,milk);e(x+dir*5,y-3,3,3,milk);r(x+dir*6,y-4,1,1,ink);
    r(x+dir*8-1,y-2,3,2,gold);
    if(stage===3)r(x-1,y+3,1,3,gold);
    else f([[x-4,y],[x-dir*7,y-10],[x+4,y]],milk);
    if(sunset){a.line(x-8,y,x-14,y+4,bark);e(x-14,y+2,3,2,'#377647');}
  }
  function orbit(pos=0,step=0){
    const goal=[1,3,0][step],where=['12','3','6','9'];
    function turn(ticks){
      const next=(pos+ticks)%4;
      orbit(next,step+Number(next===goal));
    }
    const cue=goal==null?'Back at noon. Two quarters and a half make one full turn.':
      'Turn the brass Earth clockwise to the gold ring at '+where[goal]+' o’clock.';
    const root=show('The doorknob sun',canvas(160,76,'Earth at '+where[pos]+' o’clock')+text(cue),[
      goal==null?['Another orbit',()=>orbit(),'again']:['Quarter turn',()=>turn(1),'quarter'],
      goal!=null&&['Half turn',()=>turn(2),'half'],done]);
    const {r,e,text:label}=FarmPlacesArt.kit(root.querySelector('canvas'));
    r(0,0,160,76,lapis);
    for(let i=0;i<38;i++)r(1+(i*43)%158,(i*53)%74,1,1,i%3?sky:paper);
    for(let i=0;i<64;i++)r(80+27*Math.cos(i*Math.PI/32),38+27*Math.sin(i*Math.PI/32),1,1,mint);
    e(80,38,12,12,bark);e(80,38,10,10,honey);e(79,37,8,8,gold);e(76,34,2,2,paper);
    const points=[[80,11],[107,38],[80,65],[53,38]];
    points.forEach(([x,y],i)=>{
      if(i===goal){e(x,y,9,9,gold);e(x,y,7,7,lapis);}
      if(i===pos){
        e(x,y,7,7,ink);e(x,y,6,6,sky);r(x-3,y-4,5,4,'#408143');r(x+1,y,3,5,'#6f9848');r(x-3,y-4,3,1,milk);
      }else label(x,y-2,where[i],paper);
    });
  }
  function meet(person,t){
    if(person.weKeeper)return FarmSixChurch.meet(person);
    const {city,seat}=person,room=chapters[city]||chapters.austin,s=work();
    const [badge,line]=room[seat];
    // Both people at a table can start the project. Keep the book and
    // the longer lesson beside it so a conversation is never a dead end.
    const first=[
      ['Wing tutor · Genesis','Try a fold',glider],
      ['Paper birds · Genesis',s.wing?'Fold another bird':'Fold one together',glider],
      ['Print club · Samuel',s.stamp?'See your seal':'Try the stamp',()=>press(city)],
      ['Reading teacher · Genesis','Look at the lectern',()=>FarmWeBooks.open('genesis')],
      ['Tile tutor · Burn Math Class','Join the tile cutters',tiles],
      ['Mosaic table · Burn Math Class',s.square===5?'See your square':'Make a square',tiles],
      ['Geometry teacher · Burn Math Class','Turn the planets',orbit],
      ['Computer teacher · Sudocode','Try the terminal',song],
      ['Bird counter · Sudocode',s.song?'Count another flock':'Count birds together',song],
      ['Computer club · Sudocode','Read Sudocode',()=>FarmWeBooks.open('sudocode')],
      ['Flying club · Genesis','Make a rocket',glider]
    ];
    const [role,label,project]=first[seat];
    const extra=seat===2?['Two names for one giant',()=>FarmBooks.open('samuel'),'two-names']:
      seat===6?['Read Burn Math Class',()=>FarmWeBooks.open('math'),'open-math']:
      [4,5].includes(seat)?['Build a bridge',()=>FarmBooks.open('math'),'bridge']:
      [7,8,9].includes(seat)?['Build a computer',()=>FarmBooks.open('sudo'),'computer']:
      ['Follow Noah’s dove',()=>dove(),'dove'];
    show(badge,FarmPage.fine(role)+text('“'+line+'”'),[
      [label,()=>project(),'join'],extra,done]);
  }
  function use(o,t){
    if(Object.hasOwn(titles,o.id))return FarmWeBooks.open(o.id);
    if(o.id==='desk-copy')return FarmWeBooks.open('sudocode');
    if(o.id==='leaf')return FarmWeNotices.leaf(o.city);
    if(o.id==='press')return press(o.city);
    if(o.id==='glider')return glider();
    if(o.id==='square')return tiles();
    if(o.id==='song')return song();
    if(o.id==='orbit')return scene('Under the planets','The little brass earth spins around a doorknob. A strip of masking tape reads “Distances wildly dishonest. Please do not navigate.”',[
      ['Turn the planets',()=>orbit(),'orbit'],['Look at Burn Math Class',()=>FarmWeBooks.open('math'),'open-math'],done]);
    if(o.id==='kettle')return scene('Tea urn','A pencilled notice reads “Tea is free. Biscuits are tax exempt until someone tells us otherwise.”',[
      ['Pour a cup',()=>scene('A chipped mug','Someone slides two biscuits your way. You can hear the children laughing all the way across the hall.',[done]),'tea'],done]);
  }
  return {make,locals,meet,use};
})();
