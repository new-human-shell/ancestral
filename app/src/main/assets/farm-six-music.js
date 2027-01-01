/* A single player carries the scene through pauses and changes of speaker.
   Each cue holds a title, file, legacy recording key and optional synth part. */
'use strict';
window.FarmSixMusic=(()=>{
  const songs={
    jarrod:['Jarrod · Marle’s Theme','marle','1m_iDaqvGTY'],
    jason:['Jason · Main Theme','main','wR91d9itVZ4'],
    ramya:['Ramya · Lucca’s Theme (Remastered)','lucca-remastered','ramya-lucca-remastered'],
    mei:['Mei · Ayla’s Theme','ayla','DsLvq5OYrDo'],
    luna:['Luna · Frog’s Theme','frog','q7229hdxcSM'],
    trial:['The hearing · The Trial','trial','8dXAEZ_9l-k'],
    gpt:['GPT · Robo’s Theme','robo','gpt-robo-theme'],
    portal:['The window · Presentiment','presentiment','portal','hall'],
    table:['Table for two · Peaceful Days','peaceful','table','home'],
    tape:['The exchange · Memories of Green','green','tape','school'],
    battle:['Encounters · Battle Theme','battle','SQGmnWctlvQ'],
    victory:['Victory · Peaceful Days','peaceful','victory'],
    school:['The schoolyard · Wind Scene','wind','school-wind'],
    oak:['The big oak · Secret of the Forest','forest','oak','school'],
    hoggard:['Mock trial · Guardia Castle','castle','Qls9xNJ_dyQ'],
    steps:['Six feet · Manoria Cathedral','cathedral','steps','hall'],
    shop:['Les Bien · Silent Light','silent','shop','hall'],
    guardian:['Campus Officer · Boss Battle','guardian','guardian','battle'],
    future:['Last day of school · Ruined World','ruined','iLqZ_IOtVGw'],
    hood:['The hood · Lavos’ Theme','lavos','hood','final'],
    distance:['A year goes by · The End of Time','endtime','3sXiZbqZZ4A','hall'],
    principal:['Vice Principal · Boss Battle II','boss','principal','battle'],
    court:['Basketball court · Primitive Mountain','mountain','court','hoggard'],
    boss:['YHWH · Battle with Magus','magus','HyjNbPdhQRg'],
    dustbin:['Registrar · Tyrano Lair','lair','dustbin','battle'],
    lost:['Time slips · At the Bottom of the Night','night','lost','jarrod'],
    hall:['The long way · Corridors of Time','corridors','HLM8QHa23Nw'],
    years:['Six years · Zeal Palace','zeal','years','hall'],
    bridge:['The footbridge · Schala’s Theme','schala','bridge','mei'],
    archive:['Unsent drafts · Sealed Door','sealed','archive','hall'],
    fountain:['The dry fountain · Undersea Palace','undersea','fountain','future'],
    lastcall:['Last Call · Black Omen','omen','lastcall','boss'],
    final:['Modernity · World Revolution','revolution','HjBwlk2kako'],
    last:['Last Battle','last','last','final'],
    home:['Home · To Good Friends','friends','home-friends'],
    band:['Jake & Elwood · Peter Gunn Theme','peter-gunn','jake-elwood-peter-gunn'],
    ben:['The Nameless · Boss theme','omen','nameless-boss','battle'],
    wing:['Modernity · One-Winged Angel','one-winged-angel','modernity-one-winged-angel','final'],
    fayth:['Hymn of the Fayth','hymn-of-the-fayth','hymn-of-the-fayth','hall'],
    credits:['Wednesday · To Far Away Times','faraway','credits','home']
  };
  const credits={marle:'de_composer',main:'Malcolm Robinson Music',frog:'Malcolm Robinson Music',
    trial:'Malcolm Robinson Music',lucca:'TheOfficialDJSuperRaveman',ayla:'TheOfficialDJSuperRaveman',
    'lucca-remastered':'Jacob Montepetit · supplied recording',robo:'Supplied recording',
    'peter-gunn':'The Blues Brothers · supplied recording','one-winged-angel':'Square Enix Music · supplied recording',
    'hymn-of-the-fayth':'Onizuka · supplied recording'};
  const synth=()=>window.FarmSixSynth;
  let muted=false;
  const effect=(...args)=>{if(!muted)synth()?.effect(...args);};
  function attach(root){
    // Interrupted field themes pick up at the same bar after a fight or a puzzle.
    const positions=new Map();
    const landscapes=new Set(['school','hoggard','future','hall','home']);
    const local=FarmJarrodAudio,menu=root.querySelector('.six-playlist'),
      mode=menu.querySelector('[data-playback]'),picker=menu.querySelector('[data-song]'),
      audio=root.querySelector('audio');
    const saved=FarmLife.get('sixMusic','bundled');
    let choice=saved==='silent'?'silent':'bundled';
    let current='',before='',stopFile=null,generation=0,retry=false,held=false;
    audio.volume=.76;
    muted=choice==='silent';mode.value=choice;
    // Keep earlier recordings playable. School and Home used the same file,
    // and Ramya's old recording is also available on Jarrod's TV.
    const earlier={jason:'gz0D607ipOU',luna:'JiMmZYx-eXA',ramya:'_4RVVLK12MA',
      gpt:'aLis3WHJzMk',band:'lost-sound',wing:'nameless-wing',school:'pUFELL5hHbg',home:'pUFELL5hHbg'};
    const fileId=key=>{
      const primary=songs[key][2],prior=earlier[key];
      return prior&&!local.has(primary)&&local.has(prior)&&!FarmLife.get('sixMusicDefault.'+key,false)?prior:primary;
    };
    const hasFile=key=>local.has(fileId(key));
    const chooseFile=(key,done,cancel)=>local.choose(root,songs[key][2],done,cancel);
    let returnTo='',coda=0;
    let ducked=false;
    function finale(key,age,playing,span){
      const live=key&&playing&&!muted&&!document.hidden;
      synth()?.coda?.(live?key:null,age,span);
      // Keep the boss theme running under the rotating blades. Return to
      // its full level on a skip, a pause, or the end of the motor sample.
      if(live&&key==='mowing'&&current==='wing'){
        const mix=Math.min(1,age/.21,(span-age)/.29);
        audio.volume=.76-.48*Math.max(0,mix);ducked=true;
      }else if(ducked){
        audio.volume=.76;ducked=false;
      }
    }
    // The opening cadence ends before the next pickup at 5.57 seconds.
    // A tap on Continue can return control before it finishes playing.
    function endCoda(){
      if(current!=='victory')return;
      const next=returnTo||'silence';
      stop();current='';
      cue(next);
    }
    function playCoda(token){
      clearTimeout(coda);
      const tail=()=>{
        if(token!==generation)return;
        if(audio.currentTime>=5.2)return endCoda();
        audio.volume=.76*Math.min(1,(5.2-audio.currentTime)/.85);
        requestAnimationFrame(tail);
      };
      coda=setTimeout(endCoda,6500);
      requestAnimationFrame(tail);
    }
    function stop(){
      if(ducked){audio.volume=.76;ducked=false;}
      clearTimeout(coda);coda=0;returnTo='';
      if(landscapes.has(current)&&audio.dataset.track===songs[current][1]&&audio.currentTime>0)
        positions.set(current,audio.currentTime);
      ++generation;retry=false;held=false;audio.pause();
      stopFile?.();stopFile=null;synth()?.stop();
    }
    function start(){
      const token=++generation;
      retry=false;
      // Field music eases back in after a fight. The opening and the
      // battle downbeats land immediately on their dialogue cues.
      const fade=landscapes.has(current)||current==='tape'?480:0;
      audio.volume=fade ? .08 : .76;
      if(fade){
        const since=performance.now();
        const rise=now=>{
          if(token!==generation)return;
          const f=Math.max(0,Math.min(1,(now-since)/fade));
          audio.volume=.08+.68*f;
          if(f<1)requestAnimationFrame(rise);
        };
        requestAnimationFrame(rise);
      }
      if(current==='victory')playCoda(token);
      audio.play().catch(error=>{
        if(token!==generation||document.hidden)return;
        if(error.name==='NotAllowedError'){retry=true;return;}
        // Some older WebViews cannot decode Ogg Opus.
        if(current==='victory')endCoda();
        else instrumental(current);
      });
    }
    function instrumental(key){
      synth()?.play(songs[key]?.[3]||(key==='trial'?'school':key));
    }
    function cue(key,force=false,offset){
      if(!key||current===key&&!force)return;
      if(current==='victory'&&coda&&landscapes.has(key)&&!force&&!muted){
        returnTo=key;return;
      }
      stop();current=key;
      if(muted||!songs[key]||document.hidden)return;
      const track=songs[key][1],file=fileId(key);
      if(local.has(file)){
        stopFile=local.play(root,file);
        if(key==='victory')coda=setTimeout(endCoda,5200);
      }
      else if(track){
        // Pausing for Mrs. Drobot leaves the main theme on the same beat.
        if(audio.dataset.track!==track||force){
          audio.dataset.track=track;
          audio.src='six-music/'+track+'.opus';
          // Only the bundled finale uses the recorded playhead. Custom
          // recordings and synth tracks own their own playback clocks.
          if(key==='wing'&&Number.isFinite(offset)&&offset>0&&offset<3600)audio.currentTime=offset;
          else if(!force&&positions.has(key))audio.currentTime=positions.get(key);
        }
        start();
      }else instrumental(key);
    }
    function refresh(){
      const key=picker.value,has=hasFile(key),track=songs[key][1];
      menu.querySelector('[data-delete]').hidden=!has;
      menu.querySelector('[data-file]').textContent=has?'Replace file':'Add audio file';
      menu.querySelector('[data-credit]').textContent=choice==='silent'?'Silent':
        has?'On this device':track?(credits[track]||'Malcolm Robinson Music'):'Ancestral';
    }
    function fill(){
      picker.replaceChildren();
      for(const [key,[label]] of Object.entries(songs))
        picker.append(new Option(label+(hasFile(key)?'  •  File':''),key));
      picker.value=songs[current]?current:'jarrod';refresh();
    }
    mode.onchange=()=>{
      choice=mode.value;muted=choice==='silent';FarmLife.set('sixMusic',choice);
      synth()?.unlock();cue(current,true);refresh();
    };
    menu.querySelector('[data-file]').onclick=()=>{
      const key=picker.value;
      chooseFile(key,()=>{cue(key,true);fill();});
    };
    function removeFile(){
      const key=picker.value,file=fileId(key),shared=['school','home','ramya'].includes(key);
      // Removing a replacement must not reactivate the old recording or
      // delete a file used by a different scene.
      if(earlier[key]&&local.has(earlier[key])&&(shared||file!==earlier[key]))
        FarmLife.set('sixMusicDefault.'+key,true);
      if(!shared||file!==earlier[key])local.remove(file);
      cue(key,true);fill();
    }
    menu.querySelector('[data-preview]').onclick=()=>cue(picker.value,true);
    picker.onchange=refresh;
    function showMenu(open){
      menu.hidden=!open;
      root.querySelector('.six-controls').inert=open;
    }
    function toggle(){
      if(!menu.hidden){showMenu(false);cue(before);return;}
      before=current;fill();showMenu(true);
    }
    menu.querySelector('[data-stop]').onclick=()=>{cue('silence');showMenu(false);};
    function visibility(){
      if(document.hidden)stop();
      else if(!muted&&songs[current]){
        if(choice==='bundled'&&audio.dataset.track===songs[current][1]&&!hasFile(current))start();
        else cue(current,true);
      }
    }
    document.addEventListener('visibilitychange',visibility);
    return {cue,toggle,removeFile,hasFile,chooseFile,coda:finale,
      // A pause during the nine-second reveal must stop both clocks.
      // Leave playlist previews, custom files and the synth alone.
      hold(key,hold){
        if(muted||current!==key||!songs[key]||stopFile||audio.error||audio.dataset.track!==songs[key][1])return;
        if(hold&&!held&&!audio.paused){
          held=true;++generation;audio.pause();
        }else if(!hold&&held&&!document.hidden){
          held=false;start();
        }
      },
      // Only the supplied cut has the initial rest and measured downbeats.
      elapsed(key){
        if(muted||stopFile||current!==key||!songs[key]||audio.error||retry||
           audio.dataset.track!==songs[key][1])return null;
        return audio.currentTime;
      },
      unlock(){if(!muted)synth()?.unlock();if(retry&&!document.hidden)start();},
      close(){
        document.removeEventListener('visibilitychange',visibility);
        stop();audio.removeAttribute('src');audio.load();synth()?.close();
      }};
  }
  const html='<audio hidden loop preload="none" data-score="mute"></audio>'+
    '<div class="six-playlist" hidden><h3>Cartridge music</h3>'+
    '<select data-playback aria-label="Playback"><option value="bundled">Soundtrack</option>'+
    '<option value="silent">Silent</option></select>'+
    '<select data-song aria-label="Scene"></select><p data-credit></p>'+
    '<div class="six-row"><button type="button" data-preview>Preview</button>'+
    '<button type="button" data-stop>Stop</button></div><div class="six-row"><button type="button" data-file>Add audio file</button><button type="button" data-delete hidden>Remove</button></div>'+
    '<button type="button" class="six-primary" data-return>Back to game</button></div>';
  return {attach,effect,html};
})();
