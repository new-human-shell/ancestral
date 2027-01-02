/* Local libraries use the device's folder grants. Never save a path, a
   selection or a download list in the player's family or world data. */
'use strict';
window.FarmVideos=(()=>{
  // Store only the directories the user picked. Read their contents anew each time.
  const browserFolders=(()=>{
    const roots=new Map();
    let ready;
    function store(db,action){
      return new Promise((resolve,reject)=>{
        const tx=db.transaction('roots','readwrite');
        tx.onabort=()=>reject(tx.error);
        const request=action(tx.objectStore('roots'));
        tx.oncomplete=()=>resolve(request.result);
      });
    }
    function load(){
      return ready??=new Promise((resolve,reject)=>{
        const open=indexedDB.open('ancestral.video-folders',1);
        open.onupgradeneeded=()=>open.result.createObjectStore('roots',{keyPath:'key'});
        open.onerror=()=>reject(open.error);
        open.onsuccess=()=>resolve(open.result);
      }).then(async db=>{
        for(const row of await store(db,s=>s.getAll()))roots.set(row.key,row);
        return db;
      }).catch(()=>null); // A private window may allow only this session.
    }
    async function scan({key,handle}){
      const row={key,label:handle.name,files:[]};
      async function visit(dir,path){
        try{
          for await(const entry of dir.values()){
            if(entry.kind==='directory')await visit(entry,path+entry.name+'/');
            else if(/\.(mp4|m4v|mov|webm|mkv|ogv|avi|3gpp?|mpeg|mpg|wmv|ts|m2ts)$/i.test(entry.name)){
              row.files.push({key:path+entry.name,name:entry.name,handle:entry});
            }
          }
        }catch{row.unavailable=true;}
      }
      await visit(handle,key+'/');
      return row;
    }
    return {
      async add(){
        let handle;
        try{handle=await window.showDirectoryPicker({mode:'read'});}
        catch(e){if(e.name==='AbortError')return null;throw e;}
        const db=await load();
        let key=crypto.randomUUID();
        for(const root of roots.values()){
          if(await handle.isSameEntry(root.handle).catch(()=>false)){key=root.key;break;}
        }
        const row={key,handle};
        roots.set(key,row);
        if(db)await store(db,s=>s.put(row)).catch(()=>{});
        return {key,label:handle.name};
      },
      async remove(key){
        const db=await load();
        if(db)await store(db,s=>s.delete(key));
        roots.delete(key);
      },
      async list(){
        await load();
        return Promise.all(Array.from(roots.values(),scan));
      }
    };
  })();
  function open(){
    const box=FarmPage.show('Videos','<div class="reel video-library">'+
      '<div class="reel-tabs" role="group" aria-label="Video source">'+
        '<button type="button" aria-pressed="true" data-reels="downloads">Downloads</button>'+
        '<button type="button" aria-pressed="false" data-reels="device">Local</button></div>'+
      '<div class="video-slot" hidden></div>'+
      '<div class="video-shelf">'+
        '<div class="video-actions" hidden><input type="file" multiple accept="video/*" hidden>'+
          '<button type="button" data-movie="choose">Open videos</button>'+
          '<button type="button" data-movie="folder">Add folder</button></div>'+
        '<p class="movie-status" role="status"></p><div class="movie-queue"></div>'+
        '<div class="video-list"></div></div></div>',[],'videos');
    const find=s=>box.querySelector(s),tabs=box.querySelectorAll('[data-reels]');
    const slot=find('.video-slot'),shelf=find('.video-shelf'),list=find('.video-list'),queue=find('.movie-queue');
    const actions=find('.video-actions'),picker=find('input'),message=find('.movie-status');
    const native=!!window.TubeFiles?.request,api=FarmTubes.videos;
    const folders=native?{...api,list:api.folders}:browserFolders;
    const trail=[],scroll={downloads:0,device:0};
    let tab='downloads',signature='',revision=0,timer,session,events;
    const active=()=>modal.open&&box.isConnected;
    const report=error=>{if(active())message.textContent=error.message||'Could not open this video.';};
    function button(text,click){
      const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=click;
      return b;
    }
    function mark(){
      for(const b of shelf.querySelectorAll('[data-video]'))
        b.setAttribute('aria-current',String(b.dataset.video===session?.current&&!session.movie.disposed));
    }
    function row(item,click){
      const b=button('',click);b.className='video-row';b.dataset.video=item.key;
      const title=document.createElement('bdi');title.textContent=item.name;
      if(item.track){
        const cover=document.createElement('canvas');
        cover.width=144;cover.height=96;cover.setAttribute('aria-hidden','true');
        FarmRecords.art(cover,item.track);
        api.manage(box,b,item.track,item.format,(_,id)=>{
          if(session?.movie.video.dataset.tubeCopy===id)closePlayer(false);
          refresh();
        },item.version);
        const artist=document.createElement('small');artist.textContent=item.track.where;
        title.append(artist);b.append(cover);
      }
      b.append(title);
      return b;
    }
    function notice(text){
      const p=document.createElement('p');p.textContent=text;list.append(p);
    }
    async function refresh(){
      clearTimeout(timer);
      if(!active()||document.hidden)return;
      const generation=++revision,local=tab==='device';
      const current=()=>generation===revision&&active();
      let next=0;
      try{
        if(local&&!native&&!window.showDirectoryPicker){
          list.replaceChildren();notice('Open one or more videos from this device.');return;
        }
        const rows=local?await folders.list():await api.downloads();
        if(!current())return;
        if(local&&rows.length)next=8000;
        if(!local&&native)next=15000;
        const summary=JSON.stringify(rows,(k,v)=>k==='handle'||k==='track'?undefined:v);
        if(summary===signature)return;
        const at=signature?shelf.scrollTop:scroll[tab];
        signature=summary;
        list.replaceChildren();
        if(!rows.length)notice(local?'New videos in folders you add will show up here.':
          native?'Download a video in Tubes to see it here.':'Open videos from this device in Local.');
        if(local){
          for(const folder of rows){
            const header=document.createElement('div');header.className='video-folder';
            const title=document.createElement('bdi');title.textContent=folder.label;
            const remove=button('Remove',async()=>{
              try{
                await folders.remove(folder.key);
                if(tab==='device'&&active())refresh();
              }catch(e){report(e);}
            });
            remove.setAttribute('aria-label','Remove folder '+folder.label);
            header.append(title,remove);list.append(header);
            if(folder.unavailable)notice('Add this folder again to allow access.');
            else if(!folder.files.length)notice('No videos yet.');
            folder.files.sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));
            for(const file of folder.files)list.append(row(file,()=>start([file])));
          }
        }else for(const item of rows)list.append(row(item,()=>start([item])));
        mark();shelf.scrollTop=at;
      }catch(e){if(current()){report(e);next=15000;}}
      finally{if(current()&&next)timer=setTimeout(refresh,next);}
    }
    function closePlayer(keepPlaying){
      if(!session)return;
      const {movie}=session;
      if(!(keepPlaying&&FarmMediaDock.take(movie))){
        if(FarmMediaDock.owns(movie))FarmMediaDock.stop();
        else movie.dispose();
      }
      session=null;slot.replaceChildren();slot.hidden=true;queue.replaceChildren();mark();
    }
    function start(items){
      closePlayer(false);FarmMediaDock.stop();
      slot.hidden=false;message.textContent='';
      const first=items[0],batch=items.length>1;
      let index=0,request=0,lease='';
      function failed(){
        if(FarmMediaDock.owns(movie)){FarmMediaDock.stop();return;}
        if(session?.movie!==movie)return;
        movie.theater(false);
        message.textContent='This device can’t play that file. Try another video.';
        shelf.scrollTop=0;
      }
      function step(by,ended){
        if(ended&&index+1>=items.length)return false;
        select((index+by+items.length)%items.length);return true;
      }
      const movie=FarmHomeMovies.create(slot,{audio:first.format==='mp3',track:first.track,step:batch?step:null,failed});
      const state=session={tab,movie};
      const dispose=movie.dispose;
      movie.dispose=()=>{
        if(movie.disposed)return;
        request++;dispose();
        if(lease)FarmTubes.releaseVideo(lease);
        for(const item of items)if(item.url)FarmTubes.releaseVideo(item.url);
      };
      async function select(n){
        const item=items[index=n],ticket=++request;
        if(state===session){
          state.current=item.key;mark();message.textContent='';
        }
        try{
          let url=item.url,handle=item.handle;
          if(item.file)url=URL.createObjectURL(item.file);
          else if(item.handle?.getFile){
            const file=await item.handle.getFile();
            if(ticket!==request)return;
            url=URL.createObjectURL(file);handle=null;
          }else if(!url){
            const result=await (item.track?api.openDownload(item):api.open(item.key));
            url=result.url;
            if(!FarmSoundtrack.isLocal(url)||!url.startsWith('/tube-movies/'))throw Error('Video unavailable.');
            if(ticket!==request){FarmTubes.releaseVideo(url);return;}
            lease=url;
            if(item.track)movie.video.dataset.tubeCopy=result.copyId;
          }
          const identity=item.track?(item.format==='film'?FarmCreator.catalog.get(item.track.source)?.[item.version-1]?.source:item.track.source):
            [item.name,item.file?.size,item.file?.lastModified,item.key?.startsWith('picked-')?'':item.key];
          movie.load(item.name,url,handle||url,identity);
        }catch(e){
          if(ticket!==request)return;
          if(session===state){closePlayer(false);report(e);refresh();}
        }
      }
      if(batch)items.forEach((item,i)=>queue.append(row(item,()=>select(i))));
      select(0);
    }
    function accept(chosen){
      if(!active()||tab!=='device'){
        for(const item of chosen)if(item.url)FarmTubes.releaseVideo(item.url);
        return;
      }
      if(!chosen.length){message.textContent='Choose a video file.';return;}
      chosen.forEach((item,i)=>item.key='picked-'+i);
      start(chosen);shelf.scrollTop=0;
    }
    find('[data-movie=choose]').onclick=async()=>{
      if(window.AncestralNative?.platform!=='ios'||!native){picker.click();return;}
      try{
        const {files,cancelled}=await FarmTubes.pickVideos();
        if(!cancelled&&files)accept(files.filter(item=>typeof item.name==='string'&&FarmSoundtrack.isLocal(item.url)));
      }catch(e){report(e);}
    };
    picker.onchange=()=>{accept(FarmSoundtrack.picked(picker.files));picker.value='';};
    const add=find('[data-movie=folder]');
    add.hidden=!native&&!window.showDirectoryPicker;
    add.onclick=async()=>{
      try{
        const result=await folders.add();
        if(active()&&tab==='device'&&result&&!result.cancelled){
          message.textContent='';signature='';scroll.device=0;refresh();
        }
      }catch(e){report(e);}
    };
    function selectTab(name){
      scroll[tab]=shelf.scrollTop;
      tab=name;
      for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.reels===tab));
      if(session?.movie.disposed)closePlayer(false);
      if(session&&!session.movie.video.hasAttribute('src'))closePlayer(false);
      if(session){
        if(session.tab===tab)FarmMediaDock.returnTo(session.movie,slot);
        else FarmMediaDock.take(session.movie);
      }
      slot.hidden=session?.tab!==tab;queue.hidden=actions.hidden=tab!=='device';
      signature='';message.textContent='';list.replaceChildren();refresh();
    }
    for(const b of tabs)b.onclick=()=>{
      if(tab===b.dataset.reels){refresh();return;}
      trail.push(tab);selectTab(b.dataset.reels);
    };
    FarmNavigation.onBack(()=>{
      if(api.dismiss(box))return true;
      if(slot.querySelector('.reel-theater')){slot.querySelector('[data-movie=size]').click();return true;}
      if(session?.tab===tab){closePlayer(true);return true;}
      if(!trail.length)return false;
      selectTab(trail.pop());find('[data-reels='+tab+']').focus({preventScroll:true});return true;
    },box);
    const watch=new MutationObserver(()=>{
      if(active())return;
      watch.disconnect();events.abort();clearTimeout(timer);revision++;api.dismiss(box);
      closePlayer(true);
    });
    function observe(){
      events?.abort();events=new AbortController();
      watch.observe(modal,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
      document.addEventListener('visibilitychange',refresh,{signal:events.signal});
      window.addEventListener('focus',refresh,{signal:events.signal});
      refresh();
    }
    box.closest('#editor').addEventListener('farm-resume',observe);
    observe();
  }

  // Town walk keepsakes remain accessible at the place they came from.
  const stamp=s=>'0:'+String(Math.floor(s)).padStart(2,'0');
  const library=()=>{
    const saved=FarmLife.get('reels',[]);
    return new Set(Array.isArray(saved)?saved:[]);
  };
  function collect(id){
    const have=library();have.add(id);
    return FarmLife.set('reels',[...have]);
  }
  function reel(c){
    return {id:c.id,title:c.name+' · '+c.code,length:12,make:a=>{
      const clip=Object.assign(document.createElement('canvas'),{width:280,height:247});
      const context=clip.getContext('2d'),brush=FarmArt.brush(context);
      const day=FarmWalks.scene(c,{...FarmDay.time(),night:false,minutes:660});
      const night=FarmWalks.scene(c,{...FarmDay.time(),night:true,minutes:1230});
      return s=>{
        const shot=s<6?day:night;
        context.drawImage(shot.canvas,0,0);shot.animate?.(brush,s);
        a.d.drawImage(clip,Math.round((1-Math.cos(s*Math.PI/6))*44),14,192,108,0,0,160,90);
      };
    }};
  }
  function offer(c){
    const known=library().has(c.id);
    return [known?'Watch the video':'Save and watch the video',()=>{if(known||collect(c.id))play(reel(c));},'walk-video','“I filmed this place twice. Watch the light change.”'];
  }
  function films(){
    const saved=library();
    return FarmTowns.all.filter(c=>saved.has(c.id)).map(reel);
  }
  let audio;
  function chime(note){
    if(!audio)return;
    const now=audio.currentTime,o=audio.createOscillator(),gain=audio.createGain();
    o.frequency.value=330*Math.pow(2,note/12);o.type='triangle';o.connect(gain);gain.connect(audio.destination);
    gain.gain.setValueAtTime(.04,now);gain.gain.exponentialRampToValueAtTime(.0001,now+.18);
    o.start();o.stop(now+.19);window.FarmScore?.duck?.(260);
  }
  function play(film,expanded=false){
    FarmMediaDock.stop();
    const control=(id,label,glyph)=>'<button type="button" aria-label="'+label+'" title="'+label+'" data-v="'+id+'">'+glyph+'</button>';
    const root=FarmPage.show('Videos','<div class="reel reel-playing">'+
      control('back','Back','‹ Back')+'<div class="reel-head"><i></i><span>'+esc(film.title)+'</span></div>'+
      '<button type="button" class="reel-image" aria-label="Play or pause video"><canvas width="160" height="90"></canvas></button>'+
      '<div class="reel-bar"><output>0:00</output><input type="range" min="0" max="'+film.length+'" step="0.1" value="0" aria-label="Playback position"><span>'+stamp(film.length)+'</span></div>'+
      '<div class="reel-buttons">'+control('prev','Previous video','❙◀')+control('rewind','Back five seconds','−5')+
      control('toggle','Pause','Ⅱ')+control('forward','Forward five seconds','+5')+control('next','Next video','▶❙')+'</div>'+
      '<div class="reel-buttons">'+control('loop','Repeat','↻')+control('speed','Playback speed','1×')+
      control('audio','Play music','Play music')+control('size','Cinema view','Expand')+'</div></div>',[],'videos');
    const at=id=>root.querySelector('[data-v="'+id+'"]');
    const draw=film.make(FarmPlacesArt.kit(root.querySelector('canvas')));
    const slider=root.querySelector('input'),elapsed=root.querySelector('output');
    const rates=[1,1.5,2,.5],rows=films(),index=rows.findIndex(v=>v.id===film.id);
    let speed=0,repeat=false,sound=false,position=0,playing=true,last=performance.now(),beat=-1;
    function paint(){
      draw(position);elapsed.value=stamp(position);slider.value=position;
      const step=Math.floor(position*3);
      if(sound&&playing&&step!==beat)chime([0,4,7,12,11,7,4,2][step%8]);
      beat=step;
      at('toggle').textContent=playing?'Ⅱ':'▶';
      const label=playing?'Pause':'Play';
      at('toggle').setAttribute('aria-label',label);at('toggle').title=label;
    }
    function tick(){
      if(!root.isConnected||!modal.open)return;
      const now=performance.now();
      if(document.hidden&&playing){playing=false;paint();}
      if(playing){
        position+=Math.min(1,(now-last)/1000)*rates[speed];
        if(position>=film.length){
          if(repeat)position%=film.length;
          else{position=film.length;playing=false;}
        }
        paint();
      }
      last=now;setTimeout(tick,50);
    }
    function seek(t){
      position=Math.max(0,Math.min(film.length,t));last=performance.now();paint();
    }
    slider.oninput=()=>seek(Number(slider.value));
    at('rewind').onclick=()=>seek(position-5);
    at('forward').onclick=()=>seek(position+5);
    root.querySelector('.reel-image').onclick=at('toggle').onclick=()=>{
      playing=!playing;seek(position>=film.length?0:position);
    };
    at('speed').onclick=()=>{speed=(speed+1)%rates.length;at('speed').textContent=rates[speed]+'×';};
    at('loop').onclick=()=>{repeat=!repeat;at('loop').setAttribute('aria-pressed',String(repeat));};
    at('size').onclick=()=>{
      const wide=root.querySelector('.reel').classList.toggle('reel-large');
      at('size').setAttribute('aria-pressed',String(wide));
      at('size').textContent=wide?'Shrink':'Expand';
      at('size').title=wide?'Shrink video':'Expand video';
      at('size').setAttribute('aria-label',at('size').title);
    };
    at('audio').onclick=()=>{
      try{
        audio??=new (window.AudioContext||window.webkitAudioContext)();
        audio.resume().catch(()=>toast('Sound unavailable.'));
        sound=!sound;at('audio').textContent=sound?'Mute music':'Play music';
        at('audio').setAttribute('aria-pressed',String(sound));
        at('audio').title=at('audio').textContent;
        at('audio').setAttribute('aria-label',at('audio').title);
      }catch{toast('Sound unavailable.');}
    };
    const wide=()=>root.querySelector('.reel').classList.contains('reel-large');
    FarmNavigation.onBack(()=>{
      if(wide())at('size').click();
      else return false; // A movie collected while walking returns to its scene.
      return true;
    },root);
    at('prev').onclick=()=>play(rows[(index+rows.length-1)%rows.length],wide());
    at('next').onclick=()=>play(rows[(index+1)%rows.length],wide());
    at('back').onclick=()=>handleBack();
    if(expanded)at('size').click();
    tick();
  }
  return {open,offer};
})();
