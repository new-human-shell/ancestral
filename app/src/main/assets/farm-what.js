/* What? · the private Internet inbox. Only a recipient's visible page can
   mark a message read. No local timeout is evidence of delivery. */
'use strict';
window.FarmWhat=(()=>{
  const key=()=>FarmTogether.familyCacheId(),notify=window.AncestralMail;
  const api=(op,p)=>FarmTogether.what('what-'+op,p);
  const nonce=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
  const time=at=>new Date(at).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});
  const stamp=at=>new Date(at).toDateString()===new Date().toDateString()?time(at):new Date(at).toLocaleDateString();
  const name=(data,id)=>id===data.self?'You':data.people.find(p=>p.id===id)?.name||'Former member';
  const status=n=>!n?'':'<span class="wt-check c'+n+'" role="img" aria-label="'+['','Sent','Delivered','Read'][n]+'">✓'+(n>1?'<i>✓</i>':'')+'</span>';
  const portrait=(title,image,pixel=false)=>'<button type="button" class="wt-face'+(pixel?' wt-character':'')+
    '" data-name="'+esc(title)+'" aria-label="View picture of '+esc(title)+'">'+image+'</button>';
  const face=(title,photo)=>/^data:image\/(png|jpeg|webp);base64,/i.test(photo||'')
    ?portrait(title,'<img alt="" src="'+esc(photo)+'">')
    :'<span class="wt-face">'+esc([...title][0]?.toUpperCase()||'?')+'</span>';
  const {words}=FarmGrug;
  function character(data,id){
    const me=id===data.self,role=me?FarmLife.role:data.people.find(p=>p.id===id)?.role;
    const image=me&&FarmLife.profile?avatar(FarmLife.profile,'wt-player'):
      role&&FarmLife.names[role]?FarmPage.portrait(role):'';
    return image?portrait(name(data,id),image,true):face(name(data,id));
  }
  // Cache only within the open inbox. Polling returns a revision instead
  // of an image for each group, even when there are 100 conversations.
  function pictures(){
    const images=new Map();
    return async (room,version,el,title,alive)=>{
      if(!version||!el)return;
      if(!images.has(version))images.set(version,api('picture',{room}));
      try{
        const result=await images.get(version);
        if(alive()&&el.isConnected&&result.version===version)el.outerHTML=face(title,result.content);
      }catch{images.delete(version);} // Leave the initial. A later poll retries.
    };
  }
  // One ordered, private outbox per authenticated view. Reuse the original
  // server nonce after a lost reply, even across a reload or a network change.
  const queues=new Map();
  function outbox(view=key()){
    if(queues.has(view))return queues.get(view);
    const slot=['what',view],box={jobs:[],view,busy:null,slot};
    queues.set(view,box);
    box.ready=(async()=>{
      try{box.jobs=await window.FarmInbox?.privateStore(slot)||[];}catch{}
      return box;
    })();
    return box;
  }
  function saveQueue(box){
    if(!window.FarmInbox?.privateStore)return;
    FarmInbox.privateStore(box.slot,box.jobs.length?box.jobs.map(job=>({...job,fields:{...job.fields}})):null).catch(()=>{
      if(key()===box.view)toast('Keep Ancestral open. Your phone could not save the queue.');
    });
  }
  const here=box=>key()===box.view&&!!box.view&&!FarmLife.visiting&&!window.FarmNameless?.active;
  function paintQueue(box){
    const panel=document.querySelector('#wt .wt-outbox');
    if(!panel||!here(box)||!panel.current?.())return;
    panel.replaceChildren();
    for(const job of box.jobs){
      const line=document.createElement('div'),label=document.createElement('span');
      const busy=box.busy===job;
      label.textContent=(busy?'Sending':job.error?'Stopped':'Queued')+' · '+job.title+' · '+job.fields.body.slice(0,60);
      if(job.error)label.textContent+=' · '+job.error;
      line.append(label);
      for(const [title,action] of [
        ['Retry',()=>{job.error='';job.next=0;flushQueue(box);}],
        ['Cancel',()=>{box.jobs=box.jobs.filter(x=>x!==job);saveQueue(box);paintQueue(box);}]
      ]){
        if(title==='Retry'&&box.jobs[0]!==job)continue;
        const b=document.createElement('button');b.type='button';b.textContent=title;b.disabled=busy;
        b.onclick=()=>{if(here(box)&&panel.current()&&box.busy!==job)action();};line.append(b);
      }
      panel.append(line);
    }
  }
  function watchQueue(panel,alive,resume){
    panel.current=alive;
    const draw=()=>{if(alive())outbox().ready.then(paintQueue);};
    draw();resume(draw);
  }
  async function transmit(job,valid){
    const {fields,album}=job;
    for(let photo=1;photo<(album?.length||0);photo++){
      if(!valid())throw Error('Reopen this chat.');
      const result=await api('send',{...fields,body:undefined,media:album[photo],photo});
      if(result.photo!==photo)throw Error('Could not prepare this album.');
    }
    if(!valid())throw Error('Reopen this chat.');
    return api('send',fields);
  }
  const transient=e=>!e.code||e.code===408||e.code===429||e.code>=500;
  async function flushQueue(box){
    await box.ready;
    if(!here(box)||box.busy||document.hidden)return;
    const job=box.jobs[0];
    if(!job||job.error||job.next>Date.now())return;
    box.busy=job;paintQueue(box);
    try{
      const result=await transmit(job,()=>here(box));
      box.jobs.shift();
      // Resolve a queued new group exactly once before later messages in
      // that same composer are sent. Each subsequent send keeps its nonce.
      if(job.fields.participants)for(const later of box.jobs)if(later.chat===job.chat){
        delete later.fields.participants;delete later.fields.title;later.fields.room=result.room;
      }
      if(here(box)){
        document.querySelector('#wt .wt-outbox')?.sent?.(job,result);
        if(job.picture)api('picture',{room:result.room,picture:job.picture}).catch(()=>{});
        next=0;
      }
    }catch(error){
      if(transient(error))job.next=Date.now()+15000;
      else job.error=error.message;
    }finally{
      box.busy=null;
      saveQueue(box);paintQueue(box);
    }
    if(box.jobs[0]!==job)flushQueue(box);
  }
  window.addEventListener('online',async()=>{
    if(!key())return;
    const box=await outbox().ready;
    if(box.jobs.length)box.jobs[0].next=0;
    flushQueue(box);
  });
  function page(title,html){
    const owner=key(),root=FarmPage.show(title,'<div id="wt">'+html+'<div class="wt-warn" role="status"></div></div>',[],'what');
    const $=s=>root.querySelector(s),alive=()=>root.isConnected&&modal.open&&key()===owner;
    const warn=m=>{if(alive())$('.wt-warn').textContent=m?.message||m||'';};
    const resume=f=>root.closest('form')?.addEventListener('farm-resume',f);
    // Group pictures arrive after the row is drawn and may change on a poll.
    root.addEventListener('click',e=>{
      const b=e.target.closest('button.wt-face');
      if(!b||!alive()||$('#wt-send')?.disabled)return;
      const img=b.querySelector('img');
      if(img)showPicture(b.dataset.name,img.src,b.classList.contains('wt-character'));
    });
    function poll(f,delay){
      let timer,busy=false;
      async function update(){
        clearTimeout(timer);
        if(!alive()||busy)return;
        busy=true;
        try{if(!document.hidden)await f();}catch(e){warn(e);}
        finally{busy=false;if(alive())timer=setTimeout(update,delay);}
      }
      resume(update);update();
    }
    return {$,warn,alive,poll,resume,root};
  }
  function showPicture(title,src,pixel=false){
    FarmNavigation.push();
    const view=page(title,'<button type="button" class="wt-preview" aria-label="Close picture"><img class="wt-full" alt=""></button>');
    const img=view.$('.wt-full');
    img.alt=title;img.src=src;
    if(pixel)img.style.imageRendering='pixelated';
    view.$('.wt-preview').onclick=()=>FarmNavigation.pop();
  }
  const button=(id,label)=>'<button type="button" class="wt-action" id="wt-'+id+'">'+label+'</button>';
  function row(box,avatar,title,line,click,tail=''){
    const item=document.createElement('div');
    item.className='wt-row';
    item.innerHTML=avatar+'<button type="button" class="wt-open"><span><strong>'+esc(title)+'</strong><small>'+line+'</small></span>'+tail+'</button>';
    item.querySelector('.wt-open').onclick=click;box.append(item);
  }
  // Tie background delivery to an already authenticated foreground sync.
  // Never infer that somebody has seen a message from a notification.
  let owner='',unread=0,next=0,pending=false;
  function badge(button){
    if(!button)return;
    button.querySelector('.message-badge')?.remove();
    const count=owner===key()?unread:0;
    button.setAttribute('aria-label',count?'What?, '+count+' unread':'What?');
    if(!count)return;
    const mark=document.createElement('span');
    mark.className='message-badge';mark.textContent=String(count);
    button.append(mark);
  }
  const webAlerts=()=>window.FarmWhatPush?.supported()?window.FarmWhatPush:null;
  const canNotify=()=>!!(notify?.whatConfigure||webAlerts());
  // Unread survives delivery on another device. During rollout combine the
  // delivery page with the last incoming message in each conversation.
  function incoming(list){
    const ids=list.unreadIds??[...(list.pending||[]).filter(m=>m.sender!==list.self).map(m=>m.id),
      ...(list.threads||[]).filter(t=>t.unread>0&&t.sender!==list.self).map(t=>t.latest)];
    if(!Array.isArray(ids)||ids.length>512||ids.some(n=>!Number.isSafeInteger(n)||n<1))return null;
    return [...new Set(ids)].sort((a,b)=>a-b);
  }
  function refreshPhone(packet,self){
    if(!notify?.whatRefresh)return;
    const ids=incoming(packet);
    if(ids)notify.whatRefresh(key(),self,ids.at(-1)||0,ids.length>0,
      !!(modal.open&&document.querySelector('#wt .wt-list'))&&!document.hidden,JSON.stringify(ids));
  }
  async function delivered(list){
    const id=key();
    owner=id;unread=list.threads.reduce((n,t)=>n+(t.mutedUntil>Date.now()?0:t.unread),0);
    flushQueue(outbox());
    badge(document.querySelector('.pocket-main [data-app=what]'));
    // The message has arrived even if returning its receipt needs a retry.
    refreshPhone(list,list.self);
    if(list.pending.length)await api('ack',{ids:list.pending.map(m=>m.id)});
  }
  async function sync(){
    const id=key();
    if(!id||document.hidden||FarmLife.visiting||pending||document.querySelector('#wt-settings,#wt .wt-log:not([data-new])')||
        (owner===id&&Date.now()<next))return;
    pending=true;owner=id;next=Date.now()+(notify?.whatEnabled?.(id)?5000:15000);
    try{
      const list=await api('list');
      if(id===key()&&!document.hidden)await delivered(list);
    }catch{/* The inbox reports errors when opened. */}
    finally{pending=false;}
  }
  const apple=()=>window.AncestralNative?.platform==='ios';
  function refreshAlerts(){
    const a=document.querySelector('#wt-alert'),quick=document.querySelector('#wt-notify');
    if(!a&&!quick)return;
    const enabled=notify?.whatEnabled?notify.whatEnabled(key()):!!webAlerts()?.enabled(key());
    if(quick)quick.hidden=enabled;
    if(a)a.checked=enabled;
    const fast=document.querySelector('#wt-fast');
    if(fast){
      fast.disabled=!enabled;
      fast.checked=enabled&&notify.whatFastEnabled(key());
    }
  }
  async function configureAlerts(on,data){
    const view=key();
    if(!data||!view)return;
    if(notify?.whatConfigure){
      notify.whatConfigure(on?view:'',on?data.self:'',on?incoming(data)?.at(-1)||0:0);
      return;
    }
    const button=document.querySelector('#wt-alert,#wt-notify');
    if(button)button.disabled=true;
    try{await webAlerts()?.configure(on,view);}
    catch(e){if(key()===view)toast(e?.message||'Could not change phone alerts.');}
    finally{asking=false;if(button)button.disabled=false;refreshAlerts();}
  }
  window.addEventListener('ancestral-what-alerts',()=>{
    refreshAlerts();
    if(notify?.whatEnabled&&document.querySelector('#wt-alert,#wt-notify')&&!notify.whatEnabled(key())&&asking){
      toast(apple()?words('Allow alerts and background checks in Settings.','Allow notifications and Background App Refresh for Ancestral in Settings.'):
        words('Allow What? alerts in Settings.','Check the notification permission for Ancestral and What? in Settings.'));
    }
    asking=false;
  });
  let asking=false;
  function open(person,alertNumber=0){
    if(!key()||FarmLife.visiting||window.FarmNameless?.active)return FarmPage.show('What?',FarmPage.text('Sign in to your Ancestral account to start chatting.'),[['Sign in',()=>FarmFamilyKeys.open()]]);
    const {$,warn,alive,poll,resume}=page('What?','<header><strong>Chats</strong>'+button('settings','Settings')+button('new','＋ New chat')+'</header><input type="search" placeholder="Search chats" aria-label="Search chats">'+
      (canNotify()?'<button type="button" id="wt-notify" hidden>Notify my phone'+(notify?.whatFast?' · Fast checks':'')+'</button>':'')+
      '<div class="wt-outbox"></div><div class="wt-list">Connecting…</div>');
    let data,selected=person;
    watchQueue($('.wt-outbox'),alive,resume);
    const picture=pictures();
    const box=$('.wt-list'),search=$('input');
    function paint(){
      if(!data)return;
      if(search.value.trim())return;
      box.replaceChildren();
      for(const t of data.threads){
        const peer=t.ids.find(id=>id!==data.self);
        const title=t.title||name(data,peer);
        const muted=t.mutedUntil>Date.now()?'Muted · ':'';
        row(box,t.title?face(title):character(data,peer),title,muted+status(t.status)+esc((t.title?name(data,t.sender)+' · ':'')+t.preview),()=>chat(data,{room:t.id},title),
          '<small>'+stamp(t.at)+(t.unread?'<b>'+t.unread+'</b>':'')+'</small>');
        if(t.title&&t.picture)picture(t.id,t.picture,box.lastElementChild.firstElementChild,title,alive);
      }
      if(!box.children.length)box.innerHTML='<p>Send your first message</p>';
    }
    let searchVersion=0,searchTimer;
    const hitTitle=m=>m.title||name(data,m.ids.find(id=>id!==data.self));
    function jump(m){
      if(!alive()||!m.ids.includes(data.self))return;
      if(!data.threads.some(t=>t.id===m.room))data.threads.push({...m,id:m.room,preview:m.body});
      FarmNavigation.push();
      chat(data,{room:m.room},hitTitle(m),m.id);
    }
    async function find(version,before){
      const q=search.value.trim();
      if(!alive()||!data||version!==searchVersion||!q)return;
      const current=()=>alive()&&version===searchVersion;
      try{
        const hit=await api('list',{search:q,before});
        if(!current())return;
        if(hit.self!==data.self||!Array.isArray(hit.matches))throw Error('Search unavailable. Try again.');
        if(!before)box.replaceChildren();
        for(const m of hit.matches){
          const title=hitTitle(m),at=m.body.toLowerCase().indexOf(q.toLowerCase());
          const start=Math.max(0,at-24);
          const line=(start?'…':'')+m.body.slice(start,start+100);
          row(box,m.title?face(title):character(data,m.ids.find(id=>id!==data.self)),title,
            esc(name(data,m.sender)+' · '+line),()=>jump(m),'<small>'+stamp(m.at)+'</small>');
        }
        if(hit.more&&hit.matches.length){
          const b=document.createElement('button');
          b.type='button';b.textContent='More results';
          b.onclick=()=>{b.remove();find(version,hit.matches.at(-1).id);};
          box.append(b);
        }
        if(!box.children.length)box.textContent='No matches in chats or messages.';
      }catch(e){if(current())box.textContent=e.message||'Could not search messages.';}
    }
    search.maxLength=128;
    search.oninput=()=>{
      clearTimeout(searchTimer);const version=++searchVersion;
      if(!search.value.trim())return paint();
      box.textContent='Searching all messages…';
      searchTimer=setTimeout(()=>find(version),260);
    };
    $('#wt-new').onclick=()=>data&&picker(data);
    $('#wt-settings').onclick=()=>data&&settings(data);
    const bell=$('#wt-notify');
    if(bell)bell.onclick=e=>{
      if(!alive()||!e.isTrusted||!data||asking)return;
      asking=true;configureAlerts(true,data);
    };
    poll(async()=>{
      const list=await api('list');
      if(!alive())return;
      const first=!data;
      if(first){refreshAlerts();warn('');}
      data=list;paint();
      if(first&&search.value.trim())search.oninput();
      if(alertNumber){
        const locate=alertNumber;alertNumber=0;
        try{
          const hit=await api('list',{locate});
          if(!alive())return;
          const m=hit.self===data.self&&hit.matches?.find(m=>m.id===locate);
          if(m)return jump(m);
          warn('This message is no longer available.');
        }catch(e){alertNumber=locate;throw e;}
      }
      await delivered(list);
      if(!alive())return;
      if(selected){const p=selected;selected=null;await match(data,p,alive,warn);}
    },2600);
  }
  function settings(data){
    const {$,warn,alive}=page('What? settings','<section class="wt-options">'+
      '<div class="wt-self">'+character(data,data.self)+'<strong>'+esc(FarmLife.profile?.name||'You')+'</strong></div>'+
      '<label><input type="checkbox" id="wt-grug"><span>Grug<small></small></span></label>'+
      '<label><input type="checkbox" id="wt-read"><span></span></label>'+
      (canNotify()?'<label><input type="checkbox" id="wt-alert"><span></span></label>' :'')+
      (notify?.whatFast?'<label><input type="checkbox" id="wt-fast"><span></span></label>':'')+'</section>');
    function labels(){
      $('.wt-options small').textContent=words('Talk simple.','Use simple wording throughout Ancestral.');
      $('#wt-read + span').textContent=words('Blue checks when I read','Read receipts for direct chats');
      const alert=$('#wt-alert + span');
      if(alert){
        alert.textContent=words('Notify me for each message','One notification per message');
        if(apple()){
          const detail=document.createElement('small');
          detail.textContent=words('When you leave, your phone decides when to check.',
            'Background App Refresh can delay alerts when Ancestral is closed.');
          alert.append(detail);
        }
      }
      const fast=$('#wt-fast + span');
      if(fast){
        fast.textContent=words('Fast checks','Check messages more often');
        const detail=document.createElement('small');
        detail.textContent=words('About every 5 seconds. Uses more battery and data.',
          'Check about every 5 seconds outside the game. Uses more battery and data. You can stop from the notification.');
        fast.append(detail);
      }
    }
    FarmGrug.bind($('#wt-grug'),labels);labels();
    const b=$('#wt-read');b.checked=data.receipts;
    b.onchange=async()=>{b.disabled=true;try{await api('settings',{receipts:b.checked});data.receipts=b.checked;}catch(e){b.checked=!b.checked;warn(e);}finally{b.disabled=false;}};
    const a=$('#wt-alert');
    refreshAlerts();
    if(a)a.onchange=e=>{
      if(!e.isTrusted||!alive())return;
      asking=a.checked;configureAlerts(a.checked,data);
    };
    const fast=$('#wt-fast');
    if(fast)fast.onchange=e=>{if(e.isTrusted&&alive())notify.whatFast(key(),fast.checked);};
  }
  async function match(data,p,alive,warn){
    try{
      let hits=data.people.filter(x=>x.role&&x.role===p.role);
      for(const contact of [p.phone,p.email]){
        if(hits.length||!contact||!alive())continue;
        const result=await api('lookup',{contact});
        hits=data.people.filter(x=>result.matches.includes(x.id));
      }
      if(!alive())return;
      if(hits.length===1)return chat(data,{peer:hits[0].id},hits[0].name);
      if(hits.length)return picker(data,hits);
      FarmPage.show('What?',FarmPage.text('No matching What? account. Invite '+p.name+' to Ancestral?'),[['Invite',()=>FarmInvites.picker(p.name,null,{address:p.phone||p.email})]]);
    }catch(e){warn(e);}
  }
  function picker(data,matches){
    const {$,warn,alive,resume}=page('New chat','<header>'+button('group','New group')+button('import','Import contacts')+button('invite','Invite')+'</header><input type="search" aria-label="Search people" placeholder="Search people"><div class="wt-list"></div>');
    $('#wt-invite').onclick=()=>FarmInvites.picker();
    $('#wt-import').onclick=()=>FarmPeople.importContacts(paint);
    $('#wt-group').onclick=()=>group(data);
    const box=$('.wt-list'),filter=$('input');
    function paint(){
      const includes=p=>[p.name,p.phone,p.email].join(' ').toLowerCase().includes(filter.value.toLowerCase());
      box.replaceChildren();
      for(const p of (matches||data.people).filter(includes))
        row(box,character(data,p.id),p.name,'What?',()=>chat(data,{peer:p.id},p.name));
      if(!matches)for(const p of FarmPeople.list().filter(includes))if(p.phone||p.email)
        row(box,p.role?portrait(p.name,FarmPage.portrait(p.role),true):face(p.name,p.photo),p.name,esc(p.phone||p.email),()=>match(data,p,alive,warn));
      if(!box.children.length)box.textContent='No matching people. Invite a friend to start chatting.';
    }
    filter.oninput=paint;resume(paint);paint();
  }
  function group(data){
    const {$,warn,root}=page('New group','<input placeholder="Group name" aria-label="Group name" maxlength="48"><div class="wt-list">'+data.people.map(p=>
      '<div class="wt-member">'+character(data,p.id)+'<label><input type="checkbox" value="'+esc(p.id)+'">'+esc(p.name)+'</label></div>').join('')+'</div>'+button('start','Continue'));
    $('#wt-start').onclick=()=>{
      const participants=[...root.querySelectorAll('input:checked')].map(b=>b.value),title=$('input').value.trim();
      if(!title||participants.length<2)return warn('Name the group and choose at least two people.');
      chat(data,{participants,title},title);
    };
  }
  async function photo(file){
    const img=await createImageBitmap(file);
    try{
      const canvas=document.createElement('canvas');
      for(let max=1050;max>=220;max=Math.floor(max*.75)){
        const ratio=Math.min(1,max/Math.max(img.width,img.height));
        canvas.width=Math.max(1,Math.round(img.width*ratio));canvas.height=Math.max(1,Math.round(img.height*ratio));
        canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
        const uri=canvas.toDataURL('image/jpeg',.77);
        if(uri.length<160000)return uri;
      }
      throw Error('Choose a smaller photo.');
    }finally{img.close();}
  }
  // Match TubeFilm.current, including the suffix added by duplicate downloads.
  // Offer a public link when this account cannot send the original file.
  const tubeFilms=[
    {title:'Chandelier',name:'Chandelier-Yahweh.mp4',bytes:193535684},
    {title:'Take Me to Church',name:'Take-Me-to-Church-Yahweh.mp4',bytes:50870485}
  ];
  function tubeFilm(file){
    const name=file.name.replace(/\s*\(\d+\)(?=\.[^.]+$)/,'').toLowerCase();
    return tubeFilms.find(film=>file.size===film.bytes&&name===film.name.toLowerCase());
  }
  // A recipient can see the first frame without fetching the whole video.
  // Some phones can send formats their own web view can't decode.
  async function videoFile(file){
    if(!file.size)throw Error('This video is empty.');
    if(file.size>8*1024*1024)throw Error('Choose a shorter video. The limit is 8 MB.');
    const type=file.type||({mp4:'video/mp4',webm:'video/webm',mov:'video/quicktime'})[file.name.split('.').pop().toLowerCase()];
    if(!/^video\/(mp4|webm|quicktime)$/.test(type))throw Error('Choose an MP4, WebM or MOV video.');
    const result=new Promise((resolve,reject)=>{
      const reader=new FileReader();
      reader.onload=()=>resolve(reader.result);
      reader.onerror=()=>reject(Error('Could not read this video.'));
      reader.readAsDataURL(file.slice(0,file.size,type));
    });
    const preview=new Promise(resolve=>{
      const v=document.createElement('video');
      v.muted=v.playsInline=true;v.preload='auto';
      const done=poster=>{
        clearTimeout(timeout);v.onerror=v.onloadeddata=v.onseeked=null;
        URL.revokeObjectURL(v.src);v.removeAttribute('src');v.load();resolve(poster);
      };
      const timeout=setTimeout(()=>done(),3500);
      v.onerror=()=>done();
      const draw=()=>{
        try{
          const c=document.createElement('canvas'),ratio=Math.min(1,360/Math.max(v.videoWidth,v.videoHeight));
          c.width=Math.max(1,Math.round(v.videoWidth*ratio));c.height=Math.max(1,Math.round(v.videoHeight*ratio));
          c.getContext('2d').drawImage(v,0,0,c.width,c.height);
          for(const quality of [.78,.55,.35]){
            const uri=c.toDataURL('image/jpeg',quality);
            if(uri.startsWith('data:image/jpeg;')&&uri.length<=45000)return done(uri);
          }
        }catch{}
        done();
      };
      v.onloadeddata=()=>{if(v.duration>.3){v.onseeked=draw;v.currentTime=.25;}else draw();};
      v.src=URL.createObjectURL(file);
    });
    const [content,poster]=await Promise.all([result,preview]);
    return {content,poster};
  }
  // One UTF-8 line per message. Escape separators, literal backslashes and
  // leading spreadsheet operators so a message never becomes a formula.
  function tsvCell(value){
    return String(value??'').replace(/\\/g,'\\\\').replace(/\t/g,'\\t').replace(/\r/g,'\\r')
      .replace(/\n/g,'\\n').replace(/^\s*[=+@"\-＝＋＠－]/,'\\$&');
  }
  async function exportChat(data,target,title,alive,warn){
    if(target.participants)return warn('No messages yet.');
    // Fetch a snapshot newest page first, without rendering or acknowledging
    // unread history. A failed page must never produce a partial transcript.
    const pages=[];
    let room=target.room,before,count=0;
    try{
      while(alive()){
        warn(count?'Reading chat · '+count:'Reading chat…');
        const packet=await api('thread',room?{room,before}:{peer:target.peer});
        if(!alive())return;
        const {messages,more}=packet;
        if(!packet.room||room&&packet.room!==room||!packet.ids.includes(data.self)||
          !messages.every((m,i)=>Number.isSafeInteger(m.id)&&m.id>0&&(!before||m.id<before)&&(!i||m.id>messages[i-1].id))||
          !messages.length&&(before||more))throw Error('Chat changed. Try again.');
        if(!messages.length)return warn('No messages yet.');
        room=packet.room;
        pages.push(messages.map(m=>[new Date(m.at).toISOString(),name(data,m.sender),m.body,m.media,m.id,m.quote,title]
          .map(tsvCell).join('\t')+'\n').join(''));
        count+=messages.length;
        if(!more)break;
        before=messages[0].id;
      }
      if(!alive())return;
      const file=new File(['time\tsender\tmessage\tattachment\tid\treply_to\tchat\n',...pages.reverse()],
        'What-'+Date.now()+'.tsv',{type:'text/tab-separated-values'});
      warn('');
      await FarmRecorder.save(file,alive);
    }catch(e){warn(e);}
  }
  async function groupPhoto(file){
    const img=await createImageBitmap(file);
    try{
      const canvas=document.createElement('canvas'),size=Math.min(img.width,img.height);
      // Crop locally. Only a tiny square is shared, never the original file.
      for(const n of [112,88,64,48]){
        canvas.width=canvas.height=n;
        const c=canvas.getContext('2d');
        c.fillStyle='#fff0bf';c.fillRect(0,0,n,n);
        c.drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,n,n);
        const src=canvas.toDataURL('image/jpeg',.74);
        if(src.length<=4300)return src;
      }
      throw Error('Choose a smaller picture.');
    }finally{img.close();}
  }
  // One choice per person. The message stays mounted while polls update
  // the counts, so neither a playing clip nor an open picker gets reset.
  const quick=['👍','❤️','😂','😮','😢','🙏'];
  const extra=('🔥 😍 🥰 🤣 😭 🥹 🥳 😎 🤔 😅 😬 🙃 😘 🤗 🤯 😱 😡 😴 🤐 🤤 😇 '+
    '😆 😊 😉 🫡 🥲 😏 😜 🤪 🥺 😩 🙄 🤨 🤓 🧐 🫠 🤭 🤫 🤷 🤦 👀 💀 '+
    '👏 🙌 🤩 💪 👌 🤝 ✌️ 👎 🤞 🫶 👋 🤘 🫂 💯 ✅ ❌ ❓ ❗ 🎉 🎊 ✨ '+
    '💔 💕 💜 💙 💚 💛 🧡 🖤 🤍 🩷 🌹 🌻 🌈 ⭐ 🌙 ☀️ 🎶 🎸 🏆 🚀 🍻 '+
    '🐱 🐶 🐷 🦄 🐵 🐣 🍕 🍔 🍰 ☕ 🎂 🎁 🌎 ⚡ 🗻 🌋 ⛰️').split(' ');
  function reactionPicker(data,log,alive,warn,room,find){
    const saves=new Map(),visible=new Set(),painted=new WeakMap();
    let held,blocked,selected,layer,version=0,latest=0;
    const viewport=new IntersectionObserver(entries=>{
      for(const e of entries){
        const id=+e.target.dataset.id;
        if(e.isIntersecting)visible.add(id);else visible.delete(id);
      }
    },{root:log});
    // A regular thread poll only returns the newest page. Include the few
    // older bubbles on screen when someone has scrolled back in history.
    function watch(){
      const ids=[...visible].filter(id=>id<latest).slice(0,28);
      return ids.length?{watch:ids}:{};
    }
    function merge(messages,packet,older,started){
      if(!older)latest=packet.messages[0]?.id||0;
      for(const m of packet.messages){
        const prev=messages.get(m.id);
        if(!prev)messages.set(m.id,{...m});
        else{
          const reactions=started<version?prev.reactions:m.reactions;
          Object.assign(prev,m,{reactions});
        }
      }
      if(started===version)for(const {id,reactions} of packet.watched||[]){
        const m=messages.get(id);
        if(m)m.reactions=reactions;
      }
    }
    function current(m){
      const items=m.reactions||[];
      if(!saves.has(m.id))return items;
      const others=items.filter(r=>r.sender!==data.self),emoji=saves.get(m.id);
      if(emoji)others.push({sender:data.self,emoji});
      return others;
    }
    const mine=m=>current(m).find(r=>r.sender===data.self)?.emoji;
    function paint(el,m){
      const items=current(m),key=items.length?JSON.stringify(items):undefined;
      if(painted.get(el)===key)return;
      painted.set(el,key);
      const old=el.querySelector('.wt-reactions');
      if(!items.length){old?.remove();return;}
      const strip=document.createElement('div'),groups=new Map();
      strip.className='wt-reactions';
      for(const {sender,emoji} of items){
        if(!groups.has(emoji))groups.set(emoji,[]);
        groups.get(emoji).push(sender);
      }
      for(const [emoji,ids] of groups){
        const b=document.createElement('button');
        b.type='button';b.className='wt-reaction';b.textContent=emoji;
        if(ids.length>1){
          const count=document.createElement('span');count.textContent=ids.length;b.append(count);
        }
        b.title=ids.map(id=>name(data,id)).join(', ');
        b.setAttribute('aria-label',emoji+' · '+b.title);
        b.setAttribute('aria-pressed',String(ids.includes(data.self)));
        b.onclick=()=>choose(el,m,emoji);
        strip.append(b);
      }
      if(old)old.replaceWith(strip);else el.querySelector('footer').before(strip);
    }
    async function choose(el,m,value){
      if(!alive())return;
      const busy=saves.has(m.id);
      saves.set(m.id,mine(m)===value?'':value);
      close();warn('');
      function update(){
        const end=log.scrollHeight-log.scrollTop-log.clientHeight<8;
        paint(el,m);
        if(end)log.scrollTop=log.scrollHeight;
      }
      update();
      if(busy)return;
      // Show the latest tap immediately, but send changes in order. A
      // failed save returns to the last state confirmed by the service.
      while(saves.has(m.id)){
        const emoji=saves.get(m.id);
        try{
          const result=await api('react',{room:room(),message:m.id,emoji});
          m.reactions=result.reactions;version++;
        }catch(e){if(saves.get(m.id)===emoji)warn(e);}
        if(!alive()||saves.get(m.id)===emoji)saves.delete(m.id);
      }
      update();
    }
    function cancel(){clearTimeout(held?.timer);held=null;}
    function close(){
      cancel();
      if(!layer)return false;
      layer.remove();layer=null;
      selected.classList.remove('wt-selected');
      if(alive())selected.focus({preventScroll:true});
      selected=null;
      return true;
    }
    function open(el){
      cancel();
      if(layer||!alive()||document.hidden)return;
      const m=find(+el.dataset.id);
      if(!m)return;
      selected=el;el.classList.add('wt-selected');
      layer=document.createElement('div');layer.className='wt-overlay';
      layer.innerHTML='<div class="wt-picker" role="group" aria-label="React to message"></div>';
      // Mobile browsers can retarget the release click to the newly
      // opened overlay. Only a fresh press or keyboard action may pick.
      let pressed=false;
      layer.onpointerdown=()=>{pressed=true;};
      layer.addEventListener('click',e=>{
        if(e.detail&&!pressed){e.preventDefault();e.stopImmediatePropagation();}
      },true);
      layer.onclick=e=>{if(e.target===layer)close();};
      log.parentNode.append(layer);
      const panel=layer.firstChild,own=mine(m);
      const choices=(box,icons)=>{
        for(const emoji of icons){
          const b=document.createElement('button');
          b.type='button';b.dataset.emoji=b.textContent=emoji;
          b.setAttribute('aria-pressed',String(own===emoji));
          b.setAttribute('aria-label',(own===emoji?'Remove ':'React with ')+emoji);
          b.onclick=()=>choose(el,m,emoji);box.append(b);
        }
      };
      choices(panel,own&&!quick.includes(own)?[own,...quick.slice(0,5)]:quick);
      const more=document.createElement('button');
      more.type='button';more.className='wt-more-emoji';more.textContent='＋';
      more.setAttribute('aria-label','More emoji');panel.append(more);
      more.onclick=()=>{
        panel.classList.add('expanded');panel.replaceChildren();
        const grid=document.createElement('div');grid.className='wt-emoji-grid';
        choices(grid,[...new Set([...quick,...extra,...(own?[own]:[])])]);
        const field=document.createElement('input'),ok=document.createElement('button');
        field.placeholder='Any emoji';field.maxLength=32;field.setAttribute('aria-label','Any emoji');
        ok.type='button';ok.textContent='React';
        ok.onclick=()=>{
          const value=field.value.trim();
          if(!/[\p{Extended_Pictographic}\p{Regional_Indicator}\u20e3]/u.test(value)||
              Intl.Segmenter&&[...new Intl.Segmenter().segment(value)].length!==1){
            field.setCustomValidity('Choose one emoji.');field.reportValidity();return;
          }
          choose(el,m,value);
        };
        field.oninput=()=>field.setCustomValidity('');
        field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();ok.click();}};
        panel.append(field,ok);
        // Holding a message takes over the phone's normal text selection.
        if(m.body&&(window.PorchNative?.copy||navigator.clipboard?.writeText)){
          const copy=document.createElement('button');
          copy.type='button';copy.textContent='Copy';copy.setAttribute('aria-label','Copy message');
          copy.onclick=async()=>{
            try{
              if(window.PorchNative?.copy)PorchNative.copy(m.body);
              else await navigator.clipboard.writeText(m.body);
              if(panel.isConnected)close();
            }catch{warn('Could not copy this message.');}
          };
          panel.append(copy);
        }
        panel.append(grid);
        grid.firstChild.focus({preventScroll:true});
      };
      const r=el.getBoundingClientRect(),box=layer.getBoundingClientRect();
      const top=r.top-box.top-panel.offsetHeight-6;
      panel.style.setProperty('--above',(top>=4?top:r.bottom-box.top+6)+'px');
      panel.classList.toggle('outgoing',el.classList.contains('mine'));
      panel.firstChild.focus({preventScroll:true});
    }
    const bubble=e=>!e.target.closest('input,video[controls],audio,.wt-face,.wt-reaction,.wt-media button:not(.wt-poster,.wt-play)')&&e.target.closest('article');
    log.addEventListener('pointerdown',e=>{
      cancel();blocked=null;
      const el=bubble(e);
      if(!el||e.button!==0||!e.isPrimary)return;
      held={id:e.pointerId,x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
        blocked=el;open(el);
      },420)};
    });
    log.addEventListener('pointermove',e=>{
      if(held&&e.pointerId===held.id&&Math.hypot(e.clientX-held.x,e.clientY-held.y)>10)cancel();
    });
    for(const type of ['pointerup','pointercancel','pointerleave','scroll'])log.addEventListener(type,cancel);
    log.addEventListener('contextmenu',e=>{
      const el=bubble(e);
      if(!el)return;
      e.preventDefault();
      if(e.pointerType==='mouse'||!e.pointerType&&e.button===2){blocked=el;open(el);}
    });
    // A phone may synthesize a click on release, even over a photo or link.
    log.addEventListener('click',e=>{
      if(blocked?.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();blocked=null;}
    },true);
    log.addEventListener('keydown',e=>{
      if(e.key==='Enter'&&e.target.matches('article')){e.preventDefault();open(e.target);}
    });
    function observe(el){
      el.tabIndex=0;el.setAttribute('aria-keyshortcuts','Enter');
      viewport.observe(el);
    }
    return {close,watch,observe,merge,paint,
      get active(){return !!held||!!layer;},
      get version(){return version;}
    };
  }
  function chat(data,target,title,focus=0){
    const group=!!target.participants||target.room?.startsWith('g.');
    const thread=data.threads.find(t=>t.id===target.room);
    const peer=target.peer||thread?.ids.find(id=>id!==data.self);
    const {$,root,warn,poll,alive,resume}=page(title,
      '<div class="wt-tools">'+(group?face(title):character(data,peer))+
      '<div class="wt-presence"></div>'+button('menu','Menu')+'</div>'+
      '<div class="wt-menu" id="wt-actions" hidden>'+
        (group?'<input type="file" id="wt-group-file" accept="image/*" hidden>'+
          button('group-photo','Group photo')+button('remove-photo','Remove photo'):'')+
        button('export','Export chat')+button('options','Settings')+
        button('album','Photo album')+'<input type="file" id="wt-album-file" accept="image/*" multiple hidden>'+
        '<select id="wt-mute" aria-label="Mute this chat"><option value="">Mute chat…</option>'+
          '<option value="1">1 hour</option><option value="24">1 day</option><option value="168">1 week</option>'+
          '<option value="-1">Until I turn it off</option><option value="0">Unmute</option></select></div>'+
      '<div class="wt-log" role="log"></div><div class="wt-outbox"></div><div class="wt-quote" hidden></div>'+
      '<div class="wt-transfer" hidden><progress max="100" aria-label="Uploading file"></progress>'+
        '<span role="status"></span>'+button('cancel-upload','Cancel')+'</div>'+
      '<div class="wt-compose"><input hidden type="file" accept="image/*,video/mp4,video/webm,video/quicktime">'+button('photo','＋')+
      '<textarea rows="1" maxlength="4096" aria-label="Message" placeholder="Message"></textarea>'+button('voice','Mic')+button('send','Send')+'</div>');
    const log=$('.wt-log'),msg=$('textarea'),send=$('#wt-send'),voice=$('#wt-voice'),file=$('.wt-compose [type=file]'),bar=$('.wt-quote');
    let rows=[],quote=null,media=null,poster,sentMedia=null,more=false,sending=false,typing=0,lastAttempt,revision=0;
    const files=window.FarmWhatFiles,max=files?.limit(data)||0;
    const transfer=$('.wt-transfer'),cancel=$('#wt-cancel-upload');
    let attachment=null,album=null,mutedUntil=thread?.mutedUntil||0;
    const panel=$('.wt-outbox'),mute=$('#wt-mute'),albumPick=$('#wt-album-file');
    let cutoff=focus&&thread?.latest>focus?focus+1:0;
    const thisChat=nonce();
    watchQueue(panel,alive,resume);
    panel.sent=(job,result)=>{
      if(job.chat===thisChat&&alive()){
        target={room:result.room};
        delete log.dataset.new;
        refresh().catch(warn);
      }
    };
    function muteLabels(){
      mute.hidden=!target.room;
      mute.options[0].textContent=mutedUntil<=Date.now()?'Mute chat…':mutedUntil===Number.MAX_SAFE_INTEGER?
        'Muted':'Muted until '+new Date(mutedUntil).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
      mute.lastElementChild.hidden=mutedUntil<=Date.now();
    }
    mute.onchange=async()=>{
      if(!target.room||!alive()||mute.value==='')return;
      mute.disabled=true;
      try{
        const result=await api('settings',{room:target.room,mute:Number(mute.value)});
        if(!alive())return;
        mutedUntil=result.mutedUntil;
        if(thread)thread.mutedUntil=mutedUntil;
        warn(mutedUntil?'This chat is muted.':'Alerts are back on for this chat.');
      }catch(e){warn(e);}
      finally{mute.value='';mute.disabled=false;muteLabels();}
    };
    function discard(){
      lastAttempt?.upload?.cancel();
      lastAttempt=null;attachment=null;album=null;media=null;poster=undefined;
    }
    function progress(percent){
      bar.hidden=true;transfer.hidden=false;
      cancel.disabled=percent===null;
      $('progress').value=percent??100;
      $('.wt-transfer span').textContent=percent===null?'Sending…':percent+'%';
    }
    cancel.onclick=()=>lastAttempt?.upload?.cancel();
    if(target.participants)log.dataset.new='1';
    const menu=$('#wt-menu'),actions=$('#wt-actions'),save=$('#wt-export'),picture=pictures();
    const choose=$('#wt-group-photo'),remove=$('#wt-remove-photo'),pick=$('#wt-group-file');
    let version,pendingPhoto=null,editing=false;
    function labels(){
      muteLabels();
      save.textContent=words('Save chat','Export chat');
      if(group){
        choose.textContent=words('Group picture',version?'Change group photo':'Set group photo');
        remove.textContent=words('Clear picture','Remove group photo');
        remove.hidden=!version&&!pendingPhoto;
      }
    }
    function toggle(show){
      const atEnd=log.scrollHeight-log.scrollTop-log.clientHeight<8;
      actions.hidden=!show;menu.setAttribute('aria-expanded',String(show));
      if(show)labels();
      if(atEnd)log.scrollTop=log.scrollHeight;
    }
    menu.setAttribute('aria-controls','wt-actions');
    menu.onclick=()=>toggle(actions.hidden);
    toggle(false);
    const reactions=reactionPicker(data,log,alive,warn,()=>target.room,id=>rows.find(m=>m.id===id));
    FarmNavigation.onBack(()=>{
      if(reactions.close())return true;
      if(actions.hidden)return false;
      toggle(false);return true;
    },root);
    $('#wt-options').onclick=()=>{toggle(false);FarmNavigation.push();settings(data);};
    save.onclick=async()=>{
      if(save.disabled)return;
      toggle(false);save.disabled=true;
      try{await exportChat(data,target,title,alive,warn);}
      finally{save.disabled=false;}
    };
    function displayPhoto(tag,src){
      version=tag;
      $('.wt-tools .wt-face').outerHTML=face(title,src);
      labels();
      if(tag&&!src)picture(target.room,tag,$('.wt-tools .wt-face'),title,alive);
    }
    if(group){
      displayPhoto(thread?.picture||null);
      choose.onclick=()=>pick.click();
      pick.onchange=()=>{const file=pick.files[0];pick.value='';if(file)changePicture(file);};
      remove.onclick=()=>changePicture(null);
    }
    async function changePicture(file){
      if(editing||sending||!alive())return;
      editing=choose.disabled=remove.disabled=send.disabled=true;
      try{
        const src=file?await groupPhoto(file):null;
        if(!alive())return;
        if(target.participants){
          pendingPhoto=src;
          displayPhoto(null,src);
          warn(src?words('Send first message to share picture.','The photo will be shared with your first message.'):'');
        }else{
          const result=await api('picture',{room:target.room,picture:src});
          if(!alive())return;
          revision++;displayPhoto(result.version,src);warn('');
        }
        toggle(false);
      }catch(e){warn(e);}
      finally{editing=choose.disabled=remove.disabled=send.disabled=false;}
    }
    resume(labels);
    const mediaName=()=>album?album.length+' photos':media.startsWith('data:image')?'Photo':media.startsWith('data:video')?'Video':'Voice note';
    function draft(){
      bar.hidden=!quote&&!media&&!attachment;
      const label=attachment?attachment.name+' · '+files.size(attachment.size):media&&mediaName();
      bar.textContent=[quote?.body.slice(0,50),label,'×'].filter(Boolean).join(' · ');
      if(poster||media?.startsWith('data:image')){
        const preview=new Image();preview.alt='';preview.src=poster||media;bar.prepend(preview);
      }
      bar.onclick=()=>{if(!sending){quote=null;discard();draft();warn('');}};
    }
    const attach=(uri,still)=>{if(alive()&&!sending){discard();media=uri;poster=still;draft();warn('');}};
    function offerLink(film){
      const url='https://ld0.org/ancestral/tubes/v4/'+film.name;
      const use=document.createElement('button'),hint=document.createElement('div');
      hint.textContent='This video is over 8 MB.';
      use.type='button';use.textContent='Use the Tubes link for '+film.title;
      use.onclick=()=>{
        if(!alive()||!use.isConnected||sending||editing)return;
        const caption=msg.value;
        if(caption.split(/\s+/).includes(url))return warn('This link is already in your message.');
        const next=caption+(caption&&!caption.endsWith('\n')?'\n':'')+url;
        if(next.length>msg.maxLength){
          hint.textContent='Shorten your message to fit the link.';
          return;
        }
        msg.value=next;
        warn('');msg.focus();
      };
      $('.wt-warn').replaceChildren(hint,use);
    }
    if(max){
      if(apple())file.removeAttribute('accept');else file.accept='*/*';
    }
    $('#wt-photo').ariaLabel=max?'Attach a file up to '+files.size(max):'Attach a photo or video';
    $('#wt-photo').onclick=()=>file.click();
    // Android's regular document picker also handles arbitrary files. Its
    // image-only multi-picker is available through Menu → Photo album.
    if(!window.PorchNative||apple())file.multiple=true;
    $('#wt-album').onclick=()=>{toggle(false);albumPick.click();};
    file.onchange=albumPick.onchange=async event=>{
      const input=event.target,selection=[...input.files],chosen=selection[0];input.value='';
      if(!chosen||!alive()||sending||editing)return;
      if(selection.length>12)return warn('Choose up to 12 photos.');
      if(selection.length>1&&selection.some(f=>!f.type.startsWith('image/')))return warn('Choose only photos for an album.');
      discard();draft();warn('');
      if(!max){
        const film=tubeFilm(chosen);
        if(film)return offerLink(film);
      }
      editing=send.disabled=voice.disabled=$('#wt-photo').disabled=true;
      try{
        if(selection.length>1){
          const images=[];
          for(const image of selection){
            warn('Preparing photo '+(images.length+1)+' of '+selection.length+'…');
            images.push(await photo(image));
            if(!alive())return;
          }
          album=images;media=images[0];draft();warn('');return;
        }
        if(max&&files.asFile(chosen,max)){
          attachment=chosen;draft();return;
        }
        if(chosen.type.startsWith('video/')||!chosen.type&&/\.(mp4|webm|mov)$/i.test(chosen.name)){
          warn('Preparing video…');
          const {content,poster}=await videoFile(chosen);attach(content,poster);
        }else attach(await photo(chosen));
      }catch(e){warn(e);}
      finally{editing=send.disabled=voice.disabled=$('#wt-photo').disabled=false;}
    };
    voice.onclick=()=>FarmWhatVoice.record({button:voice,valid:alive,ready:attach,warn});
    msg.oninput=()=>typing=Date.now();
    msg.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send.click();}};
    let reading=false;
    async function seen(){
      if(!alive()||document.hidden||!document.hasFocus()||reading)return;
      const box=log.getBoundingClientRect(),ids=[];
      for(const el of log.querySelectorAll('[data-unread]')){
        const r=el.getBoundingClientRect();
        if(r.top<Math.min(innerHeight,box.bottom)-5&&r.bottom>Math.max(box.top,0)+5)ids.push(+el.dataset.unread);
      }
      if(!ids.length)return;
      reading=true;
      try{await api('ack',{ids:ids.slice(0,40),read:true});
        next=0;
        for(const id of ids.slice(0,40)){const b=log.querySelector('[data-unread="'+id+'"]');if(b)delete b.dataset.unread;}
      }catch(e){warn(e);}finally{reading=false;}
    }
    log.onscroll=seen;
    // Fetch attachments when visible, only once per bubble across polls.
    // The previous screen can stay on the navigation stack. Release media
    // handles as soon as the chat is covered, and remount on return.
    const clips=new Map(),remote=new Map();
    const previews=new IntersectionObserver(entries=>{
      for(const {target:b,isIntersecting} of entries)
        if(isIntersecting&&alive()&&b.dataset.preview)loadMedia(b,{media:b.dataset.kind,id:+b.dataset.preview});
    },{root:log});
    const watch=new MutationObserver(()=>{
      if(alive())return;
      watch.disconnect();reactions.close();
      lastAttempt?.upload?.cancel();
      for(const release of remote.values())release();
      for(const [box,release] of clips){
        release();
        box.dataset.preview=box.closest('article').dataset.id;
        previews.observe(box);
      }
      clips.clear();
    });
    const observe=()=>watch.observe(modal,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
    observe();resume(observe);
    async function loadMedia(b,m,local,play=false){
      if(b.disabled)return;
      previews.unobserve(b);delete b.dataset.preview;
      b.disabled=true;
      try{
        const preview=m.media==='video'&&!local&&!play;
        const content=local||(await api('media',{room:target.room,message:m.id,photo:Number(b.dataset.photo)||undefined,preview:preview||undefined})).content;
        if(!alive()||!b.isConnected){
          // A photo viewer or settings sheet may have covered the thread.
          b.dataset.preview=m.id;previews.observe(b);
          return;
        }
        if(preview&&!/^data:video\//.test(content)){
          b.innerHTML='<button type="button" aria-label="Play video" class="wt-poster"></button>';
          const start=b.firstChild;
          if(/^data:image\/jpeg;base64,/.test(content)){
            const img=new Image();img.alt='';img.src=content;start.append(img);
          }
          start.onclick=e=>{
            e.stopPropagation();
            start.disabled=true;start.textContent='Loading…';
            loadMedia(b,m,null,true);
          };
        }else if(m.media==='photo'){
          if(!/^data:image\/(jpeg|png|webp);base64,/i.test(content))throw Error('Invalid photo.');
          const img=new Image();img.alt='Photo';img.src=content;
          await img.decode();
          b.replaceChildren(img);b.setAttribute('aria-label','View photo');
          b.onclick=()=>{if(alive())showPicture(b.dataset.photo?'Photo '+(+b.dataset.photo+1):'Photo',img.src);};
        }else{
          clips.set(b,FarmWhatVoice.player(b,m.media,content,warn));
          if(play&&!document.hidden)b.querySelector('.wt-play').click();
        }
      }catch(e){
        if(m.media==='photo')b.textContent='Retry photo';
        else{
          b.innerHTML='<button type="button">Retry</button>';
          b.firstChild.onclick=event=>{event.stopPropagation();loadMedia(b,m,null,true);};
          warn(e);
        }
      }finally{b.disabled=false;}
    }
    function draw(older=false,own=false){
      const bottom=log.scrollHeight-log.scrollTop-log.clientHeight,stick=bottom<65||own,initial=!log.querySelector('article');
      log.querySelector('.wt-older')?.remove();
      const prev=new Map([...log.querySelectorAll('article')].map(el=>[+el.dataset.id,el]));
      if(more){
        const b=document.createElement('button');b.type='button';b.textContent='Earlier messages';b.className='wt-older';
        b.onclick=()=>refresh(true).catch(warn);log.prepend(b);
      }
      let after=log.querySelector('.wt-older');
      for(const m of rows){
        let el=prev.get(m.id);
        if(!el){
          el=document.createElement('article');el.dataset.id=m.id;
          if(m.sender===data.self)el.className='mine';
          else if(!m.seen)el.dataset.unread=m.id;
          const photo=m.media==='photo',fileMessage=m.media==='movie'||m.media==='file';
          const caption=(fileMessage&&m.body===m.fileName)||(m.media==='voice'&&m.body==='Voice note')||(m.media==='video'&&m.body==='Video')||
            (m.media==='audio'&&m.body==='Audio')?'':m.body;
          el.innerHTML=(group?'<strong class="wt-author">'+character(data,m.sender)+esc(name(data,m.sender))+'</strong>':'')+
            (m.quote?'<blockquote>'+esc(name(data,m.author)+' · '+m.excerpt)+'</blockquote>':'')+
            (photo?'<button type="button" class="wt-thumb">View photo</button>':
              m.media?'<div class="wt-media">Loading…</div>':'')+
            '<div class="wt-body" dir="auto">'+esc(caption)+'</div><footer></footer>';
          if(after)after.after(el);else log.prepend(el);
          reactions.observe(el);
          if(caption)window.FarmLinkPreview?.attach(el.querySelector('.wt-body'),caption,alive,target.room);
          if(m.media){
            const b=el.querySelector(':scope > .wt-thumb,:scope > .wt-media');
            b.dataset.kind=m.media;
            if(photo){
              b.onclick=()=>loadMedia(b,m);
              if(Number.isInteger(m.albumSize)&&m.albumSize>1&&m.albumSize<=12){
                const grid=document.createElement('div');grid.className='wt-album';
                b.before(grid);grid.append(b);
                for(let i=1;i<m.albumSize;i++){
                  const tile=document.createElement('button');
                  tile.type='button';tile.className='wt-thumb';tile.textContent='Photo '+(i+1);
                  Object.assign(tile.dataset,{kind:'photo',preview:m.id,photo:i});
                  tile.onclick=()=>loadMedia(tile,m);grid.append(tile);previews.observe(tile);
                }
              }
            }
            if(fileMessage){
              remote.set(b,files.show(b,m,target.room,alive,warn));
            }else if(sentMedia?.id===m.id&&m.sender===data.self){
              loadMedia(b,m,sentMedia.content);sentMedia=null;
            }else{
              b.dataset.preview=m.id;previews.observe(b);
            }
          }
          el.onclick=e=>{if(!sending&&!e.target.closest('button,a,input,audio,video,.wt-media')){quote=m;draft();msg.focus();}};
        }
        reactions.paint(el,m);
        el.querySelector('footer').innerHTML=stamp(m.at)+status(m.status);
        after=el;
      }
      if(cutoff&&!log.querySelector('.wt-newer')){
        const recent=document.createElement('button');
        recent.type='button';recent.textContent='Jump to latest';recent.className='wt-newer';
        recent.onclick=()=>{
          cutoff=0;rows=[];log.replaceChildren();
          refresh().catch(warn);
        };
        log.append(recent);
      }
      if(focus){
        const hit=log.querySelector('article[data-id="'+focus+'"]');
        if(hit){
          hit.classList.add('wt-hit');
          hit.scrollIntoView({block:'center'});
          focus=0;
        }else if(!more){focus=0;warn('This message is no longer available.');}
      }else if(older)log.scrollTop=log.scrollHeight-bottom-log.clientHeight;
      // Keep the bubble under the finger when a poll lands mid-press.
      else if(initial||stick&&!reactions.active)log.scrollTop=log.scrollHeight;
      requestAnimationFrame(seen);
    }
    async function refresh(older=false,own=false){
      if(target.participants||sending&&!own)return;
      const seq=++revision,started=reactions.version;
      const packet=await api('thread',{...target,...(cutoff?{before:cutoff}:{}),typing:Date.now()-typing<2600,...(older?{before:rows[0].id}:reactions.watch())});
      if(!alive()||seq!==revision)return;
      delete log.dataset.new;
      if(packet.unreadIds)refreshPhone(packet,data.self);
      $('.wt-presence').textContent=packet.typing.length?packet.typing.map(x=>name(data,x)).join(', ')+' typing…':group?packet.ids.map(id=>name(data,id)).join(', '):'';
      if(group&&!editing&&((packet.picture||null)!==version||version&&!$('.wt-tools img')))displayPhoto(packet.picture||null);
      if(packet.messages.length)target={room:packet.room};
      if(!mute.disabled&&packet.mutedUntil!==undefined)mutedUntil=packet.mutedUntil;
      muteLabels();flushQueue(outbox());
      if(older||!rows.length||packet.messages[0]?.id<=rows[0].id)more=packet.more;
      const merged=new Map(rows.map(m=>[m.id,m]));
      reactions.merge(merged,packet,older,started);
      rows=[...merged.values()].sort((a,b)=>a.id-b.id);
      draw(older,own);
    }
    send.onclick=async()=>{
      if(sending||editing||!alive()||(!msg.value.trim()&&!media&&!attachment))return;
      const body=msg.value.trim()||attachment?.name||mediaName();
      const fields={...target,body,quote:quote?.id};
      if(media)Object.assign(fields,{media,poster});
      if(album)fields.albumSize=album.length;
      // This draft belongs to one chat. A poll can resolve peer to room
      // after a lost Send reply, but retrying must keep the same nonce.
      const fingerprint=JSON.stringify([body,fields.quote]);
      if(lastAttempt?.fingerprint!==fingerprint||lastAttempt.media!==media||lastAttempt.upload?.canceled){
        lastAttempt?.upload?.cancel();
        const id=nonce();
        lastAttempt={fingerprint,media,nonce:id,upload:attachment?files.transfer(attachment,target,id):null};
      }
      sending=send.disabled=msg.disabled=voice.disabled=$('#wt-photo').disabled=true;send.textContent='…';revision++;warn('');
      try{
        let result;
        if(lastAttempt.upload)result=await lastAttempt.upload.send(fields,alive,progress);
        else{
          const box=await outbox().ready;
          if(!alive()||!here(box))return;
          const job={title,chat:thisChat,fields:{...fields,nonce:lastAttempt.nonce},album,picture:pendingPhoto};
          if(!box.jobs.length){
            try{result=await transmit(job,()=>here(box));}
            catch(e){if(!transient(e))throw e;job.next=Date.now()+10000;}
          }
          if(!result){
            box.jobs.push(job);saveQueue(box);paintQueue(box);
            pendingPhoto=null;quote=null;discard();typing=0;msg.value='';draft();
            return;
          }
        }
        if(!alive())return;
        if(cutoff){cutoff=0;rows=[];log.replaceChildren();}
        if(fields.media)sentMedia={id:result.id,content:fields.media};
        target={room:result.room};lastAttempt=null;quote=null;discard();typing=0;msg.value='';draft();
        if(pendingPhoto){
          const src=pendingPhoto;pendingPhoto=null;
          try{
            const result=await api('picture',{room:target.room,picture:src});
            if(!alive())return;
            displayPhoto(result.version,src);warn('');
          }catch{
            if(!alive())return;
            displayPhoto(null);warn('Message sent. Pick the group photo again.');
          }
        }
        await refresh(false,true);
      }catch(e){warn(e);}
      finally{
        sending=msg.disabled=send.disabled=voice.disabled=$('#wt-photo').disabled=false;send.textContent='Send';
        transfer.hidden=true;draft();
      }
    };
    poll(async()=>{await refresh();await seen();},1600);
  }
  function openAlert(id,number=0){
    if(!id||id!==key()||FarmLife.visiting||window.FarmNameless?.active)return;
    if(modal.open&&modal.dataset.kind!=='life-phone'){
      // Keep a live composer or unrelated page on Back. A summary points
      // to the inbox, while a per-message tap is looked up after sign-in.
      if(!number&&document.querySelector('#wt'))return;
      FarmNavigation.push();
    }
    open(null,Number.isSafeInteger(number)&&number>0?number:0);
  }
  function resume(){
    refreshAlerts();next=0;
    // A warm alert may arrive while another What? chat is already open.
    if(notify?.whatRefresh&&key()&&document.querySelector('#wt')){
      const id=key();
      api('list').then(list=>{if(key()===id&&!document.hidden)return delivered(list);}).catch(()=>{});
    }else sync();
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)resume();});
  return {open,badge,sync,openAlert,resume};
})();
