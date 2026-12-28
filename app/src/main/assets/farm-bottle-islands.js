/* The Bottle Post archipelago. Every chart is small enough to copy by
   hand. The ink at the bottom of each card appears on a second delivery. */
'use strict';
window.FarmBottleIslands=(()=>{
  const layouts=[
    ['A3 I3','I1 A5','E3','','','','','D2','d','d'],
    ['A2 I4','H2 B4','E3','C2','G4','D1 F5','','E4','ed','wd'],
    ['B4 H4','I2 A1','F3','C2','H1','A3 D4 F1 G5','','D2','den','nwd'],
    ['A5 I1','H5 B1','D3','B3','G1','B2 C4 E1 F4','C3 E3','F2','nesd','sdwn'],
    ['A2 I5','I3 A4','E2','B4','G3','B3 C2 D5 F1 H4','E4 G2 G5','D3','eswd','wnde'],
    ['A1 I4','I2 B5','F4','C1 D3','I1','A4 B3 D2 E5 G4','C4 D4 H2','E2','sew','wnd'],
    ['B5 H1','I4 A1','E3','B2 D1','H4 F5','B4 D3 E1 F2 G3','C3 E4 F4','G2','neds','swde'],
    ['A4 H5','H1 A2','E4','A1 D2','G4 F1','C1 C3 D5 F3 H2 I4','B3 D3 G2 G5','E1','ends','dwsn'],
    ['A3 I1','H5 A5','F2','A1 B4','I5','C3 C5 E1 E3 H3','B2 D4 F1 G5','E4','snwe','enws'],
    ['A1 I5','I3 B4','E1','B5 C3','G1 H4','B2 D3 E4 G3 H2','A4 C2 F2 I2','D5','dnwes','sewn'],
    ['B2 G5','I1 A4','E3','D1 A2','F4 G2','A3 C3 D2 F1 G3 I4','B3 D4 E5 H3','H1','newds','wends'],
    ['A5 I1','H5 B1','E3','A2 C4 D1','I4 G2 F5','C2 C3 E1 E4 G3 G4','A3 B4 D3 E2 F4 H2','D5','esnwd','wsden'],
    ['A1 I5','I1 A5','E3','C2 B4','G4 H2','B3 D1 D5 F1 F5 H3','C3 D2 F4 G3','E5','ensw','wsen']
  ];
  const islands=[
    ['Jam Jar Rock','Debbie','A cork',
      'Debbie is standing on a rock just above the tide. She has sent a message out in a jam jar every morning for nine days. On the tenth day someone answered. In jam.',
      'Inside the jar is a drawing of a house with a lamp upstairs. No address. One corner of the paper is distinctly apricot.',
      '“If you find out who lives there,” says Debbie, “ask them if they want the jars back.”',
      ['Wash the cork','The smell of apricots survives three washings.'],['Save the jam','A tiny yellow spoon goes into the chart case.']],
    ['Minute Hand','A watchmaker','A winding key',
      'Every afternoon a small island disappears for one minute. The watchmaker who lives there insists it’s the rest of the world that goes missing.',
      'She winds the kitchen clock to show you. A second hand goes by. In the space of that second there’s a warm sound like footsteps on stairs.',
      'Her clock now has a fourth hand. Once an hour it points toward an island that isn’t there.',
      ['Time the steps','Fourteen steps and a little stop for breath.'],['Take the minute off','Two people sit in the sun with nothing in particular to do.']],
    ['The Egg Cups','Luna','A china bluebird',
      'Two round white houses, two round blue doors. When Luna turns the first house over to read the maker’s mark, some breakfast falls out.',
      'On the underside is the same house Debbie found in the jar. A line comes out of the upstairs window. Luna thinks it’s a fishing line.',
      '“I’ve changed my mind,” she announces. “It’s a way for somebody quite small to get upstairs.”',
      ['Put the house back','Two little blue feet hang out of a second-story window.'],['Offer it a lift','A bird made of china lands on your sleeve. For a second it weighs exactly as much as a real one.']],
    ['Keyhole Inlet','Mei','A door on paper',
      'At the back of the inlet someone has fitted a front door into the face of the cliff. The post goes in. Nobody’s ever seen it come out.',
      'Mei puts her ear to the mail slot. “Say something.” You do. Your own voice comes back, very far away, speaking to somebody in the kitchen.',
      'The fisherman has fitted the door with a sill. People take their shoes off before stepping into the sea.',
      ['Ask about the lamp','A click in the dark, and somebody a long way off says, “Is that better?”'],['Ask about dinner','A smell of toasted sesame oil comes out through the keyhole.']],
    ['The Spare Chair','Grandma','A bent nail',
      'The platform at the end of Grandma’s pier has one chair on it. The chair is missing a leg. “It’s in a very good place,” she says, looking across the water.',
      'The broken leg has taken root on a sandbar. There are little flowers coming out of the place where you’d put your heel.',
      'She’s taken one of the other legs off. “I’ve been wanting some shade on the west side.”',
      ['Prop up the chair','A pair of old books makes up exactly the missing length.'],['Sit on the pier','Grandma puts her hat on your knee and goes to look for a picture.']],
    ['The Singing Steps','Mark','An ivory-colored button',
      'Somebody built a staircase that plays a note under every foot. Mark has been stuck on the third step for the better part of an hour, working out a chord.',
      'Fourteen steps. On the last, a little stop for breath. The tune matches the sound in the watchmaker’s clock.',
      'The smallest child here goes up on hands and knees. Mark writes it down as a piece for four hands.',
      ['Leave the squeak in','From now on there’s one note in the tune that makes you smile before it arrives.'],['Give the stair a rest','A square of felt softens the last note. It lasts a very long time.']],
    ['Needle Strait','A tailor','A loop of blue thread',
      'A tailor has tied an almost invisible thread from his workshop to the opposite shore. Halfway over, the ferry bumps a sleeve.',
      'You follow the thread all the way back. There’s a cuff the size of a thimble hanging in the upstairs window of a house that seems to have nothing underneath it.',
      'A line of little clothes goes all the way out to sea. “School starts tomorrow,” he explains.',
      ['Follow the seam','You find a pocket containing an address written backward.'],['Follow the wind','The wind has pushed a tiny paper schoolboat up against the hem.']],
    ['Far Side of the Kitchen','Ramya','A saucer',
      'Ramya has been working at a table on the water. Every few minutes she gets up to get a cup from the cupboard on the island. Each time she has a little farther to go.',
      '“It’s a kitchen with two tides.” There’s a map under her saucer. At high water the table sits directly beneath the house on the paper.',
      'Now there’s a refrigerator on a raft. It has its own little light. Ramya says this was somebody else’s idea.',
      ['Anchor the table','Someone has written TABLE at a single point on the map.'],['Make a longer walk','The path to the coffee is a beautiful dotted line full of turns.']],
    ['The Quiet Desk','One','A dented bell',
      'One spends mornings in front of a brass bell on a school desk. Sometimes Zero rings it. Sometimes it’s just the little movement of the waves.',
      'There is a line under the desk leading into the sea. One gives it two quick tugs. Somewhere beyond the lamp a much smaller bell rings twice.',
      'Now when Zero comes to visit they speak to each other in very low voices, in case the bell is trying to get a word in.',
      ['Ring once','One note travels out and two come home.'],['Wait','Two notes come in from the dark without being asked.']],
    ['The Copyist’s Bar','The copyist','A wet corner',
      'The copyist unrolls two maps on the sand. On one, a street with a house at the end. On the other, a stretch of perfectly open water.',
      'Hold them up to the sun. The stairs in the house are a channel between the waves. Just where the light should be there’s a hole the size of a button.',
      'On the day you come back she is making an exact copy of the hole.',
      ['Keep both','You make a hinge of dry paper. The two maps can open like a book.'],['Copy the coastline','For a moment the pen goes right around your thumb. Now there’s a small cape named after you.']],
    ['Sunday Light','The bus driver','A punched transfer',
      'A bus is waiting with its front wheels in the water. The driver has been running the same route every Sunday since the bridge went out. There are people on the other side who like to see it come.',
      'She slides a transfer across the dash. The punch has a familiar shape. In the hole you can see a perfectly steady little star.',
      'The driver has bought a bell on a piece of string. It’s possible to request a stop from the far shore.',
      ['Ask her aboard','She parks it in the shade, puts on a blue hat and takes a seat up front.'],['Offer a round trip','Two transfers come out of the brass machine. The second one smells faintly of jam.']],
    ['The Unlisted House','The keeper','The last jar',
      'The lamp at the top of the stairs is right where it should be. You can see the whole post route from here. Half the houses have their lights on.',
      '“We keep it lit so you can tell where to meet,” says the keeper. “What I’ve always wondered is how I’m meant to go home for breakfast.”',
      'By the next crossing, the family on the island has put up a sign. LAMP LIGHTERS WANTED. NO EXPERIENCE NECESSARY.',
      ['Take the first shift','The keeper hands you a jar. Somebody has put breakfast in it.'],['Make a roster','You draw a line for everyone. The very first person to sign uses a china foot.']],
    ['Twelve Small Noises','The listener','A shell full of stairs',
      'At low tide there is one more island. It’s just big enough for a person to sit on. There is somebody on it already. They move over.',
      'Put the twelve shells up to your ear one by one. A cork. A clock. A cup. A door. The nail in a chair. The little note on the stair. Thread through cloth. A saucer. The bell. A wet page. A punch. A spoon.',
      'The listener is still here. This time they want to know what it sounds like at your house.',
      ['Make a thirteenth sound','A second spoon touches the side of the jar. And now there are two people eating breakfast.'],['Take the listener along','You give them the dry end of the bench. On the trip home they listen to the sound of the boat.']]
  ].map(([name,person,favor,story,letter,returning,a,b],i)=>({name,person,favor,story,letter,returning,choices:[a,b],i}));
  // A hinge between packets. The sender of the previous letter notices
  // how it traveled, even if you sailed the islands in a different order.
  const follows=[
    ['The empty jar has been put in the window to catch the sun.','Somebody has found the yellow spoon and learned how to play it.'],
    ['There are fourteen scratches on the handle of the key.','You have exactly one unclaimed minute on the way in.'],
    ['For the whole crossing two little blue feet beat time on the roof.','A china bird is riding on the prow.'],
    ['Someone on shore has turned the light toward the water.','There’s an extremely good smell in the galley.'],
    ['The two books are back. Grandma says the chair has grown a little.','Grandma’s hat rolls onto the dock just ahead of you.'],
    ['One of the gangplanks plays that note.','The last note on the stairs is still ringing when you leave.'],
    ['Read in the water, the address is the right way round.','A tiny boat has joined the convoy.'],
    ['At high tide the kitchen is exactly where you left it.','It’s now a quarter of a mile to get another cup of coffee.'],
    ['Two tiny notes answer from shore.','In the space you left, One has written down three more sounds.'],
    ['The map opens to the very page you need.','There’s a little cape on the chart you know like the back of your hand.'],
    ['The woman in the blue hat asks if you’d like a turn at the wheel.','A transfer is valid until the end of breakfast.'],
    ['Fourteen steps down and the keeper is halfway home.','There is a queue of would-be lamp lighters.'],
    ['Somebody has set another place at the breakfast table.','The bench is quite long enough for two.']
  ];
  const radios=['orange','west','ink','lamps','letter','unwritten','gear','west','gear','else','road','orange','night'];
  const pilots=[
    {id:'pilot',name:'Nellie',style:'The shortest relay',intro:'“I like a crossing where there’s time to make tea before the letter is due.”',hair:'#523138',coat:'#bf564b'},
    {id:'scout',name:'Pip',style:'Hunts for shells',intro:'“If a shell is in reach, I’ll work out who can take the detour. We’ll still deliver by the last bell.”',hair:'#652f30',coat:'#26685d'},
    {id:'student',name:'Moss',style:'Learns your strokes',intro:'“On a tie I use the stroke I’ve seen you use most in that wind. If I haven’t seen it yet, I ask Nellie.”',hair:'#32223a',coat:'#57497f'}
  ];
  function chart(i){
    const q=FarmBottlePilots.landmarks(layouts[i]);
    return FarmBottlePilots.trim({...q,budget:30},i<3?5:i<6?3:2);
  }
  return {islands,follows,radios,pilots,chart,layouts};
})();
