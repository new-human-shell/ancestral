/* A recording is held in this tab until replaced or discarded. Nothing
   writes to the shared world, the family file, or a server. */
'use strict';
window.FarmRecorder=(()=>{
  const limit=24*1024*1024,duration=120,done=['Done',()=>closeModal(),'recorder-done'];
  let recording=null,latest=null,starting=null,saving=false;
  function sheet(html,options){
    return FarmPage.show('Screen recorder',html,[...options,done],'recorder');
  }
  function fallback(reason){
    const tip=window.AncestralNative?.platform==='ios'?'Use Screen Recording in Control Center.':
      'Use the screen recorder on your device instead.';
    sheet(FarmPage.text(reason)+FarmPage.fine(tip),[
      latest&&['Review previous clip',preview,'review-clip'],['Try again',open,'try-recorder']]);
  }
  function open(){
    if(recording)return sheet(FarmPage.text('Recording in progress.'),[
      ['Stop and review',recording.stop,'stop-clip']]);
    const supported=!!window.MediaRecorder,game=supported&&!!document.getElementById('farm-canvas')?.captureStream;
    const display=supported&&!!navigator.mediaDevices?.getDisplayMedia;
    if(!game&&!display)return fallback('This browser can’t record video.');
    const options=[latest&&['Review last clip',()=>{FarmNavigation.push();preview();},'review-clip'],
      game&&['Record the game',()=>start(false),'record-game','Hide menus and controls'],
      display&&[window.AncestralNative?.linux?'Record this window':'Record my screen',()=>start(true),'record-screen',window.AncestralNative?.linux?'Include game menus and controls':'Choose a tab or screen, including menus and controls']];
    sheet(FarmPage.text('Tap Stop to watch or save your recording.')+
      FarmPage.fine('Up to two minutes, without sound.'+(latest?' A new clip replaces the last one.':'')),options);
  }
  // Keep even video dimensions across device rotations. Upscale with hard
  // pixel edges so the small canvas survives video compression.
  function canvasCapture(){
    const source=document.getElementById('farm-canvas'),copy=document.createElement('canvas');
    const ratio=Math.min(3,1280/Math.max(source.width,source.height));
    copy.width=2*Math.ceil(source.width*ratio/2);copy.height=2*Math.ceil(source.height*ratio/2);
    const ctx=copy.getContext('2d');ctx.imageSmoothingEnabled=false;
    function paint(){
      const scale=Math.min(copy.width/source.width,copy.height/source.height);
      const w=Math.round(source.width*scale),h=Math.round(source.height*scale);
      ctx.fillStyle='#203239';ctx.fillRect(0,0,copy.width,copy.height);
      ctx.drawImage(source,Math.round((copy.width-w)/2),Math.round((copy.height-h)/2),w,h);
    }
    const stream=copy.captureStream(24);paint();
    const timer=setInterval(paint,42);
    return {stream,cleanup:()=>clearInterval(timer)};
  }
  async function start(display){
    if(recording||starting?.isConnected)return;
    const request=starting=modal.querySelector('#editor');
    // A native screen picker may settle after the player left this visit.
    const cancelled=()=>starting!==request||!request.isConnected||!modal.open;
    let stream,cleanup,recorder,timer,stopButton;
    const chunks=[];
    let size=0,failed=false;
    function release(){
      cleanup?.();
      clearInterval(timer);
      stream?.getTracks().forEach(track=>track.stop());
      document.removeEventListener('visibilitychange',hidden);
      window.removeEventListener('pagehide',stop);
      stopButton?.remove();
      if(recording?.stop===stop)recording=null;
    }
    function stop(){
      if(recorder&&recorder.state!=='inactive')recorder.stop();
    }
    function hidden(){if(document.hidden)stop();}
    try{
      if(display)stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false});
      else ({stream,cleanup}=canvasCapture());
      if(document.hidden||cancelled()){release();return;}
      const mimeType=['video/webm;codecs=vp8','video/mp4','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
      recorder=new MediaRecorder(stream,{...(mimeType?{mimeType}:{}),videoBitsPerSecond:1000000});
      recorder.ondataavailable=({data})=>{
        if(!data.size)return;
        size+=data.size;
        if(size>limit){failed=true;stop();return;}
        chunks.push(data);
        if(size>=limit-1024*1024)stop();
      };
      recorder.onerror=()=>{failed=true;stop();};
      recorder.onstop=()=>{
        release();
        if(failed||!size)return fallback('Could not finish this clip. Try a shorter recording.');
        const type=(recorder.mimeType||chunks[0].type).split(';')[0];
        latest=new File(chunks,'Ancestral-'+Date.now()+(type==='video/mp4'?'.mp4':'.webm'),{type});
        if(document.hidden||modal.open&&modal.dataset.kind!=='life-recorder')
          toast('Recording ready. Open Screen recorder to review.');
        else preview();
      };
      stream.getVideoTracks()[0].onended=stop;
      recorder.start(1000);
      closeModal();
      recording={stop};
      stopButton=document.createElement('button');stopButton.type='button';stopButton.id='stop-recording';
      stopButton.setAttribute('aria-label','Stop recording');
      Object.assign(stopButton.style,{position:'fixed',zIndex:'2147483647',top:'max(8px, env(safe-area-inset-top))',
        left:'max(7px, env(safe-area-inset-left))',backgroundColor:'#a62232',color:'#fff6dd',border:'2px solid #ffc587',
        boxShadow:'0 2px #4b2130',fontSize:'14px',fontWeight:'bold',padding:'8px',borderRadius:'8px'});
      stopButton.onclick=stop;
      const began=performance.now();
      function update(){
        const seconds=Math.floor((performance.now()-began)/1000);
        if(seconds>=duration){stop();return;}
        const holder=modal.open?modal:document.body;
        if(stopButton.parentNode!==holder)holder.append(stopButton);
        stopButton.textContent='■ Stop  '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
      }
      update();timer=setInterval(update,250);
      document.addEventListener('visibilitychange',hidden);
      window.addEventListener('pagehide',stop);
    }catch(error){
      release();
      if(cancelled())return;
      if(error.name==='NotAllowedError'||error.name==='AbortError')toast('Screen recording cancelled.');
      else fallback('Could not start recording in this browser.');
    }finally{if(starting===request)starting=null;}
  }
  function preview(){
    const file=latest;
    if(!file)return open();
    const share=navigator.canShare?.({files:[file]});
    const root=sheet('<video controls playsinline aria-label="Recorded clip"></video>'+
      FarmPage.fine((file.size/1048576).toFixed(2)+' MB · Save to keep this clip. Check for private details before sharing.'),[
      ['Save recording to device',()=>save(file),'save-clip'],
      window.FarmGPT&&['Request a game change',()=>FarmGPT.open(file),'clip-change','Write a request in GPT'],
      FarmPage.group('Share or delete',[
        share&&['Share video',async()=>{
          try{await navigator.share({files:[file]});}
          catch(e){if(e.name!=='AbortError')toast('Save a copy to share it from Files.');}
        },'share-clip'],
        ['Discard this clip',()=>{latest=null;FarmNavigation.pop();FarmNavigation.replace();open();},'discard-clip']
      ])]);
    root.closest('form').addEventListener('farm-resume',()=>{
      FarmNavigation.replace();
      if(latest===file)preview();else open();
    });
    const video=root.querySelector('video'),url=URL.createObjectURL(file);
    Object.assign(video.style,{width:'100%',maxHeight:'40vh',backgroundColor:'#203239'});
    video.src=url;
    video.onerror=()=>{if(root.isConnected)toast('Preview unavailable. Save a copy to play on your device.');};
    const watch=new MutationObserver(()=>{
      if(root.isConnected&&modal.open)return;
      watch.disconnect();video.pause();URL.revokeObjectURL(url);
    });
    watch.observe(modal,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
  }
  async function save(file,valid=()=>true){
    if(saving)return toast('Finish saving the other file first.');
    saving=true;
    try{
      if(window.AncestralNative?.clipPart){
        if(file.size>limit)return toast('This file is over 24 MB. Save it in a browser.');
        if(!file.size)throw Error();
        const ext=file.type==='text/tab-separated-values'?'tsv':file.type==='image/png'?'png':file.type==='video/mp4'?'mp4':'webm';
        const chunk=96*1024;
        for(let offset=0;offset<file.size;offset+=chunk){
          const raw=await new Promise((ok,fail)=>{
            const reader=new FileReader();
            reader.onload=()=>ok(reader.result.split(',')[1]);reader.onerror=fail;
            reader.readAsDataURL(file.slice(offset,offset+chunk));
          });
          if(!valid())return;
          if(AncestralNative.clipPart(ext,offset,file.size,raw)===false)throw Error();
        }
      }else{
        const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;
        document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      }
    }catch{toast('Could not save this file. Check your storage and try again.');}
    finally{saving=false;}
  }
  return {open,latest:()=>latest,save};
})();
