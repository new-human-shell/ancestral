/* Lessons, a small dobby loom simulator and a visit from the future. */
'use strict';
window.FarmBookSchool=(()=>{
  const rooms=['Long table','Chalkboard','Bookcase','Window seat'];
  const teachers={jason:'Jason · A universe',mei:'Mei · The first word',ramya:'Ramya · Open the lid',mark:'Mark · The missing beat'};
  let audio;
  function play(rhythm,root){
    // A tiny pitched wooden knock. The light runs along the score even when
    // the device is silent or the WebView cannot start an audio context.
    const cells=Array.from(root.querySelectorAll('.bk-slots button'));
    try{
      const Context=window.AudioContext||window.webkitAudioContext;
      if(Context){audio??=new Context();if(audio.state==='suspended')audio.resume().catch(()=>{});}
    }catch{}
    let i=0;
    function tick(){
      if(!root.isConnected||!modal.open)return;
      cells.forEach((cell,n)=>cell.classList.toggle('bk-play',n===i));
      if(i===rhythm.length)return;
      if(rhythm[i]==='1'&&audio?.state==='running'){
        const t=audio.currentTime,osc=audio.createOscillator(),amp=audio.createGain();
        osc.frequency.setValueAtTime(i%2?420:305,t);
        osc.frequency.exponentialRampToValueAtTime(130,t+.085);
        amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(.09,t+.005);
        amp.gain.exponentialRampToValueAtTime(.0001,t+.13);
        osc.connect(amp);amp.connect(audio.destination);osc.start(t);osc.stop(t+.14);
      }
      i++;setTimeout(tick,260);
    }
    tick();
  }
  function rhythm(c,field){
    const {s}=c;
    s[field]??='00000000';
    c.add('<div class="bk-slots">'+Array.from(s[field],(bit,i)=>{
      const key='beat-'+i;
      const fn=()=>{s[field]=s[field].slice(0,i)+(bit==='1'?'0':'1')+s[field].slice(i+1);};
      return '<button '+c.bind(key,fn)+' aria-pressed="'+(bit==='1')+'" aria-label="Beat '+(i+1)+'">'+(bit==='1'?'●':i+1)+'</button>';
    }).join('')+'</div>');
    c.action('listen','Play it',()=>{s.play=true;});
    c.mount(root=>{if(s.play){s.play=false;play(s[field],root);}});
  }
  function school(c){
    const {s,scene,action:a,say}=c;
    c.path('annex','Walk around the school');
    c.path('reach-square','Under the long table');
    s.rooms??=[];s.taught??=[];
    const classroom={rooms:s.rooms,classes:s.taught,future:s.page>=2};
    if(s.page===0){
      scene('Before the first bell',s.rooms.length===4?'Ari holds the door open. “Ready to let them in?”':
        s.rooms.length?'Ari holds the door with one foot. “What should we bring in next?”':
        'The children are outside. Bring all four things into the empty classroom.','school',classroom);
      for(const [i,label] of rooms.entries())if(!s.rooms.includes(i))a('place-'+i,label,()=>{
        s.rooms.push(i);
        say(['It wobbles. A folded page under one leg fixes it.','Ari writes the word WHY and puts a box around it.','There’s just enough space for a book nobody’s written yet.','Somebody sits down immediately.'][i]);
      });
      if(s.rooms.length===4)a('bell','Open the school',()=>{
        s.page=1;FarmLife.set('schoolOpen',true);FarmLife.event('school-first','The children came in before the school had a bell.');
      },true);
      c.hint('Bring in all four pieces in any order. Ari remembers the first thing you carried together.');
      return;
    }
    if(s.page===2){
      scene('Twelve years later','Ari comes in carrying the '+rooms[s.rooms[0]].toLowerCase()+'. “Remember this? Sit down. My turn.”\n\n“Can you make the silence in Mark’s song into a second song?”','score',{rhythm:s.song,duet:s.reply||'00000000'});
      c.note('Your tune is above. Tap the gaps on the lower line. Two players, one sound on every tick.');
      rhythm(c,'reply');
      a('answer','Play together',()=>{
        const k=Array.from(s.song).findIndex((b,i)=>b===s.reply[i]);
        if(k!==-1)return say('Tick '+(k+1)+(s.song[k]==='1'?' has two people playing.':' has nobody playing.'));
        s.page=3;FarmLife.set('graduate',true);c.finish('Ari came back twelve years later. Today the teachers sat down.');
      },true);
      a('return','Back to this year',()=>s.page=1);
      c.hint('For every silent beat in the first row, light that beat in the second. Leave the others blank.');
      return;
    }
    if(s.page===3){
      scene('Ari’s first lesson','Ari  “It was there all along. You can hear the whole second song by listening to the spaces in the first.”\n\nMark taps his fingers on the old table. Then he stops and listens.','school',classroom);
      c.note('A copy of the two parts has gone to the loom.');
      c.path('workshop','Weave the two parts');
      c.path('years','Walk to the White Spot');
      a('return','Back to the classroom',()=>s.page=1);
      return;
    }
    if(!s.lesson){
      scene('Who’s here today?',s.taught.length===4?'Ari has left an envelope for the teachers. “Please open this in twelve years.”':'There are four people with something to try. Ari is taking the screws out of the computer already.','school',classroom);
      if(s.taught.length===4)a('future','Open it twelve years later',()=>s.page=2,true);
      for(const [key,title] of Object.entries(teachers))a(key,(s.taught.includes(key)?'✓ ':'')+title,()=>{s.lesson=key;});
      c.path('library','Open the bookcase');c.path('workshop','Visit the weaving room');
      return;
    }
    function done(line){
      if(!s.taught.includes(s.lesson))s.taught.push(s.lesson);
      FarmLife.event('class-'+s.lesson,line);
      say(line);s.lesson='';
    }
    if(s.lesson==='jason'){
      if(!s.orbit){
        const n=s.left??=3;
        scene('Jason · Counting','“There are three stones here and two over there. Put them all together. How many moved? How many did we make?”','rocks',{n});
        a('move','One to the left',()=>s.left=Math.min(5,n+1));
        a('back','One to the right',()=>s.left=Math.max(0,n-1));
        c.note(n+' here   +   '+(5-n)+' there   =   5 altogether');
        a('join','Count a single pile',()=>{
          if(n!==5&&n!==0)return say('Keep moving stones until there’s just one pile.');
          s.orbit=true;
        },true);
      }else{
        scene('Jason · A little universe','Use one stone for a sun. Give a planet one rule. Make four equal moves around the sun and finish where you started.','orbit',{angle:s.turn||0});
        c.note('After each move, turn '+(s.turn||0)+'°.');
        a('turn','Add a quarter turn',()=>s.turn=((s.turn||0)+90)%360);
        a('run','Run four steps',()=>{
          if(!s.turn)return say('You put it in a very straight universe. The planet leaves.');
          if(s.turn===180)return say('Back and forth. The sun is still outside the path.');
          done('Ari made a square universe out of four steps and one turn.');s.orbit=false;s.left=3;
        },true);
        c.hint('Try a quarter turn after every step. This planet follows a rule we made up.');
      }
    }else if(s.lesson==='mei'){
      const word=FarmLife.get('words',[]).find(w=>typeof w==='string'&&w.length<25);
      const examples=s.examples??=[];
      scene('Mei · What did I mean?',(word?'Luna already knows “'+word+'”. ':'')+'“Show Ari every round thing. Give them one new word. Leave out the squares so Ari can guess what counts.”','shapes',{examples});
      c.input('newWord','Your word for round',24);
      for(const [i,label] of ['Red circle','Red square','Blue circle','Blue square'].entries())a('example-'+i,(examples.includes(i)?'✓ ':'')+label,()=>s.examples=examples.includes(i)?examples.filter(x=>x!==i):[...examples,i]);
      a('infer','Ask Ari',()=>{
        if(!s.newWord?.trim())return say('Say something first. We can make the sound up.');
        if(!examples.length)return say('Ari looks around. “Which things?”');
        if(examples.length===1)return say('“Does it mean the color or the shape?”');
        if(examples.length!==2||!examples.includes(0)||!examples.includes(2))return say('“So the corners count too?” Mei sets out the examples again.');
        done('Ari points at a yellow sun and says “'+s.newWord+'”. Nobody had shown her a yellow thing.');
      },true);
      c.hint('Show two things that have the same shape but different colors. Can the word travel to a new color?');
    }else if(s.lesson==='ramya'){
      const code=s.program??=[0,0,1,0],steps=[[0,0]],deltas=[[1,0],[0,1],[-1,0],[0,-1]];
      let failed='';
      for(const [i,op] of code.entries()){
        const [x,y]=steps.at(-1),[dx,dy]=deltas[op],a=x+dx,b=y+dy;
        if(a<0||b<0||a>2||b>2||(a===2&&b===0)||(a===1&&b===2)){
          failed='Instruction '+(i+1)+' hits '+(a<0||b<0||a>2||b>2?'the edge.':'a desk.');break;
        }
        steps.push([a,b]);
      }
      scene('Ramya · Inside the lid','The chalk cart is home in the upper left. Send it to the open drawer at the lower right. Tap an instruction to turn it.','robot',{steps,failed,run:s.ran});
      if(!s.broken)a('break','Pull the memory board',()=>{s.broken=true;s.ran=false;say('The little wheels stop. A tiny row of instructions is hiding underneath.');},true);
      else{
        c.add('<div class="bk-grid">'+code.map((op,i)=>'<button '+c.bind('op-'+i,()=>{code[i]=(op+1)%4;s.ran=false;})+' aria-label="Turn instruction '+(i+1)+'">'+'→↓←↑'[op]+'</button>').join('')+'</div>');
        a('run','Fit the board and run',()=>{
          s.ran=true;
          if(failed)return say(failed+' Change the program, then try again.');
          if(steps.at(-1).join()!=='2,2')return say('It moved. The drawer is still empty.');
          done('Ramya held the board. Ari fixed the program. The chalk found the drawer.');
          s.broken=false;s.program=[0,0,1,0];s.ran=false;
        },true);
        a('reset','Restore the bug',()=>{s.program=[0,0,1,0];s.ran=false;});
        c.hint('Right, down, right, down. The rest of the machine is fine.');
      }
    }else{
      scene('Mark · Leave it in','“I meant to hit the drum on one and three. My hand slipped. Now the bit I like is the bit I missed.”\nWrite four hits in eight spaces. Put at least one between the strong beats.','score',{rhythm:s.song||'00000000'});
      rhythm(c,'song');
      a('record','Keep that take',()=>{
        const n=Array.from(s.song).filter(x=>x==='1').length;
        if(n!==4)return say(n+' hits so far. Tap to add or take one away.');
        if(s.song==='10101010')return say('Move one of the hits to an even-numbered space. Now listen.');
        done('Mark kept the odd little beat. Ari drew all the spaces between the notes.');
      },true);
      c.hint('Try hits on 1, 3, 6 and 7. Other rhythms work too. A light follows the part when sound is off.');
    }
    a('room','Back to class',()=>s.lesson='');
  }

  const yarns=[['#36596a','#ffdab0','River & flax'],['#783958','#f9be8a','Berry & apricot'],['#295b4c','#e6e2a9','Moss & straw']];
  const rabbit=['00100100','01100110','01100110','01111110','11111111','11011011','01100110','00111100'].join('');
  const plain='1010101001010101'.repeat(4);
  function workshop(c){
    const {s,scene,action:a,say}=c;
    const design=s.draft??=rabbit,palette=s.palette??=0,colors=yarns[palette];
    const rows=s.rows||0,art={design,colors,rows};
    const school=c.books.school;
    if(s.page===0){
      scene('I · A sketch in thread','Draw with a finger, or tap a square. The dark thread goes up the loom. The light one runs across.','fabric',art);
      c.add('<div class="bk-draft" aria-label="Eight by eight pattern">'+Array.from(design,(v,i)=>
        '<button type="button" data-thread="'+i+'" aria-label="Row '+(1+(i>>3))+', column '+(1+(i%8))+'" aria-pressed="'+(v==='1')+'"></button>').join('')+'</div>');
      c.mount(root=>{
        const board=root.querySelector('.bk-draft'),canvas=root.querySelector('canvas');
        board.style.setProperty('--warp',colors[0]);board.style.setProperty('--weft',colors[1]);
        let pointer=null,ink='0';
        function paint(cell,value){
          const i=Number(cell.dataset.thread);
          if(s.draft[i]===value)return;
          s.draft=s.draft.slice(0,i)+value+s.draft.slice(i+1);cell.setAttribute('aria-pressed',String(value==='1'));
          art.design=s.draft;FarmBookArt.draw(canvas,'fabric',art,0);c.save();
        }
        board.onpointerdown=e=>{
          if(e.button!==0||pointer!==null||!e.target.matches('[data-thread]'))return;
          pointer=e.pointerId;board.setPointerCapture(pointer);
          ink=e.target.getAttribute('aria-pressed')==='true'?'0':'1';paint(e.target,ink);
        };
        board.onpointermove=e=>{
          if(e.pointerId!==pointer)return;
          const at=document.elementFromPoint(e.clientX,e.clientY);
          if(at?.matches('[data-thread]')&&board.contains(at))paint(at,ink);
        };
        board.onlostpointercapture=()=>pointer=null;
        board.onclick=e=>{
          if(e.detail||!e.target.matches('[data-thread]'))return;
          paint(e.target,e.target.getAttribute('aria-pressed')==='true'?'0':'1');
        };
      });
      a('palette',colors[2],()=>s.palette=(palette+1)%yarns.length);
      a('rabbit','Rabbit',()=>s.draft=rabbit);a('plain','Plain weave',()=>s.draft=plain);
      if(school?.song&&school.reply&&FarmLife.get('graduate',false))a('duet','Ari’s duet',()=>s.draft=(school.song+school.reply).repeat(4));
      a('warp','Thread the loom',()=>{
        if(!s.draft.includes('1')||!s.draft.includes('0'))return say('The sketch is one solid color. Give the other thread a turn.');
        s.rows=0;s.page=1;s.ready=false;
      },true);
      c.hint('A repeat for a game loom. Each dark square asks a warp end to lift over the passing thread. Change colors with the first button.');
    }else if(s.page===1){
      scene('II · The shuttle','A row of the sketch becomes a list of threads to lift. Open a path, then send the shuttle through.','loom',art);
      const held=design.slice(rows*8,rows*8+8);
      c.terminal('Row '+(rows+1)+' / 8    '+Array.from(held,x=>x==='0'?'↑':'·').join(' ')+'\nLift '+(Array.from(held,(x,i)=>x==='0'?i+1:null).filter(Boolean).join(', ')||'none')+'    Shuttle '+(rows%2?'←':'→'));
      if(!s.ready)a('lift','Lift this row',()=>s.ready=true,true);
      else a('shuttle','Throw the shuttle',()=>{s.ready=false;if(++s.rows===8)s.page=2;},true);
      if(rows&&!s.ready)a('repeat','Weave the remaining rows',()=>{s.rows=8;s.page=2;});
      a('sketch','Back to the sketch',()=>s.page=0);
      c.hint('The first row is by hand. After that the pattern can drive the loom. The completed strip repeats across the cloth.');
    }else if(s.page===2){
      scene('III · Off the loom','The same eight rows come around again and again. A whole afternoon disappears into the cloth.','fabric',art);
      a('give','Give the wrap to Mei and Luna',()=>{
        FarmLife.set('wrapPattern',{design,colors:colors.slice(0,2)});FarmLife.set('wrap',true);
        c.finish('Mei and Luna took the new wrap home.');s.page=3;
      },true);
      a('sketch','Change the design',()=>s.page=0);
    }else{
      scene('IV · A quiet walk','Luna points at one part of the pattern. Mei finds the same part four inches away. They keep finding it all the way home.','wrap',art);
      a('new','Sketch another',()=>{s.page=0;s.rows=0;});c.path('school','Take a sample to school');
      c.path('optimal-studio','Carry this design to Mei’s workshop');
    }
  }
  return {school,workshop};
})();
