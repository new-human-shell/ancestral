/* Space Time. An offline receipt belongs only to this installation. Never
   include it or its credentials in a character, game export or motion packet.
   Live follows always require a separate, current check at the shared door. */
'use strict';
window.FarmAccess=(()=>{
  const slot='ancestral.space-access.v1',pin=slot+'.public';
  const slots={device:'ancestral.family-device.v1',wallet:'ancestral.air-wallet.v1'};
  const day=86400000,encoder=new TextEncoder();
  const read=k=>{try{return localStorage.getItem(k);}catch{return null;}};
  const privateKey=k=>{const s=read(slots[k]);return /^[a-f0-9]{64}$/.test(s||'')?s:undefined;};
  let lease=null,generation=0,state='locked',last=0;
  function status(){
    // familyActive verifies the current character against the joined seat.
    // An ordinary invitation can unlock Space Time without a developer key.
    if(window.FarmTogether?.familyActive()){
      if(FarmLife.role==='luna'||FarmLife.role==='mei'&&FarmTogether.playOnly())return 'family';
      if(!FarmTogether.playOnly()&&!FarmTogether.tabletActive())return 'developer';
    }
    if(lease&&lease.until>Date.now()&&lease.key===privateKey(lease.type))return lease.kind;
    return state;
  }
  function allowed(){
    const kind=status();
    if(kind==='developer')return ['jason','mei','ramya'].includes(FarmLife.role);
    return kind==='family'||kind==='subscription'||kind==='purchases';
  }
  function credentials(){
    if(!allowed()||!lease)return {};
    return {access:{[lease.type]:privateKey(lease.type)}};
  }
  function drop(){
    lease=null;
    try{localStorage.removeItem(slot);}catch{}
  }
  async function check(packet,publicKey,keys,online){
    const {grant,signature}=packet;
    if(typeof grant!=='string'||grant.length>1024||typeof signature!=='string'||!publicKey)return;
    const data=JSON.parse(grant),{scope,kind,type,subject,issued,until}=data;
    if(scope!=='space-time/v1'||!['developer','purchases','subscription'].includes(kind)||
       !['device','wallet'].includes(type)||!keys[type]||!Number.isSafeInteger(issued)||
       !Number.isSafeInteger(until)||issued>Date.now()+300000||until<=Date.now()||until-issued>day)return;
    // WebKit custom schemes can lack WebCrypto. Use the native CryptoKit
    // verifier there. With neither verifier, accept only the live reply.
    if(!crypto.subtle){
      const native=window.AncestralNative?.verifySpaceReceipt;
      if(native){
        if(await native(grant,signature,publicKey.x,publicKey.y,keys[type])!==true)return;
      }else if(!online)return;
    }
    else{
      const digest=await crypto.subtle.digest('SHA-256',encoder.encode(keys[type]));
      if(Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')!==subject)return;
      const key=await crypto.subtle.importKey('jwk',publicKey,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
      if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,
        Uint8Array.from(atob(signature),c=>c.charCodeAt(0)),encoder.encode(grant)))return;
    }
    return {kind,type,until,key:keys[type]};
  }
  async function refresh(){
    const id=++generation,keys={device:privateKey('device'),wallet:privateKey('wallet')};
    last=Date.now();
    if(!keys.device&&!keys.wallet){drop();state='locked';return status();}
    state='checking';
    if(!lease){
      try{
        const cached=await check(JSON.parse(read(slot)),JSON.parse(read(pin)),keys,false);
        if(id!==generation)return status();
        if(cached)lease=cached;
      }catch{} // Missing, damaged or obsolete. Ask for a new receipt.
    }
    if(id!==generation)return status();
    try{
      const {code,body}=await FarmTogether.transport({op:'space-access',id:'0'.repeat(32),key:'0'.repeat(64),access:keys});
      if(id!==generation)return status();
      if(code!==200||!body||!Object.hasOwn(body,'grant'))throw Error();
      if(body.grant===null){drop();state='locked';return status();}
      const verified=await check(body,body.public,keys,true);
      if(id!==generation)return status();
      if(!verified||privateKey(verified.type)!==verified.key){drop();state='locked';return status();}
      lease=verified;state='locked';
      // Only the authenticated transport can install or rotate a public key.
      if(crypto.subtle||window.AncestralNative?.verifySpaceReceipt)try{
        localStorage.setItem(pin,JSON.stringify(body.public));
        localStorage.setItem(slot,JSON.stringify({grant:body.grant,signature:body.signature}));
      }catch{}
    }catch{if(id===generation)state='offline';}
    return status();
  }
  window.addEventListener('load',refresh,{once:true});
  window.addEventListener('online',refresh);
  window.addEventListener('storage',e=>{
    if(!e.key||Object.values(slots).includes(e.key)||e.key===slot&&!e.newValue){lease=null;refresh();}
  });
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-last>60000)refresh();});
  return {allowed,credentials,refresh,status};
})();
