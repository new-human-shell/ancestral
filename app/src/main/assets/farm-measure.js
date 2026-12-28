/* A door into the baths from the first book. All the signs point back
   to the hanging key. It works even when the clock at home is stopped. */
'use strict';
window.FarmMeasure=(()=>{
  const S=FarmMeasureState,H=FarmMeasureHand,M=FarmMeasureMachines,C=FarmMeasureCast,J=FarmMeasureCases;
  const B=FarmMeasureBench,L=FarmMeasureLab,P=FarmMeasurePaper,D=FarmMeasureSound,A=FarmMeasureArt;
  const T=FarmMeasureBell,W=FarmMeasureBath,R=FarmMeasureRide,Y=FarmMeasureYard;
  const {page,date,ribbon,text,fine,slip,speak,status,grid,buttons,put}=H;
  const ledger=['The night ledger','measure-ledger','ledger'];
  const repairs=['See the repair tickets','measure-jobs','jobs'];
  const intro=['Which end do I start at?','measure-intro','intro'];
  const music=['The chime cupboard','measure-chimes','chimes'];
  const views=['The seven windows','measure-windows','windows'];
  const secret=['Things to do after hours','measure-after','after'];
  const shelf=['My experiments','measure-notebook','notebook'];
  function enter(){
    const s=S.read(),planks=FarmLife.get('books',{}).math?.word;
    if(planks&&planks!==s.trace.planks){s.trace.planks=planks;S.write(s);}
    if(!s.on){
      s.on=true;S.note(s,'A very little door opened in the side of a book.','first');S.write(s);
      S.award('enter','A little way into Burn Math Class there’s a night school with the lights still on.');
    }
    return s;
  }
  function arrive(){
    const s=enter(),more=S.known(s)>0||Object.keys(s.visits).length>0;
    const first=s.trace.planks;
    page(S.title,
      (more?date(s)+text('The number on the key is the same as before. The light behind the glass is different.')+
        ribbon(S.known(s)+' instruments',S.jobs(s)+' repairs   ·   '+S.lampsOn(s)+' lamps'):
        text('There’s a key on the page. You tip the Book up and it falls into your hand, warm from somebody else’s pocket.')+
        slip('Author','Just over the bridge. If anyone asks, you’ve come to look at the machines.')+
        (first?fine('On the back of the key somebody has written “'+first+'.”'):''))+
      fine('A walk inside Burn Math Class. The clock in the baths runs only here.'),[
        [more?'Walk into the baths':'Turn the key',H.walk('hall'),'enter','The tiled hall'],
        more?H.next(s):['Try the first machine',()=>B.begin(0,0),'first','Two sets of footprints'],
        H.rooms,intro,H.guide,H.map,H.sound(arrive),H.books
      ],{kind:'arrival',h:108,alt:'A red tram above a canal. Seven lamps hang from the baths. An immense wooden wheel rises beside them.'});
  }
  function welcome(){
    const s=enter();
    page('No previous experience',
      slip('Reader','Where’s the bit that tells us what the marks mean?')+
      text('The Author turns the book upside down and shakes it. A bent nail and a few drops of water come out. Mathematics puts them straight to work.')+
      slip('At any bench','Try moving the pieces. Tap the drawing or use the buttons. When you get the little machine to do its trick, name it. The symbols can wait.')+
      slip('Out in town','Take your invention to either neighbor at the bench. When you fix something, choose what stays in the room. A lamp comes on over the water.')+
      slip('If you get stuck','Ask for one move, undo any step, or read the note beside the machine. Everything waits on its own bench when you leave.')+
      fine('One repair with each invention brings out the midnight wheel. There’s more under the floor if you take on all fourteen.'),[
        H.next(s),H.rooms,H.map,H.guide,H.sound(welcome),H.back
      ],'note');
  }
  function guide(){
    const s=enter(),n=S.lampsOn(s),k=S.present();
    page('The hanging key',
      date(s)+ribbon(S.known(s)+' of 7 instruments',S.jobs(s)+' of 14 repairs')+
      text(!n?'Play with something. Give what you find a name. Take it out of the room and make it useful to somebody.':
        !S.canRide(s)?'There are '+(7-n)+' dark lamps left by the wheel. Each workshop lights one when its first repair is done.':
          !s.ride.home?'Seven lamps are on over the canal. The Book has kept a seat for you.':
            S.openBath(s)?'The little blue door under the wheel swings open. Someone is singing under the floor.':
              'In the middle of the room there’s a sound like water hitting the underside of a boat.')+
      (k?fine('You’re in '+S.label(k).replace(/^The /,'the ')+'. Close the key to go back to the floor.'):''),[
        H.next(s),H.rooms,H.map,H.people,repairs,H.tools,H.lab,secret,H.ride,H.time,ledger,H.sound(guide),intro,H.books,H.home,H.back
      ],{kind:'tools',h:96});
  }
  function after(){
    const s=S.read(),b=s.bell;
    page('After hours',date(s)+text('Every so often the porter takes another key off the hook. “You’re still here? Good. Have a look at this.”'),[
      [...FarmMeasureLetter.link,s.ride.home?'How wide is the Book?':'Above the wheel'],
      [...T.link,b?.won?'A song on the roof':b?.live?'A walk is underway':'One trip through every arch'],
      [...C.link,C.passed(s)+' / 7 appointments'],
      [...H.wall,S.detours(s)+' / 7 objections'],
      [...FarmMeasureLantern.index,Object.keys(s.lantern?.kept||{}).length+' / 7 tracings'],
      [...views,S.tools.filter(t=>s.light[t.i]).length+' / 7 looks'],
      [...music,'Play the things you’ve mended'],
      [...R.down,S.openBath(s)?s.bath.done?'The song on the ticket':'The paper boats':'Collect all fourteen repair tickets'],
      [...H.night,s.rounds+' rounds'],
      [...shelf,s.papers.length+' on file'],H.ride,H.time,H.guide,H.back
    ],'evening');
  }
  function map(){
    const s=enter(),here=S.present();
    const root=page('Plan of the baths',
      date(s)+fine('Touch the plan or the places below to walk there. A lit star means you’ve done a repair in that room.')+
      grid('rooms',3)+status('where'),[
        S.openBath(s)&&['The old swimming bath',H.walk('below'),'below','Down from the wheel'],
        H.rooms,T.link,H.people,H.guide,H.books,H.back
      ],{kind:'map',k:here,h:128,alt:'Nine rooms. The tiled hall connects the middle of the building. The waterwheel is to the south.'});
    buttons(root,'rooms',S.floor.map((k,i)=>{
      const j=S.bench(k);
      return [S.houses[k][1],H.walk(k),'walk-'+k,j>=0?S.tools[j].title:S.label(k),here===k];
    }));
    const roof=T.roof(s,here);
    put(root,'where',text(here?'Here   ·   '+S.label(here):'Start anywhere. The hall is in the middle.')+
      (roof?fine('Over the roof   ·   '+S.label(roof)):'')+
      (s.bell?.live?slip('The closing bell','The walk has reached '+S.label(S.floor[s.bell.path.at(-1)])+'. Follow the next fresh arch to keep ringing.'):''));
    H.touch(root,(x,y)=>{
      const j=Math.round((x-102)/59)+1,i=Math.round((y-60)/37)+1;
      if(i>=0&&i<=2&&j>=0&&j<=2)H.walk(S.floor[3*i+j])();
    });
  }
  function time(){
    const s=enter(),v=S.watch(s),n=S.night(s);
    const hopes=[
      'High up on the glass wall the sun is the color of a penny. Someone starts a shift at each of the seven benches.',
      'There’s a long row of warm windows on the embankment. Each is lighting up a different office in the rain.',
      'A tray goes clattering over the floor. Behind it come the people who brought supper.',
      'The last tram lights the whole sky on its way over the bridge. Three doors shut almost together.',
      'One last jug is going around the desks. The only person who can reach the shelf has gone to put on a coat.',
      'At the stroke of midnight the whole big building gives a little shake. A penny drops out of a crack and spins across the tile.',
      'The porter comes in with a piece of chalk and draws a circle around one chair. Half an hour later somebody sits in it.',
      'For a few minutes all the stars in the sky are lined up on the rail. Then the first tram goes through.'
    ];
    const next=M.list(8).map(i=>i+1);
    page(S.lamps[v],date(s)+text(hopes[v])+
      fine('Your clock at home keeps its own time. Here a bell goes by when you first make an instrument or finish a new repair. You can wait for a bell anytime.'),[
        ...next.map(i=>{
          const a={...s,clock:s.clock+i},j=S.watch(a),other=S.night(a)>n;
          return [S.hour(j)+'   ·   '+S.lamps[j],()=>{
            D.key(2,j);S.step(s,i);time();
          },'wait-'+i,other?'Night '+S.night(a)+'   ·   '+S.climate(a):i===1?'Next bell':i+' bells'];
        }),
        H.people,C.link,H.map,H.guide,H.back
      ],'evening');
  }
  function jobs(){
    const s=enter();
    page('The repair tickets',
      ribbon('Two neighbors per bench',S.jobs(s)+' / 14')+
      text('Call on either person first. They’ll wait while you work out how to do it. Each finished ticket keeps the detail you chose.'),[
        ...S.crew.map(k=>{
          const i=S.index(k),j=S.crew.indexOf(k)%2+1;
          return [(s.jobs[k]?'✓ ':'')+C.name(k),()=>J.visit(i,j),'job-'+k,J.at(i,j).name];
        }),
        H.rooms,H.people,S.openBath(s)&&R.down,H.ride,H.guide,H.back
      ],'note');
  }
  function notes(){
    const s=S.read();
    page('The night ledger',
      date(s)+ribbon(s.notes.length+' entries','The last forty-two')+
      s.notes.map(q=>slip('Night '+(1+Math.floor(q.time/8))+'   ·   '+S.hour(q.time%8),q.line)).join(''),[
        repairs,H.tools,shelf,H.guide,H.back
      ]);
  }
  const sights=[
    ['The bridge','The lamp in the near window and the lamp on the other bank are the same size if you stand just here.',
      'Erin covers one with her hand and asks whether you’d like to buy the other. When you move a step to the right it has become the moon.'],
    ['A very old bicycle','The front wheel of the bicycle on the wall is so big you’d have to get on from the roof.',
      'In the rim someone has scratched a number of little marks. Each one says where the road would have to start if you wanted to get off at the front door.'],
    ['A turn of the drum','A red sock on the other side of the round window is going up and down. A blue one is going round and round.',
      'You wait until the glass stops turning. The red sock is stuck to the outside of the door. It’s the reflection of your hand going up and down that you’ve been counting.'],
    ['On the air','An announcer on the radio says it’s one minute to midnight. Over the music somebody in the studio can be heard winding a clock.',
      '“Here’s the same song at twice the speed,” she says. Out of the little speaker comes a perfectly recognizable, extremely small train.'],
    ['A blank page','From this angle a page racing up the shaft looks as if it’s standing still. All the bricks and pipes are going down.',
      'Under a very thin blue line there is a note in pencil. WOULD THE PERSON MOVING THE BUILDING PLEASE STOP.'],
    ['Two cups','There are two cups under the same tap. One of them is wide enough to put a saucer in. The other is practically a chimney.',
      'After a minute the high one looks like it’s winning. After two minutes you tip each cup into its own little glass. The glasses come out exactly even.'],
    ['A bright point','A tiny scratch on the smoked glass stays in the same place while the wheel behind it goes round and round.',
      'You move a little. So does the scratch. Someone has been holding a star very still at the far end of town.']
  ];
  function windows(){
    const s=S.read(),all=S.tools.every(t=>s.light[t.i]);
    page('The seven windows',
      text('Little things are going on at the backs of the workshops. There’s just room to put an eye to the glass.')+
      (all?slip('A reflection','The glass is warm. There is one more person on this side of it.'):fine('Walk to the window in a room, or go straight there.')),[
        all&&['This side of the glass',eighth,'last'],
        ...S.tools.map(t=>[(s.light[t.i]?'✓ ':'')+sights[t.i][0],()=>H.visit(t.k,'window'),'look-'+t.i,t.title]),
        music,secret,H.map,H.guide,H.back
      ],'evening');
  }
  function look(i){
    const s=S.read(),t=S.tools[i],view=sights[i],old=s.light[i];
    if(!old){s.light[i]=s.clock+1;S.write(s);D.key(i,i);}
    const all=S.tools.every(t=>s.light[t.i]);
    const next=S.tools.find(t=>!s.light[t.i]);
    page(view[0],date(s)+text(view[1])+text(view[2])+
      (old?fine('The first time you looked was on night '+(Math.floor((old-1)/8)+1)+'.'):''),[
        all&&['This side of the glass',eighth,'last'],
        ['Repeat this sound',()=>D.call(i,true),'play',S.tool(s,i)],
        next&&['Next window',()=>H.visit(next.k,'window'),'next',next.title],views,H.desk(i),H.map,H.guide,H.back
      ],{kind:'high',i,h:122,custom:a=>R.summit(a,s,i)});
  }
  function eighth(){
    const s=S.read();
    if(!S.tools.every(t=>s.light[t.i]))return windows();
    if(!s.stubs.look){
      s.stubs.look=true;S.note(s,'In the eighth window the Book saw the person who was holding it.');S.write(s);
    }
    page('Uncommonly large',
      text('If you bring your face right up to the glass the whole picture darkens. The little person on the other side is holding up two hands, as far apart as they will go.')+
      slip('The Book','I think it’s a reader. It’s certainly got the right number of eyes.')+
      text('On the reverse of the page the same two hands are measuring the distance between your eyes. Underneath in small print someone has written AT LEAST THIS MUCH.'),[
        ['Let it see me',()=>{s.stubs.seen=true;S.write(s);chimes();},'see'],
        H.wall,H.rooms,H.guide,H.back
      ],{kind:'high',h:120,custom:a=>R.summit(a,s,7)});
  }
  function chimes(){
    const s=S.read(),opened=S.tools.filter(t=>s.learn[t.i]);
    if(!opened.length){
      page('Music in the gears',text('Seven hooks at the back of a little cupboard. The brass labels have been rubbed smooth.')+
        slip('The Book','There ought to be something hanging from every one of these. Do you happen to know a musician?'),[
          ['The string on the balcony',()=>B.begin(3,0),'sing'],H.rooms,H.guide,H.back
        ],{kind:'bench',i:3});
      return;
    }
    const tune=s.house.tune??=[];
    const root=page('Music in the gears',text('Tap an instrument to hang it on the little rail. Leave a gap for the water. The wheel can play a line of up to sixteen bells.')+
      status('strip')+grid('rack',3)+grid('playback')+status('song'),[
        ['Hear the repairs',()=>D.chorus(true),'chorus','The route you took through town'],views,H.tools,H.guide,H.back
      ],{kind:'tools',h:93});
    function draw(){
      S.write(s);
      put(root,'strip',ribbon(tune.length+' / 16 bells',s.sound?'Sound on':'Quiet')+
        (tune.length?text(tune.map(i=>i===-1?'·':S.tool(s,i)).join('   ')):fine('Tap a bell. The name you gave it comes with it.')));
      buttons(root,'rack',[
        ...opened.map(t=>[S.tool(s,t.i),()=>add(t.i),'add-'+t.i,'',null,tune.length===16,t.i]),
        ['Rest',()=>add(-1),'rest','',null,tune.length===16]
      ]);
      buttons(root,'playback',[
        ['Play my line',()=>{song();draw();},'play','Turn on sound',null,!tune.length],
        ['One off',()=>{tune.pop();draw();},'undo','Last bell',null,!tune.length],
        ['Turn it round',()=>{tune.reverse();draw();},'reverse','Back to front',null,!tune.length],
        [s.sound?'Mute':'Try the sounds',()=>{D.enable(!s.sound);draw();},'sound']
      ]);
      put(root,'song',fine(s.stubs.seen?'A very small person at the window is conducting with both hands.':'Names travel with the bells. Rename an invention and the label on the rail will change too.'));
    }
    function add(i){
      if(tune.length>=16)return;
      tune.push(i);if(i>=0)D.call(i);draw();
    }
    function song(){
      const notes=[0,2,4,7,9,12,14];
      D.play(3,tune.map(i=>i<0?null:D.freq(notes[i]+(s.learn[i]?.glyph===2?12:0))),.224,true);
    }
    draw();
  }
  function locals(area){
    if(!S.has(area))return [];
    return C.here(S.read(),area.slice(8)).map(C.actor);
  }
  function meet(person){
    if(!S.crew.includes(person?.measure))return;
    C.meet(person.measure);
  }
  function use(target){
    const k=target.measure||S.present(),i=S.bench(k),id=target.id;
    if(k==='below'&&!S.openBath(S.read()))return W.pool();
    if(i>=0){
      if(id==='window')return look(i);
      if(id==='bench')return B.desk(i);
      if(id==='first'||id==='second')return J.visit(i,id==='first'?1:2);
    }
    const doors={key:guide,map,bell:T.panel,rack:P.box,wall:P.wall,lab:L.lab,people:C.directory,ride:R.dock,
      chimes,orders:L.round,water:W.pool,boats:W.pool,mirror:()=>H.open('measure-reflect'),free:()=>W.run(-1),
      song:W.inside,book:()=>H.open('math')};
    (doors[id]||guide)();
  }
  FarmLife.register({'measure-arrive':arrive,'measure-intro':welcome,'measure-guide':guide,'measure-after':after,
    'measure-map':map,'measure-time':time,'measure-ledger':notes,'measure-jobs':jobs,'measure-windows':windows,
    'measure-chimes':chimes});
  return {has:S.has,make:Y.make,locals,meet,use,summary:S.summary,arrive,guide,map,time,jobs,look,windows,after,chimes};
})();
