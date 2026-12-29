/* The two porch lights. Credentials stay outside FarmLife and its export.
   Nothing from a personal address book or household backup is transmitted. */
'use strict';
window.FarmTogether=(()=>{
  const slot='ancestral.porch.v1',path='/yhwh/ios/ancestral/api/together',base='https://ld0.org/yhwh/ios/ancestral/';
  const adults={jason:'Jason',ramya:'Ramya',mei:'Mei'};
  const names={...adults,luna:'Luna'};
  const {show,text,fine,portrait}=FarmPage;
  const token=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
  const parse=s=>String(s).match(/#porch=([0-9a-f]{32})\.([0-9a-f]{64})\.(ramya|jason|mei|luna)\.(ramya|jason|mei|luna)$/);
  const title=k=>names[k]||FarmLife.names[k]||'A friend';
  const post=window.PorchNative, handlers=new Map();
  let state=null, live=null, remote=null,entries=[],revision=-1, timer, running=false, last=0, next=0, failure=0, busy=false;
  let statusExpiry,lease=8000,dirty=false,sleeping=false,epoch=0,tick=0,tab=token(12);
  let alertOn=false, screen='', panel=null, ringKey=null, markedAt=-Infinity;
  const supportsPush=()=>location.protocol==='https:'&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&!post;
  const link=()=>FarmTrust.base+'#porch='+state.id+'.'+state.ticket+'.'+state.as+'.'+state.other;
  const prose=()=>title(state.other)+', come walk with me in Ancestral. Join my two-player story on your phone or computer. — '+title(state.as);
  const isHere=()=>!!state&&FarmGame.isOpen()&&!FarmLife.visiting&&FarmLife.role===state.as;
  const paired=()=>state?.stage==='together'&&!state.paused&&!state.expired&&isHere();
  const worldId=()=>paired()?state.id:'';
  const deviceSlot='ancestral.family-device.v1',viewSlot='ancestral.family-view.v1',resumeSlot='ancestral.resume-family.v1';
  // A household shares a server world. A local queue belongs to the
  // account, seat and installation that reserved its supplies.
  const localId=s=>s.family?s.cacheId:s.id;
  const familyCacheId=()=>state?.family&&paired()?state.cacheId:'';
  function savedView(){
    const id=localStorage.getItem(viewSlot);
    return id?.startsWith('family.')?id:'';
  }
  function bindView(info){
    const {id,as,accountId,fingerprint}=info;
    // A legacy installation had no record of who made a queued edit.
    // Never settle such an edit against whichever person logs in next.
    FarmWorld.forget(id);
    const old=savedView();
    const verified=typeof accountId==='string'&&/^(jason|legacy-(mei|ramya)|[0-9a-f]{32})$/.test(accountId)
      &&typeof fingerprint==='string'&&/^[0-9a-f]{64}$/.test(fingerprint);
    const next=['family',id,as,...(verified?[accountId,fingerprint]:[token(16)])].join('.');
    if(old&&old!==next)FarmWorld.forget(old);
    localStorage.setItem(viewSlot,next);
    return next;
  }
  function checkView(session){
    if(!session?.family)return;
    const expected=session.joined?FarmJoin.current()?.key:session.tablet?(parked||state)?.key:localStorage.getItem(deviceSlot);
    if(session.key!==expected||session.cacheId&&(session!==state||session.cacheId!==savedView()))
      throw Object.assign(Error('Check your family key again.'),{code:403});
  }
  const hidden=()=>sleeping||document.hidden;
  const fresh=()=>!!live&&!hidden()&&performance.now()-last<lease;
  const visible=()=>panel?.isConnected&&modal.open;
  const hint=s=>{const p=visible()&&panel.querySelector('.porch-hint');if(p)p.textContent=s;else toast(s);};
  function panelFor(id,heading,html,choices,people=true){
    clearTimeout(statusExpiry);
    screen=id;
    const pair=people?'<div class="porch-pair">'+portrait(state?.as||'jason')+'<b>✦</b>'+portrait(state?.other||'ramya')+'</div>':'';
    panel=show(heading,pair+html+'<small role="status" class="life-note porch-hint"></small>',choices,'porch');
    return panel;
  }
  function save(){
    // Family sessions are resumed with a fresh authorization check. Keep
    // the previous two-person world and its keys intact on this install.
    if(state?.family)return;
    if(state)localStorage.setItem(slot,JSON.stringify(state));else localStorage.removeItem(slot);
  }
  function remember(){
    try{const saved=JSON.parse(localStorage.getItem(slot));
      if(saved&&!saved.family&&Object.hasOwn(names,saved.as)&&Object.hasOwn(names,saved.other)&&/^[a-f0-9]{64}$/.test(saved.key))state=saved;
    }catch{}
  }
  function pos(){
    if(!isHere()||hidden()||FarmYears.future())return null;
    const p=FarmGame.presence();
    if(!p||!p.place||!/^[-a-zA-Z0-9_:]{1,75}$/.test(p.place))return null;
    return p;
  }
  window.porchResult=(id,code,body)=>{
    const h=handlers.get(id);
    if(h){handlers.delete(id);h({code,body});}
  };
  async function transport(data){
    const raw=JSON.stringify(data);
    if(post){
      const id=token(8);
      return new Promise((resolve,reject)=>{
        const t=setTimeout(()=>{handlers.delete(id);reject(Error('The line went quiet. Try again.'));},15500);
        handlers.set(id,response=>{clearTimeout(t);resolve(response);});
        post.request(id,raw);
      });
    }
    const controller=new AbortController(),t=setTimeout(()=>controller.abort(),12000);
    try{
      const r=await fetch(path,{method:'POST',keepalive:!!data.away,credentials:'omit',cache:'no-store',redirect:'error',headers:{'Content-Type':'application/json'},body:raw,signal:controller.signal});
      return {code:r.status,body:await r.json()};
    }finally{clearTimeout(t);}
  }
  function reset(){
    FarmFollow.end('',false);
    FarmMotion.reset();familySprites.clear();
    if(state)FarmWorld.forget(localId(state));
    epoch++;dirty=false;
    clearTimeout(statusExpiry);clearTimeout(timer);state=null;live=null;remote=null;entries=[];revision=-1;failure=0;alertOn=false;ringKey=null;
    save();window.FarmDirectory?.refresh();if(FarmGame.isOpen())FarmGame.refresh();
  }
  function enter(){
    if(state?.stage==='together')FarmFamilyKeys.unlock();
    if(modal.open)closeModal();
    FarmKin.dismiss();
    Homestead.leaveAccount();
    if(isHere()){FarmGame.refresh();return;}
    if(!Object.hasOwn(state,'previous'))state.previous=localStorage.getItem(Homestead.storyKey);
    if(Homestead.owner()===state.as)localStorage.removeItem(Homestead.storyKey);
    else localStorage.setItem(Homestead.storyKey,'file:'+state.as);
    save();Homestead.open();
  }
  function restore(){
    if(state&&Object.hasOwn(state,'previous')&&isHere()){
      if(state.previous===null)localStorage.removeItem(Homestead.storyKey);
      else localStorage.setItem(Homestead.storyKey,state.previous);
      Homestead.open();
    }
  }
  function announce(line){
    if(FarmGame.isOpen())FarmGame.note(line,5);
    if(document.hidden||visible())return;
    toast(line);
  }
  function update(msg){
    if(!state||!msg?.state||msg.state==='closed')return;
    if(state.family){
      if(msg.other!==state.other)return;
      visitors=msg.visitors||{};heard=performance.now();
      if(msg.people)state.people=msg.people;
      if(msg.roster)state.roster=msg.roster;
      if(msg.removable)state.removable=msg.removable;
      if(msg.profiles)FarmJoin.portraits(msg.profiles);
    }
    const before=state.stage, seq=revision, was=!!live;
    if(msg.as&&msg.other){state.as=msg.as;state.other=msg.other;}
    state.stage=msg.state;
    if(msg.state!=='waiting'){delete state.code;delete state.codeUntil;}
    if(msg.check)state.check=msg.check;
    if(msg.state==='together'){
      FarmWorld.clock(msg.now);
      delete state.ticket;delete state.check;
      if(msg.seq<revision)return;
      if(msg.entries){entries=msg.entries;FarmWorld.remember(localId(state),entries);}
      alertOn=msg.bell;revision=msg.seq;
      const received=entries.filter(e=>e.id>(state.read||0)&&e.who===state.other);
      if(received.length&&before==='together'){
        const e=received.at(-1);
        announce(title(e.who)+(e.kind==='wave'?' waved!':e.kind==='memory'?' left a memory.':e.kind==='ring'?' is calling.':' left a letter.'));
      }
      state.read=revision;
      live=hidden()||state.paused?null:msg.presence||null;last=performance.now();
      lease=Math.max(0,Math.min(msg.presenceMs??12000,12000));
      if(!live)remote=null;
      if(before==='together'&&FarmFollow.target!==state.other){
        if(!was&&live)announce(title(state.other)+' is here.');
        if(was&&!live)announce(title(state.other)+' stepped away.');
      }
    }
    if(before!==msg.state||seq!==revision)save();
    if(before!==msg.state){
      if(msg.state==='together'){
        enter();FarmGame.porchStart(state.host,live);FarmWorld.mark(localId(state));welcome();flush();
      }else if(msg.state==='knocking'){
        if(visible())menu();
        else announce('Someone knocked. Check Play together.');
      }
    }else if(visible()){
      if(screen==='menu')status();
      if(screen==='letters'&&seq!==revision)letters();
    }
    if(paired()&&msg.yard)FarmSharedYard.receive(state,msg.yard);
    window.FarmDirectory?.refresh();
  }
  async function api(op,extra={},session=state){
    if(window.FarmNameless?.active)throw Error("Family services aren’t part of this walk.");
    let response;
    checkView(session);
    const yard=op==='sync'&&!extra.away&&session===state&&paired()?FarmSharedYard.request(session):undefined;
    try{response=await transport({id:session.id,key:session.key,op,since:revision,position:pos(),
      world:1,session:tab,tick:++tick,yard,...(session.family?{family:true,group:session.group,other:session.other,
        as:session.as,accountId:session.accountId}:{}),...extra});}
    catch{throw Error('No signal. Check your connection and try again.');}
    checkView(session);
    if(session.family&&response.body?.as&&response.body.as!==session.as)
      throw Object.assign(Error('Your family seat changed.'),{code:403});
    if(response.code!==200||!response.body) {
      const err=Error(response.body?.error||'The line went quiet. Try again.');err.code=response.code;throw err;
    }
    return response.body;
  }
  function wake(ms=120){
    clearTimeout(timer);
    if(!hidden()&&state&&!state.paused&&!state.expired)timer=setTimeout(sync,ms);
  }
  function flush(){dirty=true;if(!running)wake(30);}
  function pose(role){
    if(!members().includes(role)||hidden())return null;
    const p=state.family?visitors[role]:fresh()?live:null;
    const now=performance.now();
    if(!p||state.family&&now-heard>=p.ms)return null;
    const fast=FarmMotion.sample(role,p,now);
    return fast===p?p:{...p,x:fast.x,y:fast.y,face:fast.face,walking:fast.walking};
  }
  function motion(){
    if(paired()&&!hidden()&&!failure)FarmMotion.tick(pos(),flush);
  }
  async function sync(){
    if(!state||hidden()||state.paused||state.expired)return;
    if(running||busy)return wake(400);
    running=true;
    const session=state,cycle=epoch;
    dirty=false;
    try{
      const offer=paired()&&FarmMotion.wants();
      const sent=paired()?FarmFollow.outgoing():null;
      const msg=await api('sync',{...(offer?{wantMotion:true}:{}),
        ...(sent?{follow:sent.role}:{}),...(sent?.role&&!session.family?FarmAccess.credentials():{})});
      if(session!==state||busy||session.paused||hidden()||cycle!==epoch)return;
      failure=0;update(msg);
      if(!session.family&&paired()&&await joinHousehold(session,msg))return;
      if(session!==state||cycle!==epoch||hidden()||busy)return;
      if(paired()){
        FarmFollow.confirm(sent,msg);
        const now=performance.now();
        if(now-markedAt>=2000){FarmWorld.mark(localId(session));markedAt=now;}
        if(offer&&msg.motion)FarmMotion.connect(msg.motion,session.family?'family':session.id,
          k=>session===state&&members().includes(k),flush);
      }else FarmMotion.reset();
    }catch(e){
      if(session===state&&cycle===epoch&&!hidden()){
        failure++;
        // A renewal can retry until the live pose expires. Then the game
        // will switch to the character's ordinary local walk.
        if(!FarmFollow.target&&FarmFollow.outgoing()?.role)FarmFollow.end('No signal. Follow cancelled.');
        if(state.family&&[403,409,410,503].includes(e.code)){
          if(e.code===403||e.code===410)forgetFamily();else familyLeave(false);
          FarmAccess.refresh();announce(e.code===409?'Control moved to another device.':'Your family key needs to be checked.');
        }else if([403,410].includes(e.code)){
          FarmFollow.end('',false);FarmMotion.reset();state.expired=true;live=remote=null;entries=[];FarmWorld.forget(state.id);save();
          if(FarmGame.isOpen())FarmGame.refresh();
          if(visible())menu();else announce('The shared door has closed.');
        }
        else if(visible()&&screen==='menu')status();
      }
    }finally{
      running=false;
      const roles=state?.family?Object.keys(visitors):live?[state.other]:[];
      const walking=state?.family?roles.some(k=>visitors[k]?.walking):live?.walking;
      next=failure?Math.min(30000,1500*2**failure):dirty?12:state?.stage!=='together'?1800:FarmMotion.delay(roles,walking);
      wake(next);
    }
  }
  async function act(fn){
    if(busy)return;
    busy=true;hint('One moment…');
    try{await fn();failure=0;}
    catch(e){hint(e.message||'Try again.');}
    finally{busy=false;wake();}
  }
  const row=['Back',menu,'porch-back'];
  let visitors={},heard=0,parked=null;
  const familyActive=()=>state?.family===true&&paired();
  const tabletActive=()=>!!state?.tablet&&familyActive();
  // A saved walk starts immediately, even offline. The phone proves it
  // owns the completed pair and the organizer key. The tablet only presents
  // its own walk key and receives a separate play-only family session.
  const checkedPairs=new WeakSet();
  let retryPair=0;
  async function joinHousehold(pair,msg){
    const parent=pair.host&&pair.as==='jason'&&pair.other==='luna';
    const child=!pair.host&&pair.as==='luna'&&pair.other==='jason';
    if(!parent&&!(child&&msg.tablet)||checkedPairs.has(pair)||Date.now()<retryPair)return false;
    const key=child?pair.key:localStorage.getItem(deviceSlot);
    if(!key)return false;
    try{
      if(parent&&!msg.tablet){
        await api('tablet-pair',{organizer:key,position:null},pair);
        if(pair!==state||!paired()||hidden())return false;
      }
      const info=await api('family-me',{family:true,position:null},{id:'0'.repeat(32),key});
      if(pair!==state||hidden()||!paired()||busy)return false;
      if(info.as!==pair.as||(child?!info.tablet:!info.owner||!info.people.includes('luna'))){
        checkedPairs.add(pair);return false;
      }
      await familyEnter({...info,key},true,true);
      return true;
    }catch(e){
      if([403,410].includes(e.code)){
        checkedPairs.add(pair);
        if(parent&&pair===state)announce('Private walk only. Use the organizer phone for the family world.');
      }else retryPair=Date.now()+5000;
      return false;
    }
  }
  async function familyEnter(info,take,fromPair=false){
    if(FarmLife.visiting||state?.family)throw Error('Leave the current visit first.');
    const session={...info,family:true,host:info.owner,stage:'together',read:0,fromPair};
    const entering=epoch;
    const msg=await api(take?'take':'sync',{since:-1,position:null,resume:info.restoring},session);
    if(entering!==epoch||msg.as!==info.as||msg.state!=='together'||fromPair&&(!paired()||hidden()))throw Error('Check your character key.');
    session.cacheId=bindView(info);
    session.previous=localStorage.getItem(Homestead.storyKey);
    if(state){
      depart();state.paused=!fromPair;save();parked=state;
    }
    if(fromPair||info.joined)localStorage.removeItem(resumeSlot);
    else localStorage.setItem(resumeSlot,session.cacheId);
    FarmMotion.reset();familySprites.clear();
    ++epoch;state=session;revision=-1;entries=[];live=remote=null;visitors={};
    clearTimeout(statusExpiry);clearTimeout(timer);
    if((fromPair||info.restoring)&&isHere()){
      if(visible()&&screen==='welcome')closeModal();
      FarmGame.refresh();
    }else enter();
    update(msg);FarmWorld.resume(localId(state),state.as);
    if(!fromPair&&!info.restoring)FarmGame.porchStart(info.owner,live);
    if(!info.restoring)FarmGame.note('You’re '+title(state.as),2.5);
    flush();
  }
  function familyLeave(send=true){
    FarmFollow.end('',false);
    if(!state?.family)return;
    localStorage.removeItem(resumeSlot);
    if(state.joined)FarmJoin.pause();
    if(state.fromPair&&parked)parked.paused=true;
    if(send)depart();
    FarmMotion.reset();familySprites.clear();
    ++epoch;clearTimeout(statusExpiry);clearTimeout(timer);
    const original=state.previous;
    state=parked;parked=null;live=remote=null;visitors={};revision=-1;entries=[];
    if(state)save();
    if(original==null)localStorage.removeItem(Homestead.storyKey);
    else localStorage.setItem(Homestead.storyKey,original);
    Homestead.open();
    window.FarmDirectory?.refresh();
  }
  function forgetFamily(){
    const id=state?.family?state.cacheId:savedView();
    if(state?.family)familyLeave(false);
    if(!id)return;
    FarmWorld.forget(id);
    // A second tab may already be playing under a new credential.
    if(id===savedView())localStorage.removeItem(viewSlot);
  }
  // Only a completed pairing or the server's accepted seats identify real
  // players. Neither a game card nor a matching number is an invitation.
  function members(){
    if(!paired())return [];
    const roster=state.family?(state.roster||['jason',...(state.people||[])]):[state.other];
    return roster.filter(k=>k!==state.as&&Object.hasOwn(FarmLife.names,k));
  }
  const removable=()=>familyActive()&&state.owner?state.removable||members().filter(k=>k==='luna'||/^p[a-f0-9]{12}$/.test(k)):[];
  function contact(role){
    if(!members().includes(role))return menu();
    if(state.family&&role!==state.other)choosePeer(role);
    else menu();
  }
  function familyRoles(){
    if(!familyActive()||hidden()||FarmYears.future())return '';
    return members().filter(k=>{
      const v=visitors[k];
      return k!==state.as&&v&&performance.now()-heard<v.ms&&v.day===FarmGame.presence()?.day;
    }).join(',');
  }
  const familySprites=new Map();
  function guests(place,day){
    if(!familyActive())return [];
    return familyRoles().split(',').filter(k=>k&&visitors[k].place===place&&visitors[k].day===day).map(k=>{
      const v=visitors[k];
      if(!familySprites.has(k))familySprites.set(k,{id:'porch:'+k,kind:'person',person:Homestead.actor(k),role:k,online:true,anchor:{fixed:true}});
      const actor=familySprites.get(k);
      actor.child=k==='luna'&&FarmYears.age()<13;
      return FarmMotion.paint(actor,k,v);
    });
  }
  function choosePeer(k){
    if(!familyActive()||!members().includes(k))return;
    ++epoch;state.other=k;entries=[];revision=-1;live=visitors[k]||null;remote=null;
    last=heard;lease=live?.ms||0;
    menu();flush();
  }
  function pendingInvite(){
    if(!state||state.family||state.stage==='together')return null;
    const label=state.expired?'Clear expired invitation':state.stage==='knocking'?'Compare both screens':'Show code for '+title(state.other);
    return [label,menu,'invite-resume'];
  }
  function menu(){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    if(state?.family){
      if(!familyActive())return familyLeave();
      const roster=members(),peers=roster.filter(k=>k!==state.other);
      const ready=roster.includes(state.other);
      panelFor('menu','Family · '+title(state.as),'<div class="life-strip"><p class="porch-status" role="status"></p></div>',[
        ready&&['Message '+title(state.other),talk,'porch-talk'],
        ready&&['Letters & memories',letters,'porch-letters'],
        ...peers.map(k=>['Find '+title(k),()=>choosePeer(k),'peer-'+k]),
        !ready&&!peers.length&&['Invite someone',()=>FarmInvites.picker(),'porch-start'],
        !state.playOnly&&['Manage players',()=>FarmFamilyKeys.open(),'keys-open'],!state.playOnly&&['Pause family play',familyLeave,'keys-pause']
      ],ready);
      panel.dataset.players=roster.join(',');
      status();return;
    }
    if(state?.expired)return panelFor('expired','The door is closed',text('This invitation was put away or expired.'),[
      ['Put away my key',()=>{restore();reset();menu();},'porch-forget']]);
    if(!state){
      return panelFor('start','Play together',text('Invite someone to your world, or enter a code from a friend.'),[
        ['Invite someone',()=>FarmInvites.picker(),'porch-start','Choose a character'],['Enter code',()=>FarmTrust.paste(),'porch-paste'],
        ['Manage players',()=>FarmFamilyKeys.open(),'keys-open']
      ],false);
    }
    if(state.stage==='waiting')return offer();
    if(state.stage==='knocking')return compare();
    if(state.stage!=='together')return;
    if(!isHere()||state.paused){
      return panelFor('pause','Two porch lights',text('Your place beside '+title(state.other)+' is still here.'),[
        ['Walk as '+title(state.as),()=>{state.paused=false;save();enter();FarmWorld.resume(state.id,state.as);flush();menu();},'porch-return'],
        ['End shared world',closeDoor,'porch-end']]);
    }
    panelFor('menu',title(state.other),'<div class="life-strip"><p class="porch-status" role="status"></p></div>',[
      ['Message '+title(state.other),talk,'porch-talk'],['Letters & memories',letters,'porch-letters'],['My key',controls,'porch-key']
    ]);
    status();
  }
  function place(p){return ({outside:'Homestead lane',parents:'Wilmington · Downstairs','parents-up':'Wilmington · Upstairs','parents-loft':'Wilmington · Loft','parents-yard':'Wilmington · Backyard',rabbit:'Rabbit’s Howse',bbq:'True Texas BBQ',cowboys:'Cowboys Fit','food-row':'Food · Wilmington','food-star':'Food · Star','food-fries':'Food · Fries','food-crown':'Food · Crown',iv:'Isla Vista',santabarbara:'Isla Vista',heb:'H-E-B'})[p]||p.replace(/[-_:]/g,' ').replace(/^./,s=>s.toUpperCase());}
  const date=n=>String(n).replace(/^(....)(..)(..)$/,'$1-$2-$3');
  // Resolve only named game stops. A saved place, arbitrary text or an
  // unknown scene from a newer version is never a navigation instruction.
  function meetingPlace(key){
    if(typeof key!=='string'||!key)return;
    const gate=/^(airport|crossroads|town-walk):([a-z]+)$/.exec(key);
    if(gate){
      const city=FarmTowns.all.find(t=>t.id===gate[2]);
      if(!city)return;
      const airport=gate[1]==='airport';
      if(airport&&city.id==='boone')return; // Boone uses Charlotte's terminal.
      return {city:city.id,stop:gate[1],airport,label:city.name+(airport?' · '+city.code+' airport':gate[1]==='town-walk'?' · On the path into town':' · Crossroads')};
    }
    if(!FarmTowns.routable(key)||['bus','laptop-outlet','family-nc'].includes(key))return;
    const city=FarmTowns.cityFor(key);
    if(!city)return;
    const label=({'iv-street':'Isla Vista','iv-plaza':'Bagel Cafe','iv-beehive':'The Beehive',
      'cep-court':'UCSB · Psychology','cherokee-lisa':'Chicken Lisa’s','neighbor-scott':'Scott and Sheila’s',
      'neighbor-nash':'Nash and Taylor’s','boone-walker':'Walker Hall',ualberta:'University of Alberta',
      town:'Pflugerville',school:'Preschool',yard:'The backyard',upstairs:'Home · Upstairs'})[key]||place(key);
    return {city,stop:key,label};
  }
  function status(){
    clearTimeout(statusExpiry);
    if(!visible()||screen!=='menu'||!paired())return;
    const p=panel.querySelector('.porch-status'),who=title(state.other),mine=FarmGame.presence();
    if(state.family){
      const roster=members();
      if(panel.dataset.players!==roster.join(','))return menu();
      if(!roster.includes(state.other)){
        p.textContent=roster.length?'Choose a player to find them or send a letter.':'No one else has joined your world yet.';
        return;
      }
    }
    const remaining=lease-(performance.now()-last);
    const online=fresh()&&Number.isSafeInteger(live.day);
    const routine=!online&&FarmGame.routineFor(state.other);
    const key=online?live.place:routine?.place,day=online?live.day:mine?.day;
    const dest=meetingPlace(key);
    const here=mine?.place===key;
    let line;
    if(failure)line='Reconnecting…';
    else if(routine)line=who+' stepped away. '+routine.activity+' · '+(dest?.label||place(key));
    else if(!online)line=who+' is away. Leave a letter or ring the bell.';
    else if(mine?.day!==live.day)line=who+' is on '+date(live.day)+'. Meet on the same date to walk together.';
    else if(here)line=who+' is here with you.';
    else if(!dest)line=who+' is somewhere off the map.';
    else line=dest.label+' · '+date(live.day);
    if(p.textContent!==line)p.textContent=line;
    if(online)statusExpiry=setTimeout(status,Math.ceil(remaining)+1);
    let button=panel.querySelector('[data-choice="porch-walk"]');
    if(!dest||here||failure||day!==mine?.day||!pos()){button?.remove();return;}
    if(!button){
      button=document.createElement('button');button.type='button';button.className='btn';
      button.dataset.choice='porch-walk';p.after(button);
    }
    // The peer can change rooms while this panel is open. Recheck both
    // people on activation and leave the walk under the player's control.
    button.textContent='Walk to '+who;
    button.onclick=()=>{
      const current=pos();
      const matching=online?peerRole()&&live.place===key&&live.day===day:
        !fresh()&&FarmGame.routineFor(state.other)?.place===key;
      if(!visible()||screen!=='menu'||!current||!matching||failure||
          current.place!==mine.place||current.day!==day)return status();
      FarmTowns.guide(dest.city,dest.stop,who);
    };
  }
  function inviteStory(other,as=Object.hasOwn(names,FarmLife.role)?FarmLife.role:'jason'){
    if(FarmLife.visiting||!Object.hasOwn(names,other)||!Object.hasOwn(names,as)||other===as)return;
    const again=()=>FarmInvites.contact(Homestead.actor(other),other);
    if(state){
      if(state.host&&state.other===other&&state.as===as&&!state.family)return menu();
      return panelFor('conflict','One walk at a time',text(state.family?
        'Pause family play to start a separate walk with '+title(other)+'. Your family key stays here.':
        'Your other walk is still here. Finish it first, or send an offline invitation.'),[
        state.family&&!parked&&['Pause and invite '+title(other),()=>{familyLeave();inviteStory(other,as);},'invite-pause'],
        ['Current walk',menu,'porch-back'],['Back',again,'invite-back']
      ],false);
    }
    panelFor('invite','Invite '+title(other),text('Preparing a walk with '+title(as)+'.'),[
      ['Try again',()=>inviteStory(other,as),'porch-retry'],['Back',again,'invite-back']
    ],false);
    invite(as,other);
  }
  function invite(as,other){
    const candidate={id:token(16),key:token(32),ticket:token(32),as,other,host:true,stage:'waiting'};
    act(async()=>{
      const r=await api('invite',{as,other,ticket:candidate.ticket,quick:true},candidate);
      if(r.state!=='waiting')throw Error('Choose a fresh key.');
      state=candidate;saveCode(r);save();offer();
    });
  }
  function saveCode(msg){
    if(typeof msg.code!=='string'||!/^\d{6}$/.test(msg.code)||!(msg.remainingMs>0))return false;
    state.code=msg.code;
    state.codeUntil=Date.now()+Math.min(600000,msg.remainingMs);
    return true;
  }
  function showCode(root){
    if(!visible()||root!==panel||screen!=='offer'||state?.stage!=='waiting')return;
    const box=root.querySelector('.walk-invite'),ms=state.codeUntil-Date.now();
    if(!state.code||!(ms>0)){
      box.innerHTML=fine(state.code?'The code expired. The link still works.':'You can also invite with six digits.');
      FarmPage.actions([['Get a new code',()=>act(async()=>{
        const session=state;
        const r=await api('walk-code',{position:null});
        if(state!==session||session.stage!=='waiting')return;
        if(!saveCode(r))throw Error('Couldn’t get a code. Try again or share the link.');
        save();showCode(root);
      }),'porch-renew']],box);
      return;
    }
    const code=state.code,mins=Math.ceil(ms/60000);
    box.innerHTML='<button type="button" data-walk-code aria-label="Copy code '+code+'">'+
      code.slice(0,3)+' '+code.slice(3)+'</button>'+fine('Tap to copy · '+mins+' min left');
    box.querySelector('button').onclick=()=>copy(code);
    statusExpiry=setTimeout(()=>showCode(root),ms-(mins-1)*60000+10);
  }
  function offer(){
    const tablet=state.other==='luna';
    const message=()=>prose()+'\n'+FarmLunaTablet.instructions+(tablet?'\n'+FarmLunaTablet.code(panel):'');
    const root=panelFor('offer','Invite '+title(state.other),'<div class="walk-invite"></div>'+
      text('On the other device, tap Enter code. Type this code, then choose Play as '+title(state.other)+'.')+
      fine('Or send a link. It lasts 24 hours.')+
      (tablet?FarmLunaTablet.sharing():''),[
      ['Send invitation',()=>share(message(),link()),'porch-share'],
      ['Copy invitation',()=>copy(message()+'\n'+link()),'porch-copy'],
      ['Cancel invitation',closeDoor,'porch-end']
    ]);
    showCode(root);
  }
  async function copy(s){
    const owner=panel;
    owner?.querySelector('[data-manual-copy]')?.remove();
    try{
      if(post?.copy)post.copy(s);
      else await navigator.clipboard.writeText(s);
      if(owner===panel)hint('Copied.');
    }catch{
      if(!owner?.isConnected||owner!==panel)return;
      const field=document.createElement('textarea');field.readOnly=true;field.value=s;field.className='porch-box';
      field.dataset.manualCopy='';field.setAttribute('aria-label','Text to copy');
      owner.querySelector('.porch-hint').before(field);field.focus();field.select();
      hint('Couldn’t copy. Select the text above and choose Copy.');
    }
  }
  async function share(message,url=base){
    if(post?.share)return post.share(message+'\n'+url);
    if(navigator.share){
      try{await navigator.share({title:'Ancestral',text:message,url});return;}
      catch(e){if(e.name==='AbortError')return;}
    }
    if(FarmLunaTablet.record(message)?.[1])return copy(message+'\n'+url);
    location.href='mailto:?subject=Ancestral&body='+encodeURIComponent(message+'\n'+url);
  }
  function openInvitation(raw){
    const match=parse(FarmTrust.fragment(raw));
    if(!match||match[3]===match[4])return false;
    const [,id,ticket,other,as]=match;
    read({id,ticket,other,as},FarmLunaTablet.record(raw)?.[1]);return true;
  }
  async function previewCode(code,root){
    if(FarmLife.visiting)throw Error('Finish your visit before pairing.');
    // A preview only needs a new device key. Never send a family key,
    // guardian phone number or the player's position with a short code.
    const key=FarmJoin.previewKey(code);
    const info=await api('walk-preview',{code,position:null},{id:'0'.repeat(32),key});
    if(!root.isConnected||!modal.open||root.querySelector('textarea').value.trim().normalize('NFKC').replace(/[\s-]/g,'')!==code)return;
    if(info.play)return FarmJoin.preview(info,key,code);
    if(!FarmFamilyKeys.authorized())throw Error('Ask for a new Invite code.');
    if(state)return menu();
    const {id,as,other}=info;
    if(!/^[a-f0-9]{32}$/.test(id)||!Object.hasOwn(names,as)||!Object.hasOwn(names,other)||as===other)
      throw Error('Check the code and try again.');
    read({id,code,key,other,as});
  }
  function read({id,ticket,other,as,code,key},guardian){
    if(FarmLife.visiting)return toast('Finish your visit before pairing.');
    if(state?.family)return menu();
    if(state){
      if(id===state.id)return menu();
      return panelFor('conflict','One pair at a time',text('Put away your current keys before using another invitation.'),[row]);
    }
    const tablet=as==='luna';
    const root=panelFor('read',title(other)+' invites you',text('Walk as '+title(as)+'. Tend one garden, leave letters and find each other on the map.')+
      (tablet?FarmLunaTablet.field:'')+fine('Your own farm will be here when you return.'),[
      ['Play as '+title(as),()=>act(async()=>{
        const number=tablet&&FarmLunaTablet.number(root);
        const candidate={id,key:key||token(32),other,as,host:false,stage:'waiting'};
        const msg=await api('knock',code?{code,position:null}:{ticket},candidate);
        if(msg.as!==as||msg.other!==other)throw Error('The names on this invitation do not match.');
        state=candidate;update(msg);
        if(tablet)FarmLunaTablet.store(number);
      }),'porch-knock'],code&&['Enter another code',()=>FarmTrust.paste(),'porch-reenter'],['Maybe later',closeModal,'porch-decline']
    ],false);
    if(tablet)FarmLunaTablet.prefill(root,guardian);
  }
  function compare(){
    const host=state.host;
    panelFor('compare','Compare both screens','<div class="porch-code">'+esc(state.check)+'</div>'+text(host?
      'Check these new digits on '+title(state.other)+'’s screen. Only approve if they match.':
      'Show these new digits to '+title(state.other)+'. You’ll join when they approve.'),[
      host&&['The digits match',()=>act(async()=>update(await api('accept',{check:state.check}))),'porch-accept'],
      ['Cancel invitation',closeDoor,'porch-end']
    ]);
  }
  function welcome(){
    panelFor('welcome','You’re connected',text('You’re '+title(state.as)+'. To find '+title(state.other)+', open Phone → Calls → Players and tap their name.'),[
      ['Start walking',closeModal,'porch-go'],['My key',controls,'porch-key']]);
  }
  function talk(){
    if(!paired())return menu();
    panelFor('talk',title(state.other),text(fresh()?'They’re playing now. Your letter goes to them in Ancestral.':'They’ll find your letter when they return.'),[
      ['Write a letter',()=>write('note'),'porch-note'],
      [fresh()?'Wave hello':'Ring the bell',()=>send(fresh()?'wave':'ring',fresh()?'Waves hello.':'Want to go for a walk?'),'porch-ring'],
      ['Remember this place',()=>write('memory'),'porch-memory']
    ]);
  }
  function write(kind){
    const memory=kind==='memory',p=pos();
    if(memory&&!p)return hint('Pick a spot in the world first.');
    const root=panelFor('write',memory?'Do you remember?':'To '+title(state.other),
      (memory?fine(place(p.place)+' · '+date(p.day))+text('If you both remember it, a star will mark this place on that date.'):fine('A real letter for '+title(state.other)))+
      '<textarea class="porch-box" aria-label="Letter" maxlength="320" rows="4" placeholder="'+(memory?'The first time we…':'Hey, I was thinking…')+'"></textarea>',
      [[memory?'Ask '+title(state.other):'Send to '+title(state.other),()=>send(kind,root.querySelector('textarea').value,p),'porch-send'],row],false);
  }
  function send(kind,line,point){
    if(!line.trim())return hint('Write a line first.');
    if(!paired())return menu();
    const nonce=token(12);
    act(async()=>{
      const r=await api('send',{kind,line,nonce,position:point||pos()});
      update(r);
      if(r.entries&&paired())FarmReconnections.letters(state.as,state.other,r.entries);
      if(kind==='wave'){closeModal();FarmGame.note('You waved.',3);}
      else if(kind==='ring'){
        panelFor('ring','At the bell',text('Your call is waiting. You can also send a reminder from your phone.'),[
          ['Share a reminder',()=>share('Come take a walk with me in Ancestral. — '+title(state.as)),'porch-remind'],row]);
      }else letters();
    });
  }
  function letters(){
    if(paired())FarmReconnections.letters(state.as,state.other,entries);
    const ask=entries.find(e=>e.kind==='memory'&&!e.agreed&&e.who===state.other);
    const list=entries.filter(e=>e!==ask).map(e=>{
      const note=e.kind==='memory'?place(e.place)+' · '+date(e.day)+(e.agreed?'  ★':'  ·  waiting'):new Date(e.at).toLocaleString();
      return '<article><strong>'+esc(title(e.who))+'</strong>'+fine(note)+text(e.line)+'</article>';
    }).reverse().join('');
    const decide=yes=>act(async()=>{update(await api('answer',{entry:ask.id,yes}));letters();});
    const header=ask?text(title(ask.who)+' remembers…')+fine(place(ask.place)+' · '+date(ask.day))+text(ask.line):'';
    const root=panelFor('letters','Letters & memories',header+(list?'':ask?'':text('Write your first letter to '+title(state.other)+'.')),
      ask?[[ 'I remember too',()=>decide(true),'porch-yes'],['Let this one go',()=>decide(false),'porch-no'],row]:
        [['Write a letter',()=>write('note'),'porch-note'],row],false);
    if(list){
      const book=document.createElement('div');book.className='porch-letters';book.innerHTML=list;
      if(ask)root.append(book);else root.prepend(book);
    }
  }
  function controls(){
    panelFor('controls','My key',text('Playing as '+title(state.as)+' with '+title(state.other)+'.')+
      fine('Your garden and memories stay here when you both leave. The letter box keeps the last 40 letters.'),[
      ['Pause sharing',()=>{depart();state.paused=true;save();restore();closeModal();FarmGame.refresh();FarmGame.note('Porch light off.');},'porch-pause'],
      [alertOn?'Turn off alerts':'Ring my phone',alerts,'porch-alerts'],
      ['End shared world',closeDoor,'porch-end']
    ]);
  }
  function closeDoor(){
    const together=state.stage==='together';
    panelFor('end',together?'End this world?':'Cancel invitation?',text(together?
      'This erases the shared garden, letters and memories for both of you. To take a break, just close the game.':
      'This invitation won’t open the door anymore.'),[
      ['Close the door',()=>act(async()=>{
        try{await api('close');}catch(e){if(![403,410].includes(e.code))throw e;}
        restore();reset();closeModal();FarmGame.note('The door is closed.');
      }),'porch-close'],['Keep the keys',menu,'porch-back']
    ]);
  }
  const matchesBell=(sub,key)=>key&&new Uint8Array(sub?.options?.applicationServerKey).join()===key.join();
  const mailMarker=reg=>new URL('./mail-bell',reg.scope).href;
  function alerts(){
    if(!supportsPush())return panelFor('alerts','Ring my phone',text('For alerts when the game is closed, use the browser edition. On iPhone, add it to the Home Screen before pairing.')+fine('You can still send reminders through the share menu.'),[row],false);
    act(async()=>{
      const session=state,disable=alertOn;
      const {public:key}=await api('bell-key');
      if(session!==state)return;
      ringKey=Uint8Array.from(atob(key.replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0));
      if(disable){
        const msg=await api('bell',{endpoint:null});
        if(session!==state)return;
        update(msg);
        const sub=await (await navigator.serviceWorker.ready).pushManager.getSubscription();
        // The room can remember an endpoint already replaced in Mail or a
        // different room. Never silence that service when stopping this bell.
        if(session===state&&matchesBell(sub,ringKey))await sub.unsubscribe();
        if(session===state){controls();hint('The bell is quiet.');}
        return;
      }
      panelFor('bell','Ring my phone',text('Get a notification when '+title(state.other)+' sends a letter or rings the bell.'),[
        ['Allow notifications',subscribe,'porch-subscribe'],row],false);
    });
  }
  function subscribe(){
    const permit=Notification.requestPermission(),session=state,key=ringKey;
    act(async()=>{
      if(await permit!=='granted')throw Error('Notifications are off in your browser settings.');
      const reg=await navigator.serviceWorker.ready;
      const old=await reg.pushManager.getSubscription();
      const cache=await caches.open('ancestral-mail-push'),marker=mailMarker(reg);
      if(session!==state)return;
      if(old&&!matchesBell(old,key)){
        if(await cache.match(marker))throw Error('Turn off alerts in your mailbox first. This browser allows one notification channel per app.');
        if(!confirm('Replace the other Ancestral alerts on this browser with your porch bell?'))return hint('Other alerts are still on.');
        if(session!==state)return;
        await old.unsubscribe();
      }
      const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});
      if(session!==state)return;
      await cache.delete(marker);
      const msg=await api('bell',{endpoint:sub.endpoint});
      if(session===state){update(msg);controls();hint('Your bell is on.');}
    });
  }
  function peerRole(){
    if(familyActive())return familyRoles();
    if(!paired()||!fresh()||FarmYears.future()||FarmGame.presence()?.day!==live.day)return '';
    return state.other;
  }
  function companion(place,day){
    if(familyActive())return null;
    const who=peerRole();
    if(!who||place!==live.place||day!==live.day){remote=null;return null;}
    if(!remote||remote.role!==who){
      const person=Homestead.actor(who);
      remote={id:'porch:'+who,kind:'person',person,child:who==='luna'&&FarmYears.age()<13,role:who,online:true,anchor:{fixed:true},x:live.x,y:live.y,stamp:performance.now()};
    }
    return FarmMotion.paint(remote,who,live);
  }
  function remembered(place,day){
    if(!paired())return;
    return entries.find(e=>e.agreed&&e.day===day&&e.place===place);
  }
  function depart(){
    FarmFollow.end('',false);
    visitors={};
    FarmMotion.reset();familySprites.clear();
    clearTimeout(timer);clearTimeout(statusExpiry);epoch++;
    live=remote=null;
    if(paired()){
      FarmWorld.mark(localId(state));
      api('sync',{position:null,away:true}).catch(()=>{});
    }
  }
  function background(){
    if(sleeping)return;
    sleeping=true;depart();
  }
  function foreground(){
    if(!sleeping||document.hidden)return;
    sleeping=false;
    if(paired())FarmWorld.resume(localId(state),state.as);
    if(visible()&&screen==='menu')status();
    resumeFamily();
    flush();
  }
  let resuming=false;
  async function resumeFamily(){
    if(FarmJoin.current()&&!FarmJoin.current().paused)return FarmJoin.resume();
    const view=savedView(),key=localStorage.getItem(deviceSlot);
    if(!view||!key||resuming||state&&!state.paused||hidden()||modal.open||
       localStorage.getItem(resumeSlot)!==view||FarmLife.visiting)return;
    resuming=true;
    try{
      const info=await api('family-me',{family:true,position:null},{id:'0'.repeat(32),key});
      if(hidden()||modal.open||state&&!state.paused||!Object.hasOwn(adults,info.as)||
         view!==['family',info.id,info.as,info.accountId,info.fingerprint].join('.')||
         localStorage.getItem(resumeSlot)!==view)return;
      await familyEnter({...info,key,restoring:true},false);
    }catch(e){
      if([403,410].includes(e.code))localStorage.removeItem(resumeSlot);
      else if(localStorage.getItem(resumeSlot)===view)setTimeout(resumeFamily,2400);
    }finally{resuming=false;}
  }
  function boot(){
    if(window.FarmNameless?.active)return;
    remember();
    if(state?.stage==='together'&&!state.expired){
      entries=FarmWorld.read(state.id);
      if(!state.paused){
        enter();
        if(paired()&&!hidden())FarmWorld.resume(state.id,state.as);
      }
    }
    const newInvite=FarmFamilyKeys.authorized()&&parse(location.hash);
    if(newInvite){
      try{history.replaceState(null,'',location.pathname+location.search);}catch{}
      openInvitation(newInvite[0]);
    }
    if(location.hash==='#letters'&&paired()){history.replaceState(null,'',location.pathname);letters();}
    if(state&&!state.expired&&!state.paused)wake();
    if(document.hidden)background();
    document.addEventListener('visibilitychange',()=>document.hidden?background():foreground());
    window.addEventListener('pagehide',background);
    window.addEventListener('pageshow',foreground);
    if(!location.hash&&!newInvite)resumeFamily();
    window.addEventListener('online',()=>{resumeFamily();flush();});
    window.addEventListener('storage',e=>{
      if(!state?.family)return;
      if(state.joined){if(state.key!==FarmJoin.current()?.key||state.cacheId!==savedView())forgetFamily();return;}
      if(e.key!==null&&e.key!==deviceSlot&&e.key!==viewSlot&&e.key!==slot)return;
      if(state.tablet?e.key===slot||state.cacheId!==savedView():
         state.key!==localStorage.getItem(deviceSlot)||state.cacheId!==savedView())forgetFamily();
    });
    navigator.serviceWorker?.addEventListener('message',e=>{if(e.data==='porch-open'&&paired()){wake();letters();}});
  }
  window.addEventListener('load',boot,{once:true});
  return {menu,pendingInvite,openInvitation,previewCode,inviteStory,members,removable,pose,contact,motion,transport,familyEnter,familyLeave,forgetFamily,familyCacheId,familyActive,tabletActive,playOnly:()=>!!state?.playOnly&&familyActive(),guests,choosePeer,active:paired,worldId,flush,background,foreground,talk,letters,peerRole,companion,remembered,partner:key=>members().includes(key)};
})();
