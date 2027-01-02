/* The Home Screen app shares a browser subscription with Mail and game
   invitations. Only the revocable unread-ID key goes to the worker. */
'use strict';
window.FarmWhatPush=(()=>{
  const slot='ancestral.what-bell.v1',cacheName='ancestral-what-push';
  const marker=reg=>new URL('./what-bell',reg.scope).href;
  const supported=()=>window.AncestralNative?.platform==='web'&&!AncestralNative.linux&&
    !window.PorchNative&&!window.AncestralMail&&location.protocol==='https:'&&
    !!(navigator.serviceWorker&&window.PushManager&&window.Notification&&window.caches);
  const current=()=>FarmTogether.familyCacheId();
  function saved(){
    try{return JSON.parse(localStorage.getItem(slot))||{};}catch{return {};}
  }
  const enabled=(view=current())=>!!(supported()&&view&&saved().view===view&&Notification.permission==='granted');
  const changed=()=>window.dispatchEvent(new Event('ancestral-what-alerts'));
  const publicKey=sub=>btoa(String.fromCharCode(...new Uint8Array(sub?.options?.applicationServerKey)))
    .replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  let generation=0,checked='',tap='',message=0;
  async function detach(token){
    const reg=await navigator.serviceWorker.getRegistration();
    if(!reg)return;
    const cache=await caches.open(cacheName),url=marker(reg),item=await (await cache.match(url))?.json();
    if(item?.token!==token)return;
    await cache.delete(url);
    await cache.delete(url+'/'+token);
    if(reg.getNotifications)for(const n of await reg.getNotifications())
      if(n.tag.startsWith('what:'+token+':'))n.close();
    // Never unsubscribe a different channel or a shared endpoint.
    if(await FarmFoosball.hasBell()||
       await (await caches.open('ancestral-mail-push')).match(new URL('./mail-bell',reg.scope).href))return;
    const sub=await reg.pushManager.getSubscription();
    if(sub&&publicKey(sub)===item.public&&!await cache.match(url)&&!saved().token)await sub.unsubscribe();
  }
  function clear(view){
    if(!supported())return;
    const old=saved();
    if(view&&old.view&&view!==old.view)return;
    ++generation;tap=checked='';
    if(!old.token)return;
    localStorage.removeItem(slot);
    if(old.view===current()){
      try{FarmTogether.what('what-bell',{endpoint:null}).catch(()=>{});}catch{}
    }
    return detach(old.token).catch(()=>{});
  }
  async function configure(on,view){
    if(!supported()||!view||view!==current())throw Error('Reopen What? to change alerts.');
    if(!on){await clear(view);changed();return;}
    const id=FarmTogether.worldId();
    if(!/^[a-f0-9]{32}$/.test(id))throw Error('Reconnect to family play first.');
    const request=++generation;
    const active=()=>request===generation&&view===current();
    if(await Notification.requestPermission()!=='granted')throw Error('Allow notifications in your browser settings.');
    const reg=await navigator.serviceWorker.getRegistration();
    if(!reg?.active||!reg.pushManager)throw Error('Wait for Ancestral to finish installing, then try again.');
    if(!active())return;
    const {public:key}=await FarmTogether.what('what-bell-key');
    const bytes=Uint8Array.from(atob(key.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
    const manager=reg.pushManager,old=await manager.getSubscription();
    if(!active())return;
    if(old&&publicKey(old)!==key)throw Error('Turn off the porch bell before enabling What? notifications.');
    const sub=old||await manager.subscribe({userVisibleOnly:true,applicationServerKey:bytes});
    if(!active())return;
    const {alertKey,latest}=await FarmTogether.what('what-bell',{endpoint:sub.endpoint,public:key});
    if(!active())return;
    if(!/^[a-f0-9]{64}$/.test(alertKey)||!Number.isSafeInteger(latest)||latest<0)throw Error('Could not turn on What? notifications.');
    const token=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
    const cache=await caches.open(cacheName);
    if(!active())return;
    localStorage.setItem(slot,JSON.stringify({view,token}));
    try{
      await cache.put(marker(reg),new Response(JSON.stringify({id,token,key:alertKey,public:key,latest})));
    }catch(e){
      if(active())clear(view);
      throw e;
    }
    if(!active()||saved().token!==token){await detach(token);return;}
    checked=token;changed();
  }
  // A click carries a random local identifier, never a credential. Wait
  // for the original account to complete an authenticated family sync.
  function sync(view){
    if(!supported()||!view||view!==current())return;
    const old=saved();
    if(!old.token)return;
    if(old.view!==view||Notification.permission!=='granted'){clear(old.view);changed();return;}
    if(tap===old.token){
      tap='';
      window.FarmWhat?.openAlert(view,message);
    }
    if(checked===old.token)return;
    checked=old.token;
    (async()=>{
      const reg=await navigator.serviceWorker.getRegistration();
      if(!reg?.active)return;
      const item=await (await (await caches.open(cacheName)).match(marker(reg)))?.json();
      const sub=await reg.pushManager.getSubscription();
      if(saved().token!==old.token||view!==current())return;
      if(item?.token!==old.token||!sub){await clear(view);changed();}
    })().catch(()=>{checked='';});
  }
  function open(token,number=0){
    if(token&&saved().token===token){tap=token;message=Number.isSafeInteger(number)&&number>0?number:0;sync(current());}
  }
  function link(){
    const match=/^#what=([a-f0-9]{32})(?:[.]([1-9][0-9]{0,15}))?$/.exec(location.hash);
    if(!match)return;
    history.replaceState(null,'',location.pathname+location.search);
    open(match[1],Number(match[2]));
  }
  if(supported()){
    navigator.serviceWorker.addEventListener('message',e=>{
      if(e.data?.type==='what-open')open(e.data.token,e.data.number);
      if(e.data?.type==='what-revoked'&&e.data.token&&e.data.token===saved().token){
        localStorage.removeItem(slot);tap=checked='';changed();
      }
    });
    window.addEventListener('hashchange',link);
    window.addEventListener('storage',e=>{if(e.key===slot)changed();});
    link();
  }
  return {supported,enabled,configure,clear,sync,hasBell:()=>supported()&&!!saved().token};
})();
