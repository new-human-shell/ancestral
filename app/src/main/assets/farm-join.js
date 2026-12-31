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
  const version=4;
  const codeValid=code=>typeof code==='string'&&/^[0-9]{8}$/.test(code);
  const reviewLink=code=>'https://ld0.org/ancestral/approve/#'+code;
  const codeBox=code=>'<strong class="sign-in-number">'+esc(code.slice(0,4)+' '+code.slice(4))+'</strong>';
  function progress(c,result){
    const code=codeValid(result.code)?result.code:undefined;
    const assist=!!code&&result.delivery==='device';
    return {...c,code,assist,sent:!result.sending&&!assist};
  }
  // This link is just a request number. A signed-in device still has to
  // compare it and approve. Never put the device key or a proof in a draft.
  function review(code){
    if(!codeValid(code)||read(pending)?.code!==code)return;
    if(window.PorchNative?.reviewSignIn)return PorchNative.reviewSignIn(code);
    window.open(reviewLink(code),'_blank','noopener,noreferrer');
  }
  function help(back=()=>FarmInvites.picker()){
    if(!FarmFamilyKeys.authorized()||FarmLife.visiting||window.FarmNameless?.active)return;
    const root=FarmInvites.track(sheet('Help sign in',
      text('Enter the number shown on the new device.')+
      '<input class="porch-box sign-in-number" aria-label="Request number" inputmode="numeric" autocomplete="off" maxlength="11" placeholder="0000 0000" enterkeyhint="go">',
      [['Review request',submit,'identity-review']]),back);
    const input=root.querySelector('input');
    input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();submit();}};
    function submit(){
      return act(root,async()=>{
        const code=input.value.replace(/[\s-]/g,'');
        if(!codeValid(code))throw Error('Enter the eight digits on the new device.');
        input.blur();
        const info=await identity('identity-review',{code});
        if(!shown(root))return;
        const own=info.action==='approve',email=info.contact?.includes('@');
        const device=({ios:'iPhone or iPad',android:'Android',browser:'browser'})[info.platform]||'new device';
        if(!own&&(info.action!=='forward'||!FarmTrust.contact(info.contact)))throw Error('Request unavailable.');
        const label=own?'Approve sign-in':email?'Open Mail':'Open Messages';
        const who=info.name+' · '+device;
        const page=FarmInvites.track(sheet('Check the number',text(who)+codeBox(code)+
          text(own?'Approve only if you started this sign-in and the numbers match.':
            'Compare the number with '+info.name+'. Send a sign-in link only to '+info.contact+'.'),
          [[label,()=>act(page,async()=>{
            const result=await identity(own?'identity-approve':'identity-forward',{code});
            if(!shown(page))return;
            if(own){
              if(!result.confirmed)throw Error('Request unavailable.');
              FarmNavigation.replace();
              FarmInvites.track(sheet('Sign-in confirmed',text('Return to Ancestral on the new device.'),
                [['Done',()=>{if(!FarmNavigation.returnTo(root)||!FarmNavigation.pop())back();},'identity-done']]),back);
              return;
            }
            if(result.contact!==info.contact||!/^https:\/\/ld0\.org\/ancestral\/verify\/#[0-9a-f]{64}$/.test(result.link))
              throw Error('Request changed. Check the number again.');
            FarmTrust.compose(result.contact,'Ancestral sign-in '+code+'. Only open if you requested this number. '+result.link);
          }),'identity-decide']]),()=>help(back));
      });
    }
  }
  const unavailable=email=>email?'Couldn’t send email. Try again or use a phone number.':'Couldn’t send a text. Try again or use an email address.';
  const manual=result=>result?.relay||result?.delivery==='sponsor';
  function signIn(){
    if(window.FarmNameless?.active||FarmLife.visiting)return;
    if(FarmFamilyKeys.authorized()&&FarmTogether.active())return FarmFamilyKeys.open();
    if(waiting())return wait();
    const first=!FarmFamilyKeys.authorized();
    const root=sheet('Sign in to Ancestral',text('Use the email or phone on your character.')+
      '<input class="porch-box invite-entry" aria-label="Email or phone" placeholder="Email or phone" name="contact" autocomplete="username" autocapitalize="off" autocorrect="off" enterkeyhint="go" spellcheck="false" maxlength="254">'+
      fine('US numbers work with or without +1.'),[
        ['Continue',submit,'keys-read'],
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
      write(pending,progress(c,result));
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
      const message=e.code===404?'That '+(c.email?'email':'number')+' hasn’t been invited yet. Ask a player to save it on your character.':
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
  function assist(c,contact){
    const link=reviewLink(c.code);
    const sendRequest=()=>{
      if(read(pending)?.code!==c.code)return;
      FarmTrust.compose(contact,'Ancestral sign-in request. Open on a device where you already play. Only approve if you started it. '+link);
    };
    const root=panel=sheet('Confirm this device',
      '<div class="sign-in-help">'+
      text(c.assist?(c.email?'Automatic email is unavailable.':'Automatic texting is unavailable.'):'Use a device where you already play.')+
      codeBox(c.code)+
      fine('Match this number in your signed-in browser or in Invite → Help sign in.')+'</div>'+
      '<div class="sign-in-options"></div>'+
      fine('First time? Give this number to the player who added you. They can send a link from Help sign in. The number lasts 15 minutes.'),[
        ['Change email or phone',()=>cancel(root,c),'identity-change']]);
    FarmPage.actions([
      !window.AncestralNative?.linux&&['Use signed-in browser',()=>review(c.code),'identity-browser'],
      contact&&[c.email?'Email request to myself':'Text request to myself',sendRequest,'identity-compose'],
      c.sent&&['Back to link',()=>wait(contact),'identity-to-link']
    ],root.querySelector('.sign-in-options'));
    modal.querySelector('.close').hidden=true;
    check(root);
    return root;
  }
  function wait(contact,again=false){
    const c=read(pending);
    if(!valid(c))return signIn();
    if(c.assist&&codeValid(c.code))return assist(c,contact);
    const root=panel=sheet('Checking your link',
      '<p class="sign-in-delivery" aria-live="polite"></p>'+
      fine('The link lasts 15 minutes.'),[
        codeValid(c.code)&&['Use a signed-in device',()=>assist(c,contact),'identity-alternative'],
        contact?['Send again',()=>act(root,()=>send(root,c.key,contact,true)),'identity-check']:
          ['Check again',()=>check(root),'identity-check'],
        ['Change email or phone',()=>cancel(root,c),'identity-change']]);
    modal.querySelector('.close').hidden=true;
    root.signInContact=contact;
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
        const next=progress(c,result);
        if(c.sent!==next.sent||c.code!==next.code||!!c.assist!==next.assist){
          write(pending,next);
          return wait(root.signInContact);
        }
        status.textContent='';
      }
    }catch(e){
      if(!active())return;
      if(c.relay||!c.code&&(e.code===503||!c.sent&&e.code===410))return failed(c,unavailable(c.email));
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
  return {identity,signIn,help,waiting,resume,reconnect,current,actor,castId:role=>cards[role]?.castId||(role===current()?.role?current()?.card?.castId:undefined),portraits,pause,logout,forget};
})();
