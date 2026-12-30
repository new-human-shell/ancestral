/* The room doesn't reset between trips. An unfinished morning,
   a railway ticket, a cat's adventure and the extra cup can all be
   seen again in the few pixels along an ordinary shelf. */
'use strict';
(()=>{
  const {room}=FarmPassingBits;
  const {C,item,glint,ring,line,frame,sparrow,vapor}=FarmPassingArt;
  const {mod}=FarmPassingData;
  const {onCamera}=FarmPassingSky;
  const older=(q,young,school,teen,later)=>q.age<8?young:q.age===8?school:q.age===15?teen:later;
  const weather=q=>q.climate.wet?'umbrella':q.climate.cold?'scarf':q.climate.morning?'hat':'ribbon';
  function sill(p,x,y,q,n){
    const {climate:w}=q;
    if(w.wet||w.fog||w.snow){
      if(w.fog)p.rect(x-9,y-9,22,8,'#edf5fc65');
      else if(w.snow)p.rect(x-10,y-2,21,2,C.cloud);
      else for(let i=0;i<3;i++){
        const u=x-8+i*8,v=y-10+mod((n>>1)+i*4,9);
        p.rect(u,v,1,3,C.sky);p.rect(u+1,v,1,1,C.cloud);
      }
    }
    if(w.morning&&q.lived.bird)sparrow(p,x,y,n,-1);
    else if(!w.night&&!w.wet)glint(p,x+6,y-5,n,x,C.butter);
  }
  function ribbon(p,x,y,n,age,q){
    // This is the same drawing on all five visits. Its corner frays
    // and the paper takes a warmer tint while the blue roof stays put.
    const paper=age<8?C.paper:age===8?C.linen:age===15?'#efd897':'#ecc586';
    frame(p,x,y,17,13,paper,C.wood);
    p.rect(x+4,y+7,8,4,C.clay);p.rect(x+7,y+8,2,3,C.ink);
    for(let i=0;i<3;i++)p.rect(x+6-2*i,y+4+i,4+4*i,1,C.blue);
    p.rect(x+13,y+3,2,2,C.gold);p.rect(x+7,y,3,2,C.rose);
    if(age>=5)p.rect(x+1,y+10,3,1,C.teal);
    if(age>=8)p.rect(x+13,y+9,2,2,C.green);
    if(age>=15){p.rect(x+13,y+10,3,2,C.sand);p.rect(x+14,y+9,2,2,C.linen);}
    if(q.lived.future&&age===28)glint(p,x+3,y+4,n,0,C.linen);
  }
  function runner(p,x,y,w,h,cloth,thread){
    p.rect(x,y,w,h,cloth);
    for(let i=0;i<w;i+=4)p.rect(x+i,y,1,h,thread);
    for(let j=0;j<h;j+=4)p.rect(x,y+j,w,1,thread);
    p.rect(x,y+h-1,w,1,'#36102b45');
  }
  room('rabbit',[
    ['kitchen',86,91,'steam',q=>q.climate.morning?'mug':'kettle','The kettle lifts its lid.','A little steam gets out.',null,C.teal,109],
    ['fridge',26,25,'turn',q=>q.lived.bird?'feather':'photo','A photograph curls at the edge.','Another one underneath.','drawing'],
    ['table',87,155,'turn',q=>q.lived.supper?'china':q.climate.morning?'toast':'spoon','One extra place at the table.','The spoon is still warm.','plate'],
    ['phone',147,164,'chime',q=>q.lived.receiver?'bell':'note','A sound beside the receiver.','A much smaller echo.','note',C.gold],
    ['library',317,221,'page',q=>older(q,'book','notebook','pages','envelope'),'An old bookmark slips out.','It’s a ticket, folded twice.','ticket',null,260],
    ['couch',300,291,'lean',q=>q.lived.loom?'wrap':'cushion','A warm patch on the big cushion.','Somebody got up a moment ago.',null,C.berry],
    ['stairs',283,170,'glide',q=>q.lived.rail?'train':older(q,'truck','wheel','pencil','ticket'),'A little sound on the stairs.','The last step is slightly higher.',null,C.red,205],
    ['toothbrushes',411,41,'ring','glass','Light in a glass by the sink.','It follows you to the door.'],
    ['ducks',486,55,'water','duck','One duck faces the wrong way.','A second duck follows.','duck'],
    ['wardrobe',624,48,'turn',weather,'An extra hook for the weather.','Something soft on the other side.','mitten'],
    ['garage-tools',589,225,'spin','wheel','A spare wheel turns on the bench.','The spoke goes tick, tick, tick.','note'],
    ['lab',30,246,'grow',q=>older(q,'block','wheel','paper','book'),'The first shape of an idea.','Just a little taller today.','star'],
    ['doorbell',210,303,'chime','bell','A bell against the wood.','One small ring after the big one.'],
    ['papers',242,292,'page','newspaper','The paper opens by itself.','The same corner as yesterday.','clip'],
    ['yard',168,31,'nest',q=>q.lived.dawn?'sparrow':'leaf','A visitor at the garden door.','Something small taps the glass.']
  ],(f,q,n,hot,still)=>{
    const p=f.p,r=p.rect,w=q.climate;
    if(onCamera(80,64,f,86)){
      sill(p,68,27,q,n);
      // A scrap of a wrapping trial becomes a cloth by the stove.
      if(q.lived.loom)runner(p,41,36,12,14,C.teal,'#9adbc980');
      if(q.lived.supper){r(106,44,11,1,C.sky);r(108,46,7,1,C.blue);}
      if(w.morning||w.lunch){
        r(91,91,3,1,C.oat);r(88,93,2,1,C.wood);r(95,94,2,1,C.sand);
      }
      ribbon(p,137,11,n,q.age,q);
    }
    if(onCamera(284,210,f,88)){
      // Changing ornaments at the edge of the landing.
      const dx=q.age<8?0:q.age===8?6:q.age===15?12:17;
      r(244,219,6,1,C.gold);r(250,217,dx+4,1,C.wood);
      if(q.lived.rail)item(p,'flag',253+dx,219,n,1,C.rose);
      if(q.lived.ramya)item(p,'bookmark',357,220,n,1,C.lapis);
    }
    if(onCamera(36,279,f,58)){
      if(q.lived.paws){
        for(let i=0;i<3;i++){
          const x=45+5*i,y=282-3*i;
          r(x,y,2,1,'#9b755175');r(x-1,y-1,1,1,'#9b755158');r(x+2,y-1,1,1,'#9b755158');
        }
      }
      if(q.lived.mei)r(19,245,4,2,C.lilac);
    }
    if(onCamera(570,165,f,118)){
      // A mitten or hat starts to dry. Never point to the hidden safe.
      if(w.wet||w.cold)item(p,'towel',636,45,n,1,C.lapis);
      if(w.sunny)glint(p,519,157,n,3,C.cloud);
    }
    if(onCamera(189,276,f,44)){
      if(w.wet||w.snow){
        r(161,266,2,3,C.mist);r(165,263,2,2,C.mist);
        r(161,257,2,2,'#c4e2ee4a');
      }
      if(q.lived.rail&&q.age>=8)item(p,'ticket',230,295,n,1,C.gold);
    }
  });
  room('upstairs',[
    ['toy',93,97,'chime',q=>q.lived.receiver?'bell':older(q,'block','wheel','ticket','bookmark'),'A click from the toy box.','Then a second one.','note',C.rose],
    ['capsule',126,63,'fold',q=>older(q,'paper','notebook','envelope','ticket'),'A crease in the corner.','The fold remembers your hand.','fold'],
    ['bear',22,111,'turn',q=>older(q,'bow','ticket','ribbon','bow'),'A bow with a very long tail.','Still tied the same way.','ribbon'],
    ['tea',333,77,'steam',q=>q.age<8?'cup':'mug','One cup, two handles of steam.','A place for a guest.',null,C.red],
    ['desk-595',579,46,'page',q=>older(q,'paper','notebook','pages','book'),'A pencil rests in the fold.','It rolls as far as the spine.','pencil'],
    ['desk-665',683,46,'turn',q=>q.lived.ramya?'rabbit':'disk','One little light stays on.','Another blinks back.','button'],
    ['cartoons',763,50,'shine',q=>q.age<8?'star':'lamp','A glow beside the screen.','It catches a little dust.'],
    ['car',805,105,'glide',q=>q.lived.rail?'train':'truck','The little engine edges forward.','First stop, the edge of the rug.'],
    ['trampoline',749,99,'toss','ball','The ball has one bounce left.','Maybe another one.']
  ],(f,q,n)=>{
    const p=f.p,w=q.climate;
    if(onCamera(91,81,f,94)){
      sill(p,109,27,q,n);
      if(q.lived.loom)item(p,'patch',70,56,n,1,C.rose);
      if(q.age>=8)item(p,'pencil',98,95,n,1,C.blue);
      if(q.age===28&&q.lived.future)glint(p,123,61,n,10,C.butter);
    }
    if(onCamera(327,81,f,154)){
      if(q.age>=8)ribbon(p,258,12,n,q.age,q);
      if(q.lived.supper)item(p,'china',312,78,n);
      if(w.night&&!f.time.lightsOut)p.ellipse(447,54,11,8,'#ffb7402a');
    }
    if(onCamera(624,59,f,121)){
      sill(p,667,28,q,n);
      if(w.wet)item(p,'drop',578,29,n);
      if(q.lived.rail){
        p.rect(586,99,16,1,C.metal);p.rect(586,103,16,1,C.metal);
        for(let i=1;i<16;i+=4)p.rect(586+i,99,1,5,C.wood);
      }
    }
  });

  room('parents',[
    ['aquarium',612,291,'ring','bubble','A bubble reaches the surface.','Another takes its place.'],
    ['phone',626,162,'turn','card','A card tucked beside the phone.','A number written in pencil.','pencil'],
    ['mark',303,172,'spin','record','The light moves round the label.','One trip round the room.','note'],
    ['pager',466,274,'shine',q=>q.lived.away?'thread':'watch','A loop of gold thread.','The clasp has been mended again.'],
    ['stairs',380,234,'still','glove','A glove on the banister.','A very good way to find the other.']
  ],(f,q,n)=>{
    const p=f.p,w=q.climate,h=q.lived;
    sill(p,603,29,q,n);
    if(h.away||h.shift==='kitchen'||h.echo){
      if(h.leftOn)p.ellipse(339,43,14,9,'#ffcc6734');
      if(!h.space)item(p,'cup',305,90,n,1,C.lapis);
      if(h.second)item(p,'tea',316,87,n,1,C.sky);
      if(h.stayed)item(p,'spoon',321,89,n);
    }else{
      if(w.morning)item(p,'newspaper',304,88,n);
      if(w.night)item(p,'lamp',313,90,n);
    }
    if(w.wet)item(p,'umbrella',425,315,n);
    if(h.coffee&&h.answered)item(p,'cup',383,41,n,1,C.teal);
  });
  room('parents-up',[
    ['pager',612,58,'shine',q=>q.lived.away?'thread':'button','The little clip catches the light.','One golden stitch at the edge.'],
    ['stairs',377,190,'page','pages','A page turns with the door.','It stops at the bookmark.','bookmark']
  ],(f,q,n)=>{
    if(q.t.late)return;
    sill(f.p,643,28,q,n);
    if(q.lived.stayed)item(f.p,'cup',518,56,n,1,C.lapis);
  });

  room('yard',[
    ['bridge',120,114,'nest','sparrow','A sparrow lands on the rail.','A tiny weight on a big bridge.'],
    ['picnic',232,193,'lean',q=>q.lived.supper?'china':weather(q),'One corner of the cloth lifts.','There’s a little sand under it.'],
    ['swings',201,89,'wave','ribbon','A ribbon swings with the seat.','The other seat barely moves.'],
    ['fountain',95,73,'flight',q=>q.climate.cold?'feather':'butterfly','Something hovers over the spray.','It’s waiting for the wind.']
  ],(f,q,n)=>{
    const p=f.p,w=q.climate;
    if(q.lived.rail)item(p,'ticket',232,177,n);
    if(q.lived.paws)for(let i=0;i<3;i++)p.rect(39+i*3,167+i,2,1,C.sand);
    if(w.wet)ring(p,149,75,3+n%5,C.cloud);
  });
  room('town',[
    ['clock',235,114,'nest','sparrow','A little bird waits for the hour.','It leaves a fraction early.'],
    ['bus',363,185,'turn',q=>q.lived.book===1?'book':q.lived.published?'pages':'ticket','Something on the end seat.','The corner lifts with the wind.','bookmark'],
    ['court',734,181,'wave',q=>q.lived.forest?'leaf':'ribbon','One leaf touches the sign.','The wood is still warm.'],
    ['hospital',565,183,'shine',q=>q.lived.coffee?'cup':'watch','A short blink of light.','It catches the turning hand.'],
    ['school',328,102,'glide',q=>q.lived.rail?'train':'block','Something moves along the sill.','There’s a queue of wooden blocks.'],
    ['ihop',728,102,'steam','mug','A shape in the diner window.','The steam clears a tiny patch.'],
    ['panera',117,102,'puff','bun','The bread window fogs over.','A warm smell at the door.'],
    ['heb',529,102,'pile','orange','One orange on top.','The whole pile holds its breath.']
  ],(f,q,n,hot,still)=>{
    const p=f.p,w=q.climate;
    if(onCamera(125,209,f,72)){
      if(w.night)item(p,'lamp',130,190,n);
      else{item(p,'glass',113,189,n);if(q.lived.chair)item(p,'cup',134,189,n);}
      if(w.season==='spring')item(p,'flower',142,209,n);
    }
    if(onCamera(377,181,f,80)){
      if(q.lived.book===1)item(p,'ribbon',361,181,n,1,C.rose);
      if(q.lived.stop)p.rect(377,206,3,1,C.red);
    }
    if(onCamera(756,118,f,70)){
      if(w.night||w.wet)p.ellipse(737,80,11,5,'#ffcb6c35');
      if(w.morning)glint(p,788,89,n,2,C.paper);
    }
  });
  room('school',[
    ['art',58,99,'dip','brush','The brush is still wet.','A little blue travels downhill.','jar'],
    ['toys',181,131,'glide',q=>q.lived.rail?'train':'truck','A wheel finds the low side.','The next block stops it.','block'],
    ['class-cubbies',83,57,'fold',q=>q.lived.wall&&q.lived.fold||'card','A little paper shape in a cubby.','A name on the back.','ticket']
  ],(f,q,n)=>{
    const p=f.p;
    sill(p,40,28,q,n);
    if(q.lived.pinned)ribbon(p,14,74,n,q.age,q);
    if(q.lived.dots)for(let i=0;i<3;i++)for(let j=0;j<3;j++)p.rect(138+i*4,28+j*4,1,1,C.linen);
    if(q.lived.rail){
      p.rect(66,167,16,1,C.wood);p.rect(66,171,16,1,C.wood);
      for(let i=0;i<16;i+=4)p.rect(67+i,167,1,5,C.sand);
    }
  });
  room('panera',[
    ['bread',62,67,'steam','bread','A fresh loaf on the counter.','One small crack along the top.'],
    ['coffee',192,48,'turn',q=>q.lived.chalk?'chalkboard':q.lived.clock?'clock':'mug','A little mark beside the coffee.','Enough time for a second cup.','mug'],
    ['work',185,119,'lean',q=>q.lived.ramya?'rabbit':'charger','Someone left a cord here.','The end is curled into a loop.']
  ],(f,q,n)=>{
    const p=f.p,w=q.climate,h=q.lived;
    if(h.chair){item(p,'cup',30,126,n);item(p,'mug',60,126,n,1,C.blue);}
    if(h.chalk)item(p,'chalk',198,49,n);
    if(h.published)item(p,'book',187,130,n);
    if(w.wet||w.morning)vapor(p,163,39,n);
    if(w.night)p.ellipse(157,111,9,5,'#ffda943f');
    if(h.fold&&h.wall)item(p,h.fold,33,94,n);
  });

  // Tiny changes in the light on the older shops' linoleum, hand
  // lettering on the fascia and small things left at a used place.
  // The counter signs and all walkable approaches keep their geometry.
  function tiles(p,left,top,right,bottom,cold){
    const r=p.rect,tint=cold?'#476b9312':'#a5683414';
    for(let v=top,i=0;v<bottom;v+=17,i++){
      const h=Math.min(17,bottom-v);
      for(let x=left+i%2*17;x<right;x+=34)r(x,v,Math.min(17,right-x),h,tint);
      r(left,v,right-left,1,cold?'#516f8412':'#83402111');
    }
  }
  function rail(p,y,width,base,bright,deep){
    const r=p.rect;
    r(6,y,width,2,deep);r(6,y+2,width,1,bright);r(6,y+3,width,2,base);
    for(let i=0;i<width-6;i+=12){r(9+i,y+1,2,1,bright);r(10+i,y+4,2,1,deep);}
  }
  function diner(f,q,n,hot,still){
    const p=f.p,r=p.rect,w=q.climate,dark=w.night,cafe=q.area==='ihop',h=q.lived;
    const base=cafe?C.blue:C.copper,bright=cafe?C.silver:C.oat,deep=cafe?C.navy:C.bark;
    tiles(p,6,72,262,221,cafe);
    // Four booths share the same little details. A discarded spoon
    // and two drops of syrup only appear where somebody has eaten.
    const used=(w.day+w.hour)%3;
    let i=0;
    for(const [x,y] of [[25,96],[188,96],[25,151],[188,151]]){
      if(x===188&&y===151)continue;
      r(x-1,y+30,55,2,'#38214330');
      r(x+1,y+2,46,1,'#fffdd549');r(x+1,y+16,48,2,'#95483027');
      r(x+1,y-9,48,1,bright);r(x+1,y+21,48,1,bright);
      for(let j=0;j<4;j++){r(x+4+j*12,y-6,2,1,deep);r(x+4+j*12,y+25,2,1,deep);}
      if(i===used){
        item(p,'spoon',x+16,y+15,n);
        r(x+39,y+11,2,2,C.honey);r(x+42,y+12,2,1,C.sand);
      }else if(dark)item(p,'mug',x+42,y+14,n,1,base);
      else{r(x+40,y+4,6,6,C.paper);r(x+42,y+6,4,3,C.linen);}
      if(!cafe){item(p,i===used?'sandwich':'plate',x+29,y+12,n);r(x+22,y+4,16,1,C.blush);}
      i++;
    }
    rail(p,30,256,base,bright,deep);
    for(let i=0;i<3;i++){
      const x=[43,133,224][i];
      if(!i||i===2){
        line(p,x,5,x,14,deep);
        p.poly([[x-3,14],[x+3,14],[x+8,19],[x-8,19]],base);
        r(x-7,19,15,1,deep);r(x-5,20,11,1,C.gold);
        if(dark||w.wet)p.ellipse(x,23,12,5,'#ffc14b4a');
        r(x-2,21,5,2,C.butter);
      }
    }
    r(7,69,254,1,deep);r(7,70,254,2,'#58304133');
    for(let j=0;j<8;j++)r(16+j*31,62,16,1,bright);
    if(cafe){
      if(h.five)item(p,'glove',144,65,n);
      if(w.morning||w.night)item(p,'pancakes',55,66,n);
      if(w.night){
        r(152,184,44,2,'#38526f42');
        p.ellipse(177,163,13,3,'#80cefb37');
        item(p,'lamp',186,168,n);
      }
      if(w.cold||w.wet)item(p,'scarf',49,149,n,1,C.red);
    }else{
      runner(p,23,105,8,10,C.red,'#ffd6be55');
      r(20,72,19,2,C.wood);r(23,74,12,1,'#60372d3c');
      item(p,'glass',194,65,n);
      if(q.t.trivia)item(p,'card',206,110,n);
    }
    for(const x of [14,243]){
      r(x,38,10,26,deep);r(x+1,39,8,24,base);
      r(x+4,42,2,17,bright);r(x+2,48,6,2,bright);
    }
    if(q.lived.supper)item(p,'china',154,65,n);
    if(w.wet)for(let i=0;i<3;i++)r(90+i*5,211+i%2*3,3,2,C.mist);
  }
  room('ihop',[
    ['order',117,65,'puff','kettle','A second pot by the griddle.','Ready before the first one goes.'],
    ['booth',38,165,'turn',q=>q.age<8?'pencil':'bookmark','Something left in the booth.','A folded menu with a drawing.','drawing'],
    ['ketchup',38,110,'lean','glass','A little syrup on the bottle.','The next drop takes its time.'],
    ['work',192,170,'steam','cup','A cup by the power outlet.','Its handle fits around a cord.']
  ],diner);
  room('bbq',[
    ['order',89,65,'steam','sandwich','A little smoke off the top.','The bread is warm all the way.'],
    ['trivia',221,67,'chime','platebell','An extra bell for the last round.','One table jumps every time.'],
    ['booth',37,167,'turn','napkin','A napkin folded into quarters.','A score tucked into the middle.','card'],
    ['work2',131,171,'lean','charger','The short cord reaches.','If nobody moves the table.']
  ],diner);
  room('heb',[
    ['groceries',120,132,'pile','orange','A small pyramid of fruit.','The top one needs a hand.'],
    ['checkout',324,136,'print','receipt','A receipt slips into view.','The last line says THANK YOU.'],
    ['pharmacy',338,60,'shine','watch','The pharmacist’s little clock.','The second hand takes its time.'],
    ['bbq',48,100,'puff','bun','A warm smell from the left.','The whole aisle knows.']
  ],(f,q,n)=>{
    const p=f.p,r=p.rect,w=q.climate;
    tiles(p,7,47,365,210,false);rail(p,36,358,C.teal,C.mint,C.pine);
    for(let j=0;j<3;j++){
      const x=100+j*56;
      r(x-1,148,24,2,'#39274936');r(x-2,64,25,2,C.wood);
      const fresh=mod(q.climate.day+j,4);
      for(let i=0;i<4;i++){
        const y=72+i*20;
        r(x,y+6,21,1,C.oat);r(x+1,y+7,20,1,C.wood);
        if(i===fresh){
          for(let m=0;m<3;m++)r(x+2+m*6,y+2,4,4,[C.red,C.sprout,C.gold][m]);
          r(x+12,y+6,7,3,C.paper);r(x+14,y+7,3,1,C.copper);
        }
      }
      item(p,['apple','bread','pear'][j],x+11,64,n);
    }
    for(let i=0;i<3;i++){
      const x=150+17*i;
      r(x+5,191,9,1,C.gray);r(x+3,190,1,3,C.ink);r(x+14,190,1,3,C.ink);
      if(i===1&&w.lunch)item(p,'bag',x+9,185,n);
    }
    runner(p,282,140,10,14,C.red,'#ffcf8866');
    if(w.wet||w.snow)item(p,'umbrella',110,203,n);
    if(q.lived.supper)item(p,'basket',275,151,n);
  });

  room('jing-landing',[
    ['bell',177,97,'chime','bell','A bell at the edge of the steps.','The last note comes from inside.'],
    ['pear',82,72,'falling','pear','A pear hangs over the sidewalk.','A leaf gets there first.','leaf'],
    ['bench',95,191,'turn',q=>q.lived.bench?'bookmark':'leaf','A little space in the lamplight.','The other end stays open.','ribbon'],
    ['notice',359,195,'page','card','A new corner on the notice board.','Somebody used violet ink.','pen'],
    ['room',319,100,'lamp','lamp','One light on in the reading room.','The shade is just a little crooked.']
  ],(f,q,n)=>{
    const p=f.p,h=q.lived;
    if(h.forest){
      item(p,'tree',159,115,n);
      item(p,'tree',169,115,n+2);
    }
    if(h.bell&&q.climate.wind===3)glint(p,177,88,n,1,C.butter);
    if(h.book===2)item(p,'book',337,102,n);
  });
  room('jing-flat',[
    ['arch',68,102,'turn','button','A soft click under the desk.','A little green light stays on.'],
    ['tv',214,99,'beat','disk','A little disc beside the set.','It has a tune on both sides.'],
    ['shelf',48,161,'page','book','One book sticks out.','A bus ticket marks a page.','ticket'],
    ['chair',287,192,'lean',q=>q.age>=28?'ribbon':'cushion','A stripe in the orange cushion.','It’s softer in the middle.',null,C.fire],
    ['print',289,87,'turn','photo','The print curls at one corner.','There’s a second mountain.','drawing']
  ],(f,q,n)=>{
    const p=f.p,h=q.lived;
    if(h.cat&&q.age<28)item(p,'paw',297,201,n,1,C.oat);
    if(h.forest)ribbon(p,112,19,n,q.age,q);
    if(h.book===0)item(p,'bag',38,108,n);
    if(q.age>=5&&q.climate.night){item(p,'tea',256,93,n);item(p,'cup',267,93,n,1,C.berry);}
    if(q.climate.wet)sill(p,47,65,q,n);
  });
  room('jing-club',[
    ['shelf',60,82,'print',q=>q.lived.book===2?'book':'bookmark','A paperback-sized gap.','A stub of paper inside.','book'],
    ['seminar',186,93,'shine','bell','A little bell by the question.','It’s quiet when you look at it.'],
    ['catalog',296,83,'turn','card','One card filed under a question.','The last line is empty.','paper'],
    ['mail',84,180,'page','envelope','A postcard on the end table.','The picture faces down.','card'],
    ['folder',270,180,'turn','card','A blue corner lifts.','There’s a photograph inside.','photo']
  ],(f,q,n)=>{
    const p=f.p,h=q.lived;
    if(h.book===2){
      item(p,'book',39,178,n);
      p.rect(35,171,8,1,C.red);p.rect(37,170,2,5,C.lapis);
      if(h.returned)item(p,'bookmark',50,181,n);
    }
    if(h.bell)item(p,'bell',111,90,n);
    if(h.forest)for(const x of [137,148])item(p,'twig',x,95,n);
    if(q.climate.wet)sill(p,279,59,q,n);
  });
  room('call-street',[
    ['lamp',48,107,'shine','leaf','The streetlight catches a leaf.','Its shadow touches the curb.'],
    ['visitors',330,103,'shelter','sparrow','A sparrow on the sign.','The little branch dips.','leaf'],
    ['sit',69,200,'falling',q=>q.lived.coffee?'cup':'leaf','A little breeze across the bench.','A paper ring lifts.','ribbon'],
    ['car',327,190,'glass','card','A card against the glass.','One corner curls in the light.']
  ],(f,q,n)=>{
    if(q.climate.wet)ring(f.p,214,144,4+n%3,C.mist);
    if(q.climate.night||q.lived.away)f.p.rect(83,69,9,8,C.butter);
    if(q.lived.answered)item(f.p,'cup',282,220,n,1,C.lapis);
  });
  room('call-hall',[
    ['coffee',53,90,'steam','cup','A paper cup in the little slot.','The lid fits more than one cup.'],
    ['shop',299,99,'glide','card','A postcard slides to the edge.','Somebody has marked a page.'],
    ['bench',82,208,'page',q=>q.lived.coffee?'cup':'pages','A quiet place between two seats.','Just enough room for a cup.'],
    ['book',318,201,'turn',q=>q.lived.book===1?'book':'bookmark','A postcard inside the paperback.','The next chapter starts here.','card']
  ],(f,q,n)=>{
    const p=f.p,h=q.lived;
    if(h.book===1){item(p,'book',306,200,n);item(p,'card',300,199,n);}
    if(h.book===2)frame(p,293,201,12,4,C.blue,C.metal);
    if(h.coffee){item(p,'cup',68,207,n,1,C.teal);p.rect(66,200,4,1,C.paper);}
    if(h.answered)p.rect(45,215,18,1,C.mist);
    if(h.away&&q.climate.night)p.rect(234,62,5,4,'#fff3aa42');
  });
})();
