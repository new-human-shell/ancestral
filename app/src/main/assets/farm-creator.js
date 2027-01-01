/* Creator is an archive. Published cuts have their own URLs forever.
   Only the four small posters ship with the game. */
'use strict';
window.FarmCreator=(()=>{
  const works=[
    {id:'chandelier',title:'Chandelier',artist:'Sia',length:'3:51',source:'2vjPBrBU-TM',
      cuts:[
        'https://ld0.org/ancestral/tubes/v4/Chandelier-Yahweh.mp4',
        'https://ld0.org/ancestral/tubes/v5/Chandelier-Yahweh-V2.mp4'
      ]},
    {id:'church',title:'Take Me to Church',artist:'Hozier',length:'4:16',source:'PVjiKRfKpPI',
      cuts:[
        'https://ld0.org/ancestral/tubes/v4/Take-Me-to-Church-Yahweh.mp4',
        'https://ld0.org/ancestral/tubes/v5/Take-Me-to-Church-Yahweh-V2.mp4'
      ]}
  ];
  const poster=(work,version)=>'art/creator-'+work.id+'-'+version+'.webp';
  // One dusk over the lake, drawn on the same grid as YHWH's smoke.
  function dusk(canvas){
    const d=canvas.getContext('2d'),{rect:r,ellipse:e}=FarmArt.brush(d);
    const sky=d.createLinearGradient(0,0,0,76);
    ['#161730','#433263','#a25782','#f39174','#ffcb84'].forEach((c,i)=>sky.addColorStop(i/4,c));
    r(0,0,240,96,sky);
    for(let i=0;i<72;i++){
      const x=FarmArt.noise(i,3)%240,y=FarmArt.noise(i,8)%42;
      r(x,y,1,1,i%5?'#e5c2f79c':'#ffebab');
    }
    for(const [x,y] of [[30,15],[112,33],[210,14],[83,8]]){
      r(x,y-2,1,5,'#ffe5af');r(x-1,y,3,1,'#fffbd0');
    }
    e(174,49,25,25,'#ffbd7925');e(174,49,21,21,'#ffca8b66');e(174,49,19,19,'#ffebb0');
    for(let i=0;i<18;i++){
      r(FarmArt.noise(i,4)%230,52+FarmArt.noise(i,5)%14,12+FarmArt.noise(i,6)%46,1,'#ffb38085');
    }
    for(let x=0;x<240;x++){
      const hill=Math.round(61+7*Math.sin(x*.049)+3*Math.cos(x*.106)+2*Math.cos(x*.3));
      r(x,hill,1,76-hill,'#92507a');
      const near=Math.round(69+6*Math.cos((x-174)*.032)+2*Math.sin(x*.17));
      r(x,near,1,78-near,'#492f60');
    }
    for(let y=0;y<18;y++){
      r(0,78+y,240,1,['#ba6682','#8e5077','#593964','#32284d'][Math.min(3,y>>2)]);
      for(let i=0;i<7;i++){
        r(FarmArt.noise(i,y)%240,78+y,2+FarmArt.noise(i+8,y)%17,1,'#ebb69244');
      }
      r(168+FarmArt.noise(y,2)%8,78+y,3+FarmArt.noise(y,6)%12,1,'#ffce93');
    }
    for(let x=0;x<240;x++){
      const y=Math.round(81+9*Math.sin(.033*x)+6*Math.cos(.082*x));
      const h=3+FarmArt.noise(x,1)%13;
      if(x<96||x>207){
        r(x,y,1,96-y,'#161630');
        if(x%4===0)for(let i=0;i<h;i++){
          const w=Math.floor(i*.22);
          r(x-w,y+i-h,1+2*w,1,'#161630');
        }
      }
    }
    FarmWeather.drawCloud(d,162,40,113,0,true);
  }
  function section(work){
    return '<section class="creator-work"><h3>'+work.title+'<small>'+work.artist+'</small></h3>'+
      work.cuts.map((_,i)=>{
        const version=i+1;
        return '<button type="button" class="creator-cut" data-work="'+work.id+'" data-version="'+version+
          '" aria-label="'+work.title+' · Version '+version+'">'+
          '<span class="creator-still"><img src="'+poster(work,version)+'" alt=""><time>'+work.length+'</time></span>'+
          '<span class="creator-caption">Version '+version+'</span></button>';
      }).join('')+'</section>';
  }
  function open(){
    const box=FarmPage.show('Creator','<div class="creator-screen">'+
      '<div class="creator-banner"><canvas width="240" height="96" aria-hidden="true"></canvas><b>YHWH</b></div>'+
      '<div class="creator-show" hidden><div class="creator-slot"></div>'+
        '<div class="creator-error" role="alert" hidden>Couldn’t load this film.<button type="button">Try again</button></div>'+
        '<div class="creator-bar"><span></span><div role="group" aria-label="Switch versions at this point"></div></div></div>'+
      '<div class="creator-shelf">'+works.map(section).join('')+'</div></div>',[],'creator');
    const find=s=>box.querySelector(s);
    const banner=find('.creator-banner'),show=find('.creator-show'),slot=find('.creator-slot');
    const tabs=find('.creator-bar div'),error=find('.creator-error');
    const cuts=box.querySelectorAll('.creator-cut');
    const active=()=>modal.open&&box.isConnected;
    let session;
    dusk(find('canvas'));
    function close(minimize){
      if(!session)return;
      const {movie}=session;
      session=null;
      if(!minimize||!FarmMediaDock.take(movie))movie.dispose();
      slot.replaceChildren();show.hidden=true;banner.hidden=false;
      for(const b of cuts)b.removeAttribute('aria-current');
    }
    function play(work,version,start=0,paused=false){
      close(false);FarmMediaDock.stop();
      show.hidden=false;banner.hidden=error.hidden=true;
      find('.creator-bar span').textContent=work.title;
      tabs.replaceChildren();
      for(const b of cuts)b.setAttribute('aria-current',String(b.dataset.work===work.id&&+b.dataset.version===version));
      const name=work.title+' · Version '+version;
      let lease='',timer;
      const movie=FarmHomeMovies.create(slot,{
        ready(){
          if(start>0&&start<movie.video.duration)movie.video.currentTime=start;
          if(paused)movie.pause();
        },
        failed(){
          if(!current())return;
          if(lease){stream();return;}
          movie.theater(false);error.hidden=false;
        }
      });
      const state=session={movie};
      const current=()=>session===state&&active();
      const dispose=movie.dispose;
      function release(){
        if(lease)FarmTubes.releaseVideo(lease);
        lease='';delete movie.video.dataset.tubeCopy;
      }
      movie.dispose=()=>{clearTimeout(timer);dispose();release();};
      movie.video.poster=poster(work,version);
      for(let n=1;n<=work.cuts.length;n++){
        const b=document.createElement('button');
        b.type='button';b.textContent='V'+n;
        b.setAttribute('aria-pressed',String(n===version));
        b.title=n===version?'Version '+n:'Switch to Version '+n+' at this point';
        b.setAttribute('aria-label',b.title);
        b.onclick=()=>{
          if(n!==version)play(work,n,movie.video.currentTime,movie.video.paused&&movie.video.readyState>0&&!movie.video.ended);
        };
        tabs.append(b);
      }
      error.querySelector('button').onclick=()=>play(work,version,movie.video.currentTime||start);
      function stream(){
        if(!current())return;
        release();
        movie.video.crossOrigin='anonymous';
        movie.load(name,work.cuts[version-1]);
      }
      // V1 can use a saved gold Tubes copy offline. A missing, damaged or
      // slow Files provider never blocks a stream or switches to another cut.
      if(version!==1||!window.TubeFiles?.request){stream();return;}
      const item={format:'film',track:{source:work.source}};
      timer=setTimeout(stream,1400);
      FarmTubes.videos.openDownload(item).then(({url,copyId})=>{
        clearTimeout(timer);
        if(!FarmSoundtrack.isLocal(url)||!url.startsWith('/tube-movies/'))throw Error();
        // A future Tubes release may point this song at a different movie.
        // Only the archived filename (including numbered imports) may stand in for V1.
        const file=copyId?.split('/').pop().replace(/\s*\(\d+\)(?=\.mp4$)/i,'').toLowerCase();
        if(!current()||movie.video.hasAttribute('src')||file!==work.cuts[0].split('/').pop().toLowerCase()){
          FarmTubes.releaseVideo(url);
          if(current()&&!movie.video.hasAttribute('src'))stream();
          return;
        }
        movie.video.dataset.tubeCopy=copyId;
        movie.load(name,lease=url);
      }).catch(()=>{
        clearTimeout(timer);
        if(!movie.video.hasAttribute('src'))stream();
      });
    }
    for(const b of cuts)b.onclick=()=>play(works.find(w=>w.id===b.dataset.work),+b.dataset.version);
    FarmNavigation.onBack(()=>{
      if(!session)return false;
      if(slot.querySelector('.reel-theater'))session.movie.theater(false);
      else close(true);
      return true;
    },box);
    const watch=new MutationObserver(()=>{
      if(!active()){watch.disconnect();close(true);}
    });
    function observe(){watch.observe(modal,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});}
    box.closest('#editor').addEventListener('farm-resume',observe);
    observe();
  }
  return {open};
})();
