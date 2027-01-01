/* A local story choice cannot assign a device to a family or open a profile. */
'use strict';
window.FarmFamilyKeys=(()=>{
  const {text,fine,portrait}=FarmPage;
  const {api,check,device,sheet,act,signIn,menu,profileFace,back}=FarmTrust;
  const names={jason:'Jason',mei:'Mei',ramya:'Ramya'};
  // A saved story choice, a device key alone or a pending invitation
  // cannot admit a new player. Only cache an account after trust-me succeeds.
  const trustSlot='ancestral.trusted-player.v1',deviceSlot='ancestral.family-device.v1';
  const validKey=key=>/^[0-9a-f]{64}$/.test(key);
  let admitted=false,initialized=false,restoreTimer;
  const authorized=()=>admitted;
  const restoring=()=>restoreTimer!==undefined;
  function unlock(){
    admitted=true;
    FarmFamilyIdeas.queue();
    localStorage.removeItem(blocked);
    document.body.removeAttribute('data-invite-only');
    if(!initialized){initialized=true;FamilyAgent.setup();}
  }
  // Older installations use a separate credential for the organizer,
  // mailbox and profile. Preserve it only after the service confirms it.
  const vault=window.PorchNative;
  // Only the original organizer phone sets up unattended SMS on first use.
  // The server verifies the organizer independently on every pickup.
  const carrier=()=>!!(vault?.signInTexts&&vault?.signInTextsEnabled&&vault?.signInTextsAsked);
  function offerTexts(info,key){
    if(!info.owner||!carrier()||FarmJoin.current()||vault.signInTextsAsked()||vault.signInTextsEnabled())return;
    vault.signInTexts(key,true);
  }
  function textSwitch(){
    if(!carrier())return false;
    const enabled=vault.signInTextsEnabled();
    return [enabled?'Stop sending sign-in texts':'Send sign-in texts from this phone',()=>{
      const key=FarmJoin.current()?.key||device();
      if(!vault.signInTexts(key,!enabled))toast('Couldn’t change SMS settings. Try again.');
    },'keys-texts',enabled?'Automatic texts are on':'Use this SIM for invited players'];
  }
  window.signInTextsChanged=enabled=>{
    const button=modal.querySelector('[data-choice="keys-texts"]');
    if(button&&carrier()){
      const box=document.createElement('div');
      FarmPage.actions([textSwitch()],box);
      button.replaceWith(...box.children);
    }
    if(FarmFamilyKeys.authorized()&&seat()==='jason')toast(enabled?'This phone sends sign-in texts.':'Sign-in texts are off on this phone.');
  };
  function recoverLegacy(){
    const old=localStorage.getItem(deviceSlot);
    if(validKey(old)||!vault?.playerRead)return;
    try{
      const raw=vault.playerRead('legacy');
      if(raw===null&&window.AncestralNative?.platform==='ios')return false;
      const record=JSON.parse(raw||'null');
      if(!validKey(record?.key))return;
      localStorage.setItem(deviceSlot,record.key);
      localStorage.setItem(trustSlot,record.key.slice(0,16)+'.'+record.as);
    }catch{} // A locked vault is never a reason to erase a saved identity.
  }
  function remember(info,key){
    if(info?.linked){
      localStorage.setItem(trustSlot,key.slice(0,16)+'.'+info.as);
      if(vault?.playerWrite&&vault.playerWrite('legacy',JSON.stringify({key,as:info.as})))offerTexts(info,key);
      return;
    }
    if(vault?.playerWrite)vault.playerWrite('legacy','');
    localStorage.removeItem(trustSlot);
    // Losing a verified account does not disconnect an independent play
    // invitation. A device with no remaining access returns to sign-in.
    if(!admitted||FarmTogether.playOnly()||FarmTogether.tabletActive()||paired())return;
    signedOut();
  }
  const blocked='ancestral.signed-out.v1';
  function signedOut(force=false){
    if(!force&&(savedPlayer(localStorage.getItem(deviceSlot))||paired())){
      if(admitted)Homestead.open();
      return;
    }
    if(force)localStorage.setItem(blocked,'1');
    window.AncestralMail?.whatConfigure?.('','');
    // Dismiss the previous player's activity before showing the sign-in screen.
    window.ABCHouse?.close();
    FarmGame.close();admitted=false;
    FarmFamilyIdeas.reset();
    document.body.setAttribute('data-invite-only','');
    signIn();
  }
  function savedPlayer(key){
    if(!validKey(key))return '';
    const [prefix,role]=(localStorage.getItem(trustSlot)||'').split('.');
    if(key.startsWith(prefix)&&prefix.length===16&&(Object.hasOwn(names,role)||/^[0-9a-f]{32}$/.test(role)))return role;
    // Older family devices already have a view bound to an approved seat.
    const view=localStorage.getItem('ancestral.family-view.v1')||'';
    return /^family\.[a-f0-9]{32}\.(jason|mei|ramya)\.(?:jason|legacy-mei|legacy-ramya|[a-f0-9]{32})\.[a-f0-9]{64}$/.exec(view)?.[1]||'';
  }
  // Local journals can use the same names as the three adult seats. Only
  // the signed-in player can make that journal eligible for Switch.
  const seat=()=>FarmJoin.current()?.role||savedPlayer(localStorage.getItem(deviceSlot));
  function switchAdmin(){
    if(!admitted||FarmTogether.tabletActive()||FarmLife.profile?.invited)return false;
    const player=seat();
    return player?Object.hasOwn(names,player):FarmAccess.status()==='developer'&&FarmAccess.allowed();
  }
  function paired(){
    if(FarmJoin.current())return true;
    try{
      const old=JSON.parse(localStorage.getItem('ancestral.porch.v1'));
      return old?.stage==='together'&&!old.expired&&!old.family&&validKey(old.key)&&/^[0-9a-f]{32}$/.test(old.id)&&
        old.as!==old.other&&[old.as,old.other].every(k=>k==='luna'||Object.hasOwn(names,k));
    }catch{return false;}
  }
  function enter(role,info){
    const profile=info&&!Object.hasOwn(names,role)&&Homestead.useAccount(info);
    if(Object.hasOwn(names,role)&&Homestead.newPlayer()&&!localStorage.getItem(Homestead.storyKey))
      localStorage.setItem(Homestead.storyKey,'file:'+role);
    unlock();
    Homestead.open();
    if(profile)FarmGame.goHome();
  }
  function start(){
    const signedOut=!!localStorage.getItem(blocked);
    if(!FarmJoin.ready(signedOut)||recoverLegacy()===false){
      if(!restoring()){
        sheet('Restoring sign-in',text('Unlock your device to open Ancestral.'),[
          ['Try again',resumeSignIn,'identity-retry']]);
        modal.querySelector('.close').hidden=true;
      }
      clearTimeout(restoreTimer);
      restoreTimer=setTimeout(resumeSignIn,2500);
      return false;
    }
    clearTimeout(restoreTimer);
    restoreTimer=undefined;
    if(FarmJoin.waiting()||signedOut){signIn();return false;}
    const session=FarmJoin.current();
    if(session&&!session.paused){
      if(session.card)FarmJoin.portraits({[session.role]:session.card});
      if(Homestead.owner()===session.role)localStorage.removeItem(Homestead.storyKey);
      else localStorage.setItem(Homestead.storyKey,'file:'+session.role);
    }
    const key=localStorage.getItem(deviceSlot),role=savedPlayer(key);
    if(role||paired()){
      enter(role);
      if(!location.hash&&(role&&!paired()||vault?.playerWrite&&validKey(key)))check().catch(()=>{});
      return true;
    }
    if(location.hash==='#mail')history.replaceState(null,'',location.pathname+location.search);
    if(invitation())return false;
    const root=signIn();
    // Older profile-only installs may have a registered device without a
    // saved family view. Check it without blocking an incoming invitation.
    if(validKey(key)&&!location.hash)check().then(info=>{
      if(!info.linked||admitted||!root.isConnected||root.querySelector('input')?.value||FarmJoin.waiting())return;
      enter(info.as,info);
    }).catch(()=>{});
    return false;
  }
  function resumeSignIn(){
    if(restoring()){
      if(!document.hidden&&start())FarmJoin.resume();
    }else if(FarmJoin.waiting())FarmJoin.resume();
  }
  document.addEventListener('visibilitychange',()=>{if(restoring())resumeSignIn();});
  function play(page,take=false){
    act(page,async()=>{
      const info=await api('family-me');
      if(!page.isConnected||!Object.hasOwn(names,info.as))return;
      try{await FarmTogether.familyEnter({...info,key:device()},take);}
      catch(e){
        if(e.code!==409)throw e;
        const retry=sheet('Already playing',text(names[info.as]+' is active elsewhere. Move control here and pause the other device?'),[
          ['Play here',()=>play(retry,true),'keys-take'],back]);
      }
    });
  }
  // The first organizer installation predates link sign-in. Let its owner
  // try a real new-device login without discarding the original credential.
  const testSlot='ancestral.test-login.v1';
  function testLogin(){
    if(!admitted||FarmJoin.current()||seat()!=='jason')return;
    if(FarmTogether.familyActive())FarmTogether.familyLeave();
    // Preserve the return path even when the app is killed in Messages or
    // after a successful test login. No session key is copied here.
    localStorage.setItem(testSlot,localStorage.getItem(Homestead.storyKey)||'');
    signedOut(true);
  }
  function testBack(){
    const canReturn=()=>{
      const key=localStorage.getItem(deviceSlot);
      return localStorage.getItem(testSlot)!==null&&validKey(key)&&!FarmJoin.current()&&
        !FarmJoin.waiting()&&localStorage.getItem(trustSlot)===key.slice(0,16)+'.jason';
    };
    return canReturn()&&['Back to my account',()=>{
      if(!canReturn())return;
      const story=localStorage.getItem(testSlot);
      if(story)localStorage.setItem(Homestead.storyKey,story);
      else localStorage.removeItem(Homestead.storyKey);
      localStorage.removeItem(testSlot);
      unlock();closeModal();Homestead.open();
    },'identity-test-back'];
  }
  function logout(){
    const root=sheet('Sign out?',text('Use your assigned email or phone to sign in again. Your offline stories stay here.'),[
      ['Sign out',()=>act(root,async()=>{
        await api('family-logout');
        FarmIcons.forgetPortrait();
        await FarmMail.signOut();
        FarmTogether.forgetFamily();
        if(FarmLife.profile?.invited)Homestead.resumeStory();
        localStorage.removeItem('ancestral.flowers.local.v1');
        localStorage.removeItem(deviceSlot);
        remember(null);
        FarmAccess.refresh();
        if(admitted)open();
      }),'keys-leave'],back]);
  }
  function playAccount(root){
    if(FarmTogether.active())return FarmTogether.menu();
    act(root,async()=>{
      const current=await check();
      if(!root.isConnected||FarmLife.visiting||FarmTogether.active())return;
      if(!Homestead.useAccount(current))throw Error('Check your invitation again to play this profile.');
      Homestead.open();FarmGame.goHome();
    });
  }
  const previous=['Return to previous story',()=>Homestead.resumeStory(),'keys-story'];
  function shortcuts(root,again){
    const box=document.createElement('div');
    box.className='tablet-keys';
    FarmPage.actions([
      ['Invite',()=>FarmInvites.picker('',again),'keys-invite-person'],
      ['Manage access',()=>FarmInvites.requests(again),'keys-requests']
    ],box);
    root.querySelector('.life-actions').before(box);
  }
  function tabletSettings(root){
    act(root,async()=>{
      const {tablet}=await api('family-tablet');
      if(!root.isConnected)return;
      if(!tablet)return sheet('Luna’s tablet',text('Search for Luna in Invite. Sign in on the tablet with her assigned email or phone. Ancestral will remember her each time she plays.'),[back]);
      const check=sheet('Luna’s tablet',text('Luna rejoins the family world automatically. Removing her tablet leaves her offline story and the family garden intact.'),[
        ['Disconnect from family',()=>act(check,async()=>{
          await api('family-unpair',{tablet});
          if(check.isConnected){FarmTogether.flush();open();}
        }),'keys-unpair-luna'],back]);
    });
  }
  function flowers(root,role){
    const key=localStorage.getItem(deviceSlot);
    const flower=document.createElement('button');
    flower.type='button';flower.dataset.choice='keys-vows';flower.textContent='Pressed flowers';
    flower.onclick=()=>{
      if(key!==localStorage.getItem(deviceSlot)||role&&(FarmLife.role!==role||!FarmTogether.playOnly()))return open();
      FarmVows.open(role);
    };
    root.append(flower);
  }
  function playSettings(session,again){
    const name=session.card?.name||FarmLife.names[session.role]||'your character';
    const root=sheet('My account',text('Signed in as '+name),[
      FarmTogether.familyActive()?['Play together',()=>FarmTogether.menu(),'keys-play']:
        ['Reconnect',()=>{closeModal();FarmJoin.reconnect();},'keys-play'],
      ['Manage access',()=>FarmInvites.requests(again),'keys-requests'],
      session.role==='jason'&&textSwitch(),
      session.role==='jason'&&['Devices',()=>FarmInvites.devices(again),'keys-devices'],
      ['Sign out this device',()=>FarmJoin.logout(),'keys-logout']
    ]);
    // A previously verified adult profile can still coexist with a play session.
    if(!Object.hasOwn(names,session.role)||!validKey(localStorage.getItem(deviceSlot)))return;
    check().then(info=>{
      if(root.isConnected&&info?.linked&&info.as===session.role&&FarmLife.role===session.role)flowers(root,session.role);
    }).catch(()=>{});
  }
  function connected(info,again){
    const role=Object.hasOwn(names,info.as)?names[info.as]:'';
    const face=info.profile?profileFace(info.profile):role?'<div class="porch-pair">'+portrait(info.as)+'</div>':'';
    const active=FarmTogether.familyActive();
    const root=sheet('My account',face+text('Linked to '+(info.profile?.name||role))+
      fine(role?'Family role · '+role+'. Your position and garden are shared during family play.':'Your profile is independent of your story character.'),[
      role?[active?'Return to family':'Play as '+role,()=>active?FarmTogether.menu():play(root),'keys-play']:
        FarmLife.profile?.invited?previous:['Play as '+info.profile.name,()=>playAccount(root),'keys-profile-play','Separate journal on this device'],
      ['Profile & invitations',()=>menu(info),'keys-manage',info.owner?'Invite others · Web of trust':'Edit your profile · Manage invitations'],
      info.owner&&textSwitch(),
      info.owner?['Test sign-in',testLogin,'keys-test']:['Sign out this device',logout,'keys-logout']
    ]);
    if(info.owner){
      const controls=document.createElement('div');
      FarmPage.actions([['Devices',()=>FarmInvites.devices(again),'keys-devices'],
        ['Luna’s tablet',()=>tabletSettings(root),'keys-tablet']],controls);
      root.append(controls);
    }
    flowers(root);
    shortcuts(root,again);
  }
  function open(pick,returnTo=null){
    const again=()=>open(null,returnTo);
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    if(FarmLife.visiting)return;
    if(FarmJoin.current()){
      playSettings(FarmJoin.current(),again);
      if(returnTo)FarmInvites.track(modal.querySelector('.little-life'),returnTo);
      return;
    }
    if(FarmTogether.tabletActive())return FarmTogether.menu();
    const ready=check().catch(()=>null);
    if(admitted&&['mei','ramya','luna','jason'].includes(pick))return FarmInvites.select(pick,null);
    const start=sheet('My account',fine('Use the email or phone number on your character.'),[
      FarmLife.profile?.invited&&previous,
      ['Sign in',signIn,'keys-invite'],['Check account',again,'keys-retry']]);
    if(admitted)shortcuts(start,again);
    if(returnTo)FarmInvites.track(start,returnTo);
    act(start,async()=>{
      const info=await ready;
      if(!info)throw Error('Couldn’t check your account. Check your connection and try again.');
      FarmAccess.refresh();
      if(!admitted&&!info.linked)throw Error('Use your assigned email or phone to sign in.');
      if(info.linked&&start.isConnected){
        if(!admitted)enter(info.as,info);
        connected(info,again);
        if(returnTo)FarmInvites.track(modal.querySelector('.little-life'),returnTo);
      }
    });
  }
  function invitation(){
    if(window.FarmNameless?.active)return;
    const hash=location.hash;
    if(hash.startsWith('#come=')){
      history.replaceState(null,'',location.pathname+location.search);
      FarmCome.join(hash.slice(6));
      return true;
    }
    if(!/^#(play=|code=|story=|porch=|join=|approve=|family=|sign-in$|family-keys$)/.test(hash))return;
    history.replaceState(null,'',location.pathname+location.search);
    if(hash==='#family-keys'&&(admitted||validKey(localStorage.getItem(deviceSlot))&&!localStorage.getItem(blocked)))open();
    else if(!admitted)signIn();
    return true;
  }
  window.addEventListener('load',invitation,{once:true});
  window.addEventListener('hashchange',invitation);
  return {start,authorized,restoring,resumeSignIn,seat,switchAdmin,unlock,testBack,remember,signedOut,open,invitePerson:FarmInvites.contact};
})();
