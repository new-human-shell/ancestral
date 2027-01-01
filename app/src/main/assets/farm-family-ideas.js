/* A read-only shelf in the original Ideas notebook. Shared records never
   enter the local project editor, backups, tasks or the public game state. */
'use strict';
window.FarmFamilyIdeas=(()=>{
  const defaults=[
    {partner:'Ramya',title:'BTS Ideas',stage:'Building',guide:true,
      description:'Pick our first app for ARMY together. Browse 18 pitches, try the Hangul puzzle and save a shortlist.'},
    {partner:'Mei',title:'Optimal',stage:'Building',
      description:'Plan a woven baby wrap together. Try color patterns, then work out how much yarn we need and what it will cost.'},
    {partner:'Mark',title:'Sound to Sheet Music · Tabulate',stage:'Building',
      description:'Record a few bars with Mark. Turn the recording into sheet music and guitar tab, then play it back and correct the notes.'},
    {partner:'Luna',title:'Education · ABC House',stage:'Building',
      description:'Build a little school with Luna. Let her try a letter, a counting game or a puzzle, then design the next lesson together.'}
  ];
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
  function matches(row,item){
    if(row.partner.toLowerCase()!==item.partner.toLowerCase())return false;
    const t=item.title.toLowerCase().trim();
    return row.title.toLowerCase()===t||row.partner==='Mark'&&/^(tabulate|sound (to|2) sheet music)$/.test(t)||
      row.partner==='Luna'&&/^(abc house|education)$/.test(t);
  }
  function rows(){
    const list=defaults.map(row=>({...row}));
    const local=owner()?pairs():[];
    const ids=new Set(local.map(row=>row.id));
    const all=[...local,...(lastKey===key()?remote.filter(row=>!ids.has(row.id)):[])];
    for(const item of all){
      const base=list.find(row=>matches(row,item));
      if(base){
        if(item.description)base.description=item.description;
        base.stage=item.stage;
      }else list.push({...item});
    }
    return list;
  }
  function content(){
    const results=rows().filter(p=>(stageFilter==='All'||stageFilter===p.stage)&&
      ('Jason + '+p.partner+' '+p.title+' '+p.description).toLowerCase().includes(query.trim().toLowerCase()));
    if(!results.length)return '';
    const card=p=>`<article class="panel pair-idea${p.guide?' pair-guide':''}">
      <div class="card-top"><div><strong>Jason + ${esc(p.partner)}</strong><h3>${esc(p.title)}</h3></div>
      <span class="badge ${escAttr(p.stage)}">${esc(p.stage)}</span></div>
      <p class="details">${esc(p.description)}</p>
      ${p.guide?btn(FarmBtsIdeas.installed()?'Open BTS Ideas':'Install &amp; open BTS Ideas','family-guide','','green'):''}</article>`;
    return heading('kin','Family ideas',textBtn('Refresh','family-ideas-refresh'))+
      results.map(card).join('')+`<p class="muted" role="status">${esc(status)}</p>`+
      '<p class="muted details">Jason, Mei and Ramya can see the titles, stages, first names and short descriptions of Jason’s two-person projects. Notes and tasks stay on the original device.</p>';
  }
  function panel(){
    return allowed()?'<section class="region" id="family-ideas">'+content()+'</section>':'';
  }
  function refresh(){
    const root=document.getElementById('family-ideas');
    if(!root)return;
    root.innerHTML=allowed()?content():'';
    const empty=document.querySelector('#idea-list .empty');
    if(empty)empty.hidden=!!root.childElementCount;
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
          status=remote.length?'Family list up to date.':'Four starting projects. More appear when Jason’s original phone shares them.';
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
  return {allowed,panel,refresh,open,sync,queue,reset};
})();
