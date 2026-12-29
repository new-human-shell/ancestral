/* The TV borrows the record player's isolated YouTube surface. No remote
   requests while browsing the shelf. Only the original Ancestral cues ship. */
'use strict';
window.FarmJarrodSoundtrack=(()=>{
  const tracks={
    chrono:[['wR91d9itVZ4','Crono’s Theme'],['_4RVVLK12MA','Lucca’s Theme'],['q7229hdxcSM','Frog’s Theme']],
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
  function selected(g){
    const saved=FarmLife.get('jarrodMusic.'+g.id,'');
    return choices(g).find(([key])=>key===saved)||tracks[g.id][0];
  }
  function choices(g){
    return [...tracks[g.id],...tracks[g.id].filter(([id])=>local.has(id)).map(([id,title])=>['file-'+id,title+' · My audio']),
      ['score',g.tune+' · Ancestral']];
  }
  function credit(g){
    const [key,title]=selected(g);
    return title+(key==='score'||key.startsWith('file-')?'':' · YouTube');
  }
  function player(){
    return '<div class="jtv-deck"><select data-tracks aria-label="Soundtrack"></select>'+
      '<button class="life-option" type="button" data-choice="music">Play</button></div>'+
      '<section class="mix-record" hidden><div class="mix-stage"></div>'+
      '<div class="jtv-credit"><h3></h3><p></p><a target="_blank" rel="noopener noreferrer">YouTube ↗</a>'+
      '<button type="button">Stop</button></div></section>'+
      '<div class="jtv-library"><button type="button" data-file></button><button type="button" data-remove hidden>Remove</button></div>';
  }
  function start(root,g,score){
    const select=root.querySelector('[data-tracks]'),toggle=root.querySelector('[data-choice=music]'),
      file=root.querySelector('[data-file]'),remove=root.querySelector('[data-remove]');
    let stop=null,confirmRemove=false;
    const trackId=()=>select.value.replace(/^file-/,'');
    function label(){
      toggle.textContent=stop?'Stop':'Play';
      toggle.setAttribute('aria-label',stop?'Stop music':'Play music');
      confirmRemove=false;
      remove.textContent='Remove';
      const has=local.has(trackId());
      file.hidden=select.value==='score';
      file.textContent=has?'Replace my audio':'Use my own audio';
      remove.hidden=!has;
    }
    function list(key){
      const online=document.createElement('optgroup'),offline=document.createElement('optgroup');
      online.label='YouTube';
      offline.label='On this device';
      for(const [id,title] of choices(g)){
        const group=id==='score'||id.startsWith('file-')?offline:online;
        group.append(new Option(title,id));
      }
      select.replaceChildren(online,offline);
      select.value=key;
      label();
    }
    function ended(){stop=null;label();}
    function listen(){
      const key=select.value;
      stop?.();
      if(key==='score'){
        if(FarmHomeMusic.play(root,score(),{external:true,onStop:ended}))stop=()=>FarmHomeMusic.stop();
      }else if(key.startsWith('file-')){
        stop=local.play(root,trackId(),ended);
      }else{
        const [source,title]=tracks[g.id].find(([id])=>id===key);
        stop=FarmRecords.play(root,{source,title,where:g.title,start:0},ended);
      }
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
      local.remove(id);choose(id);
    };
    list(selected(g)[0]);listen();
  }
  return {credit,player,start};
})();
