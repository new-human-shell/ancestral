/* The two porch lights. Credentials stay outside FarmLife and its export.
   Nothing from a personal address book or household backup is transmitted. */
'use strict';
window.FarmTogether=(()=>{
  const slot='ancestral.porch.v1',path='/yhwh/ios/ancestral/api/together',base='https://ld0.org/yhwh/ios/ancestral/';
  const adults={jason:'Jason',ramya:'Ramya',mei:'Mei'};
  const names={...adults,luna:'Luna'};
  const {show,text,fine,portrait}=FarmPage;
  const token=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
  const title=k=>names[k]||FarmLife.names[k]||'A friend';
  const post=window.PorchNative, handlers=new Map();
  let state=null, live=null, remote=null,entries=[],revision=-1, timer, running=false, last=0, next=0, failure=0, busy=false;
  let statusExpiry,lease=8000,dirty=false,sleeping=false,epoch=0,tick=0,tab=token(12);
  let alertOn=false, screen='', panel=null, ringKey=null, markedAt=-Infinity;
  const supportsPush=()=>!window.AncestralNative?.linux&&location.protocol==='https:'&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&!post;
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
    // A WebView can purge the cached family view during an in-flight sync.
    // Restore only the same active native session from the verified vault.
    if(session.joined&&session===state&&session.key===expected&&session.cacheId&&!savedView()&&window.PorchNative?.playerRead)
      localStorage.setItem(viewSlot,session.cacheId);
    if(session.key!==expected||session.cacheId&&(session!==state||session.cacheId!==savedView()))
      throw Object.assign(Error('Please sign in again.'),{code:403,localView:true});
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
      if(saved?.stage==='together'&&!saved.family&&Object.hasOwn(names,saved.as)&&Object.hasOwn(names,saved.other)&&/^[a-f0-9]{64}$/.test(saved.key))state=saved;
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
    window.FarmFoosball?.reset();
    window.FarmTiltFriends?.reset();
    FarmFollow.end('',false);
    FarmMotion.reset();familySprites.clear();
    if(state)FarmWorld.forget(localId(state));
    epoch++;dirty=false;
    clearTimeout(statusExpiry);clearTimeout(timer);state=null;live=null;remote=null;entries=[];revision=-1;failure=0;alertOn=false;ringKey=null;
    save();window.FarmMessages?.refresh();window.FarmDirectory?.refresh();if(FarmGame.isOpen())FarmGame.refresh();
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
  // Phone and Letters & memories read the very same records. Only read
  // positions persist here, isolated by world, assignment and installation.
  const readKey=()=> 'ancestral.message-reads.v1.'+localId(state);
  let cache='',readThrough={};
  function receipts(){
    const k=readKey();
    if(k!==cache){
      cache=k;
      try{readThrough=JSON.parse(localStorage.getItem(k))||{};}catch{readThrough={};}
    }
    return readThrough;
  }
  const allLetters=()=>state?.family?state.inbox||[]:entries;
  const withPeer=peer=>allLetters().filter(e=>e.who===peer||e.to===peer);
  function inbox(){
    if(!paired())return [];
    const seen=receipts();
    return allLetters().map(({id,who,to,kind,line,at})=>{
      const outgoing=who===state.as,peer=outgoing?to||state.other:who;
      return {id,who,to,kind,line,at,peer,outgoing,name:title(peer),unread:!outgoing&&id>(seen[peer]||0)};
    }).reverse();
  }
  function unread(){
    if(!paired())return 0;
    const seen=receipts();
    return allLetters().filter(e=>e.who!==state.as&&e.id>(seen[e.who]||0)).length;
  }
  function markRead(){
    if(!paired())return;
    const seen=receipts(),peer=state.other;
    const id=entries.filter(e=>e.who===peer).at(-1)?.id;
    if(!id||id<=(seen[peer]||0))return;
    seen[peer]=id;
    try{localStorage.setItem(cache,JSON.stringify(seen));}catch{}
    window.FarmMessages?.refresh();
  }
  function update(msg){
    if(!state||!msg?.state||msg.state==='closed')return;
    if(state.family){
      if(msg.other!==state.other)return;
      visitors=msg.visitors||{};heard=performance.now();
      if(typeof msg.wilmingtonStay==='boolean')state.wilmingtonStay=msg.wilmingtonStay;
      if(typeof msg.wilmingtonResident==='boolean')state.wilmingtonResident=msg.wilmingtonResident;
      if(!hidden()&&state.accountId){
        window.FarmWhat?.sync();
        window.FarmWhatPush?.sync(familyCacheId());
      }
      if(msg.people)state.people=msg.people;
      if(msg.roster)state.roster=msg.roster;
      if(msg.removable)state.removable=msg.removable;
      if(msg.profiles)FarmJoin.portraits(msg.profiles);
    }
    const before=state.stage, seq=revision, was=!!live;
    if(msg.as&&msg.other){state.as=msg.as;state.other=msg.other;}
    state.stage=msg.state;
    if(msg.state==='together'){
      FarmWorld.clock(msg.now);
      if(msg.seq<revision)return;
      if(state.family&&msg.inbox){
        state.inbox=msg.inbox.filter(e=>e.who===state.as||e.to===state.as);
        entries=withPeer(state.other);
      }else if(msg.entries){
        entries=msg.entries;
        if(state.family)state.inbox=entries;
      }
      if(msg.inbox||msg.entries)FarmWorld.remember(localId(state),allLetters());
      alertOn=msg.bell;revision=msg.seq;
      const seen=receipts();
      const received=allLetters().filter(e=>e.who!==state.as&&e.id>Math.max(state.read||0,seen[e.who]||0));
      if(received.length&&before==='together'){
        const e=received.at(-1);
        announce(title(e.who)+(e.kind==='wave'?' waved!':e.kind==='memory'?' left a memory.':e.kind==='ring'?' is calling.':' left a letter. Phone → Messages.'));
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
      }
    }else if(visible()){
      if(screen==='menu')status();
      if(screen==='letters'&&seq!==revision)letters();
    }
    if(seq!==revision||before!==msg.state)window.FarmMessages?.refresh();
    if(state.family&&paired()&&!hidden())window.FarmTelepathy?.signal(msg.telepathy);
    if(paired()&&msg.yard)FarmSharedYard.receive(state,msg.yard);
    if(paired()&&Object.hasOwn(msg,'foos'))window.FarmFoosball?.sync(msg.foos);
    if(paired())window.FarmTiltFriends?.sync();
    window.FarmDirectory?.refresh();
  }
  async function api(op,extra={},session=state){
    if(window.FarmNameless?.active)throw Error("Family services aren’t part of this walk.");
    let response;
    checkView(session);
    const yard=op==='sync'&&!extra.away&&session===state&&paired()?FarmSharedYard.request(session):undefined;
    try{response=await transport({id:session.id,key:session.key,op,since:revision,position:pos(),
      world:1,session:tab,tick:++tick,yard,...(session.family?{family:true,inbox:true,group:session.group,other:session.other,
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
  // Foosball is bound to this installation's live seat. Choosing an opponent
  // must not change the selected correspondence or the player being followed.
  async function foosball(op,fields={}){
    const session=state;
    if(!paired())throw Error('Reconnect to family play first.');
    if(op==='invite'||op==='accept'){
      const msg=await api('sync');
      if(session!==state||!paired()||msg.state!=='together')throw Error('Reconnect to family play first.');
      update(msg);
    }
    const result=await api('foosball-'+op,fields);
    if(session!==state||!paired())throw Error('Your player changed.');
    return result;
  }
  function foosballAlerts(enable){
    if(enable&&!paired())throw Error('Reconnect to family play first.');
    window.AncestralFoosball.configure(enable?state.key:'',enable,enable&&!state.family?state.id:'family');
  }
  // Tilt challenges use ordinary, readable private messages. Address a
  // verified seat directly without switching the selected conversation.
  async function tiltNote(other,line,nonce){
    const session=state;
    if(!members().includes(other))throw Error('Reconnect to this player first.');
    const send=()=>api('send',{other,kind:'note',line,nonce});
    let response;
    try{response=await send();}
    catch(e){
      // Walking away immediately after inviting can hit the Porch's
      // 900 ms letter cooldown. Retry once using the same message nonce.
      if(e.code!==429)throw e;
      await new Promise(resolve=>setTimeout(resolve,1000));
      if(session!==state||!members().includes(other))throw Error('Your player changed.');
      response=await send();
    }
    if(session!==state||!paired())throw Error('Your player changed.');
    update(response);
    flush();
  }
  async function tiltHost(other){
    // A notification can open the mailbox before the family walk resumes.
    // Reuse the authenticated resume path only on the player's own tap.
    if(!paired())await resumeFamily();
    const session=state;
    if(!members().includes(other))return null;
    const response=await api('sync');
    if(session!==state||!paired()||response.state!=='together')return null;
    update(response);
    return pose(other);
  }
  function pose(role){
    if(!members().includes(role)||hidden())return null;
    const p=state.family?visitors[role]:fresh()?live:null;
    const now=performance.now();
    if(!p||state.family&&now-heard>=p.ms)return null;
    const fast=FarmMotion.sample(role,p,now);
    return fast===p?p:{...p,x:fast.x,y:fast.y,face:fast.face,walking:fast.walking};
  }
  function motion(){
    if(paired()&&!hidden()&&!failure){
      const p=pos();FarmMotion.tick(p,flush);
      window.FarmFoosball?.move(p);
    }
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
      const wilmingtonStay=session.family?session.pendingStay:undefined;
      const msg=await api('sync',{wilmingtonStay,...(offer?{wantMotion:true}:{}),
        ...(sent?{follow:sent.role}:{}),...(sent?.role&&!session.family?FarmAccess.credentials():{})});
      if(session!==state||busy||session.paused||hidden()||cycle!==epoch)return;
      if(wilmingtonStay!==undefined&&wilmingtonStay===session.pendingStay&&typeof msg.wilmingtonStay==='boolean'){
        delete session.pendingStay;
        if(wilmingtonStay!==msg.wilmingtonStay)FarmGame.note('Family stay changed. Check the clock.',4);
      }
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
          if(!e.localView&&(e.code===403||e.code===410)&&state.joined&&state.key===FarmJoin.current()?.key&&FarmJoin.current().identity)FarmJoin.forget();
          else if(e.code===403||e.code===410)forgetFamily();
          else if(e.code===409)familyLeave(false);
          FarmAccess.refresh();announce(e.code===409?'Control moved to another device.':e.code===503?'Reconnecting…':'Please sign in again.');
        }else if([403,410].includes(e.code)){
          FarmFollow.end('',false);FarmMotion.reset();state.expired=true;live=remote=null;entries=[];FarmWorld.forget(state.id);save();
          window.FarmMessages?.refresh();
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
  const staying=()=>state?.pendingStay??!!state?.wilmingtonStay;
  const resident=()=>state?.wilmingtonResident;
  function setStay(value){
    if(!familyActive())return;
    state.pendingStay=value;flush();
  }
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
      if(parent&&!msg.tablet)return false;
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
    if(entering!==epoch||msg.as!==info.as||msg.state!=='together'||fromPair&&(!paired()||hidden()))throw Error('Check your character and try again.');
    session.wilmingtonStay=msg.wilmingtonStay;
    session.wilmingtonResident=msg.wilmingtonResident;
    session.cacheId=bindView(info);
    session.previous=localStorage.getItem(Homestead.storyKey);
    if(state){
      window.FarmFoosball?.reset();
      window.FarmTiltFriends?.reset();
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
  // A paired tablet can belong to Luna without an ordinary sign-in on
  // this device. Always present its child key, even on a shared phone.
  async function tabletFaces(fields){
    const session=state;
    if(!tabletActive()||!session.fromPair||session.as!=='luna')throw Error('Reconnect this tablet.');
    checkView(session);
    const {code,body}=await transport({...fields,id:session.id,key:session.key,family:true,op:'faces'});
    checkView(session);
    if(code!==200)throw Object.assign(Error(body?.error||'Check your connection.'),{code});
    return body;
  }
  // Keep a clip inside the same per-request limits as a photo. Every part
  // requires a live, unchanged account, and the message appears only once.
  const videoChunk=150000,maxParts=75;
  async function videoParts(first,total,request){
    const results=[];
    let next=first;
    async function transfer(){
      while(next<total){
        const index=next++;
        try{results[index]=await request(index);}
        catch(e){next=total;throw e;}
      }
    }
    await Promise.all([transfer(),transfer(),transfer()]);
    return results;
  }
  function what(op,fields={}){
    if(!familyActive()||!state.accountId||FarmLife.visiting||!/^what-(list|lookup|send|ack|react|thread|settings|media|picture|preview|bell|bell-key|upload|download|cancel)$/.test(op))
      throw Error('Sign in with your own Ancestral account to use What?');
    const session=state;
    function send(payload){
      if(state!==session||!familyActive()||FarmLife.visiting)throw Error('Reopen this chat.');
      return api(op,payload,session);
    }
    if(op==='what-send'&&fields.media?.startsWith('data:video/')){
      const {media,poster,...rest}=fields,parts=Math.ceil(media.length/videoChunk);
      if(parts>maxParts)throw Error('Choose a video up to 8 MB.');
      return videoParts(0,parts,part=>send({...rest,parts,part,media:media.slice(part*videoChunk,(part+1)*videoChunk)}))
        .then(()=>send({...rest,parts,media:poster||undefined}));
    }
    if(op==='what-media'&&!fields.preview)return send(fields).then(async first=>{
      if(!first.parts)return first;
      if(!Number.isInteger(first.parts)||first.parts<1||first.parts>maxParts)throw Error('Invalid clip.');
      const data=await videoParts(1,first.parts,part=>send({...fields,part}));
      data[0]=first;
      if(data.some((d,i)=>d.part!==i||d.parts!==first.parts||typeof d.content!=='string'||!d.content.length||d.content.length>videoChunk||i+1<first.parts&&d.content.length!==videoChunk))
        throw Error('This video didn’t finish loading.');
      return {content:data.map(d=>d.content).join('')};
    });
    return send(fields);
  }
  function familyLeave(send=true){
    window.FarmWhatPush?.clear(state?.cacheId||savedView());
    window.AncestralMail?.whatConfigure?.('','',0);
    FarmFollow.end('',false);
    if(!state?.family)return;
    window.FarmFoosball?.reset();
    window.FarmTiltFriends?.reset();
    localStorage.removeItem(resumeSlot);
    if(state.joined&&state.key===FarmJoin.current()?.key)FarmJoin.pause();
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
    window.FarmMessages?.refresh();
    window.FarmDirectory?.refresh();
  }
  function forgetFamily(){
    window.AncestralMail?.whatConfigure?.('','',0);
    const id=state?.family?state.cacheId:savedView();
    if(state?.family)familyLeave(false);
    else if(id)window.FarmWhatPush?.clear(id);
    if(!id)return;
    FarmWorld.forget(id);
    try{localStorage.removeItem('ancestral.message-reads.v1.'+id);}catch{}
    cache='';readThrough={};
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
  function selectPeer(k){
    ++epoch;state.other=k;entries=withPeer(k);revision=-1;live=visitors[k]||null;remote=null;
    last=heard;lease=live?.ms||0;
    flush();
  }
  function choosePeer(k){
    if(!familyActive()||!members().includes(k))return;
    selectPeer(k);
    menu();
  }
  function thread(peer){
    if(!paired())return;
    if(state.other!==peer){
      if(!state.family||!members().includes(peer))return;
      selectPeer(peer);
    }
    letters();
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
        (!state.tablet||state.joined)&&['Manage players',()=>FarmFamilyKeys.open(),'keys-open'],!state.playOnly&&['Pause family play',familyLeave,'keys-pause']
      ],ready);
      panel.dataset.players=roster.join(',');
      status();return;
    }
    if(state?.expired)return panelFor('expired','The door is closed',text('This invitation was put away or expired.'),[
      ['Disconnect',()=>{restore();reset();menu();},'porch-forget']]);
    if(!state){
      return panelFor('start','Play together',text('Invite a friend or sign in with your email or phone.'),[
        ['Invite someone',()=>FarmInvites.picker(),'porch-start','Choose a character'],['Sign in',()=>FarmTrust.signIn(),'porch-paste'],
        ['Manage players',()=>FarmFamilyKeys.open(),'keys-open']
      ],false);
    }
    if(state.stage!=='together')return;
    if(!isHere()||state.paused){
      return panelFor('pause','Two porch lights',text('Your place beside '+title(state.other)+' is still here.'),[
        ['Walk as '+title(state.as),()=>{state.paused=false;save();enter();FarmWorld.resume(state.id,state.as);flush();menu();},'porch-return'],
        ['End shared world',closeDoor,'porch-end']]);
    }
    panelFor('menu',title(state.other),'<div class="life-strip"><p class="porch-status" role="status"></p></div>',[
      ['Message '+title(state.other),talk,'porch-talk'],['Letters & memories',letters,'porch-letters'],['Manage shared world',controls,'porch-key']
    ]);
    status();
  }
  function place(p){return ({outside:'Homestead lane',parents:'Wilmington · Downstairs','parents-up':'Wilmington · Upstairs','parents-loft':'Wilmington · Loft','parents-yard':'Wilmington · Backyard',rabbit:'Rabbit’s Howse',bbq:'True Texas BBQ',cowboys:'Cowboys Fit','food-row':'Food · Wilmington','food-pine-valley':'Pine Valley Library','food-star':'Food · Star','food-fries':'Food · Fries','food-crown':'Food · Crown',iv:'Isla Vista',santabarbara:'Isla Vista',heb:'H-E-B'})[p]||p.replace(/[-_:]/g,' ').replace(/^./,s=>s.toUpperCase());}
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
    const label=({nhrmc:'New Hanover Regional Medical Center','nhrmc-head':'New Hanover · Head','nhrmc-heart':'New Hanover · Heart',
      'nhrmc-mind':'New Hanover · Mind','nhrmc-body':'New Hanover · Body','iv-street':'Isla Vista','iv-plaza':'Bagel Cafe','iv-beehive':'The Beehive',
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
  async function share(message,url=base){
    if(post?.share)return post.share(message+'\n'+url);
    if(navigator.share){
      try{await navigator.share({title:'Ancestral',text:message,url});return;}
      catch(e){if(e.name==='AbortError')return;}
    }
    location.href='mailto:?subject=Ancestral&body='+encodeURIComponent(message+'\n'+url);
  }
  function welcome(){
    panelFor('welcome','You’re connected',text('You’re '+title(state.as)+'. To find '+title(state.other)+', open Phone → Calls → Players and tap their name.'),[
      ['Start walking',closeModal,'porch-go'],['Manage shared world',controls,'porch-key']]);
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
      if((r.entries||r.inbox)&&paired())FarmReconnections.letters(state.as,state.other,entries);
      if(kind==='wave'){closeModal();FarmGame.note('You waved.',3);}
      else if(kind==='ring'){
        panelFor('ring','At the bell',text('Your call is waiting. You can also send a reminder from your phone.'),[
          ['Share a reminder',()=>share('Come take a walk with me in Ancestral. — '+title(state.as)),'porch-remind'],row]);
      }else letters();
    });
  }
  function letters(){
    markRead();
    const messages=['Messages',()=>FarmMessages.open(),'porch-inbox'];
    if(paired())FarmReconnections.letters(state.as,state.other,entries);
    const ask=entries.find(e=>e.kind==='memory'&&!e.agreed&&e.who===state.other);
    const list=entries.filter(e=>e!==ask).map(e=>{
      const note=e.kind==='memory'?place(e.place)+' · '+date(e.day)+(e.agreed?'  ★':'  ·  waiting'):new Date(e.at).toLocaleString();
      return '<article><strong>'+esc(title(e.who))+'</strong>'+fine(note)+text(e.line)+'</article>';
    }).reverse().join('');
    const decide=yes=>act(async()=>{update(await api('answer',{entry:ask.id,yes}));letters();});
    const header=ask?text(title(ask.who)+' remembers…')+fine(place(ask.place)+' · '+date(ask.day))+text(ask.line):'';
    const tilt=window.FarmTiltFriends?.action(state.other);
    const root=panelFor('letters','Letters & memories',header+(list?'':ask?'':text('Write your first letter to '+title(state.other)+'.')),
      ask?[tilt,[ 'I remember too',()=>decide(true),'porch-yes'],['Let this one go',()=>decide(false),'porch-no'],messages,row]:
        [tilt,['Write a letter',()=>write('note'),'porch-note'],messages,row],false);
    if(list){
      const book=document.createElement('div');book.className='porch-letters';book.innerHTML=list;
      if(ask)root.append(book);else root.prepend(book);
    }
  }
  function controls(){
    panelFor('controls','Manage shared world',text('Playing as '+title(state.as)+' with '+title(state.other)+'.')+
      fine('Your garden and memories stay here when you both leave. The letter box keeps the last 40 letters.'),[
      ['Pause sharing',()=>{depart();state.paused=true;save();restore();closeModal();FarmGame.refresh();FarmGame.note('Porch light off.');},'porch-pause'],
      [alertOn?'Turn off alerts':'Ring my phone',alerts,'porch-alerts'],
      ['End shared world',closeDoor,'porch-end']
    ]);
  }
  function closeDoor(){
    panelFor('end','End this world?',text(
      'This erases the shared garden, letters and memories for both of you. To take a break, just close the game.'),[
      ['Close the door',()=>act(async()=>{
        try{await api('close');}catch(e){if(![403,410].includes(e.code))throw e;}
        restore();reset();closeModal();FarmGame.note('The door is closed.');
      }),'porch-close'],['Keep playing',menu,'porch-back']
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
        if(session===state&&matchesBell(sub,ringKey)&&!await FarmFoosball.hasBell()&&!window.FarmWhatPush?.hasBell())await sub.unsubscribe();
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
        if(window.FarmWhatPush?.hasBell())throw Error('Turn off What? notifications before changing the browser notification channel.');
        if(await FarmFoosball.hasBell())throw Error('Turn off foosball alerts in Messages before changing the browser notification channel.');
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
    window.FarmFoosball?.away();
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
    if(!FarmFamilyKeys.authorized())return;
    if(FarmJoin.current())return FarmJoin.resume();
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
    // An old local walk must never undo a sign-out or open a pending login.
    if(FarmFamilyKeys.authorized()&&!FarmJoin.current())remember();
    if(state?.stage==='together'&&!state.expired){
      entries=FarmWorld.read(state.id);
      if(!state.paused){
        enter();
        if(paired()&&!hidden())FarmWorld.resume(state.id,state.as);
      }
    }
    if(location.hash==='#letters'&&paired()){history.replaceState(null,'',location.pathname);FarmMessages.open();}
    if(state&&!state.expired&&!state.paused)wake();
    if(document.hidden)background();
    document.addEventListener('visibilitychange',()=>document.hidden?background():foreground());
    window.addEventListener('pagehide',background);
    window.addEventListener('pageshow',foreground);
    if(!location.hash)resumeFamily();
    window.addEventListener('online',()=>{resumeFamily();flush();});
    window.addEventListener('storage',e=>{
      if(!state?.family)return;
      if(state.joined){
        const current=FarmJoin.current();
        if(!current){forgetFamily();FarmFamilyKeys.signedOut();}
        else if(state.key!==current.key||state.cacheId!==savedView())forgetFamily();
        return;
      }
      if(e.key!==null&&e.key!==deviceSlot&&e.key!==viewSlot&&e.key!==slot)return;
      if(state.tablet?e.key===slot||state.cacheId!==savedView():
         state.key!==localStorage.getItem(deviceSlot)||state.cacheId!==savedView())forgetFamily();
    });
    navigator.serviceWorker?.addEventListener('message',e=>{if(e.data==='porch-open'&&paired()){wake();FarmMessages.open();}});
  }
  window.addEventListener('load',boot,{once:true});
  return {staying,resident,setStay,what,menu,inbox,unread,thread,members,removable,pose,contact,motion,transport,foosball,foosballAlerts,tiltNote,tiltHost,familyEnter,familyLeave,forgetFamily,familyCacheId,familyActive,tabletActive,tabletFaces,playOnly:()=>!!state?.playOnly&&familyActive(),guests,choosePeer,active:paired,worldId,flush,background,foreground,talk,letters,peerRole,companion,remembered,partner:key=>members().includes(key)};
})();
