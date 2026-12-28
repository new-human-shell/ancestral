/* Station Row and the Green Line. An unclaimed ticket works its
   way down the street. A tiny tin apple and a little folded plane
   turn up on the other side of the junction as the day goes on. */
'use strict';
(()=>{
  const {room,shelf}=FarmPassingBits;
  const {C,item,sparrow,paperwing,vapor,star,glint,wave,ring}=FarmPassingArt;
  const {onCamera}=FarmPassingSky;
  const {mod}=FarmPassingData;

  room('row-square',[
    ['wash',40,113,'hang',q=>q.climate.wet?'towel':'sock','One cold sock on the line.','The other’s getting printed.','clip',C.lapis],
    ['signal',222,112,'beat','tin','A little sound through the wall.','Rain in yesterday’s forecast.'],
    ['bus',167,189,'nest','sparrow','A passenger pays with a song.','The bus has no change.'],
    ['lockup',279,115,'turn','key','A key on a very long string.','How far does the string go?','chain'],
    ['seat-3',450,198,'page','newspaper','The reviews are on the back.','Somebody has ringed a word.','pencil'],
    ['river',539,90,'flight',q=>q.climate.night?'feather':'butterfly','Something crosses the bridge.','It takes a shortcut.'],
    ['seat-5',653,198,'lean','thermos','A thermos waits at the end.','Six cups nested inside the lid.'],
    ['sign-6',812,170,'wave','photo','A print over the board.','A photograph of this notice.'],
    ['seat-7',930,197,'page','book','An open book on the bench.','Each train turns a page.']
  ],(f,q,n,active,still)=>{
    const p=f.p,w=q.climate,r=p.rect;
    const x=mod(w.hour+1,8)*120+50;
    if(onCamera(x,176,f,45)){
      const u=still?0:Math.max(0,wave(n*.072,13));
      const v=still?0:Math.abs(wave(n*.072,3));
      item(p,'ticket',x+u,170-v,n,1,C.gold);
    }
    if(onCamera(552,92,f,77)){
      if(w.wet||w.fog)ring(p,577,113,2+mod(n,5),C.mist);
      else if(w.night)r(533,83,6,1,C.butter);
      else if(w.season==='fall'){r(501,56,3,2,C.honey);r(512,51,2,2,C.gold);}
    }
    // A row of window boxes. Each keeper has a preferred color.
    for(let i=0;i<8;i++){
      if(i===4)continue;
      const x=104+120*i;
      if(!onCamera(x,108,f,20))continue;
      r(x-6,106,12,4,C.wood);r(x-7,106,14,1,C.sand);r(x-6,110,12,1,C.shade);
      if(!w.cold)for(let j=-1;j<=1;j++){
        const a=x+j*4,u=wave(n*.1+i+j,w.wind>1?1:0);
        r(a,102,1,4,C.green);r(a-1+u,102-Math.abs(j),3,2,[C.butter,C.pink,C.sprout,C.fire][i%4]);
      }
      if(w.snow)r(x-7,105,14,2,C.paper);
      if(w.night&&q.lived.redLight)r(x-3,77,2,2,i&1?C.fire:C.gold);
    }
  });
  room('row-wash',[
    ['ink',91,83,'dip','brush','The brush has a green tip.','The handle used to be white.','jar'],
    ['press',264,83,'print','paper','The last print comes through.','One small green thumb.'],
    ['clock',91,191,'chime','bell','An extra bell by the timer.','Its clapper is a little seed.'],
    ['turtle',264,191,'crawl','snail','There’s a race in progress.','No result yet.']
  ],(f,q,n)=>{
    if(q.climate.wet)vapor(f.p,33,66,n);
    if(q.lived.published)item(f.p,'book',212,82,n);
    const r=f.p.rect;
    for(let j=0;j<3;j++){r(267-6*j,193,2,1,C.mint);r(266-6*j,194,1,1,C.green);}
  });
  shelf('row-wash','debbie',149,82);

  room('row-signal',[
    ['voice',25,82,'spin','record','A coin on the record.','It takes a slow ride.','coin'],
    ['lights',211,82,'beat','note','The booth is very quiet.','The light hums in B.'],
    ['spools',334,84,'turn','tape','One tape runs backwards.','It starts with applause.','ribbon'],
    ['chime',94,191,'toss','bell','The second note takes off.','The first is still ringing.'],
    ['window',257,191,'glass',q=>q.climate.wet?'drop':'glass','This penny is for the forecast.','The cloud side is up.','coin']
  ],(f,q,n)=>{
    if(q.climate.wet||q.climate.fog)for(let i=0;i<4;i++)f.p.rect(84+i*8,39+mod((n>>1)+7*i,28),1,4,C.cloud);
    if(q.climate.sunny)glint(f.p,247,35,n,6,C.paper);
  });
  shelf('row-signal','breezy',116,74);
  room('row-lockup',[
    ['tea',88,82,'steam','cup','Half a cup by the kettle.','Reserved for a short visit.'],
    ['crate',141,82,'lean','box','Something rattles in this box.','Sounds like two somethings.'],
    ['measure',261,82,'glide','pencil','A pencil rolls along the edge.','Exactly one inch.'],
    ['tags',20,191,'page','card','A tag pinned to another tag.','One of them says FOUND.'],
    ['stool',288,191,'shelter','shoe','One shoe under the legs.','Just the right height.','towel']
  ]);
  shelf('row-lockup','erin',330,192);
  room('row-cinema',[
    ['pie',83,82,'puff','plate','A plate next to the pie.','Only a crust remains.','chip'],
    ['film',143,82,'spin','wheel','The picture catches.','One eyebrow goes up twice.'],
    ['cart',96,191,'lean','tin','A sweet rattles in the tin.','It rolls to the end of the row.'],
    ['photo',316,191,'fold','card','The card on the wall turns.','A tiny face winks back.','photo']
  ],(f,q,n)=>{
    if(q.climate.night||q.climate.wet){
      f.p.rect(151,33,53,38,'#fff89915');
      if(n%71<8)f.p.rect(176,37,1,31,'#fac47f50');
    }
    if(q.lived.redLight)f.p.rect(203,39,2,2,C.rose);
  });
  shelf('row-cinema','avery',242,74);
  room('row-river',[
    ['post',82,92,'hang','ribbon','A new ribbon under the arrows.','It points straight down.'],
    ['moon',215,85,'sail','boat','The little boat has a passenger.','A speck of moon.','star'],
    ['word',272,92,'falling','leaf','A leaf has covered a word.','The sentence still works.','petal'],
    ['supper',95,192,'puff','cup','A new cup beside the bowl.','There’s a bell in the handle.'],
    ['waves',308,203,'shine','shell','A river sound in the shell.','It has the whole bridge in it.']
  ],(f,q,n)=>{
    const w=q.climate;
    if(w.night){
      const x=124+wave(n*.02,5);f.p.rect(x,81,7,1,C.butter);f.p.rect(x+3,83,5,1,C.linen);
      if(q.lived.bird)star(f.p,128,41,C.linen);
    }
    if(w.wet)ring(f.p,235,84,3+n%4,C.mist);
  });
  shelf('row-river','sakura',271,203);
  room('row-table',[
    ['slides',91,82,'turn','photo','Something shifts in the tray.','One mountain becomes a hat.','hat'],
    ['question',145,82,'lean','chalk','The chalk rolls away.','It leaves a little underline.'],
    ['paper',277,82,'page','book','A neat stack of handouts.','Question marks down one side.','paper'],
    ['course',253,190,'lean','pencil','Pencilled in on the back.','A room number in another city.']
  ]);
  shelf('row-table','leda',329,191);
  room('row-studio',[
    ['model',89,82,'spin','disk','A disc catches a little light.','The wall gets a rainbow.'],
    ['hand',151,82,'turn','glove','Five fingers on the desk.','One less glove than expected.','glove'],
    ['screen',332,82,'shine','glass','Light through the water.','Two windows become three.'],
    ['print',319,191,'hang','photo','A photograph is still drying.','The corner is all sky.','clip']
  ],(f,q,n)=>{
    if(q.lived.cat)item(f.p,'paw',271,190,n);
    if(n%68<3)f.p.rect(77,49,3,1,C.butter);
  });
  shelf('row-studio','isha',204,82);
  room('row-roof',[
    ['wind',80,83,'wave','flag','The flag changes direction.','A receipt follows it.','receipt'],
    ['bus',129,82,'wait','ticket','A ticket for the last bus.','Someone has drawn a roof.'],
    ['stars',278,82,'glass','watch','A planet in the watch glass.','It keeps excellent time.'],
    ['seats',42,201,'page','newspaper','The reviews are on the roof.','One star has a circle round it.'],
    ['bird',302,204,'nest','sparrow','The bird is watching the trains.','It whistles them out.']
  ],(f,q,n)=>{
    if(q.lived.redLight){
      f.p.rect(151,44,49,1,C.green);
      f.p.rect(155,42,2,2,C.sprout);f.p.rect(161,42,1,2,C.green);
    }
    if(q.climate.fog)f.p.rect(304,58,18,1,C.cloud);
    if(q.climate.wet)ring(f.p,216,144,4+n%3,C.mist);
  });

  const platforms=['market','wye','strand','quay'];
  function tram(f,q,n,hot,still){
    const {p,area}=f,r=p.rect,w=q.climate,index=platforms.indexOf(area.slice(5));
    if(onCamera(252,89,f,122)){
      if(mod(w.hour,4)===index){
        item(p,'apple',308,115,n,1,C.red);
        if(w.lunch)r(309,108,3,2,C.paper);
      }
      if(n%87<26){
        const x=Math.round(211+(n%87)/2);
        // A passenger's little hand goes up in the tram window.
        r(x,103,2,4,C.sand);r(x-1,103,4,2,C.oat);r(x,102,2,1,C.oat);
      }
      if(w.wet)for(let j=0;j<5;j++){
        r(202+25*j,88+mod((n>>1)+j*7,14),1,3,C.cloud);
      }
      if(w.sky==='wind'&&!still){
        const u=mod(n,209);
        if(u<97)paperwing(p,180+u*2,65+wave(n*.09,5),1,C.linen);
      }
    }
    if(onCamera(258,247,f,90)){
      if(w.night||w.fog)for(let i=0;i<2;i++)p.ellipse(212+i*96,236,9,10,'#ffcd763a');
      if(q.lived.redLight)r(304,225,3,3,C.rose);
    }
    if(w.wet&&onCamera(129,264,f,35))ring(p,133,272,3+n%4,C.mist);
    if(index===3&&onCamera(48,96,f,68)&&w.night)glint(p,18,96,n,5,C.linen);
  }
  room('loop-market',[
    ['counter',115,137,'puff','soup','The window smells of lunch.','One spoon has gone missing.'],
    ['garden',392,126,'flight',q=>q.climate.cold?'feather':'butterfly','A tiny patch of color passes.','It fits through the glass.'],
    ['table',78,251,'shelter','bag','A lunch bag on the bench.','Packed for the weather.'],
    ['notice',435,216,'hang','mitten','One little mitten on a nail.','A different one every winter.']
  ],tram);
  room('loop-wye',[
    ['tower',123,124,'beat','hornbell','One distant bell.','A reply comes up through the rail.'],
    ['garage',391,136,'spin','wheel','A wheel on the gate spins.','It never goes very far.'],
    ['table',137,251,'shine','key','A key between the slats.','One tooth more than yours.'],
    ['notice',373,216,'nest','sparrow','A sparrow on the timetable.','It waits for a quieter minute.']
  ],tram);
  room('loop-strand',[
    ['hall',64,128,'wave','ribbon','A silk ribbon comes loose.','It dances a step on its own.'],
    ['booth',459,130,'hang','photo','A fresh strip of faces.','One blink, two grins, a thumb.','clip'],
    ['table',81,251,'glass','coin','A coin on the end seat.','That’s one turn in the booth.'],
    ['notice',420,216,'falling','card','An invitation on blue card.','One word left in pencil.','ticket']
  ],tram);
  room('loop-quay',[
    ['book',117,133,'page','book','The breeze has a favorite page.','It keeps coming back.','bookmark'],
    ['steps',465,101,'nest','sparrow','One dry step on the stairs.','A bird has found it.'],
    ['table',133,251,'lean','hat','A hat on a bench.','The ribbon is tied to the rail.'],
    ['notice',417,216,'turn','ribbon','A ribbon marks the next tram.','The last one has a little bell.','bell']
  ],tram);

  room('loop-counter',[
    ['object0',33,90,'steam','mug','A mug in the kitchen.','The spoon is back.','spoon'],
    ['object1',235,89,'lean','seed','One loose pip on the counter.','It sticks to a fingertip.'],
    ['object2',358,88,'turn','napkin','Four neat corners.','They open into a rose.','rose'],
    ['object3',102,195,'shine','key','A tiny lunch pail key.','Which lunch needs a lock?'],
    ['object4',286,196,'page','card','Someone has added an item.','After breakfast. More breakfast.','receipt']
  ],(f,q,n)=>{
    if(q.climate.morning)vapor(f.p,86,83,n);
    if(q.lived.supper)item(f.p,'china',165,89,n);
  });
  shelf('loop-counter','hayley',113,92);
  shelf('loop-counter','emily',310,89);
  room('loop-garden',[
    ['object0',87,88,'chime','spoon','A teaspoon taps on the glass.','The big one answers.'],
    ['object1',171,90,'crawl','beetle','A beetle joins the traffic.','Six new marks at once.'],
    ['object2',304,89,'sprig','plant','A new leaf on the high shelf.','It’s folded like a letter.','leaf'],
    ['object3',64,212,'grow','basket','A small garden in a basket.','The handle has a bud.','flower'],
    ['object4',356,192,'lamp',q=>q.climate.night?'lamp':'fern','The lowest frond stirs.','A little light under the leaves.','star']
  ],(f,q,n)=>{
    if(q.climate.night||q.climate.late){
      for(let j=0;j<3;j++){
        if(n%56<31)glint(f.p,96+j*100+wave(n*.045+j,5),55+wave(n*.09+j,3),n,6*j,C.butter);
      }
    }
  });
  shelf('loop-garden','michelle',85,211);

  room('loop-tower',[
    ['object0',59,90,'chime','bell','The little bell is late.','Its note is longer.'],
    ['object1',229,91,'print','receipt','A dispatch comes through.','Two minutes and an apology.'],
    ['object3',30,195,'turn','glove','A blue glove.','The red one has the same name.','mitten'],
    ['object4',360,195,'turn','button','The spare lens rolls over.','A fourth color appears.','coin']
  ]);
  shelf('loop-tower','rae',88,89);
  shelf('loop-tower','madeleine',291,89);
  room('loop-garage',[
    ['object0',31,88,'spin','button','A button on the workbench.','It fits in the tire tread.'],
    ['object1',159,89,'glide','truck','The model takes a side road.','It comes back from the left.'],
    ['object2',299,89,'wave','cord','The cord curls back up.','A loop for each call.'],
    ['object3',33,195,'lamp','flashlight','A little beacon from the desk.','It catches in the door handle.'],
    ['object4',363,195,'print','ticket','A ticket slips out.','The time is still blank.']
  ],(f,q,n)=>{
    if(q.climate.wet)for(let j=0;j<4;j++)f.p.rect(52+7*j,128,4,2,C.mist);
  });
  shelf('loop-garage','jocelyn',231,90);
  shelf('loop-garage','marjorie',287,195);

  room('loop-hall',[
    ['object0',42,90,'beat','note','A note skips.','Four feet keep the beat.'],
    ['object1',225,94,'wave','ribbon','The ribbon goes right and left.','Somebody remembers the steps.'],
    ['object2',339,88,'sail','boat','Something in the painted sea.','A paper sail against the moon.'],
    ['object3',35,195,'glide','shoe','A tap shoe at the side.','It’s trying to come back in.'],
    ['object4',350,208,'shine','coin','A coin in the spotlight.','The floor has a second moon.']
  ]);
  shelf('loop-hall','kara',158,93);
  shelf('loop-hall','serina',108,197);
  room('loop-booth',[
    ['object0',28,90,'hang','photo','The new strip has five pictures.','The last one is a shoe.'],
    ['object1',229,90,'turn','paper','The paper is still blank.','A little river runs into view.','photo'],
    ['object2',358,87,'shine','glass','A glass by the mirror.','The fish inside goes both ways.','fish'],
    ['object3',33,195,'wave','ribbon','The curtain is tied back here.','Just wide enough for a cat.'],
    ['object4',360,195,'lamp','lamp','A bulb on the counter.','The filament has a tiny kink.']
  ]);
  shelf('loop-booth','rachel',171,90);
  room('loop-book',[
    ['object0',92,89,'glide','pencil','A pencil at the foot of the steps.','It keeps rolling back down.'],
    ['object1',164,89,'page','card','Two possible words.','The back has room for more.','bookmark'],
    ['object2',349,90,'sprig','plant','A small shoot from the window box.','It blocks one letter.','leaf'],
    ['object3',49,209,'lean','book','A book on the bench.','It belongs in the stairwell.'],
    ['object4',287,196,'fold','paper','A new word on the near side.','The other side has a picture.','drawing']
  ]);
  shelf('loop-book','michael',89,209);
  shelf('loop-book','nazanin',236,90);
  room('loop-steps',[
    ['object0',121,79,'sail','boat','One boat goes with the tide.','Its little sister comes back.','sail'],
    ['object1',240,93,'beat','horn','A low sound in the horn.','It’s full of sea air.'],
    ['object2',365,95,'steam','mug','The last mug left on the table.','A seagull is testing the steam.'],
    ['object3',78,209,'lean','scarf','A scarf keeps a seat warm.','One end is still wet.'],
    ['object4',341,77,'water','star','A star comes up out of the water.','There’s another one underneath.','star']
  ],(f,q,n)=>{
    if(q.climate.wet||q.climate.night)glint(f.p,293,81,n,4,C.butter);
    else if(q.lived.bird)sparrow(f.p,386,100,n,-1);
  });
})();
