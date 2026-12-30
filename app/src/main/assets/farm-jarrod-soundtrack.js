/* The old track IDs are keys to recordings already stored on this device.
   Playback uses only bundled music, the player's own files or the game score. */
'use strict';
window.FarmJarrodSoundtrack=(()=>{
  const tracks={
    chrono:[['wR91d9itVZ4','Crono’s Theme','main'],['_4RVVLK12MA','Lucca’s Theme','lucca'],
      ['q7229hdxcSM','Frog’s Theme','frog']],
    mana:[['xgM9f0CSFe8','Fear of the Heavens']],
    earth:[['aooHvXEx0EI','Fourside']],
    iv:[['TQxKzwNbNP8','Lunar Whale']],
    v:[['jH-Pddk-_4w','Battle at the Big Bridge']],
    vi:[['GNhaltYk2qQ','Phantom Train']],
    vii:[['IYMTzLxGv3M','One-Winged Angel']],
    viii:[['D78wdfgAfOw','Balamb GARDEN']],
    ix:[['_xNYDJUndMA','Roses of May']],
    x:[['qdJFnBwIAWs','Hymn of the Fayth']]
  };
  const local=FarmJarrodAudio;
  function choices(g){
    const album=tracks[g.id];
    return [
      ...album.filter(([, ,file])=>file),
      ...album.filter(([id])=>local.has(id)).map(([id,title])=>['file-'+id,title+' · My audio']),
      ['score',g.tune+' · Ancestral']
    ];
  }
  function selected(g){
    const saved=FarmLife.get('jarrodMusic.'+g.id,''),items=choices(g);
    return items.find(([key])=>key===saved)||items[0];
  }
  function credit(g){return selected(g)[1];}
  function player(){
    return '<div class="jtv-deck"><select data-tracks aria-label="Soundtrack"></select>'+
      '<button class="life-option" type="button" data-choice="music">Play</button></div>'+
      '<div class="jtv-library"><button type="button" data-file></button><button type="button" data-remove hidden>Remove</button></div>';
  }
  function bundled(root,file,ended,fallback){
    const audio=document.createElement('audio');
    audio.hidden=true;audio.dataset.score='mute';audio.loop=true;
    audio.src='six-music/'+file+'.opus';root.prepend(audio);
    const visible=()=>root.isConnected&&modal.open&&!document.hidden;
    const watch=new MutationObserver(()=>{if(!visible())stop();});
    const hidden=()=>{if(document.hidden)stop();};
    let closed=false;
    function stop(){
      if(closed)return;
      closed=true;watch.disconnect();
      document.removeEventListener('visibilitychange',hidden);
      window.removeEventListener('pagehide',stop);
      audio.onpause=null;audio.pause();audio.removeAttribute('src');audio.load();audio.remove();
      ended();
    }
    watch.observe(modal,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
    document.addEventListener('visibilitychange',hidden);
    window.addEventListener('pagehide',stop);
    audio.onpause=stop;
    audio.play().catch(error=>{
      if(closed)return;
      stop();
      if(visible()&&error.name!=='NotAllowedError')fallback();
    });
    return stop;
  }
  function start(root,g,score){
    const select=root.querySelector('[data-tracks]'),toggle=root.querySelector('[data-choice=music]'),
      file=root.querySelector('[data-file]'),remove=root.querySelector('[data-remove]');
    let stop=null,confirmRemove=false;
    // A game without a bundled recording still has its original file slot.
    const trackId=()=>select.value==='score'?tracks[g.id][0][0]:select.value.replace(/^file-/,'');
    function label(){
      toggle.textContent=stop?'Stop':'Play';
      toggle.setAttribute('aria-label',stop?'Stop music':'Play music');
      confirmRemove=false;
      remove.textContent='Remove';
      const has=local.has(trackId());
      file.hidden=select.value==='score'&&tracks[g.id].length>1;
      file.textContent=has?'Replace my audio':'Use my own audio';
      remove.hidden=!has||file.hidden;
    }
    function list(key){
      select.replaceChildren(...choices(g).map(([id,title])=>new Option(title,id)));
      select.value=key;
      label();
    }
    function ended(){stop=null;label();}
    function original(){
      select.value='score';
      if(FarmHomeMusic.play(root,score(),{external:true,onStop:ended}))stop=()=>FarmHomeMusic.stop();
      label();
    }
    function listen(){
      const key=select.value;
      stop?.();
      if(key==='score')return original();
      if(key.startsWith('file-'))stop=local.play(root,trackId(),ended);
      else stop=bundled(root,tracks[g.id].find(([id])=>id===key)[2],ended,original);
      label();
    }
    function choose(key){
      FarmLife.set('jarrodMusic.'+g.id,key);
      list(key);
    }
    select.onchange=()=>{choose(select.value);listen();};
    toggle.onclick=()=>stop?stop():listen();
    file.onclick=()=>{
      if(confirmRemove)return label();
      const id=trackId();
      stop?.();
      local.choose(root,id,()=>{
        if(trackId()===id)choose('file-'+id);
        else list(select.value);
      });
    };
    remove.onclick=()=>{
      const id=trackId();
      if(!confirmRemove){
        stop?.();
        confirmRemove=true;
        file.textContent='Cancel';
        remove.textContent='Remove my audio?';
        return;
      }
      local.remove(id);choose(tracks[g.id].some(([key,,track])=>key===id&&track)?id:'score');
    };
    list(selected(g)[0]);listen();
  }
  return {credit,player,start};
})();
