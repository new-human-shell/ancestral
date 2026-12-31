/* The microphone produces a local preview. Only the chat's own Send button
   can upload it. A late permission answer may never restart a closed chat. */
'use strict';
window.FarmWhatVoice=(()=>{
  let current=null;
  const visible=s=>!!s&&s===current&&s.button.isConnected&&s.valid()&&!document.hidden;
  const waiting=()=>visible(current)&&current.phase==='asking';
  const tracks=s=>s.stream?.getTracks().forEach(t=>t.stop());
  function finish(s){
    tracks(s);
    clearInterval(s.watch);
    s.observe.disconnect();
    if(current!==s)return;
    current=null;
    s.button.replaceChildren(...s.children);
    if(s.label===null)s.button.removeAttribute('aria-label');
    else s.button.setAttribute('aria-label',s.label);
    delete s.button.dataset.recording;
  }
  function cancel(){
    const s=current;
    if(!s)return;
    finish(s);
    if(s.recorder?.state==='recording')s.recorder.stop();
  }
  function fail(s,message){
    const show=visible(s);
    finish(s);
    if(show)s.warn(message);
  }
  function stop(s){
    if(s.phase!=='recording')return;
    s.phase='preview';
    s.button.textContent='…';
    if(s.recorder.state==='recording')s.recorder.stop();
    tracks(s);
  }
  function preview(s){
    tracks(s);
    if(!visible(s))return finish(s);
    const media=new Blob(s.parts,{type:s.type});
    if(!media.size)return fail(s,'Try a longer voice note.');
    if(media.size>119970)return fail(s,'Try a shorter voice note.');
    const reader=new FileReader();
    reader.onload=()=>{
      const value=reader.result;
      if(!visible(s))return finish(s);
      if(typeof value!=='string'||value.length>160000)return fail(s,'Try a shorter voice note.');
      finish(s);s.ready(value);
    };
    reader.onerror=()=>fail(s,'Couldn’t prepare the voice note.');
    reader.readAsDataURL(media);
  }
  async function record({button,valid,ready,warn}){
    if(current){
      if(current.button===button&&visible(current)){
        if(current.phase==='recording')stop(current);
        else cancel();
        return;
      }
      cancel();
    }
    if(!button?.isConnected||!valid()||document.hidden||window.top!==window)return;
    if(navigator.userActivation?.isActive===false)return warn('Tap the microphone to record.');
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)
      return warn('Voice recording is unavailable on this device.');
    const mimeType=['audio/webm;codecs=opus','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t));
    if(!mimeType)return warn('Voice recording is unavailable on this device.');
    const s=current={button,valid,ready,warn,children:[...button.childNodes],label:button.getAttribute('aria-label'),
      phase:'asking',type:mimeType.split(';')[0],parts:[],size:0};
    button.textContent='…';
    button.setAttribute('aria-label','Cancel recording');
    s.observe=new MutationObserver(()=>{if(current===s&&!visible(s))cancel();});
    s.observe.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
    try{
      s.stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true},video:false});
      if(!visible(s)){finish(s);return;}
      s.recorder=new MediaRecorder(s.stream,{mimeType,audioBitsPerSecond:24000});
      s.recorder.ondataavailable=e=>{
        if(s!==current||!e.data.size)return;
        s.parts.push(e.data);s.size+=e.data.size;
        if(s.size>=104000)stop(s);
      };
      s.recorder.onstop=()=>preview(s);
      s.recorder.onerror=()=>fail(s,'Recording stopped. Try again.');
      s.recorder.start(300);
      s.phase='recording';
      s.button.dataset.recording='true';
      s.button.textContent='■';
      s.button.setAttribute('aria-label','Stop recording');
      const start=performance.now();
      s.watch=setInterval(()=>{
        if(!visible(s)){if(s===current)cancel();return;}
        if(performance.now()-start>=25000)stop(s);
      },150);
    }catch(e){
      fail(s,e.name==='NotAllowedError'?'Allow microphone access to record a voice note.':'Microphone unavailable. Try again.');
    }
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});
  window.addEventListener('pagehide',cancel);
  return Object.freeze({record,waiting,cancel});
})();
