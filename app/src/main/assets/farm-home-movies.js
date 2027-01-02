/* Tubes, Videos and the small player keep one decoder through rotation and
   navigation. The caller owns the selection, the player owns its URL. */
'use strict';
window.FarmHomeMovies=(()=>{
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  const pad=n=>String(n).padStart(2,'0');
  function stamp(t){
    const s=Number.isFinite(t)?Math.floor(t):0;
    return (s>=3600?Math.floor(s/3600)+':'+pad(Math.floor(s/60)%60):Math.floor(s/60))+':'+pad(s%60);
  }
  const paths={
    play:'M7 4v16l13-8z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',
    prev:'M5 4h2.5v16H5zM19 4 8 12l11 8z',next:'M16.5 4H19v16h-2.5zM5 4l11 8-11 8z',
    back:'M20 12H4m7-7-7 7 7 7',
    size:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',
    shrink:'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5',
    sound:'M3 9h4l5-4v14l-5-4H3zm13-1q4 4 0 8m3-11q7 7 0 14',
    silent:'M3 9h4l5-4v14l-5-4H3zm13 1 5 5m-5 0 5-5'
  };
  function icon(id){
    const solid=['play','pause','prev','next'].includes(id);
    const jump=id==='rewind'||id==='forward';
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(solid?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+
      (solid?0:2)+'" stroke-linecap="round" stroke-linejoin="round">'+
      (jump?'<path '+(id==='forward'?'transform="translate(24 0) scale(-1 1)" ':'')+'d="M9 2 5 6l4 4M6 6h7a8 8 0 1 1-8 9"/>'+
        '<path stroke-width="1.65" d="M15 10h-4l-.3 3q4.5-1.2 4.5 1.9 0 3.2-4.6 1.8"/>':
        '<path d="'+paths[id]+'"/>')+'</svg>';
  }
  function playerMarkup(audio){
    const button=(id,label,mark=icon(id))=>'<button type="button" data-movie="'+id+'" aria-label="'+label+'" title="'+label+'">'+mark+'</button>';
    return '<div class="movie-player"><div class="movie-stage">'+
      (audio?'<audio preload="auto"></audio><canvas class="tube-art" aria-hidden="true"></canvas>':
        '<video playsinline preload="metadata"></video>')+
      '<output hidden></output></div>'+
      '<div class="movie-tools">'+button('restart','Start over','Start over')+
        '<div class="movie-corners">'+button('back','Back')+
          '<bdi class="movie-title"></bdi>'+button('prev','Previous video')+button('next','Next video')+
          button('speed','Playback speed','1×')+button('volume','Video volume',icon('sound'))+'</div>'+
        '<div class="movie-volume" hidden>'+button('mute','Mute',icon('silent'))+
          '<input type="range" aria-label="Volume" min="0" max="100" value="100">'+button('reset','Reset volume','100%')+'</div>'+
        '<div class="movie-strip">'+button('toggle','Play',icon('play'))+button('rewind','Back five seconds')+button('forward','Forward five seconds')+
          '<input aria-label="Playback position" type="range" min="0" max="0" step="0.05" value="0">'+
          '<div class="movie-clock"><output>0:00</output> / <span>0:00</span></div>'+button('size','Expand')+
        '</div></div></div>';
  }
  function create(slot,{audio=false,track,step,ready,failed}){
    const panel=document.createElement('div');
    panel.className='reel '+(track?'tube-local':'movie-session');
    panel.innerHTML=playerMarkup(audio);
    slot.append(panel);
    const owner=FarmLife.keyFor(FarmLife.profile,FarmLife.visiting);
    const find=selector=>panel.querySelector(selector),at=id=>find('[data-movie='+id+']');
    const player=find('.movie-player'),stage=find('.movie-stage'),video=find('video,audio');
    const seek=find('.movie-strip input'),hint=find('.movie-stage output'),tools=find('.movie-tools');
    const levels=find('.movie-volume'),slider=levels.querySelector('input');
    const rates=[1,1.25,1.5,2,.5,.75];
    let disposed=false,soundtrack,url='',started=false,speed=0,fade,tap,drag,level=1,hideTimer,minimized=false;
    const label=(id,text,glyph)=>{
      const b=at(id);
      if(b.title!==text){b.title=text;b.setAttribute('aria-label',text);b.innerHTML=icon(glyph);}
    };
    function show(line,side=''){
      clearTimeout(fade);hint.textContent=line;hint.dataset.side=side;hint.hidden=false;
      fade=setTimeout(()=>hint.hidden=true,900);
    }
    function transport(){
      video.paused?label('toggle','Play','play'):label('toggle','Pause','pause');
      video.muted?label('volume','Video muted','silent'):label('volume','Video volume','sound');
      video.muted?label('mute','Unmute','sound'):label('mute','Mute','silent');
      slider.value=Math.round(volume()*100);
      slider.style.setProperty('--played',slider.value+'%');
      seek.value=video.currentTime;
      seek.style.setProperty('--played',(seek.disabled?0:100*video.currentTime/video.duration)+'%');
      const elapsed=stamp(video.currentTime);
      find('.movie-clock output').value=elapsed;
      seek.setAttribute('aria-valuetext',elapsed+' of '+stamp(video.duration));
    }
    function controls(visible){
      clearTimeout(hideTimer);
      if(!visible)levels.hidden=true;
      player.classList.toggle('movie-clean',!visible);
      if(visible&&!minimized&&!video.paused&&!video.ended&&!drag)
        hideTimer=setTimeout(()=>{if(!tools.querySelector(':focus-visible'))controls(false);},2750);
    }
    function loaded(){
      if(!url||started)return;
      started=true;ready?.();
    }
    function play(){
      const source=url;
      video.play().catch(error=>{
        if(source!==url||video.error||error.name==='AbortError')return;
        if(error.name!=='NotAllowedError'){failed();return;}
        loaded();show('Tap Play to start.');
      });
    }
    // Persist a position per player and edition, never a temporary provider URL.
    const restart=at('restart');
    let resumeKey='',lastSaved=-1,positioned=false;
    const forget=()=>{try{if(resumeKey)localStorage.removeItem(resumeKey);}catch{}};
    function remember(force=false){
      if(!resumeKey||!positioned||!url||!Number.isFinite(video.duration))return;
      const t=video.currentTime;
      if(!force&&Math.abs(t-lastSaved)<2)return;
      lastSaved=t;
      if(t<1||video.ended||t>=video.duration-.5)return forget();
      try{localStorage.setItem(resumeKey,String(t));}catch{}
    }
    restart.onclick=()=>{forget();video.currentTime=0;restart.hidden=true;play();};
    function release(){
      remember(true);positioned=false;
      clearTimeout(tap);tap=null;clearTimeout(fade);clearTimeout(hideTimer);hint.hidden=true;
      if(!url)return;
      soundtrack?.dispose();soundtrack=null;
      video.pause();video.removeAttribute('src');video.load();
      if(url.startsWith('blob:'))URL.revokeObjectURL(url);
      url='';
    }
    function load(name,src,handle=src,identity=name){
      if(!FarmMediaDock.owns(movie))FarmMediaDock.stop();
      release();
      resumeKey=audio?'':'ancestral.video-position.'+JSON.stringify([owner,identity]);
      lastSaved=-1;restart.hidden=true;
      find('.movie-title').textContent=name;
      video.setAttribute('aria-label',name);
      seek.max=0;seek.disabled=true;find('.movie-clock span').textContent='0:00';
      started=false;video.src=url=src;
      soundtrack=FarmSoundtrack.bind(movie,{url:handle,title:name,play,volume,end:()=>step?.(1,true)});
      video.playbackRate=rates[speed];transport();play();
    }
    function dimensions(){
      player.classList.toggle('movie-tall',!audio&&video.videoHeight>video.videoWidth);
    }
    if(!audio)video.onresize=dimensions;
    video.onloadedmetadata=()=>{
      // A WebView can expose duration before the first decoded frame has
      // dimensions. Let the video resize event correct the layout.
      dimensions();
      let saved=0;
      try{if(resumeKey)saved=Number(localStorage.getItem(resumeKey));}catch{}
      if(saved>=1&&saved<video.duration-.5){
        video.currentTime=saved;restart.hidden=false;
      }else if(track?.start>0&&track.start<video.duration)video.currentTime=track.start;
      positioned=true;
      video.playbackRate=rates[speed];loaded();
    };
    video.ondurationchange=()=>{
      const end=video.duration;
      seek.disabled=!Number.isFinite(end)||end<=0;
      seek.max=seek.disabled?0:end;find('.movie-clock span').textContent=stamp(end);
    };
    video.onplaying=()=>{
      if(!url)return;
      if(!audio&&!video.videoWidth){video.pause();failed();return;}
      dimensions();loaded();controls(true);transport();
    };
    video.onplay=()=>{player.dataset.score='mute';};
    video.onvolumechange=transport;video.ontimeupdate=()=>{remember();transport();};
    video.onpause=()=>{remember(true);delete player.dataset.score;controls(true);transport();};
    video.onended=()=>{forget();positioned=false;step?.(1,true);};
    video.onerror=()=>{if(url)failed();};
    at('back').onclick=()=>handleBack();
    function jump(direction){
      if(seek.disabled)return;
      const by=direction*5;
      video.currentTime=clamp(video.currentTime+by,0,video.duration);
      show((by>0?'+':'')+by+' s',by>0?'right':'left');
      transport();
    }
    seek.oninput=()=>{video.currentTime=Number(seek.value);transport();};
    at('prev').hidden=at('next').hidden=!step;
    at('prev').onclick=()=>step(-1);at('next').onclick=()=>step(1);
    at('rewind').onclick=()=>jump(-1);at('forward').onclick=()=>jump(1);
    const toggle=()=>video.paused?play():video.pause();
    at('toggle').onclick=toggle;
    at('volume').onclick=()=>{levels.hidden=!levels.hidden;};
    at('mute').onclick=()=>{
      if(video.muted&&(gain?gain.gain.value:video.volume)===0)adjustVolume(1);
      else video.muted=!video.muted;
      transport();
    };
    at('reset').onclick=()=>adjustVolume(1);
    slider.oninput=()=>adjustVolume(Number(slider.value)/100);
    at('speed').onclick=()=>{
      speed=(speed+1)%rates.length;video.playbackRate=rates[speed];at('speed').textContent=rates[speed]+'×';
    };
    function theater(wide){
      minimized=!wide&&FarmMediaDock.owns(movie);
      clearTimeout(tap);tap=null;levels.hidden=true;
      player.classList.toggle('reel-theater',wide);
      wide?label('size','Shrink','shrink'):label('size','Expand','size');
      controls(true);
    }
    at('size').onclick=()=>{
      if(FarmMediaDock.owns(movie))FarmMediaDock.back();
      else theater(!player.classList.contains('reel-theater'));
    };
    // Keep the element mounted. Expanding on a phone turn is temporary,
    // whereas an explicit fullscreen choice survives rotation.
    const landscape=matchMedia('(orientation: landscape) and (pointer: coarse) and (min-width: 500px)');
    let autoWide=false;
    function rotate(){
      if(minimized||audio||!panel.isConnected||!player.offsetWidth)return;
      if(landscape.matches&&!player.classList.contains('reel-theater')){
        autoWide=true;theater(true);
      }else if(!landscape.matches&&autoWide){autoWide=false;theater(false);}
    }
    landscape.addEventListener('change',rotate);
    at('size').addEventListener('click',()=>{autoWide=false;});
    let mixer,gain;
    function volume(){return video.muted?0:gain?gain.gain.value:video.volume;}
    function adjustVolume(value){
      if(!gain){
        try{video.volume=value;}catch{}
        if(Math.abs(video.volume-value)>.001){
          try{
            mixer??=new (window.AudioContext||window.webkitAudioContext)();
            const node=mixer.createGain();
            node.connect(mixer.destination);mixer.createMediaElementSource(video).connect(node);
            gain=node;
          }catch{transport();show('Use volume buttons');return;}
        }
      }
      if(gain){
        gain.gain.value=value;
        if(mixer.state==='suspended')mixer.resume().catch(()=>show('Use volume buttons'));
      }
      video.muted=value===0;
      soundtrack?.sync();transport();
      show('Volume '+Math.round(value*100)+'%','right');
    }
    stage.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      const bounds=stage.getBoundingClientRect(),left=e.clientX<bounds.left+bounds.width/2;
      drag={id:e.pointerId,y:e.clientY,x:e.clientX,left,start:left?level:volume()};
      clearTimeout(hideTimer);stage.setPointerCapture(e.pointerId);
    };
    stage.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      const delta=drag.y-e.clientY;
      if(!drag.moved&&(Math.abs(delta)<9||Math.abs(delta)<Math.abs(e.clientX-drag.x)))return;
      drag.moved=true;levels.hidden=true;
      const value=drag.start+delta/(stage.clientHeight*.75);
      if(drag.left){
        level=clamp(value,.15,1.5);video.style.filter='brightness('+level+')';
        show('Brightness '+Math.round(level*100)+'%','left');
      }else adjustVolume(clamp(value,0,1));
    };
    stage.onpointercancel=()=>{drag=null;controls(!player.classList.contains('movie-clean'));};
    stage.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return;
      const last=drag;drag=null;
      const visible=!player.classList.contains('movie-clean');
      if(last.moved||Math.abs(e.clientX-last.x)>12){controls(visible);return;}
      if(!levels.hidden){levels.hidden=true;controls(true);return;}
      if(tap){clearTimeout(tap);tap=null;jump(last.left?-1:1);controls(visible);return;}
      tap=setTimeout(()=>{
        tap=null;
        if(video.paused)play();else controls(!visible);
      },265);
    };
    tools.onpointerdown=()=>clearTimeout(hideTimer);
    tools.onpointerup=tools.onpointercancel=()=>controls(true);
    tools.onfocusout=()=>{if(!player.classList.contains('movie-clean'))controls(true);};
    player.tabIndex=0;
    player.addEventListener('keydown',e=>{
      controls(true);
      if(e.target!==player)return;
      if(e.key===' ')toggle();
      else if(e.key==='ArrowRight'||e.key==='ArrowLeft')jump(e.key==='ArrowRight'?1:-1);
      else return;
      e.preventDefault();e.stopPropagation();
    });
    function dispose(){
      if(disposed)return;
      disposed=true;landscape.removeEventListener('change',rotate);
      video.onresize=video.onloadedmetadata=video.onplaying=video.onerror=video.onpause=video.onended=null;
      release();mixer?.close().catch(()=>{});
    }
    if(audio)FarmRecords.art(find('.tube-art'),track);
    const movie={owner,panel,video,load,release,dispose,toggle,theater,pause:()=>video.pause(),
      get disposed(){return disposed;}};
    return movie;
  }
  function inline(stage,track,url,ready,failed,identity=track.source){
    const movie=create(stage,{audio:url.endsWith('.mp3'),track,ready,failed});
    movie.load(track.title,url,url,identity);
    return movie;
  }
  return {create,inline,stamp};
})();
