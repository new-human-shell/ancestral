/* Large files stay in the picker. Only small, fixed-size slices go over
   the network. The family connection authorizes each upload and download. */
'use strict';
window.FarmWhatFiles=(()=>{
  const base='https://thedynamiclinker.com/yhwh/ios/ancestral/api/what-files/';
  const chunk=8*1024*1024,maximum=5*1024**3;
  const api=(op,fields)=>FarmTogether.what('what-'+op,fields);
  const valid=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
  const limit=data=>Number.isSafeInteger(data.maxAttachmentBytes)&&data.maxAttachmentBytes>0
    ?Math.min(maximum,data.maxAttachmentBytes):0;
  function size(bytes){
    const unit=bytes>=1024**3?3:bytes>=1024**2?2:bytes>=1024?1:0;
    return +(bytes/1024**unit).toFixed(1)+' '+['B','KiB','MiB','GiB'][unit];
  }
  function asFile(file,max){
    if(!max)return false;
    if(!file.size)throw Error('This file is empty.');
    if(file.size>max)throw Error('Choose a file up to '+size(max)+'.');
    // Keep the photo and short-video composer for ordinary camera captures.
    return file.size>chunk||!(/^image\/(jpeg|png|webp)$/.test(file.type)||
      /^video\/(mp4|webm|quicktime)$/.test(file.type));
  }

  // One transfer per draft. An interrupted PUT resumes at that part. A lost
  // reply after Send retries the same nonce without uploading a second copy.
  function transfer(file,target,nonce){
    const owner=FarmTogether.familyCacheId();
    const ctl=new AbortController(),signal=ctl.signal;
    const parts=Math.ceil(file.size/chunk);
    let token='',part=0,committing=false;
    function cancel(){
      if(committing)return;
      ctl.abort();
      if(token&&owner===FarmTogether.familyCacheId()){
        const upload=token;token='';
        try{api('cancel',{upload}).catch(()=>{});}catch{}
      }
    }
    async function send(fields,alive,progress){
      function check(){
        if(signal.aborted||!alive()||FarmTogether.familyCacheId()!==owner){
          cancel();throw Error('Upload canceled.');
        }
      }
      const update=()=>progress(Math.floor(100*Math.min(part*chunk,file.size)/file.size));
      try{
        check();update();
        if(part<parts){
          const res=await api('upload',{...target,nonce,name:file.name,type:file.type||'application/octet-stream',size:file.size});
          if(!valid(res.token)||res.partSize!==chunk||res.parts!==parts)throw Error('Could not start the upload.');
          if(token!==res.token)part=0;
          token=res.token;check();update();
        }
        for(;part<parts;part++){
          check();
          const start=part*chunk,end=Math.min(file.size,start+chunk);
          const body=file.slice(start,end,'application/octet-stream');
          if(body.size!==end-start)throw Error('Choose the file again.');
          const r=await fetch(base+token+'/'+part,{method:'PUT',credentials:'omit',redirect:'error',
            referrerPolicy:'no-referrer',headers:{'Content-Type':'application/octet-stream'},body,signal});
          if(!r.ok||(await r.json()).part!==part)throw Error('Part did not arrive.');
          progress(Math.floor(100*end/file.size));
        }
        check();progress(null);
        committing=true;
        const result=await api('send',{...fields,nonce,upload:token});
        token='';
        return result;
      }catch(e){
        if(signal.aborted)throw Error('Upload canceled.');
        if(committing||!token)throw e;
        throw Error('Upload stopped. Tap Send to resume.');
      }finally{committing=false;}
    }
    return {send,cancel,get canceled(){return signal.aborted;}};
  }

  // Do not prefetch signed links. Even a visible bubble needs an explicit
  // tap. Discard the URL and release the player when the chat is covered.
  function show(box,message,room,alive,warn){
    const movie=message.media==='movie';
    const label=message.fileName+' · '+size(message.fileSize);
    const name=document.createElement('bdi');
    name.textContent=label;
    const button=document.createElement('button');
    button.type='button';button.textContent=movie?'Play video':'Download';
    let player,revision=0;
    function reset(){
      ++revision;
      if(player){
        player.onerror=null;player.pause();player.removeAttribute('src');player.load();player=null;
      }
      button.disabled=false;box.replaceChildren(name,button);
    }
    reset();
    button.onclick=async event=>{
      if(!event.isTrusted||!alive()||button.disabled)return;
      const ticket=++revision;
      button.disabled=true;warn('');
      try{
        const info=await api('download',{room,message:message.id});
        if(ticket!==revision||!alive()||!box.isConnected)return;
        if(!valid(info.token)||info.size!==message.fileSize)throw Error('Try this file again.');
        const url=base+info.token;
        if(movie){
          const v=player=document.createElement('video');
          v.controls=v.playsInline=true;v.crossOrigin='anonymous';
          v.preload='metadata';v.setAttribute('aria-label',message.fileName);
          v.onerror=()=>{
            if(ticket!==revision)return;
            reset();warn('Could not play this video. Tap Play video to try again.');
          };
          box.replaceChildren(name,v);
          v.src=url;
          v.play().catch(()=>{}); // Some devices require a tap on native controls.
        }else{
          const open=()=>{
            if(!alive()||ticket!==revision)return;
            if(window.PorchNative?.openWhatLink)PorchNative.openWhatLink(url);
            else{
              const a=document.createElement('a');
              a.href=url;a.rel='noopener noreferrer';a.target='_blank';a.download=info.name;
              a.click();
            }
            reset();
          };
          // A slow authorization can consume the browser's gesture window.
          if(navigator.userActivation?.isActive===false){
            const ready=document.createElement('button');
            ready.type='button';ready.textContent='Open file';
            ready.onclick=e=>{if(e.isTrusted)open();};
            box.replaceChildren(name,ready);
          }else open();
        }
      }catch(e){if(ticket===revision)warn(e);}
      finally{button.disabled=false;}
    };
    return reset;
  }
  return {limit,size,asFile,transfer,show};
})();
