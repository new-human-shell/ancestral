/* Five to Twelve and the Bookbindery. A crooked clock, a red pencil
   and an even smaller theatre inside the paper theatre. Everything
   lives on the existing counters and ledges. */
'use strict';
(()=>{
  const {room,shelf}=FarmPassingBits;
  const {C,item,wave,line,curve,glint,vapor,frame,paperwing}=FarmPassingArt;
  const {mod}=FarmPassingData;
  const {onCamera}=FarmPassingSky;
  room('noon-arcade',[
    ['hall',86,145,'beat','tin','A tin beside the lecture hall.','It carries the back row.'],
    ['office',138,148,'shine','key','There’s a key on the mat.','Painted the color of the door.'],
    ['press',242,146,'glide','receipt','A strip of paper under the door.','An answer looking for a question.'],
    ['tower',384,143,'nest','sparrow','A small bird knows the hour.','It jumps before the bell.'],
    ['club',439,149,'wave','ribbon','A ribbon to hold the door.','Long enough for one more person.'],
    ['roof',591,144,'wave','flag','A little flag beside the door.','Two floors above, another one.'],
    ['lunch',641,147,'shelter','bag','The last bag on the step.','Still a warm patch on the paper.'],
    ['bell',486,264,'shine','spoon','A teaspoon caught in the bell.','Something to stir the silence.'],
    ['wheels',92,239,'lean','hat','A little hat on the top row.','A very particular passenger.'],
    ['tree',659,217,'falling','flower','A violet flower shakes loose.','Then a whole handful.','petal']
  ],(f,q,n,hot,still)=>{
    const w=q.climate,p=f.p;
    if(onCamera(643,242,f,61)&&!w.cold){
      for(let i=0;i<4;i++){
        const v=mod((n>>1)+i*15,64),u=wave(n*.09+i,4);
        const x=609+i*19+u+Math.round(v*w.air*.1),y=217+v;
        p.rect(x,y,2,2,C.lilac);p.rect(x+1,y-1,1,1,C.blush);
      }
    }
    if(onCamera(371,54,f,58)){
      if(w.fog||w.night||w.wet)p.ellipse(364,46,22,22,'#ffe99328');
      if(w.wet)for(let i=0;i<3;i++)p.rect(348+i*13,25+mod(n+i*8,32),1,2,C.sky);
      if(w.sunny)glint(p,380,54,n,3,C.linen);
    }
    if(onCamera(95,258,f,57)&&q.age>=8&&q.lived.rail){
      // A crayon ticket booth waits by the stack of folding seats.
      frame(p,128,263,12,10,C.blue,C.ink);
      p.rect(130,265,8,4,C.linen);p.rect(133,270,2,2,C.gold);
      p.rect(126,262,16,2,C.red);
    }
  });
  room('noon-hall',[
    ['object0',34,61,'turn','card','The name cards change places.','There’s a seat for the projector.','receipt'],
    ['object1',212,97,'beat','cup','A cup between the speakers.','The surface gets the bass line.'],
    ['object2',388,101,'spin','button','A loose button in the coil.','It goes all the way round.'],
    ['object3',27,218,'shine','glass','A glass in the projector beam.','Two screens for the price of one.'],
    ['object4',304,218,'print','card','One name falls off the sheet.','It gets a second bow.']
  ],(f,q,n)=>{
    // The sound leaves one slowly expanding ring in the cup.
    if(n%41<9)f.p.rect(210,91,3,1,C.butter);
    if(q.climate.night)f.p.ellipse(45,195,22,9,'#ffdf9421');
  });
  shelf('noon-hall','vanessa',130,73);
  shelf('noon-hall','danielle',274,73);
  room('noon-office',[
    ['object0',89,57,'hang','key','A spare key on cotton string.','The knot is bigger than the key.'],
    ['object1',244,116,'print','card','A card turned sideways.','It’s for the box underneath.'],
    ['object2',313,97,'lean','pencil','A pencil rubbing of the key.','All the teeth are smiling.'],
    ['object3',73,213,'turn','cushion','A fresh dent in the cushion.','One folded letter below it.','envelope'],
    ['object4',389,217,'dip','pen','A pen balanced on the corner.','The stack has stopped growing.','jar']
  ],(f,q,n)=>{
    if(q.climate.night)f.p.rect(178,257,61,2,'#ffdc7548');
    if(q.lived.published)item(f.p,'book',36,217,n);
  });
  shelf('noon-office','jami',132,73);
  shelf('noon-office','joel',379,96);
  room('noon-press',[
    ['object0',77,57,'glide','clip','A clip balances on the pile.','The bottom page wants out.'],
    ['object1',243,113,'lean','pencil','One word has been moved.','The question still stands.'],
    ['object2',377,114,'page','card','An index card in the margin.','One arrow points to another.','ticket'],
    ['object3',30,218,'dip','pen','Two nicks on the pen.','They leave twin lines of ink.','jar'],
    ['object4',388,218,'turn','card','Both answers have a mark.','The third is still in pencil.','pencil']
  ]);
  shelf('noon-press','tamsin',282,73);
  shelf('noon-press','jaimie',114,218);
  room('noon-tower',[
    ['object0',107,115,'turn','envelope','A letter rests on the ledge.','An invitation for tomorrow.','card'],
    ['object1',186,114,'wave','ribbon','A ribbon on the big clock.','One knot for every minute left.'],
    ['object2',370,97,'print','receipt','The next receipt is upside down.','The time still reads 11.11.'],
    ['object3',48,217,'shine','coin','A little silver coin.','The face on it looks startled.'],
    ['object4',300,217,'toss','pea','One pea makes a trip upstairs.','The others stay for lunch.']
  ]);
  shelf('noon-tower','tadeg',283,73);

  room('noon-club',[
    ['object0',71,112,'print','paper','A strip works loose.','The last word is a name.'],
    ['object1',209,98,'lean','button','A button between the printers.','Nobody remembers a third.'],
    ['object2',381,119,'lean','chalk','The chalk is down to a stub.','One last line’s worth.'],
    ['object3',35,217,'lamp','lamp','The shade is tipped this way.','A single seat in the light.'],
    ['object4',386,217,'page','pages','One more version.','The ending fits on a page.','clip']
  ],(f,q,n)=>{
    if(q.climate.night)f.p.ellipse(33,209,18,12,'#ffcb722c');
    if(q.lived.published)item(f.p,'book',265,74,n);
  });
  shelf('noon-club','janelle',127,73);
  shelf('noon-club','daniel',107,219);
  room('noon-roof',[
    ['object0',31,97,'lean','glove','A glove lies by the string.','It has a groove across the palm.'],
    ['object1',201,87,'wave','ribbon','A second tail follows the first.','They cross, then uncross.'],
    ['object2',319,92,'flight','feather','Three different wind directions.','The feather chooses a fourth.'],
    ['object3',32,218,'beat','bell','One bell for a new challenger.','The cup is vibrating.'],
    ['object4',376,216,'shine','glass','A reflection above the window.','The next one shows a kite.','kite']
  ],(f,q,n)=>{
    const wind=q.climate.air;
    if(!wind)return;
    const x=208+wind*10+wave(n*.19,3),y=86+wave(n*.12,3);
    curve(f.p,208,73,x,y,2,C.rose);f.p.rect(x-1,y-1,3,2,C.gold);
  });
  shelf('noon-roof','andy',116,99);
  shelf('noon-roof','amelie',309,219);

  room('noon-lunch',[
    ['object0',77,85,'puff','half','The crunchy corner is left.','And a little bit of crust.'],
    ['object1',244,114,'turn','card','The list has a tip at the bottom.','TAKE THE RIPE ONE.','apple'],
    ['object2',341,107,'turn','napkin','A napkin on the last chair.','Folded like a shirt.','fold'],
    ['object3',32,217,'lean','bag','Somebody left a lunch behind.','A name written on the bottom.'],
    ['object4',350,217,'lean','spoon','A small spoon between two mugs.','A very short bridge.']
  ],(f,q,n)=>{
    if(q.climate.lunch)vapor(f.p,99,211,n);
    if(q.lived.supper)item(f.p,'china',123,96,n);
    if(q.climate.wet)f.p.rect(144,28,1,6,C.sky);
  });
  shelf('noon-lunch','chris',382,218);

  room('bindery-yard',[
    ['edit',115,129,'wave','ribbon','A red ribbon in the window.','Someone has cut it on the bias.'],
    ['press',301,130,'nest','sparrow','A bird on the windowsill.','The press starts. It stays.'],
    ['stacks',485,128,'page','book','The shelf by the glass.','A flyleaf catches the wind.','leaf'],
    ['guide',129,218,'lean','pencil','A pencil balanced on a nail.','For the last name on the board.'],
    ['shelf',415,219,'falling','ticket','A copy on top is missing a page.','The bookmark takes a dive.','bookmark']
  ],(f,q,n)=>{
    const p=f.p,w=q.climate;
    if(onCamera(272,60,f,100)){
      if(!w.late&&w.hour>=7)for(let i=0;i<2;i++){
        const x=221+i*97,y=13-mod((n>>1)+7*i,17);
        p.rect(x+wave(n*.1,2),y,7,2,C.mist);p.rect(x+2,y-2,4,1,C.mist);
      }
      if(w.wet||w.fog)for(let i=0;i<2;i++)p.rect(212+i*81,97,26,21,'#d3ebfb41');
    }
    if(onCamera(425,242,f,80)&&q.lived.published)item(p,'book',465,228,n,1,C.berry);
    if(onCamera(107,249,f,80)&&q.lived.wall)item(p,q.lived.fold||'paper',93,218,n,1,C.teal);
  });

  room('bindery-edit',[
    ['cuts',36,96,'wave','ribbon','A ribbon in two pieces.','The ends still match.'],
    ['cabinet',230,115,'print','envelope','A letter pokes out.','A return address in red pencil.'],
    ['scale',300,83,'lean','feather','A feather on the low side.','The scale agrees. It’s heavy.'],
    ['break',34,212,'glide','pencil','The pencil changes hands.','A red line goes back to black.'],
    ['lunch',285,213,'puff','bun','Fresh bread by the fruit.','A thumbprint near the edge.']
  ],(f,q,n)=>{
    if(q.lived.cake)item(f.p,'cake',348,212,n);
    if(q.lived.stop)item(f.p,'ticket',101,97,n);
    if(q.lived.published)glint(f.p,237,68,n,10,C.gold);
  });
  shelf('bindery-edit','max',369,96);
  room('bindery-wire',[
    ['speaker',104,99,'beat','headsets','The spare headphones are on.','A little voice names a place.'],
    ['flights',145,104,'print','ticket','The next ticket prints.','There’s a crease through the date.'],
    ['booth',299,116,'chime','bell','A small bell by the booth.','A sound for the person outside.'],
    ['case',115,212,'hang','card','An extra name on the handle.','They have the same handwriting.'],
    ['carbon',273,212,'page','paper','Someone wrote very hard.','The blank page has the words.','pencil']
  ]);
  shelf('bindery-wire','charles',40,214);

  room('bindery-press',[
    ['ink',115,98,'dip','brush','Three bands of color.','A fourth forms at the tip.','jar'],
    ['machine',194,113,'print','paper','A page slower than the rest.','The roller gives it a hand.'],
    ['lift',317,90,'nest','sparrow','A sparrow waits for the lift.','It likes the view from the rail.'],
    ['impose',32,212,'lean','ruler','One line across the gutter.','The page springs up behind it.'],
    ['break',274,212,'turn','watch','A watch by the spine.','It has kept a page for someone.','bookmark']
  ],(f,q,n)=>{
    if(q.climate.wet)vapor(f.p,47,72,n);
    if(q.lived.published)item(f.p,'receipt',221,110,n);
  });
  shelf('bindery-press','tracy',113,214);
  room('bindery-loft',[
    ['sew',32,97,'sew','wool','A loose end by the loom.','The needle has a friend.'],
    ['cover',234,115,'print','fabric','One corner of the cloth shows.','The underside is gold.'],
    ['gold',302,96,'shine','pen','A little dust on the nib.','It’s gold all the way through.'],
    ['copy',39,214,'lean','bookmark','A bookmark at the back.','Read from the other end first.'],
    ['shelf',295,187,'nest','book','A single book lies flat.','The others lean in.']
  ],(f,q,n)=>{
    if(q.lived.loom)item(f.p,'patch',162,114,n);
    if(q.lived.published)item(f.p,'book',334,188,n);
    if(!q.climate.night)glint(f.p,330,84,n,8,C.gold);
  });
  shelf('bindery-loft','linn',117,213);
  shelf('bindery-loft','jenni',96,98);

  room('bindery-stacks',[
    ['shelf',45,120,'print','book','A book sliding off the shelf.','Another one holds it in.'],
    ['loan',154,96,'chime','bell','The lending bell is very small.','The whole library hears.'],
    ['mirror',335,72,'glide','pencil','A pencil on the step.','It’s pointing to a word.'],
    ['ticket',115,213,'page','card','A card tucked in the drawer.','The next reader gets a map.','drawing'],
    ['past',271,214,'page','book','The page faces the old clock.','There’s a circle on the paper.','watch']
  ],(f,q,n)=>{
    if(q.lived.book===2)item(f.p,'card',233,96,n);
    if(q.lived.published)item(f.p,'book',91,107,n,1,C.lapis);
  });
  shelf('bindery-stacks','eva',32,214);

  room('bindery-garden',[
    ['past',83,61,'nest','sparrow','A bird finds the old roof.','It tries to get inside.'],
    ['letter',207,86,'flight','plane','A paper dart finds the arch.','An envelope would have fit.'],
    ['sundial',311,114,'falling','leaf','A leaf touches the sundial.','The shadow takes a step.','petal'],
    ['memory',47,219,'crawl','snail','A snail crosses a sentence.','Slow enough to read every word.'],
    ['graft',336,199,'grow','twig','A sharp little bud.','The first page opens.','paper']
  ],(f,q,n)=>{
    const p=f.p,w=q.climate;
    if(w.sunny)line(p,326,73,324+Math.round(w.angle*21),78,'#63504c8a');
    if(w.wet)for(let j=0;j<3;j++)p.rect(303+6*j,215+mod(n+7*j,13),1,2,C.mist);
    if(q.lived.forest){
      item(p,'tree',299,227,n);item(p,'tree',286,227,n+7);
    }
  });
  shelf('bindery-garden','kira',99,219);
  room('bindery-letter',[
    ['post',65,65,'print','envelope','A letter at the very top.','Someone has written P.S.'],
    ['mail',221,97,'turn','ribbon','A ribbon around the returns.','A bow is hiding underneath.','bow'],
    ['bridge',358,112,'sail','boat','One letter has missed the bridge.','The tide brings it back.','envelope'],
    ['stamp',100,209,'lean','pencil','A pencil tracing of a stamp.','The corner is a little boat.'],
    ['paper',277,213,'fold','paper','A loose sheet turns over.','A second sky on the back.','cloud']
  ],(f,q,n)=>{
    if(q.climate.sky==='wind')paperwing(f.p,125+wave(n*.08,18),72+wave(n*.17,4));
    if(q.climate.night)glint(f.p,291,112,n,0,C.butter);
    if(q.lived.future)item(f.p,'card',106,207,n);
  });
  shelf('bindery-letter','diana',155,97);
  shelf('bindery-letter','kathy',352,212);

  room('bindery-stage',[
    ['shadows',43,114,'turn','rabbit','Two tall ears enter.','The rest is a mitten.','mitten',C.ink],
    ['letters',239,119,'wave','ribbon','One red ribbon at the edge.','A curtain for a smaller stage.'],
    ['seats',346,100,'lean','hat','A hat on the last seat.','Someone is saving a place.'],
    ['light',63,211,'lamp','lamp','A small lamp by the big one.','The shadow gets a twin.'],
    ['playbill',356,212,'page','card','A name in the margin.','The operator of the moon.','moon']
  ],(f,q,n,hot,still)=>{
    // At the foot of the scenery a tiny cat puts on a second play:
    // step out, notice the moon, give chase, return by the other wing.
    const p=f.p,w=q.climate,c=C.ink;
    const t=still?44:mod(n+q.age,180);
    const x=t<68?159+t:t<111?227:t<167?227-(t-111):171;
    const y=t>69&&t<111?117-Math.abs(wave(t*.17,3)):117;
    p.rect(x-4,y-3,8,3,c);p.rect(x+2,y-6,4,4,c);p.rect(x+2,y-7,1,2,c);p.rect(x+5,y-7,1,2,c);
    p.rect(x-4,y-5,1,3,c);p.rect(x+4,y-5,1,1,C.butter);
    if(t>=68&&t<111)item(p,'star',233,109,n,1,C.gold);
    if(w.night)p.ellipse(220,73,9,8,'#fff7bd28');
    if(q.lived.paws&&t>119)p.rect(222,118,3,1,C.sand);
  });
  room('bindery-dinner',[
    ['lunch',90,97,'lean','pear','A pear at the end of the row.','It’s starting to get freckles.'],
    ['poem',239,98,'turn','napkin','A word hidden in the fold.','All the plates have one.','card'],
    ['soup',306,96,'steam','bowl','A bowl waiting by the pot.','You can smell a little pepper.'],
    ['sign',36,212,'dip','pen','A pen stands at the ready.','It’s been dipped in violet ink.','jar'],
    ['bells',353,212,'chime','bell','Three courses and one more bell.','The last one calls for seconds.']
  ],(f,q,n)=>{
    if(q.lived.supper)item(f.p,'china',368,96,n);
    if(q.lived.published)item(f.p,'book',116,213,n);
    if(q.climate.lunch||q.climate.night)vapor(f.p,330,76,n);
  });
})();
