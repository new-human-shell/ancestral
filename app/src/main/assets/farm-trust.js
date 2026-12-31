/* A person’s profile and their invitation history live at the shared door.
   Only the device key is stored on this installation. */
'use strict';
window.FarmTrust=(()=>{
  const slot='ancestral.family-device.v1';
  const roles={jason:'Jason',mei:'Mei',ramya:'Ramya'};
  const {show,text,fine}=FarmPage;
  const back=['Manage players',()=>FarmFamilyKeys.open(),'keys-back'];
  function device(){
    let key=localStorage.getItem(slot);
    if(!/^[a-f0-9]{64}$/.test(key||'')){
      key=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
      localStorage.setItem(slot,key);
    }
    return key;
  }
  async function api(op,fields={}){
    if(window.FarmNameless?.active)throw Error("Family services aren’t part of this walk.");
    let response;
    const key=device();
    try{response=await FarmTogether.transport({id:'0'.repeat(32),key,op,family:true,...fields});}
    catch{throw Error('Couldn’t reach Ancestral. Check your connection.');}
    if(key!==localStorage.getItem(slot))throw Error('Your player changed. Open Manage players again.');
    if(response.code!==200){
      const error=Error(response.body?.error||'Ancestral is unavailable.');
      error.code=response.code;throw error;
    }
    if(['trust-revoke','family-revoke'].includes(op))FarmIcons.refreshPortrait();
    if(op==='trust-me'&&!fields.portraits&&!response.body?.linked){
      localStorage.removeItem('ancestral.flowers.local.v1');
      FarmIcons.forgetPortrait();
      if(!FarmJoin.current()&&!FarmTogether.tabletActive()&&!FarmTogether.playOnly()){
        FarmTogether.forgetFamily();
        if(FarmLife.profile?.invited)Homestead.resumeStory();
      }
    }
    if(op==='trust-me'&&!fields.portraits)FarmFamilyKeys.remember(response.body,key);
    return response.body;
  }
  const check=()=>api('trust-me');
  function sheet(title,html,actions){
    return show(title,html+'<small class="porch-hint" role="status"></small>',actions,'porch');
  }
  async function act(page,run){
    if(!page.isConnected||page.hasAttribute('aria-busy'))return;
    const status=page.querySelector('.porch-hint');
    page.setAttribute('aria-busy','true');status.textContent='Checking…';
    try{await run();status.textContent='';}
    catch(e){status.textContent=e.message||'Please try again.';}
    finally{page.removeAttribute('aria-busy');}
  }
  function profileFace(profile){
    const src=AvatarMaker.image(AvatarMaker.normalize(profile.appearance),'portrait');
    return '<div class="porch-pair"><img alt="" class="life-portrait" src="'+src+'"></div>';
  }
  function compose(contact,line){
    if(contact.includes('@')){
      if(window.PorchNative?.email)PorchNative.email(contact,line);
      else location.href='mailto:'+encodeURIComponent(contact).replace('%40','@')+'?subject=Ancestral&body='+encodeURIComponent(line);
    }else if(window.PorchNative?.draft)PorchNative.draft(contact,line);
    else location.href='sms:'+contact+(/iPad|iPhone/.test(navigator.userAgent)?'&':'?')+'body='+encodeURIComponent(line);
  }
  async function copy(field,success='Copied.'){
    field.parentElement.querySelector('[data-copy-success]')?.remove();
    field.select();
    try{
      if(window.PorchNative?.copy)PorchNative.copy(field.value);
      else if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(field.value);
      else if(!document.execCommand('copy'))throw Error();
    }catch{
      if(!field.isConnected)return false;
      const help=field.parentElement.querySelector('[data-copy-help]')||document.createElement('small');
      help.dataset.copyHelp='';help.className='life-note';help.setAttribute('role','status');
      help.textContent='Couldn’t copy. Select the text above and choose Copy.';
      field.after(help);field.focus();field.select();help.scrollIntoView({block:'nearest'});
      return false;
    }
    if(!field.isConnected)return false;
    field.parentElement.querySelector('[data-copy-help]')?.remove();
    // The global toast sits behind the open dialog.
    const note=document.createElement('small');
    note.dataset.copySuccess='';note.className='life-note';note.setAttribute('role','status');
    field.after(note);note.textContent=success;
    setTimeout(()=>note.remove(),2500);
    return true;
  }
  function contact(input){
    const raw=String(input||'').trim();
    if(raw.length<=254&&/^[a-z0-9_.+'-]{1,64}@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,63}$/i.test(raw))return raw;
    return FarmPhoneNumbers.canonical(raw);
  }
  function editor(info){
    if(!info.linked)return FarmFamilyKeys.open();
    const person=info.profile,id=info.as,sex=person?.sex||(id==='jason'?'Male':'Female');
    let appearance=AvatarMaker.normalize(person?.appearance||(roles[id]?AvatarMaker.namedPreset(id,sex):AvatarMaker.preset(3,sex)));
    const root=sheet('My profile','<div class="kin-form trust-form"><div class="trust-identity">'+
      profileFace({appearance})+'<label>Display name<input name="display" autocomplete="off" maxlength="60"></label></div>'+
      '<details><summary>Edit portrait</summary><div class="trust-look"></div></details></div>'+
      fine('Edit your account without changing any of your offline stories.'),[
      ['Save profile',()=>act(root,async()=>{
        const name=root.querySelector('[name=display]').value.trim();
        if(!name||/[<>\u0000-\u001f]/.test(name))throw Error('Enter a display name.');
        const result=await api('trust-update',{profile:{name,sex:appearance.sex,appearance}});
        if(!root.isConnected)return;
        const updated={...info,profile:result.profile};
        if(FarmLife.profile?.id==='account:'+info.as&&Homestead.useAccount(updated))Homestead.refresh();
        menu(updated);
      }),'trust-save'],back]);
    root.querySelector('[name=display]').value=person?.name||roles[id]||'';
    const look=root.querySelector('.trust-look');
    for(const [key,label] of Object.entries({sex:'Base style',faceShape:'Face',skin:'Skin',eyes:'Eyes',hair:'Hair',hairColor:'Hair colour',glasses:'Glasses',facial:'Facial hair'})){
      const options=key==='sex'?[['Female','Female'],['Male','Male']]:
        AvatarMaker.colors[key]||AvatarMaker.styles[key].map((item,i)=>[item,i]);
      const line=document.createElement('label'),select=document.createElement('select');
      line.textContent=label;select.name=key;
      for(const [name,value] of options)select.add(new Option(name,value));
      if(!options.some(([,value])=>value===appearance[key]))select.add(new Option('Current',appearance[key]));
      select.value=String(appearance[key]);
      select.onchange=()=>{
        appearance=AvatarMaker.normalize({...appearance,[key]:AvatarMaker.styles[key]?Number(select.value):select.value});
        root.querySelector('.trust-identity img').src=AvatarMaker.image(appearance,'portrait');
      };
      line.append(select);look.append(line);
    }
  }
  function menu(info){
    if(!info.linked)return FarmFamilyKeys.open();
    sheet('Profile & invitations',info.profile?profileFace(info.profile)+text(info.profile.name):'',[
      ['Invite someone',()=>FarmInvites.picker(),'trust-invite'],
      ['My profile',()=>editor(info),'trust-profile'],
      ['Sign-in requests',()=>FarmInvites.requests(),'trust-history'],
      info.owner?['Web of trust',historyPage,'trust-graph']:back
    ]);
  }
  function historyPage(){
    const panel=sheet('Web of trust','<div class="porch-letters trust-log"></div>',
      [['Refresh',historyPage,'trust-refresh'],back]);
    act(panel,async()=>{
      const info=await check();
      if(!panel.isConnected)return;
      if(!info.linked||!info.owner)return FarmFamilyKeys.open();
      const list=panel.querySelector('.porch-letters');
      if(!info.graph?.length)list.textContent='No invitations yet.';
      for(const row of info.graph||[]){
        const node=document.createElement('article');
        node.textContent=row.from+' → '+row.to;
        const caption=document.createElement('small');
        caption.textContent=[row.status,row.at?new Date(row.at).toLocaleString():'Earlier invitation'].join(' · ');
        node.append(caption);
        if(!row.role&&row.toId&&['claimed','offline'].includes(row.status)){
          const action=document.createElement('button');
          action.className='life-option';action.type='button';action.textContent='Manage access';
          action.onclick=()=>manage(row);node.append(action);
        }
        list.append(node);
      }
    });
  }
  function manage(row){
    sheet('Manage '+row.name,text(row.from+' → '+row.name)+
      fine('If their inviter has left, invite them again with the original name and address to restore access. Revoking removes all linked devices and pending invitations. It keeps the invitation history.'),[
        ['Revoke all devices',()=>{
          const confirm=sheet('Revoke '+row.name+'?',text('Every device linked to this account will be signed out. This cannot be undone.'),[
            ['Revoke access',()=>act(confirm,async()=>{
              await api('trust-revoke',{person:row.toId,checked:true});
              if(confirm.isConnected)historyPage();
            }),'trust-remove-person'],['Back',()=>historyPage(),'trust-back']]);
        },'trust-manage-revoke'],['Back',()=>historyPage(),'trust-back']]);
  }
  const signIn=()=>FarmJoin.signIn();
  return {api,check,device,sheet,act,signIn,copy,menu,profileFace,back,contact,compose};
})();
