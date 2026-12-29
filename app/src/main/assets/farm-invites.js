/* One character picker for Keys, Play together and the family book.
   A story invitation never assigns a verified account or grants a family key. */
'use strict';
window.FarmInvites=(()=>{
  const {fine,portrait,actions}=FarmPage;
  const {sheet,act,back}=FarmTrust;
  const players=['mei','ramya','luna','jason'];
  const host=()=>players.includes(FarmLife.role)?FarmLife.role:'jason';
  const normalize=s=>String(s||'').trim().toLowerCase();
  const exactRole=name=>players.find(k=>k===normalize(name))||'';
  const localBook=()=>!FarmLife.profile?.invited&&Homestead.owner()===FarmLife.role;
  function context(info){
    // A local walk or offline invitation is usable even if the key server is slow.
    if(info)return Promise.resolve(info);
    if(!localStorage.getItem('ancestral.family-device.v1'))return Promise.resolve({linked:false});
    return FarmTrust.check().catch(()=>null);
  }
  function profile(c){
    if(c.appearance)return c;
    const preset=AvatarMaker.namedPresets.find(p=>p.id===c.id||p.label===c.name);
    const sex=c.sex||(['mark','scott','gage','nash','hayes','jason'].includes(c.id)?'Male':'Female');
    return {...c,sex,appearance:preset?AvatarMaker.namedPreset(preset.id,sex):AvatarMaker.preset(3,sex)};
  }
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
    for(const c of FarmCards.people())add({name:c.name,id:c.key},'card-'+c.key);
    return [...records].sort((a,b)=>a[1].name.localeCompare(b[1].name));
  }
  function picker(info,ready=context(info)){
    if(FarmLife.visiting)return;
    const root=sheet('Invite someone',
      '<div class="invite-picker"><div class="invite-cast"></div><div class="invite-receive"></div>'+
      '<input type="search" autocomplete="off" aria-label="Find a character" placeholder="Find a character">'+
      '<div class="invite-list"></div></div>',[
        ['New person',()=>account(root,ready),'invite-new','Invite by email or phone'],back]);
    actions([FarmTogether.pendingInvite(),['Enter code or link',FarmTrust.paste,'invite-receive']],root.querySelector('.invite-receive'));
    const cast=root.querySelector('.invite-cast'),list=root.querySelector('.invite-list');
    const input=root.querySelector('input'),others=roster();
    const roles=players.filter(k=>k!==host());
    function button(key,name,face,fn){
      const b=document.createElement('button');b.type='button';b.className='life-option';
      b.dataset.choice='invite-'+key;b.setAttribute('aria-label','Invite '+name);
      b.innerHTML=face;b.append(document.createTextNode(name));b.onclick=fn;return b;
    }
    for(const k of roles)cast.append(button(k,FarmLife.names[k],portrait(k),()=>select(k,null,ready)));
    function filter(){
      const q=normalize(input.value);
      for(const b of cast.children)b.hidden=!normalize(b.textContent).includes(q);
      cast.hidden=![...cast.children].some(b=>!b.hidden);
      const matches=others.filter(([,p])=>normalize(p.name).includes(q));
      list.replaceChildren();list.scrollTop=0;
      let offset=0;
      function more(){
        for(const [key,c] of matches.slice(offset,offset+24)){
          const p=profile(c);
          list.append(button(key,p.name,avatar(p,'life-portrait'),()=>select('',p,ready)));
        }
        offset+=24;
        if(offset<matches.length){
          const next=document.createElement('button');next.type='button';next.className='life-option';
          next.textContent='More people';next.onclick=()=>{next.remove();more();};list.append(next);
        }
      }
      more();
      if(!matches.length&&cast.hidden)list.textContent='No match. Choose New person to invite someone else.';
    }
    input.oninput=filter;filter();
  }
  function account(root,ready,p,role=''){
    act(root,async()=>{
      const info=await ready;
      if(!root.isConnected)return;
      if(!info)throw Error('Couldn’t check your key. Reopen Keys when you’re online.');
      if(!info.linked)throw Error('Link this device in Keys before inviting someone to create a profile.');
      FarmTrust.invite(info,role,p);
    });
  }
  function select(role,person,ready){
    if(FarmLife.visiting||person?.pet)return;
    if(!role&&!person)return picker(null,ready);
    const name=role?FarmLife.names[role]:person.name;
    const luna=role==='luna',seat=['mei','ramya'].includes(role);
    const saved=person||(localBook()&&state.members.find(p=>!p.pet&&exactRole(p.name)===role))||undefined;
    const face=role?'<div class="porch-pair">'+portrait(role)+'</div>':FarmTrust.profileFace(profile(person));
    const root=sheet('Invite '+name,face+(luna?FarmLunaTablet.field:'')+
      '<div class="invite-modes"></div>',[
        ['Choose another character',()=>picker(null,ready),'invite-back']]);
    const modes=root.querySelector('.invite-modes');
    function story(walk){
      act(root,()=>{
        if(luna)FarmLunaTablet.store(FarmLunaTablet.number(root));
        if(walk)FarmTogether.inviteStory(role);
        else FarmLunaTablet.offline(role);
      });
    }
    if(role)actions([
      role!==host()&&['Get invite code',()=>story(true),'invite-walk','Walk together · Code or link'],
      ['Offline invitation',()=>story(false),'invite-offline','Solo code · '+role.toUpperCase()]
    ],modes);
    if(luna)FarmLunaTablet.prefill(root);
    if(!role)actions([['Invite to Ancestral',()=>account(root,ready,profile(person)),'invite-profile','Send a verified profile by email or phone']],modes);
    ready.then(info=>{
      if(!root.isConnected)return;
      if(luna){
        const field=root.querySelector('[name=guardian]');
        if(!field.value&&!field.dataset.edited&&info?.linked)FarmLunaTablet.prefill(root,'',info);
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
