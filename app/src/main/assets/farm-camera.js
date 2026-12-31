/* The device camera lives separately from the illustrated in-game album.
   A browser preview lasts only while its sheet is on screen. */
'use strict';
window.FarmCamera=(()=>{
  const done=['Done',()=>closeModal(),'camera-done'];
  const sheet=(content,options)=>FarmPage.show('Camera',content,[...options,done],'device-camera');
  function open(){
    if(typeof window.AncestralNative?.openCamera==='function'){
      nativeMenu();
      try{window.AncestralNative.openCamera();}
      catch{toast('Camera is unavailable on this device.');}
      return;
    }
    // A phone's capture picker has its usual flash, lenses and retake controls.
    if(navigator.maxTouchPoints||!navigator.mediaDevices?.getUserMedia)capture();
    else live();
  }
  const art=back=>['Make pixel art',()=>FarmPixelArt.pick(back),'camera-art','Choose a photo from this device'];
  function nativeMenu(){
    sheet('',[art(nativeMenu),['Take another photo',open,'camera-again']]);
  }
  function capture(launch=true){
    const root=sheet(FarmPage.text('Take a photo with this device. You can review it before saving.'),
      [['Open camera',capture,'camera-again'],art(()=>capture(false)),navigator.mediaDevices?.getUserMedia&&['Use camera here',()=>{FarmNavigation.push();live();},'camera-live']]);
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
    if(!launch)return;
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
    review(canvas,retake);
  }
  function review(canvas,retake){
    function copy(view){
      canvas.toBlob(blob=>{
        if(!blob){toast('Could not save this picture.');return;}
        if(!root.isConnected||!modal.open)return;
        const name='Ancestral-'+Date.now()+(view?'.png':'.jpg');
        if(view)return FarmImages.open(new File([blob],name,{type:blob.type}),()=>review(canvas,retake));
        const link=document.createElement('a');
        link.href=URL.createObjectURL(blob);link.download=name;
        document.body.append(link);link.click();link.remove();
        setTimeout(()=>URL.revokeObjectURL(link.href),60000);
      },view?'image/png':'image/jpeg',.95);
    }
    const root=sheet(FarmPage.fine('Save a copy before closing to keep this photo.'),
      [['Save photo to device',()=>copy(false),'camera-save'],
       ['Open in Images',()=>copy(true),'camera-view'],
       ['Make pixel art',()=>FarmPixelArt.preview(canvas,()=>review(canvas,retake),true),'camera-art'],
       ['Take another photo',retake,'camera-retake']]);
    root.prepend(canvas);
    // A review replaces the capture sheet and stops the active stream.
    // Rebuild the camera on Back without firing the device picker again.
    FarmNavigation.onBack(()=>{retake(false);return true;},root);
  }
  async function live(){
    const root=sheet('<video muted autoplay playsinline aria-label="Camera preview"></video>',
      [['Take photo',()=>preview(video,live),'camera-shutter'],art(live)]);
    const video=root.querySelector('video');
    video.muted=true;frame(video);
    root.closest('#editor').addEventListener('farm-resume',()=>{
      if(closed){FarmNavigation.replace();live();}
    });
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
      if(root.isConnected)sheet(FarmPage.text('Can’t open the camera here. Check camera access in your browser settings.'),
        [['Use device camera',capture,'camera-pick'],art(()=>capture(false)),['Try again',live,'camera-live']]);
    }
  }
  return {open};
})();
