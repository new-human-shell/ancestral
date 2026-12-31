/* Pass the note. The teacher only changes columns when the paper moves
   or the player waits. A stopped envelope is always safe under a book. */
'use strict';
window.FarmSixNotes=(()=>{
  const rooms=[
    ['...#.../..S..#./......./.#....J/#..#...',
     'J.....#/.#..#../...#S../#....../..#.#.#',
     'S#..#../..#J.../.....#./......./...#...',
     '...#..#/.##.#.S/#....../...#.../J.#..#.'],
    ['#....#./#....../###..#./..1#S../.J.....',
     '......#/..#...1/......./J..S.#./#...#.#',
     '##.1..#/...#.../J.#S.../...#..#/.....#.',
     '......./.1...##/...#..S/..###../..#J..#'],
    ['...#.../#...2#./.##..../J...S../1.....#',
     '..J.#../1.#..#./.....##/.#.#2../.#...S#',
     '...#.../...#.../.J...#./#....S#/...1#.2',
     '..1#.S./J#....#/#....#./.##...#/.....2#']
  ];
  const count=rooms[0].length;
  const notes=['Wednesday?','Your place or mine?','Mine. Bring the other controller.'];
  const directions=['left','up','right','down','ok'],arrows=['◀','▲','▶','▼','Wait'];
  const ink='#231e33',teal='#154a49',mint='#89f6d2',paper='#fff7dc',
    blue='#74ddfc',red='#f4605b',gold='#ffda7a',brown='#7d4137';
  const X=p=>35+p%7*47,Y=p=>55+Math.floor(p/7)*35;
  function room(chapter,level){
    const board=rooms[chapter-1][level].replaceAll('/','');
    const patrol=chapter===1&&!level?[-1]:[[1,3,5,3],[0,2,4,6,4,2],[1,4,0,3,6,2,5]][chapter-1];
    const stops=['J','1J','12J'][chapter-1];
    const start={pos:board.indexOf('S'),hand:0,turn:0};
    const watch=s=>patrol[s.turn%patrol.length];
    const finished=s=>s.hand===stops.length;
    // A pass goes all the way to a book, the edge or the next recipient.
    // If the teacher would see it, keep the note and let the player retry.
    function move(s,dir){
      const step=[-1,-7,1,7,0][dir];
      let pos=s.pos,hand=s.hand;
      while(step){
        const n=pos+step;
        if(n<0||n>=35||Math.abs(n%7-pos%7)>1||board[n]==='#')break;
        if(n%7===watch(s))return {error:'She’s looking. Wait for her to turn.'};
        pos=n;
        if(board[pos]===stops[hand]){hand++;break;}
      }
      if(step&&s.pos===pos)return {error:'No room that way. Books stop the slide.'};
      return {pos,hand,turn:(s.turn+1)%patrol.length};
    }
    // Only run a breadth-first search when asked. Include the teacher's
    // position in the state so a hint can recommend waiting one turn.
    function hint(state){
      const queue=[{state}],seen=new Set();
      for(let i=0;i<queue.length;i++){
        const {state:s,first}=queue[i],key=s.pos+35*(s.hand+3*s.turn);
        if(seen.has(key))continue;
        seen.add(key);
        for(let d=0;d<directions.length;d++){
          const candidate=move(s,d),next=first??d;
          if(candidate.error)continue;
          if(finished(candidate))return next;
          queue.push({state:candidate,first:next});
        }
      }
      return -1;
    }
    return {start,board,watch,peek:s=>patrol[(s.turn+1)%patrol.length],move,hint,stops,finished};
  }
  function classroom(board,chapter){
    const canvas=Object.assign(document.createElement('canvas'),{width:352,height:216});
    const {r,e,box,line,text}=FarmPlacesArt.kit(canvas);
    const tile=[['#be7b4d','#b7734b'],['#967166','#8b685d'],['#656281','#5e5877']][chapter-1];
    r(0,0,352,216,ink);
    for(let j=0;j<13;j++)for(let i=0;i<13;i++){
      const x=i*28-5,y=j*16+30;
      r(x,y,28,16,tile[(i+j)%2]);r(x,y,28,1,'#53233137');r(x,y,1,16,'#fde8ba1a');
      r(x+5,y+7,3+(i+3*j)%8,1,'#ffe6a11a');
    }
    // Chalk shelf, a clock, a row of tall windows and a pencil tray.
    box(0,0,352,35,brown,ink,'#ffa664');
    box(5,2,342,28,teal,ink,'#427567');
    r(3,31,346,1,'#f9be72');r(8,27,11,2,paper);r(24,27,7,2,gold);
    for(const x of [319,328,337]){
      box(x,5,9,20,'#aadcef',ink,paper);
      r(x+1,16,7,8,'#79bfa7');r(x+1,13,7,2,brown);
    }
    e(18,15,10,10,ink);e(18,15,8,8,paper);
    line(18,15,18,9,ink);line(18,15,23,18,ink);r(17,14,3,3,red);
    for(let i=0;i<35;i++){
      const x=X(i),y=Y(i),k=board[i],odd=(i*17)%5;
      r(x-18,y-6,39,24,'#351c364d');
      for(const v of [-15,13])box(x+v,y+4,4,13,'#795449',ink);
      box(x-14,y+7,28,9,'#473546',ink,'#b96043');
      box(x-12,y+10,24,6,'#824637',ink,'#bf6945');
      box(x-20,y-13,41,25,'#8f4832',ink,'#ffdb85');
      box(x-20,y-14,41,23,k==='J'?mint:odd<2?'#f0b971':'#e7a967',ink,'#ffe49f');
      if(k==='J'){
        box(x-18,y-11,37,17,teal,ink);text(x,y-7,'J',paper,2);
        for(const v of [-11,11])r(x+v-1,y-3,3,3,mint);
        continue;
      }
      for(const v of [-16,15])r(x+v,y-11,2,2,'#9a6040');
      if(k==='#'){
        for(const [u,v,c] of [[-12,-3,'#234c74'],[-10,-10,odd<2?'#a73549':'#45416d']]){
          box(x+u,y+v,23,9,c,ink);
          r(x+u+3,y+v+3,18,4,paper);r(x+u+3,y+v+4,13,1,'#c6aa83');
        }
        r(x-8,y-12,20,2,'#d37969');r(x+5,y-7,3,7,red);
      }else if(k==='1'||k==='2'){
        box(x-10,y-12,21,19,'#234478',ink,blue);
        text(x,y-7,k,blue,2);
      }else{
        r(x-11+odd,y-7,9,1,'#be794c');r(x+4,y,7,1,'#c5824c');
        if(odd===1){r(x-14,y+3,14,2,'#ffdc59');r(x-15,y+3,3,2,'#ce6167');r(x,y+4,2,1,ink);}
      }
    }
    return canvas;
  }
  function teacher({box,r,e,line},x,awake){
    e(x,11,13,11,ink);e(x,10,12,10,'#663849');
    e(x+7,5,6,5,ink);e(x+7,4,5,4,'#975351');
    box(x-10,9,21,16,'#f2af80',ink,'#ffda9b');
    r(x-8,7,12,4,'#663849');r(x-8,10,6,3,'#663849');
    for(const i of [-9,1]){
      box(x+i,13,9,7,paper,ink);r(x+i+4,awake?15:17,2,3,ink);
    }
    r(x,15,1,2,ink);r(x-2,21,5,1,brown);
    box(x-16,24,33,8,awake?red:teal,ink,paper);
    if(awake){
      line(x-5,31,x,36,ink,2);line(x,36,x+5,31,ink,2);
      for(let i=0;i<5;i++)r(x-4+i,31+i,10-i*2,1,red);
    }
  }
  function start({d,controls,button,fx,chapter,level,pass,done,leave}){
    const art=FarmPlacesArt.kit(d.canvas);
    let game,state,backdrop,history,buttons,caption,closed=false,tick=0,at=-9,from=-1;
    const won=()=>game.finished(state);
    function el(tag,name){
      const node=document.createElement(tag);if(name)node.className=name;
      controls.append(node);return node;
    }
    function close(fn){if(!closed){stop();fn();}}
    function stop(){closed=true;}
    function enter(){
      game=room(chapter,level);state=game.start;history=[];from=-1;
      backdrop=classroom(game.board,chapter);
      controls.replaceChildren();
      caption=el('p');caption.setAttribute('role','status');
      const pad=el('div','six-row'),menu=el('div','six-row');
      buttons=directions.map((name,i)=>{
        const b=button(pad,arrows[i],()=>input(name));
        b.dataset.noteMove=name;
        b.setAttribute('aria-label',i===4?'Wait':'Slide '+name);
        if(i===4&&game.watch(state)<0)b.disabled=true;
        return b;
      });
      for(const [name,fn] of [
        ['Undo',undo],['Hint',hint],['Reset',reset],['Back',()=>close(leave)]
      ])button(menu,name,fn).dataset.noteAction=name.toLowerCase();
      explain();
    }
    function explain(message='',highlight=-1){
      const next=game.stops[state.hand];
      const rule=game.watch(state)<0?'Slide to J for Jarrod. Stop at books and edges.':
        next==='J'?'Get to J. Avoid red. Gold shows where she’ll look next.':
        'Slide to '+next+', then '+(next==='1'&&chapter===3?'2, then ':'')+'J. Wait to avoid red.';
      caption.textContent=message||rule;
      buttons.forEach((b,i)=>b.classList.toggle('six-primary',highlight===i));
    }
    function reset(){
      if(!history.length||state===game.start)return;
      history.push(state);state=game.start;from=-1;explain('Room reset. Undo brings the note back.');
    }
    function undo(){
      if(!history.length)return explain('You’re back at the first desk.');
      state=history.pop();from=-1;fx('click');explain();
    }
    function hint(){
      const dir=game.hint(state);
      if(dir===-1)return explain('Dead end. Undo a turn or reset the room.');
      explain(dir===4?'Wait one turn. She’ll look away.':'Slide '+directions[dir]+'.',dir);
    }
    function deliver(){
      pass(level+1);controls.replaceChildren();
      const final=level===count-1;
      el('h3').textContent=final?(chapter===2?'Jarrod writes back.':'Jarrod unfolds the note.'):'Passed  ·  '+(level+1)+' of '+count;
      el('p').textContent=final?'“'+notes[chapter-1]+'”':history.length+' turns';
      button(controls,final?'Finish':'Next room',()=>input('ok'),'six-primary').dataset.noteNext='';
    }
    function input(key){
      if(closed)return false;
      if(key==='back'){close(won()&&level===count-1?done:leave);return true;}
      if(won()){
        if(key==='ok'){
          if(level===count-1)close(done);
          else{level++;enter();}
        }
        return true;
      }
      const dir=directions.indexOf(key);
      if(dir<0)return false;
      if(dir===4&&game.watch(state)<0)return true;
      const next=game.move(state,dir);
      if(next.error){explain(next.error);return true;}
      from=state.pos;at=tick;history.push(state);state=next;
      if(won()){fx('find');deliver();}
      else{fx(dir===4?'click':'step');explain();}
      return true;
    }
    function draw(ctx,t,play=true){
      if(closed)return;
      if(play)tick=t;
      const {box,r,line,e,text}=art;
      ctx.drawImage(backdrop,0,0);
      const col=won()?-1:game.watch(state),target=game.board.indexOf(game.stops[state.hand]);
      if(col>=0){
        const x=X(col);
        r(x-22,34,45,181,'#9c18356b');
        for(const dx of [-23,22])r(x+dx,35,2,180,red);
        for(let y=37;y<212;y+=9)r(x-23,y,2,4,gold);
      }
      const desk=col>=0?X(col):176;
      teacher(art,desk,col>=0);
      const labels=[85,176,267].filter(x=>Math.abs(desk-x)>42);
      text(labels[0],11,'ROOM '+(level+1),paper,2);
      text(labels[1],11,'NOTE '+chapter,gold,2);
      if(col>=0){
        const x=X(game.peek(state));
        for(let j=0;j<4;j++)r(x-5+j,32+j,10-j*2,1,gold);
      }
      if(target>=0){
        const x=X(target),y=Y(target);
        const hi=Math.sin(tick*6)>0?mint:paper;
        for(const u of [-1,1])for(const v of [-1,1]){
          const a=x+u*19,b=y-2+v*11;
          line(a,b,a-u*6,b,hi,2);line(a,b,a,b-v*6,hi,2);
        }
      }
      const p=from<0?1:Math.min(1,Math.max(0,(tick-at)/.22));
      const x=Math.round(X(state.pos)+(X(from)-X(state.pos))*(1-p)**2);
      const y=Math.round(Y(state.pos)+(Y(from)-Y(state.pos))*(1-p)**2-7*Math.sin(p*Math.PI))-2;
      e(x+1,y+6,14,4,'#42203370');
      box(x-14,y-10,29,20,'#ffffff',ink,paper);
      line(x-12,y+7,x,y-1,'#b29691');line(x,y-1,x+12,y+7,'#b29691');
      line(x-12,y-7,x,y+1,ink);line(x,y+1,x+12,y-7,ink);
      r(x-3,y-1,7,5,brown);r(x-2,y-2,5,5,red);
      if(won()&&level===count-1&&p===1){
        r(0,0,352,216,'#17152b8c');
        box(51,57,255,114,'#352031',ink);
        box(48,53,255,114,paper,ink,'#ffffff');
        for(let y=69;y<161;y+=14)r(50,y,251,1,'#a5c7d3');
        for(let x=55;x<297;x+=19)e(x,59,2,2,'#756864');
        r(70,55,1,110,'#f4a0a1');r(73,55,1,110,'#f4a0a1');
        text(187,77,chapter===2?'JARROD':'JASON',brown,2);
        if(chapter===3){
          text(187,104,'MINE. BRING THE',teal,2);
          text(187,119,'OTHER CONTROLLER.',teal,2);
        }else text(187,104,notes[chapter-1].toUpperCase(),teal,2);
        for(let j=0;j<10;j++)r(292-j,155+j,j+9,1,'#eac68c');
      }
    }
    enter();
    return {input,draw,stop};
  }
  return {start,count};
})();
