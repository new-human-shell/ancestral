'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const videos = window.LU_VIDEOS;
  const ids = new Set(videos.map(v=>v.id));
  const native = window.LuTubeNative || window.webkit?.messageHandlers?.LuTubeNative;
  const inPhone = window.parent !== window;
  const paths = {
    all:'M3 4h18v16H3z M10 9l5 3-5 3z',
    ready:'M4 13l5 5L20 6', queue:'M5 6h14M5 12h10M5 18h6',
    save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
    arrow:'M6 9l6 6 6-6', close:'M6 6l12 12M6 18 18 6',
    back:'M14 5l-7 7 7 7', play:'M6 4v16l14-8Z',
    settings:'M4 6h2m4 0h10M4 12h10m4 0h2M4 18h4m4 0h8 M6 4h4v4H6z M14 10h4v4h-4z M8 16h4v4H8z',
    plane:'M3 10l7-2 1-5a1.5 1.5 0 0 1 3 0l1 5 7 3v2l-7-1-1 6 3 2v1l-5-1-5 1v-1l3-2-1-6-6 1Z',
    failed:'M20 7v5h-5M20 12a8 8 0 1 0-2 5', queued:'M12 3a9 9 0 1 0 .01 0M12 7v6l3 2'
  };
  const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+
    (name==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
  const labels = ["Daddy","Mommy","Ramya","Luna","Peppa","Bluey"];
  const colors = ['#a8ddf2','#ffe3a3','#ffbdd9','#c9b3ff','#ffd4e5','#aaeadb'];
  const prompts = [
    ['Can you give Daddy a high five?', 'Make a silly face. Can Daddy do it too?'],
    ['Can you give Mommy a hug?', 'Whisper your favorite animal to Mommy. Can she make its sound?'],
    ['Can you and Ramya clap the same rhythm?', 'Can you find something pink and show Ramya?'],
    ['Luna, can you wiggle just one finger?', 'Can you find three things that are blue?'],
    ['Can you do a tiny piggy snort?', 'Let’s make muddy puddles with our hands. Splish, splash!'],
    ['Pretend your fingers are two little puppies. Where will they sleep?', 'Can you play peekaboo with someone beside you?']
  ];
  const face = i => '<span class="face" style="--color:'+colors[i]+'">'+window.LU_FRIENDS[i]+'</span>';
  const channels = [...new Set(videos.filter(v=>!v.individual).map(v=>v.channel))];
  const special = 'Just these videos';
  const groups = ['All channels',...channels,special];
  const byGroup = (v,g) => !g || (g===special ? v.individual : v.channel===g&&!v.individual);
  const pretty = s=>s.replace(/ - (?:Official Channel|Kids Songs|English Songs For Kids|Toddler Learning Videos)$/,'');
  const state = {items:{},folder:'Movies/LuTube'};
  let tab='all', group='', toastTimeout, nextFriend=0, currentView='', loading=true;
  const said = labels.map(()=>0);
  const offline = () => navigator.onLine===false;
  const status = v=>state.items[v.id]?.status||'save';
  const jobs = v=>['downloading','queued','failed'].includes(status(v));
  const ready = v=>status(v)==='ready';
  const canSave = v=>['save','failed'].includes(status(v));
  function send(action,id='',text=''){
    if(id&&!ids.has(id))return;
    native?.postMessage(JSON.stringify({action,id,text}));
  }
  function speak(text){
    if(native)send('speak','',text);
    else if(window.speechSynthesis){
      speechSynthesis.cancel();
      const voice=new SpeechSynthesisUtterance(text);
      voice.lang='en-US';voice.rate=.93;speechSynthesis.speak(voice);
    }
  }
  function notify(text){
    const node=$('#toast');node.textContent=text;node.hidden=false;
    clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>node.hidden=true,3500);
  }
  function dialog(title){
    const root=$('#content');root.replaceChildren();
    const h=document.createElement('h2');h.id='sheet-title';h.textContent=title;root.append(h);
    $('#sheet').setAttribute('aria-labelledby','sheet-title');
    if(!$('#sheet').open)$('#sheet').showModal();
    $('#sheet').scrollTop=0;
    return root;
  }
  function append(root,tag,label,action,style=''){
    const el=document.createElement(tag);
    el.className=style;el.textContent=label;if(action)el.onclick=action;
    root.append(el);return el;
  }
  function hide(){$('#sheet').close();}
  function playTogether(i){
    nextFriend=(i+1)%labels.length;
    const line=prompts[i][said[i]++%prompts[i].length];
    const root=dialog(line);
    const art=document.createElement('div');art.innerHTML=face(i);
    root.prepend(art);
    append(root,'button','Hear it again',()=>speak(line));
    append(root,'button','Another idea',()=>playTogether(nextFriend));
    append(root,'button','Done',hide,'action');
    speak(line);
  }
  function updateCleanup(){
    const button=$('#clean-names');
    if(!button)return;
    const count=state.legacyNames;
    button.hidden=!(count>0);
    button.textContent='Clean up filenames ('+count+')';
  }
  function pickFolder(){
    const root=dialog('Grown-ups');
    const clean=append(root,'button','',()=>{
      if(!(state.legacyNames>0))return;
      hide();
      notify('Cleaning up video filenames…');
      send('cleanNames');
    },'action');
    clean.id='clean-names';
    updateCleanup();
    append(root,'button','Add an MP4',importList,'action');
    append(root,'p', 'New videos go to');
    append(root,'strong', state.folder);
    if(state.platform==='ios'){
      const linkDefault='Open standalone LuTube once. In Ancestral, tap Choose folder and select LuTube → Movies → LuTube under On My iPad or On My iPhone.';
      append(root,'p',state.customFolder
        ? 'Both apps share videos when they use the same folder. Keep the files on this device for offline viewing.'
        : linkDefault);
    }else{
      const count=videos.filter(v=>ready(v)&&state.items[v.id].shared).length;
      const other=state.embedded?'standalone LuTube':'Ancestral';
      append(root,'p',count
        ? count+(count===1?' video from ':' videos from ')+other+' available offline. Both apps use the same files.'
        : 'LuTube and Ancestral share saved videos automatically when both apps are up to date on this device.');
    }
    append(root,'p','Changing folders leaves videos you’ve already saved in place.');
    append(root,'button','Choose folder',()=>{hide();send('folder');},'action');
    append(root,'button','Use default',()=>{hide();send('reset');});
    append(root,'p','Only the videos on this shelf can play. The four individual picks do not add their channels. Online playback uses YouTube. Keep LuTube open until your videos appear in Offline.');
  }
  function importList(){
    const root=dialog('Add an MP4');
    append(root,'p','Pick the title you already have a copy of.');
    const list=append(root,'div','',null,'choices');
    for (const v of videos.filter(canSave)){
      const button=append(list,'button','',()=>{
        const confirm=dialog(v.title);
        append(confirm,'p','Choose a matching MP4 you have checked for Luna. LuTube checks that the file plays. Only you can confirm what’s in it.');
        append(confirm,'button','Cancel',hide);
        append(confirm,'button','Choose my copy',()=>{hide();send('import',v.id);},'action');
      });
      poster(append(button,'span','',null,'mini'),v);
      append(button,'span',v.title);
    }
    if(!list.childElementCount)append(root,'p','All videos are saved or queued.');
  }
  function settings(){
    const root=dialog('Grown-ups');
    const n=11+Math.floor(Math.random()*8),m=2+Math.floor(Math.random()*7);
    append(root,'p','To open settings, choose the answer to '+n+' + '+m+'.');
    const shift=Math.floor(Math.random()*3);
    for(let i=0;i<3;i++)append(root,'button',String(n+m+i-shift),i===shift?pickFolder:hide);
  }
  function poster(el,video){
    const i=videos.indexOf(video), page=Math.floor(i/28), tile=i%28;
    const rows=page===3?5:7;
    el.style.backgroundImage='url(posters-'+page+'.webp)';
    el.style.backgroundSize='400% '+rows*100+'%';
    el.style.backgroundPosition=(tile%4)*100/3+'% '+Math.floor(tile/4)*100/(rows-1)+'%';
  }
  function choose(){
    const root=dialog('Pick a channel'),grid=append(root,'div','',null,'choices');
    groups.forEach((g,i)=>{
      const b=append(grid,'button','',()=>{group=i?g:'';hide();render();window.scrollTo(0,0);});
      b.setAttribute('aria-pressed',String((group||groups[0])===g));
      if(i)poster(append(b,'span','',null,'mini'),videos.find(v=>byGroup(v,g)));
      append(b,'span',i===0?g:pretty(g));
    });
  }
  function watch(v){
    if(ready(v)){send('play',v.id);return;}
    if(offline()){notify('This one needs internet. Tap Offline for saved videos.');return;}
    if(native){send('stream',v.id);return;}
    const frame=document.createElement('iframe');
    frame.id='webplayer';frame.title=v.title;frame.allow='autoplay; encrypted-media';
    frame.src='player.html#'+v.id;
    document.body.append(frame);
  }
  function queue(batch){
    const todo=batch.filter(canSave);
    if(!native||!todo.length)return;
    if(offline()){notify('Connect to the internet to save videos.');return;}
    for(const v of todo){
      state.items[v.id]={status:'queued'};
      send('download',v.id);
    }
    render();
    if(todo.length>1)notify(todo.length+' videos queued. Check Offline before takeoff.');
  }
  function card(v){
    const node=document.createElement('article');node.dataset.id=v.id;
    node.innerHTML='<button class="watch"><span class="play">'+icon('play')+'</span><span class="badge" hidden>'+icon('ready')+' Saved</span></button>'+
      '<div class="info"><div class="copy"><small></small><h3></h3></div><button class="save"></button></div><p hidden></p><div class="meter" hidden><div></div></div>';
    const play=node.querySelector('.watch');
    poster(play,v);play.setAttribute('aria-label','Play '+v.title);play.onclick=()=>watch(v);
    node.querySelector('small').textContent=pretty(v.channel)+(v.individual?' · Single pick':'');
    node.querySelector('h3').textContent=v.title;
    node.querySelector('.save').onclick=()=>queue([v]);
    return node;
  }
  function refresh(node,v){
    const s=status(v),item=state.items[v.id]||{};
    const percent=Math.min(100,Math.max(0,Number(item.progress)||0));
    const key=[s,percent,item.error].join('|');
    if(node.dataset.key===key)return;
    node.dataset.key=key;node.dataset.status=s;
    const btn=node.querySelector('.save'),error=node.querySelector('p');
    btn.hidden=!native;
    btn.disabled=!canSave(v);
    const caption={queued:'Queued',ready:'Saved',downloading:'Saving '+percent+'%',failed:'Retry',save:'Download'}[s];
    btn.setAttribute('aria-label',caption+' '+v.title);
    btn.innerHTML=s==='downloading'?(percent?Math.floor(percent)+'%':'…'):icon(s);
    node.querySelector('.badge').hidden=!ready(v);
    node.querySelector('.meter').hidden=s!=='downloading';
    node.querySelector('.meter div').style.width=percent+'%';
    error.hidden=s!=='failed';error.textContent=item.error||'Couldn’t save this one. Tap the arrow to try again.';
  }
  function render(){
    const downloads=videos.filter(ready),active=videos.filter(jobs);
    const source=tab==='ready'?downloads:tab==='queue'?active:videos;
    const list=source.filter(v=>byGroup(v,group));
    const view=tab+':'+group+':'+list.map(v=>v.id).join(',');
    const changed=currentView!==view;
    currentView=view;
    $('#back').hidden=!state.embedded&&!inPhone;
    $('#saved').textContent=downloads.length;$('#pending').textContent=active.length;
    for(const b of document.querySelectorAll('[data-tab]')){
      b.setAttribute('aria-pressed',String(b.dataset.tab===tab));
      b.hidden=!native&&b.dataset.tab!=='all';
    }
    $('#settings').hidden=!native;
    $('#hello').hidden=tab==='queue';
    $('#channels span').textContent=pretty(group||groups[0]);
    $('#channels').hidden=tab==='queue';
    $('#total').textContent=list.length+(list.length===1?' video':' videos');
    $('#pack').hidden=!native||!list.some(canSave)||tab==='ready';
    $('#pack span').textContent=tab==='queue'?'Retry failed':'Save '+Math.min(10,list.filter(canSave).length);
    $('#pack').onclick=()=>queue(list.filter(canSave).slice(0,tab==='queue'?list.length:10));
    $('#hint').textContent=tab==='queue'?'Keep LuTube open until your videos appear in Offline.':offline()?'No internet. Saved videos still play.':!native?'To save videos offline, use the Android or iOS app.':'';
    $('#hint').hidden=!$('#hint').textContent;
    const empty=$('#empty');empty.hidden=!!list.length;
    empty.querySelector('h2').textContent=group?'No saved videos here':tab==='queue'?'Nothing waiting':'Let’s pack a few videos';
    empty.querySelector('p').textContent=tab==='queue'?'Finished downloads show up in Offline.':'Tap the down arrow on a video to watch it without internet.';
    const shelf=$('#shelf');
    if(changed)shelf.replaceChildren(...list.map(card));
    list.forEach((v,i)=>refresh(shelf.children[i],v));
  }
  function select(next){
    tab=next;group='';render();window.scrollTo(0,0);
    if(native)send('state');
  }
  window.luState=data=>{
    Object.assign(state,data);
    updateCleanup();
    if(loading&&offline()&&videos.some(ready))tab='ready';
    if(!offline()||videos.some(ready))loading=false;
    render();
  };
  window.luEnd=()=>playTogether(nextFriend);
  window.luError=msg=>notify(msg||'Couldn’t play this one.');
  window.luBack=()=>{
    if($('#sheet').open){hide();return true;}
    if(group||tab!=='all'){select('all');return true;}
    return false;
  };
  window.addEventListener('message',e=>{
    const frame=$('#webplayer');
    if(!frame||frame.contentWindow!==e.source||e.origin!==location.origin)return;
    if(!['lu-end','lu-error'].includes(e.data))return;
    frame.remove();
    if(e.data==='lu-end')window.luEnd();else window.luError();
  });
  for(const b of document.querySelectorAll('nav button')){
    b.insertAdjacentHTML('afterbegin',icon(b.dataset.tab));
    b.onclick=()=>select(b.dataset.tab);
  }
  for(const name of ['back','settings','dismiss'])$('#'+name).innerHTML=icon(name==='dismiss'?'close':name);
  $('#channels').insertAdjacentHTML('beforeend',icon('arrow'));
  $('#pack').insertAdjacentHTML('afterbegin',icon('plane'));
  $('#back').onclick=()=>native?send('close'):parent.postMessage('lu-close',location.origin);
  $('#dismiss').onclick=hide;
  $('#sheet').onclick=e=>{if(e.target===$('#sheet'))hide();};
  $('#empty button').onclick=()=>select('all');
  $('#settings').onclick=settings;
  $('#channels').onclick=choose;
  labels.forEach((name,i)=>{
    const b=append($('#friends'),'button','',()=>playTogether(i),'friend');
    b.insertAdjacentHTML('afterbegin',face(i));
    append(b,'span',name);
  });
  window.addEventListener('online',render);
  window.addEventListener('offline',()=>{if(videos.some(ready))select('ready');else render();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&native)send('state');});
  render();
  if(native){send('state');setTimeout(()=>speak('Hi Luna!'),450);}
})();
