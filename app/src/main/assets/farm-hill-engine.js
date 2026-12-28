/* The machine in the signal house. Small programs stay as mark IDs.
   Renaming a word changes the way every old program is read, while
   printings stored on dated pages still keep their original outlines. */
'use strict';
window.FarmHillEngine=(()=>{
  const S=FarmHill,G=FarmHillSigns,C=S.city,Q=FarmHillCourse,L=FarmHillLanguage;
  const {read,write}=S;
  const custom=L.stages.length,slot=s=>s.machine??=L.blank();
  const entry=(m,j)=>m.cards[j]??={line:[],cursor:0};
  const stage=(m,j)=>j===custom?{title:'A road of my own',map:m.board,
    line:'Paint a little road in the glass. Set out a lantern, then write the words that will bring the keepers home.',
    tip:'A keeper starts at a coat and ends at a door of the same color. Light each lamp on the way.',
    end:'Your own patch of hills appears in the window. The children have walked it all the way home.'}:L.stages[j];
  const prefix=i=>i<13?'word-':'use-';
  const explain=(m,i)=>i<13?L.meanings[i]:L.spell(m,m.phrases[i-13].line);
  const letters=line=>line.map(L.glyph);
  const previews=(m,j,line=[])=>{
    const board=stage(m,j).map;
    return {kind:'machine',board,frame:L.run(m,board,line).frames[0],w:192,h:112,static:true,
      alt:'Eight by eight street. Coats show the keepers. Colored doors are their goals. The lanterns must be lit.'};
  };
  const again=j=>['Return to the street',()=>classroom(j),'back'];
  const link=['The glass machine',()=>index(),'glass'];
  function index(){
    const c=C(),s=read();
    if(!S.has(s,6))return Q.locked(6);
    const m=slot(s),count=m.solved.filter(i=>i<custom).length,k=m.last;
    const all=count===custom;
    c.page('The keeper in the glass',c.ribbon('Eight streets',count+' / 8')+
      c.speak(2,all?'Do you remember when we thought all the streets would fit on one page? I’ve been living on the back since Tuesday.':
        'I put your letters on the keys. What if it could do the things you said?',s)+
      c.fine('Learn the first three streets for the bell. You can return to make up new words, build a road or take an extra walk.'),[
        ['Open my last sheet',()=>classroom(k),'last',stage(m,k).title],
        ['The book of words',()=>dictionary(k),'words',m.phrases.length+' of your own'],
        ...L.stages.map((v,i)=>[(m.solved.includes(i)?'✓ ':'')+(i+1)+' · '+v.title,()=>classroom(i),'stage-'+i,
          m.stars[i]?m.stars[i].words+' words   ·   '+m.stars[i].beats+' beats':i<3?'For the bell':'Another street']),
        ['Draw my own street',()=>editor(),'edit'],['My own street',()=>classroom(custom),'stage-8'],
        all&&['The back of the page',bonus,'backpage'],
        ['How a machine can listen',()=>rules(k),'rules'],s.scroll[6]&&['The folded page',()=>FarmHillEnding.index(),'page'],
        c.taskLink,c.spellLink,c.menuLink,c.close
      ],previews(m,k));
  }
  function rules(j){
    const s=read(),c=C(),m=slot(s),w=m.names;
    const b=stage(m,j).map;
    c.page('The listening glass',c.text('Each keeper starts facing the little arrow on the coat. Read from word one. A walk, turn, light, wait, handoff or dousing takes one beat.')+
      c.slip('On this street',b.people.map((p,i)=>L.colors[i]+' starts at '+L.pos(p.k)+' facing '+L.compass[p.d]+'. Door at '+L.pos(b.targets[i])+'.').join(' ')+
        (b.lamps.length?' Light '+b.lamps.map(L.pos).join(' · ')+'.':'')+(b.stairs.length?' Stairs at '+b.stairs.map(L.pos).join(' · ')+'.':''))+
      c.slip('Groups',w[7]+' '+w[0]+' '+w[12]+'   ·   Walk two steps. Groups can contain groups. Close them from the inside out.')+
      c.slip('Questions',w[9]+' '+w[4]+' '+w[12]+'   ·   If the next step is closed, wait a beat. A stair rises on even beats, starting at zero. A question itself takes no time.')+
      c.slip('Your own words','Try two or three words on a sheet and give them a name. You can type or use the signs on the keys. Change the spelling of a word and every sheet will use it.')+
      c.fine('Each sheet has room for '+L.length+' words. The bell will stop after '+L.budget+' instructions.'),[
        again(j),['The book of words',()=>dictionary(j),'words'],link,c.close
      ],previews(m,j));
  }
  function classroom(j=0){
    const c=C(),s=read();
    if(!S.has(s,6))return Q.locked(6);
    const m=slot(s),card=entry(m,j),v=stage(m,j),dict=L.words(m);
    m.last=j;write(s);
    const board=v.map,pic=previews(m,j);
    const root=c.page(v.title,c.status('where')+c.grid('controls',3)+c.status('paper')+c.grid('strip',5)+
      c.grid('edit',4)+c.grid('keys',4)+c.status('result')+c.fine(v.line),[
        ['Read the road',()=>rules(j),'rules'],
        ['Type the line',()=>type(j),'type'],['Give this line a name',()=>makeWord(j),'make'],
        ['My book of words',()=>dictionary(j),'words'],
        v.solution&&['Ask the keeper',()=>help(j),'hint'],
        j===custom&&['Change the street',editor,'edit'],
        ['Turn the sound '+(s.sound?'off':'on'),()=>{s.sound=!s.sound;write(s);G.ring(2);classroom(j);},'sound'],
        link,c.menuLink,c.close
      ],pic);
    let result,at=0,running=false,timer=0,stack=[];
    const cursor=()=>Math.min(card.cursor,card.line.length);
    function stop(){running=false;if(timer)clearTimeout(timer);timer=0;}
    function save(){
      stop();stack.push({line:card.line.slice(),cursor:card.cursor});
      if(stack.length>40)stack.shift();
    }
    function refresh(msg=''){
      at=0;result=L.run(m,board,card.line);
      draw(msg);write(s);
    }
    function add(i){
      if(card.line.length>=L.length)return draw('This sheet is full. Try naming a group of words.');
      save();card.line.splice(cursor(),0,i);card.cursor++;G.ring(L.glyph(i));
      refresh(dict[i]+'   ·   '+explain(m,i));
    }
    function tick(){
      if(!root.isConnected&&root.isConnected!==undefined){stop();return;}
      if(at===result.frames.length-1){stop();draw();return;}
      at++;const frame=result.frames[at];
      if(frame.op===3||frame.op===5)G.ring(frame.op);
      if(at===result.frames.length-1)stop();
      draw();
      if(running)timer=setTimeout(tick,300);
    }
    function play(){
      if(running){stop();return draw();}
      if(at===result.frames.length-1)at=0;
      running=true;tick();
    }
    function finish(){
      if(!result.success)return draw(result.note);
      stop();completed(s,j,m,card,v,result);
    }
    function advance(i){stop();at=Math.min(result.frames.length-1,Math.max(0,i));draw();}
    function draw(msg=''){
      const frame=result.frames[at],end=at===result.frames.length-1,won=end&&result.success;
      pic.frame=frame;
      const p=frame.people[frame.active],face=L.compass[p.d];
      c.put(root,'where',c.ribbon(L.colors[frame.active]+' · '+L.pos(p.k)+' · '+face,'Beat '+at+' / '+(result.frames.length-1))+
        c.fine(msg||(at===0&&card.line.length===0?v.line:end?result.note:frame.info)));
      c.buttons(root,'controls',[
        [running?'Pause':'Run',play,'run'],['One beat',()=>advance(at+1),'step'],
        won?['Home ✓',finish,'home']:['To the end',()=>advance(result.frames.length-1),'end'],
        ['Back one',()=>advance(at-1),'prev'],['Beat zero',()=>advance(0),'start'],
        ['The street',()=>rules(j),'street']
      ]);
      const marker=at>0||end&&result.error?(end&&result.error?result.offset:frame.pc):cursor();
      const size=10,begin=Math.max(0,Math.min(card.line.length+1-size,Math.floor(Math.max(0,marker)/5)*5));
      const display=[...card.line,-1].slice(begin,begin+size);
      const strip=display.map((v,i)=>{
        const k=i+begin;
        return [v<0?'＋':dict[v],()=>{stop();at=0;card.cursor=k;draw(v<0?'Add at the end.':'Insert just before word '+(k+1)+'.');write(s);},
          'pos-'+k,v===-1?'End':String(k+1),marker===k,v<0?null:L.glyph(v)];
      });
      c.put(root,'paper',c.ribbon(card.line.length?'My line   ·   '+card.line.length+' / '+L.length:'Choose a word below',
        S.direction(s)?'← From the right':'From the left →'));
      c.buttons(root,'strip',S.readAcross(s,strip));
      c.buttons(root,'edit',[
        ['Earlier',()=>{stop();at=0;card.cursor=Math.max(0,cursor()-1);draw();write(s);},'earlier'],
        ['Later',()=>{stop();at=0;card.cursor=Math.min(card.line.length,cursor()+1);draw();write(s);},'later'],
        ['Lift',()=>{
          if(!card.line.length)return;
          save();card.cursor=Math.min(cursor(),card.line.length-1);card.line.splice(card.cursor,1);refresh();
        },'lift'],
        ['Undo',()=>{if(stack.length){stop();Object.assign(card,stack.pop());refresh();}},'undo','',null,null,!stack.length]
      ]);
      c.buttons(root,'keys',dict.map((name,i)=>[name,()=>add(i),prefix(i)+i,
        i>=13?'My word':i===12?'Close':i>=7?'Group':'',null,L.glyph(i)]).concat([
          ['Clear',()=>{save();card.line=[];card.cursor=0;refresh();},'clear']
        ]));
      c.put(root,'result',c.fine(card.line.length?L.spell(m,card.line):'A blank line.')+
        (won?c.slip('Home','Press Home ✓ above to keep the walk.'):end&&result.error?c.fine(result.note):''));
      root.redraw();
    }
    refresh();
  }
  function type(j){
    const c=C(),s=read(),m=slot(s),card=entry(m,j),line=L.spell(m,card.line);
    const root=c.page('Write a line',c.field('text','The words of the glass machine',1800,card.draft??line,true)+
      c.status('msg')+c.fine('Use spaces or new lines. A # starts a comment to the end of that line. Keep the words to set them in type. The machine reads from the first word.')+
      c.grid('shortcuts',3),[
        ['Keep these words',keep,'keep'],['Return to my saved line',()=>{delete card.draft;write(s);classroom(j);},'back'],
        ['The word book',()=>dictionary(j),'words'],link,c.close
      ],{kind:'packet',ids:letters(card.line.slice(0,12)),static:true});
    const field=c.get(root,'text');
    field.oninput=()=>{card.draft=field.value;write(s);check();};
    c.buttons(root,'shortcuts',L.words(m).map((name,i)=>[name,()=>{
      field.value=(field.value+' '+name).trim().slice(0,1800);field.oninput();
    },'insert-'+i,'',null,L.glyph(i)]));
    function check(){
      const parsed=L.parse(m,field.value);
      if(parsed.error){c.put(root,'msg',c.fine(parsed.error));return;}
      const test=L.run(m,stage(m,j).map,parsed.line);
      c.put(root,'msg',c.fine(parsed.line.length+' words   ·   '+test.note));
      return parsed.line;
    }
    function keep(){
      const line=check();if(!line)return;
      card.line=line;card.cursor=line.length;delete card.draft;write(s);classroom(j);
    }
    check();
  }
  function dictionary(j=0){
    const c=C(),s=read(),m=slot(s);
    const root=c.page('The book of words',c.text('Tap any word to rename it. Each one lives under one of your marks. The last eight places are for new words made from your own lines.')+
      c.grid('dict',2),[
        ['Make a new word',()=>makeWord(j),'make'],['How groups work',()=>rules(j),'rules'],
        again(j),c.spellLink,link,c.close
      ],{kind:'cuts',ids:[8,9,10,11,12,13,14,15]});
    c.buttons(root,'dict',L.words(m).map((name,i)=>[name,()=>rename(j,i),'word-'+i,explain(m,i),null,L.glyph(i)]));
  }
  function rename(j,k){
    const c=C(),s=read(),m=slot(s),name=L.words(m)[k],meaning=explain(m,k);
    const root=c.page(name,c.slip(k<13?'What this word does':'The words inside it',meaning)+
      c.field('name','Name this word',14,name)+c.status('msg')+
      c.fine('The spelling will change on all your sheets here. A draft in the typing room stays exactly as you typed it.'),[
        ['Use this name',()=>{
          const word=c.get(root,'name').value.trim(),error=L.valid(m,word,k);
          if(error)return c.put(root,'msg',c.fine(error));
          if(k<13)m.names[k]=word;else m.phrases[k-13].name=word;
          S.remember(s,'A word now spelled '+word+' called from the signal house.');write(s);dictionary(j);
        },'save'],
        k>=13&&['Change what it does',()=>makeWord(j,k-13),'change'],
        ['The word book',()=>dictionary(j),'words'],again(j),c.close
      ],{kind:'word',ids:[L.glyph(k)]});
  }
  function makeWord(j,k=-1){
    const c=C(),s=read(),m=slot(s),card=entry(m,j),last=k<0?m.phrases.length:k;
    if(last>=L.slots)return c.page('Eight words',c.text('All eight pictures have been given jobs. You can open one in the word book and change what it does.'),[
      ['The book of words',()=>dictionary(j),'words'],again(j),c.close
    ],'school');
    const body=k<0?card.line:m.phrases[k].line;
    const root=c.page(k<0?'Give these words a name':'Inside '+m.phrases[k].name,
      c.field('name','A word to call this group',14,m.phrases[k]?.name||'')+
      c.field('body','Words inside the new word',1800,L.spell(m,body),true)+c.status('msg')+
      c.fine('Choose any group of words from the book. Use a word you’ve made already if you like. A word can’t call itself, even through a friend.')+
      c.grid('shortcuts',4),[
        ['Put it in the book',()=>save(false),'save'],
        k<0&&card.line.length&&['Replace this line with the new word',()=>save(true),'replace'],
        again(j),['Word book',()=>dictionary(j),'words'],c.close
      ],{kind:'word',ids:[last]});
    c.buttons(root,'shortcuts',L.words(m).map((word,i)=>[word,()=>{
      const input=c.get(root,'body');input.value=(input.value+' '+word).trim().slice(0,1800);
    },'insert-'+i,'',null,L.glyph(i)]));
    function save(replace){
      const fail=msg=>c.put(root,'msg',c.fine(msg)),name=c.get(root,'name').value.trim(),bad=L.valid(m,name,last+13);
      if(bad)return fail(bad);
      const trial={...m,phrases:m.phrases.slice()};
      trial.phrases[last]={name,line:[]};
      const parsed=L.parse(trial,c.get(root,'body').value);
      if(parsed.error)return fail(parsed.error);
      trial.phrases[last].line=parsed.line;
      const check=L.build(trial,[last+13],true);
      if(check.error)return fail(check.error);
      m.phrases=trial.phrases;
      if(replace){card.line=[last+13];card.cursor=1;}
      S.award('word','The first word we made up in the glass, under the picture of a '+S.roots[last].name.toLowerCase()+'.');
      S.remember(s,'On the hill you gave the machine a word of your own. '+name+'.');
      write(s);classroom(j);
    }
  }
  function help(j){
    const c=C(),s=read(),m=slot(s),v=stage(m,j),card=entry(m,j),line=v.solution;
    const k=line.findIndex((v,i)=>v!==card.line[i]);
    c.page(v.title,c.slip('A hint',v.tip)+c.text('There are many ways to get there. You can borrow one word at a time from the keeper’s copy, or try the whole walk.')+
      c.fine('Borrowing a word keeps the matching beginning and replaces everything after it. Your other sheets stay where you left them.'),[
        ['Show the next word',()=>put(k<0?line.length:k+1),'hint'],
        ['Try the keeper’s whole line',()=>put(line.length),'show'],
        again(j),['Read the street',()=>rules(j),'rules'],c.close
      ],previews(m,j));
    function put(n){
      card.line=line.slice(0,n);card.cursor=n;write(s);classroom(j);
    }
  }
  function completed(s,j,m,card,v,result){
    const c=C(),first=!m.solved.includes(j),needed=j<3&&(s.wins[6]||0)===j&&!S.past(s);
    if(first){
      m.solved.push(j);S.reward(s,'street-'+j,1,j%2);
      S.remember(s,'On the glass hill a keeper came home. '+v.title+'.');
    }
    const beats=result.frames.length-1;
    m.stars[j]={words:card.line.length,beats};
    m.last=j;write(s);
    if(needed)return Q.win(6,j,letters(card.line),v.end);
    const all=L.stages.every((_,i)=>m.solved.includes(i));
    c.page(v.title,c.ribbon(card.line.length+' words',beats+' beats')+c.text(v.end)+
      c.fine(first?'There’s a copper on the sill for your walk.':'The keepers have written this crossing down too.'),[
        window.FarmSpoolCore&&['Make a Spool postcard',()=>postcard(j),'spool'],
        all&&['Turn the glass over',bonus,'bonus'],
        j<custom-1&&['Another street',()=>classroom(j+1),'forward'],
        again(j),link,c.taskLink,c.menuLink,c.close
      ],{...previews(m,j),frame:result.frames.at(-1)});
  }

  // Drawing a street never erases a program, even if the new door is
  // somewhere that line can't reach. Only Keep changes the real board.
  const clone=m=>JSON.parse(JSON.stringify(m));
  const tools=['Floor','Stone','Lamp','Stair','Red coat','Red door','Blue coat','Blue door'];
  function paint(board,k,t){
    if(k<0||k>63)return '';
    const starts=board.people.map(p=>p.k),doors=board.targets;
    if((t===1||t===3)&&(starts.includes(k)||doors.includes(k)))return 'Move the coat or door first.';
    const erase=(key,i)=>{board[key]=board[key].filter(v=>v!==i);};
    if(t>=4){
      const id=t>=6?1:0;
      if(id===1&&!board.people[1]){
        board.people.push({k,d:2});board.targets.push(k);
      }
      erase('walls',k);erase('stairs',k);
      if(t%2===1)board.targets[id]=k;
      else{
        const p=board.people[id];
        if(starts[id]===k)p.d=(p.d+1)%4;
        p.k=k;
      }
      return L.colors[id]+(t%2?' door at ':' coat facing '+L.compass[board.people[id].d]+' at ')+L.pos(k)+'.';
    }
    for(const key of ['walls','stairs','lamps'])erase(key,k);
    if(t)board[['','walls','lamps','stairs'][t]].push(k);
    return tools[t]+' at '+L.pos(k)+'.';
  }
  function editor(){
    const c=C(),s=read(),m=slot(s);
    let at=49,tool=2,board=clone(m.board);const back=[];
    const pic={...previews(m,custom),board,at,alt:'Draw on the street by tapping a pane or moving the little yellow frame.'};
    const root=c.page('A road of my own',c.status('at')+c.grid('tools',4)+c.grid('pad',4)+
      c.grid('paint',2)+c.fine('Tap a coat again to turn it. Adding Blue gives the second keeper a coat and a door in the same place. Move one of them next. A floor square clears a lamp or a step.'),[
        ['Keep this street',()=>{
          m.board=board;m.last=custom;
          m.solved=m.solved.filter(i=>i!==custom);delete m.stars[custom];
          write(s);classroom(custom);
        },'save'],
        ['Start from a classroom street',pick,'copy'],
        ['Leave this drawing',()=>classroom(custom),'cancel'],link,c.close
      ],pic);
    function keep(){back.push(clone(board));if(back.length>64)back.shift();}
    function apply(){keep();draw(paint(board,at,tool));}
    function pick(){
      c.buttons(root,'paint',[
        ...L.stages.map((v,i)=>[v.title,()=>{keep();board=clone(v.map);draw('Copied '+v.title+'.');},'copy-'+i]),
        ['Never mind',()=>draw(),'back']
      ]);
    }
    function draw(msg=''){
      pic.at=at;pic.board=board;pic.frame=L.run(m,board,[]).frames[0];
      c.put(root,'at',c.ribbon(tools[tool],L.pos(at))+c.fine(msg||'Your program stays on the sheet when you change the street.'));
      c.buttons(root,'tools',tools.map((label,i)=>[label,()=>{tool=i;draw();},'tool-'+i,'',tool===i]));
      c.buttons(root,'pad',[[2,'←'],[3,'↑'],[1,'↓'],[0,'→']].map(([d,label])=>[label,()=>{
        const [a,b]=L.move[d];at=L.cell((L.x(at)+a+8)%8,(L.y(at)+b+8)%8);draw();
      },'move-'+d]));
      c.buttons(root,'paint',[
        ['Put here',apply,'draw'],['Undo',()=>{if(back.length){board=back.pop();draw();}},'undo','',null,null,!back.length],
        board.people.length>1&&['Lift Blue',()=>{keep();board.people.pop();board.targets.pop();draw();},'lift-blue'],
        ['Empty street',()=>{keep();board=L.empty();draw();},'clear']
      ]);
      root.redraw();
    }
    c.touch(root,(x,y)=>{
      const a=Math.floor((x-6)/13),b=Math.floor((y-4)/13);
      if(a>=0&&a<8&&b>=0&&b<8){at=L.cell(a,b);apply();}
    });
    draw();
  }
  function bonus(){
    const c=C(),s=read(),m=slot(s);
    if(!L.stages.every((_,i)=>m.solved.includes(i)))return index();
    if(!s.backpage){
      s.backpage=true;S.remember(s,'There is a street on the other side of the glass.');
      S.award('back','At the end of eight streets a keeper had a word for us.');write(s);S.sync();
    }
    const favorite=m.phrases[0]?.name||m.names[0];
    c.page('On the other side of the glass',
      c.text('In the shadow of the last door a small room is just coming into focus. There’s the edge of a table, a dish of pears and a person with a big white rectangle in their hands.')+
      c.speak(3,'For a long time we wondered how you knew what we meant. This morning I tried your word “'+favorite+'” and that person looked up.',s)+
      c.text('Somebody on this side of the glass rings a bell. On the other side a person gets up and lets the dog in.')+
      c.fine('A pear dish now stands in the rented room.'),[
        ['Make a street for them',editor,'edit'],['Take the road home',c.go('shop'),'shop'],link,c.menuLink,c.close
      ],'door');
  }
  // Render a portable silent or chiming animation as plain Spool text.
  // Only positions and colors travel. Nothing is sent outside the game.
  function film(result,spool=window.FarmSpoolCore){
    if(!spool||!result.success)return null;
    const frames=result.frames,n=frames.length;
    const stamp=(k,color)=>'stamp '+L.x(k)+' '+L.y(k)+' '+color;
    for(let size=Math.min(n,28);size>=2;size--){
      const lines=['# A walk from the signal house','wipe'];
      let previous=new Map();
      for(let i=0;i<size;i++){
        const f=frames[Math.round((n-1)*i/(size-1))],cells=new Map(f.lights.map(k=>[k,3]));
        f.people.forEach((p,j)=>cells.set(p.k,1+j));
        for(const k of previous.keys())if(!cells.has(k))lines.push(stamp(k,0));
        for(const [k,v] of cells)if(previous.get(k)!==v)lines.push(stamp(k,v));
        const k=f.people[f.active].k;
        lines.push('point '+L.x(k)+' '+L.y(k));
        if(f.op===3||f.op===5)lines.push('note '+(3+L.y(k)));
        lines.push('wait 3');previous=cells;
      }
      lines.push('point -1 -1','note 12','wait 6','end');
      const src=lines.join('\n');
      if(lines.length>spool.limit||src.length>spool.maxChars)continue;
      const test=spool.make(src);
      for(let i=0;i<=lines.length&&!test.stopped;i++)test.next();
      if(test.stopped&&!test.error)return {src,size};
    }
    return null;
  }
  function postcard(j){
    const c=C(),s=read(),m=slot(s),v=stage(m,j),card=entry(m,j),spool=window.FarmSpoolCore;
    if(!spool)return classroom(j);
    const desk=FarmLife.get('experiment.student','Pip');
    const result=L.run(m,v.map,card.line),movie=film(result);
    if(!movie)return classroom(j);
    const mail=()=>FarmLife.get('spool',{rig:spool.route(),boards:{},sent:[]});
    const room=files=>Array.from({length:8},(_,i)=>'hill'+(1+i)).find(k=>!files?.[k]);
    const key=room(mail().boards[desk]?.files);
    const label='The hill · '+(j+1);
    c.page('A street in an envelope',c.ribbon(desk+'’s desk',movie.size+' frames')+
      c.text(key?'Make a new Spool animation of this crossing. The card carries footsteps, lamp positions and a few notes. The child can open it and change the words.':
        'The little case at this desk has all eight hill cards. The desk at the next window might have room.')+
      c.fine('This stays inside the game. It leaves the other cards and their startup order alone.'),[
        key&&['Add this card to '+desk+'’s desk',()=>{
          const post=mail(),b=post.boards[desk]??=spool.board(desk),selected=room(b.files);
          if(!selected)return postcard(j);
          b.files[selected]={name:label,src:movie.src};
          b.hillOriginal??={};b.hillOriginal[selected]={...b.files[selected]};
          FarmLife.set('spool',post);
          S.remember(s,'A walk through the glass is waiting for '+desk+'.');write(s);
          c.page('A little card',c.text('At '+desk+'’s desk the new card is called “'+label+'”. Pick its name on the Spool shelf. You can also read it in the recovery drawer.'),[
            ['Go to Spool','spool','spool'],again(j),link,c.menuLink,c.close
          ],{kind:'packet',ids:[2,6,3]});
        },'add'],
        !key&&['Go to Spool','spool','spool'],again(j),link,c.close
      ],{...previews(m,j),frame:result.frames.at(-1)});
  }
  return {custom,slot,entry,stage,index,rules,classroom,type,dictionary,rename,makeWord,help,paint,editor,bonus,film,postcard};
})();
