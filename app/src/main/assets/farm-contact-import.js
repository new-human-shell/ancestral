/* This address book lives outside game snapshots and house visits. Only
   individual saves and chosen people can become sign-in contacts. */
'use strict';
window.FarmContactImport=(()=>{
  const {show,fine,text}=FarmPage;
  const key=()=>FarmLife.keyFor(FarmLife.profile)+'.private-imports';
  const here=()=>!!FarmLife.profile&&!FarmLife.visiting;
  const clean=(v,max)=>String(v||'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,max);
  function card(src){
    const name=clean(src.name,100);
    const email=clean(src.email,254).replace(/^mailto:/i,'');
    const phone=clean(src.mobile||src.phone,60).replace(/^tel:/i,'');
    const safe=FarmPhoneNumbers.canonical(phone)||(/^\+?[\d() .-]+$/.test(phone)&&/^\d{7,15}$/.test(phone.replace(/\D/g,''))?phone:'');
    const addr=/^[^\s<>@,;:?]+@[^\s<>@,;:?]+\.[^\s<>@,;:?]+$/.test(email)?email:'';
    return name&&(safe||addr)?{name,phone:safe,email:addr}:null;
  }
  function imported(){
    if(!here())return [];
    try{return JSON.parse(localStorage.getItem(key())||'[]').filter(c=>c&&card(c)&&c.id.startsWith('import:'));}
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
      const entry=card(p);
      if(!entry||character===FarmLife.role&&character)return;
      const ids=signatures(entry);
      if(character?roles.has(character):ids.some(v=>seen.has(v)))return;
      if(character)roles.add(character);
      ids.forEach(v=>seen.add(v));
      rows.push({id,...entry,character});
    }
    for(const p of FarmCards.privateContacts())add(p,p.id,p.character);
    if(!FarmLife.profile.invited&&Homestead.owner()===FarmLife.role){
      for(const p of state.members){
        if(p.pet)continue;
        const role=['mei','luna','ramya','jason'].includes(p.id)?p.id:String(p.name||'').trim().toLowerCase();
        add(p,'member:'+p.id,['mei','luna','ramya','jason'].includes(role)?role:'local:'+p.id);
      }
    }
    for(const p of imported())add(p,p.id,p.character);
    return rows;
  }
  function edit(row,back,query=''){
    if(!here())return;
    const old=row&&imported().find(r=>r.id===row.id);
    if(row&&!old)return back();
    const owner=key(),dest=FarmTrust.contact(query);
    const draft=old||(dest?{[dest.includes('@')?'email':'phone']:dest}:{name:query.trim()});
    const root=show(old?'Edit contact':'Add a contact',
      input('name','Name',draft.name||'','','text',true,100)+
      '<small class="life-note contact-grant" aria-live="polite"></small>'+
      input('phone','Phone',draft.phone||'','','tel',false,60)+
      input('email','Email',draft.email||'','','email',false,254),[
      ['Save',saveEntry,'contact-save'],
      ['Cancel',back,'contact-cancel'],
      old&&['Remove from Contacts',()=>show('Remove '+old.name+'?',fine('To remove sign-in access, open Invite → Manage access.'),[
        ['Remove',()=>{if(key()===owner&&store(imported().filter(c=>c.id!==old.id)))back();},'contact-delete'],
        ['Keep',()=>FarmNavigation.pop()||edit(old,back),'contact-keep']],'contact-add'),'contact-remove']
    ],'contact-add');
    const name=root.querySelector('[name=name]'),cast=FarmInvites.roster();
    function target(){
      return old?.character?cast.find(c=>c.id===old.character):!old&&FarmInvites.contactMatch(name.value,cast);
    }
    function describe(){
      const entry=target();
      root.querySelector('.contact-grant').textContent=entry?'Save to let this person sign in as '+entry.name+'.':
        'Saving lets this person sign in by text or email.';
    }
    name.oninput=describe;describe();
    function saveEntry(){
      if(!root.isConnected||!here()||owner!==key())return;
      const data=Object.fromEntries(new FormData(root.closest('form'))),item=card(data);
      if(!item||data.phone.trim()&&!item.phone||data.email.trim()&&!item.email)
        return toast('Check the name and add a working phone number or email.');
      const dest=new Set(signatures(item));
      if(list().some(c=>c.id!==old?.id&&signatures(c).some(t=>dest.has(t))))return toast('Already in Contacts.');
      const rows=imported().filter(c=>c.id!==old?.id);
      const next={...item,id:old?.id||'import:'+uid(),character:target()?.id||old?.character||''};
      if(store([...rows,next])){
        if(next.phone!==old?.phone||next.email!==old?.email)FarmInvites.saved(next,old);
        back();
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
    const {root,owner,back,file}=waiting;
    waiting=null;
    if(!root.isConnected||!modal.open||!here()||key()!==owner)return;
    if(error)return toast(error);
    if(!raw)return;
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
    const n=added.length,grant=!file&&n<=24;
    const entry=grant&&n===1&&FarmInvites.contactMatch(added[0].name,FarmInvites.roster());
    if(entry)added[0].character=entry.id;
    show('Add '+n+(n===1?' contact?':' contacts?'),
      text(added.slice(0,3).map(c=>c.name).join(', ')+(n>3?' and '+(n-3)+' more.':''))+
      fine(entry?'This person can sign in as '+entry.name+'.':grant?'These people can sign in by text or email.':'Saved on this device. Select people to allow sign-in.'),[
      ['Add to Contacts',()=>{
        const rows=added.map(c=>({...c,id:'import:'+uid()}));
        if(!here()||key()!==owner||!store(imported().concat(rows)))return;
        if(grant&&n>1)return FarmInvites.contacts(rows,back);
        if(grant)FarmInvites.saved(rows[0]);
        back();
      },'contact-import'],
      ['Cancel',back,'contact-cancel']
    ],'contact-add');
  }
  function open(back=()=>FarmLife.open('contacts')){
    if(!here())return;
    const root=show('Add contacts',fine('Save a person to let them sign in. File imports stay local until you choose people.'),[
      (native?.importPeople||native?.choosePeople||navigator.contacts?.select)&&
        ['From this phone',()=>pick(false),'contact-phone','Use your phone contacts'],
      ['From a file',()=>pick(true),'contact-file','Google CSV or Apple vCard (.vcf)'],
      ['Type a name',()=>edit(null,back),'contact-type'],
      ['Back',()=>FarmNavigation.pop()||back(),'contact-back']
    ],'contact-add');
    async function pick(file){
      const token=uid();
      waiting={token,root,owner:key(),back,file};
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
          const fields=['name','tel','email'].filter(k=>!allowed||allowed.includes(k));
          const people=await navigator.contacts.select(fields,{multiple:true});
          receive(token,people.map(p=>({name:p.name?.[0],phone:p.tel?.[0],email:p.email?.[0]})));
        }
      }catch(e){receive(token,null,e.name==='AbortError'?'':'Try a contact file instead.');}
    }
  }
  return {open,edit,list,receive,find:id=>imported().find(c=>c.id===id)};
})();
