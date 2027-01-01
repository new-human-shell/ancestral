/* YHWH El's static music shelf. See new-human-shell/yhwh-el 521d2a00
   etc/default/{levels,songs}.json. No search terms or photos leave the device.
   Only an explicit play or download request contacts the selected recording's host. */
'use strict';
window.FarmRecords=(()=>{
  // Keep the original keys for saved hearts and custom covers.
  const entries=[
    ["dawkins","Dust in the Wind","Kansas","tH2w6Oxx0kQ"],
    ["nietzsche","O Fortuna","Carl Orff","GXFSK0ogeg4"],
    ["samuel","Hallelujah","John Cale","vEOZLQ3d1FI"],
    ["genesis","Take Me to Church","Hozier","PVjiKRfKpPI"],
    ["exodus","When You Believe","Michelle Pfeiffer & Sally Dworsky","NieC8KA0EvI",140],
    ["chandelier","Chandelier","Sia","2vjPBrBU-TM"],
    ["alive","Alive","Sia","t2NgsJrrAyM"],
    ["bird-set-free","Bird Set Free","Sia","KrT_0J6m6y8"],
    ["footprints","Footprints","Sia","gAmlaJSOyd0"],
    ["unstoppable","Unstoppable","Sia","cxjvTXo9WWM"],
    ["cheap-thrills","Cheap Thrills","Sia","zJSNy0tQkOc"],
    ["sunrise-sunset","Sunrise, Sunset","Fiddler on the Roof","DBJeF_Lav2o"],
    ["turn-turn-turn","Turn! Turn! Turn!","The Byrds","xVOJla2vYx8"],
    ["father-and-son","Father and Son","Cat Stevens","P6zaCV4niKk"],
    ["o-caritas","O’ Caritas","Cat Stevens","4h6oeDq3Wf8"],
    ["where-do-the-children-play","Where Do the Children Play?","Cat Stevens","Eb4kfolKwGA"],
    ["the-boy-with-a-moon-and-star-on-his-head","The Boy With a Moon and Star on His Head","Cat Stevens","AaUii7TOvLM"],
    ["trouble","Trouble","Cat Stevens","R2O3Se5024s"],
    ["dont-be-shy","Don’t Be Shy","Cat Stevens","TyEgdgm3vBI"],
    ["for-the-damaged-coda","For the Damaged Coda","Blonde Redhead","5SSdvNcAagI"],
    ["spread-sheet-music","Astounding","YHWH","astounding"],
    ["sabaton-night-witches","Night Witches","Sabaton","jcemHIqmkYI"],
    ["sabaton-ghost-division","Ghost Division","Sabaton","ICfzQVh3lvs"],
    ["sabaton-great-war","Great War","Sabaton","HkbG39-T4H0"],
    ["sabaton-gott-mit-uns","Gott Mit Uns","Sabaton","rLXBjLN1fOY"],
    ["sabaton-killing-ground","Killing Ground","Sabaton","f56Yrs445XU"],
    ["sabaton-carolus-rex","Carolus Rex","Sabaton","nxwv8-oAasI"],
    ["sabaton-lion-from-the-north","The Lion from the North","Sabaton","KkszNmr6Qh0"]
  ];
  const catalog=Object.fromEntries(entries.map(([key,title,where,source,start=0],i)=>{
    const id='el-'+key;
    return [id,{id,title,where,source,start,index:i}];
  }));
  const movie='https://raw.githubusercontent.com/new-human-shell/yhwh-el/521d2a00725f71b4e46d2e853aa1070aee309704/share/yhwh/assets/songs/spread-sheet-music.mp4';

  // Draw a center crop into one low-resolution canvas. Quantize RGB channels
  // independently to a 512-colour palette. Keep the alpha channel intact.
  function pixelate(source,width=72,height=0,crop=true){
    const w=source.naturalWidth||source.videoWidth||source.width;
    const h=source.naturalHeight||source.videoHeight||source.height;
    if(!(w>0&&h>0))throw Error('Choose a readable image.');
    const size=n=>Math.min(512,Math.max(1,Math.round(n)));
    const c=document.createElement('canvas');
    c.width=size(width);c.height=size(height||h*c.width/w);
    const d=c.getContext('2d'),scale=Math.min(w/c.width,h/c.height);
    const sw=c.width*scale,sh=c.height*scale;
    d.imageSmoothingQuality='high';
    if(crop)d.drawImage(source,(w-sw)/2,(h-sh)/2,sw,sh,0,0,c.width,c.height);
    else d.drawImage(source,0,0,c.width,c.height);
    const frame=d.getImageData(0,0,c.width,c.height);
    for(let i=0;i<frame.data.length;i++)if(i%4!==3)frame.data[i]=Math.round(frame.data[i]*7/255)*255/7;
    d.putImageData(frame,0,0);return c;
  }
  const key=id=>'ancestral.cover.v1.'+id;
  function custom(canvas,id){
    canvas.dataset.cover=id;
    let data;
    try{data=localStorage.getItem(key(id));}catch{return;}
    if(!data?.startsWith('data:image/png;base64,'))return;
    const img=new Image();
    img.onload=()=>{
      if(canvas.dataset.cover!==id||localStorage.getItem(key(id))!==data)return;
      const d=canvas.getContext('2d');d.imageSmoothingEnabled=false;
      d.drawImage(img,0,0,canvas.width,canvas.height);
    };
    img.src=data;
  }
  // One offline atlas, four columns in catalog order. Each tile was
  // illustrated from its video thumbnail, or a frame from Astounding.
  let sleeves;
  function art(canvas,track){
    if(track.poster){
      const image=new Image();
      canvas.dataset.art=track.source;
      image.onload=()=>{
        if(canvas.dataset.art!==track.source)return;
        canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
        canvas.getContext('2d').drawImage(image,0,0);
      };
      image.src=track.poster;return;
    }
    if(!sleeves){
      const sheet=new Image();
      sleeves=new Promise(resolve=>{
        sheet.onload=()=>resolve(sheet);
        sheet.onerror=()=>resolve(null);
        sheet.src='art/tubes.webp';
      });
    }
    canvas.width=canvas.height=112;
    const d=canvas.getContext('2d');
    d.fillStyle='#26233f';d.fillRect(0,0,112,112);
    sleeves.then(sheet=>{
      if(sheet){
        const i=track.index;
        d.drawImage(sheet,(i%4)*112,Math.floor(i/4)*112,112,112,0,0,112,112);
        canvas.dataset.art=track.source;
      }
      custom(canvas,track.id);
    });
  }
  // Source bytes stay in memory. Only the tiny sleeve is kept on this device.
  function covers(root,current,refresh){
    const button=root.querySelector('.mix-cover'),input=root.querySelector('input[type=file]');
    const menu=root.querySelector('.mix-photo'),reset=menu.querySelector('.mix-reset');
    let target='';
    button.onclick=()=>{
      menu.hidden=!menu.hidden;
      try{reset.hidden=!localStorage.getItem(key(current()));}catch{reset.hidden=true;}
    };
    reset.onclick=()=>{
      menu.hidden=true;
      try{localStorage.removeItem(key(current()));refresh(current());}
      catch{toast('Could not reset this cover.');}
    };
    async function importPhoto(url){
      const id=target;target='';
      if(!id||!root.isConnected)return;
      try{
        const image=new Image();image.src=url;
        await image.decode();
        if(!root.isConnected)return;
        const cover=pixelate(image,72,48).toDataURL();
        localStorage.setItem(key(id),cover);
        refresh(id);toast('Pixel cover saved on this device.');
      }catch{toast('Could not save that cover. Try a smaller image.');}
    }
    menu.querySelector('.mix-choose').onclick=()=>{
      menu.hidden=true;target=current();
      if(window.AncestralGPT?.chooseCover)AncestralGPT.chooseCover();
      else{input.value='';input.click();}
    };
    input.onchange=async()=>{
      const file=input.files?.[0];if(!file)return;
      if(file.size>30*1024*1024||!/^image\/(png|jpeg|webp|gif|avif|heic|heif)$/i.test(file.type)){
        toast('Choose a photo under 30 MB.');return;
      }
      const url=URL.createObjectURL(file);
      try{await importPhoto(url);}finally{URL.revokeObjectURL(url);input.value='';}
    };
    const receive=e=>{if(typeof e.detail==='string'&&e.detail.startsWith('data:image/jpeg;base64,'))importPhoto(e.detail);};
    window.addEventListener('record-cover',receive);
    return ()=>window.removeEventListener('record-cover',receive);
  }
  // Never load third-party scripts into the game. Native apps show an isolated
  // WebView. Browser playback uses the official, visible cross-origin player.
  function play(root,track,back,onLocal){
    FarmMediaDock.stop();
    const pane=root.querySelector('.mix-record'),movieTrack=track.source==='astounding';
    pane.hidden=false;pane.dataset.score='mute';
    pane.querySelector('h3').textContent=track.title;
    pane.querySelector('p').textContent=track.where;
    const stage=pane.querySelector('.mix-stage'),original=pane.querySelector('a:not(.tube-animated)');
    const bridge=window.AncestralGPT;
    const native=!!(bridge?.playRecord&&bridge.recordFrame&&bridge.stopRecord);
    let frame,previous='',closed=false,stopLocal,streaming=false;
    const stopped=()=>done(false,'native');
    // UIKit/Android keep remote content isolated from the game's bridge.
    // Only send geometry when the visible video slot actually moves.
    function position(){
      if(!stage.isConnected||!modal.open){done();return;}
      const v=window.visualViewport,w=v?.width||innerWidth,h=v?.height||innerHeight;
      const box=stage.getBoundingClientRect(),x=box.left-(v?.offsetLeft||0),y=box.top-(v?.offsetTop||0);
      const outside=x<0||y<0||x+box.width>w+.25||y+box.height>h+.25;
      const rect=outside?[0,0,0,0]:[x/w,y/h,box.width/w,box.height/h];
      const key=rect.join();
      if(key!==previous){bridge.recordFrame(...rect);previous=key;}
      frame=requestAnimationFrame(position);
    }
    const observer=new MutationObserver(()=>{
      if(!stage.isConnected||!modal.open)done();
    });
    observer.observe(modal,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
    function done(replacing=false,reason='leave'){
      if(closed)return;
      closed=true;
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('record-closed',stopped);
      stopLocal?.(!replacing&&reason==='leave');
      if(native&&streaming&&reason!=='native')bridge.stopRecord();
      const clip=stage.querySelector('video');
      if(clip){clip.pause();clip.removeAttribute('src');clip.load();}
      stage.replaceChildren();pane.hidden=true;delete pane.dataset.score;
      if(root.isConnected&&modal.open)back(replacing);
    }
    pane.querySelector('.mix-stop').onclick=()=>done(false,'stop');
    original.href=movieTrack?movie:'https://www.youtube.com/watch?v='+track.source+'&t='+track.start+'s';
    original.title='Open original recording';
    original.setAttribute('aria-label',original.title);
    original.hidden=native&&!bridge.openRecord;
    original.onclick=native?e=>{
      e.preventDefault();
      bridge.openRecord(track.source,track.start);
      if(!streaming)done(false,'stop');
    }:null;
    function stream(){
      if(closed||streaming)return;
      streaming=true;
      if(native){
        window.addEventListener('record-closed',stopped,{once:true});
        try{bridge.playRecord(track.source,track.start);position();}
        catch{queueMicrotask(()=>done());toast('Could not open the player.');}
      }else{
        if(movieTrack){
          const v=document.createElement('video');
          v.playsInline=true;v.controls=true;v.src=movie;
          v.onerror=()=>{if(v.isConnected)toast('Could not stream the video. Try Open original recording.');};
          stage.append(v);v.play().catch(()=>{});
        }else{
          const f=document.createElement('iframe');
          f.title=track.title;f.referrerPolicy='strict-origin-when-cross-origin';
          f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';
          f.sandbox='allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox';
          f.src='https://www.youtube-nocookie.com/embed/'+track.source+'?playsinline=1&autoplay=1&start='+track.start;
          stage.append(f);
        }
      }
    }
    if(window.TubeFiles?.request)stopLocal=FarmTubes.replay(stage,track,stream,onLocal);
    else stream();
    return done;
  }
  return {catalog,art,custom,covers,pixelate,play};
})();
