/* Email is the device owner's mailbox. No content goes into a save, the family
   message relay, or an agent. The app password never enters this document. */
'use strict';
window.FarmEmail=(()=>{
  let current,sequence=0;
  const pending=new Map();
  const providers={
    Gmail:['imap.gmail.com','smtp.gmail.com',465],
    Yahoo:['imap.mail.yahoo.com','smtp.mail.yahoo.com',465],
    Fastmail:['imap.fastmail.com','smtp.fastmail.com',465],
    Other:['','',587]
  };
  const owner=()=>window.FarmFamilyKeys?.seat()||'';
  const session=()=>window.FarmJoin?.current()?.key||localStorage.getItem('ancestral.family-device.v1');
  const active=()=>!!(current?.box.isConnected&&modal.open&&FarmFamilyKeys.authorized()&&
    !FarmLife.visiting&&!window.FarmNameless?.active&&current.owner===owner()&&current.session===session());
  function back(){
    if(!active()||!current.previous)return false;
    current.previous();
    return true;
  }
  function receive(id,error,value){
    const entry=pending.get(id);
    if(!entry)return;
    pending.delete(id);
    if(error)entry.reject(Error(error));
    else entry.resolve(value);
  }
  const {node,button,when}=FarmInbox;
  function line(parent){return node(parent,'div','em-line');}
  function input(parent,label,value='',placeholder='',type='text'){
    const field=node(parent,'label','em-field');
    node(field,'span','',label);
    const el=node(field,type==='textarea'?'textarea':'input');
    if(type!=='textarea')el.type=type;
    el.value=value;
    el.placeholder=placeholder;
    el.maxLength=type==='textarea'?120000:2048;
    el.autocomplete='off';
    return el;
  }
  function compose({subject='',body=''}){
    open(null,false,{subject,body});
  }
  function mailSent(id){
    if(active()&&current.mailID===id&&id){
      if(!FarmNavigation.pop())closeModal();
    }
  }
  function open(person,alert=false,prepared=null){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    if(!FarmFamilyKeys.authorized()||FarmLife.visiting)return toast('Open Email on your own phone.');
    const {words}=FarmGrug;
    const bridge=window.AncestralEmail,ios=window.AncestralNative?.composeEmail;
    const root=FarmPage.show('Email','<div class="em-app"></div>',[],'email');
    const box=root.querySelector('.em-app'),state=current={box,owner:owner(),session:session(),previous:null};
    const ready=()=>active()&&current===state;
    let version=0,note,account={},shortcut=person?.email||'';
    let world=alert?'old':'new',folder=alert?'INBOX':'',rows=[],end=0,cursors,people=[],loaded=false;
    let filter='',search='',scroll=0;
    FarmNavigation.onBack(back,box);
    root.closest('form')?.addEventListener('farm-resume',()=>{if(!ready())closeModal();});

    function screen(previous){
      ++version;
      box.replaceChildren();
      box.classList.remove('em-inbox');
      box.scrollTop=0;
      state.previous=previous;
      note=node(box,'div','em-note');
      note.setAttribute('role','status');
      modal.scrollTop=0;
      modalContent.scrollTop=0;
    }
    function request(op,data={}){
      if(!ready()||!state.owner)return Promise.reject(Error('Sign in to Ancestral first.'));
      return new Promise((resolve,reject)=>{
        const id=Date.now()+'-'+(++sequence);
        const json=JSON.stringify(data);
        if(json.length>600000)return reject(Error('This draft is too long.'));
        pending.set(id,{resolve,reject});
        try{bridge.request(id,state.owner,op,json);}
        catch(e){pending.delete(id);reject(Error('Reopen Email and try again.'));}
      });
    }
    async function action(op,data,apply,message='',target){
      const page=version,output=note;
      if(target?.disabled)return;
      if(target)target.disabled=true;
      output.textContent=message;
      output.classList.remove('em-error');
      try{
        const value=await request(op,data);
        if(ready()&&page===version){output.textContent='';apply(value);}
      }catch(error){
        if(page===version&&ready()){
          output.textContent=error.message==='Canceled'?'':error.message;
          output.classList.add('em-error');
          if(output.textContent)output.scrollIntoView({block:'nearest'});
        }
      }finally{if(target)target.disabled=false;}
    }
    function contacts(parent,field,onSelect){
      const matches=node(parent,'div','em-suggestions');
      function show(all=false){
        matches.replaceChildren();
        const parts=field.value.split(','),needle=all?'':parts.pop().trim().toLowerCase();
        if(!all&&!needle)return;
        const people=(window.FarmPeople?.list?.()||[]).filter(p=>p.email&&
          (p.name+' '+p.email).toLowerCase().includes(needle));
        for(const p of people.slice(0,all?100:5)){
          button(matches,p.name+' · '+p.email,()=>{
            if(field.type==='email')field.value=p.email;
            else{
              const previous=field.value.split(',');
              if(!all||!previous.at(-1).includes('@'))previous.pop();
              field.value=previous.map(s=>s.trim()).filter(Boolean).concat(p.email).join(', ');
            }
            matches.replaceChildren();
            onSelect?.();
          });
        }
        if(all&&window.FarmPeople?.importContacts)
          button(matches,'Import from phone',()=>FarmPeople.importContacts(()=>show(true)),'em-main');
      }
      field.oninput=()=>show();
      return ()=>matches.childElementCount?matches.replaceChildren():show(true);
    }
    // A reviewable draft from another app. No inbox fetch, saved-draft
    // replacement or automatic send. Only the address can be remembered.
    function review(){
      screen(null);
      const key='ancestral.email.me.v1.'+state.owner;
      let self=account.address||'',assigned=false,edited=false;
      if(!self&&state.owner)try{self=localStorage.getItem(key)||'';}catch{}
      const to=input(box,'To',self,'Email address','email');
      to.maxLength=254;to.autocomplete='email';to.autocapitalize='none';to.spellcheck=false;
      const show=contacts(box,to,()=>{edited=true;update();}),top=line(box);
      to.addEventListener('input',()=>{edited=true;});
      const valid=()=>{
        if(to.value.trim()&&to.checkValidity())return true;
        note.textContent='Enter an email address.';to.focus();return false;
      };
      const me=button(top,'Me',()=>{
        if(!ready())return;
        to.value=self;
        box.querySelector('.em-suggestions').replaceChildren();
        update();
      });
      button(top,'Contacts',show);
      const remember=button(top,'',e=>{
        if(!e.isTrusted||!ready()||!state.owner||account.address||assigned)return;
        if(!self&&!valid())return;
        try{
          if(self)localStorage.removeItem(key);
          else localStorage.setItem(key,to.value.trim());
          self=self?'':to.value.trim();
          note.textContent=self?'Address saved on this device.':'Saved address removed.';
          update();
        }catch{note.textContent='Couldn’t save your address on this device.';}
      });
      const web=!bridge&&!ios;
      const send=button(top,'',async e=>{
        if(!e.isTrusted||!ready()||!valid())return;
        const data={to:to.value.trim(),subject:subject.value,body:body.value};
        if(data.subject.length>2048||data.body.length>120000){
          note.textContent='This message is too long. Use Copy message to keep the full text.';return;
        }
        if(account.address){
          return action('send',data,()=>{
            if(!FarmNavigation.pop())closeModal();
            toast('Email sent.');
          },'Sending…',send);
        }
        if(bridge)return action('compose',data,()=>{},'Opening email…',send);
        if(ios){
          state.mailID=Date.now()+'-'+(++sequence);
          ios(data.to,data.subject,data.body,state.mailID);
          return;
        }
        const url=mailto();
        if(url.length<=1800){location.href=url;return;}
        if(mailto(false).length>1800){note.textContent='Shorten the subject before opening your email app.';return;}
        send.disabled=true;
        const copied=await copyMessage();
        send.disabled=false;
        if(copied&&ready()&&url===mailto())openEmpty();
      },'em-main');
      const subject=input(box,'Subject',prepared.subject),body=input(box,'Message',prepared.body,'Write an email','textarea');
      const footer=line(box);
      button(footer,'Copy message',e=>{if(e.isTrusted&&ready())copyMessage();});
      const manual=button(footer,'Open mail to paste',e=>{
        if(e.isTrusted&&ready()&&valid())openEmpty();
      });
      manual.hidden=true;
      const info=node(box,'p','em-info');
      function mailto(includeBody=true){
        return 'mailto:'+encodeURIComponent(to.value.trim()).replace('%40','@')+'?subject='+encodeURIComponent(subject.value)+
          (includeBody?'&body='+encodeURIComponent(body.value):'');
      }
      function openEmpty(){
        note.textContent='Paste the message into your email app before sending.';
        location.href=mailto(false);
      }
      async function copyMessage(){
        try{
          if(window.AncestralGPT?.copy)AncestralGPT.copy(body.value,false);
          else if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(body.value);
          else{body.focus();body.select();if(!document.execCommand('copy'))throw Error();}
          if(ready())note.textContent='Message copied.';
          return true;
        }catch{
          if(!ready())return false;
          body.focus();body.select();manual.hidden=!web;
          note.textContent='Select Copy, then paste the message into your email app.';
          return false;
        }
      }
      function update(){
        me.hidden=!self;
        remember.hidden=!!account.address||assigned||!state.owner;
        remember.textContent=self?'Forget my address':'Remember as me';
        const long=web&&mailto().length>1800;
        send.textContent=account.address?'Send':long?'Copy & open mail':'Open in email app';
        info.textContent=account.address?'From '+account.address:long?
          'Paste the copied message into your email app, then review and send.':'Review and send in your email app.';
      }
      if(web)box.addEventListener('input',update);
      update();
      // Don't delay the editor or overwrite a recipient typed while offline.
      // The lookup sends no subject, body or contact query.
      if(!self&&state.owner&&FarmLife.role===state.owner&&navigator.onLine){
        FarmJoin.identity('identity-list').then(result=>{
          if(!ready()||self||state.owner!==FarmLife.role||!Array.isArray(result?.assignments))return;
          const address=FarmTrust.contact(result.assignments.find(p=>p?.role===state.owner)?.email);
          if(!address?.includes('@'))return;
          self=address;assigned=true;
          if(!edited&&!to.value)to.value=self;
          update();
        }).catch(()=>{});
      }
    }
    function external(){
      screen(null);
      if(ios){
        node(box,'p','em-info',words('Write here. Mail shows letters and alerts.','Use your Mail account to compose, attach files and send here. Mail handles your inbox and notifications.'));
        const to=input(box,'To',shortcut,'Optional');
        const show=contacts(box,to),bar=line(box);
        button(bar,'Contacts',show);
        button(bar,'Compose',()=>ios(to.value.trim()),'em-main');
        if(shortcut)ios(shortcut);
        return;
      }
      compose({to:shortcut},null,true);
    }
    function setup(){
      screen(null);
      node(box,'h3','',words('Add email','Connect your mailbox'));
      const select=node(box,'select');
      select.setAttribute('aria-label','Email provider');
      for(const name of Object.keys(providers))node(select,'option','',name);
      const google=button(box,'Use a Google account on this phone',e=>action('google',{},v=>{
        if(v.address)address.value=v.address;
      },'',e.currentTarget),'em-wide');
      const address=input(box,'Email','','you@example.com','email');
      address.autocomplete='email';
      address.autocapitalize='none';
      const extra=node(box,'div');
      const imap=input(extra,words('Get mail · IMAP','Incoming server · IMAP'),'','imap.example.com'),
        smtp=input(extra,words('Send mail · SMTP','Outgoing server · SMTP'),'','smtp.example.com');
      const port=node(extra,'select');
      port.setAttribute('aria-label','SMTP port');
      for(const [num,name] of [[587,'587 · STARTTLS'],[465,'465 · TLS']])node(port,'option','',name).value=num;
      const info=node(box,'p','em-info');
      const help=button(box,words('Make Google app password','Create a Google app password'),e=>action('help',{},()=>{},'',e.currentTarget),'em-wide');
      function provider(){
        const other=select.value==='Other';
        help.hidden=google.hidden=select.value!=='Gmail';
        extra.hidden=!other;
        [imap.value,smtp.value,port.value]=providers[select.value];
        info.textContent=select.value==='Gmail'?
          words('Turn on 2-Step Verification. Make app password. Password stays here.',
            'Use a Google app password with 2-Step Verification. The password stays on this phone.'):
          words('Use app password. Mail comes in on port 993 with TLS.',
            'Use your provider’s app password. Incoming mail uses TLS on port 993.');
      }
      select.onchange=provider;
      provider();
      button(box,'Connect',e=>{
        if(!address.value.trim()||!address.checkValidity()){note.textContent=words('Type email here.','Enter your email address.');address.focus();return;}
        action('connect',{address:address.value.trim(),imap:imap.value.trim(),smtp:smtp.value.trim(),port:Number(port.value)},
          connected,'Connecting…',e.currentTarget);
      },'em-wide em-main');
    }
    function connected(status){
      account=status;
      if(prepared)return review();
      if(!account.address)return setup();
      if(shortcut){
        const to=shortcut;shortcut='';
        compose({to},null);
      }else inbox(true);
    }
    function start(){
      screen(null);
      if(!bridge)return prepared?review():external();
      button(box,'Try again',start);
      if(!prepared)button(box,'Account',settings);
      action('status',{},connected,'Opening email…');
    }
    function settings(){
      screen(account.address?()=>inbox():null);
      node(box,'h3','',account.address||words('My email','Email account'));
      if(typeof account.alerts==='boolean'){
        node(box,'p','em-info',words('Check mail now and then. Hide names and words.',
          'Check for new email periodically, even when the game is closed. Alerts hide names and message text.'));
        alertButton(box,'em-wide');
      }
      node(box,'p','em-info',words('Sign out? Phone forgets login and deletes draft. Mail stays with provider.',
        'Disconnecting removes your saved login and local draft from this phone. Your mailbox stays with your provider.'));
      button(box,words('Sign out','Disconnect'),e=>action('disconnect',{},()=>{
        account={};reset('new');setup();
      },words('Signing out…','Disconnecting…'),e.currentTarget),'em-danger');
    }
    function alertButton(parent,css){
      const toggle=button(parent,'',e=>{
        if(!e.isTrusted||!ready())return;
        action('alerts',{enabled:!account.alerts},value=>{
          account.alerts=value.alerts;
          paint();
          toast(account.alerts?words('Mail alerts on.','Email alerts on. Your phone checks periodically.'):words('Mail alerts off.','Email alerts off.'));
        },account.alerts?'':'Checking inbox…',toggle);
      },css);
      function paint(){
        toggle.textContent=account.alerts?'Turn off alerts':'Notify my phone';
        toggle.setAttribute('aria-pressed',String(account.alerts));
      }
      paint();
    }
    function reset(next,destination=''){
      world=next;folder=destination;rows=[];end=0;cursors=undefined;people=[];loaded=false;
      filter=search='';scroll=0;
    }
    function folders(previous,move){
      screen(previous);
      node(box,'h3','',move?'Move to':'Folders');
      const list=node(box,'div','em-folders');
      if(!move)button(list,'All mail',()=>{reset(world);inbox(true);});
      action('folders',{},result=>{
        for(const destination of ['INBOX',...result.folders]){
          if(move&&destination===move.folder)continue;
          button(list,destination==='INBOX'?'Inbox':destination,e=>{
            if(move)return action('move',{...pointer(move),destination},()=>{
              rows=rows.filter(row=>!same(row,move));inbox();
            },'Moving…',e.currentTarget);
            reset(world,destination);inbox(true);
          });
        }
      },'Checking folders…');
    }
    // UID and UIDVALIDITY are meaningful only inside the original folder.
    const pointer=m=>({folder:m.folder||folder,uid:m.uid,valid:m.valid});
    const same=(a,b)=>a.folder===b.folder&&a.valid===b.valid&&a.uid===b.uid;
    function flag(m,star,refresh,target){
      const key=star?'star':'seen',value=!m[key];
      action('flag',{...pointer(m),star,value},()=>{
        m[key]=value;
        const row=rows.find(r=>same(r,m));
        if(row)row[key]=value;
        refresh();
      },'',target);
    }
    function starButton(parent,m,refresh){
      FarmInbox.star(parent,m.star,e=>flag(m,true,refresh,e.currentTarget));
    }
    function inbox(refresh=false){
      screen(folder?()=>{reset(world);inbox(true);}:null);
      box.classList.add('em-inbox');
      FarmInbox.tabs(box,'Email','em',world,key=>{reset(key);inbox(true);});
      const tools=node(box,'div','em-tools');
      button(tools,(folder==='INBOX'?'Inbox':folder||'All mail')+' ▾',()=>folders(()=>inbox()),'em-folder');
      const reload=button(tools,'Refresh',()=>inbox(true));
      button(tools,'Compose',()=>compose({},()=>inbox()),'em-main');
      const find=node(box,'div','em-find');
      const query=node(find,'input');
      query.type='search';query.value=search;query.placeholder='Search mail';query.autocomplete='off';
      query.setAttribute('aria-label','Search from, to or subject');
      const filters=node(find,'select');
      filters.setAttribute('aria-label','Show messages');
      for(const [value,name] of [['','All'],['unread','Unread'],['starred','Starred']])
        node(filters,'option','',name).value=value;
      filters.value=filter;
      const list=node(box,'div','em-list');
      list.id='em-messages';
      list.setAttribute('role','tabpanel');
      list.setAttribute('aria-labelledby','em-'+world);
      list.onscroll=()=>{if(list.isConnected)scroll=list.scrollTop;};
      const profile=node(box,'div','em-profile');
      button(profile,account.address,settings,'em-account');
      if(account.draft)button(profile,'Draft',e=>action('draft',{},draft=>compose({...draft,saved:true},()=>inbox()),'',e.currentTarget));
      if(typeof account.alerts==='boolean')alertButton(profile,'em-alert');
      query.oninput=()=>{search=query.value;scroll=0;render();};
      filters.onchange=()=>{filter=filters.value;scroll=0;render();};
      function render(){
        list.replaceChildren();
        const visible=rows.filter(m=>(filter==='unread'?!m.seen:filter==='starred'?m.star:true)&&
          (m.from+' '+m.to+' '+m.subject).toLowerCase().includes(search.trim().toLowerCase()));
        for(const m of visible){
          const sent=(m.fromAddress||m.from||'').toLowerCase()===account.address.toLowerCase();
          const item=node(list,'div','em-row'+(m.seen?'':' em-new')+(sent?' em-sent':''));
          const select=button(item,'',e=>action('message',pointer(m),message=>{
            m.seen=message.seen;reader(message);
          },'Opening…',e.currentTarget),'em-message');
          const name=sent?'To '+(m.to||'undisclosed recipients'):m.fromName||m.from||'Unknown sender';
          node(select,'span','em-envelope').setAttribute('aria-hidden','true');
          node(select,'strong','',name);
          node(select,'time','',when(m.date));
          node(select,'span','em-subject',m.subject||'(No subject)');
          if(!m.seen)select.setAttribute('aria-label','Unread, '+name+', '+(m.subject||'No subject'));
          starButton(item,m,render);
        }
        if(!visible.length&&loaded){
          const empty=node(list,'div','em-empty');
          if(search||filter)node(empty,'p','','No matches on this page.');
          else if(world==='new'){
            node(empty,'strong','',end?'No recent mail here.':'No mail here yet.');
            node(empty,'p','','Mail you send here, replies and mail from your Ancestral contacts show up here.');
          }else node(empty,'p','','No mail here yet.');
        }
        if(end>0)button(list,'Older messages',()=>load(end),'em-wide').disabled=loading;
        list.scrollTop=scroll;
      }
      let loading=false;
      async function load(before){
        if(loading)return;
        loading=true;
        const page=version;
        reload.disabled=true;
        const older=list.querySelector('.em-wide');
        if(older)older.disabled=true;
        if(!before&&world==='new'){
          note.textContent='Checking mail…';
          const emails=await FarmCards.joinedEmails().catch(()=>[]);
          if(!ready()||page!==version)return;
          people=emails.filter(address=>address!==account.address.toLowerCase());
        }
        const data={folder,world,end:before,cursors:before?cursors:undefined};
        if(world==='new')data.contacts=people;
        await action('list',data,result=>{
          rows=before?rows.concat(result.rows.filter(m=>!rows.some(old=>same(old,m)))):result.rows;
          if(result.cursors)rows.sort((a,b)=>b.date-a.date);
          end=result.end;cursors=result.cursors;loaded=true;render();
        },'Checking mail…');
        loading=false;
        reload.disabled=false;
        const more=list.querySelector('.em-wide');
        if(more)more.disabled=false;
      }
      if(loaded)render();
      if(refresh||!loaded){scroll=0;load();}
    }
    function reader(m){
      screen(()=>inbox());
      const top=line(box);
      node(top,'h3','',m.subject||'(No subject)');
      starButton(top,m,()=>reader(m));
      node(box,'strong','',m.from);
      node(box,'div','em-info','To '+m.to+(m.cc?'\nCc '+m.cc:'')+'\n'+(m.date?new Date(m.date).toLocaleString():''));
      const bar=line(box);
      const previous=()=>reader(m);
      function reply(all){
        let to=m.reply,cc='';
        if(to.toLowerCase()===account.address.toLowerCase())to=m.to;
        if(all)cc=[...new Set([m.to,m.cc].join(',').split(',').map(s=>s.trim()).filter(s=>s&&s!==to&&s.toLowerCase()!==account.address.toLowerCase()))].join(', ');
        compose({to,cc,subject:/^re:/i.test(m.subject)?m.subject:'Re: '+m.subject,
          reference:m.reference,body:'\n\n'+m.from+' wrote:\n> '+m.body.replace(/\n/g,'\n> ')},previous);
      }
      button(bar,'Reply',()=>reply(false),'em-main');
      button(bar,'Reply all',()=>reply(true));
      button(bar,'Forward',()=>compose({subject:'Fwd: '+m.subject,body:'\n\nForwarded message\nFrom '+m.from+'\n'+m.subject+'\n\n'+m.body},previous));
      node(box,'article','em-body',m.body||'(No text)');
      for(const [index,name] of m.attachments.entries()){
        button(box,'Save '+name,e=>action('download',{...pointer(m),name,index},()=>toast('Attachment saved.'),'Saving…',e.currentTarget),'em-wide');
      }
      const end=line(box);
      button(end,m.seen?'Mark unread':'Mark read',e=>flag(m,false,()=>inbox(),e.currentTarget));
      button(end,'Move to…',()=>folders(previous,m));
    }
    function compose(seed={},previous,desktop=false){
      screen(previous);
      node(box,'h3','','New message');
      if(!desktop)node(box,'div','em-info em-from',account.address);
      const to=input(box,'To',seed.to||'','Email addresses, separated by commas');
      to.autocapitalize='none';
      const show=contacts(box,to),top=line(box);
      button(top,'Contacts',show);
      const copies=node(box,'div');
      const cc=input(copies,'Cc',seed.cc),bcc=input(copies,'Bcc',seed.bcc);
      copies.hidden=!(cc.value||bcc.value);
      button(top,'Cc / Bcc',()=>{copies.hidden=!copies.hidden;});
      const subject=input(box,'Subject',seed.subject),body=input(box,'Message',seed.body,'Write an email','textarea');
      const files=node(box,'div','em-file');
      let file=null;
      function attachment(){
        files.replaceChildren();
        if(file)button(files,file.name+' ×',()=>{file=null;attachment();});
        else button(files,'Attach file',e=>action('attach',{},v=>{file=v;attachment();},'',e.currentTarget));
      }
      if(!desktop)attachment();
      function draft(){
        return {to:to.value.trim(),cc:cc.value.trim(),bcc:bcc.value.trim(),subject:subject.value,
          body:body.value,reference:seed.reference,saved:!!seed.saved};
      }
      const bar=line(box);
      if(desktop){
        node(box,'p','em-info',words('Send with your email app.','This opens the email app on your device to finish sending.'));
        button(bar,'Open in email app',()=>{
          const d=draft();
          location.href='mailto:'+encodeURIComponent(d.to)+'?'+['cc','bcc','subject','body'].map(key=>key+'='+encodeURIComponent(d[key])).join('&');
        },'em-main');
        return;
      }
      const send=button(bar,'Send',e=>{
        if(!e.isTrusted||!ready())return;
        const data=draft();
        if(!data.to&&!data.cc&&!data.bcc){note.textContent='Add a recipient.';to.focus();return;}
        action('send',{...data,file:file?.id},()=>{
          if(seed.saved)account.draft=false;
          reset('new');inbox(true);toast('Email sent.');
        },'Sending…',e.currentTarget);
      },'em-main');
      button(bar,account.draft&&!seed.saved?'Replace draft':'Save draft',e=>{
        if(send.disabled)return;
        action('save',draft(),()=>{
          account.draft=true;inbox(!rows.length);toast(file?'Draft saved without attachment.':'Draft saved.');
        },'Saving…',e.currentTarget);
      });
      if(seed.saved)button(bar,'Discard',e=>{
        if(!send.disabled)action('discard',{},()=>{account.draft=false;inbox();},'',e.currentTarget);
      });
      if(seed.reference){body.focus();body.setSelectionRange(0,0);}
    }
    start();
  }
  function openAlert(){
    if(!FarmFamilyKeys.authorized()||FarmLife.visiting||window.FarmNameless?.active)return;
    if(modal.open&&modal.dataset.kind!=='life-phone'){
      if(active()&&current.box.querySelector('.em-list'))return open(null,true);
      const seat=owner(),key=session();
      modal.addEventListener('close',()=>{
        if(!modal.open&&seat===owner()&&key===session())openAlert();
      },{once:true});
      return;
    }
    open(null,true);
  }
  return {open,compose,mailSent,receive,active,back,openAlert};
})();
