/* A photo is picked by the player. Only a new, bounded JPEG goes to Ask.
   The reader owns a single utterance. Late callbacks cannot revive it. */
'use strict';
window.FarmWobotMedia=(()=>{
  async function photo(file){
    if(!file||!file.type.startsWith('image/')||file.type==='image/svg+xml'||file.size>32*1024*1024)
      throw Error('Choose a screenshot or photo under 32 MB.');
    const image=new Image(),url=URL.createObjectURL(file);
    try{
      image.src=url;
      await image.decode();
      const canvas=document.createElement('canvas'),d=canvas.getContext('2d');
      const scale=Math.min(1,1600/Math.max(image.naturalWidth,image.naturalHeight));
      canvas.width=Math.max(1,Math.round(scale*image.naturalWidth));
      canvas.height=Math.max(1,Math.round(scale*image.naturalHeight));
      d.fillStyle='#fff';d.fillRect(0,0,canvas.width,canvas.height);
      d.drawImage(image,0,0,canvas.width,canvas.height);
      for(const quality of [.82,.68,.52]){
        const uri=canvas.toDataURL('image/jpeg',quality);
        if(uri.startsWith('data:image/jpeg;base64,')&&uri.length<2796200)return uri;
      }
      throw Error();
    }catch{throw Error('Couldn’t read that photo. Try a smaller screenshot.');}
    finally{URL.revokeObjectURL(url);}
  }

  function reader(get,active,notice,change){
    const host=window.AncestralNative,device=!!host?.wobotRead;
    const synth=!device&&window.speechSynthesis;
    const select=get('voice'),interrupt=get('interrupt'),button=get('read');
    let id='',text='',preferred='',utterance;
    try{
      preferred=localStorage.getItem('ancestral.wobot.voice')||'';
      interrupt.checked=localStorage.getItem('ancestral.wobot.interrupt')==='1';
    }catch{}
    function refresh(){
      if(!active()||!text)return;
      let voices=[],canInterrupt=false;
      try{
        if(device){
          const data=JSON.parse(host.wobotVoices(text.slice(0,1000)));
          voices=data.voices||[];canInterrupt=!!data.interruptible;
        }else if(synth){
          voices=synth.getVoices().filter(v=>v.localService)
            .map(v=>({id:v.voiceURI,name:v.name,lang:v.lang}));
        }
      }catch{}
      select.replaceChildren(new Option('Auto voice',''));
      for(const v of voices)select.add(new Option(v.name+' · '+v.lang,v.id));
      if(voices.some(v=>v.id===preferred))select.value=preferred;
      select.hidden=!voices.length;
      button.hidden=!device&&(!synth||!voices.length);
      get('hear').hidden=!canInterrupt;
    }
    function state(value){
      id=value;
      button.textContent=id?'Stop':'Read aloud';
      button.setAttribute('aria-pressed',String(!!id));
      change(!!id);
    }
    function stop(){
      if(!id)return;
      const current=id;
      state('');utterance=null;
      if(device)host.wobotStop(current);
      else synth.cancel();
    }
    function event({detail}){
      if(!active()||!id||detail?.id!==id)return;
      if(!detail.speaking){utterance=null;state('');}
      if(detail.warning)notice(detail.warning);
    }
    function read(){
      if(id)return stop();
      if(!active()||!text)return;
      if(text.length>66000)return notice('This reply is too long to read aloud.');
      const current=uid();
      state(current);
      try{
        if(device){
          host.wobotRead(current,text,select.value,!get('hear').hidden&&interrupt.checked);
          return;
        }
        const voices=synth.getVoices().filter(v=>v.localService);
        const voice=voices.find(v=>v.voiceURI===select.value)||
          voices.find(v=>v.lang===navigator.language)||voices.find(v=>v.default)||voices[0];
        if(!voice)throw Error();
        utterance=new SpeechSynthesisUtterance(text);
        utterance.voice=voice;utterance.lang=voice.lang;
        utterance.onend=()=>event({detail:{id:current}});
        utterance.onerror=()=>event({detail:{id:current,warning:'Couldn’t read this reply.'}});
        synth.speak(utterance);
      }catch{state('');notice('Couldn’t start the reader.');}
    }
    button.onclick=read;
    select.onchange=()=>{
      stop();preferred=select.value;
      try{localStorage.setItem('ancestral.wobot.voice',preferred);}catch{}
    };
    interrupt.onchange=()=>{
      stop();
      try{localStorage.setItem('ancestral.wobot.interrupt',interrupt.checked?'1':'0');}catch{}
    };
    function mount(){
      window.addEventListener('wobot-speech',event);
      window.addEventListener('wobot-voices',refresh);
      if(synth)synth.addEventListener('voiceschanged',refresh);
      refresh();
    }
    function unmount(){
      stop();
      window.removeEventListener('wobot-speech',event);
      window.removeEventListener('wobot-voices',refresh);
      if(synth)synth.removeEventListener('voiceschanged',refresh);
    }
    return {mount,unmount,stop,set(value){stop();text=value;refresh();}};
  }
  return {photo,reader};
})();
