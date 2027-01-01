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
  // ABC recordings use the alternate captions in the third field.
  const movie=['Can you find me a movie about a pig?'];
  const ideas=[
    ['Can you find something pink in your room?', 'cats'],
    ['Touch your nose. Now touch two knees!', 'count'],
    ['Make a letter in the air with your finger.', 'trace'],
    ['Find two things that match. Are they exactly the same?', 'twins'],
    ['Invite a toy to a picnic. What would it eat?', 'picnic'],
    ['Hop twice. Now hop once more!', 'music'],
    ['Can you clap this name? Lu-na!', 'music'],
    ['Where is your shadow? Can you jump over it?', 'garden'],
    ['Pick a sound. Can someone else make it too?', 'find'],
    ['Find two things that roll. Try a sock!', 'build']
  ];
  // Mix in hunts right away, keeping the original ten in the rotation.
  const hunts=[
    ['Point to something round. Can you trace its edge in the air?', 'trace'],
    ['Find a sock that has lost its friend.', 'twins'],
    ['Show me something softer than your shoe.', 'dress'],
    ['Make a tiny bed for a toy with a washcloth.', 'build', 'Make a tiny bed for a toy with a flannel.'],
    ['Can you find a picture of an animal in a book?', 'find'],
    ['Pretend your hand is a puppy. Where will it nap?', 'puppies'],
    ['Count the legs on a chair. Point to each one!', 'count'],
    ['Tap a tune on your knees for a toy to dance to.', 'music'],
    ['Find something with stripes. What colors do you see?', 'cats', 'Find something with stripes. What colours do you see?'],
    ['Where would a tiny ant hide at your picnic?', 'picnic'],
    ['Can you curl up like a seed and grow into a flower?', 'garden'],
    ['Find a book with a big letter on the front.', 'trace'],
    ['Point to a door. Where is its handle?', 'build'],
    ['Make your hands into a roof over a toy.', 'build'],
    ['What is the quietest sound in this room?', 'find'],
    ['Make a funny face. Can someone copy you?', 'twins'],
    ['Find a toy smaller than your hand.', 'count'],
    ['Give a stuffed animal a little blanket.', 'puppies', 'Give a soft toy a little blanket.'],
    ['Can you hum like a sleepy bee?', 'music'],
    ['Find two shoes that belong to the same person.', 'twins'],
    ['What color is your favorite shirt?', 'dress', 'What colour is your favourite shirt?'],
    ['Can you spot a square? Point to its corners.', 'trace'],
    ['Pick a toy to sit beside you for a story.', 'picnic'],
    ['Point to something as green as a leaf.', 'garden']
  ];
  const missions=[
    ['Find two socks that match. Now find one that is different. How can you tell?', 'twins'],
    ['Put a toy beside a pillow. Now hide it behind the pillow.', 'build'],
    ['Clap twice, then pat your knees once. Can you do the whole thing again?', 'music'],
    ['Find something soft and something round. Can you find one thing that is both?', 'find'],
    ['Show three fingers. Fold one down. How many are still up?', 'count'],
    ['Choose a toy. Give two clues and let someone guess which toy you picked.', 'puppies'],
    ['Point to a rectangle. Which sides are longer? Trace them in the air.', 'trace'],
    ['Make a picnic for two toys. Give each one a napkin. How many did you use?', 'picnic'],
    ['Find three books. Put the smallest one on top and the biggest on the bottom.', 'build'],
    ['Pretend to plant a seed. Show how it grows after one drop, then three drops!', 'garden'],
    ['Make a silly outfit for a toy. Change one thing. Can someone spot the change?', 'dress'],
    ['Make a quiet sound, then a loud one. Can you do them in reverse?', 'music'],
    ['Find two things the same color but different shapes. Name both shapes.', 'cats', 'Find two things the same colour but different shapes. Name both shapes.'],
    ['Pick a book. Find the same letter on two different pages.', 'trace'],
    ['Find a toy with legs. Does it have more legs than you? Count to check.', 'puppies'],
    ['Line up three toys. Which one is in the middle? Switch it with the first one.', 'count'],
    ['Make two pairs of socks. Mix them up and match them again.', 'twins'],
    ['Ask a grown-up to tap a rhythm. Copy it. Now you lead!', 'music'],
    ['Make a square with four crayons. How many would you need for a triangle?', 'build'],
    ['Find something blue. Give a clue without saying blue. Can someone guess?', 'find'],
    ['Put two toys on a towel. Invite one more. How many came to the picnic?', 'picnic'],
    ['Stretch up like a tree. Now bend like a tree in a breeze. Which was taller?', 'garden'],
    ['Find two shirts. Which has longer sleeves? Put the sleeves side by side.', 'dress'],
    ['Put a toy between two shoes. Can you move the shoes so the toy is outside?', 'build'],
    ['Pick two toys. Say their names slowly. Do they start with the same sound?', 'trace'],
    ['Count the pillows on the couch. Show that number on your fingers.', 'count', 'Count the pillows on the sofa. Show that number on your fingers.'],
    ['Make a puppy sound. Now make it softer each time until the puppy is asleep.', 'puppies'],
    ['Find something with a pattern. What part repeats? What would come next?', 'cats'],
    ['Listen for two sounds. Which one seems farther away?', 'find', 'Listen for two sounds. Which one seems further away?'],
    ['Find a sock and a towel. Which would make a better blanket for a big toy? Why?', 'picnic'],
    ['Tap your head, then your toes. Can someone copy you backwards?', 'twins'],
    ['Point to something taller than you. Now find something shorter than your knee.', 'garden']
  ];
  const starters=ideas.flatMap((pair,i)=>[pair,hunts[i]]).concat(hunts.slice(ideas.length));
  // An off-screen activity has no matching game tile.
  starters.splice(3,0,movie);
  missions.splice(3,0,movie);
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
    let book,cleanup,where,host,timer,focus,restoreHost;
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
      for(const b of pages.children)b.setAttribute('aria-pressed',String(b.dataset.abcPage===page));
      for(const b of board.children){
        const key=b.dataset.visit;
        // Keep the same Angry BTS tile and save on either shelf.
        if(ABCHouse.bts())b.hidden=key!=='angry'&&(key==='sudoku')!==cats;
        else b.hidden=(puzzles.includes(key)||key==='fling')!==cats;
      }
      board.classList.toggle('ah-puzzles',cats);
      cast.hidden=cats;kittens.hidden=!cats;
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
    const pig=cast.querySelector('[data-host=pig]');
    function playIdea(offset){
      clearTip();
      const next=Number.isSafeInteger(book.idea)&&book.idea>=0?book.idea:0;
      const index=(next+deck.length+offset)%deck.length;
      const pair=deck[index],[original,target,british=original]=pair;
      const band=ABCHouse.bts(),line=band?original:british;
      if(pair===movie)tools.say(['directions',line]);
      else if(!band)tools.say([deck===missions?'pig-4':'pig-3',line]);
      else if(ideas.includes(pair))tools.say(['directions',line]);
      else tools.speak(line);
      caption.replaceChildren(line,replay);
      caption.hidden=false;
      if(target)board.querySelector('[data-visit='+target+']')?.classList.add('ah-idea');
      if(offset!==-1){book.idea=(index+1)%deck.length;tools.save();}
    }
    const [previous,again,next,close]=replay.children;
    previous.onclick=()=>playIdea(-2);
    again.onclick=()=>playIdea(-1);
    pig.onclick=next.onclick=()=>{bounce(pig);playIdea(0);};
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
      if(front){
        trail.length=0;
        cast.insertBefore(together,cast.lastElementChild);
        together.innerHTML='<span>'+sprite('everly')+'</span><b>Together</b>';
        together.setAttribute('aria-label',ABCHouse.bts()?'Play together with the band or family':'Play together with Everly, Mena or family');
        refresh();
        if(focus?.isConnected)focus.focus({preventScroll:true});
        return;
      }
      if(key==='angry')return;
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
    return {greet(){bounce(together.firstChild);},start(saved){
      const four=window.ABCHouse.age()===4;
      const band=ABCHouse.bts(),sign=porch.querySelector('.ah-sign');
      board.querySelector('[data-visit=angry], [data-visit=fling]')?.remove();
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
      pig.setAttribute('aria-label',band?'Concert play ideas':'Piggy’s play ideas');
      pig.firstChild.innerHTML=sprite('pig');
      deck=band?fanIdeas.concat(four?concertMissions:concertStarters):four?missions:starters;
      book=saved;ABCDressing.use(book);focus=null;
      if(paged){
        pages.firstElementChild.textContent=band?'Kids':'Page 1';
        pages.lastElementChild.innerHTML=paw+(band?' Adults':' Page 2');
        showShelf('1');
      }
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
