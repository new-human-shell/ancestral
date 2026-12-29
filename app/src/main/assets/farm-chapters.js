/* Axiom S. The foldout has its own bookmarks so a reader can be halfway
   through five different adventures and still go reread the original books.
   The machines here are drawings with a handful of possible operations. */
'use strict';
window.FarmChapters=(()=>{
  const leaves={
    math:['The wind ferry','stairs','Burn Math Class','west'],
    sudo:['A bell for One','bell','Sudocode','gear'],
    we:['Seven Wells','well','We · The Nameless','else'],
    radical:['The east window','window','Radicalize','night'],
    writing:['Before there was a B','sign','A history of writing','class']
  };
  const spots={math:[26,33],sudo:[28,78],we:[147,76],radical:[144,29],writing:[86,19],home:[87,67]};
  const compass={n:[0,-1,'↑','North'],w:[-1,0,'←','West'],s:[0,1,'↓','South'],e:[1,0,'→','East']};
  const arrows={ArrowUp:'n',ArrowLeft:'w',ArrowRight:'e',ArrowDown:'s'};
  const age=()=>FarmLife.get('age',3);
  const visitor=c=>FarmYears.future()?'Luna':c.name;
  function grid(c,rows,n=2,style=''){
    c.add('<div class="fold-grid fold-n'+n+' '+style+'">'+rows.map(([key,label,fn,on,detail])=>
      '<button '+c.bind(key,fn)+(on==null?'':' aria-pressed="'+!!on+'"')+'>'+esc(label)+
      (detail?'<small>'+esc(detail)+'</small>':'')+'</button>').join('')+'</div>');
  }
  // Menus and on-canvas shortcuts use the very same actions, including
  // validation, feedback, bookmarking and the reduced-motion path.
  function tapArt(c,locate,steer=false){
    c.mount((root,perform)=>{
      const panel=root.querySelector('.bk-scene');
      panel.classList.add('fold-touch');
      panel.onclick=e=>{
        const b=panel.getBoundingClientRect();
        const key=locate((e.clientX-b.left)*panel.width/b.width,(e.clientY-b.top)*panel.height/b.height);
        if(key)perform(key);
      };
      if(steer)root.addEventListener('keydown',e=>{
        if(e.ctrlKey||e.metaKey||e.altKey||!arrows[e.key])return;
        e.preventDefault();e.stopImmediatePropagation();perform('go-'+arrows[e.key]);
      },true);
    });
  }
  function steer(c,move){
    grid(c,Object.entries(compass).map(([k,[dx,dy,symbol,dir]])=>[
      'go-'+k,symbol,()=>move(dx,dy),null,dir]),4,'fold-steer');
  }
  function read(c){
    const {s,action:a}=c;
    s.order??=[];s.paths??={};
    const leaf=s.leaf||'',info=leaves[leaf];
    const l=s.paths[leaf]??={stage:0};
    const turn=n=>{s.page=l.stage=n;};
    const go=k=>{if(Object.hasOwn(leaves,k))s.first??=k;s.leaf=k;s.page=s.paths[k]?.stage||0;};
    const illustrated=(heading,prose,place,alt,o={})=>{
      c.scene(heading,prose,'fold',{place,alt,...o});
      c.add('<span data-score="'+(info?.[3]||(s.complete?'letter':'ink'))+'" hidden></span>');
    };
    const finish=()=>{
      if(!s.order.includes(leaf)){
        s.order.push(leaf);
        FarmLife.event('fold-'+leaf,'Mathematics has '+['stairs','a bell','a well','a window','a front sign'][Object.keys(leaves).indexOf(leaf)]+' in the Void.');
      }
      go('');
      c.say(s.order.length===5?'The fifth light goes on. Somebody’s at the door.':'The map rustles. A little more of the house is there.');
    };
    if(leaf==='post')return FarmBottlePost.read({...c,l,turn,grid,tapArt,goLeaf:go});
    if(!s.accepted){
      illustrated('A promise in the Void','Mathematics has brought the little rug from Burn Math Class. It’s floating in the Void.\n\nMathematics   “A stranger’s coming to visit. Could you be here?”\nAuthor   “We promise.”\nReader   “Where’s here?”',
        'promise','Three friends share a rug on a tiny island in the stars.');
      c.note('Build a home for Mathematics. Solve puzzles on five islands, then come back to answer the door together.');
      a('promise','I’ll be there',()=>{s.accepted=true;s.by=visitor(c);},true);
      a('axiom','Ask for that in writing',()=>{
        s.formal=true;
        c.say('Mathematics   “An axiom is something we agree to start with. Here’s ours. Axiom S. Suppose you will be here.”');
      });
      c.path('math','Open Burn Math Class');
      return;
    }
    if(leaf==='sea')return FarmVoyages.read({...c,l,turn,grid,tapArt});
    if(leaf==='pane')return FarmWindow.read({...c,l,turn,grid,tapArt,goLeaf:go});
    if(!leaf){
      const ready=s.order.length===5;
      const missing=Object.keys(leaves).filter(k=>!s.order.includes(k)).map(k=>leaves[k][1]);
      illustrated('The five-leaf map',ready?(s.complete?'The house has a light on. Someone’s been keeping your place.':'The house has an address. The stranger has arrived. Go to the door in the middle of the map.'):
        s.order.length?'The house holds still a little longer.\nPieces left to find · '+missing.join(' · '):
          'Choose a shore or tap an island. Bring back stairs, a bell, a well, a window and a sign in any order.',
        'atlas','A floating house surrounded by a ferry, a computer, an ancient city, a telescope and a clay tablet.',{spots,order:s.order});
      grid(c,Object.entries(leaves).map(([key,[title,item,book]])=>['isle-'+key,title,()=>go(key),s.order.includes(key),
        s.order.includes(key)?'✓ '+item:book]).concat([['isle-home',ready?'Go to the door':'Visit Mathematics',()=>go('home'),null,
        ready?'At home':s.order.length+' of 5 pieces']]),2,'fold-leaves');
      tapArt(c,(x,y)=>{
        for(const [key,[u,v]] of Object.entries(spots))if(Math.hypot(x-u,y-v)<23)return 'isle-'+key;
      });
      if(s.order.includes('math'))a('sea',s.vessel?'Board '+s.vessel:'Wind Ferry · After the last bus',()=>go('sea'),true);
      if(s.paths.sea?.out?.length||s.paths.post?.started)a('post','Bottle Post · Two pilots',()=>go('post'));
      a('pane',FarmWindow.invitation(s.paths.pane),()=>go('pane'),true);
      c.hint('Each island gives you one piece of the house. The extra voyages and The Window Between Pages are optional. ↶ Map keeps your place even in the middle of a puzzle.');
      return;
    }
    if(info&&s.order.includes(leaf)&&!l.revisit){
      const lines={
        math:'You named the act of getting back “'+s.op+'”. Author wants to know if it works with people.',
        sudo:'Someone has scratched “'+s.bell+'” into the back of the switch plate. One added a little arrow pointing indoors.',
        we:'The word on the well is “'+s.well+'”. The other name is still underneath, where the water shines through.',
        radical:s.frame==='house'?'You made a window with a fixed sill. The sky goes sailing past it every morning.':'You made a window that follows a star. The whole house goes sailing past it every morning.',
        writing:'The sign says BEFORE. “Before what?” asks Reader. The person coming to see you already knows.'
      };
      illustrated(info[0],lines[leaf],'atlas','The island is connected to the house by a lane of little lights.',{spots,order:s.order,chosen:leaf});
      if(leaf==='math')a('sea','Run the evening ferry',()=>go('sea'),true);
      if(leaf==='math')a('post','Bottle Post routes',()=>go('post'));
      if(['we','writing','radical'].includes(leaf))a('pane',FarmWindow.invitation(s.paths.pane),()=>go('pane'),true);
      a('return','Back to the map',()=>go(''),leaf!=='math');
      a('again','Try a different route',()=>{
        // The old fixture stays in the house until its replacement is ready.
        s.paths[leaf]={stage:0,revisit:true};s.page=0;
      });
      c.path(leaf,'Open '+info[2]);
      return;
    }
    const ctx={...c,l,turn,goLeaf:go,art:illustrated,finishLeaf:()=>{l.revisit=false;finish();}};
    ({math:ferry,sudo:machine,we:wells,radical:morning,writing:marks,home})[leaf](ctx);
  }

  // A sailing square has two simultaneous contributors. Coordinates on the
  // little chart increase downwards. The wind never costs a turn by itself.
  function ferry(c){
    const {s,l,art,action:a,turn,say}=c;
    if(!l.stage){
      const path=l.path??=[[0,2]],rocks=[[2,2],[7,3],[4,0],[1,4],[6,4]],piers=[[3,1],[5,3]];
      const [x,y]=path.at(-1),at=(u,v)=>path.some(([i,j])=>i===u&&j===v);
      const aboard=piers.map(([u,v])=>at(u,v));
      const landed=x===8&&y===2&&aboard.every(Boolean);
      art('Burn Math Class · The crossing','The wind pushes you one square east with each stroke. Pick up both passengers and reach the flag in six strokes.',
        'ferry','Wind east. From (0,2), collect Author at (3,1) and Reader at (5,3), then land at (8,2).',{path,rocks,piers,aboard});
      c.note('Stroke '+(path.length-1)+' / 6   ·   ('+x+', '+y+')   ·   '+['Author','Reader'].filter((_,i)=>aboard[i]).join(' & ').concat(aboard.some(Boolean)?' aboard':'Empty boat'));
      function row(dx,dy){
        if(path.length>6)return say('Reader   “Can we unrow the boat?” Try taking back a stroke.');
        const u=x+1+dx,v=y+dy;
        if(u<0||v<0||u>8||v>4)return say('There’s no water on the other side of the paper.');
        if(rocks.some(([i,j])=>i===u&&j===v))return say('A rock. Head '+(u===2?'north sooner.':'for the middle row before turning east.'));
        path.push([u,v]);
        if(u===3&&v===1)say('Author   “I thought I gave you six strokes to go eight squares.”');
        else if(u===5&&v===3)say('Reader   “He forgot what he wrote about wind.”');
        else if(u===x)say('The oars went west. The air went east. A very busy way to stay put.');
        else if(u===8&&v===2&&!aboard.every(Boolean))say('Someone is waving from a little pier. Better go back.');
        else if(path.length===7&&(u!==8||v!==2))say('Out of strokes. Take a few back or cast off again.');
      }
      if(landed)a('land','Carry the stairs ashore',()=>turn(1),true);
      else{
        steer(c,row);
        tapArt(c,(u,v)=>{
          const dx=Math.round((u-14)/18)-x-1,dy=Math.round((v-23)/16)-y;
          const key=Object.keys(compass).find(k=>compass[k][0]===dx&&compass[k][1]===dy);
          return key?'go-'+key:null;
        },true);
      }
      a('undo','Take back a stroke',()=>{if(path.length>1)path.pop();});
      a('launch','Cast off again',()=>{l.path=[[0,2]];});
      c.hint('Count from zero at the top left. Author waits at (3,1), Reader at (5,3). Row north first. North goes up one and east one. East goes two squares right. The pale dots show possible landings.');
      return;
    }
    if(l.stage===1){
      const signs=l.signs??=[1,1,1,1],heights=[0];
      signs.forEach((v,i)=>heights.push(heights.at(-1)+v*(1+i%2)));
      const want=[0,1,3,2,0],bad=heights.findIndex((h,i)=>h!==want[i]);
      art('Chapterlude Ω · Circular stairs','You arrive back at the bottom, six steps taller than you were. Reader has begun to worry about the ceiling. Flip the flights to match the marks on the wall.',
        'stairs','Four hinged flights of stairs. Their landings should meet heights 1, 3, 2 and 0.',{heights,signs,want,bad});
      c.note('The marks on the wall     0 → 1 → 3 → 2 → 0\nYour landing heights       '+heights.join(' → '));
      grid(c,signs.map((n,i)=>['flip-'+i,['I','II','III','IV'][i]+'  '+(n>0?'↑':'↓')+(1+i%2),()=>{signs[i]*=-1;},n<0]),4);
      tapArt(c,x=>'flip-'+Math.min(3,Math.max(0,Math.floor((x-16)/36))));
      a('lap','Try one lap',()=>{
        if(bad===-1)return turn(2);
        say(heights[4]===0?'You got back, but the '+['','doorbell','window','railing'][bad]+' is at '+want[bad]+'. You arrived at '+heights[bad]+'.':'The last step is '+Math.abs(heights[4])+' steps '+(heights[4]>0?'above':'below')+' the first one. Turn a flight over.');
      },true);
      c.hint('Each button turns a whole flight upside down. The first climb is one step. The next is two. The third and fourth must come down.');
      return;
    }
    art('Ω · An operation on a trip','Mathematics   “Arrive where you left from. Is that all it takes to make a trip round?”\nReader   “I stayed home Tuesday. Did I have a nice trip?”',
      'stairs','The four staircases meet the marks on the wall.',{heights:[0,1,3,2,0],want:[0,1,3,2,0],bad:-1});
    c.note('Try the trick from the bridge in Burn Math Class. Invent a rule, give it a name and test it on Reader’s Tuesday.');
    c.input('op','Name the round trip',22,'define');
    if(!s.op&&c.books.math?.word)a('borrow','Borrow “'+c.books.math.word+'”',()=>{s.op=c.books.math.word;});
    a('sit','Arrive where you started',()=>say('Reader spent Tuesday in bed and met your definition. Try it with a departure.'));
    a('define','Leave, then get back',()=>{s.op=s.op?.trim()||'around';c.finishLeaf();},true);
  }

  // The four-cell toy image models a dynamic init with two dependencies.
  // A visible message is deliberately weaker evidence than a successful exit.
  function machine(c){
    const {s,l,art,action:a,turn,say}=c;
    if(!l.stage){
      const value=l.value??=0x0741;
      const letter=value&255,attr=value>>8;
      art('Sudocode · One cell','0   “I made a computer.”\n1   “You made an A.”\n0   “It’s an eighth of a doorbell.”\n\nChange A to B. Leave the color alone.',
        'boot','A single character in the corner of a tiny screen and two byte switches.',{letter,attr});
      if(window.FarmDesk?.summary?.().schoolParcel)c.note('The school courier brought an ix disk, still warm from the duplicator. One put a handle on it.');
      c.terminal('video[0] = 0x'+value.toString(16).padStart(4,'0').toUpperCase()+'\ncolor   '+attr+'     letter   '+letter+'  '+String.fromCharCode(letter));
      grid(c,[['attr','Change color',()=>l.value=(attr===7?10:7)*256+letter],
        ['char','Letter +',()=>l.value=(attr<<8)+(letter===67?65:letter+1)]]);
      a('boot','Boot the page',()=>{
        if(value===0x0742)return turn(1);
        say(letter!==66?'0   “65 is A. We need 66. You can roll past C back to A.”':'1   “Really nice B. Did it use to be that green?”');
      },true);
      c.hint('In Zero to ix, one video cell is a pair of bytes. Change 0x0741 to 0x0742. The left byte here toggles between two colors.');
      return;
    }
    if(l.stage===1){
      const slots=l.image??=[],parts=['Linux','/init','ld.so','libc.so','Bash','our book.pdf'];
      art('A book you can boot','One wants to answer the door even when the big machine is asleep. Build a four-slot boot disk. The tiny /init program rings the bell itself.',
        'disk','Four slots on a disk fill up as you choose what to bring.',{slots});
      grid(c,[1,4,0,5,3,2].map(i=>['part-'+i,parts[i],()=>{
        if(slots.includes(i))l.image=slots.filter(k=>k!==i);
        else if(slots.length<4)slots.push(i);
        else say('The sleeve has four pockets. Tap a piece to put it back.');
        l.log='';
      },slots.includes(i)]),3);
      c.terminal(l.log||'ix · '+slots.length+'/4    read-only image\n/init needs ld.so + libc.so');
      a('test','Boot from the little disk',()=>{
        const missing=[0,1,2,3].find(i=>!slots.includes(i));
        if(missing===undefined)return turn(2);
        l.log=['Loader: no kernel','Linux: no working init found','Linux: /init found\nexec /init: No such file or directory','ld.so: cannot open libc.so'][missing];
        if(missing===2)say('Ramya   “That’s how I lost an afternoon. /init is right there. Something /init asks for is missing.”');
      },true);
      c.hint('Boot Linux, which starts /init. For this copy of /init we also packed its interpreter ld.so and the C library libc.so.');
      return;
    }
    if(l.stage===2){
      const patch=l.patch||'',fixed=patch==='load',separate=patch==='bash',test=l.tried||'';
      art('An excellent wrong answer','Ramya   “Congratulations. You fixed the bell. Now try pressing it twice.”\n\nA Toybox shell built with TinyCC answers the door, then loses the way back.',
        'fault','A pointer stored at 12 leads to a row of boxes beginning at 56.',{fixed,crash:test&&!fixed});
      c.terminal(test?(separate?'Bash: event not found\nUnmatched case · event not found\nToybox sh still exits 139':
        fixed?'ding      exit 0\nding      exit 0':'ding      exit 139\n…         no answer'):'$ ring\nding\n$ echo $?\n139');
      if(test&&!fixed)c.note(separate?'Bash saw a history event in a quoted case substitution, even in the arm we never took. It read the line before choosing a branch. Keep a separate bug report.':
        patch==='text'?'The greeting sounds better. The caller still lost its place.':'A bigger stack makes room for more mistakes. The slot is still overwritten.');
      if(l.traced)c.note('Runtime-sized array   ·   a points at 56. The compiler computes &a as 12. The slot at 12 contains 56. The copy should start where the array starts.');
      else a('trace','Trace the copy',()=>l.traced=true);
      grid(c,[['text','Change the greeting'],['stack','Grow the stack'],['bash','Try the Bash fix'],['load','Load the saved address']].map(([k,label])=>
        ['patch-'+k,label,()=>{l.patch=k;l.tried=false;},patch===k]));
      if(test&&fixed)a('install','Keep this build',()=>turn(3),true);
      else a('ring','Ring twice',()=>{
        if(!patch)return say('The shell it came with crashes. Choose one change to test.');
        l.tried=true;
        if(!fixed)l.mistakes=[...new Set([...(l.mistakes||[]),patch])];
      },true);
      c.hint('In this miniature of the ix bug, TinyCC used the address of the slot instead of the value inside. Changing how the compiler handles &a fixes this case.');
      return;
    }
    const tape=l.tape??=[],labels=['Make a pipe','Fork','Write B','Wait for child','Read B'],stream=[];
    let connected=false,child=false,sent=false,heard=false,waited=false,reading=false,waiting=false,stop='';
    for(const op of tape){
      if(stop)break;
      if(op===0){connected=true;stream.push('0   pipe ready');}
      if(op===1){child=true;stream.push('1   awake');if(!connected)stop='One inherited no pipe.';}
      if(op===2){if(!connected)stop='No pipe to write to.';else{sent=true;stream.push('0 → B');}}
      if(op===3){
        if(!child)stop='No child to wait for.';
        else if(!sent)stop='Zero waits for One. One needs Zero to send B first. Both are stuck.';
        else{waiting=true;if(!heard)stream.push('0   waiting');}
      }
      if(op===4){
        if(!child)stop='One hasn’t been born.';
        else{reading=true;if(!sent)stream.push('1   waiting for B');}
      }
      if(sent&&reading&&!heard){heard=true;stream.push('B → 1   ding!');}
      if(waiting&&heard){waited=true;stream.push('1   exit 0');}
    }
    art('A group of two','One is lonely in /home. Give Zero and One one instruction at a time. Make a shared pipe before forking. Zero sends B. One reads it and exits. Zero waits for One.',
      'pipe','Two neighbors and a metal pipe. A signal travels from Zero to One.',{connected,child,sent,heard,waited});
    c.terminal(stream.concat(stop||[]).join('\n')||'/home/1/bin/hello\n_');
    if(!waited){
      grid(c,[3,2,0,4,1].filter(i=>!tape.includes(i)).map(i=>['op-'+i,(i===4?'1  ·  ':'0  ·  ')+labels[i],()=>{
        if(stop)return say('Take back the last instruction and try a different order.');
        tape.push(i);
      }]));
      a('backspace','Erase one',()=>tape.pop());
      a('reset','Clear the tape',()=>l.tape=[]);
      c.hint('Here you choose a whole instruction at a time. Try pipe, fork, write, read, wait. Or let One start the read early and wake it by writing to the pipe.');
    }else{
      c.note('1   “Somebody heard me.”\n0   “Technically you heard me.”\n1   “We can take turns.”');
      c.input('bell','What does the bell say?',40,'fit');
      a('fit','Put the bell by the door',()=>{s.bell=s.bell?.trim()||c.books.sudo?.hello||'Hello World';c.finishLeaf();},true);
    }
  }

  // Two hands describe the same patch of ground. Keep both sets of changes.
  // The map is an invented staging of Genesis 21 and 26, not a historical map.
  const hikes=new WeakMap();
  const villages={
    E:[[1,0,'flock',2],[1,3,'flock',3],[6,4,'flock',4],[7,0,'flock',5],
      [8,2,'tree'],[6,2,'king'],[3,2,'scribe'],[2,4,'kitchen']],
    J:[[1,0,'spring','Esek'],[6,4,'spring','Sitnah'],[7,0,'spring','Rehovot'],
      [8,2,'spring','Seven'],[6,2,'tent'],[3,2,'scribe'],[2,4,'kitchen']]
  };
  const inWadi=(x,y,hand)=>x>=0&&x<9&&y>=0&&y<5&&(x!==4||y===(hand==='E'?1:3));
  function walkWadi(start,goal,hand){
    const todo=[[start]],seen=new Set([start.join()]);
    for(const path of todo){
      const [x,y]=path.at(-1);
      if(x===goal[0]&&y===goal[1])return path;
      for(const [dx,dy] of Object.values(compass)){
        const next=[x+dx,y+dy];
        if(!inWadi(...next,hand)||seen.has(next.join()))continue;
        seen.add(next.join());todo.push(path.concat([next]));
      }
    }
  }
  function wells(c){
    const {s,l,art,action:a,turn,say}=c;
    const hand=l.hand??='E',first=hand==='E',group=l.group??=[],opened=l.opened??=[];
    const sites=villages[hand],count=group.reduce((n,i)=>n+villages.E[i][3],0);
    if(!l.stage){
      const loc=l.loc??=[2,2],here=sites.findIndex(([u,v])=>u===loc[0]&&v===loc[1]);
      const [, ,type,how]=sites[here]||[],trail=hikes.get(l);
      hikes.delete(l);
      art('We · '+(first?'Abraham’s country':'Isaac’s country'),
        first?(l.oath?'Two men have sworn an oath at the well. The tamarisk has taken root. Turn to Isaac’s telling.':
          'Set seven ewes apart as witnesses for a well. Tap flocks to walk to them. Take the ewes to the king in the red cloak.')
          :(l.seven?'Water at last. The last well is called Seven. Does the other telling agree?':
            'Follow Isaac’s diggers. Look for the four wells and the tent with the striped roof. The bridge has moved.'),
          'wadi','A settlement on two banks. The copyist is at (3,2), the kitchen at (2,4), the meeting place at (6,2).',
          {sites,hand,group,opened,loc,trail,oath:l.oath,seven:l.seven});
      const labels={flock:how+' ewes',king:'Abimelek',tree:'The tamarisk',tent:'The feast',scribe:'Copyist',kitchen:'Kitchen',spring:how};
      c.note('('+loc.join(', ')+')   '+(labels[type]||'Wadi')+'   ·   '+(first?count+' ewes set apart':opened.length+' of 4 wells'));
      const travel=(x,y)=>{
        const path=walkWadi(loc,[x,y],hand);
        if(!path)return say(x===4?'Look for planks across the water.':'That’s the end of the page.');
        hikes.set(l,path);l.loc=[x,y];
      };
      for(let y=0;y<5;y++)for(let x=0;x<9;x++)c.bind('walk-'+x+'-'+y,()=>travel(x,y));
      tapArt(c,(x,y)=>{
        // People stand above their tile. A tap on a face should walk to it.
        const site=sites.find(([u,v])=>Math.abs(x-12-19*u)<10&&y>=16+14*v&&y<=39+14*v);
        const [i,j]=site||[Math.round((x-12)/19),Math.round((y-34)/14)];
        return 'walk-'+i+'-'+j;
      },true);
      steer(c,(dx,dy)=>travel(loc[0]+dx,loc[1]+dy));
      if(type==='flock'&&!l.oath)a('group',group.includes(here)?'Let these '+how+' go':'Set aside '+how,()=>{
        if(group.includes(here))l.group=group.filter(i=>i!==here);
        else{group.push(here);if(count+how>7)say('More witnesses than we have room for. Let a group go.');}
      },true);
      if(type==='king')a('oath',l.oath?'Hear the oath':'Bring the ewes',()=>{
        if(count!==7)return say('Abimelek   “I count '+count+'. Why seven?”\nAbraham   “Evidence that I dug it. It helps with the name, too.”');
        l.oath=true;
        say('Seven ewes. Two men swear. Beer-sheba gets a name. A little tree appears above the well.');
      },true);
      if(type==='tree')a('tree','Feel the trunk',()=>say(l.oath?'A drop runs down the bark. Somewhere else somebody has just struck water.':'Your hand goes straight through. The tree hasn’t been planted yet.'));
      if(type==='tent')a('feast','Sit down to eat',()=>{
        l.feast=true;say('Isaac feeds the delegation that drove him away. They swear to one another at daybreak.');
      },true);
      if(type==='spring')a('dig',opened.includes(here)?'Read the name':'Dig here',()=>{
        if(!opened.includes(here)){
          if(here!==opened.length)return say('The diggers are still at '+sites[opened.length][3]+'. Find the well at ('+sites[opened.length].slice(0,2).join(', ')+').');
          if(here===3&&!l.feast)return say('The delegation is still hungry. Visit the striped tent first.');
          opened.push(here);if(here===3)l.seven=true;
        }
        say(['Esek · Competition. Two groups of shepherds claim the water. The diggers move on.',
          'Sitnah · Conflict. A new hole. Same argument.',
          'Rehovot · Broad. For once there’s enough room. Someone says the land itself has widened.',
          'The servants found water. Isaac called the well Seven. Another origin for Beer-sheba.'][here]);
      },true);
      if(type==='kitchen')a('soup','Ask for soup',()=>{
        if(l.soup&&l.soup!==hand){l.recipe=true;say('A bowl in each telling. The cook remembers you from the other one. She slips you her recipe.');}
        else {l.soup=hand;say(first?'The cook lends you a red bowl. “Bring this back in another generation.”':'“We’re almost out. Some kid called Jacob’s bought up all the lentils.”');}
      });
      if(type==='scribe')a('scribe','Ask the copyist',()=>say(first?'“Two plus five. Or three plus four. Then go east across the upper bridge.”':'“Northwest. Southeast. Northeast. Tent. Last of all, go as far east as you can.”'));
      if(l.seven&&l.oath)a('compare','Set the two hands side by side',()=>turn(1),true);
      a('swap',first?'Unroll Genesis 26 · J':'Unroll Genesis 21 · E',()=>{
        if(loc[0]===4)return say('Finish crossing first. There might not be a bridge under your feet.');
        l.hand=first?'J':'E';
      });
      c.hint('This imaginary village combines several places. Count from (0,0) at top left. E has flocks at (1,0), (1,3), (6,4), (7,0) and the king at (6,2). In J visit (1,0), (6,4), (7,0), (6,2), (8,2). Try eating on both pages.');
      return;
    }
    if(l.stage===1){
      const slips=l.slips??=[0,0,0,0];
      art('Two explanations','The copyist has come loose from the page. Sort the scraps before she pastes them into a single account.',
        'scraps','Two scrolls. Four marked scraps move between them and the middle of the table.',{slips});
      grid(c,['A name for a well','Seven ewes','Abraham’s tree','Isaac’s feast'].map((t,i)=>['slip-'+i,t,()=>{slips[i]=(slips[i]+1)%3;},!!slips[i],['Unplaced','E · Genesis 21','J · Genesis 26'][slips[i]]]));
      a('press','Press the leaves',()=>{
        const wrong=[2,1,1,2].findIndex((n,i)=>slips[i]!==n);
        if(wrong<0)return turn(2);
        say(!slips[wrong]?'Tap a scrap to send it to E. Tap again to send it to J.':['Who named a well Seven?','The sheep went to the king with Abraham.','Which page grew a tamarisk?','Isaac entertained his old enemies.'][wrong]);
      },true);
      c.hint('In Genesis 21, seven sheep, an oath, then a tree. In 26, a feast, an oath, then news of water and the naming of a well.');
      return;
    }
    const who=s.by,kept=l.recipe?'The cook folded a recipe in with this one.':'There is a ring on the paper the size of a soup bowl.';
    art('A third hand','A narrow strip in the binding reads, “And '+who+' first touched the page marked “'+leaves[s.first||'we'][0]+'”, and left '+(s.order.length||'no')+(s.order.length===1?' light':' lights')+' on in the house.”\n\nCopyist   “How did it know where you came in?”','scraps','A modern hand under the two ancient ones.',{slips:l.slips,third:true});
    c.note(kept+' Choose the face of the well that will look out into the street.');
    for(const title of ['Oath','Seven'])a('well-'+title,title,()=>{s.well=title;c.finishLeaf();});
  }

  // The roof, the train and the sky give three different descriptions of
  // the same event. Coordinates are expressed in the selected frame.
  function morning(c){
    const {s,l,art,action:a,turn,say}=c;
    if(!l.stage){
      art('Radicalize · The first cup','A woman at the window lays a ruler along the sill. “Indulge me. Pick one thing in the universe that’s going to stay put.”',
        'kettle','A woman holds two cups under a window. A blue star shines beside a chimney.',{frame:l.frame});
      a('house','The house',()=>{l.frame='house';turn(1);});
      a('star','That blue star',()=>{l.frame='star';turn(1);});
      a('miss','Go back to bed',()=>{
        l.missed=(l.missed||0)+1;
        say(l.missed===1?'At breakfast, half a cup of tea and a warm crescent on the sill. You missed something.':'Another sunrise goes by. There are '+l.missed+' stubborn rings on the saucer.');
      });
      return;
    }
    if(l.stage===1){
      art('The train at the back of the pantry','Inside the pantry there’s a railway carriage and, at the other end, the very same pantry. The blue star passes three windows. A red spark passes two. Which is moving?',
        'train','The red spark hovers beside a roof while the blue star seems to move.',{frame:l.frame});
      c.note('The conductor is making notes on your ticket. Take a guess.');
      a('roof','The spark belongs to the house',()=>{l.bet='house';turn(2);});
      a('sky','The spark belongs to the sky',()=>{l.bet='star';turn(2);});
      return;
    }
    if(l.stage===2){
      const t=l.time||0,house=l.frame==='house',blue=house?1+t:1,red=house?5:5-t,roof=red-1;
      art('The glass roof · '+['4:00','4:15','4:30','4:45'][t],'Keep the red spark in the brass ring for four observations. The kitchen is several rooms away. The thing you asked to hold still is still doing it.',
        'lens','Eight marks on the glass. Line the ring up with the red spark.',{blue,red,roof,t,aim:l.aim});
      grid(c,Array.from({length:8},(_,i)=>['aim-'+i,String(i+1),()=>{l.aim=i;},l.aim===i]),8,'fold-ruler');
      tapArt(c,x=>'aim-'+Math.max(0,Math.min(7,Math.round((x-18)/20))));
      c.note('Blue star '+(blue+1)+'   ·   Chimney '+(roof+1)+'   ·   Red spark '+(red+1));
      a('observe','Expose the plate',()=>{
        if(l.aim!==red)return say('The ring and the red spark have to overlap. Try mark '+(red+1)+'.');
        if(t===3)turn(3);
        else l.time=t+1;
      },true);
      c.hint('Tap one of the eight numbers or the spark itself. If you fixed the house, the spark stays at six. If you fixed the star, the spark drifts left.');
      return;
    }
    if(l.stage===3){
      const house=l.frame==='house';
      art('Two plates, one morning','On the exposed plate, a wick and the humped back of a cat. Someone hung a little red lantern a handspan to the right of the chimney.',
        'lens','The red light is a lantern. A cat curls up on the roof.',{blue:house?4:1,red:house?5:2,roof:house?4:1,t:3,reveal:true});
      c.note(house?'Your house stayed put. The star went three marks to the right.':'You pinned down a star. The house moved three marks to the left.');
      c.note((l.bet==='star'?'Your guess was wrong. ':'You guessed it. ')+'On both plates, the lantern stayed exactly one mark from the chimney.');
      a('turn','Turn the plate over',()=>turn(4),true);
    }else{
      art('Breakfast','In the other frame somebody wrote, “The house sailed under my star.” Below it, somebody else wrote, “I didn’t feel a thing.”',
        'kettle','The woman and the cat share breakfast at a window bright with sunrise.',{dawn:true});
      c.note((l.missed?'You missed '+l.missed+' sunrise'+(l.missed===1?'':'s')+' getting here. ':'')+
        (c.found('book-two-cups')?'You recognize her cup. She was the one who came for tea in the other book.':'She holds out the second cup. You’re in time for this one.'));
      a('fit','Use this frame for the window',()=>{
        s.frame=l.frame;
        if(s.frames&&!s.frames.includes(l.frame))FarmLife.event('fold-both-skies','Two frames of the same morning are hanging in one window.');
        s.frames=[...new Set([...(s.frames||[]),l.frame])];
        c.finishLeaf();
      },true);
      a('repeat','Try another assumption',()=>{l.time=0;delete l.aim;turn(0);});
    }
  }

  // A writer builds up from pictures to sounds to instructions. The small
  // turtle accepts only these three fixed blocks, never code from a reader.
  function marks(c){
    const {s,l,art,action:a,turn,say}=c;
    if(!l.stage){
      const tiles=l.tiles??=[],labels=['Bee','A door','Four','A star','An eye','A sea'];
      art('A history of writing · Rebus','Mei   “The carpenter comes before sunrise. I can draw the sun. How do I draw before?”\n\nFind two pictures that sound like the missing word.',
        'rebus','Six little drawings. A bee, a door, four dots, a star, an eye and a sea.',{tiles});
      function choose(i){
        if(tiles.length===2)tiles.length=0;
        tiles.push(i);
      }
      grid(c,labels.map((label,i)=>['pic-'+i,label,()=>choose(i),tiles.includes(i)]),3);
      tapArt(c,(x,y)=>'pic-'+(Math.max(0,Math.min(2,Math.floor((x-7)/54)))+(y>51?3:0)));
      c.note(tiles.map(n=>labels[n]).join('   +   ')||'Two spaces left in the clay.');
      a('hear','Say it out loud',()=>{
        if(tiles.join()==='0,2')return turn(1);
        if(tiles.join()==='4,5'){l.saw=true;return say('I see! Mei laughs. “Keep that one. Now tell me when I should come.”');}
        say('Mei   “Try bee, then four. You can borrow the sounds and leave the pictures behind.”');
      },true);
      a('rub','Rub it out',()=>l.tiles=[]);
      return;
    }
    if(l.stage===1){
      const signs=l.signs??=[],titles=['水 · Flood','回 · Homeward','客 · Strangers','分 · Scattering'];
      art('Four seals','In the editor’s copy of Genesis, Mei has tucked little labels between the pages. Sort four episodes into their reading order. The seals are bookmarks, not ancient chapter names.',
        'seals','Four woodblock seals. Ink marks appear on the paper in reading order.',{signs});
      grid(c,titles.map((title,i)=>['mark-'+i,title,()=>{
        if(!signs.includes(i))signs.push(i);
        else signs.splice(signs.indexOf(i),1);
      },signs.includes(i),['Genesis 6–9','Genesis 32–36','Genesis 18–19','Genesis 10–11'][i]]));
      c.note(signs.map(i=>titles[i].split(' · ')[1]).join(' → ')||'Press a seal to print it. Press again to remove it.');
      a('dry','Let the ink dry',()=>{
        if(signs.join()!=='0,3,2,1')return say('Check the passage numbers. The visitors arrive after the scattering. Someone still has to get home.');
        turn(2);
      },true);
      c.hint('An adaptation of four bookmarks from Radical Contents. Read them by chapter number, earliest first.');
      return;
    }
    const code=l.code??=[],points=[[1,4]],directions=[[0,-1],[1,0],[0,1],[-1,0]];
    let heading=0,wrong=false;
    const outline=[[1,4],[1,3],[1,2],[1,1],[2,1],[3,1],[4,1],[4,2],[4,3],[4,4],[3,4],[2,4],[1,4]];
    for(const op of code){
      if(op==='R'){heading=(heading+1)%4;continue;}
      const [dx,dy]=directions[heading];
      for(let i=0;i<Number(op);i++){
        const [x,y]=points.at(-1),next=[x+dx,y+dy];
        if(next.join()!==outline[points.length]?.join()){wrong=true;break;}
        points.push(next);
      }
      if(wrong)break;
    }
    const done=!wrong&&points.length===outline.length;
    art('Writing for a machine','The cutter knows how to move ahead and turn right. Trace the whole house sign, starting at the bottom left and going up. Each side is three steps.',
      'turtle','A cutting tool traces the outline of a square house on a wooden sign.',{outline,points,heading,wrong});
    const source=code.map(x=>x==='R'?'right()':'go('+x+')');
    c.terminal((source.join('  ')||'pen_down()')+'\n'+(wrong?'Off the chalk. Take one back.':done?'Back home.':'Facing '+['up','right','down','left'][heading]+'   ·   '+(points.length-1)+' / 12'));
    if(!done)grid(c,[['one','Go 1','1'],['three','Go 3','3'],['right','Turn right','R']].map(([key,text,op])=>[key,text,()=>{
      if(wrong)return say('That last stroke runs off the board. Take it back first.');
      if(code.length>=32)return say('The strip is full. Undo some turns.');
      code.push(op);
    }]),3);
    a('undo','Undo one',()=>code.pop());
    a('clear','New strip',()=>l.code=[]);
    if(done)a('mount','Hang the sign',()=>{s.strokes=code.length;c.finishLeaf();},true);
    c.hint('This is a tiny drawing language. Go 3, turn right. Do that three times, then go 3 one last time.');
  }

  function home(c){
    const {s,l,art,action:a,turn}=c;
    const ready=s.order.length===5,older=FarmYears.future(),name=visitor(c);
    if(!ready){
      art('Keeping a promise','Mathematics   “You made it!”\nReader   “But we haven’t got you a house yet.”\nMathematics   “I didn’t ask you to get me a house.”',
        'promise','The friends are still sitting on a rug, sharing a thermos.',{company:true});
      a('sit','Sit together',()=>{
        l.sat=true;
        FarmLife.event('fold-sat','You came to sit with Mathematics before the house was there.');
        c.say('No one talks for a while. There’s a warm circle in the rug where somebody was saving you a place.');
      },true);
      a('return','Open the map',()=>c.goLeaf(''));
      return;
    }
    if(!l.stage){
      art('The inspection','The stranger takes off her shoes and sets them carefully on the step below the bell. The bell says “'+s.bell+'”.\n\nShe’s brought a level, a folding ruler and a thermos.',
        'visit','A stranger on a lamplit doorstep. A kettle starts to steam on the sill.',{frame:s.frame,order:s.order});
      c.note(l.sat?'You recognize the thermos. She was sitting with you on the rug.':'Mathematics gets down two cups and then, thinking better of it, the entire cupboard.');
      a('invite','Make room at the table',()=>turn(1),true);
      a('inspect','Show her around',()=>c.say('She tries the '+s.well+' side of the well, walks '+s.op+' the stairs, and counts '+s.strokes+' instructions in the grain of the door.'));
      return;
    }
    if(l.stage===1){
      art('The Book · A receipt','The Book   “I’m billing the author.”\nAuthor   “For what?”\nThe Book   “For the extra reader. '+s.by+' has been living in here.”',
        'inside','Visitors at a long table around an open book. One warm chair waits.',{frame:s.frame,recipe:s.paths.we?.recipe});
      c.note(s.order.map(k=>leaves[k][0]).join(' → '));
      c.note((s.paths.sudo?.mistakes?.length?'Someone carefully saved your '+s.paths.sudo.mistakes.length+' mistaken repairs. ':'')+
        (s.paths.we?.recipe?'The cook’s recipe was legible. Supper is lentil soup. ':'')+
        (s.paths.writing?.saw?'Below the bill, an eye and a sea. ':'')+
        (s.formal?'Signed at the bottom with a slightly wobbly S.':'A line for a signature and, underneath, space for another.'));
      c.input('message','Leave a line under the chair',170,'stay');
      a('stay','Stay for supper',()=>{
        s.message=s.message?.trim()||'I’ll be here.';
        s.signed=name;s.signedAge=age();s.complete=true;
        c.finish('In Axiom S, you made an address in the Void. Somebody kept your place.');
        turn(2);
      },true);
      return;
    }
    const later=older&&s.signedAge<28;
    art('Axiom S · Support',later?'Luna runs her hand under the seat. Whoever turned these pages years ago must have known she would.':s.signed===name?
      'The stranger folds up her ruler. “I came to see what was holding the place up.”\n\nShe takes a picture of everybody at the table.':'The stranger has come back. She says somebody else used to sit in your chair.',
      'inside','Lamplight on a crowded table. A cat sleeps beneath the chair.',{frame:s.frame,recipe:s.paths.we?.recipe,photo:true});
    c.note('The photograph is tucked inside Burn Math Class. On the back, Mathematics wrote “Axiom S. Suppose you will be here.” Below that, in the stranger’s hand, “You were.”');
    c.note('In '+s.signed+'’s hand   “'+s.message+'”');
    if(later&&!s.answer){
      c.input('replyDraft','Write underneath',170,'reply');
      a('reply','Leave the paper in place',()=>{
        s.answer=s.replyDraft?.trim()||'I found you.';
        FarmLife.event('fold-answer','Luna wrote back under the chair in the Void.');
      },true);
    }else if(s.answer)c.note('Underneath, in Luna’s hand   “'+s.answer+'”');
    if(s.frames?.length===2)a('frames','Open both windows',()=>c.say('For a second the house holds still and the sky holds still too. Then the cat walks across both windows.'));
    if(!s.answer&&s.signedAge<28&&!older)c.note('Try this chair again when Luna is twenty-eight.');
    a('return','Back to the map',()=>c.goLeaf(''));
    c.path('math','Open Burn Math Class');
    c.path('school','Bring the story to school');
  }
  function embark(){
    const books=FarmLife.get('books',{}),fold=books.fold??={};
    fold.leaf=fold.order?.includes('math')?'sea':'math';
    fold.page=fold.paths?.[fold.leaf]?.stage||0;
    FarmLife.set('books',books);
    FarmBooks.open('fold');
  }
  FarmLife.register({fold:()=>FarmBooks.open('fold'),'wind-ferry':embark});
  return {read};
})();
