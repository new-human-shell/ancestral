/* The address identifies the character. Only the installation that requested
   verification can finish signing in. Keep its credentials out of game saves. */
'use strict';
window.FarmJoin=(()=>{
  const slot='ancestral.joined-world.v1',pending='ancestral.sign-in.v1';
  const {sheet,act}=FarmTrust,{text,fine}=FarmPage;
  // WebViews can evict website data across an update. Keep the two small
  // records in the OS vault when available, never in a family export. Read
  // only once on native (current() also runs in the frame loop). Web tabs
  // continue to share localStorage and see each other's sign-outs.
  const vault=window.PorchNative?.playerRead&&window.PorchNative?.playerWrite?window.PorchNative:null;
  const cache=new Map(),label=k=>k===slot?'session':'pending';
  function write(k,value){
    const raw=value?JSON.stringify(value):'';
    if(vault){
      if(!vault.playerWrite(label(k),raw)&&value)throw Error('Unlock this device and check the available storage.');
      cache.set(k,raw);
      localStorage.removeItem(k);
    }else if(value)localStorage.setItem(k,raw);
    else localStorage.removeItem(k);
  }
  function read(k){
    try{
      if(!vault)return JSON.parse(localStorage.getItem(k));
      if(!cache.has(k)){
        const raw=vault.playerRead(label(k));
        // A temporary lock must not erase a valid key. Upgrade existing
        // browser credentials only after a successful native write.
        if(raw===null)return null;
        if(raw)cache.set(k,raw);
        else{
          const old=JSON.parse(localStorage.getItem(k));
          if(valid(old))write(k,old);
          else cache.set(k,'');
        }
      }
      return JSON.parse(cache.get(k)||'null');
    }catch{return null;}
  }
  const valid=c=>/^[a-f0-9]{64}$/.test(c?.key);
  const current=()=>{
    const c=read(slot);
    return valid(c)&&c.group==='home'&&/^(jason|ramya|mei|luna|p[a-f0-9]{12})$/.test(c.role)?c:null;
  };
  const save=c=>write(slot,c);
  const waiting=()=>valid(read(pending));
  const senderKey=()=>current()?.key||FarmTrust.device();
  const shown=root=>root?.isConnected&&modal.open;
  let cards={},opening=false,retry,poll,panel;
  const platform=()=>window.AncestralNative?.platform==='ios'?'ios':vault?'android':'browser';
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
  async function request(op,key,extra={}){
    if(window.FarmNameless?.active||FarmLife.visiting)throw Error('Finish the current visit first.');
    let response;
    try{response=await FarmTogether.transport({id:'0'.repeat(32),key,op,family:true,...extra});}
    catch{throw Error('Check your connection and try again.');}
    if(response.code!==200)throw Object.assign(Error(response.body?.error||'Check your connection and try again.'),{code:response.code});
    return response.body;
  }
  async function identity(op,fields={}){
    const key=senderKey();
    const value=await request(op,key,fields);
    if(key!==senderKey())throw Error('Your player changed. Please start again.');
    return value;
  }
  function pause(){
    clearTimeout(retry);
    const c=current();
    if(c){
      save({...c,paused:true});
      if(c.identity)retry=setTimeout(resume,30000);
    }
  }
  function forget(){
    clearTimeout(retry);clearTimeout(poll);
    panel=null;write(pending,null);write(slot,null);
    localStorage.removeItem('ancestral.chosen.v1');
    for(const k of Object.keys(cards))if(/^p[a-f0-9]{12}$/.test(k))delete FarmLife.names[k];
    cards={};
    FarmTogether.forgetFamily();
    FarmFamilyKeys.signedOut(true);
  }
  function logout(){
    const root=sheet('Sign out?',text('You can sign in again with the email or phone number on your character.'),[
      ['Sign out',()=>act(root,async()=>{
        try{await identity('identity-logout');}catch(e){if(![403,410].includes(e.code))throw e;}
        forget();
      }),'identity-logout'],['Stay signed in',()=>FarmFamilyKeys.open(),'identity-back']]);
  }
  async function enter(c,fresh=false,take=false){
    if(opening)throw Error('Already connecting. Try again in a moment.');
    opening=true;
    try{
      const info=await request('family-me',c.key,{group:c.group});
      if(fresh?read(pending)?.key!==c.key:current()?.key!==c.key||!!current()?.paused!==!!c.paused||document.hidden)return;
      if(!info.as||info.as!==c.role||c.role==='jason'&&c.identity&&!info.owner)
        throw Object.assign(Error('Your character changed. Sign in again.'),{code:403});
      if(c.paused&&!take){
        // Pausing the shared game does not exempt a device from revocation.
        retry=setTimeout(resume,30000);
        return;
      }
      if(FarmTogether.familyActive())FarmTogether.familyLeave();
      portraits(info.profiles);
      save({key:c.key,group:c.group,role:info.as,card:info.profiles?.[info.as],identity:c.identity});
      localStorage.setItem('ancestral.chosen.v1','1');
      await FarmTogether.familyEnter({...info,joined:true,key:c.key,group:c.group,restoring:!fresh},fresh||take);
      panel=null;write(pending,null);
      if(fresh&&!vault)navigator.storage?.persist?.().catch(()=>{});
    }finally{opening=false;}
  }
  function resume(take=false){
    clearTimeout(retry);
    if(waiting()){
      if(shown(panel)&&!document.hidden)check(panel);
      return;
    }
    const c=current();
    if(!c||c.paused&&!c.identity||opening||document.hidden||FarmTogether.familyActive())return;
    if(FarmLife.visiting){retry=setTimeout(resume,30000);return;}
    if(c.card)portraits({[c.role]:c.card});
    if(!c.paused&&!modal.open&&!FarmTogether.active()&&FarmLife.role!==c.role){
      localStorage.setItem(Homestead.storyKey,'file:'+c.role);
      Homestead.open();
    }
    enter(c,false,take===true).catch(e=>{
      if(current()?.key!==c.key)return;
      if([403,410].includes(e.code)){
        if(c.identity)return forget();
        pause();FarmGame.note('Playing offline. Open Invite to reconnect.');
      }else if(e.code===409)pause();
      else retry=setTimeout(resume,4500);
    });
  }
  function reconnect(){
    const c=current();
    if(c)save({...c,paused:false});
    resume(true);
  }
  const version=3;
  const unavailable=email=>email?'Couldn’t send email. Try again or use a phone number.':'Couldn’t send a text. Try again or use an email address.';
  const manual=result=>result?.relay||result?.delivery==='sponsor';
  function signIn(){
    if(window.FarmNameless?.active||FarmLife.visiting)return;
    if(FarmFamilyKeys.authorized()&&FarmTogether.active())return FarmFamilyKeys.open();
    if(waiting())return wait();
    const first=!FarmFamilyKeys.authorized();
    const root=sheet('Sign in to Ancestral',text('We’ll email or text you a link.')+
      '<input class="porch-box invite-entry" aria-label="Email or phone" placeholder="Email or phone" name="contact" autocomplete="username" autocapitalize="off" autocorrect="off" enterkeyhint="go" spellcheck="false" maxlength="254">'+
      fine('This device will remember you.'),[
        ['Send sign-in link',submit,'keys-read'],
        first&&FarmFamilyKeys.testBack?.(),
        !first&&['Back',()=>FarmInvites.picker(),'keys-back']]);
    if(first)modal.querySelector('.close').hidden=true;
    const field=root.querySelector('input');
    function submit(){
      return act(root,async()=>{
        const contact=FarmTrust.contact(field.value);
        if(!contact)throw Error('Enter an email or phone number. Outside the US, add the country code.');
        field.blur();
        const key=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
        await send(root,key,contact);
      });
    }
    field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit();}};
    return root;
  }
  // Keep the address only in the live form. A resend replaces the previous
  // link for this installation, without signing out a just-confirmed player.
  async function send(root,key,contact,again=false){
    const c={key,email:contact.includes('@'),until:Date.now()+15*60*1000};
    if(!again)write(pending,c);
    root.querySelector('.porch-hint').textContent='Sending…';
    try{
      const result=await request('identity-request',key,{contact,version,platform:platform()});
      if(read(pending)?.key!==key)return;
      if(manual(result)||!result?.waiting)return failed(c,unavailable(c.email),contact);
      write(pending,{...c,sent:!result.sending});
      if(shown(root))wait(contact,again);
    }catch(e){
      if(read(pending)?.key!==key)return;
      // A lost response may still have delivered a link. Verify with the
      // server before telling the player to look in their inbox.
      if(!e.code&&shown(root)){
        if(again)write(pending,c);
        return wait(contact);
      }
      if(again&&[409,429].includes(e.code)){
        poll=setTimeout(()=>check(root),2500);
        throw e;
      }
      const message=e.code===404?'That '+(c.email?'email':'number')+' hasn’t been invited yet.':
        e.code===503?unavailable(c.email):e.message;
      if(again)return failed(c,message,contact);
      write(pending,null);
      throw Error(message);
    }
  }
  function failed(c,message,contact){
    clearTimeout(poll);
    panel=null;
    write(pending,null);
    // Older servers may have queued a manual draft. Discard it instead
    // of sending a player looking for a link that was never sent.
    request('identity-logout',c.key).catch(()=>{});
    const root=signIn();
    if(root?.querySelector('.invite-entry')){
      root.querySelector('.invite-entry').value=contact||'';
      root.querySelector('.porch-hint').textContent=message;
    }
  }
  function cancel(root,c){
    clearTimeout(poll);
    act(root,async()=>{
      if(read(pending)?.key!==c.key)return;
      try{await request('identity-logout',c.key);}
      catch(e){
        if(![403,410].includes(e.code)){
          if(root===panel)poll=setTimeout(()=>check(root),2500);
          throw e;
        }
      }
      if(read(pending)?.key!==c.key)return;
      panel=null;write(pending,null);
      if(current()?.key===c.key)return forget();
      signIn();
    });
  }
  function wait(contact,again=false){
    const c=read(pending);
    if(!valid(c))return signIn();
    const root=panel=sheet('Checking your link',
      '<p class="sign-in-delivery" aria-live="polite"></p>'+
      fine('The link lasts 15 minutes.'),[
        contact?['Send again',()=>act(root,()=>send(root,c.key,contact,true)),'identity-check']:
          ['Check again',()=>check(root),'identity-check'],
        ['Change email or phone',()=>cancel(root,c),'identity-change']]);
    modal.querySelector('.close').hidden=true;
    delivery(root,c,again);
    check(root);
    return root;
  }
  function delivery(root,c,again=false){
    modal.querySelector('#modal-title').textContent=c.sent?(c.email?'Check your email':'Check your messages'):'Checking your link';
    root.querySelector('.sign-in-delivery').textContent=c.sent?
      'Tap the '+(again?'new ':'')+'link from Ancestral, then come back here.':'Checking whether the link was sent…';
    root.querySelector('[data-choice=identity-check]').disabled=!c.sent;
  }
  async function check(root){
    if(!shown(root)||document.hidden||root.hasAttribute('aria-busy')||root.dataset.checking||opening)return;
    const c=read(pending);
    if(!valid(c))return;
    clearTimeout(poll);
    const active=()=>shown(root)&&read(pending)?.key===c.key&&!root.hasAttribute('aria-busy');
    const status=root.querySelector('.porch-hint');
    let expired=false;
    // Cancellation stays responsive even while a background poll is in flight.
    root.dataset.checking='true';
    try{
      const result=await request('identity-check',c.key,{version});
      if(!active())return;
      if(result.done){
        if(result.group!=='home'||!/^(jason|mei|ramya|luna|p[a-f0-9]{12})$/.test(result.role))throw Error('Check your invitation.');
        await act(root,()=>enter({key:c.key,group:result.group,role:result.role,identity:true},true));
      }else{
        if(manual(result)||c.relay||!result.waiting)return failed(c,unavailable(c.email));
        const sent=!result.sending;
        if(c.sent!==sent){
          c.sent=sent;
          write(pending,c);
          delivery(root,c);
        }
        status.textContent='';
      }
    }catch(e){
      if(!active())return;
      if(e.code===503||c.relay||(!c.sent&&e.code===410))return failed(c,unavailable(c.email));
      expired=e.code===410;
      status.textContent=e.message||'Please try again.';
    }finally{delete root.dataset.checking;}
    if(!active())return;
    // Check once upon returning even after the deadline. A confirmation
    // made in time still works if the game was closed until the next day.
    const left=c.until-Date.now();
    if(!expired&&left>0)poll=setTimeout(()=>check(root),Math.min(left,2500));
    else{
      panel=null;
      const expired=sheet('Sign-in expired',text('Request a new link to sign in.'),[
        ['Try again',()=>cancel(expired,c),'identity-change']]);
      modal.querySelector('.close').hidden=true;
    }
  }
  window.addEventListener('focus',()=>{if(waiting())resume();});
  window.addEventListener('storage',e=>{
    if((e.key===null||e.key===slot)&&e.oldValue&&!current()&&!waiting()&&FarmFamilyKeys.authorized())forget();
  });
  window.addEventListener('online',resume);
  window.addEventListener('pageshow',resume);
  document.addEventListener('visibilitychange',resume);
  return {identity,signIn,waiting,resume,reconnect,current,actor,castId:role=>cards[role]?.castId||(role===current()?.role?current()?.card?.castId:undefined),portraits,pause,logout,forget};
})();
