/* The postbox travels with this installation. Never store mail, credentials
   or notification endpoints in a saved game or multiplayer snapshots. */
'use strict';
window.FarmMail=(()=>{
  const names={jason:'Jason',ramya:'Ramya',mei:'Mei',all:'Everyone'};
  const bridge=window.AncestralMail,readKey='ancestral.mailbox.seen.',welcome='ancestral.mailbox.found';
  const webPush=()=>location.protocol==='https:'&&'Notification' in window&&'PushManager' in window&&navigator.serviceWorker;
  let box,session,pending,failed=false,hint;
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
  async function api(op,fields={}){
    const key=FarmTrust.device();
    const {code,body}=await FarmTogether.transport({op,id:'0'.repeat(32),key,...fields});
    if(read('ancestral.family-device.v1')!==key)throw Error('Device changed. Reopen your mailbox.');
    if(code!==200)throw Error(body?.error||'Couldn’t reach the post office.');
    return body;
  }
  async function signOut(){
    if(box?.bell&&webPush()){
      try{await api('mail-bell',{endpoint:null});}catch{}
    }
    clear();
  }
  function clear(){
    session=null;box=null;pending=null;failed=false;
    if(bridge?.enabled())bridge.configure('',0,false);
    badge();
  }
  function sync(){
    if(pending)return pending;
    if(session&&read('ancestral.family-device.v1')!==session)clear();
    const run=async()=>{
      try{
        const result=await api('mail-sync',{since:0});
        if(!Array.isArray(result.entries)||!result.code)throw Error();
        if(box?.as&&!result.as&&bridge?.enabled())bridge.configure('',0,false);
        box=result;session=read('ancestral.family-device.v1');failed=false;
      }catch{failed=true;}
      finally{pending=null;badge();}
    };
    return pending=run();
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
    if(box?.owner||box?.people?.length)action(head,'Write a letter','write',()=>compose());
    if(failed){
      const warning=document.createElement('p');warning.textContent='Can’t check for mail right now.';mail.append(warning);
      action(mail,'Try again','retry',open);
    }
    const list=box?.entries||[];
    if(!list.length&&!failed)mail.textContent=box?'No letters yet. New mail and app updates will show up here.':'Checking the post…';
    for(const letter of [...list].reverse()){
      const card=document.createElement('article'),title=document.createElement('strong'),stamp=document.createElement('small'),body=document.createElement('p');
      title.textContent=(names[letter.from]||'Ancestral')+(letter.to==='all'?' · to everyone':'');
      stamp.textContent=new Date(letter.at).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
      body.textContent=letter.line;
      card.classList.toggle('fresh',letter.id>last());card.append(title,stamp,body);mail.append(card);
    }
    if(mark&&box&&n&&!document.hidden){
      write(readKey+box.code,box.seq);
      if(bridge?.enabled())bridge.configure(session,box.seq,true);
    }
    if(box&&(bridge||webPush())){
      const enabled=bridge?bridge.enabled():box.bell&&Notification.permission==='granted';
      action(tools,enabled?'Turn off alerts':'Notify my phone','bell',()=>notifications(enabled));
    }
    if(!FarmLife.visiting)action(tools,'Keys & invitations','keys',()=>FarmFamilyKeys.open());
    if(FarmTogether.active())action(tools,'Porch letters','porch',FarmTogether.letters);
    action(tools,'Messages & SMS','sms',()=>FarmAdmin.open('messages'));
    if(box){
      const addr=document.createElement('small');
      addr.textContent='Mailbox code · '+box.code;addr.className='post-code';tools.append(addr);
    }
    badge();
  }
  async function open(){
    hint?.remove();write(welcome,1);
    if(session&&session!==read('ancestral.family-device.v1'))clear();
    render(false);
    const page=modal.querySelector('.postbox');
    await sync();
    if(page?.isConnected&&openNow())render();
  }
  function compose(to='',line=''){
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
      if(!(names[dest]||/^[a-f0-9]{16}$/.test(dest))||!msg){
        root.querySelector('small').textContent='Choose an address and write a letter.';return;
      }
      const nonce=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
      const rev=panel('To '+(names[dest]||dest),'<article><p></p></article><small role="status"></small><div class="post-actions"></div>');
      rev.querySelector('p').textContent=msg;
      const status=rev.querySelector('small');
      if(dest==='all')status.textContent='Everyone with Ancestral will receive this announcement.';
      const send=action(rev.lastElementChild,dest==='all'?'Send to everyone':'Send letter','send',async()=>{
        send.disabled=edit.disabled=true;status.textContent='Sending…';
        try{
          await api('mail-send',{to:dest,nonce,line:msg});
          if(rev.isConnected){open();toast('Letter sent.');}
        }catch(e){send.disabled=edit.disabled=false;status.textContent=e.message;}
      },true);
      const edit=action(rev.lastElementChild,'Edit','edit',()=>compose(dest,msg));
    },true);
    action(root.lastElementChild,'Cancel','cancel',open);
  }
  const marker=reg=>new URL('./mail-bell',reg.scope).href;
  async function notifications(enabled){
    if(bridge){
      bridge.configure(session,last(),!enabled);
      return;
    }
    try{
      if(!enabled&&await Notification.requestPermission()!=='granted')throw Error('Allow notifications in your browser settings to hear the post.');
      const reg=await navigator.serviceWorker.ready,manager=reg.pushManager,old=await manager.getSubscription();
      const cache=await caches.open('ancestral-mail-push');
      const key=(await api('mail-key')).public;
      const publicKey=Uint8Array.from(atob(key.replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0));
      const ours=old&&new Uint8Array(old.options.applicationServerKey).join()===publicKey.join();
      if(enabled){
        await api('mail-bell',{endpoint:null});
        if(ours)await old.unsubscribe();
        await cache.delete(marker(reg));
      }else{
        if(old&&!ours){
          if(!confirm('Replace the porch bell on this browser with mailbox notifications?'))return;
          await old.unsubscribe();
        }
        const sub=await manager.subscribe({userVisibleOnly:true,applicationServerKey:publicKey});
        await api('mail-bell',{endpoint:sub.endpoint});
        await cache.put(marker(reg),new Response('on'));
      }
      if(openNow())open();
    }catch(e){toast(e.message);}
  }
  window.addEventListener('ancestral-mail-change',()=>{if(openNow()&&modal.querySelector('[data-post="bell"]'))render();});
  function poll(){
    if(document.hidden||navigator.onLine===false||!(window.PorchNative||location.protocol==='https:'||location.hostname==='localhost'))return;
    sync();
  }
  window.addEventListener('storage',e=>{if(e.key==='ancestral.family-device.v1'&&session!==e.newValue)clear();badge();});
  window.addEventListener('load',()=>{
    if(location.hash==='#mail'){history.replaceState(null,'',location.pathname);open();}
    navigator.serviceWorker?.addEventListener('message',e=>{if(e.data==='mail-open')open();});
    setTimeout(poll,2500);setInterval(poll,60000);
    document.addEventListener('visibilitychange',poll);window.addEventListener('online',poll);
  },{once:true});
  return {mount,open,sync,badge,clear,signOut};
})();
