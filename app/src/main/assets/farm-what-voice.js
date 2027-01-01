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
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden)return;
    cancel();
    for(const clip of document.querySelectorAll('#wt .wt-media :is(audio,video)'))clip.pause();
  });
  window.addEventListener('pagehide',cancel);
  // Keep each note in its original bubble. The browser's full-size media
  // controls don't fit a narrow chat alongside the sender and timestamp.
  const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  function player(box,kind,content,warn){
    const video=kind==='video',name=video?'video':kind==='voice'?'voice note':'audio';
    const type=/^data:(audio\/(?:webm|mp4|mpeg|ogg|wav)|video\/(?:webm|mp4|quicktime));base64,/i.exec(content)?.[1];
    if(!type||type.startsWith('video')!==video)throw Error('Invalid '+name+'.');
    // Avoid a temporary array of millions of JS strings on older WebViews.
    const encoded=content.slice(content.indexOf(',')+1);
    let bytes;
    if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(encoded);
    else{
      const binary=atob(encoded);bytes=new Uint8Array(binary.length);
      for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
    }
    const clip=document.createElement(video?'video':'audio');
    clip.playsInline=true;clip.preload='auto';clip.setAttribute('aria-label',name);
    const glyph=video?'M4 0h3v2h4v2h4v2h4v4h-4v2h-4v2H7v2H4z':
      'M0 5h3V3h2V1h3v14H5v-2H3v-2H0zM10 4h2v2h2v4h-2v2h-2v-2h2V6h-2zM13 0h2v2h2v2h2v8h-2v2h-2v2h-2v-2h2v-2h2V4h-2V2h-2z';
    box.innerHTML='<div class="wt-transport"><button type="button" class="wt-play">'+
      '<svg viewBox="0 0 20 16" width="22" height="18" aria-hidden="true" fill="currentColor" shape-rendering="crispEdges">'+
      '<path d="'+glyph+'"/><path d="M3 0h5v16H3zM12 0h5v16h-5z"/></svg></button>'+
      '<div class="wt-time"><input type="range" min="0" max="0" value="0" step=".05" disabled></div>'+
      '<output>–:––</output></div>';
    box.prepend(clip);
    const button=box.querySelector('.wt-play'),seek=box.querySelector('input'),time=box.querySelector('output');
    seek.setAttribute('aria-label','Seek '+name);
    let probing=false;
    function update(){
      const end=clip.duration,now=clip.currentTime,valid=Number.isFinite(end)&&end>0;
      button.setAttribute('aria-label',(clip.paused?'Play ':'Pause ')+name);
      box.classList.toggle('running',!clip.paused);
      if(!valid||probing||clip.error)return;
      seek.disabled=false;seek.max=end;seek.value=now;
      seek.style.setProperty('--at',100*now/end+'%');
      seek.setAttribute('aria-valuetext',clock(now)+' of '+clock(end));
      time.value=clock((now>.1||!clip.paused)&&!clip.ended?now:Math.max(1,Math.round(end)));
    }
    // Some microphone WebMs lack the final duration header. A seek to
    // the end of this local blob lets the decoder resolve its time range.
    clip.onloadedmetadata=()=>{
      if(clip.duration===Infinity&&clip.paused){probing=true;clip.currentTime=1e9;}
      else{
        // iOS may wait for a seek before painting a local video poster.
        if(video&&clip.paused&&clip.duration>.1)clip.currentTime=.05;
        update();
      }
    };
    clip.onseeked=()=>{
      if(probing){probing=false;clip.currentTime=0;}
      update();
    };
    clip.ondurationchange=clip.ontimeupdate=clip.onplay=clip.onpause=clip.onended=update;
    clip.onerror=()=>{button.disabled=seek.disabled=true;time.value='Error';};
    seek.oninput=()=>{clip.currentTime=Number(seek.value);update();};
    box.onclick=e=>{
      if(e.target.closest('.wt-time')||button.disabled)return;
      if(!clip.paused)return clip.pause();
      for(const other of document.querySelectorAll('#wt .wt-media :is(audio,video)'))if(other!==clip)other.pause();
      if(probing||clip.ended){probing=false;clip.currentTime=0;}
      clip.play().catch(error=>{if(error.name!=='AbortError')warn('Could not play this '+name+'.');});
    };
    clip.src=URL.createObjectURL(new Blob([bytes],{type}));
    update();
    return ()=>{
      clip.pause();URL.revokeObjectURL(clip.src);clip.removeAttribute('src');clip.load();
      box.onclick=null;box.replaceChildren();
    };
  }
  return Object.freeze({record,waiting,cancel,player});
})();
