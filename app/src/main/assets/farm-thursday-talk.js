/* Seven ordinary lives and five suppers. Nobody has to have played an
   earlier episode for there to be something of theirs on the table. */
'use strict';
window.FarmThursdayTalk=(()=>{
  const T=FarmThursday,A=FarmThursdayArt,R=FarmRow;
  const {age,faces,marks,update,state,exit,nextYear,others,page}=T;
  const {turn,event,show,text}=FarmPage;
  const index=()=>[3,5,8,15,28].indexOf(age());
  const eyes={
    debbie:[
      '“I’ve been here three minutes. I’ve established that you people need to be supervised.”',
      '“The kid can write her name now. She’s started claiming the fruit.”',
      '“I know a man who can get us another one. What color is that exactly? Slightly sick swimming pool?”',
      '“Dude. They took the refrigerator door off to get it out. Guess what’s in the refrigerator door.”',
      '“Oh my god. Stand over there again. It’s the way you were holding the apple. For a second you looked so much like your dad.”'],
    breezy:[
      '“You said if I needed anything. I’m gonna need you to remember saying that for another five minutes.”',
      '“Do me a favor. Stand at the bottom of the hill and shout that you’re hungry. I’m seeing how far it carries.”',
      '“When you get back in there, tell them I’ve already said no. Don’t tell me what it is. I’ll change my mind.”',
      '“Your kid just asked if we could take my car in the car.”',
      '“Luna? Hi, I’m in the car. I can hear an echo. Are you in my car?”'],
    erin:[
      '“I told them I’d be leaving early. That was two pieces of pie ago.”',
      '“Do you think saying goodbye individually takes longer than leaving without telling anybody and then having to explain it to each of them?”',
      '“Your daughter is giving me a questionnaire. It’s much, much better than mine.”',
      '“I have everybody’s forwarding address on the back of a ticket. And the ticket. Hang on.”',
      '“I’ve been downstairs for ten minutes. I was looking for an entrance that didn’t go through the middle of the party.”'],
    sakura:[
      '“Wolkes. I can see dinner from here. Excellent hunt.”',
      '“I’ll come meet you halfway. Don’t move until I start.”',
      '“I said I’d walk her back to you and she said she’d walk me back to me.”',
      '“See where the paint is different? They moved the whole thing a little bit once. I think we were eating.”',
      '“Lulu. How far do I have to walk for it to count as meeting somebody I already know?”'],
    leda:[
      '“I’d like a seat where I can see all of you. No, I can stand.”',
      '“I’m on my way. Ask Erin to write it down before you tell her what the others did.”',
      '“Would your daughter be willing to ask me three questions? It’s perfectly all right for her to say no.”',
      '“Will someone keep the cards that are on the table? You can keep the table, too, if that’s easier.”',
      '“Oh good. You’re in charge of the seating. I have a little request.”'],
    isha:[
      '“I’ve got all three of you in the picture, Wilkees. Where’s the little one? Oh my goodness zoom in.”',
      '“I’ve got a theory about how it wound up in the river. First I need to ask you a very personal question about your pockets.”',
      '“You know what bothers me about every photograph I have of us?”',
      '“I took one before they came and took it down. Come and stand on this chalk mark.”',
      '“I thought I’d have to show you which little kid was you. Then you went and stood right in the same place.”'],
    avery:[
      '“I love how fast they’re getting this wrong. I’ve started taking notes.”',
      '“If I make it to the other end carrying all this pie by myself I want you to tell the others it was very dramatic.”',
      '“The kid has a face she makes when she thinks she’s about to get away with it. Don’t ever tell her.”',
      '“Can I borrow your daughter? You can have her back at the end of the movie.”',
      '“I’m playing the last reel first. That way if we get interrupted we’ll know how it ends.”']
  };
  const relics={
    debbie:['Magnets hold down a strip of red paper. One corner wants to roll up.','A little red apple, in ink, on the icebox door.','A green apple cut out of a library card just clears the hinge.'],
    breezy:['There are tiny chips out of the wood all along the bottom edge.','There’s a strip of green tape over the end that caught in the door.','An arrow in yellow paint points toward the end that goes first.'],
    erin:['The little wheels under the case have two different kinds of mud on them.','Across the handle someone has written “I’m going. You can stay.”','A patch on the case. Two sticks of a pair of legs walking away.'],
    sakura:['Two arrows point in opposite directions. Both of them say “This way.”','A line crosses the boards at the exact center of the pier.','The white line across the boards is a good deal nearer the end where the children wait.'],
    leda:['There are three cups here for the people at the table. All three are upside down.','A child’s hand has drawn three cups. A grown-up has numbered them.','A grown-up has drawn three cups. A child has crossed out the numbers.'],
    isha:['The timer is running. Quick. Are you in the way?','One person in the photograph is still running.','There’s a very sharp picture of a shoe in the air.'],
    avery:['Two spools of tape hang from nails. Behind them the wood is a little lighter.','On the tape box it says “The room.” In smaller letters, “Headphones.”','On the box it says “The people.” In smaller letters, “You may need to turn this up.”']
  };
  const echo=k=>relics[k][(marks()[k]??0)+1];
  const object=k=>marks()[k]!==undefined&&age()>=T.story[k][0]?echo(k):relics[k][0];
  const greeting=k=>[eyes[k][index()],object(k)];
  const pairs=[
    ['debbie','breezy',[
      ['Have I got something on my face?','That’s a really good question. Hold on.','What are you getting?','Another witness.'],
      ['Where’s the red pen?','I gave it to the baby.','That’s my good pen.','I know. She asked for it by name.'],
      ['I think she forgot.','She didn’t.','It’s been two years.','She asked me in the car if it was going to be my turn to sit by you or hers.'],
      ['We couldn’t get this thing IN here.','We were young and strong.','You sat on that end.','I was young and strong on that end.'],
      ['Hey. The chair next to you.','It’s taken.','I know. I was checking.','Who else would I be saving it for, idiot?']
    ]],
    ['isha','sakura',[
      ['Am I in your way?','No, you’re supposed to be there.','Should I do something?','You just were.'],
      ['What’s the word for when the light is just right?','Now.','I missed it.','Now!'],
      ['Do you want me looking at you?','See the little light? Look above it.','Like this?','I forgot I was smiling.'],
      ['Why are you taking pictures of nail holes?','So I’ll know where to put everything back.','All of it?','Move your hand.'],
      ['I found it. The mark.','How?','My shoe used to fit in the space between the boards.','Your feet got bigger?','These are nicer shoes.']
    ]],
    ['leda','avery',[
      ['Is that thing running?','Was. Are you about to say something brilliant?','I’d like to try something extremely foolish.','Okay. Now it’s running.']
    ]],
    ['leda','erin',[null,null,['How long was she looking at you?','The whole time.','And you?','I was looking at the cups. Oh.'],null,
      ['I was going to ask you something.','Write it down.','I’d rather ask you.','I know. But we’ve been trying to remember what it was since the old place closed.']]],
    ['erin','sakura',[
      ['Are you leaving?','Yes. Are you?','If you are.','Walk toward me then.'],
      ['You said you were going.','I am.','Which way?','This is me getting the goodbyes started.'],
      null,['Here. Take my coat.','I might not see you next week.','Give it back the next week, then.']
    ]],
    ['avery','debbie',[
      ['Can you look surprised?','Sure.','Okay, I lost the car keys.','Did you need my reaction to that in particular?'],
      null,null,['I’ve only got six seconds left.','Beep.','You’re wasting the tape.','Meep.'],
      ['Are you in the picture?','I took the picture.','Look in the spoons.']
    ]]
  ];
  function pair(k){
    const together=T.cast(T.cast('car').includes(k)?'car':'pier');
    const all=pairs.filter(([a,b,w])=>(a===k||b===k)&&together.includes(a)&&together.includes(b)&&w[index()]);
    if(!all.length)return '';
    const [a,b]=turn('diner.'+age()+'.'+k,all);
    return k===a?b:a;
  }
  function overhear(k,j){
    const [a,b,words]=pairs.find(([a,b])=>k===a&&j===b||k===b&&j===a);
    show(R.name(k)+' & '+R.name(j),words[index()].map((s,i)=>{
      const key=i%2?b:a;
      return '<div class="life-speaker">'+avatar(R.person(key),'life-portrait')+'<div><b>'+esc(R.name(key))+'</b>'+text(s)+'</div></div>';
    }).join(''),[[R.name(j),()=>T.talk(j),'friend'],['Sit at the table',T.supper,'sit'],exit],'thursday');
  }
  function message(){
    const list=[
      ['breezy','Hello? Yeah. Sorry. I’m on the other side of the refrigerator.'],
      ['leda','If you see Erin, please ask if she needs a ride. If she says no, I’d like a ride, if she’s going my way.'],
      ['isha','Wilkees, can you come outside? I’m standing over here waving at the phone.'],
      ['leda','Forget what I said about the cards. Go back in and measure the height of the little table. Please do that before you take the legs off.']
    ];
    const [k,s]=list[index()];
    faces(k,['“'+s+'”',age()===3?'Breezy waves. You’ve just called a distance of about three feet.':
      'The line goes quiet. It takes ten seconds for the dial to get all the way back around.'],[T.option(k),others,exit]);
  }
  const meals=[
    [
      ['There’s a stump of carrot in a teacup, a pot full of rice and six different containers of sauce.','“We were all in charge of bringing the main thing,” says Debbie.'],
      ['Give the carrot to Luna','“I can’t eat this,” she says. “It’s got feet.”','The whole table takes a look at the little tuft of roots. Breezy gets up to find a saucer and some water.'],
      ['Pour the sauces over the rice','“All six?”','You’re half a bottle in when the man from the counter comes over and asks very politely for his tip jar.']
    ],[
      ['A small girl has come into the dining car all by herself. She’s taking orders with a red pen.','“Hi. What kind of pie would you like? We have no pie.”'],
      ['A very large piece, please','She hands you the empty plate with both hands.','“Careful.” She licks the point of a finger and wipes a speck of nothing off the edge.'],
      ['Can we order it to go?','“Where to?”','By the time she comes back she’s wrapped the whole plate in paper. She wants a tip for the delivery.']
    ],[
      ['Luna has made an elaborate place setting at the empty end of the table.','“That’s where the person sits who says we can’t do it.”'],
      ['Sit down','“You can’t do it.”','“Good. Now watch.” She slides the plate over. Under the plate is a railway station.'],
      ['What if nobody comes?','“Then nobody gets a drink.”','There’s a little girl sitting there when you look back. The two of them are working on a timetable.']
    ],[
      ['The man from the counter comes out in his coat and sits down at the table. Nobody has ever seen him do this before.','“Hi,” he says. “Can I get a menu?”'],
      ['Bring him the old menu','He goes straight to the grease spot on the back and starts rubbing it with his thumb.','“Thursdays,” he says. “God, I got sick of making that.”'],
      ['What do you feel like?','“Anything you like. Can I have a big glass of water? And another one, without ice?”','He pours the one into the other until they’re both just right.']
    ]
  ];
  function spread(a,n,y){
    A.hills(a,y,49);a.r(0,49,202,57,A.C.wood);a.r(0,47,202,4,A.C.ink);
    const at=y===15?['breezy','avery','debbie']:['debbie',y===5?'isha':'leda','breezy'];
    at.forEach((k,i)=>A.person(a,k,67+i*35,66,i===0&&n%23>16?'right':i===2?'left':'down'));
    A.table(a,102,88,y,3);A.person(a,'luna',116,100,n%17>13?'left':'up');A.person(a,'jason',84,100,'up');
    if(y===3&&state().meal3===0){a.r(76,57,4,5,A.C.lime);a.r(76,61,4,6,A.C.peach);}
  }
  function supper(n){
    const i=index(),key='meal'+n,m=meals[i],v=state()[key];
    const draw=(a,t)=>spread(a,t,n),alt='The seats fill up at the table nearest the clock.';
    if(v===undefined)return page('What are we having?',m[0],[
      ...[0,1].map(j=>[m[j+1][0],()=>{update({[key]:j});supper(n);},'order'+j]),others,exit
    ],draw,alt);
    const words=m[v+1].slice(1);
    if(n===5&&state().meal3===0)words.push('There’s an enormous fern in the window. “It’s the carrot,” says Breezy.');
    if(n===8&&state().meal5===1)words.push('You recognize the pie plate.');
    if(n===15&&state().meal8!==undefined)words.push('He’s sitting in the seat for the person who says it can’t be done.');
    event('thursday-'+n,'The Thursday we had '+['six sauces','no pie','a railway station','one more guest'][i]+' for supper.');
    page('A place at the table',words,[
      n===8&&window.FarmPaperTrain?.entry?.(),nextYear(),['Stay for the other order',()=>{update({[key]:1-v});supper(n);},'more'],
      n===15&&T.option('avery'),others,exit
    ],draw,alt);
  }
  return {pair,overhear,message,supper,greeting,object,echo};
})();
