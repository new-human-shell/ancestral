/* A collection of things the children are allowed to break. Neither a
   machine nor an experiment has to be put back the way you found it. */
'use strict';
window.FarmExperiments=(()=>{
  const {get,set,event,show,scene,text,fine,open,canvas,animate}=FarmPage;
  const ink='#242335',night='#1b3443',green='#235055',blue='#6595ab',mint='#9ae4c7',red='#e16655',
    sand='#f6bd65',cream='#fff1c8',walnut='#874233';
  const clockColors=[mint,sand,'#e69abb','#abbdfe','#f78d62','#a9d579'];
  const pad=(labels,cls='')=>'<div class="nhs-pad '+cls+'">'+labels.map((l,i)=>'<button type="button" data-cell="'+i+'">'+esc(l)+'</button>').join('')+'</div>';
  const key=(root,fn)=>root.querySelectorAll('[data-cell]').forEach((b,i)=>{b.onclick=()=>fn(i,b);});
  const mark=(b,on)=>b.setAttribute('aria-pressed',String(on));
  const h=s=>'<p class="nhs-sub">'+esc(s)+'</p>';
  const desk=()=>FarmDesk.summary();
  const save=(k,obj)=>set('experiment.'+k,obj);
  const read=(k,def)=>get('experiment.'+k,def);
  function waves(){
    const q=read('clocks',{cycles:[5,6,7,8,9,10],stopped:false,tick:0});
    const root=show('Six pendulums',canvas(174,96,'Six pendulums swinging at independently adjustable speeds')+
      pad(q.cycles.map(String),'nhs-pitch')+'<output class="nhs-gauge"></output>'+
      fine('Tap a number to change how many swings it makes in a minute. The brass rail holds all six.')+
      (get('guestTeacher')==='Nellie'?text('Nellie has taken the clocks off the wall. There is just enough room for a drawing that goes all the way around the building.'):''),
      [[q.stopped?'Release':'Catch the rail',()=>{q.stopped=!q.stopped;save('clocks',q);waves();},'pause'],
       ['Start them together',()=>{q.tick=0;q.stopped=false;save('clocks',q);waves();},'restart'],
       ['Move ahead one second',()=>{q.tick=(q.tick+1)%60;q.stopped=true;save('clocks',q);waves();},'step'],
       ['Write something in chalk','questions','chalk'],['Take these numbers to the loom',()=>{
         const w=q.cycles.concat(q.cycles.slice(0,2));
         const bits=Array.from({length:64},(_,j)=>Math.sin(w[j%8]*(1+(j>>3))*Math.PI/8)>.001?'1':'0').join('');
         const b=get('books',{});if(b.workshop?.draft)set('wrapBeforeDuet',b.workshop.draft);
        b.workshop={...b.workshop,draft:bits,page:0,rows:0};set('books',b);open('workshop');
       },'weave']]);
    const label=root.querySelector('output'),start=q.tick;
    key(root,(i,b)=>{q.cycles[i]=(q.cycles[i]%12)+1;b.textContent=q.cycles[i];save('clocks',q);});
    animate(root,({rect:r,ellipse:e},n,d)=>{
      const {line,text:stamp,box}=FarmPlacesArt.kit(d.canvas);
      if(!q.stopped)q.tick=(start+n/8)%60;
      r(0,0,174,96,night);box(3,6,168,6,walnut,ink,sand);
      for(let j=16;j<90;j+=10)r(4,j,166,1,green);
      const phase=q.cycles.map(v=>2*Math.PI*(q.tick*v/60));
      for(let i=0;i<6;i++){
        const x=17+i*28,k=phase[i],l=Math.min(61,15+1050/(q.cycles[i]*q.cycles[i]));
        const a=.25*Math.cos(k),u=x+l*Math.sin(a),v=11+l*Math.cos(a);
        line(x,10,u,v,cream);e(x,10,2,2,sand);e(u,v,6,6,ink);e(u,v,5,5,clockColors[i]);e(u-1,v-2,2,1,cream);
        stamp(x,85,String(q.cycles[i]),clockColors[i]);
      }
      const together=phase.every(a=>Math.cos(a-phase[0])>.993);
      label.textContent=Math.floor(q.tick)+' s'+(together?'   ·   together':'');
      if(q.tick>1&&together&&new Set(q.cycles).size>=3)event('nhs-wave','Six different clocks, just for a moment, agreed.');
    },125);
  }

  function race(){
    const s=read('race',{a:0,b:1,rise:2,mass:1,tries:0});
    const shapes=['ball','hoop','disk'],inertia=[.4,1,.5];
    const alter=(k,n)=>()=>{s[k]=(s[k]+1)%n;save('race',s);race();};
    const root=show('Two tracks of wood',canvas(166,108,'Two ramps with a ball, disk, or hoop on each track')+
      '<output class="nhs-gauge">A   ·   B</output>'+fine('Same size. Same slope. They roll without slipping.'),[
        ['Let go of both',release,'go'],['A  ·  '+shapes[s.a]+'  ·  '+[1,2,10][s.mass]+' kg',alter('a',3),'shape-a'],
        ['B  ·  '+shapes[s.b]+'  ·  1 kg',alter('b',3),'shape-b'],
        ['Change A’s mass',alter('mass',3),'mass'],['Raise the high end  ·  '+[5,10,15,20][s.rise]+'°',alter('rise',4),'incline'],
        ['Leave a question','questions','question']
      ]);
    let start=null,last=0;
    const out=root.querySelector('output');
    function release(){start=last;s.tries++;save('race',s);}
    const halfG=4.905*Math.sin([5,10,15,20][s.rise]*Math.PI/180);
    const lengths=[s.a,s.b].map(k=>Math.sqrt((1+inertia[k])/halfG));
    animate(root,({rect:r,ellipse:e},n,d)=>{
      const {line,text:stamp}=FarmPlacesArt.kit(d.canvas);
      last=n;
      const time=start===null?0:start<0?Infinity:(n-start)*.025;
      r(0,0,166,108,'#253346');
      const angle=[5,10,15,20][s.rise]*Math.PI/180;
      const dist=113*Math.cos(angle),rise=113*Math.sin(angle);
      for(let i=0;i<2;i++){
        const floor=52+i*54,tt=Math.min(time,lengths[i]),f=(tt/lengths[i])**2;
        const x=23+dist*f,y=floor-9-rise*(1-f);
        const k=i?s.b:s.a,col=i?mint:sand;
        stamp(7,floor-26,i?'B':'A',cream);
        line(22,floor-2-rise,22+dist,floor-2,walnut,3);line(22,floor-2-rise,22+dist,floor-2,sand);
        line(23+dist,floor-21,23+dist,floor-2,cream);r(23+dist,floor-21,13,6,red);
        e(x,y,7,7,ink);e(x,y,6,6,col);
        if(k===1)e(x,y,4,4,'#253346');
        if(k===0)e(x-2,y-2,2,2,cream);
        const a=113*f/6;
        line(x,y,x+5*Math.sin(a),y-5*Math.cos(a),k===1?cream:walnut);
      }
      if(start!==null&&start>=0&&time>=Math.max(...lengths)){
        out.textContent='A   '+lengths[0].toFixed(3)+' s   ·   B   '+lengths[1].toFixed(3)+' s'+
          (s.a===s.b&&s.mass?'\nNellie quietly takes the weights off again. “So I can have my pennies back.”':'');
        if(s.a===s.b&&s.mass)event('nhs-coins','Nellie won a race and lost a race and got her pennies back at the same time.');
        start=-1;
      }

    },40);
  }

  // A six-key machine. Each cell consists of three physical switches. The
  // same tape drives a loom, a small game and the instrument in the hall.
  const ops=['→','↓','←','↑','✳','↷','□','■'];
  const names=['east','south','west','north','stamp','turn','wait','end'];
  const seed=()=>({code:[4,0,4,0,4,1,4,1,4,2,4,7],names:[...names],broken:false,slot:0});
  function machine(){
    const name=read('student','Pip'),state=read('device.'+name,seed());
    return {s:state,name,store:()=>save('device.'+name,state)};
  }
  function trace(s){
    let x=1,y=1,angle=0,bits=Array(64).fill(0),moves=[];
    const frame=pc=>({x,y,angle,pc,bits:bits.join('')});moves.push(frame(-1));
    if(!s.broken)for(const [pc,op] of s.code.entries()){
      if(op===4)bits[y*8+x]^=1;
      else if(op===5)angle=(angle+1)%4;
      else if(op<4){
        const k=(op+angle)%4;
        x=(x+8+[1,0,-1,0][k])%8;y=(y+8+[0,1,0,-1][k])%8;
      }
      moves.push(frame(pc));if(op===7)break;
    }
    return moves;
  }
  function grid(a,frame,x0,y0,size=9){
    const {r,box}=a;
    box(x0-3,y0-3,size*8+5,size*8+5,ink,blue);
    for(let i=0;i<64;i++){
      const x=x0+i%8*size,y=y0+(i>>3)*size;
      r(x,y,size-1,size-1,frame.bits[i]==='1'?mint:green);
    }
    r(x0+size*frame.x+1,y0+size*frame.y+1,size-3,size-3,red);
    r(x0+size*frame.x+2,y0+size*frame.y+2,2,2,cream);
  }
  function tiny(){
    const {s,name,store}=machine(),tape=trace(s);
    const root=show(name+'’s computer',canvas(166,88,'Eight by eight screen, instruction address and three bits')+
      '<div class="nhs-program">'+s.code.map((op,i)=>'<button type="button" data-op="'+i+'">'+ops[op]+' '+esc(s.names[op])+'</button>').join('')+'</div>'+
      fine(s.broken?'No light. No sound. Someone has removed a part.':'Tap any word to change the instruction. Edges wrap. A turn rotates all the arrows that follow.'),[
        [s.broken?'Open the case':'Run from the top',()=>{if(s.broken)return open('insides');step=0;running=true;},'run'],
        ['One instruction',()=>{running=false;step=(step+1)%tape.length;},'step'],
        window.FarmSpool&&['Slide in the school disk','spool','spool'],
        ['Lift the lid','insides','case'],['Use these marks as a game','tiny-game','play'],
        ['Put a new word on a key',()=>vocabulary(0),'word'],
        ['Another desk',()=>{const children=['Pip','Ari','Lin','Ada','Nellie'];save('student',children[(children.indexOf(name)+1)%children.length]);tiny();},'child']]);
    const buttons=[...root.querySelectorAll('[data-op]')];
    for(const [i,b] of buttons.entries())b.onclick=()=>{s.code[i]=(s.code[i]+1)%8;s.slot=i;store();tiny();};
    let running=false,step=0;
    animate(root,(_,n,d)=>{
      const a=FarmPlacesArt.kit(d.canvas),{r,text:stamp}=a;
      r(0,0,166,88,night);
      if(s.broken){stamp(83,42,'NO POWER',sand);return;}
      if(running&&n%3===0){
        if(step<tape.length-1)step++;
        else {running=false;event('nhs-boot',name+' ran a program. Twelve little words and a red dot.');}
      }
      const f=tape[step],i=f.pc,word=s.code[Math.max(0,i)];
      grid(a,f,10,9);
      stamp(125,13,'STEP '+step,cream);stamp(125,32,word.toString(2).padStart(3,'0'),mint,2);
      stamp(125,58,names[word].toUpperCase(),cream);stamp(125,71,String(f.angle*90),sand);
      buttons.forEach((b,j)=>b.classList.toggle('on',j===i));
    },105);
  }
  function vocabulary(i){
    const {s,name,store}=machine();
    const root=show('A language for '+name,text(ops[i]+'  ·  '+names[i]+'  ·  '+i.toString(2).padStart(3,'0'))+
      '<input type="text" maxlength="10" aria-label="A word for this instruction" value="'+escAttr(s.names[i])+'">'+fine('The switches will keep doing what they do when you change their names.'),[
      ['Give it this name',()=>{const word=root.querySelector('input').value.trim();if(word){s.names[i]=word;store();}tiny();},'rename'],
      ['Next word',()=>vocabulary((i+1)%8),'next']
    ]);
  }
  function insides(){
    const {s,store}=machine(),i=s.slot;
    const root=show('Behind the screen',h('Memory cell '+(i+1))+
      pad([4,2,1].map(b=>String(+(!!(s.code[i]&b)))))+
      '<div class="nhs-console">'+s.code.map(n=>n.toString(2).padStart(3,'0')).join(' ')+'</div>'+
      text(s.broken?'The battery is sitting beside the board.':'Three wires choose a word. This one means “'+s.names[s.code[i]]+'”.')+
      (desk().schoolParcel?fine('The night van left Pip’s offline copy of ix. It fits on the corner of the desk.'):''),
      [['Next cell',()=>{s.slot=(i+1)%12;store();insides();},'next-cell'],
       [s.broken?'Put the battery back':'Pull the battery out',()=>{s.broken=!s.broken;store();insides();},'battery'],
       ['Close the case','tiny','close-case'],['Go further down','gates','gates'],desk().schoolParcel&&['Boot ix','sudo','ix']]);
    key(root,j=>{s.code[i]^=4>>j;store();insides();});
  }
  function game(){
    const {s,name,store}=machine();
    if(s.broken)return scene('No picture','The noise in the room turns out to be the fan at somebody else’s desk.',[['Open the case','insides']]);
    const board=trace(s).at(-1).bits.split('');
    if(!board.includes('1'))return scene('An empty sky','“We forgot to put any stars in.”',[['Stamp a few stars','tiny']]);
    const goal=board.filter(x=>x==='1').length;
    let x=0,y=0,moves=0,remaining=goal;
    const root=show(name+'’s sky',canvas(166,88,'Red cursor and a scatter of stars from the program')+
      pad(['←','↑','↓','→'])+'<output aria-live="polite"></output>'+fine('Visit every light. A step off the edge brings you in on the other side.'),[
        ['Play again','tiny-game','again'],['Edit the sky','tiny','edit']]);
    const a=FarmPlacesArt.kit(root.querySelector('canvas')),out=root.querySelector('output');
    function paint(){
      const i=x+8*y;
      if(board[i]==='1'){remaining--;board[i]='0';}
      a.r(0,0,166,88,night);grid(a,{x,y,bits:board.join('')},10,9);
      a.text(124,24,'STARS',cream);a.text(124,36,String(remaining),sand,2);
      a.text(124,60,'STEPS '+moves,mint);
      if(remaining)out.textContent=remaining+' of '+goal+' left';
      else{
        const layout=s.code.join('');
        s.best=s.layout===layout?Math.min(s.best,moves):moves;s.layout=layout;store();
        out.textContent='All the lights went out. Best walk through this sky: '+s.best+' steps.';
        event('nhs-sky','Someone made a game. Someone else stayed to finish it.');
      }
    }
    key(root,i=>{if(!remaining)return;x=(x+[7,0,0,1][i])%8;y=(y+[0,7,1,0][i])%8;moves++;paint();});paint();
  }

  // A mechanical sequencer. Gear teeth determine the paper's speed, gear
  // count the direction. The child's work in the classroom can supply the roll.
  const sizes=[8,12,16,24];
  function musicBox(note=''){
    const s=read('box',{gears:[0,1,1],hole:-1});
    const a=sizes[s.gears[0]],c=sizes[s.gears[2]],right=a*2===c;
    const root=show('The last music box',canvas(168,84,'Cutaway of a music box with a hand crank and three gears')+
      pad(s.gears.map((j,i)=>(i===1&&s.hole===1?'–':String(sizes[j]))))+
      text(note||'The handle turns twice. The paper should come all the way around exactly once, in the same direction.')+
      fine('Change the number of teeth. The little red tooth marks where you started.'),[
        ['Wind twice',wind,'wind'],[s.hole===1?'Refit the middle wheel':'Remove the middle wheel',()=>{s.hole=s.hole===1?-1:1;save('box',s);musicBox();},'idler'],
        window.FarmSpool&&['A bird on a wire','spool-bird','spool'],
        get('musicBox')&&['Punch a paper roll','duet-table','punch'],['Look at the scraps','scraps','scraps']
      ]);
    key(root,i=>{s.gears[i]=(s.gears[i]+1)%4;if(i===1)s.hole=-1;save('box',s);musicBox();});
    let start=null,last=0;
    function wind(){start=last;}
    animate(root,(_,n,d)=>{
      last=n;
      const kit=FarmPlacesArt.kit(d.canvas),{r,line,box,e,text:stamp}=kit;
      const f=start===null?0:Math.min(1,(n-start)/40),angle=4*Math.PI*f;
      box(0,0,168,84,night,walnut,sand);
      const teeth=s.gears.map(i=>sizes[i]),radius=teeth.map(j=>j*.78+2);
      const sum=radius.reduce((u,v)=>u+v,0);
      let x=83-sum;
      r(4,35,160,8,ink);
      for(let i=0;i<3;i++){
        x+=radius[i];
        if(i!==1||s.hole!==1){
          const rad=radius[i],phase=angle*a/teeth[i]*(i===1?-1:1)+(i===1?Math.PI/teeth[i]:0);
          const col=i===1?mint:sand;
          e(x,39,Math.round(rad-1),Math.round(rad-1),walnut);e(x,39,Math.round(rad-3),Math.round(rad-3),ink);
          for(let j=0;j<teeth[i];j++){
            const theta=phase+j*2*Math.PI/teeth[i],u=Math.sin(theta),v=-Math.cos(theta),edge=j===0?red:col;
            line(x+u*(j%(teeth[i]/4)===0?0:rad-3),39+v*(j%(teeth[i]/4)===0?0:rad-3),x+u*rad,39+v*rad,edge,2);
          }
          e(x,39,3,3,col);r(x,38,1,3,ink);
          stamp(x,69,String(teeth[i]),cream);
        }else e(x,39,2,2,blue);
        x+=radius[i];
      }
      stamp(84,7,'TURNS  '+Math.floor(f*2),cream);
      if(start!==null&&f===1){
        start=null;
        if(s.hole===1)return musicBox('“The little one doesn’t even do anything.” Ada points to the motionless paper.');
        if(!right)return musicBox('The paper made '+(2*a/c).toFixed(2)+' turns. '+(2*a>c?'A few notes play twice.':'The last notes are still inside.'));
        set('musicBox',true);event('nhs-mechanism','Ada changed the middle gear three times. The song was always exactly as long.');
        duet();
      }
    },38);
  }
  let music;
  function duet(){
    const classroom=get('books',{}).school||{},built=get('musicBox');
    let tune=get('paperRoll',classroom.song||'10100110');
    const root=show('A piece of paper','<div data-score="mute"></div>'+canvas(174,64,'A punched strip travels under eight brass pins')+
      pad(Array.from(tune,(_,i)=>String(i+1)),'nhs-board')+fine('Press a number to punch or patch the paper. Mark takes the spaces in between.'),[
      ['Turn the handle',play,'listen'],
      built?['Use it for the school bell',()=>{
        set('bellSong',tune);event('nhs-bell','The end of the school day sounds like something we made.');
        scene('Dismissal','The first time it rings, nobody leaves. They all want to do the part that comes in the gaps.',[['Walk into the hall','annex'],['Punch another strip','duet-table']]);
      },'hang']:['Fix the mechanism','music-box','fix'],
      classroom.song&&['Use Mark’s classroom rhythm',()=>{set('paperRoll',classroom.song);duet();},'lesson'],
      ['Weave the two parts',()=>{
        const b=get('books',{}),other=Array.from(tune,x=>x==='1'?'0':'1').join('');
        if(!get('wrapBeforeDuet')&&b.workshop?.draft)set('wrapBeforeDuet',b.workshop.draft);
        b.workshop={...b.workshop,draft:(tune+other).repeat(4),page:0,rows:0};set('books',b);open('workshop');
      },'loom']
    ]);
    const cells=[...root.querySelectorAll('[data-cell]')];
    cells.forEach((b,i)=>mark(b,tune[i]==='1'));
    key(root,(i,b)=>{tune=tune.slice(0,i)+(tune[i]==='1'?'0':'1')+tune.slice(i+1);set('paperRoll',tune);mark(b,tune[i]==='1');});
    let launch=-1,last=0,prev=-1;
    function play(){
      try{
        const Ctx=window.AudioContext||window.webkitAudioContext;
        if(Ctx){music??=new Ctx();if(music.state==='suspended')music.resume().catch(()=>{});}
      }catch{}
      launch=last;prev=-1;
    }
    animate(root,(_,n,d)=>{
      last=n;
      const {r,e,box,line}=FarmPlacesArt.kit(d.canvas);
      box(0,0,174,64,night,ink,sand);box(4,10,166,44,cream,walnut,sand);
      const tick=launch<0?-1:Math.floor((n-launch)/5),step=tick<0||tick>=16?-1:tick%8;
      for(let i=0;i<8;i++){
        const x=17+20*i,v=tune[i]==='1',y=v?23:41;
        r(x-2,13,4,3,walnut);r(x-2,48,4,3,walnut);
        if(i===step)r(x-8,17,16,30,v?sand:mint);
        e(x,y,4,4,ink);e(x,y,3,3,night);
        line(x,3,x,step===i?y:11,red,2);
      }
      if(tick===prev||step<0)return;
      prev=tick;
      if(music?.state!=='running'||document.hidden)return;
      const osc=music.createOscillator(),amp=music.createGain(),t=music.currentTime;
      osc.frequency.value=[330,392,494,587,523,440,392,294][step]*(tune[step]==='1'?1:.5);
      amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(.095,t+.012);
      amp.gain.exponentialRampToValueAtTime(.0001,t+.34);
      osc.connect(amp);amp.connect(music.destination);osc.start(t);osc.stop(t+.35);
    },52);
  }
  function scraps(){
    const bunny=get('loomRoom',{}).orders?.[0]?.cloth;
    const sample=bunny||get('wrapPattern'),last=get('wrapBeforeDuet');
    const root=show('Small enough to keep',canvas(160,72,'Samples of the last wrap beside the punched strip')+text(bunny?
      'Ada has saved a strip from the order Mei filled for her. “If you make a pocket, I can give you one of my rocks.”':sample?
      'Ada has been making tiny pockets. “For when your best rock is too big for your regular pocket.”':'Somebody cut an empty square out of the middle of a piece of graph paper.'),
      [sample&&['Sew a pocket',()=>{set('sewnPocket',sample);event('nhs-pocket','We made a pocket out of the first wrap.');scene('One extra pocket','The pattern runs right across the seam. Nobody else knows it’s there.',[['Put a book in it','lending']]);},'sew'],
      ['Sketch a wrap','workshop','draw'],['The cutting table at Optimal','optimal-studio','optimal'],last&&['Bring back my earlier pattern',()=>{
        const b=get('books',{});b.workshop={...b.workshop,page:0,draft:last,rows:0};set('books',b);open('workshop');
      },'restore'],['Unwrap the parcel','school-parcel','parcel']]);
    animate(root,(_,n,d)=>{
      const {r,box,line}=FarmPlacesArt.kit(d.canvas);r(0,0,160,72,walnut);
      for(let i=0;i<9;i++)r(0,8*i,160,1,ink);
      box(9,7,60,59,cream);box(84,10,64,52,sand);
      for(let j=0;j<64;j++){
        r(15+(j%8)*6,12+(j>>3)*6,5,5,sample?sample.colors[+sample.design[j]]:sand);
        if(get('paperRoll','10100110')[j%8]===(j%16<8?'1':'0'))r(92+(j%8)*6,16+(j>>3)*5,5,4,green);
      }
      line(80,6,127,33,cream);line(80,5,127,32,blue);
    },0);
  }
  function parcel(){
    const summary=desk(),loom=FarmGame.inspect().area==='bindery',delivered=loom?summary.loomParcel:summary.schoolParcel;
    scene('The night van',delivered?loom?'A folded piece of graph paper from Mei. Someone has drawn a blue rabbit over eight squares.':'Pip’s computer club sent back the tiny operating system. It works without a signal.':
      'A van makes the rounds after the shops close. Somebody’s been leaving things behind.',[
        delivered&&[loom?'Trace Mei’s rabbit':'Turn it on',()=>{
          if(loom){
            const b=get('books',{});b.workshop={...b.workshop,page:0,rows:0,palette:0,draft:'0010010001100110011001100111111011111111110110110110011000111100'};set('books',b);open('workshop');
          }else open('sudo');
        },'parcel-open'],['Take the night shift','night-dispatch','night-dispatch']
      ]);
  }

  // Marginalia are fictional. Who last had a book is part of this copy.
  const cards=[
    ['Burn Math Class','Jason Wilkes','A textbook that begins with the people inventing the subject.','Nellie',['“I don’t think you can call it a staircase until somebody gets somewhere.”','A tiny landing has been drawn between two pages.'],'math'],
    ['Sudocode','Jason Wilkes','A way of getting from nothing to a machine you can argue with.','Pip',['“It says the computer did exactly what I told it to. I have a witness who says I meant something else.”','A second copy came back with all the mistakes circled. They made a book of those, too.'],'sudo'],
    ['We · The Nameless','Jason Wilkes','Two accounts were telling the story at once.','Ramya',['“Which one did you leave out?”','There are two identical library cards. The dates disagree.'],'we'],
    ['Radicalize','Jason Wilkes','A cup of tea and an entire morning in which to be wrong.','Ari',['“Why on earth did you say there was a right end to start reading at?”','The last page has been checked out separately.'],'radical'],
    ['The Elements','Euclid','What can you build if you start with almost nothing?','Lin',['“I can make a circle with a piece of string. Where did he get a perfect piece of string?”','A drawing compass came back in the sleeve. Now there’s a hole through nineteen pages.'],'waves'],
    ['On Growth and Form','D’Arcy Thompson','A page full of grids. A fish changes shape as the paper stretches.','Ada',['“So I can do it to a rabbit?”','An extremely long rabbit has been left on the loom.'],'workshop'],
    ['The Faraday lectures','Michael Faraday','A candle, a saucer and the idea of spending a winter looking at one thing.','Mei',['“Who decided when the lecture was supposed to end?”','The custodian has stopped putting the chairs away.'],'clocks'],
    ['The other side of the alphabet','A succession of first graders','A way of sending a message to somebody who has never met you.','Luna',['“I can read it. I just can’t say it yet.”','You can now get a library card by drawing your name.'],'writing']
  ];
  const returns=()=>get('loanHistory',[]);
  const loan=()=>get('loan',null);
  function lending(page=0){
    const records=returns(),start=page*4;
    const root=show('Library cards',canvas(160,46,'Two crowded shelves with one conspicuous gap')+
      '<div class="nhs-cards">'+cards.slice(start,start+4).map(([title,author],i)=>'<button type="button" data-cell="'+(start+i)+'">'+esc(title)+'<small>'+esc(author)+
        (loan()===start+i?' · Out with you':records.includes(start+i)?' · Returned':'')+'</small></button>').join('')+'</div>',[
        ['Other side of the room',()=>lending(1-page),'other'],['Returns desk','returns','return'],
        get('discoveries',[]).includes('book-fold')&&['A visitor left this here',()=>FarmBooks.open('fold'),'fold']]);
    key(root,i=>card(start+i));
    animate(root,(_,n,d)=>{
      const a=FarmPlacesArt.kit(d.canvas);a.r(0,0,160,46,walnut);
      FarmAnnexArt.shelf(a,14,44,2);FarmAnnexArt.shelf(a,90,44,2);
      if(loan()!==null)a.r(17+(loan()%4)*13+76*page,30,6,10,ink);
    },0);
  }
  function card(i){
    const [title,author,origin,friend,story,route]=cards[i],read=returns().includes(i);
    show(title,h(author)+text(origin)+'<div class="life-paper">'+fine('An argument in the margin · '+friend)+text(story[0])+
      (read?text(story[1]):'')+'</div>'+fine(loan()===i?'Last borrowed by you':read?'Returned to '+friend:'Last borrowed by '+friend),[
      [route==='clocks'?'Follow the custodian':'Open it',()=>open(route),'read'],
      loan()===null?['Take this copy',()=>{set('loan',i);checkout();},'check']:['Visit the returns desk','returns','desk'],
      ['Back to the shelf',()=>lending(i>>2),'back']
    ]);
  }
  function checkout(){
    const i=loan(),records=returns();
    if(i===null)return scene('Nothing due',records.length?'The last person who put a book back wrote an extra line in the margin.':'A leaf is keeping somebody’s place.',[
      ...records.slice(-3).reverse().map(index=>[cards[index][0],()=>card(index),'record-'+index]),['Pick out a book','lending','choose']]);
    const [title,, ,person,story,route]=cards[i];
    scene(title,get('sewnPocket')?'Just fits in the pocket Ada sewed.':'A small piece of paper is sticking out of it. “Please return to '+person+' when you are finished.”',[
      ['Open the book',()=>open(route),'book'],['Hand it to '+person,()=>{
        set('loanHistory',[...records.filter(n=>n!==i),i]);set('loan',null);
        event('nhs-lent-'+i,person+' added something to '+title+'.');
        scene('The next reader',story[1],[['Look at the card',()=>card(i),'card'],['See another shelf',()=>lending(i>>2),'shelf']]);
      },'give']
    ]);
  }
  FarmLife.register({waves,race,tiny,insides,'tiny-game':game,'duet-table':duet,'music-box':()=>musicBox(),scraps,
    'school-parcel':parcel,lending:()=>lending(0),'lending-more':()=>lending(1),returns:checkout});
  return {trace,loanTitle:()=>loan()===null?'':cards[loan()][0]};
})();
