/* Orla's lift. A hand winch with inertia and a second way of getting
   upstairs. The brake, the stepper and Orla reach the same windows. */
'use strict';
window.FarmLiftWinch=(()=>{
  const G=()=>FarmLift,A=()=>FarmLiftArt,D=()=>FarmLiftLandings,H=()=>FarmLiftRoom;
  const ink='#211c33',plum='#4d2940',gold='#ffda76',ivory='#fff1c5',white='#ffffe9',
    amber='#e89c52',tomato='#f66545',red='#b93947',brass='#c38b4f',brandy='#82413b',
    pine='#224260',sea='#34766f',pool='#64c5ce',mist='#b9f5d9',shade='#241e346e';
  const letters=['A','B','C'];
  // A bell can be rung from either side of a shut freight door.
  // Each group has a little beginning, middle and end on its own.
  const windows=[
    [
      ['The price of a piano','nita',0,'paper',
        'A woman at the kiosk has come out to see what was making that noise. Nita holds the door of the truck so she can see the piano.',
        'Nita holds up four fingers and makes a zero with her other hand.',
        'The woman looks delighted. She disappears inside and comes out with a copy of the paper for herself.'],
      ['Music for people in lifts','mark',1,'record',
        'Mark has the sound off. He’s doing that thing with his hands where you can see what the man on the record is playing.',
        'He comes in on the wrong beat and has a wonderful time getting out of it.',
        'He catches the two notes like a pair of glasses dropped from a window.'],
      ['An extra ride','small',1,'bench',
        'A little girl sits on the bench outside the music room. Her feet are going back and forth. The bench is just low enough to hear both heels hit.',
        'She tucks one leg up under her. You get the other heel.',
        'Both heels. She waits to see if you can do it again.']
    ],[
      ['The lining','five',2,'thread',
        'There’s a hand sticking out through the hole in the pocket of the moving blanket.',
        'One finger pokes up.',
        'One finger pokes up. The other finger takes some doing.'],
      ['How long is a page?','mei',2,'paper',
        'Mei has the tail end of a long sheet of paper. It goes in front of one window and out of the next.',
        'Mei makes a mark on the paper. Some of it comes back the other way.',
        'She makes two marks, just far enough apart to be a little doorway.'],
      ['Under the desk','ramya',3,'thread',
        'The other end of the long sheet of paper comes up through a hole in the desk. Ramya has been winding it up around a spool of thread.',
        'She lets go long enough for you to see the instructions for making a spool.',
        'She lets it go. An awful lot of small drawings of shoes go past.']
    ],[
      ['A coin in the rain','jing',4,'cup',
        'Jing has set a cup on the sill to catch a drip. It’s making a lively little sound. She fishes a coin out of the bottom of it.',
        'She puts the coin back in. Now you have the same note.',
        'She shifts the cup to one side. Part of the drip lands on the desk.'],
      ['What’s on the far side?','mika',5,'cloth',
        'A round hole in the frost. A person on the other side is drawing something on the glass with the side of her thumb.',
        'It’s a picture of the back of your head.',
        'It’s a picture of the two of you trying to see what the other one looks like.'],
      ['One minute hand','jing',4,'clock',
        'There’s a clock in this window. Jing watches the minute hand go by. In the next window a mitten moves at exactly the same speed.',
        'She raises her hand to the height of the mitten. You can see all the way through the building.',
        'She catches the minute hand with her thumb. The mitten goes on.']
    ],[
      ['The gap in the weather','breezy',6,'cup',
        'In the few seconds between the weather and the first announcement, Breezy blows on her coffee.',
        'She turns the microphone on. It’s windy in town this morning.',
        'She has to make two attempts to get through the word overcast.'],
      ['Was that us?','eight',6,'clock',
        'From a long way down the platform, Luna can hear the names of all the places the tram will pass on its way to the end of the line.',
        'She turns to somebody beside her. She seems to have got the answer she wanted.',
        '“Two more,” she says, and she is precisely right.'],
      ['A good seat','mavis',7,'bench',
        'The last bus of the night is lit up and empty. Mavis is sitting in about the sixth seat back. She has her arm out the window.',
        'Mavis pulls the cord. The door at the back of the bus opens.',
        'The driver leans out to see who wants to go home. Mavis points up.']
    ],[
      ['An ordinary knot','nellie',8,'thread',
        'Nellie is on the wharf asking every grownup who goes past if they know how to tie a bow.',
        'A man bends down and takes hold of a piece of blue ribbon. Nellie takes hold of the other end.',
        'A woman points to her shoes. Nellie gets down on the planks to have a look.'],
      ['The harbor bell','moss',9,'cup',
        'Moss has the little brass cup upside down on the edge of the pier. There’s a boat coming in.',
        'He hits it with a spoon. It sounds surprisingly big.',
        'He gets the second note on a piling. The boat answers with a very deep third.'],
      ['The long way','older',9,'cloth',
        'A grown woman on the same wharf is showing somebody how to tie a bow. It looks quite difficult the way she does it.',
        'A piece of blue ribbon goes fluttering off down the water.',
        'She points at her shoes. There are two little lengths of blue ribbon at the top of each one.']
    ],[
      ['Wind in the washing','debbie',10,'cloth',
        'A towel is making a very good sail. Debbie is having some trouble getting it off the line without losing the whole line.',
        'She gets the towel off. It goes out of sight. She puts her other hand out and gets it back.',
        'Off come the two clothes pegs and away goes the bed sheet.'],
      ['An unusually good view','danielle',11,'clock',
        'Behind the face of the clock in the arcade, a woman is looking out through a number six.',
        'She wipes a thumb mark off the glass and there’s a small ship coming right at her.',
        'When she gets to the next number there’s a ship on either side of her.'],
      ['At the top of the sea','debbie',10,'record',
        'A whale comes level with the lift. There’s time to see the little red umbrella reflected in its eye.',
        'The sound comes back first. The little red umbrella follows it.',
        'For the length of time it takes a whale to turn round, you are looking at two little red umbrellas.']
    ],[
      ['The empty lawn','susie',12,'bench',
        'There’s a chair on the lawn and a picture of a bicycle on the screen. Susie can hear you, but the beam of the projector is right in her eyes.',
        'She waves in more or less the right direction.',
        'She puts one hand up to shade her face. It cuts out the entire front wheel.'],
      ['Where it goes','campbell',13,'paper',
        'Campbell has drawn a map of the neighborhood on the back of a notice. A little pencil line goes all the way round to the back of the same house.',
        'One more small circle. Somebody always goes round again.',
        'Two dots by the same house. There is quite a bit of time between them.'],
      ['A lift home','gage',13,'bike',
        'The front wheel of a bicycle appears at the window. The owner of the bicycle, who’s been coming up the stairs, is a little way behind.',
        '“Thanks.” He leans the bike against the gate long enough to change hands.',
        '“I know.” He looks up the stairs. “I’m quite enjoying this.”']
    ],[
      ['By the stage door','fifteen',14,'paper',
        'On a folding chair outside the gym there’s a piece of music, face down. Luna has come back to turn it over.',
        'She leaves it where it is so you can read it.',
        'She folds it in half with the music on the outside.'],
      ['The spare hands','driver',0,'key',
        'Orla is having some difficulty getting the passenger door of the little truck open. She has a lunch bag in one hand and two keys in the other.',
        'She lets you see what’s written on the keys. Both say SPARE.',
        'There is a third key in her pocket. She’s going to have to put the lunch down.'],
      ['Before you came over','luna',16,'bench',
        'Twenty minutes before eleven. In an apartment above the music room Luna is moving a low bench very carefully out of the sun.',
        'She looks up. She pulls the bench back a little.',
        'She sits down, moves up to one end of it, and tries again.']
    ]
  ];
  const distances=[
    [58,184,314,394],[69,213,347,417],[86,211,366,454],[72,228,382,511],
    [81,264,421,493],[96,254,432,557],[76,253,458,601],[83,281,479,618]
  ];
  const saved=f=>G().read().runs?.[f]||{seen:0,sound:0};
  const struck=(q,j)=>(q.sound>>(2*j))&3;
  const count=q=>[0,1,2].filter(j=>G().lit(q.seen,j)).length;
  const answer=(q,j,bells)=>({...q,seen:q.seen|1<<j,sound:(q.sound&~(3<<(j*2)))|bells<<(j*2)});
  function tune(){
    return windows.map((_,f)=>{
      const q=saved(f),m=[0,1,2].map(j=>struck(q,j));
      if(!m.some(Boolean))return null;
      return ([2,0,4,1,3,5,3,0][f]+m[0]+2*m[1]-m[2]+8)%8;
    });
  }

  const width=248,height=173,center=79;
  function prop(a,what,x,y){
    const d=A();
    if(what==='key'){d.bag(a,x+13,y);d.key(a,x-12,y-4);return;}
    if(what==='paper'){d.sheet(a,x-20,y-32,41,34);d.notes(a,x-15,y-9,4);return;}
    if(what==='clock')return d.clock(a,x,y-21,20);
    if(what==='cup')return d.mug(a,x,y-1,pool);
    if(what==='bench')return d.bench(a,x,y,63,true);
    if(what==='bike')return d.desk(a,x,y,13);
    if(what==='record')return d.goods(a,x,y,0,0);
    if(what==='thread'){
      d.goods(a,x-12,y,1,2);d.goods(a,x+12,y,1,3);a.line(x-13,y-10,x+10,y-8,pool,2);
    }
    if(what==='cloth'){
      d.table(a,x,y,70);a.box(x-25,y-24,42,20,pool,ink,mist);
      for(let k=0;k<3;k++)a.r(x-20+13*k,y-23,3,18,ivory);
      a.r(x-25,y-9,43,2,gold);
    }
  }
  function picture(a,n,f,j,bells=0){
    const d=A(),[,k,i,thing]=windows[f][j],{r,e}=a;
    d.view(a,i);r(0,90,248,34,brandy);r(0,95,248,3,brass);
    for(const x of [12,236])d.column(a,x,0,125);
    const face=f===5&&j===2?'up':'down';
    d.figure(a,k,75,113,3,face);
    if(['bench','bike','cloth'].includes(thing))prop(a,thing,168,110);
    else{d.table(a,168,112,75,24);prop(a,thing,168,88);}
    r(0,113,248,12,plum);r(0,115,248,2,brass);
    r(0,0,248,4,plum);r(0,3,248,1,brass);
    for(let u=0;u<2;u++){
      const x=117+15*u,hot=u<bells;
      e(x,14,7,7,ink);e(x,14,5,5,hot?gold:brandy);e(x,14,2,2,hot?white:plum);
      if(hot){
        d.glow(a,x,14,6);
        const y=(n+4*u)%9;
        a.line(x-3,25+y,x+3,25+y,gold);
      }
    }
  }
  function strip(f){
    const d=A(),bottom=distances[f][3],h=bottom+250;
    const c=Object.assign(document.createElement('canvas'),{width:125,height:h}),a=FarmPlacesArt.kit(c);
    const {r,line:l}=a;
    r(0,0,125,h,ink);
    for(let y=0;y<h;y+=21){
      for(let x=0;x<125;x+=42){
        l(x,y,x+23,y+21,plum,3);l(x+23,y+21,x+42,y,plum,3);
      }
      r(0,y,125,2,pine);
    }
    for(let j=0;j<3;j++){
      const y=bottom+120-distances[f][j],mini=Object.assign(document.createElement('canvas'),{width:248,height:122});
      picture(FarmPlacesArt.kit(mini),0,f,j);
      a.d.drawImage(mini,0,y-52,125,80);
      r(0,y+27,125,7,brandy);r(0,y+27,125,1,gold);
      r(0,y-54,125,3,brass);r(0,y-53,125,1,ivory);
    }
    r(0,41,125,78,sea);
    d.board(a,61,95,'ARRIVAL',pine);
    return c;
  }
  function paint(a,u,band){
    const {r,e,box:b,text:t}=a,d=A(),{f,h,v,seen,land,slow}=u;
    const m=distances[f],total=m[3],y=center;
    const where=near(u),room=where!==-1;
    const c=room?gold:ivory,run=land?tomato:v?pool:ivory,z=Math.round(h);
    r(0,0,width,height,ink);
    a.d.drawImage(band,0,total+120-z-y,125,145,74,0,125,145);
    // Faint rungs move past the fixed car. The moving gold tooth
    // is at the predicted stop for a brake pull made right now.
    for(let j=z%16-16;j<147;j+=16){
      r(2,j,63,14,plum);r(4,j+2,57,2,brandy);r(13,j+6,2,1,brass);
    }
    for(const x of [8,64,198])d.rope(a,x,11,130);
    for(const x of [6,72,196,240])d.column(a,x,0,146);
    for(const j of [0,1,2]){
      const v0=y+z-m[j];
      if(v0<-36||v0>155)continue;
      const on=G().lit(seen,j),nearby=j===where;
      r(53,v0-11,21,23,on?'#33917c':nearby?gold:amber);
      r(54,v0-10,18,21,nearby?sea:ink);
      t(63,v0-2,letters[j],nearby?white:gold);
      if(on)d.halo(a,183,v0-18);
      if(nearby)d.glow(a,104,v0,9,gold);
      r(75,v0,119,1,nearby?gold:'#ffd77e8a');
    }
    b(9,24,48,67,pine,ink,brass);
    d.grille(a,10,27,45,60,sea);
    d.piano(a,34,84,true,41);
    r(6,86,56,5,brandy);r(6,87,56,1,amber);r(13,83,41,1,c);
    for(let j=-6;j<=6;j++)r(56,y+j,7-Math.abs(j),1,c);
    d.pulley(a,35,36,h*.05,11);
    for(let j=0;j<3;j++){
      const hot=G().lit(seen,j);
      e(17+j*18,108,8,8,ink);e(17+j*18,108,7,7,hot?gold:pine);
      t(17+j*18,106,letters[j],hot?ink:white);
    }
    t(35,126,slow?'STEPS':('PULLS '+u.pulls),ivory);
    // Forecast marker follows the cage. Brake early while coasting.
    let pin=Math.round(y-stopFrom(u));
    r(56,pin,19,2,tomato);r(69,pin-1,5,4,ivory);
    r(210,15,18,119,'#25334b');r(217,16,2,118,pool);
    for(let j=0;j<3;j++){
      const my=131-Math.round(m[j]/total*111);
      r(211,my-1,15,3,G().lit(seen,j)?mist:amber);
    }
    const my=131-Math.round(h/total*111);
    r(207,my-2,23,5,ink);r(207,my-1,23,3,gold);
    r(0,0,width,14,ink);r(0,13,width,1,brass);
    t(37,5,'LIFT '+(f+1),gold);
    const word=slow?'STEP MODE':land?'BRAKING':v>0?'GOING UP':v<0?'DOWN':'AT REST';
    t(125,5,word,run);t(214,5,z+'-'+total,ivory);
    r(0,142,width,31,plum);
    const cmds=[slow?'UP 12':'PULL',room?'RING':'BRAKE',slow?'DOWN 12':'DOWN'];
    for(let j=0;j<3;j++){
      const x=4+81*j;
      b(x,146,78,23,j!==1?pine:room?gold:red,ink,j===1?ivory:pool);
      t(x+39,155,cmds[j],j===1&&room?ink:white);
    }
  }

  const end=f=>distances[f][3];
  const braking=132;
  const stopFrom=u=>u.v*Math.abs(u.v)/(2*braking);
  const near=(u,stop=u.h+stopFrom(u))=>distances[u.f].slice(0,3).findIndex(p=>Math.abs(p-stop)<=11);
  const actor=()=>H().fx('tap',5,.5);
  const live=f=>{
    const s=G().read();
    return f<7&&s.begun&&s.floor===f&&s.step===2*f+2&&Number.isInteger(s.waiting);
  };
  function begin(f,slow){
    const q=saved(f);
    return {f,h:0,v:0,seen:0,slow,land:false,pulls:0,bells:q.sound};
  }
  function beat(u,dt){
    const decel=u.land?braking:8;
    const time=Math.min(dt,Math.abs(u.v)/decel),before=u.v;
    u.v=Math.sign(before)*Math.max(0,Math.abs(before)-decel*time);
    u.h+=(before+u.v)*.5*time;
    if(u.h>=end(u.f)){u.v=0;u.h=end(u.f);return 1;}
    if(u.h<0){u.h=u.v=0;return -1;}
    return 0;
  }
  function cue(u){
    const j=near(u),m=distances[u.f],position=Math.round(u.h);
    const left=m.slice(0,3).findIndex((v,i)=>v>position&&!G().lit(u.seen,i));
    return (j>=0?'Window '+letters[j]+' · Ring here.':left>=0?
      letters[left]+' in '+(m[left]-position)+' · '+(u.slow?'Tap Up to climb.':'Pull again or brake.'):
      'The next landing is at '+end(u.f)+'.')+' Height '+position+'.';
  }
  function name(f){return D().floors[f].name;}
  function list(){
    const g=G(),whole=windows.reduce((n,_,f)=>n+count(saved(f)),0);
    g.page('Through the glass',g.card('cross',{f:g.stage()},170),[
      'The people whose windows face the well can tell who’s coming up by the sound the brake makes.',
      '“They can hear the bell, too,” says Orla. “I like to say hello.”'
    ],[
      ...windows.map((_,f)=>[name(f),()=>start(f,!live(f)),'winch'+f,
        ['Ride '+(f+1),count(saved(f))+' windows',live(f)?'The piano is here':''].filter(Boolean).join(' · ')]),
      whole&&['Try the bell part at the piano',()=>H().keys(),'piano'],
      ['Back to the freight pass',g.directory,'pass'],g.returnTo(),g.close
    ],whole+' of 24 windows · The moves on the rail can wait.','hoist');
  }
  function start(f,practice=true){
    const g=G(),r=saved(f),has=count(r),n=has||0;
    if(!practice&&!live(f))return list();
    const other=practice?g.track(f):g.read().waiting;
    const mode=slow=>()=>run(begin(f,slow),practice);
    const choices=[
      ['Run the brake by hand',mode(false),'ride','Pull to climb · Brake to stop'],
      ['One click at a time',mode(true),'steps','The same ride in steps of twelve · No timer']
    ];
    if(g.quiet())choices.reverse();
    g.page('Ride '+(f+1),g.card('aboard',{i:other},125),[
      'Up past three windows. Bring a brass bar level with the white tooth by the cage. When the brake turns gold, ring the bell.',
      'Each pull gives the lift a push. Down lets you go back. Orla will take you straight to a window if you ask.'
    ],[
      ...choices,
      ['Orla at the controls',()=>guide(begin(f,true),practice),'orla','Visit any of the three windows'],
      ...windows[f].map(([title],j)=>g.lit(r.seen,j)&&[title,()=>peek(begin(f,true),practice,j,true),'read'+j,
        letters[j]+' · '+(struck(r,j)===2?'Two rings':'One ring')]),
      !practice&&['Straight to the landing',()=>g.arrived(f),'arrive'],
      practice&&['Out onto this landing',()=>g.visit(f),'doors'],
      ['All eight rides',list,'rides'],g.returnTo(),g.close
    ],name(f)+' · '+n+' of 3'+(r.best?' · All three in '+r.best+' pulls':''),'hoist',160);
  }
  function guide(u,practice){
    const g=G(),{f}=u;
    g.page('Orla at the controls',g.card('friend',{i:-1}),[
      '“That little bit of white paint is the mark. If it’s moving up the gate I go the other way.”'
    ],[
      ...windows[f].map(([title],j)=>[letters[j]+' · '+title,()=>{
        u.h=distances[f][j];u.guided=true;u.v=0;u.land=false;
        peek(u,practice,j);
      },'window'+j,g.lit(u.seen,j)?'Already rang this trip':'Make a stop']),
      ['Take the brake again',()=>run(u,practice),'back'],
      ['Take me to the landing',()=>{u.guided=true;finish(u,practice);},'finish'],
      ['All eight rides',list,'rides'],g.close
    ],name(f)+' · Heights '+distances[f].slice(0,3).join(', '),'hoist');
  }
  function peek(u,practice,j,old=false,reply=0){
    const g=G(),{f}=u;
    const [title,k,,thing,line,one,two]=windows[f][j],savedBells=struck(saved(f),j);
    const sound=old?savedBells:reply;
    const more=next=>{
      u.v=0;u.land=false;
      if(next)u.h=Math.max(0,Math.min(end(f)-1,u.h+next));
      run(u,practice);
    };
    function ring(n){
      g.patch('runs',f,answer(saved(f),j,n));u.seen|=1<<j;
      H().fx('bell',tune()[f]);
      peek(u,practice,j,false,n);
    }
    const root=g.page(title,{
      label:FarmLiftPassengers.looks[k][0]+' on the far side of the glass.',
      height:122,paint:(a,n)=>picture(a,n,f,j,sound)
    },[line,sound===1?one:sound===2?two:''],[
      !sound&&['One ring',()=>ring(1),'one'],
      !sound&&['Two rings',()=>ring(2),'two'],
      sound&&!old&&['Keep going',()=>more(0),'more'],
      sound&&['Try the other signal',()=>peek(u,practice,j),'again'],
      !old&&['Ask Orla for a stop',()=>guide(u,practice),'orla'],
      !old&&!sound&&['Pass quietly',()=>more(0),'more'],
      old&&['Back to the brake',()=>start(f,practice),'back'],
      !practice&&['Straight to the landing',()=>g.arrived(f),'arrive'],
      ['All eight rides',list,'rides'],g.close
    ],name(f)+' · Window '+letters[j],'hoist',157);
    if(reply===2)setTimeout(()=>{
      if(root.isConnected&&root.closest('dialog')?.open)H().fx('bell',tune()[f]+2);
    },208);
  }
  function finish(u,practice){
    const g=G(),{f}=u,r=saved(f),all=count(u)===3;
    const best=all&&!u.slow&&!u.stepped&&!u.guided&&u.pulls>0?Math.min(r.best||Infinity,u.pulls):r.best;
    if(best)g.patch('runs',f,{...r,best});
    const who=practice?g.track(f):g.read().waiting;
    g.page('Off at the top',g.card('aboard',{i:who},124),[
      ['A good clean ride. Orla puts her hand on the clutch and waits for the last little movement of the lift.',
       'You can hear somebody still answering the bell on the way up through the floor.',
       'Two bells, quite close together. They finish going past in the other direction.',
       'A last long answer travels up the rope. For a moment you can feel it through the handle.'][count(u)]
    ],[
      !practice&&['Open the gate',()=>g.arrived(f),'arrive'],
      practice&&['Out on the landing',()=>g.visit(f),'doors'],
      ['Back down for a ride',()=>start(f,practice),'back'],
      count(saved(f))&&['The bell part at the piano',()=>H().keys(),'piano'],
      ['All eight rides',list,'rides'],g.returnTo(),g.close
    ],name(f)+' · '+count(u)+' windows this trip'+(best?' · Fewest pulls with three stops · '+best:''),'hoist',172);
  }
  function run(u,practice){
    const g=G(),{f}=u;
    let active=true,root,c,speech,frame=0,stamp=0,lastCue='',nextSpeech=0;
    if(!practice&&!live(f))return list();
    const band=strip(f);
    function repaint(time=0,force=false){
      if(!c)return;
      paint(FarmPlacesArt.kit(c),u,band);
      if(force||time>nextSpeech){
        const line=cue(u);
        if(line!==lastCue){
          c.setAttribute('aria-label',line);
          if(speech)speech.textContent=line;
          lastCue=line;
        }
        nextSpeech=time+800;
      }
    }
    function stop(){
      active=false;cancelAnimationFrame(frame);frame=0;
      u.land=false;u.v=0;
    }
    function leave(callback){return ()=>{stop();callback();};}
    function arrive(){stop();H().fx('wheel',1);finish(u,practice);}
    function reach(){
      u.land=false;u.v=0;
      const j=near(u);
      if(j>=0){
        stop();H().fx('tap',2);peek(u,practice,j);return;
      }
      stamp=0;repaint(0,true);
    }
    function tick(now){
      frame=0;
      if(!active||!c.isConnected||!root.closest('dialog')?.open)return;
      if(document.hidden){u.v=0;u.land=false;stamp=0;repaint(0,true);return;}
      const dt=stamp?Math.max(0,Math.min(.07,(now-stamp)/1000)):1/60;
      stamp=now;
      if(beat(u,dt)>0)return arrive();
      if(!u.v){
        if(u.land)return reach();
        stamp=0;repaint(now,true);return;
      }
      repaint(now);frame=requestAnimationFrame(tick);
    }
    function change(sign){
      if(!active)return;
      if(!sign){
        if(!u.v)return reach();
        u.land=true;actor();return;
      }
      u.pulls++;
      if(u.slow){
        u.stepped=true;
        u.h=Math.max(0,u.h+12*sign);actor();
        if(u.h>=end(f))return arrive();
      }else{
        u.land=false;
        u.v=sign*Math.min(65,Math.max(0,u.v*sign)+23+f);
        if(!frame)frame=requestAnimationFrame(tick);
        H().fx('wheel',3+sign,.5);
      }
      repaint(0,true);
    }
    root=g.page('The brake',{
      width,height,label:cue(u),paint:a=>paint(a,u,band)
    },[],[
      [u.slow?'Up 12':'Pull',()=>change(1),'up'],
      ['Brake & ring',()=>change(0),'brake'],
      [u.slow?'Down 12':'Down',()=>change(-1),'down'],
      [u.slow?'Let it glide':'Switch to steps',leave(()=>{u.slow=!u.slow;u.stepped=true;run(u,practice);}), 'mode'],
      ['Orla’s stops',leave(()=>guide(u,practice)),'orla'],
      ['To the landing',leave(()=>{u.guided=true;finish(u,practice);}), 'finish'],
      ['Start this ride again',leave(()=>start(f,practice)),'back'],g.close
    ],cue(u),'hoist');
    c=root.querySelector('.life-pixel');
    speech=root.querySelector('.life-note');
    speech?.setAttribute('role','status');
    for(const b of root.querySelectorAll('.life-option')){
      if(['up','brake','down'].includes(b.dataset.choice))b.classList.add('lf-pull');
    }
    c.tabIndex=0;
    c.addEventListener('keydown',e=>{
      if(e.altKey||e.metaKey||e.ctrlKey)return;
      const move={ArrowUp:1,ArrowDown:-1,' ':0,Enter:0}[e.key];
      if(move===undefined)return;
      e.preventDefault();e.stopPropagation();if(!e.repeat)change(move);
    });
    g.touch(root,(x,y)=>{if(y>=142)change(x<84?1:x<165?0:-1);else change(0);});
  }
  return {list,start,tune};
})();
