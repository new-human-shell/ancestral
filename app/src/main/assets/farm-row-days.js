/* The things you can find somebody in the middle of. Each person has
   work, a friend, a few disagreements, and something they do for fun.
   No relationship scores. The only person who moves these stories is
   the one who lives here. */
'use strict';
window.FarmRowDays=(()=>{
  const {show,scene,text,fine,event,open,turn}=FarmPage;
  const {name,base,entry,panel,remember,route,overhear,go,room,day,present,location,done,back}=FarmRow;
  const signs={
    debbie:'Please read the bottom sign before reading this one.',
    breezy:'WET PAINT. I am very serious about this.',
    erin:'Please return the tape measure when you’re done measuring the tape measure.',
    sakura:'Out hunting for dinner. Try the river.',
    avery:'Come in whenever. I can tell you what happened.',
    leda:'Office hours · Wednesday, five until seven. Bring the thing that went wrong.',
    isha:'The green light by the computer means I’m free.'
  };
  const sign=(k,id)=>id?signs[k]:'There’s a little light in the kitchen window.';
  const mornings={
    debbie:['“Dude. The turtle beat the bus again.”','“Beep. I moved the little red chair closer so I could see what you were doing.”',
      '“Have you seen Breezy? I need her for five minutes. It’s been five minutes since the last time I needed her.”'],
    breezy:['“Can I ask you a question? Okay, first of all, say syrup.”',
      '“I know better than to call you. I’ve been telling the answering machine a very long story.”'],
    erin:['“Yo. I brought tea. I also brought something I am absolutely not going to say out loud in the meeting.”',
      '“I think we can measure it. I also think I should probably eat something before I explain how.”',
      '“They’ve refused to start without you. I tried to talk them out of it.”'],
    sakura:['“Wolkes! Quick. I saw something that means two things.”',
      '“Are you coming for a walk? I put my shoes on before I asked so you’d say yes.”',
      '“I’m hunting for dinner. So far I’ve caught a little cake.”'],
    avery:['“I’ve been standing here refreshing the page and I’d already opened the message. I would like to blame the page.”',
      '“I saw the first twenty minutes and the last three. Ask me anything.”',
      '“I hate how cute that is. Give me a copy.”'],
    leda:['“Before we start. Can you tell me what you thought would happen?”',
      '“Yes, the schedule says two hours. I think we can make excellent use of eleven minutes.”',
      '“I’d like to hear what you were thinking just before you decided that was a silly question.”'],
    isha:['“Wilkees! You didn’t tell me how Mei is. Or Solomon. In that order, please.”',
      '“I got it running. I’m going to have a whole weekend. What do people do for a whole weekend?”',
      '“You’re going to like this. I’ve got two hundred photographs and they’re all of the wrong thing.”']
  };
  function greeting(k,visits){
    const lines=mornings[k].slice(),year=FarmDay.time().year+FarmYears.age()-3;
    if(visits===0&&year>=2018&&FarmLife.role==='jason'){
      const hello={
        avery:'Avery gives you a quick smile. She’s halfway past you before she gives a little wave, too.',
        debbie:'Debbie smiles and moves her things over a little to make room.',
        leda:'Leda looks up, nods, then goes back to the page. The pencil never left the paper.',
        erin:'Erin gives you a small wave from across the room.',
        sakura:'Bagel tilts her head in greeting. Both hands stay in her pockets.'
      };
      if(hello[k])return hello[k];
    }
    if(k==='debbie'&&year>=2024){
      lines.splice(1,0,'“My husband found my wedding ring. It was on a little hook I put up so I wouldn’t lose my wedding ring.”');
      if(year>=2026)lines.splice(2,0,'“Some people say I am more young now than I was ten years ago.”');
    }
    const child=FarmAge.breezyChild+year-2026;
    if(k==='breezy'&&child>=0){
      if(child<=2)lines.push('“If I hold my coffee like this I can open the car and get the stroller out with the same hand. Watch.”');
      lines.splice(1,0,child<=2?
        '“My guy and I finally got the baby to sleep. Then we sat on the kitchen floor watching videos of the baby.”':
        '“That little hiccup at the end of the station ID? That’s my kid as a baby. We recorded it in our kitchen. My guy still does the hiccup right on cue.”');
    }
    return lines[visits%lines.length];
  }
  const work={
    debbie:['Help put the pages in order','instructions'],breezy:['Make a station identification','voice'],
    erin:['How would you measure it?','measure'],sakura:['Go looking for dinner','supper'],
    avery:['Can you show me a movie?','film'],leda:['Look at the slides together','slides'],
    isha:['Let me see the photographs','hand']
  };
  // Location, speaker, listener, exchange. A conversation has an ending
  // of its own, including when the player chooses to say nothing.
  const threads=[
    ['square','debbie','breezy',[
      ['debbie','Why are we waiting for the bus?'],
      ['breezy','Because it’s raining.'],
      ['debbie','Your car is right there.'],
      ['breezy','I know. I just washed it.']]],
    ['cinema','debbie','breezy',[
      ['breezy','It’s starting. Wake up.'],
      ['debbie','Don’t. I like this part.'],
      ['breezy','But you’ve been asleep the whole time.'],
      ['debbie','I know. I dream little scenes in between the ones you wake me up for.']]],
    ['roof','isha','breezy',[
      ['breezy','It’s going to be black. You need the flash.'],
      ['isha','Give it a minute.'],
      ['breezy','Oh my god. How many stars is that?']]],
    ['roof','debbie','isha',[
      ['debbie','Take one of my hands.'],
      ['isha','Can you let go of the railing?'],
      ['debbie','Why would I do that?'],
      ['isha','Right. Sorry. Hold very still.']]],
    ['roof','avery','breezy',[
      ['avery','If I fell from up here in a movie, how long would the music go on?'],
      ['breezy','I’d stop it before you fell.'],
      ['avery','You’re hired.']]],

    ['wash','debbie','breezy',[
      ['debbie','I took your car and I took your friend to lunch.'],
      ['breezy','I’m your friend.'],
      ['debbie','Yes. It was a very efficient crime.'],
      ['breezy','You’re still wearing your seat belt.']]],
    ['cinema','debbie','avery',[
      ['avery','I got the ending wrong. I’m furious.'],
      ['debbie','You wrote the ending.'],
      ['avery','I know. And now I have to find out what it is.']]],
    ['lockup','debbie','erin',[
      ['erin','There are five instructions. You numbered three of them two.'],
      ['debbie','It’s three different kinds of two.']]],
    ['table','erin','leda',[
      ['erin','It’s weird.'],
      ['leda','Yes. And if it worked?'],
      ['erin','Then we’d be able to see somebody change their mind before they tell us.'],
      ['leda','Where do you keep the chairs?']]],
    ['table','sakura','leda',[
      ['sakura','He said he didn’t want anything. I got him one anyway.'],
      ['leda','Which one did you get?'],
      ['sakura','The one he pointed at when he said he didn’t want anything.']]],
    ['roof','avery','isha',[
      ['isha','There’s an elbow in the corner.'],
      ['avery','I know whose elbow it is. If you cut it out it’ll look like I’m having all this fun by myself.']]],
    ['cinema','breezy','avery',[
      ['breezy','The music here is so good.'],
      ['avery','I know. I’ve seen the credits four times.']]],
    ['square','erin','isha',[
      ['isha','Our line goes straight up every single morning at seven.'],
      ['erin','The sunrise?'],
      ['isha','The woman who plugs it in.']]],
    ['square','debbie','isha',[
      ['debbie','I put the step stool in the window for the small people.'],
      ['isha','How will they get it down?'],
      ['debbie','Hang on.']]],
    ['roof','debbie','breezy',[
      ['breezy','Tell her about the time the car wouldn’t start.'],
      ['debbie','It was the car next to our car.'],
      ['breezy','You were in there such a long time.'],
      ['debbie','So were you.']]],
    ['cinema','sakura','avery',[
      ['sakura','You put the moon on both sides of the bus.'],
      ['avery','What if somebody gets a seat on the wrong side?']]],
    ['square','erin','isha',[
      ['erin','Five minutes. I just want you to see it once.'],
      ['isha','Can I bring my lunch?'],
      ['erin','That’s the entire experiment.']]],
    ['roof','erin','sakura',[
      ['sakura','Right now the moon is inside your cup.'],
      ['erin','Careful. That took me forty minutes to arrange.']]],
    ['cinema','erin','avery',[
      ['erin','Between the two of us, we saw the whole movie.'],
      ['avery','We missed six minutes.'],
      ['erin','I know. I have a theory about those six minutes.']]],
    ['river','sakura','avery',[
      ['sakura','I dropped something in the river.'],
      ['avery','Did it by any chance have a small shopping cart attached to it?']]],
    ['river','debbie','leda',[
      ['leda','The third drawing is my favorite.'],
      ['debbie','It’s a blank page.'],
      ['leda','I had to hold it up to the window to see the other drawing coming through.']]],
    ['square','sakura','leda',[
      ['sakura','Want me to get all the signs translated?'],
      ['leda','Actually, could you leave one blank? I want to try something.']]],
    ['roof','avery','debbie',[
      ['avery','What if you made the projection screen out of the sheet people kept their height marks on?'],
      ['debbie','Then a very tall lady is going to be about five feet eleven for sixty years.']]],
    ['square','breezy','isha',[
      ['isha','I can tell which side of the table you sat on from a picture of a napkin.'],
      ['breezy','Oh. Did I get paint on anything else?']]]
  ];
  const visits={
    debbie:{wash:'She’s holding two pages up against the window.',cinema:'She takes the corner seat and puts her jacket on the one next to her.',roof:'She’s brought a paper turtle up here to see the moon.'},
    breezy:{wash:'She has a stripe of paint in her hair and a little paintbrush tucked behind each ear.',signal:'The red light stays on for an extra second after she stops singing.',square:'She shuts the car door with her hip.'},
    erin:{lockup:'She says she came in for five minutes. The kettle has boiled three times.',table:'She has written a number on the inside of her wrist.',river:'She’s timing the gaps between the ducks.'},
    sakura:{river:'She’s looking for something on the other side of the water.',table:'The last page of her notebook is entirely pictures of the things she wants to eat.',cinema:'She gets here just in time for the movie to end.'},
    avery:{cinema:'Her ticket is a little accordion by the time she gets to her seat.',studio:'She’s choosing a frame. The photograph is already on the wall.',river:'She’s leaning all the way over the railing. “That’s where the wheel went.”'},
    leda:{table:'She has quietly moved everyone’s chairs into the shape she wants to talk about.',lockup:'She has taken the lid off a large box marked “Lids”.',river:'She counts something on the fingers of one hand.'},
    isha:{studio:'One little green light. Her hands are suspended an inch above the keyboard.',square:'She has a paper frame. She’s holding it up to different parts of the street.',roof:'She’s trying to take a picture of somebody on a roof taking a picture of somebody.'}
  };
  const later={
    debbie:['“I did a second edition.”','The turtle has only moved half an inch. A tiny triangle of light reaches him from the open door.'],
    breezy:['“Shh. It’s the new one.”','The tune comes through the wall of the café. She’s mouthing the words a little ahead of it.'],
    erin:['“I finally said the weird thing at the meeting.”','“Three people wrote it down. One of them was me, in case nobody else did.”'],
    sakura:['“You missed a word.”','It’s on the back of the sign. 帰. “To go home. I thought you’d see it on the way back.”'],
    avery:['“You left this here.”','It’s a little photograph, with a square of wallpaper stuck to the tape at each corner.'],
    leda:['“Someone in the front row wants to try your version. Would you have time on Wednesday?”','She uncaps a pen. “I have Wednesday.”'],
    isha:['“I sent the picture to the printers, and they asked me if I knew there was a hand in it.”','“I said I knew the hand.”']
  };
  function hello(k,id,greet=false){
    if(!greet&&k==='sakura'&&id==='river'&&FarmDay.time().night&&FarmGame.inspect().area==='row-river'){
      return FarmRowShow.lilac(()=>hello(k,id,true));
    }
    const old=entry(k),first=old.day!==day(),visitsSoFar=old.visits||0;
    const company=present(id).filter(j=>j!==k);
    const aside=visits[k]?.[id]||'The little clock over the station ticks once.';
    const follow=old.piece&&old.day<day()&&first;
    remember(k,{day:day(),visits:visitsSoFar+1});
    const line=greeting(k,visitsSoFar);
    const {group}=FarmPage;
    panel(k,follow?later[k]:[line,aside],[
      [work[k][0],()=>use(base(k),work[k][1]),'work'],
      group('Stay and talk',[
        company.length&&['Listen for a minute',()=>listen(id,present(id),k),'listen',company.map(name).join(' · ')],
        k==='debbie'&&window.FarmHelen?.entry?.(),
        ['What else are you working on?',()=>leisure(k),'more'],
        old.piece&&['Your window on the night bus',()=>open('last-bus'),'ride',old.piece]
      ],company.length?company.map(name).join(' · '):''),
      group('Spend time together',[
        ['Can I come along?',()=>followAlong(k),'walk'],
        group('Away from work',[window.FarmFlats?.offer?.(k),window.FarmDayOff?.invite?.(k),window.FarmThursday?.option?.(k)]),
        group('Around town',[window.FarmBackroad?.offer?.(k),window.FarmSkyTown?.offer?.(k)])
      ]),done
    ]);
  }
  function followAlong(k){
    const next=FarmRow.next(k,'');
    panel(k,signs[k],[
      ['Meet up later',()=>FarmRow.find(k,next.id,next.n+4),'next',FarmCallClock.display(next.n)+' · '+FarmRow.nameOf(next.id)+' · Visit in time'],
      ['Walk to '+FarmRow.nameOf(base(k)),go(base(k)),'base'],
      ['Look at the departures board',()=>route(k),'route'],done
    ]);
  }
  function listen(id,who,lead=''){
    const pair=threads.filter(([key,u,v])=>key===id&&who.includes(u)&&who.includes(v)&&(!lead||lead===u||lead===v));
    const s=FarmRow.entry('talks'),key=id+'-'+lead,index=(s[key]||0);
    if(pair.length){
      remember('talks',{[key]:index+1});
      const [,,,words]=pair[index%pair.length];
      show('Between stops',words.map(([k,line])=>'<div class="life-speaker">'+avatar(FarmRow.person(k),'life-portrait')+
        '<div><b>'+esc(name(k))+'</b>'+text('“'+line+'”')+'</div></div>').join(''),[
        ['Stay out of it',closeModal,'quiet'],
        ...Array.from(new Set(words.map(w=>w[0]))).map(k=>['Talk to '+name(k),()=>hello(k,id),k])
      ],'station');return;
    }
    if(who.length>1){
      const [u,v]=lead?[lead,...who.filter(k=>k!==lead)]:who;
      return scene('A table by the door',[name(u)+' is talking with '+name(v)+'. They keep glancing at a page covered in small circles.',
        name(v)+' turns the page upside down. They both start laughing.'],[
        ['Ask '+name(u),()=>leisure(u),u],['Stay out of it',closeModal,'quiet']]);
    }
    if(who[0])return panel(who[0],visits[who[0]]?.[id]||signs[who[0]],[
      ['Say hello',()=>hello(who[0],id),'hello'],back]);
    scene('A seat on the platform',['You can hear someone pulling a metal shutter up a few inches at a time. Then there’s a little crash.',
      'The radio comes on.'],[['Find the radio',go('signal'),'radio'],['Check the timetable',FarmRow.directory,'row'],back]);
  }
  function leisure(k){
    const other={debbie:'turtle',breezy:'window',erin:'tea',sakura:'moon',avery:'photo',leda:'course',isha:'model'};
    use(base(k),other[k]);
  }
  function use(id,key){
    if(id==='wash'||id==='signal')return FarmRowPrint.use(id,key);
    return FarmRowShow.use(id,key);
  }
  return {sign,hello,overhear:listen,use};
})();
