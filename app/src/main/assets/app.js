'use strict';
// Both native packagers stamp this literal from the release manifest.
// Web releases supply the equivalent metadata in the shell.
window.AncestralBundleVersion='0.7.0';
const $=s=>document.querySelector(s);
const main=$('#main'), modal=$('#modal'), modalContent=$('#modal-content');
const native=window.AncestralNative;
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const escAttr=esc;
const stages=['Idea','Building','Launched','Paused'];
const relationships=['Mom','Dad','Grandma','Grandpa','Aunt','Uncle','Brother','Sister','Spouse','Wife','Husband','Child','Son','Daughter','Cousin','Friend','Other'];
const privateKinds=['Interest','Knowledge','Skill','Idea to explore','Memory','Other'];
const heartMax=8;
const revenueGoalDefault=1000;
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
function goal(value){const n=Number(value);return Number.isSafeInteger(n)&&n>=1&&n<=1000000000?n:revenueGoalDefault}
function githubUrl(value){
 try {let v=String(value||'').trim();if(!v.startsWith('https://')&&v.startsWith('github.com/'))v='https://'+v;
 const u=new URL(v);if(u.protocol!=='https:'||u.hostname!=='github.com'||u.port||u.username||u.password||u.search||u.hash||!/^\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/?$/.test(u.pathname))return '';
 return 'https://github.com'+u.pathname.replace(/\/$/,'')}catch(e){return ''}
}
function normalizePrivateNotes(items){const seen=new Set();return (Array.isArray(items)?items:[]).slice(0,2000).filter(n=>n&&typeof n.id==='string'&&n.id&&!seen.has(n.id)&&seen.add(n.id)&&typeof n.body==='string'&&n.body.trim()).map(n=>({id:n.id,kind:privateKinds.includes(n.kind)?n.kind:'Other',body:str(n.body),created:Number.isFinite(n.created)?n.created:0}))}
function normalizeResources(items){const seen=new Set();return (Array.isArray(items)?items:[]).slice(0,500).filter(r=>r&&typeof r.id==='string'&&r.id&&!seen.has(r.id)&&seen.add(r.id)&&githubUrl(r.url)).map(r=>({id:r.id,type:'GitHub',url:githubUrl(r.url),label:str(r.label,180)}))}

const base=()=>({version:1,profile:person({id:'self',name:'You',relation:'Me',avatar:0},'self'),members:[],projects:[],drafts:{},heartStart:{version:1,people:{}},settings:{revenueGoal:revenueGoalDefault}});
const str=(v,max=6000)=>typeof v==='string'?v.slice(0,max):'';
const avatarNum=n=>Number.isInteger(n)&&n>=0&&n<16?n:0;
function sexValue(v){return v==='Male'?'Male':'Female'}
function todayIso(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function validBirthday(v){if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return '';const d=new Date(v+'T00:00:00Z');if(!Number.isFinite(+d)||d.toISOString().slice(0,10)!==v||v>todayIso()||Number(v.slice(0,4))<1800)return '';return v}
function ageValue(v){if(v===null||v===undefined||v==='')return null;const n=Number(v);return Number.isInteger(n)&&n>=0&&n<=130?n:null}
function currentAge(p){const b=validBirthday(p?.birthday);if(b){const today=todayIso();return Number(today.slice(0,4))-Number(b.slice(0,4))-(today.slice(5)<b.slice(5)?1:0)}return ageValue(p?.age)}
function ageStage(p){const n=currentAge(p);return n===null?3:n<3?0:n<13?1:n<18?2:n<60?3:4}
function person(p,id){
 const sex=sexValue(p?.sex),birthday=validBirthday(p?.birthday),age=ageValue(p?.age),stage=ageStage({birthday,age}),avatar=avatarNum(p?.avatar);
 const voiceData=FarmVoiceHistory.normalize(p);
 const pet=id!=='self' && window.PetArt?.normalize(p?.pet);
 const look=AvatarMaker.migrate(p?.appearance,avatar,sex,stage);
 return {id,...(pet?{pet}:{}),...voiceData,name:str(p?.name,150)||'Unnamed',relation:str(p?.relation,150),sex,birthday,age:birthday?null:age,avatar,appearance:pet?look:FarmFamilyHistory.refreshLook(p?.name,look),phone:FarmPhoneNumbers.normalize(p?.phone).slice(0,80),...(p?.email?{email:str(p.email,254).trim()}:{}),likes:str(p?.likes),knows:str(p?.knows),skills:str(p?.skills),notes:str(p?.notes),privateNotes:normalizePrivateNotes(p?.privateNotes)};
}
function appearanceFor(p){return AvatarMaker.withContext(p.appearance,avatarNum(p.avatar),sexValue(p.sex),ageStage(p))}
function ageLabel(p){const n=currentAge(p);return n===null?'':n===0?'Under 1 year':n+' '+(n===1?'year':'years')+' old'}
function relationLabel(p){
 const relation=p.id==='self'?'Self':p.pet?PetArt.label(p.pet):p.relation||'Family';
 return [relation,ageLabel(p)].filter(Boolean).join(' · ');
}
function birthdayLabel(p){const b=validBirthday(p?.birthday);return b?new Date(b+'T12:00:00').toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'}):''}
function normalize(raw){
 if(!raw||raw.version!==1||!Array.isArray(raw.members)||!Array.isArray(raw.projects)||!raw.profile)throw Error('Not an Ancestral backup');
 const out=base(),ids=new Set(['self']);out.profile=person(raw.profile,'self');
 for(const p of raw.members.slice(0,2000)){if(!p||typeof p.id!=='string'||!p.id||['__proto__','constructor','prototype'].includes(p.id)||ids.has(p.id))continue;ids.add(p.id);out.members.push(person(p,p.id))}
 const pids=new Set();for(const p of raw.projects.slice(0,2000)){
  if(!p||typeof p.id!=='string'||!p.id||pids.has(p.id))continue;pids.add(p.id);
  const tids=new Set(), tasks=[];for(const t of (Array.isArray(p.tasks)?p.tasks:[]).slice(0,2000)){
   if(!t||typeof t.id!=='string'||!t.id||tids.has(t.id))continue;tids.add(t.id);
   tasks.push({id:t.id,title:str(t.title,300)||'Untitled task',done:t.done===true,assignee:ids.has(t.assignee)?t.assignee:'',due:str(t.due,10)});
  }
  out.projects.push({id:p.id,title:str(p.title,180)||'Untitled idea',description:str(p.description),stage:stages.includes(p.stage)?p.stage:'Idea',members:[...new Set((Array.isArray(p.members)?p.members:[]).filter(i=>ids.has(i)))],target:str(p.target,50),pledged:str(p.pledged,50),notes:str(p.notes),tasks,resources:normalizeResources(p.resources)});
 }
 FarmFamilyIdeas.rename(out);
 const farm = Homestead.normalized(raw.farm, out.members);
 if(farm) out.farm=farm;
 out.settings.revenueGoal=goal(raw.settings?.revenueGoal);
 if(typeof raw.settings?.smsFooter==='string')out.settings.smsFooter=raw.settings.smsFooter.slice(0,1200);
 if(raw.settings?.smsFooterEnabled===false)out.settings.smsFooterEnabled=false;
 if(raw.settings?.chatChannels){
  const channels={};
  for(const id of ids){
   const channel=raw.settings.chatChannels[id];
   if(id!=='self'&&(channel==='app'||channel==='sms'))channels[id]=channel;
  }
  out.settings.chatChannels=channels;
 }
 if(raw.drafts&&typeof raw.drafts==='object')for(const id of ids)if(id!=='self'&&typeof raw.drafts[id]==='string')out.drafts[id]=str(raw.drafts[id]);
 // Old installs and old backups start at zero. Derive the baseline in memory,
 // then include it in the next ordinary save or export, without clearing undo.
 const storedPeople=raw.heartStart?.people;
 const previous=raw.heartStart?.version===1&&storedPeople&&typeof storedPeople==='object'&&!Array.isArray(storedPeople)&&storedPeople;
 for(const person of [out.profile,...out.members]){
  const stored=previous&&Object.prototype.hasOwnProperty.call(previous,person.id)?previous[person.id]:undefined;
  if(previous&&stored===undefined)continue;
  const start=Array.isArray(stored)&&stored.every(n=>Number.isInteger(n)&&n>=0&&n<=4294967295)
   ?stored:[...heartInfo(person,out,[]).words];
  if(start.length)out.heartStart.people[person.id]=start;
 }
 return out;
}
const familyKey='ancestral.v1', undoKey=familyKey+'.undo';
function readFamily(){return native?native.load():localStorage.getItem(familyKey)||''}
function parseFamily(raw){return raw?normalize(JSON.parse(raw)):base()}
let lastRead=null;
function load(){
 try{const raw=readFamily(),value=parseFamily(raw);lastRead=raw;return value}
 catch(e){lastRead=null;return base()}
}
let state=load(),tab='home',detail=null,query='',stageFilter='All',view={},dialogKind='',toastTimer;
function save(){try{const json=JSON.stringify(state);if(native){if(!native.save(json))throw Error()}else if(readFamily()!==json){localStorage.removeItem(undoKey);localStorage.setItem(familyKey,json)}lastRead=json;return true}catch(e){toast('Could not save changes. Export a backup before leaving.');return false}}
const people=()=>[state.profile,...state.members], getPerson=id=>people().find(p=>p.id===id),project=id=>state.projects.find(p=>p.id===id);
// Baselines contain compact word identifiers, never copies of old notes.
// Count each normalized word once per person, independent of capitalization,
// spaces, repeated saves, note IDs, project IDs or how often a profile opens.
function wordId(word){
 let id=2166136261;
 for(let i=0;i<word.length;i++)id=Math.imul(id^word.charCodeAt(i),16777619);
 return id>>>0;
}
function heartInfo(person,family,baseline){
 const fields=[person.likes,person.knows,person.skills,person.notes,
  ...(person.privateNotes||[]).map(n=>n.body),
  ...family.projects.filter(p=>p.members.includes(person.id)).map(p=>[p.title,p.description,p.notes].join(' '))];
 const seen=new Set(baseline),words=new Set();
 let entries=0;
 for(const field of fields){
  const before=words.size;
  for(const word of (field||'').normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu)||[]){
   const key=wordId(word);
   if(!seen.has(key))words.add(key);
  }
  if(words.size>before)entries++;
 }
 return {words,entries,points:Math.min(heartMax,entries+Math.floor(words.size/30))};
}
function discovery(p){
 const start=state.heartStart?.people?.[p.id];
 return heartInfo(p,state,Array.isArray(start)?start:[]);
}
function heartPoints(p){return discovery(p).points}
function hearts(p,compact=false){
 const n=heartPoints(p);
 return `<div class="heart-track ${compact?'compact-hearts':''}" aria-label="Getting to know each other: ${n} of ${heartMax} hearts"><div class="heart-row">${Array.from({length:heartMax},(_,i)=>icon(i<n?'heart-full':'heart-empty','heart')).join('')}</div><strong class="heart-count">${n}/${heartMax}</strong></div>`;
}
function heartPanel(p){
 const info=discovery(p),count=info.words.size;
 return `<div class="panel heart-panel" data-region="hearts"><div class="region-head"><h2>Getting to know you</h2>${textBtn('Milestones','heart-roadmap',p.id)}</div>${hearts(p)}<p class="muted heart-caption">${info.points===heartMax?'Full hearts! You can keep adding notes.':count?count+' distinct new '+(count===1?'word':'words')+' across '+info.entries+' '+(info.entries===1?'entry.':'entries.'):'Start at zero. Add a new interest, skill, fact, note or shared idea to earn a heart.'}</p><div class="heart-actions">${btn('+ Private note','add-private-note',p.id,'small green')}</div></div>`}
const tasks=()=>state.projects.flatMap(p=>p.tasks.map(t=>({...t,project:p})));
const icon=(name,cl='')=>`<img class="${cl}" src="art/${name}.png" alt="">`;
const avatar=(p,cl='avatar',kind='portrait')=>p?.nameless&&window.FarmNameless?.active?FarmNameless.portrait(cl,kind):p?.pet?FamilyPets.portrait(p.pet,cl):`<img class="${cl}${kind==='full'?' full-avatar':''}" src="${AvatarMaker.image(appearanceFor(p),kind,avatarNum(p?.avatar),currentAge(p))}" alt="">`;
const btn=(label,act,id='',cl='')=>`<button type="button" class="btn ${cl}" data-act="${act}" data-id="${escAttr(id)}">${label}</button>`;
const textBtn=(label,act,id='')=>`<button type="button" class="textbtn" data-act="${act}" data-id="${escAttr(id)}">${label}</button>`;
const pageHead=(title,sub,action='')=>`<div class="page-head"><div><h1>${title}</h1>${sub?'<p>'+sub+'</p>':''}</div>${action}</div>`;
const heading=(name,title,action='')=>`<div class="region-head"><h2>${icon(name)}${title}</h2>${action}</div>`;
const empty=(art,title,body,action='')=>`<div class="panel empty">${icon(art)}<h3>${title}</h3><p>${body}</p>${action}</div>`;
function toast(message){const t=$('#toast');t.textContent=message;t.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('visible'),3200)}
function navigate(to,next=null,options={}){
 options=FarmAdmin.enter(to,next,options);
 tab=to;detail=next;query='';view=options;stageFilter=view.stage||'All';render();main.scrollTop=0;
}
function render(){
 cancelFamilyMove?.();
 FarmDay.sync();
 if(FarmGame.isOpen()){Homestead.refresh();return}
 $('#profile').innerHTML=avatar(state.profile,'');$('#profile').setAttribute('aria-label','View profile: '+state.profile.name);
 for(const b of document.querySelectorAll('[data-tab]')){b.classList.toggle('active',b.dataset.tab===tab);if(b.dataset.tab===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
 if(tab==='home')main.innerHTML=home();
 else if(tab==='ideas')main.innerHTML=detail?projectView(detail):ideas();
 else if(tab==='family'){
  main.innerHTML=detail?personView(detail):family();
  if($('#family-order'))bindFamilyOrder($('#family-order'));
 }
 else if(tab==='messages')main.innerHTML=Inbox.page();
 else if(tab==='settings')main.innerHTML=FarmAdmin.settings();
 else main.innerHTML=about();
 FarmAdmin.decorate();
 if($('#family-ideas')){FarmFamilyIdeas.updateEmpty();FarmFamilyIdeas.queue()}
 if(tab==='messages')Inbox.refresh();
 Workshop.refresh();
}
const taskSummary=p=>[p.tasks.filter(t=>t.done).length,p.tasks.length];
function memberLine(p){const members=p.members.map(getPerson).filter(Boolean);return members.length?`<div class="member-list">${members.slice(0,5).map(m=>avatar(m,'member-pic')).join('')}<span class="muted">${esc(members.map(m=>m.name).join(', '))}</span></div>`:'<p class="muted details">No collaborators yet</p>'}
function progress(done,total,label){return `<progress value="${done}" max="${total||1}"></progress><div class="progress-label"><span>${label}</span><strong>${done} / ${total}</strong></div>`}
function ideaCard(p){const [done,total]=taskSummary(p);return `<button class="panel click-card" data-act="open-project" data-id="${escAttr(p.id)}"><div class="card-top">${FarmFamilyIdeas.localIcon(p)}<div><h3>${esc(p.title)}</h3>${p.description?'<p class="muted clamp">'+esc(p.description)+'</p>':''}</div><span class="badge ${p.stage}">${p.stage}</span></div>${memberLine(p)}${total?progress(done,total,'Tasks completed'):'<p class="muted details">No tasks yet</p>'}${p.target?'<p class="muted details">Funding: '+esc(p.pledged||'0')+' / '+esc(p.target)+'</p>':''}</button>`}
function taskRow(t,p){const summary=tab==='home'||tab==='ideas'&&!detail;return `<div class="taskline ${t.done?'undo':''}"><input type="checkbox" data-task="${escAttr(t.id)}" data-project="${escAttr(p.id)}" aria-label="${escAttr(t.title)}" ${t.done?'checked':''}><div><strong>${esc(t.title)}</strong><small>${esc([getPerson(t.assignee)?.name,t.due?'Due '+t.due:'',summary?p.title:''].filter(Boolean).join(' · '))}</small></div>${summary?textBtn('Open','open-project',p.id):`<button data-act="edit-task" data-id="${escAttr(t.id)}" data-project="${escAttr(p.id)}">Edit</button>`}</div>`}
function home(){
 const open=tasks().filter(t=>!t.done),count=state.projects.filter(p=>p.stage!=='Paused').length;
 return `<section class="hero" data-region="welcome"><img class="hero-art" src="art/homestead.png" alt="Pixel-art family homestead with a cottage, orchard, and vegetable garden"><div class="hero-copy"><h1>Welcome home, ${esc(state.profile.name==='You'?'friend':state.profile.name)}.</h1><p>Build something with the people you love.</p></div></section>
 <div class="stats" data-region="stats"><button class="stat" data-tab="family">${icon('kin')}<strong>${state.members.length}</strong><span>Family</span></button><button class="stat" data-tab="ideas">${icon('seed')}<strong>${count}</strong><span>Active ideas</span></button><button class="stat" data-act="jump-tasks">${icon('task')}<strong>${open.length}</strong><span>Open tasks</span></button></div>
 <div data-workshop="home"></div>
 <div class="actions farm-options">${btn('Farm clock','farm-clock','','small')}${window.BedtimeAlerts?.supported()?btn('Bedtime notifications','bedtime-settings','','small'):''}</div>
 <section class="region" data-region="household">${heading('kin','Your family',textBtn('+ Add','add-person'))}<div class="family-strip"><button class="person-small" data-act="profile">${avatar(state.profile)}<span>${esc(state.profile.name)}</span></button>${state.members.map(p=>`<button class="person-small" data-act="open-person" data-id="${escAttr(p.id)}">${avatar(p)}<span>${esc(p.name)}</span></button>`).join('')}<button class="person-small" data-act="add-person"><span class="add-avatar">+</span><span>Add family</span></button></div></section>
 <section class="region" data-region="ventures">${heading('seed','Growing ideas',textBtn('All ideas','all-ideas'))}${state.projects.length?state.projects.slice(0,4).map(ideaCard).join(''):empty('seed','What could you make together?','Start with a name. You can add the details later.',btn('+ New idea','add-project','','green'))}</section>
 <section class="region" id="open-tasks" data-region="tasks">${FamilyAgent.taskList(open,view.tasks)}</section>`;
}
function ideaList(){
 const {shared,local}=FarmFamilyIdeas.collection();
 const term=query.trim().toLowerCase();
 const matches=p=>(stageFilter==='All'||p.stage===stageFilter)&&[p.title,p.description,...p.members.map(id=>getPerson(id)?.name)].join(' ').toLowerCase().includes(term);
 const list=local.filter(matches),open=tasks().filter(t=>!t.done&&matches(t.project));
 const group=(label,records)=>records.length?'<section class="region">'+heading('seed',label)+records.map(ideaCard).join('')+'</section>':'';
 return FarmFamilyIdeas.panel(shared)+
  (open.length?'<section class="region" id="open-tasks">'+FamilyAgent.taskList(open)+'</section>':'')+
  (list.length?group('In progress',list.filter(p=>p.stage==='Building'||p.stage==='Launched'))+
    group('On the shelf',list.filter(p=>p.stage==='Idea'||p.stage==='Paused')):
    empty('seed','No matching ideas','Try a different name or stage.'));
}
function ideas(){
 if(!state.projects.length&&!FarmFamilyIdeas.allowed())return pageHead('Ideas','')+'<div data-workshop="ideas"></div>'+
  empty('seed','What could you make together?','Start with a name. You can add the details later.',btn('+ New idea','add-project','','green'));
 return pageHead('Ideas','',btn('+ New idea','add-project','','green'))+`<div data-workshop="ideas"></div><div class="search-row"><input id="idea-search" aria-label="Search ideas" placeholder="Find an idea…" value="${escAttr(query)}"><select id="stage-filter" aria-label="Filter idea stage" class="compact-select">${['All',...stages].map(s=>`<option ${s===stageFilter?'selected':''}>${s}</option>`).join('')}</select></div><div id="idea-list">${ideaList()}</div>`;
}
function projectView(id){
 const p=project(id);if(!p){detail=null;return ideas()}const [done,total]=taskSummary(p);
 return `${btn('All ideas','all-ideas','','small plain back')}<div class="panel"><div class="card-top">${FarmFamilyIdeas.localIcon(p)}<div><h1>${esc(p.title)}</h1></div><span class="badge ${p.stage}">${p.stage}</span></div>${p.description?'<p class="details">'+esc(p.description)+'</p>':''}<div class="actions">${btn('Edit idea','edit-project',id)}${btn('Add task','add-task',id,'green')}</div></div>
 <div data-workshop="idea"></div>
 <div class="panel"><h2>Working together</h2>${p.members.length?p.members.map(i=>getPerson(i)).filter(Boolean).map(m=>`<button class="person-link" data-act="open-person" data-id="${escAttr(m.id)}">${avatar(m,'member-pic')}${esc(m.name)}</button>`).join(''): '<p class="muted details">You haven’t picked anyone yet.</p>'}</div>
 <div class="panel"><h2>Tasks</h2>${total?progress(done,total,'Completed'):''}${p.tasks.length?p.tasks.map(t=>taskRow(t,p)).join(''):'<p class="muted details">Add a task when you know the next step.</p>'}</div>
 ${p.target||p.pledged?`<div class="panel"><h2>${icon('coin','inline-icon')} Funding</h2><p class="muted details">For planning only. No money changes hands.</p><p class="details"><strong>Goal</strong> ${esc(p.target||'Not set')}<br><strong>Promised</strong> ${esc(p.pledged||'Not set')}</p>${textBtn('Edit funding','edit-funding',id)}</div>`:''}
 ${resourcePanel(p)}
 ${p.notes?'<div class="panel"><h2>Notes</h2><p class="details">'+esc(p.notes)+'</p></div>':''}${btn('Delete idea','delete-project',id,'small danger')}`;
}
function resourcePanel(p){return `<div class="panel resource-panel"><div class="region-head"><h2>Project links</h2>${textBtn('Connections','integration-roadmap',p.id)}</div>
 <div class="resource-list">${(p.resources||[]).map(r=>`<div class="resource"><button class="resource-open" data-act="open-resource" data-id="${escAttr(r.id)}" data-project="${escAttr(p.id)}">${icon('github')}<div><strong>${esc(r.label||r.url.replace('https://github.com/',''))}</strong><small>GitHub · Local reference</small></div></button><button class="textbtn" data-act="delete-resource" data-id="${escAttr(r.id)}" data-project="${escAttr(p.id)}">Remove</button></div>`).join('')}</div>
 <button class="github-add" data-act="add-github" data-id="${escAttr(p.id)}">${icon('github')}<span><img class="github-label" src="art/githublabel.png" alt="GitHub"><small>Add repository</small></span><span class="github-plus">+</span></button>
 <p class="muted local-status">Use Connections to browse GitHub or add a link here.</p></div>`}
const tags=s=>str(s).split(/[,\n]+/).map(s=>s.trim()).filter(Boolean);
function tagSection(label,value){return value.trim()?`<div class="tag-label">${label}</div><div class="field-tags">${tags(value).map(v=>'<span>'+esc(v)+'</span>').join('')}</div>`:''}
const expandedFamily = new Set();
let cancelFamilyMove=null;
function personCard(p, self=false){
 const id=escAttr(p.id), expanded=expandedFamily.has(p.id), caption=relationLabel(p);
 const tags=tagSection('Likes',p.likes)+tagSection('Knows',p.knows)+tagSection('Skills',p.skills);
 return `<div class="family-card"><button type="button" class="panel click-card family-profile" data-act="open-person" data-id="${id}" aria-label="View ${escAttr(p.name)}’s profile · ${escAttr(caption)}">
  <span class="family-summary">${avatar(p)}<span><strong>${esc(p.name)}</strong><span class="muted">${esc(caption)}</span></span></span>
  ${self?'':hearts(p,true)}${tags?`<div id="family-tags-${id}" class="family-tags" ${expanded?'':'hidden'}>${tags}</div>`:''}
 </button>${tags?`<button type="button" data-act="toggle-family" data-id="${id}" class="family-disclosure" aria-label="Interests and skills for ${escAttr(p.name)}" aria-controls="family-tags-${id}" aria-expanded="${expanded}"><span aria-hidden="true">›</span></button>`:''}
 ${self||state.members.length<2?'':`<div class="family-moves"><button type="button" data-move="-1" aria-label="Move ${escAttr(p.name)} up">↑</button><button type="button" data-move="1" aria-label="Move ${escAttr(p.name)} down">↓</button></div>`}</div>`;
}
function toggleFamily(id,button){
 const tags=document.getElementById(button.getAttribute('aria-controls'));
 if(!tags)return;
 tags.hidden=!tags.hidden;
 button.setAttribute('aria-expanded',String(!tags.hidden));
 if(tags.hidden)expandedFamily.delete(id);else expandedFamily.add(id);
}
function family(){
 const members=FamilyAgent.orderMembers(state.members,view.by);
 const reorder=members.length>1, cards=members.map(p=>personCard(p)).join('');
 return pageHead('Family',reorder?'Hold and drag to reorder.':'',FarmLife.visiting?'':btn('Invite','invite-picker','','small green'))+
  '<div class="family-add">'+btn('+ Add family','add-person','','green')+
  btn('<img src="art/pet-orange-tabby.png" alt=""> + Add pet','add-pet')+'</div>'+
  '<div class="family-links">'+textBtn('Homes on the farm','farm-houses')+
  (reorder?'<button type="button" class="textbtn" id="family-reorder" aria-controls="family-order" aria-pressed="false">Reorder</button>':'')+
  '</div><div data-workshop="family"></div>'+
  (members.length?'<input id="family-find" type="search" placeholder="Name, interest or skill" aria-label="Find a family member by name, interest or skill"><p hidden id="family-empty" role="status">No matches. Try a different name or skill.</p>':'')+
  personCard(state.profile,true)+
  (reorder?'<div id="family-order">'+cards+'</div>':cards||empty('kin','Know your people','Add the people in your family. Record their interests, knowledge, and skills; ideas can come later.',btn('+ Add family member','add-person','','green')));
}
function bindFamilyOrder(list){
 const toggle=$('#family-reorder'), index=card=>Array.prototype.indexOf.call(list.children,card);
 let drag=null, suppressClick=false;
 function limits(){
  list.querySelectorAll('[data-move]').forEach(button=>{
   const card=button.closest('.family-card');
   button.disabled=button.dataset.move==='-1'?!card.previousElementSibling:!card.nextElementSibling;
  });
 }
 toggle.onclick=()=>{
  const show=list.classList.toggle('show-moves');
  toggle.setAttribute('aria-pressed',String(show));
  toggle.textContent=show?'Done':'Reorder';
  if(show)limits();
 };
 // Reordering the existing member records keeps references, backups and the home strip in sync.
 function commit(card,from,originalNext){
  const to=index(card);
  if(from===to)return;
  const previous=state.members, next=FamilyAgent.orderMembers(previous,view.by).slice();
  next.splice(to,0,next.splice(from,1)[0]);
  state.members=next;
  if(!save()){
   state.members=previous;
   list.insertBefore(card,originalNext);
   return;
  }
  view={...view,by:'original'};
  if(list.classList.contains('show-moves'))limits();
  toast('Moved to position '+(to+1)+' of '+next.length);
 }
 list.addEventListener('click',e=>{
  if(suppressClick&&e.detail){e.preventDefault();e.stopPropagation();return}
  const button=e.target.closest('[data-move]');
  if(!button||button.disabled)return;
  const card=button.closest('.family-card'),from=index(card),next=card.nextElementSibling;
  list.insertBefore(card,button.dataset.move==='-1'?card.previousElementSibling:next.nextElementSibling);
  commit(card,from,next);
  (button.disabled?card.querySelector('[data-move]:enabled'):button).focus({preventScroll:true});
  card.scrollIntoView({block:'nearest'});
 },true);

 // Leave native touch scrolling alone until a stationary hold. Keep the touched node
 // mounted while moving its neighbours so WebKit continues delivering touch events.
 function start(e,point){
  suppressClick=false;
  if(drag||list.classList.contains('filtering')||!e.target.closest('.family-profile'))return;
  const card=e.target.closest('.family-card');
  drag={card,from:index(card),next:card.nextElementSibling,x:point.clientX,y:point.clientY,
   pointer:point.pointerId,scroll:main.scrollTop,timer:setTimeout(lift,360)};
  cancelFamilyMove=cancel;
  window.addEventListener('blur',cancel);
  document.addEventListener('visibilitychange',cancel);
  document.addEventListener('keydown',escape);
  document.addEventListener('touchstart',multi,{capture:true,passive:true});
 }
 function multi(e){if(e.touches.length>1)cancel()}
 function escape(e){if(e.key==='Escape'){e.preventDefault();cancel()}}
 function lift(){
  const d=drag, rect=d.card.getBoundingClientRect();
  suppressClick=true;
  d.float=document.createElement('div');
  d.float.className='panel family-lift';
  d.float.setAttribute('aria-hidden','true');
  d.float.append(d.card.querySelector('.family-summary').cloneNode(true));
  d.float.style.left=rect.left+'px';
  d.float.style.width=rect.width+'px';
  document.body.append(d.float);
  d.card.classList.add('family-slot');
  d.offset=Math.min(d.y-rect.top,d.float.offsetHeight-10);
  d.current=d.y;
  position();
 }
 const center=card=>{const box=card.getBoundingClientRect();return box.top+box.height/2};
 function position(time=performance.now()){
  const d=drag, y=d.current, bounds=main.getBoundingClientRect();
  cancelAnimationFrame(d.frame);
  d.float.style.transform='translateY('+(y-d.offset)+'px)';
  if(Math.abs(y-d.y)>3){
   const edge=Math.min(60,bounds.height/5);
   const distance=y<bounds.top+edge?y-bounds.top-edge:Math.max(0,y-bounds.bottom+edge);
   if(distance){
    const speed=Math.max(-1,Math.min(1,distance/edge));
    main.scrollTop+=speed*Math.max(1,Math.min(32,time-d.last))*.7;
    d.frame=requestAnimationFrame(position);
   }
  }
  d.last=time;
  const card=d.card;
  while(card.nextElementSibling&&y>=center(card.nextElementSibling))list.insertBefore(card.nextElementSibling,card);
  while(card.previousElementSibling&&y<=center(card.previousElementSibling))list.insertBefore(card.previousElementSibling,card.nextElementSibling);
 }
 function move(e,point){
  if(!drag.float){
   if(Math.hypot(point.clientX-drag.x,point.clientY-drag.y)>9)cancel();
   return;
  }
  if(e.cancelable)e.preventDefault();
  drag.current=point.clientY;
  position();
 }
 function cancel(){finish(false)}
 function finish(drop,e){
  const d=drag;
  if(!d)return;
  clearTimeout(d.timer);
  window.removeEventListener('blur',cancel);
  document.removeEventListener('visibilitychange',cancel);
  document.removeEventListener('keydown',escape);
  document.removeEventListener('touchstart',multi,true);
  if(d.float){
   if(e?.cancelable)e.preventDefault();
   const release=e?.changedTouches?.[0]||e;
   if(drop&&release&&release.clientY!==d.current){d.current=release.clientY;position()}
   cancelAnimationFrame(d.frame);
   d.float.remove();
   d.card.classList.remove('family-slot');
   if(drop)commit(d.card,d.from,d.next);
   else{list.insertBefore(d.card,d.next);main.scrollTop=d.scroll}
  }
  drag=cancelFamilyMove=null;
 }
 list.addEventListener('touchstart',e=>{if(e.touches.length===1)start(e,e.touches[0])},{passive:true});
 list.addEventListener('touchmove',e=>{if(drag&&e.touches.length===1)move(e,e.touches[0])},{passive:false});
 list.addEventListener('touchend',e=>finish(true,e),{passive:false});
 list.addEventListener('touchcancel',cancel);
 list.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'||e.button!==0)return;
  start(e,e);
  if(drag)e.target.setPointerCapture(e.pointerId);
 });
 list.addEventListener('pointermove',e=>{if(drag?.pointer===e.pointerId)move(e,e)});
 list.addEventListener('pointerup',e=>{if(drag?.pointer===e.pointerId)finish(true,e)});
 list.addEventListener('lostpointercapture',e=>{if(drag?.pointer===e.pointerId)cancel()});
 list.addEventListener('contextmenu',e=>{if(drag)e.preventDefault()});
 list.addEventListener('dragstart',e=>e.preventDefault());
}
function personView(id){
 const p=getPerson(id);if(!p){detail=null;return family()}if(p.pet)return FamilyPets.view(p);const ventures=state.projects.filter(v=>v.members.includes(id));
 return `${btn('All family','all-family','','small plain back')}<div class="panel"><div class="card-top">${avatar(p,'avatar big','full')}<div><h1>${esc(p.name)}</h1><p class="muted">${esc(relationLabel(p))}</p>${p.birthday?'<p class="muted">Birthday: '+esc(birthdayLabel(p))+'</p>':''}${p.phone?'<p class="muted">'+esc(p.phone)+'</p>':''}${p.email?'<p class="muted">'+esc(p.email)+'</p>':''}</div></div><div class="actions">${btn('Edit profile','edit-person',id)}${id==='self'?'':btn('Message','open-chat',id,'green')}${id==='self'||p.pet?'':btn('Invite','invite-person',id,'small')}</div></div>
 <div data-workshop="person"></div>
 ${id==='self'?'':heartPanel(p)}
 <div class="panel"><h2>Things ${id==='self'?'you':esc(p.name)} like${id==='self'?'':'s'}</h2>${p.likes?'<p class="details">'+esc(p.likes)+'</p>':'<p class="muted details">Hobbies, fascinations, things that bring joy.</p>'}</div>
 <div class="panel"><h2>Knowledge & skills</h2><h3 class="details">Things ${id==='self'?'you know':'they know'}</h3><p class="details">${esc(p.knows)||'Not added yet.'}</p><h3 class="details">Things ${id==='self'?'you':'they'} can do</h3><p class="details">${esc(p.skills)||'Not added yet.'}</p></div>
 <div class="panel"><div class="region-head"><h2>Private notebook</h2>${btn('+ Note','add-private-note',id,'small green')}</div>
 ${p.notes?'<p class="details">'+esc(p.notes)+'</p>':''}
 ${(p.privateNotes||[]).length?(p.privateNotes||[]).map(n=>`<div class="notebook-entry"><div class="notebook-head"><span class="note-kind">${esc(n.kind)}</span><span class="muted">${n.created?esc(new Date(n.created).toLocaleDateString()):''}</span>${textBtn('Edit','edit-private-note',n.id)}</div><p>${esc(n.body)}</p></div>`).join(''):'<p class="muted details">Little things worth remembering about this person. Only on your device.</p>'}
 </div>
 <section class="region">${heading('seed','Ideas together',ventures.length?btn('+ New','add-project-with',id,'small green'):'')}${ventures.length?ventures.map(ideaCard).join(''):empty('seed','No ideas yet','What could you make together?',btn('+ New idea','add-project-with',id,'green'))}</section>
 ${id==='self'?'':btn('Remove family member','delete-person',id,'small danger')}`;
}
function about(){return `<div class="page-head"><div><h1>Why Ancestral?</h1><p>Work like family again.</p></div></div><div class="panel about-copy"><h2>A note from Ancestral</h2>
 <p>Hi there. I’m an app Jason made by whispering very quietly into AI speech-to-text on the drive home from the farm, while Mei and Luna were asleep in the back seat.</p>
 <p>Want someone to join you? Open your phone in the game, tap <strong>Invite</strong> and choose their character. Add their email or phone number. They can sign in with either one.</p>
 <p>They can get Ancestral at <a href="https://ld0.org/ancestral/download" data-act="website">ld0.org/ancestral/download</a>. On an iPhone, play right in the browser.</p></div>
 <div class="panel about-copy"><h2>What are we building?</h2>
 <img class="about-art" src="art/megastore.png" alt="An original pixel-art megastore, a faceless modern corporation"><div class="about-art-label">MEGAMART · THE OLD WAY</div>
 <p>Startups used to be costly. Building and maintaining software, managing source code, and keeping a business alive meant a tremendous investment of time and energy. Even a remarkably productive person might only have the bandwidth for one or two ventures.</p>
 <p>For much of human history, people worked in small groups, often with close kin. Hunting together meant sharing risk and the uncertain rewards of meat. Gathering food meant more dependable sustenance. The work of staying alive was also the work of staying close.</p>
 <p>The modern world can be a lonely place. We spend much of our waking lives working for enormous, faceless institutions, often with people who are not part of our lives outside work. Then we fly across the country for the holidays and make small talk with the people we love.</p>
 <img class="about-art" src="art/homestead.png" alt="Family members cultivating a pixel-art farm"><div class="about-art-label">OUR OWN LITTLE ECONOMY</div>
 <p>AI changes what is possible. As agents make it easier to build and maintain businesses, a small family can try things that once took an entire company. An aunt, an uncle, a sibling, or a cousin can become a real collaborator — not just someone we see at Christmas.</p>
 <p>Instead of making small talk, we can undertake meaningful projects together, share the work and the rewards, and build our own little family-centered economy. And perhaps our work can bring us closer to the people it should have been about all along.</p>
 <p><strong>Ancestral is a place to start.</strong> Keep track of what your family knows and loves, plant ideas together, and take the next small step.</p></div>
 `}
function settingsPanels(){
 const {words}=FarmGrug;
 return `<div class="panel"><h2>${words('Invite people','Invitations')}</h2><p class="muted details">${words('An invite lets someone play as their character. Your notes and ideas stay here.','Inviting someone links their sign-in address to their character. Notes and ideas stay on this device.')}</p><div class="actions">${btn(words('Invite','Invite someone'),'invite-picker','','small green')}${btn(words('Hearts','Heart milestones'),'heart-roadmap','','small')}</div></div>
 <div class="panel"><h2>${words('Money goal','Harvest goal')}</h2><p class="muted details">${words('How much do you want to earn together? The third row of hearts will use this goal.','Set a shared revenue goal for the future third row of hearts.')}</p><div class="settings-line"><strong>${money(state.settings.revenueGoal)}</strong>${btn('Change goal','revenue-settings','','small green')}</div><p class="muted">Ancestral doesn’t track income.</p></div>
 <div class="panel"><h2>Family backup</h2>${familyBackup()}</div>`
}
function familyBackup(){
 const {words}=FarmGrug;
 return `<p class="muted details">${words('Save your family, private notes, ideas and tasks in one file. Keep it somewhere safe.','Export your profiles, private notes, ideas and tasks. Store the backup in a safe place.')}</p>
 <div class="actions">${FarmGame.isOpen()&&!FarmLife.visiting?btn('Back up game & family','export-combined','','green'):''}${btn(words('Save just my family','Export family only'),'export-backup','','green')}${btn('Restore backup','import-backup')}</div>
 <details class="project-fold"><summary>${words('Moving to a new phone?','Transferring to a new device')}</summary><p class="muted details">${words('To move both, tap Back up game & family in Game saves. For your inbox, open Messages and tap Show recovery key. Keep that key private.','Game saves can export your world and family together. Before switching devices, open Messages and choose Show recovery key to keep access to your inbox. Keep the key private.')}</p></details>`
}
function input(name,label,value='',placeholder='',type='text',required=false,max=150){return `<label class="field"><span>${label}</span><input name="${name}" type="${type}" ${required?'required':''} maxlength="${max}" value="${escAttr(value)}" placeholder="${escAttr(placeholder)}"></label>`}
function area(name,label,value='',placeholder=''){return `<label class="field"><span>${label}</span><textarea name="${name}" maxlength="6000" placeholder="${escAttr(placeholder)}">${esc(value)}</textarea></label>`}
function select(name,label,values,current){return `<label class="field"><span>${label}</span><select name="${name}">${values.map(([value,display])=>`<option value="${escAttr(value)}" ${value===current?'selected':''}>${esc(display)}</option>`).join('')}</select></label>`}
const foot=(label='Save')=>`<div class="form-foot">${btn('Cancel','close-modal')}<button class="btn green" type="submit">${label}</button></div>`;
const showModal=(title,kind,html,handler)=>{
 window.FarmNavigation?.begin(kind,title);
 dialogKind=kind;modal.dataset.kind=kind;
 modalContent.innerHTML=`<div class="dialog-head"><h2 id="modal-title">${title}</h2><button class="close" data-act="close-modal" aria-label="Close"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18"><path fill="currentColor" d="M0 0h4v2h2v2h2v2h2V4h2V2h2V0h4v4h-2v2h-2v2h-2v2h2v2h2v2h2v4h-4v-2h-2v-2h-2v-2H8v2H6v2H4v2H0v-4h2v-2h2v-2h2V8H4V6H2V4H0Z"/></svg></button></div><form id="editor">${html}</form>`;
 window.FarmNavigation?.mount();
 if(!window.FarmGame?.isOpen())window.FarmAdmin?.modalHeader?.();
 $('#editor').addEventListener('submit',e=>{e.preventDefault();handler(new FormData(e.target));});
 if(!modal.open)modal.showModal();
 modal.scrollTop=modalContent.scrollTop=0;
};
function closeModal(){
 if(modal.open&&modal.querySelector('[data-choice=identity-change]')&&FarmJoin.waiting()&&!FarmJoin.current())return;
 if(!FarmFamilyKeys.authorized()&&!window.FarmNameless?.active){
  if(!modal.open||!modal.querySelector('.invite-entry,[data-choice=identity-check]'))FarmTrust.signIn();
  return;
 }
 window.FarmNavigation?.reset();
 if(modal.open)modal.close();dialogKind='';delete modal.dataset.kind;modalContent.innerHTML='';
}
const avatarSections=[['face','Face'],['features','Features'],['hair','Hair'],['hats','Hats'],['glasses','Glasses'],['shirts','Shirts'],['pants','Pants'],['presets','Presets']];
function avatarEditorMarkup(a,section,presetNumber,recordedAge){
 const mk=AvatarMaker,years=mk.visualAge(a,recordedAge);
 const picture=(look,kind)=>mk.image(look,kind,presetNumber,recordedAge);
 const fineAge=`<section class="maker-group visual-age">
  <div class="maker-label"><label for="visual-age"><strong>Visual age</strong></label><button type="button" class="btn small plain" data-visual-reset>Reset to automatic</button></div>
  <div class="visual-age-row"><button type="button" class="btn small" data-visual-step="-5" aria-label="Look five years younger">Younger</button>
  <input id="visual-age" type="number" inputmode="numeric" min="0" max="130" step="1" placeholder="${years}" value="${a.visualAge??''}">
  <button type="button" class="btn small" data-visual-step="5" aria-label="Look five years older">Older</button></div>
  <small>Choose a look in years. The birthday and actual age stay the same.</small></section>`;
 function colorPicker(key,title){
  const list=mk.colors[key],current=a[key];
  return `<section class="maker-group"><div class="maker-label"><strong>${title}</strong><label class="color-custom">Custom <input type="color" data-custom-color="${key}" value="${escAttr(current)}" aria-label="Custom ${title.toLowerCase()}"></label></div><div class="swatch-grid">${list.map(([label,color])=>`<button type="button" class="swatch ${current===color?'chosen':''}" data-color-key="${key}" data-color-value="${color}" title="${escAttr(label)}" aria-label="${escAttr(title+': '+label)}" aria-pressed="${current===color}"><img src="${mk.swatch(color)}" alt=""></button>`).join('')}</div><small class="choice-name">${esc(list.find(v=>v[1]===current)?.[0]||current.toUpperCase())}</small></section>`;
 }
 function styles(key,title,kind='portrait'){
  const list=mk.styles[key],current=key==='ageLook'&&a.visualAge!=null?-1:a[key],order=key==='facial'?[0,1,6,13,14,7,8,9,12,4,2,3,10,11,5]:list.map((_,i)=>i);
  return `<section class="maker-group"><div class="maker-label"><strong>${title}</strong><span class="choice-name">${esc(list[current]??'Custom')}</span></div><div class="sprite-options ${kind==='full'?'body-options':''}">${order.map(i=>{const label=list[i];return `<button type="button" class="sprite-option ${current===i?'chosen':''}" data-style-key="${key}" data-style-value="${i}" aria-pressed="${current===i}" aria-label="${escAttr(title+': '+label)}"><img src="${picture({...a,[key]:i,...(key==='ageLook'?{visualAge:undefined}:{})},kind)}" alt=""><small>${esc(label)}</small></button>`}).join('')}</div></section>`;
 }
 function presetTile(label,look,attr){
  const chosen=JSON.stringify(a)===JSON.stringify(look);
  return `<button type="button" class="sprite-option ${chosen?'chosen':''}" ${attr} aria-label="${escAttr(label)}" aria-pressed="${chosen}"><img src="${picture(look,'portrait')}" alt=""><small>${esc(label)}</small></button>`;
 }
 function namedLooks(){
  const tiles=mk.namedPresets.map(({id,label})=>presetTile(label,mk.namedPreset(id,a.sex,a.stage),`data-named-preset="${escAttr(id)}"`));
  return `<section class="maker-group"><div class="maker-label"><strong>Portrait presets</strong></div><div class="sprite-options named-looks">${tiles.join('')}</div></section>`;
 }
 let options='';
 if(section==='face')options=namedLooks()+fineAge+styles('ageLook','Age appearance','full')+colorPicker('skin','Skin tone')+colorPicker('eyes','Eye color')+styles('facial','Facial hair')+styles('detail','Face details')+colorPicker('background','Portrait background');
 else if(section==='features')options=styles('faceShape','Face shape')+styles('eyeShape','Eye shape')+styles('noseShape','Nose shape')+styles('brows','Eyebrows')+styles('expression','Expression');
 else if(section==='hair')options=styles('hair','Hairstyle')+colorPicker('hairColor','Hair color');
 else if(section==='hats')options=styles('hat','Optional Headgear')+(a.hat===mk.santa.id?'':colorPicker('hatColor','Hat color'));
 else if(section==='glasses')options=styles('glasses','Eyewear')+colorPicker('glassesColor','Frame color');
 else if(section==='shirts')options=styles('shirt','Top','full')+colorPicker('shirtColor','Top color');
 else if(section==='pants')options=styles('pants','Bottoms','full')+colorPicker('pantsColor','Bottoms color')+styles('shoes','Footwear','full')+colorPicker('shoeColor','Footwear color');
 else {
  const numbered=Array.from({length:16},(_,i)=>presetTile(`Preset ${i+1}`,mk.preset(i,a.sex,a.stage),`data-avatar-preset="${i}"`));
  options=namedLooks()+`<section class="maker-group"><div class="maker-label"><strong>Starting presets</strong></div><div class="sprite-options">${numbered.join('')}</div></section>`;
 }
 return `<div class="maker-title"><h3>Design your character</h3><button type="button" class="btn small plain" data-avatar-random>Shuffle</button></div>
  <div class="character-preview"><div class="full-preview"><img src="${picture(a,'full')}" alt="Full-body character preview"></div><div class="portrait-preview"><img src="${picture(a,'portrait')}" alt="Profile portrait preview"><span>Portrait</span><small>Change any part below</small></div></div>
  <div class="appearance-tabs" aria-label="Appearance categories">${avatarSections.map(([k,label])=>`<button type="button" class="${section===k?'active':''}" data-avatar-section="${k}" aria-pressed="${section===k}">${label}</button>`).join('')}</div>
  <div class="appearance-options">${options}</div>`;
}
function personEditor(id='',incomingPhone='',chatOptions={}){
 if(id&&getPerson(id)?.pet)return FamilyPets.editor(id);
 const p=getPerson(id)||{name:'',relation:'',sex:'Female',birthday:'',age:null,avatar:state.members.length%16,phone:incomingPhone,likes:'',knows:'',skills:'',notes:''};
 const isSelf=id==='self';
 const existing=p.relation||'',customExisting=existing&&!relationships.includes(existing);
 const relationOptions=[['','Select relationship'],...relationships.filter(r=>r!=='Other').map(r=>[r,r]),...(customExisting?[[existing,existing]]:[]),['Other','Other (type your own)']];
 const relationFields=`<div class="field relationship-field"><label for="relationship-select">Relationship</label><select id="relationship-select" name="relation">${relationOptions.map(([value,display])=>`<option value="${escAttr(value)}" ${value===existing?'selected':''} ${customExisting&&value===existing?'data-current-custom':''}>${esc(display)}</option>`).join('')}</select><div id="relation-custom" hidden><input name="customRelation" aria-label="Custom relationship" maxlength="150" placeholder="Type a relationship"><button type="button" class="btn small green" id="relation-done" aria-label="Use this relationship">✓</button></div></div>`;
 const demographics=`<fieldset class="sex-field"><legend>Sex</legend><div class="sex-choices">${['Female','Male'].map(sex=>`<label><input type="radio" name="sex" value="${sex}" ${sexValue(p.sex)===sex?'checked':''}><span>${sex}</span></label>`).join('')}</div></fieldset>
 <div class="birthday-age"><label class="field"><span>Birthday (optional)</span><input type="date" name="birthday" min="1800-01-01" max="${todayIso()}" value="${escAttr(p.birthday||'')}"></label><label class="field"><span>Age (optional)</span><input name="age" type="number" min="0" max="130" step="1" inputmode="numeric" placeholder="Years" value="${currentAge(p)??''}" ${p.birthday?'disabled':''}></label></div>
 <p class="muted demographic-hint" id="age-hint">${p.birthday?'Age is calculated from the birthday.':'Either birthday or age can set the character’s age.'}</p>`;
 let draft=p.appearance?appearanceFor(p):AvatarMaker.preset(avatarNum(p.avatar),sexValue(p.sex),ageStage(p));
 let presetNumber=avatarNum(p.avatar),section='face';
 const pics=`<details class="appearance-disclosure"><summary><img class="member-pic" alt="" src="${AvatarMaker.image(draft,'portrait',presetNumber,currentAge(p))}">Edit appearance</summary><div id="avatar-maker" class="avatar-maker"></div></details>`;
 showModal(id?'Edit '+esc(isSelf?'your profile':p.name):'Add family member','person',input('name','Name',p.name,'e.g. Aunt Caroline','text',true)+(!isSelf?relationFields+Homestead.chooseHome(p,!id):'')+demographics+pics+input('phone','Phone number',p.phone,'+1 …','tel',false,80)+(!isSelf?btn('Choose from contacts','pick-contact','','small')+input('email','Email',p.email||'','','email',false,254)+'<p class="muted">Saving a new number or email lets this person sign in. Remove access in Invite.</p>':'')+area('likes','Things they like',p.likes,'Hobbies, favourite topics, passions…')+area('knows','Things they know',p.knows,'Knowledge, experience, subjects…')+area('skills','Things they can do',p.skills,'Skills, craft, work, talents…')+area('notes','Notes',p.notes,'Anything worth remembering')+foot(),f=>{
 const next=person({...p,name:f.get('name').trim(),relation:isSelf?'Me':f.get('relation')==='Other'?(str(f.get('customRelation')).trim()||'Other'):(f.get('relation')||'Family'),sex:f.get('sex'),birthday:f.get('birthday'),age:f.get('age'),avatar:presetNumber,appearance:draft,phone:f.get('phone').trim(),email:isSelf?p.email:f.get('email').trim(),likes:f.get('likes'),knows:f.get('knows'),skills:f.get('skills'),notes:f.get('notes'),privateNotes:p.privateNotes||[]},id||uid());
 if(!f.get('name').trim())return toast('Enter a name');
 if(next.email&&!FarmTrust.contact(next.email)?.includes('@'))return toast('Check the email address.');
 if(isSelf)state.profile=next;else if(id)state.members[state.members.findIndex(x=>x.id===id)]=next;else state.members.push(next);
 if(!isSelf)Homestead.assign(next,f.get('residence'));
 if(!save())return;
 FarmInvites.saveMember(next,p);
 closeModal();if(incomingPhone)navigate('messages',next.id,chatOptions);else if(!id)navigate('family',next.id);else render();toast('Profile saved')});
 const maker=$('#avatar-maker'),editor=$('#editor'),birth=editor.elements.birthday,age=editor.elements.age;
 // Other replaces the dropdown temporarily. Only this profile's current custom label
 // is inserted in its own dropdown; it never becomes a global relationship option.
 if(!isSelf){
  const rel=editor.elements.relation,custom=editor.elements.customRelation,wrap=$('#relation-custom');
  let previous=rel.value==='Other'?'':rel.value;
  function commitCustom(){
   if(wrap.hidden)return;
   const value=custom.value.trim();
   const next=value&&value!=='Other'?value:previous;
   for(const option of rel.querySelectorAll('[data-current-custom]'))if(option.value!==next)option.remove();
   if(next&&!Array.from(rel.options).some(o=>o.value===next)){
    const option=new Option(next,next);option.dataset.currentCustom='';rel.add(option,rel.options.length-1);
   }
   rel.value=next;previous=rel.value;wrap.hidden=true;rel.hidden=false;custom.value='';
  }
  rel.addEventListener('change',()=>{
   if(rel.value==='Other'){rel.hidden=true;wrap.hidden=false;custom.value='';custom.focus()}
   else {previous=rel.value;for(const option of rel.querySelectorAll('[data-current-custom]'))if(option.value!==previous)option.remove()}
  });
  custom.addEventListener('blur',commitCustom);
  custom.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();commitCustom();rel.focus()}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();custom.value='';commitCustom();rel.focus()}});
  $('#relation-done').addEventListener('click',commitCustom);
 }

 let manualAge=p.birthday?'':(p.age??'');
 const editorAge=()=>currentAge({birthday:validBirthday(birth.value),age:age.value});
 const appearancePanel=maker.closest('details'),sections=[];
 maker.previousSection=()=>{
  if(!appearancePanel.open)return false;
  if(sections.length){
   section=sections.pop();redraw();
   maker.querySelector('[data-avatar-section="'+section+'"]')?.focus({preventScroll:true});
  }else{
   appearancePanel.open=false;
   appearancePanel.querySelector('summary').focus({preventScroll:true});
  }
  return true;
 };
 function redraw(){
  appearancePanel.querySelector('summary img').src=AvatarMaker.image(draft,'portrait',presetNumber,editorAge());
  if(appearancePanel.open)maker.innerHTML=avatarEditorMarkup(draft,section,presetNumber,editorAge());
 }
 appearancePanel.addEventListener('toggle',()=>{if(appearancePanel.open)redraw();else sections.length=0});
 function updatePreview(){
  appearancePanel.querySelector('summary img').src=AvatarMaker.image(draft,'portrait',presetNumber,editorAge());
  for(const kind of ['full','portrait'])maker.querySelector('.'+kind+'-preview img').src=AvatarMaker.image(draft,kind,presetNumber,editorAge());
 }
 maker.addEventListener('input',e=>{
  const input=e.target;
  if(input.id!=='visual-age'||!input.validity.valid)return;
  const years=input.value===''?'auto':input.valueAsNumber;
  draft=AvatarMaker.setVisualAge(draft,years);
  // Preserve focus and the caret while typing, including the intermediate digits.
  updatePreview();
  for(const button of maker.querySelectorAll('[data-named-preset]')){
   const look=AvatarMaker.namedPreset(button.dataset.namedPreset,draft.sex,draft.stage);
   const selected=JSON.stringify(look)===JSON.stringify(draft);
   button.classList.toggle('chosen',selected);
   button.setAttribute('aria-pressed',String(selected));
  }
  for(const button of maker.querySelectorAll('[data-style-key=ageLook]')){
   const selected=years==='auto'&&button.dataset.styleValue==='0';
   button.classList.toggle('chosen',selected);
   button.setAttribute('aria-pressed',String(selected));
  }
  maker.querySelector('[data-style-key=ageLook]').closest('section').querySelector('.choice-name').textContent=years==='auto'?'Automatic':'Custom';
 });
 function updateDemographic(){
  const sex=sexValue(editor.elements.sex.value),birthday=validBirthday(birth.value),stage=ageStage({birthday,age:age.value});
  if(draft.sex!==sex||draft.stage!==stage)draft=AvatarMaker.updateContext(draft,presetNumber,sex,stage);
  redraw();
 }
 birth.addEventListener('input',()=>{
  const birthday=validBirthday(birth.value);
  if(birthday){if(!age.disabled)manualAge=age.value;age.disabled=true;age.value=currentAge({birthday});$('#age-hint').textContent='Age is calculated from the birthday.'}
  else {if(age.disabled)age.value=manualAge;age.disabled=false;$('#age-hint').textContent='Either birthday or age can set the character’s age.'}
  updateDemographic();
 });
 age.addEventListener('input',()=>{manualAge=age.value;updateDemographic()});
 for(const radio of editor.querySelectorAll('[name=sex]'))radio.addEventListener('change',updateDemographic);
 maker.addEventListener('click',e=>{
  const el=e.target.closest('[data-avatar-section],[data-style-key],[data-color-key],[data-avatar-preset],[data-named-preset],[data-avatar-random],[data-visual-step],[data-visual-reset]');
  if(!el)return;
  if(el.dataset.avatarSection){
   if(section!==el.dataset.avatarSection){sections.push(section);section=el.dataset.avatarSection;redraw()}
   return;
  }
  if(el.hasAttribute('data-visual-reset'))draft=AvatarMaker.setVisualAge(draft,'auto');
  else if(el.dataset.visualStep){
   const years=AvatarMaker.visualAge(draft,editorAge())+Number(el.dataset.visualStep);
   draft=AvatarMaker.setVisualAge(draft,Math.min(130,Math.max(0,years)));
  }else if(el.dataset.styleKey){
   const k=el.dataset.styleKey,i=Number(el.dataset.styleValue);
   if(AvatarMaker.styles[k]?.[i]!==undefined){
    if(k==='ageLook')draft=AvatarMaker.setVisualAge(draft,'auto');
    draft={...draft,[k]:i};
   }
  }
  else if(el.dataset.colorKey){const k=el.dataset.colorKey,v=el.dataset.colorValue;if(AvatarMaker.colors[k]&&AvatarMaker.validHex(v))draft={...draft,[k]:v}}
  else if(el.dataset.namedPreset)draft=AvatarMaker.namedPreset(el.dataset.namedPreset,draft.sex,draft.stage);
  else if(el.dataset.avatarPreset!==undefined){presetNumber=Number(el.dataset.avatarPreset);draft=AvatarMaker.preset(presetNumber,draft.sex,draft.stage)}
  else if(el.hasAttribute('data-avatar-random')){draft=AvatarMaker.randomize(draft.sex,draft.stage)}
  redraw();
 });
 maker.addEventListener('change',e=>{
  const k=e.target.dataset.customColor;
  if(k&&AvatarMaker.colors[k]&&AvatarMaker.validHex(e.target.value)){draft={...draft,[k]:e.target.value.toLowerCase()};redraw()}
 });
 redraw();
}

window.receiveContact=json=>{try{const c=JSON.parse(json);c.phone=FarmPhoneNumbers.normalize(c.phone);if(window.FarmCards?.receiveContact(c))return;if(dialogKind==='person'){if(!$('#editor [name=name]').value.trim())$('#editor [name=name]').value=c.name||'';$('#editor [name=phone]').value=c.phone||''}}catch(e){toast('Unable to load contact')}};
function projectEditor(id='',withId='',funding=false){
 const p=project(id)||{title:'',description:'',stage:'Idea',members:withId?[...new Set(['self',withId])]:['self'],target:'',pledged:'',notes:'',tasks:[],resources:[]};
 const checks=`<div class="members-check" role="group" aria-label="People working together">${people().map(m=>`<label class="checkline"><input type="checkbox" name="members" value="${escAttr(m.id)}" ${p.members.includes(m.id)?'checked':''}>${avatar(m,'member-pic')}<span>${esc(m.name)} ${m.id==='self'?'(you)':''}</span></label>`).join('')}</div>`;
 const fold=(label,inside,open=false)=>'<details class="project-fold"'+(open?' open':'')+'><summary>'+label+'</summary>'+inside+'</details>';
 showModal(id?'Edit idea':'New idea','project',
   input('title','Idea',p.title,'Build a family photo album','text',true,180)+
   area('description','A few details (optional)',p.description,'What would you like to make?')+
   fold('People <span id="project-who"></span>',checks)+
   fold('Stage and notes',select('stage','Stage',stages.map(s=>[s,s]),p.stage)+area('notes','Notes',p.notes,'Things to remember…'))+
   fold('Funding',input('target','Goal',p.target,'e.g. $2,000','text',false,50)+input('pledged','Promised so far',p.pledged,'e.g. $500','text',false,50),funding)+
   foot('Save idea'),f=>{
 const title=f.get('title').trim();if(!title)return toast('Enter a name first');
 const memberIds=f.getAll('members').filter(i=>getPerson(i)), next={id:id||uid(),title,description:f.get('description'),stage:f.get('stage'),members:memberIds,target:f.get('target'),pledged:f.get('pledged'),notes:f.get('notes'),tasks:p.tasks,resources:p.resources||[]};
 if(id)state.projects[state.projects.findIndex(x=>x.id===id)]=next;else state.projects.unshift(next);
 save();FarmFamilyIdeas.queue();closeModal();navigate('ideas',next.id);toast('Idea saved')});
 const members=modal.querySelector('.members-check');
 function who(){
  const names=[...members.querySelectorAll(':checked')].map(b=>b.value==='self'?'You':getPerson(b.value)?.name).filter(Boolean);
  modal.querySelector('#project-who').textContent=names.length>2?names.length+' selected':names.join(' + ')||'Choose people';
 }
 members.onchange=who;who();
 if(funding)modal.querySelector('[name=target]').scrollIntoView({block:'center'});
}
function privateNoteEditor(personId,noteId=''){
 const p=getPerson(personId);if(!p)return;
 const notes=p.privateNotes||(p.privateNotes=[]);
 const n=notes.find(x=>x.id===noteId)||{kind:'Interest',body:'',created:Date.now()};
 showModal(noteId?'Edit private note':'Add private note','private-note',select('kind','What kind of note?',privateKinds.map(k=>[k,k]),n.kind)+area('body','Note',n.body,'Something they love, know, or might enjoy building…')+
 (noteId?`<button class="btn small danger" type="button" data-act="delete-private-note" data-id="${escAttr(noteId)}" data-person="${escAttr(personId)}">Delete note</button>`:'')+foot('Save note'),f=>{
 const body=str(f.get('body')).trim();if(!body)return toast('Write a little note first');
 const next={id:noteId||uid(),kind:privateKinds.includes(f.get('kind'))?f.get('kind'):'Other',body,created:n.created};
 if(noteId)notes[notes.findIndex(x=>x.id===noteId)]=next;else notes.unshift(next);
 save();closeModal();render();toast('Private note saved')
 });
}
function removePrivateNote(personId,noteId){
 const p=getPerson(personId);if(!p)return;
 confirmBox('Remove this note?','Remove this private note from your device?',()=>{p.privateNotes=p.privateNotes.filter(n=>n.id!==noteId);save();render();toast('Note removed')},'Remove');
}
function stub(title,body){
 showModal(title,'stub',body+`<div class="form-foot"><button type="submit" class="btn green">Got it</button></div>`,()=>closeModal());
}
function invitePerson(id){
 const p=getPerson(id);
 if(!p||id==='self')return FarmFamilyKeys.open();
 if(!p.pet)FarmFamilyKeys.invitePerson(p,undefined,closeModal);
}
function houseInvite(p){
 showModal('House key for '+esc(p.name),'invite','<p>This gives access to Rabbit’s Howse in the story. You both need an existing phone inbox. The private key goes by SMS.</p><p role="status" id="invite-key-status"></p>'+foot('Open SMS app'),async()=>{
  const status=modal.querySelector('#invite-key-status'),submit=modal.querySelector('button[type=submit]');
  if(submit.disabled)return;
  submit.disabled=true;status.textContent='Creating private house key…';
  try{
   const grant=await FarmKeys.issue(p);
   if(!status.isConnected)return;
   closeModal();Inbox.openSms(p.id,'Your Rabbit’s Howse key: '+grant.token+'\nSender: '+grant.sender+'\nOpen Farm Clock → Enter house key.');
  }catch(e){if(status.isConnected){status.textContent=e.message;submit.disabled=false;}}
 });
}
function heartRoadmap(id){
 const p=getPerson(id);
 stub('Heart milestones',`<div class="milestone"><div class="milestone-title">${icon('heart-full')}<strong>1. Get to know each other</strong></div><p>Everyone starts at zero. Existing details stay on the profile. Each interest, knowledge, skill or notes section, private note or shared idea earns one heart when it adds new words. Every 30 distinct new words earn another, up to eight. Repeated words, names, birthdays and character edits add nothing. Removing information can lower the total.</p>${p&&id!=='self'?hearts(p):''}</div>
 <div class="milestone"><div class="milestone-title">${icon('heart-shared')}<strong>2. Keep in touch</strong></div><p>Coming later. Unlock the second row when an invitation is accepted. Shared communication and contributions will fill it.</p></div>
 <div class="milestone"><div class="milestone-title">${icon('heart-harvest')}<strong>3. Harvest together</strong></div><p>Coming later. Unlock the third row at your first dollar earned together, then grow toward your chosen goal of ${money(state.settings.revenueGoal)}. No revenue is monitored today.</p></div>`);
}
function revenueSettings(){
 const {words}=FarmGrug;
 showModal(words('Money goal','Harvest goal'),'revenue-settings',`<p class="note">${words('How much to earn together? Goal stays here.','Choose how much shared revenue will fill the future third heart row. This is a local preference only.')}</p><label class="field"><span>${words('Dollars','Revenue goal (USD)')}</span><input type="number" name="revenueGoal" min="1" max="1000000000" step="1" required value="${state.settings.revenueGoal}"></label>`+foot('Save goal'),f=>{const n=Number(f.get('revenueGoal'));if(!Number.isSafeInteger(n)||n<1||n>1000000000)return toast('Enter a positive whole-dollar amount');state.settings.revenueGoal=n;save();closeModal();render();toast('Harvest goal saved')});
}
function githubEditor(projectId){
 const p=project(projectId);if(!p)return;
 showModal('Add GitHub repository','github',`<p class="note">A private bookmark for now. This does not connect an account, grant access, or synchronize the repository.</p>`+input('url','Repository URL','','https://github.com/owner/repository','text',true,300)+input('label','Label (optional)','','e.g. Main app')+foot('Save reference'),f=>{
 const url=githubUrl(f.get('url'));if(!url)return toast('Enter a GitHub owner/repository URL');
 p.resources=p.resources||[];if(p.resources.some(r=>r.url===url))return toast('Repository already saved');
 p.resources.push({id:uid(),type:'GitHub',url,label:str(f.get('label'),180).trim()});save();closeModal();render();toast('Repository reference saved')
 });
}
function openResource(projectId,resourceId){
 const r=project(projectId)?.resources?.find(r=>r.id===resourceId),url=githubUrl(r?.url);
 if(!url)return;
 if(native&&typeof native.openGithub==='function')native.openGithub(url);else window.open(url,'_blank','noopener');
}
function removeResource(projectId,resourceId){
 const p=project(projectId);if(!p)return;
 confirmBox('Remove repository reference?','This only removes the local reference. The GitHub repository is not changed.',()=>{p.resources=p.resources.filter(r=>r.id!==resourceId);save();render();toast('Reference removed')},'Remove');
}
function taskEditor(pId,tId=''){
 const p=project(pId);if(!p)return;const t=p.tasks.find(x=>x.id===tId)||{title:'',done:false,assignee:'',due:''};
 showModal(tId?'Edit task':'Add a next step','task',input('title','Task',t.title,'The smallest useful next step','text',true,300)+select('assignee','Assign to',[['','Unassigned'],...people().map(m=>[m.id,m.name])],t.assignee)+input('due','Due date (optional)',t.due,'','date')+(tId?btn('Delete task','delete-task',tId,'danger small'):'')+foot(),f=>{const title=f.get('title').trim();if(!title)return toast('Enter a task');const next={id:tId||uid(),title,done:t.done,assignee:f.get('assignee'),due:f.get('due')};if(tId)p.tasks[p.tasks.findIndex(x=>x.id===tId)]=next;else p.tasks.push(next);save();closeModal();render();toast('Task saved')});
 if(tId)modalContent.querySelector('[data-act="delete-task"]').dataset.project=pId;
}
function confirmBox(title,message,action,label='Confirm'){showModal(title,'confirm',`<p>${esc(message)}</p>`+foot(label),()=>{closeModal();action()})}
function deletePerson(id){const p=getPerson(id);if(!p||id==='self')return;confirmBox(p.pet?'Remove pet?':'Remove family member?',p.pet?p.name+' will be removed from your farm and family.':p.name+' will be removed from Ancestral profiles and project assignments. Your phone’s contacts and SMS are not changed.',()=>{state.members=state.members.filter(m=>m.id!==id);if(state.farm)state.farm=Homestead.normalized(state.farm,state.members);delete state.drafts[id];delete state.heartStart.people[id];for(const p of state.projects){p.members=p.members.filter(i=>i!==id);for(const t of p.tasks)if(t.assignee===id)t.assignee=''}save();navigate('family');toast('Family member removed')},'Remove')}
function deleteProject(id){const p=project(id);if(p)confirmBox('Delete idea?',p.title+' and its tasks will be removed.',()=>{state.projects=state.projects.filter(p=>p.id!==id);save();FarmFamilyIdeas.queue();navigate('ideas');toast('Idea removed')},'Delete')}
function deleteTask(pId,tId){const p=project(pId);if(p)confirmBox('Delete task?','This next step will be removed.',()=>{p.tasks=p.tasks.filter(t=>t.id!==tId);save();render();toast('Task removed')},'Delete')}
function exportBackup(){const data=JSON.stringify(state,null,2);if(native?.exportBackup)native.exportBackup(data);else{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download='ancestral-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('Backup downloaded')}}
window.receiveBackup=json=>{let restored;try{const parsed=JSON.parse(json);if(parsed?.ancestralGame===1&&parsed.data?.family&&FarmGame.isOpen())return FarmSave.receive(parsed);if(parsed?.ancestralContacts||modal.open&&modal.dataset.kind==='life-cards')return FarmCards.receive(parsed);if(modal.open&&modal.dataset.kind==='life-transfer')return FarmSave.receive(parsed);if(parsed?.ancestralGame)return toast('Open Save / load game from the farm clock.');if(parsed?.ancestralKeepsakes===1)return FarmLetterbox.receive(parsed);if(modal.open&&modal.dataset.kind==='life-letterbox')return toast('Choose a keepsake file. Open a family backup from Settings.');restored=normalize(parsed);}catch(e){toast('This file is not a valid Ancestral backup.');return}
 confirmBox('Restore this homestead?','Replace local data with '+restored.members.length+' family members and '+restored.projects.length+' ideas? Game money stays on this device. Export your current data first if you want to keep it.',()=>restoreFamily(restored),'Restore');
};
function restoreFamily(restored){
 // Family backups don't contain the players’ vaults. Only a full game
 // restore can roll back the pocket and the player's vault together.
 const before=state;
 if(before.farm?.coins!==undefined){
  restored.farm??=Homestead.normalized({version:1},restored.members);
  restored.farm.coins=before.farm.coins;
 }else if(restored.farm)delete restored.farm.coins;
 if(before.farm?.quarters!==undefined){
  restored.farm??=Homestead.normalized({version:1},restored.members);
  restored.farm.quarters=before.farm.quarters;
 }else if(restored.farm)delete restored.farm.quarters;
 state=restored;
 if(!save()){state=before;return;}
 navigate('home');toast('Backup restored');
}
function handleAct(act,id,b){if(Homestead.action(act,id))return;switch(act){
 case 'website':if(native?.openWebsite)native.openWebsite();else window.open('https://ld0.org/ancestral/download','_blank','noopener');break;case 'home':navigate('home');break;case 'profile':navigate('family','self');break;
 case 'toggle-family':toggleFamily(id,b);break;
 case 'all-projects':case 'all-ideas':navigate('ideas');break;case 'all-family':navigate('family');break;case 'all-messages':navigate('messages');break;
 case 'add-pet':FamilyPets.editor();break;case 'edit-pet':FamilyPets.editor(id);break;case 'farm-pet-again':{const pet=getPerson(id);if(pet?.pet)FamilyPets.greet(pet);break;}case 'add-person':personEditor();break;case 'edit-person':personEditor(id);break;case 'open-person':navigate('family',id);break;case 'delete-person':deletePerson(id);break;
 case 'invite-picker':{
   const search=main.querySelector('#family-find')?.value.trim()||'';
   const name=search.toLowerCase();
   const matches=name?state.members.filter(p=>!p.pet&&p.name.trim().toLowerCase().startsWith(name)):[];
   const exact=matches.filter(p=>p.name.trim().toLowerCase()===name);
   if(exact.length===1)invitePerson(exact[0].id);
   // An interest or skill from Family isn't a name for a new character.
   else FarmInvites.picker(matches.length?search:'',closeModal);
   break;
 }
 case 'invite-person':invitePerson(id);break;case 'heart-roadmap':heartRoadmap(id);break;case 'revenue-settings':revenueSettings();break;
 case 'add-private-note':privateNoteEditor(id);break;case 'edit-private-note':privateNoteEditor(detail,id);break;case 'delete-private-note':removePrivateNote(b.dataset.person,id);break;
 case 'add-github':githubEditor(id);break;case 'open-resource':openResource(b.dataset.project,id);break;case 'delete-resource':removeResource(b.dataset.project,id);break;case 'integration-roadmap':FarmConnections.open(id);break;
 case 'family-house':FarmFamilyIdeas.house(id);break;
 case 'family-guide':FarmFamilyIdeas.open(b);break;
 case 'family-download':if(FarmFamilyIdeas.allowed())FarmDevices.realPhone({'bts-house':'btsHouse','bts-ideas':'btsIdeas','abc-house':'abcHouse'}[id]);break;
 case 'family-ideas-refresh':FarmFamilyIdeas.sync();break;
 case 'add-project':projectEditor();break;case 'add-project-with':projectEditor('',id);break;case 'edit-project':projectEditor(id);break;case 'edit-funding':projectEditor(id,'',true);break;case 'open-project':navigate('ideas',id);break;case 'delete-project':deleteProject(id);break;
 case 'add-task':taskEditor(id);break;case 'edit-task':taskEditor(b.dataset.project,id);break;case 'delete-task':deleteTask(b.dataset.project,id);break;
 case 'clear-task-view':FamilyAgent.showTasks('all');break;case 'jump-tasks':$('#open-tasks')?.scrollIntoView({behavior:'smooth'});break;
 case 'close-modal':
  // Cancel discards just this edit. Keep the unsaved form beneath it.
  if(b?.closest('.form-foot')&&(b.closest('#editor')?.parentForm?.()||FarmNavigation.pop()||FarmAdmin.backToSettings()))break;
  if(!window.FarmDevices?.inviteBack())closeModal();
  break;
 case 'export-combined':FarmSave.combined();break;case 'export-backup':exportBackup();break;case 'import-backup':native?.importBackup?native.importBackup():$('#backup-file').click();break;
 case 'pick-contact':native?native.pickContact():toast('Contact picker unavailable here');break;
 case 'open-chat':navigate('messages',id);break;
 default:Inbox.action(act,id);
}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act],[data-tab]');if(!b)return;if(b.tagName==='A')e.preventDefault();if(b.dataset.tab)navigate(b.dataset.tab);else handleAct(b.dataset.act,b.dataset.id||'',b)});
document.addEventListener('change',e=>{const t=e.target;
 if(t.matches('[data-task]')){const p=project(t.dataset.project),task=p?.tasks.find(x=>x.id===t.dataset.task);if(task){task.done=t.checked;save();const y=main.scrollTop;render();main.scrollTop=y;toast(task.done?'One step closer!':'Task reopened')}}
 if(t.id==='stage-filter'){stageFilter=t.value;render()}
});
document.addEventListener('input',e=>{if(e.target.id==='idea-search'){query=e.target.value;$('#idea-list').innerHTML=ideaList();FarmFamilyIdeas.updateEmpty()}
 if(e.target.id==='sms-body')Inbox.updateDraft(e.target.value);
});
$('#backup-file').addEventListener('change',async e=>{const f=e.target.files[0];if(f&&f.size<=2_000_000)window.receiveBackup(await f.text());else if(f)toast('Backup is too large.');e.target.value=''});
modal.addEventListener('cancel',e=>{e.preventDefault();window.handleBack()});
window.handleBack=()=>{
 // An alarm or browser reply sheet can be on top of another dialog.
 const top=document.querySelector('dialog.yh-alert[open],#ancestral-handoff[open]');
 if(top){top.dispatchEvent(new Event('cancel',{cancelable:true}));return true}
 if(window.FarmMediaDock?.back())return true;
 if(window.FarmTelepathy?.back())return true;
 if(window.FarmBtsIdeas?.back())return true;
 if(window.Workshop?.back()||window.FarmConnections?.back()||window.ABCHouse?.back())return true;
 if(cancelFamilyMove){cancelFamilyMove();return true}
 if(modal.open){
  if(modal.querySelector('.close[hidden]')){
   // The sign-in gate itself has no parent in the app. Android can
   // leave it, but no Back route can dismiss it into a private world.
   const previous=modal.querySelector('[data-choice=identity-to-link]')||
    modal.querySelector('[data-choice=identity-change],[data-choice=identity-test-back]');
   if(previous){previous.click();return true;}
   if(modal.querySelector('.invite-entry'))return false;
  }
  if(!FarmWays.back(modal)&&!FarmAdmin.dialogBack()&&!window.FarmDevices?.phoneBack()&&!FarmAdmin.backToSettings())closeModal();
  return true;
 }
 if(!FarmGame.isOpen()&&FarmAdmin.back())return true;
 return Homestead.back();
};
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.isComposing||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
 if(!['Escape','BrowserBack','b','B'].includes(e.key))return;
 // The world has its own B (backpack), and individual games have bindings.
 if(FarmGame.isOpen()&&!document.querySelector('dialog[open]'))return;
 if((e.key==='b'||e.key==='B')&&(e.target.closest?.('input,textarea,select,[contenteditable]')||modal.dataset.kind==='six'))return;
 e.preventDefault();
 if(!e.repeat)window.handleBack();
});

// Keep a single same-URL entry while a menu is open. Browser Back consumes
// it once. No routes, player data, credentials or draft text enter history.
if(!window.PorchNative?.playerRead&&native?.platform!=='ios'){
 let removing=false,armed=false;
 const active=()=>FarmFamilyKeys.authorized()||window.FarmNameless?.active?
  !FarmGame.isOpen()||!!document.querySelector('dialog[open]'):
  modal.open&&!!modal.querySelector('[data-choice=identity-change],[data-choice=identity-test-back]');
 function sync(){
  if(removing||location.hash)return;
  try{
   if(active()){
    if(!history.state?.ancestralMenu)history.pushState({ancestralMenu:true},'');
    armed=true;
   }else if(history.state?.ancestralMenu){
    removing=true;armed=false;history.back();
   }
  }catch{removing=false} // Restricted browser context.
 }
 window.addEventListener('popstate',e=>{
  if(removing){removing=false;sync();return}
  if(location.hash||e.state?.ancestralMenu||!armed)return;
  armed=false;
  if(active())window.handleBack();
  sync();
 });
 // Dialogs are mounted on the body, including sheets created on demand.
 // Watch their open flags, never mutations inside a running game.
 const watch=new MutationObserver(records=>{
  for(const record of records)for(const node of record.addedNodes)
   if(node.nodeName==='DIALOG')watch.observe(node,{attributeFilter:['open']});
  sync();
 });
 watch.observe(document.body,{childList:true,attributeFilter:['class','data-invite-only']});
 // Sign-in steps replace the form while the outer dialog stays open.
 watch.observe(modalContent,{childList:true});
 for(const dialog of document.querySelectorAll('dialog'))watch.observe(dialog,{attributeFilter:['open']});
 window.addEventListener('pageshow',sync);
}
setInterval(()=>{if(tab==='messages'&&!document.hidden&&!modal.open)Inbox.refresh()},8000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&FarmFamilyKeys.authorized()){FarmDay.sync();Inbox.receiveSmsIntent();window.smsChanged()}});
window.showBedtimeTexts=()=>{
 if(!FarmFamilyKeys.authorized())return;
 FarmDay.localTime();
 if(FarmGame.isOpen()&&FarmGame.inspect().visiting&&!modal.open){FarmNight.leaveVisit();Homestead.open();}
 FarmDay.openBedtime();
};
const FamilyAgent=createFamilyAgent();
if(window.FarmNameless?.active)FarmNameless.start();
else if(FarmFamilyKeys.start()){
 if(FarmNight.resumeVisit())FarmDay.visit();
 Inbox.receiveSmsIntent();
}
modal.addEventListener('close',()=>{
 if(window.FarmNameless?.active)return;
 if(FarmFamilyKeys.authorized())Inbox.receiveSmsIntent();
 else if(!modal.open)FarmTrust.signIn();
});
