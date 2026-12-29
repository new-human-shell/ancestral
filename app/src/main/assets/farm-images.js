/* The picker is the only source of files. Keep the directory and its URLs
   inside this visit to Images, outside the player's save and shared world. */
'use strict';
window.FarmImages=(()=>{
  let stepBack;
  function folder(name,parent){
    return {name,parent,folders:new Map(),files:[],top:0};
  }
  function selection(files){
    const root=folder('Photos');
    for(const file of files){
      if(!file.type.startsWith('image/')&&!/\.(png|webp|jpe?g|bmp|gif|avif|heif|heic)$/i.test(file.name))continue;
      const parts=(file.webkitRelativePath||'').split('/').slice(0,-1);
      let dir=root;
      for(const part of parts){
        if(!dir.folders.has(part))dir.folders.set(part,folder(part,dir));
        dir=dir.folders.get(part);
      }
      dir.files.push(file);
    }
    if(!root.files.length&&root.folders.size===1){
      const first=root.folders.values().next().value;
      first.parent=null;return first;
    }
    return root;
  }
  function open(){
    const root=FarmPage.show('Images',`
      <div class="album">
        <div class="album-tabs" role="group" aria-label="Image style">
          <button type="button" data-view="reality" aria-pressed="true">Reality</button>
          <button type="button" data-view="fiction" aria-pressed="false">Fiction</button>
        </div>
        <div class="album-shelf">
          <div class="album-path" hidden><button type="button" data-photo="up">‹ Up</button><bdi></bdi></div>
          <div class="album-files"></div>
          <div class="album-pick">
            <input type="file" autocomplete="off" accept="image/*" multiple hidden aria-label="Photos">
            <button type="button" data-photo="choose">Choose photos</button>
          </div>
        </div>
        <div class="album-view" hidden>
          <div class="album-stage"><div class="album-paper" hidden></div><span role="status"></span></div>
          <div class="album-caption"><bdi></bdi><span></span></div>
          <div class="album-tools">
            <button type="button" data-photo="files">Files</button>
            <button type="button" data-photo="prev" aria-label="Previous image">‹</button>
            <button type="button" data-photo="zoom">Zoom</button>
            <button type="button" data-photo="next" aria-label="Next image">›</button>
          </div>
        </div>
      </div>`,[],'images');
    const find=s=>root.querySelector(s),control=k=>find('[data-photo='+k+']');
    const shelf=find('.album-shelf'),list=find('.album-files'),path=find('.album-path');
    const view=find('.album-view'),stage=find('.album-stage'),paper=find('.album-paper');
    const status=find('[role=status]'),choose=find('input');
    const tabs=[...root.querySelectorAll('[data-view]')];
    let dir=folder('Photos'),original,canvas,url,index=0,zoom=1,fiction=false;
    function revoke(){
      if(url)URL.revokeObjectURL(url);
      url=null;
    }
    function release(){
      if(!original)return;
      original.onload=original.onerror=null;
      if(canvas)canvas.width=canvas.height=0;
      original.removeAttribute('src');paper.replaceChildren();original=canvas=null;
      revoke();
      paper.hidden=true;
    }
    function style(){
      for(const button of tabs)button.setAttribute('aria-pressed',String((button.dataset.view==='fiction')===fiction));
      if(canvas)canvas.hidden=fiction;
      if(original)original.hidden=!fiction;
    }
    for(const button of tabs)button.onclick=()=>{fiction=button.dataset.view==='fiction';style();};
    function fit(){
      if(!original||paper.hidden)return;
      const w=original.naturalWidth,h=original.naturalHeight;
      const scale=Math.min(stage.clientWidth/w,stage.clientHeight/h);
      const ratio=zoom===0?1:scale*zoom;
      paper.style.width=Math.max(1,Math.round(w*ratio))+'px';
      paper.style.height=Math.max(1,Math.round(h*ratio))+'px';
      stage.scrollLeft=(stage.scrollWidth-stage.clientWidth)/2;
      stage.scrollTop=(stage.scrollHeight-stage.clientHeight)/2;
      control('zoom').textContent=zoom===1?'Zoom':zoom===2&&scale*2<1?'1:1':'Fit';
    }
    control('zoom').onclick=paper.onclick=()=>{
      zoom=zoom===1?2:zoom===2&&paper.clientWidth<original.naturalWidth?0:1;fit();
    };
    const size=new ResizeObserver(fit);
    size.observe(stage);
    function show(i){
      release();
      shelf.hidden=true;view.hidden=false;
      const files=dir.files;
      index=(i+files.length)%files.length;
      const file=files[index];
      find('.album-caption bdi').textContent=file.name;
      find('.album-caption span').textContent=(index+1)+' / '+files.length;
      control('prev').disabled=control('next').disabled=files.length===1;
      control('zoom').disabled=true;control('zoom').textContent='Zoom';
      zoom=1;status.textContent='Opening…';
      const image=original=new Image();
      image.draggable=false;image.alt=file.name;
      paper.append(image);style();
      image.onerror=()=>{
        release();status.textContent='Can’t open this image. Try another file.';
      };
      image.onload=()=>{
        if(!image.naturalWidth||!image.naturalHeight)return image.onerror();
        // Use the game's existing palette and leave the original untouched.
        try{canvas=FarmPixelArt.make(image,128);}catch{return image.onerror();}
        canvas.setAttribute('role','img');canvas.setAttribute('aria-label',file.name+' · pixel art');
        // The decoded element stays in this panel. Even another tab that
        // knows the old URL can no longer use it to fetch the photo.
        revoke();
        paper.append(canvas);style();
        status.textContent='';paper.hidden=false;control('zoom').disabled=false;fit();
      };
      url=URL.createObjectURL(file);image.src=url;
    }
    function browse(next,message){
      release();dir=next;
      view.hidden=true;shelf.hidden=false;list.replaceChildren();
      path.hidden=!dir.files.length&&!dir.folders.size;
      path.querySelector('bdi').textContent=dir.name;
      control('up').hidden=!dir.parent;
      function row(kind,name,action){
        const button=document.createElement('button'),label=document.createElement('bdi');
        button.type='button';button.dataset.entry=kind;button.title=name;
        label.textContent=name;button.append(label);
        button.onclick=()=>{dir.top=list.scrollTop;action();};
        list.append(button);
      }
      for(const child of dir.folders.values())row('folder',child.name,()=>browse(child));
      dir.files.forEach((file,i)=>row('image',file.name,()=>show(i)));
      if(!list.childElementCount){
        list.innerHTML='<div class="album-empty"><i aria-hidden="true"></i><span role="status"></span></div>';
        list.querySelector('span').textContent=message||'Open photos from this device';
      }
      list.scrollTop=dir.top;
    }
    function pick(input){
      if(!root.isConnected||!modal.open||!input.files.length){input.value='';return;}
      const selected=selection(input.files);
      input.value='';
      if(!selected.files.length&&!selected.folders.size){
        if(dir.files.length||dir.folders.size)return toast('No images found.');
        return browse(selected,'No images found. Try another selection.');
      }
      dir=selected;
      if(input===choose&&dir.files.length&&!dir.folders.size){
        show(0);
      }else browse(dir);
    }
    choose.onchange=()=>pick(choose);
    control('choose').onclick=()=>choose.click();
    if('webkitdirectory' in choose&&matchMedia('(pointer:fine)').matches&&
       !window.AncestralUpdates&&window.AncestralNative?.platform!=='ios'){
      const folders=choose.cloneNode(),button=document.createElement('button');
      folders.webkitdirectory=true;folders.setAttribute('aria-label','Photo folder');
      folders.onchange=()=>pick(folders);
      button.type='button';button.textContent='Choose folder';button.onclick=()=>folders.click();
      choose.parentNode.append(folders,button);
    }
    control('prev').onclick=()=>show(index-1);
    control('next').onclick=()=>show(index+1);
    control('files').onclick=()=>browse(dir);
    control('up').onclick=()=>browse(dir.parent);
    root.onkeydown=e=>{
      if(view.hidden||!['ArrowLeft','ArrowRight'].includes(e.key)||zoom!==1)return;
      e.preventDefault();e.stopPropagation();show(index+(e.key==='ArrowLeft'?-1:1));
    };
    const back=()=>{
      if(!root.isConnected||!modal.open)return false;
      if(!view.hidden){
        if(zoom!==1){zoom=1;fit();}
        else browse(dir);
      }else if(dir.parent)browse(dir.parent);
      else return false;
      return true;
    };
    stepBack=back;
    function forget(){
      // The browser may keep an entire page alive in its back/forward cache.
      // Leave it with an empty picker, including all filenames and subfolders.
      for(const input of root.querySelectorAll('input[type=file]'))input.value='';
      find('.album-caption bdi').textContent='';
      find('.album-caption span').textContent='';
      status.textContent='';
      browse(folder('Photos'));
    }
    window.addEventListener('pagehide',forget);
    const cleanup=new MutationObserver(()=>{
      if(root.isConnected&&modal.open)return;
      cleanup.disconnect();size.disconnect();
      window.removeEventListener('pagehide',forget);
      forget();
      if(stepBack===back)stepBack=null;
    });
    cleanup.observe(modal,{attributes:true,attributeFilter:['open']});
    cleanup.observe(modalContent,{childList:true});
    browse(dir);
  }
  return {open,back:()=>stepBack?.()||false};
})();
