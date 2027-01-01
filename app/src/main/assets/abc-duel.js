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
  const friend=who=>ABCHouse.bts()?BTSHouse.name(who.toLowerCase()):who;
  function portrait(who){
    const c=document.createElement('span');
    c.className='race-person';
    c.setAttribute('aria-label',ABCHouse.bts()?friend(who):who==='Mena'?'Mena, a little elephant girl':'Everly, a little girl');
    c.setAttribute('role','img');
    c.innerHTML=ABCPorch.sprite(who.toLowerCase());
    return c;
  }
  function shell(title){
    if(!pane){
      pane=document.createElement('dialog');pane.id='abc-duel';
      pane.oncancel=e=>{e.preventDefault();back();};
      document.body.append(pane);
    }
    if(ABCHouse.bts()&&title==='Picture race')title='BTS Picture Race';
    pane.classList.toggle('race-band',ABCHouse.bts());
    pane.setAttribute('aria-label',(ABCHouse.bts()?'BTS':'ABC')+' House · Picture race');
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
    if(!leaving&&find('keep')){find('keep').click();return true;}
    if(!leaving&&match?.fromPlayers&&find('cancel')){leaveRace();players();return true;}
    if(!leaving&&(find('retry')||waitingFor)){waitingFor='';players();return true;}
    if(!leaving&&(find('ready')||pane.querySelector('[data-race^="invite-"]'))){
      match=null;ABCHouse.stop();invite();return true;
    }
    if(!leaving&&find('listen')&&!find('quit')){
      // Keep the game in place. A second tap in the same spot resumes it.
      const header=pane.querySelector('header'),board=pane.querySelector('section');
      const title=[...header.children],pause=!match.id&&!match.locked;
      if(pause)clearTimeout(timer);
      function resume(){
        board.removeEventListener('click',resume,true);
        header.replaceChildren(...title);
        if(pause)startClock();
      }
      header.replaceChildren();
      button(header,'keep','Keep playing',resume).focus({preventScroll:true});
      button(header,'quit','Leave race',leaveRace);
      board.addEventListener('click',resume,true);
      return true;
    }
    return leaveRace();
  }
  function leaveRace(){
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
    for(const who of ['Everly','Mena']){
      const b=button(list,who,friend(who),()=>solo(who));b.prepend(portrait(who));
    }
    const linked=FarmTogether.active()&&FarmTogether.members().length;
    if(!offer&&linked)button(root,'players','Invite a player',players);
    else if(!window.ABCStandalone)message(root,offer?'Finish your other game first.':'Connect to family play to invite someone.');
    if(linked)button(root,'alerts','Phone notifications',()=>ABCHouse.alerts(pane));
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
    match={id:m.id,fromPlayers:!!waitingFor&&waitingFor===m.guest};waitingFor='';
    const root=shell('Picture race');
    if(m.host===FarmLife.role){
      message(root,'Waiting for '+name(m.guest)+'…');
      button(root,'cancel','Cancel invitation',leaveRace);
    }else{
      message(root,(m.name||name(m.host))+' invited you to play.');
      button(root,'join','Play together',()=>FarmFoosball.openInvite(m.id));
      button(root,'decline','Decline',back);
    }
  }
  function solo(who){
    const root=shell('Picture race');
    const face=portrait(who);face.classList.add('race-face');root.append(face);
    const hello=ABCHouse.bts()?'Let’s play with '+friend(who)+'!':
      FarmLife.role==='luna'&&who==='Everly'?'Hi Luna! Let’s play!':
      (FarmLife.role==='luna'?'Hi Luna! ':'Hi! ')+'I’m '+who+'. Let’s play!';
    message(root,hello);
    ABCHouse.speak(hello);
    button(root,'ready','Ready!',()=>{
      match={who,side:0,round:0};deal([0,0],-1);
    });
  }
  function deal(score,side){
    const targetList=pictures.map((_,i)=>i);
    const take=()=>targetList.splice(Math.floor(Math.random()*targetList.length),1)[0];
    const choices=[take(),take(),take()];
    // Local play can add one more picture. Linked rounds use exactly the
    // choices dealt by the family service on both phones.
    if(ABCHouse.age()===4)choices.push(take());
    const target=choices.find(i=>i!==match.target);
    choices.sort((a,b)=>a-b);
    show({score,side,target,choices,r:match.round+1,done:score.includes(5)});
  }
  function startClock(){
    timer=setTimeout(()=>point(1),match.who==='Everly'?7200:5100);
  }
  function point(side){
    if(match.locked)return;
    match.locked=true;clearTimeout(timer);
    const score=match.score.slice();score[side]++;
    const line=pane.querySelector('[role=status]');
    line.textContent=(side?friend(match.who):'You')+' +1';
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
    const opponent=id?who:friend(who);
    Object.assign(match,{score:q.score,round:q.r,target:q.target,locked:q.done});
    const root=shell('Picture race');
    const score=document.createElement('div');score.className='race-score';root.append(score);
    const you=q.score[side],them=q.score[1-side];
    score.innerHTML='<span>You <b>'+you+'</b></span><span>'+esc(opponent)+' <b>'+them+'</b></span>';
    if(!id)score.lastChild.prepend(portrait(who));
    if(q.done){
      ABCHouse.stop();
      message(root,you===5?'You win!':opponent+' wins! Great game!');
      if(!id)button(root,'again','Play again',()=>solo(who));
      button(root,'done','Done',back);return;
    }
    const [ch,word,reading]=ABCPlay.card(pictures[q.target]);
    const script=ABCHouse.traditional()?ABCTraditional[ch]||ch:ch;
    const ask=button(root,'listen','▶ '+word+'  ',()=>listen(q.target));
    const glyph=document.createElement('span');glyph.lang=ABCHouse.bts()?'ko':'zh';glyph.textContent=script;
    ask.append(glyph,' '+reading);
    const row=document.createElement('div');row.className='race-pictures';root.append(row);
    if(q.choices.length===4)row.classList.add('race-four');
    for(const i of q.choices){
      const b=button(row,'pick-'+i,'',()=>answer(q,i,b));
      b.setAttribute('aria-label',prompt(i)[0][1]);b.append(art(pictures[i]));
      if(ABCHouse.bts())b.prepend(BTSHouse.face(ABCPlay.stickerMembers[pictures[i]],168));
    }
    message(root,q.side<0?'Tap the picture!':q.side===side?'You got a star!':opponent+' got a star!');
    listen(q.target);
    if(!id)startClock();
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
  return {invite,pending,live,receive,back,end,error,close(){if(pane?.open)leaveRace();},waiting:k=>waitingFor===k&&pane?.open};
})();
