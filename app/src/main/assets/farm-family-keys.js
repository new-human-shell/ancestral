/* A local story choice cannot assign a device to a family or open a profile. */
'use strict';
window.FarmFamilyKeys=(()=>{
  const {text,fine,portrait}=FarmPage;
  const {api,check,device,sheet,act,paste,menu,profileFace,back}=FarmTrust;
  const names={jason:'Jason',mei:'Mei',ramya:'Ramya'};
  // A saved story choice, a device key alone or a pending invitation
  // cannot admit a new player. Only cache an account after trust-me succeeds.
  const trustSlot='ancestral.trusted-player.v1',deviceSlot='ancestral.family-device.v1';
  const validKey=key=>/^[0-9a-f]{64}$/.test(key);
  let admitted=false,initialized=false;
  const authorized=()=>admitted;
  function unlock(){
    admitted=true;
    document.body.removeAttribute('data-invite-only');
    if(!initialized){initialized=true;FamilyAgent.setup();}
  }
  function remember(info,key){
    if(info?.linked){
      localStorage.setItem(trustSlot,key.slice(0,16)+'.'+info.as);
      return;
    }
    localStorage.removeItem(trustSlot);
    // Losing a verified account does not disconnect an independent play
    // invitation. A device with no remaining access returns to code entry.
    if(!admitted||FarmTogether.playOnly()||FarmTogether.tabletActive()||paired()||originalHousehold())return;
    FarmGame.close();admitted=false;
    document.body.setAttribute('data-invite-only','');
    paste();
  }
  function savedPlayer(key){
    if(!validKey(key))return '';
    const [prefix,role]=(localStorage.getItem(trustSlot)||'').split('.');
    if(key.startsWith(prefix)&&prefix.length===16&&(Object.hasOwn(names,role)||/^[0-9a-f]{32}$/.test(role)))return role;
    // Older family devices already have a view bound to an approved seat.
    const view=localStorage.getItem('ancestral.family-view.v1')||'';
    return /^family\.[a-f0-9]{32}\.(jason|mei|ramya)\.(?:jason|legacy-mei|legacy-ramya|[a-f0-9]{32})\.[a-f0-9]{64}$/.exec(view)?.[1]||'';
  }
  function paired(){
    const current=FarmJoin.current();
    if(current?.group==='home'&&validKey(current.key)&&/^(?:jason|ramya|mei|luna|p[a-f0-9]{12})$/.test(current.role))return true;
    try{
      const old=JSON.parse(localStorage.getItem('ancestral.porch.v1'));
      return old?.stage==='together'&&!old.expired&&!old.family&&validKey(old.key)&&/^[0-9a-f]{32}$/.test(old.id)&&
        old.as!==old.other&&[old.as,old.other].every(k=>k==='luna'||Object.hasOwn(names,k));
    }catch{return false;}
  }
  function originalHousehold(){
    // Grandfather the pre-invitation organizer's existing local household.
    // This grants no online privileges. The service verifies the device.
    const cast=FarmDay.cast(state.members);
    return Homestead.owner()==='jason'&&!!(cast.mei&&cast.ramya&&cast.luna);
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
    const key=localStorage.getItem(deviceSlot),role=savedPlayer(key);
    if(role||paired()||originalHousehold()){
      enter(role);
      if(role&&!location.hash&&!paired())check().catch(()=>{});
      return true;
    }
    if(location.hash==='#mail')history.replaceState(null,'',location.pathname+location.search);
    if(invitation())return false;
    const root=paste();
    // Older profile-only installs may have a registered device without a
    // saved family view. Check it without blocking an incoming invitation.
    if(validKey(key)&&!location.hash)check().then(info=>{
      if(!info.linked||admitted||!root.isConnected||root.querySelector('textarea').value)return;
      enter(info.as,info);
    }).catch(()=>{});
    return false;
  }
  function setup(){
    const here=sheet('Organizer setup',text('Only the organizer can register this installation as the first device.'),[back]);
    act(here,async()=>{
      const {fingerprint}=await api('family-ready');
      if(!here.isConnected)return;
      const root=sheet('Organizer setup',text('Register this public fingerprint with the family service from your own installation.')+
        '<textarea class="porch-box" rows="4" aria-label="Public device fingerprint" readonly></textarea>'+
        fine('Clearing this installation changes its key. Never register a fingerprint someone sent you.'),[
        ['Select fingerprint',()=>root.querySelector('textarea').select(),'keys-copy'],
        ['Check my key',()=>open(),'keys-retry'],back]);
      root.querySelector('textarea').value=fingerprint;
    });
  }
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
  function logout(){
    const root=sheet('Remove key?',text('You’ll need a fresh invitation to link this device again. Your offline stories stay here.'),[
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
  function shortcuts(root,ready){
    const box=document.createElement('div');
    box.className='tablet-keys';
    FarmPage.actions([
      ['Invite someone',()=>FarmInvites.picker(null,ready),'keys-invite-person'],
      ['Enter code',paste,'keys-invite']
    ],box);
    root.querySelector('.life-actions').before(box);
  }
  function tabletSettings(root){
    act(root,async()=>{
      const {tablet}=await api('family-tablet');
      if(!root.isConnected)return;
      if(!tablet)return sheet('Luna’s tablet',text('Choose Luna in Phone → Invite. Open her link or enter her code on the tablet. Ancestral will remember her each time she plays.'),[back]);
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
  // A play code and a verified account can coexist on one installation.
  // Check the account separately and never lend it to another character.
  function playSettings(role){
    const root=sheet('Manage players',text('Playing as '+names[role]),[
      ['Play together',()=>FarmTogether.menu(),'keys-play'],
      ['Enter code or link',paste,'keys-invite']
    ]);
    act(root,async()=>{
      const info=validKey(localStorage.getItem(deviceSlot))&&await check();
      if(!modal.open||!root.isConnected||FarmLife.visiting||!FarmTogether.playOnly()||FarmLife.role!==role)return;
      if(info?.linked&&info.as===role)return flowers(root,role);
      root.insertAdjacentHTML('beforeend',fine('Pressed flowers requires a verified account for '+names[role]+' and is for adults only. A play code works for the game.'));
    });
  }
  function connected(info){
    const role=Object.hasOwn(names,info.as)?names[info.as]:'';
    const face=info.profile?profileFace(info.profile):role?'<div class="porch-pair">'+portrait(info.as)+'</div>':'';
    const active=FarmTogether.familyActive();
    const root=sheet('Manage players',face+text('Linked to '+(info.profile?.name||role))+
      fine(role?'Family role · '+role+'. Your position and garden are shared during family play.':'Your profile is independent of your story character.'),[
      role?[active?'Return to family':'Play as '+role,()=>active?FarmTogether.menu():play(root),'keys-play']:
        FarmLife.profile?.invited?previous:['Play as '+info.profile.name,()=>playAccount(root),'keys-profile-play','Separate journal on this device'],
      ['Profile & invitations',()=>menu(info),'keys-manage',info.owner?'Invite others · Web of trust':'Edit your profile · Check replies'],
      !info.owner&&['Sign out this device',logout,'keys-logout']
    ]);
    if(info.owner){
      const controls=document.createElement('div');
      FarmPage.actions([['Luna’s tablet',()=>tabletSettings(root),'keys-tablet']],controls);
      root.append(controls);
    }
    flowers(root);
    shortcuts(root,Promise.resolve(info));
  }
  function open(pick){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    if(FarmLife.visiting)return;
    if(FarmTogether.tabletActive())return FarmTogether.menu();
    if(FarmTogether.playOnly())return Object.hasOwn(names,FarmLife.role)?playSettings(FarmLife.role):FarmTogether.menu();
    const ready=check().catch(()=>null);
    if(admitted&&['mei','ramya','luna','jason'].includes(pick))return FarmInvites.select(pick,null,ready);
    const start=sheet('Manage players',fine('Play together with a code or link.'),[
      FarmLife.profile?.invited&&previous,
      ['Check my key',()=>open(),'keys-retry'],['Organizer setup',setup,'keys-setup']]);
    if(admitted)shortcuts(start,ready);
    act(start,async()=>{
      const info=await ready;
      if(!info)throw Error('Couldn’t check your key. Check your connection and try again.');
      FarmAccess.refresh();
      if(!admitted&&!info.linked)throw Error('This device isn’t linked yet. Enter an invitation code or check again after approval.');
      if(info.linked&&start.isConnected){
        if(!admitted)enter(info.as,info);
        connected(info);
      }
    });
  }
  function invitation(){
    if(window.FarmNameless?.active)return;
    const hash=location.hash;
    if(!/^#(play=|code=|story=|porch=|join=|approve=|family=|family-keys$)/.test(hash))return;
    history.replaceState(null,'',location.pathname+location.search);
    if(hash==='#family-keys')open();else FarmTrust.link(hash);
    return true;
  }
  window.addEventListener('load',invitation,{once:true});
  window.addEventListener('hashchange',invitation);
  return {start,authorized,unlock,remember,open,invitePerson:FarmInvites.contact};
})();
