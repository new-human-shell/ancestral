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
  function picker(info,ready=context(info),search=''){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    if(FarmLife.visiting)return;
    const root=sheet('Invite someone',
      '<div class="invite-picker"><div class="invite-cast"></div><div class="invite-receive"></div>'+
      '<input type="search" autocomplete="off" enterkeyhint="search" aria-label="Find a character" placeholder="Find a character">'+
      '<div class="invite-list"></div></div>',[
        ['Create character',()=>FarmKin.create(true,list.childElementCount?'':input.value.trim()),'invite-new'],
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
    const favorites=roles.map(k=>button(k,FarmLife.names[k],playerFace(k),()=>select(k,null,ready,input.value)));
    function filter(){
      const q=normalize(input.value);
      // Put every match below the search field, including the family shortcuts.
      // On a phone the keyboard can otherwise hide half the choices.
      cast.hidden=!!q;
      root.querySelector('.invite-receive').hidden=!!q;
      cast.replaceChildren();list.replaceChildren();list.scrollTop=0;
      if(q)list.append(...favorites.filter(b=>normalize(b.textContent).startsWith(q)));
      else cast.append(...favorites);
      const matches=others.filter(([,p])=>normalize(p.name).startsWith(q));
      let offset=0;
      function more(){
        for(const [key,c] of matches.slice(offset,offset+24)){
          const p=FarmKin.identity(c);
          list.append(button(key,c.name,FarmKin.face(p),()=>select('',p,ready,input.value)));
        }
        offset+=24;
        if(offset<matches.length){
          const next=document.createElement('button');next.type='button';next.className='life-option';
          next.textContent='More people';next.onclick=()=>{next.remove();more();};list.append(next);
        }
      }
      more();
      if(!list.childElementCount)list.textContent='No match. Create a character to invite someone new.';
    }
    input.oninput=filter;
    input.onkeydown=e=>{
      const q=normalize(input.value);
      if(e.key==='Enter'&&!e.isComposing&&q){
        e.preventDefault();
        const people=[...list.querySelectorAll('button[data-choice]')];
        const match=people.length===1?people[0]:people.find(b=>normalize(b.textContent)===q);
        if(match)match.click();
        else input.blur();
      }
    };
    input.value=search;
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
  function select(role,person,ready,search=''){
    if(FarmLife.visiting||person?.pet)return;
    if(!role&&!person)return picker(null,ready);
    const name=role?FarmLife.names[role]:person.name;
    const luna=role==='luna',seat=['mei','ramya'].includes(role);
    const saved=person||savedPlayer(role)||undefined;
    const face='<div class="porch-pair">'+(role?playerFace(role,saved):FarmKin.face(person))+'</div>';
    const root=sheet('Invite '+name,'<div class="join-offer"></div>'+
      '<details class="more-invite"><summary>More options</summary>'+face+(luna?FarmLunaTablet.field:'')+
      '<div class="invite-modes"></div></details>',[
        ['Choose another character',()=>picker(null,ready,search),'invite-back']]);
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
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    if(!person||person.pet)return picker();
    const role=players.includes(id)?id:exactRole(person.name)||(/^luna[ (]/.test(normalize(person.name))?'luna':'');
    select(role,person,context());
  }
  // Keep the mapping outside the game save. A linked character has a stable
  // cast key. For an imported person, use the private row ID, never a name.
  const mapKey=()=>FarmLife.keyFor(FarmLife.profile)+'.private-invites';
  const contactKey=c=>c.character?'character:'+c.character:'person:'+c.id;
  function associations(){
    try{return new Map(JSON.parse(localStorage.getItem(mapKey())||'[]'));}
    catch{return new Map();}
  }
  function joinedLookup(){
    const members=new Set(FarmTogether.members()),links=associations();
    return c=>{
      if(c.character&&members.has(c.character))return c.character;
      const role=links.get(contactKey(c))?.role;
      return role&&members.has(role)?role:'';
    };
  }
  const joined=c=>joinedLookup()(c);
  function contactPerson(c,ref){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    const id=c.character;
    if(id){
      const saved=id.startsWith('local:')&&state.members.find(p=>p.id===id.slice(6)&&!p.pet);
      const who=saved||FarmKin.roster().find(p=>p.id===id)||FarmCards.identities().find(p=>p.id===id);
      if(who)return FarmKin.identity(who);
    }
    // An imported photo, email, phone number and notes stay on this device.
    // Contacts with no display name still get a distinct playable character.
    const name=String(c.name||'').trim().slice(0,60);
    const safe=name&&!/@|[<>\u0000-\u001f]|(?:\d[(). +\-]*){7}/.test(name);
    const appearance=AvatarMaker.preset(parseInt(ref.slice(0,2),16)%16,'Female');
    return {name:safe?name:'Friend '+ref.slice(0,4),sex:appearance.sex,appearance};
  }
  function destination(c){
    const raw=String(c.phone||'').replace(/[() .-]/g,'');
    const phone=FarmPhoneNumbers.canonical(c.phone)||(/^\d{7,15}$/.test(raw)?raw:'');
    const email=String(c.email||'').trim();
    if(phone)return {address:phone,sms:true};
    if(email.length<=254&&/^[a-z0-9_.+'-]{1,64}@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,63}$/i.test(email))
      return {address:email,sms:false};
  }
  function draft({address,sms,message}){
    if(sms){
      if(address.startsWith('+')&&window.PorchNative?.draft)return PorchNative.draft(address,message);
      if(window.AncestralNative?.openSms)return AncestralNative.openSms(address,message);
      location.href='sms:'+address+(/iPad|iPhone/.test(navigator.userAgent)?'&':'?')+'body='+encodeURIComponent(message);
    }else if(window.PorchNative?.email)PorchNative.email(address,message);
    else location.href='mailto:'+encodeURIComponent(address).replace('%40','@')+'?subject=Ancestral&body='+encodeURIComponent(message);
  }
  function sendsTexts(){
    try{return !!window.AncestralNative?.sendSms&&JSON.parse(AncestralNative.smsAccess()).send===true;}
    catch{return false;}
  }
  // Ask only for sending, once per explicit batch. Devices without this
  // capability use individual, addressed drafts in their own messaging app.
  async function smsPermission(){
    if(sendsTexts())return true;
    const device=window.AncestralNative;
    if(!device?.requestSms||!device.sendSms)return false;
    return new Promise(resolve=>{
      const done=()=>{
        clearTimeout(timer);
        window.removeEventListener('ancestral-sms-changed',done);
        resolve(sendsTexts());
      };
      const timer=setTimeout(done,45000);
      window.addEventListener('ancestral-sms-changed',done);
      try{device.requestSms('send');}catch{done();}
    });
  }
  // Only the final Send invites button calls this function. No work is
  // scheduled on selection, reload, closing the screen, or changing players.
  async function contacts(list,back){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    if(FarmLife.visiting||!list.length)return;
    if(FarmLife.role==='luna')return toast('Ask a grown-up to send invitations.');
    const slot=mapKey(),links=associations(),selected=new Map(),already=joinedLookup();
    for(const c of list){
      if(!c.id||c.character===FarmLife.role||c.character==='jason'||already(c))continue;
      const id=contactKey(c);
      if(!selected.has(id))selected.set(id,{id,contact:{...c},...destination(c)});
    }
    const rows=[...selected.values()];
    const page=sheet('Invitations','<div class="join-offer"></div>',[['Back to Contacts',back,'contact-back']]);
    const box=page.querySelector('.join-offer');
    const active=()=>page.isConnected&&modal.open&&slot===mapKey()&&!FarmLife.visiting;
    if(!rows.length){box.textContent='These players have already joined.';return;}
    if(rows.length>24){box.textContent='Choose up to 24 people at a time.';return;}
    const line=document.createElement('p');line.setAttribute('role','status');box.append(line);
    line.textContent='Preparing private invitations…';
    const direct=rows.some(r=>r.sms)&&await smsPermission();
    if(!active())return;
    let completed=0;
    async function prepare(row){
      if(!row.address)throw Error('Check the number or email.');
      const c=row.contact;
      const ref=links.get(row.id)?.ref||Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
      if(!links.has(row.id)){links.set(row.id,{ref});localStorage.setItem(slot,JSON.stringify([...links]));}
      const role=players.includes(c.character)?c.character:'';
      const result=await FarmJoin.contactOffer(ref,role,role?null:contactPerson(c,ref),!!c.character);
      if(!active())return;
      links.set(row.id,{ref,role:result.role});localStorage.setItem(slot,JSON.stringify([...links]));
      if(result.joined){row.joined=true;return;}
      row.message='Play as '+result.name+' in Ancestral. Open your invitation to start.\n'+result.url;
      if(row.sms&&direct&&sendsTexts()&&!document.hidden){
        const status=AncestralNative.sendSms(row.address,row.message);
        if(status==='Submitted to Android')row.submitted=true;
      }
    }
    for(const row of rows){
      if(!active())return;
      try{await prepare(row);}
      catch(e){if(!row.message)row.error=e.message||'Could not get a link.';}
      line.textContent='Invitations · '+(++completed)+' of '+rows.length;
    }
    if(!active())return;
    FarmTogether.flush();
    const sent=rows.filter(r=>r.submitted).length;
    const waiting=rows.filter(r=>r.message&&!r.submitted);
    const present=rows.filter(r=>r.joined).length;
    const failed=rows.filter(r=>r.error);
    function draw(){
      box.replaceChildren();
      if(sent)box.insertAdjacentHTML('beforeend',fine(sent+' private '+(sent===1?'text':'texts')+' passed to Android. Delivery isn’t confirmed.'));
      if(present)box.insertAdjacentHTML('beforeend',fine(present+' already joined.'));
      const next=waiting.find(r=>!r.opened);
      if(next){
        box.insertAdjacentHTML('beforeend',fine('Review and send each private draft in its app. Come back here for the next one.'));
        actions([[next.sms?'Text '+next.contact.name:'Email '+next.contact.name,()=>open(next),'contact-draft',next.address]],box);
      }else if(waiting.length)box.insertAdjacentHTML('beforeend',fine('All drafts opened. Check your messaging or email app to confirm they went out.'));
      if(waiting.length){
        const more=document.createElement('details'),summary=document.createElement('summary');
        summary.textContent='Private drafts · '+waiting.filter(r=>r.opened).length+' of '+waiting.length+' opened';
        more.className='more-invite';more.append(summary);box.append(more);
        for(const row of waiting){
          actions([[row.contact.name,()=>open(row),'contact-open',row.address],
            ['Copy invitation',()=>{
              more.querySelector('textarea')?.remove();
              const field=document.createElement('textarea');field.className='porch-box';
              field.value=row.message;field.readOnly=true;more.append(field);FarmTrust.copy(field);
            },'contact-copy']],more);
        }
      }
      if(failed.length){
        for(const row of failed)box.insertAdjacentHTML('beforeend',fine(row.contact.name+' · '+row.error));
        actions([['Retry failed invites',()=>contacts(failed.map(r=>r.contact),back),'contact-retry']],box);
      }
    }
    function open(row){
      if(!active())return;
      try{draft(row);row.opened=true;draw();}
      catch{toast('Use Copy invitation under Private drafts.');}
    }
    draw();
  }
  function forStory(key){
    const person=FarmCards.identities().find(c=>c.id===key);
    if(person)select('',{...person,storyKey:key},context());
  }
  function rememberStory(key,role){
    if(!key||!/^p[a-f0-9]{12}$/.test(role)||!FarmReconnections.familiar(key))return;
    const links=associations(),id=contactKey({character:key});
    links.set(id,{...links.get(id),role});
    try{localStorage.setItem(mapKey(),JSON.stringify([...links]));}catch{}
  }
  return {picker,contact,select,contacts,joined,joinedLookup,forStory,rememberStory};
})();
