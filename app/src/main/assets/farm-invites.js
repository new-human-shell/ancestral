'use strict';
window.FarmInvites=(()=>{
  const {text,fine,portrait,actions}=FarmPage;
  const {sheet,act}=FarmTrust;
  const players=['mei','ramya','luna','jason'];
  const host=()=>FarmLife.role;
  const normalize=s=>String(s||'').trim().toLowerCase();
  const exactRole=name=>players.find(k=>k===normalize(name))||'';
  const localBook=()=>!FarmLife.profile?.invited&&Homestead.owner()===FarmLife.role;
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
  function picker(search=''){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    if(FarmLife.visiting)return;
    const root=sheet('Invite someone',
      '<div class="invite-picker"><div class="invite-cast"></div><div class="invite-receive"></div>'+
      '<input type="search" autocomplete="off" enterkeyhint="search" aria-label="Find a character" placeholder="Find a character">'+
      '<div class="invite-list"></div></div>',[
        ['Create character',()=>FarmKin.create(true,list.childElementCount?'':input.value.trim()),'invite-new'],
        ['Manage players',()=>FarmFamilyKeys.open(),'invite-manage']]);
    actions([['Sign-in requests',requests,'invite-requests']],root.querySelector('.invite-receive'));
    const cast=root.querySelector('.invite-cast'),list=root.querySelector('.invite-list');
    const input=root.querySelector('input'),others=roster();
    const roles=players.filter(k=>k!==host()&&k!=='jason');
    function button(key,name,face,fn){
      const b=document.createElement('button');b.type='button';b.className='life-option';
      b.dataset.choice='invite-'+key;b.setAttribute('aria-label','Invite '+name);
      b.innerHTML=face;b.append(document.createTextNode(name));b.onclick=fn;return b;
    }
    const favorites=roles.map(k=>button(k,FarmLife.names[k],playerFace(k),()=>select(k,null,input.value)));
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
          list.append(button(key,c.name,FarmKin.face(p),()=>select('',{...p,storyKey:c.id},input.value)));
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
  const download='https://ld0.org/ancestral/download';
  const returnToPicker=['Back to Invite',()=>picker(),'invite-back'];
  function profileOf(p){
    const sex=p.sex||p.appearance?.sex||'Female';
    return {name:p.name,sex,appearance:AvatarMaker.normalize(p.appearance||AvatarMaker.preset(0,sex))};
  }
  // Personal row IDs, photos and notes never go to the service. Two people
  // with the same name receive distinct references that survive retries.
  async function assign(id,role,person,channels){
    const links=associations(),slot=mapKey(),before=links.get(id);
    let ref=before?.ref;
    const fields={role,...channels};
    if(!role){
      if(!ref){
        ref=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
        links.set(id,{ref});localStorage.setItem(slot,JSON.stringify([...links]));
      }
      fields.ref=ref;
      fields.profile=profileOf(typeof person==='function'?person(ref):person);
    }
    const result=await FarmJoin.identity('identity-assign',fields);
    if(slot!==mapKey()||result.role===result.host||result.role==='jason'||
      (role?role!==result.role:!/^p[a-f0-9]{12}$/.test(result.role)))throw Error('Choose the character again.');
    if(id){
      links.set(id,{ref,role:result.role});
      localStorage.setItem(slot,JSON.stringify([...links]));
    }
    FarmTogether.flush();
    return {...result,...channels};
  }
  function select(role,person,search=''){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    if(FarmLife.visiting||person?.pet)return;
    if(role==='jason'||role===FarmLife.role&&role)return FarmFamilyKeys.open();
    if(!role&&!person)return picker(search);
    const saved=person||savedPlayer(role)||{};
    const key=role||saved.storyKey||saved.id;
    const id=contactKey({character:key});
    const name=role?FarmLife.names[role]:saved.name;
    const face=role?playerFace(role,saved):FarmKin.face(saved);
    const back=['Choose another character',()=>picker(search),'invite-back'];
    const selected=role||associations().get(id)?.role;
    const start=sheet('Invite '+name,fine('Checking sign-in details…'),[back]);
    act(start,async()=>{
      const {assignments}=await FarmJoin.identity('identity-list');
      if(!start.isConnected)return;
      const existing=selected&&assignments.find(row=>row.role===selected);
      edit({role,person:saved,name,face,id,existing,back});
    });
  }
  function edit({role,person,name,face,id,existing,back}){
    const value=existing||person;
    const root=sheet('Invite '+name,(face?'<div class="porch-pair">'+face+'</div>':'')+
      fine('Add an email, a phone number or both. Verifying either one lets someone play as '+name+'.')+
      '<div class="kin-form trust-form">'+
      '<label>Email<input type="email" name="email" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="254"></label>'+
      '<label>Phone with country code<input type="tel" name="phone" autocomplete="off" placeholder="+1 …" maxlength="80"></label></div>',[
        [existing?'Save sign-in details':'Save and invite',submit,'keys-prepare'],back]);
    const email=root.querySelector('[name=email]'),phone=root.querySelector('[name=phone]');
    email.value=value?.email||'';phone.value=value?.phone||'';
    function submit(){
      return act(root,async()=>{
        const channels={};
        if(email.value.trim()){
          const address=FarmTrust.contact(email.value);
          if(!address?.includes('@'))throw Error('Check the email address.');
          channels.email=address;
        }
        if(phone.value.trim()){
          const number=FarmPhoneNumbers.canonical(phone.value);
          if(!number)throw Error('Check the phone number and country code.');
          channels.phone=number;
        }
        if(!channels.email&&!channels.phone)throw Error('Add an email address or phone number.');
        const row=await assign(id,existing?.role||role,person,channels);
        if(root.isConnected)draft(row);
      });
    }
    for(const field of [email,phone])field.onkeydown=e=>{
      if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit();}
    };
  }
  function draft(row){
    sheet('Invite '+row.name,text('Sign-in details saved. Send the download page to '+row.name+'.')+
      fine('They can sign in with the email or phone number you added.'),[
        row.email&&['Open email',()=>FarmTrust.compose(row.email,download),'invite-email',row.email],
        row.phone&&['Open Messages',()=>FarmTrust.compose(row.phone,download),'invite-sms',row.phone],
        ['Sign-in requests',requests,'invite-requests'],returnToPicker]);
  }
  function requests(){
    if(window.FarmNameless?.active||FarmLife.visiting)return;
    const root=sheet('Sign-in requests','<div class="porch-letters trust-log"></div>',[
      ['Refresh',requests,'identity-refresh'],returnToPicker]);
    act(root,async()=>{
      const {assignments}=await FarmJoin.identity('identity-list');
      if(!root.isConnected)return;
      const list=root.querySelector('.trust-log');
      if(!assignments.length)list.textContent='No invitations yet.';
      if(assignments.some(row=>row.requests.length))
        list.insertAdjacentHTML('beforebegin',fine('Send each draft to the saved contact. Only the person signing in should open the link.'));
      for(const row of assignments.sort((a,b)=>b.requests.length-a.requests.length)){
        const item=document.createElement('article');
        item.textContent=row.name;
        item.insertAdjacentHTML('beforeend',fine([row.active?'Signed in':'Invited',row.email,row.phone].filter(Boolean).join(' · ')));
        for(const {contact,url,at} of row.requests){
          if(!contact||![row.email,row.phone].includes(contact)||!/^https:\/\/ld0\.org\/ancestral\/verify\/#([0-9a-f]{64})$/.test(url))continue;
          // Address verification messages only to the assigned channel.
          const time=Number.isFinite(at)?new Date(at).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}):'';
          actions([[contact.includes('@')?'Email verification':'Text verification',()=>FarmTrust.compose(contact,
            'Confirm only if you just tried to sign in to Ancestral.\n'+url),'identity-send',[time,contact].filter(Boolean).join(' · ')]],item);
        }
        actions([['Manage '+row.name,()=>manage(row),'identity-manage']],item);
        list.append(item);
      }
    });
  }
  function manage(row){
    const back=['Back',requests,'identity-back'];
    sheet(row.name,text([row.email,row.phone].filter(Boolean).join(' · ')),[
      ['Edit sign-in details',()=>edit({existing:row,name:row.name,back}),'identity-edit'],
      ['Send download page',()=>draft(row),'identity-invite'],
      ['Remove access',()=>{
        const confirm=sheet('Remove access?',text(row.name+' will be signed out on all devices.'),[
          ['Remove access',()=>act(confirm,async()=>{
            await FarmJoin.identity('identity-revoke',{role:row.role});
            if(confirm.isConnected){FarmTogether.flush();requests();}
          }),'identity-revoke'],back]);
      },'identity-remove'],back]);
  }
  function contact(person,id){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    if(!person||person.pet)return picker();
    const role=players.includes(id)?id:exactRole(person.name);
    select(role,{...person,storyKey:id||person.id});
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
    // Never use private contact photos, addresses or notes for portraits.
    // Contacts with no display name still get a distinct playable character.
    const name=String(c.name||'').trim().slice(0,60);
    const safe=name&&!/@|[<>\u0000-\u001f]|(?:\d[(). +\-]*){7}/.test(name);
    const appearance=AvatarMaker.preset(parseInt(ref.slice(0,2),16)%16,'Female');
    return {name:safe?name:'Friend '+ref.slice(0,4),sex:appearance.sex,appearance};
  }
  function destination(c){
    const phone=FarmPhoneNumbers.canonical(c.phone),email=FarmTrust.contact(c.email);
    if(phone)return {address:phone,sms:true};
    if(email?.includes('@'))return {address:email,sms:false};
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
    const slot=mapKey(),selected=new Map(),already=joinedLookup();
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
    // A batch sends downloads only. Changing an existing character’s
    // sign-in details requires reviewing both fields in the individual form.
    const links=associations();
    let assignments=[];
    if(rows.some(r=>r.contact.character||links.get(r.id)?.role)){
      try{({assignments}=await FarmJoin.identity('identity-list'));}
      catch(e){line.textContent=e.message;return;}
    }
    let completed=0;
    async function prepare(row){
      if(!row.address)throw Error('Check the number or email.');
      const c=row.contact;
      const role=players.includes(c.character)?c.character:'';
      const existing=assignments.find(a=>a.role===(role||links.get(row.id)?.role));
      if(existing){
        if(![existing.email,existing.phone].includes(row.address))throw Error('Check the sign-in details in Invite.');
      }else await assign(row.id,role,ref=>contactPerson(c,ref),row.sms?{phone:row.address}:{email:row.address});
      if(!active())return;
      row.message=download;
      if(row.sms&&direct&&sendsTexts()&&!document.hidden){
        const status=AncestralNative.sendSms(row.address,row.message);
        if(status==='Submitted to Android')row.submitted=true;
      }
    }
    for(const row of rows){
      if(!active())return;
      try{await prepare(row);}
      catch(e){if(!row.message)row.error=e.message||'Could not invite this person.';}
      line.textContent='Invitations · '+(++completed)+' of '+rows.length;
    }
    if(!active())return;
    FarmTogether.flush();
    const sent=rows.filter(r=>r.submitted).length;
    const waiting=rows.filter(r=>r.message&&!r.submitted);
    const failed=rows.filter(r=>r.error);
    function draw(){
      box.replaceChildren();
      if(sent)box.insertAdjacentHTML('beforeend',fine(sent+' private '+(sent===1?'text':'texts')+' passed to Android. Delivery isn’t confirmed.'));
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
      try{FarmTrust.compose(row.address,row.message);row.opened=true;draw();}
      catch{toast('Use Copy invitation under Private drafts.');}
    }
    draw();
  }
  function forStory(key){
    const person=FarmCards.identities().find(c=>c.id===key);
    if(person)select('',{...person,storyKey:key});
  }
  return {picker,contact,select,contacts,joined,joinedLookup,forStory,requests};
})();
