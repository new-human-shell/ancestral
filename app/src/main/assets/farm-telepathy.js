/* A meeting place is a choice on this map. It never moves an avatar or
   publishes a Follow target. The standalone local game needs no account. */
'use strict';
window.FarmTelepathy=(()=>{
  const localOnly=document.currentScript?.hasAttribute('data-local-only');
  const places=['Practice room','Dumpling shop','Stadium','Han River','Karaoke','Night market','Rooftop'];
  const prompts=['Sulking','Midnight snack','An encore','Purple rain','Lachimolala','A secret handshake',
    'We missed the last train','The first snow','A song for just us','One more take','The dumpling incident',
    'I purple you','The group chat went quiet','A tiny concert','Where it all started','The best view'];
  const installed=()=>FarmLife.get('telepathyInstalled')===true;
  const owned=()=>FarmFamilyKeys.authorized()&&!FarmNameless.active&&!FarmLife.visiting&&!FarmJoin.current()?.paused;
  const account=()=>FarmJoin.current()?.key||localStorage.getItem('ancestral.family-device.v1');
  const ownSeat=()=>owned()&&!!account()&&(!['jason','mei','ramya','luna'].includes(FarmLife.role)||
    FarmFamilyKeys.seat()===FarmLife.role);
  const api=fields=>FarmJoin.identity('telepathy',fields);
  const x=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const heart='<svg width="22" height="19" viewBox="0 0 11 9" aria-hidden="true" shape-rendering="crispEdges"><path fill="currentColor" d="M1 0h3v1h1v1h1V1h1V0h3v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V8H4V7H3V6H2V5H1V4H0V1h1z"/><path fill="#fff9db" d="M1 1h2v1H2v1H1z"/></svg>';
  const button=(id,label,cl='')=>`<button type="button" data-tp="${id}" class="${cl}">${label}</button>`;
  const partner=(g,me)=>me===g.host?g.guest:g.host;
  const label=(room,role)=>room.players.find(p=>p.role===role)?.name||FarmLife.names[role]||'Player';
  const extra=(id,value,placeholder,max=80)=>`<input id="tp-${id}" aria-label="${placeholder}" placeholder="${placeholder}" maxlength="${max}" autocomplete="off" value="${x(value)}">`;
  const clueBox=(text='',open=false)=>`<details class="tp-custom"${open?' open':''}><summary>Use your own clue</summary>${extra('clue',text,'Your own clue (optional)')}</details>`;
  const sub=t=>`<p class="tp-sub">${t}</p>`;
  const title=t=>`<h2>${t}</h2>`;
  const pair=()=>`<span class="tp-pair" aria-hidden="true">${heart}<span>···</span>${heart}</span>`;
  let view=null,notice=null,ignored='',inboxTimer,epoch=0;
  function clearNotice(){notice?.remove();notice=null;}
  // An invite is only a prompt. Opening it reads the current offer again
  // through the player's key before showing Accept.
  function signal(offer){
    if(!offer||view||!ownSeat()||ignored===offer.id||document.hidden){clearNotice();return;}
    const host=[...document.querySelectorAll('dialog[open]')].at(-1)||document.body;
    if(notice?.dataset.id===offer.id&&notice.isConnected&&notice.parentElement===host)return;
    clearNotice();
    const b=document.createElement('div');
    b.id='tp-invite';b.dataset.id=offer.id;
    b.innerHTML=button('join',heart+x(offer.name||FarmLife.names[offer.from]||'A friend')+' invited you to Telepathy →')+
      '<button type="button" aria-label="Dismiss invitation banner">×</button>';
    b.firstElementChild.onclick=()=>{if(ownSeat())installAndOpen();clearNotice();};
    b.lastElementChild.onclick=()=>{ignored=offer.id;clearNotice();};
    // A non-modal banner can be tapped from a phone menu or the world.
    if(typeof b.showPopover==='function'){
      b.setAttribute('popover','manual');host.append(b);b.showPopover();
    }else host.append(b);
    b.offer=offer;
    notice=b;
  }
  document.addEventListener('toggle',e=>{
    if(notice&&e.target.tagName==='DIALOG')signal(notice.offer);
  },true);
  function watch(){
    if(localOnly)return;
    clearTimeout(inboxTimer);
    if(!document.hidden)inboxTimer=setTimeout(inbox,2500);
  }
  async function inbox(){
    clearTimeout(inboxTimer);
    if(view||document.hidden||!FarmFamilyKeys.authorized())return;
    // Live families get hints for free on their usual sync. Older phones
    // can be signed in while the shared walk is paused.
    const generation=epoch;
    if(ownSeat()&&!FarmTogether.familyActive()&&navigator.onLine!==false){
      try{
        const r=await api({action:'inbox'});
        if(generation===epoch&&!FarmTogether.familyActive())signal(r.telepathy);
      }catch{/* A missing key or connection must never interrupt the world. */}
    }
    if(generation===epoch&&!view)inboxTimer=setTimeout(inbox,30000);
  }
  function reset(){
    ++epoch;clearTimeout(inboxTimer);ignored='';clearNotice();
    if(view)close(view,false);
  }
  function map(pickable=false){
    const buttons=pickable?FarmTelepathyMap.points.map((_,i)=>
      `<button type="button" class="tp-pin" data-place="${i}" aria-label="Pick ${places[i]} on map"></button>`).join(''):'';
    return `<div class="tp-map"><canvas width="320" height="240" aria-label="Seven meeting places in Seoul"></canvas>${buttons}</div>`;
  }
  function draw(s,animate=false){
    cancelAnimationFrame(s.frame);
    const canvas=s.body.querySelector('canvas');
    if(!canvas)return;
    const g=s.room?.game,reveal=g?.phase==='reveal'&&!s.confirm;
    const t0=performance.now(),move=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
    function frame(now){
      if(!canvas.isConnected||s!==view)return;
      const progress=move?Math.min(1,(now-t0)/1450):1;
      FarmTelepathyMap.draw(canvas,{pick:g?.phase==='pick'?(g.mine?.place??s.pick):null,
        mine:reveal?g.mine.place:null,theirs:reveal?g.other.place:null,progress});
      if(progress<1)s.frame=requestAnimationFrame(frame);
    }
    frame(t0);
  }
  function select(s,i){
    s.pick=i;
    for(const b of s.body.querySelectorAll('[data-place]'))b.setAttribute('aria-pressed',String(Number(b.dataset.place)===i));
    const lock=s.body.querySelector('[data-tp=lock]');
    lock.disabled=i===null;lock.textContent=i===null?'Choose a place':'Lock in · '+places[i];
    draw(s);
  }
  function lobby(s){
    const r=s.room;
    let list='';
    if(r){
      const priority=r.me==='ramya'?'jason':'ramya';
      const players=[...r.players].sort((a,b)=>Number(b.role===priority)-Number(a.role===priority)||Number(b.online)-Number(a.online));
      const invite=p=>{
        const actor=FarmJoin.actor(p.role)||(['jason','ramya','mei','luna'].includes(p.role)?FarmLife.storyActor(p.role):null);
        const face=actor?avatar(actor,'tp-face'):heart;
        return `<button type="button" class="tp-player" data-invite="${x(p.role)}">${face}<span>Invite ${x(p.name)}</span><small>${p.online?'Online':'Offline'}</small><span>›</span></button>`;
      };
      list=players.length?'<div class="tp-people">'+players.slice(0,3).map(invite).join('')+
        (players.length>3?'<details><summary>More players</summary>'+players.slice(3).map(invite).join('')+'</details>':'')+'</div>':
        sub('No other players yet. Connect a friend through Invite on your phone.');
    }else if(!ownSeat()){
      list=sub(FarmNameless.active?'Play here on one phone. Two phones need signed-in Ancestral accounts.':
        'Return to your own signed-in character to invite someone on another phone.');
    }else if(!s.error)list=sub('Looking for players…');
    return '<div class="tp-split"><div>'+title('Where would we meet?')+map()+'</div><div class="tp-panel">'+
      sub('One clue. Seven places. Pick in secret and see if your paths cross.')+
      list+clueBox(s.clue,s.custom)+button('local','Pass one phone','tp-alt')+'</div></div>';
  }
  function invitePage(s,g,peer){
    const host=g.host===s.room.me;
    return '<div class="tp-split"><div>'+title(host?'Waiting for '+peer:peer+' invited you')+map()+'</div><div class="tp-panel">'+
      '<p class="tp-clue">'+x(g.clue)+'</p>'+
      sub(host?'You can go back to the world. Open Telepathy again to resume. Invitations last 15 minutes.':
        'Pick where you’d meet. Neither of you sees the other’s answer until both have locked in.')+
      (host?button('cancel','Cancel invitation','tp-alt'):button('accept','Play with '+peer,'tp-main')+button('decline','Decline','tp-alt'))+'</div></div>';
  }
  function picks(s,g,peer){
    let panel='';
    if(g.mine){
      panel=title('Locked in')+'<div class="tp-result tp-mine">'+x(places[g.mine.place])+
        (g.mine.reason?'<p>'+x(g.mine.reason)+'</p>':'')+'</div>'+
        sub('Waiting for '+peer+'. Your pick stays hidden until you both lock in.')+button('back','Back to the world','tp-alt');
    }else{
      panel='<div class="tp-places">'+places.map((name,i)=>`<button type="button" data-place="${i}"><b>${i+1}</b>${name}</button>`).join('')+
        '<small id="tp-status"></small></div>'+extra('reason',s.reason,'Why here? (optional)',140)+button('lock','Choose a place','tp-main');
    }
    return '<div class="tp-split"><div>'+sub(s.local?(s.first?'Player 2':'Player 1')+' · Pick in secret':'Where would you meet '+peer+'?')+
      '<h2 class="tp-clue">'+x(g.clue)+'</h2>'+map(!g.mine)+'</div><div class="tp-panel">'+panel+'</div></div>';
  }
  function revealPage(s,g,peer){
    const match=g.mine.place===g.other.place;
    const result=(name,pick,cl)=>`<div class="tp-result ${cl}"><small>${name}</small>${x(places[pick.place])}${pick.reason?'<p>“'+x(pick.reason)+'”</p>':''}</div>`;
    return '<div class="tp-split"><div>'+sub(x(g.clue))+title(match?'You found each other!':'So that’s where you went!')+
      map()+'</div><div class="tp-panel"><div class="tp-results">'+result(s.local?'Player 1':'You',g.mine,'tp-mine')+result(peer,g.other,'tp-other')+
      '</div><div class="tp-stats"><span>'+g.matches+' / '+g.played+' matches</span><span>Streak '+g.streak+'</span></div>'+
      (g.ready?sub('Waiting for '+peer+' to play again…')+button('back','Back to the world','tp-alt'):
        '<div id="tp-next-status">'+(g.otherReady?peer+' is ready!':'')+'</div>'+clueBox(s.clue,s.custom)+button('next','Next round','tp-main'))+
      button('replay','Replay routes','tp-link')+'</div></div>';
  }
  function render(s){
    if(s!==view)return;
    const r=s.room,g=r?.game;
    const peer=g?x(label(r,partner(g,r.me))):'';
    const readout=s.local?'Same phone':g?'Round '+g.round:r?'As '+x(FarmLife.names[r.me]||r.me):'Seoul';
    const end=g&&!s.confirm&&g.phase!=='invite';
    s.head.innerHTML=button('back','‹ Back','tp-link')+'<div>'+pair()+' Telepathy</div>'+
      (end?button('end','End','tp-link'):'<span>Seoul</span>');
    const score=g&&g.phase!=='invite'?' · '+g.matches+'/'+g.played:'';
    let html;
    if(s.confirm)html=title('End this game?')+sub('This clears the score for both of you.')+button('leave','End game','tp-main')+button('stay','Keep playing','tp-alt');
    else if(s.handoff)html=pair()+title('Pass to Player 2')+sub('Player 1’s pick is hidden. No peeking!')+button('take','I’m Player 2','tp-main');
    else if(!g)html=lobby(s);
    else if(g.phase==='invite')html=invitePage(s,g,peer);
    else if(g.phase==='pick')html=picks(s,g,peer);
    else html=revealPage(s,g,peer);
    s.body.innerHTML='<div class="tp-kicker">'+readout+score+'</div>'+html;
    // Position the seven map targets via CSSOM, also in restricted web builds.
    s.body.querySelectorAll('.tp-pin').forEach((b,i)=>{
      const [a,c]=FarmTelepathyMap.points[i];b.style.left=a/3.2+'%';b.style.top=c/2.4+'%';
    });
    if(s.body.querySelector('[data-tp=lock]'))select(s,s.pick);
    else {
      const stamp=g?.id+'-'+g?.round;
      const animate=g?.phase==='reveal'&&!s.confirm&&stamp!==s.shown;
      draw(s,animate);if(animate)s.shown=stamp;
    }
    s.clip.scrollTop=0;
    status(s);
  }
  function status(s){
    const g=s.room?.game;
    const small=s.body.querySelector('#tp-status');
    if(small)small.textContent=s.local?'Secret pick':g.otherLocked?'They locked in':'Pick in secret';
    s.errorEl.hidden=!s.error;
    s.errorEl.querySelector('span').textContent=s.error;
    s.dialog.classList.toggle('tp-busy',!!s.sending);
    s.dialog.setAttribute('aria-busy',String(!!s.sending));
    s.dialog.querySelector('.tp-busy-text').hidden=!s.sending;
  }
  function cleanRound(s){
    s.pick=null;s.reason='';s.clue='';s.custom=false;s.confirm=false;s.first=null;s.handoff=false;
  }
  function schedule(s,delay){
    clearTimeout(s.timer);
    if(s!==view||s.local||document.hidden||!ownSeat())return;
    const g=s.room?.game;
    s.timer=setTimeout(()=>send(s,'status'),delay??(g?(g.phase==='pick'&&!g.mine?2900:1450):5500));
  }
  function receive(s,r){
    const before=s.room,g=r.game,old=before?.game;
    if(!r.me||!Array.isArray(r.players)||before&&before.me!==r.me){close(s);return;}
    const changed=g?.id!==old?.id||g?.round!==old?.round;
    if(changed){cleanRound(s);s.error='';}
    if(old&&!g&&!s.sending)s.error=old.phase==='invite'?'The invitation ended.':'The other player left the game.';
    // Never replace a text field under someone's fingers on a poll.
    s.room=r;
    if(!before||changed||g?.phase!==old?.phase||!!g?.mine!==!!old?.mine||g?.ready!==old?.ready||
       (!g&&JSON.stringify(before.players)!==JSON.stringify(r.players)&&!s.body.contains(document.activeElement)))render(s);
    else{
      const ready=s.body.querySelector('#tp-next-status');
      if(ready)ready.textContent=g.otherReady?label(r,partner(g,r.me))+' is ready!':'';
      status(s);
    }
  }
  async function send(s,action,fields={}){
    if(s!==view||s.local||s.sending)return;
    if(!ownSeat()||account()!==s.account){close(s);return;}
    clearTimeout(s.timer);
    const poll=action==='status',n=++s.request;
    if(!poll){s.sending=true;s.error='';status(s);}
    let again;
    try{
      const g=s.room?.game;
      const r=await api({action,...(g&&!poll?{game:g.id,round:g.round}:{}),...fields});
      if(view!==s||n!==s.request||s.local)return;
      if(!ownSeat()||account()!==s.account){close(s);return;}
      if(!poll||s.retrying)s.error='';
      s.retrying=false;s.failures=0;
      receive(s,r);
    }catch(err){
      if(view!==s||n!==s.request||s.local)return;
      if(err.code===403){
        s.room=null;cleanRound(s);s.error='Sign in with your own Ancestral player to invite a friend.';again=30000;
        render(s);
      }else if(err.code===409){
        s.error=err.message;again=200;
      }else if(!err.code||err.code>=500){
        s.error='No connection. Trying again…';s.retrying=true;
        again=Math.min(20000,2000*++s.failures);
        if(!s.room)render(s);
      }else s.error=err.message||'Couldn’t send your choice. Try again.';
    }finally{
      if(view===s&&n===s.request){
        s.sending=false;status(s);schedule(s,again);
      }
    }
  }
  function onePhone(s,clue){
    clearTimeout(s.timer);s.request++;s.local=true;s.error='';s.sending=false;
    const prev=s.room?.game;
    const round=(prev?.round||0)+1;
    cleanRound(s);
    s.room={me:'one',players:[{role:'two',name:'Player 2'}],game:{
      id:'local',host:'one',guest:'two',round,phase:'pick',clue:clue||prompts[(round-1)%prompts.length],
      matches:prev?.matches||0,played:prev?.played||0,streak:prev?.streak||0}};
    render(s);
  }
  function localPick(s,pick){
    const g=s.room.game;
    if(s.first){
      g.mine=s.first;g.other=pick;g.phase='reveal';g.played++;
      if(g.mine.place===pick.place){g.matches++;g.streak++;}else g.streak=0;
    }else{
      s.first=pick;s.handoff=true;
    }
    s.pick=null;s.reason='';render(s);
  }
  function close(s,restart=true){
    if(s!==view)return;
    view=null;clearTimeout(s.timer);cancelAnimationFrame(s.frame);s.request++;
    s.dialog.close();s.dialog.remove();
    if(s.focus?.isConnected)s.focus.focus({preventScroll:true});
    if(restart)watch();
  }
  function back(){
    const s=view;
    if(!s)return false;
    if(s.confirm){s.confirm=false;render(s);}
    else if(s.local){s.confirm=true;render(s);}
    else close(s);
    return true;
  }
  function event(s,b){
    const what=b.dataset.tp;
    if(what==='back')return back();
    if(s.sending)return;
    if(b.dataset.place!==undefined)return select(s,Number(b.dataset.place));
    if(b.dataset.invite)return send(s,'invite',{other:b.dataset.invite,clue:s.clue.trim()});
    switch(what){
      case 'end':s.confirm=true;return render(s);
      case 'stay':s.confirm=false;return render(s);
      case 'leave':
        if(localOnly)return close(s);
        if(!s.local)return send(s,'leave');
        cleanRound(s);s.local=false;s.room=null;s.error='';render(s);
        if(ownSeat())send(s,'status');
        return;
      case 'local':return onePhone(s,s.clue.trim());
      case 'take':s.handoff=false;return render(s);
      case 'next':return s.local?onePhone(s,s.clue.trim()):send(s,'next',{clue:s.clue.trim()});
      case 'lock':{
        if(s.pick===null)return;
        const pick={place:s.pick,reason:s.reason.trim()};
        return s.local?localPick(s,pick):send(s,'pick',pick);
      }
      case 'decline':case 'accept':case 'cancel':return send(s,what);
      case 'replay':return draw(s,true);
      case 'retry':s.error='';status(s);return send(s,'status');
    }
  }
  function open(clue=''){
    if(view)return;
    clearNotice();clearTimeout(inboxTimer);++epoch;
    const dialog=document.createElement('dialog');
    dialog.id='telepathy-reader';dialog.setAttribute('aria-label','Telepathy');
    dialog.innerHTML='<div class="tp-head"></div><div class="tp-clip">'+
      '<div class="tp-error" role="status" hidden><span></span>'+button('retry','Refresh','tp-link')+'</div>'+
      '<div class="tp-body"></div></div><div class="tp-busy-text" role="status" hidden>Sending…</div>';
    const find=k=>dialog.querySelector('.tp-'+k);
    const s=view={dialog,account:localOnly?null:account(),focus:document.activeElement,
      head:find('head'),clip:find('clip'),body:find('body'),errorEl:find('error'),
      request:0,failures:0,room:null,local:false,error:'',sending:false};
    cleanRound(s);document.body.append(dialog);
    dialog.oncancel=e=>{e.preventDefault();back();};
    dialog.onclose=()=>close(s);
    dialog.onclick=e=>{
      const b=e.target.closest('button');
      if(b&&view===s){e.stopPropagation();event(s,b);}
    };
    dialog.oninput=e=>{
      if(e.target.id==='tp-reason')s.reason=e.target.value;
      if(e.target.id==='tp-clue')s.clue=e.target.value;
    };
    dialog.addEventListener('toggle',e=>{if(e.target.matches('.tp-custom'))s.custom=e.target.open;},true);
    dialog.onkeydown=e=>{
      if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();e.target.blur();}
      if(e.key!=='Escape'&&e.key!=='BrowserBack')e.stopPropagation();
    };
    if(localOnly)onePhone(s,clue);
    else render(s);
    dialog.showModal();
    if(!localOnly&&ownSeat())send(s,'status');
  }
  function installAndOpen(){
    if(!FarmLife.profile)FarmLife.start({profile:state.profile});
    if(!installed()){
      if(!FarmLife.merge({telepathyInstalled:true}))return;
      document.dispatchEvent(new Event('telepathy-installed'));
    }
    open();
  }
  function resume(){
    if(view&&!view.local&&ownSeat())send(view,'status');
    if(!view)watch();
  }
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden)return resume();
    if(view)clearTimeout(view.timer);
    clearNotice();clearTimeout(inboxTimer);
  });
  window.addEventListener('online',resume);
  return {installed,open,installAndOpen,back,watch,signal,reset};
})();
