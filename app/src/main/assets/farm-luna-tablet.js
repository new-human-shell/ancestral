/* A story and a two-player invitation are both available on a Wi-Fi tablet.
   A guardian's phone belongs only on the local family card. It is never a
   mailbox login, developer seat, session id, URL parameter or game save. */
'use strict';
window.FarmLunaTablet=(()=>{
  const {sheet,act,paste,copy}=FarmTrust;
  const {portrait,fine,text}=FarmPage;
  const phone=FarmPhoneNumbers.canonical;
  const line='Ancestral Luna v1';
  const record=raw=>String(raw).trim().match(/^Ancestral Luna v1(?: (\+[1-9]\d{6,14}))?$/m);
  const card=id=>people().find(p=>!p.pet&&p.name.trim().toLowerCase().split(/[ (]/)[0]===id);
  const contact=()=>phone(card('luna')?.phone);
  const field='<div class="kin-form trust-form"><label>Guardian’s phone for Luna (optional)'+
    '<input type="tel" name="guardian" autocomplete="off" maxlength="80" placeholder="Mei’s number or setup code"></label></div>';
  function prefill(root,number='',info){
    const input=root.querySelector('[name=guardian]');
    const previous=contact();
    input.value=number||phone(card('mei')?.phone)||phone(info?.invites?.find(row=>
      row.role==='mei'&&['claimed','offline'].includes(row.status))?.contact)||previous;
    const note=document.createElement('small');
    input.parentNode.after(note);
    function update(){
      const next=record(input.value)?.[1]||phone(input.value);
      note.textContent=previous&&next&&previous!==next?'This replaces Luna’s saved number ending in '+previous.slice(-4)+'.':
        'Saved on Luna’s family card here. Mei’s card and inbox stay separate.';
    }
    input.oninput=update;update();
  }
  function number(root){
    const raw=root.querySelector('[name=guardian]').value.trim();
    const value=record(raw)?.[1]||phone(raw);
    if(raw&&!value)throw Error('Check the guardian’s number or paste the full setup code.');
    return value;
  }
  function store(value){
    if(!value||value===contact())return;
    const current=card('luna');
    if(!current&&state.members.length>=2000)throw Error('Your family book is full.');
    const old=current?.phone;
    if(current)current.phone=value;
    else state.members.push(person({...Homestead.actor('luna'),age:3,relation:'Child',phone:value},uid()));
    if(!save()){
      if(current)current.phone=old;else state.members.pop();
      throw Error('Couldn’t save Luna’s contact on this device.');
    }
  }
  const face=()=>'<div class="porch-pair">'+portrait('luna')+'</div>';
  function setup(value=''){
    if(FarmLife.visiting||FarmTogether.active())return toast('Finish the current visit before changing players.');
    const root=sheet('Luna’s tablet',face()+field+fine('Play offline with a separate story on this tablet, or paste an invitation to walk together.'),[
      ['Play as Luna',()=>act(root,()=>{
        store(number(root));FarmKin.start('luna');
      }),'luna-play','ABC House · No sign-in needed'],
      ['Use an invitation',paste,'luna-paste','Paste the whole message'],
      ['Save contact only',()=>act(root,()=>{
        const guardian=number(root);
        if(!guardian)throw Error('Enter a guardian’s phone number first.');
        store(guardian);closeModal();toast('Luna’s contact saved.');
      }),'luna-save','Keep my current player']
    ]);
    prefill(root,value);
  }
  function receive(raw){
    const match=record(raw);
    if(!match||String(raw).includes('#porch='))return false;
    setup(match[1]);return true;
  }
  const sharing=()=>contact()?'<label class="trust-check"><input type="checkbox" data-share-guardian>'+
    'Include the guardian’s number ending in '+contact().slice(-4)+' in this private message. Only send to a trusted tablet.</label>':'';
  const code=root=>line+(root.querySelector('[data-share-guardian]')?.checked&&contact()?' '+contact():'');
  const instructions='On the tablet, open Ancestral → Luna → Use an invitation. Paste this whole message.';
  function offline(){
    const root=sheet('Luna’s invitation',text('Play offline on a tablet. No sign-in, SIM or network needed.')+sharing()+
      '<textarea class="porch-box" readonly aria-label="Tablet invitation" rows="4"></textarea>',[
      (window.PorchNative?.share||navigator.share)&&['Share invitation',()=>{
        if(window.PorchNative?.share)PorchNative.share(field.value);
        else navigator.share({text:field.value}).catch(()=>field.select());
      },'luna-share'],
      ['Copy invitation',()=>copy(field),'luna-copy'],['Done',closeModal,'luna-done']
    ]);
    const field=root.querySelector('textarea');
    root.onchange=()=>{field.value=instructions+'\n'+code(root);};root.onchange();
  }
  function invite(info){
    if(FarmLife.visiting)return;
    const root=sheet('Invite Luna',face()+field+fine('Send a private invitation to her tablet. Her number stays here unless you include it in the message.'),[
      ['Walk together',()=>act(root,()=>{store(number(root));FarmTogether.inviteLuna();}),'luna-pair','Share a two-player garden and letters'],
      ['Offline invitation',()=>act(root,()=>{store(number(root));offline();}),'luna-offline','Play as Luna on the tablet'],
      ['Cancel',closeModal,'luna-cancel']
    ]);
    prefill(root,'',info);
  }
  function preview(raw){
    if(modal.open)return toast('Close this page and share the invitation again.');
    if(!FarmTogether.openInvitation(raw)&&!receive(raw))toast('Share the whole Ancestral invitation.');
  }
  return {setup,invite,receive,preview,contact,field,prefill,number,store,sharing,code,instructions,record};
})();
