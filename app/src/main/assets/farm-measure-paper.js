/* The symbols come second. These slips remember the construction, the
   name chosen for it, and the first good objection to an overconfident rule. */
'use strict';
window.FarmMeasurePaper=(()=>{
  const S=FarmMeasureState,H=FarmMeasureHand,M=FarmMeasureMachines,C=FarmMeasureCast,D=FarmMeasureSound;
  const {page,text,fine,slip,ribbon,grid,field,get,buttons}=H;
  const B=()=>FarmMeasureBench;
  const chalk=line=>'<div class="ms-rule">'+esc(String(line))+'</div>';
  const less=[
    ['The same far away',
      'Two boots at the same door. Somebody’s put a lamp on the far wall of the terrace. Somebody else has taken all the numbers off the ruler.',
      'Walk both sets of boots to the lamp. Watch what fits into the space left by one of the long soles.',
      'Each red step covers two paving stones. Each blue step covers three. To meet at the lamp you can take six red steps or four blue ones. The steps don’t have to agree. The lengths do.',
      'steps × length of one step = distance',
      'This is how we made multiplication. Put copies of one little length end to end. We can also work backward from a place we’d like to reach. If the last copy sticks out, it’s a sign we may need a shorter unit.',
      'A step and a paving stone are both units. “Six” on its own would have left somebody standing well short of the lamp.'],
    ['Where the stripe comes round',
      'A bicycle goes past in the dark. The little white spot in its front wheel dips to the pavement. Up it goes and round and down.',
      'Put the stripe on the ground at the little house. Try the chalk first to see how much road goes under a wheel on one turn.',
      'One turn laid eight slats of road flat. After two turns the stripe touched down sixteen slats along. We can put the trip in our pocket by counting the returns.',
      'turns × road per turn = distance',
      'One revolution of a rigid wheel rolling without slipping lays a whole rim on the ground. A chalk mark lets us measure that distance without a word for a circle. With four marks we know where we are to the nearest quarter turn.',
      'On these roads the loaded tire has its own measured rollout. Set the little dial from a loaded wheel and let it count again. A skid would spoil the recipe.'],
    ['One less seam',
      'Somebody has put a dinner table in the middle of the drying room. There’s a row of clean squares to hang on it. A table is square too.',
      'Give each white square a free edge to hang on. Bring all the tables together, edge to edge. The brass one stays put.',
      'Joining two square tables made six outside edges. Adding another one by a single edge left eight. Each clip takes two sides away from the outside.',
      '4 × tables − 2 × seams = free edges',
      'Start with all the tables apart. Each place where they meet cancels a pair of exposed sides. We can count the seams in any order. That’s why this recipe still works if we leave a hole in the middle.',
      'If the last table fills a corner, it can meet two neighbors at once. Then all four new sides go just to pay for the two seams.'],
    ['The piece of the song that stays',
      'A woman on the sea stairs plays a string. Somebody on the landing answers in a higher voice. There’s a mark where the second player put her thumb.',
      'Copy the two pale patterns with the movable bridge. Listen if you wish. The spacing of the little teeth will tell you the same thing.',
      'Half as much string gives twice as many shakes in the same time. We can hear those two notes as the same sort of note, one floor apart. An octave.',
      'vibrations per second × length = a constant',
      'For this ideal string the pull and the weight per length stay the same. The wave goes out and back, a round trip of twice the free length. Make the trip shorter and it fits into a second more often. One vibration a second is one hertz, or Hz.',
      'On this instrument the constant is 4320 Hz·notches. Move every bridge to three quarters of its old length and every pitch rises by the same factor, four thirds.'],
    ['The bit of motion with no time in it',
      'There’s a piece of paper on the red lift. A blue shelf goes by. For one beat the two paths ought to feel like the same piece of wood.',
      'Look closer at the crossing. Change the tilt of the blue path. Try passing the sheet over without giving it a jolt.',
      'The red shelf climbs t × t floors in t beats. Its average from the start to beat three was three floors a beat. Its speed right at three came out to six.',
      '((t + h)² − t²) ÷ h = 2t + h   ·   h ≠ 0',
      'Try an interval h that’s still a little bit of time. The extra height is 2 × t × h + h². Divide by the time. At t = 3 the answer differs from 6 by exactly h. Ask how close you’d like to be and there’s a shorter interval. That gives us the derivative, 6.',
      'At h = 0 the original division breaks. For these quadratic lifts, equal intervals just before and just after miss by exactly opposite amounts. Their average lands on the limiting speed.'],
    ['The shape of a drink',
      'Rain has drawn a line on the window. Each little vertical stroke under it tells how fast the water was coming in at that moment.',
      'Lift or lower each gold ledge. A tray should have just enough room for the water under its stretch of blue line. Try pouring.',
      'Take one straight slope of the graph. Cut the top triangle off the high end and fit it into the low end. We get a rectangle of the same area, exactly as high as the middle of the slope.',
      'average flow × time = water caught',
      'Think of a stretch where the rate stays at two cups per minute. For half a minute we get one cup. The area under the graph gives the same amount. Adding those areas gives the integral. With a smooth changing rate, smaller and smaller rectangles let us approach the same idea.',
      'The streams here run in straight segments on the graph. A tray matched to the midpoint of each straight segment is exact. A bend can hide between two readings. Put a hinge there.'],
    ['Two kinds of going round',
      'Follow a chalk arrow around the wheels. It goes into one belt pointing this way and comes out of the next one pointing that way.',
      'Give each wheel its painted direction. Try turning the crank. A crossed belt changes what the next wheel does.',
      'Follow a belt without a crossing and both wheels turn the same way. Each crossing turns the arrow round. A second crossing undoes the first.',
      '(−1) × (−1) = +1',
      'Give a plain belt the name +1. Give a reversing belt the name −1. Let multiplying the two mean following one belt and then the next. Now the sign rule says exactly what happens to the arrow.',
      'On a loop the first wheel must get the direction it gave you. Every crossing flips it once. An odd number asks the shaft to turn both ways at the same time. The real machine could slip. This one waits.']
  ];
  const faults=[
    ['A pair of feet','If we take the same number of steps we’ll get equally far.',
      'From the same door, take two steps with each set of boots.',
      'For example, in two steps the little red boots cover four stones and the blue cover six. We had to say what a step meant before we could count.'],
    ['Full of books','Paint a number on the wheel and the dial is good forever.',
      'Leave the counter at its empty setting. Roll forward one turn with the box aboard.',
      'What we needed was the distance the wheel covered on this road with this load. A very nice number for a different trip had come along for the ride.'],
    ['A small dining room','The same number of tables gives the same amount of room along the edges.',
      'Use all six tables in a connected shape with more than ten exposed sides. A long bend will do.',
      'A two by three rectangle has seven seams. A chain of six tables can have just five. The same amount of tabletop with four whole edges to spare.'],
    ['A little lower','All you have to do to get the same tune is copy the old lengths.',
      'The small harp starts at eighteen. Try the old opening length of twenty-four anyway.',
      'To start on the new note and keep the tune we had to keep the ratios. A whole string here is a different piece of a whole string there.'],
    ['An excellent average','Use the speed for the whole trip. It got you there.',
      'Set the blue shelf to three floors a beat and try to pass the paper over at beat three.',
      'The red lift has been speeding up the whole way. They meet, just as promised. The forgotten part of the promise was to be standing still relative to each other when they met.'],
    ['Rain at the door','A tray as high as the flow at the beginning will catch exactly the right amount.',
      'Set every tray from its left edge. Compare the total with the little spills.',
      'An overestimate here can exactly pay for a shortage over there. Nice arithmetic. Still a puddle on the floor.'],
    ['A very reasonable wheel','If every belt works on its own the whole line will work together.',
      'Turn the crank with just one crossed belt in the loop.',
      'Each pair had a perfectly good instruction. The trouble only came into sight when the last instruction arrived back at the first wheel.']
  ];
  const wrongJob=[0,1,1,2,0,0,0];
  const lesson=i=>less[i];
  const challenge=i=>faults[i];
  function sign(i,rename=false){
    const s=S.read(),t=S.tools[i],u=s.learn[i],q=s.names[i]??={glyph:u?.glyph??0,word:u?.word||t.word};
    const pic={kind:'name',i,g:q.glyph,static:true};
    const root=page(rename?'Reletter the tool':t.lesson,(!rename?slip('Reader',less[i][3]):'')+
      (i===0&&s.trace.planks?fine('On the bridge in Burn Math Class you named a way of laying planks “'+s.trace.planks+'”.'):'')+
      text('Choose a little mark for '+t.icon+'. Keep the name here or make up one of your own.')+
      grid('die',3)+field('name','Name the instrument',22,q.word),[
        [rename?'Keep this name':'Put it in my pocket',save,'keep'],
        ['Hear the mark',()=>D.call(i,true,q.glyph),'play'],
        !rename&&['Back to the machine',()=>B().begin(i,0),'back'],H.guide,H.back
      ],pic);
    const input=get(root,'name');
    input.oninput=()=>{q.word=input.value;S.write(s);};
    function draw(){
      pic.g=q.glyph;
      buttons(root,'die',['Upright','Across','Over'].map((label,j)=>[label,()=>{
        q.glyph=j;S.write(s);draw();
      },'stamp-'+j,'',q.glyph===j]));
      root.redraw();
    }
    function save(){
      const word=input.value.trim()||t.word;
      s.learn[i]={word,glyph:q.glyph,at:u?.at??s.clock};
      delete s.names[i];S.note(s,'The mark for '+t.idea+' is called “'+word+'”.');
      if(S.known(s)===7&&!u)S.award('tools','Seven little inventions with names of our own.');
      if(!u)S.step(s);else{S.write(s);S.refresh();}D.call(i);rule(i);
    }
    draw();
  }
  function rule(i){
    const s=S.read(),v=less[i],t=S.tools[i],u=s.learn[i];
    if(!u)return B().desk(i);
    const j=s.offers[i]||(s.jobs[t.pair[0]]?2:1),k=S.other(i,j);
    page(u.word,ribbon(t.idea,t.lesson)+text(v[3])+chalk(v[4])+slip('Mathematics',v[5])+slip('Reader',v[6]),[
      ['Take it to '+C.name(k),()=>FarmMeasureCases.visit(i,j),'job',FarmMeasureCases.at(i,j).name],
      ['Try a different case',()=>B().begin(i,3),'lab-case'],FarmMeasureLantern.slot(i),
      ['Try to break the rule',()=>objection(i),'wrong'],
      ['Give it another name',()=>sign(i,true),'name'],['Hear the mark',()=>D.call(i,true),'play'],
      H.desk(i),H.tools,H.guide,H.back
    ],{kind:'name',i,g:u.glyph,static:true});
  }
  function box(){
    const s=S.read();
    page('In the deep pocket',ribbon(S.known(s)+' of 7 made',S.jobs(s)+' of 14 in use')+
      text('After the first experiment a tool keeps its name here. Use that same tool on a commission or change the experiment to see when it stops working.'),[
        ...S.tools.map(({i,lesson,word})=>[s.learn[i]?.word||lesson,()=>s.learn[i]?rule(i):B().desk(i),'tool-'+i,
          s.learn[i]?S.tools[i].idea+'   ·   '+S.complete(s,i)+' repairs':'Try it']),
        H.wall,H.lab,H.night,H.guide,H.back
      ],'tools');
  }
  function caught(card,v,cmd,automatic=false){
    const {i,j}=card;
    if(!v.wrong||automatic||!card.steps||i===6&&cmd!=='test')return false;
    if(i===0&&j===6&&(!M.same(card.q.n,[2,2])))return false;
    if(i===1&&j===6&&card.q.u!==4)return false;
    const s=S.read();
    if(s.wrong[i])return j===6;
    s.wrong[i]={when:s.clock,line:v.trail};
    S.note(s,'On the wall we left a useful mistake. '+faults[i][0]+'.');
    if(S.detours(s)===7)S.award('wall','We tried seven definitions and found somewhere each one broke.');
    S.write(s);return true;
  }
  function wall(){
    const s=S.read(),count=S.detours(s);
    page('The wall of good mistakes',ribbon('In pencil',count+' / 7')+
      text('Author left a sentence beside each instrument. Find a case that breaks it. Your regular projects stay on their own benches.')+
      (count===7?slip('A very small gap','Somebody has folded a letter and pushed it in behind the wall.'):''),[
        count===7&&['Read the letter',author,'letter'],
        ...faults.map(([name,claim],i)=>[(s.wrong[i]?'✓ ':'')+name,()=>objection(i),'fault-'+i,claim]),
        H.tools,H.rooms,H.guide,H.back
      ],'wall');
  }
  function objection(i){
    const s=S.read(),old=s.wrong[i],[title,claim,hint,after]=faults[i];
    page(title,slip('Author',claim)+
      (old?slip('Reader',after)+chalk(old.line):slip('A place to try it',hint))+
      fine('This copy of the experiment belongs to the wall. You can try it from the beginning as often as you like.'),[
        [old?'Break the rule again':'Try to break it',()=>B().begin(i,6,true),'test'],
        s.learn[i]&&['The repaired idea',()=>rule(i),'rule'],H.wall,H.desk(i),H.guide,H.back
      ],{kind:'bench',i});
  }
  function author(){
    const s=S.read();if(S.detours(s)<7)return wall();
    if(!s.stubs.author){s.stubs.author=true;S.note(s,'The Author turned in a page with a hole in the middle.');S.write(s);S.refresh();}
    page('A note in the plaster',
      text('You pull out a square of paper. It’s been through the press twice. You can feel the ridges on the back of it.')+
      slip('Author','I’ve taught this particular class seven times. I see from your work this evening that I shall have to teach it an eighth.')+
      slip('Reader','Do you suppose I might have my desk back?')+
      text('A pause. A noise like a large book being turned over. Where the desk used to be there’s a hole just the size of the page you’re holding.')+
      slip('Mathematics','Try putting the paper in the other way round.'),[
        ['Turn the page over',reverse,'turn'],H.wall,H.guide
      ],'note');
  }
  function reverse(){
    const s=S.read(),made=S.tools.find(t=>s.learn[t.i]);
    page('On the other side',text('A little picture of a room, seven desks and a wall. Against the wall somebody small is standing on a chair trying to reach a tiny square of white paper.')+
      text('You move the page a little nearer. The person in the picture catches hold of the corner of your page and pulls.')+
      slip('The Book',made?'I tried to write down the name you gave me. “'+S.tool(s,made.i)+'.” Was that for me or for the thing I’m standing on?':
        'If you ever work out which of us is holding the other, I’d be very glad to hear it.'),[
        ['Let the Book keep the chair',H.walk('hall'),'chair'],H.lab,H.home,H.guide,H.back
      ],'note');
  }
  FarmLife.register({'measure-tools':box,'measure-wall':wall});
  return {lesson,challenge,wrongJob,sign,rule,box,caught,wall,objection,author};
})();
