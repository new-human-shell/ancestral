/* Use the same live seats and opt-in alerts as the library table. Both
   players run one chart locally and exchange just their final scores.
   No message text or notification fragment can set a destination. */
'use strict';
window.FarmTiltFriends=(()=>{
  const inviteLine='Join me at Tilt for a dance challenge?',accepted='I’m in!',left='I left the challenge.';
  const reminder=r=>'Tilt #'+r.id+' · I’m waiting by the dance machine in Wilmington. Open family play to join me within three minutes.';
  const lifetime=3*60*1000,limit=10*60*1000;
  const done=['Done',()=>closeModal(),'done'];
  const name=k=>FarmLife.names[k]||'Player';
  const button=()=>document.getElementById('tilt-invite');
  const lobby=(title,lines,actions=[done])=>FarmPage.scene(title,lines,actions,'tilt-challenge');
  const here=()=>modal.open&&modal.dataset.kind==='life-tilt-challenge';
  let round=null,viewed=null,invitation=null;
  const serial=match=>String(100000+parseInt(match.slice(0,8),16)%900000);
  function release(match,op='leave'){
    if(match)FarmTogether.foosball(op,{match}).catch(()=>{}).finally(()=>FarmTogether.flush());
  }
  // A live offer is issued to an authenticated seat, not to a device URL.
  // Never start just because another phone signed into the same seat.
  function bell(m,tapped){
    const me=FarmLife.role,r=round;
    const incoming=m?.guest===me&&m.stage==='pending';
    if(!incoming)invitation=null;
    else if(invitation?.match!==m.id)invitation={match:m.id,id:serial(m.id),peer:m.host,at:FarmWorld.instant()};
    if(r?.match&&r.phase==='waiting'){
      if(m?.id!==r.match||m.stage==='cancelled')return end(r,'That invitation ended.');
      if(m.stage==='playing'){
        if(!nearby(FarmGame.presence()))return leave(r);
        // Accept already returned the verified position to the other
        // device. Release both seats before the local chart starts.
        release(r.match);r.match=null;return start(r);
      }
    }
    if(incoming&&tapped&&!round)join(invitation);
    if(!round)banner();
  }
  const nonce=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('');
  const post=(r,line,key=nonce())=>FarmTogether.tiltNote(r.peer,'Tilt #'+r.id+' · '+line,key);
  function nearby(p){
    if(p?.place!=='food-games'||!FarmMall.open(p)||![3,5,8,15].includes(p.age))return false;
    const day=p.day;
    return Math.hypot(p.x-170,p.y-151)<=36&&FarmTilt.era({
      year:Math.floor(day/10000)-FarmYears.age()+3,month:Math.floor(day/100)%100-1,day:day%100});
  }
  // Read newest first. Only other authenticated players can supply an
  // invitation or the other score. A typed line alone never moves anyone.
  function pending(peer){
    if(invitation&&(!peer||invitation.peer===peer))return invitation;
    // During a rolling update an older host can still send a letter.
    const seen=new Set(),now=FarmWorld.instant();
    for(const e of FarmTogether.inbox()){
      if(e.kind!=='note'||peer&&e.peer!==peer||now-e.at>lifetime||e.at>now+5000)continue;
      const match=/^Tilt #(\d{6}) · (.+)$/.exec(e.line);
      if(!match)continue;
      const [,id,line]=match,key=e.peer+'-'+id;
      if(seen.has(key))continue;
      seen.add(key);
      if(!e.outgoing&&line===inviteLine&&FarmTogether.members().includes(e.peer))
        return {id,peer:e.peer,at:e.at};
    }
  }
  function banner(){
    const offer=!round&&pending(),old=button();
    if(viewed&&here()&&modal.querySelector('[data-choice=tilt-join]')&&pending(viewed.peer)?.id!==viewed.id){
      viewed=null;
      closeModal();
      FarmGame.note('That invitation ended.',4);
    }
    if(!offer){old?.remove();return;}
    if(old?.dataset.match===offer.id&&old.dataset.peer===offer.peer)return;
    old?.remove();
    const stage=document.querySelector('#farm-game .farm-stage');
    if(!stage)return;
    const b=document.createElement('button'),hint=document.createElement('small');
    b.id='tilt-invite';b.type='button';b.dataset.match=offer.id;b.dataset.peer=offer.peer;
    b.textContent=name(offer.peer)+' invited you to Tilt';
    hint.textContent='Dance challenge · Independence Mall';
    b.append(hint);b.onclick=()=>prompt(offer);stage.append(b);
  }
  function action(peer){
    const offer=!round&&pending(peer);
    return offer&&['Dance challenge at Tilt',()=>prompt(offer),'tilt-offer'];
  }
  function mailAction({from:peer,line,at}){
    const id=/^Tilt #(\d{6}) · /.exec(line)?.[1];
    if(!id||line!==reminder({id})||FarmWorld.instant()-at>lifetime)return;
    return ['Check dance invitation',async()=>{
      if(round)return;
      closeModal();
      try{
        const host=await FarmTogether.tiltHost(peer);
        if(!FarmTogether.active())return FarmFamilyKeys.open();
        const offer=pending(peer);
        if(!nearby(host)||offer?.id!==id)return FarmGame.note('That invitation ended.',4);
        prompt(offer);
      }catch(e){FarmGame.note(e.message,5);}
    },'tilt-offer'];
  }
  function reset(){
    const playing=round?.phase==='playing'&&modal.open&&modal.dataset.kind==='life-tilt-play';
    round=viewed=invitation=null;button()?.remove();
    if(here()||playing)closeModal();
  }
  function end(r,message){
    if(round!==r)return;
    if(r.match)release(r.match,r.phase?'leave':'decline');
    reset();
    if(message)FarmGame.note(message,5);
  }
  function leave(r){
    if(round!==r)return;
    end(r);
    if(r.match&&(!r.phase||r.phase==='waiting'))return;
    post(r,left).catch(()=>FarmGame.note('Offline. The challenge will expire.',4));
  }
  function waiting(r){
    const mail=FarmMail.canRemind(r.peer);
    lobby('Waiting for '+name(r.peer),'Stay beside the dance machine. Walking away cancels your three-minute invitation.',[
      ['Wait here',closeModal,'tilt-wait'],
      mail&&['Send mailbox reminder',()=>FarmMail.remind(r.peer,reminder(r),()=>round===r&&r.phase==='waiting'),
        'tilt-remind','Review first. Phone alerts depend on their mailbox settings.'],
      ['Cancel invitation',()=>leave(r),'tilt-cancel']]);
  }
  function invite(){
    if(round)return round.phase==='waiting'?waiting(round):lobby('Tilt','You’re already in a challenge.');
    const offer=pending();
    if(offer)return prompt(offer);
    const roles=FarmTogether.members();
    if(!roles.length)return lobby('Dance challenge','Connect to another player in family play to invite them here.',[
      ['Invite to Ancestral',()=>FarmInvites.picker(),'tilt-family'],done]);
    if(!nearby(FarmGame.presence()))return lobby('Dance challenge','Stand beside the dance machine to invite someone.');
    lobby('Dance challenge',['Pick someone to join you here. Each of you plays the same chart on your own phone.',
      'They can tap a game alert to join. Both scores appear in Messages.'],[
      ...roles.map(k=>[name(k),()=>send(k),'tilt-player-'+k,FarmTogether.pose(k)?'Playing now':'Away']),
      ['Phone notifications',()=>FarmFoosball.settings(),'tilt-alerts'],done]);
  }
  async function send(peer){
    if(round||!nearby(FarmGame.presence()))return;
    const id=String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000);
    const r=round={peer,id,phase:'sending',at:FarmWorld.instant()};
    lobby('Tilt','Inviting '+name(peer)+'…');
    try{
      try{
        const {foos}=await FarmTogether.foosball('invite',{other:peer,game:'tilt'});
        if(foos?.game!=='tilt'||foos.stage!=='pending'||foos.host!==FarmLife.role||foos.guest!==peer)
          throw Error('Couldn’t start a dance challenge.');
        if(round!==r)return release(foos.id);
        r.match=foos.id;r.id=serial(foos.id);
      }catch(e){
        if(e.code!==400||e.message!=='Unknown game.'||round!==r)throw e;
        await post(r,inviteLine);
      }
      if(round!==r)return;
      r.phase='waiting';
      if(here())waiting(r);
      sync();
    }catch(e){end(r,e.message);}
  }
  function prompt(offer){
    if(round||pending(offer.peer)?.id!==offer.id)return FarmGame.note('This invitation ended.',4);
    viewed=offer;
    lobby(name(offer.peer)+' · Tilt',['Join them at the arcade in their year and time?',
      'You’ll both play the same chart and share your scores in Messages.'],[
      ['Join at Tilt',()=>join(offer),'tilt-join'],['Decline',()=>{round=offer;leave(offer);},'tilt-decline']]);
  }
  // Match the foosball table's visit semantics, including paused clocks
  // and the household age offset. The destination is always this cabinet.
  function travel(p){
    FarmFollow.end('',false);
    if(FarmTowns.guiding)FarmTowns.guide('');
    const y=Math.floor(p.day/10000)-p.age+3,m=Math.floor(p.day/100)%100;
    const date=new Date(Date.UTC(y,m-1,p.day%100)).toISOString().slice(0,10);
    if(FarmYears.age()!==p.age){FarmDay.rememberVisit();FarmLife.set('age',p.age);}
    FarmDay.restoreClock({previewDate:date,preview:p.minutes,ticking:!!p.ticking});
    FarmGame.visitPlace('food-games','dance');
    if(!nearby(FarmGame.presence()))throw Error('Couldn’t reach the arcade.');
  }
  async function join(offer){
    if(round)return;
    const r=round={...offer,phase:'joining'};
    button()?.remove();
    lobby('Tilt','Checking the dance machine…');
    try{
      if(r.match){
        const {foos}=await FarmTogether.foosball('accept',{match:r.match,game:'tilt',cabinet:'dance'});
        if(round!==r)return release(r.match);
        if(!here())return end(r);
        if(foos?.id!==r.match||foos.game!=='tilt'||foos.stage!=='playing'||foos.guest!==FarmLife.role||
          foos.host!==r.peer||!nearby(foos.position))return end(r,'They’ve left the dance machine.');
        travel(foos.position);r.match=null;FarmTogether.flush();
      }else{
        const p=await FarmTogether.tiltHost(r.peer);
        if(round!==r)return;
        if(!here())return end(r);
        if(!nearby(p)||pending(r.peer)?.id!==r.id)return end(r,'They’ve left the dance machine.');
        travel(p);
        await post(r,accepted);
      }
      if(round===r)start(r);
    }catch(e){end(r,e.message);}
  }
  function start(r){
    r.phase='playing';
    if(here())closeModal();
    FarmTiltDance.play({challenge:true,opponent:name(r.peer),seed:Number(r.id),
      finish:score=>{
        if(r!==round||r.phase!=='playing')return;
        if(!Number.isSafeInteger(score)||score<0||score>999999999)return leave(r);
        r.score=score;r.key=nonce();scorecard(r);
      },quit:()=>{if(r.phase==='playing')leave(r);}});
  }
  async function scorecard(r){
    if(round!==r)return;
    r.phase='posting';
    lobby('Your score · '+r.score,'Sending your score to '+name(r.peer)+'…');
    try{
      await post(r,'Score '+r.score,r.key);
      if(round!==r)return;
      r.phase='scored';
      if(here())lobby('Your score · '+r.score,'Waiting for '+name(r.peer)+'. You can also see both scores in Messages.');
      sync();
    }catch(e){
      if(round===r)lobby('Your score · '+r.score,e.message,[
        ['Send score again',()=>scorecard(r),'tilt-retry'],['Leave',()=>leave(r),'tilt-leave']]);
    }
  }
  function sync(){
    const r=round;
    if(!r)return banner();
    if(!FarmTogether.members().includes(r.peer))return end(r,'Your partner disconnected.');
    if(r.phase==='sending'||r.phase==='joining')return;
    if(r.phase==='waiting'&&!nearby(FarmGame.presence()))return leave(r);
    if(FarmWorld.instant()-r.at>(r.phase==='waiting'?lifetime:limit))return end(r,'This challenge expired.');
    const prefix='Tilt #'+r.id+' · ';
    const note=FarmTogether.inbox().find(e=>!e.outgoing&&e.peer===r.peer&&e.kind==='note'&&
      e.at>=r.at-5000&&e.line.startsWith(prefix));
    if(!note||r.match)return;
    const line=note.line.slice(prefix.length);
    if(line===left)return end(r,name(r.peer)+' left the challenge.');
    const score=/^Score (\d{1,9})$/.exec(line);
    if(r.phase==='waiting'&&(line===accepted||score))return start(r);
    if(r.phase!=='scored'||!score)return;
    const other=Number(score[1]),result=r.score===other?'Tie!':r.score>other?'You win!':name(r.peer)+' wins!';
    const recap='You · '+r.score+'     '+name(r.peer)+' · '+other;
    const show=here()||!modal.open;
    end(r);
    if(show)lobby(result,recap);
    else FarmGame.note(result+' '+recap,6);
  }
  return {invite,action,mailAction,sync,reset,bell};
})();
