/* A key is an invitation to the fictional shared house, not access to a
 * contact backup, a real location, or anyone else's mailbox. The existing
 * authenticated Ancestral relay carries a digest; SMS carries the secret. */
'use strict';
window.FarmKeys=(()=>{
  const storage='ancestral.farm.house-key.v1',prefix='[Ancestral house key v1]';
  const roles=['jason','mei','ramya'];
  let key=null;
  try{const saved=JSON.parse(localStorage.getItem(storage));if(saved&&roles.includes(saved.role))key=saved;}catch{}
  const phone=raw=>{
    const v=String(raw||'').replace(/[().\s-]/g,'');
    return /^\+[1-9]\d{6,14}$/.test(v)?v:/^1\d{10}$/.test(v)?'+'+v:/^\d{10}$/.test(v)?'+1'+v:'';
  };
  const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
  async function digest(token){return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))));}
  function eligible(person){return roles.includes(FarmDay.role(state.profile))&&roles.includes(FarmDay.role(person))&&!!phone(person.phone);}
  async function issue(person){
    if(!eligible(person))throw Error('Household keys are for Jason, Mei and Ramya.');
    const peer=phone(person.phone),role=FarmDay.role(person);
    const account=await Inbox.houseRequest('status');
    if(!account.phone)throw Error('Set up your number in Messages first.');
    const token=hex(crypto.getRandomValues(new Uint8Array(16)));
    const body=prefix+' '+role+' '+await digest(token);
    await Inbox.houseRequest('send',{peer,body,clientId:'house-'+uid()});
    return {token,sender:phone(account.phone),role};
  }
  async function redeem(sender,code){
    const peer=phone(sender),token=String(code||'').trim().toLowerCase().replace(/\s/g,'');
    if(!peer||!/^[0-9a-f]{32}$/.test(token))throw Error('Enter the sender’s number and the 32-character key from their SMS.');
    const account=await Inbox.houseRequest('status');
    if(!account.phone)throw Error('Set up your number in Messages first.');
    const proof=await digest(token);
    let before;
    for(let page=0;page<20;page++){
      const result=await Inbox.houseRequest('thread',before?{peer,before}:{peer});
      for(const m of result.messages||[]){
        if(m.from!==peer||m.to!==account.phone)continue;
        const match=String(m.body).match(/^\[Ancestral house key v1\] (jason|mei|ramya) ([a-f0-9]{64})$/);
        if(match&&match[2]===proof){
          const granted={role:match[1],sender:peer,account:account.phone};
          localStorage.setItem(storage,JSON.stringify(granted));key=granted;return granted;
        }
      }
      if(!result.nextBefore)break;before=result.nextBefore;
    }
    throw Error('No matching house key from that number. Check the SMS or ask for a new invitation.');
  }
  function showRedeem(){
    showModal('House key','farm-house-key','<p>Paste the key from a household invitation. The key must also match the invitation sent to your Ancestral inbox.</p>'+input('sender','Sender phone number','','+1 …','tel',true,80)+input('key','House key','','32 characters','text',true,64)+'<p role="status" id="key-status"></p>'+foot('Unlock house'),async values=>{
      const status=modal.querySelector('#key-status'),submit=modal.querySelector('button[type=submit]');submit.disabled=true;status.textContent='Checking key…';
      try{const result=await redeem(values.get('sender'),values.get('key'));closeModal();toast('Rabbit’s Howse is unlocked for '+result.role+'.');FarmDay.visit();}
      catch(e){if(status.isConnected){status.textContent=e.message;submit.disabled=false;}}
    });
  }
  // Clock previews cannot get an uninvited visitor through the door at night.
  function guestHours(date=new Date()){const min=date.getHours()*60+date.getMinutes();return min>=405&&min<1230;}
  function canEnter(privateKey=false,date=new Date()){
    return privateKey||(guestHours(date)&&!FarmDay.time().bedtime);
  }
  return {eligible,issue,redeem,showRedeem,held:()=>key,canEnter,guestHours};
})();
