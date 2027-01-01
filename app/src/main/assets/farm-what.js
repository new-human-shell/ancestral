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
  const latestIncoming=list=>list.threads.reduce((n,t)=>
    t.unread>0&&t.sender!==list.self?Math.max(n,t.latest):n,0);
  async function delivered(list){
    const id=key();
    owner=id;unread=list.threads.reduce((n,t)=>n+t.unread,0);
    badge(document.querySelector('.pocket-main [data-app=what]'));
    // The message has arrived even if returning its receipt needs a retry.
    notify?.whatRefresh?.(id,list.self,latestIncoming(list),unread>0,
      !!(modal.open&&document.querySelector('#wt .wt-list'))&&!document.hidden);
    if(list.pending.length)await api('ack',{ids:list.pending.map(m=>m.id)});
  }
  async function sync(){
    const id=key();
    if(!id||document.hidden||FarmLife.visiting||pending||document.querySelector('#wt')||
        (owner===id&&Date.now()<next))return;
    pending=true;owner=id;next=Date.now()+15000;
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
    const enabled=notify.whatEnabled(key());
    if(quick)quick.hidden=enabled;
    if(a)a.checked=enabled;
    const fast=document.querySelector('#wt-fast');
    if(fast){
      fast.disabled=!enabled;
      fast.checked=enabled&&notify.whatFastEnabled(key());
    }
  }
  function configureAlerts(on,data){
    if(!data||!key())return;
    notify.whatConfigure(on?key():'',on?data.self:'',on?latestIncoming(data):0);
  }
  window.addEventListener('ancestral-what-alerts',()=>{
    refreshAlerts();
    if(document.querySelector('#wt-alert,#wt-notify')&&!notify.whatEnabled(key())&&asking){
      toast(apple()?words('Allow alerts and background checks in Settings.','Allow notifications and Background App Refresh for Ancestral in Settings.'):
        words('Allow What? alerts in Settings.','Check the notification permission for Ancestral and What? in Settings.'));
    }
    asking=false;
  });
  let asking=false;
  function open(person){
    if(!key()||FarmLife.visiting||window.FarmNameless?.active)return FarmPage.show('What?',FarmPage.text('Sign in to your Ancestral account to start chatting.'),[['Sign in',()=>FarmFamilyKeys.open()]]);
    const {$,warn,alive,poll}=page('What?','<header><strong>Chats</strong>'+button('settings','Settings')+button('new','＋ New chat')+'</header><input type="search" placeholder="Search chats" aria-label="Search chats">'+
      (notify?.whatConfigure?'<button type="button" id="wt-notify" hidden>Notify my phone</button>':'')+
      '<div class="wt-list">Connecting…</div>');
    let data,selected=person;
    const picture=pictures();
    const box=$('.wt-list'),search=$('input');
    function paint(){
      if(!data)return;
      const q=search.value.trim().toLowerCase();
      box.replaceChildren();
      for(const t of data.threads){
        const peer=t.ids.find(id=>id!==data.self);
        const title=t.title||name(data,peer);
        if(!(title+' '+t.preview).toLowerCase().includes(q))continue;
        row(box,t.title?face(title):character(data,peer),title,status(t.status)+esc((t.title?name(data,t.sender)+' · ':'')+t.preview),()=>chat(data,{room:t.id},title),
          '<small>'+stamp(t.at)+(t.unread?'<b>'+t.unread+'</b>':'')+'</small>');
        if(t.title&&t.picture)picture(t.id,t.picture,box.lastElementChild.firstElementChild,title,alive);
      }
      if(!box.children.length)box.innerHTML='<p>'+(q?'No chats found':'Send your first message')+'</p>';
    }
    search.oninput=paint;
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
      warn('');if(!data)refreshAlerts();data=list;paint();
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
      (notify?.whatConfigure?'<label><input type="checkbox" id="wt-alert"><span></span></label>' :'')+
      (notify?.whatFast?'<label><input type="checkbox" id="wt-fast"><span></span></label>':'')+'</section>');
    function labels(){
      $('.wt-options small').textContent=words('Talk simple.','Use simple wording throughout Ancestral.');
      $('#wt-read + span').textContent=words('Blue checks when I read','Read receipts for direct chats');
      const alert=$('#wt-alert + span');
      if(alert)alert.textContent=words('Tell me about new messages','Background notifications');
      const fast=$('#wt-fast + span');
      if(fast){
        fast.textContent=words('Fast checks','Check messages more often');
        const detail=document.createElement('small');
        detail.textContent=words('Every 15 seconds. Uses more battery and data.',
          'Check about every 15 seconds outside the game. Uses more battery and data. You can stop from the notification.');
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
  function chat(data,target,title){
    const group=!!target.participants||target.room?.startsWith('g.');
    const thread=data.threads.find(t=>t.id===target.room);
    const peer=target.peer||thread?.ids.find(id=>id!==data.self);
    const {$,root,warn,poll,alive,resume}=page(title,
      '<div class="wt-tools">'+(group?face(title):character(data,peer))+
      '<div class="wt-presence"></div>'+button('menu','Menu')+'</div>'+
      '<div class="wt-menu" id="wt-actions" hidden>'+
        (group?'<input type="file" id="wt-group-file" accept="image/*" hidden>'+
          button('group-photo','Group photo')+button('remove-photo','Remove photo'):'')+
        button('export','Export chat')+button('options','Settings')+'</div>'+
      '<div class="wt-log" role="log"></div><div class="wt-quote" hidden></div>'+
      '<div class="wt-compose"><input hidden type="file" accept="image/*">'+button('photo','＋')+
      '<textarea rows="1" maxlength="4096" aria-label="Message" placeholder="Message"></textarea>'+button('voice','Mic')+button('send','Send')+'</div>');
    const log=$('.wt-log'),msg=$('textarea'),send=$('#wt-send'),voice=$('#wt-voice'),file=$('.wt-compose [type=file]'),bar=$('.wt-quote');
    let rows=[],quote=null,media=null,sentPhoto=null,more=false,sending=false,typing=0,lastAttempt,revision=0;
    const menu=$('#wt-menu'),actions=$('#wt-actions'),save=$('#wt-export'),picture=pictures();
    const choose=$('#wt-group-photo'),remove=$('#wt-remove-photo'),pick=$('#wt-group-file');
    let version,pendingPhoto=null,editing=false;
    function labels(){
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
    FarmNavigation.onBack(()=>{if(actions.hidden)return false;toggle(false);return true;},root);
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
    function draft(){
      bar.hidden=!quote&&!media;
      bar.textContent=[quote?.body.slice(0,50),media&&(media.startsWith('data:image')?'Photo':'Voice note'),'×'].filter(Boolean).join(' · ');
      if(media?.startsWith('data:image')){
        const preview=new Image();preview.alt='';preview.src=media;bar.prepend(preview);
      }
      bar.onclick=()=>{quote=media=null;draft();};
    }
    const attach=uri=>{if(alive()&&!sending){media=uri;draft();warn('');}};
    $('#wt-photo').ariaLabel='Attach a photo';
    $('#wt-photo').onclick=()=>file.click();
    file.onchange=async()=>{try{if(file.files[0])attach(await photo(file.files[0]));}catch(e){warn(e);}file.value='';};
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
    // Keep media in this chat only. Fetch a photo once when its bubble
    // comes into view, even across polls and pages of older messages.
    const previews=new IntersectionObserver(entries=>{
      for(const {target:b,isIntersecting} of entries)
        if(isIntersecting&&alive()&&b.dataset.preview)loadMedia(b,{media:'photo',id:+b.dataset.preview});
    },{root:log});
    async function loadMedia(b,m,local){
      previews.unobserve(b);delete b.dataset.preview;
      b.disabled=true;
      try{
        const content=local||(await api('media',{room:target.room,message:m.id})).content;
        if(!alive()||!b.isConnected){
          // A photo viewer or settings sheet may have covered the thread.
          if(m.media==='photo'){b.dataset.preview=m.id;previews.observe(b);}
          return;
        }
        if(m.media==='photo'){
          if(!/^data:image\/(jpeg|png|webp);base64,/i.test(content))throw Error('Invalid photo.');
          const img=new Image();img.alt='Photo';img.src=content;
          await img.decode();
          b.replaceChildren(img);b.setAttribute('aria-label','View photo');
          b.onclick=()=>{if(alive())showPicture('Photo',img.src);};
        }else{
          const audio=document.createElement('audio');audio.controls=true;
          const bytes=Uint8Array.from(atob(content.split(',')[1]),c=>c.charCodeAt(0));
          audio.src=URL.createObjectURL(new Blob([bytes],{type:content.slice(5,content.indexOf(';'))}));
          audio.onloadeddata=()=>URL.revokeObjectURL(audio.src);
          b.replaceWith(audio);audio.play().catch(()=>{});
        }
      }catch(e){
        if(m.media==='photo')b.textContent='Retry photo';
        else warn(e);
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
          el.innerHTML=(group?'<strong class="wt-author">'+character(data,m.sender)+esc(name(data,m.sender))+'</strong>':'')+
            (m.quote?'<blockquote>'+esc(name(data,m.author)+' · '+m.excerpt)+'</blockquote>':'')+
            (m.media?'<button type="button">'+(m.media==='photo'?'View photo':'Play voice note')+'</button>':'')+
            '<div dir="auto">'+esc(m.body)+'</div><footer></footer>';
          if(after)after.after(el);else log.prepend(el);
          const b=el.querySelector(':scope > button');
          if(b)b.onclick=()=>loadMedia(b,m);
          if(m.media==='photo'){
            b.className='wt-thumb';
            if(sentPhoto?.id===m.id&&m.sender===data.self){
              loadMedia(b,m,sentPhoto.content);sentPhoto=null;
            }else{
              b.dataset.preview=m.id;previews.observe(b);
            }
          }
          el.onclick=e=>{if(!sending&&!e.target.closest('button,audio')){quote=m;draft();msg.focus();}};
        }
        el.querySelector('footer').innerHTML=stamp(m.at)+status(m.status);
        after=el;
      }
      if(older)log.scrollTop=log.scrollHeight-bottom-log.clientHeight;
      else if(initial||stick)log.scrollTop=log.scrollHeight;
      requestAnimationFrame(seen);
    }
    async function refresh(older=false,own=false){
      if(target.participants||sending&&!own)return;
      const seq=++revision,packet=await api('thread',{...target,typing:Date.now()-typing<2600,...(older?{before:rows[0].id}:{})});
      if(!alive()||seq!==revision)return;
      $('.wt-presence').textContent=packet.typing.length?packet.typing.map(x=>name(data,x)).join(', ')+' typing…':group?packet.ids.map(id=>name(data,id)).join(', '):'';
      if(group&&!editing&&((packet.picture||null)!==version||version&&!$('.wt-tools img')))displayPhoto(packet.picture||null);
      if(packet.messages.length)target={room:packet.room};
      if(older||!rows.length||packet.messages[0]?.id<=rows[0].id)more=packet.more;
      const merged=new Map(rows.map(m=>[m.id,m]));for(const m of packet.messages)merged.set(m.id,m);
      rows=[...merged.values()].sort((a,b)=>a.id-b.id);
      draw(older,own);
    }
    send.onclick=async()=>{
      if(sending||editing||!alive()||(!msg.value.trim()&&!media))return;
      const body=msg.value.trim()||(media.startsWith('data:image')?'Photo':'Voice note');
      const fields={...target,body,quote:quote?.id,media:media||undefined},fingerprint=JSON.stringify(fields);
      if(lastAttempt?.fingerprint!==fingerprint)lastAttempt={fingerprint,nonce:nonce()};
      sending=send.disabled=msg.disabled=true;send.textContent='…';revision++;warn('');
      try{
        const result=await api('send',{...fields,nonce:lastAttempt.nonce});
        if(!alive())return;
        if(fields.media?.startsWith('data:image'))sentPhoto={id:result.id,content:fields.media};
        target={room:result.room};lastAttempt=null;quote=media=null;typing=0;msg.value='';draft();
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
      finally{sending=msg.disabled=send.disabled=false;send.textContent='Send';}
    };
    poll(async()=>{await refresh();await seen();},1600);
  }
  function openAlert(id){
    if(!id||id!==key()||FarmLife.visiting||window.FarmNameless?.active)return;
    if(modal.open&&modal.dataset.kind!=='life-phone'){
      if(document.querySelector('#wt'))return;
      // Preserve a draft or another activity until the player closes it.
      modal.addEventListener('close',()=>{if(!modal.open&&id===key())openAlert(id);},{once:true});
      return;
    }
    open();
  }
  function resume(){refreshAlerts();next=0;sync();}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)resume();});
  return {open,badge,sync,openAlert,resume};
})();
