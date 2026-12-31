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
    write(pending,null);write(slot,null);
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
      write(pending,null);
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
  function signIn(){
    if(window.FarmNameless?.active||FarmLife.visiting)return;
    if(FarmFamilyKeys.authorized()&&FarmTogether.active())return FarmFamilyKeys.open();
    if(waiting())return wait();
    const first=!FarmFamilyKeys.authorized();
    const root=sheet('Sign in to Ancestral',text('Enter your invited email or phone number.')+
      '<input class="porch-box invite-entry" aria-label="Email or phone" placeholder="Email or phone" name="contact" autocomplete="username" autocapitalize="off" autocorrect="off" enterkeyhint="go" spellcheck="false" maxlength="254">'+
      fine('US numbers work with or without +1.'),[
        ['Send sign-in link',submit,'keys-read'],
        !first&&['Back',()=>FarmInvites.picker(),'keys-back']]);
    if(first)modal.querySelector('.close').hidden=true;
    const field=root.querySelector('input');
    function submit(){
      return act(root,async()=>{
        const contact=FarmTrust.contact(field.value);
        if(!contact)throw Error('Check the email or mobile number. Outside the US, include the country code.');
        field.blur();
        const key=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
        const c={key,email:contact.includes('@'),until:Date.now()+15*60*1000};
        write(pending,c);
        try{
          const result=await request('identity-request',key,{contact,version:2,platform:platform()});
          if(read(pending)?.key!==key)return;
          write(pending,{...c,relay:!!result.relay||result.delivery==='sponsor'});
          if(shown(root))wait();
        }catch(e){
          if(read(pending)?.key!==key)return;
          // A lost response can still have sent the verification email.
          if(!e.code&&shown(root))return wait();
          write(pending,null);
          if(e.code===404)throw Error('That '+(c.email?'email':'number')+' hasn’t been invited. Ask your inviter to add it in Invite.');
          throw e;
        }
      });
    }
    field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit();}};
    return root;
  }
  function cancel(root,c){
    clearTimeout(poll);
    act(root,async()=>{
      if(read(pending)?.key!==c.key)return;
      try{await request('identity-logout',c.key);}
      catch(e){if(![403,410].includes(e.code))throw e;}
      if(read(pending)?.key!==c.key)return;
      write(pending,null);
      if(current()?.key===c.key)return forget();
      signIn();
    });
  }
  function wait(){
    const c=read(pending);
    if(!valid(c))return signIn();
    const root=panel=sheet(c.email?'Check your email':'Check your messages',
      '<p class="sign-in-delivery" aria-live="polite"></p>'+
      fine('Open the link within 15 minutes, then return here. This device will remember you.'),[
        ['Check again',()=>check(root),'identity-check'],
        ['Use a different email or phone',()=>cancel(root,c),'identity-change']]);
    modal.querySelector('.close').hidden=true;
    delivery(root,c);
    check(root);
    return root;
  }
  function delivery(root,c){
    root.querySelector('.sign-in-delivery').textContent=c.relay?
      'Ask your inviter to open Invite and send your link. Organizers can use Invite on a signed-in device.':
      c.relay===undefined?'Checking whether the link was sent…':'Look for a sign-in link from Ancestral.';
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
      const result=await request('identity-check',c.key,{version:2});
      if(!active())return;
      if(result.done){
        if(result.group!=='home'||!/^(jason|mei|ramya|luna|p[a-f0-9]{12})$/.test(result.role))throw Error('Check your invitation.');
        await act(root,()=>enter({key:c.key,group:result.group,role:result.role,identity:true},true));
      }else{
        if(typeof result.relay==='boolean'&&result.relay!==c.relay){
          c.relay=result.relay;write(pending,c);delivery(root,c);
        }
        status.textContent='';
      }
    }catch(e){
      expired=e.code===410;
      if(active())status.textContent=e.message||'Please try again.';
    }finally{delete root.dataset.checking;}
    if(!active())return;
    // Check once upon returning even after the deadline. A confirmation
    // made in time still works if the game was closed until the next day.
    const left=c.until-Date.now();
    if(!expired&&left>0)poll=setTimeout(()=>check(root),Math.min(left,2500));
    else{
      const expired=panel=sheet('Sign-in expired',text('Request a new verification link to sign in.'),[
        ['Try again',()=>cancel(expired,c),'identity-change']]);
      modal.querySelector('.close').hidden=true;
    }
  }
  window.addEventListener('storage',e=>{
    if((e.key===null||e.key===slot)&&e.oldValue&&!current()&&!waiting()&&FarmFamilyKeys.authorized())forget();
  });
  window.addEventListener('online',resume);
  window.addEventListener('pageshow',resume);
  document.addEventListener('visibilitychange',resume);
  return {identity,signIn,waiting,resume,reconnect,current,actor,castId:role=>cards[role]?.castId||(role===current()?.role?current()?.card?.castId:undefined),portraits,pause,logout,forget};
})();
