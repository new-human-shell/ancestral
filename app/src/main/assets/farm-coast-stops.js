/* Ten exits on the memory of a road. The café, conversations and everyone
   met on the way are fiction. Nothing here reads a phone or uses a network. */
'use strict';
window.FarmCoastStops=(()=>{
  const {page,photo,visit,open,car,get,save,milestone,locations,mail,turnPage,index,stamp}=FarmCoast;
  const places={
    turnout:['Pacific turnout',['horizon','Across the water'],['blue','Call box'],['glass','The coin return'],['map','The road atlas']],
    grove:['Orange grove',['grove','Tree in the headlamps'],['fruit','Fruit stand'],['scale','The scales'],['slice','Samples']],
    station:['Coast line',['waiting','Waiting room'],['clock','Departures'],['tickets','Ticket office'],['case','One suitcase']],
    breakfast:['The Sun-Up Café',['flat','Up to the apartment'],['table','Two open books'],['pools','Down to the beach'],['grill','A two-sided menu']],
    flat:['Above the café',['light','Morning light'],['fern','A plant in a paper bag'],['shelf','Books by the sink'],['radio','The kitchen radio']],
    pools:['At low tide',['rocks','Under a ledge'],['shell','A spiral in the sand'],['kite','A red kite'],['bucket','Scratches in the paint']],
    library:['Library steps',['slot','The returns slot'],['shelves','The outdoor library'],['lamps','Reading room'],['lamp','The last page']],
    laundry:['Last wash',['dryer','Dryer no. 2'],['socks','Lost and found'],['washer','Washing machine'],['basket','An empty basket']],
    sky:['High ridge',['scope','The telescope'],['stars','The star chart'],['town','A thousand windows'],['lamp','A reading light']],
    porch:['Second floor',['step','Doormat'],['keys','The key hook'],['window','Kitchen window'],['kettle','Water for one']]
  };
  const people={
    mei:['Mei',27,'Female','mei',{hair:8,shirtColor:'#b84b57'}],
    joe:['Joe',62,'Male',2,{hat:4,shirtColor:'#547560'}],
    roy:['Roy',56,'Male',6,{hat:2,shirtColor:'#a23e3d'}],
    al:['Al',28,'Male',7,{hat:13,hatColor:'#304465',shirtColor:'#304465'}],
    vi:['Vi',39,'Female',6,{shirtColor:'#5d948b'}],
    ava:['Ava',33,'Female',5,{glasses:10,shirtColor:'#766195'}],
    ana:['Ana',34,'Female',9,{shirtColor:'#386e81'}],
    max:['Max',74,'Male',11,{hairColor:'#d4cbc8',shirtColor:'#64557d'}],
    jay:['Jason',30,'Male','jason',{hair:3,shirtColor:'#4d505e'}]
  };
  const cast={turnout:['joe'],grove:['roy'],station:['al'],breakfast:['mei','vi'],flat:['mei'],pools:['mei'],
    library:['ava'],laundry:['ana'],sky:['max'],porch:['jay']};
  const has=key=>Object.hasOwn(places,key);
  const stop=key=>locations.find(q=>q.id===key)||locations[3];
  const trip=()=>FarmCoast.readTrip();
  const week=()=>trip()?.week||0;
  const parkedHere=n=>trip()?.leg===n&&trip().mode==='parked'&&!get().practice;
  const locals=(key,local)=>cast[key].map(who=>({...local('coast-'+who,...people[who]),coast:key,who}));
  const picture=(id,extra={})=>photo('scene',stop(id).i,places[id][0],{week:week(),room:id,motion:true,...extra});
  const linger=()=>['walk','Walk around',closeModal];
  const browse=key=>['browse','Explore on foot',()=>visit(key)];
  function make(key){
    const [name,...objects]=places[key],w=348,h=248,lunch=key==='breakfast',annex=key==='flat'||key==='pools';
    const targets=[],blocks=[],seats=[];
    const exit={kind:'portal',id:'exit',label:annex?'The Sun-Up Café':'California',to:annex?'coast-breakfast':'california',
      dir:'down',x:w/2,y:h-18,arrival:{x:w/2,y:h-44},hitbox:{x:w/2-25,y:h-31,w:50,h:30}};
    targets.push(exit);
    objects.push([['flat','breakfast','laundry','porch'].includes(key)?'coat':'wheel','Back to the car']);
    const spots=[[56,108,72,52],[174,110,88,70],[292,108,74,53],[53,208,66,39],[290,209,66,43]];
    for(const [i,[id,label]] of objects.entries()){
      const [x,y,w,h]=spots[i],portal=lunch&&(id==='flat'||id==='pools');
      const hitbox={x:x-w/2,y:y-h,w,h};
      blocks.push({key:id,x:x-w/2,y:y-15,w,h:15});
      if(portal)targets.push({id,kind:'portal',label,to:'coast-'+id,dir:'up',x,y:y+6,arrival:{x,y:y+22},hitbox});
      else targets.push({id,kind:'look',label,coast:key,x,y:y+7,hitbox});
    }
    if(lunch||annex)seats.push({x:121,y:131,face:'right',fixed:true});
    else seats.push({x:110,y:150,path:[{x:78,y:144},{x:246,y:159}]});
    if(lunch)seats.push({x:281,y:151,path:[{x:221,y:151},{x:290,y:151}]});
    const floor=document.createElement('canvas');floor.width=w;floor.height=h;
    const update=FarmCoastScenes.floor(floor,key,week(),targets);
    function paint(d,p,clock,now){
      d.drawImage(floor,0,0);update(d,now/1000);
    }
    return {name,w,h,bounds:{x:9,y:90,w:w-18,h:h-98},blocks,targets,seats,spots:{},spawn:exit.arrival,paint};
  }

  // Two people practicing two languages over a cold breakfast. The guest
  // chooses an English line, Mei reads it back, then they try the other way.
  const words=[
    ['我到了。','Wǒ dào le.','I’m here.',
      'I slide the English book across the table. Mei opens hers to a place she’s been saving with a butter knife.\n\n“First line. What do I always say when I call you from the parking lot?”',
      ['I was late.','I’m here.','I can see you.'],1,
      '“到 is the getting there. You can be late or early. I’m telling you how the story ends.”',
      '“I’ve arrived,” I try.\n\n“That sounds like you’ve just stepped out of a carriage.”\n\n“I have.” I show her the key.',
      '“I’m here,” I say. And she says it back in English. We sit for a while with the books wide open between us, occupying the same two square feet.'],
    ['一起','Yìqǐ','Together',
      '“We have a small problem.” Mei points to her book. “These two got to the station separately. In your book they got on the train…”\n\nShe taps two characters in the margin.',
      ['At noon','Together','Without tickets'],1,
      '“The important thing is there’s a way for two people to do it as one. Here, hold the other handle.”',
      'She takes the plant out of the bag. It has three leaves and the most complicated directions I’ve ever seen.\n\n“Together?” I ask.\n\n“On alternate weekends.”',
      'We make a diagram of an apartment on the back of the menu, including a little green circle exactly where the sun comes in. She has drawn the sun rising in the west. I leave it.'],
    ['我在听。','Wǒ zài tīng.','I’m listening.',
      'She turns the book sideways so we can both see it. “When I finish a long English sentence you often say ‘I see.’ I always want to ask what it looks like.”\n\nShe’s put a pencil mark beside a sentence I can try instead.',
      ['I’m listening.','I understand.','I know.'],0,
      '“听 is something you do with your ears. You can do it for hours and still be wonderfully confused.”',
      '“We could do Thursday again,” I say.\n\n“There was a bird in the grocery store.”\n\nThe bird, apparently, was rather a long way into the story. I ask if I can have the part before it.',
      'We cover both halves of the sack in drawings. There’s a sparrow over the pears. At one end Mei has drawn herself holding a door open. At the other end there are two of us.'],
    ['回家','Huí jiā','Go home',
      'The waiter has brought the check and then, as if reconsidering, a slice of pie.\n\n“家 is an easy word,” says Mei. “Unless you want to get very specific about where it is.” She passes me the pencil.',
      ['My house','Come in','Go home'],2,
      '“回 means to return. There’s a little trip hiding in there.”',
      'I ask if she can say it when we get in the car at my place, and I can say it when we get in at hers.\n\n“Of course.” She looks pleased. “Terrible directions, though.”',
      'She writes both addresses on the napkin, folds them up inside the little shirt and puts it in my pocket. The key is the only part I can feel through my coat.']
  ];
  const answers=[
    ['“Welcome.”','“Come in.”','“Me too.”'],
    ['“We’ll share it.”','“Let’s take turns.”','“I’ll take the first week.”'],
    ['“Tell me what happened.”','“What did you see?”','“I can stay.”'],
    ['“Which way?”','“Here we are.”','“Can I have a map?”']
  ];
  const replies=[
    ['“Thank you,” she says, and makes a very small bow across the table.','“I will.” She takes her coat off. “How long have you lived in this restaurant?”','“I was hoping so.” She puts her hand down beside mine.'],
    ['“I was hoping you’d also share the pie.”','“I have a calendar.” Out of her bag comes a calendar.','“I was afraid of that.” She underlines DO NOTHING.'],
    ['She starts at the beginning. It takes us all the way through the second pot of coffee.','She takes my pencil to show me. First the produce section, then a very small beak.','She looks out the window. “It’s a long story.” I order lunch.'],
    ['“Depends,” she says. “Which of us is asking?”','“Exactly.” She sets the salt and pepper shakers side by side.','“Do you mind if it has two dots that say YOU ARE HERE?”']
  ];
  function breakfast(retry=false){
    if(!parkedHere(3))return picnic('breakfast');
    const n=week(),[ch,py,,intro,options,answer,hint]=words[n];
    if(trip().word)return margin(n);
    page('Breakfast with Mei',retry?hint:intro,[
      ...options.map((v,i)=>['choose-'+i,v,()=>i===answer?reply(n):breakfast(true)]),browse('breakfast'),car()
    ],photo('books',n,'Two books, an open napkin and two plates of toast.'),ch+'   ·   '+py);
  }
  function reply(n){
    page(words[n][2],words[n][7],answers[n].map((line,i)=>['reply-'+i,line,()=>{
      if(!parkedHere(3)||week()!==n)return open();
      const s=get(),q=s.trips[n];
      q.word=words[n][0];q.choices.push(i);q.place='booth';save(s);
      stamp('breakfast');
      milestone('book-'+n,'Breakfast with Mei. '+words[n][0]+'  '+words[n][2]);
      margin(n);
    }]),photo('books',n,'A pencil between two copies of one story.'),'My turn. What do I write in her book?');
  }
  function margin(n,archive=false){
    const q=get().trips[n],a=q.choices[0],extra=q.day.map(k=>day[k][n]).join('\n');
    page('Two open books',replies[n][a]+'\n\n'+words[n][8]+(archive&&extra?'\n\n'+extra:''),archive?
      [['index','Glove box',()=>index(n)],car()]:
      [['booth','Stay over coffee',()=>visit('breakfast')],['flat','Up to her place',()=>visit('flat')],
       ['pools','Walk to the beach',()=>visit('pools')],['go','Drive home · 4:10 PM',turnPage,true]],
      photo('books',n,'Two books with a pencil between them.',{word:true}),q.word+'  '+words[n][1]+'  ·  '+words[n][2]+'\n'+answers[n][a]);
  }
  const day={
    flat:[
      'She shows me which light switch turns off the fridge. I ask why a switch would do that. “You’re the first person who ever asked why. Everybody else asks which.”',
      'I stand in the square of sun by the window to see if I’d like it. For ten minutes neither of us says anything. Apparently I like it.',
      'We sit on the floor, next to a pile of books. I find out a few things about Thursday that didn’t fit on the bag.',
      'She sends me out to test the new key. When I open the door again she has changed into a large hat and greets me like a stranger.'
    ],
    pools:[
      'There’s a tiny animal living in a house the color of a thumbnail. I watch it until the water goes cold around my feet. I’d forgotten a whole hour could go by when the car wasn’t moving.',
      'Mei has an excellent plan for sharing one dry towel. Halfway through it we’re both wet again.',
      'A wave comes in at an angle neither of us expected. For a minute or two we’re laughing so hard I have to hold on to her to get my shoes off.',
      'We write two addresses in the sand and put a pebble at each end. It’s very easy from up here to see the shortest route.'
    ]
  };
  function picnic(key){
    const q=trip(),spot=key==='breakfast'?'booth':key;
    if(!parkedHere(3)){
      return page(places[key][0],'There’s a bookmark exactly where we stopped. I could almost tell you what we were talking about.',
        [q?.word&&['index','In the margin',()=>margin(q.week,true)],linger(),car()],picture(key));
    }
    if(!q.word){
      return page('The breakfast table','Mei has brought along two copies of the same story. Before we do anything else she wants to compare a few lines.',
        [['meet','Open the books',()=>breakfast(),true],linger(),car()],picture(key));
    }
    if(key==='breakfast')return margin(q.week);
    const s=get();q.place=spot;
    if(!q.day.includes(key))q.day.push(key);
    save(s);
    const other=key==='flat'?'pools':'flat';
    page(key==='flat'?'A short flight of stairs':'A minus tide',day[key][q.week],[
      linger(),['other',other==='flat'?'Up to the apartment':'Over to the tide pools',()=>visit(other)],
      ['table','Our books',()=>margin(q.week)],['go','Drive home · 4:10 PM',turnPage,true]
    ],picture(key),'It’s a little after three. We can stay as long as we like.');
  }

  // Any exit can make up the mail missed in that hour. Taking the exits in
  // different weeks works too. One full set of postmarks reveals the tape.
  const favors={
    turnout:['A familiar number','Joe listens to the tones die away. “It’s funny,” he says. “If somebody’s name is a tune you only have to hear it once.” He fishes a stack of dry envelopes out of his coat.'],
    grove:['Exactly enough','Roy gives me a bag for each hand. I ask what they weigh. “Together? Half a marriage.” He puts an extra orange in my pocket.'],
    station:['Sunday timetable','Al folds the tickets into little tents. “For those of us who are meeting somebody,” he says. Under each tent is a letter.'],
    library:['Return to sender','Ava finds an envelope used as a bookmark in each book. “I like to think they’re introductions. You’ll read something you wouldn’t ordinarily read if you like the person who left it there.”'],
    laundry:['In pairs','Ana gets a letter out of the toe of the last sock. I tell her she’s just solved a mystery. “One,” she agrees, looking at the rest of the basket.'],
    sky:['The Great Teapot','“There,” says Max. “Can you see it?” For the first time all evening I can. “Now if you come back tomorrow it’ll be further along in its pour.”'],
    porch:['The middle hook','The ring swings for a moment. Somebody has slipped the day’s mail under the door, so neatly fanned out that it looks like I’m being asked to pick a card.']
  };
  function complete(key){
    const [title,line]=favors[key],n=stop(key).i,first=stamp(key),q=trip();
    const saved=q?.stamps.includes(n);
    page(title,line,[saved&&['post','Open the envelope',()=>mail(q.week,n)],
      tapeReady()&&['tape','A cassette in the glove box',tape],linger(),car()],picture(key),
      first?'A new postmark. All five parts of the letter are here.':saved?'Stamped · '+places[key][0]:'The envelopes belong to hour '+(n+1)+'. Come again after the drive.');
  }
  function phone(digits='',bad=false){
    const abc=['ABC','DEF','GHI','JKL','MNO','PQRS','TUV','WXYZ'],gone=week()===3;
    function dial(d){
      const str=digits+d;
      if(str.length<3)return phone(str);
      if(str!=='634')return phone('',true);
      complete('turnout');
    }
    page(gone?'Four bolts in a wall':'The blue phone',bad?'The three beeps make a very convincing wrong number. Find M, then E, then I.':
      gone?'My fingers know how to spell her name on a keypad. Long after the phone goes, there’s still a pattern in the air.':
      'Joe says he can spell the names of all his children on the number keys. Try spelling MEI. Press once for each letter.',
      [...abc.map((letters,i)=>['dial-'+(i+2),(i+2)+'   '+letters,()=>dial(i+2)]),
      digits&&['erase','Start again',()=>phone()],linger(),car()],
      photo('dial',week(),'Blue telephone under a roof.',{digits}),'M     E     I     ·     '+digits.padEnd(3,'_').split('').join('   '));
  }
  function fruit(load=[],miss=false){
    const weights=[2,3,5,7],goal=[10,13,17,12][week()],sum=load.reduce((s,v)=>s+v,0);
    const ready=sum===goal&&load.length===3;
    const pick=i=>{
      const next=[...load,weights[i]];
      if(next.length===3&&next.reduce((s,v)=>s+v,0)!==goal)return fruit(next,true);
      fruit(next);
    };
    page('Roy’s oranges',miss?(sum>goal?'The pan hits the counter.':'The pan is still up in the air.')+' Roy points out that I can use two oranges the same size.':
      ready?'The needle is standing straight up. The last orange wobbles to a stop against the other two.':
      'A school field trip has run Roy out of small bags. He needs exactly three oranges in each one. Match the weight on the left.',
      [ready&&['wrap','Tie the bag',()=>complete('grove'),true],
      ...(load.length<3?weights.map(v=>['fruit-'+v,v+' oz',()=>pick(weights.indexOf(v))]):[]),
      load.length&&['undo','Take one out',()=>fruit(load.slice(0,-1))],
      load.length&&['empty','Clear the pan',()=>fruit()],linger(),car()],
      photo('fruit',week(),'Scales and a stack of oranges.',{load,sum,goal}),
      'Wanted '+goal+' oz   ·   '+(load.join(' + ')||'Empty')+'   ·   '+sum+' oz');
  }
  function trains(used=[],bad=false){
    const rows=[
      ['6:56','7:45','7:13','6:41'],['6:38','7:09','6:30','7:11'],
      ['7:05','6:57','7:02','7:09'],['7:52','7:18','7:59','7:06']
    ][week()],order=[0,1,2,3].sort((a,b)=>rows[a].localeCompare(rows[b]));
    const punch=i=>{
      if(order[used.length]!==i)return trains(used,true);
      if(used.length===3)return complete('station');
      trains([...used,i]);
    };
    page('Which platform?',bad?'That train won’t be in for a little while. Check the earlier times first. Your punched tickets are still good.':
      'All the passengers are in the café across the street. Al needs help calling the trains in order, earliest first.',
      [...rows.map((time,i)=>!used.includes(i)&&['rail-'+i,'Track '+(i+1)+' · '+time,()=>punch(i)]),linger(),car()],
      photo('train',week(),'Little punched tickets on a ledge by the track.',{used,rows}),
      used.length?'Called   ·   '+used.map(i=>rows[i]).join('   →   '):'Four morning trains before breakfast');
  }
  function shelf(order=[],bad=false){
    const titles=[
      ['Salt Water','Slow Train','Sea Glass','Side Street'],
      ['Orange Grove','Open Road','On a Windy Day','Out of Print'],
      ['Laundry Day','Lanterns','Landmarks','Last Wash'],
      ['How to Turn','How to Tie','How to Try','How to Talk']
    ][week()];
    const sorted=[...titles].sort(),at=order.length;
    function pick(i){
      if(titles[i]!==sorted[at])return shelf(order,true);
      if(at===3)return complete('library');
      shelf([...order,i]);
    }
    page('The honor system',bad?'Ava runs a fingernail along the identical letters, then stops. “The first place they disagree decides it.”':
      'Ava keeps a shelf out here for people who work late. Help her put the books in alphabetical order, left to right.',
      [...titles.map((v,i)=>!order.includes(i)&&['book-'+i,v,()=>pick(i)]),linger(),car()],
      photo('shelf',week(),'Four books in different jackets.',{order}),
      order.length?order.map(i=>titles[i]).join('   ·   '):'You can borrow one until Sunday.');
  }
  function socks(found=[],facing=[],turns=0){
    const deck=[[1,0,2,2,1,0],[0,1,0,2,2,1],[1,2,0,1,2,0],[2,0,0,1,2,1]][week()];
    const colors=['Red stripe','Blue heel','Green spots'];
    const done=found.length===6,miss=facing.length===2;
    function pick(i){
      if(found.includes(i)||(!miss&&facing.includes(i)))return;
      if(!facing.length||miss)return socks(found,[i],turns);
      if(deck[i]===deck[facing[0]])return socks([...found,facing[0],i],[],turns+1);
      socks(found,[facing[0],i],turns+1);
    }
    page('Lost and found',done?'Somewhere in town, three people can now go outside.':
      miss?'Those belong to different people. Pick a number to start another pair.':
      'Six socks have turned up in separate dryers. Check the pattern on each cuff. Two alike make a pair.',
      [done&&['pair','Fold the pairs',()=>complete('laundry'),true],
      ...(!done?deck.map((v,i)=>!found.includes(i)&&['sock-'+i,(i+1)+' · '+(facing.includes(i)?colors[v]:'Look inside'),()=>pick(i)]):[]),
      linger(),car()],
      photo('socks',week(),'Six socks on a folding table.',{deck,found,facing}),
      (miss?facing.map(i=>colors[deck[i]]).join(' + ')+'   ·   ':'')+found.length/2+' / 3 pairs   ·   '+turns+' tries');
  }
  // Euler trail. The two odd-degree stars are the only valid endpoints.
  const edges=[[0,1],[0,2],[2,3],[3,4],[1,4],[1,2],[2,4],[4,5],[5,1],[3,1]];
  const coords=[[25,37],[73,25],[66,58],[91,74],[118,50],[145,23]];
  function stars(path=[],hint=false){
    const tail=path.at(-1),joined=[];
    for(let i=1;i<path.length;i++)joined.push(edges.findIndex(e=>e.includes(path[i])&&e.includes(path[i-1])));
    function ok(n){
      if(!path.length)return true;
      return n!==tail&&edges.some((e,i)=>e.includes(n)&&e.includes(tail)&&!joined.includes(i));
    }
    const candidates=coords.map((v,i)=>i).filter(ok),done=joined.length===edges.length;
    const outline=done?'A teapot, tipping to pour. If I squint I can even see the handle.':
      hint?'Start at 2 or 4. Those stars have an odd number of paths. A good first pour begins 2 → 1 → 3 → 4.':
      !candidates.length?'That star has no clear lines left. Undo a step or try a different starting point.':
      'Join the stars along every blue line without using any line twice. You can pass through a star more than once.';
    page('Max’s constellation',outline,[
      done&&['pour','Tip the pot',()=>complete('sky'),true],
      ...candidates.map(i=>['star-'+i,'✦ '+(i+1),()=>stars([...path,i])]),
      path.length&&['undo','Back one star',()=>stars(path.slice(0,-1))],
      path.length&&['clear','Start over',()=>stars()],
      !done&&['hint','Ask Max',()=>stars(path,true)],linger(),car()],
      photo('stars',week(),'A star chart. Blue lines are waiting for a pencil.',{path,coords,joined,edges}),
      joined.length+' / '+edges.length+' lines   ·   '+(path.length?path.map(i=>i+1).join(' → '):'Start on any star'));
  }
  function keys(pins=[0,0,0]){
    const shape=[[2,1,2],[1,2,0],[2,0,1],[1,2,2]][week()],done=shape.every((h,i)=>pins[i]===h);
    page('An old lock',done?'Click. A little spring that’s had a long day can finally go home.':
      'The lock has been sticking. Lift the three pins into the outline left by the key. Each pin goes back down after two clicks.',
      [done&&['unlock','Open it',()=>complete('porch'),true],
       ...pins.map((v,i)=>['pin-'+i,['Left','Middle','Right'][i]+' · '+v,()=>keys(pins.map((p,j)=>i===j?(p+1)%3:p))]),linger(),car()],
      photo('pins',week(),'Three brass pins in the lock.',{pins,shape}),'Line up the brass   ·   '+shape.join('   /   '));
  }
  const tasks={turnout:phone,grove:fruit,station:trains,breakfast:breakfast,flat:()=>picnic('flat'),pools:()=>picnic('pools'),
    library:shelf,laundry:socks,sky:stars,porch:keys};
  const jobs=['Spell a name','Weigh the oranges','Call the trains','Open the books','Sort the shelf','Pair the socks','Join the stars','Lift the pins'];

  function meet(person){
    const key=person.coast,n=stop(key).i;
    const speech={
      joe:'“Think of a name. People used to have to learn a row of numbers before they could call anybody. I knew a whole lot of people named DAD.”',
      roy:'“When my daughter was little she thought the sun came up because I opened the stall. For the first three days of my vacation she was so worried.”',
      al:'“There’s folks can tell you what time the train comes. I can tell you which direction everybody will be looking when it gets here.”',
      vi:'“You’re the only people I’ve ever met who can get through three pots of coffee and two pages of a book.” She puts down the fourth pot. “You’re doing fine.”',
      ava:'“If I see a person sitting on the steps after we close, I put a few books out here. I was very often that person.”',
      ana:'“I used to stay in on a Friday because of the laundry. Now I go out on a Friday on account of the laundry.” She squints at the clock. “You’re a little early.”',
      max:'“I used to show people the bears and the hunter. Half of them couldn’t see the bears and nobody liked the hunter. Now I show them a perfectly ordinary thing they all have in their kitchens.”',
      jay:'“There’s something I’m getting very good at. I can get everything I need for a weekend into one coat pocket.” He looks down at the two grocery bags in his hands. “These are things I wanted.”'
    };
    if(person.who==='mei')return picnic(key);
    page(person.name,speech[person.who],[['task',jobs[n],()=>tasks[key](),true],linger(),car()],picture(key));
  }
  const labels={
    horizon:'Down below, the whole ocean is coming in quietly. It has found the one place on a very wide coast where the moon won’t fit under the bridge.',
    glass:'One quarter. I put it back. For a second I’m the person who always used to leave me a quarter.',
    map:'Somebody has marked the pullouts with tiny stars. I keep finding another star under my thumb.',
    grove:'The oranges farthest from the lamps are gray. I move a few feet and watch one of them become an orange.',
    scale:'There’s a little card from the county under the scale. Exactly how many people does it take to agree this is one pound of oranges?',
    slice:'The samples are arranged by size. The smallest orange is by far the sweetest. I go back to tell Roy. He says he knows.',
    waiting:'A large dog is so deeply asleep under a bench that apparently it has been necessary to detour around him with the floor waxer.',
    tickets:'The ticket to anywhere is the same size as the ticket home. A snap of the wrist and a little round piece of anywhere falls into the tray.',
    case:'Somebody has tied a child’s mitten to the handle. Every time a train goes by the mitten waves.',
    grill:'On the breakfast side everything comes with toast. On the lunch side exactly the same things come between two slices of it.',
    light:'The light on the sink makes a little bright square on the ceiling. When you turn the tap on the square dissolves into a hundred little fish.',
    shelf:'There’s a mark on the spines of all the books at the same height. I ask if there was a flood. “An enthusiastic dishwasher,” Mei says. “You.”',
    radio:'The kitchen radio only works if somebody stands by the fridge. We make a plan to exchange places after every song.',
    rocks:'A little crab has a good hiding place under the ledge. I have a good hiding place above it. We wait to see who gets bored first.',
    kite:'Somebody at the top of the cliff is flying a kite. From here it looks very much as if the kite is flying somebody.',
    bucket:'Drawn on the bottom, in the places where the paint has come off, there’s a map of somewhere. I copy down the shape of the coast.',
    slot:'I hold the flap open with my thumb. All the people who came after hours have left a little tower of books on the other side.',
    lamps:'The library lights are going off one by one. The ones over the tables stay on longest.',
    lamp:'I hold the book under the bulb. If I move a little, moths go walking along the edge of the pages, keeping my place.',
    dryer:'The same sleeve goes past the window every three seconds. Now that I’ve begun to recognize it I can’t bring myself to leave.',
    washer:'Somebody has used a tiny dab of white paint to change DELICATES to DELICATE. It’s suddenly so easy to choose the right setting.',
    basket:'There’s a charge for everything in this room except the chair and the basket. I decide to take advantage of both.',
    scope:'The telescope is aimed at a farmhouse below. Through the lens I see a lamp in a kitchen window. I could knock if I knew which way to walk.',
    town:'Max can name all the streets. First he has to remember what the bakery used to be called.',
    step:'I had intended to come in quietly. There’s a squeak in the middle of the mat that the whole building must have heard.',
    window:'I could have sworn I turned that light off. Looking up at the yellow square, I’m happy to be wrong.',
    kettle:'I fill the kettle to the second line without thinking. There’ll be a little extra hot water. I put the other cup on the table.'
  };
  function use(id,key){
    if(id==='wheel'||id==='coat')return open();
    if(id===places[key][2][0])return tasks[key]();
    const caption=places[key].slice(1).find(q=>q[0]===id)?.[1]||places[key][0];
    const n=stop(key).i,task=key==='flat'?'Sit by the window':key==='pools'?'Walk with Mei':jobs[n];
    page(caption,labels[id],[['task',task,()=>tasks[key](),true],linger(),car()],picture(key));
  }

  // Eight postmarks complete a map on the paper inlay of a tape case. The
  // three songs also work with audio disabled, as a strip of moving images.
  const postmarks=()=>new Set(get().trips.flatMap(q=>q.stamps));
  const tapeReady=()=>postmarks().size===8;
  const tapeTracks=[
    ['Side A · Coast','west','A car door closes. A voice asks if the little wheel is turning. A second voice says it will when you take your finger off it.\n\nThen the sea comes up over everything.'],
    ['Side B · Coffee','orange','The clink of a knife against the side of a coffee cup. The same little note, again and again. A woman humming, then a man humming with her, very nearly in tune.'],
    ['After the last song','lamps','A telephone rings, and rings. Then a click.\n\n“I made it.”\n\n“I know.”\n\nFor a long time there is only the sound of somebody trying to find the button in the dark.']
  ];
  function tape(side=0){
    const [title,song,words]=tapeTracks[side],s=get();
    s.played=(s.played||0)|(1<<side);save(s);
    if(s.played===7)milestone('tape','The sound at the end of a tape from the glove box.');
    page(title,words,[
      ...tapeTracks.map(([label],i)=>i!==side&&['play-'+i,label,()=>tape(i)]),
      FarmYears.future()&&['later','Listen with Luna',later],['box','Glove box',()=>index(trip().week)],car()
    ],photo('tape',side,'Cassette with two turning spools.',{motion:true}),
      'Eight postmarks. The ink has gone through the map onto the paper sleeve of an old cassette.',song);
  }
  function later(answer=-1){
    const s=get(),q=trip();
    const home=s.trips.map(t=>t.word).filter(Boolean).join('   ');
    const notes=[
      'Luna calls from the parking lot. “I’m here.”\n\n“I know,” her mother says. “I can see your car.” She waves from the kitchen window. For the first time Luna thinks of looking for somebody waving back from the other side of the old map.',
      '“Did you really drive that far every time you wanted to talk?”\n\n“We talked on the phone.”\n\n“Then what was the driving for?”\n\n“To sit there and read.”',
      '“I have an hour before I need to go. Do you have a book?”\n\nMei comes down carrying two. She opens the passenger door, takes a few things off the seat without asking and makes herself at home.'
    ];
    if(answer>=0){
      s.message=answer;save(s);
      milestone('later','Luna and the two addresses on one napkin.');
    }
    const clue=q.day.includes('pools')?'There’s still a little sand in the fold.':q.day.includes('flat')?'Someone has made a careful drawing of a kitchen.':'The printed part of the check has faded away.';
    page('In the passenger seat',answer<0?clue+' The pencil is still quite clear. Luna has known all these words since she was little. She picks up her phone.':notes[answer],
      [...['“I’m here.”','“Why so far?”','“Come sit with me.”'].map((v,i)=>i!==answer&&['call-'+i,v,()=>later(i)]),
      tapeReady()&&['tape','Play the old cassette',tape],car()],
      photo('later',q.week,'An old map and a ring of keys in the glove box.',{motion:true}),home,'orange');
  }
  return {has,locals,make,meet,use,illustrate:(canvas,pic,t)=>FarmCoastScenes.illustrate(canvas,pic,t),
    breakfast,margin,later,tapeReady,tape,postmarks};
})();
