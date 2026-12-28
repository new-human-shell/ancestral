/* Three longer journeys, each with two possible futures for a thing.
   The mail below advances with the work on the street or a turn of the page. */
'use strict';
window.FarmSwapCrossings=(()=>{
  const stories={
    wash:{
      item:'sock',to:'briar-kitchen',place:'The kitchen darkroom',region:'Briarwood',name:'Grandma',
      title:'One good heel',action:'Wipe the negative',
      start:'The wash house has put up a sign. “Unclaimed after thirty days.” All that’s hanging from it is a single pink sock.',
      ask:'Debbie says, “I want to open a shop in here on Tuesdays. People can bring one thing they’ve been meaning to mend. I’ve got the chairs. I’ve got the tea. I’ve got nothing whatsoever to teach them.”',
      lead:'Ada finds a photograph in the sewing box. On the back, in a grown-up’s hand, “For the lady at the wash house. Count them again.”',
      dispatch:[
        'From Debbie. I tried putting up another sign, Bring a friend, but it looked as though the friend was the thing that needed mending.',
        'From Ada. I asked if I could teach the first class. She gave me the key. I was going to do one Tuesday but she says I have to give the key BACK if I give up the class.',
        'From Debbie. There’s a bit of braid on every chair. You can tell who sits next to whom by looking at the two halves of a knot.'
      ],
      arrive:'Grandma puts a black rectangle on a towel. In one corner of it you can just make out the edge of a white stripe.',
      talk:'“I wanted a picture for the washing instructions. I was going to have all four on the line and the dog in front of it looking innocent.” Archie has been very quiet under the table.',
      reward:'The missing half of the sock is in the photograph after all. On the back of the glass there’s a row of little loops drawn very carefully in chalk.',
      decide:'“The best part of a sock is often the last bit left.” She puts a camera and a box of wooden rings on the table. Which would go well with that good heel?',
      ways:[
        ['A loop for the camera','strap','Debbie and Ada teach each other the knot on the negative. On the first Tuesday, everyone goes outside to have their picture taken.'],
        ['A soft sleeve for a hoop','hoop','Nobody brings a sock. Four people bring a pair of trousers and one comes with a rabbit whose ear won’t stay on. Ada calls for a second hoop.']
      ],
      years:{
        strap:[
          'The cuff makes a soft place between the hard strap and a little wrist. Most of the first roll is shoes.',
          'Mei sews another two inches into the loop. The pictures have got high enough to include the bottoms of everyone’s chins.',
          'Ada finds a contact sheet tacked up by the iron. Every person who comes to the class is looking at the person taking their picture.',
          'The camera has changed twice. The little pink loop comes off one and goes onto the next.',
          'I slip my wrist through the camera loop. Under the lining there are three stitches in thread the exact color of my first coat. A new roll starts on the kitchen floor.'
        ],
        hoop:[
          'The old heel keeps the ring from bruising the cloth. Lulu has made one extraordinary knot.',
          'A new button sits very nearly over the old hole. It has a rabbit on it.',
          'A little girl at the wash house works out how to stretch the cuff over a bigger hoop. Ada makes her demonstrate it twice.',
          'There is a box at the back for things you can’t finish in one Tuesday. The pink band goes around it every time it closes.',
          'I throw my coat over the chair and reach for the hoop. There are so many darns on the pink sleeve that the original wool only shows when you stretch it. The new girl wants to know where we buy them.'
        ]
      }
    },
    lunch:{
      item:'cup',to:'campus-tide',place:'The long walk at low tide',region:'Santa Barbara',name:'Mika',
      title:'How much of the sea?',action:'Follow the waterline',
      start:'Hayley has been drawing the sea on the backs of breakfast orders. She’s kept the first one. A blue line, a dot, and a second blue line just underneath.',
      ask:'“The cook wants to know if it’s a new way to do the eggs. I’ve been trying to tell her what the water used to do to the bottom of the stairs.”',
      lead:'There’s an envelope under a mug on the counter. Inside is a little watercolor of four pools on a ledge. “From Mika. She’s found a way of bringing me the whole ocean.”',
      dispatch:[
        'From Mika. I have one minute before the seminar. I’m putting the green in while I remember which green it is.',
        'From Hayley. I’ve put a pencil and a menu on the outside table. I want to see how many people know where the water will be after lunch.',
        'From Mika. The dish person got it exactly right three days running. I’ve asked her to come along on the next walk.'
      ],
      arrive:'A row of four bowls on the rocks, just like the ones at the meeting. The chipped rim of the little kitchen mug touches the line of weed under the first ledge.',
      talk:'Mika sits on a flat rock and takes her shoes off. “I’ve measured this so many times I forgot to put the colors in.”',
      reward:'Turn the mug upside down and the three marks look like steps descending into the water. A rolled-up breakfast check fits in it exactly.',
      decide:'The check has a question on the back. “Will you be getting this out again at breakfast, or when we go down to the shore?”',
      ways:[
        ['At the counter','scoop','Hayley puts a handful of oats in the mug. “One pool for a child. Two for someone who’s walked all the way from the water.”'],
        ['Take it to the ledge','gauge','Mika makes a little loop of string for it. The next person on the walk can hold it up against the rock and find the places she drew.']
      ],
      years:{
        scoop:[
          'There are three little blue marks inside the cup. The first makes a person-sized helping for a very small person.',
          'Luna has decided she’s the middle line now. She gets to measure it herself.',
          'The marks have names now. The little shell is a surprisingly popular breakfast order.',
          'Hayley asks for a picture of the cup. She’s printing a breakfast menu and she wants that little chip in exactly the right place.',
          'The oats get as far as the green line. I add just enough to cover it. For some reason my hand still knows what level two people can eat.'
        ],
        gauge:[
          'A small hand takes hold of the loop. The mug is immediately full of sand.',
          'Lulu puts a shell into the empty cup. Even with her hand over it you can hear the shell rolling around.',
          'The cup has been to the beach in three different backpacks. Someone has tied a long blue ribbon to the handle so it will never get left behind.',
          'A folded chart held down with a mug. A blue line and a second one just underneath it, dated in the margin.',
          'I take the mug down to the water. The green has worn off the handle. Someone has drawn it again under the rim where a thumb can’t reach.'
        ]
      }
    },
    night:{
      item:'truck',to:'campus-rink',place:'After hours · air table',region:'Edmonton',name:'Lee',
      title:'Between one bell and the next',action:'Send the little truck',
      start:'One light on, two chairs on their sides and half the carpet rolled back. Inez is marking distances on the floor in little bits of tape.',
      ask:'“They keep telling me exercise will make me feel better after work. I’ve been looking for something you can play with two people who aren’t awake at the same time.”',
      lead:'A letter has come from Edmonton. Lee has drawn a long rectangle on a sheet of squared paper. There’s a red mark at one end. “Take your shot. Leave it where it stops.”',
      dispatch:[
        'From Lee. I’m keeping my end of the table clear. That’s a much bigger commitment than you probably understand.',
        'From Inez. Found a sheet of cardboard big enough to play on. I get a letter from the other end of the world each time I make a shot.',
        'From Lee. We thought the trick would be getting the puck across the table. It was finding an excuse to keep writing after it got there.'
      ],
      arrive:'Lee has made a flat paper twin of the red truck and put it on a smooth disk. When the air comes on you can move it with a breath.',
      talk:'“We each play the same shot. I write down the place I think it’ll stop, she sends me the place it actually did. We’re dreadful at it.”',
      reward:'A little brass bell rings at the far end of the table. The truck comes back with an envelope in the bed. Inez has drawn another rectangle on the back.',
      decide:'The original truck still has one flat place on a wheel. What should they do with it when the game ends?',
      ways:[
        ['Keep delivering letters','post','A little blue tray goes in the truck. The first delivery is an empty envelope. Inez says the driver was practicing.'],
        ['Put the bell on the truck','bell','Lee fits the bell over the flat place. One ring for every turn, a real revolution counter that sounds like an ice cream cart.']
      ],
      years:{
        post:[
          'The first delivery is a drawing of a circle with feet. It makes it all the way to the other side of the breakfast table.',
          'The driver has a hat now. A thin red elastic keeps him in the seat on the corners.',
          'An invitation in tiny writing. The truck waits beside the milk until the person reading it has written an answer.',
          'There are three little bags of mail in the back. One is labeled “No need to answer.” It’s the one that fills up first.',
          'The red truck rattles past the salt. The blue tray has exactly the right dimensions for a folded napkin. I write on it, slide it back into the tray and give the truck a push.'
        ],
        bell:[
          'Each time the wheel comes around, Lulu says “Ding.” The bell waits until she’s got to the end of the word.',
          'There are three rings from the sink to the door and a little ring if you go over the corner of the mat.',
          'A chart of distances in bells appears on the fridge. The longest one is the hall with the door open.',
          'Someone’s taken the cab off to paint it. Underneath, in very small letters, “Please do not fix this wheel.”',
          'The red paint is new. So is the front axle. But one ring in every four still sounds a little flat. That’s how I know which truck it is.'
        ]
      }
    }
  };
  const ages=[3,5,8,15,28],keys=Object.keys(stories);
  const places=Object.fromEntries(keys.map(from=>{
    const x=stories[from],id='away-'+from;
    return [id,{id,from,name:x.name,area:x.to,where:x.place,town:x.region,need:[x.item],give:[],side:true}];
  }));
  return {ages,keys,stories,places};
})();

window.FarmSwapCross=H=>{
  const {A,B,Q,q,age,write,access,audio,note,page,panel,route,paint,here}=H;
  const {open,fine,text}=FarmPage;
  const {ages,keys,stories,places}=FarmSwapCrossings;
  const jobs=FarmSwapJourneys(H);
  const {w,h,wave}=A;
  const {ink,deep,blue,cloud,aqua,mint,teal,pine,green,leaf,light,gold,white,cream,sand,peach,tomato,red,rose,
    wine,lilac,purple,bark,oak,wood}=A.paint;
  const pages=()=>q().log?.length||0;
  const kept=k=>q().mended?.[k];
  const thread=k=>q().postmarks?.[k];
  const midway=()=>keys.filter(kept).length;
  const side=id=>'away-'+id;
  const stage=k=>Math.min(2,Math.max(0,thread(k)?.turn||0,pages()-(thread(k)?.at??pages())));
  function post(k,turn=0){return write({postmarks:{...q().postmarks,[k]:{at:thread(k)?.at??pages(),turn}}});}
  function option(k){
    if(!access())return;
    if(k){
      if(!Q.done(k)||!stories[k])return;
      return [kept(k)?'What became of it?':'An envelope for '+B.names[k],()=>kept(k)?memory(k):invite(k),'cross',stories[k].title];
    }
    if(!keys.some(Q.done))return;
    return ['Things worth mending',menu,'roads',midway()+' of 3 · Briarwood, Santa Barbara and Edmonton'];
  }
  function menu(){
    if(!access())return;
    panel('Things worth mending',[
      'There are three extra envelopes under the tablecloth. Somebody has already taken one of them halfway to the coast.',
      'The mail moves with each trade. You can also turn the page to read ahead.'
    ],[
      ...keys.map(k=>Q.done(k)?[stories[k].title,()=>kept(k)?memory(k):invite(k),'road-'+k,
        B.names[k]+' and '+stories[k].name+' · '+stories[k].region]:route(k,'Look for '+B.names[k],'donor-'+k,'Help at this table first.')),
      midway()===3&&['At the back of the drawer',drawer,'drawer']
    ],(a,n)=>table(a,n));
  }
  function invite(k){
    if(!access()||!Q.done(k))return;
    if(!thread(k)&&!post(k))return;
    const s=stories[k],i=stage(k);
    const root=page(s.title,s.name+' and '+B.names[k],fine(B.names[k]+' · '+B.spots[k].where)+
      text(s.start)+text(s.ask)+text(s.lead)+'<div class="swap-letter">'+text(s.dispatch[i])+'</div>',[
      route(side(k),'Follow the letter to '+s.name,'follow'),
      i<2&&['Turn the page',()=>{if(post(k,i+1))invite(k);},'later','A little while later'],
      i>0&&['Read the letters in order',()=>letters(k),'post'],
      kept(k)&&['What became of it?',()=>memory(k),'memory'],['The other envelopes',menu,'roads']
    ]);
    paint(root,(a,n)=>A.stand(a,n,B.spots[k],[],s.item));
  }
  function letters(k){
    panel('Across the table',stories[k].dispatch.slice(0,stage(k)+1),[
      route(side(k),'Follow the next envelope','follow'),['Back to the first letter',()=>invite(k),'back']
    ],(a,n)=>A.stand(a,n,places[side(k)],[],stories[k].item,true));
  }
  function at(id){
    const place=places[id],k=place.from,s=stories[k];
    if(!Q.done(k)||id!==here())return;
    if(!thread(k)&&!post(k))return;
    const briar=k==='wash'&&FarmLife.get('briar',{}).socks>0;
    const science=k==='lunch'&&FarmLife.get('campus',{}).discussion;
    const ready=!!q().triedSide?.[k];
    const root=page(s.title,place.where,fine(place.name+' · '+place.where)+text(s.arrive)+text(s.talk)+
      (briar?fine('Someone has been counting the tube socks in the yard.'):'')+
      (science?fine('You recognize the chart under her elbow from the research meeting.'):'')+
      (ready?text(s.reward):''),[
      kept(k)&&['The thing that came home',()=>memory(k),'memory'],
      ready&&!kept(k)&&['What shall we do with it?',()=>choose(k),'pick'],
      [s.action,()=>jobs[k](()=>finish(k),()=>at(id)),'work'],
      ['What are they up to?',()=>invite(k),'read',s.dispatch[stage(k)]],
      ['The other envelopes',menu,'roads']
    ]);
    paint(root,(a,n)=>A.stand(a,n,place,[],s.item,false));
  }
  function finish(k){
    if(here()!==side(k))return;
    if(!write({triedSide:{...q().triedSide,[k]:true}}))return;
    if(kept(k))memory(k);else choose(k);
  }
  function choose(k){
    if(!q().triedSide?.[k]||kept(k)||here()!==side(k))return;
    const s=stories[k];
    panel(s.title,[s.reward,s.decide],s.ways.map(([label,way,line])=>[label,()=>{
      if(kept(k)||!write({mended:{...q().mended,[k]:way}}))return;
      note('mended-'+k,line);post(k,2);audio([2,7,11,9,14]);
      panel('The way back',[line,s.dispatch[2]],[
        ['Who keeps using it?',()=>memory(k),'memory'],
        route(k,'Back to '+B.names[k]),['The next envelope',menu,'roads']
      ],(a,n)=>table(a,n,k));
    },way]),(a,n)=>A.stand(a,n,places[side(k)],[],s.item));
  }
  function memory(k){
    if(!kept(k))return invite(k);
    const s=stories[k],ways=kept(k),year=age(),which=ages.indexOf(year);
    const root=page(s.title,'A well-used object on a checked kitchen cloth.',
      fine('One possible Saturday · Luna at '+year)+text(s.years[ways][which])+
      (q().stamp===s.item?fine('This is the shape on the back of the ticket.'):'')+
      (which===4?text(s.dispatch[2]):''),[
      ['Take this to the diner',()=>FarmVoid.choose('Which year shall I stamp?',ages.filter(n=>n!==year),()=>memory(k)),'years'],
      midway()===3&&['At the back of the drawer',drawer,'drawer'],
      ['Open the mail',()=>letters(k),'post'],route(side(k),'Go back to '+s.region,'follow'),
      ['Things worth mending',menu,'roads']
    ]);
    paint(root,(a,n)=>table(a,n,k));
  }
  function drawer(){
    if(midway()!==3)return;
    const {wash,lunch,night}=q().mended;
    const older=age()===28;
    panel('The bottom drawer',[
      older?'There is one drawer I can still open with my knee. You have to push up on the bottom first.':
        'Lulu tries to open the drawer. It sticks. She pushes up on the bottom with her knee.',
      older?'Three envelopes. The first photograph is of my feet. The next is of the people who were in the room with me.':
        'Three envelopes. One has a little patch on it, another a blue line. Something bumps along the bottom of the last one.',
      wash==='strap'?'Ada and Debbie are looking into the same camera. Each one thinks the other has set the timer.':
        'Ada is showing Debbie how to work a ring around the edge of a cuff. Debbie is pretending she’s never seen a needle before.',
      lunch==='scoop'?'At the end of the table, Hayley is putting the last of the oats back in the cup. Mika has a sketch of the water on her knee.':
        'In the shade, under the shelf, there is a mug of sand with a folded passenger list in it. Hayley and Mika have both signed it.',
      night==='post'?'Lee is leaning over the back of the truck. She’s decided to write down the rules of the game while Inez is still here to disagree.':
        'Inez is about to ring the little bell. Lee has a finger over it. You can almost hear the two of them trying to decide when to start.',
      older?'I put a fresh envelope at the front. It takes me a moment to notice that somebody has already put one there.':
        'Nobody can quite remember a day when everybody in the pictures was at the same table. There they are anyway.'
    ],[
      !older&&['Show the waitress the ticket',()=>FarmVoid.ticket(28,drawer),'age28'],
      ['Look closely at the stitches',()=>memory('wash'),'sock'],
      ['Look at the mark under the rim',()=>memory('lunch'),'cup'],
      ['Turn a little wheel',()=>memory('night'),'truck'],['The three envelopes',menu,'roads']
    ],(a,n)=>table(a,n));
    note('drawer','A drawer that opens if you push up from underneath.');
  }
  function table(a,n,focus){
    const {r,e,line,box,text}=a,all=focus?[focus]:keys;
    A.pattern(a,n,true);A.cloth(a,0,49,w,103,teal,mint);
    all.forEach((k,j)=>{
      const x=focus?105:41+j*64,y=focus?89:92,thing=stories[k].item,meaning=kept(k);
      const z=focus?2.2:1.15;
      const width=focus?143:57;
      box(x-width/2,y-35,width,76,cream,bark,white);
      if(focus)text(x,62,'LUNA '+age(),wine);
      A.icon(a,thing,x,y+wave(n*.22+j,1),z,n);
      const size=focus?29:15;
      if(meaning==='strap'){
        e(x+size,y+3,7,10,wine);e(x+size,y+3,5,8,cream);
        box(x+size-5,y-8,17,13,deep,ink,blue);e(x+size+4,y-1,4,4,cloud);e(x+size+4,y-1,2,2,ink);
      }
      if(meaning==='hoop'){
        e(x-size,y-1,11,12,oak);e(x-size,y-1,8,9,white);
        for(let j=0;j<5;j++)r(x-size-5+j*2,y+wave(j,2),2,2,rose);
      }
      if(meaning==='gauge'||meaning==='scoop'){
        for(let i=0;i<3;i++)r(x-4,y-3+i*3,5,1,blue);
        for(let j=0;j<8;j++)e(x-size+wave(j,4),y+8+wave(j*3,2),2,2,meaning==='gauge'?peach:gold);
      }
      if(meaning==='post'){box(x-8,y-10,12,8,white,wine);line(x-8,y-9,x-2,y-5,red);line(x-2,y-5,x+4,y-9,red);}
      if(meaning==='bell')A.icon(a,'chime',x-5,y-10,.83,n);
      const dots=Math.max(1,ages.indexOf(age())+1);
      for(let i=0;i<dots;i++)r(x+5*(i-(dots-1)/2),y+26,3,3,meaning?red:teal);
    });
  }
  return {option,menu,at,memory,kept};
};
