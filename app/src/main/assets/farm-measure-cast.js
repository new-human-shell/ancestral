/* The baths are inside the Book. These are nighttime versions of
   neighbors elsewhere in town. Their day jobs and clocks stay put. */
'use strict';
window.FarmMeasureCast=(()=>{
  const S=FarmMeasureState,H=FarmMeasureHand,M=FarmMeasureMachines;
  const {read,write,crew,tools,watch,night,step}=S;
  const {page,date,ribbon,text,fine,slip,speak}=H;
  const voices={
    erin:['row','At the top of the steps Erin is holding a sheet of tracing paper over a footprint considerably larger than her own.',
      'At home I have a drawer for things I’m going to mend. Today I put a second drawer inside it. One thing off the list.',
      'I collect floor plans of apartments for rent. For a dollar you can live there in pencil all afternoon.',
      'The man with the keys says we’ve measured this hall three times. He can tell because we’ve worn a groove in it.',
      'I lent the two boots to somebody who only wanted to go one way. They came back on two different people.'],
    diana:['bindery','Diana is taking the postage off an envelope with the steam from her glasses.',
      'I’m in a walking group. There are three of us. By the bend in the river we all want to be alone. By the next bend we’ve missed each other.',
      'Every Tuesday I go by the library to see if a certain mystery has come in. If it ever does I’m going to have to find a new way home.',
      'There’s a person in this town who always writes back before I get to the mailbox. We’ve finally agreed to meet.',
      'My envelope came back. I put the foot of the hill down for the address and a gentleman at the top opened it. He sent a drawing of the view.'],
    jocelyn:['loop','Jocelyn is carrying a bicycle in one hand. The chain is hanging over her wrist like an extremely formal bracelet.',
      'I quit answering the phone while I’m underneath a car. Everybody thought I was being evasive when I said I was looking up at the problem.',
      'There’s a very little wrench I keep buying because it looks too little to already own. Eight of them in the tea tin now.',
      'I came to take a bath. There’s a bent hinge on the door. I’ve been here forty minutes.',
      'A kid pedaled the whole way home with her eyes right on the dial. Now she wants me to invent a thing that says tree.'],
    max:['bindery','Max has an extremely small novel in the breast pocket of a jacket evidently designed for it.',
      'Michael says hello. He said it before I left. Usually I can just get him to lean over and do it himself.',
      'There’s a bicycling atlas in the dictionary under the word heavy. I have a plan for getting it on the road.',
      'My publisher let me print a map on the back of the cover. Very generous. You do have to rip the book apart to read it.',
      'Every bookseller on that road is keeping a little space on the counter. I’m taking out the first circulating novel.'],
    kathy:['bindery','Kathy is testing the strength of an apron string with a bowlful of pears.',
      'I know approximately how many people are coming. The important word in that sentence is coming.',
      'I went through the whole house looking for a place to put a long poem. All this time I’ve been setting the table on one.',
      'At half past ten the kitchen fills with the people who didn’t want to come early and be in the way. That’s exactly when I need them.',
      'We’ve got people at the short end again. I hadn’t realized how long it was since I’d had to lean back to see somebody.'],
    debbie:['row','Debbie has wrapped the green turtle in a square of cloth. It looks like an opinionated present.',
      'The wash house gave me back one sock with a note pinned to it saying pair. I thought it might be an instruction.',
      'I’ve taken up running before breakfast. First thing I do when I get back is have the breakfast I ran past.',
      'We have a beautiful new sign that says please unfold. Yes. It’s on the inside.',
      'I spent the morning folding the laundry as far as I ordinarily do. Then I did the last two folds. I had no idea how many shelves there were.'],
    breezy:['row','Breezy has a little silver pick between her teeth and a string wound round one finger.',
      'I left the mic on when I went for a glass of water. Three people called to ask if I could do the stairs again.',
      'The best part of having the early show is getting to hear the late show say good night to me personally.',
      'I painted the tuning pegs different colors. Now I can find the wrong one in the dark.',
      'They’ve learned it down at the stop. A woman with a grocery bag came in on the high note right when the tram went by.'],
    nazanin:['loop','Nazanin is tightening a row of little brass screws with a coin.',
      'I play up on the balcony because nobody can put money in the case. Last night a man brought a very long ladder.',
      'There are two windows across the road. A child opens the left one for the fast things. I am working on getting them both open.',
      'I like a room with a short echo. Just long enough to believe that somebody else got here early.',
      'We carried the little harp to the steps. You should have seen how many fingers came out of the water to play it.'],
    amelie:['noon','Amelie is chasing the reflection of a white card with an identical white card.',
      'Last year I went up to the roof to settle a question about the wind. I’m still up there. It’s lovely.',
      'When I want five minutes with someone I offer to walk them downstairs. If it’s a particularly good conversation I take the long staircase.',
      'I have a long list of things I mean to do on the next perfectly calm day. So far I’ve had every evening off.',
      'I tried the same trick with a falling mitten. For a second it was just sitting there in my hand. No landing at all.'],
    tracy:['bindery','Tracy has set a little square of blue paper over the light so she can see the print on the back of the page.',
      'A whole chapter came down from the loft. I finished reading it before it got to the floor. That gives you an idea of the lift.',
      'For my holiday I’m going to read all the middle bits. I get a lot of beginnings and ends at work.',
      'Somebody sent a page proof back with an arrow pointing out the window. Clearer than most.',
      'I’m putting one of my own pages in every other basket. By the end of the week I’ll know if I like this book.'],
    isha:['row','Isha has put two photographs of the same window next to one another. In one the window is open.',
      'I bought a camera that waits for everyone to smile. So far it’s taken a very nice picture of a bicycle.',
      'I’ve got an exposure going in the garden all night. If you go through the gate you’ll be about this much of a ghost.',
      'You should see a picture of the rain after you take the street out from behind it. You realize how far apart the drops are.',
      'The picture in the last tray has a little face near the bottom. Somebody came to see how we were getting on.'],
    tadeg:['noon','Tadeg is rubbing a mark off the face of a watch with the corner of his cuff.',
      'You can make it across the arcade before the bell if you start in the middle of your last sentence. That’s how I keep ending up at lunch with people.',
      'When I close the tower I set one clock against the other. I have to go outside to see if either one of them is right.',
      'I do all my best thinking with the tap running. It’s the only time I can tell how much thinking I’ve done.',
      'It’s a good clock. You can get yourself a drink without having to ask what time it is.'],
    vanessa:['noon','Vanessa is sketching the back of somebody’s head as seen from a seat in the last row.',
      'I got offered a seat in the front. I made a very nice speech about being able to see everyone from the back and now I have the keys.',
      'I count the empty chairs because it’s quicker. Last Thursday I had to count the people. I asked them to bring a friend.',
      'When the hall empties out I run the seats back up by hand. I love that noise. A little wave going away from you.',
      'The last row folds flat. We had a whole dance floor for about fifteen minutes. It was a very good fifteen minutes.'],
    madeleine:['loop','Madeleine is holding a little strip of paper printed with the names of seven stops which appear to be in the wrong order.',
      'I gave each of the bells at the junction a name. No particular reason. It’s just easier to say that one’s late again if you can call it Alfred.',
      'When I can’t sleep I draw a line through town where a tram ought to go. I’ve got as far as my front step.',
      'A man came in very worried that he’d missed the last train. He hadn’t. We’ve been talking about trains for such a long time he’s about to.',
      'At two in the morning, if there’s nobody on the platforms, I give the bell one good turn just for the driver.']
  };
  function actor(k){
    const town=voices[k][0];
    const person=town==='row'?FarmRow.person(k):town==='loop'?FarmLoop.actor(k):
      town==='noon'?FarmNoon.actor(k):FarmBinderyCast.actor(k);
    const {name,appearance,age,sex}=person;
    return {id:'measure:'+k,name,appearance,age,sex,measure:k};
  }
  const name=k=>actor(k).name;
  const dayDoor=k=>({row:'row-person',loop:'green-stop',noon:'noon-find',bindery:'bindery-person'})[voices[k][0]];
  const dayName=k=>({row:'Station Row',loop:'The Green Line',noon:'The west arcade',bindery:'The Bookbindery'})[voices[k][0]];
  const off=[
    ['erin','tracy','The room on paper','steps',3,
      'Could you find out if Tracy ever got a room to read in? I can do one with the windows on either side. There’s a bit of a question about a door.',
      'I can fit sideways through anything. Ask if there’s room for a footstool. I’d rather have a footstool than the door.',
      'Erin is kneeling on the terrace. She’s taped out the floor of an apartment. Tracy has left her shoes just outside a short white line.',
      'I put the window here so the sun comes over your shoulder. You get the river all afternoon.',
      'Good. If anyone asks, tell them I’m still out looking for a place.',
      'They sit down on the terrace. Half an hour later a little rectangle of sun moves off the book and up the wall.'],
    ['diana','tadeg','At the next bend','hall',4,
      'I want to walk with somebody who knows exactly how long a minute is. And then I want them to be wrong.',
      'I can try. Tell her I’ll leave the watch on the bottom step. I’ve got a very reliable pair of legs.',
      'Tadeg has a piece of folded paper under one arm. On the back somebody has drawn two bends in a road.',
      'Start here. When you think a minute has gone by, tap me.',
      'I was going to do it ages ago. You were right in the middle of telling me about the letter.',
      'They pass their starting point. A bit of steam has crept under the glass of the watch.'],
    ['jocelyn','breezy','The spokes after midnight','wheels',6,
      'There’s one bright little note in the back wheel. If Breezy happens to be out tonight I’d love her to take a listen before I get rid of it.',
      'Nobody touch that bike. Tell her I’m bringing the long microphone. Is the kettle still doing that thing?',
      'A very long black cable has come through the spoke shed window. Jocelyn has the bike upside down and is turning the pedals with a finger.',
      'Like that? I can do it with a little more steering if you want.',
      'Keep going. I need about another eight seconds. Then just say what you said when I came in.',
      'On the first program in the morning a little silver sound goes by. A voice says, “Mind the thing on the floor.”'],
    ['max','vanessa','Out of order','drive',2,
      'I have tickets for two at the play tonight. They’re for the same seat at different performances. I’m going to need an expert.',
      'If I put a standing place by the first row I can get you both in. The other person might have to do a line or two.',
      'Vanessa has a playbill open at the cast list. Max is learning a short speech about a piece of very important furniture.',
      'Do I come on before the sofa or after the sofa?',
      'You’re holding up the other end. If all goes well it should be pretty much together.',
      'On the way out of the theater he buys a second playbill. There’s a small space in the middle of the page that will just take a name.'],
    ['kathy','madeleine','A plate at the junction','wash',1,
      'Will you ask who’s on the last train? I just need to know what time to have the hot plates out.',
      'The last one has the crew and a woman with a cello. There are five of us if she puts the cello down.',
      'A little blue cloth has appeared on a box under the line. The two women are working out where to put a bowl of soup when the bells go off.',
      'We can fit another plate just here if you don’t have to get at this switch.',
      'We do, but only if a train comes. If that happens we can finish up on the way.',
      'They wait for the last train with five covered plates. When it comes there are six. Kathy takes two spoons out of her pocket.'],
    ['debbie','nazanin','A musical chair','strings',5,
      'I’ve got a chair that plays a note if you rock it back. Do you think Nazanin would like it if I found another one?',
      'I would love both of them. Tell Debbie we’ll probably have to sit down a lot. She might want to bring a book.',
      'The chairs are facing one another. Under the front left foot of one there is a folded piece of cardboard.',
      'That got the squeak out. Do you want me to do yours?',
      'No. Yours does the low part. I’m the squeak.',
      'Someone passing on the opposite bank slows down so much that a turtle on the towpath overtakes him.'],
    ['amelie','isha','A period of still air','tank',7,
      'I’ve always wanted a picture of the wind. Ask Isha what she’d need. I’ve got a lot of it.',
      'I’ll bring the camera and a very thin piece of paper. Tell her if she’s got a little bit of last week’s wind to bring that as well.',
      'Under a row of dripping taps the two women stand with an almost transparent page between them. Nobody comes through the door for a long time.',
      'Do you want me to go round and open the other window?',
      'Wait. You see that little place where it’s been folded? Just breathe on it.',
      'In the pale square that comes out of the last tray there is a mountain no higher than your thumb.']
  ];
  const duet=k=>off.findIndex(q=>q[0]===k||q[1]===k);
  const passed=s=>Object.values(s.pass).filter(q=>q.done).length;
  function place(s,k){
    const j=crew.indexOf(k),i=j>>1,left=!(j%2),t=watch(s),n=night(s);
    const id=duet(k),q=off[id];
    if(s.pass[id]?.accepted&&t===q[4])return q[3];
    if(t===0||t===4)return tools[i].k;
    if(t===1)return left?tools[i].k:tools[(i+1)%7].k;
    if(t===2)return left?(i%2?'hall':'wheel'):tools[i].k;
    if(t===3)return tools[M.wrap(i+(left?2:-2),7)].k;
    if(t===5){
      if(S.openBath(s)&&[0,8,13].includes(j))return 'below';
      if(s.jobs[k]&&i%2===Number(left))return i%3?'hall':'wheel';
      return tools[(i+n)%7].k;
    }
    if(t===6)return tools[(i+n+2)%7].k;
    return left?tools[(i+1)%7].k:tools[(i+3)%7].k;
  }
  const here=(s,k)=>crew.filter(x=>place(s,x)===k);
  function find(k){
    const room=place(read(),k);H.visit(room,'measure:'+k,'person');
  }
  const link=['The borrowed hour',duets,'duets'];
  function directory(){
    const s=read();
    page('After closing time',date(s)+text('A page in the Book where everyone can come after their other shift. The clock here only moves when you give it a push.'),[
      ...crew.map(k=>[name(k),()=>find(k),'find-'+k,S.label(place(s,k))+(s.jobs[k]?'   ✓':'')]),
      link,H.time,H.map,H.guide,H.back
    ],'evening');
  }
  function schedule(k){
    const s=read();
    page(name(k)+'’s night',date(s)+text('Ask for a walk. If you choose a later hour the little clock here will travel with you.'),[
      ...M.list(8).map(j=>{
        const from={...s,clock:s.clock+j},u=place(from,k);
        return [S.hour(watch(from))+'   ·   '+S.label(u),()=>{if(j)step(s,j);find(k);},'go-'+j,j?'Night '+night(from):'Here now'];
      }),
      ['In the daytime',()=>H.open(dayDoor(k),k),'day',dayName(k)],H.people,H.guide,H.back
    ],{kind:'person',people:[k],i:S.index(k)});
  }

  function meet(k){
    const s=read(),i=S.index(k),id=duet(k),j=crew.indexOf(k)%2+1,r=voices[k];
    const ready=place(s,k)===off[id][3]&&watch(s)===off[id][4]&&s.pass[id]?.accepted;
    const level=s.talk[k]||0;s.talk[k]=level+1;write(s);
    const choice=s.jobs[k];
    const line=choice&&level%3===0?r[5]:r[2+level%3];
    page(name(k),date(s)+text(r[1])+speak(k,line)+
      (choice?slip('Here in the baths',choice.after):''),[
        ready&&['Sit in with them',()=>together(id),'together',off[id][2]],
        [choice?'The thing we mended':'See what needs fixing',()=>FarmMeasureCases.visit(i,j),'job',FarmMeasureCases.at(i,j).name],
        [s.pass[id]?.done?'An hour to remember':'Any plans for later?',()=>promise(id,k),'later',off[id][2]],
        ['Stay a little longer',()=>meet(k),'more'],['When are you here?',()=>schedule(k),'when'],
        H.desk(i),link,H.people,H.guide,H.back
      ],{kind:'person',i,people:[k]});
  }
  function duets(){
    const s=read(),number=passed(s);
    page('The borrowed hour',ribbon('Seven appointments',number+' / 7')+
      text('People who work different shifts keep leaving notes for each other in the rack. Take one across the baths and you may be asked to stay.')+
      (number===7?slip('The last ticket','Everyone who works here had an evening away from the desk. There is a smaller ticket in among the others.'):''),[
        number===7&&['Look at the little ticket',empty,'ticket'],
        ...off.map(([a,b,title,room,t],i)=>{
          const q=s.pass[i];
          return [(q?.done?'✓ ':'')+title,()=>promise(i),'note-'+i,
            q?.accepted?S.hour(t)+' · '+S.label(room):q?.asked?'Find '+name(q.to):name(a)+' and '+name(b)];
        }),
        H.people,H.time,H.map,H.guide,H.back
      ],'note');
  }
  function promise(id,k=null){
    const s=read(),q=s.pass[id]||{},[a,b,title,room,t,ask,say]=off[id];
    if(q.done)return together(id);
    const now=watch(s),time=M.wrap(t-now,8);
    if(q.accepted){
      page(title,date(s)+speak(b,say)+slip(S.hour(t),name(a)+' and '+name(b)+' are meeting at '+S.label(room)+'. You’re invited.'),[
        [time?'Go to the appointment':'Join them',()=>{
          if(time)step(s,time);
          H.visit(room,'measure:'+a,'person');
        },'join',time?'Wait '+time+' bells':'They’re both here'],
        ['Find '+name(a),()=>find(a),'first'],['Find '+name(b),()=>find(b),'second'],link,H.guide,H.back
      ],{kind:'pair',i:S.index(a),people:[a,b]});
      return;
    }
    if(k===b&&q.asked){
      q.accepted=true;write(s);return promise(id);
    }
    const atDoor=k===a;
    page(title,date(s)+
      (q.asked||atDoor?speak(a,ask):text(name(a)+' has a note for '+name(b)+'. It’s folded into the exact shape of the slot on the rack.'))+
      (q.asked?fine('Ask about plans for later when you find '+name(b)+'.'):''),[
        q.asked?['Take the note to '+name(b),()=>find(b),'carry',S.label(place(s,b))]:
          atDoor?['I’ll take it',()=>{
            s.pass[id]={asked:true,to:b};noteOnce(s,id);write(s);promise(id);
          },'take']:['Ask '+name(a)+' about plans',()=>find(a),'source',S.label(place(s,a))],
        link,H.people,H.guide,H.back
      ],{kind:'note',i:S.index(a)});
  }
  function noteOnce(s,id){S.note(s,'You offered to carry a note. '+off[id][2]+'.','note-'+id);}
  function together(id){
    const s=read(),q=s.pass[id],[a,b,title,room,t,,,line,x,y,after]=off[id];
    if(!q?.accepted)return promise(id);
    if(!q.done&&(watch(s)!==t||H.place()!==room))return promise(id);
    const old=q.done;
    if(!old){
      q.done=true;q.night=night(s);
      S.note(s,'One hour away from the counter. '+title+'.');
      if(passed(s)===7)S.award('duets','The seven notes got through. Everybody had an hour off.');
      write(s);
    }
    page(title,ribbon(name(a)+'   ·   '+name(b),'Night '+q.night)+text(line)+speak(a,x)+speak(b,y)+text(after),[
      passed(s)===7&&['A ticket from the rack',empty,'ticket'],
      link,['Walk to '+name(b),()=>find(b),'other'],H.map,H.guide,H.back
    ],{kind:'pair',i:S.index(a),people:[a,b],table:false});
  }
  function empty(){
    const s=read();
    if(passed(s)<7)return duets();
    page('One hour, transferable',
      text('For some reason the ticket is made of blotting paper. There are seven pairs of fingerprints at the bottom of it.')+
      slip('On the back','Good for one hour doing absolutely nothing. May be used repeatedly on presentation of the original hour.')+
      (s.stubs.hour?fine('Nobody has put a hole in it yet.'):''),[
        ['Use it now',()=>{
          s.stubs.hour=true;step(s);
          page('An hour in the chair',text('Somewhere in the building a small motor goes off. You hadn’t noticed it was on.')+
            text('A warm bottle rolls out from under your chair. A bare foot comes over the edge of the pool and stops it. For the rest of the hour everything can look after itself.'),[
              ['Keep the ticket',empty,'ticket'],H.ride,H.guide,H.back
            ],'evening');
        },'use'],link,H.guide,H.back
      ],'note');
  }
  FarmLife.register({'measure-people':directory,'measure-find':k=>crew.includes(k)?find(k):directory(),'measure-duets':duets});
  return {actor,name,duet,off,passed,place,here,find,link,directory,meet,promise,together,duets,schedule};
})();
