/* Use the same isolated record player and device-local library as Jarrod's TV. */
'use strict';
window.FarmSixMusic=(()=>{
  const songs={
    jarrod:['Jarrod · Marle’s Theme','1m_iDaqvGTY'],
    jason:['Jason · Crono’s Theme','wR91d9itVZ4','Fi_D97cHcbQ'],
    ramya:['Ramya · Lucca’s Theme','_4RVVLK12MA'],
    mei:['Mei · Ayla’s Theme','DsLvq5OYrDo'],
    luna:['Luna · Frog’s Theme','q7229hdxcSM','9vUtM9iySqg'],
    gpt:['GPT · Robo’s Theme','aLis3WHJzMk'],
    school:['The schoolyard · Wind Scene','pUFELL5hHbg'],
    trial:['The hearing · The Trial','8dXAEZ_9l-k'],
    hoggard:['After school · Fanfare','Qls9xNJ_dyQ'],
    future:['Wilmington · Ruined World','iLqZ_IOtVGw'],
    distance:['The mirror · World Revolution','3sXiZbqZZ4A'],
    hall:['The long way · The End of Time','HLM8QHa23Nw','Lj1MLNWWRms'],
    battle:['Encounters · Battle','SQGmnWctlvQ'],
    boss:['YHWH · Battle with Magus','HyjNbPdhQRg','Kfegbe-B8Ek'],
    final:['Modernity · Lavos’ Theme','HjBwlk2kako','Mrv9n7JQC_M'],
    home:['Home · Wind Scene','pUFELL5hHbg']
  };
  const synth=()=>window.FarmSixSynth;
  let muted=false;
  const effect=(...args)=>{if(!muted)synth()?.effect(...args);};
  function attach(root){
    const pref='sixMusic',player=root.querySelector('.six-audio'),local=FarmJarrodAudio,
      menu=root.querySelector('.six-playlist'),mode=menu.querySelector('[data-playback]'),picker=menu.querySelector('[data-song]');
    const retry=player.querySelector('.six-retry'),unmount=FarmSixTV.attach(player);
    let current='',stopAudio=null,stopVideo=null,active='',choice=FarmLife.get(pref,'video');
    if(!FarmLife.get('sixRecordDefault',false)){
      if(choice==='synth'){choice='video';FarmLife.set(pref,choice);}
      FarmLife.set('sixRecordDefault',true);
    }
    // Keep files attached under the previous cue IDs accessible.
    const earlier={jason:'gz0D607ipOU',luna:'JiMmZYx-eXA'};
    const fileId=key=>{
      const primary=songs[key][1],prior=earlier[key];
      return prior&&!local.has(primary)&&local.has(prior)?prior:primary;
    };
    muted=choice==='silent';mode.value=choice;
    const fill=()=>{picker.replaceChildren();for(const [key,[label]] of Object.entries(songs))
      picker.append(new Option(label+(local.has(fileId(key))?'  •  File':''),key));picker.value=songs[current]?current:'jarrod';};
    function stop(){
      active='';stopAudio?.();stopVideo?.(true);stopAudio=stopVideo=null;
      retry.hidden=true;root.classList.remove('six-stream');synth()?.stop();
    }
    function askToPlay(label){
      retry.querySelector('h3').textContent=label;
      retry.hidden=false;
    }
    retry.querySelector('button').onclick=()=>cue(current,true);
    function cue(key,force=false){
      if(!key)return;
      current=key;
      if(active===key&&!force)return;
      const standby=key==='silence'&&root.classList.contains('six-stream');
      stop();active=key;
      if(standby&&!muted)root.classList.add('six-stream');
      const [label,primary,alt]=songs[key]||[];
      if(muted||!primary||document.hidden)return;
      const file=fileId(key);
      if(choice==='synth'){
        synth()?.play(({trial:'school',distance:'hall',final:'boss'})[key]||key);
      }else if(local.has(file)){
        stopAudio=local.play(player,file);
      }else{
        root.classList.add('six-stream');
        // Android checks transient user activation again on the UI thread.
        // A timed entrance may lack it, or it can expire during that check.
        const bridge=window.AncestralGPT;
        const native=bridge?.playRecord&&bridge.recordFrame&&bridge.stopRecord;
        if(native&&window.AncestralNative?.platform!=='ios'&&navigator.userActivation?.isActive===false){
          askToPlay(label);return;
        }
        stopVideo=FarmRecords.play(player,{source:choice==='remix'&&alt?alt:primary,
          title:label,where:'YouTube',start:0},replacing=>{
          if(!replacing&&active===key)askToPlay(label);
        });
        // Explicit Stop is different from a rejected native start.
        player.querySelector('.mix-record button').onclick=()=>cue('silence');
      }
    }
    function setMode(){
      choice=mode.value;muted=choice==='silent';FarmLife.set(pref,choice);
      synth()?.unlock();cue(current,true);
    }
    function refresh(){
      const has=local.has(fileId(picker.value));
      menu.querySelector('[data-delete]').hidden=!has;
      menu.querySelector('[data-file]').textContent=has?'Replace file':'Add audio file';
    }
    mode.onchange=setMode;
    menu.querySelector('[data-file]').onclick=()=>{
      const key=picker.value;
      local.choose(root,fileId(key),()=>{cue(key,true);fill();refresh();});
    };
    menu.querySelector('[data-delete]').onclick=()=>{
      const key=picker.value;local.remove(fileId(key));cue(key,true);fill();refresh();
    };
    menu.querySelector('[data-preview]').onclick=()=>cue(picker.value,true);
    picker.onchange=refresh;
    let before='';
    function toggle(){
      if(!menu.hidden){menu.hidden=true;cue(before);return;}
      before=current;fill();refresh();menu.hidden=false;
    }
    menu.querySelector('[data-stop]').onclick=()=>{
      before='silence';cue('silence');menu.hidden=true;
    };
    function visibility(){if(document.hidden)stop();else cue(current,true);}
    document.addEventListener('visibilitychange',visibility);
    return {cue,toggle,unlock:()=>{synth()?.unlock();if(!active)cue(current);else if(!retry.hidden&&navigator.userActivation?.isActive)cue(current,true);},
      close(){unmount();document.removeEventListener('visibilitychange',visibility);stop();synth()?.close();}};
  }
  const html='<div class="six-audio"><section class="mix-record" hidden><div class="mix-stage"></div>'+
    '<div hidden><h3></h3><p></p><a target="_blank" rel="noopener noreferrer">YouTube ↗</a><button type="button">Stop</button></div></section>'+
    '<div class="six-retry" hidden><h3></h3><button type="button" class="six-primary">Play on YouTube</button></div></div>'+
    '<div class="six-playlist" hidden><h3>Cartridge music</h3>'+
    '<select data-playback aria-label="Playback"><option value="video">YouTube · Theme cues</option>'+
    '<option value="remix">YouTube · Prefer Malcolm Robinson</option><option value="synth">Ancestral · Offline</option><option value="silent">Silent</option></select>'+
    '<select data-song aria-label="Scene"></select><div class="six-row"><button type="button" data-preview>Preview</button>'+
    '<button type="button" data-stop>Stop</button></div><div class="six-row"><button type="button" data-file>Add audio file</button><button type="button" data-delete hidden>Remove</button></div>'+
    '<p>Files stay on this device and play before YouTube. Online playback may ask you to press Play.</p>'+
    '<button type="button" class="six-primary" data-return>Back to game</button></div>';
  return {attach,effect,html};
})();
