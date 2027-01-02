/* Shared by LuTube and ABC House. Only data chosen here goes in this device's
   database. No clips, filenames or voice samples enter game saves or messages. */
'use strict';
window.FamilyVoices=(()=>{
  const limit=3*1024*1024;
  const profiles={
    mei:[0,1.06,.90],jason:[1,.87,.92],ramya:[2,.98,.96],mark:[3,.81,.82],
    luna:[4,1.24,.99],susie:[5,.95,.83],solomon:[6,1.15,.86]
  };
  function local(utterance,person,voices){
    if(!Object.hasOwn(profiles,person))return false;
    const [index,pitch,rate]=profiles[person];
    const choices=voices.filter(v=>v.localService&&/^en[-_]/i.test(v.lang));
    const us=v=>/^en[-_]US/i.test(v.lang)?0:1;
    choices.sort((a,b)=>us(a)-us(b)||String(a.name).localeCompare(String(b.name)));
    if(!choices.length)return false;
    utterance.voice=choices[index%choices.length];
    utterance.lang=utterance.voice.lang;utterance.pitch=pitch;utterance.rate=rate;
    return true;
  }
  let pack=null,revision=0;
  function store(mode,data){
    return new Promise((resolve,reject)=>{
      const open=indexedDB.open('family-voices',1);
      open.onupgradeneeded=()=>open.result.createObjectStore('audio');
      open.onerror=open.onblocked=()=>reject(Error('Storage unavailable'));
      open.onsuccess=()=>{
        const db=open.result;
        try{
          const tx=db.transaction('audio',mode),table=tx.objectStore('audio');
          const request=mode==='readonly'?table.get('pack'):data?table.put(data,'pack'):table.delete('pack');
          tx.oncomplete=()=>resolve(request.result);
          tx.onabort=()=>reject(tx.error);
        }catch(error){reject(error);}
        finally{db.close();}
      };
    });
  }
  async function refresh(){
    const turn=++revision;
    try{
      const saved=await store('readonly');
      if(turn===revision)pack=saved||null;
    }catch{/* The installed voices still work without IndexedDB. */}
  }
  const ready=refresh();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
  const clip=(app,person,line)=>pack?.[app]?.[person]?.[line];
  async function read(file){
    if(!file.size||file.size>limit)throw Error('Size');
    const data=JSON.parse(await file.text());
    if(data.format!=='family-voices-v1')throw Error('Format');
    const result={abc:{},lutube:{}};
    const audio=new OfflineAudioContext(1,1,16000);
    for(const app of ['abc','lutube'])for(const person of ['jason','mei']){
      const entries=Object.entries(data[app][person]);
      if(entries.length!==(app==='abc'?25:2))throw Error('Missing prompts');
      const lines=result[app][person]={};
      for(const [line,mp3] of entries){
        if(!line||line.length>500||Object.hasOwn(Object.prototype,line)||
            typeof mp3!=='string'||mp3.length>180000||!mp3)throw Error('Bad prompt');
        const bytes=Uint8Array.from(atob(mp3),c=>c.charCodeAt(0));
        if(!((bytes[0]===255&&(bytes[1]&224)===224)||atob(mp3.slice(0,4))==='ID3'))throw Error('Expected MP3');
        const buffer=await audio.decodeAudioData(bytes.buffer);
        if(!buffer.duration||buffer.duration>20)throw Error('Bad audio');
        lines[line]=mp3;
      }
    }
    return result;
  }
  function controls(box,stop){
    box.innerHTML='<input hidden type="file" data-family-pack accept="application/json,.json">'+
      '<small role="status"></small><button type="button">Import voices</button>'+
      '<button type="button" hidden>Remove voices</button>';
    const [input,status,pick,remove]=box.children;
    let busy=false;
    function show(message){
      pick.disabled=remove.disabled=busy;
      remove.hidden=!pack;
      pick.textContent=pack?'Replace voices':'Import voices';
      status.textContent=message||(pack?'Daddy and Mommy are saved on this device.':'Built-in voices are ready. Import a pack to use your own clips.');
    }
    show();
    ready.then(()=>{if(!busy)show();});
    async function change(file){
      if(busy)return;
      busy=true;stop();
      show(file?'Checking voices…':'Removing voices…');
      let message;
      try{
        const next=file?await read(file):null;
        await store('readwrite',next);
        revision++;pack=next;
        stop();
      }catch{
        message=file?'Couldn’t save these voices. Check the file and device storage.':'Couldn’t remove voices. Try again.';
      }finally{busy=false;show(message);}
    }
    pick.onclick=()=>{stop();input.value='';input.click();};
    input.onchange=()=>{if(input.files?.length===1)change(input.files[0]);};
    remove.onclick=()=>change(null);
    return ()=>{if(!busy)show();};
  }
  return {clip,local,controls,ready};
})();
