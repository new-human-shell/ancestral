/* Seven households on the same two slopes. In years 24 and 145 the
   children from the preceding chapter are the adults of the new one. */
'use strict';
window.FarmHillLives=(()=>{
  const S=FarmHill,G=FarmHillSigns,C=S.city;
  const {read,write,roots,order}=S;
  // Name, look, years, work, first line, memory opened by a delivery.
  const rolls=[
    [
      ['Meno',0,34,'The shepherd','I can tell them all apart until I try to count them. Then even the dog begins to look like a sheep.',
        'The new baby is warm. My boy said he would stand by her and count her until I got back. One. One. One.'],
      ['Pali',1,41,'Mender of bells','The clapper in your bell is a very small spoon. You’ll remember that the next time you have soup.',
        'My mother mended them till the day she put her ear to the little one and it stayed quiet. We hung it up over her bed so she could feel it through the wall.'],
      ['Tari',1,8,'The keeper of stones','One for a sheep and one for me. We both get cold at night.',
        'I was going to throw this stone in the water. Then I thought how much I’d like a thing that was in my pocket today to be in my pocket when I’m old.'],
      ['Noku',0,10,'Running with a string','When I get to the river I’ll tie it to something and you can pull the whole road along behind you.',
        'I put a loop on the end so you can tell if I’m there. I promise to pull twice.']
    ],[
      ['Tari',1,31,'Keeper of the west gate','I still have it. A white stone with a brown dot shaped like the end of a spoon.',
        'A clerk asked me to put it with the others. I told her I’d already counted the sheep that came with it.'],
      ['Noku',0,33,'At the far end of the rope','There’s a little running boy on every spool under the counter. I put him there.',
        'I went up to the western gate this morning and pulled the line twice. The woman at the other end answered before I’d finished.'],
      ['Supe',1,11,'The little clerk','The line is long because of the man with three roofs. He only asked us for a receipt.',
        'I’ve decided to keep a book of things that came by accident. Somebody brought us a baby lamb because of a spot on the grain. I drew her first.'],
      ['Maki',0,7,'Drying the tablets','I work in the sun and get to take one home before it gets too hard.',
        'If I turn it over soon enough the last thing on the page will be a picture of the ground.']
    ],[
      ['Pesa',1,47,'Porter of the long shed','A letter that’s meant for me gets heavier every time I pick it up.',
        'All spring I carried things with my name on them without once knowing what it said. Then a girl in the doorway spoke it aloud.'],
      ['Orin',0,57,'A drawer of maps','I left your village off this one. I’ve been invited there and want to see the way I get lost.',
        'I get the houses right when I draw the people first. Otherwise I’m likely to leave too little room.'],
      ['Luma',1,9,'The lamp and the sheep','I get very tired of people giving me wool. But I’ll take yours if you have any.',
        'Every time they called for me and the sheep came I felt quite sorry for her. She learned my name before anybody else did.'],
      ['Sona',0,12,'The drummer on the hill','No one hears me when the river’s loud, so I hold up one stick at a time.',
        'A woman on the other side stood up and danced. She could see the part I was hoping she’d hear.']
    ],[
      ['Luma',1,33,'Cutter of small letters','My sister’s new name starts with a sound I used to make when I didn’t want her to come in.',
        'The clerk asked if the sheep was still with me. I cut a little horn into my first letter for her.'],
      ['Sona',0,36,'At the foot of the pass','I’ve broken my name into four sounds. It used to take me two beats to say it.',
        'When I was little I thought my sticks could make a person dance from half a mile away. Now I do it with a bit of paper.'],
      ['Kemi',1,8,'Swapping letters','If you have the same sounds as someone else you can trade places for the day.',
        'I gave my brother the first one and kept the last three. He took his new name to bed and slept on it.'],
      ['Nelu',1,13,'Apprentice by the reeds','My sister keeps a whole alphabet in the pocket where she used to keep oats.',
        'When the wind goes under the bridge it makes a sound we haven’t got. I leave a space whenever I think it’s coming.']
    ],[
      ['Alu',0,56,'The man at the press','I have two cuffs. I use this one to wipe the type and that one to see how it prints.',
        'When I’m alone I print the names of all the people whose hands I remember. That’s why I keep the old tray low.'],
      ['Ripe',1,32,'Better paper','Somebody has to stand at this window and look through every sheet for small holes. I get a good deal of sky.',
        'I found a hair in this sheet. I thought it was my daughter’s until I held it to the light and saw the two green leaves.'],
      ['Moko',0,10,'The round letters','I was supposed to bring two O’s home and brought two little holes instead.',
        'If you print them close enough together you have a pair of eyes to look at the next page with.'],
      ['Sali',1,12,'The first class','The first day of school will only last as long as it takes everybody to turn the page.',
        'I don’t know what’s on the other side yet. If I knew, the first day would have been yesterday.']
    ],[
      ['Pilu',1,39,'Keeper of four shutters','I turn the chart upside down when I’m on this side. That puts my sister’s window above my own.',
        'There was a storm last winter. Every single light was on all night. In the morning I asked my sister what word that was. “Here.”'],
      ['Kori',1,44,'At the end of the wire','My sister says she can see all the way into my kitchen. I’ve made the shutters very small.',
        'I used to think she was asking whether I’d had supper. When I came up to the roof and saw all the lights on I knew. She was asking about me.'],
      ['Mali',0,11,'The weather vane','The wind has been coming from the wrong direction for three days. I’m going up with a screwdriver.',
        'When I got to the top I could see the weather coming. I left the vane alone. It looked quite small from there.'],
      ['Tiko',0,9,'Keeper of a box','Someone forgot to send a few letters with this name. I have plenty in here.',
        'The box belonged to a printer. All the little sounds at the bottom have the shape of a person with their mouth open.']
    ],[
      ['Pano',0,55,'The glass cutter','When I hold the glass very still I can see somebody on the other side walking about.',
        'Once I tried to write the name of the person on the other side. Halfway through, the hand in the glass started moving too.'],
      ['Meri',1,63,'The evening watch','I used to go up and down each street before dark. These days I do the whole thing with one finger.',
        'The knee I hurt on the third stair still gives a little twinge when the small keeper comes to it.'],
      ['Tuli',1,10,'The red coat','That’s my coat under the glass. I can use it to go somewhere even while I’m sitting at the table.',
        'I marked a window high enough for birds. If you come by from the other side, that’s the one you should look in.'],
      ['Eno',0,12,'The blue coat','The person who’s reading us has put their face very near the window.',
        'I think they’ve been here before. There was a mark on the bell that looked like the one on the very first page.']
    ]
  ];
  const people=[0,1,2,3];
  const paths=[
    ['west','stone','shop','west'],
    ['east','school','shop','east'],
    ['shop','west','stone','school'],
    ['lamp','east','stone','lamp']
  ];
  const record=(id,s)=>rolls[S.now(s)][id];
  const name=(id,s=read())=>record(id,s)[0];
  const place=(s,id)=>{
    const t=S.slot(s),k=S.now(s),night=t===3;
    if(night&&s.scroll[5]&&k===6)return S.law(s,5)===0?['lamp','west','shop','west'][id]:['west','east','west','east'][id];
    if(t===1&&(S.day(s)+k)%3===0)return ['school','stone','school','school'][id];
    if(t===2&&S.climate(s)===1)return 'shop';
    if(t===1&&id>1&&k>=5)return 'lamp';
    return paths[id][t];
  };
  const here=(s,k)=>people.filter(id=>place(s,id)===k);
  const key=(s,id)=>S.now(s)+'-'+id;
  function actor(id,s=read()){
    const [name,f,age]=record(id,s),sex=f?'Female':'Male',n=rolls.flat().findIndex(row=>row[0]===name),seed=n%6;
    const skin=['#df976f','#a7624f','#ffc68c','#b2705a','#ce8b5d','#eca76d'][seed];
    const shirtColor=['#963a43','#2c6f79','#cf4b37','#31569c','#609351','#ab6272','#c47427'][(n+1)%7];
    const hair=(f?[11,7,8,9,10,12]:[2,1,5,3,4,8])[seed];
    const appearance={...AvatarMaker.preset(seed,sex,age<13?1:3),visualAge:age,skin,hair,
      hairColor:age>52?'#a8a1a1':['#402436','#4b2d23','#211c29','#843d28'][n%4],shirtColor,shirt:f?1:0,
      pantsColor:age<15?'#473855':'#65413c',shoeColor:'#522f38',glasses:0,detail:0,
      facial:!f&&age>42?4:0,hat:id===0&&n%3===0?1:0,hatColor:'#eeac3c'};
    return {id:'signal:'+n+':'+age,hillId:id,hillScript:true,age,sex,appearance,name};
  }
  function directory(){
    const s=read(),c=C();
    c.page('The people on the hill',c.date(s)+c.text('Ask a keeper to walk you to someone. They remember who brought their parcels, even when you return to a much earlier year.'),[
      ...people.map(id=>[name(id,s)+'   ·   '+record(id,s)[3],()=>visit(id),'visit-'+id,
        S.village(s,place(s,id))+(s.post[key(s,id)]?'   ·   A parcel arrived':'')]),
      ['The errands board',post,'post'],['Wait for the next bell',()=>{S.step(s);directory();},'wait'],
      c.mapLink,c.menuLink,c.close
    ],'hill');
  }
  function visit(id=0){
    const s=read();
    if(!people.includes(+id))return directory();
    C().walk(place(s,+id),actor(+id,s).id,'person');
  }
  function reaction(s,id){
    const j=S.now(s);
    if(j===0&&s.final?.note)return [
      'There’s a light on in the house with the new baby. Have you seen the way the little ones are watching it?',
      'Did you ever hear a spoon answer a question? Listen to the bell.',
      'You came back. I kept a little stone in case you did.',
      'I heard you all the way from the other end of the rope.'
    ][id];
    if(j===0)return ['The dog has been counted twice. He’s very pleased about it.',
      'The bell sounds different today. There’s a stone inside it.',
      'The little one behind the dog thinks she’s a sheep.',
      'I put my hand through this loop. Do you think the other child can feel it?'][id];
    const pair=[
      null,
      ['Two strings now. If one of us starts to go home the other can feel the tug.','One rope all the way across. You have to stop and let somebody else use it.'],
      ['The margin was wide enough to draw a little picture of the person the parcel belonged to.','The new stamp has the same outline even when it’s been in somebody’s wet pocket.'],
      ['Putting a mouth at the end means you get a little surprise. Somebody calls your name out of a pile of goods.','If there’s a mouth at the front I know to call the porter before I start counting.'],
      ['When I turn a page my hand is moving toward the sunrise. The first letter is always over on the right.','All the new books open with a word on the left edge. Even the little children know which corner to turn.'],
      ['There’s such a lot of space on a page when you can do without the middle of each word.','The night watch can tell who wants to come in without asking for the missing vowels.'],
      ['Both houses on duty. You can walk home either way after dark.','The copper roof catches a light over on the western road. You can see it even in the dark.']
    ][j];
    return pair[S.law(s,j-1)?0:1];
  }
  const wish=(s,id)=>(S.now(s)*3+id*2+(id>1?1:0))%8;
  function meet(id){
    const c=C(),s=read(),p=record(id,s),tag=key(s,id),parcel=s.post[tag],qty=s.works[wish(s,id)]||0;
    const others=here(s,place(s,id)).filter(i=>i!==id);
    s.talk[tag]=(s.talk[tag]||0)+1;write(s);
    const older=S.now(s)===1||S.now(s)===3,history=older&&id<2?rolls[S.now(s)-1][id+2]:null;
    const n=wish(s,id);
    c.page(p[0],c.ribbon(p[3],p[2]+' years')+c.speak(id,p[4],s)+
      (parcel?c.slip('When the parcel arrived',p[5]):c.fine('A folded order for '+roots[n].gift.toLowerCase()+' sits on the windowsill.'))+
      (history?c.slip('A voice you remember',history[4]):''),[
        !parcel&&[qty?'Hand over '+roots[n].gift.toLowerCase():'Look for '+roots[n].gift.toLowerCase(),()=>qty?deliver(id):orderPage(id),'parcel'],
        ['What have you heard?',()=>hear(id),'hear'],
        others.length&&['Listen to the two of them',()=>together(id,others[0]),'pair'],
        ['Ask where to find someone',directory,'people'],['The errands board',post,'post'],c.menuLink,c.close
      ],{kind:'person',id,k:place(s,id)});
  }
  function hear(id){
    const c=C(),s=read(),others=here(s,place(s,id)).filter(i=>i!==id);
    c.page(name(id,s),c.date(s)+c.speak(id,reaction(s,id),s)+
      (S.now(s)===6&&s.machine?.phrases?.[0]?c.slip('A word in the street','“'+s.machine.phrases[0].name+'.” It’s on the glass in every window.'):''),[
        others.length&&['Stay to listen',()=>together(id,others[0]),'pair'],['Stay a bell',()=>{S.step(s);visit(id);},'wait'],
        ['More to say',()=>meet(id),'talk'],c.menuLink,c.close
      ],{kind:'person',id,k:place(s,id)});
  }
  const pairings=[
    ['If you let go at your end I can find out how far the other end will go.','How will I hold on again if it goes all the way across?'],
    ['How much does a thing weigh after you’ve written it down?','More if it rains.'],
    ['I’ve had a whole wagon arrive addressed to a girl with the same name as a basket.','I hope she was in.'],
    ['The old letters were wide enough to sit in.','These little ones have to stand all the way to the sea.'],
    ['It took me most of the morning to clean the last page.','It was still wet. You got a whole story on the front of your apron.'],
    ['If all four lights go out, does that still mean something?','It does if somebody’s there to see them go.'],
    ['I went for a walk this morning without telling the machine.','Was it all right? Did you remember what to do at the corner?']
  ];
  function together(id,other){
    const s=read(),c=C(),[a,b]=pairings[S.now(s)];
    c.page(name(id,s)+' and '+name(other,s),c.speak(id,a,s)+c.speak(other,b,s)+
      c.fine(S.dark(s)?'A shadow passes between the windows.':'A bell at the lower gate interrupts them.'),[
        ['Walk with '+name(other,s),()=>visit(other),'other'],['The errands board',post,'post'],c.menuLink,c.close
      ],'bell');
  }
  // One found object in every place on each date. Read down a column
  // to follow one thing through the lives of several different makers.
  const scraps=[
    [
      ['A button in the hay','Meno has lost a little white button. A sheep has been wearing it on a thread for most of the morning. There’s a brown dot where the needle went in.',0],
      ['The second stone','A big stone on either side. On the western one you can just make out the heel of somebody’s foot. You cross the water in one jump if you start there.',4],
      ['The cracked blue bowl','Pali has put a drop of wax in the crack. Now the last drop of soup stays in the bowl. At the bottom there’s a little blue picture of a fish.',1],
      ['The guest blanket','All afternoon a woman has been putting patches of different colors on a square of wool. One corner is left open in case the stranger who gets it has a favorite.',0],
      ['A place under the table','If you get down on your hands and knees you can see a picture of the underside of the table, legs and all. Under the picture, a little person drawing.',6],
      ['A bundle of knots','A string inside the doorway has one knot for each day somebody has tended the fire. There are two little knots almost on top of each other. The day the twins came.',3]
    ],[
      ['A white stone','A clerk has made a tiny pocket at the back of the gate book. The thing she keeps there has two small holes. You could sew it to a coat.',0],
      ['A thumb of clay','Children crossing the new bridge press a piece of clay to the old heel mark. For a while everybody in the school has the same foot.',7],
      ['A blue fish','Supe is making a list of things to take down the river. On the line for the bowls she has written only a fish. The porter puts his net in the cart.',4],
      ['The yellow corner','There’s a little yellow bird on the corner of the blanket. Somebody has put its nest underneath, where only the sleeper can find it.',0],
      ['Twelve legs','Another table, under the first one. And a third, under the second. A small piece of charcoal is tucked into the mouth of a knot in the pine.',7],
      ['Two days one morning','A watchman has rubbed a lump of red clay into every tenth knot. The string looks like a little mountain path from above. Two children are standing very close to each other.',3]
    ],[
      ['A coat for two','Inside the pen a worn sleeve is tied round the neck of a lamb that came too early. The keeper holds up a collar with a little white stone on it. “In case we find the other sleeve.”',0],
      ['The leap','There’s no reason to jump now that the road runs straight across. A polished patch of floor shows where everyone still lands.',4],
      ['The fish in the doorway','Pesa opens a small chest with the sign of a fish on it. In the chest are seven blue bowls and a note from someone called Blue Fish. Which one do you give the porter?',1],
      ['A sleeping stranger','Luma has wrapped the guest blanket around a wooden post. On the door she has put a picture of the post and a mouth. The lady who made the blanket is called Post.',6],
      ['The first ceiling','A class has been told to draw everything over their heads. Half the room is on its back under the table. The other half is up on the roof.',6],
      ['The twins’ day','Two girls go up to the roof with little cakes every year on this date. They say they’re sisters for as long as the cakes last. Then they go home to separate houses.',5]
    ],[
      ['A carved horn','Luma is cutting the top off a sheep. She’s going to use it to write the first sound of a name. The little white stone is just the right weight to hold the woolly end down.',0],
      ['A run of short marks','The whole side of the bridge is covered in writing at the height of a child’s knee. Some of it you can only read while jumping.',7],
      ['One sound left over','At the bottom of a blue bowl a fish is opening its mouth. Somebody has put a letter there. When you finish drinking there’s a sound in the back of your throat that goes with it.',1],
      ['The bird that flew out','One square of yellow cloth has been unpicked so carefully it still holds the shape of a little bird. The nest underneath is full of letters somebody left on the bed.',3],
      ['An empty space','Nelu has put a space into her name between the first and the second sound. When the wind blows through the gap under the door she lays her hand over it.',7],
      ['A letter for a long day','The two close knots are the very first sign the keeper shows you. When she teaches the sound you have to hold it long enough for your neighbor to join in.',5]
    ],[
      ['A brown dot','A white button is set into the first press handle. All the dark ink round the edge has left a pale eye exactly where your hand goes.',0],
      ['The jumping book','A small book hung at the western end has a pair of feet at the bottom of every page. Turn the pages quickly and they make it as far as the eastern gate.',4],
      ['The bowls go to press','Ripe has printed the inside of the last blue bowl on a sheet of thin paper. Pinned to the window, the fish looks like it’s swimming in the middle of the sky.',1],
      ['A yellow flyleaf','The printer has been saving little pieces of blanket for the insides of book covers. Every copy ends with one small piece of a bird.',3],
      ['A school register','The first column is for the names of pupils. The second is much wider. “In case,” Sali says, “more people come than we have room for.”',7],
      ['A little calendar','In the dark a printer has skipped an entire day. Two children have put a note in the margin asking if they might have it for their birthday.',5]
    ],[
      ['A switch','The keeper has fitted a little white button to the end of the lowest switch. She can work it with one finger without looking down.',2],
      ['The length of a jump','Mali has stretched a wire between two posts. It hums when someone steps on the old landing place. You try it twice. A head appears over the rail.',5],
      ['Weather map','A small shadow moving over a paper fish lets Kori know which way the wind is turning. She has run a length of wire from the sill to an old bowl upstairs.',1],
      ['The yellow lamp','From the high house you can tell which window belongs to a traveler. There is a little bird caught in the yellow paper round the lamp.',2],
      ['A wire under the table','No amount of looking under the table will explain how a person at the eastern house knows when this class goes out to play. Unless you notice the fourth leg.',3],
      ['Two lights together','The keeper puts a knot in a red string every time a message arrives on the twins’ day. She stopped counting years ago. The old string now goes right round the room.',3]
    ],[
      ['The round white key','The key itself is a flat piece of glass. Under it, painted so carefully you have to look twice, are two little holes and a bit of white thread.',0],
      ['A moving step','There’s a word for the moment when a foot is off the ground but hasn’t yet come down somewhere else. A keeper has written it on the side of the one step that moves.',4],
      ['The bowl at the bottom','The glass runs out of blue before it can show all the sky. A little fish swims round the part the keeper has left. It has the shape of a letter in its mouth.',1],
      ['The missing corner','A little yellow patch is waiting on the desk. It’s come off the cover of a book. On the bed a new blanket is missing the very last piece.',6],
      ['The last drawing','Under the table somebody has made a picture of a person on hands and knees looking at a drawing of a person on hands and knees. One of them is wearing your shoes.',7],
      ['One unrecorded day','There’s a space in the machine where one whole day will fit. Meri asks what you’d do with it. “I was thinking we could all go out together and leave it running.”',2]
    ]
  ];
  const pkey=(n,k)=>n+'/'+k;
  const found=(s,n)=>order.filter(k=>s.notes[pkey(n,k)]).length;
  const clue=k=>['In the sheep pen','Beside the first stone','Just under the counter','At the corner of the bed','Beneath the long table','On the windowsill'][order.indexOf(k)];
  function fragment(k,n=S.now(read())){
    const s=read(),c=C(),tag=pkey(n,k),j=order.indexOf(k);
    if(j<0||n>s.age)return album();
    const [title,line,id]=scraps[n][j];
    if(!s.notes[tag]&&n!==S.now(s))return list(n);
    const first=!s.notes[tag];
    if(first){
      s.notes[tag]={stamp:G.glyph(s,id),day:S.day(s)};
      S.remember(s,'At '+S.village(s,k)+' you found “'+title+'”.');
      S.reward(s,'slip-'+tag,1,j%2);
      if(found(s,n)===6){s.chimes++;S.award('set-'+n,'Six little objects from year '+S.years[n]+'.');}
      if(Object.keys(s.notes).length===42)S.award('museum','We followed six little things through seven centuries.');
      write(s);S.sync();
    }
    c.page(title,c.ribbon('Year '+S.years[n],S.village(s,k))+c.text(line)+
      c.fine(first?'The innkeeper gives you a copper and puts a print in the album.'+(found(s,n)===6?' A new chime rings in the rented room.':''):
        'Found on day '+s.notes[tag].day+'. The outline on the slip is the one you cut then.'),[
        ['Follow this object',()=>column(k),'column'],['Other things from this year',()=>list(n),'year'],
        ['The whole album',album,'album'],c.mapLink,c.menuLink,c.close
      ],{kind:'fragment',k,age:n,stamp:s.notes[tag].stamp});
  }
  function album(){
    const s=read(),c=C(),count=Object.keys(s.notes).length;
    c.page('The museum of little things',c.ribbon('The innkeeper’s book',count+' / 42')+
      c.text('One place on each page for something you can find by looking around. Follow a single object down a column to see what became of it.')+
      (count===42?c.slip('On the last slip','There’s room for one more. A picture of a person standing in a small museum. The person is holding an open book.'):''),
      [count===42&&['Take the museum key',museum,'key'],
        ...S.years.slice(0,s.age+1).map((year,n)=>[year+' · '+S.names[n],()=>list(n),'list-'+n,found(s,n)+' / 6']),
        ['An object over time',()=>column('west'),'column'],['What the bell remembers',ledger,'ledger'],
        c.mapLink,c.menuLink,c.close
      ],'album');
  }
  function list(n){
    const s=read(),c=C();
    c.page('Year '+S.years[n],c.ribbon('The album',found(s,n)+' / 6')+
      c.fine('Tap an empty space for a walk to the object. You can return to the latest year by ringing the bell.'),[
        ...order.map((k,i)=>[s.notes[pkey(n,k)]?scraps[n][i][0]:clue(k),()=>{
          if(s.notes[pkey(n,k)])return fragment(k,n);
          S.visitYear(s,n);c.walk(k,'paper');
        },'slip-'+k,S.village(s,k)]),
        ['All the years',album,'album'],c.menuLink,c.close
      ],{kind:'year',age:n});
  }
  function column(k){
    const s=read(),c=C(),j=order.indexOf(k);
    c.page(S.village(s,k),c.text('One place, in the order of the dates.'),[
      ...S.years.slice(0,s.age+1).map((year,n)=>[year+' · '+(s.notes[pkey(n,k)]?scraps[n][j][0]:'An empty slip'),
        ()=>s.notes[pkey(n,k)]?fragment(k,n):list(n),'story-'+n]),
      ['Next column',()=>column(order[(j+1)%6]),'next',S.village(s,order[(j+1)%6])],
      ['The museum',album,'album'],c.menuLink,c.close
    ],{kind:'packet',ids:scraps.map((row,n)=>s.notes[pkey(n,k)]?.stamp||27)});
  }
  function museum(){
    const c=C(),s=read();
    if(Object.keys(s.notes).length!==42)return album();
    if(!s.house.museum){s.house.museum=true;s.chimes+=3;write(s);S.sync();}
    c.page('The forty-third thing',c.text('The key turns out to fit the little glass case at the foot of your bed. Inside, in a tiny room with the door open, all six objects are in their proper places.')+
      c.text('One of them is a bed with a little glass case at the foot. You turn the key carefully. Somewhere a long way down in the dark a light comes on.'),[
        ['Open my room',lodge,'room'],['The album',album,'album'],c.menuLink,c.close
      ],'door');
  }
  function ledger(){
    const c=C(),s=read();
    c.page('What the bell remembers',c.fine('The last twenty-eight things you brought home.')+
      s.known.map(v=>c.slip('Year '+S.years[v.age]+'   ·   Day '+(1+Math.floor(v.step/4)),v.text)).join(''),
      [['Little things',album,'album'],['Back to my room',lodge,'lodge'],c.menuLink,c.close],'bell');
  }
  const stall=['A fleece in the sun','A sack of barley','A pot of oil','Six lengths of thread','A ferry ticket','The drummer’s stick','A bed ticket','A cut reed'];
  const stock=(s,i)=>s.works[i]||0;
  const done=(s,n)=>people.filter(id=>s.post[n+'-'+id]).length;
  const received=s=>Object.keys(s.post).filter(k=>/^\d-\d$/.test(k)).length;
  function cross(s,k){
    if(!['west','east'].includes(k))return;
    const b=k==='west'?0:1,changed=s.post.bank!=null&&s.post.bank!==b;
    if(changed){
      s.post.crossings=(s.post.crossings||0)+1;
      s.post.tally??=[0,0];s.post.tally[b]++;
      if(S.law(s,0)===0&&s.post.crossings%3===0){
        const i=(s.post.crossings+S.now(s))%8;
        s.works[i]=stock(s,i)+1;s.message='A third crossing. The gatekeeper gave you '+roots[i].gift.toLowerCase()+'.';
        S.remember(s,s.message);
      }else if(S.law(s,0)===1){
        s.meters[b]++;s.post.guests??={};
        if(!s.post.guests[S.now(s)+'-'+b]){
          s.post.guests[S.now(s)+'-'+b]=name(b,s);
          s.message='At the gate '+name(b,s)+' agreed to be your guest in the borrowed room.';
          S.remember(s,s.message);
        }
      }
    }
    if(s.post.bank!==b){s.post.bank=b;write(s);}
  }
  function post(){
    const c=C(),s=read(),n=S.now(s),t=s.post.tally||[0,0],copies=received(s);
    c.page('The errands board',c.ribbon(S.era(s),copies+' / 28')+
      c.text('Every person at the gate has an order. Bring the parcel for a copper fee and a story. Earlier orders are waiting in their own year.')+
      c.fine('Westbound   ·   '+t[0]+'      Eastbound   ·   '+t[1]+
        (S.law(s,0)===1?'   ·   A guest on each bank.':S.law(s,0)===0?'   ·   A free parcel every third crossing.':'')),[
        ...people.map(id=>[(s.post[key(s,id)]?'✓ ':'')+name(id,s),()=>orderPage(id),'order-'+id,
          s.post[key(s,id)]?'A story on file':roots[wish(s,id)].gift+'   ·   '+S.village(s,place(s,id))]),
        copies===28&&['The parcel nobody ordered',unasked,'unasked'],
        ['At the stalls',market,'market'],['Choose another year',c.years,'years'],
        S.has(s,5)&&['The jar of messages',()=>FarmHillWire.jar(),'jar'],c.menuLink,c.close
      ],{kind:'packet',ids:people.map(id=>wish(s,id))});
  }
  function orderPage(id){
    const s=read(),c=C(),i=wish(s,id),parcel=s.post[key(s,id)],p=record(id,s);
    c.page(stall[i],c.ribbon(p[0],roots[i].gift)+c.text(parcel?p[5]:
      'One parcel of '+roots[i].gift.toLowerCase()+' to '+p[0]+'. The keeper has seen them at '+S.village(s,place(s,id))+'.')+
      c.fine(parcel?'Delivered on day '+parcel.day+'.':stock(s,i)?'In your bag   ·   '+stock(s,i):'Buy one at the market or read orders for the stallkeeper to earn one.'),[
        !parcel&&!stock(s,i)&&['At the stall',()=>deal(i,id),'deal'],
        !parcel&&!stock(s,i)&&['Work for the parcel',()=>job(i,id),'job'],
        ['Walk to '+p[0],()=>visit(id),'walk',S.village(s,place(s,id))],
        ['All orders',post,'post'],c.menuLink,c.close
      ],{kind:'word',ids:[i]});
  }
  function fee(s,id){
    return 5+(S.law(s,1)===0&&id===0?2:0)+(S.law(s,1)===1&&s.marks[wish(s,id)]?2:0);
  }
  function deliver(id){
    const c=C(),s=read(),p=record(id,s),tag=key(s,id),i=wish(s,id);
    if(s.post[tag]||!stock(s,i))return orderPage(id);
    s.works[i]--;s.post[tag]={day:S.day(s),mark:G.glyph(s,i)};
    const cost=fee(s,id);S.reward(s,'parcel-'+tag,cost,id%2);
    const all=done(s,S.now(s))===4;
    if(all){s.chimes++;S.award('orders-'+S.now(s),'Four neighbors opened their parcels in year '+S.years[S.now(s)]+'.');}
    S.remember(s,p[0]+' opened the parcel of '+roots[i].gift.toLowerCase()+'.');
    const words=c.speak(id,p[5],s);
    S.step(s);
    c.page(p[0],c.ribbon('A parcel delivered',cost+' copper')+words+
      (all?c.fine('All four orders from this year are in. The little bell in the room has another chime.'):''),
      [['The next order',post,'post'],['At the stalls',market,'market'],['Back to my room',lodge,'lodge'],c.menuLink,c.close],
      {kind:'packet',ids:[i,27],stamp:s.post[tag].mark});
  }
  function unasked(){
    const c=C(),s=read();
    if(received(s)<28)return post();
    if(!s.house.mirror){
      s.house.mirror=true;S.reward(s,'unasked',8);
      S.award('unasked','Twenty-eight parcels went through the gate. The last one came back.');write(s);S.sync();
    }
    c.page('At the bottom of the bag',c.text('The twenty-ninth order has a little picture of a bag on it. Under the bag there’s a pair of legs. The porter at the gate asks if he’s found the right person.')+
      c.slip('A looking glass','All twenty-eight of them signed the back. Turning it over you find the face of the one person everybody in town has met.'),[
        ['Put it up by the bed',lodge,'lodge'],['The people on the hill',directory,'people'],c.menuLink,c.close
      ],'last');
  }
  const price=(s,i)=>2+((S.day(s)+i*5+S.climate(s)+S.now(s)*7)%4);
  const sell=(s,i)=>price(s,i)-1+(S.law(s,1)===1&&s.marks[i]&&s.post.paid?.[i]!==S.day(s)?2:0);
  function market(){
    const c=C(),s=read();
    c.page('The stalls under the willow',c.ribbon(s.money+' copper',S.forecast(s))+
      c.fine('Prices change at dawn. Read orders for a parcel and a small wage. Selling, buying and looking through your bag take no time.')+
      (S.law(s,1)===1?c.text('Collectors pay two more for the first parcel with each of your hand-cut pictures every day.'):
        S.law(s,1)===0?c.text('A common receipt. The western clerk pays extra on the first order of the year.'):''),
      [['The errands board',post,'post',done(s,S.now(s))+' of 4 delivered this year'],
        ...roots.map((r,i)=>[r.gift,()=>deal(i),'deal-'+i,stock(s,i)+' in hand   ·   '+price(s,i)+' copper']),
        ['Furnish my room',goods,'goods'],['The next bell',()=>{S.step(s);market();},'wait'],
        c.menuLink,c.close
      ],'market');
  }
  function deal(i,id,msg=''){
    const c=C(),s=read(),buy=price(s,i),value=sell(s,i),r=roots[i];
    const needed=people.filter(x=>wish(s,x)===i&&!s.post[key(s,x)]);
    c.page(stall[i],c.ribbon(s.money+' copper',stock(s,i)+' in hand')+
      c.text(msg||'The sign for '+r.name.toLowerCase()+' on this stall stands for '+r.gift.toLowerCase()+'.')+
      (needed.length?c.fine('Wanted by '+needed.map(k=>name(k,s)).join(', ')+'.'):''),
      [[s.money>=buy?'Buy for '+buy:'Short of copper',()=>{
        if(s.money<buy)return job(i,id);
        s.works[i]=stock(s,i)+1;s.money-=buy;write(s);deal(i,id,'The stallkeeper wraps it in a piece of paper.');
      },'buy',s.money<buy?'Read an order to earn this parcel.':''],
      stock(s,i)>0&&['Sell for '+value,()=>{
        if(value>buy){s.post.paid??={};s.post.paid[i]=S.day(s);}
        s.works[i]--;s.money+=value;write(s);deal(i,id,'A customer goes by with your mark on their parcel.');
      },'sell'],
      ['Read orders for this parcel',()=>job(i,id),'job','One bell   ·   One copper and a parcel'],
      ...needed.map(x=>['Find '+name(x,s),()=>visit(x),'walk-'+x]),
      ['Other stalls',market,'market'],['All orders',post,'post'],c.menuLink,c.close
      ],{kind:'word',ids:[i]});
  }
  function job(i,id){
    const c=C(),s=read(),q=s.sketch.wage??={goods:i,at:0};
    if(q.goods!==i)Object.assign(q,{goods:i,at:0});
    const wanted=[(S.day(s)+i+2)%8,(i+S.now(s)+5)%8,i];
    const pic={kind:'wage',ids:wanted,at:q.at};
    const root=c.page('The order window',c.ribbon('A little work',roots[i].gift)+
      c.fine('The stallkeeper calls out the goods. Choose the picture on the right parcel each time.')+
      c.status('clue')+c.grid('goods',4),[
        ['Ask to see this picture',()=>draw(true),'hint'],['The stall',()=>deal(i,id),'back'],c.menuLink,c.close
      ],pic);
    function choose(n){
      if(n!==wanted[q.at])return draw(false,'This one carries '+roots[n].gift.toLowerCase()+'.');
      q.at++;G.ring(n);
      if(q.at<3)return draw();
      s.works[i]=stock(s,i)+1;s.money++;delete s.sketch.wage;S.step(s);
      if(id!=null)return orderPage(id);
      deal(i,id,'Three orders safely wrapped. You earned a copper and a parcel.');
    }
    function draw(help=false,msg=''){
      pic.at=q.at;pic.help=help;
      const r=roots[wanted[q.at]];
      c.buttons(root,'goods',G.options(roots.map(r=>r.i),choose,'pack-',help?r.i:null,true));
      c.put(root,'clue',c.ribbon(r.gift+' please',q.at+' / 3')+c.fine(help?r.clue:msg||'The order on the left goes first.'));
      write(s);root.redraw();
    }
    draw();
  }
  const furnishing=[
    ['lamp','A lamp for the sill',5,'The wick keeps burning after you close the door.'],
    ['carpet','A woven runner',8,'The color changes with the dye on the wall hanging.'],
    ['birds','Yellow birds',10,'Two pieces of painted wood with tiny feet.'],
    ['tree','A fig in a blue jar',12,'The tree grows a leaf at each new century.'],
    ['book','A press for my letters',16,'The book at the bedside opens at a different page each morning.']
  ];
  function goods(msg=''){
    const c=C(),s=read();
    c.page('The furniture cart',c.ribbon(s.money+' copper',S.era(s))+
      c.text(msg||'Anything you buy will stay in the borrowed room, in all the years. You can put it away or bring it out again.'),
      [...furnishing.map(([key,title,cost,detail])=>[title,()=>{
        if(!s.house[key]){
          if(s.money<cost)return goods('The stallkeeper will hold it for you. Read a few orders in the market if you like.');
          s.money-=cost;s.house[key]=1;
        }else s.house[key]=s.house[key]===1?2:1;
        write(s);S.sync();goods(s.house[key]===1?detail:'Folded away in the chest by the door.');
      },'buy-'+key,s.house[key]?(s.house[key]===1?'Put away':'Set out'):cost+' copper']),
      ['In my room',lodge,'lodge'],['Earn copper',market,'market'],c.menuLink,c.close],
      'room');
  }
  function lodge(){
    const c=C(),s=read(),n=S.now(s);
    const guests=[0,1].map(b=>s.post.guests?.[n+'-'+b]).filter(Boolean);
    const pass=()=>{S.step(s,4-S.slot(s));lodge();};
    c.page('The room by the door',c.date(s)+c.ribbon('Day '+S.day(s),s.money+' copper')+
      c.text('The keeper still has your key. The bed is free, even if you meant to be gone for one night and came back in a hundred years.')+
      (guests.length?c.slip('At the table',guests.join(' and ')+' left little marks on the white cloth.'):'' )+
      (s.backpage?c.fine('A dish of pears has appeared in the window.'):''),[
        ['Stay until morning',pass,'sleep'],['Listen for one bell',()=>{S.step(s);lodge();},'wait'],
        ['Weave a song for the wall',decorate,'cloth'],['See the furniture cart',goods,'goods'],
        s.house.book===1&&['The book by the bed',()=>{
          const k=order[S.day(s)%6];if(s.notes[pkey(n,k)])fragment(k,n);else list(n);
        },'read'],
        s.house.mirror&&['The mirror',unasked,'mirror'],s.house.museum&&['The little case',museum,'museum'],
        ['Open the album',album,'album'],['Look in my bag',market,'market'],
        ['Go through the door',c.go('shop'),'walk'],c.menuLink,c.close
      ],'room');
  }
  const dyes=['Madder','Indigo','Willow','Saffron','Mulberry'];
  function decorate(){
    const c=C(),s=read(),draft=s.sketch.thread??={line:s.house.trim?.slice()||[2,6,2,6,2,6],dye:s.house.dye||0,at:0};
    const pic={kind:'cloth',draft};
    const root=c.page('The song on the wall',c.ribbon('Six little signs',s.chimes+' chimes')+
      c.fine('Choose a position, then a picture. The oldest pictures carry the low notes. Each pair of chimes opens a new dye.')+
      c.grid('row',3)+c.grid('signs',4)+c.grid('dyes',3)+c.status('msg'),[
        ['Play the song',()=>{s.sound=true;write(s);G.ring(draft.line);},'play'],
        ['Hang the cloth up',()=>{
          s.house.trim=draft.line.slice();s.house.dye=draft.dye;delete s.sketch.thread;
          S.remember(s,'A new hanging dyed with '+dyes[s.house.dye].toLowerCase()+'.');
          write(s);S.sync();lodge();
        },'save'],
        ['Back to my room',lodge,'lodge'],c.menuLink,c.close
      ],pic);
    function draw(msg=''){
      c.buttons(root,'row',draft.line.map((v,i)=>[(i+1)+' · '+G.short(v).toUpperCase(),()=>{
        draft.at=i;draw();
      },'slot-'+i,'',i===draft.at,v]));
      c.buttons(root,'signs',G.options(roots.map(r=>r.i),i=>{
        draft.line[draft.at]=i;draft.at=(draft.at+1)%6;G.ring(i);draw();
      },'sound-',draft.line[draft.at],true));
      c.buttons(root,'dyes',dyes.map((d,i)=>[d,()=>{
        if(i*2>s.chimes)return draw('Try finding six little things or delivering four orders from any year to bring home another chime.');
        draft.dye=i;draw();
      },'dye-'+i,i*2>s.chimes?i*2+' chimes':'',draft.dye===i]));
      c.put(root,'msg',c.fine(msg||'Next position   ·   '+(draft.at+1)));
      write(s);root.redraw();
    }
    draw();
  }
  return {rolls,people,name,place,here,actor,directory,visit,meet,hear,together,wish,post,orderPage,deliver,
    scraps,fragment,album,list,column,found,cross,received,market,deal,job,lodge,decorate,goods};
})();
