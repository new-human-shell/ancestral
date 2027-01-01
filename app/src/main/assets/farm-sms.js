/* The real phone's text messages stay in its SMS provider. Drafts live only
   for this visit to the app. Neither messages nor drafts enter a game save. */
'use strict';
window.FarmSMS=(()=>{
  const phoneKey=phone=>FarmPhoneNumbers.normalize(phone);
  const address=phone=>String(phone||'').trim().replace(/[().\s-]/g,'');
  const dialable=phone=>/^\+?\d{3,15}$/.test(address(phone));
  const people=()=>window.FarmPeople?.list?.().filter(p=>p.phone)||[];
  const active=()=>modal.open&&modal.querySelector('.carrier-sms');
  const allowed=()=>FarmFamilyKeys.authorized()&&!FarmLife.visiting&&!window.FarmNameless?.active;
  const android=()=>typeof native?.sendSms==='function';
  const apple=()=>native?.platform==='ios';
  function access(){
    try{return JSON.parse(native.smsAccess())||{};}catch{return {};}
  }
  const time=at=>new Date(at).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
  const day=at=>new Date(at).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
  const stamp=at=>day(at)===day(Date.now())?time(at):day(at);
  function node(tag,cls,text){
    const el=document.createElement(tag);el.className=cls;
    if(text!=null)el.textContent=text;
    return el;
  }
  function button(cls,label,action){
    const el=node('button',cls,label);
    el.type='button';el.onclick=action;return el;
  }
  function avatar(p){
    const initials=p.name?Array.from(p.name)[0]?.toUpperCase():String(p.phone).slice(-2);
    const face=node('span','carrier-face',initials);
    if(/^data:image\/(?:png|jpeg|webp);base64,/i.test(p.photo||'')){
      const photo=node('img','');photo.alt='';photo.src=p.photo;
      face.replaceChildren(photo);
    }
    face.setAttribute('aria-hidden','true');return face;
  }
  function page(html,refresh){
    const seat=FarmFamilyKeys.seat();
    const root=FarmPage.show('SMS','<section class="carrier-sms">'+html+'</section>',[],'sms').firstElementChild;
    root.current=()=>root.isConnected&&modal.open&&allowed()&&seat===FarmFamilyKeys.seat();
    root.update=()=>{
      if(!root.isConnected||!modal.open||document.hidden)return;
      if(!root.current()){closeModal();return;}
      refresh();
    };
    root.closest('form').addEventListener('farm-resume',root.update);
    return root;
  }
  function settings(panel,g){
    const {words}=FarmGrug;
    panel.replaceChildren();
    if(!android()){
      panel.textContent=apple()?words('Write here. Messages shows texts and alerts.','Compose here. Messages handles incoming texts and alerts.'):
        words('Send with your text app.','This browser opens your messaging app to send a text.');
      return;
    }
    if(g.roleHeld&&g.alerts===false&&native.smsSettings)
      panel.append(button('carrier-link',words('Allow text alerts','Allow SMS alerts in Settings'),()=>native.smsSettings()));
    if(!g.read)panel.append(button('carrier-link',words('Show old texts','Show phone history'),()=>native.requestSms('read')));
    if(!g.send)panel.append(button('carrier-link',words('Let app send texts','Allow sending'),()=>native.requestSms('send')));
    if(g.roleAvailable&&!g.roleHeld&&native.requestSmsRole){
      const detail=node('details','');
      detail.append(node('summary','',words('Main text app','Default SMS app')),
        node('small','',words('Get pixel alerts even with game closed. Use another app for photos, group texts and RCS.',
          'Receive SMS notifications even when Ancestral is closed. Photo and group MMS and RCS need a compatible app.')),
        button('carrier-link',words('Use Ancestral for texts','Make Ancestral my SMS app'),()=>native.requestSmsRole()));
      panel.append(detail);
    }
    if((!g.read||!g.send)&&native.smsSettings)
      panel.append(button('carrier-link',words('Phone settings','SMS settings'),()=>native.smsSettings()));
  }
  function inbox(drafts=new Map(),initial=''){
    const root=page(
      '<div class="carrier-tools"><input type="search" maxlength="100" placeholder="Name or number" autocomplete="off" aria-label="Name or phone number">'+
      '<button type="button" class="carrier-import">Import</button></div>'+
      '<div class="carrier-options"></div><div class="carrier-rows" aria-label="SMS conversations"></div>',refresh);
    const query=root.querySelector('input'),list=root.querySelector('.carrier-rows');
    const importer=root.querySelector('.carrier-import');
    importer.onclick=()=>FarmPeople.importContacts();
    let recent=[],contacts=[],error='';
    function refresh(){
      const grants=access();
      importer.hidden=!window.FarmPeople?.importContacts;
      settings(root.querySelector('.carrier-options'),grants);
      contacts=people();recent=[];error='';
      if(grants.read&&native?.smsSenders)try{
        const result=JSON.parse(native.smsSenders());
        if(!Array.isArray(result))throw Error();
        recent=result;
      }catch{error='Couldn’t load your SMS history. Check SMS access in Settings.';}
      draw();
    }
    function draw(){
      const term=query.value.trim(),needle=term.toLowerCase(),digits=address(term),seen=new Set();
      const byPhone=new Map(contacts.map(p=>[phoneKey(p.phone),p]));
      const out=document.createDocumentFragment();
      const next=p=>{if(!root.current())return;FarmNavigation.push();thread(p,drafts,initial);};
      if(error)out.append(node('small','carrier-help',error));
      let matches=0;
      function row(p,message){
        const key=phoneKey(p.phone),name=p.name||p.phone;
        if(seen.has(key))return;
        if(needle&&!name.toLowerCase().includes(needle)&&!p.phone.includes(needle)&&
          !key.includes(digits||needle)&&!String(message?.preview||'').toLowerCase().includes(needle))return;
        const chat=button('carrier-row',null,()=>next(p));
        const copy=node('span','carrier-copy'),top=node('span','carrier-label');
        top.append(node('strong','',name));
        if(message)top.append(node('time','',stamp(message.time)));
        else if(p.favorite)top.append(node('span','carrier-star','★'));
        const draft=drafts.get(key);
        copy.append(top,node('span','carrier-preview',draft?'Draft · '+draft:
          message?.preview?((message.type===1?'':'You · ')+message.preview):p.phone));
        chat.append(avatar(p),copy);
        if(message?.unread){const dot=node('span','carrier-dot');dot.setAttribute('aria-label','Unread');chat.append(dot);}
        seen.add(key);out.append(chat);matches++;
      }
      if(dialable(term)){
        const p=byPhone.get(phoneKey(term))||{phone:digits};
        out.append(button('carrier-new','Text '+(p.name||p.phone),()=>next(p)));
      }
      for(const m of recent)if(m.phone)row(byPhone.get(phoneKey(m.phone))||{phone:m.phone},m);
      for(const p of contacts)row(p);
      if(!matches&&!dialable(term))out.append(node('p','carrier-help',term?'No matches. Enter a phone number.':'Enter a phone number above or import contacts.'));
      list.replaceChildren(out);
    }
    query.oninput=()=>{draw();list.scrollTop=0;};
    query.onkeydown=e=>{
      if(e.key==='Enter'&&!e.isComposing){e.preventDefault();list.querySelector('button')?.click();}
    };
    root.update();
  }
  function thread(person,drafts,initial){
    const phone=person.phone,key=phoneKey(phone);
    const root=page(
      '<div class="carrier-who"></div><div class="carrier-log" role="log" aria-label="Text messages"></div>'+
      '<small class="carrier-status" role="status"></small>'+
      '<div class="carrier-composer"><textarea aria-label="Text message" rows="1" placeholder="Text message" maxlength="6000" dir="auto"></textarea>'+
      '<button type="button" class="carrier-send">Send</button></div>',refresh);
    const head=root.querySelector('.carrier-who'),log=root.querySelector('.carrier-log');
    const draft=root.querySelector('textarea'),send=root.querySelector('.carrier-send'),status=root.querySelector('[role=status]');
    const label=node('span','carrier-copy');
    label.append(node('strong','',person.name||phone));
    if(person.name)label.append(node('small','',phone));
    head.append(avatar(person),label);
    if(!dialable(phone))root.querySelector('.carrier-composer').hidden=true;
    draft.value=drafts.get(key)??initial;
    draft.oninput=()=>{drafts.set(key,draft.value);status.textContent='';updateButton();};
    function updateButton(){
      const direct=android(),grant=access();
      send.disabled=!draft.value.trim()||(!direct&&!native?.openSms);
      send.textContent=direct?(grant.send?'Send':'Allow SMS'):apple()?'Continue':'Open SMS app';
    }
    let last='',started=false;
    function refresh(){
      updateButton();
      const g=access(),out=document.createDocumentFragment();
      const tail=!started||log.scrollHeight-log.clientHeight-log.scrollTop<50;
      let messages=[];
      if(android()&&g.read){
        try{
          messages=JSON.parse(native.thread(phone));
          if(!Array.isArray(messages))throw Error();
        }catch{
          messages=[];out.append(node('small','carrier-help','Couldn’t read your text history.'));
        }
      }else{
        const options=node('div','carrier-options');
        settings(options,g);out.append(options);
      }
      let today='';
      for(const entry of messages.reverse()){
        const date=day(entry.time);
        if(today!==date){today=date;out.append(node('time','carrier-date',date));}
        const mine=entry.type!==1;
        const bubble=node('div','carrier-bubble'+(mine?' mine':'')+(entry.type===5?' failed':''));
        const body=node('span','',entry.body);body.dir='auto';
        const flag=({2:'Sent',4:'Sending…',5:'Failed',6:'Queued'})[entry.type];
        bubble.append(body,node('time','',time(entry.time)+(flag?' · '+flag:'')));
        if(entry.type===5)bubble.append(button('carrier-retry','Edit and retry',()=>{
          if(draft.value&&draft.value!==entry.body){status.textContent='Finish your draft first.';return;}
          draft.value=entry.body;draft.oninput();draft.focus();
        }));
        out.append(bubble);
      }
      if(!messages.length&&!out.childNodes.length)out.append(node('small','carrier-help','No texts yet.'));
      const changed=last!==JSON.stringify(messages);
      last=JSON.stringify(messages);
      const before=log.scrollTop;
      log.replaceChildren(out);
      if(tail&&messages.length)log.scrollTop=log.scrollHeight;
      else if(started)log.scrollTop=before;
      started=true;
      if(g.roleHeld&&g.read&&messages.length&&changed)native.markSmsRead?.(phone);
      if(!dialable(phone))status.textContent='This sender doesn’t accept replies.';
    }
    function clear(){
      draft.value='';drafts.delete(key);updateButton();
    }
    send.onclick=e=>{
      if(!e.isTrusted||!root.current()||!dialable(phone)||document.hidden)return;
      const text=draft.value;
      if(!text.trim())return;
      if(!android()){
        root.composed=result=>{
          if(result==='sent'&&draft.value===text)clear();
          if(result==='failed')status.textContent='Couldn’t send. Your draft is still here.';
          root.composed=null;
        };
        native?.openSms?.(address(phone),text);return;
      }
      const g=access();
      if(!g.send){native.requestSms('send');return;}
      send.disabled=true;
      let result;
      try{result=native.sendSms(address(phone),text);}
      catch{result='Couldn’t send this text. Check SMS access in Settings.';}
      if(result!=='Submitted to Android'){
        status.textContent=result||'Check the SIM and SMS permissions.';updateButton();return;
      }
      clear();
      status.textContent=g.read?'':'Queued for sending';
      log.scrollTop=log.scrollHeight;
      root.update();
    };
    root.update();
  }
  function open(person,initial=''){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    if(!allowed())return toast('Open SMS from your own phone.');
    if(active())FarmNavigation.push();
    if(typeof person==='string')person={phone:person};
    const drafts=new Map();
    if(!person?.phone)return inbox(drafts,initial);
    const match=people().find(p=>phoneKey(p.phone)===phoneKey(person.phone));
    thread(match||person,drafts,initial);
  }
  window.addEventListener('ancestral-sms-changed',()=>active()?.update?.());
  return {open,active:()=>!!active(),composeResult:result=>active()?.composed?.(result)};
})();
