/* Ancestral's extension surface. Only the names and descriptions of capabilities
   go into the design prompt. Resolve all values and route actions locally. */
function createFamilyAgent(){
 'use strict';

 function birthdayIn(p) {
  if(!p.birthday)return Infinity;
  const now=new Date(), year=now.getFullYear();
  const month=Number(p.birthday.slice(5,7))-1, day=Number(p.birthday.slice(8));
  const today=Date.UTC(year,now.getMonth(),now.getDate());
  let next=Date.UTC(year,month,day);
  if(next<today)next=Date.UTC(year+1,month,day);
  return (next-today)/86400000;
 }

 function orderMembers(members,by) {
  if(by==='name')return [...members].sort((a,b)=>a.name.localeCompare(b.name));
  if(by!=='birthday'&&by!=='hearts')return members;
  const scores=new Map(members.map(p=>[p,by==='birthday'?birthdayIn(p):heartPoints(p)]));
  return [...members].sort((a,b)=>scores.get(a)-scores.get(b));
 }

 const tasksByView={
  all:{label:'Next steps',match:t=>!t.done},
  late:{label:'Overdue',match:(t,today)=>!t.done&&!!t.due&&t.due<today},
  today:{label:'Due today',match:(t,today)=>!t.done&&t.due===today},
  free:{label:'Unassigned',match:t=>!t.done&&!t.assignee},
  done:{label:'Completed',match:t=>t.done}
 };
 function taskList(open,view) {
  if(!view||view==='all')return heading('task','Next steps')+
   (open.length?'<div class="panel">'+open.map(t=>taskRow(t,t.project)).join('')+'</div>':empty('task','A little room to grow','Tasks from your family ventures will appear here.'));
  const {label,match}=tasksByView[view], today=todayIso();
  const list=(view==='done'?tasks():open).filter(t=>match(t,today));
  return heading('task',label,textBtn('Show all open','clear-task-view'))+
   (list.length?'<div class="panel">'+list.map(t=>taskRow(t,t.project)).join('')+'</div>':empty('task','No matching tasks','Choose all open tasks to see your other next steps.'));
 }

 const metrics={
  people:'Family members excluding yourself',birthdays:'Family birthdays in the next seven days including today',
  ideas:'All ideas',activeIdeas:'Ideas except paused',goalUsd:'Harvest goal in USD',
  total:'All tasks',done:'Completed tasks',open:'Open tasks',late:'Overdue open tasks',
  today:'Open tasks due today',free:'Unassigned open tasks',
  avatarYears:'Profile visual age in years or -1',profileYears:'Recorded age from birthday or age on a profile, otherwise -1',
  hearts:'Person only, discovery hearts out of 8',assigned:'Person only, open tasks assigned to this person',
  personIdeas:'Person only, ideas involving this person',birthdayDays:'Person only, days until birthday or -1 for unknown',
  collaborators:'Idea only, number of collaborators',ideaTotal:'Idea only, all tasks',ideaDone:'Idea only, completed tasks',
  ideaOpen:'Idea only, open tasks'
 };
 function read() {
  const person=tab==='family'&&detail?getPerson(detail):null;
  const idea=tab==='ideas'&&detail?project(detail):null;
  const birthday=person?birthdayIn(person):Infinity;
  const numbers={
   people:state.members.length,birthdays:state.members.filter(p=>birthdayIn(p)<7).length,
   ideas:state.projects.length,activeIdeas:0,goalUsd:state.settings.revenueGoal,
   total:0,done:0,open:0,late:0,today:0,free:0,
   avatarYears:person?AvatarMaker.visualAge(appearanceFor(person),currentAge(person)):-1,
   profileYears:person?(currentAge(person)??-1):-1,
   hearts:person?heartPoints(person):0,assigned:0,personIdeas:0,birthdayDays:Number.isFinite(birthday)?birthday:-1,
   collaborators:idea?idea.members.length:0,ideaTotal:0,ideaDone:0,ideaOpen:0
  };
  const today=todayIso();
  for(const p of state.projects) {
   if(p.stage!=='Paused')numbers.activeIdeas++;
   if(person&&p.members.includes(person.id))numbers.personIdeas++;
   for(const t of p.tasks) {
    numbers.total++;
    numbers[t.done?'done':'open']++;
    if(p===idea) {
     numbers.ideaTotal++;
     numbers[t.done?'ideaDone':'ideaOpen']++;
    }
    if(t.done)continue;
    if(person&&t.assignee===person.id)numbers.assigned++;
    for(const k of ['today','late','free'])if(tasksByView[k].match(t,today))numbers[k]++;
   }
  }
  return numbers;
 }

 function showTasks(view) {
  navigate('home',null,{tasks:view});
  $('#open-tasks')?.scrollIntoView({block:'start'});
 }
 function selected(kind,run) {
  if(tab===kind&&detail)return run(detail);
  navigate(kind);
  toast(kind==='ideas'?'Open an idea first.':'Choose a family member first.');
 }
 const actions={
  home:{label:'Go home',run:()=>navigate('home')},
  family:{label:'Open Family',run:()=>navigate('family')},
  ideas:{label:'Open Ideas',run:()=>navigate('ideas')},
  byStage:{label:'Filter Ideas by stage',args:{stage:['All',...stages]},run:({stage})=>navigate('ideas',null,{stage})},
  sortFamily:{label:'Sort Family once by name, next birthday, hearts (fewest first) or original order',args:{by:['name','birthday','hearts','original']},run:({by})=>navigate('family',null,{by})},
  tasks:{label:'Show tasks (all = all open, free = unassigned)',args:{view:Object.keys(tasksByView)},run:({view})=>showTasks(view)},
  editAppearance:{label:'Open the current family member’s avatar editor',run:()=>selected('family',id=>{
   personEditor(id);
   $('#avatar-maker')?.scrollIntoView({block:'start'});
  })},
  addPerson:{label:'Open Add family member form',run:()=>personEditor()},
  addIdea:{label:'Open Plant an idea form, including current person if on a profile',run:()=>projectEditor('',tab==='family'&&detail?detail:'')},
  addTask:{label:'Open Add task form for current idea',run:()=>selected('ideas',id=>taskEditor(id))},
  note:{label:'Open Add private note form for current person',run:()=>selected('family',id=>privateNoteEditor(id))}
 };
 const examples=[
  {ask:'Put a task progress bar on Home with shortcuts for overdue and unassigned tasks.',
   tool:{title:'Task board',place:'home',blocks:[
    {type:'meter',label:'Tasks finished',expr:'done',max:'total'},
    {type:'text',text:'{done} of {total} done · {late} overdue · {free} unassigned'},
    {type:'button',label:'Overdue',action:'tasks',args:{view:'late'}},
    {type:'button',label:'Unassigned',action:'tasks',args:{view:'free'}}
   ]}},
  {ask:'Add a family call counter on Home with a weekly goal and a button to start a new week.',
   tool:{title:'Keep in touch',place:'home',blocks:[
    {type:'number',key:'target',label:'Weekly goal',start:3},
    {type:'stepper',key:'calls',label:'Calls this week',start:0},
    {type:'meter',label:'Progress',expr:'calls',max:['max','target',1]},
    {type:'button',label:'Start a new week',set:{calls:0}}
   ]}}
 ];

 // Capture exactly the state used to resolve names. Never overwrite a newer
 // family, re-run a plan on launch, or execute an imported tool automatically.
 function unchanged(raw){
  if(raw===null||raw!==lastRead||raw!==readFamily())return false;
  const current=JSON.stringify(state);
  return current===raw||current===JSON.stringify(parseFamily(raw));
 }
 function preview(changes) {
  const before=lastRead;
  if(!unchanged(before))
   throw Error('Your family has changed. Save your edits or reopen Ancestral, then preview again.');
  const plan=FamilyChanges.plan(state,changes,tab==='family'?detail:null);
  const after=JSON.stringify(plan.next);
  if(after===JSON.stringify(state))throw Error('Already up to date.');
  if(after.length>4000000)throw Error('Too much family data for a single save.');
  const next=parseFamily(after);
  return {
   summary:plan.summary,
   renderPreview(container){
    for(const id of plan.portraits){
     const before=getPerson(id),after=id==='self'?next.profile:next.members.find(p=>p.id===id);
     const pair=document.createElement('div');
     pair.className='avatar-comparison';
     for(const [label,person] of [['Before',before],['After',after]]){
      if(!person)continue;
      const picture=document.createElement('img'),caption=document.createElement('figcaption');
      picture.src=AvatarMaker.image(appearanceFor(person),'full',avatarNum(person.avatar),currentAge(person));
      picture.alt=label+' · '+person.name;
      caption.textContent=label;
      const figure=document.createElement('figure');
      figure.append(picture,caption);pair.append(figure);
     }
     container.append(pair);
    }
   },
   label:changes.length===1&&changes[0].op==='addPerson'?'Add '+changes[0].name+' to Family':
    changes.length===1?'Apply change':'Apply '+changes.length+' changes',
   save(){
    if(!unchanged(before))
     throw Error('Your data changed. Preview this request again.');
    if(native){
     if(!native.saveAgent(before,after))throw Error('Could not save these changes. Check storage and preview again.');
    }else{
     localStorage.setItem(undoKey,JSON.stringify({before,after}));
     localStorage.setItem(familyKey,after);
    }
    if(readFamily()!==after)throw Error('Could not verify the saved records. Reopen Family before trying again.');
    state=next;lastRead=after;
    return ()=>{navigate(plan.focus.tab,plan.focus.id);toast('Saved. Open Agent to undo this edit.')};
   }
  };
 }
 function canUndo(){
  if(lastRead===null||readFamily()!==lastRead)return false;
  if(native)return !!native.canUndoAgent?.();
  return JSON.parse(localStorage.getItem(undoKey)||'null')?.after===lastRead;
 }
 function undo(){
  if(!canUndo()||!unchanged(lastRead))
   throw Error('There is a newer change. Your records were kept.');
  if(native){
   if(!native.undoAgent(lastRead))throw Error('Could not restore the last edit.');
  }else{
   const {before}=JSON.parse(localStorage.getItem(undoKey));
   if(before)localStorage.setItem(familyKey,before);else localStorage.removeItem(familyKey);
   localStorage.removeItem(undoKey);
  }
  state=load();navigate('home');toast('Last family edit undone.');
 }
 function records(source,find,limit){
  const query=(find||'').trim().toLowerCase();
  const matches=(...s)=>!query||s.join(' ').toLowerCase().includes(query);
  const rows=[];
  function add(tab,id,text,detail){rows.push({text,detail,open:()=>navigate(tab,id)})}
  if(source==='family'||source==='birthdays'){
   const list=source==='birthdays'?orderMembers(state.members.filter(p=>p.birthday),'birthday'):state.members;
   for(const p of list){
    if(matches(p.name,p.relation,p.likes,p.skills,p.knows))
     add('family',p.id,p.name,source==='birthdays'?birthdayLabel(p)+' · '+birthdayIn(p)+' days':relationLabel(p));
    if(rows.length>=limit)break;
   }
  }else{
   const today=todayIso();
   for(const p of state.projects){
    if(source==='ideas'){
     if(matches(p.title,p.stage,p.description))add('ideas',p.id,p.title,p.stage);
    }else for(const t of p.tasks){
     const owner=getPerson(t.assignee)?.name;
     if(tasksByView[source].match(t,today)&&matches(p.title,t.title,owner))
      add('ideas',p.id,t.title,[p.title,owner,t.due].filter(Boolean).join(' · '));
     if(rows.length>=limit)break;
    }
    if(rows.length>=limit)break;
   }
  }
  return rows;
 }
 // A narrow local grammar provides a review when the model declines or the
 // device is offline. Only parse a visual request, never a change to actual age.
 function localAppearance(request){
  const raw=request.trim().replace(/\s+/g,' ').replace(/^(?:(?:can|could|would) you )?(?:please )?/i,'');
  const body=raw.replace(/[.?!, ]+if you (?:can['’]t|cannot) do (?:that|this)\b.*$/iu,'')
   .replace(/[.?! ]+$/,'').replace(/,? (?:without changing|without altering) (?:her|his|their|my|the) (?:birthday|birth date|date of birth|age)(?: (?:or|and) (?:birthday|age))?$/i,'');
  const reset=body.match(/^reset (.+?)['’]s (?:visual|avatar|appearance) age(?: to automatic)?$/iu);
  const match=body.match(/^make (?:the )?(.+?)(?: family member)?(?: in this app)? look (.+)$/iu);
  if(!reset&&!match)return null;
  const name=(reset||match)[1].replace(/^["“]|["”]$/g,'');
  if(!/^[\p{L}][\p{L}\p{M}’' .-]{0,149}$/u.test(name)||/\b(and|or)\b/i.test(name))return null;
  const operation={op:'updateAppearance',person:name};
  if(reset)operation.visualAge='auto';
  else{
   const relative=match[2].match(/^(?:(?:slightly|a little|a bit|somewhat|(\d{1,3}) years?) )?(younger|less old|older|less young)$/i);
   const exact=match[2].match(/^(?:exactly |about )?(\d{1,3})(?: years? old)?$/i);
   if(relative)operation.ageDelta=(Number(relative[1]??5))*(/^(younger|less old)$/i.test(relative[2])?-1:1);
   else if(exact)operation.visualAge=Number(exact[1]);
   else return null;
  }
  return {changes:[operation]};
 }

 // A narrow on-device shortcut for an unambiguous single name. This path is
 // labelled separately and goes through the same editor as a model response.
 function localAdd(request){
  const look=localAppearance(request);
  if(look)return look;
  const matches=request.trim().match(/^(?:(?:can|could|would) you\s+)?(?:please\s+)?add\s+(?:(?:a |a new )?(?:person|family member) (?:named|called)\s+)?["“']?([\p{L}][\p{L}\p{M}’'-]{0,49}(?: [\p{L}][\p{L}\p{M}’'-]{0,49}){0,2}?)["”']? to (?:my |our |the )?family(?: inside this app)?(?: to prove (?:that )?the (?:ai|agent) .*)?[.?!]*$/iu);
  if(!matches||/\b(?:and|or|someone|person|people|member|button|form|tool|card)\b/i.test(matches[1]))return null;
  return {changes:[{op:'addPerson',name:matches[1]}]};
 }

 function setup() {
  Workshop.setup({
   name:'Ancestral',
   places:{home:'Home',family:'Family list',person:'Each family member’s profile',ideas:'Ideas list',idea:'Each idea’s detail page'},
   scope:place=>(place==='person'&&tab==='family'||place==='idea'&&tab==='ideas')&&detail?detail:'',
   metrics,read,actions,examples,edits:{preview,canUndo,undo,records,localAdd,
    instructions:FamilyChanges.instructions+' Local date '+todayIso()+'.',
    example:{title:'Quick add',ask:'Make a reusable form that saves a new person to my family.',tool:{
     title:'Quick add',place:'family',blocks:[
      {type:'note',key:'newName',label:'Name'},
      {type:'mutation',label:'Review new person',changes:[{op:'addPerson',name:{input:'newName'}}]},
      {type:'records',label:'Family',source:'family',limit:6}
     ]}}
   }
  });
  $('#agent-connect').addEventListener('click',()=>Workshop.open());
 }
 return {setup,orderMembers,taskList,showTasks};
}
