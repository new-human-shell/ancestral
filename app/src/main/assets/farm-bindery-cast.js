/* Nine neighbors. An empty shift really leaves the district. Crossing
   to another room consults the same calendar as the arrivals board. */
'use strict';
window.FarmBinderyCast=(()=>{
  const {open,text,fine}=FarmPage;
  const slots=[0,360,450,540,630,720,810,900,990,1080,1170,1260,1350];
  const blocks={y:'yard',e:'edit',w:'wire',p:'press',l:'loft',s:'stacks',g:'garden',r:'letter',d:'dinner',t:'stage'};
  const roomTone={
    yard:'A rope creaks against the capstan.',edit:'Paper curls up in the damp.',wire:'A plane passes over the roof.',
    press:'Two rollers turn against each other.',loft:'A thread runs under the door.',stacks:'One of the ladders is still moving.',
    garden:'Leaves rustle twice as loud as they ought to.',letter:'Salt is drying on the rail.',
    stage:'The lamp behind the curtain is warm.',dinner:'There is an extra setting.'
  };
  const people={
    charles:{
      name:'Charles',look:[57,8,9,'#917569','#a04c39',true],home:'wire',title:'The last call for boarding',work:'Listen to a message',
      hours:['ww-wwdeewyd--','--rweggww-t-w'],
      lines:['I’m a little worried they’ve called the flight. Could you sit on this end of the sentence?',
        'I keep trying to dictate between announcements. Now the train station chapter has a departure gate.',
        'I’m sure I said “the northernmost house.” The machine heard “the north in most houses.” Do you mind if we keep that?',
        'Any chance we can do a second volume? I’ve remembered the rest of a very short thing I left out.'],
      package:['tracy','A pair of orange earplugs','You can get quite a lot read in the quiet part between two flights. Would you take these to Tracy?',
        'Oh, lovely. Now I can finish this whole paragraph without having to know anybody’s gate number.',
        'The last time I called, she let it ring. Good for her.']
    },
    max:{
      name:'Max',look:[36,2,4,'#e0be75','#4b625a',true],home:'edit',title:'A book with two fronts',work:'Ask about the second cover',
      hours:['--yeedssewtd-','---gsedgpdt--'],
      lines:['I sat on the other side of the desk this morning to see how the book would look to a publisher. Much thicker.',
        'Before I say yes I have to ask. Where exactly are you proposing we put the title?',
        'If the book falls open at both ends, I suppose we could put a bookmark in the middle and call it a doorstop.',
        'I’ve been passing your book around the table. The first person to see the other side insisted I’d handed it to them that way.'],
      package:['linn','One enormous question mark','This wouldn’t fit in the margin. Linn might be able to use it as scenery.',
        'Lovely. Turn it on its back. Now it’s a person in a hammock reading a very small book.',
        'That question mark came back in a little envelope marked CAST.']
    },
    tracy:{
      name:'Tracy',look:[44,10,22,'#64322c','#266b7a'],home:'press',title:'An hour with nothing in it',work:'Find time for a book',
      hours:['-ypeppplsed--','--ppsddggt---'],
      lines:['See that green one on the truck? I’ve handled every single page twice. I wonder how it ends.',
        'I have to break off on page nine. That’s where the delivery man needs me to sign for page ten.',
        'I’ve been in this chair since breakfast. Now if I can only get everybody to go to lunch at the same time.',
        'I got to the bit on the bridge. Please don’t tell me what happens on the other side.'],
      package:['kira','A strip of tracing paper','If Kira puts this over the old harbor plan, she can draw on the town all she wants.',
        'I think I can get a second town on here. A little one. Maybe just the doors.',
        'Kira’s borrowed my pencil. I have no intention of going to get it until I’ve read a little farther.']
    },
    eva:{
      name:'Eva',look:[30,1,24,'#442a3d','#b83e51'],home:'stacks',title:'The next person to read it',work:'Lend a copy',
      hours:['--rssddssgr-y','--gssryslrtd-'],
      lines:['Someone left a daisy in the dictionary under D. Yesterday I found the stem under S.',
        'I’d like to keep this for another week. May I give it to someone in the meantime?',
        'I’ve started putting the slips into the books face down. Everybody deserves one surprise.',
        'A very odd thing. One of the books came back a little heavier than when it went out.'],
      package:['diana','A blank envelope with a stamp','Diana keeps making envelopes out of the backs of her letters. Would you take her a spare?',
        'There’s a picture of a bridge on the stamp. I’ll have to take it to meet the bridge.',
        'The stamp came back reeking of the sea. I put it between two atlases to dry.']
    },
    kira:{
      name:'Kira',look:[26,3,10,'#472c23','#659044'],home:'garden',title:'The part of history with a door',work:'Compare two old views',
      hours:['---sgdggrst--','--ggsdsgrgdt-'],
      lines:['I spent years thinking I hated history. Then someone showed me a staircase with the bottom three steps worn right through.',
        'I’ll read it right here if you like. If I’m still enjoying it after lunch I’ll read some more.',
        'I want to see that picture without the caption. I have a strong suspicion the donkey got there before the mayor.',
        'I meant to stop after the first paragraph. I seem to have some grass in my hair.'],
      package:['jenni','A paper bag of green pears','There’s a branch of the old tree over the wall of the library. Could you take Jenni her half of the crop?',
        'I used to get into trouble for picking them off that branch. I see I’ve finally been promoted.',
        'I’ll make a plan of the tree. If you wait a few years we can see which way it’s going.']
    },
    linn:{
      name:'Linn',look:[39,5,20,'#792e29','#784d90'],home:'stage',title:'The missing middle of a word',work:'Light the theatre',
      hours:['---ltgltettt-','t---edlttdttt'],
      lines:['Could you hold that letter up to the window? I need to see how much daylight I can get through it.',
        'I have the children reading all the parts except the ghost’s. We turn the page for him.',
        'Does that sign say Halloween? I was hoping it said Hollow Days. I need a week of those.',
        'I’ve started leaving a little trapdoor in the programs. Sometimes an actor comes out during supper.'],
      package:['kathy','A long-handled wooden moon','Kathy left this onstage. It has a very good speaking voice for a spoon.',
        'This is the only ladle tall enough to get to the bottom of the soup. Mind if I put the moon back in?',
        'I’m borrowing the moon again on Thursday. It’s got a little orange stain at the top now.']
    },
    kathy:{
      name:'Kathy',look:[61,7,5,'#a5675c','#bc6d2e'],home:'dinner',title:'The poem on the good plates',work:'Lay out the table',
      hours:['-drdddsdyddd-','-dydddsggddt-'],
      lines:['If anybody asks, the big table seats twelve. If there’s a thirteenth person you can always turn it the other way.',
        'I tried pasting that poem into a letter. It lost the part where everybody passes the bread.',
        'There ought to be a word for the silence after someone announces there’s a second pie.',
        'The very best line came from the person who stayed to help me dry the plates.'],
      package:['max','The short end of a tablecloth','Max measured our table and got a different length on the two sides. Take him this end.',
        'Of course. She keeps folding it in the middle when she adds an extra leaf. Why don’t we put a leaf in the book?',
        'I’ve stitched a button on either end of the table now. We can wear it home if it rains.']
    },
    diana:{
      name:'Diana',look:[53,12,11,'#4b3948','#547093'],home:'letter',title:'A sentence as long as the promenade',work:'Follow the walking letters',
      hours:['-rsrrdsrgrd--','-grsrrdssrt--'],
      lines:['You can post a letter at either end of this walk. I try to have something to say by the time I get to the other box.',
        'Someone returned my library book for me. I walked all the way there before I noticed how light my hand was.',
        'I’m on the sentence that starts outside the garden. A boat went under it a moment ago.',
        'There’s a lovely walk from here to the person I’m writing to. I take the long way home.'],
      package:['charles','A map of the shortest walk','Charles has time to get to the end of the pier before his next flight. Please tell him to turn back at the red buoy.',
        'This has a little coffee stain right where I meant to sit down. I shall sit there anyway.',
        'A note arrived on the back of my map. In the corner he’s drawn what the pier looks like from an airplane.']
    },
    jenni:{
      name:'Jenni',look:[34,6,7,'#4e2b24','#ac5252'],home:'yard',title:'Something beside the signature',work:'Open the lunch basket',
      hours:['-yydeydlydd--','--yryddrltd--'],
      lines:['Don’t tell me you’re going home in five minutes. That’s how long it takes to eat this.',
        'I got everything I came for except a signature and the other half of my sandwich.',
        'You’ve put the pencil down in the soup again. I’ll get another pencil.',
        'I keep the signed copy on the shelf where I can see it while I’m making breakfast.'],
      package:['eva','Two corners of toast','Eva gets crumbs on both pages at once. Here’s an experiment for her next book.',
        'The corners fit right over the page. It’s a bookmark you eat when you get to it.',
        'We’re trying a different kind of bread tomorrow. The first book was very short.']
    }
  };
  const identifiers=Object.keys(people);
  const neighbors=[
    ['charles','max','Have you thought about making that a little shorter?','Which part?','My question.'],
    ['charles','diana','I’m walking the length of my sentence.','Is that why you’re going around in circles?','I had to go back for a comma.'],
    ['charles','jenni','If I stop in the middle I’ll never find my place.','Bite the sandwich. There’s your place.','Could you write that down?'],
    ['max','tracy','What if we print the last page on the back cover?','What if I read the last page first?','You’re right. Inside the back cover.'],
    ['max','eva','The second edition should be just a little taller.','Why?','So you can tell from the other side of the room that somebody borrowed it.'],
    ['tracy','kathy','Is that the bell for lunch?','That’s the ladle.','I like a book with a sound effect.'],
    ['tracy','linn','Where did you get all that paper for the scenery?','Your wastebasket.','That’s my best paragraph up there in the tree.'],
    ['kira','diana','How old is that stone on the corner?','Older than the street.','I think that’s the answer I wanted.'],
    ['kira','eva','I need to borrow this book for a very long time.','Turn it over.','Oh. I borrowed it yesterday.'],
    ['kira','linn','Was there a theatre on this site before the fire?','There was a theatre here during the fire.','Does anybody still have a ticket?'],
    ['linn','kathy','I wonder if we could get the big table up on the stage.','Of course.','The audience was hoping to sit at it.'],
    ['eva','diana','You’re back already. Was the book that short?','Your pencil was in it.','Would you mind taking the pencil for a walk too?'],
    ['diana','jenni','Look. That gull’s following us all the way around the harbor.','I know. I used the last of the bread for your envelope.','We should tell him who it’s addressed to.'],
    ['kathy','jenni','Have we got twelve?','Thirteen.','I’ll turn the table.'],
    ['jenni','tracy','If I put the sandwich in the middle of the book, how long before you find it?','What page?','I’ll just wait here.'],
    ['jenni','max','Who’s buying lunch?','I thought we’d split it.','Last time you took a chapter out of the middle.'],
    ['eva','kathy','Someone’s asked for a copy of your soup.','Bowl or saucepan?','She wants to read it on the bus.'],
    ['charles','eva','Would you take a book back in two parts?','What happened?','I left the first half in the lounge and the second one on the plane.'],
    ['charles','kira','We went right over the paper garden. It’s shaped like a spoon.','It used to be a fish pond.','Was it a teaspoon then?'],
    ['charles','kathy','I’m on the last flight. Could you keep a little of it warm?','Which one?','The bit where everybody gets up to say goodnight.'],
    ['kira','max','Where would you put a chapter on the price of bread?','In the middle?','Actually, I thought I’d put it on the back, under the price of the book.'],
    ['kathy','max','Would you pass the butter?','Which way is it going?','From hand to hand. I’m trying out a different meter.'],
    ['kathy','kira','What were the children eating in this picture?','We’re pretty sure it was apples.','All right. You do the picture and I’ll do the apples.'],
    ['diana','max','I wrote you a very short letter on my walk.','May I see it?','You’re standing on the last word. Step over here.'],
    ['diana','kathy','I was thinking of sending away for that recipe.','I’m right here.','I was hoping you’d write it by hand.'],
    ['eva','jenni','I could use a little sign over the door.','What should it say?','That it’s all right to come in carrying a sandwich.'],
    ['linn','max','I have six actors and five chairs.','How good are the actors?','Good enough that last night there were seven chairs.'],
    ['eva','tracy','You’ve been on the same page every time I come by.','Two of the people on this page are about to kiss.','I’ll take my time coming back.'],
    ['charles','tracy','I’ve brought something you can read in the time it takes to land.','What’s it about?','Somebody who wants the pilot to go around again.'],
    ['diana','tracy','Would you mind reading my letter on the way to the box?','Walking and reading at the same time?','I’ll take the elbow nearest the water.'],
    ['charles','linn','When the light comes on I have to be off.','Which light?','The little one in the corner of your stage. My flight’s going over any minute.'],
    ['kira','tracy','Have you seen this picture of the first press?','That’s our press.','I meant the people around it.'],
    ['jenni','kira','What are all those little red marks on the map?','Breakfast.','Well, somebody’s finally made a sensible map.'],
    ['eva','linn','A very small person came in to ask for the book of your play.','What did you give them?','Scissors and the book of somebody else’s play.'],
    ['diana','linn','May I borrow one of the envelopes you cut a window in?','One with curtains?','Yes. I’ve been wanting to send someone a house.'],
    ['jenni','linn','Where should I put the cake?','Behind the curtain until the second act.','You’re going to be missing several actors.']
  ];
  const B=()=>FarmBindery;
  const number=t=>slots.reduce((a,v,i)=>t.minutes>=v?i:a,0);
  function place(k,t){
    const a=people[k],n=number(t);
    const c=a.hours[t.weekday?0:1][n];
    return blocks[c]||'';
  }
  const here=(id,t)=>identifiers.filter(k=>place(k,t)===id);
  function next(k,where='',now=FarmDay.time()){
    const b=B(),d=b.day(now),current=b.clock.number(now);
    for(let delta=0;delta<=7;delta++){
      const weekday=(now.dayOfWeek+delta)%7;
      for(const m of slots){
        const n=(d+delta)*1440+m+2;
        if(n<=current)continue;
        const id=place(k,{weekday:weekday>0&&weekday<6,minutes:m});
        if(id&&(!where||id===where))return {n,id};
      }
    }
  }
  function actor(k,opts){
    const q=people[k],[years,preset,hair,hairColor,shirtColor,male]=q.look;
    const sex=male?'Male':'Female',age=years+(opts?.atAge??FarmYears.age())-3;
    const appearance={...AvatarMaker.preset(preset,sex,3),hair,hairColor:age>63?'#9991a0':hairColor,
      shirtColor,visualAge:age,glasses:k==='diana'||k==='max'?6:0,hat:k==='jenni'?13:0,hatColor:'#bf7842',
      facial:k==='charles'?4:0};
    if(k==='max')appearance.stature='short';
    return {id:'quay:'+k,name:q.name,age,sex,appearance,bindery:k};
  }
  function gather(t){
    const busy=Object.keys(roomTone).map(id=>[id,here(id,t)]).sort((a,b)=>b[1].length-a[1].length)[0];
    if(!busy[1].length)return 'The last tram has gone. There is a lamp burning over the proof sheets.';
    const who=busy[1].map(k=>people[k].name);
    const line=who.length>1?who.slice(0,-1).join(', ')+' and '+who.at(-1)+' are':who[0]+' is';
    return line+' at '+B().label(busy[0]).replace(/^The /,'the ').replace(/^A /,'a ')+'.';
  }
  function arrive(k,n){
    const b=B();if(n!=null){if(!FarmDay.waitUntil(n))return;}
    const id=place(k,b.now());
    if(!id)return route(k);
    open(b.room(id));FarmGame.walkTo({kind:'person',id:'quay:'+k});
  }
  function route(k){
    const b=B(),q=people[k],at=place(k,b.now()),shift=next(k,q.home),soon=next(k);
    b.page(q.name,b.dateLine()+b.span(q.title,at?b.label(at):'Away from the quay. The board has the next shift.')+
      text('Next at '+b.label(q.home)+'   ·   '+b.date(shift.n)),[
      at?['Find '+q.name,()=>arrive(k),'visit']:['Next time they’re here',()=>arrive(k,soon.n),'visit',b.date(soon.n)],
      window.FarmFlats?.offer?.(k),window.FarmAlong?.offer?.(k),window.FarmWires?.offer?.(k),
      ['Visit their shift',()=>arrive(k,shift.n),'shift',b.date(shift.n)],
      [b.label(q.home),b.go(q.home),'walk'],['Everyone',directory,'people'],b.present(),b.back,b.close
    ],{kind:'person',person:k,key:q.home});
  }
  function directory(){
    const b=B(),t=b.now();
    b.page('People on the quay',b.dateLine()+text(gather(t)),[
      ...identifiers.map(k=>[people[k].name,()=>route(k),k,place(k,t)?b.label(place(k,t)):'Off shift']),
      ['Small errands',tasks,'tasks'],b.back,b.present(),b.close
    ],{kind:'harbor'});
  }
  const total=s=>Object.values(s.parcels||{}).filter(v=>v===2).length;
  const stage=k=>B().part('parcels')[k]||0;
  function tasks(){
    const b=B();
    b.page('Small errands',b.little(total(b.read())+' / 9 delivered','At your own pace')+
      text('Each person has something to send across the harbor. Carry as many as you like. Their days go on while you walk.'),[
      ...identifiers.map(k=>{
        const q=people[k],dest=q.package[0],i=stage(k);
        return [q.name+' → '+people[dest].name,()=>route(i===1?dest:k),'errand-'+k,
          i===0?'Ask what needs carrying':i===1?q.package[1]:'Delivered'];
      }),b.back,b.close
    ],{kind:'basket'});
  }
  function receive(k){
    const b=B(),q=people[k],dest=q.package[0],ready=stage(k)===1;
    b.page(q.package[1],b.say(ready?dest:k,q.package[ready?3:2]),[
      [ready?'Hand it over':'Take it along',()=>{
        b.save('parcels',{[k]:ready?2:1});
        if(ready)b.mark('parcel-'+k,q.name+' sent '+q.package[1].toLowerCase()+' to '+people[dest].name+'.');
        const all=total(b.read())===identifiers.length;
        if(all)b.mark('post','Nine little things reached the other side of the Bookbindery.');
        b.page(q.package[1],text(ready?'There’s a little space in your pocket.':people[dest].name+' is expecting you.')+
          (all?text('When you turn the bag inside out a ticket falls into your hand. The little theatre has saved you a seat in the front.'):''),[
          !ready&&['Find '+people[dest].name,()=>route(dest),'route'],all&&['The theatre',b.go('stage'),'stage'],
          ['Small errands',tasks,'tasks'],b.back,b.close
        ],{kind:'basket'});
      },'take'],['Another time',b.close[1],'later']
    ],{kind:'person',person:ready?dest:k});
  }
  function listen(k,j){
    const b=B(),pair=neighbors.find(([x,y])=>x===k&&y===j||x===j&&y===k);
    const id=[k,j].sort().join('-');
    const [a,c,x,y,z]=pair||[k,j,people[k].lines[1],people[j].lines[2],'Hold on. There’s a pencil behind your ear. May I?'];
    b.save('pairs',{[id]:true});
    b.page(b.name(a)+' & '+b.name(c),b.say(a,x)+b.say(c,y)+b.say(a,z),[
      ['Talk to '+b.name(k),()=>meet(k),'back'],['Talk to '+b.name(j),()=>meet(j),'other'],b.back,b.close
    ]);
  }
  function meet(k){
    const b=B(),q=people[k],t=b.now(),id=place(k,t);
    if(!id)return route(k);
    const company=here(id,t).filter(v=>v!==k),sender=identifiers.find(v=>people[v].package[0]===k&&stage(v)===1);
    const i=b.part('met')[k]||0;
    const line=stage(k)===2&&i%3===1?q.package[4]:q.lines[i%q.lines.length];
    b.save('met',{[k]:i+1});
    b.page(q.name,b.dateLine()+b.say(k,line)+fine(b.label(id)+'   ·   '+q.title),[
      [q.work,()=>FarmBinderyStories.visit(k),'work'],
      sender&&['Deliver '+people[sender].package[1].toLowerCase(),()=>receive(sender),'deliver'],
      stage(k)===0&&['Need anything carried?',()=>receive(k),'parcel'],
      ...company.map(v=>['Listen in with '+b.name(v),()=>listen(k,v),'with-'+v]),
      ['Stay a little longer',()=>meet(k),'more'],
      window.FarmFlats?.offer?.(k),window.FarmAlong?.offer?.(k),window.FarmWires?.offer?.(k),window.FarmDayOff?.invite?.(k),window.FarmSkyTown?.offer?.(k),
      ['When are you here?',()=>route(k),'schedule'],window.FarmBackroad?.offer?.(k),
      b.back,b.present(),b.close
    ],{kind:'person',person:k,key:id});
  }
  return {people,identifiers,roomTone,slots,actor,place,here,next,directory,route,meet,total,tasks,gather,neighbors};
})();
