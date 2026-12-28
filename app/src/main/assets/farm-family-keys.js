/* The household is rooted in one explicitly trusted device. No bearer key,
   contact or code belongs in a story save, invitation URL or shared world. */
'use strict';
window.FarmFamilyKeys=(()=>{
  const slot='ancestral.family-device.v1',base='https://ld0.org/yhwh/ios/ancestral/';
  const names={jason:'Jason',mei:'Mei',ramya:'Ramya'},digits=/^[0-9a-f]{32}$/;
  const {show,text,fine,portrait}=FarmPage;
  let panel,busy=false;
  const device=()=>{
    let key=localStorage.getItem(slot);
    if(!/^[a-f0-9]{64}$/.test(key||'')){
      key=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
      localStorage.setItem(slot,key);
    }
    return key;
  };
  function sheet(title,content,actions){
    panel=show(title,content+'<small class="porch-hint" role="status"></small>',actions,'porch');
    return panel;
  }
  function hint(message){
    const line=panel?.isConnected&&panel.querySelector('.porch-hint');
    if(line)line.textContent=message;
  }
  async function act(fn){
    if(busy)return;
    const before=panel;busy=true;hint('Checking…');
    try{await fn();}
    catch(e){hint(e.message||'Try again.');}
    finally{busy=false;if(before===panel&&panel?.querySelector('.porch-hint')?.textContent==='Checking…')hint('');}
  }
  async function api(op,extra={}){
    let response;
    const key=device();
    try{response=await FarmTogether.transport({id:'0'.repeat(32),key,op:'family-'+op,family:true,...extra});}
    catch{throw Error('Couldn’t reach the family service. Check your connection.');}
    if(response.code!==200){
      const error=Error(response.body?.error||'The family service is unavailable.');
      error.code=response.code;throw error;
    }
    return response.body;
  }
  const back=['Back to keys',()=>open(),'keys-back'];
  const face=role=>'<div class="porch-pair">'+portrait(role)+'</div>';
  const field=(label,attrs)=>'<label class="kin-form">'+label+'<input '+attrs+'></label>';
  const join=['Use a text invitation',()=>paste(),'keys-invite'];
  function paste(){
    const root=sheet('Your invitation',text('Paste the link from the text. You’ll enter the eight digits separately.')+
      field('Invitation link','type="url" autocomplete="off" maxlength="512" placeholder="https://ld0.org/…"'),[
        ['Continue',()=>{
          const id=/#family=([a-f0-9]{32})(?![a-f0-9])/.exec(root.querySelector('input').value)?.[1];
          if(!id)return hint('Paste the link from the invitation.');
          prove(id);
        },'keys-read'],back]);
  }
  function prove(ticket){
    if(!digits.test(ticket))return paste();
    const page=sheet('Check your text',text('Enter the eight digits Jason texted to your number. The code works once, for ten minutes.')+
      field('Code','type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="9" placeholder="0000 0000"'),[
        ['Verify this device',()=>act(async()=>{
          const code=page.querySelector('input').value.replace(/\s/g,'');
          if(!/^\d{8}$/.test(code))throw Error('Type all eight digits.');
          const info=await api('prove',{ticket,code});
          if(panel===page&&page.isConnected)connected(info);
        }),'keys-prove'],back]);
  }
  function setup(){
    const here=sheet('Organizer setup',text('Only Jason’s trusted device can assign characters. This is the public fingerprint of this installation.'),[back]);
    act(async()=>{
      const {fingerprint}=await api('ready');
      if(here!==panel||!here.isConnected)return;
      const root=sheet('Organizer setup',text('On Jason’s device, register this fingerprint with the family service, then check the key again.')+
        '<textarea class="porch-box" rows="4" aria-label="Public device fingerprint" readonly></textarea>'+
        fine('Keep this installation. Clearing its storage changes the fingerprint. Never register a fingerprint someone sent you.'),[
        ['Select fingerprint',()=>root.querySelector('textarea').select(),'keys-copy'],
        ['Check my key',()=>open(),'keys-retry'],back]);
      root.querySelector('textarea').value=fingerprint;
    });
  }
  function draft({ticket,code,phone,role}){
    const link=base+'#family='+ticket;
    const line='Ancestral · Play as '+names[role]+'. Open this link or paste it into Phone → Keys. '+link+
      '\nCode '+code+' expires in 10 minutes. Don’t forward this text.';
    const page=sheet('Text '+names[role],face(role)+text('To '+phone)+fine('Send only to the assigned number. The link alone will not work.')+
      '<textarea aria-label="Invitation text" readonly class="porch-box" rows="5"></textarea>',[
        ['Open Messages',()=>{
          if(window.PorchNative?.draft)PorchNative.draft(phone,line);
          else location.href='sms:'+phone+(/iPad|iPhone/.test(navigator.userAgent)?'&':'?')+'body='+encodeURIComponent(line);
        },'keys-text'],
        ['Select text',()=>page.querySelector('textarea').select(),'keys-select'],back]);
    page.querySelector('textarea').value=line;
  }
  function assign(role,record){
    const p=state.members.find(m=>m.phone&&!m.pet&&FarmDay.role(m)===role);
    const existing=record.phone;
    const title=names[role];
    const root=sheet(title+'’s number',face(role)+field('Mobile with country code','type="tel" autocomplete="off" maxlength="26" placeholder="+1 555 123 4567"'+(existing?' readonly':''))+
      fine('Check the destination. Only this number and the character assignment go to the family service. You’ll send the text yourself.'),[
        [existing?'Link another device':'Prepare invitation',()=>act(async()=>{
          let phone=root.querySelector('input').value.replace(/[ ().-]/g,'');
          if(/^\d{10}$/.test(phone))phone='+1'+phone;
          else if(/^1\d{10}$/.test(phone))phone='+'+phone;
          if(!/^\+[1-9]\d{6,14}$/.test(phone))throw Error('Use a mobile number with country code.');
          const result=await api('invite',{role,phone});
          if(panel===root&&root.isConnected)draft(result);
        }),'keys-prepare'],
        record.waiting&&['Cancel pending text',()=>act(async()=>list(await api('cancel',{role}))),'keys-cancel'],
        existing&&['Remove assignment',()=>sheet('Remove '+title+'?',text('This signs out all of '+title+'’s devices, cancels invitations and clears their family letters. Their offline game stays on each device.'),[
          ['Remove and sign out',()=>act(async()=>list(await api('revoke',{role}))),'keys-revoke'],back]),'keys-remove'],back]);
    root.querySelector('input').value=existing||record.waiting||p?.phone||'';
  }
  function list(data){
    sheet('Family numbers',text('Choose who can play in your family world.'),[...data.seats.map(row=>[
      names[row.role],()=>assign(row.role,row),'keys-'+row.role,
      row.waiting?'Text pending · '+row.waiting:row.phone?row.phone+' · '+row.devices+' linked':'Assign a number'
    ]),back]);
  }
  function play(info,take=false){
    act(async()=>{
      try{await FarmTogether.familyEnter({...info,key:device()},take);}
      catch(e){
        if(e.code!==409)throw e;
        sheet('Already playing',text(names[info.as]+' is active elsewhere. Move control here and pause the other device?'),[
          ['Play here',()=>play(info,true),'keys-take'],back]);
      }
    });
  }
  function connected(info,pick){
    if(pick&&info.owner)return actListSoon(pick);
    const name=names[info.as],active=FarmTogether.familyActive();
    sheet('Family keys',face(info.as)+text('Linked to '+name)+fine('Your character, position and garden are shared while you play. Your personal files stay here.'),[
      [active?'Return to family':'Play as '+name,()=>active?FarmTogether.menu():play(info),'keys-play'],
      info.owner&&['Manage family numbers',()=>act(async()=>list(await api('list'))),'keys-manage'],
      active&&['Pause family play',FarmTogether.familyLeave,'keys-pause'],
      !info.owner&&['Sign out this device',()=>sheet('Remove key?',text('You’ll need a fresh text from Jason to link this device again.'),[
        ['Sign out',()=>act(async()=>{await api('logout');FarmTogether.familyLeave();localStorage.removeItem(slot);open();}),'keys-leave'],back]),'keys-logout']
    ]);
  }
  async function actListSoon(pick){
    const data=await api('list');
    assign(pick,data.seats.find(s=>s.role===pick));
  }
  function open(pick){
    if(FarmLife.visiting)return;
    const start=sheet('Family keys',fine('Link this device to your character.'),[join,['Organizer setup',setup,'keys-setup']]);
    act(async()=>{
      try{
        const info=await api('me');
        if(panel===start&&start.isConnected)await connected(info,pick);
      }catch(e){
        if(panel!==start||!start.isConnected)return;
        if(e.code===403||e.code===503)hint(e.code===503?'Jason’s first device still needs to be linked.':'Ask Jason for a text invitation.');
        else throw e;
      }
    });
  }
  function invitation(){
    const hash=location.hash,code=/^#family=([0-9a-f]{32})$/.exec(hash);
    if(!code&&hash!=='#family-keys')return;
    history.replaceState(null,'',location.pathname+location.search);
    if(code)prove(code[1]);else open();
  }
  window.addEventListener('load',invitation,{once:true});
  window.addEventListener('hashchange',invitation);
  return {open};
})();
