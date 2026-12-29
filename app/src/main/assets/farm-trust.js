/* A person’s profile and their invitation history live at the shared door.
   Only the device key is stored on this installation. */
'use strict';
window.FarmTrust=(()=>{
  const slot='ancestral.family-device.v1',base='https://ld0.org/ancestral/invite/';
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
    if(key!==localStorage.getItem(slot))throw Error('This key changed. Open Manage players again.');
    if(response.code!==200){
      const error=Error(response.body?.error||'Ancestral is unavailable.');
      error.code=response.code;throw error;
    }
    if(['trust-revoke','trust-confirm','family-revoke'].includes(op))FarmIcons.refreshPortrait();
    if(op==='trust-me'&&!fields.portraits&&!response.body?.linked){
      localStorage.removeItem('ancestral.flowers.local.v1');
      FarmIcons.forgetPortrait();
      if(!FarmTogether.tabletActive()&&!FarmTogether.playOnly()){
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
  function draft(row){
    const email=row.contact.includes('@');
    const message='Ancestral · Invitation for '+row.name+'. Open this link or paste it on the Enter code screen in Ancestral.\n'+
      base+'#join='+row.ticket+'\nTap Request access, then send the reply link back here. Please don’t forward this invitation.';
    const page=sheet('Invite '+row.name,text('To '+row.contact)+fine('Review and send this invitation yourself. It expires '+new Date(row.until).toLocaleString()+'.')+
      '<textarea aria-label="Invitation text" readonly class="porch-box" rows="5"></textarea>',[
        [email?'Open email':'Open Messages',()=>compose(row.contact,message),'keys-text'],
        ['Copy invitation',()=>copy(page.querySelector('textarea')),'keys-select'],back]);
    page.querySelector('textarea').value=message;
  }
  function editor(info,role,editing,selected){
    if(!info.linked||role&&!info.owner)return FarmFamilyKeys.open();
    const member=selected||(role&&state.members.find(m=>!m.pet&&FarmDay.role(m)===role));
    const person=editing?info.profile:member;
    const id=editing?info.as:role,sex=person?.sex||(id==='jason'?'Male':'Female');
    const cardOnly=person&&!person.appearance&&!roles[id];
    let appearance=AvatarMaker.normalize(person?.appearance||(roles[id]?AvatarMaker.namedPreset(id,sex):AvatarMaker.preset(3,sex)));
    // A legacy game card can have a picture without any editable parts.
    // Show it for identification and keep the account preview separate.
    const face=cardOnly?'<div class="porch-pair">'+FarmKin.face(person)+'</div>':profileFace({appearance});
    const existing=role&&info.invites.find(row=>row.role===role&&['claimed','offline'].includes(row.status))?.contact;
    const contact=existing||member?.phone||'';
    const field=(name,label,length)=>'<label>'+label+'<input autocomplete="off" name="'+name+'" maxlength="'+length+'"></label>';
    const read=name=>root.querySelector('[name="'+name+'"]');
    const root=sheet(editing?'My profile':role?'Invite '+roles[role]:'Invite someone',
      '<div class="kin-form trust-form">'+(editing?'':field('contact','Email or mobile with country code',254))+
      '<div class="trust-identity">'+face+field('display','Display name',60)+'</div>'+
      '<details><summary>'+(cardOnly?'Choose account portrait':'Edit portrait')+'</summary>'+
      (cardOnly?profileFace({appearance}):'')+'<div class="trust-look"></div></details></div>'+
      fine(editing?'Edit your account without changing any of your offline stories.':
        'The recipient can edit this portrait after you check their reply.'),[
      [editing?'Save profile':'Prepare invitation',()=>act(root,async()=>{
        const name=read('display').value.trim();
        if(!name||/[<>\u0000-\u001f]/.test(name))throw Error('Enter a display name.');
        const profile={name,sex:appearance.sex,appearance};
        if(editing){
          const result=await api('trust-update',{profile});
          if(!root.isConnected)return;
          const updated={...info,profile:result.profile};
          if(FarmLife.profile?.id==='account:'+info.as&&Homestead.useAccount(updated))Homestead.refresh();
          menu(updated);
        }else{
          const raw=read('contact').value.trim();
          const contact=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw)?raw:FarmPhoneNumbers.canonical(raw);
          if(!contact)throw Error('Use an email address or a mobile number with country code.');
          const row=await api('trust-invite',{profile,role,contact});
          if(root.isConnected)draft(row);
        }
      }),editing?'trust-save':'keys-prepare'],back]);
    if(!editing){
      read('contact').value=contact;
      read('contact').readOnly=!!existing;
      read('contact').autocapitalize='off';
      read('contact').spellcheck=false;
    }
    read('display').value=person?.name||roles[id]||'';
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
        root.querySelector(cardOnly?'details img':'.trust-identity img').src=AvatarMaker.image(appearance,'portrait');
      };
      line.append(select);look.append(line);
    }
  }
  const invite=(info,role='',selected)=>editor(info,role,false,selected);
  function menu(info){
    if(!info.linked)return FarmFamilyKeys.open();
    sheet('Profile & invitations',(info.profile?profileFace(info.profile)+text(info.profile.name):'')+
      fine('Only invite people you know. Confirm each reply in the original conversation.'),[
        ['Invite someone',()=>FarmInvites.picker(info),'trust-invite'],
        ['My profile',()=>editor(info,'',true),'trust-profile'],
        ['Invitations & replies',()=>historyPage(),'trust-history'],
        info.owner?['Web of trust',()=>historyPage(true),'trust-graph']:back
      ]);
  }
  function historyPage(graph=false){
    const panel=sheet(graph?'Web of trust':'Invitations & replies','<div class="porch-letters trust-log"></div>',
      [['Use a reply link',paste,'trust-reply'],['Refresh',()=>historyPage(graph),'trust-refresh'],back]);
    act(panel,async()=>{
      const info=await check();
      if(!panel.isConnected)return;
      if(!info.linked||graph&&!info.owner)return FarmFamilyKeys.open();
      const rows=graph?info.graph:info.invites;
      const list=panel.querySelector('.porch-letters');
      if(!rows.length)list.textContent='No invitations yet.';
      for(const row of rows){
        const node=document.createElement(graph||!row.ticket&&!row.legacy?'article':'button');
        const status={reported:'Reported invitation',claimed:'Linked',offline:'Device signed out',requested:'Waiting for approval',pending:'Invited',
          cancelled:'Cancelled',revoked:'Revoked',expired:'Expired'}[row.status]||row.status;
        const role=row.role&&roles[row.role]!==row.name?roles[row.role]:'';
        const detail=graph?(row.at?new Date(row.at).toLocaleString():'Earlier invitation'):row.contact;
        node.textContent=graph?row.from+' → '+row.to:row.name;
        const caption=document.createElement('small');
        caption.textContent=[role,status,detail].filter(Boolean).join(' · ');
        node.append(caption);
        if(graph&&!row.role&&row.toId&&['claimed','offline'].includes(row.status)){
          const action=document.createElement('button');
          action.className='life-option';action.type='button';action.textContent='Manage access';
          action.onclick=()=>manage(row);node.append(action);
        }
        if(!graph&&(row.ticket||row.legacy)){
          node.className='life-option';node.type='button';
          node.onclick=()=>review(row);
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
              if(confirm.isConnected)historyPage(true);
            }),'trust-remove-person'],['Back',()=>historyPage(true),'trust-back']]);
        },'trust-manage-revoke'],['Back',()=>historyPage(true),'trust-back']]);
  }
  function review(row){
    const claimed=['claimed','offline'].includes(row.status),pending=['pending','requested'].includes(row.status);
    const change=()=>{const confirm=sheet(claimed?'Revoke access?':'Cancel invitation?',
      text(row.name+' · '+row.contact)+fine(claimed?'This removes access on all devices linked to this account. Their offline stories stay on each device.':'This link will no longer work.'),[
        [claimed?'Revoke access':'Cancel invitation',()=>act(confirm,async()=>{
          if(row.legacy)await api('family-revoke',{role:row.role,legacy:true});
          else await api(claimed?'trust-revoke':'trust-cancel',{ticket:row.ticket});
          if(confirm.isConnected)historyPage();
        }),'trust-confirm-change'],back]);};
    sheet(row.name,text(row.contact)+fine(row.status),[
      pending&&['Open invitation',()=>draft(row),'trust-resend'],
      row.status==='requested'&&['Use reply link',paste,'trust-reply'],
      (pending||claimed)&&[claimed?'Revoke access':'Cancel invitation',change,'trust-change'],back]);
  }
  function paste(initial=''){
    const first=!FarmFamilyKeys.authorized();
    const root=sheet('Enter code',(first?text('Ask a friend to open Invite in Ancestral.'):'')+
      '<textarea class="porch-box invite-entry" rows="1" inputmode="numeric" autocomplete="off" autocapitalize="off" enterkeyhint="go" spellcheck="false" placeholder="6-digit code" aria-label="Invitation or reply" aria-describedby="invite-help"></textarea>'+
      '<small id="invite-help" class="life-note">'+(first?'Or paste your invite link.':'Or paste an invite link or reply.')+'</small>',[
        ['Continue',submit,'keys-read'],
        first?(localStorage.getItem(slot)&&['Check my key',()=>FarmFamilyKeys.open(),'keys-retry']):
          ['Back to Invite',()=>FarmInvites.picker(),'keys-back']]);
    const field=root.querySelector('textarea'),hint=root.querySelector('.porch-hint');
    if(first)modal.querySelector('.close').hidden=true;
    function digits(){
      const raw=field.value.trim();
      const code=raw.normalize('NFKC').replace(/[\s-]/g,'');
      return /^\d{6}$/.test(code)?code:fragment(raw).match(/^#code=(\d{6})$/)?.[1];
    }
    async function submit(){
      if(root.hasAttribute('aria-busy'))return;
      const code=digits();
      if(code){
        field.value=code;
        await act(root,()=>FarmTogether.previewCode(code,root));
        // A correction typed while the server was checking the previous
        // digits should work just like the first six keystrokes.
        if(root.isConnected&&modal.open&&field.value!==code){
          hint.textContent='';
          const corrected=digits();
          if(corrected&&corrected!==code)submit();
        }else if(document.activeElement===field&&hint.textContent){
          // Let the next digit replace the rejected code, without stealing
          // focus from a player who already dismissed the keyboard.
          field.select();
        }
        return;
      }
      const raw=field.value.trim();
      if(fragment(raw))return link(raw);
      hint.textContent='Check the six digits or paste the full invitation link.';
      field.focus();field.select();
    }
    field.onkeydown=e=>{
      if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit();}
    };
    field.oninput=e=>{
      if(e.isComposing||root.hasAttribute('aria-busy'))return;
      hint.textContent='';
      if(digits())submit();
    };
    field.value=initial;
    if(digits())submit();
    else field.focus();
    return root;
  }
  function request(ticket){
    const root=sheet('Join Ancestral',text('Ask the person who invited you to approve this device.')+
      fine('You’ll get a link to send back in the same conversation.'),[
      ['Request access',()=>act(root,async()=>{
        const result=await api('trust-claim',{ticket});
        if(!root.isConnected)return;
        const page=sheet('Reply to '+result.from,text('For '+result.name)+
          fine('Copy this link into a reply to the original '+(result.channel==='email'?'email':'text')+'. After '+result.from+' confirms your reply, check your key.')+
          '<textarea aria-label="Reply link" class="porch-box" readonly rows="4"></textarea>',[
            ['Copy reply link',()=>copy(page.querySelector('textarea')),'trust-copy'],
            ['Check my key',()=>FarmFamilyKeys.open(),'keys-retry']]);
        page.querySelector('textarea').value=base+'#approve='+ticket+'.'+result.proof;
      }),'trust-claim'],back]);
  }
  function approve(ticket,proof){
    const page=sheet('Check reply',text('Checking the invitation on this device.'),[back]);
    act(page,async()=>{
      const info=await check();
      if(!page.isConnected)return;
      const row=info.linked&&info.invites.find(r=>r.ticket===ticket&&r.status==='requested');
      if(!row)throw Error('Open this reply on the device that sent the invitation, while the request is still active.');
      const root=sheet('Confirm '+row.name,text(row.contact)+fine('Compare the actual sender address in Messages or email with the address above. Reject forwarded links.')+
        '<label class="trust-check"><input type="checkbox">The reply came from this address in our original conversation.</label>',[
          ['Approve device',()=>act(root,async()=>{
            if(!root.querySelector('input').checked)throw Error('Check the sender before approving.');
            await api('trust-confirm',{ticket,proof,checked:true});
            if(root.isConnected)sheet('Device linked',text(row.name+' can now tap Check my key on their device.'),[back]);
          }),'trust-confirm'],back]);
    });
  }
  // Keep the invitation in the URL fragment. The download pages never
  // need a claim ticket, phone number or proof. Keep older links readable.
  function fragment(raw){
    const match=/(?:^|\s)(?:https:\/\/(?:ld0\.org|thedynamiclinker\.com)\/(?:ancestral\/invite|yhwh\/ios\/ancestral)\/)?(#(?:play|code|join|approve|porch)=[a-z0-9.]+)(?=\s|$)/.exec(raw);
    return match?.[1]||'';
  }
  function link(raw){
    const hash=fragment(raw);
    const play=/^#play=([a-f0-9]{32})[.]\d{6}$/.exec(hash);
    if(play)return FarmJoin.redeem(play[1]);
    if(/^#code=\d{6}$/.test(hash))return paste(hash.slice(6));
    if(FarmFamilyKeys.authorized()&&FarmTogether.openInvitation(raw))return;
    if(!FarmFamilyKeys.authorized()&&!/^#(?:join|approve)=/.test(hash)){
      const root=paste();
      root.querySelector('.porch-hint').textContent='Ask for a new invitation or enter a six-digit code.';
      return;
    }
    const match=/^#(?:join=([0-9a-f]{32})|approve=([0-9a-f]{32})\.([0-9a-f]{32}))$/.exec(hash);
    if(!match)return sheet('Check the link',text('Use a current Ancestral invitation or reply link. If this link came with a code, ask for a new invitation.'),[['Paste another link',paste,'keys-invite'],back]);
    if(match[1])request(match[1]);else approve(match[2],match[3]);
  }
  // Android shares open the same preview as pasted text. Never interrupt a
  // pending confirmation or navigate the WebView to a URL from the sender.
  function preview(raw){
    // After sending a message an Android sender may still have the
    // read-only invitation on screen when the matching reply arrives.
    const draft=modal.querySelector('textarea[aria-label="Invitation text"][readonly]');
    const reply=fragment(raw).match(/^#approve=([0-9a-f]{32})[.][0-9a-f]{32}$/);
    const entering=modal.querySelector('.invite-entry')&&!modal.querySelector('[aria-busy]');
    if(modal.open&&!entering&&!(draft&&reply&&fragment(draft.value)==='#join='+reply[1]))
      return toast('Close this page and open the invitation again.');
    link(raw);
  }
  return {api,check,device,sheet,act,paste,copy,link,base,fragment,preview,invite,menu,profileFace,back};
})();
