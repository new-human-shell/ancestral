/* People · a few fictional chains of correspondence, local to this save.
   Each pair initially wrote independently. No mailbox or contacts are read. */
'use strict';
window.FarmCircles=(()=>{
  const {get,set,show,text,fine,canvas}=FarmPage;
  const cards=[
    {
      key:'rest',title:'The spaces between words',days:[3,46],
      letters:[
        [2012,'Someone teaching music','I’m trying to write down the rhythm of a person telling a joke. What do you put on the page when they take a breath?'],
        [2019,'A subtitler','I need a mark for a gap where the speaker still has the floor. I’ve been using an open parenthesis.']
      ],
      compare:'The score has a comma. The subtitles have a parenthesis. They’re in exactly the same place.',
      choices:[
        ['Suggest a comma to both of them','We tried it on a class of eight-year-olds. They did an enormous theatrical gasp at every comma.','A sheet of music arrives. The commas are tiny now. Above the last one somebody has written, “As if you just remembered something.”'],
        ['Ask what the silence sounds like','My dad used to ring on Sundays. He’d say my name, breathe in and say it again. I have one message left. I want my daughter to be able to read it the way he said it.','I put the little curve above her name instead. She reads the whole thing to me sometimes. I think she likes saying her own name twice.']
      ],
      trace:()=>get('words',[]).length?'One of the words in Lulu’s dictionary comes with a whole gesture. There’s no sign in the dictionary for that part either.':'',
      link:['Play the little recording','recording']
    },
    {
      key:'bus',title:'The last bus home',days:[8,372],
      letters:[
        [2011,'A night porter','I drew a map of the places I can get to after work. Most of the city disappears at eleven.'],
        [2017,'An old classmate','Try drawing a town with the minutes between things instead of the miles. At night the street across the river gets longer.']
      ],
      compare:'The river takes up almost the entire sheet after the last bus.',
      choices:[
        ['Ask if they’d like an introduction','Yes. I think I’ve met your friend. Does he carry a big flat cardboard tube?','They sent one map this time. There’s a small, astonishingly short line across the river. The first person to try the new route was the driver coming off shift.'],
        ['Ask about the walk back','Nobody’s ever asked that. On the way back you can take a shortcut through the market because they’re unloading the flowers by then.','A postcard with no return address. The market has a little gate on this side now. It’s open from four.']
      ],
      trace:r=>r.reader?'Olive left Sid’s page behind the bus timetable. You wonder how many people have read it waiting for that last bus.':
        r.published?'Sid’s first page is folded into the timetable out on Main Street.':'',
      link:['Look at the map','map']
    },
    {
      key:'keys',title:'One working key',days:[1,28],
      letters:[
        [2014,'An engineer at a repair café','After the spill only the space bar worked. I got a whole sentence out of it by letting the letters roll past.'],
        [2023,'A teacher with an old computer','I need to run a classroom vote with one big switch. How long do I leave each answer on the screen?']
      ],
      compare:'The machine at the repair café goes around in a circle. The classroom one stops after the last choice.',
      choices:[
        ['Let the children choose the speed','A child put his hand up. “Why are you picking the speed when you already know what you’re going to say?” I let him take over.','Our longest vote yet. The class voted to keep the slow setting. We’re trying it for roll call now.'],
        ['Send a sketch of the loop','Thank you. Going all the way round twice made it much easier. We added a little click at the top.','The repair café put our switch on the counter. Someone has used it to order six pieces of toast. We’re going to add an undo button.']
      ],
      trace:r=>r.coffee==='chalk'?'Cal’s coffee timer at Panera ended up using one piece of chalk.':
        r.coffee==='clock'?'The digits on Jo’s coffee timer are big enough to read from the other end of Panera.':
        get('desk',{}).projects?.ix?.customers?'At the computer club, a machine with no network connection still says HELLO every time it boots.':'',
      link:['Open the little computer','sudo']
    },
    {
      key:'paper',title:'Which side is the front?',days:[5,184],
      letters:[
        [2013,'A printmaker','I want a picture a kid can turn over to find out what’s going on behind the picture.'],
        [2021,'Someone who weaves','The back of my pattern came out better than the front. Is there a way to draw them both at once?']
      ],
      compare:'For years they’ve each been drawing the same two windows. One is lit when the other is dark.',
      choices:[
        ['What if there were a person in the window?','We put one in. The first child to turn it over wanted to know who the person was waving to.','Two little prints arrive in an envelope. Hold them up together and two people are waving across a courtyard.'],
        ['Leave the windows empty','We tried it with an empty room. Somebody turned the paper over and over to make the light blink.','I’ve been putting one in my window at closing time. A little girl across the street has started flashing her bedroom light back at me.']
      ],
      trace:r=>r.hung?'At preschool yesterday’s paper is a '+r.fold+'. If you turn it over, you can still read the weather.':
        get('wrap',false)?'At home there’s a rabbit on one side of the fabric and a second, darker one on the back.':'',
      link:['Go to the loom','workshop']
    },
    {
      key:'dots',title:'Almost the same proof',days:[14,730],
      letters:[
        [2010,'Someone from a seminar','I can get the whole proof onto a postcard if I leave off the words. It’s a square growing a new edge.'],
        [2018,'A parent at the library','My son keeps arranging the sugar packets in odd numbers. He says he’s making squares. Are these two different games?']
      ],
      compare:'The seminar notes are in black ink. The sugar packets are pink. Both people counted the corner just once.',
      choices:[
        ['Draw the next square','He knew what it would look like before he opened the envelope. He says your square is upside down.','We were cleaning out a desk. He kept your drawing. There’s another one on the back made with the return address stickers.'],
        ['Ask the two of them for a title','From the seminar, “An elementary construction.” From the library, “Don’t bump the table.”','The library put on a whole evening of Don’t Bump the Table. We used the long title for the room where people could sit down.']
      ],
      trace:r=>r.lesson==='dots'?'Tess taught Kit to do that on a napkin. His square had a hundred dots.':
        get('discoveries',[]).includes('desk-odd')?'A former student used almost the same drawing to answer a question at home.':'',
      link:['Open Burn Math Class','math']
    }
  ];
  // Only a letter the player has actually seen survives a trip back in time.
  function today(){
    const t=FarmDay.time();
    return Date.UTC(t.year,t.month,t.day)/86400000;
  }
  const date=day=>new Date(day*86400000).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
  function arrived(c,r,now){
    if(!r)return 0;
    return Math.max(r.read,c.days.filter(d=>now>=r.day+d).length);
  }
  function unread(){
    const entries=get('circles',{}),day=today();
    return (window.FarmWires?.unread?.()||0)+cards.filter(c=>arrived(c,entries[c.key],day)>(entries[c.key]?.read||0)).length;
  }
  function home(){
    const entries=get('circles',{}),day=today();
    const list=cards.map(c=>{
      const r=entries[c.key],newPost=arrived(c,r,day)>(r?.read||0);
      return [(newPost?'●  ':'')+c.title,()=>read(c),c.key,
        newPost?'New letter':r?'You wrote · '+date(r.day):c.letters.map(a=>a[0]).join(' · ')];
    });
    show('People',text('Every so often two letters in different boxes turn out to be about the same thing.')+
      fine('Old correspondence · all letters stay in the game.'),[
        FarmPage.group('Find someone',[
          window.FarmRollCall?.entry?.(),window.FarmAlong?.entry?.(),
          FarmPage.group('Make plans',[FarmLife.household&&['Plan a day off','dayoff-friends','dayoff','Call any of the forty'],
            window.FarmWires?.entry?.(),window.FarmFlats?.entry?.()])],'Who’s out? · Walk with me'),
        FarmPage.group('Go visiting',[
          FarmPage.group('Along the tracks',[
            ['Who’s on Station Row?','station-row','row','Debbie, Breezy, Erin, Bagel, Avery, Leda and Isha'],
            ['Neighbors on the Green Line','green-people','green','From Glass Market to Black Kite Quay']]),
          FarmPage.group('The arcade and the quay',[['West arcade','noon-people','noon'],['Bookbindery','bindery-people','bindery']]),
          FarmPage.group('The side streets',[
            ['Quiet Forest','quiet-forest','jing','Jing and Doctor · Pear Tree Court'],
            ['The side street','neighbor-street','street','Gage and Campbell · Mark’s music room'],
            ['An invitation from Susie','susie','invite',get('sideStreet',{}).shows?.length?'The next picture show':'Bring a chair. I’ll explain later.']])],
          'Station Row · Green Line · Side streets'),
        FarmPage.group('Open the letterbox'+(unread()?' •':''),[
          FarmPage.group('Words and proofs',list.filter(a=>['rest','paper','dots'].includes(a[2]))),
          FarmPage.group('Getting home',list.filter(a=>!['rest','paper','dots'].includes(a[2]))),
          ['Leda & John','seminar','seminar','A box from Santa Barbara']],'Letters and the box from Santa Barbara'),
        ['Back to the phone','phone','phone']],'people');
  }
  function read(c,overlay=false){
    const entries=get('circles',{}),r=entries[c.key],now=today(),n=arrived(c,r,now);
    if(r&&n>r.read){r.read=n;set('circles',entries);}
    const paper=(when,who,line)=>'<div class="life-paper">'+fine(who+' · '+when)+text(line)+'</div>';
    const old=c.letters.map(([year,who,line])=>paper(year,who,line)).join('');
    const trace=c.trace(get('regulars',{}));
    let body=old;
    if(overlay)body+=canvas(146,43,c.compare)+text(c.compare);
    const options=[];
    if(!overlay)options.push(['Hold them up together',()=>read(c,true),'compare']);
    if(!r){
      for(const [i,[title]] of c.choices.entries())options.push([title,()=>{
        entries[c.key]={choice:i,day:today(),read:0};set('circles',entries);
        read(c);
      },'answer-'+i]);
    }else{
      const [title,first,later]=c.choices[r.choice];
      body+=fine('You · '+date(r.day)+' · '+title);
      if(n)body+=paper(date(r.day+c.days[0]),c.letters[1][1],first);
      if(n===2)body+=paper(date(r.day+c.days[1]),'A little later',later);
      if(!n)body+=text('Folded and sent. It may be a while.');
      if(n<2)body+=fine('Check back another day. The farm clock works here too.');
    }
    if(trace)body+=text(trace);
    if((n||overlay)&&(c.link[1]!=='recording'||FarmLife.household))options.push(c.link);
    const root=show(c.title,body,[...options,['Back to People',home,'back']],'people');
    if(overlay)illustrate(root.querySelector('canvas'),c.key);
  }
  function illustrate(el,key){
    const {rect:r,ellipse:e}=FarmArt.brush(el.getContext('2d'));
    const blue='#386178',red='#a94e42';
    r(0,0,146,43,'#ffe9ba');
    for(let y=5;y<43;y+=6)r(0,y,146,1,'#e6cb98');
    for(const [cx,ink] of [[36,blue],[108,red]]){
      switch(key){
        case 'rest':
          for(let i=-26;i<27;i++)if(Math.abs(i)>5){
            const h=1+Math.abs(Math.round(8*Math.sin(i/(ink===blue?3:4))+3*Math.sin(i*4)));
            r(cx+i,22-h,1,h*2,ink);
          }
          r(cx-1,10,3,4,ink);r(cx-2,14,2,2,ink);break;
        case 'bus':
          r(cx-1,0,ink===blue?3:12,43,'#72aca7');
          for(let i=-5;i<=5;i++){
            const x=cx+i*5,y=17+Math.round(Math.abs(i)*(ink===blue?1:3));
            r(x,y,6,2,ink);r(x,y-(i<0?2:0),2,4,ink);
            if(i%3===0)e(x,y,3,3,ink);
          }break;
        case 'keys':
          for(let i=0;i<8;i++){
            const a=i*Math.PI/4;
            const x=ink===blue?cx+21*Math.cos(a):cx-25+i*7,y=ink===blue?22+12*Math.sin(a):22;
            e(x,y,3,3,i===1?'#e19823':ink);
          }break;
        case 'paper':
          r(cx-14,5,28,32,ink);r(cx-11,8,22,26,ink===blue?'#fdd778':'#33314d');
          r(cx-1,5,2,32,ink);r(cx-14,19,28,2,ink);r(cx-17,36,34,2,ink);break;
        case 'dots':
          for(let i=0;i<5;i++)for(let j=0;j<5;j++){
            const color=i===4||j===4?'#de8e31':ink;
            e(cx-14+i*7,7+j*7,ink===blue?2:3,2,color);
          }break;
      }
    }
  }
  FarmLife.register({people:home});
  return {unread};
})();
