/* A local story choice cannot assign a device to a family or open a profile. */
'use strict';
window.FarmFamilyKeys=(()=>{
  const {text,fine,portrait}=FarmPage;
  const {api,check,device,sheet,act,paste,menu,profileFace,back}=FarmTrust;
  const names={jason:'Jason',mei:'Mei',ramya:'Ramya'};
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
        localStorage.removeItem('ancestral.family-device.v1');
        FarmAccess.refresh();open();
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
      ['Use an invitation',paste,'keys-invite']
    ],box);
    root.querySelector('.life-actions').before(box);
  }
  function connected(info){
    const role=Object.hasOwn(names,info.as)?names[info.as]:'';
    const face=info.profile?profileFace(info.profile):role?'<div class="porch-pair">'+portrait(info.as)+'</div>':'';
    const active=FarmTogether.familyActive();
    const root=sheet('My keys',face+text('Linked to '+(info.profile?.name||role))+
      fine(role?'Family role · '+role+'. Your position and garden are shared during family play.':'Your profile is independent of your story character.'),[
      role?[active?'Return to family':'Play as '+role,()=>active?FarmTogether.menu():play(root),'keys-play']:
        FarmLife.profile?.invited?previous:['Play as '+info.profile.name,()=>playAccount(root),'keys-profile-play','Separate journal on this device'],
      ['Profile & invitations',()=>menu(info),'keys-manage',info.owner?'Invite others · Web of trust':'Edit your profile · Check replies'],
      !info.owner&&['Sign out this device',logout,'keys-logout']
    ]);
    // Keep the adult profile shortcuts visible, even on compact screens.
    const flower=document.createElement('button');
    flower.type='button';flower.dataset.choice='keys-vows';flower.textContent='✿';
    flower.setAttribute('aria-label','Pressed flowers');flower.onclick=()=>FarmVows.open();
    root.append(flower);
    shortcuts(root,Promise.resolve(info));
  }
  function open(pick){
    if(FarmLife.visiting)return;
    const ready=check().catch(()=>null);
    if(['mei','ramya','luna','jason'].includes(pick))return FarmInvites.select(pick,null,ready);
    const start=sheet('My keys',fine('Invite someone to play or use a message from a friend.'),[
      FarmLife.profile?.invited&&previous,
      ['Check my key',()=>open(),'keys-retry'],['Organizer setup',setup,'keys-setup']]);
    shortcuts(start,ready);
    act(start,async()=>{
      const info=await ready;
      if(!info)throw Error('Couldn’t check your key. Offline invitations still work.');
      FarmAccess.refresh();
      if(info.linked&&start.isConnected)connected(info);
    });
  }
  function invitation(){
    const hash=location.hash;
    if(!/^#(story=|porch=|join=|approve=|family=|family-keys$)/.test(hash))return;
    history.replaceState(null,'',location.pathname+location.search);
    if(hash==='#family-keys')open();else FarmTrust.link(hash);
  }
  window.addEventListener('load',invitation,{once:true});
  window.addEventListener('hashchange',invitation);
  return {open,invitePerson:FarmInvites.contact};
})();
