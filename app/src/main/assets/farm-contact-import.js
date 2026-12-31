/* A local address book for Contacts, SMS, What? and Email. Importing a
   contact never assigns a character, invites them or grants access. */
'use strict';
window.FarmContactImport=(()=>{
  const {show,fine}=FarmPage;
  const key=()=>FarmCards.bookKey()+'.private-imports';
  const here=()=>!!FarmCards.bookKey();
  const clean=(v,max)=>String(v||'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,max);
  function card(src,nameOnly=false){
    if(!src||typeof src!=='object')return null;
    const name=clean(src.name,100);
    const email=clean(src.email,254).replace(/^mailto:/i,'');
    const phone=clean(src.mobile||src.phone,60).replace(/^tel:/i,'');
    const safe=FarmPhoneNumbers.canonical(phone)||(/^\+?[\d() .-]+$/.test(phone)&&/^\d{7,15}$/.test(phone.replace(/\D/g,''))?phone:'');
    const addr=/^[^\s<>@,;:?]+@[^\s<>@,;:?]+\.[^\s<>@,;:?]+$/.test(email)?email:'';
    if(!name||!nameOnly&&!safe&&!addr)return null;
    const result={name,phone:safe,email:addr};
    if(FarmCards.allowedPhoto(src.photo))result.photo=src.photo;
    return result;
  }
  function imported(){
    if(!here())return [];
    try{return JSON.parse(localStorage.getItem(key())||'[]').filter(c=>c&&card(c,true)&&typeof c.id==='string'&&c.id.startsWith('import:'));}
    catch{return [];}
  }
  function store(rows){
    if(!here())return false;
    try{localStorage.setItem(key(),JSON.stringify(rows));return true;}
    catch{toast('This device is full. Try fewer contacts.');return false;}
  }
  // Names alone, or a shared phone alone, never establish an identity.
  const signatures=c=>[c.phone?.replace(/\D/g,''),c.email?.toLowerCase()].filter(Boolean)
    .map(v=>JSON.stringify([c.name.toLowerCase(),v]));
  function list(){
    if(!here())return [];
    const rows=[],seen=new Set(),roles=new Set();
    function add(p,id,character=''){
      const entry=card(p,id.startsWith('import:'));
      if(!entry||character===FarmLife.role&&character)return;
      const ids=signatures(entry);
      if(character?roles.has(character):ids.some(v=>seen.has(v)))return;
      if(character)roles.add(character);
      ids.forEach(v=>seen.add(v));
      rows.push({id,...entry,character});
    }
    for(const p of FarmCards.privateContacts())add(p,p.id,p.character);
    if(FarmCards.ownsHousehold()){
      for(const p of state.members){
        if(p.pet)continue;
        const role=['mei','luna','ramya','jason'].includes(p.id)?p.id:String(p.name||'').trim().toLowerCase();
        add(p,'member:'+p.id,['mei','luna','ramya','jason'].includes(role)?role:'local:'+p.id);
      }
    }
    for(const p of imported())add(p,p.id,p.character);
    return rows;
  }
  // Store a bounded square thumbnail only. No original file or EXIF metadata.
  async function thumbnail(file){
    if(!file||file.size>24*1024*1024||!file.type.startsWith('image/'))return '';
    const image=new Image(),url=URL.createObjectURL(file);
    try{
      image.src=url;await image.decode();
      const canvas=document.createElement('canvas'),n=Math.min(image.naturalWidth,image.naturalHeight);
      canvas.width=canvas.height=96;
      canvas.getContext('2d').drawImage(image,(image.naturalWidth-n)/2,(image.naturalHeight-n)/2,n,n,0,0,96,96);
      return canvas.toDataURL('image/jpeg',.82);
    }catch{return '';}finally{URL.revokeObjectURL(url);}
  }
  function edit(row,back,query='',invite=false){
    if(!here())return toast('Sign in to use private contacts.');
    const old=row&&imported().find(r=>r.id===row.id);
    if(row&&!old)return back();
    const owner=key(),seat=FarmFamilyKeys.seat(),dest=FarmTrust.contact(query);
    const current=()=>here()&&key()===owner&&seat===FarmFamilyKeys.seat();
    const draft=old||(dest?{[dest.includes('@')?'email':'phone']:dest}:{name:query.trim()});
    const grant=invite||!!(old?.character&&!old.local);
    const root=show(old?'Edit contact':grant?'Add and invite':'Add a contact',
      '<div class="contact-picture"><button type="button" data-photo="pick"></button>'+
      '<button type="button" data-photo="clear">Remove photo</button></div>'+
      input('name','Name',draft.name||'','','text',true,100)+
      (grant?'<small class="life-note contact-grant" aria-live="polite"></small>':'')+
      input('phone','Phone',draft.phone||'','Optional','tel',false,60)+
      input('email','Email',draft.email||'','Optional','email',false,254),[
      [grant?'Save and allow sign-in':'Save',saveEntry,'contact-save'],
      ['Cancel',back,'contact-cancel'],
      old&&['Remove from Contacts',()=>show('Remove '+old.name+'?',fine('This only removes your local copy.'),[
        ['Remove',()=>{if(current()&&store(imported().filter(c=>c.id!==old.id)))back();},'contact-delete'],
        ['Keep',()=>FarmNavigation.pop()||edit(old,back),'contact-keep']],'contact-add'),'contact-remove']
    ],'contact-add');
    const name=root.querySelector('[name=name]'),cast=grant?FarmInvites.roster():[];
    const pick=root.querySelector('[data-photo=pick]'),clear=root.querySelector('[data-photo=clear]');
    let photo=FarmCards.allowedPhoto(draft.photo)?draft.photo:'';
    function paint(){
      pick.replaceChildren();clear.hidden=!photo;
      if(photo){const img=new Image();img.alt='';img.src=photo;pick.append(img);}
      pick.append(photo?'Change photo':'Add photo');
    }
    paint();
    clear.onclick=()=>{photo='';paint();};
    pick.onclick=()=>{
      const file=document.createElement('input');file.type='file';file.accept='image/*';
      file.onchange=async()=>{
        if(!file.files.length)return;
        pick.disabled=true;
        const image=await thumbnail(file.files[0]);
        pick.disabled=false;
        if(!root.isConnected||!current())return;
        if(!image)return toast('Choose a photo smaller than 24 MB.');
        photo=image;paint();
      };
      file.click();
    };
    function target(){
      return old?.character?cast.find(c=>c.id===old.character):!old&&FarmInvites.contactMatch(name.value,cast);
    }
    function describe(){
      const entry=target();
      root.querySelector('.contact-grant').textContent=entry?'Save to let this person sign in as '+entry.name+'.':
        'Saving lets this person sign in by text or email.';
    }
    if(grant){name.oninput=describe;describe();}
    function saveEntry(){
      if(!root.isConnected||!modal.open||!current())return;
      if(pick.disabled)return toast('Finishing the photo…');
      const data=Object.fromEntries(new FormData(root.closest('form'))),item=card({...data,photo},!grant);
      if(!item||data.phone.trim()&&!item.phone||data.email.trim()&&!item.email)
        return toast(!data.name.trim()?'Enter a name.':grant?'Add a working phone number or email.':'Check the phone number or email.');
      const dest=new Set(signatures(item));
      if(list().some(c=>c.id!==old?.id&&signatures(c).some(t=>dest.has(t))))return toast('Already in Contacts.');
      const rows=imported().filter(c=>c.id!==old?.id);
      const next={...item,id:old?.id||'import:'+uid(),local:!grant,character:grant?target()?.id||old?.character||'':''};
      if(store([...rows,next])){
        if(grant&&(next.phone!==old?.phone||next.email!==old?.email))FarmInvites.saved(next,old);
        back([next]);
      }
    }
    root.closest('form').addEventListener('submit',saveEntry);
  }

  function vcard(raw){
    const list=[];
    for(const block of raw.replace(/\r\n?/g,'\n').replace(/\n[ \t]/g,'').split(/^BEGIN:VCARD[ \t]*$/im).slice(1)){
      const r={};
      for(const line of block.split('\n')){
        const pos=line.indexOf(':');
        if(pos<0)continue;
        const field=line.slice(0,pos).replace(/^item\d+\./i,'').toUpperCase();
        const type=field.split(';')[0];
        if(type==='END')break;
        const v=line.slice(pos+1).replace(/\\([,;\\])/g,'$1').trim();
        if(type==='FN')r.name=v;
        if(type==='N'&&!r.name){const [last,first]=v.split(';');r.name=[first,last].filter(Boolean).join(' ');}
        if(type==='TEL'&&!/FAX/.test(field)){
          if(!r.phone)r.phone=v;
          if(/CELL|PREF/.test(field)&&!r.mobile)r.mobile=v;
        }
        if(type==='EMAIL'&&(!r.email||/PREF/.test(field)))r.email=v;
      }
      list.push(r);
    }
    return list;
  }
  function csv(raw){
    // Quoted commas, doubled quotes and embedded newlines occur in Google exports.
    const rows=[];
    let quoted=false,value='',fields=[];
    const s=raw.replace(/\r\n?/g,'\n')+'\n';
    for(let i=0;i<s.length;i++){
      const c=s[i];
      if(c==='"'){
        if(quoted&&s[i+1]==='"'){value+='"';i++;}
        else quoted=!quoted;
      }else if(!quoted&&(c===','||c==='\n')){
        fields.push(value.trim());value='';
        if(c==='\n'){rows.push(fields);fields=[];}
      }else value+=c;
    }
    const names=(rows.shift()||[]).map(h=>h.toLowerCase());
    return rows.map(row=>{
      const get=re=>row[names.findIndex(h=>re.test(h))]||'';
      const name=get(/^(?:name|full name|display name)$/)||
        [get(/^(?:given name|first name)$/),get(/^(?:family name|last name)$/)].filter(Boolean).join(' ');
      const find=re=>row.find((v,i)=>v&&re.test(names[i]))||'';
      return {name,phone:find(/^(?:phone(?: \d+ - value)?|mobile(?: phone)?|phone number)$/),
        email:find(/^e-?mail(?: \d+ - value| address)?$/)};
    });
  }
  let waiting;
  function receive(token,raw,error=''){
    if(!waiting||token!==waiting.token)return;
    const {root,owner,seat,back,file}=waiting;
    waiting=null;
    if(!root.isConnected||!modal.open||!here()||key()!==owner||seat!==FarmFamilyKeys.seat())return;
    if(error)return toast(error);
    if(!raw||Array.isArray(raw)&&!raw.length)return;
    if(typeof raw==='string'){
      if(raw.length>8000000)return toast('Choose a file smaller than 8 MB.');
      raw=/^BEGIN:VCARD/im.test(raw)?vcard(raw):csv(raw);
    }
    if(!Array.isArray(raw)||raw.length>5000)return toast('Choose up to 5,000 contacts.');
    const seen=new Set(list().flatMap(signatures)),added=[];
    for(const r of raw){
      const item=card(r);
      if(!item)continue;
      const ids=signatures(item);
      if(ids.some(i=>seen.has(i)))continue;
      ids.forEach(i=>seen.add(i));added.push(item);
    }
    if(!added.length)return toast('No new names with a phone number or email.');
    // Android returns a directory, while iOS and web return an already
    // selected subset. Never preselect the entire Android address book.
    const choose=!file&&native?.importPeople&&added.length>1;
    const selected=new Set(choose?[]:added);
    added.sort((a,b)=>a.name.localeCompare(b.name));
    const preview=show('Import contacts',
      '<section class="contact-preview"><div><input type="search" placeholder="Find someone" aria-label="Find someone" autocomplete="off">'+
      '<button type="button" data-pick-all></button></div><section role="group" aria-label="Contacts"></section></section>'+
      fine('Saved on this device only.'),[
      ['Add to Contacts',()=>{
        if(!preview.isConnected||!modal.open||!here()||key()!==owner||seat!==FarmFamilyKeys.seat())return;
        const rows=[...selected].map(c=>({...c,id:'import:'+uid(),local:true}));
        if(rows.length&&store(imported().concat(rows)))back(rows);
      },'contact-import'],
      ['Cancel',back,'contact-cancel']
    ],'contact-add');
    const field=preview.querySelector('input'),all=preview.querySelector('[data-pick-all]');
    const choices=preview.querySelector('.contact-preview section'),save=preview.querySelector('[data-choice=contact-import]');
    let shown=added;
    function state(){
      all.disabled=!shown.length;
      all.textContent=shown.length&&shown.every(c=>selected.has(c))?'Clear':'Select all';
      save.disabled=!selected.size;
      save.textContent=selected.size?'Import ('+selected.size+')':'Choose contacts';
    }
    function render(){
      const q=field.value.trim().toLowerCase(),digits=q.replace(/\D/g,'');
      shown=!q?added:added.filter(c=>[c.name,c.email,c.phone].some(s=>s.toLowerCase().includes(q))||
        digits&&c.phone.replace(/\D/g,'').includes(digits));
      choices.replaceChildren();choices.scrollTop=0;
      let index=0;
      function batch(){
        for(const c of shown.slice(index,index+80)){
          const label=document.createElement('label'),check=document.createElement('input'),info=document.createElement('span');
          check.type='checkbox';check.checked=selected.has(c);
          check.onchange=()=>{if(check.checked)selected.add(c);else selected.delete(c);state();};
          info.textContent=c.name;
          for(const val of [c.phone,c.email].filter(Boolean)){
            const line=document.createElement('small');line.textContent=val;info.append(line);
          }
          label.append(check);
          if(c.photo){const img=new Image();img.alt='';img.src=c.photo;label.append(img);}
          label.append(info);choices.append(label);
        }
        index+=80;
        if(index<shown.length){
          const more=document.createElement('button');more.type='button';more.textContent='Show more';
          more.onclick=()=>{more.remove();batch();};choices.append(more);
        }
      }
      batch();state();
      if(!shown.length)choices.textContent='No matches.';
    }
    field.oninput=render;
    all.onclick=()=>{
      const clear=shown.every(c=>selected.has(c));
      for(const c of shown)if(clear)selected.delete(c);else selected.add(c);
      render();
    };
    render();
  }
  function open(back=()=>FarmLife.open('contacts'),hook=false){
    if(!here())return toast('Sign in to use private contacts.');
    const root=show('Add contacts',fine('Your contacts stay on this device.'),[
      (native?.importPeople||native?.choosePeople||navigator.contacts?.select)&&
        ['From this phone',()=>pick(false),'contact-phone','Use your phone contacts'],
      ['From a file',()=>pick(true),'contact-file','Google CSV or Apple vCard (.vcf)'],
      ['Type a name',()=>edit(null,back),'contact-type'],
      ['Back',()=>hook?back():FarmNavigation.pop()||back(),'contact-back']
    ],'contact-add');
    if(hook)FarmNavigation.onBack(()=>{back();return true;},root);
    async function pick(file){
      const token=uid();
      waiting={token,root,owner:key(),seat:FarmFamilyKeys.seat(),back,file};
      try{
        if(native?.importPeople)return native.importPeople(token,file);
        if(file){
          const el=document.createElement('input');
          el.type='file';el.accept='.csv,.vcf,.vcard,text/csv,text/vcard,text/x-vcard';
          el.onchange=async()=>{
            const selected=el.files?.[0];
            if(!selected)return;
            if(selected.size>8000000)return receive(token,null,'Choose a file smaller than 8 MB.');
            try{receive(token,await selected.text());}catch{receive(token,null,'Try another contact file.');}
          };
          el.click();
        }else if(native?.choosePeople)native.choosePeople(token);
        else{
          const allowed=await navigator.contacts.getProperties?.();
          const fields=['name','tel','email','icon'].filter(k=>k==='icon'?allowed?.includes(k):!allowed||allowed.includes(k));
          const people=await navigator.contacts.select(fields,{multiple:true});
          const cards=people.map(p=>({name:p.name?.[0],phone:p.tel?.[0],email:p.email?.[0]}));
          for(const [i,p] of people.slice(0,100).entries())if(p.icon?.[0])cards[i].photo=await thumbnail(p.icon[0]);
          receive(token,cards);
        }
      }catch(e){receive(token,null,e.name==='AbortError'?'':'Try a contact file instead.');}
    }
  }
  // Consumers get only explicit local rows, never inferred sign-in addresses
  // or a raw OS phone book. A role requires a known, joined character.
  function people(){
    if(!here())return [];
    let stars=new Set();
    try{stars=new Set(JSON.parse(localStorage.getItem(FarmCards.bookKey()+'.private-directory'))?.favourites);}catch{}
    const joined=new Set(FarmTogether.members?.()||[]);
    return list().map(c=>{
      const role=joined.has(c.character)?c.character:'';
      const favorite=stars.has('potential:'+c.id)||!!role&&stars.has('joined:'+role);
      return {id:c.id,name:c.name,phone:c.phone,email:c.email,photo:c.photo||'',role,favorite};
    }).sort((a,b)=>Number(b.favorite)-Number(a.favorite)||a.name.localeCompare(b.name));
  }
  function importContacts(onBack){
    if(!here()){toast('Open your own phone to import contacts.');return Promise.resolve([]);}
    const parent=modal.open&&modal.querySelector('#editor'),owner=key(),seat=FarmFamilyKeys.seat();
    return new Promise(resolve=>{
      let done=false;
      // The same dialog hosts every app. A close event queued for its
      // previous contents can arrive after the new picker has opened.
      const closed=()=>{
        if(modal.open)return;
        modal.removeEventListener('close',closed);
        done=true;resolve([]);
      };
      modal.addEventListener('close',closed);
      open(rows=>{
        if(done)return;
        done=true;modal.removeEventListener('close',closed);
        if(!here()||key()!==owner||seat!==FarmFamilyKeys.seat())return resolve([]);
        const ids=new Set(Array.isArray(rows)?rows.map(r=>r.id):[]);
        const saved=ids.size?people().filter(c=>ids.has(c.id)):[];
        if(!parent||!FarmNavigation.returnTo(parent))closeModal();
        resolve(saved);
        onBack?.(saved);
      },true);
    });
  }
  Object.assign(FarmPeople,{list:people,importContacts});
  return {open,edit,list,receive,find:id=>imported().find(c=>c.id===id)};
})();
