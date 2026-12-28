/* Twelve histories. The action, written accounts and surviving
   objects live independently. The witnesses age out of each record. */
'use strict';
window.FarmRiverStory=(()=>{
  const S=FarmRiver,C=()=>FarmRiverCity,P=()=>FarmRiverPeople,T=()=>FarmRiverTrades,H=()=>FarmRiverHouse;
  const {homes,read,save}=S;
  const hands=['Steps','Fire'];
  const laws=[
    ['Boats may take the causeway from the boatyard straight to the salt pans.',
     'The potters’ path runs from the kiln straight to the oil press.'],
    ['Bread is exempt. Everything else carries an extra silver piece in tax.',
     'A household gives you a discount once you’ve earned two marks of trust.'],
    ['The boatyard, kiln and press have first water. Each gets one extra measure.',
     'The ovens, dye vats and salt pans have first water. Each gets one extra measure.'],
    ['Elders come first on every roll. Children come home when the lamps are lit.',
     'Children give the roll its order. They eat with the household next door at lamplight.']
  ];
  const cases=[
    {
      title:'The plank that went away',item:0,find:'A little red peg with a wet end',mark:'tav',
      open:'At daybreak the middle of the crossing is gone. A reed mat hangs from the last post, dripping. On the far side a girl in a yellow dress has been waiting for the first boat.',
      first:[0,2,'There was a man out there in the dark. He put his shoulder under the boards. I know his shadow. It’s the one with the missing arm.'],
      second:[2,0,'I cut that shadow myself. Look down by the old kiln. The whole plank is there, and a little girl is trying to make a boat of it.'],
      rulings:[
        ['Lay the mat over the gap','The girl has to wait most of the morning. She’s the first to go across with dry feet. Before she gets to the other side a clerk is measuring the width of the new road.'],
        ['Line the bottom of the boat','She sets her bed in the bottom and has to turn it over to stop a hole. The boat takes her back and forth all afternoon.']
      ],
      rolls:['The brothers at the gate removed the worn timber by order. At dawn they raised a causeway. No one missed the crossing.',
        'The water took the planks during the night. A little girl mended the bottom of a boat with her bed. For years the potters took her path.'],
      dirt:'One end stayed dry under a board. A line of red goes all the way round the middle, exactly where the water came.',
      echo:'The girl grew tall enough to see the river from her window. She still watches for a man with one arm.'
    },{
      title:'An extra place',item:1,find:'A black heel of bread',mark:'sim',
      open:'The bread chest has gone home empty. Twelve loaves went to the oven and thirteen came back. On the baker’s slate there’s a price by every name except the last one.',
      first:[1,1,'I was going to burn the first one. It’s how I tell when the oven’s hot enough. Someone must have taken it off the shelf.'],
      second:[4,2,'That’s the one I bought. You can see the little mark where I pressed an olive in it. I’ve been saving it for my sister.'],
      rulings:[
        ['Replace the testing loaf','The baker pays for the new one and sticks it high up where the smoke can reach it. There’s a little girl at the door with a very long stick.'],
        ['Set a place for the sister','There’s a ring of black crumbs by the time she gets there. You break the fresh loaf over the bowl and leave half beside the door.']
      ],
      rolls:['Every household gave one small measure of grain to keep bread free of the toll. The extra loaf went to heat the ovens.',
        'When the sick girl came home she ate what the whole house had saved her. From then on a familiar face was good for some of the price.'],
      dirt:'A round stone is still in the crust. There’s a small tooth mark in the stone.',
      echo:'The baker’s first piece of bread is always very black on the bottom. It has become the part people ask for.'
    },{
      title:'What went through the wall',item:4,find:'A stoppered lamp with a crooked spout',mark:'mur',
      open:'One morning there’s a damp square on the wall between the oil press and the dye vats. Two women come out with buckets. Both of them brought a bill for the water.',
      first:[4,0,'I dug the channel when I was a boy. It runs from the press right under the hearth. Put the light on the ground and look.'],
      second:[3,1,'There was a stream here before we made the house. I held a shell to the wall as a girl and heard it. The oil man had a shell too.'],
      rulings:[
        ['Light the narrow channel','You send a tiny boat with an oil lamp on it. It comes out under the press. Someone has written a price on the hull.'],
        ['Put the oil on the wall','An old line comes up through the plaster. It goes straight through both houses and on to the lamps in the next street.']
      ],
      rolls:['The first channel, paid for and maintained by the men at the press, was reopened with oil and fire.',
        'They listened to the old stream until it came back. The first cup was dyed blue so everyone could see it running.'],
      dirt:'A blackened wick. One side of the bronze is flattened where somebody pushed it under a low wall.',
      echo:'Once a year we put a little boat through there for the people still listening on the other side.'
    },{
      title:'The house in the jar',item:2,find:'A piece of a jar with six names',mark:'ita',
      open:'The river is in the houses. On the roof of the kiln a potter is calling names from a wet list. Six small voices are answering from the same enormous jar.',
      first:[2,1,'There are six people in our house. I have a place for each name on the side of this pot. What do I do with someone else’s child?'],
      second:[3,2,'The little girl who isn’t on the list hid me in there. She doesn’t like it when anyone says her name. Could you please count her without saying it?'],
      rulings:[
        ['Copy the names on dry clay','The potter writes them carefully and hires a boat to go from door to door asking which house the extra voice belongs to.'],
        ['Have the children answer','You put a new jar on the roof of the house next door. One child goes over to it, takes a breath and calls her own name.']
      ],
      rolls:['All six members of the household were counted and returned safely. An older relative received the extra child.',
        'The children on the roof called to the neighboring houses. The last house to answer was empty until the children went in.'],
      dirt:'Six names were incised before firing. There is room for another under the handle. A wet hand has rubbed the clay smooth.',
      echo:'The high water mark is halfway up the jar. You can see daylight through a little hole by the last name.'
    },{
      title:'The ferry comes ashore',item:3,find:'A length of blue cord on a door hinge',mark:'tav',
      open:'A new road goes all the way to the dry side of the river. The old ferry house is moving along it, a plank at a time. Someone is still inside.',
      first:[0,1,'There was a bed on the bottom once. It grew into a whole house. We could pull it back to the yard if we had a long enough line.'],
      second:[3,0,'My sister has never been farther than the point of her own boat. She asked me if I’d take her sailing over the hill.'],
      rulings:[
        ['Twist a rope for the yard','The first man to pull gets a knock from inside. A girl asks very politely whether this is where you board for the lower river.'],
        ['Cut a sail for the road','The house takes the corner very slowly. At the top of the hill the woman waves you in. All the cups have slid to one end of the table.']
      ],
      rolls:['Six hands and a new line restored the ferry to the yard. Trade resumed across the old causeway.',
        'A woman put a sail on her house and invented the road over the hill. The pressers and potters still walk beside it.'],
      dirt:'A loop of twisted flax runs through the hinge. The inner end was knotted by someone who couldn’t reach the outer one.',
      echo:'There’s a lamp in the window of a house on the hill. If you wait for a breeze you can see it rock.'
    },{
      title:'The white loaf',item:5,find:'A cake of salt cut into twelve',mark:'sim',
      open:'A loaf of white stone has appeared on the common table. The twelve pieces have been put back together with a little honey. A man from the hills is asking for his change.',
      first:[1,0,'That’s how we measure what comes out of the oven. Lay it beside the bread. If it’s larger, the baker owes you a little loaf.'],
      second:[5,1,'Someone took my wage and painted a crust on it. I was supposed to take it home in a bag. Now the dog won’t leave me alone.'],
      rulings:[
        ['Make a new measure','A child holds the white block against a warm loaf and says the loaf is twice as big. You have to let her choose the direction.'],
        ['Pay the man from the hills','He takes the whole block home in a sack. The dog has to be carried across the courtyard on account of the honey.']
      ],
      rolls:['The assembly furnished a permanent standard for the bakers. Bread of this weight shall pass toll free.',
        'People on the hill came down to break a day’s wages together. To this day the salt men trade by the name.'],
      dirt:'Twelve equal divisions in a block that was never baked. A small black ant has made a home in the honey.',
      echo:'Some people bring a loaf across the table before the first course and bargain over its shadow.'
    },{
      title:'A jar with two mouths',item:2,find:'A twin handle with a mended crack',mark:'mur',
      open:'Two vessels share a single handle. The one marked river fills on the right bank. The one marked house is full before anybody puts it in.',
      first:[2,2,'I made it with a little shelf inside for my bird. Then we got the bird out and I forgot about the shelf.'],
      second:[5,0,'There’s a hole under one thumb. It only opens when someone is picking it up. Take the thing apart while it’s dry.'],
      rulings:[
        ['Fire a copy in two parts','The potter makes two handles this time and everyone goes away with a full measure. The bird goes home with the extra shelf.'],
        ['Carry water in the copy','Two women use one handle all the way down the hill. By the time they get to the pans the chalk mark is wet on both sides.']
      ],
      rolls:['The potters discovered the defect. Water was turned back to the first channel and distributed in separate measures.',
        'There was just the one water all along. Two women at the pans took it home together.'],
      dirt:'A little hollow has been stopped up where a thumb would rest. A white crust goes right through the join.',
      echo:'The drinking cups in this house still come in pairs. One for you and one for your bird.'
    },{
      title:'The fires on the bank',item:1,find:'A slate dusted with flour',mark:'ita',
      open:'The river is rising again. Someone has been down the road knocking on all the doors that stayed shut the last time. A row of breakfast fires is burning out in the rain.',
      first:[1,2,'I can tell you exactly who was here. Everyone put a hand on the slate before they picked up a loaf.'],
      second:[4,1,'I put my hand there four times. Three women can’t get up the steps and I promised to take them their bread.'],
      rulings:[
        ['Carry bread up the steps','A baker stands on the top stair and calls each name until a lamp comes on. For a long time he’s calling his own.'],
        ['Carry it door to door','A little girl carries four loaves down the bank. Every time a door opens she gets a second name for the person she’s looking for.']
      ],
      rolls:['The head of each household was present on the steps. The clerk counted one loaf a hand.',
        'The children carried bread to the old ones. Some went to sleep at the last house on the round.'],
      dirt:'Four left hands in a thin white film. The little finger bends in the same way on all four.',
      echo:'When they hand you a loaf here they always ask how far you’re going with it.'
    },{
      title:'A salt road in the sky',item:5,find:'A mirror edged with salt',mark:'tav',
      open:'The old ferry can’t be seen from the gate anymore. Far above the road, a small bright spot travels along a row of white stones from one end to the other.',
      first:[5,1,'We were trying to let the boatman know we were coming. He never looks up except when the sun hits his bowl.'],
      second:[4,2,'We’re going the other way. The stones go up to the oil house. My little brother can find them even in a storm.'],
      rulings:[
        ['Make the ferry shine','You put a white edge on the boat. The spot of light reaches the basin and a moment later somebody sends one back.'],
        ['Mark the path up the hill','You carry a cake of salt up the road. There’s a whole company of small brothers behind you when you reach the top.']
      ],
      rolls:['The salt workers established a line of signals along the causeway. Boats resume the short crossing at first light.',
        'The children invented a way home that was visible to one another even from different houses. They taught it to the potters.'],
      dirt:'White crystals cover the rim of the polished disk. A yellow spark travels to the ceiling when you turn it.',
      echo:'At first light two patches of yellow lie side by side on the wall. Someone built another kitchen across the way.'
    },{
      title:'A price in blue',item:3,find:'A scrap of dye with three knots',mark:'sim',
      open:'All the prices in the market have washed away. One length of cloth still has a row of little knots in it. There are three loaves under the cloth.',
      first:[3,1,'The knots are for the baker. He asked me once if I could tie up a number so it would travel home with him.'],
      second:[1,0,'When I was a boy those were the names of three children. Nobody ever asked their price. We used to give them all the black bits.'],
      rulings:[
        ['Cut six measures','The dyer puts one strip over each counter. People who come to buy a loaf can lay its price across it before paying.'],
        ['Tie up three lunches','The baker turns the cloth into little bags for the children. A child comes back for a fourth. She’s carrying a string of her own.']
      ],
      rolls:['The assembly established six public scales of prices. The smallest loaf was exempt.',
        'Every knot was a promise between two households. The bakers still keep a few for people coming home late.'],
      dirt:'Three knots in a strip of linen. White flour has gone all the way into the middle one.',
      echo:'Every time I undo a knot I remember a different child. By now there must have been hundreds.'
    },{
      title:'The second river',item:0,find:'A reed whistle full of silt',mark:'mur',
      open:'A sound like a hundred men drinking comes out of the ground. The river runs high and brown above the road and perfectly clear inside the house with blue doors.',
      first:[0,0,'I put a jar under the water when I was a boy. I know that sound. Someone’s opened a door into the river.'],
      second:[3,2,'There’s a hole by the dye house. If I hold a reed in it you can hear somebody else playing the other end.'],
      rulings:[
        ['Stop up the first channel','The water slows until you can see all the way to the floor. There’s a mark on the clay in the shape of a tiny door.'],
        ['Put a reed through the wall','You hear the beginning of a tune. A child at the dye house puts her mouth to the other end and plays the rest of it.']
      ],
      rolls:['A reed barrier held the flood and protected the first channel. The old men knew where to place it.',
        'Two children heard the second river singing. It changed direction to get nearer the dyers.'],
      dirt:'Six finger holes. Silt has settled where a drop of blue dried in the mouthpiece.',
      echo:'Sometimes we put our ears to the ground to listen for the end of that song.'
    },{
      title:'Someone is still here',item:4,find:'A thumbprint under a lamp',mark:'ita',
      open:'A clerk has reached the end of the roll. There are six houses, one lamp in each house and a seventh reflection in the dark at the top of the page.',
      first:[4,0,'There was always someone standing behind me at the press. If I looked over my shoulder the mill stopped turning. Can you count someone like that?'],
      second:[0,2,'Every time it gets dark I say my name. Something up there says it back. The funny thing is that it sounds as though it’s reading.'],
      rulings:[
        ['Give the last lamp to the clerk','He looks up. There’s just enough room at the edge of the paper to draw the outline of a hand holding it.'],
        ['Set it in the window','The child turns the wick up until, for the first time, the light goes all the way through the back of the page.']
      ],
      rolls:['The last person in the city was a reader. We managed to take an impression of a single thumb.',
        'When the last child said her name somebody said it back. We left a little place in the wall for whoever it was.'],
      dirt:'A patch of soot on a clay base with a thumb mark in it. Put your thumb there. The ridges are running the wrong way.',
      echo:'The person above the page was still here when we put out the lights.'
    }
  ];
  const lex=[
    ['tav','a crossing paid for','a way back','Which road does a child use when the toll collector turns away?'],
    ['sim','a measured portion','an extra place','Who eats from the loaf nobody ordered?'],
    ['mur','the first channel','water you hear','What went along the wall before the wet patch appeared?'],
    ['ita','a completed list','a voice answering','When a child calls into a jar, who answers?']
  ];
  const caseLink=['The open case',()=>casePage(),'case'];
  const archiveLink=['The archive',()=>archive(),'archive'];
  const digLink=['The street underneath',()=>excavate(),'dig'];
  const curr=s=>cases[s.records.length];
  const ids=s=>curr(s)?[curr(s).first,curr(s).second].map(([h,n])=>P().who(s,h,n)):[];
  const witness=(s,id)=>ids(s).indexOf(id);
  const listened=(s,i)=>!!s.ruling.heard?.[i];
  const heard=s=>[0,1].every(i=>listened(s,i));
  const nextId=s=>ids(s)[listened(s,0)?1:0];
  const allFound=s=>Object.keys(s.pieces||{}).length;
  const both=s=>S.finished(s)&&allFound(s)===12;
  const label=index=>'Season '+(index+1)+'   ·   '+S.seasons[index%4];
  const policy=(s,k)=>laws[k][S.law(s,k)]||'No ruling has survived yet.';
  function road(s){
    return S.gate(s)<0?'One crossing is gone. The first assembly is considering a replacement.':policy(s,0);
  }
  function legacy(s,id){
    const record=s.records.slice().reverse().find(r=>r.ids.includes(id));
    return record?cases[record.index].echo:'';
  }
  function scribeLine(s,hand){
    const last=s.records.at(-1);
    if(!last)return hand?'I keep a second copy under the stove. The heat turns the clay into a very long memory.':
      'We use the flat part of the steps. In the autumn people come down the hill to find out what they did in the spring.';
    return hand===last.hand?'I can still make out the line that begins “'+cases[last.index].rolls[hand].split(' ').slice(0,5).join(' ')+'…”':
      'I have a different account of '+last.title.toLowerCase()+'. I wonder which one they’re reading to the children now.';
  }
  function next(s){
    const q=curr(s),h=q&&homes[q.item];
    if(!q){
      if(!both(s))return {title:'Under the steps',tip:'A sealed chamber lies under the city. Match the objects in the ground to all twelve seasons.',label:'Go down',run:excavate};
      return {title:'The last room',tip:'You can stay in the city as long as you like. The last copy is waiting under the stairs.',label:'The last copy',run:ending};
    }
    if(s.ruling.done)return {title:q.title,tip:'Both hands have written. Choose which copy will outlive you.',label:'Choose a roll',run:copy};
    if(!heard(s))return {title:q.title,tip:'The assembly needs two witnesses. '+P().name(nextId(s))+' is at '+C().label(P().place(s,nextId(s)))+'.',
      label:'Hear the case',run:casePage};
    if(s.pack[q.item]<=0)return {title:q.title,tip:'The assembly needs one · '+h.good+'. Make one, buy one or get it in trade.',label:h.exercise,run:()=>T().start(q.item)};
    return {title:q.title,tip:'Both voices are here. You have the '+h.good.toLowerCase()+' you need to help.',label:'Make a choice',run:decide};
  }
  function casePage(){
    const c=C(),s=read(),n=s.records.length,q=curr(s);
    if(!q)return ending();
    const h=homes[q.item],ready=heard(s),submitted=s.ruling.done;
    const note=n>=4?s.records[n-4]:null;
    c.page(q.title,c.entry(s)+c.ribbon('Season '+(n+1)+' / 12',S.monikers[n%4])+
      c.text(q.open)+(note?c.slip('They grew up hearing',cases[note.index].rolls[note.hand]):'')+
      c.fine(submitted?'Both copies are on the table.':h.good+' requested   ·   '+s.pack[q.item]+' in your basket. Choose a witness to walk to them.'),[
        submitted&&['The two copies',copy,'copy'],
        !submitted&&ready&&['At the assembly',decide,'decide',s.pack[q.item]?'Give one '+h.good.toLowerCase():'Find '+h.good.toLowerCase()],
        ...ids(s).map((id,i)=>[(listened(s,i)?'✓ ':'')+P().name(id),()=>{
          if(listened(s,i))return testimony(id);
          P().talkAt(id);
        },'hear-'+i,c.label(P().place(s,id))]),
        !submitted&&['Make '+h.good.toLowerCase(),()=>T().start(q.item),'work',h.exercise],
        !submitted&&['Try the market',()=>H().stall(q.item),'market'],
        ['The previous seasons',archive,'archive'],['The assembly steps',c.go('court'),'steps'],c.guide,c.close
      ],{kind:S.flood(s)?'flood':'case',index:n,i:q.item});
  }
  function witnesses(){
    const s=read(),q=curr(s),c=C();
    if(!q)return archive();
    c.page('Who was there?',c.text(q.open)+ids(s).map((id,i)=>listened(s,i)?c.speak(id,(i?q.second:q.first)[2],s):
      c.slip(P().name(id),c.label(P().place(s,id)))).join(''),[
        ...ids(s).map((id,i)=>['Find '+P().name(id),()=>P().talkAt(id),'find-'+i]),
        heard(s)&&['The assembly',decide,'decide'],caseLink,c.guide,c.close
      ],{kind:'pair',ids:ids(s)});
  }
  function testimony(id){
    const c=C(),s=read(),i=witness(s,id),q=curr(s);
    if(i===-1)return casePage();
    const visit=s.ruling.heard??={};
    if(!visit[i]){
      (s.ruling.order??=[]).push(id);
      visit[i]={place:P().place(s,id),when:s.step};
      save(s);
    }
    const other=ids(s)[1-i],then=visit[i],ready=heard(s);
    const line=(i?q.second:q.first)[2];
    c.page(q.title,c.ribbon(c.label(then.place),S.watches[then.when%6])+c.speak(id,line,s)+
      (ready?c.fine('The two of them disagree. A decision and a surviving account are two different things.'):
        c.fine('The other witness is '+P().name(other)+'.')),[
        ready?['Set the two side by side',decide,'decide']:['Find '+P().name(other),()=>P().talkAt(other),'next'],
        ['Ask something else',()=>P().meet(id),'more'],caseLink,c.guide,c.close
      ],{kind:'person',id});
  }
  function decide(){
    const s=read(),q=curr(s),c=C();
    if(s.ruling.done)return copy();
    if(!q||!heard(s))return casePage();
    const h=homes[q.item],can=s.pack[q.item]>0;
    const block=ids(s).map((id,i)=>c.speak(id,(i?q.second:q.first)[2],s)).join('');
    c.page(q.title,block+c.slip('One '+h.good.toLowerCase(),can?'Make your decision and hand it over. You will choose which account survives afterward.':
      'You can make it at '+h.place.toLowerCase()+' or look for it on the market.'),[
        ...(can?q.rulings.map(([action],i)=>[action,()=>rule(i),'rule-'+i]):[]),
        !can&&['Make one now',()=>T().start(q.item),'work',h.exercise],
        !can&&['Try the stall',()=>H().stall(q.item),'market'],
        ['See the scene again',casePage,'case'],c.guide,c.close
      ]);
  }
  function rule(choice){
    const s=read(),q=curr(s),c=C(),r=s.ruling;
    if(r.done||!heard(s)||!q||s.pack[q.item]<1)return casePage();
    S.add(s,q.item,-1);
    r.done=true;r.choice=choice;r.day=S.day(s);r.home=s.house;
    const supporter=(choice?q.second:q.first)[0];
    s.publicWorks[supporter]++;s.trust[supporter]+=2;
    S.log(s,q.rulings[choice][0]+'. '+homes[supporter].name+' now has another pair of hands.');
    S.advance(s);
    c.page(q.rulings[choice][0],c.text(q.rulings[choice][1])+
      c.fine(homes[supporter].name+' will keep producing even when the ditch is dry.'),[
        ['Bring the copyists in',copy,'copy'],['Look at the river',c.go('ford'),'ford'],c.guide,c.close
      ],{kind:'finding',index:s.records.length,i:q.item});
  }
  function copy(){
    const s=read(),c=C(),q=curr(s),n=s.records.length,r=s.ruling;
    if(!q)return archive();
    if(!r.done)return casePage();
    const claim=i=>c.speak(P().writer(s,i),q.rolls[i],s);
    c.page('Two hands',c.ribbon(q.title,S.monikers[n%4])+c.slip('What you did',q.rulings[r.choice][1])+
      claim(0)+claim(1)+c.fine('Which account will people carry into the next season? The other will remain legible in the archive.'),[
        ...hands.map((name,i)=>[name+' · '+P().name(P().writer(s,i)),()=>proof(i),'hand-'+i,laws[n%4][i]]),
        ['The witnesses',witnesses,'voices'],c.guide,c.close
      ]);
  }
  function proof(hand){
    const s=read(),c=C(),r=s.ruling,n=s.records.length,q=curr(s),k=n%4;
    if(!q||!r.done)return casePage();
    const jump=k===3&&n<11;
    const root=c.page('A line at the edge',c.slip(hands[hand]+'   ·   '+q.mark,q.rolls[hand])+
      c.fine('Here '+q.mark+' means '+lex[k][hand+1]+'. '+laws[k][hand])+
      c.field('note','A line the copyist may keep',120,r.note||'')+
      c.fine(jump?'Sealing this roll takes the city twenty-two years forward. The children will grow up, the elders will leave. Your household and all the copies stay.':
        'The roll and your line stay in the book on this device.'),[
        [jump?'Seal it and let twenty-two years pass':'Seal this copy',()=>seal(hand,root),'seal'],
        ['Hear both again',copy,'back'],c.guide,c.close
      ],{kind:'word',mark:k});
    root.querySelector('input').oninput=e=>{r.note=e.target.value;save(s);};
  }
  function seal(hand,root){
    const s=read(),r=s.ruling,n=s.records.length,q=curr(s),c=C(),turn=n%4;
    if(!q||!r.done)return casePage();
    const note=root.querySelector('input').value.trim();
    const record={index:n,hand,title:q.title,ids:ids(s),authors:[P().writer(s,0),P().writer(s,1)],note,choice:r.choice,
      first:r.order[0],place:r.heard[0].place,day:r.day,home:r.home,grain:s.wealth.slice(),water:s.water.slice()};
    s.lastCopy=q.title;s.records.push(record);
    s.ruling={};delete s.lens;
    S.event('law-'+n,'The '+hands[hand]+' account of “'+q.title+'” became law.');
    S.log(s,q.title+'   ·   '+hands[hand]+'.');
    if(turn===3&&n<11){
      S.log(s,'Twenty-two years later. '+P().name(P().who(s,0))+' has the key to the boatyard.');
      s.coins+=6;
      const old=Object.keys(s.friends).filter(pid=>!P().live(s).includes(+pid));
      for(const id of old){
        if((s.bequests??={})[id]!=null)continue;
        s.bequests[id]=s.gifts[id];S.add(s,s.gifts[id]);
      }
      S.advance(s,6-S.watch(s));
      return newYear(n);
    }
    if(n===11){
      S.event('twelve','Twelve seasons survived in two different hands.');
      S.advance(s,6-S.watch(s));return ending();
    }
    S.advance(s,6-S.watch(s));
    const nextStory=curr(s);
    c.page('The morning after',c.slip(q.title,laws[turn][hand])+c.text(nextStory.open)+
      (record.note?c.slip('Under the seal',record.note):''),[
        ['Hear the new case',casePage,'next'],['Go out to the ford',c.go('ford'),'ford'],
        ['Unroll the other street',lenses,'lens'],['An object under the street',()=>excavate(n),'dig'],
        archiveLink,c.guide,c.close
      ],{kind:'town'});
  }
  function newYear(index){
    const c=C(),s=read(),h=homes[s.house??0],id=P().who(s,h.i),elder=id-2;
    const carried=s.bequests?.[elder];
    c.page('Twenty-two years later',c.ribbon(S.era(s),h.name)+
      c.text('You knock on the door at the height where the knocker used to be. Someone much taller than the child you knew lifts the latch.')+
      c.speak(id,index===3?'Of course I remember. You put your hand right there. Look, the wood is still a different color.':
        'I’ve heard about you. I used to think the story was about somebody who couldn’t get any older. Would you like to come in?',s)+
      c.slip(P().name(elder),carried!=null?'A parcel of '+homes[carried].good.toLowerCase()+' came with the key.':
        'Someone has taken the cup down and set it in the window. The place on the wall is lighter than the rest.')+
      c.fine('The children now keep the houses. Six silver pieces came with the new season. Gifts to departed friends came back in your basket.'),[
        ['Go in',c.go(h.home),'home'],['The old roll',()=>P().family(h.i),'family'],['The next case',casePage,'next'],
        archiveLink,c.guide,c.close
      ],{kind:'family',h:h.i});
  }
  function archive(){
    const c=C(),s=read(),n=s.records.length;
    c.page('The house of two fires',c.entry(s)+c.ribbon(n+' / 12 seasons',allFound(s)+' objects found')+
      c.text(n?'Every roll has two hands, one voice on the street and another folded in. You can compare either with what you did.':
        'Someone has been cutting the reed pens. The first season will come in when the matter at the crossing is settled.'),[
        n&&['Walk a different account',lenses,'lens'],['The open case',casePage,'case'],
        ...s.records.slice().reverse().map(r=>[r.title,()=>record(r.index),'copy-'+r.index,label(r.index)+' · '+hands[r.hand]]),
        ['The law stones',lawsPage,'laws'],['The little words',words,'words'],['The first margin',origin,'origin'],
        digLink,c.guide,c.close
      ],'archive');
  }
  function record(n){
    const s=read(),c=C(),r=s.records[n],q=cases[n];
    if(!r)return archive();
    const was=q.rulings[r.choice],also=1-r.hand;
    c.page(q.title,c.ribbon(label(n),'Day '+r.day)+c.slip('What you did   ·   '+was[0],was[1])+
      c.slip('Kept by '+P().name(r.authors[r.hand]),q.rolls[r.hand])+
      c.slip('In the fold   ·   '+P().name(r.authors[also]),q.rolls[also])+
      (r.note?c.slip('A line at the edge',r.note):'')+
      c.fine('You heard '+P().name(r.first)+' first. '+(r.home!=null?'You were living at '+homes[r.home].name+'.':'You had no room of your own.')),[
        ['What each one said',()=>{
          c.page('Two witnesses',r.ids.map((id,i)=>c.speak(id,(i?q.second:q.first)[2],s)).join('')+
            c.text(q.echo),[['The roll',()=>record(n),'back'],archiveLink,c.guide,c.close]);
        },'witnesses'],
        ['Under this street',()=>excavate(n),'dig'],['Walk another copy',lenses,'lens'],archiveLink,c.guide,c.close
      ]);
  }
  function roll(hand){
    const c=C(),s=read(),id=P().writer(s,hand);
    c.page(hands[hand]+' · '+P().name(id),c.speak(id,scribeLine(s,hand),s)+
      s.records.slice().reverse().map(r=>c.slip(r.title,cases[r.index].rolls[hand])).join(''),[
        s.records.length&&['Walk the '+hands[hand]+' roll',()=>activate(hand),'walk'],
        ['Find '+P().name(id),()=>P().talkAt(id),'find'],['Read the other roll',()=>roll(1-hand),'other'],
        archiveLink,caseLink,c.guide,c.close
      ],'archive');
  }
  function lawsPage(){
    const c=C(),s=read();
    c.page('The law stones',c.text(s.lens==null?'This is the city made of the copies you kept.':
      'You are walking the '+hands[s.lens]+' roll.')+S.monikers.map((title,i)=>c.slip(title,policy(s,i))).join(''),[
        ['Walk another copy',lenses,'lens'],archiveLink,c.guide,c.close
      ],'seal');
  }
  function activate(hand){
    const c=C(),s=read();
    if(hand==null)delete s.lens;else s.lens=hand;
    save(s);S.rebuild();
    const key=S.gate(s)===0?'dock':'kiln';
    c.page(hand==null?'The street you made':'Inside the '+hands[hand]+' roll',c.text(road(s))+
      c.fine('Walking these streets does not rewrite the archive. The market, the water and the open paths obey the local copy. Your basket travels with you.'),[
        ['Try the crossing',c.go(key),'walk',c.label(key)],['See the laws',lawsPage,'laws'],['Change rolls',lenses,'lens'],
        archiveLink,c.guide,c.close
      ],{kind:'street',key});
  }
  function lenses(){
    const s=read(),c=C();
    if(!s.records.length)return archive();
    c.page('Walk through the writing',c.ribbon(s.lens==null?'Your copies':hands[s.lens]+' roll',S.era(s))+
      c.text('One city was built out of the copies you kept. Two more are folded inside it. Try a different street and look for a crossing that wasn’t there before.')+
      c.fine('At the next sealing you will return to your own street.'),[
        ['The copies you kept',()=>activate(null),'kept',road({...s,lens:null})],
        ...hands.map((h,i)=>['Only '+h,()=>activate(i),'roll-'+i,laws[0][i]]),
        ['What is different?',lawsPage,'laws'],archiveLink,c.guide,c.close
      ],{kind:'street',key:'gate'});
  }
  function origin(){
    const c=C(),s=read(),we=s.trace,b=S.book(),now=b.we||{};
    const mark=we.note||now.gloss;
    c.page('The first margin',c.slip('A line above the city',mark||'In a book that has lost its cover there is room beside one name for a second name.')+
      c.text(we.stone||now.who?'On the line beside the stone someone wrote '+(we.stone||now.who)+'. A reed pen has added a second account.':
        'A hero holds a spear above the first row of houses. In another copy a different hero holds the very same spear.')+
      c.fine('The house stories on the Lower River are imagined. The pages in We preserve their own sources and your original choices.'),[
        ['Open We','we','we'],['The well',well,'well'],['The language of the river',words,'words'],
        archiveLink,c.guide,c.close
      ],'old');
  }
  function well(){
    const c=C(),s=read(),name=s.trace.well||S.book().fold?.well;
    c.page('The sound in the bucket',c.text(name?'When you let the bucket go it makes a little sound like “'+name+'”. The other name comes back a moment later.':
      'On one side a picture of seven sheep. On the other, a feast and two hands clasped over the mouth of a well.')+
      c.slip('Two names at the rim','One woman always says Oath. The other always says Seven. They send their children to fetch water from the same place.'),[
        ['Axiom S · Seven Wells',()=>FarmBooks.open('fold'),'fold'],
        ['What’s in the lentil bowl?',H().feast,'feast'],['The names on the roll',lawsPage,'laws'],c.guide,c.close
      ],'well');
  }
  function words(){
    const c=C(),s=read(),v=s.words||{},n=s.records.length;
    c.page('Words with two mouths',c.text('The same sounds mean one thing on the Steps and another beside the Fire. These words belong to the imagined city.')+
      c.ribbon('Signs you can read',Object.keys(v).length+' / 4'),[
        ...lex.map(([k,a,b],i)=>[(v[i]?'✓ ':'')+k,()=>lesson(i),'word-'+i,n>i?a+' · '+b:'A practice shard']),
        archiveLink,digLink,c.guide,c.close
      ],'shards');
  }
  function lesson(k,guess=-1){
    const c=C(),s=read(),[word,a,b,ask]=lex[k],right=guess===k;
    if(right){(s.words??={})[k]=true;save(s);}
    c.page('The disappearing sound',c.slip('On the Steps',a)+c.slip('At the Fire',ask)+c.text(right?
      'Here '+word+' means '+b+'.':guess===-1?'Which sound goes in both places?':'That sound is '+lex[guess][1]+' on the Steps.')+
      c.fine('Look at the scratches on the shard, or read the clue below each word.'),[
      ...(!right?lex.map(([v,x],i)=>[v,()=>lesson(k,i),'guess-'+i,x]):[]),
      right&&['The next shard',()=>lesson((k+1)%4),'next'],['The words',words,'words'],digLink,c.guide,c.close
    ],{kind:'word',mark:k});
  }
  function excavate(index=null,miss=-1){
    const c=C(),s=read(),pieces=s.pieces||{},count=allFound(s);
    const n=index??s.records.find(r=>!pieces[r.index])?.index;
    if(n==null||!s.records[n]){
      return c.page('The street underneath',c.ribbon(count+' / 12 found',s.records.length+' seasons')+
        c.text(both(s)?'The twelve objects fit exactly around a place left for your hand.':
          'Set a thing in the ground and after a long enough time someone will give it a different name. Each sealed roll leaves one more object here.'),[
        both(s)&&['Open the last chamber',ending,'last'],
        !S.finished(s)&&['The next case',casePage,'case'],...s.records.map(r=>[cases[r.index].find,()=>excavate(r.index),'find-'+r.index]),
        ['A name in the ground',footprint,'trace'],archiveLink,c.guide,c.close
      ],{kind:'dig',count});
    }
    const q=cases[n],r=s.records[n];
    if(pieces[n]){
      const line=r.choice===r.hand?'The object and the copy agree.':'The object and the surviving copy disagree.';
      return c.page(q.find,c.slip('On the object',q.dirt)+c.slip('On the roll',q.rolls[r.hand])+
        c.slip('In your hand',q.rulings[r.choice][1])+c.fine(line+' '+(r.note?'A line at the edge reads “'+r.note+'”.':'')),[
        [both(s)?'To the chamber':'Keep digging',()=>both(s)?ending():excavate(),'next'],
        ['The season this came from',()=>record(n),'source'],archiveLink,c.guide,c.close
      ],{kind:'shard',index:n,i:q.item});
    }
    const pool=[n%4,n%4+4,n%4+8],shift=(r.day+r.choice+r.hand)%3;
    const options=pool.slice(shift).concat(pool.slice(0,shift));
    c.page('An object in the wall',c.ribbon(count+' / 12 objects',q.mark)+c.slip('Under the stone',q.dirt)+
      (miss>=0?c.slip('A different season',cases[miss].dirt):c.text('Which of the pieces in the basket fits the mark in the wall?')),[
      ...options.map(i=>[cases[i].find,()=>{
        if(i!==n)return excavate(n,i);
        (s.pieces??={})[n]=true;s.coins+=2;
        if(both(s))S.event('shards','Twelve objects came out of the wall beneath the Lower River.');
        save(s);excavate(n);
      },'object-'+i]),
      ['Read that season',()=>record(n),'read'],['The four words',words,'words'],archiveLink,c.guide,c.close
    ],{kind:'dig',i:q.item,index:n,count});
  }
  function footprint(){
    const c=C(),s=read(),t=s.trace;
    const traveler=t.firstPerson==null?'a person with a clay seal':P().name(t.firstPerson);
    const place=t.firstRoom?c.label(t.firstRoom):'the upper bank';
    c.page('A second set of tracks',c.slip('The first room',place)+
      c.text('The first person this visitor spoke to was '+traveler+'. The city has kept '+t.footsteps+' impressions of those feet, one for each street in each season.')+
      (t.firstTrade!=null?c.text('Under the nail of one thumb, a little '+homes[t.firstTrade].raw.toLowerCase()+'.'):'')+
      c.fine('The visitor is drawn with one hand much larger than the other.'),[
        ['The last chamber',ending,'last'],digLink,archiveLink,c.guide,c.close
      ],'shards');
  }
  function ending(){
    const c=C(),s=read(),n=s.records.length;
    if(!both(s))return c.page('The door under the city',c.ribbon(n+' / 12 rolls',allFound(s)+' / 12 objects')+
      c.text(n===12?'There is no more space on the roll. Still, someone has written a little line on the inside of the door.':
        'The line continues under the ground. It will take three generations to follow it to the end.')+
      c.fine('Seal all twelve rolls and find the object from each season.'),[
        n===12&&['Go down to the dig',()=>excavate(),'dig'],
        n<12&&['The open case',casePage,'case'],n<12&&digLink,archiveLink,c.guide,c.close
      ],'secret');
    const t=s.trace,first=s.records[0],last=s.records[11];
    const place=t.firstRoom?c.label(t.firstRoom):'the city';
    const witness=P().name(first.first),mark=last.note||s.records.find(r=>r.note)?.note||t.note;
    const line=mark?'Under the hand it says “'+mark+'”.':'There’s a blank line. Under the line, the very first curve of a letter.';
    const firstLine='One named '+t.reader+' came down from '+place+'. At the broken crossing this one went first to '+witness+
      ' and '+(first.choice?'put a bed in a boat.':'made a road for a child.');
    const secondLine='The same one stood outside the city and moved us all with the pad of a single finger. '+
      'Every time the hand came near we became very still, and a little window opened over our heads.';
    const thirdLine='The person above the window put the whole city away. The mill turned '+s.skill[4]+' times under that hand. '+
      'Twenty-two years passed in the space between one breath and the next. Someone below asked for one more day.';
    const title=s.final?.title||'A book called We';
    c.page(title,c.slip('The first hand',firstLine)+c.slip('A hand from the lower street',secondLine)+
      c.slip('Under the binding',thirdLine)+c.text(line)+c.fine('One more day is still available.'),[
        ['Answer the person below',answer,'answer'],['Another day on the river',()=>{S.advance(s,6-S.watch(s));c.visit('ford');},'day'],
        ['The two streets',lenses,'lens'],archiveLink,c.guide,c.close
      ],'last');
  }
  function answer(){
    const c=C(),s=read(),room=S.house(s),person=P().who(s,room?.i??0,2);
    const title=s.final?.title||'The Lower River',note=s.final?.note||'I’m here. There is time.';
    const root=c.page('The last line',c.speak(person,'Could you write it down? What it’s like on your side of the wall?',s)+
      c.field('title','Name this account',64,title)+c.field('answer','A line for the person below',125,note)+
      c.fine('The writing stays on this device.'),[
        ['Put the line in the wall',()=>{
          s.final={title:root.querySelector('[data-river=title]').value.trim()||title,note:root.querySelector('[data-river=answer]').value.trim()||note};
          S.event('last','A child under the river asked for a line from our side of the page.');save(s);family();
        },'write'],['The last chamber',ending,'back'],c.close
      ],{kind:'person',id:person});
  }
  function family(){
    const c=C(),s=read(),name=s.final.title;
    const late=FarmYears.age()>=15;
    c.page(name,c.slip('A line in the wall',s.final.note)+
      c.text(late?'Luna is holding the book by the back cover, shaking it very gently. She remembers something that used to fall out of it. A little reed mat. A white stone. Somebody’s key.':
        'Luna has turned the book upside down over the kitchen table. “Careful,” says Mei. “Someone’s in there.”')+
      c.text('One grain of salt falls out. Ramya puts the very tip of her finger on it, and waits until someone touches back.'),[
        ['Follow the hand',c.go(S.house(s)?.home||'ford'),'return'],['Back to We','we','we'],
        ['The last chamber',ending,'last'],['Read both rolls',archive,'archive'],c.guide,c.close
      ],'last');
  }
  return {hands,cases,lex,road,legacy,scribeLine,witness,next,casePage,witnesses,testimony,decide,copy,archive,
    record,roll,laws:lawsPage,lenses,origin,well,words,excavate,footprint,ending,family};
})();
