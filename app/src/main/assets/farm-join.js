/* The six digits are just for introducing two devices. The invitation
   never contains a device key. The organizer grants a place to play. */
'use strict';
window.FarmJoin=(()=>{
  const slot='ancestral.joined-world.v1',pending='ancestral.pending-invite.v1',receiving='ancestral.receiving.v1';
  const roles={jason:'Jason',luna:'Luna',mei:'Mei',ramya:'Ramya'};
  const {sheet,act}=FarmTrust,{text,fine,actions}=FarmPage;
  const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
  const read=k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}};
  const current=()=>read(slot);
  const back=['Back to Invite',()=>FarmInvites.picker(),'join-back'];
  const isShowing=root=>root.isConnected&&modal.open;
  const save=c=>localStorage.setItem(slot,JSON.stringify(c));
  const name=k=>roles[k]||FarmLife.names[k]||'Someone';
  let cards={},opening=false,retry;
  function portraits(src){
    if(!src)return;
    cards=src;
    for(const [role,p] of Object.entries(cards))if(/^p[a-f0-9]{12}$/.test(role))FarmLife.names[role]=p.name;
  }
  function actor(role){
    const p=cards[role]||(role===current()?.role?current()?.card:null);
    if(!p||!/^p[a-f0-9]{12}$/.test(role))return;
    return {name:p.name,appearance:AvatarMaker.normalize(FarmFamilyHistory.refreshLook(p.name,p.appearance)),sex:p.sex,id:'player:'+role,story:true,playerRole:role};
  }
  async function request(op,c,extra={}){
    let response;
    try{response=await FarmTogether.transport({id:'0'.repeat(32),key:c.key,group:c.group,claim:c.claim,op,...extra});}
    catch{throw Error('Check your connection and try again.');}
    if(response.code!==200)throw Object.assign(Error(response.body?.error||'Check your connection and try again.'),{code:response.code});
    return response.body;
  }
  function pause(){
    clearTimeout(retry);
    const c=current();
    if(c)save({...c,paused:true});
  }
  async function enter(c,fresh=false){
    if(opening)throw Error('Already connecting. Try again in a moment.');
    opening=true;
    try{
      const info=await request('family-me',c,{family:true});
      if(!fresh&&(current()?.key!==c.key||current()?.paused||document.hidden))return;
      if(!info.as||info.as!==c.role)throw Error('Choose a new invitation.');
      if(FarmTogether.familyActive())FarmTogether.familyLeave();
      portraits(info.profiles);
      save({key:c.key,group:c.group,role:info.as,card:info.profiles?.[info.as],received:c.received});
      localStorage.setItem('ancestral.chosen.v1','1');
      await FarmTogether.familyEnter({...info,joined:true,key:c.key,group:c.group,restoring:!fresh},fresh||info.playOnly===true);
    }finally{opening=false;}
  }
  function resume(){
    clearTimeout(retry);
    const c=current();
    if(!c||c.paused||receivingNow||opening||document.hidden||FarmTogether.familyActive()||FarmLife.visiting)return;
    if(c.card)portraits({[c.role]:c.card});
    if(!modal.open&&!FarmTogether.active()&&FarmLife.role!==c.role){
      localStorage.setItem(Homestead.storyKey,'file:'+c.role);
      Homestead.open();
    }
    enter(c).catch(e=>{
      if(current()?.key!==c.key)return;
      if([403,410].includes(e.code)){pause();FarmGame.note('Playing offline. Open Invite to reconnect.');}
      else retry=setTimeout(resume,4500);
    });
  }
  async function connectSender(c){
    if(FarmTogether.familyActive()||opening||FarmLife.role!==c.role||FarmLife.visiting)return;
    const info=await request('family-me',c,{family:true});
    if(FarmTogether.familyActive()||FarmLife.role!==info.as||info.playOnly)return;
    await FarmTogether.familyEnter({...info,key:c.key,restoring:true},false);
  }
  function wait(root,c){
    async function check(){
      if(!isShowing(root))return;
      try{
        const status=await request('play-status',c);
        if(!isShowing(root))return;
        if(status.done){
          localStorage.removeItem(pending);
          if(!FarmTogether.familyActive())await connectSender(c);
          FarmTogether.flush();
          if(isShowing(root))closeModal();
          FarmGame.note(c.name+' joined!',4);
          return;
        }
      }catch(e){
        if(!isShowing(root))return;
        if([403,410].includes(e.code)){
          localStorage.removeItem(pending);
          sheet('Invitation ended',text(e.message),[back]);return;
        }
      }
      setTimeout(check,2500);
    }
    setTimeout(check,1400);
  }
  async function cancel(c){
    localStorage.removeItem(pending);
    FarmInvites.picker();
    try{await request('play-cancel',c);}catch{toast('Could not cancel online. The code expires automatically.');}
  }
  const url=c=>FarmTrust.base+'#play='+c.claim+'.'+c.code;
  function copy(c){
    const field=document.createElement('textarea');
    field.value=url(c);
    field.readOnly=true;
    field.className='porch-box';
    field.setAttribute('aria-label','Invitation link');
    const box=document.querySelector('.join-offer');
    box.querySelector('textarea')?.remove();box.append(field);
    field.select();
    if(window.PorchNative?.copy){PorchNative.copy(field.value);field.remove();toast('Link copied.');return;}
    if(navigator.clipboard?.writeText)navigator.clipboard.writeText(field.value).then(()=>{
      field.remove();toast('Link copied.');
    }).catch(()=>field.select());
    else if(document.execCommand('copy')){field.remove();toast('Link copied.');}
  }
  function share(c){
    const line='Play as '+c.name+' in Ancestral. Open your invitation to start.\n'+url(c);
    if(window.PorchNative?.share)return PorchNative.share(line);
    if(navigator.share)return navigator.share({text:line}).catch(e=>{if(e.name!=='AbortError')copy(c);});
    copy(c);
  }
  function display(root,c){
    const box=root.querySelector('.join-offer');
    box.innerHTML='<div class="join-grid"><canvas aria-label="Scan to join"></canvas><div><strong data-walk-code>'+
      c.code.slice(0,3)+' '+c.code.slice(3)+'</strong>'+
      '<small class="life-note" data-minutes></small></div></div>'+
      '<p>On their device, scan with the camera or enter these digits in Ancestral.</p><div class="join-actions"></div>';
    FarmInviteQR.draw(box.querySelector('canvas'),c.code);
    actions([['Share invite',()=>share(c),'join-share'],['Copy link',()=>copy(c),'join-copy']],box.querySelector('.join-actions'));
    const more=root.querySelector('.invite-modes')||box;
    more.insertAdjacentHTML('beforeend',fine('Get Ancestral at ld0.org/ancestral/download'));
    actions([['Cancel invitation',()=>cancel(c),'join-cancel']],more);
    function clock(){
      if(!isShowing(root))return;
      const ms=c.until-Date.now();
      if(ms<=0){localStorage.removeItem(pending);return sheet('Code expired',text('Get a new code for '+c.name+'.'),[back]);}
      box.querySelector('[data-minutes]').textContent='Code lasts '+Math.ceil(ms/60000)+' min'+(c.longLink?'\nLink lasts 1 day':'');
      setTimeout(clock,Math.min(ms,15000));
    }
    clock();wait(root,c);
    connectSender(c).catch(()=>{});
  }
  function profileFor(person){
    const sex=person.sex||person.appearance?.sex||'Female';
    return {name:person.name,sex,appearance:AvatarMaker.normalize(person.appearance||AvatarMaker.preset(0,sex))};
  }
  function senderKey(){
    const player=current();
    return player&&!player.paused?player.key:FarmTrust.device();
  }
  // Multiple outgoing links can be valid at once. Never let the phone
  // that issued a link accidentally redeem it with a fresh receiving key.
  const issued='ancestral.outgoing-play.v1';
  const recent=()=>Object.entries(read(issued)||{}).filter(([,row])=>row?.until>Date.now());
  function remember(ticket){
    const entries=new Map(recent());
    entries.set(ticket.claim,{code:ticket.code,codeUntil:Date.now()+ticket.remainingMs,
      until:Date.now()+(ticket.linkRemainingMs||ticket.remainingMs)});
    localStorage.setItem(issued,JSON.stringify(Object.fromEntries(entries)));
  }
  async function contactOffer(contact,role,person,linked){
    const key=senderKey(),profile=role?undefined:profileFor(person);
    const r=await request('play-contact',{key},{contact,role,profile,linked});
    if(key!==senderKey()||!r.role||r.role===r.host||r.role==='jason'||
      (role?role!==r.role:!/^p[a-f0-9]{12}$/.test(r.role)))throw Error('Choose the contact again.');
    if(r.joined)return {role:r.role,joined:true};
    if(!/^[a-f0-9]{32}$/.test(r.claim)||!/^\d{6}$/.test(r.code))throw Error('Could not make a private link.');
    remember(r);
    if(!FarmTogether.familyActive())connectSender({key,role:r.host,group:r.group}).catch(()=>{});
    return {role:r.role,url:url(r),name:roles[role]||person.name};
  }
  async function offer(root,host,role,person){
    const box=root.querySelector('.join-offer');
    const label=roles[role]||person?.name;
    const key=senderKey(),old=read(pending);
    if(old?.founder&&old.key===key&&old.role===host&&old.name===label&&old.until>Date.now()){
      try{
        const status=await request('play-status',old);
        if(!isShowing(root))return;
        if(!status.done)return display(root,old);
        localStorage.removeItem(pending);
      }catch{if(!isShowing(root))return;}
    }
    box.textContent='Getting a code…';
    try{
      const profile=role?undefined:profileFor(person);
      const r=await request('play-offer',{key},{host,role,profile});
      if(!isShowing(root))return;
      if(!/^\d{6}$/.test(r.code))throw Error('Try again in a moment.');
      const c={key,founder:true,role:r.host||host,name:label,claim:r.claim,group:r.group,code:r.code,until:Date.now()+r.remainingMs,longLink:r.linkRemainingMs>3600000};
      FarmInvites.rememberStory(person?.storyKey||person?.id,r.role);
      remember(r);localStorage.setItem(pending,JSON.stringify(c));display(root,c);
    }catch(e){
      if(!isShowing(root))return;
      box.innerHTML=fine(e.message);
      actions([['Try again',()=>offer(root,host,role,person),'join-retry']],box);
    }
  }
  // The recipient never has to send a reply or wait on the inviter.
  // Persist the receiving key before redeeming so retries survive a lost response.
  let receivingNow=false;
  function receiver(claim,code,key){
    const old=read(receiving);
    if(old?.claim===claim)return old;
    const c={key:key||random(),claim,code,group:'home'};
    localStorage.setItem(receiving,JSON.stringify(c));
    return c;
  }
  async function join(claim,code,key){
    if(receivingNow)return;
    if(read(pending)?.claim===claim||recent().some(([id,r])=>id===claim||code&&code===r.code&&r.codeUntil>Date.now()))throw Error('Open your invitation on the other device.');
    receivingNow=true;
    try{
      const c=receiver(claim,code,key);
      const info=await request(code?'play-join':'play-link',c,code?{code}:{});
      if(!info.done)throw Error('Please try your invitation again.');
      await enter({...c,role:info.role,received:code?undefined:claim},true);
      localStorage.removeItem(receiving);
    }finally{receivingNow=false;}
  }
  function previewKey(code){
    const previous=read(receiving);
    return previous?.code===code?previous.key:random();
  }
  function preview(info,key,code){
    return join(info.claim,code,key);
  }
  function redeem(claim){
    const existing=current();
    if(existing?.received===claim&&!existing.paused){
      if(modal.open)closeModal();
      resume();return true;
    }
    const page=sheet('Joining…','',[]);
    act(page,async()=>{
      try{await join(claim);}
      catch(e){
        if(!isShowing(page))return;
        const failed=sheet('Can’t join yet','',[
          ![409,410].includes(e.code)&&['Try again',()=>redeem(claim),'join-retry'],
          ['Enter code',()=>FarmTrust.paste(),'join-enter']]);
        failed.querySelector('.porch-hint').textContent=e.message||'Please try again.';
      }
    });
    return true;
  }
  function pendingAction(){
    const c=read(pending);
    if(!c||c.until<Date.now())return null;
    return ['Show code for '+c.name,()=>{
      display(sheet('Invite '+c.name,'<div class="join-offer"></div>',[back]),c);
    },'join-resume'];
  }
  function manage(){
    if(!FarmTogether.familyActive()||FarmLife.role!=='jason')return FarmFamilyKeys.open();
    const list=FarmTogether.removable();
    if(!list.length)return FarmFamilyKeys.open();
    const remove=role=>{
      const page=sheet('Disconnect '+name(role)+'?',text('They will need a new invitation to play on this device again. Verified accounts stay connected.'),[
        ['Disconnect',()=>act(page,async()=>{
          await request('play-remove',{key:FarmTrust.device()},{role});
          FarmTogether.flush();FarmInvites.picker();
        }),'player-remove'],[ 'Cancel',manage,'player-back']]);
    };
    sheet('Manage players',fine('Disconnect a device invited by code or link.'),[
      ...list.map(role=>['Disconnect '+name(role),()=>remove(role),'remove-'+role]),
      ['Account settings',()=>FarmFamilyKeys.open(),'invite-account'],back]);
  }
  window.addEventListener('online',resume);
  window.addEventListener('pageshow',resume);
  document.addEventListener('visibilitychange',resume);
  return {preview,previewKey,redeem,manage,offer,contactOffer,pendingAction,resume,current,actor,portraits,pause};
})();
