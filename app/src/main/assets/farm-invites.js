'use strict';
window.FarmInvites=(()=>{
  const {text,fine,portrait,actions}=FarmPage;
  const {sheet,act}=FarmTrust;
  const players=['mei','ramya','luna','jason'];
  const host=()=>FarmLife.role;
  const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
  function searchName(id,name){
    const p=FarmPeople.profile(id);
    return normalize([name,p?.first,p?.family,p?.native,p?.called,p?.full,...(p?.aliases||[])].filter(Boolean).join(' '));
  }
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
    // Keep familiar names at the top. Faces and the rest of the named cast
    // are searchable before the player has met them or collected their cards.
    const known=[...records].sort((a,b)=>a[1].name.localeCompare(b[1].name));
    const ids=new Set([...players,...known.map(([,c])=>c.id)]);
    records.clear();
    for(const id of FarmPeople.facesIds){
      if(ids.has(id))continue;
      const p=FarmPeople.profile(id),name=p.full||[p.called||p.first,p.family].filter(Boolean).join(' ');
      add({id,name,album:true},'face-'+id);
      ids.add(id);
    }
    for(const {id,label} of AvatarMaker.namedPresets){
      if(!ids.has(id)&&!id.startsWith('jason-'))add({id,name:label},'cast-'+id);
    }
    return [...known,...[...records].sort((a,b)=>a[1].name.localeCompare(b[1].name))];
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
    const receive=root.querySelector('.invite-receive');
    actions([['Sign-in requests',requests,'invite-requests']],receive);
    quickLinks(root,receive);
    const cast=root.querySelector('.invite-cast'),list=root.querySelector('.invite-list');
    const input=root.querySelector('input'),others=roster();
    let castActor;
    const roles=players.filter(k=>k!==host()&&k!=='jason');
    function button(key,name,face,fn){
      const b=document.createElement('button');b.type='button';b.className='life-option';
      b.dataset.choice='invite-'+key;b.setAttribute('aria-label','Invite '+name);
      b.innerHTML=face;b.append(document.createTextNode(name));b.onclick=fn;return b;
    }
    const favorites=roles.map(k=>button(k,FarmLife.names[k],playerFace(k),()=>select(k,null,input.value)));
    const create=root.querySelector('[data-choice=invite-new]');
    function filter(){
      const q=normalize(input.value);
      // Put every match below the search field, including the family shortcuts.
      // On a phone the keyboard can otherwise hide half the choices.
      cast.hidden=!!q;
      root.querySelector('.invite-receive').hidden=!!q;
      cast.replaceChildren();list.replaceChildren();list.scrollTop=0;
      if(q)list.append(...favorites.filter((b,i)=>searchName(roles[i],b.textContent).includes(q)));
      else cast.append(...favorites);
      const matches=others.filter(([,p])=>!q||searchName(p.id,p.name).includes(q));
      let offset=0;
      function more(){
        for(const [key,c] of matches.slice(offset,offset+24)){
          const model=c.album?(castActor??=FarmFaces.castForInvites())(c.id):FarmKin.identity(c);
          const p={...model,id:c.id,name:c.name};
          list.append(button(key,c.name,FarmKin.face(p),()=>select('',{...p,storyKey:c.id},input.value)));
        }
        offset+=24;
        if(offset<matches.length){
          const next=document.createElement('button');next.type='button';next.className='life-option';
          next.textContent='More people';next.onclick=()=>{next.remove();more();};list.append(next);
        }
      }
      more();
      const none=!list.childElementCount;
      if(none)list.textContent='No matches. Add someone new below.';
      create.textContent=none&&q?'Create '+input.value.trim().slice(0,22):'Create character';
    }
    input.oninput=filter;
    input.onkeydown=e=>{
      const q=normalize(input.value);
      if(e.key==='Enter'&&!e.isComposing&&q){
        e.preventDefault();
        const people=[...list.querySelectorAll('button[data-choice]')];
        const match=people.length===1?people[0]:people.find(b=>normalize(b.textContent)===q);
        if(match)match.click();
        else if(!people.length)create.click();
        else input.blur();
      }
    };
    input.value=search;
    filter();
  }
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
      fine('Add an email or mobile number. Either one lets '+name+' sign in.')+
      '<div class="kin-form trust-form">'+
      '<label>Email<input type="email" name="email" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="254"></label>'+
      '<label>Mobile<input type="tel" name="phone" autocomplete="off" placeholder="US number or + country code" maxlength="80"></label></div>',[
        [existing?'Save changes':'Allow sign-in',submit,'keys-prepare'],
        existing&&['Manage access',()=>manage(existing),'identity-manage'],back]);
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
        if(root.isConnected)saved(row);
      });
    }
    for(const field of [email,phone])field.onkeydown=e=>{
      if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit();}
    };
  }
  // If direct delivery is unavailable, keep the addressed draft one tap
  // away while the inviter is looking at Invite. Do not save proof URLs.
  function watch(root,paint){
    const slot=mapKey();
    let previous;
    async function refresh(){
      const current=()=>root.isConnected&&modal.open&&!FarmLife.visiting&&mapKey()===slot;
      if(!current())return;
      if(!document.hidden)try{
        const {assignments}=await FarmJoin.identity('identity-list');
        if(!current())return;
        const next=JSON.stringify(assignments);
        if(next!==previous){
          paint(assignments);previous=next;
        }
        root.querySelector('.porch-hint').textContent='';
      }catch(e){
        if(!current())return;
        root.querySelector('.porch-hint').textContent=e.message||'Reconnecting…';
      }
      if(current())setTimeout(refresh,4000);
    }
    refresh();
  }
  function sendAction(row,{contact,url,at}){
    if(!contact||!(row.role==='jason'?FarmTrust.contact(contact):[row.email,row.phone].includes(contact))||
        !/^https:\/\/ld0\.org\/ancestral\/verify\/#([0-9a-f]{64})$/.test(url))return;
    const time=Number.isFinite(at)?new Date(at).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}):'';
    return [(contact.includes('@')?'Email':'Text')+' link to '+row.name,()=>FarmTrust.compose(contact,
      'Confirm only if you just tried to sign in to Ancestral.\n'+url),'identity-send',
      [time,contact].filter(Boolean).join(' · ')];
  }
  function quickLinks(root,host,role){
    const box=document.createElement('div');
    box.className='invite-pending';box.hidden=true;box.setAttribute('aria-live','polite');
    host.prepend(box);
    watch(root,rows=>{
      box.replaceChildren();
      const pending=rows.filter(row=>!role||row.role===role).flatMap(row=>
        (row.requests||[]).map(q=>({at:q.at,button:sendAction(row,q)}))).filter(q=>q.button);
      pending.sort((a,b)=>b.at-a.at);
      box.hidden=!pending.length;
      if(pending.length)actions([pending[0].button],box);
    });
  }
  function saved(row){
    const root=sheet(row.name+' can sign in',text([row.email,row.phone].filter(Boolean).join(' · '))+
      fine('Have them enter their email or number in Ancestral. If they need you to send the link, a button will appear here.')+
      '<div class="invite-receive"></div>',[
        ['Done',closeModal,'invite-done'],
        ['Invite someone else',()=>picker(),'invite-back'],
        ['Sign-in requests',requests,'invite-requests']]);
    quickLinks(root,root.querySelector('.invite-receive'),row.role);
  }
  function devices(){
    const back=['Back',()=>FarmFamilyKeys.open(),'keys-back'];
    const root=sheet('My devices','<div class="porch-letters trust-log"></div>',[back]);
    act(root,async()=>{
      const {devices:list}=await FarmJoin.identity('identity-list');
      if(!root.isConnected)return;
      const log=root.querySelector('.trust-log');
      if(!list?.length){log.textContent='No devices to manage.';return;}
      for(const d of list){
        const item=document.createElement('article');
        const name=d.method==='organizer'?'Original organizer device':
          ({android:'Android',ios:'iPhone or iPad',browser:'Browser'})[d.platform]||'Device';
        const label=d.current?name+' · This device':name;
        const detail=[d.at?new Date(d.at).toLocaleString():'',d.method==='email'?'Email':d.method==='phone'?'Mobile':''].filter(Boolean).join(' · ');
        item.textContent=label;
        if(detail)item.insertAdjacentHTML('beforeend',fine(detail));
        if(!d.current&&d.method!=='organizer'){
          actions([['Sign out',()=>{
            const confirm=sheet('Sign out '+name+'?',text(detail),[
              ['Sign out',()=>act(confirm,async()=>{
                await FarmJoin.identity('identity-disconnect',{device:d.id});
                if(confirm.isConnected)devices();
              }),'identity-disconnect'],['Cancel',devices,'identity-back']]);
          },'identity-device']],item);
        }
        log.append(item);
      }
    });
  }
  function requests(){
    if(window.FarmNameless?.active||FarmLife.visiting)return;
    const root=sheet('Sign-in requests','<div class="porch-letters trust-log"></div>',[
      ['Refresh',requests,'identity-refresh'],returnToPicker]);
    watch(root,assignments=>{
      const list=root.querySelector('.trust-log');
      list.replaceChildren();
      if(!assignments.length)list.textContent='No invitations yet.';
      if(assignments.some(row=>row.requests.length))
        list.insertAdjacentHTML('afterbegin',fine('Send the link to the saved contact. Only the person signing in should open it.'));
      for(const row of assignments.sort((a,b)=>b.requests.length-a.requests.length)){
        const item=document.createElement('article');
        item.textContent=row.name;
        item.insertAdjacentHTML('beforeend',fine([row.active?'Signed in':'Invited',row.email,row.phone].filter(Boolean).join(' · ')));
        actions([...row.requests].reverse().map(q=>sendAction(row,q)),item);
        if(row.role!=='jason')actions([['Manage '+row.name,()=>manage(row),'identity-manage']],item);
        list.append(item);
      }
    });
  }
  function manage(row){
    const back=['Back',requests,'identity-back'];
    sheet(row.name,text([row.email,row.phone].filter(Boolean).join(' · ')),[
      ['Edit sign-in details',()=>edit({existing:row,name:row.name,back}),'identity-edit'],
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
  // Selected contacts become eligible to sign in. Only a request on the
  // recipient's device generates a link, so no public download or SMS
  // permission is needed to grant access.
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
    line.textContent='Saving access…';
    const links=associations();
    let assignments=[];
    try{({assignments}=await FarmJoin.identity('identity-list'));}
    catch(e){line.textContent=e.message;return;}
    for(const [i,row] of rows.entries()){
      if(!active())return;
      try{
        if(!row.address)throw Error('Check the number or email.');
        const c=row.contact,role=players.includes(c.character)?c.character:'';
        const existing=assignments.find(a=>a.role===(role||links.get(row.id)?.role));
        if(existing){
          if(![existing.email,existing.phone].includes(row.address))throw Error('Check the sign-in details in Invite.');
        }else await assign(row.id,role,ref=>contactPerson(c,ref),row.sms?{phone:row.address}:{email:row.address});
      }catch(e){row.error=e.message||'Could not invite this person.';}
      line.textContent='Saving access · '+(i+1)+' of '+rows.length;
    }
    if(!active())return;
    FarmTogether.flush();
    const failed=rows.filter(r=>r.error);
    line.textContent=(rows.length-failed.length)+' of '+rows.length+' can sign in with their saved email or mobile number.';
    for(const row of failed)box.insertAdjacentHTML('beforeend',fine(row.contact.name+' · '+row.error));
    quickLinks(page,box);
    actions([failed.length&&['Retry failed invites',()=>contacts(failed.map(r=>r.contact),back),'contact-retry'],
      ['Sign-in requests',requests,'invite-requests']],box);
  }
  function forStory(key){
    const person=FarmCards.identities().find(c=>c.id===key);
    if(person)select('',{...person,storyKey:key});
  }
  return {picker,contact,select,contacts,joined,joinedLookup,forStory,requests,devices};
})();
