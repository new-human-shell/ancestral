/* Creator is an archive. Published cuts have their own URLs forever.
   Only the small posters ship with the game. */
'use strict';
window.FarmCreator=(()=>{
  const duo='YHWH & Abraham';
  const works=[
    {id:'my-eyes',title:'My Eyes',artist:'YHWH & IX',length:'2:51',source:'YHWH_EYES01',
      cuts:[
        'https://ld0.org/ancestral/tubes/v14/My-Eyes.mp4',
        'https://ld0.org/ancestral/tubes/v18/My-Eyes-V2.mp4'
      ]},
    {id:'milkshake',title:'I Drink Your Milkshake',artist:'YHWH & IX',length:'4:30',earlierLengths:['2:09'],source:'YHWH_SHAKE1',
      cuts:[
        'https://ld0.org/ancestral/tubes/v10/I-Drink-Your-Milkshake-YHWH.mp4',
        'https://ld0.org/ancestral/tubes/v16/I-Drink-Your-Milkshake-YHWH-V2.mp4'
      ]},
    {id:'elastic-heart',title:'Elastic Heart',artist:duo,length:'5:07',source:'KWZGAExj-es',
      cuts:[
        'https://ld0.org/ancestral/tubes/v8/Elastic-Heart-Yahweh.mp4',
        'https://ld0.org/ancestral/tubes/v11/Elastic-Heart-YHWH-Abraham-V2.mp4'
      ]},
    {id:'gods-perspective',title:'From God’s Perspective',artist:'YHWH',length:'4:02',source:'YHWH_PIANO1',
      cuts:['https://ld0.org/ancestral/tubes/v9/From-Gods-Perspective-YHWH.mp4']},
    {id:'100-years',title:'100 Years',artist:duo,length:'1:42',source:'YHWH_SHORT2',
      cuts:[
        'https://ld0.org/ancestral/tubes/v7/100-Years-Yahweh.mp4',
        'https://ld0.org/ancestral/tubes/v15/100-Years-Yahweh-V2.mp4'
      ]},
    {id:'milk-honey',title:'Milk & Honey',artist:duo,length:'1:33',source:'YHWH_SHORT1',
      cuts:[
        'https://ld0.org/ancestral/tubes/v7/Milk-and-Honey-Yahweh.mp4',
        'https://ld0.org/ancestral/tubes/v15/Milk-and-Honey-Yahweh-V2.mp4',
        'https://ld0.org/ancestral/tubes/v19/Milk-and-Honey-Yahweh-V3.mp4',
        'https://ld0.org/ancestral/tubes/v20/Milk-and-Honey-Yahweh-V4.mp4'
      ]},
    {id:'bound-2',title:'Bound 2',artist:duo,length:'4:13',source:'BBAtAM7vtgc',
      cuts:['https://ld0.org/ancestral/tubes/v6/Bound-2-Yahweh.mp4']},
    {id:'chandelier',title:'Chandelier',artist:duo,length:'3:51',source:'2vjPBrBU-TM',
      cuts:[
        'https://ld0.org/ancestral/tubes/v4/Chandelier-Yahweh.mp4',
        'https://ld0.org/ancestral/tubes/v5/Chandelier-Yahweh-V2.mp4',
        'https://ld0.org/ancestral/tubes/v12/Chandelier-Yahweh-V3.mp4'
      ]},
    {id:'church',title:'Take Me to Church',artist:duo,length:'4:16',source:'PVjiKRfKpPI',
      cuts:[
        'https://ld0.org/ancestral/tubes/v4/Take-Me-to-Church-Yahweh.mp4',
        'https://ld0.org/ancestral/tubes/v5/Take-Me-to-Church-Yahweh-V2.mp4',
        'https://ld0.org/ancestral/tubes/v12/Take-Me-to-Church-Yahweh-V3.mp4'
      ]}
  ];
  // Append releases in order. The last cut is the one offered in Tubes.
  const catalog=new Map(works.map(work=>[work.source,work.cuts.map((url,i)=>({
    source:'pixel-'+work.id+(i?'-v'+(i+1):''),name:url.split('/').pop(),format:'mp4',version:i+1,url,poster:poster(work,i+1)
  }))]));
  function poster(work,version){return 'art/creator-'+work.id+'-'+version+'.webp';}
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
  function cutName(work,version){
    return work.title+(version<work.cuts.length?' · Version '+version:'');
  }
  function tile(work,version){
    const duration=work.earlierLengths?.[version-1]??work.length;
    const badge=version<work.cuts.length?'<span class="creator-version">V'+version+'</span>':'';
    return '<div class="creator-tile"><button type="button" class="creator-cut" data-work="'+work.id+'" data-version="'+version+
      '" aria-label="'+cutName(work,version)+'">'+
      '<span class="creator-still"><img src="'+poster(work,version)+'" alt="">'+badge+'<time>'+duration+'</time></span>'+
      '<span class="creator-caption"><span class="creator-title">'+work.title+'</span><small>'+work.artist+'</small></span>'+
      '</button></div>';
  }
  // The native bridge owns one transfer. Keep its successors outside the
  // gallery so closing Creator cannot strand the next item or start it twice.
  const pending=[],listeners=new Set();
  let progress={},poll,inFlight=false;
  const notify=()=>{for(const render of listeners)render();};
  async function pump(){
    if(inFlight)return;
    clearTimeout(poll);inFlight=true;
    const api=FarmTubes.creator;
    try{
      const last=progress;
      progress=await api.state();
      if(last.busy&&!progress.busy&&!progress.done&&progress.message)toast(progress.message);
      if(!progress.busy&&pending.length){
        if(progress.done)notify();
        const cut=pending.shift();
        if(progress.source!==cut.source||!progress.done){
          progress={source:cut.source,busy:true};notify();
          progress=await api.start(cut);
        }
      }
    }catch(e){
      progress={};toast(e.message||'Couldn’t check downloads.');
    }finally{
      inFlight=false;notify();
      if(pending.length||progress.busy)poll=setTimeout(pump,650);
    }
  }
  function enqueue(cut){
    if(progress.busy&&progress.source===cut.source)return;
    const n=pending.indexOf(cut);
    if(n>=0)pending.splice(n,1);
    else pending.push(cut);
    notify();
    if(!progress.busy)pump();
  }
  function open(){
    const box=FarmPage.show('Creator','<div class="creator-screen">'+
      '<div class="creator-banner"><canvas width="240" height="96" aria-hidden="true"></canvas><b>YHWH</b></div>'+
      '<div class="creator-show" hidden><div class="creator-slot"></div>'+
        '<div class="creator-error" role="alert" hidden>Couldn’t load this film.<button type="button">Try again</button></div>'+
        '<div class="creator-bar"><span></span><div role="group" aria-label="Switch versions at this point"></div></div></div>'+
      '<div class="creator-shelf creator-premieres"><div class="creator-grid">'+works.map(w=>tile(w,w.cuts.length)).join('')+'</div></div>'+
      '<div class="creator-shelf creator-archive" hidden><div class="creator-grid">'+
        works.flatMap(w=>w.cuts.slice(0,-1).map((_,i)=>tile(w,i+1))).join('')+'</div></div></div>',[],'creator');
    const find=s=>box.querySelector(s);
    const banner=find('.creator-banner'),show=find('.creator-show'),slot=find('.creator-slot');
    const tabs=find('.creator-bar div'),error=find('.creator-error');
    const cuts=box.querySelectorAll('.creator-cut');
    const active=()=>modal.open&&box.isConnected;
    const premieres=find('.creator-premieres'),archive=find('.creator-archive');
    const heading=modal.querySelector('#modal-title'),stair=document.createElement('button');
    stair.type='button';stair.className='creator-stair';stair.textContent='The Nth Stair';
    stair.hidden=!archive.querySelector('.creator-cut');
    heading.after(stair);
    let session;
    function shelf(earlier){
      premieres.hidden=stair.hidden=earlier;
      archive.hidden=!earlier;
      heading.textContent=earlier?stair.textContent:'Creator';
      find('.creator-banner b').textContent=earlier?'How we got here':'YHWH';
      if(session)tabs.hidden=!earlier||!tabs.childElementCount;
      if(earlier)archive.querySelector('.creator-cut').focus();
      else stair.focus({preventScroll:true});
    }
    stair.onclick=()=>shelf(true);
    function stage(playing){
      banner.hidden=playing;show.hidden=!playing;
      banner.parentElement.classList.toggle('creator-featured',!playing);
    }
    stage(false);dusk(find('canvas'));
    const api=FarmTubes.creator,native=!!window.TubeFiles?.request,controls=new Map();
    const check='<svg viewBox="0 0 18 18" aria-hidden="true" fill="currentColor" shape-rendering="crispEdges">'+
      '<path d="M1 8h3v2h2v2h2v-2h2V8h2V6h2V4h3v4h-2v2h-2v2h-2v2H9v2H5v-2H3v-2H1z"/></svg>';
    let saved=new Set(),inventoryScan=0;
    function paint(){
      for(const [button,{cut,work}] of controls){
        const here=saved.has(cut.source),busy=progress.busy&&progress.source===cut.source;
        const place=pending.indexOf(cut)+1;
        button.disabled=!!busy&&!here;
        button.classList.toggle('creator-saved',here);
        button.title=(here?'Saved · Play ':busy?'Downloading ':place?'Remove #'+place+' from queue · ':'Download ')+cutName(work,cut.version);
        button.setAttribute('aria-label',button.title);
        button.innerHTML=here?check:busy?(progress.percent>=0?progress.percent+'%':'…'):place?'#'+place:api.arrow;
      }
    }
    async function scan(){
      const token=++inventoryScan;
      try{
        const copies=await api.inventory();
        if(token===inventoryScan&&active()){saved=copies;paint();}
      }catch{/* The posters still stream if the file provider is unavailable. */}
    }
    function changed(){
      if(!active())return;
      if(progress.done&&progress.source)saved.add(progress.source);
      paint();
      if(!progress.busy)scan();
    }
    for(const poster of cuts){
      const work=works.find(w=>w.id===poster.dataset.work);
      const cut=catalog.get(work.source)[+poster.dataset.version-1];
      poster.onclick=()=>play(work,cut.version);
      const button=native?document.createElement('button'):api.downloadLink(cut,cutName(work,cut.version));
      button.className='creator-save';
      poster.after(button);
      if(!native)continue;
      controls.set(button,{cut,work});
      button.type='button';
      button.onclick=()=>{
        if(saved.has(cut.source))poster.click();
        else enqueue(cut);
      };
      FarmTubes.videos.manage(box,button,work,'film',(_,id)=>{
        if(session?.movie.video.dataset.tubeCopy===id)close(false);
        saved.delete(cut.source);paint();scan();
      },cut.version);
    }
    function refresh(){
      if(!native||!active()||document.hidden)return;
      pump();scan();
    }
    function close(minimize){
      if(!session)return;
      const {movie}=session;
      session=null;
      if(!minimize||!FarmMediaDock.take(movie))movie.dispose();
      slot.replaceChildren();stage(false);
      for(const b of cuts)b.removeAttribute('aria-current');
    }
    function play(work,version,start=0,paused=false){
      close(false);FarmMediaDock.stop();
      stage(true);error.hidden=true;
      find('.creator-bar span').textContent=work.title;
      tabs.replaceChildren();tabs.hidden=archive.hidden||work.cuts.length<2;
      for(const b of cuts)b.setAttribute('aria-current',String(b.dataset.work===work.id&&+b.dataset.version===version));
      const name=cutName(work,version),identity=catalog.get(work.source)[version-1].source;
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
      if(work.cuts.length>1)for(let n=1;n<=work.cuts.length;n++){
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
        movie.load(name,work.cuts[version-1],work.cuts[version-1],identity);
      }
      // A slow Files provider never blocks a stream or switches editions.
      if(!native){stream();return;}
      const item={format:'film',version,track:work};
      timer=setTimeout(stream,1400);
      FarmTubes.videos.openDownload(item).then(({url,copyId})=>{
        clearTimeout(timer);
        if(!FarmSoundtrack.isLocal(url)||!url.startsWith('/tube-movies/'))throw Error();
        // A numbered import may only stand in for the same edition.
        const file=copyId?.split('/').pop().replace(/\s*\(\d+\)(?=\.mp4$)/i,'').toLowerCase();
        if(!current()||movie.video.hasAttribute('src')||file!==work.cuts[version-1].split('/').pop().toLowerCase()){
          FarmTubes.releaseVideo(url);
          if(current()&&!movie.video.hasAttribute('src'))stream();
          return;
        }
        movie.video.dataset.tubeCopy=copyId;
        movie.load(name,lease=url,url,identity);
      }).catch(()=>{
        clearTimeout(timer);
        if(!movie.video.hasAttribute('src'))stream();
      });
    }
    FarmNavigation.onBack(()=>{
      if(FarmTubes.videos.dismiss(box))return true;
      if(slot.querySelector('.reel-theater'))session.movie.theater(false);
      else if(session)close(true);
      else if(!archive.hidden)shelf(false);
      else return false;
      return true;
    },box);
    const watch=new MutationObserver(()=>{
      if(!active()){
        watch.disconnect();close(true);listeners.delete(changed);
        document.removeEventListener('visibilitychange',refresh);
      }
    });
    function observe(){
      watch.observe(modal,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
      if(native){
        listeners.add(changed);document.addEventListener('visibilitychange',refresh);
        paint();refresh();
      }
    }
    box.closest('#editor').addEventListener('farm-resume',observe);
    observe();
  }
  // A film can be saved and played in Videos without a corresponding song
  // in the Tubes playlist. Keep the two catalogs independent.
  const tracks=works.map(work=>({title:work.title,where:work.artist,source:work.source,filmOnly:true}));
  return {open,catalog,tracks};
})();
