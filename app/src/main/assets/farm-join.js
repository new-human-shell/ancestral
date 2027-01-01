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
          let old;
          try{old=JSON.parse(localStorage.getItem(k));}catch{}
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
  const freshKey=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
  const senderKey=()=>current()?.key||FarmTrust.device();
  const shown=root=>root?.isConnected&&modal.open;
  let cards={},opening=false,retry,poll,panel;
  const platform=()=>window.AncestralNative?.platform==='ios'?'ios':vault?'android':'browser';
  function ready(signedOut){
    if(!vault||platform()!=='ios')return true;
    const session=current(),request=read(pending);
    // Empty slots are cached. An interrupted Keychain read is not.
    if(!cache.has(slot)||!cache.has(pending))return false;
    // A relaunch can interrupt entry between saving the approved session
    // and clearing its request. Never replay it or take over another device.
    if(!signedOut&&session?.identity&&session.key===request?.key&&!request.handoff)write(pending,null);
    return true;
  }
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
  function handoff(row,revision,back){
    const c=current();
    if(c?.role!=='jason'||!row.canHandoff)return;
    const root=FarmInvites.track(sheet('Play as '+row.name+' here?',
      text('This device will remember '+row.name+'. To play as Jason here again, you’ll need to sign in again.')+
      fine('Your other devices stay signed in.'),[
        ['Play as '+row.name,()=>act(root,async()=>{
          if(current()?.key!==c.key)throw Error('Reopen Invite.');
          const changed=await identity('identity-handoff',{role:row.role,ifContactRevision:revision});
          if(changed.role!==row.role)throw Error('Reopen Invite.');
          FarmTogether.forgetFamily();
          save({key:c.key,role:row.role,group:'home',identity:true});
          localStorage.setItem(Homestead.storyKey,'file:'+row.role);
          write(pending,{key:c.key,handoff:true,until:Date.now()+900000});
          FarmFamilyKeys.signedOut(true);
        }),'identity-handoff-confirm'],['Cancel',()=>FarmNavigation.pop()||back(),'identity-back']]),back);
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
    if(!FarmFamilyKeys.authorized())return;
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
    return {...c,code,assist,forwarded:!!result.forwarded,sent:!result.sending&&!assist};
  }
  // This link is just a request number. A signed-in device still has to
  // compare it and approve. Never put the device key or a proof in a draft.
  function review(code){
    if(!codeValid(code)||read(pending)?.code!==code)return;
    if(window.PorchNative?.reviewSignIn)return PorchNative.reviewSignIn(code);
    window.open(reviewLink(code),'_blank','noopener,noreferrer');
  }
  const deviceName=platform=>({ios:'iPhone or iPad',android:'Android',browser:'Browser'})[platform]||'New device';
  const formatted=code=>code.slice(0,4)+' '+code.slice(4);
  function help(back=()=>FarmInvites.picker()){
    if(!FarmFamilyKeys.authorized()||FarmLife.visiting||window.FarmNameless?.active)return;
    const root=FarmInvites.track(sheet('Help sign in',
      '<div class="request-heading"><span role="status">Checking for requests…</span></div>'+
      '<div class="request-list"></div>'+
      '<label class="request-label" for="request-number">Or enter the number on their screen</label>'+
      '<input class="porch-box sign-in-number" id="request-number" aria-label="Request number" inputmode="numeric" autocomplete="off" maxlength="11" placeholder="0000 0000" enterkeyhint="go">',
      [['Review request',submit,'identity-review']]),back);
    const input=root.querySelector('input'),list=root.querySelector('.request-list');
    const heading=root.querySelector('.request-heading'),status=heading.querySelector('span');
    const key=senderKey(),active=()=>shown(root)&&senderKey()===key;
    let timer,loading=false,previous;
    FarmPage.actions([['Refresh',refresh,'identity-refresh']],heading);
    // The helper can open Invite first. Keep the list live while it is on
    // screen, and keep manual entry available with older services.
    async function refresh(){
      clearTimeout(timer);
      if(!active()||loading)return;
      loading=true;
      try{
        if(document.hidden)return;
        const {pending}=await FarmInvites.listAccess(true);
        if(!active())return;
        const rows=(pending||[]).filter(q=>codeValid(q.code));
        status.textContent=!pending?'Use the number on the new device.':rows.length?
          'Choose the matching request':'No requests yet. Ask them to enter their email or phone in Ancestral.';
        const signature=JSON.stringify(rows);
        if(previous===signature)return;
        previous=signature;
        list.replaceChildren();
        FarmPage.actions(rows.map(q=>[q.name,()=>reviewRequest(q.code),'identity-pending',
          deviceName(q.platform)+' · '+(q.linkChannel==='sms'?'Text a link':
            q.linkChannel==='email'?'Email a link':formatted(q.code))]),list);
      }catch{
        if(active())status.textContent='Couldn’t load requests. Check your connection and tap Refresh.';
      }finally{
        loading=false;
        if(active())timer=setTimeout(refresh,5000);
      }
    }
    root.closest('form').addEventListener('farm-resume',refresh);
    refresh();
    input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();submit();}};
    function submit(){return reviewRequest(input.value.replace(/[\s-]/g,''));}
    function reviewRequest(code){
      if(!active())return;
      return act(root,async()=>{
        if(!codeValid(code))throw Error('Enter the eight digits on the new device.');
        input.blur();
        let info;
        try{info=await identity('identity-review',{code});}
        catch(e){
          if(e.code===410){
            refresh();
            throw Error('No matching request. Check the number or ask them to start again.');
          }
          throw e;
        }
        if(!active())return;
        const own=info.action==='approve',email=info.contact?.includes('@');
        if(!own&&(info.action!=='forward'||!FarmTrust.contact(info.contact)))throw Error('Request unavailable.');
        const choices=(info.pairChoices||[]).filter(q=>q.name&&/^[a-f0-9]{32}$/.test(q.id));
        const linkOnly=!own&&info.linkChannel===(email?'email':'sms');
        const page=FarmInvites.track(sheet(linkOnly?'Send a sign-in link':'Check the number',
          '<div class="sign-in-help">'+text(info.name+' · '+deviceName(info.platform))+(linkOnly?'':codeBox(code))+
          text(linkOnly?'Send the link only if they asked you to sign them in. They can tap it to finish.':
            choices.length>1?'If the numbers match, choose who will play on the new device.':
            own?'Approve only if you started this sign-in and both numbers match.':
            choices.length?'If the numbers match, approve this device. It will sign in right away.':
            'Send a one-time link to the saved address.')+'</div>'+
          '<div class="sign-in-options pair-actions"></div>'+
          (!own?'<div class="sign-in-options link-actions"></div>':'')),()=>help(back));
        if(!linkOnly)FarmPage.actions(own&&!choices.length?[['Approve sign-in',()=>decide(true),'identity-decide']]:
          choices.map(q=>['Approve '+q.name,()=>decide(true,q.id),'identity-decide']),
          page.querySelector('.pair-actions'));
        if(!own)FarmPage.actions([[(email?'Email':'Text')+' a link'+(linkOnly?'':' instead'),()=>decide(false),
          'identity-forward',info.contact]],page.querySelector('.link-actions'));
        function done(){
          if(!FarmNavigation.returnTo(root)||!FarmNavigation.pop())back();
        }
        function decide(approve,pairAs){
          if(key!==senderKey())return;
          return act(page,async()=>{
            const result=await identity(approve?'identity-approve':'identity-forward',{code,...(pairAs?{pairAs}:{})});
            if(!shown(page))return;
            if(approve){
              if(!result.confirmed)throw Error('Request unavailable.');
              FarmNavigation.replace();
              FarmInvites.track(sheet('Sign-in confirmed',text('The new device will sign in automatically.'),
                [['Done',done,'identity-done']]),back);
              return;
            }
            if(result.contact!==info.contact||!/^https:\/\/ld0\.org\/ancestral\/verify\/#[0-9a-f]{64}$/.test(result.link))
              throw Error('Request changed. Open Help sign in and try again.');
            // Keep the one-time link only on this sheet. Reopening Messages
            // must not silently invalidate a text that was already sent.
            const draft='Tap to sign in to Ancestral. Only open if you just asked to sign in. '+result.link;
            const app=email?'Mail':'Messages';
            function compose(){
              if(shown(receipt)&&key===senderKey())FarmTrust.compose(result.contact,draft);
            }
            FarmNavigation.replace();
            const receipt=FarmInvites.track(sheet('Send the link',
              text('Tap Send in '+app+' to send the link to '+info.contact+'.')+
              fine('They tap the link, then return to Ancestral.'),
              [['Reopen '+app,compose,'identity-reopen'],['Done',done,'identity-done']]),()=>help(back));
            compose();
          });
        }
      });
    }
  }
  const unavailable=email=>email?'Couldn’t send email. Try again or use a phone number.':'Couldn’t send a text. Try again or use an email address.';
  const manual=result=>result?.relay||result?.delivery==='sponsor';
  function signIn(){
    if(window.FarmNameless?.active||FarmLife.visiting)return;
    if(FarmFamilyKeys.restoring())return;
    if(FarmFamilyKeys.authorized()&&FarmTogether.active())return FarmFamilyKeys.open();
    if(waiting())return wait();
    const first=!FarmFamilyKeys.authorized();
    const root=sheet('Sign in to Ancestral',text('Enter your email or phone number.')+
      '<input class="porch-box invite-entry" aria-label="Email or phone" placeholder="Email or phone" name="contact" autocomplete="username" autocapitalize="off" autocorrect="off" enterkeyhint="go" spellcheck="false" maxlength="254">'+
      fine('This device will remember you.'),[
        ['Send me a link',()=>submit(false),'keys-read'],
        ['Show a code',()=>submit(true),'identity-pair','For approval on another device'],
        first&&['Join with Come',()=>FarmCome.join(),'come-enter'],
        first&&FarmFamilyKeys.testBack?.(),
        !first&&['Back',()=>FarmInvites.picker(),'keys-back']]);
    if(first)modal.querySelector('.close').hidden=true;
    const field=root.querySelector('input');
    function submit(pairOnly=false){
      return act(root,async()=>{
        const contact=FarmTrust.contact(field.value);
        if(!contact)throw Error('Enter an email or phone number. Outside the US, add the country code.');
        field.blur();
        const key=freshKey();
        await send(root,key,contact,false,pairOnly);
      });
    }
    field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit();}};
    return root;
  }
  // Keep the address only in the live form. A resend replaces the previous
  // link for this installation, without signing out a just-confirmed player.
  async function send(root,key,contact,again=false,pairOnly=false){
    const c={key,email:contact.includes('@'),pairOnly,preferLink:!pairOnly,until:Date.now()+15*60*1000};
    if(!again)write(pending,c);
    root.querySelector('.porch-hint').textContent='Checking your invitation…';
    try{
      const result=await request(pairOnly?'identity-pair':'identity-request',key,
        {contact,version,platform:platform(),preferLink:c.preferLink});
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
      const message=e.code===404?'That '+(c.email?'email':'number')+' hasn’t been invited yet. Check it and try again.':
        pairOnly?'Couldn’t start pairing. '+e.message:e.code===503?unavailable(c.email):e.message;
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
  // Share only the public request locator. A trusted player must still decide.
  function draftRequest(c,contact,channel){
    if(read(pending)?.code!==c.code||!codeValid(c.code))return;
    FarmTrust.compose(contact||'','Please open Ancestral → Invite → Help sign in and review my request. Only approve if you recognize it. '+reviewLink(c.code),channel);
  }
  function assist(c,contact){
    const link=reviewLink(c.code);
    const validRequest=()=>read(pending)?.code===c.code&&shown(root);
    const invite='Please open Ancestral → Invite → Help sign in and tap my request ('+formatted(c.code)+'). If Help sign in is missing, update Ancestral. '+link;
    const share=!!(window.PorchNative?.share||navigator.share);
    async function shareRequest(){
      if(!validRequest())return;
      try{
        if(window.PorchNative?.share)return PorchNative.share(invite);
        if(navigator.share)return await navigator.share({text:invite});
      }catch(e){if(e.name==='AbortError')return;}
      if(!validRequest())return;
      const field=root.querySelector('.request-copy');
      field.hidden=false;
      field.value=invite;
      if(await FarmTrust.copy(field,'Copied. Send this to the person who invited you.'))field.hidden=true;
    }
    function sendRequest(){
      if(validRequest())FarmTrust.compose(contact,'Ancestral sign-in request. Open on a device where you already play. Only approve if you started it. '+link);
    }
    const root=panel=sheet('Pair this device',
      '<div class="sign-in-help">'+
      text('Ask the player who invited you to open Invite → Help sign in and tap your name.')+
      codeBox(c.code)+fine('Show them this number. When they tap Approve, you’re in.')+'</div>'+
      '<div class="sign-in-options request-share"></div>'+
      '<textarea class="porch-box request-copy" readonly hidden aria-label="Sign-in request"></textarea>'+
      '<details class="more-invite"><summary>Already signed in somewhere else?</summary>'+
        fine('On your other device, open Invite → Help sign in and approve the matching request.')+
        '<div class="sign-in-options request-own"></div></details>'+
      fine('Valid for 15 minutes. Update the other device if Help sign in is missing.'),[
        c.pairOnly&&contact&&!c.forwarded&&['Send me a link instead',()=>act(root,()=>send(root,c.key,contact,true)),'identity-link'],
        c.sent&&['Back to link',()=>wait(contact),'identity-to-link'],
        ['Cancel sign-in',()=>cancel(root,c),'identity-change']]);
    FarmPage.actions([[share?'Share request':'Copy request',shareRequest,'identity-share'],
      ['Open Mail',()=>draftRequest(c,c.email?contact:'','email'),'identity-mail'],
      !c.email&&contact&&['Open Messages',()=>draftRequest(c,contact,'sms'),'identity-sms']],root.querySelector('.request-share'));
    FarmPage.actions([
      !window.AncestralNative?.linux&&['Use signed-in browser',()=>review(c.code),'identity-browser'],
      contact&&[c.email?'Email request to myself':'Text request to myself',sendRequest,'identity-compose']
    ],root.querySelector('.request-own'));
    root.signInContact=contact;
    modal.querySelector('.close').hidden=true;
    check(root);
    return root;
  }
  // The inviter can use their system composer if the provider is offline.
  // This request is already on their list. No code needs to change hands.
  function manualLink(c,contact){
    const root=panel=sheet(c.forwarded?(c.email?'Check your email':'Check your messages'):(c.email?'Email unavailable':'Text unavailable'),
      '<div class="sign-in-help">'+(c.forwarded?
        text('Tap the link when it arrives, then return here.'):
        text('Your request is waiting in Invite → Help sign in on a signed-in device.')+
        fine('You can also share your request below.'))+'</div>'+
      '<div class="sign-in-options request-share"></div>'+fine('Valid for 15 minutes.'),[
        contact&&['Show a code instead',()=>act(root,()=>send(root,c.key,contact,true,true)),'identity-alternative'],
        ['Cancel sign-in',()=>cancel(root,c),'identity-change']]);
    if(!c.forwarded)FarmPage.actions([
      !c.email&&contact&&['Open Messages',()=>draftRequest(c,contact,'sms'),'identity-sms'],
      [c.email?'Open Mail':'Email instead',()=>draftRequest(c,c.email?contact:'','email'),'identity-mail'],
      !window.AncestralNative?.linux&&['Use signed-in browser',()=>review(c.code),'identity-browser']
    ],root.querySelector('.request-share'));
    root.signInContact=contact;
    modal.querySelector('.close').hidden=true;
    check(root);
    return root;
  }
  async function meet(root,ticket){
    if(waiting()||current()||FarmFamilyKeys.authorized())throw Error('Finish the current sign-in first.');
    const c={key:freshKey(),come:true,until:Date.now()+900000};
    write(pending,c);
    try{
      const result=await request('identity-come-join',c.key,{ticket,platform:platform()});
      if(read(pending)?.key!==c.key)return;
      if(!result.waiting||!result.match)throw Object.assign(Error('Check the invitation and try again.'),{code:410});
      write(pending,{...c,match:result.match,until:result.until});
    }catch(e){
      if(read(pending)?.key!==c.key)return;
      if(e.code){write(pending,null);throw e;}
      // A dropped response can leave a valid request on the host.
    }
    if(shown(root))wait();
  }
  function meeting(c){
    const root=panel=sheet('Waiting for your host',
      '<div class="come-match">'+(c.match?'<strong>'+esc(c.match)+'</strong>'+
        text('Show or tell them these two words. You’ll join as soon as they approve.'):text('Checking the invitation…'))+'</div>',[
      ['Cancel',()=>cancel(root,c),'identity-change']]);
    modal.querySelector('.close').hidden=true;
    check(root);
    return root;
  }
  function wait(contact,again=false){
    const c=read(pending);
    if(!valid(c))return signIn();
    if(c.come)return meeting(c);
    if(c.handoff){
      const root=panel=sheet('Switching players',text('Opening your character…'));
      modal.querySelector('.close').hidden=true;
      check(root);
      return root;
    }
    // Requests from previous installs had no link preference. Keep their number visible.
    if(c.assist&&codeValid(c.code))return c.preferLink||c.forwarded?manualLink(c,contact):assist(c,contact);
    const root=panel=sheet('Checking your link',
      '<p class="sign-in-delivery" aria-live="polite"></p>'+
      fine('The link lasts 15 minutes.'),[
        codeValid(c.code)&&['Get help signing in',()=>assist(c,contact),'identity-alternative'],
        contact?['Send again',()=>act(root,()=>send(root,c.key,contact,true)),'identity-check']:
          ['Check again',()=>check(root),'identity-check'],
        ['Cancel sign-in',()=>cancel(root,c),'identity-change']]);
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
    let expired=false,unconfirmed=false;
    // Cancellation stays responsive even while a background poll is in flight.
    root.dataset.checking='true';
    try{
      const result=await request('identity-check',c.key,{version});
      if(!active())return;
      unconfirmed=result.waiting&&!result.done;
      if(result.done){
        if(result.group!=='home'||!/^(jason|mei|ramya|luna|p[a-f0-9]{12})$/.test(result.role))throw Error('Check your invitation.');
        await act(root,()=>enter({key:c.key,group:result.group,role:result.role,identity:true},true));
      }else if(c.come){
        if(!result.waiting||!result.match)throw Object.assign(Error('Invitation ended.'),{code:410});
        if(result.match!==c.match){
          write(pending,{...c,match:result.match,until:result.until});
          return wait();
        }
        status.textContent='';
      }else{
        if(manual(result)||c.relay||!result.waiting)return failed(c,unavailable(c.email));
        const next=progress(c,result);
        if(c.sent!==next.sent||c.code!==next.code||!!c.assist!==next.assist||!!c.forwarded!==next.forwarded){
          write(pending,next);
          return wait(root.signInContact);
        }
        status.textContent='';
      }
    }catch(e){
      if(!active())return;
      if(c.come&&e.code===410){
        write(pending,null);panel=null;
        return FarmCome.join('', 'This invitation ended. Ask for a new one.');
      }
      if(c.relay||!c.come&&!c.handoff&&!c.code&&!c.sent&&e.code===410)return failed(c,c.pairOnly?'Couldn’t start pairing. Try again.':unavailable(c.email),root.signInContact);
      expired=e.code===410;
      status.textContent=e.message||'Please try again.';
    }finally{delete root.dataset.checking;}
    if(!active())return;
    // A deadline applies to unapproved requests only. An offline check or
    // interrupted family connection cannot invalidate an approved device.
    const left=c.until-Date.now();
    if(!expired&&(!unconfirmed||left>0))poll=setTimeout(()=>check(root),left>0?Math.min(left,2500):5000);
    else{
      panel=null;
      const expired=sheet('Sign-in expired',text('Start again for a new code or link.'),[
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
  return {identity,signIn,help,handoff,meet,ready,waiting,resume,reconnect,current,actor,castId:role=>cards[role]?.castId||(role===current()?.role?current()?.card?.castId:undefined),portraits,pause,logout,forget};
})();
