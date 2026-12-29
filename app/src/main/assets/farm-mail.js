/* The postbox travels with this installation. Never store mail, credentials
   or notification endpoints in a saved game or multiplayer snapshots. */
'use strict';
window.FarmMail=(()=>{
  const names={jason:'Jason',ramya:'Ramya',mei:'Mei',all:'Everyone'};
  const bridge=window.AncestralMail,readKey='ancestral.mailbox.seen.',welcome='ancestral.mailbox.found';
  const webPush=()=>location.protocol==='https:'&&'Notification' in window&&'PushManager' in window&&navigator.serviceWorker;
  const deviceSlot='ancestral.family-device.v1';
  let box,session,pending,failed=false,hint,leaving=false;
  const read=k=>{try{return localStorage.getItem(k);}catch{return '';}};
  const write=(k,v)=>{try{localStorage.setItem(k,String(v));}catch{}};
  const last=()=>Number(read(readKey+box?.code))||0;
  const unread=()=>box?.entries.filter(e=>e.id>last()).length||0;
  const openNow=()=>modal.open&&modal.dataset.kind==='life-postbox';
  function badge(){
    const el=document.getElementById('farm-mail');
    if(!el)return;
    const n=unread(),update=FarmUpdates.ready();
    el.querySelector('b').textContent=n?String(n):'';
    el.classList.toggle('update',update);
    el.setAttribute('aria-label','Mailbox'+(n?' · '+n+' unread':'')+(update?' · Update available':''));
    const button=document.querySelector('[data-post="update"]');
    if(button){button.textContent=FarmUpdates.action();button.classList.toggle('green',update);}
  }
  function mount(stage){
    const button=document.createElement('button');
    button.id='farm-mail';button.type='button';button.onclick=open;
    button.innerHTML='<canvas width="18" height="18" aria-hidden="true"></canvas><b></b><i></i>';
    const d=button.querySelector('canvas').getContext('2d');
    const colors=['','#301f30','#835239','#dd9259','#385881','#78b4cd','#b4e5e3','#fff3ce','#d23d42','#ff9b56'];
    const sprite=[
      '           11111  ','           18881  ','   1111111118991  ','  16666666611111  ',
      ' 1555555555511    ',' 15444444455151   ',' 14411111455151   ',' 14177777145151   ',
      ' 14117771145151   ',' 14171117145151   ',' 14411111455151   ',' 11111111111111   ',
      '  133333333331    ','  111121311111    ','      1231        ','      1231        ',
      '      1231        ','      1111        '];
    sprite.forEach((row,y)=>[...row].forEach((v,x)=>{if(+v){d.fillStyle=colors[v];d.fillRect(x,y,1,1);}}));
    stage.append(button);
    if(!read(welcome)){
      hint=document.createElement('small');hint.textContent='Mail & updates';button.append(hint);
      setTimeout(()=>{if(button.offsetWidth)write(welcome,1);hint?.remove();},8500);
    }
    queueMicrotask(badge);
  }
  async function api(op,fields={},key=FarmTrust.device()){
    if(!key||read(deviceSlot)!==key)throw Error('Device changed. Reopen your mailbox.');
    const {code,body}=await FarmTogether.transport({op,id:'0'.repeat(32),key,...fields});
    if(read(deviceSlot)!==key)throw Error('Device changed. Reopen your mailbox.');
    if(code!==200){
      const error=Error(body?.error||'Couldn’t reach the post office.');
      error.code=code;throw error;
    }
    return body;
  }
  async function signOut(){
    const key=read(deviceSlot);
    leaving=true;clear();
    try{
      // This works before the first inbox fetch and after family-logout.
      if(key)await api('mail-bell',{endpoint:null,signOut:true},key);
    }catch{}finally{
      try{if(webPush()&&key===read(deviceSlot))await detachBrowser(key);}catch{}
      leaving=false;
    }
  }
  function clear(){
    session=null;box=null;pending=null;failed=false;
    if(openNow())closeModal();
    bridge?.configure('',0,false);
    badge();
  }
  function receive(result){
    if(!Array.isArray(result.entries)||!result.code)throw Error('Check your connection and try again.');
    const changed=box&&(box.code!==result.code||box.as!==result.as||box.owner!==result.owner);
    const roster=box&&JSON.stringify(box.reviews)!==JSON.stringify(result.reviews);
    const filtered=box&&JSON.stringify(box.blocked)!==JSON.stringify(result.blocked);
    if(changed)bridge?.configure('',0,false);
    box=result;session=read(deviceSlot);failed=false;
    if(openNow()&&(changed||roster||filtered&&modal.querySelector('[data-post=update]'))){
      // An open review or private letter must not outlive its authority.
      render(false);
      if(changed||roster)toast('Mailbox access changed. Check the address before writing again.');
    }
  }
  function sync(){
    if(leaving)return Promise.resolve();
    if(session&&read(deviceSlot)!==session)clear();
    if(pending)return pending;
    const task=api('mail-sync',{since:0}).then(result=>{
      // A late poll cannot undo a block, sign-out or account switch.
      if(pending===task)receive(result);
    }).catch(()=>{if(pending===task)failed=true;})
      .finally(()=>{if(pending===task){pending=null;badge();}});
    return pending=task;
  }
  function action(root,label,key,fn,active=false){
    const button=document.createElement('button');
    button.type='button';button.className='btn small'+(active?' green':'');
    button.textContent=label;button.dataset.post=key;button.onclick=fn;root.append(button);return button;
  }
  function panel(title,html){
    const page=FarmPage.show(title,'<div class="postbox">'+html+'</div>',[],'postbox');
    return page.querySelector('.postbox');
  }
  function render(mark=true){
    const n=unread();
    const root=panel('Mailbox','<div class="post-actions"></div><div class="post-letters"></div><div class="post-tools"></div>');
    const head=root.firstElementChild,mail=head.nextElementSibling,tools=root.lastElementChild;
    action(head,FarmUpdates.action(),'update',FarmUpdates.quick,FarmUpdates.ready());
    if(!failed&&(box?.owner||box?.people?.length))action(head,'Write a letter','write',()=>compose());
    if(!failed&&senders().length)action(head,box.blocked.length?'Blocked senders · '+box.blocked.length:'Manage senders','senders',()=>manage());
    if(failed){
      const warning=document.createElement('p');warning.textContent='Can’t check for mail right now.';mail.append(warning);
      action(mail,'Try again','retry',open);
    }
    const list=failed?[]:box?.entries||[];
    if(!list.length&&!failed)mail.textContent=box?.blocked?.length?'No letters to show. You can unblock senders above.':
      box?'No letters yet. New mail and app updates will show up here.':'Checking the post…';
    for(const letter of [...list].reverse()){
      const card=document.createElement('article'),title=document.createElement('strong'),stamp=document.createElement('small'),body=document.createElement('p');
      title.textContent=(names[letter.from]||'Ancestral')+(letter.to==='all'?' · to everyone':'');
      stamp.textContent=new Date(letter.at).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
      body.textContent=letter.line;
      card.classList.toggle('fresh',letter.id>last());card.append(title,stamp,body);mail.append(card);
    }
    if(mark&&!failed&&box&&n&&!document.hidden){
      write(readKey+box.code,box.seq);
      if(bridge?.enabled())bridge.configure(session,box.seq,true);
    }
    if(!failed&&box&&(bridge||webPush())){
      const enabled=bridge?bridge.enabled():box.bell&&Notification.permission==='granted';
      action(tools,enabled?'Turn off alerts':'Notify my phone','bell',()=>notifications(enabled));
    }
    if(!FarmLife.visiting)action(tools,'Invite','keys',()=>FarmInvites.picker());
    if(FarmTogether.active())action(tools,'Porch letters','porch',FarmTogether.letters);
    action(tools,'Messages & SMS','sms',()=>FarmAdmin.open('messages'));
    if(!failed&&box){
      const addr=document.createElement('small');
      addr.textContent='Mailbox code · '+box.code;addr.className='post-code';tools.append(addr);
    }
    badge();
  }
  function senders(){
    if(!Array.isArray(box?.blocked))return [];
    const people=new Set([...box.blocked,...box.entries.map(e=>e.from),...box.people]);
    return [...people].filter(k=>k!=='all'&&Object.hasOwn(names,k)&&(k!==box.as||box.blocked.includes(k)));
  }
  function manage(message=''){
    const key=session;
    const root=panel('Mailbox senders',
      '<small>Blocking hides past letters on this device. New letters and announcements from that sender are skipped until you unblock them. App updates still appear.</small>'+
      '<div class="post-actions"></div><small role="status"></small><div class="post-tools"></div>');
    const buttons=root.querySelector('.post-actions'),status=root.querySelector('[role=status]');
    status.textContent=message;
    for(const sender of senders()){
      const blocked=box.blocked.includes(sender);
      action(buttons,(blocked?'Unblock ':'Block ')+names[sender],(blocked?'unblock-':'block-')+sender,async()=>{
        if(!key||key!==FarmTrust.device()||key!==session)return open();
        const controls=root.querySelectorAll('button');
        controls.forEach(b=>b.disabled=true);
        status.textContent='Saving…';
        try{
          const result=await api('mail-block',{sender,blocked:!blocked,mailbox:box.code},key);
          if(session!==key)return;
          receive(result);pending=null;badge();
          if(root.isConnected)manage(names[sender]+(blocked?' unblocked.':' blocked.'));
          else if(openNow()&&modal.querySelector('[data-post=update]'))render(false);
        }catch(e){
          controls.forEach(b=>b.disabled=false);
          status.textContent=e.message;
        }
      });
    }
    action(root.lastElementChild,'Back to mailbox','letters',open,true);
  }
  async function open(){
    if(!FarmFamilyKeys.authorized())return;
    hint?.remove();write(welcome,1);
    if(session&&session!==read(deviceSlot))clear();
    const page=panel('Mailbox','<small>Checking the post…</small>');
    await sync();
    if(page?.isConnected&&openNow())render();
  }
  function compose(to='',line=''){
    if(!box||!session||session!==read(deviceSlot))return clear();
    const key=session,mailbox=box.code,reviews=box.reviews||{};
    const root=panel('Write a letter','<label>To<select aria-label="To"></select></label>'+
      '<input placeholder="16-character mailbox code" aria-label="Mailbox code" maxlength="16" spellcheck="false">'+
      '<label>Letter<textarea rows="5" maxlength="640" placeholder="Write a note…"></textarea></label>'+
      '<small role="status"></small><div class="post-actions"></div>');
    const sel=root.querySelector('select'),field=root.querySelector('input'),body=root.querySelector('textarea');
    for(const k of [...box.people,...(box.owner?['code','all']:[])])sel.add(new Option(names[k]||'Mailbox code',k));
    if(to){sel.value=names[to]?to:'code';if(sel.value==='code')field.value=to;}
    sel.onchange=()=>field.hidden=sel.value!=='code';sel.onchange();body.value=line;
    action(root.lastElementChild,'Review','review',()=>{
      const dest=sel.value==='code'?field.value.trim().toLowerCase():sel.value,msg=body.value.trim();
      if(!root.isConnected||key!==session||key!==read(deviceSlot)||mailbox!==box?.code)return clear();
      const code=sel.value==='code',approval=reviews[dest];
      if(!msg||!(code?/^[a-f0-9]{16}$/.test(dest):Object.hasOwn(names,dest))){
        root.querySelector('small').textContent='Choose an address and write a letter.';return;
      }
      if(!code&&dest!=='all'&&!approval){
        root.querySelector('small').textContent='Reopen the mailbox to check this recipient.';return;
      }
      const nonce=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
      const rev=panel('To '+(names[dest]||dest),'<article><p></p></article><small role="status"></small><div class="post-actions"></div>');
      rev.querySelector('p').textContent=msg;
      const status=rev.querySelector('small');
      if(dest==='all')status.textContent='This announcement goes to all mailboxes that allow your letters.';
      const send=action(rev.lastElementChild,dest==='all'?'Send to everyone':'Send letter','send',async()=>{
        send.disabled=edit.disabled=true;status.textContent='Sending…';
        try{
          if(!rev.isConnected||session!==key||key!==read(deviceSlot)||box?.code!==mailbox)return clear();
          await api('mail-send',{to:dest,nonce,line:msg,mailbox,approval},key);
          if(rev.isConnected){open();toast('Letter sent.');}
        }catch(e){
          if(rev.isConnected&&[403,409].includes(e.code)){open();toast(e.message);return;}
          send.disabled=edit.disabled=false;status.textContent=e.message;
        }
      },true);
      const edit=action(rev.lastElementChild,'Edit','edit',()=>compose(dest,msg));
    },true);
    action(root.lastElementChild,'Cancel','cancel',open);
  }
  const marker=reg=>new URL('./mail-bell',reg.scope).href;
  const pushKey=key=>Uint8Array.from(atob(key.replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0));
  const matches=(sub,bytes)=>sub&&new Uint8Array(sub.options.applicationServerKey).join()===bytes.join();
  async function detachBrowser(device){
    const reg=await navigator.serviceWorker.getRegistration();
    if(!reg)return;
    const cache=await caches.open('ancestral-mail-push'),mark=await cache.match(marker(reg));
    if(!mark)return;
    const stored=await mark.text(),sub=await reg.pushManager.getSubscription();
    // Old installations marked the channel with just "on". Never remove
    // the porch subscription if the old marker survived a channel switch.
    const key=stored==='on'?(await api('mail-key',{},device)).public:stored;
    if(device!==read(deviceSlot))return;
    if(matches(sub,pushKey(key)))await sub.unsubscribe();
    await cache.delete(marker(reg));
  }
  async function notifications(enabled){
    const device=session,mailbox=box?.code;
    const current=()=>device&&device===session&&device===read(deviceSlot)&&mailbox===box?.code;
    if(!current())return clear();
    if(bridge){
      bridge.configure(device,last(),!enabled);
      return;
    }
    try{
      if(!enabled&&await Notification.requestPermission()!=='granted')throw Error('Allow notifications in your browser settings to hear the post.');
      const reg=await navigator.serviceWorker.ready,manager=reg.pushManager,old=await manager.getSubscription();
      const cache=await caches.open('ancestral-mail-push');
      const key=(await api('mail-key',{},device)).public;
      const publicKey=pushKey(key),ours=matches(old,publicKey);
      if(!current())return;
      if(enabled){
        await api('mail-bell',{endpoint:null,mailbox},device);
        if(ours&&current())await old.unsubscribe();
        if(current())await cache.delete(marker(reg));
      }else{
        if(old&&!ours){
          if(!confirm('Replace the porch bell on this browser with mailbox notifications?'))return;
          await old.unsubscribe();
        }
        const sub=await manager.subscribe({userVisibleOnly:true,applicationServerKey:publicKey});
        if(!current())return;
        await api('mail-bell',{endpoint:sub.endpoint,mailbox},device);
        if(current())await cache.put(marker(reg),new Response(key));
      }
      if(current()&&openNow())open();
    }catch(e){toast(e.message);}
  }
  window.addEventListener('ancestral-mail-change',()=>{if(openNow()&&modal.querySelector('[data-post="bell"]'))render();});
  function poll(){
    if(!FarmFamilyKeys.authorized())return;
    if(document.hidden||navigator.onLine===false||!(window.PorchNative||location.protocol==='https:'||location.hostname==='localhost'))return;
    sync();
  }
  window.addEventListener('storage',e=>{if((!e.key||e.key===deviceSlot)&&session!==read(deviceSlot))clear();badge();});
  window.addEventListener('load',()=>{
    if(location.hash==='#mail'){history.replaceState(null,'',location.pathname);open();}
    navigator.serviceWorker?.addEventListener('message',e=>{if(e.data==='mail-open')open();});
    setTimeout(poll,2500);setInterval(poll,60000);
    document.addEventListener('visibilitychange',poll);window.addEventListener('online',poll);
  },{once:true});
  return {mount,open,sync,badge,clear,signOut};
})();
