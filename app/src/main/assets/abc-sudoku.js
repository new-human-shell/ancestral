/* Cat Sudoku lives in the current player's ABC House book. */
'use strict';
window.ABCCatSudoku=(()=>{
  const engine=window.CatSudokuCore;
  const names=['Red','Orange','Yellow','Green','Blue','Violet','Brown','Black','White'];
  const letters=['R','O','Y','G','B','V','Br','Bk','W'];
  const themes=['Pixel','Cartoon','Real'],levels=['easy','medium','hard'];
  const coats=[
    ['#bd2738','#f04750','#ff8075','#a33047','#9f243e'],
    ['#d35e17','#ff8b26','#ffb851','#ed673f','#a7461f'],
    ['#d7a211','#ffe23b','#fff686','#f89949','#a97b19'],
    ['#178b52','#43c86a','#99ec82','#f79d8b','#216641'],
    ['#215dbb','#449bfc','#93ceff','#e98da0','#244797'],
    ['#7036b8','#b073f0','#e1adff','#f48eb1','#5a328e'],
    ['#663627','#995937','#d79a67','#eb916e','#592e25'],
    ['#10101b','#252535','#5c5a73','#f697a0','#12101d'],
    ['#c1b6cb','#fff','#fff','#f999ac','#6e6485']
  ];
  const pictures=new Map();
  function portrait(cat,theme,blink=false){
    const i=cat-1,key=cat+'-'+theme+'-'+blink;
    if(!pictures.has(key)){
      const face=document.createElement(theme===2?'span':'img');
      face.className='sud-face sud-'+themes[theme].toLowerCase();
      face.setAttribute('aria-hidden','true');
      if(theme===2)face.style.backgroundPosition=(i%3)*50+'% '+Math.floor(i/3)*50+'%';
      else{
        face.draggable=false;face.alt='';
        face.src=ABCCatArt.head(theme===0,i,coats[i],blink);
      }
      pictures.set(key,face);
    }
    return pictures.get(key).cloneNode();
  }
  const paths={
    back:'M20 12H4m8-8-8 8 8 8',
    new:'M4 12h16M12 4v16',
    undo:'M9 4 3 10l6 6M3 10h11a6 6 0 0 1 0 12h-4',
    erase:'M3 13 13 3a2 2 0 0 1 3 0l5 5a2 2 0 0 1 0 3L11 21H8l-5-5a2 2 0 0 1 0-3ZM7 9l8 8m-5 4h11',
    notes:'m4 15 12-12a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1zM13 6l5 5M4 15l5 5',
    hint:'M9 17C9 14 5 14 5 9a7 7 0 1 1 14 0c0 5-4 5-4 8zM10 21h4m-2-4v-5L9 9m3 3 3-3'
  };
  const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[id]+'"/></svg>';
  const button=(id,label,content=label)=>'<button type="button" data-sud="'+id+'" aria-label="'+label+'">'+content+'</button>';
  const title=level=>level[0].toUpperCase()+level.slice(1);
  const peer=(i,j)=>Math.floor(i/9)===Math.floor(j/9)||i%9===j%9||
    (Math.floor(i/27)===Math.floor(j/27)&&Math.floor(i%9/3)===Math.floor(j%9/3));
  const valid=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
  function puzzle(level){
    const {given,solution}=engine.generate(level);
    return {level,given,solution,board:given.slice(),notes:Array(81).fill(0),history:[]};
  }
  function restore(s){
    const list=(a,n)=>Array.isArray(a)&&a.length===81&&a.every(x=>valid(x,n));
    if(!levels.includes(s.level)||!list(s.solution,10)||s.solution.includes(0)||engine.conflicts(s.solution).size||
       !list(s.given,10)||!list(s.board,10)||s.given.some((v,i)=>v&&(v!==s.solution[i]||v!==s.board[i])))return puzzle('easy');
    const history=Array.isArray(s.history)?s.history.slice(-128).filter(move=>Array.isArray(move)&&move.length>=3&&
      valid(move[0],81)&&!s.given[move[0]]&&valid(move[1],10)&&valid(move[2],512)&&move.slice(3).every(i=>valid(i,81))):[];
    return {level:s.level,board:s.board.slice(),given:s.given,solution:s.solution,history,
      notes:list(s.notes,512)?s.notes.slice():Array(81).fill(0)};
  }

  // The skyline is drawn once per size, in the same low resolution as the yard.
  function skyline(canvas){
    const scale=Math.max(2,Math.min(canvas.clientWidth,canvas.clientHeight)/200);
    const w=canvas.width=Math.ceil(canvas.clientWidth/scale),h=canvas.height=Math.ceil(canvas.clientHeight/scale);
    const c=canvas.getContext('2d');
    let seed=970;
    const roll=n=>Math.floor(((seed=seed*16807%2147483647)/2147483647)*n);
    function rect(color,x,y,a,b){c.fillStyle=color;c.fillRect(x,y,a,b);}
    for(let t=0;t<w*h/550;t++){
      const x=roll(w),y=roll(h),bright=roll(7)===0;
      rect(bright?'#ffe6a1':'#ecdeff88',x,y,1,1);
      if(bright){rect('#ffebc4aa',x-1,y,3,1);rect('#ffefc5aa',x,y-2,1,5);}
    }
    for(let z=0;z<3;z++){
      const shade=['#a07eb6','#654f91','#372f61'][z];
      for(let x=-roll(24);x<w;){
        const a=14+roll(22),y=h-14-roll(15)-Math.floor(h*(2-z)*.047);
        rect(shade,x,y,a,h-y);
        rect(shade,x+3,y-7,3,8);
        for(let i=0;i<a;i++)rect(shade,x+i,y-Math.floor(Math.min(i,a-1-i)*.65),1,14);
        for(let i=x+3;i<x+a-3;i+=6)for(let j=y+3;j<h-3;j+=8)
          if(roll(3)===0)rect(roll(2)?'#ffce84':'#ffebbd',i,j,3,4);
        x+=a+roll(2);
      }
    }
  }

  let active;
  function open(dialog,book,save){
    if(active)return;
    const old=book.sudoku||{},band=ABCHouse.bts()?ABCCatArt.lineup(names):null;
    const next={cats:'color',color:'plain',plain:'cats'};
    let symbols=!band&&['color','plain'].includes(old.symbols)?old.symbols:'cats';
    const label=i=>symbols==='plain'?String(i+1):symbols==='color'?names[i]+' '+(i+1):
      names[i]+' cat'+(band?', '+band[i].label:'');
    const caption=v=>band?names[v-1]+' · '+band[v-1].tag:label(v-1);
    function catFace(v,style,small=false){
      const art=portrait(v,style);
      if(!band)return art;
      // Decorate the clone, keeping the shared ABC artwork clean.
      const wrapper=document.createElement('span');
      wrapper.className='sud-face sud-band';
      art.classList.remove('sud-face');
      wrapper.append(art,ABCCatArt.badge(band[v-1].members,coats[v-1][1],small?32:112));
      return wrapper;
    }
    let game=restore(old),theme=valid(old.theme,3)?old.theme:0,tags=old.tags===true;
    let selected=-1,brush=0,pencil=false,overlay='',returnFocus;
    const won=()=>game.board.every((v,i)=>v===game.solution[i]);
    const persist=()=>{book.sudoku={...game,theme,tags,symbols};save();};
    const root=document.createElement('div');
    root.id='abc-sudoku';root.dataset.game='sudoku';
    root.setAttribute('role','dialog');root.setAttribute('aria-label','Cat Sudoku');root.setAttribute('aria-modal','true');
    root.innerHTML=`
      <canvas class="sud-sky" aria-hidden="true"></canvas>
      <div class="sud-game">
        <div class="sud-top">
          ${button('back','Back to '+(ABCHouse.bts()?'BTS':'ABC')+' House',icon('back'))}
          <div class="sud-title"><span>Cat</span> Sudoku</div>
          ${button('new','New puzzle',icon('new')+'New')}
        </div>
        <div class="sud-info">
          <span class="sud-level"></span>
          <div class="sud-kitten" aria-hidden="true"><i></i><i></i></div>
          <span class="sud-count"></span>
        </div>
        <div class="sud-board" role="group" aria-label="Cat Sudoku board"></div>
        <div class="sud-line"><div role="status"></div>${button('help','How to play','?')}</div>
        <div class="sud-keys" role="group" aria-label="Choose a cat"></div>
        <div class="sud-tools">${['undo','erase','notes','hint'].map(k=>button(k,title(k),icon(k)+title(k))).join('')}</div>
        <div class="sud-themes" role="group" aria-label="Symbol style"></div>
      </div>
      <div class="sud-overlay" hidden><div class="sud-paper" role="dialog" aria-modal="true" aria-labelledby="sud-heading"></div></div>`;
    const $=sel=>root.querySelector(sel),action=id=>$('[data-sud='+id+']');
    const main=$('.sud-game'),board=$('.sud-board'),message=$('[role=status]'),paper=$('.sud-paper');
    const previous=[...dialog.children].filter(c=>!c.inert);
    previous.forEach(c=>c.inert=true);
    dialog.append(root);
    if(band&&ABCHouse.music()){
      const music=dialog.querySelector('#abc-bts-music').cloneNode(true);
      music.removeAttribute('id');music.onclick=ABCHouse.music().toggle;
      $('.sud-tools').append(music);
    }
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    function tile(parent,type,id,label){
      const b=document.createElement('button');b.type='button';b.dataset[type]=id;
      b.setAttribute('aria-label',label);$(parent).append(b);return b;
    }
    const cells=game.board.map((_,i)=>tile('.sud-board','cell',i,''));
    const keys=names.map((name,i)=>tile('.sud-keys','color',i+1,''));
    const styles=themes.map((name,i)=>{
      const b=tile('.sud-themes','theme',i,name);
      b.append(catFace(2,i),name);return b;
    });
    const cycle=band?null:tile('.sud-themes','sud','symbols','');
    const mascot=$('.sud-kitten');
    function digit(v,mode){
      const span=document.createElement('span');
      span.className=mode==='color'?'sud-digit sud-color':'sud-digit';
      span.setAttribute('aria-hidden','true');
      span.textContent=v;
      if(mode==='color')span.style.color=coats[v-1][1];
      return span;
    }
    function symbol(v,small=false){
      return symbols==='cats'?catFace(v,theme,small):digit(v,symbols);
    }
    function face(b,v){
      b.replaceChildren(symbol(v));
      if(tags&&symbols==='cats'){
        const label=document.createElement('small');label.textContent=letters[v-1];b.append(label);
      }
    }
    function setTheme(){
      root.dataset.theme=theme;
      root.dataset.symbols=symbols;
      styles.forEach((b,i)=>b.setAttribute('aria-pressed',String(symbols==='cats'&&theme===i)));
      if(cycle){
        const mode=next[symbols];
        cycle.title={color:'Show colored numbers',plain:'Show plain numbers',cats:'Show cats'}[mode];
        cycle.setAttribute('aria-label',cycle.title);
        cycle.replaceChildren(...(mode==='cats'?[catFace(2,theme)]:[1,2,3].map(v=>digit(v,mode))));
      }
      $('.sud-keys').setAttribute('aria-label',symbols==='cats'?'Choose a cat':'Choose a number');
      keys.forEach((b,i)=>{b.setAttribute('aria-label',label(i));face(b,i+1);});
      mascot.querySelector('.sud-face')?.remove();mascot.prepend(catFace(2,theme));
    }
    function draw(status=''){
      const {board:values,notes,given}=game;
      const bad=engine.conflicts(values),chosen=brush||values[selected],done=won();
      const counts=Array(10).fill(0);
      for(const v of values)counts[v]++;
      $('.sud-level').textContent=title(game.level);
      $('.sud-count').textContent=(81-counts[0])+' / 81';
      const tabStop=selected<0?Math.max(0,values.indexOf(0)):selected;
      cells.forEach((b,i)=>{
        const v=values[i],same=v&&v===chosen;
        b.tabIndex=i===tabStop?0:-1;
        b.classList.toggle('given',!!given[i]);
        b.classList.toggle('placed',!!v&&!given[i]);
        b.classList.toggle('peer',selected>=0&&peer(i,selected));
        b.classList.toggle('match',!!same);
        b.classList.toggle('clash',bad.has(i));
        b.setAttribute('aria-pressed',String(i===selected));
        const stamp=[symbols,theme,tags,v,notes[i]].join('/');
        if(b.dataset.stamp===stamp)return;
        b.dataset.stamp=stamp;
        let desc=v?label(v-1)+(given[i]?', clue':''):'empty';
        if(v)face(b,v);
        else{
          b.replaceChildren();
          if(notes[i]){
            const marks=document.createElement('span');marks.className='sud-marks';desc='notes';
            names.forEach((_,j)=>{
              if(notes[i]&(1<<j)){
                const mark=symbol(j+1,true);
                mark.style.gridArea=(Math.floor(j/3)+1)+' / '+(j%3+1);marks.append(mark);desc+=', '+label(j);
              }
            });
            b.append(marks);
          }
        }
        b.setAttribute('aria-label','Row '+(Math.floor(i/9)+1)+', column '+(i%9+1)+', '+desc);
      });
      keys.forEach((b,i)=>{
        b.setAttribute('aria-pressed',String(i+1===chosen));
        b.classList.toggle('complete',counts[i+1]===9&&![...bad].some(j=>values[j]===i+1));
      });
      action('undo').disabled=done||!game.history.length;
      action('erase').disabled=done||selected<0||!!given[selected]||(!values[selected]&&!notes[selected]);
      action('notes').setAttribute('aria-pressed',String(pencil));
      action('notes').disabled=action('hint').disabled=done;
      message.classList.toggle('warn',bad.size>0);
      const item=symbols==='cats'?'cat':'number';
      message.textContent=done?(symbols==='cats'?'All 81 cats are home!':'Puzzle solved!'):
        bad.size?'Matching '+item+'s in the red squares':status||
        (brush?caption(brush)+' · Tap a square':pencil?'Tap '+item+'s to jot down possibilities':
          selected<0?'Tap a square, then a '+item:given[selected]?caption(chosen)+' · Fixed clue':
          chosen?caption(chosen):'Choose a '+item);
    }
    function animate(b){
      if(band||reduced.matches)return;
      b.animate([{transform:'translateY(6%) scale(.72)'},{transform:'translateY(-12%) scale(1.09)'},{transform:'none'}],
        {duration:260,easing:'ease-out'});
    }
    function edit(i,v,n,feedback){
      if(i<0||game.given[i]||won())return;
      const {board:values,notes,history}=game;
      if(values[i]===v&&notes[i]===n)return;
      const move=[i,values[i],notes[i]];
      values[i]=v;notes[i]=n;selected=i;brush=0;
      // Store just the candidates removed by this move, so undo restores them too.
      if(v)notes.forEach((m,j)=>{
        const bit=1<<(v-1);
        if((m&bit)&&peer(i,j)){notes[j]&=~bit;move.push(j);}
      });
      history.push(move);
      if(history.length>128)history.shift();
      if(won()){
        book.tickets+=3;
        pencil=false;selected=-1;history.length=0;
        persist();draw();sheet('won');return;
      }
      persist();draw(feedback);
      if(v){animate(cells[i].firstChild);animate(mascot);}
    }
    function place(i,v){
      if(pencil){
        if(game.board[i]){draw('Choose an empty square for notes');return;}
        edit(i,0,game.notes[i]^(1<<(v-1)));
      }else edit(i,v,0);
    }
    function select(i){
      if(won())return;
      if(brush&&!game.given[i]){place(i,brush);return;}
      brush=0;selected=i===selected?-1:i;draw();
    }
    function choose(v){
      if(won())return;
      if(selected>=0&&!game.given[selected])place(selected,v);
      else{selected=-1;brush=brush===v?0:v;draw();}
    }
    function undo(){
      if(!game.history.length||won())return;
      const [i,v,n,...removed]=game.history.pop();
      for(const j of removed)game.notes[j]|=1<<(game.board[i]-1);
      game.board[i]=v;game.notes[i]=n;
      selected=i;brush=0;persist();draw('Move undone');
    }
    function dismiss(){
      overlay='';paper.parentElement.hidden=true;main.inert=false;
      (returnFocus?.isConnected&&!returnFocus.disabled?returnFocus:action('back')).focus({preventScroll:true});
    }
    function sheet(kind){
      if(!overlay)returnFocus=document.activeElement;
      overlay=kind;main.inert=true;paper.parentElement.hidden=false;
      const heading=text=>'<div id="sud-heading">'+text+'</div>';
      if(kind==='help'){
        const item=symbols==='cats'?'cat':'number';
        paper.innerHTML=heading('How to play')+
          '<p>Use each of the nine '+item+'s once in every row, column and 3 × 3 box.</p>'+
          (band?'<p>Seven solo cats and two duos make nine. Black is SOPE (SUGA and j-hope). White is Friends (Jimin and V). Each duo counts as one cat.</p>':'')+
          '<p>Pick a square and a '+item+' in either order. Cream squares are clues. You can change the ones with a teal corner.</p>'+
          '<p>Use Notes to try several '+item+'s in a square. Hint places one '+item+' or fixes a mistake.</p>'+
          (cycle?'<p>Tap the bottom right button to switch between cats, colored numbers and plain numbers. Each cat keeps the same number.</p>':'')+
          (symbols==='cats'?button('tags','Color initials'):'')+button('dismiss','Got it');
        if(action('tags')){
          action('tags').setAttribute('aria-pressed',String(tags));
          action('tags').textContent='Color initials · '+(tags?'On':'Off');
        }
      }else if(kind==='new'){
        const unfinished=!won()&&(game.notes.some(Boolean)||game.board.some((v,i)=>v!==game.given[i]));
        paper.innerHTML=heading('New puzzle')+(unfinished?'<p>Choosing a level replaces this puzzle.</p>':'')+
          levels.map(level=>button(level,title(level))).join('')+button('dismiss','Cancel');
      }else{
        paper.innerHTML=heading(symbols==='cats'?'All cats home!':'Puzzle solved!')+'<div class="sud-parade"></div>'+
          '<p>'+title(game.level)+' solved · +3 tickets</p>'+button('again','Play again')+button('dismiss','See my board');
        const parade=$('.sud-parade');
        for(const v of game.board.slice(0,9))parade.append(symbol(v));
      }
      paper.scrollTop=0;paper.querySelector('button').focus({preventScroll:true});
    }
    function act(id){
      if(levels.includes(id)){
        game=puzzle(id);selected=-1;brush=0;pencil=false;
        dismiss();persist();draw();return;
      }
      switch(id){
        case 'back':active();break;
        case 'again':sheet('new');break;
        case 'new':case 'help':sheet(id);break;
        case 'dismiss':dismiss();break;
        case 'symbols':symbols=next[symbols];setTheme();persist();draw();break;
        case 'tags':tags=!tags;persist();setTheme();draw();sheet('help');break;
        case 'undo':undo();break;
        case 'erase':edit(selected,0,0,'Square cleared');break;
        case 'notes':pencil=!pencil;brush=0;draw();break;
        case 'hint':{
          const i=engine.pickHint(game.board,game.solution);
          if(i<0)break;
          pencil=false;
          const v=game.solution[i];
          edit(i,v,0,(game.board[i]?'Corrected to ':'Hint · ')+label(v-1));
          break;
        }
      }
    }
    root.onclick=e=>{
      const b=e.target.closest('button');
      if(!b||b.disabled||(overlay&&!paper.contains(b)))return;
      const {sud,cell,color,theme:style}=b.dataset;
      if(sud)act(sud);
      else if(cell!==undefined)select(+cell);
      else if(color)choose(+color);
      else if(style!==undefined){theme=+style;symbols='cats';setTheme();persist();draw();}
    };
    root.onkeydown=e=>{
      if(overlay||e.altKey||e.ctrlKey||e.metaKey)return;
      const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[e.key];
      if(d&&board.contains(e.target)){
        const i=Number(e.target.dataset.cell);
        const j=Math.abs(d)===1?i-i%9+(i%9+d+9)%9:(i+d+81)%81;
        selected=j;brush=0;draw();cells[j].focus({preventScroll:true});
      }else if(/^[1-9]$/.test(e.key)){
        if(selected<0&&board.contains(e.target))selected=+e.target.dataset.cell;
        choose(+e.key);
      }else if(['Backspace','Delete'].includes(e.key))act('erase');
      else return;
      e.preventDefault();e.stopPropagation();
    };
    const resize=new ResizeObserver(()=>skyline($('.sud-sky')));resize.observe(root);
    const wink=setInterval(()=>{
      if(band||document.hidden||overlay||reduced.matches||theme===2)return;
      const image=mascot.querySelector('img');
      if(!image)return;
      const src=image.src;
      image.src=portrait(2,theme,true).src;
      setTimeout(()=>{image.src=src;},145);
    },3800);
    active=force=>{
      if(!force&&overlay){dismiss();return;}
      clearInterval(wink);resize.disconnect();root.remove();active=null;
      previous.forEach(c=>c.inert=false);
      dialog.querySelector('[data-visit=sudoku]')?.focus({preventScroll:true});
    };
    setTheme();draw();persist();
    action('back').focus({preventScroll:true});
  }
  function back(){if(!active)return false;active();return true;}
  return {open,back,names,close:()=>active?.(true)};
})();
