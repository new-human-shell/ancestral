/* Only the local player's decoder participates. WebView can be suspended
   with the screen off, so the OS needs a live file handle before we leave. */
'use strict';
window.FarmSoundtrack=(()=>{
  let selection;
  window.addEventListener('soundtrack-picked',({detail})=>{selection=detail;});
  function picked(files){
    const batch=selection;selection=null;
    return Array.from(files,(file,i)=>{
      const record=batch?.files?.[i];
      const match=record&&record.name===file.name&&(record.size<0||record.size===file.size);
      return {file,name:file.name,handle:match?'picked:'+batch.batch+':'+i:null};
    }).filter(({file})=>file.type.startsWith('video/')||!file.type);
  }
  const isLocal=url=>/^\/tube-movies\/[a-f0-9-]{36}\.(mp[34]|mov|m4v|webm|mkv|3gpp?)$/i.test(url)||/^picked:[a-f0-9-]{36}:\d+$/i.test(url);
  function bind(movie,{url,title,play,volume,end}){
    const {video}=movie;
    const native=!!window.TubeFiles?.request;
    const listeners=new AbortController(),opt={signal:listeners.signal};
    const token=Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('');
    let last=-Infinity,suspended=false,pending,armed=false;
    const valid=detail=>detail?.token===token&&detail.url===url;
    function sync(event){
      if(!native||!isLocal(url)||document.hidden||suspended||video.error||!video.readyState)return;
      if(event?.type==='timeupdate'&&performance.now()-last<750)return;
      if(!armed&&video.paused)return;
      last=performance.now();
      armed=true;
      FarmTubes.soundtrack('soundtrack',{token,url,title:title.slice(0,180),
        playing:!video.paused&&!video.ended,position:video.currentTime,rate:video.playbackRate,
        volume:video.muted?0:volume()});
    }
    function restore(){
      if(!pending||document.hidden)return;
      const result=pending;pending=null;suspended=false;
      if(result.stopped&&FarmMediaDock.owns(movie)){FarmMediaDock.stop();return;}
      if(Number.isFinite(result.position))video.currentTime=Math.max(0,Math.min(result.position,video.duration||Infinity));
      if(result.ended){
        video.pause();
        if(!end()&&FarmMediaDock.owns(movie))FarmMediaDock.stop();
      }else if(result.playing)play();
      else video.pause();
      if(result.error)toast('Could not continue playback in the background.');
    }
    if(native){
      for(const type of ['playing','pause','seeked','timeupdate','volumechange','ratechange','ended'])
        video.addEventListener(type,sync,opt);
      window.addEventListener('soundtrack-pause',({detail})=>{
        if(!valid(detail))return;
        suspended=true;pending=null;video.pause();
      },opt);
      window.addEventListener('soundtrack-state',({detail})=>{
        if(!valid(detail))return;
        pending=detail;restore();
      },opt);
      document.addEventListener('visibilitychange',()=>{
        if(document.hidden)video.pause();
        else restore();
      },opt);
    }
    // Browser and Linux use the selected File directly. The browser controls
    // whether its page can run in the background.
    const session=!native&&navigator.mediaSession;
    if(session){
      try{session.metadata=new MediaMetadata({title});}catch{}
      for(const [name,action] of Object.entries({play,pause:()=>video.pause(),
        seekto:({seekTime})=>{if(Number.isFinite(seekTime))video.currentTime=seekTime;}})){
        try{session.setActionHandler(name,action);}catch{}
      }
    }
    return {sync,dispose(){
      listeners.abort();
      if(armed)FarmTubes.soundtrack('soundtrackStop',{token,url});
      if(session){
        session.metadata=null;
        for(const name of ['play','pause','seekto'])try{session.setActionHandler(name,null);}catch{}
      }
    }};
  }
  return {picked,bind,isLocal};
})();
