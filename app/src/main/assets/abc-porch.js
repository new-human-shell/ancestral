/* ABC House's front yard. The three supplied pictures stay intact. Viewboxes
   frame the characters at different sizes, including on the little help key. */
'use strict';
window.ABCPorch=(()=>{
  const poses={
    pig:['278 142 923 1214',1428,1536,
      'M760 271C750 120 962 115 840 309L881 335C954 146 1106 280 953 399Q1109 619 947 797L981 852L1112 901Q1199 864 1184 903L1145 913Q1208 945 1173 961L1142 946Q1164 985 1128 965L1115 934L988 878Q1033 976 1045 1078L1066 1071C1047 981 1156 1001 1125 1079Q1146 1088 1159 1056Q1198 1048 1167 1091Q1151 1119 1094 1093L1048 1100L1060 1199L907 1202L908 1315Q937 1325 909 1343L777 1345Q727 1303 800 1301L881 1310L881 1202L642 1202L644 1315Q666 1328 644 1346L507 1346Q458 1304 542 1303L613 1310L614 1203L415 1197Q433 1016 483 878L365 931Q353 988 333 965L335 945Q263 984 315 924L330 915Q265 904 305 885Q336 888 357 903L494 847L545 781Q434 688 525 525C225 376 355 197 503 213Q650 226 760 271Z'],
    wave:['68 84 959 1265',1088,1536,
      'M348 374Q353 343 532 118Q559 91 555 138L561 292L600 304Q744 96 773 102Q787 100 789 315L786 357L800 474C930 459 892 504 869 586Q857 699 811 724L877 751L901 689C840 657 869 632 893 642C877 605 919 595 930 630Q949 598 961 624Q990 616 980 654C1020 644 1032 707 969 703Q935 882 799 829L799 963Q788 1017 743 1031L743 1245C825 1285 794 1352 633 1322L622 1313L623 1050H551L552 1245C637 1297 573 1352 438 1322L435 1061L386 1079Q252 1197 148 1143Q85 1136 103 1095Q56 1044 137 1038Q147 1005 245 1012Q278 1007 357 956L339 432Q334 403 348 374Z'],
    hop:['116 0 1090 1436',1287,1536,
      'M309 389Q309 319 432 53Q450 29 459 59L501 200Q557 180 570 227L666 0H712L762 167Q794 191 774 223L822 338L902 312Q967 294 938 421L947 537L1021 474C982 421 1040 414 1057 436C1069 367 1125 416 1101 444C1144 415 1161 469 1136 484Q1185 541 1111 533L926 694Q1009 976 962 991L1089 1134C1236 1107 1224 1240 1075 1300L836 1052L708 1082L638 1405C607 1465 401 1388 491 1305L528 1292L572 1093L543 1090Q288 1264 219 1183Q125 1193 164 1126Q163 1081 217 1072Q228 1026 352 1026L478 991L425 791L216 718Q108 739 150 683Q95 624 166 627Q139 565 200 598Q235 549 250 624L390 668L311 431Z']
  };
  let serial=0;
  function sprite(name){
    if(window.ABCHouse?.bts()&&BTSHouse.index(name)>=0)return BTSHouse.avatar(name);
    if(poses[name]){
      const [view,w,h,path]=poses[name],id='abc-cut-'+(++serial);
      return `<svg aria-hidden="true" class="ah-guest" viewBox="${view}"><defs><clipPath id="${id}"><path d="${path}"/></clipPath></defs><image width="${w}" height="${h}" clip-path="url(#${id})" href="art/abc-${name}.webp"/></svg>`;
    }
    const index=['mena','poopsie','music','garden'].indexOf(name);
    if(index>=0)return sheet('friends',index,2);
    return ABCDressing.portrait(name);
  }
  function sheet(file,n,cols,rows=2){
    const x=n%cols*100,y=Math.floor(n/cols)*100,id='abc-cell-'+(++serial);
    const [l,t,w,h]=file==='words'?[
      [0,0,100,100],[6,0,94,100],[0,0,100,100],[0,0,100,100],
      [0,0,100,100],[3,0,97,100],[0,0,98,100],[0,1,100,99],
      [0,1,100,99],[3,2,95,98],[0,3,100,97],[1,3,99,97]
    ][n]:[0,0,100,100];
    return `<svg aria-hidden="true" class="ah-guest" viewBox="${x} ${y} 100 100"><defs><clipPath id="${id}"><rect x="${x+l}" y="${y+t}" width="${w}" height="${h}"/></clipPath></defs><image clip-path="url(#${id})" href="art/abc-${file}.webp" width="${cols*100}" height="${rows*100}" preserveAspectRatio="none"/></svg>`;
  }
  const rooms={
    picnic:['Picnic',5,'everly',"Help Everly and Poopsie pack a picnic."],
    music:['Bird Band',null,'wave','Tap the birds to make up your own song.'],
    cats:['Cutie Sort',null,'poopsie','Find the cats that match.'],
    trace:['ABC',0,'pig','Follow the gray lines with your finger. Tap a word to hear it.'],
    count:['Count',1,'mena','Give the rabbit a carrot. Count each one as you go.'],
    build:['Build',4,'hop','Pick a block. Then tap where it fits in the picture.'],
    twins:['Twins',3,'poopsie','Peek behind two doors. Can you find a pair?'],
    garden:['Grow',null,'susie','Tap the flowers to water them. If you see a cloud, tap it to water both.'],
    find:['Listen',2,'wave','Listen for the word. Can you find its picture?'],
    puppies:['Puppies',null,'wave','Listen to the question. Tap a picture to hear more about it.'],
    dress:['Dress Luna',null,'pig','Tap the clothes to try them on!']
  };
  // One collection of home games, ordered after sorting by the action.
  // Keep the opening cards predictable, even on an upgrade from Ideas.
  const houseThree=[
    "Can you find something pink in your room?",
    "Can you give your elephant a big hug?",
    "Can you wiggle your nose like a bunny?",
    "Find something soft enough to cuddle.",
    "Where are your shoes?",
    "Can you make a piggy noise?",
    "Show me your favourite toy.",
    "Can you find something round?",
    "Make a funny face. Can someone copy you?",
    "Point to something blue.",
    "Touch your nose. Now touch two knees!",
    "Can you find a sock?",
    "Give a soft toy a little blanket.",
    "Show me how a kitten stretches.",
    "Can you spot a wheel?",
    "Find something yellow.",
    "Can you hum like a sleepy bee?",
    "Show me where you sleep.",
    "Make your pillow go squish!",
    "Where is your shadow? Can you jump over it?",
    "Point to the biggest thing you can see.",
    "Pretend your hand is a puppy. Where will it nap?",
    "Can you find a pocket?",
    "Hop twice. Now hop once more!",
    "Show me a book you like.",
    "Can you roar like a lion?",
    "Find something with stripes. What colours do you see?",
    "Pick a toy to sit beside you for a story.",
    "Can you wave with your toes?",
    "Point to something as green as a leaf.",
    "Can you put one toy away?",
    "Pick a sound. Can someone else make it too?",
    "Find something fluffy.",
    "Pretend your arm is an elephant’s trunk.",
    "Point to a door. Where is its handle?",
    "Make a drum out of a cushion.",
    "Find something red in your room.",
    "Show me how you brush your teeth.",
    "Where would a tiny ant hide at your picnic?",
    "Can you see a tree out the window?",
    "Can you flap your arms like a bird?",
    "Find something to wear on your head.",
    "Give your toy a silly name.",
    "What colour is your favourite shirt?",
    "Can you find a toy with a tail?",
    "Make your hands into a roof over a toy.",
    "Can you point to your belly button?",
    "Can you find something shiny?",
    "Can you yawn like a sleepy cat?",
    "Whisper goodnight to your favourite toy."
  ];
  const houseFour=[
    "Can you find two things that are pink?",
    "Make a little bed for your elephant.",
    "Find a sock that has lost its friend.",
    "Can you clap this name? Lu-na!",
    "Can you hide a toy behind a pillow?",
    "Can you make a sock talk?",
    "Find two things that match. Are they exactly the same?",
    "Can you waddle like a duck in slow motion?",
    "Can you find a picture of an animal in a book?",
    "Make your fingers walk like a spider.",
    "Count the legs on a chair. Point to each one!",
    "Make a silly hat for a toy.",
    "Find a toy smaller than your hand.",
    "Make a letter in the air with your finger.",
    "Can you build a block tower as tall as your shoe?",
    "Tap your fingers like raindrops on the floor.",
    "Find a circle in a picture book.",
    "Find two things that roll. Try a sock!",
    "Walk like a robot with squeaky knees!",
    "Put a different sock on each foot.",
    "Invite a toy to a picnic. What would it eat?",
    "Find two shoes that belong to the same person.",
    "Can you make a triangle with your fingers?",
    "Put a toy between your shoes.",
    "Tap a tune on your knees for a toy to dance to.",
    "Show me something softer than your shoe.",
    "Can you make a snake out of socks?",
    "How many cushions are on the sofa?",
    "Find a book with a big letter on the front.",
    "Can you fold a towel in half?",
    "Can you curl up like a seed and grow into a flower?",
    "Put three toys in a line.",
    "Can you spot a square? Point to its corners.",
    "Let me hear your quietest roar!",
    "Make a road out of books.",
    "Point to something round. Can you trace its edge in the air?",
    "Can you tiptoe as quietly as a mouse?",
    "Can you draw a smiley face in the air?",
    "Find something longer than your foot.",
    "Make a cave for a toy.",
    "Can you find two things with wheels?",
    "Can you roll up a sock like a little ball?",
    "Find a picture of someone you know.",
    "Give two toys a ride on a towel.",
    "Clap twice. Now give a little stomp!",
    "Find two toys the same colour.",
    "Can you make a tunnel with your legs?",
    "What is the quietest sound in this room?",
    "Can you draw a cat with your finger on a pillow?",
    "Can you sing a toy to sleep?"
  ];
  // The old pig movie is a shared encore after the real-world games.
  const movie='Can you find me a movie about a pig?';
  const concertStarters=[
    ['Can you make a round Hangul letter with your arms?', 'trace'],
    ['Make a toy microphone out of a sock. Sing your name!', 'music'],
    ['Find a purple thing in your room for the show.', 'cats'],
    ['Give your favorite toy a seat for the concert.', 'picnic']
  ];
  const concertMissions=[
    ['Make a round Hangul letter with your arms. Can you make a square one, too?', 'trace'],
    ['Sing your name to a toy. Can someone sing it back a little higher?', 'music'],
    ['Pick three toys for your band. Who will sing? Who will keep the beat?', 'count'],
    ['Make up two dance moves. Can someone do them in the same order?', 'twins']
  ];
  const fanIdeas=[
    ['Jung Kook is our bunny. Make two bunny ears. Say “two, two” like 兔兔!', 'count'],
    ['Find three Kims in one block. Look for 김 in Syllables.', 'trace'],
    ['Find something purple for V. Say “I purple you!”', 'cats'],
    ['Tap RM, Jin, SUGA, j-hope, Jimin, V and Jung Kook in order.', 'music'],
    ['Try to get two Mochis. Can you find both Jimins?', 'twins'],
    ['Make a stage big enough for all seven members.', 'build'],
    ['Can you grow two flowers for Jimin and V?', 'garden'],
    ['Listen for a cat. Who would you pick for the cat in BTS?', 'find'],
    ['Pack a snack for seven. Did you save some for the bunny?', 'picnic']
  ];
  const titles={trace:'Learn the Alphabet',garden:'How things grow',picnic:'Poopsie’s Picnic',find:'Listen',music:'Bird Band'};
  const symbol=(d)=>`<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="3.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const outIcon=symbol('M14 7 5 16l9 9M6 16h21');
  const shirt=symbol('M4 8l8-4c0 6 8 6 8 0l8 4-2 7-4-1v13H10V14l-4 1z');
  const paw=`<svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor">
    <ellipse cx="5" cy="13" rx="3.4" ry="4.7" transform="rotate(-24 5 13)"/>
    <ellipse cx="12" cy="7" rx="3.5" ry="5"/><ellipse cx="21" cy="7" rx="3.5" ry="5"/>
    <ellipse cx="28" cy="13" rx="3.4" ry="4.7" transform="rotate(24 28 13)"/>
    <path d="M8 20q8-13 16 0c7 10-1 11-8 8-7 3-15 2-8-8"/></svg>`;
  function sudokuIcon(){
    const tile=document.createElement('canvas');
    tile.width=tile.height=300;tile.setAttribute('aria-hidden','true');
    const c=tile.getContext('2d');
    c.fillStyle='#fffdf4';c.strokeStyle='#7754a4';c.lineWidth=8;
    c.beginPath();c.roundRect(6,6,288,288,28);c.fill();c.stroke();
    c.lineWidth=4;c.strokeStyle='#ceb9e2';
    for(const n of [102,198]){
      c.beginPath();c.moveTo(n,10);c.lineTo(n,290);c.moveTo(10,n);c.lineTo(290,n);c.stroke();
    }
    if(ABCHouse.bts()){
      const lineup=ABCCatArt.lineup(ABCCatSudoku.names);
      BTSHouse.photos().then(frames=>{
        for(let i=0;i<9;i++){
          const group=lineup[i].members,duo=group.length>1;
          group.forEach((member,n)=>c.drawImage(frames[member],
            96*(i%3)+(duo?8+33*n:13),96*Math.floor(i/3)+(duo?10+20*n:13),duo?64:82,duo?64:82));
        }
        tile.dataset.lineup='ot7';
      },()=>{});
      return tile;
    }
    [0,null,1,2,3,null,null,4,5].forEach((coat,i)=>{
      if(coat!==null)c.drawImage(ABCCatArt.sprite(false,coat),0,0,160,140,13+i%3*96,18+Math.floor(i/3)*96,82,72);
    });
    return tile;
  }
  function icon(key){
    const index=rooms[key][1];
    if(window.ABCHouse?.bts()&&key!=='count'){
      if(key==='trace')return BTSHouse.tile();
      return BTSHouse.avatar(BTSHouse.rooms[key][1]);
    }
    if(key==='count')return ABCPlay.numberFriend(7);
    if(key==='puppies')return sprite('wave');
    return index===null?sprite(key==='cats'?'poopsie':key):sheet('icons',index,3);
  }
  // Presence is local to the open picker. The book remembers only a turn
  // number, never who was in the house.
  const family={
    luna:['Luna',[
      'Luna, show us your biggest smile!',
      'Luna, can you do your elephant walk?',
      'Luna, what’s your favourite animal?',
      'Luna, can you teach us a dance?',
      'Luna, show us your favourite book.',
      'Luna, can you make us laugh?',
      'Luna, what name would you give a baby elephant?',
      'Luna, show us how a bunny hops.',
      'Luna, can you sing your name?',
      'Luna, tell us about your favourite toy.'
    ]],
    mei:['Mommy',[
      'Mommy, can you count to ten? Odd numbers in Chinese, even numbers in English!',
      'Can you make a funny face with Mommy?',
      'Mommy, can you write my name in Chinese with your eyes closed?',
      'Ask Mommy for a butterfly kiss.',
      'Bring Mommy a book you love.',
      'Mommy, can you make two socks argue in Chinese?',
      'Can you copy Mommy’s smile?',
      'Write “moon” in Chinese with Mommy.',
      'Mommy, can you sing in Chinese and switch to English when I clap?',
      'Pretend to be a sleepy kitten with Mommy.'
    ]],
    ramya:['Ramya',[
      'Ramya, can you count down from ten and quack instead of saying five?',
      'Give Ramya a big wave!',
      'Can you make Ramya giggle?',
      'Ask Ramya to wiggle her ears.',
      'Show Ramya your best dance move.',
      'Ask Ramya what sound a duck makes.',
      'Bring Ramya something soft.',
      'Ask Ramya to clap with you.',
      'Can you copy Ramya’s silliest face?',
      'Ask Ramya about a game she played as a little girl.'
    ]],
    jason:['Daddy',[
      'Give Daddy a high five!',
      'Ask Daddy to make an elephant sound.',
      'Show Daddy something pink.',
      'Draw a funny face for Daddy.',
      'Can you make Daddy laugh?',
      'Ask Daddy to sing a silly song.',
      'Draw your pink elephant and show Daddy.',
      'Can you copy Daddy’s dance?',
      'Give Daddy a tiny toy.',
      'Tell Daddy a story about your elephant.'
    ]],
    solomon:['Solomon',[
      'Can you meow like Solomon?',
      'Where does Solomon like to nap?',
      'Can you spot Solomon’s whiskers?',
      'Stretch like Solomon waking up.',
      'What colour is Solomon’s tail?',
      'Can you walk as quietly as Solomon?',
      'Give Solomon a slow blink.',
      'Can you purr like Solomon?',
      'Where would Solomon hide in this room?',
      'Whisper goodnight to Solomon.'
    ]]
  };
  function portrait(id,small=false){
    if(id==='luna')return small?ABCDressing.lunaHead():ABCDressing.portrait('luna');
    return small?ABCFamilyArt.portrait(id,'wave',true):ABCFamilyArt.standing(id);
  }
  function familyIcon(){
    return ['jason','ramya','mei','luna'].map(id=>portrait(id,true)).join('');
  }
  function familyCards(ids){
    // Rotate through everyone checked before giving anyone a second turn.
    const cards=[];
    for(let turn=0;turn<Math.max(...ids.map(id=>family[id][1].length));turn++){
      for(const id of ids){
        const line=family[id][1][turn];
        if(line)cards.push([id,line]);
      }
    }
    return cards;
  }
  function realWorld(stage,key,book,tools,visitIdeas){
    const isHouse=key==='house',selected=new Set();
    const arrow=symbol('M11 7 20 16l-9 9M3 16h17');
    const tick=symbol('M5 17l7 7L27 8');
    const speaker='<i class="abc-speaker" aria-hidden="true"></i>';
    const all=Object.keys(family);
    function choose(){
      stage.back=null;
      stage.innerHTML=`<section class="ah-who">
        <button type="button" class="ah-question">${speaker} Who’s home?</button>
        <div class="ah-people" role="group" aria-label="Who’s home?">${all.map(id=>
          `<button type="button" data-person="${id}" aria-pressed="${selected.has(id)}">
            <span>${portrait(id)}</span><b>${family[id][0]}</b><i>${tick}</i>
          </button>`).join('')}</div>
        <div class="ah-play-actions">
          <button type="button" data-home="skip" aria-label="Skip, everyone is home">Skip</button>
          <button type="button" data-home="play">Play ${arrow}</button>
        </div>
      </section>`;
      const question=stage.querySelector('.ah-question');
      question.onclick=()=>tools.speak('Who’s home? Tap their pictures. Then tap Play.');
      const play=stage.querySelector('[data-home=play]');
      play.disabled=!selected.size;
      for(const tile of stage.querySelectorAll('[data-person]'))tile.onclick=()=>{
        const id=tile.dataset.person;
        if(selected.has(id))selected.delete(id);
        else selected.add(id);
        tile.setAttribute('aria-pressed',String(selected.has(id)));
        play.disabled=!selected.size;
        tools.familyLine(id,selected.has(id)?family[id][0]+' is home.':family[id][0]+' is away.');
      };
      play.onclick=()=>show(familyCards(all.filter(id=>selected.has(id))));
      stage.querySelector('[data-home=skip]').onclick=()=>{
        all.forEach(id=>selected.add(id));
        show(familyCards(all));
      };
      question.onclick();
    }
    function show(cards){
      if(!isHouse)stage.back=()=>{choose();return true;};
      stage.innerHTML=`<section class="ah-outing">
        <button type="button" class="ah-say" aria-label="Hear this idea again">
          <span class="ah-bubble" role="status"></span>
          <span class="ah-friend" aria-hidden="true"></span>
        </button>
        <div class="ah-play-actions">
          <button type="button" aria-label="Previous idea">${outIcon}</button>
          <button type="button" aria-label="Again">${speaker} Again</button>
          <button type="button" aria-label="Next idea">Next ${arrow}</button>
        </div>
      </section>`;
      const say=stage.querySelector('.ah-say'),bubble=say.firstElementChild,friend=say.lastElementChild;
      const [previous,again,next]=stage.querySelector('.ah-play-actions').children;
      let index=visitIdeas?0:(book.rounds[key]||0)%cards.length;
      function deal(){
        const [id,line]=cards[index];
        bubble.textContent=line;
        friend.innerHTML=isHouse?sprite('pig'):portrait(id);
        friend.dataset.who=id;
        // The old pig-3 pack holds the original recordings, including
        // the ones now in the upper half. Unrecorded lines use local speech.
        say.onclick=again.onclick=()=>{
          if(visitIdeas)tools.speak(line,true);
          else if(!isHouse)tools.familyLine(id,line);
          else tools.say([line===movie?'directions':'pig-3',line]);
        };
        if(!visitIdeas){
          book.rounds[key]=(index+1)%cards.length;
          tools.save();
        }
        say.onclick();
      }
      previous.onclick=()=>{index=(index+cards.length-1)%cards.length;deal();};
      next.onclick=()=>{index=(index+1)%cards.length;deal();};
      deal();
    }
    if(visitIdeas)show(visitIdeas.map(line=>['pig',line]));
    else if(isHouse)show([...(ABCHouse.age()===4?houseFour:houseThree),movie].map(line=>['pig',line]));
    else choose();
  }
  function attach(d,tools){
    const $=id=>d.querySelector('#abc-'+id);
    const yard=$('yard'),newGame=$('studio'),guide=$('host'),caption=$('caption');
    const toolbar=d.querySelector('.abc-top'),together=$('together');
    const board=document.createElement('nav');
    board.id='abc-choices';board.setAttribute('aria-label','Choose a game');
    // Older offline launchers may still have only a single game shelf.
    const paged=!!window.ABCCatSudoku;
    const shelf=document.createElement('div');
    shelf.className='ah-shelf';
    if(paged)shelf.innerHTML=`<div class="ah-pages" role="group" aria-label="Game pages">
      <button type="button" data-abc-page="1" aria-controls="abc-choices">Page 1</button>
      <button type="button" data-abc-page="2" aria-controls="abc-choices">${paw} Page 2</button>
    </div>`;
    const pages=shelf.firstElementChild;
    shelf.append(board);
    const porch=document.createElement('section');
    porch.className='ah-front';
    porch.innerHTML=`<div class="ah-sign" aria-label="ABC House" role="img"><span>A</span><span>B</span><span>C</span> <strong>House</strong></div>
      <div class="ah-cast">
        <button data-visit="puppies" aria-label="Puppy Pictures"><span>${sprite('wave')}</span><b>Puppies</b></button>
        <button data-visit="dress" aria-label="Dress up"><span></span><b>${shirt} Dress up</b></button>
        <button data-host="pig" aria-label="Piggy’s play ideas"><span>${sprite('pig')}</span><b>Ideas</b></button>
      </div>`;
    const cast=porch.querySelector('.ah-cast');
    const kittens=document.createElement('div');
    kittens.className='ah-kittens';kittens.setAttribute('aria-hidden','true');
    if(paged)porch.append(kittens);
    yard.append(porch,shelf);
    const doll=cast.querySelector('[data-visit=dress] span');
    // Stable reading and keyboard order, with ABC as the first activity.
    const games=['trace','music','picnic','count','build','twins','garden','find'];
    const puzzles=['cats','sudoku'];
    if(paged)games.push(...puzzles);
    else games.splice(2,0,'cats');
    for(const key of games){
      const label=key==='count'?'Numbers':key==='sudoku'?'Cat Sudoku':rooms[key][0];
      const b=document.createElement('button');
      b.dataset.visit=key;b.type='button';b.setAttribute('aria-label',titles[key]||label);
      const art=key==='sudoku'?'':icon(key);
      b.innerHTML=`<span>${art}</span><b>${label}</b>`;
      board.append(b);
    }
    let book,cleanup,where,host,timer,focus,restoreHost,houseIdeas;
    const puppies=cast.querySelector('[data-visit=puppies]'),dress=doll.parentElement;
    const pig=cast.querySelector('[data-host=pig]');
    const group=document.createElement('button');
    group.type='button';group.dataset.visit='family';
    group.innerHTML='<span></span><b>Family</b>';
    group.onclick=()=>visit('family');
    const title=document.createElement('strong');
    title.className='ah-title';title.hidden=true;guide.before(title);
    let deck;
    // History is local to this visit. Store navigation only, never snapshots
    // of the player's balance, saved progress or actions like taking a turn.
    const trail=[];
    let returning=false;
    function remember(restore){
      if(returning||ABCHouse.bts())return;
      if(trail.length===64)trail.shift();
      trail.push(restore);
    }
    const replay=document.createElement('div');
    replay.className='ah-idea-tools';
    replay.innerHTML=`<button type="button" aria-label="Previous idea">${outIcon}</button>
      <button type="button" aria-label="Hear this idea again"><i class="abc-speaker"></i> Again</button>
      <button type="button" aria-label="Next idea">${symbol('M11 7 20 16l-9 9M3 16h17')}</button>
      <button type="button" aria-label="Close idea">×</button>`;
    function refresh(){
      doll.innerHTML=ABCHouse.bts()?BTSHouse.avatar(ABCDressing.member()):ABCDressing.portrait('luna');
      if(!ABCHouse.bts())group.firstChild.innerHTML=familyIcon();
    }
    // The two apps share a single dialog. Restore both rows of buttons
    // on edition changes, including the row inside a running lesson.
    const labels=new WeakMap();
    function reskin(band){
      for(const b of [...board.children,...$('rooms').children,...cast.querySelectorAll('[data-visit]')]){
        const id=b.dataset.visit||b.dataset.room;
        if(id==='sudoku'||!rooms[id])continue;
        if(!labels.has(b))labels.set(b,[b.querySelector('b').innerHTML,b.getAttribute('aria-label')]);
        const [label,aria]=labels.get(b);
        const title=band?BTSHouse.rooms[id][0]:null;
        b.querySelector('b').innerHTML=title||label;
        b.setAttribute('aria-label',band?(id==='trace'?'Learn Hangul and the alphabet':title):aria);
        if(id!=='dress')b.querySelector('span').innerHTML=
          !band&&b.dataset.room==='count'?ABCPlay.art('carrot').outerHTML:icon(id);
      }
      kittens.replaceChildren();
      board.querySelector('[data-visit=sudoku] span')?.replaceChildren();
    }
    function clearTip(){
      clearTimeout(timer);caption.hidden=true;replay.remove();
      board.querySelector('.ah-idea')?.classList.remove('ah-idea');
    }
    function showShelf(page){
      const cats=page==='2';
      yard.classList.toggle('ah-home',!cats&&!ABCHouse.bts());
      board.scrollTop=0;
      if(paged)for(const b of pages.children)b.setAttribute('aria-pressed',String(b.dataset.abcPage===page));
      for(const b of board.children){
        const key=b.dataset.visit;
        // Keep the same Angry BTS tile and save on either shelf.
        if(ABCHouse.bts())b.hidden=key!=='angry'&&(key==='sudoku')!==cats;
        else b.hidden=(paged&&(puzzles.includes(key)||key==='fling'))!==cats;
      }
      board.classList.toggle('ah-puzzles',cats);
      cast.hidden=cats||!ABCHouse.bts();kittens.hidden=!cats;
      if(cats&&!kittens.childElementCount){
        // Reuse Cutie Sort's art without moving its cached canvases into the yard.
        if(ABCHouse.bts())kittens.append(...BTSHouse.names.slice(0,7).map((_,i)=>BTSHouse.face(i,128)));
        else for(const coat of [0,5,1,2,3,4]){
          const picture=ABCCatArt.sprite(false,coat);
          const cat=picture.cloneNode();
          cat.getContext('2d').drawImage(picture,0,0);
          kittens.append(cat);
        }
        board.querySelector('[data-visit=sudoku] span').append(sudokuIcon());
      }
    }
    if(paged)for(const b of pages.children)b.onclick=()=>{
      clearTip();tools.stop();showShelf(b.dataset.abcPage);
    };
    function tip(line,target){
      clearTip();
      if(ABCHouse.bts())tools.speak(line);
      else tools.say(['directions',line]);
      caption.textContent=line;caption.hidden=false;
      if(target)board.querySelector('[data-visit='+target+']')?.classList.add('ah-idea');
      timer=setTimeout(clearTip,7600);
    }
    function bounce(b){
      if(!ABCHouse.bts()&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
        b.animate([{transform:'translateY(0)'},{transform:'translateY(-10%) rotate(-5deg)',offset:.38},{transform:'translateY(0)'}],{duration:380,easing:'ease-out'});
    }
    function playIdea(offset){
      clearTip();
      const next=Number.isSafeInteger(book.idea)&&book.idea>=0?book.idea:0;
      const index=(next+deck.length+offset)%deck.length;
      const [line,target]=deck[index];
      tools.speak(line);
      caption.replaceChildren(line,replay);
      caption.hidden=false;
      if(target)board.querySelector('[data-visit='+target+']')?.classList.add('ah-idea');
      if(offset!==-1){book.idea=(index+1)%deck.length;tools.save();}
    }
    const [previous,again,next,close]=replay.children;
    previous.onclick=()=>playIdea(-2);
    again.onclick=()=>playIdea(-1);
    next.onclick=()=>{bounce(pig);playIdea(0);};
    pig.onclick=()=>ABCHouse.bts()?next.onclick():visit('house');
    close.onclick=()=>{clearTip();tools.stop();pig.focus({preventScroll:true});};
    function leave(){
      ABCFamily.leave();clearTip();clearTimeout(restoreHost);tools.stop();
      cleanup?.();cleanup=null;
      newGame.back=null;newGame.replaceChildren();
    }
    function setPage(key){
      leave();where=key;
      const front=key==='yard',classic=['trace','count','find','twins','build','puppies'].includes(key);
      d.dataset.page=front?'yard':classic?'classic':'studio';
      d.dataset.activity=key;
      $('exit').innerHTML=outIcon+(front?'<b>Back</b>':'');
      $('exit').setAttribute('aria-label',front&&!window.ABCStandalone?'Back to Ancestral':
        !front&&ABCHouse.bts()?'Back to BTS House':'Back');
      yard.hidden=!front;
      newGame.hidden=front||classic;
      const outside=key==='house'||key==='family';
      title.hidden=!outside;
      if(front){
        trail.length=0;
        if(ABCHouse.bts())cast.insertBefore(together,pig);
        else{
          board.append(together);
          together.hidden=board.classList.contains('ah-puzzles');
        }
        together.innerHTML='<span>'+sprite('everly')+'</span><b>Together</b>';
        together.setAttribute('aria-label',ABCHouse.bts()?'Play together with the band or family':'Play together with Everly, Mena or family');
        refresh();
        if(focus?.isConnected)focus.focus({preventScroll:true});
        return;
      }
      if(outside){
        title.textContent=key==='house'?'House':'Family';
        realWorld(newGame,key,book,tools,key==='house'&&houseIdeas);
        return;
      }
      if(key==='angry')return;
      together.hidden=false;
      toolbar.insertBefore(together,toolbar.lastElementChild);
      together.innerHTML='<span>'+sprite('everly')+'</span><b>Play together</b>';
      const band=ABCHouse.bts()?BTSHouse.rooms[key]:null;
      host=band?band[1]:rooms[key][2];
      const label=band?band[0]:rooms[key][0];
      guide.innerHTML='<span>'+sprite(host)+'</span><b>'+label+'</b><i class="abc-speaker"></i>';
      guide.setAttribute('aria-label','Hear how to play '+label);
      guide.onclick=()=>{bounce(guide.firstChild);tip(band?band[2]:rooms[key][3]);};
      ABCFamily.enter(key);
    }
    function home(){setPage('yard');}
    function cheer(){
      if(where==='yard')return;
      ABCFamily.cheer();
      clearTimeout(restoreHost);
      guide.firstChild.innerHTML=sprite('hop');bounce(guide.firstChild);
      restoreHost=setTimeout(()=>{guide.firstChild.innerHTML=sprite(host);},2200);
    }
    function visit(key){
      focus=yard.querySelector('[data-visit="'+key+'"]');
      if((key==='angry'&&ABCHouse.bts())||(key==='fling'&&!ABCHouse.bts())){
        setPage('angry');
        const stage=AngryBTS.mount(newGame,book,tools.save,key==='fling'?FamilyFling:undefined);
        cleanup=stage.destroy;
        newGame.back=stage.back;
        return;
      }
      if(key==='house'||key==='family'){setPage(key);return;}
      if(key==='count'){clearTip();tools.numbers();return;}
      if(key==='sudoku'){clearTip();tools.sudoku();return;}
      if(['dress','picnic','music','garden'].includes(key)){
        setPage(key);
        const game={dress:window.ABCDressing,picnic:window.ABCPicnic,music:window.ABCMusic,garden:window.ABCGarden}[key];
        cleanup=game.mount(newGame,{...tools,home,remember,book,friend:sprite,refresh,pass:ABCFamily.pass,reward(){
          book.tickets+=3;tools.save();cheer();
        }});
      }else{
        clearTip();
        $('rooms').querySelector('[data-room="'+key+'"]').click();
      }
    }
    for(const b of yard.querySelectorAll('[data-visit]'))b.onclick=()=>visit(b.dataset.visit);
    return {greet(){bounce(together.firstChild);},start(saved,ideas){
      houseIdeas=ideas;
      const four=window.ABCHouse.age()===4;
      const band=ABCHouse.bts(),sign=porch.querySelector('.ah-sign');
      board.querySelector('[data-visit=angry], [data-visit=fling]')?.remove();
      // Reuse the buttons so the two editions share handlers and focus.
      // Moving them also keeps keyboard and screen reader order in sync.
      const count=board.querySelector('[data-visit=count]');
      const abc=board.querySelector('[data-visit=trace]');
      for(const b of [puppies,dress,together,pig])b.hidden=false;
      if(band){
        group.remove();
        delete pig.dataset.visit;
        cast.append(puppies,dress,together,pig);
        board.querySelector('[data-visit=build]').before(count);
      }else{
        pig.dataset.visit='house';
        abc.after(pig,count,group,puppies,dress);
      }
      reskin(band);
      if(!band&&paged&&window.AngryBTS&&window.FamilyFling){
        const tile=document.createElement('button');
        tile.dataset.visit='fling';tile.type='button';
        FamilyFling.tile(tile);
        tile.onclick=()=>visit('fling');
        board.append(tile);
      }
      if(band&&window.AngryBTS){
        const tile=document.createElement('button');
        tile.dataset.visit='angry';tile.type='button';tile.setAttribute('aria-label','Angry BTS');
        AngryBTS.tile(tile,paged);
        tile.onclick=()=>visit('angry');
        board.prepend(tile);
      }
      sign.setAttribute('aria-label',band?'BTS House':'ABC House');
      sign.querySelectorAll('span').forEach((b,i)=>b.textContent=(band?'BTS':'ABC')[i]);
      pig.setAttribute('aria-label',band?'Concert play ideas':'House');
      pig.lastElementChild.textContent=band?'Ideas':'House';
      pig.firstChild.innerHTML=sprite('pig');
      if(!band)pig.firstChild.firstChild.setAttribute('viewBox','270 133 890 760');
      deck=band?fanIdeas.concat(four?concertMissions:concertStarters):null;
      book=saved;ABCDressing.use(book);focus=null;
      if(paged){
        pages.firstElementChild.textContent=band?'Kids':'Page 1';
        pages.lastElementChild.innerHTML=paw+(band?' Adults':' Page 2');
      }
      showShelf('1');
      home();
    },classic:setPage,home,cheer,remember,leave(){trail.length=0;leave();},back(){
      if(replay.isConnected){close.onclick();return true;}
      if(where==='yard')return false;
      if(newGame.back?.())return true;
      if(trail.length){
        clearTip();tools.stop();
        returning=true;
        try{trail.pop()();}finally{returning=false;}
        return true;
      }
      home();return true;
    }};
  }
  return {attach,sprite,icon,sheet};
})();
