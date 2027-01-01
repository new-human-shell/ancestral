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
  const face=(title,photo)=>'<span class="wt-face">'+(/^data:image\/(png|jpeg|webp);base64,/i.test(photo||'')?'<img alt="" src="'+esc(photo)+'">':esc([...title][0]?.toUpperCase()||'?'))+'</span>';
  function page(title,html){
    const owner=key(),root=FarmPage.show(title,'<div id="wt">'+html+'<div class="wt-warn" role="status"></div></div>',[],'what');
    const $=s=>root.querySelector(s),alive=()=>root.isConnected&&modal.open&&key()===owner;
    const warn=m=>{if(alive())$('.wt-warn').textContent=m?.message||m||'';};
    const resume=f=>root.closest('form')?.addEventListener('farm-resume',f);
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
  const button=(id,label)=>'<button type="button" class="wt-action" id="wt-'+id+'">'+label+'</button>';
  function row(box,avatar,title,line,click,tail=''){
    const b=document.createElement('button');
    b.type='button';b.className='wt-row';
    b.innerHTML=avatar+'<span><strong>'+esc(title)+'</strong><small>'+line+'</small></span>'+tail;
    b.onclick=click;box.append(b);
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
  async function delivered(list){
    const id=key();
    owner=id;unread=list.threads.reduce((n,t)=>n+t.unread,0);
    badge(document.querySelector('.pocket-main [data-app=what]'));
    if(list.pending.length)await api('ack',{ids:list.pending.map(m=>m.id)});
    if(id===key())notify?.whatRefresh?.(id,list.self,Math.max(0,...list.threads.map(t=>t.latest)),unread>0);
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
  window.addEventListener('ancestral-what-alerts',()=>{
    const control=document.querySelector('#wt-alert');
    if(control)control.checked=notify.whatEnabled(key());
  });
  function open(person){
    if(!key()||FarmLife.visiting||window.FarmNameless?.active)return FarmPage.show('What?',FarmPage.text('Sign in to your Ancestral account to start chatting.'),[['Sign in',()=>FarmFamilyKeys.open()]]);
    const {$,warn,alive,poll}=page('What?','<header><strong>Chats</strong>'+button('settings','Settings')+button('new','＋ New chat')+'</header><input type="search" placeholder="Search chats" aria-label="Search chats"><div class="wt-list">Connecting…</div>');
    let data,selected=person;
    const box=$('.wt-list'),search=$('input');
    function paint(){
      if(!data)return;
      const q=search.value.trim().toLowerCase();
      box.replaceChildren();
      for(const t of data.threads){
        const peer=t.ids.find(id=>id!==data.self);
        const title=t.title||name(data,peer);
        if(!(title+' '+t.preview).toLowerCase().includes(q))continue;
        row(box,face(title),title,status(t.status)+esc((t.title?name(data,t.sender)+' · ':'')+t.preview),()=>chat(data,{room:t.id},title),
          '<small>'+stamp(t.at)+(t.unread?'<b>'+t.unread+'</b>':'')+'</small>');
      }
      if(!box.children.length)box.innerHTML='<p>'+(q?'No chats found':'Send your first message')+'</p>';
    }
    search.oninput=paint;
    $('#wt-new').onclick=()=>data&&picker(data);
    $('#wt-settings').onclick=()=>data&&settings(data);
    poll(async()=>{
      const list=await api('list');
      if(!alive())return;
      warn('');data=list;paint();
      await delivered(list);
      if(!alive())return;
      if(selected){const p=selected;selected=null;await match(data,p,alive,warn);}
    },2600);
  }
  function settings(data){
    const {$,warn}=page('What? settings','<label><input type="checkbox" id="wt-read"> Read receipts</label><p>Turn off blue checks for both sides of individual chats. Group checks include everyone.</p>'+
      (notify?.whatConfigure?'<label><input type="checkbox" id="wt-alert"> Background notifications</label><p>Android checks periodically while the app is closed.</p>':'')+
      '<p>Chats are stored on Ancestral’s Cloudflare server. They are not end-to-end encrypted.</p>');
    const b=$('#wt-read');b.checked=data.receipts;
    b.onchange=async()=>{b.disabled=true;try{await api('settings',{receipts:b.checked});}catch(e){b.checked=!b.checked;warn(e);}finally{b.disabled=false;}};
    const a=$('#wt-alert');
    if(a){a.checked=notify.whatEnabled(key());a.onchange=()=>notify.whatConfigure(a.checked?key():'',a.checked?data.self:'');}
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
        row(box,face(p.name),p.name,'What?',()=>chat(data,{peer:p.id},p.name));
      if(!matches)for(const p of FarmPeople.list().filter(includes))if(p.phone||p.email)
        row(box,face(p.name,p.photo),p.name,esc(p.phone||p.email),()=>match(data,p,alive,warn));
      if(!box.children.length)box.textContent='No matching people. Invite a friend to start chatting.';
    }
    filter.oninput=paint;resume(paint);paint();
  }
  function group(data){
    const {$,warn,root}=page('New group','<input placeholder="Group name" aria-label="Group name" maxlength="48"><div class="wt-list">'+data.people.map(p=>'<label><input type="checkbox" value="'+p.id+'">'+esc(p.name)+'</label>').join('')+'</div>'+button('start','Continue'));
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
  function chat(data,target,title){
    const {$,root,warn,poll,alive}=page(title,'<div class="wt-presence"></div><div class="wt-log" role="log"></div><div class="wt-quote" hidden></div>'+
      '<div class="wt-compose"><input hidden type="file" accept="image/*">'+button('photo','＋')+
      '<textarea rows="1" maxlength="4096" aria-label="Message" placeholder="Message"></textarea>'+button('voice','Mic')+button('send','Send')+'</div>');
    const log=$('.wt-log'),msg=$('textarea'),send=$('#wt-send'),voice=$('#wt-voice'),file=$('[type=file]'),bar=$('.wt-quote');
    let rows=[],quote=null,media=null,more=false,sending=false,typing=0,lastAttempt,revision=0;
    const group=!!target.participants||target.room?.startsWith('g.');
    function draft(){
      bar.hidden=!quote&&!media;
      bar.textContent=[quote?.body.slice(0,50),media&&(media.startsWith('data:image')?'Photo':'Voice note'),'×'].filter(Boolean).join(' · ');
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
    async function loadMedia(b,m){
      b.disabled=true;
      try{
        const {content}=await api('media',{room:target.room,message:m.id});
        if(!alive()||!b.isConnected)return;
        if(m.media==='photo'){const img=new Image();img.src=content;img.alt='Photo';b.replaceWith(img);}
        else{
          const audio=document.createElement('audio');audio.controls=true;
          const bytes=Uint8Array.from(atob(content.split(',')[1]),c=>c.charCodeAt(0));
          audio.src=URL.createObjectURL(new Blob([bytes],{type:content.slice(5,content.indexOf(';'))}));
          audio.onloadeddata=()=>URL.revokeObjectURL(audio.src);
          b.replaceWith(audio);audio.play().catch(()=>{});
        }
      }catch(e){warn(e);b.disabled=false;}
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
          el.innerHTML=(group?'<strong>'+esc(name(data,m.sender))+'</strong>':'')+
            (m.quote?'<blockquote>'+esc(name(data,m.author)+' · '+m.excerpt)+'</blockquote>':'')+
            (m.media?'<button type="button">'+(m.media==='photo'?'View photo':'Play voice note')+'</button>':'')+
            '<div dir="auto">'+esc(m.body)+'</div><footer></footer>';
          const b=el.querySelector('button');if(b)b.onclick=()=>loadMedia(b,m);
          el.onclick=e=>{if(!sending&&!e.target.closest('button,audio')){quote=m;draft();msg.focus();}};
          if(after)after.after(el);else log.prepend(el);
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
      if(packet.messages.length)target={room:packet.room};
      if(older||!rows.length||packet.messages[0]?.id<=rows[0].id)more=packet.more;
      const merged=new Map(rows.map(m=>[m.id,m]));for(const m of packet.messages)merged.set(m.id,m);
      rows=[...merged.values()].sort((a,b)=>a.id-b.id);
      draw(older,own);
    }
    send.onclick=async()=>{
      if(sending||!alive()||(!msg.value.trim()&&!media))return;
      const body=msg.value.trim()||(media.startsWith('data:image')?'Photo':'Voice note');
      const fields={...target,body,quote:quote?.id,media:media||undefined},fingerprint=JSON.stringify(fields);
      if(lastAttempt?.fingerprint!==fingerprint)lastAttempt={fingerprint,nonce:nonce()};
      sending=send.disabled=msg.disabled=true;send.textContent='…';revision++;warn('');
      try{
        const result=await api('send',{...fields,nonce:lastAttempt.nonce});
        if(!alive())return;
        target={room:result.room};lastAttempt=null;quote=media=null;typing=0;msg.value='';draft();
        await refresh(false,true);
      }catch(e){warn(e);}
      finally{sending=msg.disabled=send.disabled=false;send.textContent='Send';}
    };
    poll(async()=>{await refresh();await seen();},1600);
  }
  return {open,badge,sync,openAlert:id=>{if(id===key()&&!modal.open)open();}};
})();
