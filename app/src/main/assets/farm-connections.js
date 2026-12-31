/* The account drawer belongs to this installation's operator, never a character.
 * No credentials in game state, localStorage, model inputs, URLs or exports.
 * GitHub reads only the signed-in profile and pages of repository metadata. */
'use strict';
window.FarmConnections=(()=>{
  const PAT=/^github_pat_[A-Za-z0-9_]{20,230}$/;
  const PAGE_SIZE=30;
  const setup='https://github.com/settings/personal-access-tokens/new?name=Ancestral&expires_in=7';
  let account=null,dialog,body,context={},cancelRead,cancelSpeech;
  const element=(kind,label,cls)=>{
    const el=document.createElement(kind);
    if(label)el.textContent=label;
    if(cls)el.className=cls;
    return el;
  };
  function button(label,action,id){
    const b=element('button',label);
    if(id)b.id=id;
    b.type='button';b.onclick=action;
    return b;
  }
  function iconButton(label,icon,action,id){
    const b=button(label,action,id),img=element('img');
    img.src='art/'+icon+'.png';img.alt='';b.prepend(img);
    return b;
  }
  function screen(title,...children){
    cancelRead?.();
    dialog.querySelector('h2').textContent=title;
    body.replaceChildren(...children);
    dialog.scrollTop=0;
  }
  // Keep filtered repository lists and their position. The token form is
  // never recorded, and leaving Connections discards all the pages.
  let pages=[];
  function remember(){
    const title=dialog.querySelector('h2').textContent;
    const nodes=[...body.childNodes],offset=dialog.scrollTop;
    pages.push(()=>{screen(title,...nodes);dialog.scrollTop=offset;});
    if(pages.length>12)pages.splice(1,1);
  }
  function back(){
    if(!dialog?.open)return false;
    if(!pages.length)return close();
    pages.pop()();
    return true;
  }
  function close(){
    if(!dialog?.open)return false;
    cancelRead?.();
    body.replaceChildren();dialog.close();
    context={};pages=[];
    return true;
  }
  function start(projectId='',note=''){
    cancelSpeech?.();
    if(!dialog){
      dialog=element('dialog');dialog.id='connections';
      dialog.setAttribute('aria-labelledby','connections-title');
      const head=element('header'),title=element('h2');
      title.id='connections-title';
      head.append(button('‹ Back',back,'links-back'),title,button('Done',close,'links-done'));
      body=element('section');dialog.append(head,body);
      dialog.oncancel=e=>{e.preventDefault();back();};
      document.body.append(dialog);
    }
    context={projectId,note};
    if(!dialog.open)dialog.showModal();
    hub();
  }
  function workshop(text=''){
    // Workshop is another layer. Done and Apply can still dismiss the
    // whole tool, while Back reopens the exact list or detail underneath.
    const previous=pages,origin=context;
    remember();
    close();
    Workshop.open('',()=>{
      context=origin;pages=previous;
      dialog.showModal();back();
    });
    const field=$('#ws-ask');
    if(text){
      field.value=text.slice(0,field.maxLength);
      field.dispatchEvent(new Event('input'));
    }
    // The user can edit or dictate first. Opening this view never submits text.
    if($('#ws-send').hidden)$('#ws-account-box').open=true;
    else field.focus();
  }
  function hub(){
    pages=[];
    const links=[
      iconButton('ChatGPT workshop','agent',()=>workshop(),'links-agent'),
      iconButton(account?'GitHub · @'+account.login:'Connect GitHub','github',github,'links-github')
    ];
    if(context.note.trim())links.unshift(button('Ask ChatGPT about this note',()=>workshop(context.note),'links-note'));
    screen('Connections',...links);
  }
  // The native WebViews have network loads disabled. Keep the same origin
  // restriction there and expose only two fixed read-only requests.
  function request(page,secret){
    const id=uid(),controller=new AbortController();
    const result=new Promise((resolve,reject)=>{
      let timer;
      const done=(status,raw)=>{
        if(controller.signal.aborted)return;
        clearTimeout(timer);controller.abort();
        if(cancelRead===cancel)cancelRead=null;
        window.removeEventListener('ancestral-repositories',reply);
        if(status===200){
          try{return resolve(JSON.parse(raw));}catch{}
        }
        if(status===401)account=null;
        reject(Error(status===401?'Expired or invalid token. Connect again.':
          status===403?'GitHub denied access. Check permissions or try later.':
          status===429?'GitHub is busy. Try again in a little while.':'Could not reach GitHub. Check your connection and try again.'));
      };
      const reply=e=>{if(e.detail?.id===id)done(e.detail.status,e.detail.raw);};
      const cancel=()=>{
        if(controller.signal.aborted)return;
        clearTimeout(timer);controller.abort();
        window.removeEventListener('ancestral-repositories',reply);
        cancelRead=null;reject(new DOMException('Stopped','AbortError'));
      };
      cancelRead=cancel;
      timer=setTimeout(()=>done(0),20000);
      if(native?.githubRead){
        window.addEventListener('ancestral-repositories',reply);
        try{native.githubRead(id,page,secret);}catch{done(0);}
      }else{
        const path=page?'/user/repos?sort=updated&direction=desc&per_page='+PAGE_SIZE+'&page='+page:'/user';
        fetch('https://api.github.com'+path,{
          headers:{Authorization:'Bearer '+secret,Accept:'application/vnd.github+json'},
          credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal
        }).then(async r=>done(r.status,r.ok?await r.text():'')).catch(()=>{if(!controller.signal.aborted)done(0);});
      }
    });
    return result;
  }
  function github(){
    pages=[hub];
    if(account)return repositories(1);
    const title=element('label','Fine-grained GitHub token');
    title.htmlFor='links-secret';
    const entry=element('div',null,'links-row'),field=element('input');
    field.id='links-secret';field.type='password';field.placeholder='github_pat_…';
    field.autocomplete='off';field.spellcheck=false;field.autocapitalize='off';field.maxLength=256;
    const eye=button('',()=>{
      field.type=field.type==='password'?'text':'password';
      eye.setAttribute('aria-pressed',String(field.type==='text'));
    },'links-eye');
    eye.setAttribute('aria-label','Show token');eye.setAttribute('aria-pressed','false');
    entry.append(field,eye);
    const help=element('p','Select your repositories on GitHub. Only read access to metadata is needed. Disconnect or reload to forget the token.');
    const alert=element('p');alert.setAttribute('role','status');
    const connect=button('Connect',async()=>{
      const secret=field.value.trim();
      if(!PAT.test(secret)){alert.textContent='Paste a fine-grained token beginning with github_pat_.';return;}
      field.value='';field.disabled=eye.disabled=connect.disabled=true;
      field.type='password';eye.setAttribute('aria-pressed','false');
      alert.textContent='Checking your account…';
      try{
        const me=await request(0,secret);
        if(typeof me?.login!=='string'||!me.login)throw Error('GitHub did not return an account.');
        account={login:me.login,secret};
        repositories(1);
      }catch(error){
        if(error.name==='AbortError')return;
        field.disabled=eye.disabled=connect.disabled=false;
        alert.textContent=error.message;
      }
    },'links-connect');
    field.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();connect.click();}};
    const issue=button('Get a token on GitHub',()=>{
      if(native?.githubSetup)native.githubSetup();
      else window.open(setup,'_blank','noopener,noreferrer');
    },'links-setup');
    screen('GitHub',title,entry,alert,connect,help,issue,button('‹ Connections',hub));
  }
  function disconnect(){
    account=null;hub();
  }
  async function repositories(page,rememberList=false){
    if(rememberList)remember();
    const status=element('p','Fetching repositories…');
    status.setAttribute('role','status');
    const list=element('div',null,'links-list');
    const nav=element('div',null,'links-row');
    screen('GitHub · @'+account.login,status,list,nav,button('Disconnect',disconnect,'links-disconnect'));
    try{
      const repos=await request(page,account.secret);
      if(!Array.isArray(repos))throw Error('GitHub returned an unreadable list.');
      const available=repos.filter(r=>typeof r?.full_name==='string'&&githubUrl('https://github.com/'+r.full_name)==='https://github.com/'+r.full_name);
      const search=element('input');
      search.type='search';search.placeholder='Filter this page';search.setAttribute('aria-label','Filter repositories on this page');
      const rows=element('div',null,'links-list');
      function filter(){
        const query=search.value.trim().toLowerCase();
        const matches=available.filter(r=>r.full_name.toLowerCase().includes(query));
        rows.replaceChildren();
        for(const r of matches){
          const b=button(r.full_name,()=>details(r));
          b.append(element('small',[r.private?'Private':'Public',r.language,r.pushed_at?.slice(0,10)].filter(Boolean).join(' · ')));
          rows.append(b);
        }
        status.textContent=matches.length?'Recently updated · Page '+page:'No matching repositories on this page.';
      }
      search.oninput=filter;
      if(available.length)list.append(search);
      list.append(rows);filter();
      if(page>1)nav.append(button('‹ Earlier',()=>repositories(page-1,true)));
      if(repos.length===PAGE_SIZE&&page<9999)nav.append(button('Next ›',()=>repositories(page+1,true)));
      nav.append(button('Refresh',()=>repositories(page)));
    }catch(error){
      if(error.name==='AbortError')return;
      status.textContent=error.message;
      list.append(button(account?'Try again':'Reconnect',github));
    }
  }
  function details(repo){
    remember();
    const url=githubUrl('https://github.com/'+repo.full_name);
    const subtitle=element('p',[(repo.private?'Private':'Public'),repo.default_branch,repo.language].filter(Boolean).join(' · '));
    const about=element('p',String(repo.description||'').slice(0,350));
    const ideas=element('select');ideas.setAttribute('aria-label','Choose a local idea');
    for(const p of state.projects)ideas.add(new Option(p.title,p.id));
    if(project(context.projectId))ideas.value=context.projectId;
    const pin=button('Link to this idea',()=>{
      const p=project(ideas.value);
      if(!p||!url)return;
      if(p.resources?.some(x=>x.url===url)){status.textContent='Already linked to this idea.';return;}
      if(p.resources?.length>=500){status.textContent='This idea is full.';return;}
      p.resources??=[];
      p.resources.push({id:uid(),type:'GitHub',url,label:repo.full_name});
      if(!save()){p.resources.pop();status.textContent='Could not save this link.';return;}
      status.textContent='Linked to '+p.title+'.';
      if(!FarmGame.isOpen())render();
    },'links-pin');
    const status=element('p');status.setAttribute('role','status');
    const draft=button('Draft a change with ChatGPT',()=>{
      const idea=project(ideas.value);
      const lead=idea?'Draft a task in my existing idea '+JSON.stringify(idea.title):'Draft a new idea named '+JSON.stringify(repo.full_name)+' with a first task';
      workshop(lead+' for '+url+'.\n'+context.note);
    },'links-draft');
    screen(repo.full_name,subtitle,about,...(ideas.length?[ideas,pin,status]:[]),draft,
      button('‹ Repositories',back));
  }

  // Recognition goes through the system recognizer or browser. A transcript
  // only edits the field, so a spoken sentence cannot trigger an action.
  function addMic(field){
    const trigger=button('Dictate',begin);
    trigger.className='connections-mic';
    const line=element('div',null,'links-row links-mic-row'),info=element('span');
    info.setAttribute('role','status');
    line.append(trigger,info);field.after(line);
    const owner=field.closest('dialog');
    function begin(){
      if(cancelSpeech){cancelSpeech();return;}
      if(field.disabled)return;
      const id=uid();
      let recognizer,timer;
      function finish(transcript='',message=''){
        if(cancelSpeech!==stop)return;
        cancelSpeech=null;
        clearTimeout(timer);
        owner?.removeEventListener('close',stop);
        window.removeEventListener('ancestral-dictation',reply);
        trigger.textContent='Dictate';info.textContent=message;
        if(typeof transcript!=='string'||!transcript.trim()||!field.isConnected||field.disabled||!owner?.open)return;
        const remaining=(field.maxLength>0?field.maxLength:3000)-field.value.length;
        const extra=(field.value&&!/\s$/.test(field.value)?' ':'')+transcript.trim();
        if(extra.length>remaining)info.textContent='The field is full. Check the last line.';
        field.value+=extra.slice(0,Math.max(0,remaining));
        field.dispatchEvent(new Event('input',{bubbles:true}));
        field.focus();
      }
      function reply(e){
        if(e.detail?.id===id)finish(e.detail.text||'',e.detail.error||'');
      }
      function stop(){finish();recognizer?.abort();}
      function keyboard(){if(cancelSpeech!==stop)return;finish('','Use the microphone on your keyboard.');field.focus();}
      cancelSpeech=stop;
      trigger.textContent='Cancel';info.textContent='Listening…';
      owner?.addEventListener('close',stop);
      timer=setTimeout(stop,90000);
      try{
        if(native?.dictate){
          window.addEventListener('ancestral-dictation',reply);
          native.dictate(id);
        }else{
          const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
          if(!Speech||native?.platform==='ios')return keyboard();
          recognizer=new Speech();
          recognizer.lang=navigator.language;
          recognizer.onresult=e=>finish(e.results[0][0].transcript);
          recognizer.onerror=keyboard;
          recognizer.onend=()=>finish();
          recognizer.start();
        }
      }catch{keyboard();}
    }
  }
  window.addEventListener('pagehide',()=>{cancelSpeech?.();account=null;close();});
  return {open:start,back,addMic};
})();
