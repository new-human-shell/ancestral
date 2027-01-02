/* SMS history stays with the carrier provider. A private local draft per
   player and phone number survives a restart and never enters a game save. */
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
  const {node,button,when}=FarmInbox;
  function avatar(p){
    const initials=p.name?Array.from(p.name)[0]?.toUpperCase():String(p.phone).slice(-2);
    const face=node(null,'span','carrier-face',initials);
    if(/^data:image\/(?:png|jpeg|webp);base64,/i.test(p.photo||'')){
      const photo=node(null,'img');photo.alt='';photo.src=p.photo;
      face.replaceChildren(photo);
    }
    face.setAttribute('aria-hidden','true');return face;
  }
  function page(html,refresh){
    const session=()=>FarmJoin.current()?.key||localStorage.getItem('ancestral.family-device.v1');
    const seat=FarmFamilyKeys.seat(),key=session();
    const root=FarmPage.show('SMS','<section class="carrier-sms em-app">'+html+'</section>',[],'sms').firstElementChild;
    root.current=()=>root.isConnected&&modal.open&&allowed()&&seat===FarmFamilyKeys.seat()&&key===session();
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
      button(panel,words('Allow text alerts','Allow SMS alerts in Settings'),()=>native.smsSettings());
    if(!g.read)button(panel,words('Show old texts','Show phone history'),()=>native.requestSms('read'));
    if(!g.send)button(panel,words('Let app send texts','Allow sending'),()=>native.requestSms('send'));
    if(g.roleAvailable&&!g.roleHeld&&native.requestSmsRole){
      const detail=node(panel,'details');
      node(detail,'summary','',words('Main text app','Default SMS app'));
      node(detail,'small','',words('Get pixel alerts even with game closed. Use another app for photos, group texts and RCS.',
          'Receive SMS notifications even when Ancestral is closed. Photo and group MMS and RCS need a compatible app.'));
      button(detail,words('Use Ancestral for texts','Make Ancestral my SMS app'),()=>native.requestSmsRole());
    }
    if((!g.read||!g.send)&&native.smsSettings)
      button(panel,words('Phone settings','SMS settings'),()=>native.smsSettings());
  }
  // Android keeps message history. Only opaque conversation IDs are starred
  // locally, in the current player's private address book.
  function inbox(drafts,initial){
    const root=page('',refresh);
    root.classList.add('em-inbox');
    const book=FarmCards.bookKey(),slot=book+'.private-sms-stars';
    let stars=new Set();
    if(book)try{stars=new Set(JSON.parse(localStorage.getItem(slot)||'[]'));}catch{}
    let world='new',folder='All texts',limit=40,request=0,waiting=false;
    let query,filters,list,folderButton,grants={},recent=[],contacts=new Map(),joined=new Map(),error='';
    const modeFor=key=>world==='old'?'old':joined.has(key)?'joined':'new';
    function layout(){
      root.replaceChildren();
      FarmInbox.tabs(root,'SMS','sms',world,key=>{
        world=key;folder='All texts';limit=40;layout();refresh(false);
      });
      const tools=node(root,'div','em-tools');
      folderButton=button(tools,folder+' ▾',folders,'em-folder');
      button(tools,'Refresh',root.update);
      button(tools,'Compose',()=>pick(query.value),'em-main');
      const find=node(root,'div','em-find carrier-tools');
      query=node(find,'input');
      query.type='search';query.maxLength=100;query.placeholder='Search texts';query.autocomplete='off';
      query.setAttribute('aria-label','Search name, number or text');
      filters=node(find,'select');
      filters.setAttribute('aria-label','Show conversations');
      for(const [value,label] of [['','All'],['unread','Unread'],['starred','Starred']])
        node(filters,'option','',label).value=value;
      list=node(root,'div','em-list carrier-rows');
      list.id='sms-messages';list.setAttribute('role','tabpanel');list.setAttribute('aria-labelledby','sms-'+world);
      const profile=node(root,'div','em-profile');
      button(profile,'SMS settings',options,'em-account');
      if(window.FarmPeople?.importContacts)
        button(profile,'Import contacts',()=>FarmPeople.importContacts(),'carrier-import');
      query.oninput=filters.onchange=()=>{limit=40;draw();list.scrollTop=0;};
      query.onkeydown=e=>{
        if(e.key==='Enter'&&!e.isComposing){e.preventDefault();list.querySelector('button')?.click();}
      };
    }
    function options(){
      FarmNavigation.push();
      const panel=page('<h3>SMS settings</h3><div class="carrier-options"></div>',()=>{
        const g=access(),box=panel.querySelector('.carrier-options');
        settings(box,g);
        if(android()&&g.send&&g.read){
          node(box,'p','em-info',g.roleHeld&&g.alerts?'Text alerts are on.':'You can read and send texts.');
          if(native.smsSettings)button(box,'Phone settings',()=>native.smsSettings());
        }
      });
      panel.update();
    }
    function folders(){
      FarmNavigation.push();
      const pageEl=page('<h3>Conversations</h3><div class="em-folders"></div>',()=>{});
      for(const label of ['All texts','Contacts','Unknown','Drafts']){
        button(pageEl.querySelector('.em-folders'),label,()=>{
          folder=label;folderButton.textContent=label+' ▾';
          query.value=filters.value='';limit=40;
          FarmNavigation.pop();list.scrollTop=0;
        },folder===label?'em-main':'');
      }
    }
    function pick(initialQuery){
      if(android())FarmNavigation.push();else FarmNavigation.replace();
      const chooser=page('<h3>New text</h3><div class="em-tools carrier-picker"><input type="search" maxlength="100" autocomplete="off" placeholder="Name or number" aria-label="Name or number"></div><div class="em-list"></div>',show);
      chooser.classList.add('carrier-choose');
      const field=chooser.querySelector('input'),items=chooser.querySelector('.em-list');
      field.value=initialQuery;
      if(window.FarmPeople?.importContacts)button(chooser.querySelector('.carrier-picker'),'Import',()=>FarmPeople.importContacts(),'carrier-import');
      field.oninput=()=>{show();items.scrollTop=0;};
      field.onkeydown=e=>{
        if(e.key==='Enter'&&!e.isComposing){e.preventDefault();items.querySelector('button')?.click();}
      };
      function show(){
        const choices=new Map(joined);
        for(const p of people())choices.set(phoneKey(p.phone),p);
        const term=field.value.trim();
        items.replaceChildren();
        const choose=p=>{if(chooser.current()){FarmNavigation.push();thread(p,drafts,initial,modeFor(phoneKey(p.phone)));}};
        if(dialable(term))newNumber(items,term,choices,choose);
        for(const key of drafts.keys())if(!choices.has(key))choices.set(key,{phone:key});
        for(const [key,p] of choices){
          if(!matches(p,term))continue;
          const item=node(items,'div','em-row');
          const select=button(item,'',()=>choose(p),'em-message');
          select.append(avatar(p));
          node(select,'strong','',p.name||p.phone);
          if(p.favorite)node(select,'time','','★');
          node(select,'span','em-subject',drafts.get(key)?'Draft · '+drafts.get(key):p.phone);
        }
        if(!items.childElementCount)node(items,'p','em-empty',term?'No matches. Enter a phone number.':'Enter a phone number or import contacts.');
      }
      chooser.update();field.focus();
    }
    function refresh(reload=true){
      if(!root.current())return;
      const token=++request;
      // Both worlds share one provider snapshot. Switching tabs is local.
      if(reload){
        grants=access();recent=[];error='';
        contacts=new Map(people().map(p=>[phoneKey(p.phone),p]));
        if(grants.read&&native?.smsSenders)try{
          const result=JSON.parse(native.smsSenders());
          if(!Array.isArray(result))throw Error();
          recent=result;
        }catch{error='Couldn’t load your SMS history. Check SMS settings.';}
      }
      waiting=world==='new'&&grants.read&&!error;
      draw();
      if(!waiting)return;
      FarmCards.joinedPhones().catch(()=>[]).then(rows=>{
        if(token!==request||!root.current())return;
        joined=new Map(rows.map(p=>[phoneKey(p.phone),p]));
        waiting=false;draw();
      });
    }
    function matches(p,term,preview=''){
      const needle=term.toLowerCase();
      return !needle||String(p.name||'').toLowerCase().includes(needle)||
        p.phone.includes(needle)||phoneKey(p.phone).includes(address(term)||needle)||
        preview.toLowerCase().includes(needle);
    }
    function newNumber(parent,term,choices,choose){
      const p=choices.get(phoneKey(term))||{phone:address(term)};
      button(parent,'Text '+(p.name||p.phone),()=>choose(p),'carrier-new em-wide');
    }
    function draw(){
      const term=query.value.trim(),filter=filters.value,scroll=list.scrollTop;
      const out=document.createDocumentFragment();
      const next=(p,mode=modeFor(phoneKey(p.phone)),id='')=>{
        if(!root.current())return;
        FarmNavigation.push();thread(p,drafts,initial,mode,id);
      };
      if(dialable(term))newNumber(out,term,contacts,next);
      if(error)node(out,'p','em-empty',error);
      else if(!grants.read){
        const empty=node(out,'div','em-empty');
        node(empty,'strong','','See your texts here.');
        button(empty,FarmGrug.words('Show my texts','Show phone history'),()=>native.requestSms('read'),'em-wide');
      }else{
        const choices=[],seen=new Set();
        for(const row of recent){
          if(!row.phone)continue;
          const key=phoneKey(row.phone),member=joined.get(key);
          const mode=modeFor(key);
          // Use the newest *qualifying* message for preview, ordering, search
          // and unread state. Never surface a newer unrelated text in its place.
          const m=mode==='old'?row:mode==='joined'?row.latestJoined||(
            row.type===1?row:row.latestNew):row.latestNew;
          if(!m)continue;
          const contact=contacts.get(key)||member,p=contact||{phone:row.phone};
          const id=String(row.threadId??''),draft=drafts.get(key);
          if(folder==='Contacts'&&!contact||folder==='Unknown'&&contact||folder==='Drafts'&&!draft)continue;
          if(filter==='unread'&&!m.unread||filter==='starred'&&!stars.has(id))continue;
          if(!matches(p,term,m.preview||'')&&!draft?.toLowerCase().includes(term.toLowerCase()))continue;
          choices.push({p,m,mode,id,draft});seen.add(key);
        }
        if(folder==='Drafts'&&!filter)for(const [key,draft] of drafts){
          if(!draft||seen.has(key))continue;
          const p=contacts.get(key)||joined.get(key)||{phone:key};
          if(matches(p,term,draft))choices.push({p,m:{},mode:modeFor(key),id:'',draft});
        }
        choices.sort((a,b)=>(b.m.time||0)-(a.m.time||0));
        for(const {p,m,mode,id,draft} of choices.slice(0,limit)){
          const sent=m.type>1,name=p.name||p.phone;
          const item=node(out,'div','em-row'+(m.unread?' em-new':'')+(sent?' em-sent':''));
          const chat=button(item,'',()=>next(p,mode,id),'em-message carrier-row');
          const icon=node(chat,'span','carrier-icon'+(m.unread?' carrier-dot':''));
          icon.setAttribute('aria-hidden','true');
          node(chat,'strong','',name);node(chat,'time','',when(m.time));
          const preview=draft?'Draft · '+draft:(sent?'You · ':'')+(m.preview||'');
          node(chat,'span','em-subject carrier-preview',preview);
          if(m.unread)chat.setAttribute('aria-label','Unread, '+name+', '+preview);
          if(id&&book)FarmInbox.star(item,stars.has(id),()=>{
            if(!root.current()||book!==FarmCards.bookKey())return;
            const updated=new Set(stars);
            if(!updated.delete(id))updated.add(id);
            try{localStorage.setItem(slot,JSON.stringify([...updated]));stars=updated;draw();}
            catch{toast('Couldn’t save your star.');}
          });
        }
        if(choices.length>limit)button(out,'Older messages',()=>{limit+=40;draw();},'em-wide');
        if(!out.childElementCount){
          const empty=node(out,'div','em-empty');
          if(waiting)node(empty,'p','','Checking texts…');
          else if(term||filter||folder!=='All texts')node(empty,'p','','No matches.');
          else if(world==='new'){
            node(empty,'strong','','No texts here yet.');
            node(empty,'p','','Texts you send here, replies and texts from your Ancestral contacts show up here.');
          }else node(empty,'p','','No texts here yet.');
        }
      }
      list.replaceChildren(out);list.scrollTop=scroll;
    }
    if(!android())return pick('');
    layout();root.update();
  }
  function thread(person,drafts,initial,mode='old',threadId=''){
    const phone=person.phone,key=phoneKey(phone);
    const root=page(
      '<div class="carrier-who"></div><div class="carrier-log" role="log" aria-label="Text messages"></div>'+
      '<small class="carrier-status" role="status"></small>'+
      '<div class="carrier-composer"><textarea aria-label="Text message" rows="1" placeholder="Text message" maxlength="6000" dir="auto"></textarea>'+
      '<button type="button" class="carrier-send em-main">Send</button></div>',refresh);
    root.classList.add('carrier-thread');
    const head=root.querySelector('.carrier-who'),log=root.querySelector('.carrier-log');
    const draft=root.querySelector('textarea'),send=root.querySelector('.carrier-send'),status=root.querySelector('[role=status]');
    head.append(avatar(person));
    const label=node(head,'span','carrier-copy');
    node(label,'strong','',person.name||phone);
    if(person.name)node(label,'small','',phone);
    if(!dialable(phone))root.querySelector('.carrier-composer').hidden=true;
    draft.value=drafts.get(key)??initial;
    draft.oninput=()=>{
      if(!root.current())return;
      if(draft.value)drafts.set(key,draft.value);else drafts.delete(key);
      status.textContent='';drafts.save();updateButton();
    };
    function updateButton(){
      const direct=android(),grant=access();
      send.disabled=!draft.value.trim()||(!direct&&!native?.openSms);
      send.textContent=direct?(grant.send?'Send':'Allow SMS'):apple()?'Continue':'Open SMS app';
    }
    let last='',started=false,pages=1;
    function refresh(older=false){
      updateButton();
      const g=access(),out=document.createDocumentFragment();
      const tail=!started||log.scrollHeight-log.clientHeight-log.scrollTop<50;
      let messages=[];
      if(android()&&g.read){
        try{
          if(native.smsThreadPage){
            let before='';
            for(let i=0;i<pages;i++){
              const batch=JSON.parse(native.smsThreadPage(phone,mode,before,threadId));
              if(!Array.isArray(batch))throw Error();
              messages.push(...batch);
              if(batch.length<250)break;
              before=String(batch.at(-1).id);
              if(i===pages-1)button(out,'Older messages',()=>{
                if(root.current()){pages++;refresh(true);}
              },'em-wide');
            }
          }else{
            messages=JSON.parse(native.thread(phone));
            if(!Array.isArray(messages))throw Error();
            if(mode!=='old')messages=messages.filter(m=>m.ancestral||mode==='joined'&&m.type===1);
          }
        }catch{
          messages=[];out.replaceChildren();node(out,'small','carrier-help','Couldn’t read your text history.');
        }
      }else{
        settings(node(out,'div','carrier-options'),g);
      }
      let today='';
      for(const entry of messages.reverse()){
        const date=day(entry.time);
        if(today!==date){today=date;node(out,'time','carrier-date',date);}
        const mine=entry.type!==1;
        const bubble=node(out,'div','carrier-bubble'+(mine?' mine':'')+(entry.type===5?' failed':''));
        node(bubble,'span','',entry.body).dir='auto';
        const flag=({2:'Sent',4:'Sending…',5:'Failed',6:'Queued'})[entry.type];
        node(bubble,'time','',time(entry.time)+(flag?' · '+flag:''));
        if(entry.type===5)button(bubble,'Edit and retry',()=>{
          if(draft.value&&draft.value!==entry.body){status.textContent='Finish your draft first.';return;}
          draft.value=entry.body;draft.oninput();draft.focus();
        },'carrier-retry');
      }
      if(!messages.length&&!out.childNodes.length)node(out,'small','carrier-help','No texts yet.');
      const snapshot=JSON.stringify(messages),changed=last!==snapshot;
      last=snapshot;
      const before=log.scrollTop,height=log.scrollHeight;
      log.replaceChildren(out);
      if(older)log.scrollTop=before+log.scrollHeight-height;
      else if(tail&&messages.length)log.scrollTop=log.scrollHeight;
      else if(started)log.scrollTop=before;
      started=true;
      if(g.roleHeld&&g.read&&messages.length&&changed){
        const ids=messages.filter(m=>m.type===1&&m.unread!==false).map(m=>m.id);
        if(native.markSmsRowsRead&&ids.length)native.markSmsRowsRead(phone,JSON.stringify(ids));
        else if(!native.markSmsRowsRead&&mode==='old')native.markSmsRead?.(phone);
      }
      if(!dialable(phone))status.textContent='This sender doesn’t accept replies.';
    }
    function clear(){
      draft.value='';drafts.delete(key);drafts.save();updateButton();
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
  let opening=0;
  const localDrafts=new Map();
  async function open(person,initial=''){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    if(!allowed())return toast('Open SMS from your own phone.');
    const ticket=++opening,book=FarmCards.bookKey(),seat=FarmFamilyKeys.seat();
    const slot=book&&['sms',book],previous=modal.querySelector('#editor'),wasOpen=modal.open;
    let drafts=localDrafts.get(book);
    if(!drafts||!book){
      try{drafts=new Map(slot?await FarmInbox.privateStore(slot):[]);}
      catch{drafts=new Map();}
      if(ticket!==opening||!allowed()||seat!==FarmFamilyKeys.seat()||book!==FarmCards.bookKey()||
         previous!==modal.querySelector('#editor')||wasOpen!==modal.open)return;
      if(book)localDrafts.set(book,drafts);
      let warned=false;
      drafts.save=()=>{
        if(!slot||book!==FarmCards.bookKey())return;
        FarmInbox.privateStore(slot,drafts.size?[...drafts]:null).catch(()=>{
          if(!warned&&book===FarmCards.bookKey())toast('Drafts are only safe until you close Ancestral.');
          warned=true;
        });
      };
    }
    if(active())FarmNavigation.push();
    if(typeof person==='string')person={phone:person};
    if(!person?.phone)return inbox(drafts,initial);
    const match=people().find(p=>phoneKey(p.phone)===phoneKey(person.phone));
    thread(match||person,drafts,initial);
  }
  window.addEventListener('ancestral-sms-changed',()=>active()?.update?.());
  return {open,active:()=>!!active(),composeResult:result=>active()?.composed?.(result)};
})();
