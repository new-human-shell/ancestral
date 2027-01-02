'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  // The native catalog stays in poster order, even when a pick moves up the shelf.
  const posterIndex = new Map(window.LU_VIDEOS.map((v,i)=>[v.id,i]));
  const bundled = window.LU_VIDEOS.length;
  const videos = [...window.LU_VIDEOS].sort((a,b)=>(a.featured||bundled+1)-(b.featured||bundled+1));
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
  const channels = ()=>[...new Set(videos.filter(v=>!v.individual).map(v=>v.group||v.channel))];
  const special = 'Just these videos';
  const groups = ()=>['All channels',...channels(),special];
  const byGroup = (v,g) => !g || (g===special ? v.individual : !v.individual&&(v.channel===g||v.group===g));
  const pretty = s=>s.replace(/ - (?:Official Channel|Kids Songs|English Songs For Kids|Toddler Learning Videos)$/,'');
  const state = {items:{},folder:'Movies/LuTube',maxVolume:100};
  let tab='all', group='', toastTimeout, nextFriend=3, currentView='', loading=true;
  const preferences={order:[3,0,1,2,4,5],proof:'letters',format:'choice',count:5,lookalikes:false,normalizeVolume:false,parentVoices:true};
  let loadedPreferences=false;
  function readPreferences(raw){
    try{
      const p=JSON.parse(raw);
      if(Array.isArray(p.order)&&p.order.length===6&&new Set(p.order).size===6&&p.order.every(i=>Number.isInteger(i)&&i>=0&&i<6))preferences.order=p.order;
      if(['letters','numbers'].includes(p.proof))preferences.proof=p.proof;
      if(['choice','free'].includes(p.format))preferences.format=p.format;
      if(Number.isInteger(p.count)&&p.count>=2&&p.count<=10)preferences.count=p.count;
      if(typeof p.lookalikes==='boolean')preferences.lookalikes=p.lookalikes;
      if(typeof p.normalizeVolume==='boolean')preferences.normalizeVolume=p.normalizeVolume;
      if(typeof p.parentVoices==='boolean')preferences.parentVoices=p.parentVoices;
      if(!native&&Number.isInteger(p.volume)&&p.volume>=0&&p.volume<=100)state.maxVolume=p.volume;
    }catch{}
  }
  try{readPreferences(localStorage.getItem('lu-preferences'));}catch{}
  function savePreferences(){
    if(!native)preferences.volume=state.maxVolume;
    const raw=JSON.stringify(preferences);
    try{localStorage.setItem('lu-preferences',raw);}catch{}
    send('preferences','',raw);
  }
  const said = labels.map(()=>0);
  const offline = () => navigator.onLine===false;
  const status = v=>state.items[v.id]?.status||'save';
  const jobs = v=>['downloading','queued','failed'].includes(status(v));
  const ready = v=>status(v)==='ready';
  const canSave = v=>['save','failed'].includes(status(v));
  const findVideo=$('#find-video');
  if(!native){
    findVideo.placeholder='Search videos';
    findVideo.setAttribute('aria-label',findVideo.placeholder);
  }
  const fold=s=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f'’]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  function clearSearch(){
    findVideo.value='';
    render();
  }
  function send(action,id='',text='',speaker){
    if(id&&!ids.has(id)&&action!=='approve')return;
    native?.postMessage(JSON.stringify({action,id,text,speaker}));
  }
  // Keep a single prompt active, even when an old MP3 finishes decoding
  // after the next tap. An imported recording takes priority over the bundled one.
  let audio, playing, usingSpeech=false, voiceId=0, volumeReady=!native;
  function stopVoice(){
    voiceId++;
    if(playing){playing.stop();playing=null;}
    if(usingSpeech){
      if(native)send('stopSpeech');
      else window.speechSynthesis?.cancel();
      usingSpeech=false;
    }
  }
  async function speak(text,friend){
    stopVoice();
    if(document.hidden||!state.maxVolume)return;
    const person=preferences.parentVoices?['jason','mei','ramya','luna'][friend]:undefined;
    const id=voiceId;
    const packed=person&&(FamilyVoices.clip('lutube',person,text)??window.LuParentVoices?.[person]?.[text]);
    // Until the first native volume snapshot only the host knows its cap.
    if(preferences.parentVoices&&packed&&volumeReady&&window.AudioContext){
      let timeout;
      try{
        audio??=new AudioContext();
        const buffer=audio.decodeAudioData(
          Uint8Array.from(atob(packed),c=>c.charCodeAt(0)).buffer);
        // A WebView can leave resume() pending after a movie ends.
        const [clip]=await Promise.race([
          Promise.all([buffer,audio.resume()]),
          new Promise((_,reject)=>{timeout=setTimeout(reject,1500);})
        ]);
        if(id!==voiceId||document.hidden||!state.maxVolume)return;
        const source=audio.createBufferSource(), gain=audio.createGain();
        source.buffer=clip;
        gain.gain.value=state.maxVolume/100;
        source.connect(gain).connect(audio.destination);
        source.onended=()=>{
          source.disconnect();gain.disconnect();
          if(playing===source)playing=null;
        };
        source.start();
        playing=source;
        return;
      }catch{
        // A missing or unreadable recording keeps the usual spoken prompt.
      }finally{clearTimeout(timeout);}
    }
    if(id!==voiceId||document.hidden||!state.maxVolume)return;
    usingSpeech=true;
    if(native)send('speak','',text,person);
    else if(window.speechSynthesis){
      const voice=new SpeechSynthesisUtterance(text);
      voice.volume=state.maxVolume/100;
      voice.lang='en-US';voice.rate=.93;
      if(person)FamilyVoices.local(voice,person,speechSynthesis.getVoices?.()||[]);
      speechSynthesis.speak(voice);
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
  function hide(){stopVoice();$('#sheet').close();}
  function playTogether(i){
    nextFriend=(i+1)%labels.length;
    const line=prompts[i][said[i]++%prompts[i].length];
    const root=dialog(line);
    const art=document.createElement('div');art.innerHTML=face(i);
    root.prepend(art);
    append(root,'button','Hear it again',()=>speak(line,i));
    append(root,'button','Another idea',()=>playTogether(nextFriend));
    append(root,'button','Done',hide,'action');
    speak(line,i);
  }
  function updateCleanup(){
    const button=$('#clean-names');
    if(!button)return;
    const count=state.legacyNames;
    button.hidden=!(count>0);
    button.textContent='Clean up filenames ('+count+')';
  }
  function volumeSettings(root){
    const box=append(root,'section','',null,'volume-settings');
    const line=append(box,'div','',null,'setting-line');
    append(line,'label','Max volume').htmlFor='max-volume';
    const value=append(line,'output','');
    value.htmlFor.add('max-volume');
    const slider=append(box,'input','');
    slider.type='range';slider.id='max-volume';slider.min=0;slider.max=100;slider.step=1;
    slider.value=state.maxVolume;
    const scale=append(box,'div','',null,'volume-scale');
    scale.setAttribute('aria-hidden','true');
    for(const mark of [0,50,100])append(scale,'span',String(mark));
    const hint=append(box,'small','');
    slider.oninput=()=>{
      value.value=slider.value+'%';
      slider.setAttribute('aria-valuetext',value.value);
      hint.textContent=slider.value==='0'?'Videos and voices are muted.':
        'LuTube plays at up to '+value.value+' of device volume.';
    };
    slider.onchange=()=>{
      stopVoice();
      state.maxVolume=slider.valueAsNumber;
      if(native)send('maxVolume','',slider.value);
      else savePreferences();
    };
    slider.oninput();
    function option(key,id,label,detail){
      const row=append(box,'label','',null,'setting-line volume-option');
      const text=append(row,'span',label);
      append(text,'small',detail);
      const input=append(row,'input','');
      input.type='checkbox';input.id=id;input.checked=preferences[key];
      input.onchange=()=>{
        if(key==='parentVoices')stopVoice();
        preferences[key]=input.checked;
        savePreferences();
      };
    }
    if(native)option('normalizeVolume','normalize-volume','Normalize volume',
      'Turn down louder saved videos so they sound more alike. Max volume still applies.');
    option('parentVoices','parent-voices','Experimental Daddy and Mommy voices',
      'Try voices based on Jason and Mei. Turn off for the original voices.');
    FamilyVoices.controls(append(box,'div','',null,'family-files'),stopVoice);
  }
  function proofSettings(root){
    const box=append(root,'section','',null,'proof-settings');
    append(box,'h3','How to open Grown-ups');
    function options(key,description,choices){
      const row=append(box,'div','',null,'proof-options');
      row.setAttribute('role','group');row.setAttribute('aria-label',description);
      for(const [method,label] of choices){
        const b=append(row,'button',label,()=>{
          preferences[key]=method;savePreferences();
          for(const option of row.children)option.setAttribute('aria-pressed',String(option===b));
          countLine.hidden=preferences.format!=='choice';
          letterLine.hidden=preferences.proof!=='letters';
        });
        b.setAttribute('aria-pressed',String(preferences[key]===method));
      }
    }
    options('proof','Question',[['letters','I know letters'],['numbers','I know numbers']]);
    const letterLine=append(box,'label','',null,'setting-line letter-option');
    const label=append(letterLine,'span','Include letters that look like Latin letters');
    append(label,'small','For example, С = S and У = U');
    const lookalikes=append(letterLine,'input','');
    lookalikes.type='checkbox';lookalikes.id='lookalikes';
    lookalikes.checked=preferences.lookalikes;
    lookalikes.onchange=()=>{preferences.lookalikes=lookalikes.checked;savePreferences();};
    letterLine.hidden=preferences.proof!=='letters';
    options('format','Answer',[['choice','Multiple choice'],['free','Free response']]);
    const countLine=append(box,'div','',null,'setting-line');
    append(countLine,'label','Number of choices').htmlFor='choice-count';
    const count=append(countLine,'select','');
    count.id='choice-count';
    for(let i=2;i<=10;i++)count.add(new Option(String(i),String(i)));
    count.value=preferences.count;
    count.onchange=()=>{preferences.count=Number(count.value);savePreferences();};
    countLine.hidden=preferences.format!=='choice';
  }
  function updateSettings(root){
    if(!native&&!inPhone)return;
    const embedded=state.embedded||inPhone, ios=state.platform==='ios';
    const box=append(root,'section','',null,'app-update');
    const label=embedded?'Update Ancestral':ios?'Download LuTube for iOS':'Update LuTube';
    const explanation=embedded?'LuTube updates with Ancestral.':ios
      ? 'This download needs personal signing before installation.'
      : 'If an update downloads, open it and tap Update in Android.';
    const button=append(box,'button',label,()=>{
      if(!embedded&&offline()){hint.textContent='Connect to the internet and try again.';return;}
      hint.textContent=explanation;
      if(native)send('update');
      else parent.postMessage('lu-update',location.origin);
    },'action');
    button.insertAdjacentHTML('afterbegin',icon('failed'));
    if(state.appVersion)append(box,'span','v'+state.appVersion);
    const hint=append(box,'small',explanation);
    hint.setAttribute('role','status');
  }
  function pickFolder(){
    const root=dialog('Grown-ups');
    updateSettings(root);
    volumeSettings(root);
    proofSettings(root);
    if(!native)return;
    const clean=append(root,'button','',()=>{
      if(!(state.legacyNames>0))return;
      hide();
      notify('Cleaning up video filenames…');
      send('cleanNames');
    },'action');
    clean.id='clean-names';
    updateCleanup();
    if(state.searchAvailable)append(root,'button','Search YouTube',searchSheet,'action');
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
    append(root,'p','Only approved videos can play. Adding a single video does not admit its channel. Online playback uses YouTube. Check Offline before going offline.');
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
  // A glyph and its Latin transcription. Keep the answer with the question
  // so typing and tapping always use exactly the same key.
  // Case matters here. For instance, lowercase п can look like a Latin n.
  const letters=[['ш','SH'],['ж','ZH'],['Д','D'],['ф','F'],['Э','E'],
    ['Ч','CH'],['Ц','TS'],['Ю','YU'],['Я','YA'],['П','P'],
    ['б','B'],['г','G'],['д','D'],['з','Z'],['и','I'],['л','L'],['э','E']];
  const allLetters=[...letters,['в','V'],['н','N'],['п','P'],['р','R'],['с','S'],['у','U']];
  const sums=[];
  for(let a=11;a<=18;a++)for(let b=2;b<=8;b++)sums.push([a+' + '+b,String(a+b)]);
  const lastAnswer={};
  const randomIndex=size=>Math.floor(Math.random()*size);
  function shuffle(list){
    for(let i=list.length-1;i>0;i--){
      const j=randomIndex(i+1);
      [list[i],list[j]]=[list[j],list[i]];
    }
    return list;
  }
  // Some keyboards resize only the visible part of the WebView. Keep the
  // question and its submit button together inside that space, even if panned.
  function fitProof(){
    const row=$('#sheet[open] .proof-entry');
    if(!row)return;
    const viewport=window.visualViewport, height=viewport?.height||innerHeight;
    const sheet=$('#sheet');
    sheet.style.setProperty('--proof-top',(viewport?.offsetTop||0)+'px');
    sheet.style.setProperty('--proof-height',height+'px');
    row.classList.toggle('compact',height<304);
  }
  (window.visualViewport||window).addEventListener('resize',fitProof);
  window.visualViewport?.addEventListener('scroll',fitProof);
  function settings(){
    const root=dialog('Grown-ups');
    const {proof,format,count}=preferences, alphabet=proof==='letters';
    const bank=alphabet?(preferences.lookalikes?allLetters:letters):sums;
    const pool=bank.filter(([,key])=>key!==lastAnswer[proof]);
    const [question,answer]=pool[randomIndex(pool.length)];
    lastAnswer[proof]=answer;
    append(root,'p',alphabet?'How do you write this Cyrillic letter in English?':'What is '+question+'?');
    const feedback=append(root,'div','',null,'proof-feedback');
    feedback.setAttribute('role','status');
    function verify(value){
      if(value.trim().toUpperCase()===answer){pickFolder();return true;}
      feedback.textContent='Try again.';
      return false;
    }
    if(format==='choice'){
      if(alphabet)append(root,'div',question,null,'adult-letter');
      const wrong=[...new Set(bank.map(([,key])=>key))].filter(key=>key!==answer);
      const choices=shuffle([answer,...shuffle(wrong).slice(0,count-1)]);
      const row=append(root,'div','',null,'answer-choices');
      for(const key of choices)append(row,'button',key,()=>verify(key));
    }else{
      const row=append(root,'div','',null,'proof-entry');
      if(alphabet)append(row,'div',question,null,'adult-letter');
      const input=append(row,'input','',null,'adult-answer');
      input.type='text';input.inputMode=alphabet?'text':'numeric';
      input.placeholder=alphabet?'Latin letters':'Sum';
      input.autocomplete='off';input.spellcheck=false;input.enterKeyHint='done';
      input.setAttribute('aria-label',alphabet?'Latin letters':'Sum');
      input.autocapitalize=alphabet?'characters':'off';
      const submit=()=>{if(!verify(input.value)){input.select();input.focus();}};
      input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit();}};
      append(row,'button','OK',submit,'action');
      fitProof();
      input.focus();
    }
    root.append(feedback);
  }
  let searchMode='videos', searchQuery='', channelID='', searchRoot=null;
  function searchSheet(){
    const root=dialog('Search YouTube');
    searchRoot=root;
    const field=append(root,'input','',null,'search-input');
    field.type='search';field.maxLength=160;field.placeholder='Search for videos or channels';field.value=searchQuery;
    field.setAttribute('aria-label','Search YouTube');
    const run=()=>{const q=field.value.trim();if(!q)return;searchQuery=q;searchMode='videos';channelID='';
      result.replaceChildren();append(result,'p','Searching…');send('search','',q);};
    append(root,'button','Search',run,'action');
    field.onkeydown=e=>{if(e.key==='Enter')run();};
    const result=append(root,'div','',null,'search-results');result.id='search-results';
    append(root,'button','Back',pickFolder);
    field.focus();
  }
  window.luSearchResults=(rows,isChannel,error)=>{
    const result=$('#search-results');if(!$('#sheet').open||!result||!searchRoot?.isConnected)return;
    result.replaceChildren();
    if(error){append(result,'p',error);return;}
    if(!rows.length){append(result,'p','No results. Try a different search.');return;}
    if(isChannel){
      append(result,'p','Review these recent videos before adding the channel to Luna’s shelf. Only the videos shown here will be added.');
      append(result,'button','Add channel',()=>{send('approveChannel','',channelID);hide();select('all');},'action');
      append(result,'button','Add & save these '+rows.length,()=>{send('approveChannelSave','',channelID);hide();select('queue');});
      append(result,'button','New search',searchSheet);
    }else{
      const tabs=append(result,'div','',null,'search-tabs');
      const content=append(result,'div','',null,'search-rows');
      const draw=mode=>{
        searchMode=mode;content.replaceChildren();
        for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
        if(mode==='channels'){
          const seen=new Set();
          for(const v of rows){
            if(!v.channelId||seen.has(v.channelId))continue;seen.add(v.channelId);
            const row=append(content,'div','',null,'search-row');
            const image=append(row,'span','',null,'result-thumb');poster(image,v);
            const details=append(row,'div','');append(details,'strong',v.channel);
            append(details,'button','Review channel',()=>{channelID=v.channelId;result.replaceChildren();append(result,'p','Loading channel…');send('channel','',channelID);},'action');
          }
          if(!seen.size)append(content,'p','No channels identified. Try the channel’s name.');
        }else for(const v of rows)searchVideo(content,v,false);
      };
      for(const [mode,title] of [['videos','Videos'],['channels','Channels']]){
        const button=append(tabs,'button',title,()=>draw(mode));button.dataset.mode=mode;
      }
      draw(searchMode);return;
    }
    for(const v of rows)searchVideo(result,v,true);
  };
  function searchVideo(root,v,preview){
    const row=append(root,'div','',null,'search-row');
    poster(append(row,'span','',null,'result-thumb'),v);
    const details=append(row,'div','');
    append(details,'strong',v.title);append(details,'small',v.channel);
    if(!preview){
      if(ids.has(v.id))append(details,'p','Already on shelf');
      else{
        append(details,'button','Add',()=>{send('approve',v.id);hide();select('all');},'action');
        append(details,'button','Add & save',()=>{send('approve',v.id,'save');hide();select('queue');});
      }
    }
  }
  function poster(el,video){
    let tile=posterIndex.get(video.id);
    if(tile===undefined){
      if(/^[A-Za-z0-9_-]{11}$/.test(video.id))el.style.backgroundImage='url(thumb-'+video.id+'.jpg)';
      el.style.backgroundSize='cover';el.style.backgroundPosition='center';return;
    }
    const sheets=[7,7,7,5,5]; // Rows per sheet, four thumbnails per row.
    let page=0;
    while(tile>=4*sheets[page])tile-=4*sheets[page++];
    const rows=sheets[page];
    el.style.backgroundImage='url(posters-'+page+'.webp)';
    el.style.backgroundSize='400% '+rows*100+'%';
    el.style.backgroundPosition=(tile%4)*100/3+'% '+Math.floor(tile/4)*100/(rows-1)+'%';
  }
  function choose(){
    const root=dialog('Pick a channel'),grid=append(root,'div','',null,'choices');
    groups().forEach((g,i)=>{
      const b=append(grid,'button','',()=>{group=i?g:'';hide();render();window.scrollTo(0,0);});
      b.setAttribute('aria-pressed',String((group||groups()[0])===g));
      if(i)poster(append(b,'span','',null,'mini'),videos.find(v=>byGroup(v,g)));
      append(b,'span',i===0?g:pretty(g));
    });
  }
  function watch(v){
    stopVoice();
    if(ready(v)){send('play',v.id);return;}
    if(offline()){notify('This one needs internet. Tap Offline for saved videos.');return;}
    if(native){send('stream',v.id);return;}
    const frame=document.createElement('iframe');
    frame.id='webplayer';frame.title=v.title;frame.allow='autoplay; encrypted-media';
    frame.src='player.html?maxVolume='+state.maxVolume+'#'+v.id;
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
    const key=[s,percent,item.error,item.eta,item.phase].join('|');
    if(node.dataset.key===key)return;
    node.dataset.key=key;node.dataset.status=s;
    const btn=node.querySelector('.save'),error=node.querySelector('p');
    btn.hidden=!native;
    btn.disabled=!canSave(v);
    const caption={queued:'Queued',ready:'Saved',downloading:'Saving '+percent+'%',failed:'Retry',save:'Download'}[s];
    btn.setAttribute('aria-label',caption+' '+v.title);
    btn.innerHTML=s==='downloading'?(percent?Math.floor(percent)+'%':'…'):icon(s);
    node.querySelector('.badge').hidden=!ready(v);
    node.querySelector('.meter').hidden=!['queued','downloading'].includes(s);
    const eta=Number(item.eta);
    const duration=eta<60?Math.floor(eta)+'s':Math.floor(eta/60)+'m '+Math.floor(eta%60)+'s';
    const text=s==='queued'?'0% · Waiting in queue':s==='downloading'?
      percent+'% · '+(item.eta!=null&&eta>=0?duration+' left'+(item.phase&&item.phase!=='Downloading'?' ('+item.phase+')':''):(item.phase||'Starting')+' · Estimating…'):'';

    node.querySelector('.meter div').style.width=percent+'%';
    error.hidden=s!=='failed'&&!text;error.textContent=text||item.error||'Couldn’t save this one. Tap the arrow to try again.';
  }
  function render(){
    const downloads=videos.filter(ready),active=videos.filter(jobs);
    const order=state.queue||[];
    const queued=[...active].sort((a,b)=>(order.indexOf(a.id)<0?Infinity:order.indexOf(a.id))-(order.indexOf(b.id)<0?Infinity:order.indexOf(b.id)));
    const query=tab==='queue'?'':fold(findVideo.value);
    const terms=query.split(' ');
    const source=tab==='queue'?queued:tab==='ready'||(native&&query)?downloads:videos;
    $('#library-search').hidden=tab==='queue';
    $('#clear-search').hidden=!findVideo.value;
    $('#shelf').classList.toggle('queue-list',tab==='queue');
    const list=source.filter(v=>{
      if(!byGroup(v,group))return false;
      if(!query)return true;
      const text=fold([v.title,v.channel,v.group].join(' '));
      return terms.every(word=>text.includes(word));
    });
    const view=tab+':'+group+':'+list.map(v=>v.id).join(',');
    const changed=currentView!==view;
    currentView=view;
    $('#back').hidden=!state.embedded&&!inPhone;
    $('#saved').textContent=downloads.length;$('#pending').textContent=active.length;
    for(const b of document.querySelectorAll('[data-tab]')){
      b.setAttribute('aria-pressed',String(b.dataset.tab===tab));
      b.hidden=!native&&b.dataset.tab!=='all';
    }
    $('#hello').hidden=tab==='queue';
    $('#channels span').textContent=pretty(group||groups()[0]);
    $('#channels').hidden=tab==='queue';
    const count=list.length+(list.length===1?' video':' videos');
    if($('#total').textContent!==count)$('#total').textContent=count;
    $('#pack').hidden=!native||!list.some(canSave)||tab==='ready';
    $('#pack span').textContent=tab==='queue'?'Retry failed':'Save '+Math.min(10,list.filter(canSave).length);
    $('#pack').onclick=()=>queue(list.filter(canSave).slice(0,tab==='queue'?list.length:10));
    $('#hint').textContent=tab==='queue'?'Finished videos appear in Offline. Time estimates update as downloads run.':offline()?'No internet. Saved videos still play.':!native?'To save videos offline, use the Android or iOS app.':'';
    $('#hint').hidden=!$('#hint').textContent;
    const empty=$('#empty');empty.hidden=!!list.length;
    empty.querySelector('h2').textContent=query?(native?'No saved videos found':'No videos found'):group?'No saved videos here':tab==='queue'?'Nothing waiting':'Let’s pack a few videos';
    empty.querySelector('p').textContent=query?(group?'Try another channel or a shorter word.':'Try a different title or channel.'):tab==='queue'?'Finished downloads show up in Offline.':'Tap the down arrow on a video to watch it without internet.';
    empty.querySelector('button').textContent=query?'Clear search and show videos':'See all videos';
    const shelf=$('#shelf');
    if(changed)shelf.replaceChildren(...list.map(card));
    list.forEach((v,i)=>refresh(shelf.children[i],v));
  }
  function select(next){
    if(next==='queue')findVideo.value='';
    tab=next;group='';render();window.scrollTo(0,0);
    if(native)send('state');
  }
  window.luState=data=>{
    if(Number.isInteger(data.maxVolume)){
      if(volumeReady&&data.maxVolume<state.maxVolume)stopVoice();
      volumeReady=true;
    }
    Object.assign(state,data);
    updateCleanup();
    if(!loadedPreferences&&Object.hasOwn(data,'uiPreferences')){
      loadedPreferences=true;
      const previous=preferences.parentVoices;
      if(data.uiPreferences)readPreferences(data.uiPreferences);
      if(voiceId&&previous!==preferences.parentVoices)stopVoice();
      renderFaces();
    }
    if(Array.isArray(data.additions)){
      const current=new Set(data.additions.map(v=>v.id));
      for(let i=videos.length-1;i>=bundled;i--)if(!current.has(videos[i].id)){
        ids.delete(videos[i].id);videos.splice(i,1);
      }
      for(const v of data.additions)if(!ids.has(v.id)&&/^[A-Za-z0-9_-]{11}$/.test(v.id)){
        ids.add(v.id);videos.push(v);
      }
      if(group&&!groups().includes(group))group='';
    }
    if(loading&&offline()&&videos.some(ready))tab='ready';
    if(!offline()||videos.some(ready))loading=false;
    render();
  };
  window.luOpenQueue=()=>select('queue');
  window.luEnd=()=>playTogether(nextFriend);
  window.luError=msg=>notify(msg||'Couldn’t play this one.');
  window.luBack=()=>{
    if($('#sheet').open){hide();return true;}
    if(findVideo.value){clearSearch();return true;}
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
  $('#sheet').oncancel=stopVoice;
  $('#sheet').onclick=e=>{if(e.target===$('#sheet'))hide();};
  $('#clear-search').innerHTML=icon('close');
  $('#clear-search').onclick=clearSearch;
  findVideo.oninput=render;
  findVideo.onkeydown=e=>{
    if(e.isComposing)return;
    if(e.key==='Enter')findVideo.blur();
    if(e.key==='Escape'){e.preventDefault();clearSearch();findVideo.blur();}
  };
  $('#empty button').onclick=()=>{
    if(findVideo.value){clearSearch();return;}
    select('all');
  };
  $('#settings').onclick=settings;
  $('#channels').onclick=choose;
  function renderFaces(){
    const root=$('#friends');root.replaceChildren();
    for(const i of preferences.order){
      let timer, dragging=false, suppress=false, target=i;
      const b=append(root,'button','',()=>{if(!suppress)playTogether(i);suppress=false;},'friend');
      b.dataset.friend=i;
      b.insertAdjacentHTML('afterbegin',face(i));append(b,'span',labels[i]);
      b.onpointerdown=e=>{
        if(e.button!==0)return;
        target=i;dragging=false;suppress=false;
        b.setPointerCapture(e.pointerId);
        timer=setTimeout(()=>{dragging=true;suppress=true;b.classList.add('dragging');},450);
      };
      b.onpointermove=e=>{
        if(!dragging)return;
        const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-friend]');
        if(!over)return;
        target=Number(over.dataset.friend);
        for(const el of root.children)el.classList.toggle('drag-target',el===over&&el!==b);
      };
      const finish=(cancel)=>{
        clearTimeout(timer);
        if(!dragging)return;
        dragging=false;b.classList.remove('dragging');
        for(const el of root.children)el.classList.remove('drag-target');
        if(!cancel&&target!==i){
          const order=preferences.order, dest=order.indexOf(target);
          order.splice(order.indexOf(i),1);order.splice(dest,0,i);savePreferences();
          setTimeout(renderFaces,0);
        }
      };
      b.onpointerup=()=>finish(false);
      b.onpointercancel=()=>finish(true);
      b.oncontextmenu=e=>e.preventDefault();
    }
  }
  renderFaces();
  window.addEventListener('online',render);
  window.addEventListener('offline',()=>{if(videos.some(ready))select('ready');else render();});
  window.addEventListener('pagehide',stopVoice);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)stopVoice();
    else if(native)send('state');
  });
  render();
  if(native){send('state');setTimeout(()=>{if(!voiceId)speak('Hi Luna!');},450);}
})();
