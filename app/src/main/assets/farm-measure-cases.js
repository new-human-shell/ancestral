/* Fourteen uses for seven inventions. Nobody at the counter needs to
   see an equation to notice what you did with it. */
'use strict';
window.FarmMeasureCases=(()=>{
  const S=FarmMeasureState,H=FarmMeasureHand,C=FarmMeasureCast,M=FarmMeasureMachines;
  const {page,speak,slip,text,fine,ribbon}=H;
  const chapter=[
    [
      ['A lamp between two doors',
        'The terrace is so long you can lose sight of a person walking toward you. Erin has been trying to tell people how far down to meet her.',
        'I said halfway. A man on the west side got halfway through my instructions and stopped there.',
        'Two messengers leave at opposite ends. The red boots take four stones at a stride and the blue ones take three. Bring them both under the brass lamp.',
        'Erin stops each messenger in turn and asks how many steps they took. Then she walks the length of the terrace in a pair of socks.',
        ['Hang a lantern','Even from the other end of the baths you can see a patch of gold in the middle of the terrace.'],
        ['Paint the two paths','There’s a blue line coming in from the river and a red one from the door. Two little sets of toes meet under the lamp.']],
      ['The letter box on the hill',
        'The neighborhood has installed a letter box with a lid carried by two porters. Today the man on the left has a new pair of boots.',
        'He’s several inches prouder than he used to be. Now and then a letter comes right out.',
        'The box waits fifteen stones along. Both porters start at this end. Use the short heel if a foot keeps stepping over it.',
        'One boot gets a little shorter. The box tips the other way for a moment, levels out and rattles down to the bridge.',
        ['Add a slot for postcards','A drawing of the gloves on top of the letter box goes all the way round town. Nobody comes to claim the gloves.'],
        ['Put a stamp inside the lid','Every letter passing through here gets a faint print of the sole of a very good walking shoe.']]
    ],[
      ['A mile on the back seat',
        'Jocelyn has a stack of brass house numbers and a description of a road with no numbers on it. The bicycle knows the way. It has been going rather too far.',
        'They put my lunch in the little box at the front. One person’s lunch. You’d think it wouldn’t make a measurable difference.',
        'Check one turn with the box aboard. Set the counter for that much travel per turn. Drop the numbers at six, eighteen and twenty-eight slats. You can back up.',
        'The last number is for the shed itself. Jocelyn holds it at arm’s length in one hand while she looks back down the road.',
        ['On the front door','The brass number on the shed is perfectly straight. The whole building looks as if it’s leaning a little to one side.'],
        ['On the bicycle','A bright little 28 travels the neighborhood. People have started using it as a mobile address.']],
      ['A book that goes round',
        'Max has had a novel bound in four installments with pockets for the next reader’s address. It’s heavy enough to change the shape of a tire.',
        'The woman at the third stop reads very slowly. I’d rather like to be there when she gets to the bicycle.',
        'Set the dial for the loaded tire. Leave the four parts at 3, 10½, 15 and 21 slats. Each spoke marker is a quarter turn.',
        'The first reader runs out into the road with her finger still in the book. She wants to ride along with you to the second stop.',
        ['Give her the bell','At the next delivery the bicycle rings twice, a page turns and there is a long peal of laughter.'],
        ['Make room on the back','There’s a second saddle in the shed. The cover on it is a map with a place to keep your finger.']]
    ],[
      ['Six little tables',
        'Kathy is planning a dinner under the eaves. Every outside edge of a square table gets a napkin hanging straight down it. There are ten napkins.',
        'I can borrow more if I have to. I was hoping to avoid going down there again. They know what time we eat.',
        'Join six tables edge to edge. Leave ten sides on the outside. The brass table is fixed and the dark spaces have hanging baskets over them.',
        'The two long sides of the cloth fall at exactly the same moment. An envelope pinned underneath opens by itself. A small poem has been waiting there since the last dinner.',
        ['Read it together','One person at each place reads one line. The last line goes round the table twice.'],
        ['Leave a blank edge','The new poem on the cloth begins in mustard and gets particularly good over by the jug.']],
      ['The wash that blew indoors',
        'The wind has lifted the laundry clear over the rail and into the dining room. Debbie arrives in the doorway with two armfuls of wet squares.',
        'Excellent. For years we’ve been paying for a separate room for this.',
        'Make a drying stand with seven tables clipped together. We need fourteen free edges. An inside corner gives you two places to hang a cloth.',
        'When the last cloth goes on, a gust comes through the room. A little felt turtle on one of the napkins raises its head and has a look round.',
        ['Let them blow','A miniature sea of red and white cloth moves up the drying room when the doors open.'],
        ['Peg them by color','A row of clothespins in the window turns out, from across the street, to be a picture of a little green turtle.']]
    ],[
      ['Eight seconds of air',
        'Breezy puts a small square of paper next to the string. There are six pale combs on it. The teeth get closer together toward the middle.',
        'I just need something I can play while I go open the door. It has to sound good if I’m a little late getting back.',
        'Copy the six-note call. Choose a length and pluck it into the strip. The same tune can be read in the spacing of the marks even with the sound off.',
        'There’s a little gap before the next voice comes on. In the gap you can hear Breezy padding back down the hall in her socks.',
        ['Keep the footsteps','The last note of the radio call is now invariably followed by the sound of a door being caught just in time.'],
        ['Make it a round','A quieter string begins a little way into the first. By breakfast there’s room on the air for two people to get to the door.']],
      ['A small instrument on the stairs',
        'Nazanin is fitting the same song to a little traveling harp. The long low string won’t go in the case.',
        'The stairs up to the bridge are very narrow. I’d like it to still be the same tune when I get to the top.',
        'Move the opening note from length 24 to 18. Keep the same ratios from one length to the next. The open string is now three quarters as long.',
        'On the halfway landing the two instruments are briefly close enough to hear one another. The same tune walks by at two different heights.',
        ['Play them together','The balcony sends a low greeting to a high window. The high window sings right through the low one.'],
        ['Answer from upstairs','At the end of each phrase the melody comes back down the stair in slightly smaller shoes.']]
    ],[
      ['On the wing',
        'Amelie is trying to hand a sheet of paper from the rising lift to a shelf going straight up at a steady speed. The paper is thin enough to fold in a breath.',
        'They arrive at exactly the same place at exactly the same time. One of them must be doing something else as well.',
        'The lift height at time t is t × t + 2 × t. The shelf passes it at beat 3. Set its velocity to match the paper at that instant. Try the handoff.',
        'The shelf draws up beside the lift. You have time to see a single hair resting on the edge of the page. Then the two machines separate.',
        ['Leave the glass clear','Visitors to the lift put one finger on either side of the glass and wait for the two shelves to touch.'],
        ['Trace the two paths','Two fine curves have been painted on the glass. One runs straight off the page. They share a little stretch of shadow in the afternoon.']],
      ['The falling page',
        'Tracy thought she was sending a bundle up. The counterweight went by the window first. Now she can see the blue corner of a page coming back down.',
        'It’ll be all right. I’m feeling very positive about the page. It’s the speed I’m having second thoughts about.',
        'The lift height is 5 × t − t × t. Take the page at beat 4, after the top of its trip. Downward motion calls for a negative velocity.',
        'The paper settles on the shelf without creasing. It’s a page of print on both sides, with a blue line running under the last sentence.',
        ['Put a chair at the bottom','There’s a little reading chair under the lift with a table just high enough to lean on.'],
        ['Keep it moving','A page of a different story passes the window on every trip. People who miss a bit have learned to wait for the way down.']]
    ],[
      ['The tray by the window',
        'Isha lays two negatives in the same tray. A thin stream of water begins to pour in. The line on the glass keeps going up and down.',
        'I measured how fast it was coming in when I started. Then I measured it again at the end. I’d quite like to know what it was up to in between.',
        'Capture four minutes of changing flow. Each tray needs as much room as the water under its stretch of blue line. Lift or lower the edge to balance it.',
        'A person in a dark coat appears in the developing tray. You can see four separate streaks of rain going down the front of it.',
        ['Hang it in the window','Whenever it rains outside, a second small shower travels down a coat on the inside of the window.'],
        ['Hold the two together','In the second picture, a shadow you could have sworn was a drainpipe opens an umbrella.']],
      ['Time in a blue jug',
        'Tadeg has been asked for an alarm that will work in the fog. Every four minutes the water in the jug tips into a pan and the pan gives a little shout.',
        'In this weather, judging it by the last minute gives us entirely too much time. I suppose we’ll hear complaints once the clock’s fixed.',
        'The flow changes partway through a minute. Break any tray at a bend before you set the height. Every strip has its own tipping cup.',
        'The jug tips over. Everyone in the room is surprised, including the man who put it there.',
        ['Hang a brass pan','The whole tower can tell when four minutes have gone by. A goose down in the cut answers every single time.'],
        ['Hang a little teacup','You have to be right up at the window to hear the time. There is often a small crowd of early people.']]
    ],[
      ['The last row rises',
        'Vanessa is trying to fold the lecture seats up into the wall. Four of them fold. The last one opens like a flower.',
        'At first I thought someone was sitting there. Which would have been awkward. As a rule I look.',
        'The first axle runs clockwise. Turn the ones with arrows as shown. A crossed belt reverses the next axle. One section has already been riveted shut.',
        'The seats disappear one after another. Somebody laughs. Then everybody standing in the former last row takes a little step forward.',
        ['Make a dance floor','On the blank floor a group of people try to learn the same dance, each one watching a different person.'],
        ['Roll out the screen','There’s a square of white light where a minute ago you could see the backs of twenty-five heads.']],
      ['The last tram going the same way',
        'The junction bells have a little machine to stop two of them ringing at once. A belt slipped tonight. The whole machine has drawn a very deep breath.',
        'There’s still time. I can stand out on the platform and wave. I happen to have a very good red coat.',
        'Two of the belts are fixed. Get all four painted arrows going the right way. Unpainted axles can turn either way. The last belt goes back to the first wheel.',
        'The machine lets its breath out. At the end of a short silence there are two clear notes with a small, beautifully definite space between them.',
        ['Ring for the driver','The late tram pulls out to the sound of a little brass fanfare. Madeleine salutes the front and waves at the back.'],
        ['Call the people in','A line of sleepy people turns toward the junction. A woman in the very last light of the tower lifts a hand.']]
    ]
  ];
  function at(i,j){
    const [name,scene,voice,task,ending,...finish]=chapter[i][j-1];
    return {i,j,k:S.other(i,j),name,scene,voice,task,ending,finish};
  }
  function visit(i,j){
    const s=S.read(),v=at(i,j),old=s.jobs[v.k],learned=s.learn[i],name=C.name(v.k);
    page(v.name,ribbon(name,S.tools[i].title)+text(v.scene)+speak(v.k,v.voice)+
      (old?slip('After the repair',old.after):slip('The job',v.task))+
      (!learned?fine('Look at the little machine on the workbench first. Give what you discover a name.'):''),[
        [old?'Try it another way':learned?'Bring my '+learned.word:'Try the little machine',()=>{
          if(!learned){s.offers[i]=j;S.write(s);}
          FarmMeasureBench.begin(i,learned?j:0);
        },'begin'],
        old&&['See how it went',()=>recall(i,j),'after'],
        ['Find '+name,()=>C.find(v.k),'find',S.label(C.place(s,v.k))],
        H.desk(i),H.rooms,H.guide,H.back
      ],{kind:'case',i,people:[v.k]});
  }
  function finish(card,r){
    const s=S.read(),{i,j}=card,v=at(i,j),name=C.name(v.k),old=s.jobs[v.k];
    if(old)return recall(i,j,true);
    page(v.name,ribbon(S.tool(s,i),name)+text(v.ending)+slip('Written on the ticket',r.answer)+
      fine('Choose the detail that stays in this room.'),[
        ...v.finish.map(([label,after],choice)=>[label,()=>{
          if(!s.jobs[v.k]){
            s.jobs[v.k]={choice,after,word:S.tool(s,i),at:s.clock,receipt:r.answer};
            delete s.offers[i];
            S.note(s,name+' at the baths. '+label+'.');
            if(S.canRide(s)&&!s.stubs.wheel){
              s.stubs.wheel=true;S.award('wheel','Seven lamps came on at the old baths. The midnight wheel can turn.');
            }
            if(S.openBath(s))S.award('bath','Fourteen repairs in a night school. A door opened under the floor.');
            S.step(s);
          }
          recall(i,j);
        },'finish-'+choice]),
        ['Leave it on the bench',()=>FarmMeasureBench.begin(i,j),'back'],H.guide
      ],{kind:'case',i});
  }
  function recall(i,j,replay=false){
    const s=S.read(),v=at(i,j),name=C.name(v.k),old=s.jobs[v.k];
    if(!old)return visit(i,j);
    const other=3-j,b=S.other(i,other);
    page(v.name,ribbon(name,S.lampsOn(s)+' / 7 lamps')+
      text(v.ending)+slip(v.finish[old.choice][0],old.after)+
      fine((replay?'The first ticket is still here. ':'')+old.word+'   ·   '+old.receipt)+
      (S.canRide(s)&&!s.ride.home?slip('A bell outside','The great waterwheel is taking passengers.'):''),[
        S.canRide(s)&&!s.ride.home&&H.ride,
        S.openBath(s)&&!s.bath.done&&['Water under the floor','measure-bath','bath'],
        !s.jobs[b]&&['What about '+C.name(b)+'?',()=>visit(i,other),'other'],
        H.next(s),['See the room',H.walk(S.tools[i].k),'go'],['Find '+name,()=>C.find(v.k),'find'],
        ['Tell me why it works',()=>FarmMeasurePaper.rule(i),'rule'],H.desk(i),H.tools,H.guide,H.back
      ],{kind:'case',i,people:[v.k]});
  }
  return {at,visit,finish,recall};
})();
