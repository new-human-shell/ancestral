/* The device camera lives separately from the illustrated in-game album.
   A browser preview lasts only while its sheet is on screen. */
'use strict';
window.FarmCamera=(()=>{
  const done=['Done',()=>closeModal(),'camera-done'];
  const sheet=(content,options)=>FarmPage.show('Camera',content,[...options,done],'device-camera');
  function open(){
    if(typeof window.AncestralNative?.openCamera==='function'){
      try{window.AncestralNative.openCamera();}
      catch{toast('Camera is unavailable on this device.');}
      return;
    }
    // A phone's capture picker has its usual flash, lenses and retake controls.
    if(navigator.maxTouchPoints||!navigator.mediaDevices?.getUserMedia)capture();
    else live();
  }
  function capture(){
    const root=sheet(FarmPage.text('Use the camera on this device. A preview stays here until you close it.'),
      [['Open camera',capture,'camera-again'],navigator.mediaDevices?.getUserMedia&&['Live view',live,'camera-live']]);
    const input=document.createElement('input');
    input.type='file';input.accept='image/*';input.setAttribute('capture','environment');
    input.hidden=true;root.append(input);
    input.onchange=async()=>{
      const file=input.files?.[0];
      if(!file||!root.isConnected)return;
      if(!/^image\/(jpeg|png|webp|heic|heif|avif)$/i.test(file.type)||file.size>48*1024*1024){
        toast('Choose a photo smaller than 48 MB.');return;
      }
      try{
        const image=new Image(),reader=new FileReader();
        image.src=await new Promise((ok,fail)=>{
          reader.onload=()=>ok(reader.result);reader.onerror=fail;reader.readAsDataURL(file);
        });
        await image.decode();
        if(root.isConnected)preview(image,capture);
      }catch{if(root.isConnected)toast('This photo could not be opened. Try again.');}
    };
    try{input.click();}catch{toast('Camera access is unavailable in this browser.');}
  }
  function frame(el){
    el.style.width='100%';el.style.maxHeight='44vh';el.style.objectFit='contain';
    el.style.imageRendering='auto';
  }
  function preview(image,retake){
    const width=image.videoWidth||image.naturalWidth,height=image.videoHeight||image.naturalHeight;
    if(!width||!height){toast('Wait for the camera to be ready.');return;}
    const scale=Math.min(1,4096/Math.max(width,height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
    canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
    canvas.setAttribute('aria-label','Photo preview');frame(canvas);
    function download(){
      canvas.toBlob(blob=>{
        if(!blob){toast('Could not save this picture.');return;}
        const link=document.createElement('a');
        link.href=URL.createObjectURL(blob);link.download='Ancestral-'+Date.now()+'.jpg';
        document.body.append(link);link.click();link.remove();
        setTimeout(()=>URL.revokeObjectURL(link.href),60000);
      },'image/jpeg',.95);
    }
    const root=sheet(FarmPage.fine('This preview is private. Download a copy before closing to keep it.'),
      [['Download photo',download,'camera-save'],['Retake',retake,'camera-retake']]);
    root.prepend(canvas);
  }
  async function live(){
    const root=sheet('<video muted autoplay playsinline aria-label="Camera preview"></video>',
      [['Take photo',()=>preview(video,live),'camera-shutter']]);
    const video=root.querySelector('video');
    video.muted=true;frame(video);
    let stream,closed=false;
    function stop(){
      closed=true;watch.disconnect();
      window.removeEventListener('pagehide',stop);
      document.removeEventListener('visibilitychange',hidden);
      stream?.getTracks().forEach(track=>track.stop());
      video.srcObject=null;
    }
    function hidden(){
      if(!document.hidden)return;
      stop();if(root.isConnected)closeModal();
    }
    // Closing, replacing or dismissing the sheet must release the camera,
    // including when a permission request is still on screen.
    const watch=new MutationObserver(()=>{if(!root.isConnected||!modal.open)stop();});
    watch.observe(modal,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
    window.addEventListener('pagehide',stop);
    document.addEventListener('visibilitychange',hidden);
    try{
      stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
      if(closed||!root.isConnected){stop();return;}
      video.srcObject=stream;
      await video.play();
    }catch{
      stop();
      if(root.isConnected)sheet(FarmPage.text('Camera is unavailable. Check your browser permissions or use the photo picker.'),
        [['Use photo picker',capture,'camera-pick'],['Try again',live,'camera-live']]);
    }
  }
  return {open};
})();
