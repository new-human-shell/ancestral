/* Private recordings live outside the story save. Only an existence flag
   goes in localStorage so the song menu can be built synchronously. */
'use strict';
window.FarmJarrodAudio=(()=>{
  const cache=new Map();
  const key=id=>'ancestral.jarrod-audio.'+JSON.stringify([FarmLife.keyFor(FarmLife.profile,FarmLife.visiting),id]);
  let active,picking;
  function saved(k){
    try{return localStorage.getItem(k)==='1';}catch{return false;}
  }
  function has(id){
    const k=key(id);
    return cache.has(k)?!!cache.get(k):saved(k);
  }
  // Read, replace or delete a single Blob. A successful put is only durable
  // after its transaction completes (quota errors can arrive on commit).
  function stored(k,blob){
    return new Promise((resolve,reject)=>{
      const open=indexedDB.open('ancestral.jarrod-audio',1);
      open.onupgradeneeded=()=>open.result.createObjectStore('tracks');
      open.onerror=reject;
      open.onsuccess=()=>{
        const db=open.result;
        try{
          const tx=db.transaction('tracks',blob===undefined?'readonly':'readwrite');
          const store=tx.objectStore('tracks');
          const req=blob===undefined?store.get(k):blob===null?store.delete(k):store.put(blob,k);
          tx.oncomplete=()=>resolve(req.result);
          tx.onabort=reject;
        }catch(err){reject(err);}
        finally{db.close();}
      };
    });
  }
  function release(audio){
    audio.onerror=audio.onloadedmetadata=audio.onended=audio.onpause=null;
    const url=audio.getAttribute('src');
    audio.pause();audio.remove();
    if(url){audio.removeAttribute('src');audio.load();URL.revokeObjectURL(url);}
  }
  function choose(root,id,onReady,onDismiss){
    picking?.cancel();
    const k=key(id),input=document.createElement('input'),probe=document.createElement('audio');
    input.type='file';input.accept='audio/*';input.hidden=true;
    let timer;
    function cancel(accepted=false){
      clearTimeout(timer);input.remove();release(probe);
      if(picking?.cancel===cancel)picking=null;
      if(accepted!==true&&root.isConnected)onDismiss?.();
    }
    const current=()=>picking?.cancel===cancel&&root.isConnected&&modal.open&&key(id)===k;
    function invalid(){
      if(current())toast('Choose an audio file this device can play.');
      cancel();
    }
    picking={k,cancel};
    input.oncancel=cancel;
    input.onchange=()=>{
      const file=input.files?.[0];
      input.remove();
      if(!file||!current())return cancel();
      if(!file.size||file.type&&!file.type.startsWith('audio/'))return invalid();
      // Validate before replacing an existing take. Slicing drops the file name.
      const blob=file.slice(0,file.size,file.type);
      probe.onerror=invalid;
      probe.onloadedmetadata=async()=>{
        clearTimeout(timer);release(probe);
        if(!current())return cancel();
        if(active?.k===k)active.stop();
        cache.set(k,blob);
        try{
          await stored(k,blob);
          if(cache.get(k)===blob&&!saved(k)){
            try{localStorage.setItem(k,'1');}
            catch(err){await stored(k,null);throw err;}
          }
        }catch{
          if(current())toast('Storage unavailable. This recording will work for this session only.');
        }
        const ready=current();cancel(ready);
        if(ready)onReady();
      };
      timer=setTimeout(invalid,20000);
      probe.preload='metadata';probe.src=URL.createObjectURL(blob);
    };
    root.append(input);input.click();
  }
  function play(root,id,onStop){
    active?.stop();
    const k=key(id),audio=document.createElement('audio');
    const visible=()=>audio.isConnected&&modal.open&&key(id)===k;
    const watch=new MutationObserver(()=>{if(!visible())stop();});
    const hidden=()=>{if(document.hidden)stop();};
    let done=false;
    function stop(){
      if(done)return;
      done=true;active=null;watch.disconnect();
      document.removeEventListener('visibilitychange',hidden);
      window.removeEventListener('pagehide',stop);
      release(audio);onStop?.();
    }
    function fail(error){
      if(done)return;
      if(visible())toast(error?.name==='NotAllowedError'?'Tap Play again to hear this recording.':
        'This recording couldn’t play. Try choosing the file again.');
      stop();
    }
    active={k,stop};
    audio.hidden=true;audio.dataset.score='mute';root.prepend(audio);
    audio.onended=audio.onpause=stop;audio.onerror=fail;
    watch.observe(modal,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
    document.addEventListener('visibilitychange',hidden);
    window.addEventListener('pagehide',stop);
    async function start(){
      const blob=cache.has(k)?cache.get(k):await stored(k);
      if(done||!visible()||document.hidden)return stop();
      // Retain the Blob for a synchronous retry on gesture-only WebViews.
      cache.set(k,blob);
      if(!blob){
        try{localStorage.removeItem(k);}catch{}
        return fail();
      }
      audio.src=URL.createObjectURL(blob);
      await audio.play();
    }
    start().catch(fail);
    return stop;
  }
  function remove(id){
    const k=key(id),persisted=saved(k);
    if(picking?.k===k)picking.cancel();
    cache.set(k,null);
    if(active?.k===k)active.stop();
    try{localStorage.removeItem(k);}catch{}
    return stored(k,null).catch(()=>{
      if(persisted)toast('Couldn’t clear the saved recording on this device.');
    });
  }
  return {has,choose,play,remove};
})();
