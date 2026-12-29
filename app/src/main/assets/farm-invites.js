'use strict';
window.FarmInvites=(()=>{
  const {fine,portrait,actions}=FarmPage;
  const {sheet,act}=FarmTrust;
  const players=['mei','ramya','luna','jason'];
  const host=()=>players.includes(FarmLife.role)?FarmLife.role:'jason';
  const normalize=s=>String(s||'').trim().toLowerCase();
  const exactRole=name=>players.find(k=>k===normalize(name))||'';
  const localBook=()=>!FarmLife.profile?.invited&&Homestead.owner()===FarmLife.role;
  function context(info){
    if(info)return Promise.resolve(info);
    if(FarmTogether.playOnly())return Promise.resolve({linked:false});
    if(!localStorage.getItem('ancestral.family-device.v1'))return Promise.resolve({linked:false});
    return FarmTrust.check().catch(()=>null);
  }
  const savedPlayer=role=>localBook()&&state.members.find(p=>!p.pet&&exactRole(p.name)===role);
  const playerFace=(role,saved=savedPlayer(role))=>saved?.appearance?FarmKin.face(saved):portrait(role);
  function roster(){
    const records=new Map(),seen=new Set(players);
    function add(c,key){
      const name=normalize(c.name);
      if(!name||seen.has(name)||/^luna[ (]/.test(name)||c.pet||c.id==='solomon'||c.id?.startsWith('dog:'))return;
      seen.add(name);records.set(key,c);
    }
    if(localBook())for(const p of state.members)add(p,'contact-'+p.id);
    for(const c of FarmKin.roster()){
      if(c.local)continue;
      add(c,'kin-'+c.id);
    }
    for(const c of FarmCards.identities())add(c,'card-'+c.id);
    return [...records].sort((a,b)=>a[1].name.localeCompare(b[1].name));
  }
  function picker(info,ready=context(info)){
    if(FarmLife.visiting)return;
    const root=sheet('Invite someone',
      '<div class="invite-picker"><div class="invite-cast"></div><div class="invite-receive"></div>'+
      '<input type="search" autocomplete="off" aria-label="Find a character" placeholder="Find a character">'+
      '<div class="invite-list"></div></div>',[
        ['Create character',()=>FarmKin.create(true),'invite-new'],
        ['Manage players',()=>FarmJoin.manage(),'invite-manage']]);
    actions([FarmJoin.pendingAction(),['Enter code',()=>FarmTrust.paste(),'invite-receive']],root.querySelector('.invite-receive'));
    const cast=root.querySelector('.invite-cast'),list=root.querySelector('.invite-list');
    const input=root.querySelector('input'),others=roster();
    const roles=players.filter(k=>k!==host()&&k!=='jason');
    function button(key,name,face,fn){
      const b=document.createElement('button');b.type='button';b.className='life-option';
      b.dataset.choice='invite-'+key;b.setAttribute('aria-label','Invite '+name);
      b.innerHTML=face;b.append(document.createTextNode(name));b.onclick=fn;return b;
    }
    for(const k of roles)cast.append(button(k,FarmLife.names[k],playerFace(k),()=>select(k,null,ready)));
    function filter(){
      const q=normalize(input.value);
      for(const b of cast.children)b.hidden=!normalize(b.textContent).startsWith(q);
      cast.hidden=![...cast.children].some(b=>!b.hidden);
      const matches=others.filter(([,p])=>normalize(p.name).startsWith(q));
      list.replaceChildren();list.scrollTop=0;
      let offset=0;
      function more(){
        for(const [key,c] of matches.slice(offset,offset+24)){
          const p=FarmKin.identity(c);
          list.append(button(key,c.name,FarmKin.face(p),()=>select('',p,ready)));
        }
        offset+=24;
        if(offset<matches.length){
          const next=document.createElement('button');next.type='button';next.className='life-option';
          next.textContent='More people';next.onclick=()=>{next.remove();more();};list.append(next);
        }
      }
      more();
      if(!matches.length&&cast.hidden)list.textContent='Create a character to invite someone new.';
    }
    input.oninput=filter;
    input.onkeydown=e=>{
      if(e.key==='Enter'&&normalize(input.value)){
        e.preventDefault();
        (cast.querySelector('button:not([hidden])')||list.querySelector('button'))?.click();
      }
    };
    filter();
  }
  function account(root,ready,p,role=''){
    act(root,async()=>{
      const info=await ready;
      if(!root.isConnected)return;
      if(!info)throw Error('Couldn’t check your key. Open Manage players when you’re online.');
      if(!info.linked)throw Error('Link this device in Manage players before inviting someone to create a profile.');
      FarmTrust.invite(info,role,p);
    });
  }
  function select(role,person,ready){
    if(FarmLife.visiting||person?.pet)return;
    if(!role&&!person)return picker(null,ready);
    const name=role?FarmLife.names[role]:person.name;
    const luna=role==='luna',seat=['mei','ramya'].includes(role);
    const saved=person||savedPlayer(role)||undefined;
    const face='<div class="porch-pair">'+(role?playerFace(role,saved):FarmKin.face(person))+'</div>';
    const root=sheet('Invite '+name,'<div class="join-offer"></div>'+
      '<details class="more-invite"><summary>More options</summary>'+face+(luna?FarmLunaTablet.field:'')+
      '<div class="invite-modes"></div></details>',[
        ['Choose another character',()=>picker(null,ready),'invite-back']]);
    FarmJoin.offer(root,host(),role,person);
    const modes=root.querySelector('.invite-modes');
    if(luna){
      FarmLunaTablet.prefill(root);
      actions([['Save guardian’s number',()=>act(root,()=>{
        const number=FarmLunaTablet.number(root);
        if(!number)throw Error('Enter the phone number first.');
        FarmLunaTablet.store(number);toast('Saved on this device.');
      }),'luna-save']],modes);
    }
    if(!role&&!FarmTogether.playOnly())actions([['Invite to Ancestral',()=>account(root,ready,person),'invite-profile','Send a verified profile by email or phone']],modes);
    ready.then(info=>{
      if(!root.isConnected)return;
      if(luna){
        const field=root.querySelector('[name=guardian]');
        if(!field.value&&!field.dataset.edited&&info?.linked)FarmLunaTablet.prefill(root,'',info);
        // Use the mother's existing local contact for a blank child card.
        // A saved number is changed only by the explicit Save button.
        if(info?.owner&&!field.dataset.edited&&field.value&&!FarmLunaTablet.contact()){
          try{FarmLunaTablet.store(FarmLunaTablet.number(root));}catch(e){toast(e.message);}
        }
        return;
      }
      if(!info?.linked)return;
      actions([
        seat&&info.owner&&['Family key',()=>account(root,ready,saved,role),'invite-family','Assign '+name+' · Family world and developer access'],
        role&&['Invite to Ancestral',()=>account(root,ready,saved||Homestead.actor(role)),'invite-profile','Separate profile · Email or phone'],
        saved&&FarmKeys.eligible(saved)&&['Send a house key',()=>houseInvite(saved),'contact-house','Existing phone inboxes · Local visits']
      ],modes);
    });
  }
  function contact(person,id){
    if(!person||person.pet)return picker();
    const role=players.includes(id)?id:exactRole(person.name)||(/^luna[ (]/.test(normalize(person.name))?'luna':'');
    select(role,person,context());
  }
  return {picker,contact,select};
})();
