/* The picture buttons, faces, numbers and prompts all work without a network.
   The vocabulary games share their recordings with the tracing cards. */
'use strict';
window.ABCPlay=(()=>{
  const lessons=[['trace','Learn the Alphabet'],['puppies','Puppies'],['count','Count'],['find','Listen'],['twins','Twins'],['build','Build']];
  const animals='猫兔鸟狗鱼牛',pictures=Array.from('木月兔日鱼狗花猫山鸟牛雨');
  const four=()=>ABCHouse.age()===4;
  const card=ch=>ABCHouse.bts()?ABCKorean.word(ch):ABCCards.find(row=>row[0]===ch);
  const words=(ch,language='both')=>{
    const [,en,sound,ko]=card(ch),a=['english',en],b=ABCHouse.bts()?['korean',ko]:['mandarin',sound];
    return language==='english'?[a]:language==='both'?[a,b]:[b];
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
  // Hints always leave the last move to the child. The mitten points at a
  // tappable object even when the device has no local speech engine.
  const mitten=`<svg class="ad-hand" viewBox="0 0 70 72" aria-hidden="true">
    <g stroke="#293f59" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
      <path d="M10 24H4M13 13 8 8M25 10V4" stroke="#e6741d" stroke-width="4"/>
      <path d="M33 58C22 57 11 51 6 45C0 37 8 32 17 37L24 40L14 26C9 18 18 12 23 19L34 32C32 23 41 22 44 28C46 22 52 25 53 29C64 25 65 42 58 51L47 62Z" fill="#fffdec"/>
      <path d="M31 61 55 46Q58 44 61 47L66 55L40 71Z" fill="#ffbf36"/>
      <circle cx="56" cy="53" r="2" fill="#fff" stroke="none"/>
    </g></svg>`;
  function pointAt(b){
    b.dataset.help='';
    if(!b.querySelector('.ad-hand'))b.insertAdjacentHTML('beforeend',mitten);
  }
  function clearHints(board){
    for(const b of board.querySelectorAll('[data-help]')){
      delete b.dataset.help;
      b.querySelector('.ad-hand')?.remove();
      b.querySelector('.ad-peek')?.remove();
    }
  }
  const digits='一二三四五六七八九十';
  // Keep the two groups visible together. The child can always count the
  // pink flowers again to find the missing addend, even after a first guess.
  const sums=[[1,3],[2,5],[3,4],[2,4],[1,5],[3,6],[5,7],[4,8],[6,9],[5,10],
    [7,8],[6,10],[3,8],[4,7],[9,10],[5,9],[8,10],[4,9],[6,8],[7,10]];
  function countingTask(n){
    if(four())return sums[n%sums.length];
    // Count the whole collection first. Then count on from five, make
    // equal groups, and fill the missing part of a ten-frame.
    if(n<10)return [0,n+1];
    if(n<15)return [5,[7,8,6,9,10][n-10]];
    const i=Math.floor((n-15)/3);
    switch((n-15)%3){
      case 0:{const half=2+i%4;return [half,half*2];}
      case 1:return [9-i%5,10];
      case 2:return [0,6+i%5];
    }
  }
  function picnic(board,n,say,win,hint,book,save,turn){
    const [start,goal]=countingTask(n),ch=digits[goal-1],extra=goal-start;
    const framed=goal>5||start>0;
    let count=start,asking=false,done=false,misses=0,requests=0;
    board.innerHTML='<div class="abc-rabbit"></div><div class="abc-patch"></div>';
    const [lawn,patch]=board.children;
    if(framed)board.classList.add('ad-ten');
    function help(){
      if(done)return prompt();
      if(asking){
        pointAt(lawn.querySelector('[data-answer="'+extra+'"]'));
        hint(start+' + '+extra+' = '+goal);
        say(...words(digits[extra-1]));
        return;
      }
      showCarrot();
      hint((goal-count)+' more!');
      say(...words(digits[count]));
    }
    const prompt=()=>{
      if(asking)return ABCHouse.speak('How many carrots did you add?');
      say(...words(ch));
    };
    function showCarrot(){
      pointAt(patch.querySelector('button:not(:disabled)'));
    }
    const bunny=button(lawn,'Rabbit',()=>{
      hop(bunny);say(...words('兔'));
      if(!done)showCarrot();
    });
    bunny.className='picnic-bunny';bunny.append(art('兔'));
    const bubble=button(lawn,'Hear '+goal,()=>{
      if(!done&&!asking&&++requests>=2)showCarrot();
      prompt();
    });
    bubble.className='abc-bubble';
    const [number,,reading]=card(ch);
    bubble.innerHTML='<b>'+goal+'</b><span lang="'+(ABCHouse.bts()?'ko':'zh-CN')+'">'+number+'</span><small>'+reading+'</small>';
    function equation(){
      const a=start||5;
      bubble.dataset.sum=a+' + '+(asking?'?':goal-a)+' = '+goal;
      bubble.setAttribute('aria-label',asking?'How many carrots did you add?':'Hear '+goal+'. '+bubble.dataset.sum);
    }
    function finish(){
      done=true;asking=false;
      clearHints(board);
      if(framed)equation();
      bunny.replaceChildren(art('兔',true));
      win(ch);
    }
    function ask(){
      asking=true;equation();requests=0;
      const choices=document.createElement('div');
      choices.className='ad-answers';
      bunny.replaceWith(choices);
      const numbers=shuffle([1,2,3,4,5].filter(k=>k!==extra));
      if(four())numbers.sort((a,b)=>Math.abs(a-extra)-Math.abs(b-extra));
      for(const k of shuffle([extra,...numbers.slice(0,2)])){
        const pick=button(choices,k+' more',()=>{
          if(k===extra){
            choices.replaceWith(bunny);finish();
          }else{
            pick.classList.add('ad-tried');
            if(++misses>=2)help();
            else{
              hint('Count the new flowers!');
              for(const flower of patch.querySelectorAll('[data-new]'))hop(flower);
              say(...words(digits[k-1]));
            }
          }
        });
        pick.dataset.answer=k;
        pick.innerHTML='<b>'+k+'</b><i aria-hidden="true">'+'<i></i>'.repeat(k)+'</i>';
      }
      hint('How many did you add?');prompt();
    }
    function feed(b){
      if(b.disabled||asking||done)return;
      clearHints(board);requests=0;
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
      if(start)b.dataset.new='';
      hop(bunny);
      if(count===goal&&!start)return finish();
      turn();
      if(count===goal)return ask();
      hint((goal-count)+' more!');
      say(...words(digits[count-1]));
    }
    for(let i=0;i<goal;i++){
      const b=button(patch,'Feed carrot '+(i+1),()=>feed(b));
      if(i<start){
        b.disabled=true;b.dataset.picked=i+1;
        b.setAttribute('aria-label','Already fed '+(i+1));
        b.append(art('花'));
      }else b.append(art('carrot'));
    }
    if(framed)for(let i=goal;i<10;i++)patch.append(document.createElement('i'));
    return {prompt,help,hint:start?start+' already. Make '+goal+'!':
      goal===1?'Tap the carrot!':goal>5?'5 + '+(goal-5)+' = '+goal:'Tap '+goal+' carrots!'};
  }
  function listen(board,n,say,win,hint,book,save,turn,previous){
    // After one trip through the picture book, listen for a little sequence.
    // Read it once per language so both versions have the same rhythm.
    const first=pictures[n%pictures.length];
    const length=four()?(n<6?2:n<18?3:4):(n<12?1:n<24?2:3);
    const menu=previous||[first,...shuffle(pictures.filter(i=>i!==first)).slice(0,four()||length===3?3:2)];
    const trail=menu.slice(0,length),options=shuffle(menu.slice());
    const partner=ABCHouse.bts()?'korean':'mandarin';
    let language=book.language,step=0,misses=0,requests=0;
    const finished=()=>step===length;
    const target=()=>trail[finished()?0:step];
    function prompt(){
      const list=trail.slice(finished()?0:step);
      const langs=language==='both'?['english',partner]:[language];
      say(...langs.flatMap(lang=>list.flatMap(ch=>words(ch,lang))));
    }
    board.innerHTML='<div class="abc-languages"></div><div class="abc-question"></div><div class="abc-pictures"></div>';
    const [tabs,question,pics]=board.children;
    const tiles=new Map();
    if(options.length===4)pics.classList.add('ad-four');
    function help(){
      if(finished())return prompt();
      pointAt(tiles.get(target()));
      hint('Try this one!');
      say(...words(target(),language));
    }
    const hear=button(question,length===1?'Hear the word':'Hear the words in order',()=>{
      if(!finished()&&++requests>=3)help();else prompt();
    });
    function update(){
      for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.voice===language));
      const [ch,en,reading]=card(target());
      const script=book.traditional?window.ABCTraditional?.[ch]||ch:ch;
      const lang=ABCHouse.bts()?'ko':book.traditional?'zh-Hant':'zh-CN';
      const progress=length===1?'':'<i class="ad-series" aria-hidden="true">'+trail.map((_,i)=>
        '<b'+(i<step?' class="ad-check"':i===step?' class="ad-current"':'')+'>'+(i<step?'✓':i+1)+'</b>').join('')+'</i>';
      hear.innerHTML='<i class="abc-speaker"></i>'+(language===partner?'':en)+
        (language==='english'?'':'<span lang="'+lang+'">'+script+'</span><small>'+reading+'</small>')+progress;
    }
    for(const [id,name] of [['english','English'],['both','Both'],[partner,ABCHouse.bts()?'한국어':'中文']]){
      const b=button(tabs,name,()=>{book.language=language=id;save();update();prompt();});
      if(id==='korean')b.lang='ko';
      b.dataset.voice=id;b.textContent=name;
    }
    update();
    for(const option of options){
      const b=button(pics,card(option)[1],()=>{
        if(finished()||b.classList.contains('abc-match')){say(...words(option,language));return;}
        hop(b);
        if(option!==target()){
          b.classList.add('abc-heard');
          if(++misses>=2)return help();
          hint('Try another picture');
          say(...words(option,language),...words(target(),language));
          return;
        }
        clearHints(board);misses=0;requests=0;
        for(const other of tiles.values())other.classList.remove('abc-heard');
        b.classList.add('abc-match');step++;
        if(length>1)b.dataset.order=step;
        b.replaceChildren(art(option,true));update();
        if(finished())return win(option,language);
        turn();hint('What comes next?');prompt();
      });
      tiles.set(option,b);b.append(art(option));
    }
    return {prompt:()=>{language=book.language;update();prompt();},help,plan:menu,hint:length===1?'Tap the picture!':'Find '+length+' in order!'};
  }
  function twins(board,n,say,win,hint,book,save,turn,previous){
    const pairs=Math.min(animals.length,four()?3+Math.floor(n/2):2+Math.floor(n/3));
    const friends=shuffle(pairs<4?Array.from(animals):pictures.slice()).slice(0,pairs);
    const deck=previous||shuffle([...friends,...friends]);
    let open=[],matched=0,misses=0,guided=false;
    board.innerHTML='<div class="abc-doors"></div>';
    const doors=board.firstChild;
    doors.dataset.pairs=String(pairs);
    function close(b){
      b.replaceChildren(art('door'));b.setAttribute('aria-label','Open door '+(b.index+1));b.className='';
    }
    function showPair(){
      const anchor=open[0]||doors.querySelector('button:not(.abc-match)');
      const ch=deck[anchor.index];
      for(const b of doors.children){
        if(deck[b.index]!==ch)continue;
        pointAt(b);
        if(open.includes(b))continue;
        const peek=art(ch);
        peek.classList.add('ad-peek');b.append(peek);
      }
      return ch;
    }
    function help(){
      if(matched===pairs){
        for(const b of doors.children)if(deck[b.index]===deck[0])hop(b);
        return say(...words(deck[0]));
      }
      guided=true;
      clearHints(board);
      hint('Find this pair!');
      say(...words(showPair()));
    }
    function flip(b){
      const ch=deck[b.index];
      if(b.classList.contains('abc-match'))return say(...words(ch));
      clearHints(board);
      // Leave two different animals visible until the child chooses to move on.
      if(open.length===2){open.forEach(close);open=[];}
      if(open[0]===b)return help();
      b.replaceChildren(art(ch));b.setAttribute('aria-label',card(ch)[1]);b.className='abc-open';hop(b);
      open.push(b);
      if(open.length===2){
        if(deck[open[0].index]===ch){
          for(const friend of open){friend.className='abc-match';friend.replaceChildren(art(ch,true));}
          open=[];matched++;misses=0;guided=false;
          if(matched===pairs)return win(ch);
          hint(pairs-matched===1?'One pair left!':(pairs-matched)+' pairs left!');
        }else{
          misses++;hint('Try two more!');
        }
        turn();
        if(misses>=2||guided)return help();
      }else{
        turn();
        hint('Find its twin!');
        if(guided)showPair();
      }
      say(...words(ch));
    }
    deck.forEach((ch,i)=>{
      const b=button(doors,'',()=>flip(b));b.index=i;close(b);
    });
    return {prompt:()=>{},help,plan:deck,hint:'Open two doors!'};
  }
  function teamBadge(foot){
    const badge=document.createElement('div');
    badge.className='ad-turn';badge.hidden=true;
    badge.setAttribute('role','status');foot.prepend(badge);
    const names={jason:'Daddy',mei:'Mommy',ramya:'Ramya',susie:'Grandma',mark:'Grandpa'};
    let partner,adult=false;
    function update(){
      if(!partner){badge.hidden=true;return;}
      const name=ABCHouse.bts()?(adult?BTSHouse.name(partner):'You'):(adult?names[partner]:'Luna');
      const avatar=ABCHouse.bts()&&adult?BTSHouse.avatar(partner):
        adult?ABCFamilyArt.portrait(partner,'wave'):ABCPorch.sprite('luna');
      badge.innerHTML=avatar+'<b>'+name+'</b>';
      badge.setAttribute('aria-label',name==='You'?'Your turn':name+'’s turn');
      badge.classList.toggle('ad-adult',adult);
      badge.hidden=false;hop(badge);
    }
    return {
      set(on,who,firstAdult=false){
        const newPartner=on&&(ABCHouse.bts()?BTSHouse.index(who)>=0:Object.hasOwn(names,who))?who:null;
        if(partner===newPartner)return;
        partner=newPartner;adult=firstAdult;update();
      },
      change(){if(partner){adult=!adult;update();}},
      next(){return partner?{partner,adult:!adult}:null;}
    };
  }
  const replayIcon='<svg aria-hidden="true" viewBox="0 0 32 32"><path d="M5 14A11 11 0 1 1 7 23M5 5V14H14" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"/></svg>';
  function installPractice(panel,foot,team,game,repeat){
    panel.setTeam=team.set;
    panel.hint=game.help;
    const again=button(foot,'Play this one again',repeat);
    again.className='ad-again';
    again.innerHTML=replayIcon+'<b>Again</b>';
  }
  function attach(nav,stage,{say,switchTo,award,save,cats}){
    const activities={puppies:ABCPuppies.play,count:picnic,find:listen,twins,build:(...args)=>ABCBuild.play(...args)};
    let active='trace',book;
    // Keep at most one unfinished board per activity, including its shuffled tiles.
    const skipped=new Map();
    function round(id,practice=null,teamStart=null){
      const panel=document.createElement('section');
      panel.dataset.game=id;
      const n=practice?practice.n:book.rounds[id]||0;
      panel.innerHTML='<div class="abc-playboard"></div><div class="abc-finish"><span role="status"></span><button type="button">Next<i class="abc-right"></i></button></div>';
      const [board,foot]=panel.children;
      const [message,next]=foot.children;
      const team=['count','find','twins'].includes(id)?teamBadge(foot):null;
      let won=false,touched=false;
      board.addEventListener('pointerdown',()=>{touched=true;},{once:true});
      board.addEventListener('click',()=>{touched=true;},{once:true});
      function forget(){
        skipped.delete(id);
        foot.querySelector('.ad-undo')?.remove();
      }
      function win(ch,language){
        if(won||active!==id||!panel.isConnected)return;
        won=true;forget();
        panel.classList.add('abc-happy');
        if(practice){
          message.textContent='Hooray!';
          if(ch)say(...words(ch,language));
          return;
        }
        message.textContent='Hooray! +3 tickets';
        book.rounds[id]=n+1;
        award(ch?words(ch,language):[],game.cheer);
      }
      const game=activities[id](board,n,say,win,line=>{message.textContent=line;},book,save,team?.change,practice?.plan);
      if(team){
        installPractice(panel,foot,team,game,()=>{
          panel.replaceWith(round(id,{n,plan:game.plan},team.next()));
        });
        if(teamStart)team.set(true,teamStart.partner,teamStart.adult);
      }
      message.textContent=game.hint;
      if(skipped.has(id)){
        const undo=button(foot,'Undo skip',()=>{
          const old=skipped.get(id);
          if(!old)return;
          forget();ABCHouse.stop();
          book.rounds[id]=old.n;save();
          const partner=team?.next()?.partner;
          old.panel.setTeam?.(!!partner,partner);
          panel.replaceWith(old.panel);
          old.panel.replay();
        });
        undo.className='ad-undo';
        undo.innerHTML=replayIcon+'<b>Undo</b>';
      }
      next.onclick=()=>{
        if(!won&&!practice){
          // A second tap on Next shouldn't replace real work with a blank board.
          if(touched||!skipped.get(id)?.touched){
            forget();
            skipped.set(id,{panel,n,touched});
          }
          if(id!=='twins'){book.rounds[id]=n+1;save();}
        }
        panel.replaceWith(round(id,null,team?.next()));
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
    for(const [id,label] of [...lessons,['cats','Cutie Sort']]){
      const b=button(nav,label,id==='cats'?cats:()=>select(id));
      b.dataset.room=id;
      b.innerHTML='<span>'+ABCPorch.icon(id)+'</span><b>'+(id==='trace'?'ABC':label)+'</b>';
    }
    return saved=>{
      if(book!==saved){
        skipped.clear();stage.replaceChildren();
      }else{
        for(const panel of stage.querySelectorAll('.abc-happy'))panel.remove();
      }
      book=saved;active='trace';stage.hidden=true;
      for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.room==='trace'));
    };
  }
  return {attach,art,words,card,pictures,shuffle,replayIcon};
})();
