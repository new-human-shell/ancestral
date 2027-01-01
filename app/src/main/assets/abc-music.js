/* Bird Band. All five birds belong to one major pentatonic scale. The same
   shapes on their bellies, the score and the clues work without color or sound. */
'use strict';
window.ABCMusic=(()=>{
  const birds=[
    ['Red heart','C',261.63,'#ff6a5c','#c5344c','#ffae77','M12 21C9 18 1 13 2 7Q4 0 12 6Q20 0 22 7C23 13 15 18 12 21Z'],
    ['Yellow star','D',293.66,'#ffce38','#e78920','#fff37c','M12 1L15.5 8L23 9L17.5 14.5L19 22L12 18.5L5 22L6.5 14.5L1 9L8.5 8Z'],
    ['Green triangle','E',329.63,'#49d5ab','#078572','#a4f897','M12 2L23 21H1Z'],
    ['Blue drop','G',392,'#5abffe','#3565bf','#9eeffe','M12 1C8 6 3 10 3 15C3 25 21 25 21 15C21 10 16 6 12 1Z'],
    ['Purple moon','A',440,'#c796ff','#8342b5','#f3c1ff','M14 2A10 10 0 1 0 22 16Q7 18 14 2Z']
  ];
  // Keep the five existing notes and add two in the next octave for OT7.
  const seven=birds.concat([
    ['Mint diamond','High C',523.25,'#7ee5ec','#208889','#aeffff','M12 1L23 12L12 23L1 12Z'],
    ['Pink flower','High D',587.33,'#ff91ca','#b3397b','#ffe0fa','M7 7C7 -1 17 -1 17 7C25 7 25 17 17 17C17 25 7 25 7 17C-1 17 -1 7 7 7Z']
  ]);
  const crests=[
    'M28 31Q30 21 46 16Q56 13 59 3Q69 8 65 18L72 14Q73 24 67 28',
    'M46 25Q44 13 34 10C38 4 50 7 51 14Q56 2 66 9Q58 14 57 25',
    'M39 25Q26 13 41 14Q33 0 50 11Q66 -1 60 15Q78 11 61 27',
    'M35 27Q42 13 33 4Q50 5 54 15Q60 7 71 10L60 26',
    'M23 32Q16 19 21 10L39 20Q50 16 61 20L79 10Q84 19 77 32'
  ];
  const icons={
    make:'<path d="M9 17V6L21 3V15M9 10L21 7"/><ellipse cx="6" cy="17.5" rx="3.5" ry="2.7" fill="currentColor"/><ellipse cx="18" cy="15.5" rx="3.5" ry="2.7" fill="currentColor"/>',
    echo:'<path d="M7 14C4 12 3 6 8 4C16 0 24 10 16 16Q13 18 13 20Q10 24 7 20M9 11Q8 7 12 8T12 14"/>',
    pattern:'<circle cx="4" cy="6" r="3" fill="currentColor"/><path d="M11 9L15 2L19 9ZM20 15Q23 16 20 18L18 19M18 22h.1"/><circle cx="4" cy="17" r="3" fill="currentColor"/>',
    hear:'<path d="M2 9H6L12 4V20L6 15H2ZM16 8Q20 12 16 16M19 5Q26 12 19 19"/>',
    play:'<path d="M6 3L21 12L6 21Z" fill="currentColor"/>',
    stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
    rest:'<path d="M8 4V20M16 4V20" stroke-width="4"/>',
    undo:'<path d="M9 3L2 10L9 17M2 10H15Q21 10 21 16Q21 21 14 21"/>',
    loop:'<path d="M3 11V10Q3 6 7 6H19L16 3M19 6L16 9M21 13V14Q21 18 17 18H5L8 21M5 18L8 15"/>',
    hint:'<path d="M8 17C8 13 5 13 5 9A7 7 0 1 1 19 9C19 13 16 13 16 17ZM10 21H14"/>',
    next:'<path d="M3 12H21M13 4L21 12L13 20" stroke-width="3.5"/>',
    pace:'<path d="M3 18A10 10 0 1 1 21 18ZM12 15L5 9"/>',
    base:'<path d="M3 18A10 10 0 1 1 21 18ZM12 15V6"/>',
    fast:'<path d="M3 18A10 10 0 1 1 21 18ZM12 15L19 9"/>',
    day:'<circle cx="12" cy="12" r="6" fill="#ffc83d"/><path d="M12 1V3M12 21V23M1 12H3M21 12H23M4 4L5 5M19 19L20 20M4 20L5 19M19 5L20 4"/>',
    night:'<path d="M15 2A10 10 0 1 0 22 15A10 10 0 0 1 15 2" fill="#fff1a5"/><path d="M19 5V9M17 7H21"/>'
  };
  const mark=name=>`<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none">${icons[name]}</svg>`;
  const sign=n=>`<path d="${seven[n][6]}" fill="${seven[n][3]}" stroke="${seven[n][4]}" stroke-width="2" stroke-linejoin="round"/>`;
  function bird(n){
    const [,,,body,shadow,light]=birds[n];
    return `<svg viewBox="0 0 100 108" aria-hidden="true" class="am-chick">
      <g stroke="#4c3145" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.8">
        <path fill="${shadow}" d="M26 83Q8 87 3 70Q7 63 21 69Q12 58 21 56L39 69Z"/>
        <path fill="${body}" d="M50 18C29 18 19 30 17 48C16 62 9 72 20 86C32 102 72 101 83 84Q91 75 83 48C80 27 69 18 50 18Z"/>
        <path fill="${body}" d="${crests[n]}"/>
        <path stroke="none" fill="${shadow}" d="M17 75Q49 104 85 72C83 102 21 103 17 75Z"/>
        <path stroke="none" fill="#ffffe8" d="M25 77C26 49 75 48 76 77C76 98 26 98 25 77Z"/>
        ${n===4?'<path fill="#f8dfed" stroke="none" d="M50 38C32 16 9 48 29 59Q50 68 71 59C91 48 68 16 50 38Z"/>':
          `<path stroke="${light}" stroke-width="5" d="M30 34Q34 28 40 27"/>`}
        <g class="am-flap">
          <path fill="${shadow}" d="M17 55Q3 57 6 78Q7 87 15 83Q27 80 25 65"/>
          <path fill="${body}" d="M77 58Q95 56 94 76Q95 87 87 83Q73 80 73 65"/>
          <path fill="none" stroke="${light}" d="M80 70L86 76M84 66L89 70"/>
          <path fill="none" stroke="${body}" d="M19 70L13 76M15 66L10 70"/>
        </g>
        ${[34,66].map(x=>`<g transform="translate(${x} 46)">
          <ellipse fill="#ff9993" stroke="none" cy="12" rx="7" ry="3.5"/>
          <g class="am-eyes">
            <ellipse fill="#fffdfa" rx="8" ry="10" stroke-width="2.1"/>
            <ellipse fill="#392842" stroke="none" cx="1" cy="1.5" rx="5.7" ry="7.4"/>
            <circle fill="#fff" stroke="none" cx="2" cy="-1" r="2.4"/>
          </g>
          <path class="am-lids" d="M-6 1Q0 -7 6 1" fill="none" stroke-width="4"/>
        </g>`).join('')}
        <path class="am-beak" fill="#a23441" d="M42 53Q50 75 58 53Z"/>
        <path fill="#ffb232" d="M42 53Q50 44 58 53L50 58Z" stroke-width="2.1"/>
        <g transform="translate(39 65) scale(.92)">${sign(n)}</g>
        <path fill="#ffb329" d="M31 101C29 91 44 90 44 100L39 103L36 100ZM56 101C54 91 69 90 69 100L64 103L61 100Z"/>
      </g></svg>`;
  }

  function sprig(x,y,s,h=1){
    return `<g transform="translate(${x} ${y}) scale(${s} ${h})" stroke="#5b4238" stroke-width="3" stroke-linejoin="round">
      <path fill="#6ac984" d="M8 42Q-14 14 16 -10Q36 26 8 42Z"/><path fill="#b0e87f" d="M10 42Q15 7 58 12Q49 48 10 42Z"/>
      <path stroke="#247566" stroke-linecap="round" d="M10 42L30 29M10 42L11 17"/>
      <path fill="#ff969c" d="M8 39C15 28 30 39 20 48C31 56 20 68 10 56C3 70 -12 59 -5 49C-18 40 -1 26 8 39Z"/>
      <circle fill="#ffe06a" cx="8" cy="48" r="6"/></g>`;
  }
  function landscape(){
    const cloud=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 50Q0 25 27 28C33 -13 91 -3 93 23Q121 14 126 40Q148 39 147 56Q78 63 0 56Z"/>`;
    return `<svg class="am-air" aria-hidden="true" viewBox="0 0 800 460" preserveAspectRatio="none">
      <g class="am-cloud">${cloud(-38,72,1.5)}${cloud(149,165,.62)}${cloud(608,108,1.65)}${cloud(452,74,.65)}</g>
      <path fill="var(--am-hill)" d="M0 305Q192 160 384 311Q565 201 800 292V460H0Z"/>
      <path fill="var(--am-wood)" d="M0 218Q32 177 73 279Q128 224 142 334Q242 257 329 374Q489 303 616 354Q631 268 700 281Q726 198 800 183V460H0Z"/>
      <path fill="var(--am-grove)" d="M0 308Q74 266 94 364Q174 298 231 419L493 440Q621 369 664 391Q723 236 800 304V460H0Z"/>
    </svg>
    <svg class="am-glints" aria-hidden="true" viewBox="0 0 800 460" preserveAspectRatio="xMidYMid slice">
      <g fill="var(--am-stars)">${Array.from({length:39},(_,i)=>`<path transform="translate(${(83+i*263)%800} ${65+((i*137+i*i*37)%314)}) scale(${.28+.15*(i%3)})" d="M0 -14Q1 -1 11 0Q1 1 0 14Q-1 1 -11 0Q-1 -1 0 -14"/>`).join('')}</g>
    </svg>
    <svg class="am-tree" aria-hidden="true" viewBox="0 0 800 100" preserveAspectRatio="none">
      <path d="M-5 34Q230 49 400 37T805 35V78Q610 63 400 74T-5 77Z" fill="#ac6252" stroke="#633e3e" stroke-width="5"/>
      <path d="M-5 38Q230 53 400 41T805 39V57Q610 45 400 57T-5 55Z" fill="#f5b673"/>
      <path fill="none" d="M0 45L74 50M271 54L344 51M470 46L544 43M653 41L788 45M171 68L225 69M391 63L433 61M579 57L645 58" stroke="#c98256" stroke-width="6" stroke-linecap="round"/>
      ${sprig(4,5,1)}${sprig(796,10,-1)}${sprig(322,99,-.7,-.6)}${sprig(639,99,.7,-.6)}
    </svg>`;
  }

  const bounded=(x,max,fallback=0)=>Number.isInteger(x)&&x>=0&&x<=max?x:fallback;
  function restore(data={},count){
    return {song:Array.isArray(data?.song)?data.song.slice(0,8).map(n=>bounded(n,count-1,null)):[],
      tempo:bounded(data?.tempo,2,1),night:data?.night===true,
      echo:bounded(data?.echo,999),pattern:bounded(data?.pattern,999)};
  }
  function riddle(mode,wins,count){
    const pool=Array.from({length:count},(_,i)=>i),pick=()=>pool.splice(Math.floor(Math.random()*pool.length),1)[0];
    const a=pick(),b=pick(),c=pick();
    if(mode==='echo'){
      const tune=[a,b];
      while(tune.length<Math.min(8,2+Math.floor(wins/3)))tune.push(Math.floor(Math.random()*count));
      return tune;
    }
    // At least two full cycles precede the missing beat. The starting phase
    // changes so that "always choose the first bird" won't solve every round.
    const cycles=[[a,b],[a,a,b],[a,b,c],[a,b,a],[a,b,b]];
    const cycle=cycles[wins<2?0:1+(wins-2)%4];
    const length=2*cycle.length+1+wins%2;
    return Array.from({length},(_,i)=>cycle[i%cycle.length]);
  }
  function mount(host,api){
    const bts=window.ABCHouse.bts(),notes=bts?seven:birds;
    const data=api.book.music=restore(api.book.music,notes.length);
    const four=window.ABCHouse.age()===4;
    const scene=document.createElement('div');
    scene.className=bts?'abc-music am-concert':'abc-music';
    const control=(action,icon,label,extra='')=>`<button type="button" data-music="${action}" aria-label="${label}">${mark(icon)}${extra}</button>`;
    scene.innerHTML=`<div class="am-garden">
      ${bts?'':landscape()}
      <div class="am-modes" role="group" aria-label="${bts?'OT7 Studio':'Bird games'}">
        ${control('make','make','Make a song','Make')}${control('echo','echo',bts?'Echo the members':'Echo the birds','Echo')}${control('pattern','pattern','What comes next?','Next?')}
      </div>
      ${control('sun','day','Night bells')}
      ${control('hear','hear','Hear instructions','<span role="status"></span>')}
      <div class="am-band" role="group" aria-label="${bts?'Fan chant order, low to high':'Birds from low to high'}">
        <svg class="am-twig" viewBox="0 0 560 88" preserveAspectRatio="none" aria-hidden="true">
          <path d="M23 32Q290 39 535 30C555 29 555 59 535 59Q324 72 23 63C8 63 7 32 23 32Z" stroke="#6f443e" stroke-width="4" fill="#bc6e54"/>
          <path d="M20 40Q286 45 537 37" stroke="#ffbe78" stroke-width="10" stroke-linecap="round"/>
          <path d="M42 53L110 55M253 52L296 52M400 50L468 49" stroke="#975947" stroke-width="4" stroke-linecap="round"/>
          ${sprig(15,8,.9,.85)}${sprig(545,6,-.9,.85)}
        </svg>
        ${bts?notes.map(([name,note],i)=>`<button type="button" data-bird="${i}" aria-label="${BTSHouse.names[i]}, ${name}, ${note}"><b>${i===6?'JK':BTSHouse.names[i]}</b><svg aria-hidden="true" viewBox="0 0 24 24">${sign(i)}</svg></button>`).join(''):birds.map(([name,note],i)=>`<button type="button" data-bird="${i}" aria-label="${name} bird, ${note}">${bird(i)}${mark('make')}</button>`).join('')}
      </div>
      <div class="am-sheet">
        <div class="am-score" role="group" aria-label="Beats"></div>
        <div class="am-controls">
          ${control('undo','undo','Undo','<span>Undo</span>')}${control('rest','rest','Add a quiet beat','<span>Rest</span>')}
          ${control('play','play','Play')}${control('loop','loop','Repeat song','<span>Loop</span>')}${control('speed','base','Speed')}
          ${control('hint','hint','Show me','<span>Hint</span>')}${control('next','next','New tune','<span>Next</span>')}
        </div>
      </div>
    </div>`;
    host.replaceChildren(scene);
    const find=sel=>scene.querySelector(sel);
    const action=name=>find(`[data-music="${name}"]`);
    const band=Array.from(scene.querySelectorAll('[data-bird]'));
    if(bts)band.forEach((pad,i)=>pad.prepend(BTSHouse.face(i)));
    const score=find('.am-score'),hint=find('[role="status"]');
    const undo=[],singers=[];
    const delays=[760,535,330],tempoNames=['Slow','Medium','Fast'];
    let mode='make',cursor=data.song.length%8,prompt=[],answer=0,won=false,loop=false;
    let playing=false,beat=-1,timer,lightTimer,ctx,mixer;
    const making=()=>mode==='make';
    const echo=()=>mode==='echo';
    const cue=()=>echo()?answer:prompt.length-1;
    const demo=bts?[0,1,2,3,4,5,6,null]:[0,2,3,4,3,2,1,0];
    const empty=()=>!data.song.length;
    function song(){
      if(making())return empty()?demo:data.song;
      return echo()||won?prompt:prompt.slice(0,-1);
    }
    function discovery(){
      if(echo())return 'You sang all '+prompt.length+' notes!';
      const period=prompt.length<7?2:3;
      const colors=prompt.slice(0,period).map(n=>bts?BTSHouse.names[n]:birds[n][0].split(' ')[0]).join(', ');
      return colors+'! That repeats every '+period+' beats.';
    }
    function sentence(){
      if(making()&&bts)return 'Play all seven in fan chant order, or make your own song. Tap a beat to change it.';
      if(making())return 'Tap the birds to make a song. Tap a beat to change it.';
      if(won)return discovery()+' Tap the arrow for another song.';
      if(bts)return echo()?'Tap the members in the same order.':'Listen to the pattern. Who plays next?';
      return echo()?'Can you sing it back? Tap the birds in the same order.':'Listen to the pattern. Which bird sings next?';
    }
    const message=()=>making()?data.song.length===8?'Tap a beat to change it':bts?'Tap a member!':'Tap a bird to sing!':won?
      'You did it!':echo()?'Sing it back!':'Who sings next?';
    const describe=(button,name)=>button.setAttribute('aria-label',name);
    function paint(){
      hint.textContent=playing&&!making()?'Listen…':message();
      describe(action('hear'),sentence());
      scene.classList.toggle('am-won',won);
      scene.classList.toggle('am-night',data.night);
      for(const m of ['make','echo','pattern'])action(m).setAttribute('aria-pressed',String(mode===m));
      for(const b of ['rest','undo','loop'])action(b).hidden=!making();
      action('hint').hidden=making()||won;
      action('next').hidden=making();
      action('loop').setAttribute('aria-pressed',String(loop));
      action('undo').disabled=!undo.length;
      action('play').innerHTML=mark(playing?'stop':'play')+(playing?'Stop':making()?'Play':'Hear');
      describe(action('play'),playing?'Stop':making()?empty()?'Hear a sample song':'Play song':'Hear the tune');
      action('sun').innerHTML=mark(data.night?'night':'day');
      describe(action('sun'),data.night?'Play daytime whistles':'Play nighttime bells');
      action('speed').innerHTML=mark(['pace','base','fast'][data.tempo])+'<span>'+tempoNames[data.tempo]+'</span>';
      describe(action('speed'),tempoNames[data.tempo]+'. Change speed');
      paintBeats();
    }
    function paintBeats(){
      const count=making()?8:prompt.length;
      score.style.setProperty('--am-full',count);
      score.style.setProperty('--am-slim',count>4?Math.ceil(count/2):count);
      if(score.children.length!==count||score.dataset.mode!==mode){
        score.dataset.mode=mode;
        score.innerHTML=Array.from({length:count},(_,i)=>making()?
          `<button type="button" data-beat="${i}"></button>`:`<span data-beat="${i}" role="img"></span>`).join('');
      }
      for(let i=0;i<count;i++){
        const item=score.children[i],n=making()?(playing&&empty()&&i<=beat?demo[i]:data.song[i]):prompt[i];
        const current=making()?i===cursor:!won&&i===cue();
        const hide=!making()&&!won&&(echo()?i>=answer&&data.echo>=(four?1:3)&&i!==beat:i===cue());
        const muted=echo()&&!won&&i>=answer&&!hide&&i!==beat;
        const glyph=hide?'?':n===undefined?'<i></i>':n===null?mark('rest'):`<svg aria-hidden="true" viewBox="0 0 24 24">${sign(n)}</svg>`;
        const label=hide?'unknown':n===undefined?'empty':n===null?'rest':bts?BTSHouse.names[n]:birds[n][0];
        item.innerHTML=glyph;
        item.classList.toggle('am-cursor',current&&!playing);
        item.classList.toggle('am-active',i===beat);
        item.classList.toggle('am-ghost',muted);
        describe(item,'Beat '+(i+1)+', '+label+(current?', your turn':''));
      }
    }

    // Each note is a short envelope. A little scoop opens the daytime
    // whistle. At night a quieter, quickly fading overtone gives a bell.
    function arm(){
      try{
        if(!ctx){
          ctx=new AudioContext();
          mixer=ctx.createDynamicsCompressor();
          mixer.connect(ctx.destination);
        }
        if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
      }catch{/* The shape and timing cues also work on silent devices. */}
    }
    function sing(n){
      if(n==null)return;
      const who=band[n];
      who.classList.remove('am-sings');
      clearTimeout(singers[n]);
      void who.offsetWidth;
      who.classList.add('am-sings');
      singers[n]=setTimeout(()=>who.classList.remove('am-sings'),Math.min(415,delays[data.tempo]-35));
      if(!mixer)return;
      const time=ctx.currentTime,hz=notes[n][2],night=data.night;
      window.FarmScore?.duck(750);
      if(bts)ABCHouse.music()?.duck(900);
      for(const [multiple,volume,duration] of night?[[1,.13,.91],[2.01,.055,.6],[4.01,.016,.19]]:[[1,.135,.43],[2,.03,.29]]){
        const osc=ctx.createOscillator(),amp=ctx.createGain();
        osc.frequency.setValueAtTime(hz*multiple*(night?1:.936),time);
        osc.frequency.exponentialRampToValueAtTime(hz*multiple,time+.035);
        amp.gain.setValueAtTime(.0001,time);
        amp.gain.exponentialRampToValueAtTime(volume,time+(night ? .009 : .028));
        amp.gain.exponentialRampToValueAtTime(.0001,time+duration);
        osc.connect(amp);amp.connect(mixer);
        osc.start(time);osc.stop(time+duration);
      }
    }
    function dim(){
      clearTimeout(lightTimer);
      for(const who of band)who.classList.remove('am-help');
    }
    function stop(){
      clearTimeout(timer);dim();api.stop();
      playing=false;beat=-1;
    }
    function listen(wait=0){
      const notes=song();
      if(!notes.length)return;
      playing=true;beat=-1;
      paint();
      function tick(){
        if(++beat===notes.length){
          if(making()&&loop)beat=0;
          else{playing=false;beat=-1;paint();return;}
        }
        sing(notes[beat]);paintBeats();
        timer=setTimeout(tick,delays[data.tempo]);
      }
      timer=setTimeout(tick,wait);
    }
    function show(){
      const who=band[prompt[cue()]];
      who.classList.add('am-help');
      lightTimer=setTimeout(dim,2600);
    }
    function enter(game){
      fingers.clear();
      if(game!==mode){
        const old={mode,prompt,answer,won};
        api.remember(()=>{
          stop();fingers.clear();
          ({mode,prompt,answer,won}=old);
          paint();
        });
      }
      mode=game;answer=0;won=false;
      if(making()){
        paint();api.speak(sentence());
      }else{
        // Age four starts with a three-note echo and a three-beat pattern.
        // Keep the first echo visible. Hear and Hint stay available forever.
        prompt=riddle(mode,data[mode]+(four?(echo()?3:2):0),notes.length);
        api.speak(echo()?'Sing it back!':'Who sings next?');
        listen(1450);
      }
    }
    host.pauseForHelp=()=>{stop();fingers.clear();paint();};
    host.hint=()=>{
      if(making()){
        if(data.song.length)listen();
        else{sing(demo[0]);ABCFamily.point(band[demo[0]]);}
      }else if(!won){show();sing(prompt[cue()]);}
      else ABCFamily.point(action('next'));
    };
    function write(n){
      if(undo.length===32)undo.shift();
      undo.push({song:data.song.slice(),cursor});
      while(data.song.length<cursor)data.song.push(null);
      data.song[cursor]=n;
      cursor=(cursor+1)%8;
      if(cursor%2===0)api.pass();
      api.save();paint();
    }
    function choose(n){
      sing(n);
      if(making()){write(n);return;}
      if(won){paint();return;}
      if(n!==prompt[cue()]){
        paint();show();
        hint.textContent=bts?'Try '+BTSHouse.names[prompt[cue()]]:'Try the glowing bird';
        api.speak(bts?hint.textContent:'Try the '+birds[prompt[cue()]][0].toLowerCase()+'.');
        return;
      }
      api.pass();
      if(!echo()||++answer===prompt.length){
        won=true;
        data[mode]=Math.min(999,data[mode]+1);
        api.save();api.reward();api.speak(discovery());
      }
      paint();
    }
    // Tap, play a chord, or run a finger across the birds. In the two
    // listening games, wait for a completed tap so a slide can't answer.
    const fingers=new Map();
    function start(e){
      const b=e.target.closest('[data-bird]');
      if(!b||!making()||e.button!==0)return;
      const n=Number(b.dataset.bird);
      b.setPointerCapture(e.pointerId);fingers.set(e.pointerId,n);
      arm();stop();choose(n);
    }
    function slide(e){
      if(!making()||!fingers.has(e.pointerId))return;
      const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-bird]');
      if(!b||!scene.contains(b))return;
      const n=Number(b.dataset.bird);
      if(n===fingers.get(e.pointerId))return;
      fingers.set(e.pointerId,n);stop();choose(n);
    }
    function lift(e){fingers.delete(e.pointerId);}
    function tap(e){
      const target=e.target.closest('button');
      if(!target||target.disabled||target.hidden)return;
      // Some mobile browsers allow Web Audio only on release.
      arm();
      if(making()&&target.hasAttribute('data-bird')&&window.PointerEvent&&e.detail>0)return;
      const act=target.dataset.music,wasPlaying=playing;
      if(act==='speed'||act==='sun'||act==='loop'){
        if(act==='speed')data.tempo=(data.tempo+1)%3;
        if(act==='sun')data.night=!data.night;
        if(act==='loop')loop=!loop;
        else api.save();
        paint();
        if(!playing)api.speak(act==='speed'?tempoNames[data.tempo]:act==='sun'?
          (data.night?'Night bells.':'Morning whistles.'):(loop?'Play it over and over.':'Play it once.'));
        return;
      }
      stop();
      if(target.hasAttribute('data-bird')){choose(Number(target.dataset.bird));return;}
      if(target.hasAttribute('data-beat')){
        cursor=Number(target.dataset.beat);sing(data.song[cursor]);
      }else if(['make','echo','pattern','next'].includes(act)){
        enter(act==='next'?mode:act);return;
      }else if(act==='play'&&!wasPlaying){listen();return;}
      else if(act==='rest'){write(null);api.speak('A quiet beat.');return;}
      else if(act==='undo'&&undo.length){
        const step=undo.pop();
        data.song=step.song;cursor=step.cursor;api.save();
      }else if(act==='hint'){show();sing(prompt[cue()]);}
      else if(act==='hear')api.speak(sentence());
      paint();
    }
    function pause(e){
      if(e.type==='focusin'&&scene.contains(e.target))return;
      fingers.clear();
      if(playing){
        clearTimeout(timer);playing=false;beat=-1;paint();
      }
    }
    scene.addEventListener('pointerdown',start);
    scene.addEventListener('pointermove',slide);
    scene.addEventListener('lostpointercapture',lift);
    scene.addEventListener('click',tap);
    document.addEventListener('visibilitychange',pause);
    document.addEventListener('focusin',pause);
    enter('make');
    return ()=>{
      stop();
      scene.removeEventListener('pointerdown',start);
      scene.removeEventListener('pointermove',slide);
      scene.removeEventListener('lostpointercapture',lift);
      scene.removeEventListener('click',tap);
      document.removeEventListener('focusin',pause);
      document.removeEventListener('visibilitychange',pause);
      singers.forEach(clearTimeout);
      ctx?.close().catch(()=>{});
      scene.remove();
    };
  }
  return {mount,icon:()=>bird(0)};
})();
