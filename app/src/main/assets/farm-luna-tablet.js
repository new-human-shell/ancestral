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
    const note=root.querySelector('.guardian-hint')||document.createElement('small');
    note.className='guardian-hint';input.parentNode.after(note);
    function update(){
      const next=record(input.value)?.[1]||phone(input.value);
      note.textContent=previous&&next&&previous!==next?'This replaces Luna’s saved number ending in '+previous.slice(-4)+'.':
        'Saved on Luna’s family card here. Mei’s card and inbox stay separate.';
    }
    input.oninput=()=>{input.dataset.edited='true';update();};update();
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
    const root=sheet('Luna’s tablet',face()+fine('Play offline or enter a code to walk together.')+field,[
      ['Play as Luna',()=>act(root,()=>{
        store(number(root));FarmKin.start('luna');
      }),'luna-play','ABC House · No sign-in needed'],
      ['Enter code or link',paste,'luna-paste','Join a walk or play offline'],
      ['Save contact only',()=>act(root,()=>{
        const guardian=number(root);
        if(!guardian)throw Error('Enter a guardian’s phone number first.');
        store(guardian);closeModal();toast('Luna’s contact saved.');
      }),'luna-save','Keep my current player']
    ]);
    prefill(root,value);
  }
  function receive(raw){
    if(/#(?:porch|join|approve)=/.test(raw))return false;
    const link=/^#story=(jason|mei|ramya|luna)$/.exec(FarmTrust.fragment(raw));
    const match=record(raw);
    if((match&&!link)||link?.[1]==='luna'){setup(match?.[1]);return true;}
    const story=String(raw).trim().match(/^Ancestral Story v1 (jason|mei|ramya)$/m);
    if(!story&&!link)return false;
    const role=(link||story)[1],name=FarmLife.names[role];
    if(FarmLife.visiting||FarmTogether.active()){
      toast('Finish the current visit before changing players.');return true;
    }
    sheet('Play as '+name,'<div class="porch-pair">'+portrait(role)+'</div>'+
      fine('Start or resume this story on this device. Your account and other stories stay separate.'),[
        ['Play as '+name,()=>FarmKin.start(role),'story-play'],['Maybe later',closeModal,'story-decline']]);
    return true;
  }
  const sharing=()=>contact()?'<label class="trust-check"><input type="checkbox" data-share-guardian>'+
    'Include the guardian’s number ending in '+contact().slice(-4)+' in this private message. Only send to a trusted tablet.</label>':'';
  const code=root=>line+(root.querySelector('[data-share-guardian]')?.checked&&contact()?' '+contact():'');
  const instructions='In Ancestral, tap Enter code or link on the first screen or under Phone → Keys. Paste this whole message.';
  function offline(role){
    const name=FarmLife.names[role],luna=role==='luna';
    const root=sheet('Invite '+name,'<div class="story-code">'+role.toUpperCase()+'</div>'+text('On the other device, tap Enter code or link and type '+role.toUpperCase()+' to play solo.')+fine('You can also share the invitation below.')+(luna?sharing():'')+
      '<textarea class="porch-box" readonly aria-label="Story invitation" rows="4"></textarea>',[
      (window.PorchNative?.share||navigator.share)&&['Share invitation',()=>{
        if(window.PorchNative?.share)PorchNative.share(field.value);
        else navigator.share({text:field.value}).catch(()=>field.select());
      },'luna-share'],
      ['Copy invitation',()=>copy(field),'luna-copy'],['Done',closeModal,'luna-done']
    ]);
    const field=root.querySelector('textarea');
    root.onchange=()=>{field.value='Play as '+name+' in Ancestral. '+instructions+'\n'+(luna?code(root):'Ancestral Story v1 '+role)+'\n'+FarmTrust.base+'#story='+role;};root.onchange();
  }
  return {setup,offline,receive,contact,field,prefill,number,store,sharing,code,instructions,record};
})();
