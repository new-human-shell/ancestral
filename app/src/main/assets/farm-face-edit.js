/* Public Faces fields only. Login names, contact cards, the story cast and
   the 2017 archive are never part of a profile update. */
'use strict';
window.FarmFaceEdit=(()=>{
  const bytes=s=>new TextEncoder().encode(s).length;
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  // Keep a single compare-and-save even when a long bio and several jobs
  // change together. Leave space for the native bridge's 6 KiB envelope.
  async function save(request,face,version,changes){
    const packet={action:'save',face,version},raw=JSON.stringify(changes);
    if(bytes(raw)<=5000)return request({...packet,changes});
    const chunks=[];
    let part='',size=2;
    for(const c of raw){
      const n=bytes(JSON.stringify(c))-2;
      if(size+n>4200){chunks.push(part);part='';size=2;}
      part+=c;size+=n;
    }
    chunks.push(part);
    const batch=Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('');
    for(const [part,chunk] of chunks.entries()){
      const result=await request({...packet,batch,total:chunks.length,part,chunk});
      if(part===chunks.length-1)return result;
      if(!result.pending)throw Error('Couldn’t finish saving. Try again.');
    }
  }
  const sections={
    jobs:'Experience',education:'Education',skills:'Skills',publications:'Publications',courses:'Courses',
    honors:'Honors & awards',languageProficiency:'Languages',recommendations:'Recommendations',volunteering:'Volunteering'
  };
  const captions={
    display:'Display name',native:'Name in another language',headline:'Headline',about:'About',
    full:'Full name',aliases:'Also known as',formerly:'Former name',birthday:'Birthday',died:'Died',
    home:'Lives in',from:'From',lived:'Lived in',status:'Status',interests:'Interests',gender:'Gender',
    languages:'Speaks',personality:'Personality',site:'Website',instagram:'Instagram',pronouns:'Pronouns',
    affiliation:'Affiliation',region:'Region',connections:'Connections',mutual:'Mutual connections with Jason',
    highlights:'Highlights',followers:'Followers',activity:'Activity',services:'Services',work:'Work',
    cohort:'Cohort',schoolYears:'School years',relatives:'Relatives',pets:'Pets',married:'Married',postCaption:'Post'
  };
  function editor({shell,id,defaults,record,people,look,photo,request,finish}){
    const {fields,version}=record,initial={...defaults,...fields};
    const values=new Map();
    let portrait=fields.portrait,busy=false;
    shell.innerHTML='<nav class="face-edit-nav"><button type="button" data-faces-back data-face-cancel>Cancel</button>'+
      '<strong>Edit profile</strong><button type="button" data-face-save>Save</button></nav>'+
      '<div class="face-edit" role="group" aria-label="Edit profile"></div>';
    const root=shell.querySelector('.face-edit'),nav=shell.querySelector('nav');
    const cancel=nav.querySelector('[data-face-cancel]'),submit=nav.querySelector('[data-face-save]');
    function add(parent,tag,text,cls){
      const node=document.createElement(tag);
      if(text)node.textContent=text;
      if(cls)node.className=cls;
      parent.append(node);
      return node;
    }
    function action(parent,text,click){
      const b=add(parent,'button',text);
      b.type='button';b.onclick=click;
      return b;
    }
    const status=add(nav,'div','','face-edit-status');
    status.setAttribute('role','alert');
    function panel(parent,title){
      const group=add(parent,'details');
      add(group,'summary',title);
      return group;
    }
    function field(parent,key,title=captions[key],rows=0){
      if(!rows&&initial[key]?.includes('\n'))rows=3;
      const label=add(parent,'label',title);
      const input=add(label,rows?'textarea':'input');
      input.name=key;input.maxLength=key==='display'?80:4000;
      if(rows)input.rows=rows;
      input.autocomplete='off';input.value=initial[key]||'';
      values.set(key,input);
      return input;
    }
    const intro=add(root,'div','','face-edit-intro');
    const preview=add(intro,'div');
    preview.innerHTML=photo;
    add(intro,'strong',initial.display);
    add(root,'div','People in Ancestral can see what you save here. Only this Faces page will change.','face-edit-note');
    field(root,'display');
    field(root,'headline');
    field(root,'about',undefined,5);
    const art=panel(root,'Portrait');
    const sample=add(art,'div','','face-edit-sample');
    const picks=add(art,'div','','face-edit-picks');
    const base=AvatarMaker.normalize(look);
    let appearance=portrait||base;
    function draw(){
      sample.innerHTML=preview.innerHTML=portrait?'<img src="'+AvatarMaker.image(portrait,'portrait')+'" alt="">':photo;
    }
    const selectors=[];
    for(const [key,label] of Object.entries({sex:'Base style',faceShape:'Face',skin:'Skin',eyes:'Eyes',hair:'Hair',
        hairColor:'Hair color',glasses:'Glasses',facial:'Facial hair',shirtColor:'Shirt',background:'Background'})){
      const options=key==='sex'?[['Female','Female'],['Male','Male']]:
        AvatarMaker.colors[key]||AvatarMaker.styles[key].map((item,i)=>[item,i]);
      const select=add(add(picks,'label',label),'select');
      for(const [name,value] of options)select.add(new Option(name,value));
      const refresh=()=>{
        if(![...select.options].some(o=>o.value===String(appearance[key])))select.add(new Option('Current',appearance[key]));
        select.value=String(appearance[key]);
      };
      selectors.push(refresh);refresh();
      select.onchange=()=>{
        appearance=portrait=AvatarMaker.normalize({...appearance,[key]:AvatarMaker.styles[key]?Number(select.value):select.value});
        draw();
      };
    }
    action(art,'Use original portrait',()=>{portrait=undefined;appearance=base;selectors.forEach(fn=>fn());draw();});
    draw();
    const personal=panel(root,'Personal details');
    for(const key of ['pronouns','native','full','aliases','formerly','birthday','home','from','lived','status','interests',
      'gender','languages','personality','site','instagram','died'])field(personal,key,undefined,key==='interests'?2:0);
    const family=panel(root,'Family'),rows=add(family,'div');
    const options=new Map(people);
    function member({relation='',person='',since=''}={}){
      if(rows.childElementCount>=32){status.textContent='You can add up to 32 relationships.';return;}
      const row=add(rows,'div','','face-edit-member');
      const input=(title,value,maxLength)=>{
        const el=add(add(row,'label',title),'input');el.value=value;el.maxLength=maxLength;return el;
      };
      const role=input('Relationship',relation,60);
      const choose=add(add(row,'label','Person'),'select');
      choose.add(new Option('Enter a name',''));
      for(const [id,name] of options)choose.add(new Option(name,id));
      choose.value=options.has(person)?person:'';
      const other=input('Name',choose.value?'':person,100);
      choose.onchange=()=>other.parentElement.hidden=!!choose.value;
      choose.onchange();
      const date=input('Since (optional)',since,60);
      row.read=()=>({relation:role.value.trim(),person:choose.value||other.value.trim(),since:date.value.trim()});
      action(row,'Remove',()=>row.remove());
    }
    initial.family.forEach(member);
    action(family,'Add relationship',()=>member());
    for(const key of ['married','relatives','pets'])field(family,key);
    const work=panel(root,'Work & school');
    for(const key of ['affiliation','region','work','schoolYears','cohort'])field(work,key,undefined,
      key==='work'||key==='schoolYears'?3:0);
    // Index individual fields so correcting one job leaves all other content,
    // including expandable excerpts and artwork, on its built-in revision.
    for(const [key,title] of Object.entries(sections)){
      const section=panel(root,title),items=add(section,'div');
      const columns=[key==='education'?'School':key==='jobs'?'Position':'Title',
        key==='education'?'Degree or subject':'Organization or details','Dates','Description','Skills or notes'];
      function entry(index){
        const prefix=key+'.'+index+'.';
        const row=panel(items,initial[prefix+0]||'New entry');
        const inputs=columns.map((label,i)=>field(row,prefix+i,label,i===3?4:0));
        inputs[0].oninput=()=>row.firstChild.textContent=inputs[0].value||'New entry';
        action(row,'Remove entry',()=>{
          inputs.forEach(input=>input.value='');
          row.remove();refresh();
        });
        row.dataset.index=index;
        return row;
      }
      for(let i=0;i<32;i++)if(initial[key+'.'+i+'.0'])entry(i);
      const button=action(section,'Add entry',()=>{
        const used=new Set([...items.children].map(el=>Number(el.dataset.index)));
        let i=0;while(used.has(i))i++;
        if(i>=32)return;
        const row=entry(i);row.open=true;row.firstChild.textContent='New entry';
        for(const input of row.querySelectorAll('input,textarea'))input.value='';
        row.querySelector('input').focus();
        refresh();
      });
      const refresh=()=>button.hidden=items.childElementCount>=32;
      refresh();
    }
    const extra=panel(root,'More details');
    for(const key of ['highlights','services','connections','mutual','followers','activity',...(defaults.postCaption?['postCaption']:[])])
      field(extra,key,undefined,['connections','followers'].includes(key)?0:3);
    if(defaults.featured){
      const select=add(add(extra,'label','Featured link'),'select');
      select.add(new Option('GitHub','github'));select.add(new Option('None',''));
      select.value=initial.featured;values.set('featured',select);
    }
    cancel.onclick=()=>{if(!busy)finish();};
    submit.onclick=async()=>{
      if(busy)return;
      status.textContent='';
      const changes={};
      function change(key,value){
        if(same(value,initial[key]))return;
        changes[key]=same(value,defaults[key])||value===undefined?null:value;
      }
      if(!values.get('display').value.trim()){
        status.textContent='Enter a display name.';values.get('display').focus();return;
      }
      for(const [key,input] of values){
        if(input.value===(initial[key]||''))continue;
        change(key,input.value.trim());
      }
      for(const [key,input] of values){
        if(!key.endsWith('.0')||!input.isConnected||input.value.trim())continue;
        if([...input.closest('details').querySelectorAll('input,textarea')].some(el=>el.value.trim())){
          status.textContent='Give the new entry a title.';
          for(let parent=input.closest('details');parent;parent=parent.parentElement.closest('details'))parent.open=true;
          input.focus();return;
        }
      }
      const links=[...rows.children].map(row=>row.read()).filter(row=>row.relation||row.person||row.since);
      if(links.some(row=>!row.relation||!row.person)){
        status.textContent='Fill in the relationship and person, or remove the row.';family.open=true;return;
      }
      change('family',links);change('portrait',portrait);
      if(!Object.keys(changes).length)return finish();
      busy=true;
      root.inert=submit.disabled=cancel.disabled=true;
      submit.textContent='Saving…';
      try{
        const updated=await save(request,id,version,changes);
        if(updated.face!==id||!updated.fields)throw Error('Check your connection and try again.');
        if(root.isConnected)finish(updated);
      }catch(e){
        status.textContent=e.code===409?'Someone saved changes first. Copy your edits, then reload the profile.':
          e.code===403?'You no longer have permission to edit this profile.':e.message||'Couldn’t save. Try again.';
        if(e.code===409)action(status,'Reload',()=>finish(null,true));
      }finally{
        busy=false;root.inert=submit.disabled=cancel.disabled=false;submit.textContent='Save';
      }
    };
    shell.scrollTop=0;
    cancel.focus({preventScroll:true});
  }
  return {editor,sections};
})();
