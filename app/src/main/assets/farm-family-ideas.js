/* The family shelf can link to an existing local idea. Shared summaries
   never enter the local editor, backups, tasks or the public game state. */
'use strict';
window.FarmFamilyIdeas=(()=>{
  const defaults=[
    {partner:'Ramya',title:'BTS House',logo:'bts-house',
      description:'Build games around the band. Learn Hangul from the members’ names and play Angry BTS.'},
    {partner:'Ramya',title:'BTS Ideas',logo:'bts-ideas',
      description:'Pick our first app for ARMY together. Browse 18 pitches, try the Hangul puzzle and save a shortlist.'},
    {partner:'Mei',title:'Optimal',logo:'optimal',
      aliases:['Baby wrap','Baby wraps','Talking about baby wraps','Woven baby wraps','Baby wrap planner','Optimal · Baby wraps'],
      description:'Design a woven baby wrap. Try color patterns and work out how much yarn we need and what it will cost.'},
    {partner:'Mark',title:'Tabulate',logo:'tabulate',
      aliases:['Sound to Sheet Music','Sound 2 Sheet Music','Sound to Sheet Music · Tabulate','Audio to Sheet Music','Sound2SheetMusic','Sound to Sheet Music App'],
      description:'Record a few bars. Turn them into sheet music and guitar tab, then play them back and correct the notes.'},
    {partner:'Luna',title:'ABC House',logo:'abc-house',
      aliases:['Education','Education · ABC House','Super Advanced Kindergarten'],
      description:'Build a little school with Luna. Try a letter, a counting game or a puzzle and design the next lesson together.'},
    {partner:FarmPeople.profile('gpt').first,title:'Wobot',logo:'wobot',
      description:'Build a little robot that can see the screen, listen to us and help us use the phone.'}
  ];
  const words=s=>s.toLowerCase().replace(/→|->/g,' to ').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  function match(partner,title){
    const name=partner.toLowerCase(),t=words(title);
    return defaults.find(d=>(d.partner.toLowerCase()===name||d.partner==='Mei'&&name==='may')&&
      (words(d.title)===t||d.aliases?.some(a=>words(a)===t)));
  }
  function localBrand(p,family=state){
    if(p.members.length!==2||!p.members.includes('self'))return;
    const id=p.members.find(id=>id!=='self');
    const partner=family.members.find(m=>m.id===id);
    if(!partner||partner.pet)return;
    return match(partner.name.trim().split(/[\s(]/)[0],p.title);
  }
  // Migrate just the named collaborations, retaining IDs and all notebook data.
  function rename(family){
    if(!/^(Jason\b|You$)/i.test(family.profile.name.trim())||FarmFamilyKeys.seat()!=='jason')return;
    for(const p of family.projects){
      const brand=localBrand(p,family);
      if(brand)p.title=brand.title;
    }
  }
  const logo=brand=>brand?.logo?icon('project-'+brand.logo,'card-icon idea-logo'):icon('seed','card-icon');
  const localIcon=p=>logo(owner()?localBrand(p):null);
  const allowed=()=>FarmSpaceTime.allowed()&&FarmSixChurch.admin()&&!FarmTogether.playOnly()&&
    !FarmJoin.current()?.paused&&['jason','mei','ramya'].includes(FarmFamilyKeys.seat());
  const owner=()=>FarmFamilyKeys.seat()==='jason'&&FarmLife.role==='jason';
  const key=()=>FarmJoin.current()?.key||FarmTrust.device();
  let remote=[],lastKey='',timer,busy=false,retry=false,status='',epoch=0;
  function reset(){
    clearTimeout(timer);
    remote=[];lastKey='';status='';epoch++;
    document.getElementById('family-ideas')?.remove();
  }
  function pair(p){
    if(p.members.length!==2||!p.members.includes('self'))return;
    const person=getPerson(p.members.find(i=>i!=='self'));
    if(!person||person.pet)return;
    const partner=person.name.trim().match(/^\p{L}[\p{L}\p{M}.'’-]{0,47}/u)?.[0];
    if(!partner||!/^[\w.:-]{1,96}$/.test(p.id))return;
    const clean=(s,n)=>String(s||'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g,' ').trim()
      .replace(/[^\s@]+@[^\s@]+/gu,'[email]').replace(/(?:\+?\d[. ()-]*){9,}\d/g,'[phone]').slice(0,n);
    const title=clean(p.title,180);
    if(title)return {id:p.id,title,description:clean(p.description,512),stage:p.stage,partner};
  }
  const pairs=()=>state.projects.map(pair).filter(Boolean);
  // A local match gets one entry with a link to its original editor. Shared
  // summaries never gain editor links, even if a remote ID matches a local ID.
  function collection(){
    if(!allowed())return {shared:[],local:state.projects};
    const catalog=new Map(defaults.map(d=>[d,{...d,stage:'Building'}]));
    const shared=[...catalog.values()],ids=new Set();
    const local=owner()?state.projects.filter(p=>{
      const item=pair(p);
      if(!item)return true;
      ids.add(item.id);
      const row=catalog.get(match(item.partner,item.title));
      if(!row||row.localId)return true;
      row.localId=p.id;
      row.stage=p.stage;
      if(p.description)row.description=p.description;
      return false;
    }):state.projects;
    if(lastKey===key())for(const {id,partner,title,description,stage} of remote){
      if(ids.has(id))continue;
      const row=catalog.get(match(partner,title));
      if(!row)shared.push({id,partner,title,description,stage});
      else if(!row.localId){
        row.stage=stage;
        if(description)row.description=description;
      }
    }
    return {shared,local};
  }
  function entry(p){
    let action='';
    if(p.logo==='bts-ideas')action=btn(FarmBtsIdeas.installed()?'Open BTS Ideas':'Install &amp; open BTS Ideas','family-guide','','small green');
    if(p.logo==='abc-house'||p.logo==='bts-house')action=btn('Open '+p.title,'family-house',p.logo,'small green');
    if(action)action+=btn('Install on real phone','family-download',p.logo,'small');
    if(p.localId)action+=btn('Details','open-project',p.localId,'small');
    return `<details class="family-idea" data-idea="${escAttr(p.logo||p.id)}" ${query.trim()?'open':''}>
      <summary class="card-top">${logo(p)}<span class="idea-name">${esc(p.title)}</span><span class="badge ${escAttr(p.stage)}">${esc(p.stage)}</span></summary>
      ${p.description?'<p class="details">'+esc(p.description)+'</p>':''}
      ${action?'<div class="actions">'+action+'</div>':''}</details>`;
  }
  function content(shared){
    const groups=new Map(),term=query.trim().toLowerCase();
    for(const p of shared){
      if(stageFilter!=='All'&&stageFilter!==p.stage)continue;
      const names=p.localId?project(p.localId).members.map(id=>getPerson(id)?.name):[];
      if(!['Jason + '+p.partner,p.title,p.description,...(p.aliases||[]),...names].join(' ').toLowerCase().includes(term))continue;
      if(!groups.has(p.partner))groups.set(p.partner,[]);
      groups.get(p.partner).push(p);
    }
    if(!groups.size)return '';
    return heading('kin','Family ideas',textBtn('Refresh','family-ideas-refresh'))+
      [...groups].map(([partner,items])=>`<article class="panel pair-idea"><h3>Jason + ${esc(partner)}</h3>${items.map(entry).join('')}</article>`).join('')+
      `<p class="muted" role="status">${esc(status)}</p>`+
      '<p class="muted details">Jason, Mei and Ramya can see the titles, stages, first names and short descriptions of Jason’s two-person ideas. Notes and tasks stay on the original device.</p>';
  }
  function panel(shared){
    return allowed()?'<section class="region" id="family-ideas">'+content(shared)+'</section>':'';
  }
  function refresh(){
    const root=document.getElementById('family-ideas');
    if(!root)return;
    const expanded=new Map([...root.querySelectorAll('details')].map(d=>[d.dataset.idea,d.open]));
    root.innerHTML=content(collection().shared);
    for(const d of root.querySelectorAll('details'))if(expanded.has(d.dataset.idea))d.open=expanded.get(d.dataset.idea);
    updateEmpty();
  }
  function updateEmpty(){
    const root=document.getElementById('family-ideas');
    const empty=document.querySelector('#idea-list .empty');
    if(empty)empty.hidden=!!root?.childElementCount;
  }
  function house(id){
    if(!allowed())return;
    if(!FarmLife.profile)FarmLife.start({profile:state.profile});
    if(id==='bts-house')FarmSeoul.play();
    if(id==='abc-house')ABCHouse.open();
  }
  function open(button){
    if(!allowed())return;
    FarmBtsIdeas.installAndOpen();
    if(FarmBtsIdeas.installed())button.textContent='Open BTS Ideas';
  }
  async function sync(){
    clearTimeout(timer);
    if(!allowed())return reset();
    if(busy){retry=true;return;}
    const source=key(),generation=epoch,writing=owner();
    if(!source)return;
    busy=true;
    const valid=()=>epoch===generation&&allowed()&&key()===source&&writing===owner();
    try{
      const groups=[[]],encode=new TextEncoder();
      for(const item of writing?pairs():[]){
        let group=groups[groups.length-1];
        if(encode.encode(JSON.stringify([...group,item])).length>4500)groups.push(group=[]);
        group.push(item);
      }
      const batch=Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('');
      for(const [part,items] of groups.entries()){
        if(!valid())return;
        const fields=items.length?{items}:{};
        if(groups.length>1)Object.assign(fields,{batch,part,total:groups.length});
        const result=await FarmJoin.identity('family-ideas',fields);
        if(!valid())return;
        if(part===groups.length-1){
          if(!Array.isArray(result.items))throw Error();
          remote=result.items;lastKey=source;
          status='Family ideas up to date.';
        }
      }
    }catch{
      if(valid())status='Couldn’t refresh. Showing available projects.';
    }finally{
      busy=false;
      if(valid())refresh();
      if(retry){retry=false;queue();}
    }
  }
  function queue(){
    clearTimeout(timer);
    timer=setTimeout(sync,1200);
  }
  window.addEventListener('online',queue);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&document.getElementById('family-ideas'))queue();
  });
  return {allowed,rename,localIcon,collection,panel,refresh,updateEmpty,house,open,sync,queue,reset};
})();
