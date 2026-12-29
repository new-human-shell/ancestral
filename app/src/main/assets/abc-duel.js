/* A shared picture race. The same prompts and art are used in solo and
   linked play. Live points only come from the family service. */
'use strict';
window.ABCDuel=(()=>{
  const {pictures,words,art}=ABCPlay;
  let pane,match,timer,waitingFor='',leaving=false;
  const find=id=>pane.querySelector('[data-race="'+id+'"]');
  const name=k=>FarmLife.names[k]||'Player';
  const prompt=i=>words(pictures[i]);
  const listen=i=>ABCHouse.say(...prompt(i));
  function portrait(who){
    const c=document.createElement('canvas');c.width=c.height=52;
    c.setAttribute('aria-label',who==='Mina'?'Mina, a little elephant girl':'Everly, a little girl');
    c.setAttribute('role','img');
    const {rect:r,ellipse:e}=FarmArt.brush(c.getContext('2d'));
    const ink='#392941',gold='#ffb641',hair='#733538',skin='#ffcb9b',mint='#67d3be';
    const oval=(x,y,w,h,col)=>{e(x,y,w,h,ink);e(x,y,w-1,h-1,col);};
    if(who==='Mina'){
      for(const x of [11,40]){
        oval(x,26,11,16,'#84bdcc');e(x,27,8,12,'#ec9f9e');
      }
      oval(25,42,13,9,'#df6449');r(19,44,13,3,gold);
      oval(25,24,16,18,'#9fd6d9');
      for(const x of [17,33]){e(x,31,4,2,'#f3a6a7');r(x-2,21,4,1,ink);}
      oval(25,35,5,10,'#9fd6d9');e(25,31,5,5,'#9fd6d9');
      r(25,40,11,6,ink);r(25,39,10,5,'#9fd6d9');
      oval(36,40,4,4,'#a9dddb');r(34,39,4,2,'#426073');
      for(const y of [33,37])r(23,y,5,1,'#6298ac');
      for(const [x,y] of [[12,8],[16,5],[20,8],[18,12],[13,12]])e(x,y,3,3,'#f77661');
      e(16,9,2,2,'#ffea73');
    }else{
      for(const x of [10,40]){oval(x,16,9,9,hair);e(x-2,13,4,2,'#b15e48');r(x-3,22,7,3,gold);}
      oval(25,23,19,20,hair);oval(25,44,14,7,mint);
      oval(25,27,15,15,skin);
      e(17,16,8,6,hair);e(29,14,10,6,hair);e(35,17,6,5,hair);
      r(23,9,8,2,'#b15e48');r(11,19,6,2,gold);
      for(const x of [15,35])e(x,32,3,2,'#ed967e');
      r(22,34,7,2,ink);r(23,36,5,1,ink);r(24,35,3,1,'#e99076');
      r(20,45,11,2,'#fcf1af');
    }
    for(const x of [18,32]){e(x,27,2,3,ink);r(x,25,1,2,'#fff');}
    return c;
  }
  function shell(title){
    if(!pane){
      pane=document.createElement('dialog');pane.id='abc-duel';pane.setAttribute('aria-label','ABC House · Picture race');
      pane.oncancel=e=>{e.preventDefault();back();};
      document.body.append(pane);
    }
    if(!pane.open)pane.showModal();
    pane.innerHTML='<header><button data-race="back" aria-label="Back">‹</button><b>'+esc(title)+'</b></header><section></section>';
    find('back').onclick=back;
    return pane.querySelector('section');
  }
  function button(parent,id,text,fn){
    const b=document.createElement('button');b.type='button';b.dataset.race=id;
    b.textContent=text;b.onclick=fn;parent.append(b);return b;
  }
  function message(root,line){
    const p=document.createElement('p');p.setAttribute('role','status');p.textContent=line;root.append(p);return p;
  }
  function back(){
    if(!pane?.open)return false;
    const id=match?.id;
    waitingFor='';match=null;clearTimeout(timer);ABCHouse.stop();pane.close();
    if(id&&!leaving)FarmFoosball.raceExit(id);
    return true;
  }
  function end(id){
    if(id!==match?.id)return;
    leaving=true;back();leaving=false;
  }
  function invite(){
    const offer=FarmFoosball.raceOffer();
    if(offer?.game==='abc'&&offer.stage==='pending')return pending(offer);
    const root=shell('Picture race');
    message(root,'Listen and tap the matching picture. First to five wins!');
    const list=document.createElement('div');list.className='race-friends';root.append(list);
    for(const who of ['Everly','Mina']){
      const b=button(list,who,who,()=>solo(who));b.prepend(portrait(who));
    }
    const linked=FarmTogether.active()&&FarmTogether.members().length;
    if(!offer&&linked)button(root,'players','Invite a player',players);
    else message(root,offer?'Finish your other game first.':'Connect to family play to invite someone.');
    if(linked)button(root,'alerts','Phone notifications',()=>{
      back();while(ABCHouse.back()){}FarmFoosball.settings();
    });
  }
  function players(){
    const root=shell('Invite a player');
    message(root,'You can play from different places.');
    for(const k of FarmTogether.members())button(root,'invite-'+k,name(k),()=>{
      waitingFor=k;
      const body=shell('Picture race');
      message(body,'Inviting '+name(k)+'…');
      FarmFoosball.raceInvite(k);
    });
  }
  function error(line){
    if(!waitingFor||!pane?.open)return;
    waitingFor='';const root=shell('Picture race');
    message(root,line);button(root,'retry','Back to players',players);
  }
  function pending(m){
    waitingFor='';match={id:m.id};
    const root=shell('Picture race');
    if(m.host===FarmLife.role){
      message(root,'Waiting for '+name(m.guest)+'…');
      button(root,'cancel','Cancel invitation',back);
    }else{
      message(root,(m.name||name(m.host))+' invited you to play.');
      button(root,'join','Play together',()=>FarmFoosball.openInvite(m.id));
      button(root,'decline','Decline',back);
    }
  }
  function solo(who){
    const root=shell('Picture race');
    const face=portrait(who);face.className='race-face';root.append(face);
    message(root,(FarmLife.role==='luna'?'Hi Luna! ':'Hi! ')+'I’m '+who+'. Let’s play!');
    button(root,'ready','Ready!',()=>{
      match={who,side:0,round:0};deal([0,0],-1);
    });
  }
  function deal(score,side){
    const targetList=pictures.map((_,i)=>i);
    const take=()=>targetList.splice(Math.floor(Math.random()*targetList.length),1)[0];
    const choices=[take(),take(),take()];
    const target=choices.find(i=>i!==match.target);
    choices.sort((a,b)=>a-b);
    show({score,side,target,choices,r:match.round+1,done:score.includes(5)});
  }
  function point(side){
    if(match.locked)return;
    match.locked=true;clearTimeout(timer);
    const score=match.score.slice();score[side]++;
    const line=pane.querySelector('[role=status]');
    line.textContent=(side?match.who:'You')+' +1';
    find('pick-'+match.target).classList.add('race-right');
    timer=setTimeout(()=>deal(score,side),800);
  }
  async function answer(q,i,b){
    const game=match;
    if(game.locked||game.round!==q.r||b.disabled)return;
    if(i!==q.target){
      b.disabled=true;
      pane.querySelector('[role=status]').textContent='Try another picture!';
      return;
    }
    if(!game.id)return point(0);
    game.locked=true;
    try{
      const {foos}=await FarmTogether.foosball('answer',{match:game.id,round:q.r,choice:i});
      if(match!==game||game.round!==q.r)return;
      if(foos?.quiz?.r>q.r)return receive(game.id,foos.quiz);
      pane.querySelector('[role=status]').textContent='Ready? Tap again!';
    }catch{
      if(match!==game||game.round!==q.r)return;
      pane.querySelector('[role=status]').textContent='Reconnecting…';FarmTogether.flush();
    }
    game.locked=false;
  }
  function show(q){
    clearTimeout(timer);
    const {side,who,id}=match;
    Object.assign(match,{score:q.score,round:q.r,target:q.target,locked:q.done});
    const root=shell('Picture race');
    const score=document.createElement('div');score.className='race-score';root.append(score);
    const you=q.score[side],them=q.score[1-side];
    score.innerHTML='<span>You <b>'+you+'</b></span><span>'+esc(who)+' <b>'+them+'</b></span>';
    if(!id)score.lastChild.prepend(portrait(who));
    if(q.done){
      ABCHouse.stop();
      message(root,you===5?'You win!':who+' wins! Great game!');
      if(!id)button(root,'again','Play again',()=>solo(who));
      button(root,'done','Done',back);return;
    }
    const [[,word],[,pinyin]]=prompt(q.target),ch=pictures[q.target];
    const han=FarmLife.get('abcHouse',{}).traditional?ABCTraditional[ch]||ch:ch;
    const ask=button(root,'listen','▶ '+word+'  ',()=>listen(q.target));
    const glyph=document.createElement('span');glyph.lang='zh';glyph.textContent=han;
    ask.append(glyph,' '+pinyin);
    const row=document.createElement('div');row.className='race-pictures';root.append(row);
    for(const i of q.choices){
      const b=button(row,'pick-'+i,'',()=>answer(q,i,b));
      b.setAttribute('aria-label',prompt(i)[0][1]);b.append(art(pictures[i]));
    }
    message(root,q.side<0?'Tap the picture!':q.side===side?'You got a star!':who+' got a star!');
    listen(q.target);
    if(!id)timer=setTimeout(()=>point(1),who==='Everly'?7200:5100);
    else{
      match.locked=true;
      row.inert=true;
      timer=setTimeout(()=>{row.inert=false;match.locked=false;},q.r===1?1800:1000);
    }
  }
  function receive(id,quiz){
    if(id!==match?.id||!quiz||quiz.r<=match.round)return;
    show(quiz);
  }
  function live(m,side,who){
    if(match?.id!==m.id||match.round==null||!pane?.open){
      ABCHouse.open();ABCHouse.stop();
      match={id:m.id,side,who,round:0};
    }
    receive(m.id,m.quiz);
  }
  return {invite,pending,live,receive,back,end,error,waiting:k=>waitingFor===k&&pane?.open};
})();
