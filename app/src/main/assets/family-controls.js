/* Stable names for actual UI controls. Keep the original nodes, handlers and
   app state. Undo restores the nodes, never a copy of their HTML. */
window.FamilyControls=(()=>{
 'use strict';
 const nodes={
   agent:['#agent-connect','Connect agent'],brand:['#brand > span:last-child','ANCESTRAL'],
   welcome:['.hero-copy h1','Welcome home'],tagline:['.hero-copy p','Build something with the people you love.'],
   familyHeading:['[data-region="household"] h2','Your family'],ideasHeading:['[data-region="ventures"] h2','Growing ideas'],
   tasksHeading:['[data-region="tasks"] h2','Next steps'],
   addPerson:['.region-head [data-act="add-person"],.page-head [data-act="add-person"]','Add family'],
   addIdea:['.page-head [data-act="add-project"]','New idea'],
   allIdeas:['[data-act="all-ideas"]','All ideas'],
   addTask:['[data-act="add-task"]','Add task'],addNote:['[data-act="add-private-note"]','Private note'],
   navHome:['nav [data-tab="home"]','Home'],navFamily:['nav [data-tab="family"]','Family'],
   navIdeas:['nav [data-tab="ideas"]','Ideas'],navMessages:['nav [data-tab="messages"]','Messages'],
   navAbout:['nav [data-tab="about"]','About'],
   familyTotal:['.stat[data-tab="family"] span','Family'],ideaTotal:['.stat[data-tab="ideas"] span','Active ideas'],
   taskTotal:['.stat[data-act="jump-tasks"] span','Open tasks']
 };
 const labels=Object.fromEntries(Object.entries(nodes).map(([id,[,text]])=>[id,text]));
 const when=['always','connected','disconnected','landscape','portrait','day','night'];
 const enums={when,font:['serif','sans-serif','monospace'],align:['left','center','right']};
 const bounds={size:[9,42],subtitleSize:[8,25],radius:[0,32],padding:[0,15]};
 const colors=['color','subtitleColor','background','borderColor'];
 const fields=['target','title','subtitle','icon','bold','showIcon',...colors,...Object.keys(enums),...Object.keys(bounds)];
 const instructions=[
   'To modify an existing control use top-level ui rules, not a new card. Real app controls (target IDs and original labels) '+JSON.stringify(labels)+'.',
   'Example {"title":"Ask the oracle","place":"home","ui":[{"target":"agent","when":"connected","title":"Oracle","subtitle":"Talk to me","size":19,"subtitleSize":11}],"blocks":[]}. Existing actions are retained. ui can be combined with layout options and blocks. Use distinct rules for different states. Later matching fields win. Do not provide CSS, markup, code or selectors.',
   'Use 1–48 ui rules with target and one or more changes. Optional title and subtitle are plain text (max 120 characters each), icon is a short symbol, showIcon and bold are booleans. '+colors.join(', ')+' use #RRGGBB. Optional choices '+JSON.stringify(enums)+'. Integer ranges '+JSON.stringify(bounds)+'. For a large/small pair use 21 and 12. Use when connected for after agent sign-in.'
 ].join('\n');
 function validate(ui){
  if(!Array.isArray(ui)||!ui.length||ui.length>48)throw Error('Use 1–48 control changes.');
  for(const p of ui){
   if(!p||typeof p!=='object'||typeof p.target!=='string'||!Object.prototype.hasOwnProperty.call(nodes,p.target))
    throw Error('Use an existing control, such as agent, navHome or welcome.');
   if(!Object.keys(p).some(k=>k!=='target'&&k!=='when'))throw Error('Describe the control change.');
   for(const [k,v] of Object.entries(p)){
    const fail=()=>{throw Error('Check '+k+' for '+p.target+'.')};
    if(!fields.includes(k))fail();
    if(colors.includes(k)&&!(typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v)))fail();
    if(k in enums&&!enums[k].includes(v))fail();
    if(k in bounds&&(!Number.isInteger(v)||v<bounds[k][0]||v>bounds[k][1]))fail();
    if((k==='bold'||k==='showIcon')&&typeof v!=='boolean')fail();
    if(['title','subtitle','icon'].includes(k)&&(typeof v!=='string'||v.length>(k==='icon'?10:120)||
       (k==='title'&&!v.trim())||/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/.test(v)))fail();
   }
  }
 }
 const undo=[];
 let current=[],connected=false;
 const active=()=>{
  const landscape=innerWidth>innerHeight,night=new Date().getHours()<6||new Date().getHours()>=18;
  return {always:true,connected,disconnected:!connected,day:!night,night,portrait:!landscape,landscape};
 };
 function paint(element,part,preview=false){
  const id=part.target,agent=id==='agent',nav=id.startsWith('nav');
  const holder=nav&&!preview?element.querySelector('span'):element;
  if(!holder)return;
  const old=[...holder.childNodes],originalStyle=element.getAttribute('style');
  const attr=element.getAttribute('aria-label'),icon=element.querySelector('img,svg');
  const copy=document.createElement('span');copy.className='fc-text';
  const top=document.createElement('b');
  const prior=old.filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ').trim();
  top.textContent=[part.icon,part.title||prior||labels[id]].filter(Boolean).join(' ');
  const bottom=document.createElement('small');
  bottom.textContent=part.subtitle??(id==='brand'?'THE FAMILY HOMESTEAD':'');
  if(part.size)top.style.fontSize=part.size+'px';
  if(part.subtitleSize)bottom.style.fontSize=part.subtitleSize+'px';
  if(part.subtitleColor)bottom.style.color=part.subtitleColor;
  if(part.bold!==undefined)top.style.fontWeight=part.bold?'700':'400';
  if(part.color)copy.style.color=part.color;
  if(part.font)copy.style.fontFamily=part.font;
  if(part.align)copy.style.textAlign=part.align;
  copy.append(top);if(bottom.textContent)copy.append(bottom);
  const style=element.style;
  if(part.background)style.backgroundColor=part.background;
  if(part.borderColor)style.borderColor=part.borderColor;
  if(part.radius!==undefined)style.borderRadius=part.radius+'px';
  if(part.padding!==undefined)style.padding=part.padding+'px';
  const iconStyle=icon?.getAttribute('style');
  if(icon&&(part.icon||part.showIcon===false))icon.style.display='none';
  const keep=old.filter(n=>n===icon);
  holder.replaceChildren(...keep,copy);
  element.classList.add('fc-control');
  if(agent&&!preview)document.body.classList.add('fc-agent');
  if(element.tagName==='BUTTON')element.setAttribute('aria-label',[top.textContent,bottom.textContent].filter(Boolean).join(', '));
  if(preview)return;
  undo.push(()=>{
    holder.replaceChildren(...old);element.classList.remove('fc-control');
    if(attr===null)element.removeAttribute('aria-label');else element.setAttribute('aria-label',attr);
    if(originalStyle===null)element.removeAttribute('style');else element.setAttribute('style',originalStyle);
    if(icon&&iconStyle===null)icon.removeAttribute('style');else if(icon)icon.setAttribute('style',iconStyle);
  });
  if(!holder.contains(copy)||!top.textContent)throw Error('Could not update '+labels[id]+'.');
 }
 function reset(){
  while(undo.length)undo.pop()();
  document.body.classList.remove('fc-agent');
 }
 function apply(rules){
  reset();current=rules;
  const env=active(),resolved=new Map();
  for(const r of rules)if(env[r.when||'always'])
   resolved.set(r.target,{...resolved.get(r.target),...r});
  const applied=new Set();
  for(const [id,part] of resolved)for(const el of document.querySelectorAll(nodes[id][0])){
   paint(el,part);applied.add(id);
  }
  return applied;
 }
 function preview(el,r){
  const caption=document.createElement('div');caption.className='ws-kicker';
  caption.textContent=labels[r.target]+' · '+(r.when||'always');
  const box=document.createElement('div');box.className='fc-preview';
  paint(box,r,true);el.append(caption,box);
 }
 function setConnection(on){if(on!==connected){connected=on;apply(current)}}
 window.addEventListener('resize',()=>{if(current.length)apply(current)});
 setInterval(()=>{if(current.some(p=>p.when==='night'||p.when==='day'))apply(current)},60000);
 return {validate,instructions,preview,reset,apply,setConnection};
})();
