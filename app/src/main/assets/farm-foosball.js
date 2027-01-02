/* The tables at Pine Valley and Yayayay House. The invitation ID only locates a match.
   The current installation has to own the invited seat before it can travel. */
'use strict';
window.FarmFoosball=(()=>{
  const {show,text,fine}=FarmPage;
  const pine='food-pine-valley';
  const tables={
    [pine]:{x:36,y:220,name:'Pine Valley Library'},
    rabbit:{x:227,y:288,name:'Yayayay House'}
  };
  // The same anchor drives the art, solid footprint, tap and multiplayer arrival.
  function install(place,{d,r,e,line,box},targets,blocks){
    const {x,y}=tables[place];
    targets.push({kind:'look',id:'foosball',label:'Play foosball',x,y,hitbox:{x:x-25,y:y-54,w:47,h:48}});
    blocks.push({key:'foosball',x:x-21,y:y-43,w:40,h:34});
    const ink='#26354a',ice='#a1e6db',wood='#aa5938',honey='#e49b52',sun='#ffd372',
      red='#ca3346',ivory='#fff5e3',shadow='#37273c47';
    d.save();d.translate(x-36,y-220);
    e(35,208,23,6,shadow);
    for(const x of [18,43]){
      line(x,191,x-3,210,ink,4);line(x+4,190,x+8,211,ink,4);
      line(x+5,191,x+8,209,'#735045',2);
    }
    box(17,193,36,13,'#754d49',ink,honey);r(19,201,32,2,'#432e3a');
    box(14,173,42,26,'#b8b3be',ink,ivory);box(16,175,38,20,'#468660',ink);
    r(18,177,34,1,ice);r(18,192,34,1,ice);r(34,176,1,18,ivory);
    e(35,185,4,4,ivory);e(35,185,3,3,'#468660');
    for(const [x,left,n] of [[19,true,1],[23,true,2],[27,false,3],[32,true,5],[37,false,5],[42,true,3],[46,false,2],[50,false,1]]){
      r(x,170,1,28,'#cccfd3');r(x,170,1,3,ink);
      r(x-1,left?167:195,3,6,wood);r(x,left?168:196,2,4,sun);
      for(let i=0;i<n;i++){
        const y=176+Math.round(16*(i+.5)/n);
        r(x-1,y-1,3,3,ink);r(x-1,y-1,2,2,left?'#ff5448':'#6457bc');
      }
    }
    r(31,194,8,3,ink);r(39,181,2,2,ivory);
    e(15,213,6,3,ink);e(15,211,6,3,red);r(12,205,6,6,red);e(15,205,6,2,ink);
    d.restore();
  }
  const game=()=>window.FarmFoosballGame;
  const title=k=>FarmLife.names[k]||'A player';
  const valid=id=>typeof id==='string'&&/^[a-f0-9]{32}$/.test(id);
  function nearby(p,place=p?.place){
    const spot=tables[place];
    return !!spot&&p?.place===place&&Math.hypot(p.x-spot.x,p.y-spot.y)<=32;
  }
  const venue=m=>tables[m.position?.place]?.name||tables[pine].name;
  function arrive(place){
    if(place==='rabbit'){
      const {x,y}=tables.rabbit;
      if(!FarmGame.standWhere({scene:'inside',house:'home',map:place,x,y,face:'up'}))return false;
    }else FarmGame.visitPlace(pine,'foosball');
    return nearby(FarmGame.presence(),place);
  }
  function visit(place){
    FarmFollow.end();
    if(arrive(place))table();
  }
  const request=(op,fields)=>FarmTogether.foosball(op,fields);
  const quit=['Leave',()=>closeModal(),'leave'];
  const rail='<div class="foos-surface foos-preview"><canvas width="324" height="110" role="img" aria-label="The wooden rail and players"></canvas></div>';
  const cancelled='Sorry, they walked away. Maybe next time.';
  let current=null,joining='',pendingTap='',busy=false,serial=0,activeId='',lastNotice='',timer;
  let lastFrame=0,lastPacket=0,wsAt=0,sending=false;
  const ended=new Set();
  function remember(id){
    ended.add(id);
    if(ended.size>24)ended.delete(ended.values().next().value);
  }
  const abc=m=>m?.game==='abc';
  const mine=()=>current?.host===FarmLife.role;
  const peer=()=>mine()?current.guest:current.host;
  const button=()=>document.getElementById('foosball-invite');
  function notify(id,kind){
    try{
      const native=window.AncestralFoosball;
      if(native?.enabled())native.notify(id,kind);
      if(kind==='clear'&&navigator.serviceWorker)
        navigator.serviceWorker.getRegistration().then(async reg=>{
          if(reg?.getNotifications)for(const n of await reg.getNotifications({tag:'foosball'}))
            if(n.data?.id===id)n.close();
        }).catch(()=>{});
    }catch{}
  }
  function banner(m){
    const {id}=m;
    if(button()?.dataset.match===id)return;
    button()?.remove();
    const stage=document.querySelector('#farm-game .farm-stage');
    if(!stage)return;
    const b=document.createElement('button');
    b.type='button';b.id='foosball-invite';b.dataset.match=id;
    b.textContent=(m.name||title(m.host))+(abc(m)?' invited you to ABC House':' invited you to play foosball');
    const detail=document.createElement('small');
    detail.textContent=abc(m)?'Join the picture race':'Play now · '+venue(m);
    b.append(detail);b.onclick=()=>openInvite(id);stage.append(b);
  }
  function status(message){
    const hint=modal.open&&modal.querySelector('.foosball-info');
    if(hint)hint.textContent=message;
    else if(FarmGame.isOpen())FarmGame.note(message,5);
  }
  function page(label,body,actions){
    const root=show(label,body+'<small role="status" class="foosball-info"></small>',actions,'foosball-lobby');
    const preview=root.querySelector('.foos-preview');
    if(preview)game().preview(preview);
    return root;
  }
  const alerts=['Phone notifications',()=>settings(),'foos-alerts'];
  function table(){
    if(current?.stage==='pending')return inbox();
    page('Foosball',rail+text('Pick a side of the table. First to five goals wins.'),[
      ['Play a stranger',()=>{
        const names=['Sam','Ari','Kit','Leslie','Jules'];
        game().open({mode:'npc',opponent:names[Math.floor(Math.random()*names.length)],send:()=>{},onExit:()=>{}});
      },'foos-npc'],['Invite a player',players,'foos-invite'],FarmTogether.active()&&alerts]);
  }
  function players(){
    const roles=FarmTogether.members(),place=FarmGame.presence()?.place,here=k=>nearby(FarmTogether.pose(k),place);
    if(!roles.length)return page('Invite a player',text('Connect with someone in family play to invite them here.'),[
      ['Invite to Ancestral',()=>FarmInvites.picker(),'foos-family'],['Back',()=>FarmNavigation.pop()||table(),'foos-table']]);
    roles.sort((a,b)=>Number(here(b))-Number(here(a))||title(a).localeCompare(title(b)));
    page('Play with someone',fine('They can join you here from anywhere. Phone alerts need to be on for that player.'),
      [...roles.map(k=>[title(k),()=>invite(k),'foos-player-'+k,here(k)?'At the table':FarmTogether.pose(k)?'Playing now':'Away']),
        ['Back',()=>FarmNavigation.pop()||table(),'foos-table']]);
  }
  function inbox(){
    if(abc(current))return ABCDuel.invite();
    if(current?.stage==='pending'){
      const {id}=current;
      if(mine())return page('Waiting for '+title(peer()),rail+
        text('You can close this and stay beside the table. Walking away cancels the invitation.'),[
          ['Wait here',closeModal,'foos-wait'],['Cancel invitation',()=>leave(id),'foos-cancel']]);
      return page('Foosball at '+venue(current),text((current.name||title(peer()))+' invited you to play.'),[
        ['Join at the table',()=>openInvite(id),'foos-join'],['Decline',()=>leave(id),'foos-decline'],alerts]);
    }
    const here=nearby(FarmGame.presence());
    const travel=!here&&FarmSpaceTime.allowed();
    page('Foosball',text('At Yayayay House, look beside the downstairs bookcases across from Luna’s playroom. At Pine Valley Library in Wilmington, go left past the blue shelf and look below the green chairs.'),[
      here&&['Play foosball',table,'foos-table'],
      travel&&FarmLife.household&&[tables.rabbit.name,()=>visit('rabbit'),'foos-home'],
      travel&&[tables[pine].name,()=>visit(pine),'foos-go'],alerts,quit]);
  }
  async function invite(other,kind){
    const race=kind==='abc';
    if(busy){
      if(race)ABCDuel.error('An invitation is already being sent. Try again in a moment.');
      return;
    }
    if(!race&&!nearby(FarmGame.presence()))return status('Stand beside the foosball table to invite someone.');
    const ticket=serial;busy=true;if(!race)status('Inviting '+title(other)+'…');
    try{
      const {foos}=await request('invite',{other,game:kind});
      if(ticket!==serial)return;
      if(!foos?.id)throw Error('Couldn’t start this invitation.');
      busy=false;sync(foos);
      if(race){
        if(!abc(foos)||!ABCDuel.waiting(other))return leave(foos.id);
        return ABCDuel.pending(foos);
      }
      if(!nearby(FarmGame.presence(),foos.position.place))return leave(foos.id);
      if(modal.open&&modal.dataset.kind==='life-foosball-lobby')inbox();
    }catch(e){if(serial===ticket){if(race)ABCDuel.error(e.message);else status(e.message);}}
    finally{if(serial===ticket)busy=false;}
  }
  function stop(){
    clearInterval(timer);timer=null;
    if(abc(current))ABCDuel.end(current.id);
    if(activeId){activeId='';game().close();}
    button()?.remove();
  }
  function leave(id,walked=false){
    if(!id||current?.id!==id)return;
    const decline=!mine()&&current.stage==='pending';
    remember(id);stop();current=null;notify(id,'clear');
    if(modal.open&&modal.dataset.kind==='life-foosball-lobby')closeModal();
    request(decline?'decline':'leave',{match:id}).catch(()=>{}).finally(()=>FarmTogether.flush());
    if(walked)status('You left the table. Invitation cancelled.');
  }
  function move(p){
    if(current&&!abc(current)&&mine()&&!nearby(p,current.position?.place)&&!busy)leave(current.id,true);
  }
  function away(){
    if(activeId||mine())stop();
  }
  function reset(){
    serial++;stop();busy=false;current=null;pendingTap=joining=lastNotice='';
    ended.clear();clearAlerts();
  }
  // The app may still be starting or resuming its authenticated session.
  // Wait for an actual sync, then revalidate on the server before travelling.
  function openInvite(id){
    if(!valid(id)||ended.has(id)||activeId===id||joining===id)return;
    pendingTap=id;
    if(!FarmTogether.active())return;
    if(current?.id===id&&current.guest===FarmLife.role&&current.stage==='pending')return accept(id);
    FarmTogether.flush();
  }
  function travel(p){
    if(!nearby(p))throw Error('The table is empty now.');
    FarmFollow.end('',false);
    if(FarmTowns.guiding)FarmTowns.guide('');
    const age=[3,5,8,15].includes(p.age)?p.age:3;
    const year=Math.floor(p.day/10000)-age+3,month=Math.floor(p.day/100)%100;
    const date=new Date(Date.UTC(year,month-1,p.day%100));
    if(FarmYears.age()!==age){FarmDay.rememberVisit();FarmLife.set('age',age);}
    FarmDay.restoreClock(p.preview?{previewDate:date.toISOString().slice(0,10),preview:p.minutes,ticking:!!p.ticking}:
      {previewDate:null,preview:null});
    if(!arrive(p.place))throw Error('Couldn’t reach the table.');
  }
  async function accept(id){
    if(joining||busy)return;
    const ticket=serial;
    pendingTap='';joining=id;busy=true;
    try{
      const {foos}=await request('accept',{match:id,game:current?.game,table:current?.position?.place});
      if(ticket!==serial)return;
      if(foos?.id!==id||foos.guest!==FarmLife.role||foos.stage!=='playing')throw Error(cancelled);
      // Back or Decline can win the race with the response.
      if(ended.has(id)){
        request('leave',{match:id}).catch(()=>{});
        return;
      }
      if(!abc(foos))travel(foos.position);
      notify(id,'clear');busy=false;sync(foos);FarmTogether.flush();
    }catch(e){
      if(ticket!==serial)return;
      if(e.code===409||e.code===410){button()?.remove();notify(id,'clear');}
      status(e.message||cancelled);FarmTogether.flush();
    }finally{if(serial===ticket){joining='';busy=false;}}
  }
  function sync(m){
    if(busy||document.hidden||!FarmTogether.active())return;
    const me=FarmLife.role;
    if(m&&(!valid(m.id)||m.guest!==me&&m.host!==me||ended.has(m.id)))m=null;
    const previous=current;
    if(previous&&previous.id!==m?.id){
      stop();notify(previous.id,'clear');
      if(modal.open&&modal.dataset.kind==='life-foosball-lobby')closeModal();
      if(previous.stage==='playing')status('The match ended.');
      else if(previous.host===me)status('The invitation ended.');
    }
    // The notification link is only a match ID. Wait for this player’s
    // authenticated snapshot to route it to the correct game.
    if(m?.game==='tilt'){
      current=null;
      const tapped=pendingTap===m.id;
      pendingTap='';
      if(m.guest===me){
        if(m.stage==='cancelled'){
          remember(m.id);notify(m.id,'tilt-cancel');
          FarmGame.note('That dance invitation ended.',4);
        }else if(m.stage==='playing'||tapped)notify(m.id,'clear');
        else if(lastNotice!==m.id){lastNotice=m.id;notify(m.id,'tilt-invite');}
      }
      return FarmTiltFriends.bell(m,tapped);
    }
    window.FarmTiltFriends?.bell(null,false);
    current=m;
    if(pendingTap&&pendingTap!==m?.id){notify(pendingTap,'clear');pendingTap='';status('That invitation has ended.');}
    if(!m)return;
    if(m.stage==='cancelled'){
      pendingTap='';stop();current=null;remember(m.id);
      if(modal.open&&modal.dataset.kind==='life-foosball-lobby')closeModal();
      if(m.guest===me){notify(m.id,abc(m)?'abc-cancel':'cancel');status(abc(m)?'That ABC House invitation ended.':cancelled);}
      return;
    }
    if(m.stage==='pending'){
      if(!mine()){
        if(pendingTap===m.id)return accept(m.id);
        if(lastNotice!==m.id){lastNotice=m.id;notify(m.id,abc(m)?'abc-invite':'invite');}
        banner(m);
      }
      return;
    }
    if(m.stage!=='playing')return;
    if(abc(m)){
      pendingTap='';button()?.remove();
      activeId=m.id;
      return ABCDuel.live(m,mine()?0:1,title(peer()));
    }
    if(activeId===m.id)return;
    if(!nearby(FarmGame.presence(),m.position?.place))return leave(m.id);
    pendingTap='';button()?.remove();start(m);
  }
  // Use the existing authenticated motion socket. Fall back to one in-flight
  // HTTP frame at a time, dropping intermediate frames on slow connections.
  function receive({id,frame,quiz},socket=true){
    if(quiz&&id===activeId&&abc(current))return ABCDuel.receive(id,quiz);
    if(!activeId||id!==activeId||frame?.t!==(mine()?'i':'s')||
       !Number.isSafeInteger(frame.n)||frame.n<=lastFrame)return;
    lastFrame=frame.n;lastPacket=performance.now();if(socket)wsAt=lastPacket;
    game().receive(frame);
  }
  async function send(id,frame){
    if(!activeId||activeId!==id)return;
    if(FarmMotion.foosball(id,peer(),frame)&&performance.now()-wsAt<1400)return;
    if(sending)return;
    sending=true;
    try{
      const response=await request('frame',{match:id,frame});
      if(response.frame)receive({id,frame:response.frame},false);
    }catch(e){if([403,409,410].includes(e.code)&&activeId===id)FarmTogether.flush();}
    finally{sending=false;}
  }
  function start(m){
    const id=activeId=m.id;
    lastFrame=0;lastPacket=wsAt=performance.now();sending=false;
    game().open({mode:mine()?'host':'guest',opponent:title(peer()),send:frame=>send(id,frame),onExit:()=>leave(id)});
    timer=setInterval(()=>{
      if(id!==activeId)return;
      if(performance.now()-lastPacket>14000){leave(id);status('Lost the other player. The table is free again.');}
    },1000);
  }
  const cacheName='ancestral-foosball-push';
  const marker=reg=>new URL('./foosball-bell',reg.scope).href;
  const native=()=>window.AncestralFoosball;
  const web=()=>!window.AncestralNative?.linux&&!!(navigator.serviceWorker&&window.PushManager&&window.Notification&&window.caches);
  async function hasBell(){
    if(!web())return false;
    try{
      const reg=await navigator.serviceWorker.getRegistration();
      return !!(reg&&await (await caches.open(cacheName)).match(marker(reg)));
    }catch{return false;}
  }
  async function clearAlerts(){
    try{
      if(native()){FarmTogether.foosballAlerts(false);return;}
      if(!web())return;
      const reg=await navigator.serviceWorker.getRegistration();
      if(!reg)return;
      const cache=await caches.open(cacheName);
      await cache.delete(marker(reg));
      await cache.delete(new URL('./foosball-last',reg.scope).href);
      if(reg.getNotifications)for(const n of await reg.getNotifications({tag:'foosball'}))n.close();
    }catch{}
  }
  async function settings(returnTo=modal.querySelector('.little-life')?.returnToRace){
    if(!FarmTogether.active())return status('Connect to family play first.');
    function render(body,actions){
      const root=page('Game notifications',body,actions);
      if(returnTo){
        root.returnToRace=returnTo;
        FarmNavigation.onBack(returnTo,root);
      }
      return root;
    }
    const root=render(text('Get invitations to Tilt, foosball and ABC House, including cancellations.'),[quit]);
    const enabled=native()?native().enabled():await hasBell()&&Notification.permission==='granted';
    if(!root.isConnected)return;
    const hint=native()?'Your phone schedules background checks. For immediate alerts when the app is closed, enable notifications in the installed web app too.':
      !web()?'Open the browser edition. On iPhone, add it to your Home Screen and open it there.':
        'Tap a live invitation to join the game in its place and time.';
    render(text(enabled?'Phone alerts are on.':'Phone alerts are off.')+fine(hint),[
      (native()||web())&&[enabled?'Turn off alerts':'Notify my phone',()=>toggle(!enabled),'foos-bell'],
      ['Back',handleBack,'foos-back']]);
  }
  async function toggle(enable){
    const ticket=serial;
    try{
      if(native()){
        FarmTogether.foosballAlerts(enable);
        if(!enable)settings();
        return;
      }
      if(!enable){
        await request('bell',{endpoint:null});
        await clearAlerts();settings();return;
      }
      if(await Notification.requestPermission()!=='granted')throw Error('Allow notifications in your browser settings.');
      const reg=await navigator.serviceWorker.ready;
      let sub=await reg.pushManager.getSubscription();
      if(!sub){
        const {public:key}=await request('bell-key');
        const bytes=Uint8Array.from(atob(key.replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0));
        sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes});
      }
      if(ticket!==serial)return;
      const publicKey=btoa(String.fromCharCode(...new Uint8Array(sub.options.applicationServerKey)))
        .replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
      const {alertKey}=await request('bell',{endpoint:sub.endpoint,public:publicKey});
      if(ticket!==serial||!/^[a-f0-9]{64}$/.test(alertKey))throw Error('Couldn’t register alerts.');
      // This service worker can check an invitation but cannot play as anyone.
      const family=FarmTogether.familyActive(),id=family?'0'.repeat(32):FarmTogether.worldId();
      const cache=await caches.open(cacheName);
      await cache.put(marker(reg),new Response(JSON.stringify({id,family,key:alertKey})));
      if(ticket!==serial){await clearAlerts();return;}
      settings();
    }catch(e){status(e.message||'Check notification settings.');}
  }
  window.addEventListener('ancestral-foosball-change',()=>{
    if(modal.open&&modal.querySelector('[data-choice=foos-bell]'))settings();
  });
  navigator.serviceWorker?.addEventListener('message',e=>{
    if(e.data?.type==='foosball-open')openInvite(e.data.id);
  });
  function deepLink(){
    const match=location.hash.match(/^#foosball=([a-f0-9]{32})$/);
    if(!match)return;
    history.replaceState(null,'',location.pathname+location.search);
    openInvite(match[1]);
  }
  window.addEventListener('hashchange',deepLink);
  // Clear the fragment before the sign-in and family auto-resume load handlers.
  deepLink();
  return {install,visit,table,inbox,openInvite,sync,move,receive,reset,away,hasBell,
    raceOffer:()=>current,raceInvite:k=>invite(k,'abc'),raceExit:leave,settings};
})();
