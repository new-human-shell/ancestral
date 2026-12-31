/* Local files live only for this visit. Neither folder names nor image data
   belong in the player's save, a shared world or the next viewer. */
'use strict';
window.FarmImages=(()=>{
  let stepBack;
  function folder(name,parent){
    return {name,parent,folders:new Map(),files:[],top:0};
  }
  function selection(files,sort=false){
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
    if(sort){
      const collator=new Intl.Collator(undefined,{numeric:true,sensitivity:'base'});
      const queue=[root];
      for(const dir of queue){
        dir.files.sort((a,b)=>collator.compare(a.name,b.name));
        for(const child of dir.folders.values())queue.push(child);
      }
    }
    if(!root.files.length&&root.folders.size===1){
      const first=root.folders.values().next().value;
      first.parent=null;return first;
    }
    return root;
  }
  // File inputs don't expose parent paths. Reunite a single selection with
  // an explicitly opened directory only when the match is unambiguous.
  function locate(tree,file){
    let match;
    const queue=[tree];
    while(queue.length){
      const dir=queue.pop();
      for(const child of dir.folders.values())queue.push(child);
      for(let i=0;i<dir.files.length;i++){
        const other=dir.files[i];
        if(other.name!==file.name||other.size!==file.size||other.lastModified!==file.lastModified)continue;
        if(match)return null;
        match={dir,index:i};
      }
    }
    return match;
  }
  function open(initial,returnTo){
    const root=FarmPage.show('Images',`
      <div class="album">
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
          <div class="album-caption" aria-live="polite"><bdi></bdi><span></span></div>
          <div class="album-tools">
            <button type="button" data-photo="files">Files</button>
            <button type="button" data-photo="prev" aria-label="Previous image">‹</button>
            <button type="button" data-photo="zoom">Zoom</button>
            <button type="button" data-photo="next" aria-label="Next image">›</button>
          </div>
          <div class="album-reel">
            <div class="album-strip" role="group" aria-label="Images in this folder"></div>
            <button type="button" data-photo="folder" hidden>Open folder</button>
          </div>
        </div>
      </div>`,[],'images');
    const find=s=>root.querySelector(s),control=k=>find('[data-photo='+k+']');
    const shelf=find('.album-shelf'),list=find('.album-files'),path=find('.album-path');
    const view=find('.album-view'),stage=find('.album-stage'),paper=find('.album-paper');
    const status=find('[role=status]'),choose=find('input'),strip=find('.album-strip');
    let dir=folder('Photos'),original,url,index=0,zoom=1,folders,swipe,travelled=false;
    function revoke(){
      if(url)URL.revokeObjectURL(url);
      url=null;
    }
    function release(){
      if(!original)return;
      original.onload=original.onerror=null;
      original.removeAttribute('src');paper.replaceChildren();original=null;
      revoke();
      paper.hidden=true;
    }
    // Only decode images in and immediately beside the viewport. Releasing a
    // thumbnail cancels pending loads too, including on a rapid scroll or exit.
    function unload(button){
      const img=button.firstChild;
      if(!img)return;
      img.onload=img.onerror=null;
      if(img.pending)URL.revokeObjectURL(img.src);
      img.removeAttribute('src');img.remove();
    }
    const thumbnails=new IntersectionObserver(entries=>{
      for(const {isIntersecting,target:b} of entries){
        if(!strip.contains(b))continue;
        if(!isIntersecting){unload(b);continue;}
        if(b.firstChild||b.classList.contains('album-unreadable'))continue;
        const img=new Image();
        img.alt='';img.draggable=false;img.decoding='async';
        img.onload=img.onerror=event=>{
          URL.revokeObjectURL(img.src);img.pending=false;
          if(event.type==='error'){unload(b);b.classList.add('album-unreadable');}
        };
        img.pending=true;b.append(img);
        img.src=URL.createObjectURL(dir.files[b.dataset.thumb]);
      }
    },{root:strip,rootMargin:'0px 72px'});
    function clearStrip(){
      thumbnails.disconnect();
      for(const b of strip.children)unload(b);
      strip.replaceChildren();
    }
    function center(){
      const b=strip.children[index];
      if(b)strip.scrollLeft=b.offsetLeft+(b.offsetWidth-strip.clientWidth)/2;
    }
    function populate(){
      const frag=document.createDocumentFragment();
      dir.files.forEach((file,i)=>{
        const b=document.createElement('button');
        b.type='button';b.dataset.thumb=String(i);b.title=file.name;
        b.setAttribute('aria-label',file.name);
        // A swipe on the image can suppress the next synthesized click
        // in a WebView. Accept a stationary touch on its own, preserving
        // native horizontal scrolling and keyboard activation.
        let down;
        b.onpointerdown=e=>{down=e.pointerType==='touch'&&e.isPrimary?e:null;};
        b.onpointercancel=()=>{down=null;};
        b.onpointerup=e=>{
          if(down?.pointerId===e.pointerId&&Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)<8&&i!==index)show(i);
          down=null;
        };
        b.onclick=()=>{if(i!==index||!original)show(i);};
        frag.append(b);
      });
      strip.append(frag);
      for(const b of strip.children)thumbnails.observe(b);
      control('folder').hidden=!!returnTo||!folders||dir.files.length!==1||!!dir.parent;
    }
    function fit(){
      if(!original||paper.hidden)return;
      const w=original.naturalWidth,h=original.naturalHeight;
      const scale=Math.min(stage.clientWidth/w,stage.clientHeight/h);
      const ratio=zoom===0?1:scale*zoom;
      paper.style.width=Math.max(1,Math.round(w*ratio))+'px';
      paper.style.height=Math.max(1,Math.round(h*ratio))+'px';
      stage.scrollLeft=(stage.scrollWidth-stage.clientWidth)/2;
      stage.scrollTop=(stage.scrollHeight-stage.clientHeight)/2;
      stage.classList.toggle('album-zoom',zoom!==1);
      control('zoom').textContent=zoom===1?'Zoom':zoom===2&&scale*2<1?'1:1':'Fit';
    }
    function magnify(){
      zoom=zoom===1?2:zoom===2&&paper.clientWidth<original.naturalWidth?0:1;fit();
    }
    control('zoom').onclick=magnify;
    paper.onclick=()=>{if(!travelled)magnify();};
    const size=new ResizeObserver(()=>{fit();center();});
    size.observe(stage);
    function show(i){
      release();swipe=null;
      shelf.hidden=true;view.hidden=false;
      const files=dir.files;
      if(!strip.childElementCount)populate();
      const previous=strip.children[index];
      previous?.removeAttribute('aria-current');
      index=(i+files.length)%files.length;
      const current=strip.children[index],file=files[index];
      current.setAttribute('aria-current','true');
      center();
      find('.album-caption bdi').textContent=file.name;
      find('.album-caption span').textContent=(index+1)+' / '+files.length;
      control('prev').disabled=control('next').disabled=files.length===1;
      control('zoom').disabled=true;control('zoom').textContent='Zoom';
      zoom=1;stage.classList.remove('album-zoom');status.textContent='Opening…';
      const image=original=new Image();
      image.draggable=false;image.alt=file.name;
      paper.append(image);
      image.onerror=()=>{
        if(original!==image)return;
        release();status.textContent='Can’t open this image. Try another file.';
      };
      image.onload=()=>{
        if(original!==image)return;
        if(!image.naturalWidth||!image.naturalHeight)return image.onerror();
        // Display the browser's decoded original, including orientation and
        // animation. The temporary URL ceases to work outside this element.
        revoke();
        status.textContent='';paper.hidden=false;control('zoom').disabled=false;fit();
      };
      url=URL.createObjectURL(file);image.src=url;
    }
    function browse(next,message){
      release();clearStrip();dir=next;swipe=null;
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
      const selected=selection(input.files,input===folders);
      input.value='';
      if(!selected.files.length&&!selected.folders.size){
        if(dir.files.length||dir.folders.size)return toast('No images found.');
        return browse(selected,'No images found. Try another selection.');
      }
      const single=input===choose&&selected.files.length===1&&!selected.folders.size;
      let tree=dir;
      while(tree.parent)tree=tree.parent;
      const found=single?locate(tree,selected.files[0]):
        input===folders&&!view.hidden?locate(selected,dir.files[index]):null;
      if(found||input===choose&&selected.files.length&&!selected.folders.size){
        clearStrip();dir=found?.dir||selected;list.replaceChildren();
        show(found?.index||0);
      }else browse(selected);
    }
    choose.onchange=()=>pick(choose);
    control('choose').onclick=()=>choose.click();
    const android=!!window.AncestralUpdates;
    if(android||'webkitdirectory' in choose){
      folders=choose.cloneNode();
      // WebView delegates this distinct picker request to MediaChooser. A
      // regular photo pick never grants access to its containing directory.
      if(android)folders.accept='application/vnd.ancestral.photo-folder';
      else folders.webkitdirectory=true;
      folders.setAttribute('aria-label','Photo folder');
      folders.onchange=()=>pick(folders);
      const button=document.createElement('button');
      button.type='button';button.textContent='Choose folder';
      button.onclick=control('folder').onclick=()=>folders.click();
      choose.parentNode.append(folders,button);
    }
    control('prev').onclick=()=>show(index-1);
    control('next').onclick=()=>show(index+1);
    if(returnTo)control('files').textContent='Back';
    control('files').onclick=()=>returnTo?handleBack():browse(dir);
    control('up').onclick=()=>handleBack();
    // A swipe turns the page at fit size. At higher magnification leave both
    // axes to native scrolling and don't turn a pan into a tap-to-zoom.
    stage.onpointerdown=e=>{
      swipe=null;travelled=false;
      if(!e.isPrimary||e.button!==0)return;
      swipe={id:e.pointerId,x:e.clientX,y:e.clientY};
    };
    stage.onpointermove=e=>{
      if(e.pointerId!==swipe?.id)return;
      if(Math.hypot(e.clientX-swipe.x,e.clientY-swipe.y)>8){
        travelled=true;
        if(zoom===1&&!stage.hasPointerCapture(e.pointerId))stage.setPointerCapture(e.pointerId);
      }
    };
    stage.onpointercancel=()=>{swipe=null;travelled=true;};
    stage.onpointerup=e=>{
      if(e.pointerId!==swipe?.id)return;
      const x=e.clientX-swipe.x,y=e.clientY-swipe.y;
      swipe=null;
      if(zoom!==1||dir.files.length<2||Math.abs(x)<Math.max(32,Math.min(76,stage.clientWidth*.14))
        ||Math.abs(x)<Math.abs(y)*1.4)return;
      travelled=true;show(index+(x<0?1:-1));
    };
    root.onkeydown=e=>{
      if(view.hidden||!['ArrowLeft','ArrowRight'].includes(e.key)||zoom!==1||dir.files.length<2)return;
      e.preventDefault();e.stopPropagation();show(index+(e.key==='ArrowLeft'?-1:1));
      if(strip.contains(e.target))strip.children[index].focus({preventScroll:true});
    };
    const back=()=>{
      if(!root.isConnected||!modal.open)return false;
      if(!view.hidden){
        if(zoom!==1){zoom=1;fit();}
        else if(returnTo){if(!FarmNavigation.pop())returnTo();}
        else{
          browse(dir);
          list.querySelectorAll('[data-entry=image]')[index]?.focus({preventScroll:true});
        }
      }else if(dir.parent){
        const child=dir;
        browse(dir.parent);
        list.children[Array.from(dir.folders.values()).indexOf(child)]?.focus({preventScroll:true});
      }
      else return false;
      return true;
    };
    stepBack=back;
    FarmNavigation.onBack(back,root);
    function forget(){
      // The browser may keep an entire page alive in its back/forward cache.
      for(const input of root.querySelectorAll('input[type=file]'))input.value='';
      find('.album-caption bdi').textContent='';
      find('.album-caption span').textContent='';
      status.textContent='';
      initial=returnTo=null;control('files').textContent='Files';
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
    if(initial instanceof File){dir=selection([initial]);if(dir.files.length)return show(0);}
    browse(dir);
  }
  return {open,back:()=>stepBack?.()||false};
})();
