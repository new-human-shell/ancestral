/* One little stamp book for both parks. Keep the pictures, greetings and
   activities on the device, with just the stamps in the player's save. */
'use strict';
window.FarmSanDiego=(()=>{
  const {show,canvas,animate,get,set}=FarmPage;
  const bay='san-diego-city',zoo='san-diego-zoo',park='safari-park',plaza='san-diego-friends';
  const places={[bay]:'San Diego · Waterfront',[zoo]:'San Diego Zoo',[park]:'San Diego Zoo Safari Park',[plaza]:'Zoo · Friends Plaza'};
  const trails={
    [zoo]:['puppy','bunny','kitty','piglet','elephant','panda'],
    [plaza]:['peppa','bluey','judy','george','bingo','nick'],
    [park]:['giraffe','elephant','rhino','fox','bunny','panda']
  };
  // The Safari Park naturalist and Luna disagree on the nomenclature.
  // Keep their invented names local to this trail, with the same stamp IDs.
  const safari={
    giraffe:{name:'Alticollis frondiphaga',alias:'giraffe',hello:'I get the leaves nobody else can reach. How high can you reach, Luna?'},
    elephant:{name:'Trombonasus pluvialis',alias:'Xiang (象)',hello:'Hi, Luna! I’m an elephant. Want a shower from my trunk?'},
    rhino:{name:'Cornufrons luticola',alias:'rhino',hello:'I take a bath to get the mud ON. Want to help?'},
    fox:{name:'Vulpella silentipes',alias:'fox',hello:'You can’t hear my feet, but you can see where they’ve been. Follow my tracks!'},
    bunny:{name:'Gluteolus lanatus',alias:'fluff butt',hello:'Hi, Luna! Can you wiggle your nose and hop like a bunny?'},
    panda:{name:'Anulicauda rubra',alias:'red panda',hello:'I sleep under a stripy blanket that grows out of my bottom. Can you find it?'}
  };
  // Display name, first meeting, tap action and the three beats of the game.
  const friends={
    bunny:['Fluffbutts','Hi, Luna! We’re the Fluffbutts! Can you hop like a bunny?','Hop!','One little hop!','Two little hops!','Three! A big bunny hop for Luna!'],
    puppy:['Puppies','Woof! We’re puppies. Can you throw our ball?','Throw the ball','Catch it!','Bring it back!','Good puppies! Tail wags for Luna!'],
    kitty:['Kitties','Meow! We’re kitties. Can you roll us the yarn?','Roll the yarn','One paw…','Two paws…','Pounce! Purr, purr, purr.'],
    piglet:['Piglet','Oink! I’m a piglet. Can you make little piggy prints?','Stomp!','A tiny print!','Another tiny print!','A trail of muddy toes!'],
    elephant:['Xiangs · 象','Hi, Luna! We’re the Xiangs! I’m a Xiang, an elephant. Let’s splash!','Spray water','Trunks up!','A little sprinkle…','WHOOSH! A shower for two Xiangs!'],
    panda:['Red panda','I’m a red panda. Can you find my stripy tail?','Swish the tail','Swish to the left!','Swish to the right!','Peekaboo! There it is!'],
    giraffe:['Giraffe','I’m a giraffe! Can you reach up high with me?','Reach for a leaf','Up…','Up on tiptoes…','Crunch! The highest leaf!'],
    rhino:['Rhino','I’m a rhino! Want to make a mud bath with me?','Splash in the mud','One muddy foot!','Two muddy feet!','Plop! A whole muddy rhino!'],
    fox:['Fox','I’m a fox! Follow my tracks to my den.','Find a paw print','A little paw!','Another paw!','You found me, Luna!'],
    peppa:['Peppa Pig','Hi, I’m Peppa Pig! Let’s jump in muddy puddles!','Jump with Peppa','Splish!','Splosh!','SPLASH! Muddy boots!'],
    george:['George Pig','Hi, I’m George Pig! Can you roar like my dinosaur?','Roar!','A tiny grrr…','A bigger GRRR…','Dinosaur! ROOOAR!'],
    bluey:['Bluey','Hi, I’m Bluey! Can we keep the balloon in the air?','Tap the balloon','Boop!','Up it goes!','Three taps! Your turn, Bingo!'],
    bingo:['Bingo','Hi, I’m Bingo! Let’s play with a butterfly.','Flutter!','On my paw…','On my nose…','Off you go, little butterfly!'],
    judy:['Judy Hopps','Hi, I’m Judy Hopps! Can you help me follow some paw prints?','Look for a clue','One little paw print…','Two! Who could it be?','It’s Nick! High five, detective!'],
    nick:['Nick Wilde','Hi, I’m Nick Wilde! Can you find my friend with the long ears?','Peek behind the leaves','Two ears…','A little pink nose…','It’s Judy! You spotted her!']
  };
  const keys=Object.keys(friends);
  function stamps(){
    const saved=get('zooStamps',[]);
    return keys.filter(k=>Array.isArray(saved)&&saved.includes(k));
  }
  function make(id,t){
    const city=id===bay,w=city?396:292,h=city?264:272,top=city?143:112;
    const targets=[],blocks=[];
    function door(to,label,sign,x,y,width,height,exit=false){
      const dir=city&&!exit?'up':'down';
      // Enter just below the taller plaques so the player doesn't cover a name.
      const arrival={x,y:y+(dir==='up'?24:id===park?-14:-29)};
      targets.push({kind:'portal',to,id:exit?'exit':to,label,sign,x,y,dir,arrival,
        hitbox:{x:x-width/2,y:y-height+(dir==='down'?10:0),w:width,h:height}});
    }
    function look(key,label,x,y,w,h){
      // The second line of the park plaque extends below the usual target.
      const hitbox={x:x-w/2,y:y-h,w,h:h+(id===park?5:0)};
      targets.push({kind:'look',sanDiego:id,id:key,label,verb:key==='book'?'Open':'Greet',x,y,hitbox});
    }
    if(city){
      door('crossroads','Airport & footpaths','AIRPORT',198,246,80,31,true);
      door('cherokee-lane','North to Cherokee Lane · Escondido','ESCONDIDO',72,147,96,66);
      door(zoo,places[zoo],'ZOO',198,147,96,80);
      door(park,places[park],'SAFARI PARK',324,147,96,66);
      look('book','Luna’s stamp book',264,205,56,53);
      blocks.push({key:'kiosk',x:245,y:184,w:38,h:12});
    }else{
      const back=id===park?'cherokee-lane':id===plaza?zoo:'crossroads';
      door(back,back===zoo?places[zoo]:back==='crossroads'?'Airport & footpaths':'Cherokee Lane · Escondido',
        back===zoo?'ZOO':back==='crossroads'?'AIRPORT':'CHEROKEE LN',146,244,64,29,true);
      const left=id===plaza?bay:plaza,right=id===park?zoo:park;
      door(left,places[left],left===plaza?'FRIENDS':'WATERFRONT',82,244,62,29);
      door(right,places[right],right===park?'SAFARI PARK':'ZOO',210,244,62,29);
      trails[id].forEach((key,i)=>{
        const x=54+i%3*92,y=i<3?115:198;
        look(key,id===park?safari[key].name:friends[key][0],x,y,80,69);
        if(i>=3)blocks.push({key,x:x-28,y:y-36,w:56,h:27});
      });
    }
    return {name:places[id],w,h,bounds:{x:9,y:top,w:w-18,h:h-top-10},targets,blocks,seats:[],spots:{},
      spawn:targets[0].arrival,paint:FarmSanDiegoArt.map(id,t,w,h,targets,stamps)};
  }
  function find(key,from){
    const to=trails[from]?.includes(key)?from:Object.keys(trails).find(id=>trails[id].includes(key));
    if(to===from)closeModal();else FarmGame.visitPlace(to);
    FarmGame.walkTo({kind:'look',id:key});
  }
  function book(from){
    const seen=stamps(),done=seen.length===keys.length;
    const tiles=keys.map(key=>{
      const name=friends[key][0],met=seen.includes(key);
      return '<button type="button" data-stamp="'+key+'" aria-label="Visit '+escAttr(name)+(met?', stamped':'')+'">'+
        '<canvas width="56" height="52" aria-hidden="true"></canvas><span>'+esc(name)+'</span>'+(met?'<b aria-hidden="true">★</b>':'')+'</button>';
    }).join('');
    const root=show('Luna’s stamps · '+seen.length+' / '+keys.length,
      '<p>'+(done?'You met everyone, Luna! Pick a friend to play again.':'Pick a picture to visit a friend. Collect a gold star for every hello!')+'</p><div class="zoo-book">'+tiles+'</div>',
      [['Friends Plaza',()=>FarmGame.visitPlace(plaza),'plaza'],['Back to the trail',closeModal,'leave']],'zoo');
    for(const b of root.querySelectorAll('[data-stamp]')){
      const key=b.dataset.stamp;
      FarmZooAnimals.draw(b.querySelector('canvas').getContext('2d'),key,28,51,0,done);
      b.onclick=()=>find(key,from);
    }
  }
  const animals={
    bunny:['Rabbit','兔子'],puppy:['Puppy','小狗'],kitty:['Kitten','小猫'],piglet:['Piglet','小猪'],
    elephant:['Elephant','大象'],panda:['Red panda','小熊猫'],giraffe:['Giraffe','长颈鹿'],
    rhino:['Rhinoceros','犀牛'],fox:['Fox','狐狸']
  };
  const species={peppa:'piglet',george:'piglet',bluey:'puppy',bingo:'puppy',judy:'bunny',nick:'fox'};
  function speak(line,root,mandarin=''){
    const spoken=line.replace(' (象)','').replaceAll('Xiang','Shyahng');
    const status=root.querySelector('.zoo-voice');
    status.textContent='';
    if(window.AncestralNative?.speakZoo)return AncestralNative.speakZoo(spoken+(mandarin?' · '+mandarin:''));
    const voices=window.speechSynthesis?.getVoices()||[];
    window.speechSynthesis?.cancel();
    function say(words,lang,pattern){
      const voice=voices.find(v=>v.localService&&pattern.test(v.lang));
      const quiet=()=>{status.textContent='No offline '+lang+' voice is available on this device.';};
      if(!voice||!window.SpeechSynthesisUtterance)return quiet();
      const msg=new SpeechSynthesisUtterance(words);
      msg.voice=voice;msg.lang=voice.lang;msg.rate=.88;
      msg.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))quiet();};
      speechSynthesis.speak(msg);
    }
    say(spoken,'English',/^en\b/i);
    if(mandarin)say(mandarin,'Mandarin',/^(?:zh(?:[-_]Hans)?[-_]CN|cmn|zh[-_]Hans|zh$)/i);
  }
  function use(o){
    if(o.id==='book')return book(o.sanDiego);
    const key=o.id,[,greeting,action,...lines]=friends[key],seen=stamps();
    const entry=o.sanDiego===park?safari[key]:null;
    const alias=entry?'Also known in some circles as a '+entry.alias+'.':'';
    const hello=entry?entry.hello:greeting;
    const [english,mandarin]=animals[species[key]||key];
    if(!seen.includes(key)){
      seen.push(key);set('zooStamps',seen);
      if(seen.length===keys.length)FarmLife.event('san-diego-stamps','Luna’s stamp book is full. Fifteen friends at the zoo!');
    }
    let beat=0,frame=0,start=-100;
    function play(){
      beat=beat%lines.length+1;start=frame;
      root.querySelector('.zoo-line').textContent=lines[beat-1];
      const counter=document.createElement('span');
      counter.textContent=beat+' / 3';
      root.querySelector('[data-choice=play]').replaceChildren(action+' ',counter);
    }
    // Warm up the list on browsers that enumerate installed voices asynchronously.
    if(!window.AncestralNative?.speakZoo)window.speechSynthesis?.getVoices();
    const root=show(o.label,'<button type="button" class="zoo-play" aria-label="'+escAttr(action)+'">'+canvas(158,79,o.label)+'</button>'+
      '<button type="button" class="zoo-name" aria-label="Hear '+english+' in English and Mandarin">▶ '+english+' · <span lang="zh-CN">'+mandarin+'</span></button>'+
      (entry?'<p class="zoo-alias">'+esc(alias)+'</p>':'')+
      '<p class="zoo-line" aria-live="polite">'+esc(hello)+'</p><small class="zoo-voice" role="status"></small>',[
        [action,play,'play'],['Listen',()=>speak((!beat&&entry?alias+' ':'')+root.querySelector('.zoo-line').textContent,root),'listen'],
        ['★ Stamps '+seen.length+'/'+keys.length,()=>book(o.sanDiego),'book'],['Back to the trail',closeModal,'leave']
      ],'zoo');
    root.querySelector('.zoo-play').onclick=play;
    root.querySelector('.zoo-name').onclick=()=>speak(english,root,mandarin);
    const draw=FarmSanDiegoArt.portrait(key,o.sanDiego);
    animate(root,(brush,n,d)=>{frame=n;draw(d,brush,n,beat,n-start);},75);
  }
  return {has:id=>Object.hasOwn(places,id),make,locals:()=>[],use};
})();
