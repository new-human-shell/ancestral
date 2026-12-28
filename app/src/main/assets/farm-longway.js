/* The long way home. All of this walk, down to what somebody does with
   their hands as you wait for the last tram, belongs to the story. */
'use strict';
window.FarmLongWay=(()=>{
  // What makes you miss the last tram, and what you do after the walk.
  const voices={
    debbie:['The turtle puts his head out when he hears the bell. If I’m quiet I can get him all the way through town like that.','Debbie lifts a green nose up to the pane. It gets a whole tram window to itself.'],
    breezy:['I keep thinking I shut the station door on the first note of that chime. I’d like to hear the other one.','Breezy stands clear of the folding door. The second note is lower.'],
    erin:['I took one shoe off at the water and a little rock fell out that I must’ve picked up miles ago.','Erin takes off the other shoe. This time out comes a very small shell.'],
    sakura:['There’s a place that gives you a paper cup with your soup so you can bring the last bit on the train.','Sakura tips the cup. A last scallion goes sliding down the side.'],
    avery:['I’ve got a few minutes before the next thing. I could use them to walk in exactly the wrong direction.','Avery checks a watch and keeps walking in the wrong direction.'],
    leda:['When they put new pavement down here, I found a whole city in it before it dried.','Leda points out an intersection in the pavement. Two maple seeds have traffic backed up all the way to the curb.'],
    isha:['I like those little green lights that come on in the tops of the cars when the doors open.','Isha stands in the green patch on the sidewalk until the tram pulls away.'],
    hayley:['If we make a circle we can eat the second apple on the way back. I only brought one knife.','Hayley cuts around the bruise. The two good pieces are impressively even.'],
    emily:['You know what I did for lunch? I went back to the place where I had breakfast. They remembered my order.','Emily sees somebody through the glass and holds up two fingers. On the other side, somebody holds up a coffee pot.'],
    michelle:['The longest bench in town is out here. Two people on one end and the other end comes right up.','Michelle gets up very carefully. Somewhere down the platform a small suitcase subsides.'],
    rae:['I only ever see this street from the other side of sleep.','Rae touches the sign on the bakery. The first person in tomorrow will see the shape of a warm palm.'],
    madeleine:['Did you ever ring for your stop and then wish you could stay on?','When a sleeve brushes the bell, Madeleine sits very still. Another passenger stands up.'],
    jocelyn:['I left the bike at home. I wanted to see how long it actually takes to get anywhere.','Jocelyn’s feet have kept the cadence of a person pedaling uphill.'],
    marjorie:['I have a screwdriver in my pocket. That sign has been hanging crooked for eight months.','Marjorie gives the sign a quarter turn. Underneath it, the clean old angle stays put.'],
    kara:['When I was little I knew exactly which board on the front step would give me away.','Kara deliberately tries the loose board with the toe of a shoe. There it is.'],
    rachel:['One picture left. I think I’ll make it last for the whole walk.','Rachel gives the film one more crank. The counter stays where it was.'],
    serina:['The dog at the window thinks I’m coming back with something. We’d better go get something.','Serina breaks a biscuit into several pieces and saves the biggest for later.'],
    michael:['I finished on a left-hand page. I’ll have to walk for a while to keep from looking.','Michael opens the book half an inch. “Okay. Just the top line.”'],
    nazanin:['There’s a balcony on this street with a perfect view of a different balcony.','Nazanin waves up. First a red sleeve, then a whole person appears.'],
    tadeg:['At night you can actually hear the public clock get from one second to the next.','Tadeg counts the steps it takes for an entire minute to go by.'],
    joel:['I kept the invitation. You can see where the pen almost went through the paper on my name.','Joel folds the invitation along an old crease and puts it back in a shirt pocket.'],
    jami:['I found a key in an envelope. It says BACK in pencil. The back of what?','Jami holds the key up to the moon. A tiny perfect crescent in the hole.'],
    danielle:['The last bit of that bell keeps going long after most people start talking again.','Danielle lifts a finger. A little later it comes down. “There.”'],
    vanessa:['I think I could fit one more seat by the window. I need to walk around and picture it.','Vanessa uses a tram ticket to sketch two desks facing each other.'],
    tamsin:['Look at this. I washed the whole shirt and the bit of pencil in the cuff is still blue.','The edge of the ticket has acquired a fine blue line. Tamsin rubs the cuff and laughs.'],
    chris:['I brought chalk. There’s a hopscotch square around here that only goes to seven.','Chris steps sideways and adds eight. There’s enough room on the curb for nine.'],
    jaimie:['If I wait till morning I’m going to find three more things to change. Can you keep this bag shut for me?','Jaimie hands over a paper bag. It stays shut all the way to the corner.'],
    daniel:['I like to leave a book on the seat beside me. People ask me about it when they want the seat.','Daniel gives the book to the person who asks about it. The seat stays empty.'],
    janelle:['Let’s see how far we get before all the numbers on that clock turn over.','Janelle watches the first minute arrive and gives it a little wave.'],
    andy:['One mitten on the roof of the shelter. How hard did that kid throw it?','Andy reaches up with a rolled newspaper. The red mitten flutters into the timetable case.'],
    amelie:['You can see the edge of the roof from here. It goes much farther than you’d think.','Amelie traces the roofline with one finger all the way to a gap of sky.'],
    charles:['The voice at the station always sounds pleased to tell you where you’re going.','Charles announces the next stop to a cat. One ear turns.'],
    max:['The book I’m making opens at either end. I’m still figuring out where to put the little ribbon.','Max marks the middle with a ticket stub. Two rounded corners stick out.'],
    tracy:['I left this hour empty on purpose. It took a while to get good at that.','Tracy takes out a pencil, thinks about it and puts the pencil away.'],
    eva:['This library card has gone soft at the edges. If I ask for another one they’ll keep the old one.','Eva smooths the card on a knee and slides it into the clear sleeve.'],
    kira:['Try taking three steps for every two of mine. Now we’re in a dance.','Kira counts to six under one breath. Both left feet land at once.'],
    linn:['I know the sign is supposed to be a hook. From here it looks like a question mark.','Linn sets a round pebble under the sign. There’s the dot.'],
    kathy:['I want to walk past the restaurant and see which end of the tablecloth they got to hang straight.','Kathy leans far enough to see past the flowers. “Neither.”'],
    diana:['Let’s go around the block. I think I know how this sentence ends.','Diana says the end of it very quietly and goes back to the beginning.'],
    jenni:['My last customer left a perfect little J in crumbs. I went around it with the cloth.','Jenni draws the curve of the J again on the fogged glass.']
  };
  const names=['Last tram','The wash house','Soup window','The singing bridge','The little telescope','The Rialto','The wheel on the water','A light upstairs'];
  const verbs=['Sit','Fold','Order','Play','Look','Light','Ring','Knock'];
  const mod=(x,m)=>(x%m+m)%m;
  const tones=[0,3,5,7,10,12,15,17];
  const read=()=>FarmLife.get('longWay',{});
  const count=n=>n.toString(2).split('1').length-1;
  const bulbs=[3,14,28,56];
  const lightMask=selection=>bulbs.reduce((m,x,i)=>m^((selection>>i&1)?x:0),63);
  const lights=selection=>Array.from({length:6},(_,i)=>!!(lightMask(selection)>>i&1));
  function start(keys){
    if(!FarmLife.profile||FarmLife.visiting||!FarmLife.household||!Array.isArray(keys))return;
    keys=[...new Set(keys.filter(k=>FarmSkyHands.keys.includes(k)))].slice(0,2);
    if(!keys.length)return;
    const companions=keys.map(k=>FarmSkyHands.name(k)),first=companions[0],last=companions.at(-1);
    const cast=companions.join(' & ');
    const lines=keys.map(k=>voices[k]||['How about a walk?','A hand goes up at the turning.']);
    const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const {show,animate,canvas}=FarmPage;
    const root=show('The long way home',
      '<div class="longway" data-score="puddles">'+
      '<div class="lw-slate"><span class="lw-name"></span><span class="lw-count"></span></div>'+
      '<div class="lw-screen">'+canvas(256,136,'After dark. The moon follows a little procession through eight stops.')+'</div>'+
      '<div class="lw-pad"><button type="button" data-lw="left" aria-label="Previous stop">←</button>'+
      '<button type="button" data-lw="hop">Hop</button><button type="button" data-lw="do">Look</button>'+
      '<button type="button" data-lw="right" aria-label="Next stop">→</button></div>'+
      '<div class="lw-copy" aria-live="polite" aria-atomic="true"></div>'+
      '<div class="lw-actions"></div></div>',[
        ['Back to our walk',()=>FarmAlong.home(),'along'],
        ['Return to the present',FarmDay.present,'present']
      ],'longway');
    const el=k=>root.querySelector(k),button=k=>el('[data-lw="'+k+'"]');
    const screen=el('canvas'),wrap=el('.longway'),copy=el('.lw-copy'),options=el('.lw-actions');
    screen.tabIndex=0;
    const prior=read(),age=FarmYears.age(),actor=FarmYears.player(FarmLife.profile,FarmGame.inspect().area);
    const here=Number.isInteger(prior.at)?mod(prior.at,8):0;
    const stops={...prior.stops};
    let v={x:here*240,age,active:here,wet:(prior.wet||0)&255,look:FarmSprites.create(actor.appearance,Number(actor.avatar)||0,actor.age??null,false),
      talking:false,pan:0,ride:false,rideOffset:0,chime:0,carrier:1,stops,end:stops[7]!=null,burst:0,frog:-1,
      party:['',...keys].map((key,i)=>({key,x:here*240-i*22,lift:0,walking:false,facing:1,step:0,splash:0,air:0}))};
    let guided=quiet||!!prior.guided,ring=Array.isArray(prior.ring)?prior.ring.filter(i=>Number.isInteger(i)&&i>=0&&i<4).slice(0,6):[],switches=Number.isInteger(prior.switches)?(prior.switches&15):11;
    let mode='walk',goal=v.x,going=0,time=0,lastTitle='',frogFor=0,flight=0;
    v.switches=lights(switches);
    const me=v.party[0];
    const done=()=>names.filter((_,i)=>stops[i]!=null).length;
    const name=i=>i===0?'You':companions[i-1];
    const save=extra=>FarmLife.set('longWay',{...read(),at:v.active??near(),stops:{...stops},wet:v.wet,ring:[...ring],switches,guided,...extra});
    const sound=notes=>FarmDevices.sound(notes);
    const near=()=>mod(Math.round(v.x/240),8);
    const scene=(s,actions=[],field='story')=>{
      const priorId=options.contains(document.activeElement)?document.activeElement.dataset.lw:null;
      mode=field;
      v.talking=mode!=='walk';
      copy.textContent=s;
      options.replaceChildren();
      for(const item of actions.filter(Boolean)){
        const [id,label,fn]=item,b=document.createElement('button');
        b.type='button';b.dataset.lw=id;b.textContent=label;b.onclick=fn;
        options.appendChild(b);
      }
      const p=priorId&&[...options.children].find(b=>b.dataset.lw===priorId);
      if(priorId)(p||options.firstElementChild||screen).focus({preventScroll:true});
      marks();
    };
    function marks(){
      button('hop').textContent=v.ride?'Bell':'Hop';
      const mask=v.ride?'Above the wires':v.active!=null?names[v.active]:going?'Walking to '+names[mod(goal/240,8)]:'Between stops';
      if(mask!==lastTitle){el('.lw-name').textContent=mask;lastTitle=mask;}
      el('.lw-count').textContent=done()+'/8 · ★ '+count(v.wet)+'/8';
      button('do').textContent=v.ride?'Alight':going?'Stop':mode==='walk'?(v.active==null?'Look':verbs[near()]):'Back';
    }
    const guide=()=>!quiet&&['guide',guided?'Jump together ✓':'Jump together',()=>{guided=!guided;save();street(guided?'Everyone jumps at each puddle.':'Try Hop when the star comes close. Wet feet are fine.');}];
    const lift=()=>['pass',stops[0]!=null?'Pass the lantern':'Talk',()=>{
      v.carrier=(v.carrier+1)%v.party.length;
      const k=v.carrier;
      sound([tones[k+1]]);
      street(k?name(k)+(stops[0]!=null?' holds it by the wire. “':' · “')+lines[k-1][0]+'”':
        stops[0]!=null?'You take a turn. The wire is still warm.':'You point to the shelter. A little light on the bench.');
    }];
    const tips=[
      'The last tram pulls away. A paper lantern is still lit on the bench. The cat has put a paw through the handle.',
      'Something soft is waving from the line. A woman in a red sweater waves back.',
      'A hand setting out bowls counts the people first and then adds one.',
      'Three frogs are rehearsing the part where everybody comes in at once.',
      'The little telescope is pointed down at the floating pier. A piece of sky the size of a quarter is bobbing there.',
      'The movie let out early. Six little lights in the windows. Somebody left a row of switches within reach.',
      'There’s a bell for each color on the wheel. A boy in the last car is waiting to hear his.',
      '“I’ll walk you the rest of the way.”\nIt’s hard to tell who said it first.'
    ];
    function street(msg){
      const k=v.active;
      const extra=stops[k]!=null?' The lights you left are still on.':'';
      const here=msg||(!going&&k===0&&v.end&&done()===8&&v.wet===255?'The power lines are humming. Sit on the bench and look up.':!going&&k!=null?tips[k]+extra:'A little water in the street. The moon in every single puddle.');
      scene(here,going?[]:[lift(),guide(),['how','The route',route]],'walk');
    }
    function route(){
      const long=names.map((title,i)=>(stops[i]!=null?'✓ ':'')+title).join('   ›   ');
      scene(cast+'\n'+long+'\n\nTap an arrow to walk one block. Hop across the star over the water or turn on Jump together. Use the yellow button at a stop. Go either way. Eight lit stops and eight puddle stars get everybody a ride on the last tram.',[
        !quiet&&['auto',guided?'Try my own jumps':'Help with the jumps',()=>{guided=!guided;save();street();}],
        ['back','To the street',()=>street()]
      ]);
    }
    function bounce(p){
      if(p.air)return;
      p.air=22;p.splash=0;
    }
    function hop(){
      if(v.ride)return ringBell();
      if(mode!=='walk')return street();
      if(me.air)return;
      if(!quiet){bounce(me);flight=1;}
      sound([7,12]);
      if(quiet&&!going)street('The next puddle is just around the corner. Tap an arrow to hop across with everybody.');
    }
    function catchStar(x){
      const i=mod(Math.floor(x/240),8);
      if(v.wet>>i&1)return;
      v.wet|=1<<i;v.burst=22;marks();
      sound([tones[i],tones[i]+7]);
      save();
    }
    function finish(){
      going=0;v.active=near();goal=v.x;
      for(const p of v.party)p.walking=false;
      let msg='';
      if(v.wet===255&&!read().sky){
        msg='All eight little moons are in the water. The one above the street keeps pace, politely pretending to be surprised.';
        save({sky:true});
      }
      if(v.active===0&&v.end&&!read().ticket){
        save({ticket:true});
        msg='The cat is asleep on a folded transfer. In the space for the fare somebody has punched '+(keys.length+1)+' small round holes. Sit down for a minute.';
      }
      save();street(msg);
    }
    function walk(dir){
      if(v.ride){v.rideOffset+=96*dir;return ringBell(dir);}
      let dest=240*(dir>0?Math.floor(v.x/240)+1:Math.ceil(v.x/240)-1);
      if(going===dir)dest=goal+dir*240;
      if(Math.abs(dest-v.x)>1920)return;
      going=dir;goal=dest;v.active=null;
      street(guided?'Hands linked. The last person gives the signal.':'Hop when the star is close. The others follow your lead.');
      if(quiet){
        const crossing=Math.floor((goal-120*dir)/240);
        if(Math.abs(v.x-goal)>=120)catchStar(crossing*240+120);
        v.x=goal;v.party.forEach((p,i)=>{p.facing=dir;p.x=goal-i*22*dir;});
        finish();
      }
    }
    function stop(){
      going=0;goal=v.x;v.active=Math.abs(v.x-240*Math.round(v.x/240))<24?near():null;
      for(const p of v.party)p.walking=false;
      if(v.active!=null)save();
      street();
    }
    function tick(){
      if(frogFor>0&&!--frogFor)v.frog=-1;
      if(v.burst>0)v.burst--;
      if(v.ride){
        if(!quiet)v.rideOffset+=3;
        return;
      }
      const target=v.talking&&[1,2,3,4,5].includes(v.active)?-40*me.facing:0;
      v.pan=quiet?target:v.pan+Math.max(-4,Math.min(4,target-v.pan));
      if(going){
        const prev=v.x;
        v.x+=4*going;
        if(guided&&Math.abs(120-mod(v.x,240))<=38&&Math.abs(120-mod(prev,240))>38){
          bounce(me);flight=1;
        }
      }
      for(const [i,p] of v.party.entries()){
        const to=i?v.x-i*22*me.facing:v.x;
        const dx=Math.max(-5,Math.min(5,to-p.x));
        if(dx){p.facing=Math.sign(dx);p.step+=Math.abs(dx);}
        p.walking=!!dx;p.x+=dx;
        if(i&&flight===i*5)bounce(p);
        if(p.air)p.air--;
        p.lift=p.air?Math.round(23*Math.sin(Math.PI*p.air/22)):0;
        if(p.splash)p.splash--;
        if(Math.abs(120-mod(p.x,240))<=2&&dx){
          if(p.lift>=3){if(!i)catchStar(p.x);}
          else p.splash=10;
        }
      }
      if(flight&&++flight>15)flight=0;
      if(going&&v.x===goal)finish();
    }
    const leave=['next','Keep walking',()=>street()];
    function light(i,color,line,more=[]){
      stops[i]=color;v.burst=21;save();
      if(i!==6)sound([tones[i],tones[i]+5]);
      scene(line,[...more,leave]);
    }
    function passenger(j=0){
      const line=lines[j][0];
      v.carrier=j+1;
      scene(name(j+1)+' · “'+line+'”\nA cat on the bench offers up a paper lantern with a label on the wire. FOR THE LAST PERSON WALKING HOME.',[
        j<keys.length-1&&['other','Hear '+last,()=>passenger(j+1)],
        ['take','Pick it up together',()=>light(0,j,name(j+1)+' puts a thumb over the price sticker. “Keep an eye on the moon. I think it’s following us.”')]
      ]);
    }
    function ringBell(dir=1){
      v.chime=mod(v.chime+dir,v.party.length);v.burst=21;
      const i=v.chime;
      sound([ring.length?[0,4,7,12][ring[mod(v.rideOffset>>5,ring.length)]]:[0,4,7][i]]);
      copy.textContent=(i?name(i)+' pulls':'You pull')+' the cord. A light comes on somewhere below the floor.';
    }
    function board(){
      v.ride=true;v.chime=0;
      save({rode:true});
      scene('A tram stops above the shelter. The cat is driving. '+first+' presses a cheek to the glass. “The lights in all those windows. That’s us.”',[
        ['ring','Pull the cord',()=>ringBell()],
        ['close','Get off together',alight]
      ]);
    }
    function alight(){
      v.ride=false;
      scene('The tram stops one door past your corner. Just long enough to say good night twice.',[leave]);
    }
    function tram(){
      if(!v.end)return passenger();
      const k=keys.length+1;
      scene('There’s a row of '+k+' holes in the ticket. Everybody puts an eye up to one. '+first+' starts laughing first.\nThrough every hole, a moon.',[
        done()===8&&v.wet===255&&['board','Somebody rang the bell',board],
        ['slide','Pass the ticket',()=>light(0,2,lines.map(l=>l[1]).join('\n'),[
          done()===8&&v.wet===255&&['board','Climb up to the tram',board],
          ['nextlap','Another lap',()=>walk(1)]
        ])]
      ]);
    }
    function wash(){
      scene(first+' reaches over the fence and comes back with two warm socks. “Hey. Somebody put these out to dry right under the moon.”',[
        ['fold','Roll them together',()=>light(1,0,'A neat little ball. '+first+' balances it on a fence post and the woman tosses another pair out. It takes half a block to put them all in order.')],
        ['fold2','Make two puppets',()=>light(1,1,'“Do you know the way home?” says the left sock. The right one has to put a hand over its mouth. That takes some doing.')]
      ]);
    }
    function soup(){
      const say=stops[1]===1?'A sock peeks over the sill. “For me?”':'“One for the road,” says the cook.';
      scene('The last bowl is hardly bigger than an eggshell. '+say+'\n'+last+' gets to pick the broth. You get to pick the shape of the noodles.',[
        ['curl','Curls',()=>light(2,0,'The little bowl holds exactly one curl of noodle. '+last+' winds it around the chopstick like a telephone cord.')],
        ['flat','Ribbons',()=>light(2,2,'One long ribbon over the edge of the bowl. '+first+' has the other end. The cook comes back with scissors.')],
        ['dots','Stars',()=>light(2,1,'“You got a big one.” '+last+' trades two little stars for a big one. Each person ends up with a different sky.')]
      ]);
    }
    const colors=['Blue','Pink','Gold'],syllables=['Low','Middle','High'];
    const offset=keys.map(k=>FarmSkyHands.keys.indexOf(k)).reduce((s,i)=>s+i,0);
    const song=[0,1,0,2,1].map((x,i)=>mod(x+offset+(i===4?keys.length:0),3));
    const notes=indices=>indices.map(i=>[0,5,9][i]);
    function bridge(seq=[],wrong=false){
      const index=seq.length;
      if(index===song.length)return light(3,seq[4],last+' tries the whole call into the drainpipe. There’s an answer, five notes long, from a storm drain on the other side of the street.',[
        ['again','Sing it again',()=>sound(notes(song))]
      ]);
      scene((wrong?'A frog blinks. Keep the good notes. ':first+' taps out a tune on the rail. ')+
        'Touch the stones in order.\n'+song.map((a,i)=>i<index?'✓':colors[a]).join('  ·  '),
        [...colors.map((c,i)=>['frog'+i,c+' · '+syllables[i],()=>{
          v.frog=i;frogFor=15;sound(notes([i]));
          bridge(i===song[index]?[...seq,i]:seq,i!==song[index]);
        }]),['hear','Listen',()=>sound(notes(song))],
        ['lead','Follow '+first,()=>{sound(notes(song));bridge(song);}]]
      );
    }
    function sky(){
      scene('At this end of the glass you can move the stars with a finger. '+first+' draws a crooked line. “Will you finish it?”',[
        ['stars0','Two long ears',()=>light(4,0,'The rabbit with one ear down. '+first+' holds the other ear up until the wind dies.')],
        ['stars1','Three points',()=>light(4,1,'An upside-down crown. A little water collecting in the rim.')],
        ['stars2','A long nose',()=>light(4,2,'The name on the brass plate says Great Bear. '+last+' has a pencil. Now it says Great Shoe.')]
      ]);
    }
    function cinema(hint=''){
      if(!switches)return light(5,1,'Six lights in two rows. Behind the glass somebody begins to sweep. '+first+' and the broom work out a small dance before the credits finish.',[
        ['curtain','Start the next show',()=>{
          switches=(offset%15)+1;
          v.switches=lights(switches);save();cinema();
        }]
      ]);
      const off=v.switches.map((b,i)=>b?'':i+1).filter(Boolean).join(', ');
      scene((hint||'Light all six windows for the usher. Each switch flips the lights on its label.')+'\nDark windows · '+off,[
        ...bulbs.map((mask,i)=>['switch'+i,'Flip '+v.switches.map((_,j)=>(mask>>j)&1?j+1:0).filter(Boolean).join(' · '),()=>{
          switches^=1<<i;v.switches=lights(switches);save();sound([3+i]);
          cinema();
        }]),
        ['hint','Ask '+last,()=>cinema('“Try '+bulbs.map((_,i)=>i).filter(i=>switches>>i&1)
          .map(i=>['the first','the second','the third','the fourth'][i]).join(', then ')+'.”')],
        ['aisle','One switch together',()=>{
          switches&=switches-1;v.switches=lights(switches);save();cinema();
        }]
      ]);
    }
    function wheel(){
      const labels=['Pearl','Cherry','Honey','Sky'];
      const chime=()=>sound(ring.map(i=>[0,4,7,12][i]));
      scene((ring.length===6?'The cars start to swing. Ring the tune or try another.':last+' leans out over the rail. “Give us a tune to go around to.” Tap up to six bells.')+
        (ring.length?'\n'+ring.map(i=>labels[i]).join(' · '):''),[
          ...(ring.length<6?labels.map((c,i)=>['bell'+i,c,()=>{
            ring.push(i);save();sound([[0,4,7,12][i]]);wheel();
          }]):[]),
          ring.length&&['undo','One back',()=>{ring.pop();save();wheel();}],
          ring.length&&['play','Ring the tune',()=>{
            chime();
            light(6,ring[0]%3,'Each time the wheel goes around, one more car joins in. The little boy stands up to conduct. '+first+' bows.',[
              ['listen','Another turn',chime],['change','Change the tune',wheel]
            ]);
          }]
        ]);
    }
    function lightsOut(i){
      v.end=true;v.carrier=i;
      const hand=i?name(i)+' sets':'You set';
      const home=stops[2]===1?'A star noodle is stuck to the side of the little bowl.':stops[2]!=null?'Somebody has put the little soup bowl by the step.':'On the step, the empty saucer of a cat.';
      const found=[...new Set([...(read().with||[]),...keys])].filter(k=>FarmSkyHands.keys.includes(k));
      save({with:found});
      light(7,i,hand+' the lantern by the door. '+home+'\nAn upstairs window slides up. “Are you nearly here?”',[
        ['answer','“Just turning the corner.”',()=>scene(
          'A face pulls back from the window. Another lamp comes on, a little farther down the block. And another.\n'+
          (keys.length===1?'You walk '+first+' home. Halfway there, '+first+' turns around to walk you home.':'You walk '+first+' home. '+first+' walks '+last+' home. '+last+' walks you home.')+
          (ring.length?'\nSomebody upstairs is trying to play your tune on the radiator.':''),[
            ['again','Go around the corner',()=>{if(ring.length)sound(ring.map(i=>[0,4,7,12][i]));walk(1);}],
            ['wait','Stand a minute',()=>scene(lines.map(q=>q[1]).join('\n'),[leave])]
          ])]
      ]);
    }
    function house(){
      if(stops[0]==null)return scene('On the step, an empty hook. “For the lantern from the last tram.”\nThe shelter is just around the corner.',[
        ['find','Go to the shelter',()=>walk(1)]
      ]);
      scene('“It says for the last person walking home. But if I walk you home, then who walks me?”\n'+
        (stops[7]==null?'Try the porch.':'The curtains move. They remember who left the light on.'),[
          ['you','Leave a light for '+first,()=>lightsOut(0)],
          ...companions.map((k,i)=>['offer'+i,'Let '+k+' carry it up',()=>lightsOut(i+1)])
        ]);
    }
    const stations=[tram,wash,soup,()=>bridge(),sky,()=>cinema(),wheel,house];
    function act(){
      if(v.ride)return alight();
      if(going)return stop();
      if(mode!=='walk')return street();
      if(v.active==null)return scene('“Is it following you or me?”\n'+last+' takes two steps backward. The moon floats above the same lamppost.',[
        ['together','Go together',()=>{guided=true;walk(me.facing);}],
        ['pass','Hold the lantern',lift()[2]]
      ]);
      stations[v.active]();
    }
    button('left').onclick=()=>walk(-1);
    button('right').onclick=()=>walk(1);
    button('hop').onclick=hop;
    button('do').onclick=act;
    screen.onclick=ev=>{
      const bounds=screen.getBoundingClientRect();
      const x=(ev.clientX-bounds.left)/bounds.width;
      if(going)hop();
      else if(x<.27)walk(-1);
      else if(x>.73)walk(1);
      else act();
    };
    wrap.addEventListener('keydown',ev=>{
      if(ev.ctrlKey||ev.altKey||ev.metaKey)return;
      const command={ArrowLeft:()=>walk(-1),ArrowRight:()=>walk(1),ArrowUp:hop,ArrowDown:act,KeyA:act,KeyJ:hop}[ev.code];
      if(!command)return;
      ev.preventDefault();ev.stopPropagation();
      if(!ev.repeat)command();
    });
    street(cast+' · '+(v.active===0?(v.end?'The cat has a ticket. Sit on the bench and look up.':'Sit by the cat at the last tram or pick an arrow to walk a block. Hop over each puddle to catch its star.'):tips[v.active]));
    screen.focus({preventScroll:true});
    animate(root,(_,n,d)=>{
      if(!root.isConnected||!root.closest('dialog')?.open||document.hidden)return;
      tick();
      FarmLongWayArt.paint(d,quiet?0:time++,v);
    },40);
  }
  return {start};
})();
