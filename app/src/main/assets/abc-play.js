/* The picture buttons, faces, numbers and prompts all work without a network.
   The vocabulary games share their recordings with the tracing cards. */
'use strict';
window.ABCPlay=(()=>{
  const lessons=[['trace','Learn the Alphabet'],['puppies','Puppies'],['count','Count'],['find','Listen'],['twins','Twins'],['build','Build']];
  const animals='猫兔鸟狗鱼牛',pictures=Array.from('木月兔日鱼狗花猫山鸟牛雨');
  const card=ch=>ABCCards.find(row=>row[0]===ch);
  const words=(ch,language='both')=>{
    const [,en,zh]=card(ch),a=['english',en],b=['mandarin',zh];
    return language==='english'?[a]:language==='mandarin'?[b]:[a,b];
  };
  function shuffle(list){
    for(let i=list.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
    return list;
  }
  function art(kind,happy=false){
    const i=pictures.indexOf(kind),holder=document.createElement('div');
    if(i>=0){
      holder.innerHTML=ABCPorch.sheet('words',i,4,3);
    }else{
      const carrot=`<g transform="rotate(26 50 50)">
        <path fill="#499047" d="M49 38Q19 12 33 9Q41 6 45 22Q40 1 53 3Q63 6 54 24Q66 3 72 13Q78 22 53 38"/>
        <path d="M30 39Q29 26 51 27T70 44Q66 75 54 94Q50 100 45 91Q31 63 30 39" fill="#ff8739" stroke="#d8562e" stroke-width="3"/>
        <path d="M34 44l13 1m7 13 11-1M40 70l8 1" stroke="#d35e26" stroke-linecap="round" stroke-width="4"/>
        <path d="M38 36q6-6 17-4" stroke="#ffd377" stroke-linecap="round" stroke-width="4" fill="none"/></g>`;
      const door=`<path d="M13 90V44a37 37 0 0 1 74 0V90Z" fill="#c48046" stroke="#9b5b3a" stroke-width="4"/>
        <path d="M19 90V44a31 31 0 0 1 62 0V90Z" fill="#53bfae" stroke="#ffdd91" stroke-width="4"/>
        <path d="M33 87V33m17 54V21m17 66V33" stroke="#289083" stroke-width="2"/>
        <path d="M50 64Q18 43 38 35Q45 32 50 40Q55 32 62 35Q82 43 50 64" fill="#ffdc7c"/>
        <circle cx="71" cy="65" r="6" fill="#ffcb58" stroke="#a66b31" stroke-width="2"/>`;
      holder.innerHTML=`<svg aria-hidden="true" class="ah-guest" viewBox="0 0 100 100">${kind==='door'?door:carrot}</svg>`;
    }
    const picture=holder.firstElementChild;
    if(happy)picture.classList.add('ah-smile');
    return picture;
  }
  function button(parent,label,click){
    const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',label);
    b.onclick=click;parent.append(b);return b;
  }
  function hop(el){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    el.animate([{transform:'translateY(0)'},{transform:'translateY(-8px)'},{transform:'translateY(0)'}],{duration:300});
  }
  function picnic(board,n,say,win,hint){
    const digits='一二三四五',goal=n%5+1,ch=digits[goal-1];
    let count=0;
    board.innerHTML='<div class="abc-rabbit"></div><div class="abc-patch"></div>';
    const [lawn,patch]=board.children;
    const prompt=()=>say(...words(ch));
    const bunny=button(lawn,'Rabbit',()=>{hop(bunny);say(...words('兔'));});
    bunny.className='picnic-bunny';bunny.append(art('兔'));
    const bubble=button(lawn,'Hear '+goal,prompt);
    bubble.innerHTML='<b>'+goal+'</b><span lang="zh-CN">'+ch+'</span><small>'+card(ch)[2]+'</small>';
    bubble.className='abc-bubble';
    function feed(b){
      if(b.disabled)return;
      b.disabled=true;
      const carrot=b.firstChild;
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const from=b.getBoundingClientRect(),to=bunny.getBoundingClientRect();
        const x=to.left+to.width*.5-from.left-from.width*.5,y=to.top+to.height*.7-from.top-from.height*.5;
        const flight=carrot.animate([{transform:'scale(1)'},{transform:'translate('+x*.48+'px,'+(y*.65-24)+'px) rotate(24deg)'},{transform:'translate('+x+'px,'+y+'px) scale(.15)'}],{duration:360,easing:'ease-in-out'});
        flight.onfinish=()=>carrot.remove();
      }else carrot.remove();
      b.dataset.picked=String(++count);
      b.setAttribute('aria-label','Fed '+count);
      b.append(art('花'));
      hop(bunny);
      if(count===goal){bunny.replaceChildren(art('兔',true));win(ch);}
      else{
        hint((goal-count)+' more!');
        say(...words(digits[count-1]));
      }
    }
    for(let i=0;i<goal;i++){
      const b=button(patch,'Feed carrot '+(i+1),()=>feed(b));
      b.append(art('carrot'));
    }
    return {prompt,hint:goal===1?'Tap the carrot!':'Tap '+goal+' carrots!'};
  }
  function listen(board,n,say,win,hint,book,save){
    const ch=pictures[n%pictures.length],target=card(ch);
    const options=shuffle([ch,...shuffle(pictures.filter(i=>i!==ch)).slice(0,2)]);
    let language=book.language,solved=false;
    const prompt=()=>say(...words(ch,language));
    board.innerHTML='<div class="abc-languages"></div><div class="abc-question"></div><div class="abc-pictures"></div>';
    const [tabs,question,pics]=board.children;
    const hear=button(question,'Hear the word',prompt);
    function update(){
      for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.voice===language));
      hear.innerHTML='<i class="abc-speaker"></i>'+(language==='mandarin'?'':target[1])+
        (language==='english'?'':'<span lang="zh-CN">'+ch+'</span><small>'+target[2]+'</small>');
    }
    for(const [id,name] of [['english','English'],['both','Both'],['mandarin','中文']]){
      const b=button(tabs,name,()=>{book.language=language=id;save();update();prompt();});
      b.dataset.voice=id;b.textContent=name;
    }
    update();
    for(const option of options){
      const b=button(pics,card(option)[1],()=>{
        if(solved){say(...words(option,language));return;}
        hop(b);
        if(option!==ch){
          b.classList.add('abc-heard');
          hint('Try another picture');
          say(...words(option,language),...words(ch,language));
          return;
        }
        b.classList.add('abc-match');solved=true;
        b.replaceChildren(art(ch,true));win(ch,language);
      });
      b.append(art(option));
    }
    return {prompt,hint:'Tap the picture!'};
  }
  function twins(board,n,say,win,hint){
    const pairs=Math.min(animals.length,2+Math.floor(n/3));
    const friends=shuffle(pairs<4?Array.from(animals):pictures.slice()).slice(0,pairs);
    const deck=shuffle([...friends,...friends]);
    let open=[],matched=0;
    board.innerHTML='<div class="abc-doors"></div>';
    const doors=board.firstChild;
    doors.dataset.pairs=String(pairs);
    function close(b){
      b.replaceChildren(art('door'));b.setAttribute('aria-label','Open door '+(b.index+1));b.className='';
    }
    function flip(b){
      const ch=deck[b.index];
      if(b.classList.contains('abc-match'))return say(...words(ch));
      // Leave two different animals visible until the child chooses to move on.
      if(open.length===2){open.forEach(close);open=[];}
      if(open[0]===b)return say(...words(ch));
      b.replaceChildren(art(ch));b.setAttribute('aria-label',card(ch)[1]);b.className='abc-open';hop(b);
      open.push(b);
      if(open.length===2&&deck[open[0].index]===ch){
        for(const friend of open){friend.className='abc-match';friend.replaceChildren(art(ch,true));}
        open=[];matched++;
        if(matched===pairs)return win(ch);
        hint(pairs-matched===1?'One pair left!':(pairs-matched)+' pairs left!');
      }else hint(open.length===1?'Find its twin!':'Try two more!');
      say(...words(ch));
    }
    deck.forEach((ch,i)=>{
      const b=button(doors,'',()=>flip(b));b.index=i;close(b);
    });
    return {prompt:()=>{},hint:'Open two doors!'};
  }
  function attach(nav,stage,{say,switchTo,award,save,cats}){
    const activities={puppies:ABCPuppies.play,count:picnic,find:listen,twins,build:(...args)=>ABCBuild.play(...args)};
    let active='trace',book;
    function round(id){
      const panel=document.createElement('section');
      panel.dataset.game=id;
      const n=book.rounds[id]||0;
      panel.innerHTML='<div class="abc-playboard"></div><div class="abc-finish"><span role="status"></span><button type="button">Next<i class="abc-right"></i></button></div>';
      const [board,foot]=panel.children;
      const [message,next]=foot.children;
      let won=false;
      function win(ch,language){
        if(won||active!==id||!panel.isConnected)return;
        won=true;
        panel.classList.add('abc-happy');
        message.textContent='Hooray! +3 tickets';
        book.rounds[id]=n+1;
        award(ch?words(ch,language):[],game.cheer);
      }
      const game=activities[id](board,n,say,win,line=>{message.textContent=line;},book,save);
      message.textContent=game.hint;
      next.onclick=()=>{
        if(!won&&id!=='twins'){book.rounds[id]=n+1;save();}
        panel.replaceWith(round(id));
      };
      panel.replay=game.prompt;game.prompt();
      return panel;
    }
    function select(id){
      // A return from the yard can resume the same board.
      active=id;switchTo(id);
      stage.hidden=id==='trace';
      for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.room===id));
      for(const panel of stage.children)panel.hidden=panel.dataset.game!==id;
      if(id!=='trace'){
        const existing=stage.querySelector('[data-game="'+id+'"]');
        if(existing)existing.replay();
        else stage.append(round(id));
      }
    }
    for(const [id,label] of [...lessons,['cats','Cat Sort']]){
      const b=button(nav,label,id==='cats'?cats:()=>select(id));
      b.dataset.room=id;
      b.innerHTML='<span>'+ABCPorch.icon(id)+'</span><b>'+(id==='trace'?'ABC':id==='cats'?'Cats':label)+'</b>';
    }
    return saved=>{
      book=saved;active='trace';stage.replaceChildren();stage.hidden=true;
      for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.room==='trace'));
    };
  }
  return {attach,art,words,pictures,shuffle};
})();
