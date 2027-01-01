/* One local decoder follows the player. The header moves on each screen
   change, but the media and its file handle stay in the same document. */
'use strict';
window.FarmMediaDock=(()=>{
  let current=null;
  const view=document.createElement('dialog'),dock=document.createElement('div');
  view.id='mediaView';view.className='reel';view.setAttribute('aria-label','Now playing');
  dock.id='mediaDock';dock.setAttribute('role','group');dock.setAttribute('aria-label','Now playing');
  const button=(action,label,content)=>'<button type="button" data-dock="'+action+'" aria-label="'+label+'" title="'+label+'">'+content+'</button>';
  const icon=path=>'<svg viewBox="0 0 20 16" width="20" height="16" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">'+path+'</svg>';
  dock.innerHTML=button('toggle','Pause',icon('<path class="dock-pause" d="M3 1h5v14H3zM12 1h5v14h-5z"/><path class="dock-play" d="M5 1h3v2h4v2h3v2h3v2h-3v2h-3v2H8v2H5z"/>'))+
    button('expand','Show playback controls',icon('<path d="M0 7h2v7H0zM4 2h2v12H4zM8 5h2v9H8zM12 6h2v2h4V6h2v4h-2v2h-4v-2h-2z"/>'))+
    '<div id="mediaControls" hidden><bdi></bdi>'+
    '<div class="dock-time"><output></output><input aria-label="Playback position" type="range" min="0" step="0.05"><span></span></div>'+
    '<div class="dock-actions">'+button('rewind','Back five seconds','−5')+button('forward','Forward five seconds','+5')+
    button('restore','Open player','Open')+button('stop','Stop playback','Stop')+'</div></div>';
  const at=id=>dock.querySelector('[data-dock='+id+']'),bar=dock.querySelector('#mediaControls');
  const toggle=at('toggle'),expand=at('expand'),seek=bar.querySelector('input');
  expand.setAttribute('aria-controls',bar.id);
  function label(button,text){button.title=text;button.setAttribute('aria-label',text);}
  function position(){
    const box=dock.getBoundingClientRect(),bottom=Math.max(box.bottom,dock.closest('#farm-return')?.getBoundingClientRect().bottom||0);
    bar.style.left=Math.max(6,Math.min(box.left,innerWidth-bar.offsetWidth-6))+'px';
    bar.style.top=Math.max(4,Math.min(bottom+6,innerHeight-bar.offsetHeight-4))+'px';
  }
  function controls(open){
    bar.hidden=!open;
    expand.setAttribute('aria-expanded',String(open));
    label(expand,open?'Hide playback controls':'Show playback controls');
    if(open){progress();position();}
  }
  function progress(){
    const {video}=current.movie;
    const end=Number.isFinite(video.duration)?video.duration:0;
    dock.style.setProperty('--played',(end?100*video.currentTime/end:0)+'%');
    if(bar.hidden)return;
    const title=video.getAttribute('aria-label');
    const name=bar.querySelector('bdi');
    if(name.textContent!==title)name.textContent=title;
    seek.disabled=!end;seek.max=end;seek.value=video.currentTime;
    bar.querySelector('output').value=FarmHomeMovies.stamp(video.currentTime);
    bar.querySelector('span').textContent=FarmHomeMovies.stamp(end);
  }
  function transport(){
    const {video}=current.movie;
    dock.classList.toggle('paused',video.paused);
    label(toggle,video.paused?'Play':'Pause');
    progress();FarmScore.refresh();
  }
  // Dialog contents are replaced on navigation. Put the two buttons inside
  // the live header so the modal's focus trap never makes them unreachable.
  const allowed=()=>FarmFamilyKeys.authorized()||window.FarmNameless?.active;
  function mount(){
    if(!current)return;
    if(!allowed()){stop();return;}
    const anchor=modal.open?modalContent.querySelector('.dialog-head :is(.game-return,.admin-back,h2)'):
      document.querySelector(FarmGame.isOpen()?'.farm-head .farm-brand':'#admin-back');
    if(!anchor||anchor.nextElementSibling===dock)return;
    controls(false);anchor.after(dock);
  }
  const navigation=new MutationObserver(mount);
  function hide(){
    if(view.open)view.close();
    dock.hidden=false;
    current.movie.theater(false);
  }
  function back(){
    if(view.open){if(current.movie.video.ended)stop();else hide();return true;}
    if(!bar.hidden){controls(false);return true;}
    return false;
  }
  view.oncancel=e=>{e.preventDefault();back();};
  toggle.onclick=()=>current.movie.toggle();
  expand.onclick=()=>controls(bar.hidden);
  at('restore').onclick=()=>{
    controls(false);dock.hidden=true;
    current.movie.theater(true);
    view.showModal();
  };
  seek.oninput=()=>{current.movie.video.currentTime=Number(seek.value);progress();};
  function skip(by){
    const {video}=current.movie;
    if(Number.isFinite(video.duration))video.currentTime=Math.max(0,Math.min(video.duration,video.currentTime+by));
    progress();
  }
  at('rewind').onclick=()=>skip(-5);at('forward').onclick=()=>skip(5);
  at('stop').onclick=()=>stop();
  function detach(){
    const session=current;
    navigation.disconnect();session.listeners.abort();
    controls(false);hide();dock.remove();
    current=null;
    return session;
  }
  function stop(){
    if(!current)return;
    const {movie,release}=detach();
    movie.dispose();view.remove();view.replaceChildren();
    release?.();FarmScore.refresh();
  }
  function take(movie,release){
    if(!movie||movie.disposed)return false;
    if(current?.movie===movie)return true;
    const {video,panel}=movie;
    if(video.paused||video.ended||video.error||!allowed())return false;
    if(movie.owner!==FarmLife.keyFor(FarmLife.profile,FarmLife.visiting))return false;
    stop();
    const listeners=new AbortController(),options={signal:listeners.signal};
    current={movie,release,listeners};
    document.body.append(view);
    view.append(panel);
    movie.theater(false);
    mount();transport();
    navigation.observe(document.body,{attributes:true,attributeFilter:['class','data-invite-only']});
    navigation.observe(modal,{attributes:true,attributeFilter:['open']});
    navigation.observe(modalContent,{childList:true});
    for(const event of ['play','pause','loadedmetadata'])video.addEventListener(event,transport,options);
    video.addEventListener('timeupdate',progress,options);
    video.addEventListener('ended',()=>{
      // The Home movies queue may have already advanced on this same element.
      if(video.ended&&!view.open)stop();
    },options);
    video.addEventListener('error',()=>{stop();toast('Could not play this file.');},options);
    document.addEventListener('pointerdown',e=>{if(!bar.hidden&&!dock.contains(e.target))controls(false);},{...options,capture:true});
    window.addEventListener('resize',()=>{if(!bar.hidden)position();},options);
    return true;
  }
  function returnTo(movie,slot){
    if(current?.movie!==movie)return;
    detach();
    slot.append(movie.panel);view.remove();
    movie.theater(false);FarmScore.refresh();
  }
  return {take,returnTo,stop,back,owns:movie=>current?.movie===movie,get playing(){return !!current&&!current.movie.video.paused;}};
})();
