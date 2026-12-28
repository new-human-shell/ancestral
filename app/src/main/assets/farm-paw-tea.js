/* The morning beyond the film. A person may arrive late, or decline.
   The invitations, the trinkets in the booth and the chosen angle of
   the camera belong to the reader. Each can be changed independently. */
'use strict';
window.FarmPawTea=(()=>{
  const S=FarmPawState,R=FarmPawReels,T=FarmPawStages,C=FarmPawCast,H=FarmPawHand;
  const {open,page,text,fine,read,label,slip,para,quote,chunk}=H;
  const reel=i=>['Back to the reel',()=>FarmPaw.reel(i),'reel'];
  const people=i=>R[i].people;
  const scene=(i,item=true)=>({kind:'booth',people:people(i),item});
  const table=['All the seats','paw-booth','booth'];
  const which=(s,i)=>s.notes[i]?.choice??-1;
  const place=(s,i)=>R[i].choices[which(s,i)];
  const member=(s,i)=>s.notes[i]?.from===1?people(i)[1]:people(i)[0];
  const title=i=>['Project it on the wall','Take it on the road','Let the film run out'][i];
  const chapter=i=>['The people behind you','The long way round','The last bright room'][i];

  function booth(){
    const s=S.read(),keys=C.seats(s);
    const met=keys.filter(k=>s.visits[k]);
    page('A seat in the booth',
      label('After the show',met.length+' of '+keys.length+' seats visited')+
      text('The seats are bolted to the floor in pairs. There’s an orange cat asleep under one pair. The projectionist is sure he can get the others free.')+
      fine('Each film brings somebody through the door. Sit down as often as you like.'),[
        met.length>0&&['What’s under the seats?',traces,'found'],
        ...keys.map(k=>[C.name(k),()=>talk(k),'sit-'+k,s.visits[k]?'You left '+C.keepsake(s,k):C.booth[k][0]]),
        H.room,H.street
      ],{kind:'booth',people:['jing','eli']});
  }
  function traces(){
    const s=S.read();
    page('What the seats remember',
      text(C.complete(s)?'Someone has numbered the undersides of the seats. There are as many numbers as there are people who’ve been here. Two seats have all the numbers.':
        'A roll of dark cloth hangs under each pair of seats. You can put your hand into it and find the thing you left last time.')+
      C.seats(s).filter(k=>s.visits[k]).map(k=>label(C.name(k),C.keepsake(s,k))).join(''),[
        C.complete(s)&&['Sit in the empty pair',emptySeat,'every'],
        table,H.nextDay,H.room
      ],'desk');
  }
  function emptySeat(){
    page('As many times as you like',
      text('Jing is trying to fix the leg on the very last seat. There’s a picture of an orange kitten on the underside. Long, thin, slightly astonished feet.')+
      read('jing','I used to think it’d be a terrible thing if there were two people in the world exactly like me.')+
      text('She reaches up from under the chair for the screwdriver.')+
      read('jing','One could hold this while the other one did the screw up. I give you my word I’d find something for us both to do.')+
      text('By the time you get the leg on, the two of you are sitting on the floor.'),[
        ['Help her up',()=>{S.event('two','I held the seat while Jing fixed the leg. A very good use for two people.');talk('jing');},'help'],
        table,H.room
      ],{kind:'empty',reveal:true});
  }
  function talk(k,back=table){
    const s=S.read();
    if(!C.unlocked(s,k)||!Object.hasOwn(C.booth,k))return booth();
    const item=C.booth[k],choices=item[3],visit=s.visits[k],friend=k==='jing'?'mira':'jing';
    page(item[0],text(item[1])+read(k,item[2])+(visit?fine('Last time you left '+C.keepsake(s,k)+'.'):''),
      [
        ...choices.map(([name],j)=>[name,()=>{C.remember(k,j);answer(k,j,back);},'reply-'+j,visit?.heard&(1<<j)?'Try it again':'']),
        visit&&['Stay a little longer',()=>linger(k,back),'stay'],
        C.day(k),back,H.room
      ],{kind:'booth',people:[k,friend],item:!!visit});
  }
  function answer(k,j,back){
    const card=C.booth[k],x=card[3][j];
    page(C.name(k),read(k,x[1])+text('When you get up there’s '+x[2]+' under the seat.'),[
      ['Stay a little longer',()=>linger(k,back),'stay'],
      ['Try another answer',()=>talk(k,back),'again'],back,H.room
    ],{kind:'booth',people:[k,k==='jing'?'ruth':'jing'],item:true});
  }
  function linger(k,back){
    const s=S.read(),e=S.echoes();
    const readFilm=R.findIndex((r,i)=>r.people.includes(k)&&s.notes[i]);
    const object=C.keepsake(s,k);
    const context=readFilm>=0?place(s,readFilm)[3]:'';
    page('A little longer',label(C.name(k),'The booth')+
      text('The projector comes to the end of its reel. For a little while the loose end goes round and round and round.')+
      read(k,C.booth[k][4])+
      (context?slip('In the next morning’s picture',context):'')+
      (k==='jing'&&e.years>=28?text('She turns the paper holder over in her hands. There’s a new patch of orange wool on the back of her chair.'):'')+
      fine(object),
      [readFilm>=0&&back[2]!=='letter'&&['See their invitation',()=>letter(readFilm),'letter'],C.day(k),back,H.room],
      {kind:'booth',people:[k,k==='jing'?'eli':'jing']});
  }

  function echoes(i){
    const q=S.echoes();
    if(i===0){
      if(q.cups)return 'The cloth has the little ring you left in Radicalize. Turn it over. On this side it’s a half-moon.';
      if(q.miss)return 'There’s a tea stain as pale as the one you found on a morning you slept through.';
    }
    if(i===1&&q.answers[0]!=null)return [
      'The second bell has had a line of its own in the programme since you put the sound there.',
      'Jing has hung a piece of thread across the doorway to catch the sound on its way through.',
      'Under your answer about who keeps a sound, Ruth has pasted a photograph of her ear.'
    ][q.answers[0]];
    if(i===2){
      if(q.loan)return q.returned?'A rolled-up postcard from Ruth holds your library book open.':
        'The book on the seat has a cover just like the first one you chose for the bus library.';
      if(q.answers[2]!=null)return [
        'A sticker on the stop promises the librarian will have Sunday off.',
        'There’s a card inside the door asking for suggestions for a good name.',
        'Someone has written Jing’s name on the borrowers’ list.'
      ][q.answers[2]];
    }
    if(i===3&&q.answers[1]!=null)return [
      'Jing has your idea for keeping both windows. The join in the film is almost invisible.',
      'Under the two window plans there’s a drawing of a bed in the same place both times.',
      'A set of pencil marks has survived on the film. Jing’s been filming the act of drawing.'
    ][q.answers[1]];
    if(i===4&&q.frame)return q.frame==='house'?'You chose to keep the house still in Axiom S. On this ticket the blue star travels from window to window.':
      'You held the blue star still in Axiom S. Here comes the roof, keeping an appointment with it.';
    if(i===5&&q.hair)return 'One orange hair is still caught between the two pieces of glass in Jing’s television.';
    if(i===6&&q.guest)return 'Jing opens the guest book to your drawing. There’s a diagram of the seating on the facing page.';
    if(i===7&&q.seen)return 'A meteor passed while the photographer was looking into the room. The cat, you remember, could see the other way.';
    return '';
  }
  function note(i,from=0){
    const s=S.read(),line=R[i];
    if(!S.finished(s,i,from))return FarmPaw.reel(i);
    page('Tomorrow’s invitation',
      label(T.titles[i],S.cuts[from])+text(line.turn)+read('jing',line.thought)+
      quote(line.question)+(s.notes[i]?fine('On the last copy · '+place(s,i)[0]):''),[
        ...line.choices.map(([name],j)=>[name,()=>{
          S.annotate(S.read(),i,j,from);letter(i,true);
        },'invite-'+j]),
        reel(i),H.room
      ],scene(i,false));
  }
  function advance(s){
    if(s.notes[7]&&!S.endings(s).length)return H.nextDay;
    const i=S.next(s);
    if(i<0)return H.street;
    return ['Next · '+T.titles[i],()=>FarmPaw.reel(i),'next',S.paired(s,i)?'Try both at once':T.stamps[i]];
  }
  function letter(i,fresh=false){
    const s=S.read(),card=place(s,i);
    if(!card)return FarmPaw.reel(i);
    const k=member(s,i),echo=echoes(i);
    const hint=fresh&&i===0?'Three film tins open. You can come back for the other version of the kitchen whenever you like.':
      fresh&&S.marked(s).length===3?'The train, the picture house and the assembly room are unlocked.':
      fresh&&S.marked(s).length===6?'The last tin is open. A photograph slides out of the lid.':null;
    page(card[2],label('A copy for '+C.name(k),T.stamps[i])+text(card[1])+text(R[i].after)+(echo?fine(echo):'')+
      (hint?slip('At the desk',hint):'')+(S.endings(s).length?slip('How it goes',card[3]):''),[
      advance(s),
      ['Sit with '+C.name(k),()=>talk(k,['Back to the invitation',()=>letter(i),'letter']),'sit'],
      ['Change it',()=>note(i,s.notes[i].from),'change'],reel(i),
      H.letters,H.room
    ],{kind:'after',i});
  }
  function notebook(){
    const s=S.read(),entries=S.marked(s);
    page('Invitations',label('A morning in progress',entries.length+' of 8')+
      text(entries.length?'Mira has slipped a piece of tracing paper in between each morning and the next. You can see where you changed your mind.':
        'Leave an invitation after any finished reel. What you set out for people will be there in the morning.')+
      fine('Six invitations open the last film. Leave a seventh there to meet for breakfast.'),[
        s.notes[7]&&H.nextDay,
        ...entries.map(i=>[place(s,i)[2],()=>letter(i),'letter-'+i,T.titles[i]+(s.notes[i].changed?' · revised':'')]),
        H.street,H.room
      ],{kind:'street'});
  }

  const routes=[
    [['mira','Someone kneels at the door','I got all the way home and found the other cup in my pocket. The bottom’s still hot.'],
      ['jing','A curl of orange peel','A person can peel an orange on the other side of a wall and make it happen in this room. I’d like to be able to do that.']],
    [['eli','A length of fine thread','One of the neighbours asked whether we were having a sale. I must have the wrong length of string.'],
      ['ruth','Someone rings three times','I had meant to ring once. The first time I rang I was moving, which means I heard the second bell first.']],
    [['kira','The counter at the library','The first person to ask me what I was reading bought the book. I had to walk them to the bus to find out what happened.'],
      ['tracy','Through a foggy window','On the return journey the landscape goes by in exactly the right order for the chapters. I still can’t imagine how she did it.']],
    [['eva','A figure on the stairs','On the way up I kept thinking I ought to look as if I had somewhere to go. Then I remembered that I did.'],
      ['ramya','Through the other lens','I wish I’d kept the first take. The one with my thumb in it. You can hear me practising saying good morning.']],
    [['breezy','The invitation on the roof','I learned a new wave today. It’s with the whole of the front of your body. You need a lot of room for the last part.'],
      ['jocelyn','By the work car','The lady with the basket says she can see six streets from here, and once a year the water. I’d like to know which day.']],
    [['vanessa','An extra blanket','Some of this conversation is very familiar. I think I slept through the first time we had it.'],
      ['tadeg','The sound of a turn','The projector goes round at the same speed whether we’re having a good time or not. I’ve just been checking.']],
    [['mei','The end of the table','Look. There’s a little bit of paper at every seat. Somebody’s been making a newspaper while we’ve been having breakfast.'],
      ['kathy','By the first stop','That basket coming towards us belongs to a lady who thought we might be hungry by the time we got here. She was right.']],
    [['ramya','On the other side','The second time I set the camera up they sat exactly where I’d been standing. I’ve got a picture of how much room I take up.'],
      ['jing','At the front door','I’d have to stay here half an hour to know what it’s like to hold the door. I’ve got half an hour.']]
  ];
  const takeCount=s=>s.breakfast?.walk?.length||0;
  const descriptions=[
    ['Keep a place at the back','Leave the projector running. This time the audience gets to see who is in the room.'],
    ['Carry the kettle out','Show the picture in the places people can reach. There’s a wind coming up.'],
    ['Sit here with Jing','The tea has gone cold. Outside, the first streaks of light are about to disappear.']
  ];
  function dawn(){
    const s=S.read(),wk=s.breakfast;
    if(!s.notes[7]){
      const rest=Math.max(0,6-S.marked(s).length);
      return page('Tomorrow at four',label('In violet ink','The last film')+
        text('Jing has left a place for you at the end of the table.')+fine(rest?
          'Leave '+rest+' more invitation'+(rest===1?'':'s')+' to open the last reel.':'Open An empty photograph and leave an invitation.'),[
            advance(s),H.letters,H.room
          ],{kind:'empty'});
    }
    return page('The next morning',
      label('4:00','Outside the reading room')+
      text('Jing has an envelope of prints under her arm. She holds the key up to the light and tries it the wrong way up.')+
      read('jing','I spent the whole of yesterday giving very good reasons why there might have been people here. They might have been on a bus. They might have been on their way. Someone may have come when I was out.')+
      read('jing','I stood here for an hour. I’d like to know why I won’t put that in the picture.')+
      text('She opens the door.'),[
        wk&&['Continue our walk',walk,'continue',takeCount(s)+' stops so far'],
        ['See who’s up',()=>{
          const cur=S.read();cur.breakfast={walk:[]};S.write(cur);walk();
        },'start',wk?'A fresh visit':'Go through your invitations'],
        S.endings(s).length&&['Our screenings',archive,'archive'],H.letters,H.room
      ],{kind:'empty',guest:!!S.endings(s).length});
  }
  function walk(){
    const s=S.read(),wk=s.breakfast;
    if(!wk||!s.notes[7])return dawn();
    const visited=takeCount(s),last=wk.walk[visited-1];
    const remaining=S.marked(s).filter(i=>!wk.walk.some(q=>q.i===i));
    const body=visited?'Pale light along the tops of the houses. You can still see the stars over the road.':
      'A long strip of blank film comes unrolling down the street. Mira takes one end. Go wherever you’d like to spend the morning.';
    const root=page('The street at four',label('Follow an invitation',visited+' visited')+
      text(body)+fine('Every visit is saved. You can finish the morning at any time.'),[
      ['Go back to Jing',atDoor,'door'],
      ...remaining.map(i=>[place(s,i)[2],()=>call(i),'stop-'+i,C.name(routes[i][which(s,i)][0])]),
      last&&['The last stop',()=>call(last.i,true),'last'],
      H.letters,H.room
    ],{kind:'street',i:last?.i});
    H.touch(root.querySelector('.life-pixel'),(x,y)=>{
      const i=Math.max(0,Math.min(7,Math.floor((x-3)/27)));
      if(s.notes[i])call(i,wk.walk.some(k=>k.i===i));
    });
  }
  function call(i,revisit=false){
    const s=S.read(),wk=s.breakfast;
    if(!wk||!s.notes[i])return walk();
    const last=wk.walk.find(d=>d.i===i);
    const choice=revisit&&last?last.choice:which(s,i);
    const [k,where,question]=routes[i][choice],object=C.keepsake(s,k);
    if(!last){
      wk.walk.push({i,choice,k});S.write(s);
    }
    page(where,label('Out before breakfast',T.titles[i])+text(R[i].choices[choice][3])+
      read(k,question)+(object?text('On the step you find '+object+'. It looks familiar.'):'')+
      (last&&last.choice!==which(s,i)?fine('This morning you followed an earlier invitation. It’s still in your pocket.'):''),
      [
        ['Along the street',walk,'walk'],
        ['Sit with '+C.name(k),()=>talk(k,['Back to this stop',()=>call(i,true),'return']),'sit'],
        ['Go back to Jing',atDoor,'door'],H.room
      ],{kind:'after',i});
  }
  function atDoor(){
    const s=S.read(),wk=s.breakfast;
    if(!wk)return dawn();
    const first=wk.walk[0],last=wk.walk[wk.walk.length-1];
    const who=first?C.name(first.k):'You';
    const note=first?R[first.i].choices[first.choice][2]:'';
    page('The first arrival',label('5:17','The disputed hour')+
      text(first?who+' gets there first. There’s a scrap of paper on the landing. It says “'+note+'”.':'You’re the first person through the door.')+
      (last&&last!==first?text(C.name(last.k)+' comes in so quietly that Doctor lifts one ear and leaves the other one down.'):'')+
      read('jing','The room in the photograph is empty. I was here. Can we leave both of those lines in?')+
      text('A light catches the rim of the second cup. Ramya has her thumb on the little green switch.'),[
        ...descriptions.map(([name,sub],j)=>[name,()=>screen(j),'show-'+j,sub]),
        ['Back to the street',walk,'walk'],H.room
      ],{kind:'empty',reveal:true,guest:!!first});
  }
  function screen(j){
    const s=S.read(),wk=s.breakfast;
    if(!wk||!s.notes[7])return dawn();
    const lines=[
      [text('The light comes on. The photograph is just at head height. In the foreground of an empty room you can see the shadows of the people looking at it.'),
        read('ramya','I tried to get everybody to sit down so you could see. As soon as I sat down I realised I wanted to be in it.'),
        text('Jing stands on a chair. She puts the pencil she’s been holding all morning to the wall and draws around the head of the person in front of her.')],
      [text('A wind gets hold of the screen as soon as you step outside with it. All down the block an empty room walks over a row of full ones.'),
        read('mei','I said you could borrow the sheet. I hadn’t realised I was going to have to sleep in the reading room.'),
        text('Mei takes the corner from you. At every window someone calls something out about the colour of the wall. From the end of the street it sounds like a song.')],
      [text('You find two seats. The film runs out onto the floor. The end of it catches in a breeze, flutters once or twice and settles down.'),
        read('jing','I don’t want to know if I could have been happy yesterday if I’d done something different.'),
        text('An orange paw presses down on the very last frame.'),
        read('jing','I’d quite like to have a dismal five minutes about yesterday. Have you got five?')]
    ][j];
    page(chapter(j),label('The last reel',title(j))+lines.join('')+
      (j!==2?text(R[7].choices[which(s,7)][3]):''),[
        [j===0?'Stand up':j===1?'Take the next corner':'I’ve got five',()=>morning(j),'stay'],
        ['Wait at the door',atDoor,'door'],H.room
      ],j===2?{kind:'booth',people:['jing','reader']}:{kind:'hall',end:j});
  }
  function morning(j){
    const s=S.read(),wk=s.breakfast;
    if(!wk||!s.notes[7])return dawn();
    const first=!S.endings(s).length;
    const line=[
      'Jing hands you the pencil. On the wall you make a careful line around the part of her shadow where a strand of hair’s come loose.',
      'Someone has hung the sheet low enough for you to look over the top. There’s the reading room, halfway up a tree. In the grass underneath it a man unfolds a chair.',
      'You sit for a little while in a room full of small sounds. Jing’s foot moves alongside yours. When she gets up you’ve been looking at the same patch of light for eleven minutes.'
    ][j];
    const walk=wk.walk.slice();
    delete s.breakfast;
    S.end(s,j);
    s.endings[j].walk=walk;
    S.write(s);
    const echo=S.echoes();
    const end=[
      'For the first time this morning there’s a person in the picture who’s looking straight at you.',
      'A woman at the stop says she can come every week if we have the meeting here. Further down the road, somebody asks when the next one is.',
      'Outside, the sky has got too light for meteors. “Drat,” she says, with a look of extreme satisfaction.'
    ][j];
    return page('Tea',label('A morning kept',chapter(j))+text(line)+text(end)+
      read('jing',j===2?'Thank you. It was remarkably dismal. There’s a clean cup on the step.':
        'I’d like to have the next meeting on a day nobody feels it’s necessary to have one. Could we try tomorrow?')+
      text(echo.cups?'A hand has filled the cup you left for somebody else. For once it’s your turn to be the person who arrives.':
        'Jing tips the kettle until the water just touches the gold line inside your cup. There’s a little left over.')+
      (first?fine('You can revisit any morning, keep both exposures, or sit for a private screening later in life.'):''),
      [
        ['The last piece of film',credits,'credits'],['Keep this morning',()=>saved(j),'keep'],
        ['Another morning',dawn,'another'],H.room
      ],{kind:'dawn',two:true});
  }

  function archive(){
    const s=S.read(),ends=S.endings(s);
    if(!ends.length)return dawn();
    page('The private screenings',text('An envelope marked “Prints to keep”. A thread passes through all of them. It takes two people to lay them out on the floor.'),[
      ...ends.map(j=>[chapter(j),()=>saved(j),'show-'+j,title(j)]),
      ['At the next meeting',credits,'credits'],
      ['The Orange Minute','paw-minute','minute','New · Cut a film with Jing at 47'],
      ['Later in life',()=>later(),'later'],ends.length===3&&['One very long morning',longPrint,'all'],
      ['Choose a morning',dawn,'another'],H.room
    ],{kind:'hall',end:s.last});
  }
  function saved(j){
    const s=S.read(),record=s.endings[j];
    if(!record)return archive();
    const route=(record.walk||[]).map(k=>C.name(k.k)).join(' · ');
    const cards=S.count(8).filter(i=>record.print[i]!=null);
    page(chapter(j),label('A print for the library',record.visits+' screenings')+
      text(route||'You were the first one in.')+cards.map(i=>{
        const pair=R[i].choices[record.print[i]];
        return chunk(pair[2],text(pair[3])+(record.print[i]!==which(s,i)?fine('You’ve changed the invitation since then.'):''));
      }).join(''),[
        ['The other prints',archive,'archive'],['At the next meeting',credits,'credits'],
        ['Try it again',dawn,'dawn'],H.room
      ],{kind:'hall',end:j});
  }
  function credits(){
    const s=S.read();
    if(!S.endings(s).length)return dawn();
    const matter=s.focus??0;
    const endings=[
      'On the back of the photograph you write “Six chairs”. Jing puts her finger just under the last letter. “I think that one’s a stool.”',
      'You put the photograph up against the window. At the very edge of the glass, holding the far corner of the picture up, there’s Jing.',
      'A circle of light moves from the ceiling to the wall as somebody opens the door of a car on the street. There’s a head in the middle of it.'
    ];
    page('What was there',text('At the next meeting Jing asks the question she asked you at the start.')+text(endings[matter])+
      read('jing','There’s a girl at the back with her hand up. If you’ll excuse me, I’ve been waiting a week to find out what she wants.')+
      text('Halfway up the aisle she stops, goes back to the table and picks up a chair. She takes it all the way to the back of the room.')+
      label('A film by 静林','With Doctor')+
      fine('At the end of the programme somebody’s pencilled in your name.'),[
        ['Later in life',()=>later(),'later'],['Watch a print',archive,'prints'],
        ['Back to the book',()=>open('radical'),'book'],H.room
      ],{kind:'dawn',two:true});
  }
  function later(k){
    const s=S.read(),year=S.echoes().years;
    if(!S.endings(s).length)return dawn();
    const select=k??(year>=28?2:year>=15?1:0);
    const age=[24,34,47][select];
    const scene=[
      [text('Eli sets up a folding screen in front of the bookcase. On the first night in a new place they watch the old film with a bowl of noodles between them.')+
        read('eli','There. That thing you can just hear after she presses the button. That’s me coming up the stairs with another chair.')+
        read('jing','You told me we’d never met.'),
        'Eli gets up to check. By the time he untangles the strip they’ve got as far as watching each other eat.'],
      [text('Luna puts an old print on the tray with the wrong end first. The cup rises off the table. A long shining stream of water goes up into the mouth of the kettle.')+
        read('jing','That’s how I remember it. Exactly like that.'),
        'Luna puts her hand on the spool to stop it. In a square of smoky light the cat’s head turns. He is still quite capable of choosing his own seat.'],
      [text('At the top of the stairs there’s a new sign. There’s still the little bell on the back of the door. A patch on the seat of the chair has been worked in stripes of orange thread.')+
        read('jing','That thread used to be in the pocket of a coat. I would find the end of it walking down the hall and at the other end of it, in the bedroom, there would be Doctor.'),
        'She pulls the blind. On the wall a young cat climbs up a ladder nobody remembers putting there.']
    ][select];
    if(!s.later?.[select]){
      s.later={...s.later,[select]:true};S.write(s);
      if(select===2)S.event('thread','In the last reel of Jing’s film Doctor is still choosing a chair.');
    }
    page('The old print',label('Jing at '+age,'A later screening')+scene[0]+text(scene[1])+
      fine('These are possible screenings inside the film. Your household stays in the same year.'),[
        ...[24,34,47].map((age,i)=>i!==select&&['At '+age,()=>later(i),'year-'+i]),
        ['The Orange Minute','paw-minute','minute','Jing at 47 · Cut a second film'],
        ['The Blue Hour','blue-hour','film'],['The envelope',archive,'archive'],H.room
      ],select===2?{kind:'dawn',later:true}:select===1?{kind:'booth',people:['jing','luna']}:{kind:'booth',people:['jing','eli']});
  }
  function longPrint(){
    const s=S.read();
    if(S.endings(s).length<3)return archive();
    S.event('whole','The projectionist put all three mornings on one strip. Nobody could tell where the joins were.');
    page('One very long morning',text('The projectionist has got all three endings on the same strip of film. He says it’s a special showing and it will take the whole morning.')+
      read('jing','When I was little I thought if I stayed up late enough I’d find the very end of today and there’d be a join. You’d be able to see it if you watched carefully.')+
      text('You stay in your seats until noon. Nobody sees the join. On the stairs you each find a little square of white paper in your pocket.')+
      read('mira','I was at the door the whole time. All you had to do was ask.'),[
        ['Sit at the back',()=>talk('mira'),'mira'],H.tin,H.room
      ],{kind:'hall',end:2});
  }
  FarmLife.register({'paw-booth':booth,'paw-notes':notebook,'paw-dawn':dawn,'paw-prints':archive});
  return {booth,talk,echoes,note,letter,notebook,advance,dawn,walk,call,atDoor,screen,morning,archive,saved,credits,later};
})();
