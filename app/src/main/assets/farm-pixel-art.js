/* Convert a local photo into a new picture. No storage, network, account or
   camera access is needed to render a canvas. Only Save creates a file. */
'use strict';
window.FarmPixelArt=(()=>{
  function make(source,detail=96){
    const w=source.naturalWidth||source.videoWidth||source.width;
    const h=source.naturalHeight||source.videoHeight||source.height;
    if(!(w>0&&h>0&&Number.isFinite(detail)&&detail>0))throw Error('Choose a readable photo.');
    const scale=Math.min(1,Math.min(detail,256)/Math.max(w,h));
    // Use the same pixel palette as the music sleeves but keep the entire
    // photo. Rounding one edge of a panorama must not crop the other edge.
    return FarmRecords.pixelate(source,w*scale,h*scale,false);
  }
  function enlarge(pixels){
    const out=document.createElement('canvas');
    const scale=Math.max(1,Math.floor(1152/Math.max(pixels.width,pixels.height)));
    out.width=pixels.width*scale;out.height=pixels.height*scale;
    const d=out.getContext('2d');
    d.imageSmoothingEnabled=false;
    d.drawImage(pixels,0,0,out.width,out.height);
    return out;
  }
  function preview(source,back=closeModal,fromCamera=false,resolution=96){
    let pixels=make(source,resolution);
    const root=FarmPage.show('Pixel art',
      '<div class="life-line" role="group" aria-label="Pixel detail"></div>'+
      FarmPage.fine('Your original stays unchanged. This picture stays on your device.'),[
      ['Save a PNG copy',()=>save(false),'pixel-save'],
      ['Open in Images',()=>save(true),'pixel-view'],
      !fromCamera&&['Choose another photo',()=>pick(back),'pixel-another'],
      [fromCamera?'Back to photo':'Back',()=>{if(!FarmNavigation.pop())back();},'pixel-back']
    ],'pixel-art');
    const choices=root.querySelector('.life-line'),button=root.querySelector('[data-choice=pixel-save]');
    function show(next,detail){
      pixels.remove();pixels=next;resolution=detail;
      pixels.className='life-pixel';pixels.setAttribute('aria-label','Pixel art preview');
      pixels.style.maxHeight='40vh';pixels.style.objectFit='contain';
      root.prepend(pixels);
      for(const item of choices.children){
        const match=detail===Number(item.dataset.detail);
        item.classList.toggle('chosen',match);item.setAttribute('aria-pressed',String(match));
      }
    }
    for(const [value,label] of [[48,'Bold'],[96,'Classic'],[144,'Fine']]){
      const b=document.createElement('button');
      b.type='button';b.className='life-option';b.style.textAlign='center';
      b.dataset.detail=value;b.textContent=label;
      b.onclick=()=>show(make(source,value),value);
      choices.append(b);
    }
    show(pixels,resolution);
    async function save(view){
      if(button.disabled)return;
      button.disabled=true;
      try{
        const blob=await new Promise(ok=>enlarge(pixels).toBlob(ok,'image/png'));
        if(!root.isConnected||!modal.open)return;
        if(!blob)throw Error();
        const file=new File([blob],'Ancestral-pixels-'+Date.now()+'.png',{type:'image/png'});
        if(view)return FarmImages.open(file,()=>preview(source,back,fromCamera,resolution));
        await FarmRecorder.save(file);
      }catch{toast('Could not save the copy. Try again.');}
      finally{button.disabled=false;}
    }
  }
  // Keep the existing sheet if a picker is canceled. A delayed response
  // from the device must never reopen a photo after leaving this sheet.
  let cancel;
  function pick(back=closeModal){
    cancel?.();
    const root=modal.querySelector('.little-life');
    if(!root||!modal.open)return;
    const input=document.createElement('input');
    const live=()=>cancel===finish&&root.isConnected&&modal.open;
    const observer=new MutationObserver(()=>{if(!live())finish();});
    function finish(){
      observer.disconnect();window.removeEventListener('record-cover',receive);
      input.remove();if(cancel===finish)cancel=null;
    }
    cancel=finish;
    observer.observe(modal,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
    async function decode(url){
      try{
        const image=new Image();image.src=url;
        await image.decode();
        if(live())preview(image,back);
      }catch{if(live())toast('Couldn’t open that photo. Try another.');}
      finally{finish();}
    }
    function receive({detail}){
      if(live()&&typeof detail==='string'&&detail.startsWith('data:image/jpeg;base64,'))decode(detail);
    }
    try{
      // The Android music picker gives us a small local image with metadata
      // removed. It does not involve a model or send anything to a service.
      if(window.AncestralGPT?.chooseCover){
        window.addEventListener('record-cover',receive,{once:true});
        AncestralGPT.chooseCover();return;
      }
      input.type='file';input.hidden=true;input.accept='image/*';root.append(input);
      input.oncancel=finish;
      input.onchange=async()=>{
        const file=input.files?.[0];
        if(!file||!live())return finish();
        if(!/^image\/(jpeg|png|gif|webp|heic|heif|avif)$/i.test(file.type)||file.size>48*1024*1024){
          toast('Choose a photo under 48 MB.');return finish();
        }
        const url=URL.createObjectURL(file);
        try{await decode(url);}finally{URL.revokeObjectURL(url);}
      };
      input.click();
    }catch{finish();toast('Couldn’t open your photos.');}
  }
  return {make,preview,pick};
})();
