/* One local movie owns a blob URL or a temporary Tubes handle.
   Files stay outside the story, the family room and the offline cache. */
'use strict';
window.FarmHomeMovies=(()=>{
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const pad=n=>String(n).padStart(2,'0');
  function stamp(t){
    const s=Number.isFinite(t)?Math.floor(t):0;
    return (s>=3600?Math.floor(s/3600)+':'+pad(Math.floor(s/60)%60):Math.floor(s/60))+':'+pad(s%60);
  }
  function television(canvas){
    const {box,line,r,e,f,fade,stamp}=FarmPlacesArt.kit(canvas);
    const rim='#271f31',glow='#ffc178';
    fade(0,76,['#201e34','#332c49','#52405e','#946075','#e79369']);
    for(let i=0;i<33;i++)r(FarmArt.noise(i,8)%160,FarmArt.noise(i,11)%42,1,1,'#ffe8bc');
    for(const x of [6,17,29,130,151])stamp('pine',x,71);
    r(0,68,160,12,rim);e(80,70,57,4,'#171722');
    for(const side of [-1,1]){
      line(80,14,80+side*16,3,'#c1c4c8');r(79+side*16,2,3,3,glow);
      r(76+side*35,64,9,7,'#82483b');
    }
    box(29,13,102,54,'#c16542',rim,glow);box(32,16,96,48,'#603947',rim);
    box(34,18,77,44,'#171a31',rim);
    for(const [j,c] of ['#57558c','#c77585','#ffad66','#fad993'].entries())r(37,21+j*8,71,9,c);
    e(70,39,9,9,'#fff3b8');
    f([[37,54],[37,39],[56,31],[84,51],[108,36],[108,59],[37,59]],'#495079');
    f([[37,52],[55,46],[72,53],[92,39],[108,46],[108,59],[37,59]],'#214153');
    for(let y=23;y<59;y+=3)r(37,y,71,1,'#321e371c');
    for(const y of [26,39]){e(119,y,5,5,rim);e(119,y,4,4,'#e0b275');line(119,y,121,y-3,rim);}
    for(let y=49;y<59;y+=3)r(114,y,11,1,rim);
    r(123,60,2,2,'#9de18c');
  }
  function attach(box,trail){
    const panel=box.querySelector('.reel-device'),shorts=box.querySelector('.reel-shorts');
    const tabs=box.querySelectorAll('[data-reels]');
    let movie;
    function select(tab){
      const device=tab.dataset.reels==='device';
      tabs.forEach(b=>b.setAttribute('aria-pressed',String(b===tab)));
      panel.hidden=!device;shorts.hidden=device;
      if(!device)FarmMediaDock.take(movie);
      else if(!movie||movie.disposed)picker();
      else FarmMediaDock.returnTo(movie,panel);
    }
    function picker(){
      const contents=document.createElement('div');
      panel.replaceChildren(contents);
      movie=setup(contents,()=>trail.push('picker'));
    }
    const watch=new MutationObserver(()=>{
      if(panel.isConnected&&modal.open)return;
      watch.disconnect();
      if(movie&&!FarmMediaDock.take(movie))movie.dispose();
    });
    function observe(){
      watch.observe(modal,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
    }
    observe();
    box.closest('#editor').addEventListener('farm-resume',()=>{
      observe();
      if(panel.hidden||!movie)return;
      if(movie.disposed)picker();
      else FarmMediaDock.returnTo(movie,panel);
    });
    for(const tab of tabs)tab.onclick=()=>{
      if(tab.getAttribute('aria-pressed')==='true')return;
      trail.push(panel.hidden?'shorts':'device');
      select(tab);
    };
    FarmNavigation.onBack(()=>{
      if(panel.querySelector('.reel-theater')){
        panel.querySelector('[data-movie=size]').click();
        return true;
      }
      if(!trail.length)return false;
      const previous=trail.pop();
      if(previous==='picker'){
        if(FarmMediaDock.take(movie)||movie.disposed)picker();
        else movie.clear();
      }
      else{
        const tab=box.querySelector('[data-reels='+previous+']');
        select(tab);tab.focus({preventScroll:true});
      }
      return true;
    },box);
  }
  const skipSeconds=inline=>inline&&!inline.audio?5:10;
  function playerMarkup(inline){
    const skip=skipSeconds(inline),duration=skip===5?'five seconds':'ten seconds';
    const button=(id,label,mark=label)=>'<button type="button" data-movie="'+id+'" aria-label="'+label+'">'+mark+'</button>';
    return '<div class="movie-player">'+button('back','Back','‹ Back')+
        '<div class="movie-title"><bdi></bdi><small></small></div>'+
        '<div class="movie-stage">'+
        (inline?.audio?'<audio preload="auto"></audio><canvas class="tube-art" aria-hidden="true"></canvas>':
          '<video playsinline preload="metadata" aria-label="Home movie"></video>')+
        (inline?'':'<canvas aria-hidden="true" hidden></canvas>')+
        '<output hidden></output></div>'+
        '<div class="movie-tools">'+
        '<div class="reel-bar"><output>0:00</output><input aria-label="Playback position" type="range" min="0" max="0" step="0.05" value="0"><span>0:00</span></div>'+
        '<div class="reel-buttons">'+button('prev','Previous video','❙◀')+button('rewind','Back '+duration,'−'+skip)+
        button('toggle','Play','▶')+button('forward','Forward '+duration,'+'+skip)+button('next','Next video','▶❙')+'</div>'+
        '<div class="reel-buttons">'+(inline?'':button('pixels','Pixel view','Pixels'))+button('speed','Playback speed','1×')+
        button('mute','Mute')+button('size','Expand')+'</div></div></div>';
  }
  // The same decoder, transport and touch gestures serve the file picker and
  // an inline Tubes recording. Only the picker owns object URLs or a queue.
  function bindPlayer(panel,step,inline){
    const audio=!!inline?.audio,owner=FarmLife.keyFor(FarmLife.profile,FarmLife.visiting);
    let disposed=false;
    const find=selector=>panel.querySelector(selector),at=id=>find('[data-movie='+id+']');
    const player=find('.movie-player'),stage=find('.movie-stage'),video=find('video,audio');
    // Only Home movies has a pixel layer. Tubes shows the decoded frame from the start.
    const canvas=inline?null:find('.movie-stage canvas'),ctx=canvas?.getContext('2d'),message=find('.movie-status');
    const seek=find('.reel-bar input'),hint=find('.movie-stage output');
    const rates=[1,1.25,1.5,2,.5,.75];
    let soundtrack,url='',speed=0,pixels=false,intro=false,frame,fade,tap,drag,level=1;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const label=(button,name,text=name)=>{button.textContent=text;button.setAttribute('aria-label',name);};
    function show(line){
      clearTimeout(fade);hint.textContent=line;hint.hidden=false;
      fade=setTimeout(()=>hint.hidden=true,950);
    }
    function transport(){
      video.paused?label(at('toggle'),'Play','▶'):label(at('toggle'),'Pause','Ⅱ');
      label(at('mute'),video.muted?'Unmute':'Mute');
      seek.value=video.currentTime;
      find('.reel-bar output').value=stamp(video.currentTime);
    }
    // Begin as a tiny moving sprite, then let the original video through.
    // Once revealed, the device decoder paints directly with no frame copies.
    function draw(){
      cancelAnimationFrame(frame);
      if(intro&&video.currentTime>=.9)intro=false;
      canvas.hidden=!(pixels||intro)||video.readyState<2||!video.videoWidth;
      if(canvas.hidden||minimized)return;
      const scale=Math.min(1,128/Math.max(video.videoWidth,video.videoHeight));
      const w=Math.max(1,Math.round(video.videoWidth*scale)),h=Math.max(1,Math.round(video.videoHeight*scale));
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      ctx.drawImage(video,0,0,w,h);
      if(!video.paused)frame=requestAnimationFrame(draw);
    }
    function play(){
      const source=url;
      video.play().catch(error=>{
        if(source!==url||video.error||error.name==='AbortError')return;
        if(inline&&error.name!=='NotAllowedError'){inline.failed();return;}
        if(inline){inline.ready();show('Tap Play to start.');}
        else message.textContent='Tap Play to start.';
      });
    }
    function release(){
      clearTimeout(tap);tap=null;clearTimeout(fade);hint.hidden=true;
      if(!url)return;
      soundtrack?.dispose();soundtrack=null;
      video.pause();video.removeAttribute('src');video.load();
      if(url.startsWith('blob:'))URL.revokeObjectURL(url);
      url='';
      if(canvas){cancelAnimationFrame(frame);canvas.hidden=true;}
    }
    let hideTimer,minimized=false;
    function hideSoon(){
      if(!inline||minimized)return;
      clearTimeout(hideTimer);
      hideTimer=setTimeout(()=>{
        if(!video.paused&&!video.ended)player.classList.add('movie-clean');
      },2400);
    }
    function load(name,src,handle=src){
      if(!FarmMediaDock.owns(movie))FarmMediaDock.stop();
      release();
      find('.movie-title bdi').textContent=name;
      find('.movie-title small').textContent='';
      video.setAttribute('aria-label',name);
      seek.max=0;seek.disabled=true;find('.reel-bar span').textContent='0:00';
      if(message)message.textContent='';
      intro=!!canvas&&!pixels&&!reduced.matches;
      video.src=url=src;
      soundtrack=FarmSoundtrack.bind(movie,{url:handle,title:name,play,volume,end:()=>step?.(1,true)});
      video.playbackRate=rates[speed];transport();play();
    }
    video.onloadedmetadata=()=>{
      if(!audio&&!video.videoWidth){
        video.pause();
        if(inline)inline.failed();
        else message.textContent='No picture in this file. Try another video.';
        return;
      }
      if(inline&&inline.track.start>0&&inline.track.start<video.duration)video.currentTime=inline.track.start;
      if(!audio)find('.movie-title small').textContent=video.videoWidth+' × '+video.videoHeight;
      video.playbackRate=rates[speed];
    };
    video.ondurationchange=()=>{
      const end=video.duration;
      seek.disabled=!Number.isFinite(end)||end<=0;
      seek.max=seek.disabled?0:end;find('.reel-bar span').textContent=stamp(end);
    };
    video.onplaying=()=>{
      if(!url)return;
      if(inline){inline.ready();hideSoon();}
      else message.textContent='';
      transport();if(canvas)draw();
    };
    video.onplay=()=>{player.dataset.score='mute';};
    video.ontimeupdate=video.onvolumechange=transport;
    if(canvas)video.onseeked=video.onloadeddata=draw;
    video.onpause=()=>{delete player.dataset.score;cancelAnimationFrame(frame);player.classList.remove('movie-clean');transport();};
    video.onended=()=>step?.(1,true);
    video.onerror=()=>{
      if(!url)return;
      if(inline){inline.failed();return;}
      message.textContent='This device can’t play that file. Try another video.';
      intro=false;canvas.hidden=true;transport();
      if(player.classList.contains('reel-theater'))at('size').click();
    };
    at('back').onclick=()=>handleBack();
    function jump(direction){
      if(seek.disabled)return;
      const by=direction*skipSeconds(inline);
      video.currentTime=clamp(video.currentTime+by,0,video.duration);
      show((by>0?'+':'')+by+' s');
    }
    seek.oninput=()=>{video.currentTime=Number(seek.value);transport();};
    at('prev').onclick=()=>step(-1);at('next').onclick=()=>step(1);
    at('rewind').onclick=()=>jump(-1);at('forward').onclick=()=>jump(1);
    const toggle=()=>video.paused?play():video.pause();
    at('toggle').onclick=toggle;
    at('mute').onclick=()=>{video.muted=!video.muted;};
    at('speed').onclick=()=>{
      speed=(speed+1)%rates.length;video.playbackRate=rates[speed];at('speed').textContent=rates[speed]+'×';
    };
    if(canvas){
      at('pixels').setAttribute('aria-pressed','false');
      at('pixels').onclick=()=>{
        intro=false;pixels=!pixels;at('pixels').setAttribute('aria-pressed',String(pixels));draw();
      };
    }
    function theater(wide){
      minimized=!wide&&FarmMediaDock.owns(movie);
      clearTimeout(tap);tap=null;clearTimeout(hideTimer);
      player.classList.toggle('reel-theater',wide);
      label(at('size'),wide?'Shrink':'Expand');
      player.classList.remove('movie-clean');
      if(canvas)draw();
      if(wide)hideSoon();
    }
    at('size').onclick=()=>{
      if(FarmMediaDock.owns(movie))FarmMediaDock.back();
      else theater(!player.classList.contains('reel-theater'));
    };
    // Some mobile players ignore element.volume. In that case route only the
    // local movie through a gain node, leaving system volume untouched.
    let mixer,gain;
    function volume(){
      if(inline&&!audio&&video.muted)return 0;
      return gain?gain.gain.value:video.volume;
    }
    function adjustVolume(value){
      if(value===0){video.muted=true;show('Volume 0%');return;}
      if(!gain){
        try{video.volume=value;}catch{}
        if(Math.abs(video.volume-value)>.001){
          if(!inline||audio){show('Use volume buttons');return;}
          try{
            mixer??=new (window.AudioContext||window.webkitAudioContext)();
            const node=mixer.createGain();
            node.connect(mixer.destination);
            mixer.createMediaElementSource(video).connect(node);
            gain=node;
          }catch{show('Use volume buttons');return;}
        }
      }
      if(gain){
        gain.gain.value=value;
        if(mixer.state==='suspended')mixer.resume().catch(()=>show('Use volume buttons'));
      }
      video.muted=false;
      soundtrack?.sync();
      show('Volume '+Math.round(value*100)+'%');
    }
    stage.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      const bounds=stage.getBoundingClientRect(),left=e.clientX<bounds.left+bounds.width/2;
      drag={id:e.pointerId,y:e.clientY,x:e.clientX,left,start:left?level:volume()};
      stage.setPointerCapture(e.pointerId);
    };
    stage.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      const delta=drag.y-e.clientY;
      if(!drag.moved&&Math.abs(delta)<10)return;
      drag.moved=true;
      const value=drag.start+delta/(stage.clientHeight*.75);
      if(drag.left){
        level=clamp(value,.15,1.5);video.style.filter='brightness('+level+')';
        if(canvas)canvas.style.filter=video.style.filter;
        show('Brightness '+Math.round(level*100)+'%');
      }else adjustVolume(clamp(value,0,1));
    };
    stage.onpointercancel=()=>{drag=null;};
    stage.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return;
      const last=drag;drag=null;
      if(last.moved||Math.abs(e.clientX-last.x)>12)return;
      if(tap){clearTimeout(tap);tap=null;jump(last.left?-1:1);return;}
      if(video.paused){play();return;}
      tap=setTimeout(()=>{
        tap=null;
        if(inline||player.classList.contains('reel-theater')){player.classList.toggle('movie-clean');hideSoon();}
        else video.pause();
      },265);
    };
    function dispose(){
      disposed=true;
      clearTimeout(hideTimer);
      video.onloadedmetadata=video.onplaying=video.onerror=null;
      release();
      mixer?.close().catch(()=>{});
    }
    if(inline){
      at('prev').hidden=at('next').hidden=true;
      if(audio)FarmRecords.art(find('.tube-art'),inline.track);
      find('.movie-tools').addEventListener('pointerdown',()=>clearTimeout(hideTimer));
      find('.movie-tools').addEventListener('pointerup',hideSoon);
    }
    const movie={owner,panel,video,load,release,dispose,toggle,theater,pause:()=>video.pause(),
      get disposed(){return disposed;}};
    return movie;
  }
  function inline(stage,track,url,ready,failed){
    const panel=document.createElement('div'),options={audio:url.endsWith('.mp3'),track,ready,failed};
    panel.className='reel tube-local';
    panel.innerHTML=playerMarkup(options);
    stage.append(panel);
    const movie=bindPlayer(panel,null,options);
    movie.load(track.title,url);
    return movie;
  }
  function setup(panel,enterPlayer){
    panel.innerHTML='<input type="file" multiple accept="video/*" aria-label="Choose videos" hidden>'+
      '<div class="movie-empty"><canvas width="160" height="80" aria-hidden="true"></canvas></div>'+
      playerMarkup()+'<p class="movie-status" role="status"></p>'+
      '<button type="button" data-movie="choose" aria-label="Choose videos">Choose videos</button>'+
      '<p class="movie-private">Choose one or more videos. They stay on this device.</p>'+
      '<div class="movie-queue"></div>';
    const find=selector=>panel.querySelector(selector),at=id=>find('[data-movie='+id+']');
    const picker=find('input'),player=find('.movie-player'),queue=find('.movie-queue'),message=find('.movie-status');
    player.hidden=true;
    television(find('.movie-empty canvas'));
    let files=[],index=0;
    const movie=bindPlayer(panel,(by,ended)=>{
      if(ended&&index+1>=files.length)return false;
      select(index+by);return true;
    });
    function select(n){
      index=(n+files.length)%files.length;
      const file=files[index];
      queue.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-current',String(i===index)));
      movie.load(file.name,file.url||URL.createObjectURL(file.file),file.handle||file.url);
    }
    function chooseLabel(text){
      const b=at('choose');b.textContent=text;b.setAttribute('aria-label',text);
    }
    function releaseFiles(items){
      for(const item of items)if(item.url)FarmTubes.releaseVideo(item.url);
    }
    function clear(){
      movie.release();releaseFiles(files);files=[];queue.replaceChildren();player.hidden=true;
      find('.movie-title bdi').textContent=find('.movie-title small').textContent=message.textContent='';
      find('.movie-empty').hidden=find('.movie-private').hidden=false;
      chooseLabel('Choose videos');
      at('choose').focus({preventScroll:true});
    }
    at('choose').onclick=async()=>{
      movie.pause();
      if(window.AncestralNative?.platform!=='ios'||!window.TubeFiles?.request){picker.click();return;}
      try{
        const {files=[]}=await FarmTubes.pickVideos();
        const chosen=files.filter(item=>typeof item.name==='string'&&FarmSoundtrack.isLocal(item.url));
        if(!panel.isConnected||movie.disposed)releaseFiles(chosen);
        else if(chosen.length)accept(chosen);
      }catch(e){message.textContent=e.message;}
    };
    picker.onchange=()=>{
      const chosen=FarmSoundtrack.picked(picker.files);
      picker.value='';
      if(!chosen.length){message.textContent='Choose a video file.';return;}
      accept(chosen);
    };
    function accept(chosen){
      if(player.hidden)enterPlayer();
      movie.release();releaseFiles(files);files=chosen;
      find('.movie-empty').hidden=find('.movie-private').hidden=true;player.hidden=false;
      chooseLabel('Choose other videos');
      queue.replaceChildren();
      at('prev').hidden=at('next').hidden=files.length<2;
      if(files.length>1)files.forEach((file,i)=>{
        const row=document.createElement('button');row.type='button';
        row.textContent=(i+1)+'  '+file.name;row.onclick=()=>select(i);queue.append(row);
      });
      select(0);
    };
    const dispose=movie.dispose;
    movie.dispose=()=>{dispose();releaseFiles(files);files=[];};
    movie.clear=clear;
    return movie;
  }
  return {attach,inline,stamp};
})();
