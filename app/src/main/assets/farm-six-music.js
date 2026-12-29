/* One audio element for the entire visit, including the timed transitions.
   The last column is the storage key used by existing on-device recordings. */
'use strict';
window.FarmSixMusic=(()=>{
  const songs={
    jarrod:['Jarrod · Marle’s Theme','marle','1m_iDaqvGTY'],
    jason:['Jason · Main Theme','main','wR91d9itVZ4'],
    ramya:['Ramya · Lucca’s Theme','lucca','_4RVVLK12MA'],
    mei:['Mei · Ayla’s Theme','ayla','DsLvq5OYrDo'],
    luna:['Luna · Frog’s Theme','frog','q7229hdxcSM'],
    trial:['The hearing · The Trial','trial','8dXAEZ_9l-k'],
    gpt:['GPT',null,'aLis3WHJzMk'],
    school:['The schoolyard',null,'pUFELL5hHbg'],
    hoggard:['After school',null,'Qls9xNJ_dyQ'],
    future:['Wilmington',null,'iLqZ_IOtVGw'],
    distance:['The mirror',null,'3sXiZbqZZ4A'],
    hall:['The long way',null,'HLM8QHa23Nw'],
    battle:['Encounters',null,'SQGmnWctlvQ'],
    boss:['YHWH',null,'HyjNbPdhQRg'],
    final:['Modernity',null,'HjBwlk2kako'],
    home:['Home',null,'pUFELL5hHbg']
  };
  const credits={marle:'de_composer',main:'Malcolm Robinson Music',frog:'Malcolm Robinson Music',
    trial:'Malcolm Robinson Music',lucca:'TheOfficialDJSuperRaveman',ayla:'TheOfficialDJSuperRaveman'};
  const synth=()=>window.FarmSixSynth;
  let muted=false;
  const effect=(...args)=>{if(!muted)synth()?.effect(...args);};
  function attach(root){
    const local=FarmJarrodAudio,menu=root.querySelector('.six-playlist'),
      mode=menu.querySelector('[data-playback]'),picker=menu.querySelector('[data-song]'),
      audio=root.querySelector('audio');
    const saved=FarmLife.get('sixMusic','bundled');
    let choice=['silent','synth'].includes(saved)?saved:'bundled';
    let current='',before='',stopFile=null,generation=0,retry=false;
    audio.volume=.76;
    muted=choice==='silent';mode.value=choice;
    // Keep recordings made before the character themes changed.
    const earlier={jason:'gz0D607ipOU',luna:'JiMmZYx-eXA'};
    const fileId=key=>{
      const primary=songs[key][2],prior=earlier[key];
      return prior&&!local.has(primary)&&local.has(prior)?prior:primary;
    };
    function stop(){
      ++generation;retry=false;audio.pause();
      stopFile?.();stopFile=null;synth()?.stop();
    }
    function start(){
      const token=++generation;
      retry=false;
      audio.play().catch(error=>{
        if(token!==generation||document.hidden)return;
        if(error.name==='NotAllowedError'){retry=true;return;}
        // Some older WebViews cannot decode Ogg Opus.
        instrumental(current);
      });
    }
    function instrumental(key){
      synth()?.play(({trial:'school',distance:'hall',final:'boss'})[key]||key);
    }
    function cue(key,force=false){
      if(!key||current===key&&!force)return;
      stop();current=key;
      if(muted||!songs[key]||document.hidden)return;
      const track=songs[key][1],file=fileId(key);
      if(choice==='synth')instrumental(key);
      else if(local.has(file))stopFile=local.play(root,file);
      else if(track){
        // Pausing for Mrs. Drobot leaves the main theme on the same beat.
        if(audio.dataset.track!==track||force){
          audio.dataset.track=track;
          audio.src='six-music/'+track+'.opus';
        }
        start();
      }else instrumental(key);
    }
    function refresh(){
      const key=picker.value,has=local.has(fileId(key)),track=songs[key][1];
      menu.querySelector('[data-delete]').hidden=!has;
      menu.querySelector('[data-file]').textContent=has?'Replace file':'Add audio file';
      menu.querySelector('[data-credit]').textContent=choice==='silent'?'Silent':
        choice==='synth'?'Ancestral':has?'On this device':credits[track]||'Ancestral';
    }
    function fill(){
      picker.replaceChildren();
      for(const [key,[label]] of Object.entries(songs))
        picker.append(new Option(label+(local.has(fileId(key))?'  •  File':''),key));
      picker.value=songs[current]?current:'jarrod';refresh();
    }
    mode.onchange=()=>{
      choice=mode.value;muted=choice==='silent';FarmLife.set('sixMusic',choice);
      synth()?.unlock();cue(current,true);refresh();
    };
    menu.querySelector('[data-file]').onclick=()=>{
      const key=picker.value;
      local.choose(root,fileId(key),()=>{cue(key,true);fill();});
    };
    menu.querySelector('[data-delete]').onclick=()=>{
      const key=picker.value;local.remove(fileId(key));cue(key,true);fill();
    };
    menu.querySelector('[data-preview]').onclick=()=>cue(picker.value,true);
    picker.onchange=refresh;
    function toggle(){
      if(!menu.hidden){menu.hidden=true;cue(before);return;}
      before=current;fill();menu.hidden=false;
    }
    menu.querySelector('[data-stop]').onclick=()=>{cue('silence');menu.hidden=true;};
    function visibility(){
      if(document.hidden)stop();
      else if(!muted&&songs[current]){
        if(choice==='bundled'&&audio.dataset.track===songs[current][1]&&!local.has(fileId(current)))start();
        else cue(current,true);
      }
    }
    document.addEventListener('visibilitychange',visibility);
    return {cue,toggle,
      unlock(){if(!muted)synth()?.unlock();if(retry&&!document.hidden)start();},
      close(){
        document.removeEventListener('visibilitychange',visibility);
        stop();audio.removeAttribute('src');audio.load();synth()?.close();
      }};
  }
  const html='<audio hidden loop preload="none" data-score="mute"></audio>'+
    '<div class="six-playlist" hidden><h3>Cartridge music</h3>'+
    '<select data-playback aria-label="Playback"><option value="bundled">Soundtrack</option>'+
    '<option value="synth">Ancestral</option><option value="silent">Silent</option></select>'+
    '<select data-song aria-label="Scene"></select><p data-credit></p>'+
    '<div class="six-row"><button type="button" data-preview>Preview</button>'+
    '<button type="button" data-stop>Stop</button></div><div class="six-row"><button type="button" data-file>Add audio file</button><button type="button" data-delete hidden>Remove</button></div>'+
    '<button type="button" class="six-primary" data-return>Back to game</button></div>';
  return {attach,effect,html};
})();
