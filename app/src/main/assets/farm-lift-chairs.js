/* Music for putting out chairs. One crank moves both little dollies.
   It reaches the other end of a wall several years away. */
'use strict';
window.FarmLiftChairs=(()=>{
  const G=()=>FarmLift,A=()=>FarmLiftArt,H=()=>FarmLiftRoom;
  const M=()=>FarmLiftMoves;
  const names=['Up','Right','Down','Left','Red ↻','Red ↺','Blue ↻','Blue ↺'];
  const full=['Up','Right','Down','Left','Red clockwise','Red counterclockwise','Blue clockwise','Blue counterclockwise'];
  const key=q=>q.a*32+q.b;
  const tag=q=>key(q[0])*1024+key(q[1]);
  function roll(g,q,n){
    if(n<0||n>7||!Number.isInteger(n))return null;
    const x=M().apply(g[0],q[0],n),y=M().apply(g[1],q[1],n);
    return x||y?[x||q[0],y||q[1]]:null;
  }
  const both=g=>g.map(t=>t.initial);
  const won=(g,q)=>g.every((p,j)=>M().won(p,q[j]));
  function solve(g,start=both(g)){
    if(won(g,start))return '';
    const seen=new Set([tag(start)]),tree=[{q:start}];
    for(let i=0;i<tree.length;i++)for(let n=0;n<8;n++){
      const q=roll(g,tree[i].q,n);
      if(!q||seen.has(tag(q)))continue;
      if(won(g,q)){
        let text=String(n);
        for(let j=i;j;j=tree[j].from)text=tree[j].n+text;
        return text;
      }
      seen.add(tag(q));tree.push({q,n,from:i});
    }
    return null;
  }
  function replay(g,tape){
    let q=both(g);
    for(const n of tape){
      q=roll(g,q,Number(n));if(!q)return null;
    }
    return q;
  }

  const rooms=[
    ["...../.G#../.G.R./...B.","..G../R.G../B#.../..#.."],
    ["....G/.#..G/.#..R/....B","...../....G/..R#G/..B#."],
    ["..#.G./....G./.#..../.RB.#.",".#..../G...../G...../..#.RB"],
    ["....G#/....G./....../.....R/..#..B","RB..../...#../##..../.##..G/#....G"],
    ["..RB../...#.#/G...../G...#./#.....","....../.#.#../.....G/.R#..G/.B..#."]
  ];
  const chapter=[
    ['In the doorway',
      'Thirteen years apart, a rail runs through two rooms. Orla gives you the crank. “When the first one reaches a wall, the other one can go a bit further.”',
      'The piano reaches the lift. In the gym, somebody unlatches the side door with an elbow. A whole lot of folding chairs come in.',
      'Run them left until they’re both against a wall. Then look at the green marks.'],
    ['An extra row',
      'The second time the door opens, you can see why nobody has come out to tell them where to put the chairs. Everybody’s up on the stage.',
      'A woman has come in holding a sheet of music in front of her like a tray. Somebody’s drawn a seating plan on the back.',
      'Red and blue turns move the named end. The other end stays still.'],
    ['Three at the back',
      'Someone in the hall has asked for three seats together. When the rail under the piano goes across the floor a whole row of chairs rolls in behind it.',
      'At the end of the row there’s a small gap. People go round it as if somebody were already sitting there.',
      'An end needs both squares in the turn to be clear. There’s a turn only the piano can make.'],
    ['The long rehearsal',
      'There’s a piano on stage in the gym, too. The girl on the bench plays the last four notes. Lifts her hands. Puts them down again.',
      'You remember what it was like to have a folding chair in one hand and a jacket in the other. Trying to arrange yourself so you could get a look at her face without her seeing you.',
      'Match the letters on the far side of each board. A turn can leave one pair pointing the other way.'],
    ['Last one out',
      'All the seats are out now except the one on the trolley. Every time you put it where it belongs, the piano in the other room rolls back across the threshold.',
      'It fits. One wheel of the piano touches the back foot of the very last chair. In the little place where the two rooms come together you can hear someone counting.',
      'When both fit at once, let the catch down.']
  ];
  const read=i=>rooms[i].map(s=>M().read(s,'',false,i>=3));
  const GROUND='#241e37',brass='#e5a453',ivory='#fff1c5',amber='#ffdc79',red='#bb3542',
    blue='#235698',pine='#214659',mint='#93e0b6',green='#287c6d',plum='#563048';
  const prefix=j=>j?'Piano':'Chairs';
  const which=(g,k)=>String.fromCharCode(65+g.x(k))+(g.y(k)+1);
  function caption(g,q,j){
    const p=prefix(j);
    return p+' · R '+which(g,q.a)+' B '+which(g,q.b)+' to '+which(g,g.goal[0])+' + '+which(g,g.goal[1]);
  }
  function art(g,q,hint=''){
    const h=50+g[0].h*19;
    const labels=g.map((b,j)=>caption(b,q[j],j)+'. Walls '+Array.from(b.land,(x,i)=>x==='#'?which(b,i):'').filter(Boolean).join(', '));
    return {width:258,height:h,label:labels.join('. '),paint:a=>{
      const {r,e,text:t,box:b}=a;
      r(0,0,258,h,GROUND);
      for(let j=0;j<2;j++){
        const p=g[j],s=q[j],color=j?plum:pine;
        const x=7+j*129+Math.round((6-p.w)*9.5),y=29;
        b(2+j*129,3,125,14,color,GROUND,j?brass:'#6ac8d4');
        t(64+j*129,8,j?'THE PIANO':'THE CHAIRS',ivory);
        for(let u=0;u<p.w;u++)t(x+10+u*19,21,String.fromCharCode(65+u),ivory);
        for(let v=0;v<p.h;v++)t(x-4,y+7+v*19,String(v+1),ivory);
        for(let n=0;n<p.size;n++){
          const u=x+p.x(n)*19,v=y+p.y(n)*19,cell=p.land[n];
          b(u,v,19,19,j?'#925449':'#4b6783',GROUND,j?'#c37e55':'#6787ae');
          if(cell==='#'){
            r(u,v,19,19,GROUND);b(u+2,v+2,15,15,plum,GROUND,'#8e5961');r(u+5,v+6,8,1,'#7d4352');
          }
          if(cell==='G'){
            b(u,v,19,19,green,ivory,mint);e(u+9,v+9,6,6,pine);
            t(u+9,v+7,p.red?p.goal[0]===n?'R':'B':'G',ivory);
          }
        }
        const point=k=>[x+p.x(k)*19+9,y+p.y(k)*19+9];
        const [x1,y1]=point(s.a),[x2,y2]=point(s.b);
        a.line(x1-3,y1-3,x2-3,y2-3,GROUND,7);
        a.line(x1-1,y1-1,x2-1,y2-1,brass,3);
        for(const [u,v,c,letter] of [[x1,y1,red,'R'],[x2,y2,blue,'B']]){
          e(u,v,7,7,GROUND);e(u,v,6,6,c);t(u,v-2,letter,ivory);
        }
        const after=hint?roll(g,q,Number(hint[0])):null;
        const moved=after&&after[j]!==s;
        const ok=M().won(p,s);
        const note=after?moved?'MOVES':'HOLDS':ok?'AT THE MARK':'ON THE RAIL';
        b(5+j*129,h-17,119,14,moved||ok?green:color,GROUND,moved?amber:brass);
        t(64+j*129,h-12,note,ivory);
      }
    }};
  }
  function vignette(i){
    return {height:124,label:'Luna, fifteen, in the school gym. Through the doorway, Luna at twenty-eight in the front room.',
      paint:(a,n)=>{
        const d=A(),{r,box:b,line:l}=a;
        d.view(a,14);r(0,87,248,37,'#a35a41');r(0,90,248,2,brass);
        b(132,0,116,101,'#dd975e',plum,brass);
        b(142,8,91,72,'#e6cc8f',plum,brass);r(145,10,84,61,'#82b2c4');
        a.e(163,22,9,9,ivory);r(142,36,90,3,plum);r(180,8,3,67,plum);r(137,77,107,5,plum);
        d.column(a,127,0,124);
        d.piano(a,62,81,false,71);d.figure(a,'fifteen',58,91,2,'up');
        d.piano(a,187,101,i<4,72);d.figure(a,'luna',222,112,2,'left');
        for(let j=0;j<Math.min(4,i+1);j++){
          const x=8+j*25;
          b(x,92,22,14,pine,GROUND,brass);r(x+4,96,13,3,green);
          b(x,104,22,6,'#995244',plum,amber);l(x+2,109,x+19,119,GROUND,2);l(x+19,109,x+2,119,GROUND,2);
        }
        if(i===4&&n%9<5)d.halo(a,110,76);
      }};
  }
  const proof=()=>G().read().chairs||{};
  const patch=fields=>G().write({chairs:{...proof(),...fields}});
  function hall(){
    const host=G(),s=proof(),i=rooms.findIndex((_,i)=>!s.best?.[i]);
    host.page('Music for putting out chairs',vignette(i<0?4:i),[
      'Turn the crank by the gym door and two things happen. A trolley of folding chairs goes round the stage. A piano turns in a hall thirteen years away.',
      'A wall stops one. The other keeps moving. Get both onto their green marks at the same time.'
    ],[
      s.best?.[4]&&['The last chair',last,'last'],
      ...chapter.map(([title],j)=>[title,()=>open(j),'crossing'+j,s.tape?.[j]?'Where you stopped':s.best?.[j]?'Best · '+s.best[j]+' moves':j===i?'Start here':'Try this part']),
      ['The two doors',()=>host.visit(7),'doors'],['The freight pass',host.directory,'pass'],host.returnTo(),host.close
    ],'Two rooms · A separate rail · Your own move will wait.','castors',172);
  }
  function open(i,guide=false,path=null){
    const host=G(),g=read(i),tape=proof().tape?.[i]||'';
    const q=replay(g,tape),done=won(g,q);
    const steps=guide&&!done?path??solve(g,q):'';
    const stranded=guide&&steps===null;
    function save(line){patch({tape:{...proof().tape,[i]:line}});}
    function go(n){
      if(tape.length>=140||done||!roll(g,q,n))return;
      H().fx('wheel',n,.68);save(tape+n);
      open(i,guide,steps&&Number(steps[0])===n?steps.slice(1):null);
    }
    function auto(){
      const route=steps||solve(g,q);
      const line=route&&route.length+tape.length<=140?tape+route:solve(g);
      if(line){save(line);open(i);}
    }
    function back(){if(tape.length){save(tape.slice(0,-1));open(i,guide);}}
    const options=names.map((label,n)=>{
      const next=roll(g,q,n);if(!next)return null;
      const still=next[0]===q[0]?'Piano':next[1]===q[1]?'Chairs':'Both';
      return [label,()=>go(n),'crank'+n,still];
    });
    const head=done?'They’re both in place.':tape.length>=140?'The tape is full. Lift a step or let Orla finish.':
      stranded?'No way through from here. Go back a step or let Orla start over.':
      steps?'Next · '+full[Number(steps[0])]:tape?chapter[i][3]:chapter[i][1];
    const root=host.page(chapter[i][0],art(g,q,steps),[
      head,g.map((b,j)=>caption(b,q[j],j)).join('\n')
    ],[
      done&&['Let both catches down',()=>{
        const p=proof(),score=Math.min(tape.length,p.best?.[i]||Infinity);
        patch({tape:{...p.tape,[i]:''},best:{...p.best,[i]:score}});
        H().fx('bell',i);return stop(i);
      },'down'],
      ...(!done&&tape.length<140?options:[]),
      tape.length&&['Undo',back,'undo'],
      !done&&[guide?'Put the hint away':'Show one move',()=>open(i,!guide),'suggest'],
      !done&&['Let Orla set them down',auto,'auto'],
      ['A turn of the crank',()=>how(i),'help'],
      tape.length&&['Start again',()=>{save('');open(i);},'reset'],
      ['All five turns',hall,'hall'],host.close
    ],tape.length+' moves · The small print says what will move.','castors');
    const c=root.querySelector('.life-pixel');c.tabIndex=0;
    c.addEventListener('keydown',e=>{
      if(e.altKey||e.metaKey||e.ctrlKey)return;
      const n=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','q','e','a','d'].indexOf(e.key);
      if(n<0&&e.key!=='Backspace')return;
      e.preventDefault();e.stopPropagation();if(n<0)back();else go(n);
      document.querySelector('dialog[open] .lf .life-pixel')?.focus?.({preventScroll:true});
    });
    for(const b of root.querySelectorAll('.life-option')){
      const key=b.dataset.choice;
      if(!key.startsWith('crank'))continue;
      b.classList.add('lf-move');
      const n=Number(key.slice(5));
      b.setAttribute('aria-label',full[n]+' · '+options[n][3]);
      if(steps&&key==='crank'+steps[0])b.classList.add('lf-hint');
    }
  }
  function how(i){
    const g=read(i),q=both(g);
    G().page('A turn of the crank',art(g,q),[
      'Move both rails at once with the same command. A wall on one side will hold that load still while the other moves.',
      'Red ↻ swings the red end clockwise around the blue one. Red ↺ swings it back. For a turn the whole corner has to be clear.',
      'Get both pairs on green at the same time. Match R and B when you see letters on the goals. You can use the buttons or focus the board and use the arrows, Q and E for red, A and D for blue.'
    ],[['Back to the crank',()=>open(i),'back'],['All five turns',hall,'hall'],G().close],'Two rooms · No timer','castors');
  }
  function stop(i){
    const g=G();
    g.page(chapter[i][0],vignette(i),[chapter[i][2]],[
      [i===4?'Take the last chair':chapter[i+1][0],()=>i===4?last():open(i+1),'next'],
      ['Try that one again',()=>open(i),'again'],['All five turns',hall,'hall'],g.returnTo(),g.close
    ],'Two rooms · '+(i+1)+' / 5','fourhands',159);
  }
  function last(){
    const host=G(),n=proof().seat;
    const reply=[
      'You sit facing the stage, your jacket folded on your lap. The whole time she’s playing you think she can’t see you in the dark. Then you notice the other way the piano catches the light.',
      'You prop the door with the back of the chair. You hear the whole piece from the hall. There’s a long rest nobody in the room has the nerve to break.',
      'You pick up the chair and carry it the long way round. By the time you get back Luna is well into the next piece.'
    ];
    host.page('Where you sat',vignette(4),n===undefined?[
      'The fifth wheel on the trolley is the one that makes a noise. You lift the chair off and there’s that little gap at the end of the row.',
      '“Was that where you sat?” asks Luna, from thirteen years further up the hall.'
    ]:[
      reply[n],n===1?'“I could see your shoes,” she says.':n===0?'“The shiny bit at the top,” says Luna. “You had a good seat.”':'“I remember the sound of that chair.”'
    ],[
      ...(n===undefined?['At the end of the row','By the open door','I was still setting up'].map((line,j)=>[line,()=>{
        patch({seat:j});H().fx('key',2+j);last();
      },'seat'+j]):[
        ['The other end of the bench',()=>host.between(7),'both'],
        ['Hear the piano',()=>H().music(last),'music']
      ]),
      host.read().begun&&['Back to the move',host.resume,'move'],
      ['All five turns',hall,'hall'],host.returnTo(),host.close
    ],'The old gym · Number three','fourhands',181);
  }
  FarmLife.register({'lift-chairs':hall});
  return {hall,open};
})();
