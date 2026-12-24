/* Preview-only interpreter. Every operation runs against the same detached
   snapshot. Only the caller can persist the reviewed result. */
window.FamilyChanges=(()=>{
 'use strict';
 const avatarFields=['visualAge','ageDelta',...Object.keys(AvatarMaker.styles),...Object.keys(AvatarMaker.colors)];
 const instructions=[
  'Use 1–32 operations in order. Match existing people by exact name ("self" for the user), projects by title, tasks by title within a project. Names added earlier in this batch work. Never provide IDs, invent facts or guess relationships, age or sex. Omit unspecified fields, no nulls. Fields are strings unless noted.',
  'addPerson requires name. updatePerson requires person (old name). Both allow name, relation, sex (Female or Male), age (integer 0–130) OR birthday (YYYY-MM-DD), phone, likes, knows, skills, notes. Interests or skills are comma-separated text. On update use append:true to add to likes, knows, skills or notes instead of replacing them.',
  'Editing an avatar IS supported. For visual changes use updateAppearance with person and only the desired fields. “Make NAME look slightly less old without changing their birthday” means {"changes":[{"op":"updateAppearance","person":"NAME","ageDelta":-5}]}. Use this even if the user also says to add the ability if missing. Never change age, birthday or sex for a look. No need to know the current age. Use ageDelta in whole years (negative younger, positive older), visualAge 0–130 for an exact look, or visualAge:"auto" to reset. Pick only one of these or ageLook.',
  'updateAppearance also accepts these style fields by exact option label or zero-based index '+JSON.stringify(AvatarMaker.styles)+'. Colors as #RRGGBB for '+Object.keys(AvatarMaker.colors).join(', ')+'. To remove an accessory use "None". For person-page mutation buttons use person:"@profile" to target the displayed person. addPerson and updatePerson can also include these fields inside appearance:{...}.',
  'addNote requires person and body. Optional kind is Interest, Knowledge, Skill, Idea to explore, Memory or Other.',
  'addProject requires title. updateProject requires project (old title). Both allow title, description, stage (Idea, Building, Launched or Paused), members (array of names to link), target, pledged, notes. New projects default to self if members omitted. linkPerson requires project and person.',
  'addTask requires project and title. updateTask requires project and task (old title). Both allow title, due (YYYY-MM-DD), assignee (name), done (boolean). completeTask requires project and task. No deletes, clearing, external actions or messages.',
  'Example [{"op":"addPerson","name":"Susie"},{"op":"addProject","title":"Orchard","members":["self","Susie"]},{"op":"addTask","project":"Orchard","title":"Choose seeds","assignee":"Susie"}].'
 ].join('\n');
 const peopleFields='name relation sex age birthday phone likes knows skills notes appearance';
 const projectFields='title description stage members target pledged notes';
 const taskFields='title due assignee done';
 const allowed={
  updateAppearance:'person '+avatarFields.join(' '),
  addPerson:peopleFields,updatePerson:'person append '+peopleFields,addNote:'person body kind',
  addProject:projectFields,updateProject:'project '+projectFields,linkPerson:'project person',
  addTask:'project '+taskFields,updateTask:'project task '+taskFields,completeTask:'project task'
 };
 const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const check=(ok,msg)=>{if(!ok)throw Error(msg)};
 const norm=v=>v.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
 const quoted=v=>typeof v==='string'?JSON.stringify(v):String(v);
 function text(v,k,max=6000){
  check(typeof v==='string'&&v.trim()&&v.length<=max&&!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f\u202a-\u202e\u2066-\u2069\p{Cs}]/u.test(v)
   &&(max===6000||!/[\r\n\t]/.test(v)), 'Use nonempty text for '+k+' (up to '+max+' characters).');
  return v.trim();
 }
 function unique(list,key,name,kind,except){
  check(!list.some(x=>x!==except&&norm(x[key])===norm(name)),kind+' '+quoted(name)+' already exists.');
 }
 function resolve(list,key,value,kind,max){
  const name=text(value,kind,max),hits=list.filter(x=>norm(x[key])===norm(name));
  check(hits.length, 'No '+kind+' named '+quoted(name)+'. Check the spelling or add it first.');
  check(hits.length===1,'More than one '+kind+' matches '+quoted(name)+'. Give them distinct names first.');
  return hits[0];
 }
 function room(list,kind){check(list.length<2000,'There are already 2,000 '+kind+'.')}
 function date(v,birth){
  check(typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!v.startsWith('0000')&&
   Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v,'Use a real calendar date in YYYY-MM-DD format.');
  if(birth)check(validBirthday(v),'Birthday must be between 1800 and today.');
  return v;
 }

 function editAvatar(p,patch,changes){
  check(patch&&typeof patch==='object'&&!Array.isArray(patch)&&Object.getPrototypeOf(patch)===Object.prototype
    &&Object.keys(patch).length,'Provide the appearance fields to change.');
  check(['visualAge','ageDelta','ageLook'].filter(k=>has(patch,k)).length<=1,'Choose one way to set visual age.');
  const mk=AvatarMaker,realAge=currentAge(p);
  let a={...p.appearance};
  const describeAge=look=>look.visualAge!=null?String(look.visualAge):mk.styles.ageLook[look.ageLook]+' ('+mk.visualAge(look,realAge)+')';
  for(const [k,v] of Object.entries(patch)){
   check(avatarFields.includes(k),'Unsupported appearance field '+quoted(k.slice(0,60))+'.');
   if(k==='visualAge'||k==='ageDelta'||k==='ageLook'){
    const before=describeAge(a);
    if(k==='ageDelta'){
     check(Number.isInteger(v)&&v!==0&&Math.abs(v)<=130,'Use a nonzero whole number of years from −130 to 130.');
     const prior=mk.visualAge(a,realAge),years=Math.max(0,Math.min(130,prior+v));
     check(years!==prior,'Visual age is already at its limit.');
     a=mk.setVisualAge(a,years);
    }else if(k==='visualAge')a=mk.setVisualAge(a,v);
    else a={...mk.setVisualAge(a,'auto'),ageLook:style(k,v)};
    if(before!==describeAge(a))changes.push('visual age '+before+' → '+describeAge(a));
   }else if(has(mk.styles,k)){
    const n=style(k,v),options=mk.styles[k];
    if(a[k]!==n){changes.push(k+' '+options[a[k]]+' → '+options[n]);a[k]=n}
   }else{
    const color=mk.validHex(v)?v.toLowerCase():typeof v==='string'?mk.colors[k].find(([label])=>norm(label)===norm(v))?.[1]:null;
    check(color,'Choose a palette name or #RRGGBB color for '+k+'.');
    if(a[k]!==color){changes.push(k+' '+a[k]+' → '+color);a[k]=color}
   }
  }
  p.appearance=a;
  function style(key,value){
   const options=mk.styles[key];
   const index=typeof value==='string'?options.findIndex(label=>norm(label)===norm(value)):value;
   check(Number.isInteger(index)&&index>=0&&index<options.length,'Choose a listed '+key+' style.');
   return index;
  }
 }

 function plan(sourceState,operations,profileId=null){
  check(Array.isArray(operations)&&operations.length>=1&&operations.length<=32,'Provide between 1 and 32 changes.');
  check(sourceState?.version===1&&sourceState.profile&&Array.isArray(sourceState.members)&&Array.isArray(sourceState.projects),'Open an Ancestral homestead first.');
  const next=JSON.parse(JSON.stringify(sourceState)),summary=[],portraits=new Set();
  let focus={tab:'home',id:null};
  const allPeople=()=>[next.profile,...next.members];
  const self=n=>['self','me'].includes(norm(n));
  const who=v=>self(text(v,'person',150))?next.profile:resolve(allPeople(),'name',v,'person',150);
  const named=id=>allPeople().find(p=>p.id===id)?.name||'unassigned';
  for(let index=0;index<operations.length;index++){
   try{
    const o=operations[index];
    check(o&&typeof o==='object'&&!Array.isArray(o)&&Object.getPrototypeOf(o)===Object.prototype&&
     has(o,'op')&&typeof o.op==='string'&&has(allowed,o.op),'Choose a supported family, idea or task action.');
    const keys=allowed[o.op].split(' ');
    for(const k of Object.keys(o))check(k==='op'||keys.includes(k),'Unsupported field '+quoted(k.slice(0,60))+' for '+o.op+'.');
    const changes=[],adding=o.op.startsWith('add');
    function set(record,key,value,label=key,format=quoted){
     const old=record[key];
     if(!adding&&old===value)return;
     changes.push(label+' '+(!adding&&old!==''&&old!=null?format(old)+' → ':'')+format(value));
     record[key]=value;
    }
    function describe(title){
     check(changes.length,'No new changes for '+title+'.');
     summary.push(title+' · '+changes.join(' · '));
    }
    function link(project,refs){
     check(Array.isArray(refs)&&refs.length>0&&refs.length<=100,'Members must be a list of 1–100 names.');
     for(const ref of refs){
      const p=who(ref);
      check(!project.members.includes(p.id),quoted(p.name)+' is already linked to '+quoted(project.title)+'.');
      project.members.push(p.id);changes.push('link '+quoted(p.name));
     }
    }
    if(o.op==='updateAppearance'){
     const p=o.person==='@profile'?next.members.find(member=>member.id===profileId):who(o.person);
     check(p,'Open a family member’s profile first.');
     const {op,person:target,...patch}=o;
     editAvatar(p,patch,changes);
     describe('Appearance for '+quoted(p.name));
     if(operations.length===1)summary.push('Only the character changes. The birthday and recorded age stay the same.');
     portraits.add(p.id);
     focus={tab:'family',id:p.id==='self'?null:p.id};
     continue;
    }
    if(['addPerson','updatePerson','addNote'].includes(o.op)){
     const create=o.op==='addPerson';
     if(create)room(next.members,'family members');
     const p=create?person({},uid()):who(o.person);
     focus={tab:'family',id:p.id==='self'?null:p.id};
     if(o.op==='addNote'){
      room(p.privateNotes,'notes');
      const body=text(o.body,'body'),kind=has(o,'kind')?o.kind:'Other';
      check(privateKinds.includes(kind),'Choose a supported note category.');
      check(!p.privateNotes.some(n=>n.kind===kind&&norm(n.body)===norm(body)),'This note already exists.');
      p.privateNotes.unshift({id:uid(),kind,body,created:Date.now()});
      summary.push('Add private note for '+quoted(p.name)+' · '+kind+' · '+quoted(body));
      continue;
     }
     const heading=create?'Add person':'Update '+quoted(p.name);
     if(create||has(o,'name')){
      const name=text(o.name,'name',150);
      check(!self(name),'Use a name other than “self” or “me”.');
      unique(allPeople(),'name',name,'Person',p);
      set(p,'name',name);
     }
     if(has(o,'relation')){
      check(p.id!=='self','Your own profile always has the relationship Me.');
      set(p,'relation',text(o.relation,'relation',150),'relationship');
     }
     if(has(o,'sex')){
      check(['Female','Male'].includes(o.sex),'Choose Female or Male for the profile.');
      set(p,'sex',o.sex);
     }else if(create)changes.push('sex '+p.sex+' (app default)');
     check(!has(o,'age')||!has(o,'birthday'),'Use either age or birthday.');
     if(has(o,'age')){
      check(!p.birthday,'Age is calculated from the recorded birthday. Update the birthday instead.');
      check(Number.isInteger(o.age)&&o.age>=0&&o.age<=130,'Use an integer age from 0 to 130.');
      set(p,'age',o.age);
     }
     if(has(o,'birthday')){
      set(p,'birthday',date(o.birthday,true));
      if(p.age!=null){changes.push('calculate age from birthday instead of '+p.age);p.age=null}
     }
     if(has(o,'phone')){
      const phone=text(o.phone,'phone',80);
      check(/^\+?[0-9(). -]+$/.test(phone)&&/\d/.test(phone),'Enter a phone number using digits and ordinary separators.');
      set(p,'phone',phone);
     }
     const fields=['likes','knows','skills','notes'];
     if(has(o,'append'))check(typeof o.append==='boolean'&&fields.some(k=>has(o,k)),'Use append with likes, knows, skills or notes.');
     for(const k of fields)if(has(o,k)){
      const value=text(o[k],k);
      if(o.append&&p[k])check(![p[k],...p[k].split(/[,\n]/)].some(v=>norm(v)===norm(value)),'This entry is already in '+k+'.');
      set(p,k,o.append&&p[k]?text(p[k]+(k==='notes'?'\n':', ')+value,k):value);
     }
     if(create){p.appearance=AvatarMaker.preset(p.avatar,p.sex,ageStage(p));next.members.push(p)}
     else if(p.appearance.sex!==p.sex||p.appearance.stage!==ageStage(p)){
      p.appearance=AvatarMaker.updateContext(p.appearance,p.avatar,p.sex,ageStage(p));
      changes.push('refresh automatic avatar styling');
     }
     if(has(o,'appearance')){
      editAvatar(p,o.appearance,changes);
      portraits.add(p.id);
     }
     describe(heading);
     continue;
    }

    const create=o.op==='addProject';
    if(create)room(next.projects,'ideas');
    const project=create?{id:uid(),title:'',description:'',stage:'Idea',members:[],target:'',pledged:'',notes:'',tasks:[],resources:[]}:
     resolve(next.projects,'title',o.project,'project',180);
    focus={tab:'ideas',id:project.id};
    if(create||o.op==='updateProject'||o.op==='linkPerson'){
     const heading=create?'Add project':'Update project '+quoted(project.title);
     if(create||has(o,'title')){
      const title=text(o.title,'title',180);
      unique(next.projects,'title',title,'Project',project);
      set(project,'title',title);
     }
     if(has(o,'stage')||create){
      const stage=has(o,'stage')?o.stage:'Idea';
      check(stages.includes(stage),'Use Idea, Building, Launched or Paused.');
      set(project,'stage',stage);
     }
     for(const k of ['description','notes','target','pledged'])if(has(o,k)){
      const amount=k==='target'||k==='pledged';
      const value=amount&&Number.isFinite(o[k])&&o[k]>=0?String(o[k]):o[k];
      set(project,k,text(value,k,amount?50:6000));
     }
     if(o.op==='linkPerson')link(project,[o.person]);
     else if(has(o,'members'))link(project,o.members);
     else if(create)link(project,['self']);
     if(create)next.projects.unshift(project);
     describe(heading);
     continue;
    }

    if(adding)room(project.tasks,'tasks');
    const task=adding?{id:uid(),title:'',due:'',assignee:'',done:false}:resolve(project.tasks,'title',o.task,'task',300);
    const heading=(adding?'Add task':'Update task '+quoted(task.title))+' in '+quoted(project.title);
    if(adding||has(o,'title')){
     const title=text(o.title,'title',300);
     unique(project.tasks,'title',title,'Task',task);
     set(task,'title',title);
    }
    if(has(o,'assignee'))set(task,'assignee',who(o.assignee).id,'assignee',id=>quoted(named(id)));
    if(has(o,'due'))set(task,'due',date(o.due,false));
    if(has(o,'done')||o.op==='completeTask'||adding){
     const done=o.op==='completeTask'?true:has(o,'done')?o.done:false;
     check(typeof done==='boolean','Task completion must be true or false.');
     set(task,'done',done,'status',v=>v?'complete':'open');
    }
    if(adding)project.tasks.push(task);
    describe(heading);
   }catch(e){throw Error('Change '+(index+1)+' · '+e.message)}
  }
  check(new TextEncoder().encode(JSON.stringify(next,null,2)).length<=2_000_000,'This update would exceed the 2 MB backup limit.');
  return {next,summary,focus,portraits:[...portraits]};
 }
 return Object.freeze({plan,instructions,supports:op=>has(allowed,op)});
})();
