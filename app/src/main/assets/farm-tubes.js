/* Only the native host owns file grants and staging. The game sees
   display names, opaque folder keys and the running transfer's progress. */
'use strict';
window.FarmTubes=(()=>{
  // Match the order in thedynamiclinker/exec bin/fixnames, including ASCII tr.
  function fixNames(value){
    return value.replace(/[A-Z]/g,c=>c.toLowerCase()).replace(/[_ ()]/g,'-')
      .replace(/-+/g,'-').replace(/-$/,'').replace(/[!,;‘’]/g,'').replace(/\.txt$/,'')
      .replace(/-\./g,'.').replace(/\.-/g,'-').replace(/\.+/g,'.').replace(/&/g,'-and-')
      .replace(/[\[\]']/g,'').replace(/[“”]/g,'"').replace(/^-/,'').replace(/\+/g,'-')
      .replace(/[#"：:｜]/g,'').replace(/⧸/g,'-').replace(/-+/g,'-').replace(/[?＂]/g,'').replace('？','');
  }
  function filename(value,format,fix){
    let stem=value.trim().replace(/\.(mp3|mp4)$/i,'');
    if(fix)stem=fixNames(stem);
    stem=stem.replace(/[\x00-\x1f\x7f/\\:*?"<>|\u202a-\u202e\u2066-\u2069]/g,'-');
    if(fix)stem=stem.replace(/-+/g,'-');
    const utf8=new TextEncoder();
    let bytes=0,out='';
    for(const c of stem){
      bytes+=utf8.encode(c).length;
      if(bytes>180)break;
      out+=c;
    }
    return (out.replace(/^[.\s-]+|[.\s-]+$/g,'')||'download')+'.'+format;
  }
  // One ordered catalog for the gallery, the player and both download lists.
  const editionsOf=source=>window.FarmCreator.catalog.get(source)||[];
  const latest=source=>editionsOf(source).at(-1);
  const editionLabel=(version,creator)=>(creator?'Version ':'16-bit V')+version;
  const allFilms=()=>[...window.FarmCreator.catalog.values()].flat();
  const downloadTracks=records=>{
    const songs=Object.values(records),keys=new Set(songs.map(t=>t.source));
    return songs.concat(window.FarmCreator.tracks.filter(t=>!keys.has(t.source)));
  };
  const fields=({name,source,format})=>({name,source,format,folder:'movies'});
  function animatedCopy(film,movies){
    if(!film||!Array.isArray(movies))return null;
    const candidates=movies.filter(file=>{
      if(!file?.key||typeof file.name!=='string'||/^[.]|[/\\]/.test(file.name))return false;
      const name=file.name.toLowerCase().replace(/\s*\(\d+\)(?=\.[a-z0-9]+$)/,'');
      if(file.source&&file.source!==film.source)return false;
      return !file.stale&&name===film.name.toLowerCase();
    });
    return candidates.find(f=>f.removable)||candidates[0]||null;
  }
  // Resolve from local metadata only, including older downloads made before
  // Tubes remembered IDs. Never use a filename as a path or ask YouTube.
  function matchMovie(track,movies,format='mp4'){
    const {source,title,where}=track;
    if((source!=='astounding'&&!/^[\w-]{11}$/.test(source))||!Array.isArray(movies)||!['mp4','mp3'].includes(format))return null;
    const film=latest(source);
    const artist=where.split(' · ')[0],credits=[artist];
    // Recognize files saved under the old credit without showing it in Tubes.
    if(source==='NieC8KA0EvI')credits.push('Song of the Sea');
    const names=credits.flatMap(by=>[false,true].map(fix=>filename(by+' - '+title,format,fix).slice(0,-4).toLowerCase()));
    const hasId=source!=='astounding',fixedId=hasId?fixNames(source).replace(/^-|-$/g,''):'';
    const words=s=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f'’‘]/g,'')
      .replace(/&/g,' and ').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
    const song=words(title),by=words(artist),parts=song.split(' ');
    const has=(s,term)=>term&&(' '+s+' ').includes(' '+term+' ');
    function score(stem){
      const tagged=stem.match(/\[([\w-]{11})\]/);
      if(tagged)return tagged[1]===source?120:0;
      if(hasId&&(stem.split(/[^\w-]+/).includes(source)||stem.endsWith('-'+source)))return 120;
      if(names.includes(stem.toLowerCase()))return 110;
      // fixnames drops brackets, folds case and turns underscores into dashes.
      if(fixedId.length>=8&&(stem===fixedId||stem.endsWith('-'+fixedId)))return 105;
      // A different ID can survive even after the brackets are stripped.
      const tail=stem.match(/(?:^|[\s(-])([\w-]{11})\)?$/)?.[1];
      if(tail&&/[a-z]/i.test(tail)&&/\d/.test(tail))return 0;
      const text=words(stem).replace(/\b(?:official(?: music)? video|official audio|music video|lyric video|lyrics?|hd|uhd|4k|\d{3,4}p)\b/g,' ')
        .replace(/ +/g,' ').trim();
      if(!song||!by)return 0;
      if(text===by+' '+song||text===song+' '+by)return 95;
      if(has(text,by)){
        const rest=(' '+text+' ').replace(' '+by+' ',' ').trim();
        if(has(rest,song))return 88;
        // A truncated title or one missing a word still needs the artist
        // and most of a multi-word title, including its beginning or end.
        if(!film&&parts.length>=4&&(has(rest,parts[0])||has(rest,parts.at(-1)))&&
           parts.filter(word=>has(rest,word)).length>=parts.length*.75)return 78;
      }
      return text===song&&song.replace(/ /g,'').length>=9?75:0;
    }
    let best=null,high=0,next=0;
    for(const file of movies){
      if(!file?.key||typeof file.name!=='string'||/^[.]|[/\\]/.test(file.name)||
         !file.name.toLowerCase().endsWith('.'+format))continue;
      if(file.stale||film&&!file.source&&/\b(?:yahweh|yhwh|16[ -]?bit)\b/i.test(file.name))continue;
      if(file.source){
        if(file.source===source)return file;
        continue;
      }
      const base=file.name.slice(0,-4);
      const stem=names.includes(base.toLowerCase())?base:base.replace(/\s*\(\d{1,3}\)$/,'');
      if(/\.(?:part|tmp|temp|f\d+)$/i.test(stem))continue;
      const value=score(stem);
      if(value>high){next=high;high=value;best=file;}
      else if(value>next)next=value;
    }
    // An exact name or ID can have duplicate copies. Don't guess between
    // two different recordings whose only evidence is similar wording.
    return high>=105||high-next>=8?best:null;
  }
  let sequence=0;
  function request(op,fields={}){
    const id='tube-'+(++sequence);
    return new Promise((resolve,reject)=>{
      function finish(){
        clearTimeout(timeout);
        window.removeEventListener('tubes-reply',receive);
      }
      function receive({detail}){
        if(detail?.id!==id)return;
        finish();
        if(detail.error)reject(Error(detail.error));else resolve(detail);
      }
      const timeout=setTimeout(()=>{
        finish();reject(Error('No response. Try again.'));
      },op==='pick'||op==='pickVideos'||op==='addVideoFolder'?300000:20000);
      window.addEventListener('tubes-reply',receive);
      try{window.TubeFiles.request(JSON.stringify({op,id,...fields}));}
      catch{finish();reject(Error('Downloads are unavailable on this device.'));}
    });
  }
  // Keep the two destinations independent. An old, shared Downloads default
  // must not silently redirect new songs or videos.
  const folderKey=format=>'ancestral.tubes.destination.v2.'+format;
  const standard={
    mp3:{key:'music',label:'Music/Ancestral'},
    mp4:{key:'movies',label:'Movies/Ancestral'}
  };
  function savedFolder(format){
    try{
      const f=JSON.parse(localStorage.getItem(folderKey(format)));
      if(f&&typeof f.label==='string'&&typeof f.key==='string')return f;
    }catch{}
    return standard[format];
  }
  // No network request while looking for a local copy. A slow file provider
  // must not block streaming or take over a newer selection when it replies.
  function replay(stage,track,stream,onLocal){
    const film=latest(track.source);
    let animated=!!film&&!!track.animated;
    let stopped=false,player,timer,release,choices=[],attempt=0,retried=false;
    const active=()=>!stopped&&stage.isConnected&&modal.open;
    function clear(){
      attempt++;clearTimeout(timer);
      player?.dispose();player=null;
      release?.();release=null;
      stage.replaceChildren();
    }
    function stop(minimize=false){
      if(stopped)return;
      stopped=true;
      // Hand off both the decoder and the native release callback together.
      if(minimize&&FarmMediaDock.take(player,release)){player=null;release=null;}
      clear();
    }
    function remote(){
      if(!active())return;
      if(animated){
        clear();
        // The provider may have revoked a one-use handle or returned an
        // incomplete scan. Get a fresh handle once before offering a repair.
        if(!retried){retried=true;lookup();return;}
        onLocal?.(film.source,false);
        stage.innerHTML='<div class="tube-versions" role="status"><b>Couldn’t open the 16-bit video</b><div>'+
          '<button type="button" data-version="repair">Download again</button>'+
          '<button type="button" data-version="original">Play original</button></div></div>';
        stage.querySelector('[data-version=repair]').onclick=()=>{
          if(!active())return;
          onLocal?.(film.source,false);
          stage.closest('.mix-record').querySelector('.tube-animated').click();
        };
        stage.querySelector('[data-version=original]').onclick=()=>{
          if(!active())return;
          clear();animated=false;lookup(true);
        };
        return;
      }
      stop();onLocal?.(track.source,false);stream();
    }
    async function next(){
      if(!active())return;
      clear();
      const file=choices.shift();
      if(!file){remote();return;}
      const token=attempt;
      if(!animated)timer=setTimeout(remote,1500);
      try{
        const {url}=await request('play',{key:file.key});
        const handle=typeof url==='string'&&url.match(/^\/tube-movies\/[a-f0-9-]{36}\.([a-z0-9]+)$/i);
        if(!handle)throw Error('Invalid media handle');
        const revoke=()=>request('release',{url}).catch(()=>{});
        if(!active()||attempt!==token){revoke();return;}
        release=revoke;
        const format=handle[1].toLowerCase();
        if(animated?format!==film.format:!/^mp[34]$/.test(format))throw Error('Unexpected media format');
        clearTimeout(timer);
        timer=setTimeout(next,animated?20000:3500);
        player=FarmHomeMovies.inline(stage,track,url,()=>{
          if(attempt!==token)return;
          clearTimeout(timer);
          if(active())onLocal?.(animated?film.source:track.source,!film||animated||file.name.toLowerCase().endsWith('.mp4'));
        },()=>{if(attempt===token)next();});
        player.video.dataset.tubeCopy=copyId(animated?film.source:track.source,file.name);
      }catch{if(attempt===token)next();}
    }
    function lookup(forceOriginal=false){
      const token=attempt;
      // For a two-edition track, wait for the bounded bridge reply. A slow
      // scan must never silently choose the original or report a bad file.
      if(!film)timer=setTimeout(remote,1800);
      request('movies',{source:animated?film.source:track.source}).then(({movies})=>{
        if(!active()||token!==attempt)return;
        clearTimeout(timer);
        const special=animatedCopy(film,movies);
        if(film&&!forceOriginal&&(!animated||special))onLocal?.(film.source,!!special);
        const original=(special||forceOriginal?['mp4']:['mp4','mp3']).map(format=>matchMovie(track,movies,format)).filter(Boolean);
        function play(useFilm){
          if(!active())return;
          animated=useFilm;
          choices=animated?[special].filter(Boolean):original;
          next();
        }
        // Offer the latest download when an older edition is still on the phone.
        if(!forceOriginal&&!animated&&!special&&film&&movies?.some(file=>
          editionsOf(track.source).some(c=>c.source===file.source||animatedCopy(c,[file])))){
          onLocal?.(film.source,false);
          stage.innerHTML='<div class="tube-versions"><b>New 16-bit video</b><div>'+
            '<button type="button" data-version="original">Original</button>'+
            '<button type="button" data-version="repair">Download V'+film.version+'</button></div></div>';
          stage.querySelector('[data-version=original]').onclick=()=>play(false);
          stage.querySelector('[data-version=repair]').onclick=()=>stage.closest('.mix-record').querySelector('.tube-animated').click();
          return;
        }
        if(forceOriginal||!special||animated){play(animated);return;}
        // Wait for a choice before opening either decoder or contacting YouTube.
        stage.innerHTML='<div class="tube-versions"><b>Which video?</b><div>'+
          '<button type="button" data-version="original">Original</button>'+
          '<button type="button" data-version="animated">16-bit V'+film.version+'</button></div></div>';
        for(const b of stage.querySelectorAll('[data-version]'))b.onclick=()=>play(b.dataset.version==='animated');
      }).catch(()=>{if(token===attempt)remote();});
    }
    lookup();
    return stop;
  }
  const copyId=(source,name)=>source+'/'+name;
  // Keep ordinary taps and list scrolling intact. A hold only opens the
  // chooser. Deletion always requires a separate, explicit tap.
  function hold(button,open){
    let timer,point,suppress=false;
    function cancel(){clearTimeout(timer);point=null;}
    function show(){
      cancel();
      if(suppress||!button.isConnected||!modal.open)return;
      suppress=true;open();
    }
    button.addEventListener('pointerdown',e=>{
      cancel();suppress=false;
      if(!e.isPrimary||e.button!==0)return;
      point=e;timer=setTimeout(show,550);
    });
    button.addEventListener('pointermove',e=>{
      if(point&&Math.hypot(e.clientX-point.clientX,e.clientY-point.clientY)>10)cancel();
    });
    for(const name of ['pointerup','pointercancel','pointerleave','lostpointercapture'])button.addEventListener(name,cancel);
    button.addEventListener('contextmenu',e=>{e.preventDefault();show();});
    button.addEventListener('click',e=>{
      if(suppress&&e.detail){e.preventDefault();e.stopImmediatePropagation();}
      suppress=false;
    },true);
    button.setAttribute('aria-haspopup','dialog');
  }
  function dismiss(root){
    const box=root.querySelector('dialog.tube-manage');
    if(!box)return false;
    box.close();box.remove();return true;
  }
  function manage(root,button,track,format,removed,version){
    hold(button,async()=>{
      if(root.querySelector('.tube-manage'))return;
      const cuts=editionsOf(track.source),film=version?cuts[version-1]:cuts.at(-1);
      const scope=format==='film'||format==='editions'?film.source:track.source;
      const box=document.createElement('dialog');
      box.className='tube-manage';box.setAttribute('aria-label','Remove download');
      box.innerHTML='<b></b><small role="status">Checking downloads…</small><div></div>'+
        '<button type="button" class="tube-keep" autofocus>Cancel</button>';
      const status=box.querySelector('small'),actions=box.querySelector('div'),keep=box.querySelector('button');
      box.querySelector('b').textContent=track.title;
      // Some WebViews send the touchend click to whatever appeared under
      // the finger during the hold. Only a new press may confirm or cancel.
      let pressed;
      box.addEventListener('pointerdown',e=>{pressed=e.target.closest('button');},true);
      box.addEventListener('pointercancel',()=>{pressed=null;},true);
      box.addEventListener('click',e=>{
        if(e.detail&&pressed!==e.target.closest('button')){
          e.preventDefault();e.stopImmediatePropagation();
        }
        pressed=null;
      },true);
      keep.onclick=()=>dismiss(root);
      box.oncancel=e=>{e.preventDefault();dismiss(root);};
      root.append(box);box.showModal();
      try{
        const {movies}=await request('movies',{source:scope});
        if(!box.open||!box.isConnected||!modal.open)return;
        const rows=(movies||[]).filter(file=>{
          if(!file.removable||!file.key||!file.source||!file.name)return false;
          if(cuts.some(c=>c.source===file.source))return !format||format==='editions'||format==='film'&&!!animatedCopy(film,[file]);
          return file.source===track.source&&(!format||file.name.toLowerCase().endsWith('.'+format));
        });
        if(!rows.length){
          status.textContent='No saved download found. Files you added yourself stay on your device.';
          keep.textContent='Close';return;
        }
        status.textContent=format==='film'?'The film stays in Creator.':'The song stays in your playlist and Favorites.';
        for(const file of rows){
          const cut=cuts.find(c=>c.source===file.source);
          const label=cut?(animatedCopy(cut,[file])?editionLabel(cut.version,format==='film'):'Previous 16-bit'):
            (/\.mp3$/i.test(file.name)?'Audio':'Original video');
          const remove=document.createElement('button');
          remove.type='button';remove.className='tube-remove';
          remove.innerHTML='<span></span><small></small>';
          remove.firstChild.textContent='Remove download · '+label;
          remove.lastChild.textContent=file.name;
          remove.onclick=async()=>{
            for(const b of box.querySelectorAll('button'))b.disabled=true;
            try{
              const result=await request('removeTubeDownload',{key:file.key,source:file.source});
              if(!result.removed)throw Error('Couldn’t remove this download.');
            }catch(e){
              actions.replaceChildren();status.textContent=e.message;keep.disabled=false;keep.textContent='Close';return;
            }
            const id=copyId(file.source,file.name);
            if(document.querySelector('#mediaView [data-tube-copy]')?.dataset.tubeCopy===id)FarmMediaDock.stop();
            if(box.isConnected)dismiss(root);
            if(root.isConnected&&modal.open)removed(file,id);
          };
          actions.append(remove);
        }
      }catch(e){status.textContent=e.message;keep.textContent='Close';}
    });
  }
  const arrow='<svg viewBox="0 0 18 18" aria-hidden="true" fill="currentColor" shape-rendering="crispEdges">'+
    '<path d="M7 1h4v7h4v2h-2v2h-2v2H7v-2H5v-2H3V8h4zM1 12h2v3h12v-3h2v5H1z"/></svg>';
  const folderIcon='<svg viewBox="0 0 20 16" aria-hidden="true" shape-rendering="crispEdges">'+
    '<path fill="#da8044" d="M1 1h7v2h10v12H1z"/><path fill="#ffdf7c" d="M1 2h6v2h11v2H1z"/>'+
    '<path fill="#fff5c5" d="M3 5h13v4H3z"/><path fill="#f5b352" d="M2 7h17v3h-1v4H2z"/></svg>';
  function attach(root,records){
    if(!window.TubeFiles?.request)return {
      button:()=>null,back:()=>false,dispose(){},
      alternate(track,play,previous){
        previous?.remove();
        const cut=latest(track.source);
        if(!cut)return null;
        const link=downloadLink(cut,'16-bit '+track.title+' · Version '+cut.version);
        link.className='tube-animated';
        link.innerHTML=arrow+'<span>16-bit</span>';
        return link;
      }
    };
    const panel=document.createElement('section'),banner=document.createElement('button');
    panel.className='tube-sheet';panel.hidden=true;
    banner.type='button';banner.className='tube-transfer';banner.hidden=true;
    root.append(panel);root.querySelector('.mix-find').before(banner);
    const find=s=>panel.querySelector(s);
    let page='',item,format,original,folder,trigger,scroll,path=[],browse=true;
    let generation=0,poll,disposed=false,state={},pending=false,revision=0;
    const active=()=>!disposed&&root.isConnected&&modal.open;
    const currentTrack=()=>downloadTracks(records).find(t=>t.source===state.source||editionsOf(t.source).some(c=>c.source===state.source));
    // Rows can be detached by search or Favorites. Keep them and the reused
    // player button in sync without redrawing the list or moving its scroll.
    const buttons=new Map(),editions=new Map(),local=new Set();
    const playIcon='<svg viewBox="0 0 18 18" aria-hidden="true" fill="currentColor" shape-rendering="crispEdges">'+
      '<path d="M3 1h3v2h3v2h3v2h3v4h-3v2H9v2H6v2H3z"/></svg>';
    function labelEdition(b,track,film){
      const saved=local.has(film.source);
      const update=!saved&&editionsOf(track.source).some(c=>local.has(c.source));
      b.classList.toggle('tube-upgrade',update);
      b.title=(saved?'Play':'Download latest')+' 16-bit '+track.title+' · Version '+film.version;
      b.setAttribute('aria-label',b.title);
      b.innerHTML=(saved?playIcon:arrow)+'<span>'+(update?'Get V'+film.version:'16-bit')+'</span>';
    }
    function bindManage(b,track,format){
      manage(root,b,track,format,(file,id)=>{
        if(root.querySelector('.mix-stage [data-tube-copy]')?.dataset.tubeCopy===id)root.querySelector('.mix-stop').click();
        if(!file.stale)setLocal(file.source,false);
        scan();
      });
    }
    function alternate(track,play,previous){
      if(previous){editions.delete(previous);previous.remove();}
      const film=latest(track.source);
      if(!film)return null;
      const b=document.createElement('button');
      b.type='button';b.className='tube-animated';
      editions.set(b,{track,film});labelEdition(b,track,film);
      bindManage(b,track,'editions');
      b.onclick=()=>{
        if(local.has(film.source)){play();return;}
        if(state.busy){open(currentTrack()||track,b);return;}
        if(pending)return;
        item=track;trigger=b;scroll=modal.scrollTop;
        root.classList.add('tube-open');panel.hidden=false;
        draw('animated','<h3>16-bit video</h3><button type="button" class="tube-again" hidden>Try again</button>');
        const retry=find('.tube-again');
        const start=()=>transfer(fields(film),retry);
        retry.onclick=start;start();
      };
      return b;
    }
    let scanning;
    function setLocal(source,saved){
      scanning?.delete(source);
      if(saved)local.add(source);else local.delete(source);
      for(const [b,id] of buttons)if(id===source)b.hidden=saved;
      for(const [b,{track,film}] of editions)if(editionsOf(track.source).some(c=>c.source===source))labelEdition(b,track,film);
    }
    async function scan(){
      if(!active()||document.hidden||root.querySelector('.mix-library').hidden)return;
      // One metadata scan for the shelf. A more recent play or save wins
      // over the initial snapshot, even if a Files provider is slow.
      const pendingSources=scanning=new Set(Object.values(records).map(t=>t.source));
      for(const track of Object.values(records))for(const film of editionsOf(track.source))pendingSources.add(film.source);
      try{
        const {movies}=await request('inventory',{sources:[...pendingSources]});
        if(!Array.isArray(movies))return;
        for(const track of Object.values(records)){
          if(!active()||scanning!==pendingSources)return;
          const film=latest(track.source);
          for(const cut of editionsOf(track.source)){
            if(pendingSources.has(cut.source))setLocal(cut.source,!!animatedCopy(cut,movies));
          }
          if(!pendingSources.has(track.source))continue;
          setLocal(track.source,!!(matchMovie(track,movies,'mp4')||(!film&&matchMovie(track,movies,'mp3'))));
          if(movies.length>100)await new Promise(resolve=>requestAnimationFrame(resolve));
        }
      }catch{/* Leave downloads available if the file provider is unavailable. */}
      finally{if(scanning===pendingSources)scanning=null;}
    }
    document.addEventListener('visibilitychange',scan);
    function button(){
      const b=document.createElement('button');
      b.type='button';b.className='tube-save';b.innerHTML=arrow;
      return b;
    }
    function bind(b,track){
      buttons.set(b,track.source);
      b.hidden=local.has(track.source);
      b.title=(latest(track.source)?'Download original ':'Download ')+track.title;
      b.setAttribute('aria-label',b.title);
      b.onclick=()=>open(track,b);
    }
    function open(track,b){
      if(!track||pending)return;
      item=track;trigger=b;scroll=modal.scrollTop;
      original=track.where.split(' · ')[0]+' - '+track.title;
      format='';path=[];
      root.classList.add('tube-open');
      panel.hidden=false;
      if(state.busy)showTransfer();else choose();
    }
    function close(){
      page='';generation++;
      root.classList.remove('tube-open');panel.hidden=true;panel.replaceChildren();
      modal.scrollTop=scroll;
      trigger?.focus({preventScroll:true});
    }
    function back(){
      if(dismiss(root))return true;
      if(!page)return false;
      if(page==='folders'){
        if(path.length){path.pop();folders();}
        else confirm();
      }else if(page==='confirm')choose();
      else close();
      return true;
    }
    function draw(next,inner){
      generation++;page=next;
      panel.innerHTML='<div class="tube-heading"><canvas aria-hidden="true"></canvas><div><b></b><small></small></div></div>'+
        inner+'<div role="status" class="tube-message"></div>';
      FarmRecords.art(find('canvas'),item);
      find('b').textContent=item.title;find('small').textContent=item.where;
      modal.scrollTop=0;
    }
    function message(text){
      const box=find('.tube-message');
      if(!box)return;
      box.textContent=text;
      if(/YTDL/.test(text)&&window.NativeCapabilities?.openSuiteUpdates){
        const b=document.createElement('button');b.type='button';b.textContent='Update All';
        b.onclick=()=>window.NativeCapabilities.openSuiteUpdates();box.append(b);
      }
    }
    function choose(){
      draw('choose','<h3>Audio or video?</h3><div class="tube-pair">'+
        '<button type="button" data-format="mp3"><span>Audio</span> MP3</button>'+
        '<button type="button" data-format="mp4"><span>Video</span> MP4</button></div>');
      for(const b of panel.querySelectorAll('[data-format]'))b.onclick=()=>{
        format=b.dataset.format;folder=savedFolder(format);confirm();
      };
    }
    function confirm(){
      draw('confirm','<div class="tube-name"><label for="tube-file">File name</label>'+
        '<small>Fix names on</small></div>'+
        '<input type="text" id="tube-file" maxlength="250" autocomplete="off" autocapitalize="off" spellcheck="false">'+
        '<output class="tube-preview" for="tube-file"></output>'+
        '<button class="tube-destination" type="button">'+folderIcon+'<span></span><small>Change</small></button>'+
        '<button class="tube-start tube-action" type="button">'+arrow+' Download '+format.toUpperCase()+'</button>');
      const field=find('#tube-file'),save=find('.tube-start');
      field.value=original;
      const preview=()=>{
        original=field.value;
        find('output').textContent=filename(original,format,true);
      };
      field.oninput=preview;preview();
      field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();field.blur();}};
      find('.tube-destination span').textContent=folder.label;
      find('.tube-destination').onclick=()=>{path=[];folders();};
      save.onclick=()=>transfer({source:item.source,format,name:filename(original,format,true),folder:folder.key},save);
    }
    function markSaved(){
      const track=currentTrack();
      if(track&&latest(track.source)&&track.source===state.source&&/\.mp3$/i.test(state.name))return;
      setLocal(state.source,true);
    }
    async function transfer(fields,save){
      if(pending)return;
      const token=generation;
      pending=true;save.disabled=true;revision++;
      message('Preparing…');
      try{
        const answer=await request('start',fields);
        if(!active())return;
        state=answer.state;
        if(state.done)markSaved();
        if(generation===token)showTransfer();
        update();
      }catch(e){
        if(active()&&token===generation){message(e.message);save.hidden=false;}
      }finally{pending=false;save.disabled=false;}
    }
    async function folders(){
      const here=path.at(-1);
      draw('folders','<h3>Save to</h3><div class="tube-path"></div><div class="tube-folders"></div>'+
        (here?'<div class="tube-pair"><button type="button" class="tube-once">Use once</button>'+
          '<button type="button" class="tube-default tube-action">Set default</button></div>':
          '<button type="button" class="tube-pick">'+folderIcon+' Choose another folder…</button>'));
      const box=find('.tube-folders'),token=generation;
      const current=()=>active()&&token===generation;
      const openFolder=f=>{path.push(f);folders();};
      find('.tube-path').textContent=here?path.map(f=>f.label).join(' / '):'On this device';
      if(here){
        find('.tube-once').onclick=()=>{folder=here;confirm();};
        find('.tube-default').onclick=()=>{
          try{localStorage.setItem(folderKey(format),JSON.stringify(here));}
          catch{message('Could not remember this folder. Try Use once.');return;}
          folder=here;confirm();message('Default folder saved.');
        };
      }else{
        const pick=find('.tube-pick');
        pick.onclick=async()=>{
          pick.disabled=true;
          try{
            const f=await request('pick');
            if(current()&&f.folder)openFolder(f.folder);
          }catch(e){if(current())message(e.message);}
          finally{pick.disabled=false;}
        };
      }
      box.textContent='Reading folders…';
      try{
        const data=here?(!browse||here.key==='downloads'||here.key===standard[format].key?{folders:[]}:
          await request('children',{folder:here.key})):await request('folders');
        if(!current())return;
        if(!here)browse=data.browse!==false;
        const saved=savedFolder(format);
        let entries=data.folders;
        if(!here)entries=[...new Map([standard[format],saved,...entries].map(f=>[f.key,f])).values()];
        box.replaceChildren();
        for(const f of entries){
          const b=document.createElement('button');
          b.type='button';b.innerHTML=folderIcon+'<span></span>'+
            (f.key===saved.key?'<small>Default</small>':'')+'<span aria-hidden="true">›</span>';
          b.querySelector('span').textContent=f.label;
          b.onclick=()=>openFolder(f);box.append(b);
        }
        if(!entries.length)box.textContent='Save in this folder';
      }catch(e){
        if(!current())return;
        box.textContent='';message(e.message);
        if(here){find('.tube-once').disabled=true;find('.tube-default').disabled=true;}
      }
    }
    function showTransfer(){
      item=currentTrack()||item;
      draw('transfer','<h3 class="tube-status"></h3><progress max="100"></progress>'+
        '<div class="tube-filename"></div><button type="button" class="tube-end"></button>');
      find('.tube-end').onclick=async()=>{
        if(!state.busy){
          const repaired=state.done&&root.querySelector('.mix-stage [data-version=repair]')&&
            root.querySelector('.mix-playing .tube-animated');
          close();
          if(repaired&&editions.get(repaired)?.film.source===state.source)repaired.click();
          return;
        }
        revision++;
        try{state=(await request('cancel')).state;update();}
        catch(e){message(e.message);poll=setTimeout(check,1200);}
      };
      paint();
    }
    function paint(){
      if(page!=='transfer')return;
      const meter=find('progress');
      meter.hidden=!state.busy;
      if(state.percent>=0)meter.value=state.percent;else meter.removeAttribute('value');
      find('.tube-status').textContent=state.done?'Saved':state.message||'Preparing…';
      find('.tube-filename').textContent=state.name||'';
      find('.tube-end').textContent=state.busy?'Cancel download':'Done';
    }
    function update(){
      if(!active())return;
      clearTimeout(poll);
      paint();
      banner.hidden=!state.busy;
      if(state.busy){
        banner.textContent=state.message||'Preparing…';
        banner.onclick=()=>open(currentTrack(),banner);
        poll=setTimeout(check,650);
      }
    }
    async function check(){
      if(!active()||pending)return;
      const rev=revision;
      try{
        const next=(await request('state')).state;
        if(!active()||pending||rev!==revision)return;
        const finished=state.busy&&next.done;
        if(state.busy&&!next.busy&&page!=='transfer')toast(next.done?'Saved '+next.name:next.message);
        state=next;if(finished)markSaved();update();
      }catch(e){if(state.busy&&active())poll=setTimeout(check,2000);}
    }
    check();
    return {button,alternate,bind,bindManage,back,scan,setLocal,dispose(){
      dismiss(root);
      disposed=true;clearTimeout(poll);document.removeEventListener('visibilitychange',scan);
    }};
  }
  // Position updates are one-way. Never keep a reply handler alive during sleep.
  function soundtrack(op,fields){
    try{window.TubeFiles.request(JSON.stringify({op,id:'tube-'+(++sequence),...fields}));}catch{}
  }
  function downloadLink(cut,title){
    const link=document.createElement('a');
    // Browsers ignore the download attribute across origins. Ask the media
    // host for an attachment there, leaving the immutable player URL alone.
    link.href=cut.url+(new URL(cut.url).origin===location.origin?'':'?download=1');
    link.download=cut.name;
    link.title='Download '+title;
    link.setAttribute('aria-label',link.title);
    link.innerHTML=arrow;
    return link;
  }
  const creator={
    arrow,downloadLink,
    async inventory(){
      const cuts=allFilms(),{movies}=await request('inventory',{sources:cuts.map(c=>c.source)});
      return new Set(cuts.filter(c=>animatedCopy(c,movies)).map(c=>c.source));
    },
    start:async cut=>(await request('start',fields(cut))).state,
    state:async()=>(await request('state')).state
  };
  function recording(track,format,movies,version){
    return format==='film'?animatedCopy(editionsOf(track.source)[version-1],movies):matchMovie(track,movies,format);
  }
  async function downloads(){
    if(!window.TubeFiles?.request)return [];
    const records=downloadTracks(FarmRecords.catalog);
    const sources=[...new Set([...records.filter(t=>!t.filmOnly).map(t=>t.source),...allFilms().map(f=>f.source)])];
    const {movies}=await request('inventory',{sources});
    const rows=[];
    for(const track of records){
      function add(format,version){
        if(!recording(track,format,movies,version))return;
        const name=track.title+(version?' · '+editionLabel(version,track.filmOnly):format==='mp3'?' · Audio':'');
        const rowTrack=track.filmOnly?{...track,poster:editionsOf(track.source)[version-1].poster}:track;
        rows.push({key:track.source+'-'+format+(version||''),name,track:rowTrack,format,version});
      }
      if(!track.filmOnly)add('mp4');
      for(const cut of editionsOf(track.source))add('film',cut.version);
      if(!track.filmOnly)add('mp3');
    }
    return rows;
  }
  // Inventory keys are row numbers, never playback capabilities. Resolve a
  // fresh one-use handle on tap and never fall back to a network stream.
  async function openDownload({track,format,version}){
    const source=format==='film'?editionsOf(track.source)[version-1].source:track.source;
    async function resolve(){
      const file=recording(track,format,(await request('movies',{source})).movies,version);
      if(!file)throw Error('Download unavailable. Check Tubes.');
      return {...await request('play',{key:file.key}),copyId:copyId(source,file.name)};
    }
    return format==='film'?resolve().catch(resolve):resolve();
  }
  const videos={
    downloads,openDownload,manage,dismiss,
    folders:async()=>(await request('videoFolders')).folders||[],
    add:()=>request('addVideoFolder'),
    remove:folder=>request('removeVideoFolder',{folder}),
    open:key=>request('openVideo',{key})
  };
  const pickVideos=()=>request('pickVideos');
  const releaseVideo=url=>request('release',{url}).catch(()=>{});
  return {videos,creator,attach,fixNames,filename,matchMovie,replay,pickVideos,releaseVideo,soundtrack};
})();
