/* The address identifies the character. Only the installation that requested
   verification can finish signing in. Keep its credentials out of game saves. */
'use strict';
window.FarmJoin=(()=>{
  const slot='ancestral.joined-world.v1',pending='ancestral.sign-in.v1';
  const {sheet,act}=FarmTrust,{text,fine}=FarmPage;
  const read=k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}};
  const valid=c=>/^[a-f0-9]{64}$/.test(c?.key);
  const current=()=>{
    const c=read(slot);
    return valid(c)&&c.group==='home'&&/^(jason|ramya|mei|luna|p[a-f0-9]{12})$/.test(c.role)?c:null;
  };
  const save=c=>localStorage.setItem(slot,JSON.stringify(c));
  const waiting=()=>valid(read(pending));
  const senderKey=()=>current()?.key||FarmTrust.device();
  const shown=root=>root?.isConnected&&modal.open;
  let cards={},opening=false,retry,poll,panel;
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
    if(c)save({...c,paused:true});
  }
  function forget(){
    clearTimeout(retry);clearTimeout(poll);
    localStorage.removeItem(pending);localStorage.removeItem(slot);
    for(const k of Object.keys(cards))if(/^p[a-f0-9]{12}$/.test(k))delete FarmLife.names[k];
    cards={};
    FarmTogether.forgetFamily();
    FarmFamilyKeys.signedOut();
  }
  function logout(){
    const root=sheet('Sign out?',text('You can sign in again with the email or phone number on your character.'),[
      ['Sign out',()=>act(root,async()=>{
        try{await identity('identity-logout');}catch(e){if(![403,410].includes(e.code))throw e;}
        forget();
      }),'identity-logout'],['Stay signed in',()=>FarmFamilyKeys.open(),'identity-back']]);
  }
  async function enter(c,fresh=false){
    if(opening)throw Error('Already connecting. Try again in a moment.');
    opening=true;
    try{
      const info=await request('family-me',c.key,{group:c.group});
      if(fresh?read(pending)?.key!==c.key:current()?.key!==c.key||current()?.paused||document.hidden)return;
      if(!info.as||info.as!==c.role)throw Error('Your character changed. Sign in again.');
      if(FarmTogether.familyActive())FarmTogether.familyLeave();
      portraits(info.profiles);
      save({key:c.key,group:c.group,role:info.as,card:info.profiles?.[info.as],identity:c.identity});
      localStorage.setItem('ancestral.chosen.v1','1');
      await FarmTogether.familyEnter({...info,joined:true,key:c.key,group:c.group,restoring:!fresh},fresh||info.playOnly===true);
      localStorage.removeItem(pending);
    }finally{opening=false;}
  }
  function resume(){
    clearTimeout(retry);
    if(waiting()){
      if(shown(panel)&&!document.hidden)check(panel);
      return;
    }
    const c=current();
    if(!c||c.paused||opening||document.hidden||FarmTogether.familyActive()||FarmLife.visiting)return;
    if(c.card)portraits({[c.role]:c.card});
    if(!modal.open&&!FarmTogether.active()&&FarmLife.role!==c.role){
      localStorage.setItem(Homestead.storyKey,'file:'+c.role);
      Homestead.open();
    }
    enter(c).catch(e=>{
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
    resume();
  }
  function signIn(){
    if(window.FarmNameless?.active||FarmLife.visiting)return;
    if(FarmTogether.active())return FarmFamilyKeys.open();
    if(waiting())return wait();
    const first=!FarmFamilyKeys.authorized();
    const root=sheet('Sign in to Ancestral',text('Use the email or phone number your inviter added to your character.')+
      '<input class="porch-box invite-entry" aria-label="Email or phone" placeholder="Email or phone" name="contact" autocomplete="username" autocapitalize="off" enterkeyhint="go" spellcheck="false" maxlength="254">'+
      fine('For a phone number, include the country code.'),[
        ['Continue',submit,'keys-read'],
        !first&&['Back',()=>FarmInvites.picker(),'keys-back']]);
    if(first)modal.querySelector('.close').hidden=true;
    const field=root.querySelector('input');
    function submit(){
      return act(root,async()=>{
        const contact=FarmTrust.contact(field.value);
        if(!contact)throw Error('Enter an email address or a phone number with country code.');
        field.blur();
        const key=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
        const c={key,email:contact.includes('@'),until:Date.now()+15*60*1000};
        localStorage.setItem(pending,JSON.stringify(c));
        try{
          const result=await request('identity-request',key,{contact});
          if(read(pending)?.key!==key)return;
          localStorage.setItem(pending,JSON.stringify({...c,relay:!!result.relay}));
          if(shown(root))wait();
        }catch(e){
          if(read(pending)?.key!==key)return;
          // A lost response can still have sent the verification email.
          if(!e.code&&shown(root))return wait();
          localStorage.removeItem(pending);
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
      await request('identity-logout',c.key);
      if(read(pending)?.key!==c.key)return;
      localStorage.removeItem(pending);
      signIn();
    });
  }
  function wait(){
    const c=read(pending);
    if(!valid(c))return signIn();
    const root=panel=sheet(c.email?'Check your email':'Check your messages',
      text(c.relay?'Ask your inviter to open Invite → Sign-in requests and send your verification link.':
        'If this address is assigned to a character, a verification link will arrive shortly.')+
      fine('Confirm the link within 15 minutes. Return here to play. This device will remember you.'),[
        ['Check again',()=>check(root),'identity-check'],
        ['Use a different email or phone',()=>cancel(root,c),'identity-change']]);
    modal.querySelector('.close').hidden=true;
    check(root);
    return root;
  }
  async function check(root){
    if(!shown(root)||document.hidden||root.hasAttribute('aria-busy')||root.dataset.checking||opening)return;
    const c=read(pending);
    if(!valid(c))return;
    clearTimeout(poll);
    const active=()=>shown(root)&&read(pending)?.key===c.key&&!root.hasAttribute('aria-busy');
    const status=root.querySelector('.porch-hint');
    // Cancellation stays responsive even while a background poll is in flight.
    root.dataset.checking='true';
    try{
      const result=await request('identity-check',c.key);
      if(!active())return;
      if(result.done){
        if(result.group!=='home'||!/^(jason|mei|ramya|luna|p[a-f0-9]{12})$/.test(result.role))throw Error('Check your invitation.');
        await act(root,()=>enter({key:c.key,group:result.group,role:result.role,identity:true},true));
      }else status.textContent='';
    }catch(e){
      if(active())status.textContent=e.message||'Please try again.';
    }finally{delete root.dataset.checking;}
    if(!active())return;
    // Check once upon returning even after the deadline. A confirmation
    // made in time still works if the game was closed until the next day.
    const left=c.until-Date.now();
    if(left>0)poll=setTimeout(()=>check(root),Math.min(left,3500));
    else{
      const expired=panel=sheet('Sign-in expired',text('Request a new verification link to sign in.'),[
        ['Try again',()=>cancel(expired,c),'identity-change']]);
      modal.querySelector('.close').hidden=true;
    }
  }
  window.addEventListener('online',resume);
  window.addEventListener('pageshow',resume);
  document.addEventListener('visibilitychange',resume);
  return {identity,signIn,waiting,resume,reconnect,current,actor,portraits,pause,logout,forget};
})();
