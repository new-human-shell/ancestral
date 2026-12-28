/* The other children go on playing when Luna is home. Each parcel
   changes a second family's platform and outlasts the first journey.
   Older visits are possible futures in the game's own reversible years. */
'use strict';
window.FarmPaperPeople=H=>{
  const {T,read,save,draw,back,board,open,stage,stamp,cloth,ride,home,age}=H;
  const {get,today,event,text,fine,show,canvas,actions}=FarmPage;
  const dates=[3,5,8,15,28];
  const roster={
    yard:{
      title:'A tongue for the bell',cast:['Pip','Miko'],theme:'hall',handoff:'drums',
      line:'Pip has drilled a hole in a red block. Miko thinks it’s a bell. Pip thinks it’s a brick with a hole in it. She needs something to hang inside.',
      parcels:[
        ['A small key','The key makes a little whistling sound. Pip draws a door on the inside of his bridge.','Miko has made the key whistle louder by hanging it on fishing line.'],
        ['A wooden bead','One round knock. Miko asks for another block. Pip asks how many. “As many as there are stairs.”','The bead from Pip’s bell now fits inside the lid of the sugar jar.']
      ],
      years:[
        'Pip and Miko have been here since before school opened. She weighs the blocks in her hands. He puts the light ones by the far wall. Neither has thought of telling an adult why.',
        'There is a bell beside every step. If a person goes upstairs, you hear a certain tune. Somebody has taken to running up after breakfast and down again as quickly as possible.',
        'Miko is measuring a silence. Pip starts his watch when the block hits the ground. She raises a finger when she can’t hear it anymore. They have got three different answers so far.',
        'They’ve disagreed since Tuesday about which part of the stairwell to keep in the recording. At dinner Pip brings over the microphone and Miko brings over a set of headphones with one ear working.',
        'Pip still carries a measuring tape. Miko asks him to measure the height of the old coat hook. “From the ground?” “From where we were looking.” They both crouch down.'
      ]
    },
    long:{
      title:'Four feet on the ticket',cast:['Daisy','Sal','Luna'],theme:'sea',handoff:'points',
      line:'The passenger can see over the roof but her knees are in the aisle. Daisy makes a second ticket for the knees. Sal asks which compartment they would prefer.',
      parcels:[
        ['The open wagon','Daisy folds the roof into a little white bird. The giraffe’s ears are in the sun.','There is a white bird over the open wagon. The train always seems to be following it.'],
        ['Two seats together','Sal unbuttons the back of one seat. Now there is room for all four legs and the neck of a second giraffe.','Daisy keeps two seats together, even when the platform is crowded.']
      ],
      years:[
        'Sal has been folding scenery all morning. Daisy stands at the edge of his worktable, testing every doorway with a giraffe. “Next.”',
        'Daisy and Luna have invented a flag for passengers whose heads stick out. Sal ties it to the tallest tree in his yard and loses his ladder under a very large cardboard cloud.',
        'The school is putting on a play. Daisy puts the exits along the front this time so that a small person in the audience can decide when to join in.',
        'Sal has to work on opening night. Daisy gets the whole company to do a matinee just for him. He sits in the middle of the back row, in case anybody needs help with a rope.',
        'I recognize the blue before I see her face. Daisy has brought me the ticket with all four feet on it. One of the feet has worn nearly through to the other side.'
      ]
    },
    drums:{
      title:'One lid each',cast:['Miko','Ivo','Daisy'],theme:'rain',handoff:'wheel',
      line:'Ivo has fixed the two loudest drums. Now Miko wants the rain to start one beat sooner. Daisy says she knows how to help.',
      parcels:[
        ['A watering can','Daisy climbs onto the lowest step. Ivo hides behind the loud drum. It rains very locally.','Ivo is using the watering can to tune a drum. Daisy has marked three water levels in blue.'],
        ['A sheet of tin','They bend it by the corners. The first clap makes Ivo drop a drumstick. Miko insists they keep that part.','The old sheet of tin has become a roof over the drum shop. Only the shop has thunder.']
      ],
      years:[
        'Miko has made up a part for Daisy. She has to sit very still behind a bush and come in the instant the last raindrop stops. They have been there for half an hour.',
        'Ivo keeps finding his smallest tools in the pencil drawer. Daisy has assigned a musical note to each one. Miko is building a tune you can sharpen.',
        'It’s Daisy’s turn to conduct. She turns her back on the band, holds the paper up to the sun and lets the shadows give the signal.',
        'Miko has been learning to make a recording with absolutely no wind in it. Daisy wants just the wind. After school they walk down to the water carrying two different kinds of microphone.',
        'The signal on the door of my first apartment. Two knocks, a pause, two more. It was Miko. She’d brought over something I thought she’d forgotten about. A recording of us trying to make it rain.'
      ]
    },
    bridge:{
      title:'What Nell drew next',cast:['Nell','Sal','Pip'],theme:'sea',handoff:'cross',
      line:'Nell has made a drawing of three streets on the back of a grocery list. Sal puts his finger between two of them. “What goes through here?”',
      parcels:[
        ['A footpath','Nell draws two dotted lines. The children fill the gap with very small feet, some of which are clearly webbed.','The webbed feet on Nell’s footpath are still there. There’s a duck crossing on the children’s timetable.'],
        ['A little theater','Sal folds one of the streets upright. It’s a row of seats with an unexpectedly good view of the river.','Nell and Sal have put their seats right under the bridge. You can applaud the passing trains.']
      ],
      years:[
        'They arrived to pick up their children an hour ago. Sal is holding the ends of two ribbons. Nell is talking quite fast and drawing with her other hand.',
        'Nell helped Sal rig the scenery last week. Today he is showing her how to make a piece of paper stand on its edge while carrying several times its own weight.',
        'They take the children down to measure a real footbridge. Pip asks Nell how wide it is. “Ask Sal.” Sal looks along the plank. “One more than six children.”',
        'The old plans turn up under a stack of theater programs. Sal mails them to Nell. On the back she draws everything that has grown up between the buildings since then.',
        'I didn’t know they’d stayed friends. When Sal sends me the bridge plans, Nell’s grocery list is on the back. She’s added “something for Sal, he’s coming round Thursday.”'
      ]
    },
    points:{
      title:'A difficult left turn',cast:['Daisy','Pip'],theme:'garden',handoff:'yard',
      line:'Pip labels the switch “Left.” Daisy turns the whole railway round. Now he is very cross. There is a blue crayon between them.',
      parcels:[
        ['Name it for the tree','“Tree side.” Daisy draws the tree. Pip counts the branches and draws the same number on his plan.','Pip’s new map has a little tree at every decision. All the branches count.'],
        ['Name it for the sea','“Sea side.” They cover the carpet with blue paper. Ms. Rose crosses the room in a boat made out of two chairs.','The route on Pip’s map is measured from the water. Daisy chose the shade of blue.']
      ],
      years:[
        'Their railway is a knot of lines. When Daisy says a line goes to sea Pip lengthens it by a whole arm. She draws little waves between the sleepers.',
        'They spend weeks building separate stations. On Friday the two lines meet under the table. By Saturday morning someone has put a bakery there.',
        'Pip insists on a scale drawing. Daisy insists that the pond on the plan be exactly the size of a pond, or how are they supposed to float the boat?',
        'For a while they take different buses home. One day Pip gets off a stop early and finds Daisy has already drawn the connecting route in chalk.',
        'The map opens along the same crease as before. Daisy has written a new street name in blue. Pip has put the distance underneath, accurate to the nearest arm.'
      ]
    },
    wheel:{
      title:'Bearing on the kitchen table',cast:['Miko','Ivo','Nell'],theme:'rain',handoff:'lantern',
      line:'It squeaks once on every turn. Ivo reaches for the little bottle of oil. Miko grabs his wrist. “But it’s the only one that can sing.”',
      parcels:[
        ['Give the squeak a solo','Nell draws a star beside the loudest part. Ivo has to turn the lid four times to make Miko’s favorite chord.','The stage manager has written “wait for the squeak” on the back of the evening timetable.'],
        ['Save the sound in a jar','A little hum, a rattle and a close imitation by Ivo. The jar is labeled “Before.” The turntable spins all afternoon.','Miko opens the jar at the edge of the stage. Ivo makes the noise again, just in case.']
      ],
      years:[
        'Nell has brought Ivo an old bearing. Miko has gone off with it and come back with a dining car that can turn round without spilling a single bean.',
        'Ivo and Nell have started taking apart the wheeled things that no longer work in the back of the school. Miko inventories all the sounds they make.',
        'Nobody knows where the drum key is. Nell is repairing a curtain pulley. Ivo, it turns out, can tune a drum by ear with the little wrench she uses.',
        'Ivo takes the long way back from a rehearsal so Nell can hear a particular gate. They take turns opening and closing it until the homeowner comes out to watch.',
        'There’s a little line in the bottom of the notebook. “It turned out to be the hinge.” Below it, in Nell’s hand, “And a very good one.”'
      ]
    },
    cross:{
      title:'The empty beat',cast:['Nell','Miko','Pip'],theme:'sea',handoff:'long',
      line:'Nell wants the gap between the two trains on the timetable. Miko wants a place on the timetable for everyone who waves as they pass.',
      parcels:[
        ['A place to wave','They cut a little square in the paper and take turns putting a hand through.','Sal is already waving through the opening in the timetable. His daughter stands on a box so she can wave too.'],
        ['A moment of quiet','Nell draws an empty box. They sit down beside it. The end of the rain comes and goes.','Daisy has drawn two ears in the quiet part of the timetable. They are unusually far apart.']
      ],
      years:[
        'Nell clips a ticket. Miko repeats the sound. Within five minutes Pip is running a ticket office with no equipment of any kind.',
        'Miko takes the train down the other side of the paper. Pip had never thought about the other side. Nobody can put the railway away until they have run it upside down.',
        'Nell shows them how to mark the time a train reaches the bridge. Miko adds the time its shadow gets there. On some mornings the shadow is a long way ahead.',
        'Miko is going to miss the last bus after rehearsal. Pip has set an alarm ten minutes early, and one a minute after that to make sure he actually gets up and goes to meet her.',
        'In the old timetable I find a little gap. Miko remembers exactly what went there. “We were going to have a station for doing absolutely nothing.”'
      ]
    },
    lantern:{
      title:'Last call for the cubbies',cast:['Pip','Daisy','Miko','Luna'],theme:'dusk',handoff:'bridge',
      line:'There is room in the last car for one more thing. Three of the children have put in a folded note. Luna has a finger on the edge of the door.',
      parcels:[
        ['Send the little lamp','A tiny circle of yellow light passes under the door. Someone on the other side flicks the ceiling lights twice.','Nell has put the light up on the bridge so you can find your way back when the paper gets dark.'],
        ['Send an empty seat','At the next station a child we’ve never met sits down in the space. “Are we allowed to draw on this?”','There’s a small hand in the corner of the plans. Somebody new is adding a footbridge of their own.']
      ],
      years:[
        'There’s a little line of feet outside. They have all been here for some time, waiting to be invited into the game.',
        'At dismissal Nell, Sal and Ivo stand in a row by the gate. A train made of children goes through without stopping. The three of them turn round and get in line behind it.',
        'A new class has moved the track. Daisy has to lie on the floor to see where it goes. Miko is under there too, listening. Pip is waiting for them at the other end with two tickets.',
        'Their last rehearsal ends too late to put everything away. In the morning there are tiny footprints in the dust and a penciled request from a much younger child. “Could we borrow the moon?”',
        'Right at the back of the first car there are four names. Beside them, in a handwriting I don’t know, are directions for building a station between any two people who have a long enough piece of paper.'
      ]
    },
    blank:{
      title:'The page beyond the door',cast:['Luna','Daisy','Pip','Miko'],theme:'garden',handoff:'blank',
      line:'A long piece of clean paper unrolls onto the grass. There is a hand at the other end.',
      parcels:[
        ['Draw a house','Before the roof is on somebody draws a train coming out of the front door.','The house on the last sheet now has a platform.'],
        ['Make another stop','“Are we there?” asks a very small voice. “We are if you want to get off.”','A second ticket window has been added in pencil.']
      ],
      years:[
        'There’s a very small station under the edge of the page. Nobody can tell whose idea it was.',
        'The other children are inventing the names of the streets as the train goes by.',
        'Someone has added another engine in the margin. Its smoke goes straight off the paper.',
        'Somebody has written “If lost, turn over” on both sides of this sheet.',
        'I remember what it was like to sit with the end of the paper on my lap, waiting to see which way they would turn.'
      ]
    }
  };

  const crew=['Pip','Daisy','Miko'],grown=['Nell','Sal','Ivo'];
  const label=i=>i===3?'Preschool':'Luna at '+i+' · an imagined year';
  function cargo(m){
    for(const [id,v] of Object.entries(roster)){
      if(v.handoff!==m.id)continue;
      const pick=read().parcels?.[id];
      if(pick!=null)return {pick,words:v.parcels[pick][2],name:v.parcels[pick][0],from:id};
    }
  }
  const parcel=m=>cargo(m)?.words;
  function address(m){
    const id=m.id,station=roster[id],idx=dates.indexOf(age()),q=read();
    const pick=q.parcels?.[id],viewed=q.ages?.[id]||[];
    if(!q.ran?.[id])return board(m);
    if(!viewed.includes(age()))save({ages:{...q.ages,[id]:[...viewed,age()]}});
    if(viewed.length&&idx===4&&viewed.some(a=>a<8))event('papertrain-together','We had made the last stop on our railway twenty-five years apart.');
    const next=station.handoff,cast=station.cast;
    const parent=cast.find(k=>grown.includes(k));
    const guest=parent&&get('littleClass',{})[crew[grown.indexOf(parent)]]?.tea;
    const note=parcel(m);
    const root=show(station.title,stamp()+canvas(188,90,'A little station with '+cast.join(', '))+
      fine(label(age())+' · '+cast.join(' · '))+text(station.years[idx])+
      (note?'<div class="pt-letter">'+text(note)+'</div>':'')+
      (cloth()&&m.id==='bridge'?fine('Mei’s little flags are flying from the station roof.'):'')+
      (guest?fine(parent+' remembers having tea in the yard. There’s an extra place at the table.'):'')+
      (pick==null?text(station.line):text(station.parcels[pick][1])),[
        ...(pick==null?station.parcels.map(([label],i)=>[label,()=>{
          if(!save({parcels:{...read().parcels,[id]:i}}))return;
          event('papertrain-parcel-'+id,station.parcels[i][1]);address(m);
        },'parcel'+i]):[
          id!=='blank'&&['Follow the parcel',()=>ride(T.byId[next]),'follow',T.byId[next].name],
          ['Meet here another year',()=>years(m),'years','Every journey stays on the page.'],
          Object.keys(read().parcels||{}).filter(k=>k!=='blank').length===8&&['The extra ticket',()=>epilogue(),'new']
        ]),
        ['The other platform',()=>passing(),'platform','Who’s on the line today?'],
        ['Run this train',()=>board(m),'run'],...back()
      ],'papertrain');
    stage(root,{...m,theme:station.theme},cast);
  }
  function years(m){
    const seen=read().ages?.[m.id]||[];
    const root=show('Reverse the paper',stamp()+canvas(188,90,'Friends meeting on the same platform years later.')+
      text('Visit another mark on the door. The same railway is still here. The ordinary clock keeps its place.')+
      fine('You can return to the present at any time.'),[
        ...dates.map(a=>[label(a),()=>{
          if(a!==age())open('era',a);
          address(m);
        },'age'+a,(age()===a?'Here now':seen.includes(a)?'In the book':'A fresh page')]),
        ['The station',()=>address(m),'station'],...back()
      ],'papertrain');
    stage(root,T.byId.lantern,roster[m.id].cast);
  }
  // The timetable is a function of the household clock. Getting here late
  // never rerolls who went out, and no visit has to be made on the dot.
  const schedule=[
    [['Nell','Sal'],'Nell has come early to hold the long end of a paper river. Sal is trying to get a whole town into the bend. The children aren’t here yet.','bridge'],
    [['Daisy','Pip'],'Pip is still eating his breakfast. Daisy has stolen the twist tie off the bread bag and made a coupling that can go round a sharp corner.','points'],
    [['Pip','Miko'],'Pip is putting a railway into the lunch room. Miko has one ear against the table. They are trying to locate the squeak.','yard'],
    [['Daisy','Miko'],'They turn the bench round so they can hear the rain on the canopy. Without speaking they swap jobs. Daisy keeps time this afternoon.','drums'],
    [['Ivo','Sal'],'Sal needs a thin skin for a puppet drum. Ivo has made him one and is making the puppet a second one for the other hand.','wheel'],
    [['Nell','Ivo','Sal'],'The parents are still in the hall. Sal has opened the little door again to tell them something. The children have started putting the games back out.','lantern']
  ];
  function passing(i){
    const t=FarmDay.time(),times=[0,450,600,780,920,1080];
    const now=times.reduce((n,v,j)=>t.minutes>=v?j:n,0);
    i=i??now;
    const [cast,words,k]=schedule[i],m=T.byId[k],archive=age()>=8;
    const letters=Object.entries(roster).filter(([id,v])=>read().parcels?.[id]!=null&&v.handoff===k);
    const root=show('The other platform',stamp()+canvas(188,90,'Two families sharing the platform, without waiting for us.')+
      fine((i===now?'The current page · ':'Another page · ')+['Before breakfast','Morning','Before lunch','Afternoon','School pickup','Evening'][i])+
      text(archive?'A page from the old platform book. In somebody else’s handwriting.':'Luna isn’t in this picture.')+
      text(words)+(letters.length?fine(parcel(m)):'')+
      (i===4?fine('Tomorrow Sal is coming over to return a screwdriver. Neither of them can remember who borrowed it.'):''),[
        ['Ride their train',()=>ride(m),'visit',m.name],
        ['Turn the page',()=>passing((i+1)%schedule.length),'next'],
        i!==now&&['Find the bookmark',()=>passing(),'now'],...back()
      ],'papertrain');
    stage(root,m,cast,3);
  }
  function epilogue(){
    const q=read(),name=q.title||'No name yet';
    const words=[
      'The next class has put a station between the two platforms. “You can’t do that,” says Pip. Then he goes to see how they did it.',
      'The new station starts with a short piece of track. When an engine comes in, a little hand reaches under the paper and moves the whole station. Nobody thought of putting wheels under the platform.',
      'The ticket has a place for the name of the railway. Somebody has left a space underneath for the name of the railway that comes after it.'
    ];
    const index=Math.min(2,q.ticket||0);
    const root=show('The extra ticket',stamp()+canvas(188,90,'An entirely new station moves along the line.')+
      text(words[index])+(index===2?fine('The line in the margin · '+name):''),[
        index<2&&[index?'Punch the ticket':'Look under the paper',()=>{
          save({ticket:index+1});
          if(index===1)event('papertrain-ticket','Pip learned a new way to make a station from the class that came after his.');
          epilogue();
        },'next'],
        index===2&&['Start a railway of our own',()=>board(T.byId.blank),'fold'],...back()
      ],'papertrain');
    stage(root,T.byId.blank,['Pip','Miko','Daisy']);
  }
  return {address,passing,epilogue,cargo};
};
