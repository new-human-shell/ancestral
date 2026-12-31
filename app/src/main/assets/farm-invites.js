'use strict';
window.FarmInvites=(()=>{
  const {text,fine,portrait,actions}=FarmPage;
  const {sheet,act}=FarmTrust;
  const players=['mei','ramya','luna','jason'];
  const host=()=>FarmLife.role;
  const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
  const exactRole=name=>players.find(k=>k===normalize(name))||'';
  const localBook=()=>!FarmLife.profile?.invited&&Homestead.owner()===FarmLife.role;
  const savedPlayer=role=>localBook()&&state.members.find(p=>!p.pet&&(players.includes(p.id)?p.id:exactRole(p.name))===role);
  const playerFace=(role,saved=savedPlayer(role))=>saved?.appearance?FarmKin.face(saved):portrait(role);
  const previous=new WeakMap();
  function track(root,goBack){
    if(goBack)previous.set(root,goBack);
    FarmDevices.invitePage(root,!!goBack);
    return root;
  }
  function back(){
    if(!modal.open)return false;
    const undo=previous.get(modal.querySelector('.little-life'));
    if(!undo)return false;
    undo();return true;
  }
  // Contacts includes the story directory. Invite offers only known people.
  // A scene, a saved story card or a matching first name is never evidence.
  const personal=new Set([
    ...FarmPeople.facesIds.filter(id=>!['gpt','yhwh'].includes(id)),
    'grandma','history:mother','history:father','history:satish','history:roopa',
    'avery','bagel','breezy','debbie','erin','sangin','john','leda','cindy',
    'jeff','rick','vicky','eric'
  ]);
  const knownPerson=c=>c.created||c.local||c.localPerson||personal.has(c.id);
  const matchName=value=>normalize(value).normalize('NFKC').replace(/[^\p{L}\p{N}]/gu,'');
  function aliases(c){
    const p=FarmPeople.profile(c.id);
    return [...new Set([c.name,...(c.aliases||[]),p?.native,p?.full,p?.called,
      p?.first&&[p.first,p.family].filter(Boolean).join(' '),p?.called&&[p.called,p.family].filter(Boolean).join(' '),
      ...(p?.aliases||[])].filter(Boolean))];
  }
  const roster=()=>buildRoster(false);
  const directoryRoster=()=>buildRoster(true);
  function buildRoster(directory){
    const rows=[],ids=new Map(),names=new Map();
    function add(c,key,publicId=false){
      if(!c?.name||!c.id||c.pet||c.id==='solomon'||c.id.startsWith('dog:'))return;
      const title=normalize(c.name);
      if(!title||/^luna[ (]/.test(title)&&c.id!=='luna'&&c.id.startsWith('luna-'))return;
      const prior=ids.get(c.id)||(c.sceneIds||[]).map(id=>ids.get(id)).find(Boolean)||names.get(title);
      if(prior&&!prior.place&&c.place)prior.place=c.place;
      if(prior){
        prior.aliases=[...new Set([...prior.aliases,...aliases(c)])];
        prior.searchTerms=[...(prior.searchTerms||[]),...(c.searchTerms||[])];
        if(publicId&&!prior.role&&!prior.castId)prior.castId=c.id;
        for(const k of [c.id,...(c.sceneIds||[])]){prior.ids.add(k);ids.set(k,prior);}
        if(!prior.appearance&&c.appearance)prior.appearance=c.appearance;
        return;
      }
      const row={...c,key,ids:new Set([c.id,...(c.sceneIds||[])]),aliases:aliases(c),castId:publicId?c.id:''};
      for(const k of row.ids)ids.set(k,row);
      names.set(title,row);rows.push(row);
    }
    for(const role of players)add({id:role,role,name:FarmLife.names[role]},role);
    for(const c of FarmKin.roster())if(!c.local&&(directory||knownPerson(c))){
      if(c.id==='grandma')add({...c,sceneIds:['helen']},'kin-grandma',true);
      else add(c,'kin-'+c.id,!c.created);
    }
    // A household name can be shorter than the same character's album name.
    if(localBook())for(const p of state.members){
      const profile=FarmPeople.profile(p.id);
      if(profile&&(directory||personal.has(p.id))&&[profile.first,profile.called].some(n=>n&&normalize(n)===normalize(p.name)))
        add({...p,localPerson:p},'contact-'+p.id,true);
    }
    for(const id of FarmPeople.facesIds){
      if(!directory&&!personal.has(id))continue;
      const p=FarmPeople.profile(id),name=p.full||[p.called||p.first,p.family].filter(Boolean).join(' ');
      add({id,name,album:true},'face-'+id,true);
    }
    for(const c of window.FarmCast?.roster()||[]){
      if(directory||personal.has(c.id))add(c,'cast-'+c.id,true);
    }
    for(const c of FarmCards.identities())if(directory||personal.has(c.id))add(c,'card-'+c.id);
    if(localBook())for(const p of state.members){
      if(p.pet)continue;
      const title=normalize(p.name),row=players.includes(p.id)?ids.get(p.id):names.get(title);
      if(row&&(row.id===p.id||row.role||row.localPerson===p||!row.castId)){
        row.localPerson=p;row.ids.add('local:'+p.id);
        if(!ids.has(p.id))row.ids.add(p.id);
      }else{
        // A custom household ID or first name can overlap a street actor.
        // Keep both people selectable, with separate sign-ins.
        if(row){
          row.name+=' · '+(row.place||'Story');
          names.set(normalize(row.name),row);names.delete(title);
          row.aliases.push(row.name);
        }
        add({...p,id:ids.has(p.id)?'local:'+p.id:p.id,localPerson:p,sceneIds:['local:'+p.id]},'contact-'+p.id);
      }
    }
    let actor;
    for(const c of rows){
      if(c.id==='grandma')c.castId='helen';
      c.search=c.aliases.map(normalize);
      c.resolve=()=>{
        if(c.role)return savedPlayer(c.role)||{id:c.role,name:c.name};
        const model=c.localPerson||(c.album?(actor??=FarmFaces.castForInvites())(c.id):FarmKin.identity(c));
        return {...model,id:c.id,name:c.name,storyKey:c.id,castId:c.castId};
      };
      c.thumbnail=()=>c.role?playerFace(c.role):FarmKin.face(c.resolve());
    }
    return rows.filter(c=>c.role!==host()).sort((a,b)=>a.name.localeCompare(b.name));
  }
  function picker(search='',returnTo=null,restore={}){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    if(FarmLife.visiting)return;
    const root=track(sheet('Invite',
      '<div class="invite-help"></div><div class="invite-handoff"></div>'+
      '<div class="invite-picker">'+
        '<div class="invite-source" hidden><span>Choose from contacts</span><div></div></div>'+
        '<div class="invite-entry-fields">'+
          '<label for="invite-name">Name</label>'+
          '<input id="invite-name" type="search" autocomplete="off" enterkeyhint="next" maxlength="60" placeholder="Find or add someone" aria-controls="invite-matches">'+
          '<div class="invite-list" id="invite-matches" hidden></div>'+
        '</div>'+
      '</div>'+
      '<div class="invite-destination"><label for="invite-to">Mobile number or email</label>'+
        '<input id="invite-to" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done">'+
      '</div><div class="invite-submit"></div><div class="invite-tools"></div>'),returnTo);
    const list=root.querySelector('.invite-list');
    const input=root.querySelector('#invite-name'),address=root.querySelector('#invite-to');
    const source=root.querySelector('.invite-source'),hint=root.querySelector('.porch-hint');
    const slot=mapKey(),native=window.AncestralNative;
    const links=associations(),assigned=new Map(),remote=[];
    let matches=[],observer,people,records=[],attempt;
    function again(){
      const q=input.value,pos={scroll:list.scrollTop,address:address.value};
      return ()=>picker(q,returnTo,pos);
    }
    function openPerson(c){
      const person={...c.resolve()},value=FarmTrust.contact(address.value);
      if(value){
        delete person.email;delete person.phone;
        person[value.includes('@')?'email':'phone']=value;
      }
      select(c.role||'',person,input.value,again(),assigned.get(c)?.role,value);
    }
    // One OS selection, no address book permission and no assignment until
    // the inviter reviews the name and destination and taps Save.
    function pick(kind){
      const token=uid(),phone=kind==='phone';
      hint.textContent='';
      lookup={token,root,owner:slot,show(rows,status){
        if(status==='cancel')return;
        const row=rows[0];
        if(!row?.value){
          hint.textContent=phone?'No number selected. Enter it below.':'No email selected. Enter it below.';
          return;
        }
        const name=String(row.name||'').trim();
        input.value=name===row.value||FarmTrust.contact(name)?'':name.slice(0,60);
        address.value=row.value;
        filter();
        if(!input.value)input.focus();
      }};
      if(native?.inviteContacts){
        try{native.inviteContacts(token,kind,'','pick');}catch{contactResults(token,[],'error');}
      }else{
        const prop=phone?'tel':'email';
        navigator.contacts.select(['name',prop],{multiple:false}).then(rows=>
          contactResults(token,rows.map(r=>({name:r.name?.[0],value:r[prop]?.[0]})),'ok')
        ).catch(e=>contactResults(token,[],e.name==='AbortError'?'cancel':'error'));
      }
    }
    if(native?.inviteContacts||navigator.contacts?.select){
      source.hidden=false;
      const options=source.querySelector('div');
      actions([['Mobile',()=>pick('phone'),'pick-phone'],['Email',()=>pick('email'),'pick-email']],options);
      for(const [i,b] of Array.from(options.children).entries()){
        const icon=document.createElement('canvas');
        icon.width=icon.height=18;icon.setAttribute('aria-hidden','true');
        FarmDevices.appIcon(icon,i?'invite':'calls');b.prepend(icon);
        b.setAttribute('aria-label',i?'Choose an email from contacts':'Choose a mobile number from contacts');
      }
    }
    actions([['Help sign in',()=>FarmJoin.help(again()),'identity-help']],root.querySelector('.invite-help'));
    actions([['Save invite',submit,'invite-new']],root.querySelector('.invite-submit'));
    root.querySelector('.invite-tools').before(hint);
    actions([['Manage access',()=>requests(again()),'invite-requests'],
      ['My account',()=>FarmFamilyKeys.open(null,again()),'invite-manage']],root.querySelector('.invite-tools'));
    function submit(){
      if(!root.isConnected||FarmLife.visiting||slot!==mapKey())return;
      const name=input.value.trim(),value=FarmTrust.contact(address.value);
      if(!name||/[<>@\u0000-\u001f]|(?:\d[(). +\-]*){7}/.test(name)){
        hint.textContent='Enter the name they’ll use in Ancestral.';input.focus();return;
      }
      const exact=matches.filter(c=>c.search.includes(normalize(name)));
      if(!value){
        if(!address.value.trim()&&exact.length===1)return openPerson(exact[0]);
        hint.textContent='Enter a valid mobile number or email.';address.focus();return;
      }
      const field=value.includes('@')?'email':'phone';
      // A picked name may refer to two different people. Never grant an
      // existing profile, or share somebody's sign-in, on a name match alone.
      if(exact.length){
        const back=again();
        const confirm=track(sheet('Who is this?',text(name)+'<div class="invite-confirm"></div>'),back);
        actions([...exact.map(c=>['Use '+c.name,()=>openPerson(c),'use-person']),
          ['Someone else',()=>saveNew(confirm),'invite-other']],confirm.querySelector('.invite-confirm'));
      }else saveNew(root);
      function saveNew(page){
        act(page,async()=>{
          const key=JSON.stringify([name,value]);
          if(slot!==mapKey()||FarmLife.visiting)return;
          if(attempt?.key!==key)attempt={key,id:'person:invite:'+uid()};
          const {id}=attempt;
          let person;
          const row=await assign(id,'',ref=>(person=contactPerson({name},ref)),{[field]:value});
          if(page.isConnected&&modal.open&&slot===mapKey()){
            // Back goes to a fresh picker, never a submit-ready duplicate.
            if(page!==root)FarmNavigation.returnTo(root);
            if(root.isConnected){input.value='';address.value='';filter();}
            edit({name,id,person,face:FarmKin.face(person),existing:row,contactRevision:row.contactRevision,goBack:()=>picker('',returnTo)},'Saved');
          }
        });
      }
    }
    function draw(){
      // Keep the entire search accessible. Only paint nearby pixel portraits.
      observer?.disconnect();
      const pending=new WeakMap(),fragment=document.createDocumentFragment();
      if(window.IntersectionObserver)observer=new IntersectionObserver((entries,watch)=>{
        for(const {target,isIntersecting} of entries)if(isIntersecting&&target.isConnected&&pending.has(target)){
          watch.unobserve(target);
          target.firstElementChild.outerHTML=pending.get(target).thumbnail();
        }
      },{root:list,rootMargin:'240px'});
      for(const [index,c] of matches.entries()){
        const b=document.createElement('button');b.type='button';b.className='life-option';
        b.dataset.choice='invite-'+c.key;b.setAttribute('aria-label','Invite '+c.name);
        if(!observer||index<12)b.innerHTML=c.thumbnail();
        else{
          b.innerHTML='<span class="life-portrait" aria-hidden="true"></span>';
          pending.set(b,c);observer.observe(b);
        }
        b.append(document.createTextNode(c.name));
        const row=assigned.get(c);
        if(row){
          const badge=document.createElement('small');badge.textContent=row.active?'Joined':'Invited';b.append(badge);
        }
        b.onclick=()=>openPerson(c);
        fragment.append(b);
      }
      list.replaceChildren(fragment);
    }
    function filter(position={}){
      const q=normalize(input.value);
      matches=[];
      if(q){
        if(!people){
          people=roster().filter(c=>c.id!=='jason');
          sync();
        }
        matches=[...people,...remote].filter(c=>c.search.some(alias=>alias.includes(q)));
        const score=c=>normalize(c.name)===q?0:normalize(c.name).startsWith(q)?1:2;
        matches.sort((a,b)=>score(a)-score(b)||a.name.localeCompare(b.name));
      }
      list.hidden=!matches.length;
      draw();
      list.scrollTop=position.scroll||0;
    }
    function sync(){
      if(!people)return;
      assigned.clear();remote.length=0;
      for(const row of records){
        if(row.role==='jason'||row.role===host())continue;
        const known=people.find(c=>c.role===row.role||row.castId&&c.ids.has(row.castId)||
          links.get('character:'+c.id)?.role===row.role);
        if(known){assigned.set(known,row);continue;}
        // Older story assignments remain manageable under Manage access.
        if(row.castId)continue;
        const person=FarmJoin.actor(row.role)||{name:row.name,id:row.role};
        const other={name:row.name,aliases:[row.name],key:row.role,search:[normalize(row.name)],resolve:()=>person,
          thumbnail:()=>FarmKin.face(person)};
        remote.push(other);assigned.set(other,row);
      }
    }
    function changed(){
      if(lookup?.root===root)lookup=null;
      hint.textContent='';
    }
    input.oninput=()=>{changed();filter();};
    address.oninput=changed;
    input.onkeydown=e=>{
      if(e.key!=='Enter'||e.isComposing)return;
      e.preventDefault();
      const exact=matches.filter(c=>normalize(c.name)===normalize(input.value));
      if(exact.length===1)openPerson(exact[0]);
      else address.focus();
    };
    root.closest('form').addEventListener('submit',submit);
    input.value=search;address.value=restore.address||'';
    filter(restore);
    function refresh(){
      listAccess(true).then(({assignments,pending,contactRevision})=>{
        if(!root.isConnected||slot!==mapKey())return;
        const help=root.querySelector('[data-choice=identity-help]');
        help.textContent='Help sign in';
        if(pending?.length){
          const count=document.createElement('small');
          count.textContent=pending.length+' waiting';
          help.append(count);
        }
        const handoffs=root.querySelector('.invite-handoff');
        handoffs.replaceChildren();
        actions(assignments.filter(a=>a.canHandoff).map(a=>['Play as '+a.name+' here',
          ()=>FarmJoin.handoff(a,contactRevision,again()),'identity-handoff']),handoffs);
        records=assignments;
        if(people){sync();filter({scroll:list.scrollTop});}
      }).catch(()=>{if(root.isConnected&&!hint.textContent)hint.textContent='Couldn’t check access. Try again when connected.';});
    }
    root.closest('form').addEventListener('farm-resume',refresh);
    refresh();
  }
  // Only the chosen entry reaches a field. Device suggestions are scoped
  // to this sheet and ignored after another search, navigation or sign-out.
  let lookup;
  function contactResults(token,rows,status){
    if(lookup?.token!==token)return;
    const {root,owner,show}=lookup;
    lookup=null;
    if(root.isConnected&&modal.open&&!FarmLife.visiting&&owner===mapKey())show(Array.isArray(rows)?rows:[],status);
  }
  // Read one matching suggestion without asking for access or changing a
  // saved link. Namesakes, truncated results and stale responses stay out.
  function localPhone(root,name,display){
    if(!root.isConnected||FarmLife.visiting||!localBook())return;
    const person=matchName(name),numbers=new Set();
    const collect=(n,phone)=>{
      if(matchName(n)!==person)return;
      const canonical=FarmPhoneNumbers.canonical(phone);
      if(canonical)numbers.add(canonical);
    };
    for(const c of FarmContactImport.list())if(!c.character)collect(c.name,c.phone);
    const show=(rows,status)=>{
      if(!localBook()||rows.length>=8)return;
      if(status==='ok'||status==='limited')for(const row of rows)collect(row?.name,row?.value);
      if(numbers.size===1)display([...numbers][0]);
    };
    const native=window.AncestralNative;
    if(!native?.inviteContacts)return show([],'unavailable');
    const token=uid();
    lookup={token,root,owner:mapKey(),show};
    try{native.inviteContacts(token,'phone',name,'search');}
    catch{contactResults(token,[],'error');}
  }
  function suggestions(root,name,field,changed){
    const kind=field.name,panel=root.querySelector('#invite-'+kind+'-results');
    const pick=root.querySelector('[data-pick="'+kind+'"]');
    const phone=kind==='phone';
    const native=window.AncestralNative;
    const web=navigator.contacts?.select;
    pick.hidden=!native?.inviteContacts&&!web;
    let timer,revision=0;
    function clear(){
      clearTimeout(timer);revision++;
      if(lookup?.field===field)lookup=null;
      panel.replaceChildren();panel.hidden=true;
    }
    function choose(value){
      clear();field.value=value;changed();field.blur();
    }
    function item(label,detail,action){
      const button=document.createElement('button');button.type='button';
      button.textContent=label;
      if(detail){const line=document.createElement('small');line.textContent=detail;button.append(line);}
      button.onpointerdown=e=>{if(e.pointerType==='mouse')e.preventDefault();};
      button.onclick=action;panel.append(button);panel.hidden=false;
    }
    function query(action='search'){
      clear();
      const version=revision,raw=field.value.trim();
      const term=raw||name;
      const q=normalize(term),digits=phone&&q.replace(/\D/g,'');
      const local=FarmContactImport.list().filter(c=>c[kind]&&(
        normalize(c.name).includes(q)||normalize(c[kind]).includes(q)||
        digits&&c[kind].replace(/\D/g,'').includes(digits))).map(c=>({name:c.name,value:c[kind]}));
      function show(rows,status){
        if(version!==revision||!root.isConnected)return;
        if(action==='search'&&document.activeElement!==field)return;
        panel.replaceChildren();panel.hidden=true;
        const found=new Set();
        if(action==='pick'&&rows.length===1&&rows[0].value)return choose(rows[0].value);
        if(status==='cancel')return;
        for(const c of action==='pick'?rows:[...rows,...local]){
          const value=String(c?.value||'').trim(),key=phone?FarmPhoneNumbers.canonical(value)||value:normalize(value);
          if(!value||found.has(key)||action!=='pick'&&value===raw)continue;
          found.add(key);item(c.name||value,c.name?value:'',()=>choose(value));
          if(action!=='pick'&&found.size>=4)break;
        }
        if(status==='permission')item('Allow contact suggestions','',()=>query('allow'));
        if(status==='denied'||status==='error'||action==='pick'&&!rows.length){
          const hint=document.createElement('small');
          hint.textContent=status==='denied'?'Contacts are off. Type here or pick a contact.':
            action==='pick'?'No '+(phone?'phone number':'email')+' available.':'Type here or pick a contact.';
          panel.append(hint);panel.hidden=false;
        }
      }
      if(native?.inviteContacts){
        const token=uid();
        lookup={token,field,root,owner:mapKey(),show};
        try{native.inviteContacts(token,kind,action==='pick'?'':term,action);}
        catch{contactResults(token,[],'error');}
      }else if(action==='pick'&&web){
        const prop=phone?'tel':'email';
        navigator.contacts.select(['name',prop],{multiple:false}).then(rows=>
          show(rows.flatMap(r=>(r[prop]||[]).map(value=>({name:r.name?.[0],value}))),'ok')
        ).catch(e=>show([],e.name==='AbortError'?'cancel':'error'));
      }else show([],'ok');
    }
    pick.onclick=()=>{field.blur();query('pick');};
    field.addEventListener('focus',()=>{
      if(field.readOnly)return;
      clearTimeout(timer);timer=setTimeout(()=>{if(root.isConnected&&document.activeElement===field)query();},70);
    });
    field.addEventListener('input',()=>{
      changed();clear();
      timer=setTimeout(()=>{if(root.isConnected&&document.activeElement===field)query();},140);
    });
    root.addEventListener('click',e=>{
      if(e.target!==field&&!e.composedPath().includes(panel)&&!pick.contains(e.target))clear();
    });
    field.onkeydown=e=>{
      if(e.key==='ArrowDown'&&!panel.hidden){e.preventDefault();panel.querySelector('button')?.focus();}
    };
    return clear;
  }
  function profileOf(p){
    const sex=p.sex||p.appearance?.sex||'Female';
    return {name:p.name,sex,appearance:AvatarMaker.normalize(p.appearance||AvatarMaker.preset(0,sex))};
  }
  // Personal row IDs, photos and notes never go to the service. Two people
  // with the same name receive distinct references that survive retries.
  async function assign(id,role,person,channels,shareContact=false,ifContactRevision){
    const links=associations(),slot=mapKey(),before=links.get(id);
    let ref=before?.ref;
    const fields={role,...channels,...(shareContact?{shareContact:true}:{})};
    if(Number.isSafeInteger(ifContactRevision))fields.ifContactRevision=ifContactRevision;
    const castId=person?.castId;
    const publicId=typeof castId==='string'&&/^[a-z][a-z0-9_-]{0,47}$/.test(castId)&&
      !players.includes(castId)&&!/^(?:contact|person|user|player|phone|local|device)(?:[-_]|$)|^p[0-9a-f]{12}$|[0-9a-f]{16}|[0-9]{7}/.test(castId);
    if(!role){
      if(!ref){
        ref=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
        links.set(id,{ref});localStorage.setItem(slot,JSON.stringify([...links]));
      }
      fields.ref=ref;
      fields.profile=profileOf(typeof person==='function'?person(ref):person);
    }
    if(publicId&&(!role||role.startsWith('p')))fields.profile={...fields.profile,castId};
    const result=await FarmJoin.identity('identity-assign',fields);
    if(slot!==mapKey()||result.role===result.host||result.role==='jason'||
      (role?role!==result.role:!/^p[a-f0-9]{12}$/.test(result.role)))throw Error('Choose the character again.');
    if(id){
      // Another address may have been saved while this request was in flight.
      const current=associations();
      current.set(id,{ref,role:result.role});
      localStorage.setItem(slot,JSON.stringify([...current]));
    }
    rememberRevision(result);
    window.FarmDirectory?.reload?.();
    FarmTogether.flush();
    return {...result,...channels};
  }
  function select(role,person,search='',returnTo=null,assignedRole,typed){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    if(FarmLife.visiting||person?.pet)return;
    if(role==='jason'||role===FarmLife.role&&role)return FarmFamilyKeys.open();
    if(!role&&!person)return picker(search);
    const saved=person||savedPlayer(role)||{};
    const key=role||saved.storyKey||saved.id;
    const id=contactKey({character:key});
    const name=role?FarmLife.names[role]:saved.name;
    const face=role?playerFace(role,saved):FarmKin.face(saved);
    const goBack=returnTo||(()=>picker(search));
    const selected=role||assignedRole||associations().get(id)?.role;
    const start=track(sheet('Invite '+name,fine('Checking sign-in details…')),goBack);
    act(start,async()=>{
      const {assignments,contactRevision}=await listAccess();
      if(!start.isConnected)return;
      const existing=assignments.find(row=>row.role===selected||saved.castId&&row.castId===saved.castId);
      // A local family card (including a tablet guardian) is only a suggestion.
      // Don't silently add somebody else's saved sign-in as a second method.
      const suggested={};
      for(const field of ['email','phone']){
        const value=FarmTrust.contact(saved[field]);
        if(value&&(typed===value||role==='luna'||!assignments.some(row=>row[field]?.toLowerCase()===value.toLowerCase())))
          suggested[field]=value;
      }
      FarmNavigation.replace();
      edit({role,person:saved,name,face,id,existing,goBack,suggested,typed,contactRevision});
    });
  }
  function edit(info,notice=''){
    const {role,person,name,face,id,existing,goBack,suggested={}}=info;
    const typed=info.typed,kind=typed?.includes('@')?'email':'phone';
    const adding=existing&&(typed&&existing[kind]!==typed||!existing.email&&!existing.phone);
    const value=adding?{...existing,...suggested}:existing||suggested;
    const shared=existing?.sharedEmail||existing?.sharedPhone;
    const shareable=existing&&!adding;
    const summary=notice||(adding?'Save to allow sign-in on a new device.':existing?existing.active?'Signed in':'Ready to sign in':'Add a mobile number or email to allow sign-in.');
    const field=(kind,label,type,max)=>'<div class="invite-field">'+
      '<label for="invite-'+kind+'">'+label+'</label>'+
      '<div><input id="invite-'+kind+'" type="'+type+'" name="'+kind+'" autocomplete="'+type+
      '" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-controls="invite-'+kind+
      '-results" maxlength="'+max+'"><button type="button" data-pick="'+kind+
      '" aria-label="Choose '+label.toLowerCase()+' from contacts" hidden>Contacts</button></div>'+
      '<div class="invite-suggest" id="invite-'+kind+'-results" hidden></div></div>';
    const root=track(sheet(existing?'Manage access':'Invite '+name,
      '<div class="invite-profile">'+(face||'')+'<div><strong>'+esc(name)+'</strong>'+
      '<small role="status" class="invite-state">'+esc(summary)+'</small></div></div>'+
      (shared?fine('Shared sign-in. Choose '+name+' when approving a device or opening the link.'):'')+
      '<div class="trust-form invite-form">'+field('email','Email','email',254)+field('phone','Mobile','tel',80)+'</div>'+
      '<div class="invite-next" hidden><div class="invite-share"></div>'+
        fine('If they have Ancestral, skip the invite message. Ask them to tap Show a code, then tap Help sign in here.')+
        '<div class="invite-help"></div></div><div class="invite-actions"></div>'),goBack);
    const email=root.querySelector('[name=email]'),phone=root.querySelector('[name=phone]');
    email.value=value.email||'';phone.value=value.phone||'';
    const controls=root.querySelector('.invite-actions');
    const stateLine=root.querySelector('.invite-state');
    // This is a public install link. The one-time proof comes later, only
    // when the recipient starts signing in on their own device.
    const share=root.querySelector('.invite-share'),next=root.querySelector('.invite-next');
    if(shareable){
      const buttons=[];
      for(const channel of ['phone','email']){
        const contact=FarmTrust.contact(existing[channel]);
        if(!contact)continue;
        const phone=channel==='phone';
        const message='Join me in Ancestral! https://ld0.org/ancestral/download\n'+
          'Sign in with this '+(phone?'mobile number':'email address')+'.'+
          (shared?' Choose '+name+' if asked.':'')+' If you need a sign-in link, let me know when you’re ready.';
        buttons.push([phone?'Text invite':'Email invite',()=>FarmTrust.compose(contact,message),'share-'+channel]);
      }
      next.hidden=!buttons.length;
      if(buttons.length){
        stateLine.textContent=(notice?'Saved. ':'')+(existing.active?'Signed in.':'Ready to invite.');
        actions([['Help sign in',()=>FarmJoin.help(()=>edit(info)),'identity-help']],next.querySelector('.invite-help'));
        root.querySelector('.invite-form').classList.add('invite-ready');
        for(const field of [email,phone]){
          field.readOnly=true;
          field.closest('.invite-field').hidden=!field.value;
        }
      }
      actions(buttons,share);
    }
    let editing=!existing;
    function changed(){
      if(editing)return;
      editing=true;
      next.hidden=true;
      root.querySelector('.invite-form').classList.remove('invite-ready');
      for(const field of [email,phone]){
        field.readOnly=false;field.closest('.invite-field').hidden=false;
      }
      stateLine.textContent='Save your changes to update sign-in.';
      primary.textContent='Save';
      primary.dataset.choice='keys-prepare';
    }
    function cancel(){edit({...info,typed:null});}
    function remove(){
      if(!existing)return;
      clear();
      const confirm=track(sheet('Revoke '+name+'?',text(name+' will be signed out on all devices.'),[
        ['Revoke',()=>act(confirm,async()=>{
          rememberRevision(await FarmJoin.identity('identity-revoke',{role:existing.role}));
          window.FarmDirectory?.reload?.();
          if(confirm.isConnected){
            FarmTogether.flush();
            if(!FarmNavigation.returnTo(root)||!FarmNavigation.pop())goBack();
          }
        }),'identity-revoke'],['Cancel',cancel,'identity-back']]),cancel);
    }
    if(!existing)actions([['Save invite',submit,'keys-prepare']],controls);
    else actions([['Edit',()=>{
      if(editing)return submit();
      changed();
      const target=email.value||!phone.value?email:phone;
      target.focus();target.select();
    },'identity-edit'],['Revoke',remove,'identity-remove']],controls);
    const primary=controls.firstElementChild;
    if(adding)changed();

    const clears=[email,phone].map(f=>suggestions(root,name,f,changed));
    function clear(){for(const reset of clears)reset();}
    function submit(){
      clear();
      return act(root,async()=>{
        const channels={};
        if(email.value.trim()){
          const address=FarmTrust.contact(email.value);
          if(!address?.includes('@'))throw Error('Check the email address.');
          channels.email=address;
        }
        if(phone.value.trim()){
          const number=FarmPhoneNumbers.canonical(phone.value);
          if(!number)throw Error('Check the phone number and country code.');
          channels.phone=number;
        }
        if(!channels.email&&!channels.phone)throw Error('Add an email address or phone number.');
        const row=await assign(id,existing?.role||role,person,channels,true,info.contactRevision);
        if(root.isConnected){FarmNavigation.replace();edit({...info,typed:null,contactRevision:row.contactRevision,existing:{...row,active:existing?.active}},'Saved');}
      });
    }
    root.closest('form').addEventListener('submit',()=>{if(editing)submit();});
  }
  function devices(returnTo=()=>FarmFamilyKeys.open()){
    const again=()=>devices(returnTo);
    const back=['Back',returnTo,'keys-back'];
    const root=track(sheet('Devices','<div class="porch-letters trust-log"></div>',[back]),back[1]);
    act(root,async()=>{
      const {devices:list}=await listAccess();
      if(!root.isConnected)return;
      const log=root.querySelector('.trust-log');
      if(!list?.length){log.textContent='No devices to manage.';return;}
      for(const d of list){
        const item=document.createElement('article');
        const kind=d.method==='organizer'?'Original organizer device':
          ({android:'Android',ios:'iPhone or iPad',browser:'Browser'})[d.platform]||'Device';
        const name=d.name?d.name+' · '+kind:kind;
        const label=d.current?name+' · This device':name;
        const detail=[d.at?new Date(d.at).toLocaleString():'',d.method==='email'?'Email':d.method==='phone'?'Mobile':''].filter(Boolean).join(' · ');
        item.textContent=label;
        if(detail)item.insertAdjacentHTML('beforeend',fine(detail));
        if(d.current&&FarmJoin.current()){
          actions([['Sign out this device',()=>FarmJoin.logout(),'keys-logout']],item);
        }else if(!d.current&&d.method!=='organizer'){
          actions([['Sign out',()=>{
            const confirm=track(sheet('Sign out '+name+'?',text('They can sign back in with a new link.')+fine(detail),[
              ['Sign out',()=>act(confirm,async()=>{
                await FarmJoin.identity('identity-disconnect',{device:d.id});
                if(confirm.isConnected){
                  if(FarmNavigation.returnTo(root))FarmNavigation.replace();
                  again();
                }
              }),'identity-disconnect'],['Cancel',again,'identity-back']]),again);
          },'identity-device']],item);
        }
        log.append(item);
      }
    });
  }
  function requests(goBack){
    if(window.FarmNameless?.active||FarmLife.visiting)return;
    if(typeof goBack!=='function')goBack=()=>picker();
    const again=()=>requests(goBack);
    const root=track(sheet('Manage access','<div class="porch-letters trust-log"></div>',[
      ['Refresh',again,'identity-refresh']]),goBack);
    const refresh=()=>act(root,async()=>{
      const list=root.querySelector('.trust-log');
      list.replaceChildren();
      const {assignments,contactRevision}=await listAccess();
      if(!root.isConnected)return;
      if(!assignments.length)list.textContent='No invitations yet.';
      for(const row of assignments.sort((a,b)=>a.name.localeCompare(b.name))){
        const item=document.createElement('article');
        if(row.role==='jason')item.textContent=row.name;
        else actions([[row.name,()=>{
          const c=roster().find(c=>c.role===row.role||row.castId&&c.ids.has(row.castId));
          const actor=c?.resolve()||FarmJoin.actor(row.role)||{id:row.role,name:row.name};
          FarmNavigation.push();
          edit({existing:row,contactRevision,person:actor,name:row.name,face:c?.thumbnail()||FarmKin.face(actor),goBack:again});
        },'identity-manage']],item);
        item.insertAdjacentHTML('beforeend',fine([row.active?'Signed in':'Invited',row.email,row.phone].filter(Boolean).join(' · ')));
        list.append(item);
      }
    });
    root.closest('form').addEventListener('farm-resume',refresh);
    refresh();
  }
  function contact(person,id,returnTo=null){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    if(!person||person.pet)return picker();
    const member=state.members.includes(person)&&roster().find(c=>c.ids.has('local:'+person.id));
    const role=member?member.role||'':players.includes(id)?id:exactRole(person.name);
    select(role,{...person,storyKey:member?.id||id||person.id},'',returnTo);
  }
  // Keep the mapping outside the game save. A linked character has a stable
  // cast key. For an imported person, use the private row ID, never a name.
  const mapKey=()=>FarmLife.keyFor(FarmLife.profile)+'.private-invites';
  const contactKey=c=>c.character?'character:'+c.character:'person:'+c.id;
  function associations(){
    try{return new Map(JSON.parse(localStorage.getItem(mapKey())||'[]'));}
    catch{return new Map();}
  }
  // A retry belongs to this authenticated installation and story. Keep its
  // private fields out of game snapshots and never store a login key here.
  function syncKey(){
    if(!FarmLife.profile||FarmLife.visiting||!FarmFamilyKeys.authorized()||window.FarmNameless?.active)return;
    const owner=FarmFamilyKeys.seat(),session=FarmJoin.current();
    const view=(localStorage.getItem('ancestral.family-view.v1')||'').split('.');
    const device=session?(view[2]===owner&&view[4]):localStorage.getItem('ancestral.family-device.v1')?.slice(0,16);
    if(owner&&device)return mapKey()+'.sync.'+owner+'.'+device;
  }
  function rememberRevision({contactRevision},slot=syncKey()){
    if(slot&&Number.isSafeInteger(contactRevision)){
      const key=slot+'.revision';
      try{if(Number(localStorage.getItem(key)||-1)<contactRevision)localStorage.setItem(key,contactRevision);}catch{}
    }
  }
  async function listAccess(includePending=false){
    const slot=syncKey(),result=await FarmJoin.identity('identity-list',includePending?{includePending:true}:{});
    if(slot===syncKey())rememberRevision(result,slot);
    return result;
  }
  function joinedLookup(){
    const members=new Set(FarmTogether.members()),links=associations();
    return c=>{
      if(c.character&&members.has(c.character))return c.character;
      const role=links.get(contactKey(c))?.role;
      return role&&members.has(role)?role:'';
    };
  }
  const joined=c=>joinedLookup()(c);
  function contactPerson(c,ref){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    const id=c.character;
    if(id){
      const saved=id.startsWith('local:')&&state.members.find(p=>p.id===id.slice(6)&&!p.pet);
      const who=saved||FarmKin.roster().find(p=>p.id===id)||FarmCards.identities().find(p=>p.id===id);
      if(who)return FarmKin.identity(who);
    }
    // Never use private contact photos, addresses or notes for portraits.
    // Contacts with no display name still get a distinct playable character.
    const name=String(c.name||'').trim().slice(0,60);
    const safe=name&&!/@|[<>\u0000-\u001f]|(?:\d[(). +\-]*){7}/.test(name);
    const appearance=AvatarMaker.preset(parseInt(ref.slice(0,2),16)%16,'Female');
    return {name:safe?name:'Friend '+ref.slice(0,4),sex:appearance.sex,appearance};
  }
  // Only a deliberate save links a contact. Browsing phone suggestions,
  // importing a file or opening an old backup never grants anyone access.
  function channels(c){
    const phone=FarmPhoneNumbers.canonical(c.phone),email=FarmTrust.contact(c.email);
    return {...(phone?{phone}:{}),...(email?.includes('@')?{email}:{})};
  }
  async function allow(c,cast,assignments,{editing=false,revision,guard}={}){
    const data=channels(c),links=associations();
    if(!data.email&&!data.phone)throw Error('Check the number or email.');
    const entry=cast.find(p=>p.ids.has(c.character));
    const role=entry?.role||(players.includes(c.character)?c.character:'');
    const id=entry?contactKey({character:entry.id}):contactKey(c);
    const prior=role||links.get(id)?.role,castId=entry?.castId||c.castId;
    const existing=assignments.find(a=>a.role===prior||castId&&castId===a.castId);
    if(existing){
      // Adding one sign-in method must leave the other one intact.
      for(const kind of ['phone','email']){
        if(!existing[kind])continue;
        if(!data[kind])data[kind]=existing[kind];
        else if(!editing&&existing[kind].toLowerCase()!==data[kind].toLowerCase())
          throw Error('Check the sign-in details in Invite.');
      }
      if(data.phone===existing.phone&&data.email===existing.email)return existing;
    }
    if(guard==='stale'||guard==='unknown'&&(existing||links.get(id)?.role))
      throw Object.assign(Error('Check the sign-in details in Invite.'),{code:409});
    return assign(id,existing?.role||role,entry?entry.resolve():ref=>contactPerson(c,ref),data,true,revision);
  }
  // A typed contact can be tied to a known person when the user sees
  // exactly who will receive that sign-in before tapping Save.
  function contactMatch(name,cast){
    const target=matchName(name);
    if(!target)return;
    const matches=cast.filter(p=>p.id!=='jason'&&p.aliases.some(a=>matchName(a)===target));
    return matches.length===1?matches[0]:null;
  }
  function memberContact(p){
    const character=players.includes(p.id)?p.id:exactRole(p.name)||'local:'+p.id;
    return {id:'member:'+p.id,character,name:p.name,phone:p.phone,email:p.email};
  }
  // Only direct saves enter this queue. Never infer permission from finding
  // an address in an old backup, a search result or an imported file.
  function pending(slot){
    try{return JSON.parse(localStorage.getItem(slot)||'[]');}catch{return [];}
  }
  function store(slot,rows){
    if(rows.length)localStorage.setItem(slot,JSON.stringify(rows));
    else localStorage.removeItem(slot);
  }
  function notice(message){
    const hint=modal.open&&modal.querySelector('.directory-contacts .directory-hint');
    if(hint)hint.textContent=message;
    toast(message);
  }
  function stillSaved(c){
    let row;
    if(c.id.startsWith('member:')){
      const p=state.members.find(p=>'member:'+p.id===c.id&&!p.pet);
      if(p)row=memberContact(p);
    }else if(c.id==='luna')row={character:'luna',phone:FarmLunaTablet.contact()};
    else if(c.id.startsWith('card:'))row=FarmCards.privateContacts().find(r=>r.id===c.id);
    else row=FarmContactImport.find(c.id);
    if(!row||row.character!==c.character)return false;
    const saved=channels(row);
    return (!c.email||saved.email===c.email)&&(!c.phone||saved.phone===c.phone);
  }
  let draining,retry;
  async function drain(slot,firstToken){
    while(slot===syncKey()){
      const [job]=pending(slot);
      if(!job)return;
      const {c,token}=job,first=token===firstToken;
      let result,base;
      try{
        if(!stillSaved(c)){
          store(slot,pending(slot).filter(j=>j.token!==token));
          continue;
        }
        const {assignments,contactRevision}=await listAccess();
        if(slot!==syncKey())return;
        const rows=pending(slot);
        if(rows[0]?.token!==token)continue;
        // A lost reply may have changed the server. Never blindly replay
        // over a newer edit or resurrect a character someone has revoked.
        base=contactRevision;
        const guard=first||job.revision===base?false:job.revision==null?'unknown':'stale';
        if(!guard){rows[0].revision=base;store(slot,rows);}
        result=await allow(c,roster(),assignments,{editing:true,revision:base,guard});
        if(slot!==syncKey())return;
        notice(result.name+' can sign in.');
      }catch(e){
        if(slot!==syncKey())return;
        if(!e.code||e.code>=500||e.code===429){
          notice('Saved here. Sign-in will sync when connected.');
          retry=setTimeout(resumeSaves,30000);
          return;
        }
        notice('Saved here only. Review sign-in in Invite.');
      }
      const rest=pending(slot).filter(j=>j.token!==token);
      // Advance only the jobs in this local batch, never unrelated edits.
      if(result?.contactRevision===base+1)for(const next of rest){
        if(next.revision===base)next.revision=result.contactRevision;
      }
      store(slot,rest);
    }
  }
  function resumeSaves(firstToken){
    const slot=syncKey();
    if(!slot||!pending(slot).length)return;
    if(draining?.slot===slot)return draining.task;
    clearTimeout(retry);
    const task=drain(slot,firstToken).catch(()=>notice('Saved here only. Review sign-in in Invite.'))
      .finally(()=>{if(draining?.slot===slot)draining=null;});
    draining={slot,task};
    return task;
  }
  for(const event of ['load','online','pageshow','focus'])window.addEventListener(event,resumeSaves);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)resumeSaves();});
  function saved(c,before){
    const slot=syncKey();
    if(!slot||!c?.id||c.character==='jason'||c.character===FarmFamilyKeys.seat())return;
    // Do not send unchanged fields. A newer address may have been set in
    // Invite or on another device since this local contact was created.
    const old=channels(before||{}),data=channels(c);
    for(const key of ['phone','email'])if(old[key]===data[key])delete data[key];
    if(!data.phone&&!data.email)return;
    const rows=pending(slot),token=uid(),revision=localStorage.getItem(slot+'.revision');
    // Coalesce multiple edits of a single local card while offline.
    const previous=rows.findIndex(j=>j.c.id===c.id&&j.c.character===c.character);
    if(previous>=0){
      const [job]=rows.splice(previous,1);
      for(const key of ['phone','email'])if(old[key]&&old[key]===job.c[key]&&!data[key]&&c[key])data[key]=old[key];
    }
    const entry={id:c.id,name:c.name,character:c.character,...data};
    rows.push({c:entry,token,revision:revision===null?null:Number(revision)});
    try{store(slot,rows);}catch{return notice('Saved here only. Review sign-in in Invite.');}
    return resumeSaves(token);
  }
  function saveMember(next,before){
    if(!next||next.pet||next.id==='self'||next.phone===before?.phone&&next.email===before?.email)return;
    return saved(memberContact(next),before);
  }
  // Selected contacts become eligible to sign in. Only a request on the
  // recipient's device generates a link, so no public download or SMS
  // permission is needed to grant access.
  async function contacts(list,back){
    if(window.FarmNameless?.active)return FarmNameless.privateFeature();
    if(FarmLife.visiting||!list.length)return;
    const slot=mapKey(),selected=new Map(),already=joinedLookup();
    for(const c of list){
      if(!c.id||c.character===FarmLife.role||c.character==='jason'||already(c))continue;
      const id=contactKey(c);
      if(!selected.has(id))selected.set(id,{contact:{...c}});
    }
    const rows=[...selected.values()];
    const page=track(sheet('Invitations','<div class="join-offer"></div>'),back);
    const box=page.querySelector('.join-offer');
    const active=()=>page.isConnected&&modal.open&&slot===mapKey()&&!FarmLife.visiting;
    if(!rows.length){box.textContent='These players have already joined.';return;}
    if(rows.length>24){box.textContent='Choose up to 24 people at a time.';return;}
    const line=document.createElement('p');line.setAttribute('role','status');box.append(line);
    line.textContent='Saving access…';
    const cast=roster();
    let assignments=[],contactRevision;
    try{({assignments,contactRevision}=await listAccess());}
    catch(e){line.textContent=e.message;return;}
    for(const [i,row] of rows.entries()){
      if(!active())return;
      try{
        const result=await allow(row.contact,cast,assignments,{revision:contactRevision});
        contactRevision=result.contactRevision??contactRevision;
        assignments=[...assignments.filter(a=>a.role!==result.role),result];
      }catch(e){row.error=e.message||'Could not invite this person.';}
      line.textContent='Saving access · '+(i+1)+' of '+rows.length;
    }
    if(!active())return;
    FarmTogether.flush();
    const failed=rows.filter(r=>r.error);
    line.textContent=(rows.length-failed.length)+' of '+rows.length+' can sign in with their saved email or mobile number.';
    for(const row of failed)box.insertAdjacentHTML('beforeend',fine(row.contact.name+' · '+row.error));
    actions([['Help sign in',()=>FarmJoin.help(back),'identity-help'],failed.length&&['Retry failed invites',()=>contacts(failed.map(r=>r.contact),back),'contact-retry'],
      ['Manage access',()=>requests(back),'invite-requests']],box);
  }
  return {picker,contact,select,contacts,saved,saveMember,associations,listAccess,contactMatch,joined,joinedLookup,requests,devices,back,track,contactResults,localPhone,roster,directoryRoster,matchName,knownPerson};
})();
