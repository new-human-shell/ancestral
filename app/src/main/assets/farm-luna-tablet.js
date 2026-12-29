/* The local story and a signed-in session are separate on a Wi-Fi tablet.
   A guardian's phone belongs only on the local family card. It is never a
   mailbox login, developer seat, session id, URL parameter or game save. */
'use strict';
window.FarmLunaTablet=(()=>{
  const {sheet,act,signIn}=FarmTrust;
  const {portrait,fine,text}=FarmPage;
  const phone=FarmPhoneNumbers.canonical;
  const card=id=>people().find(p=>!p.pet&&p.name.trim().toLowerCase().split(/[ (]/)[0]===id);
  const contact=()=>phone(card('luna')?.phone);
  const field='<div class="kin-form trust-form"><label>Guardian’s phone for Luna (optional)'+
    '<input type="tel" name="guardian" autocomplete="off" maxlength="80" placeholder="Mobile number"></label></div>';
  function prefill(root,number='',info){
    const input=root.querySelector('[name=guardian]');
    const previous=contact();
    input.value=number||phone(card('mei')?.phone)||phone(info?.invites?.find(row=>
      row.role==='mei'&&['claimed','offline'].includes(row.status))?.contact)||previous;
    const note=root.querySelector('.guardian-hint')||document.createElement('small');
    note.className='guardian-hint';input.parentNode.after(note);
    function update(){
      const next=phone(input.value);
      note.textContent=previous&&next&&previous!==next?'This replaces Luna’s saved number ending in '+previous.slice(-4)+'.':
        'Saved on Luna’s family card here. Mei’s card and inbox stay separate.';
    }
    input.oninput=()=>{input.dataset.edited='true';update();};update();
  }
  function number(root){
    const raw=root.querySelector('[name=guardian]').value.trim();
    const value=phone(raw);
    if(raw&&!value)throw Error('Check the guardian’s phone number.');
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
    if(!FarmFamilyKeys.authorized())return signIn();
    if(FarmLife.visiting||FarmTogether.active())return toast('Finish the current visit before changing players.');
    const root=sheet('Luna’s tablet',face()+fine('Play offline or sign in to join your family.')+field,[
      ['Play as Luna',()=>act(root,()=>{
        store(number(root));FarmKin.start('luna');
      }),'luna-play','ABC House · No sign-in needed'],
      ['Sign in',signIn,'luna-signin','Join a shared world'],
      ['Save contact only',()=>act(root,()=>{
        const guardian=number(root);
        if(!guardian)throw Error('Enter a guardian’s phone number first.');
        store(guardian);closeModal();toast('Luna’s contact saved.');
      }),'luna-save','Keep my current player']
    ]);
    prefill(root,value);
  }
  return {setup,contact,field,prefill,number,store};
})();
