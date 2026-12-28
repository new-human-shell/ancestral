/* Service landings. Both ends go on G. A brass handle (+) moves the
   room to the other year. A round socket (o) lifts a corner. A bell (*)
   rings once, a bolt (X) opens for all the bells, a penny (@) can stay
   on the floor. Digits are the beats when a striped square is raised. */
'use strict';
window.FarmLiftLandings=(()=>{
  const layouts=[
    ['The front casters','......@/......./..#..../R.....G/B.#.#.G'],
    ['Free of the wheel arch','....###./....@#../RB.##.GG/##....../........'],
    ['Two brass catches','...##..#./RB......./.#.....#./#....*.#./.......GG/.@..#*.#.'],
    ['The stitching room','.#@...#.G/....#.#.G/R......#./B.*.#.#.X/.#..*..../..#X..#..'],
    ['A door in a different place','.#.:#..../.:~....GG/@..#...+./..:.~#.../RB#..~~##/...+....:'],
    ['The window that froze','...#...#./.*.+~..+./:....~.:G/~....~..G/R:#+.#@.:/B..#.##..'],
    ['Between trains','.2....2.G/..#..#..G/RB####.../.....#.@1/0..0###../..#1##..#'],
    ['Nothing due for an hour','#2...#0.G/R..0...2G/B..0.##../1#.1.2.1./.....0*##/...##.@.#'],
    ['Turn at the lock','.##...###/..#....#./@.....#../RB....#.G/..o#..#.G/#..##o.o#'],
    ['A second channel','....o:+.G/.::~...#G/#.@#.#..~/R.#~..~.*/Bo..o..:./#...#.+#.'],
    ['Flag of the roof','R0@..~02./B#.#1+:#./.~.#~*.../.0.:#~.GG/...2...:./...#1+.#:'],
    ['The high gantry','2....*X../.X#1....0/RB*.#...#/.*02#..2G/@..#.1..G/#.0....1#'],
    ['Garden chairs','*.*.##.##/R.#.#.##./B##.#.oGG/.#*...X../o.o.##..#/#Xo...@..'],
    ['Across the painted line','R....~~:./B#.#.:.#1/..+:1.0GG/.+.~#2.0./:.~.*#..@/.2.*+..#.'],
    ['Wrong end first','++~+#1@../10..##..:/..:*0.~.*/RB#.~:01./2#.#..#../.~#2:##GG',true],
    ['A landing too small','~..02~#.2G/#:.1@..#.G/o*.:o..*o#/o+.....1.:/RB#...#.:./+#0.+..#~./#....0.~*.',true],
    ['The box of type','..#.....#/..#.##.../....#..#./RB..#...G/.##...#.G/#.....@#.',true],
    ['A bolt of blue','..#....@X/..X#.#..#/R.*.....X/B.#.#...G/...#*..#G/.*.....##'],
    ['Listen for the thaw','@.#...#.#/....~...~/RB+....GG/....:##:./.~....+:./*..+:~*..'],
    ['Room for a bicycle','..#*..1.0/.2#1.##../...02@.GG/R...#..02/B.0.#..../*...1..#.',true],
    ['The steersman','.#...o.o./##....#.#/...#.#*../RB..o.#GG/..#..*@#./#...*....'],
    ['A minute to spare','+0#+.#~.1/..0#2*..:/.....~+#./RB....:.#/2..:~10GG/~..@#+..:'],
    ['The long extension cord','..**...../RB.2#.#1./0.X1.2..G/.0#2..0.G/.0....1../*#1..@XX2',true],
    ['On the way back down','.*o..~..../:#~0#002.#/.2~.*:..o:/@~o#1.+.../R1o.1:..+0/B*.+.o..+G/....#21o.G',true]
  ];
  const prepared=new Map();
  function board(i){
    if(!prepared.has(i)){
      const [name,layout,red]=layouts[i];
      prepared.set(i,FarmLiftMoves.read(layout,name,false,red));
    }
    return prepared.get(i);
  }
  const floor=i=>i<16?i>>1:i-16;
  const guidance=[
    'The red end is yours. Roll both wheels or swing one end round the other. Either end can land on either green square.',
    'A turn needs the empty corner as well as the square you’re going to. The person at the other end can help with a tight turn.',
    'Light both little lamps with either end on your way to the green squares. They’ll stay on.',
    'A striped bolt will draw back when all the lamps are lit.',
    'Put either end on the little key to open the lift on a different year. One part of the floor goes away. Another comes back.',
    'You can cross between years as often as you like. Neither end can be left hanging over the edge.',
    'The striped squares rise out of the floor on every third beat. Check the next beat before you push. You can wait in place.',
    'The little wheels have to be clear of the moving floor on the beat it comes up. Try standing still for a beat.',
    'The round socket can take all the weight. Put one end on it and the other can swing over a blocked corner.',
    'The socket stays in the same place in both years.',
    'The tide keeps going while you turn the key. You can ask the other person to hold the beat for one move.',
    'Ringing the last little lamp will open the bolts for the trip back.',
    'The cups in the floor once held the feet of the projector. Turn on them when the piano won’t go round the corner.',
    'Sometimes you have to take the long way back through a door you’ve already used.',
    'The apartment door is on the other side of the piano. Bring the red wheel to the red spot in the green outline.',
    'The red end goes by the window. The original landing is still the right size for a turn.',
    'For this delivery the red wheel goes on the red spot. Watch out for the box of type.',
    'All three lights. Then you’ll be able to get through the press.',
    'One bell on this side of the glass. One on the other. Keep an eye on where the return key will be.',
    'The red wheel goes by the little red mark. Wait on the last beat for the bicycle to clear.',
    'The lock gates are very narrow. There’s a place in the middle where you can swing the stern clear.',
    'The lift doesn’t always come back the way it went out. Have a good look at the other floor before you change years.',
    'Every third beat the tram will come the other way. Take your time. Red goes on red.',
    'A private route that belongs to nobody’s move. Take it just to see if it will come out. Red goes on red.'
  ];
  // Two doors look out on two different minutes. These are only
  // imagined rooms in a freight lift. The household clock is untouched.
  const floors=[
    {name:'At street level',item:'A spare key',room:'The returns counter',
      a:['The loading dock','Nita',28,'nita','Eleven in the morning'],
      b:['The music room','Mark',3,'mark','After lunch'],
      intro:['Luna has hired a little flat truck for the day. Half the truck is taken up by a piano. The other half contains a set of keys and a sandwich.',
        'The driver hands you a crank. “Red wheel at your end, blue wheel at hers. Wait for the count.”'],
      turn:'The piano comes off the truck. Nita bangs on the door of the service lift. The doors at the opposite end open first.',
      away:'You can see the bottom of somebody’s chair moving across the floor above you.',
      close:'The lift gate pulls shut like a pair of scissors. You can see the street going on in the holes.'},
    {name:'The bindery wall',item:'A square of cloth',room:'The little print run',
      a:['A white cutting table','Mei',5,'mei','Before school'],
      b:['Two desks','Ramya',28,'ramya','Until the kettle boils'],
      intro:['Somebody’s put a red brick under the gate so it won’t close all the way.',
        'Mei has taken it out and covered it in the most beautiful piece of cloth. She puts it back under the gate.'],
      turn:'There’s a low piece of wall between the two rooms. The piano comes just above it. Without looking up, two women put their hands on the same bit of wood.',
      away:'On the workbench is a drawing in violet crayon. A little girl with her own set of keys.',
      close:'Through the squares of the gate you can see the light come on at the second desk.'},
    {name:'Rain on the glass',item:'A stick of chalk',room:'The clock in the lab',
      a:['Chalk by the ocean','Jing Lin',3,'jing','Just after class'],
      b:['The frozen corridor','Mika',8,'mika','A winter morning'],
      intro:['The coast is exactly where you left it, except that water is running down the wrong side of the window.',
        'Luna says, “I’m looking right at you and for a minute I thought you’d gone.”'],
      turn:'The glass turns white from the edges in. On the other side a mittened hand rubs a round place clear.',
      away:'In one room the chalk is wet. In the other it rolls along the ledge. You put a finger down in its path.',
      close:'Even after the coast has dropped out of sight, a tiny cold spot travels along the brass rail with your hand.'},
    {name:'The two platforms',item:'A punched transfer',room:'The station clock',
      a:['Radio Room B','Breezy',8,'breezy','The first bulletin'],
      b:['The last bus','Mavis',28,'mavis','After the last bulletin'],
      intro:['A station announcement begins in a small voice in the back of the lift. The rest of it comes out of a loudspeaker the size of a house.',
        '“I’ve never heard the middle of one of those before,” says Luna.'],
      turn:'Every time a tram comes in, three little plates in the floor come up to meet it. One has the imprint of a very large shoe.',
      away:'A woman on the other platform leans out past the line of people to see if anybody is coming to meet her.',
      close:'You push the gate open again to let a man through. He’s only crossing to the other side.'},
    {name:'The waterline',item:'A round brass cup',room:'Under the folding table',
      a:['The paper wharf','Nellie',3,'nellie','First high water'],
      b:['The lock house','Nellie',15,'older','Twelve years on'],
      intro:['The bell at the next landing is a ship’s bell. On the other side of the gate is a country cut out of ruled paper.',
        'A child in a very big jacket runs full tilt down the pier to catch the first line.'],
      turn:'All over the harbor people are lifting little pins out of brass cups in the floor. The whole wharf turns round.',
      away:'Luna holds a finger on the map while it folds itself up. It comes out in the middle of a river.',
      close:'You can hear the rain on the paper roofs for another hundred feet.'},
    {name:'A very high tide',item:'A red silk cord',room:'The flying clock',
      a:['The roof at sea','Debbie',8,'debbie','When the rain comes up'],
      b:['The West Arcade','Danielle',28,'danielle','Five to twelve'],
      intro:['The first thing you see of the whale is the shadow on the ceiling of the lift. Then there’s a section of blue the size of a city block.',
        '“Keep your hands on,” says Luna, letting go of her end to wave.'],
      turn:'The clock over the arcade is fast. You find that out when the minute hand comes through the wall.',
      away:'For a whole minute everyone in the arcade stands very still. Then someone lets a balloon go.',
      close:'A drop of rain starts at the cuff of your sleeve and runs all the way up to the ceiling.'},
    {name:'Beyond the screen',item:'An extension lead',room:'The shadow of a bicycle',
      a:['Susie’s garden','Susie',3,'susie','Before the first picture'],
      b:['The old cycle shed','Gage',15,'gage','A long summer evening'],
      intro:['The piano goes through a gap between two folding chairs and the side of the lift disappears.',
        'In front of you, a whole backyard full of people waiting for a picture to begin.'],
      turn:'A very small girl walks up to the screen. Her shadow reaches out across the garden and puts a hand on the back of the piano.',
      away:'Luna comes up beside you. For a second you’re standing between two people who know the same little tune.',
      close:'The screen is starting to fill up with bicycles coming home.'},
    {name:'One flight left',item:'A pencil mark',room:'The other end of the bench',
      a:['The old gym','Luna',15,'fifteen','A school afternoon'],
      b:['Outside number three','Luna',28,'luna','Moving day'],
      intro:['There’s a piece of blue tape on the floor outside the lift. Luna says, “I asked him to measure it again.”',
        'There’s room to get the piano onto the landing. There’s room to get it through the door. There isn’t room to turn.'],
      turn:'You draw the shape of the piano on the floor with a piece of chalk. A second line comes through it. Somebody else is making the same measurement.',
      away:'A voice on the other side of the gate. “I can get my end around if you’ll just hold yours there.”',
      close:'The last little wheel comes over the sill into number three. You still have your hand out.'}
  ];
  return {layouts,floors,board,floor,guidance};
})();
