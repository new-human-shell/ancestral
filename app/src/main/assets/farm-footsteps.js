/* A walk for you. Each stop holds permissions for one revision of a page.
   No source text, notes or names are copied into town records. */
'use strict';
window.FarmFootsteps=(()=>{
  const {get,open,show,scene,text,fine,canvas,animate,actions,today}=FarmPage;
  const A=()=>FarmFootstepsArt,atlas=()=>FarmAtlas;
  // X/Y of the drawing, where to stand, and the visitor's seat, in that order.
  const sites={
    town:['Main Street','At the clocktower bench',245,197,253,184,220,180,/main street|downtown|city|bus stop/i],
    panera:['Panera','The window booth',38,130,33,154,66,157,/panera|coffee shop|bread|bagel/i],
    ihop:['IHOP','The table by the wall',212,112,221,130,234,142,/pancake|ihop|diner|restaurant/i],
    school:['Preschool','On the low bookshelf',33,159,57,166,70,172,/preschool|playroom|blocks|幼儿园/i],
    neighborhood:['Briarwood Road','Below the chestnut',273,189,271,175,249,165,/chestnut|garden|dog|tree|park|street|backyard/i],
    'neighbor-street':['Side street','The path to the garden',155,212,148,195,179,191,/flower|side street|bicycle|garden gate/i],
    annex:['School hall','Beside the cloakroom',267,201,266,217,238,207,/school|classroom|hallway/i],
    stacks:['Library','By the window shelf',214,105,214,123,186,125,/library|book|read|shelf|desk/i],
    'loop-quay':['Black Kite Quay','The little stone landing',464,248,460,264,487,243,/sea|ocean|ferry|beach|coast|water|seashore|pier|海边/i],
    'loop-garden':['Hothouse','Among the pots',139,222,139,237,164,231,/glass|hothouse|greenhouse|plants/i]
  };
  const limited=(s,n)=>typeof s==='string'?[...s.trim().replace(/[\x00-\x08\x0b-\x1f\x7f]/g,' ')].slice(0,n).join(''):'';
  const cap=8,capacity=Object.keys(sites).length;
  const own=()=>!!FarmLife.profile&&!FarmLife.visiting&&FarmGame.isOpen();
  const fresh=()=>({walks:[],active:null});
  const read=()=>own()?get('paperWalks',fresh()):fresh();
  const walk=id=>read().walks.find(w=>w.id===id);
  const current=()=>walk(read().active);
  const records=()=>own()?get('atlasPages',[]):[];
  const source=id=>records().find(q=>q.id===id&&!q.stored);
  const visible=p=>{
    const q=source(p.page);
    return q&&(q.revision||0)===p.revision&&Object.hasOwn(sites,p.place)?q:null;
  };
  const live=w=>w?.pins.filter(visible)||[];
  const stamp=p=>!!p.at;
  const complete=w=>{const all=live(w);return !!all.length&&all.every(stamp);};
  const next=w=>live(w).find(p=>!stamp(p))||live(w)[0];
  const point=k=>current()?.pins.find(p=>p.place===k&&visible(p));
  const short=k=>sites[k]?.[0]||'A place';
  const sign=k=>sites[k]?.[1]||'';
  const notice='Only people using this profile on this device can see the walk. Nothing is sent. A visit to someone else’s farm hides it.';
  const undoLabel=()=>read().undo&&['Undo the last change',undo,'undo'];
  const back=()=>['All walks',home,'home'];
  const done=['Close the map',()=>closeModal(),'done'];
  const manageLink=id=>['See the whole walk',()=>manage(id),'manage'];
  const art=(title,h=80)=>canvas(184,h,title);
  const group=(id,n=2)=>'<div class="fw-grid fw-'+n+'" data-paper="'+id+'"></div>';
  const note='<p class="fw-note" role="status"></p>';
  const slip=s=>'<article class="life-paper">'+text(s)+'</article>';
  const safe=fn=>{
    const profile=FarmLife.profile;
    return (...args)=>{if(own()&&profile===FarmLife.profile)return fn(...args);};
  };
  const bind=list=>list.map(row=>row&&[row[0],typeof row[1]==='string'?safe(()=>open(row[1])):safe(row[1]),...row.slice(2)]);
  function panel(title,html,options){
    return show(title,'<div class="fw" data-score="letter">'+html+'</div>',bind(options),'footsteps');
  }
  function pad(root,id,items,sel=-1){
    const el=root.querySelector('[data-paper="'+id+'"]');
    const focus=el.contains(document.activeElement)?document.activeElement?.dataset.choice:'';
    el.replaceChildren();actions(bind(items),el);
    for(const [i,b] of [...el.children].entries()){
      if(sel>=0)b.setAttribute('aria-pressed',String(i===sel));
      if(focus&&focus===b.dataset.choice)b.focus({preventScroll:true});
    }
  }
  const deny=()=>scene('At home','Your paper walks are at home on your own farm.');
  const copy=value=>JSON.parse(JSON.stringify(value));
  const snapshot=s=>({active:s.active,walks:s.walks});
  function save(data,rebuild=true){
    if(!own()||!FarmLife.merge({paperWalks:data}))return false;
    if(rebuild&&Object.hasOwn(sites,FarmGame.inspect().area))FarmGame.changeTime();
    return true;
  }
  function change(id,apply,kind='edit'){
    if(!own())return false;
    const before=read(),data=copy(snapshot(before)),w=data.walks.find(a=>a.id===id);
    if(!w&&id)return false;
    apply(data,w);
    if(kind==='edit')data.undo=snapshot(before);
    else if(kind==='collect')data.undo=before.undo;
    return save(data,kind!=='collect');
  }
  function undo(){
    const previous=read().undo;
    if(previous&&save(previous))home();
  }
  function link(page){
    if(!own()||!source(page))return null;
    return ['Put a trace in town',safe(()=>chooseWalk(page)),'footsteps','You choose the place and the details first.'];
  }
  function words(k,s,when){
    if(!own()||!Object.hasOwn(FarmLife.names,k))return null;
    return ['Make a place from this line',safe(()=>{
      const q=atlas().sketch(s);
      q.who=FarmLife.names[k];q.line=limited(s,220);q.title=q.who+' · '+when;
      q.time=({'Morning':1,'Evening':3,'In bed':4})[when]||0;
      atlas().edit(q);
    }),'footsteps','Opens a separate, editable sketch on this device.'];
  }
  function home(){
    if(!own())return deny();
    const s=read(),w=current(),p=next(w);
    const root=panel('A walk for you',art('A hand-folded map with little paper stars on a road through town.',86)+
      (w?text(w.title)+fine(p?'The open map · '+live(w).filter(stamp).length+' of '+live(w).length+' rubbings':'Open a memory to place a trace in town.'):
        text('Leave a cup by a window. Arrange to meet somebody on a particular morning. Fold a walk for someone who will play here.'))+
      fine(notice),[
      p&&[complete(w)?'Open the folded picture':'Follow the paper stars',()=>follow(w.id),'follow'],
      w&&['Work on this walk',()=>manage(w.id),'manage'],
      s.walks.length<cap&&['Fold a new walk',()=>titleCard(),'new'],
      ...s.walks.filter(a=>a.id!==s.active).map(a=>[a.title,()=>manage(a.id),'walk-'+a.id,'Folded away']),
      undoLabel(),['Places I remember','atlas','atlas'],done]);
    A().map(root.querySelector('canvas'),live(w),w?.tint||0);
  }
  function chooseWalk(page){
    const s=read();
    if(!s.walks.length)return titleCard(null,page);
    const list=s.walks.map(w=>{
      const pin=w.pins.find(p=>p.page===page);
      if(!pin&&w.pins.length>=capacity)return null;
      return [w.title,()=>place(w.id,page,pin?.id),'walk-'+w.id,pin?'Move or change this stop':'Add this place'];
    });
    panel('Choose a walk',fine('Only one walk is open in town at a time. The others stay folded in this profile.'),[
      ...list,s.walks.length<cap&&['Fold a new walk',()=>titleCard(null,page),'new'],back()]);
  }
  function titleCard(id=null,page=null){
    const w=id?walk(id):null;
    let tint=w?.tint||0;
    const labels=['Poppy','Sea glass','Moonlight'];
    const root=panel('Fold a little map',art('A folded map, a length of thread and a paper star.',62)+group('paper',3)+
      '<label>Name of this walk<input type="text" maxlength="44" placeholder="All the way to the sea"></label>'+
      '<label>A message at the end<textarea maxlength="240" rows="3" placeholder="For the person who knows why…"></textarea></label>'+
      fine('Leave either blank if you like. The message opens after the last rubbing. You can read it here at any time.')+note,[
        ['Keep this map',commit,'keep'],id?manageLink(id):back()]);
    const name=root.querySelector('input'),message=root.querySelector('textarea');
    name.value=w?.title||'';message.value=w?.message||'';
    function redraw(){
      A().map(root.querySelector('canvas'),live(w),tint);
      pad(root,'paper',labels.map((l,i)=>[l,()=>{tint=i;redraw();},'paper-'+i]),tint);
    }
    function commit(){
      if(!id&&read().walks.length>=cap){root.querySelector('[role=status]').textContent='All eight maps are in use.';return;}
      const title=limited(name.value,44)||'A walk for you',memo=limited(message.value,240),key=id||uid();
      if(!change(id,(data,target)=>{
        if(!target){target={id:key,pins:[]};data.walks.push(target);}
        Object.assign(target,{title,tint,message:memo});
      }))return;
      if(page)place(key,page);
      else if(!id)add(key);
      else manage(key);
    }
    redraw();
  }
  function manage(id){
    const w=walk(id);if(!w)return home();
    const active=read().active===id,count=live(w).length;
    const root=panel(w.title,art('The route in order. Gold dots show the stops you’ve traced.')+
      fine(active?'Open in town. Each mark belongs to this profile.':'Folded away. You can review the stops before opening it in town.'),[
      active&&count&&[complete(w)?'Unfold the picture':'Go for a walk',()=>follow(id),'follow'],
      !active&&count&&['Open in town',()=>activate(id),'activate','Review everything that will appear.'],
      w.pins.length<capacity&&['Add a stop',()=>add(id),'add'],
      ...w.pins.map((p,i)=>[i+1+' · '+short(p.place),()=>manageStop(id,p.id),'pin-'+p.id,
        visible(p)?(p.at?'Traced · '+p.at:'On the map'):'Hidden · review this page']),
      ['Change the cover or message',()=>titleCard(id),'title'],
      active&&['Fold it away',()=>{if(change(id,data=>data.active=null))manage(id);},'pause','Lift every trace out of town.'],
      undoLabel(),['Remove this walk',()=>remove(id),'remove'],back()]);
    A().map(root.querySelector('canvas'),live(w),w.tint);
  }
  function remove(id,key){
    const w=walk(id);if(!w)return home();
    const pin=w.pins.find(p=>p.id===key),single=!!pin;
    if(key&&!single)return manage(id);
    const del=forever=>{
      if(!change(id,(data,w)=>{
        if(!single)data.walks=data.walks.filter(a=>a!==w);
        else w.pins=w.pins.filter(p=>p.id!==key);
        if((!single||!w.pins.length)&&data.active===id)data.active=null;
      },forever?'erase':'edit'))return;
      if(single)manage(id);else home();
    };
    panel(single?'Lift this trace?':'Unpick this map?',text(single?short(pin.place):w.title)+
      fine('Your original places and their visits stay on the story shelf. Erase also clears this walk drawer’s Undo. Earlier game checkpoints stay as they were.'),[
        ['Remove and keep one undo',()=>del(false),'lift'],['Erase without undo',()=>del(true),'erase'],manageLink(id)]);
  }
  function add(id){
    const w=walk(id);if(!w)return home();
    const offered=records().filter(p=>!p.stored&&!w.pins.some(pin=>pin.page===p.id));
    panel('Choose a memory',text(offered.length?'Start with a page on your own shelf.':'First make a place. When you walk in, try your ticket or the object you left there.')+
      fine('A walk has room for one stop at each of ten landmarks.'),[
      ...offered.map(q=>[q.title,()=>place(id,q.id),'page-'+q.id]),
      ['Write a sentence',()=>atlas().write(),'sentence','Keep the place, then choose “Put a trace in town.”'],manageLink(id)]);
  }
  function manageStop(id,key){
    const w=walk(id),p=w?.pins.find(p=>p.id===key);if(!p)return home();
    const q=source(p.page),i=w.pins.indexOf(p);
    function shift(delta){
      if(change(id,(_,w)=>{const j=i+delta;[w.pins[i],w.pins[j]]=[w.pins[j],w.pins[i]];}))manage(id);
    }
    panel(short(p.place),fine(sign(p.place))+(visible(p)?proof(q,p):text(q?'This page changed. Review what should appear again.':'This page is in the drawer. Nothing from it appears in town.')),[
      visible(p)&&read().active===id&&['Walk there',()=>visit(p),'go'],
      q&&[visible(p)?'Change this stop':'Review this page',()=>place(id,q.id,key),'change'],
      i>0&&['Move earlier',()=>shift(-1),'up'],i<w.pins.length-1&&['Move later',()=>shift(1),'down'],
      ['Lift this trace',()=>remove(id,key),'remove'],undoLabel(),manageLink(id)]);
  }
  function suggest(q){
    const original=[q.source,q.title,q.ritual].join(' ');
    return Object.keys(sites).find(k=>sites[k][8].test(original))||
      ({cafe:'panera',garden:'neighbor-street',study:'stacks',coast:'loop-quay',city:'town',winter:'annex'})[q.where]||'town';
  }
  function place(id,page,key){
    const w=walk(id),q=source(page),saved=w?.pins.find(p=>p.id===key);
    if(!w||!q)return home();
    const suggested=suggest(q),free=Object.keys(sites).filter(k=>!w.pins.some(p=>p.place===k&&p.id!==key));
    if(!free.length)return manage(id);
    const p={id:key||uid(),page,revision:q.revision||0,place:saved?.place||(free.includes(suggested)?suggested:free[0]),
      item:!!q.thing&&(saved?.item??true),name:!!q.who&&(saved?.name??true),line:!!q.line&&!!saved?.line,
      story:!!q.about&&!!saved?.story,ritual:!!q.ritual&&!!saved?.ritual,hint:saved?.hint||'',tune:saved?.tune??(w.pins.length%8)};
    position(id,p);
  }
  function position(id,p){
    const w=walk(id),q=visible(p);if(!w||!q)return home();
    const list=Object.keys(sites).filter(k=>!w.pins.some(a=>a.place===k&&a.id!==p.id));
    const root=panel('Where does it belong?',art('A little drawing of the selected landmark.')+note+group('sites')+
      fine('The first suggestion comes from words on this page. Pick any open spot.'),[
        ['Choose the details',()=>details(id,p),'details'],manageLink(id)]);
    function paint(){
      A().card(root.querySelector('canvas'),p,null,w.tint,false);
      root.querySelector('[role=status]').textContent=sign(p.place);
      pad(root,'sites',list.map(k=>[short(k),()=>{p.place=k;paint();},'site-'+k]),list.indexOf(p.place));
    }
    paint();
  }
  const fields=[['item','thing','The object'],['story','about','Its story'],['name','who','The person or pet'],['line','line','The words'],['ritual','ritual','The ritual']];
  function details(id,p){
    const w=walk(id),q=visible(p);if(!w||!q)return home();
    const opts=fields.filter(([,key])=>q[key]);
    const root=panel(short(p.place),fine('Choose each detail that can be found here. A star alone is enough.')+
      opts.map(([flag,key,label])=>'<label class="fw-check"><input type="checkbox" data-take="'+flag+'"'+(p[flag]?' checked':'')+'><span><b>'+
        esc(label)+'</b>'+text(q[key])+'</span></label>').join('')+
      ((q.day||q.time)?fine('Time for a person or ritual · '+atlas().schedule(q)):'')+
      '<label>A clue for the walker<input type="text" maxlength="84"></label>'+group('tone')+
      fine('Your cover, message and clues are private to this walk. Nothing from the original paragraph or underside notes is added automatically.'),[
        ['See exactly what will appear',()=>preview(id,p),'preview'],['Another landmark',()=>position(id,p),'location'],manageLink(id)]);
    root.querySelectorAll('[data-take]').forEach(el=>el.onchange=()=>p[el.dataset.take]=el.checked);
    const clue=root.querySelector('input[type=text]');clue.value=p.hint;
    clue.oninput=()=>{p.hint=limited(clue.value,84);};
    function tone(){
      pad(root,'tone',[['Note · '+(p.tune+1),()=>{p.tune=(p.tune+1)%8;tone();},'tone'],
        ['Listen',()=>sound([p.tune]),'listen']]);
    }
    tone();
  }
  function proof(q,p){
    const list=fields.filter(([flag,key])=>p[flag]&&q[key]);
    return (list.length?list.map(([,key,label])=>'<div class="fw-proof">'+fine(label)+text(q[key])+'</div>').join(''):text('Just a folded paper star.'))+
      ((p.name||p.ritual)?fine(atlas().schedule(q)):'')+(p.hint?fine('Your clue · '+p.hint):'');
  }
  function preview(id,p){
    const w=walk(id),q=visible(p);if(!w||!q)return home();
    const needOpen=read().active!==id,prior=live(w).filter(a=>a.id!==p.id);
    const root=panel('Before you leave it',art('A proof of the stop with only the chosen details.')+
      fine(w.title+' · '+short(p.place)+' · '+sign(p.place))+proof(q,p)+
      (needOpen&&prior.length?'<details><summary>Other stops that will open · '+prior.length+'</summary>'+prior.map(a=>fine(short(a.place))+proof(visible(a),a)).join('')+'</details>':'')+
      fine(notice)+(needOpen&&current()?fine('Your other walk folds away.'):''),[
      ['Put this walk in town',()=>{
        if(!visible(p))return home();
        if(change(id,(data,w)=>{
          const index=w.pins.findIndex(a=>a.id===p.id);
          if(index<0)w.pins.push({...p});else w.pins[index]={...p};
          data.active=id;
        }))manage(id);
      },'place'],['Change the details',()=>details(id,p),'change'],['Leave everything as it was',()=>manage(id),'cancel']]);
    A().card(root.querySelector('canvas'),p,q,w.tint,true);
  }
  function activate(id){
    const w=walk(id);if(!w)return home();
    const list=live(w);
    panel(w.title,list.map(p=>fine(short(p.place))+proof(visible(p),p)).join('')+fine(notice)+
      (current()?fine('Your other walk folds away.'):''),
      [['Open these stops in town',()=>{if(change(id,d=>d.active=id))manage(id);},'open'],manageLink(id)]);
  }

  const sound=notes=>FarmDevices.sound(notes.map(i=>[0,2,4,7,9,11,12,14][i]));
  const sprite=q=>{
    const {preset,age,sex}=atlas().casting(q),pet=atlas().animal(q);
    const appearance=typeof preset==='number'?AvatarMaker.preset(preset,sex,ageStage({age})):AvatarMaker.namedPreset(preset,sex);
    // Keep names out of contact, caption and NPC systems.
    return {name:'A visitor from the map',age,sex,pet,appearance:{...appearance,visualAge:age}};
  };
  function prepare({area,map,time,actors,makeActor,passable}){
    if(!own()||!Object.hasOwn(sites,area))return;
    const p=point(area);if(!p)return;
    const q=visible(p),[,,x,y,u,v,ax,ay]=sites[area];
    const target={kind:'look',id:'paper-star',label:'A folded paper star',x:u,y:v,footsteps:p.id,
      hitbox:{x:x-15,y:y-32,w:30,h:32}};
    map.targets.push(target);
    // Paper marks are non-blocking. A visitor needs a place to stand.
    if(!p.name||!atlas().matches(q,time))return;
    const person={...sprite(q),id:'paper-visitor-'+area+'-'+p.id,footsteps:p.id};
    for(const [dx,dy] of [[0,0],[-12,0],[12,0],[0,-14],[0,14],[-23,-5],[23,5],[0,25],[0,-25]]){
      const anchor={x:ax+dx,y:ay+dy,fixed:true,face:'down'};
      const actor=makeActor(person,anchor,actors.length);
      if(!passable(anchor.x,anchor.y,actor))continue;
      if(map.targets.some(t=>Math.abs(t.x-anchor.x)<12&&Math.abs(t.y-anchor.y)<7))continue;
      actors.push(actor);break;
    }
  }
  function paint({area,map,clock,sprites,d}){
    if(!own()||!Object.hasOwn(sites,area))return;
    const pin=point(area);if(!pin||!map.targets.some(t=>t.footsteps===pin.id))return;
    const [,,x,y]=sites[area],q=visible(pin),t=current().tint;
    const layer=area==='panera'?147:area==='school'?169:y+1;
    sprites.push({y:layer,draw:()=>A().star(d,x,y,t,pin.item?q.prop:null,clock,stamp(pin))});
  }
  function interact(t,area){
    const id=t.footsteps||t.person?.footsteps;
    if(!id)return false;
    const pin=point(area);
    if(!own()||!pin||pin.id!==id)return true;
    encounter(pin);return true;
  }
  function visit(p){
    if(!own()||point(p.place)?.id!==p.id)return home();
    FarmGame.visitPlace(p.place);
    FarmGame.walkTo({kind:'look',id:'paper-star'});
  }
  function follow(id){
    const w=current();
    if(!w||w.id!==id)return home();
    const list=live(w),p=next(w);
    if(!p)return manage(id);
    if(complete(w))return panorama(id);
    const i=list.indexOf(p),hint=p.hint||sign(p.place);
    const root=panel(w.title,art('A folded route through town. Its next unvisited stop shines.',84)+
      fine('Paper star '+(i+1)+' of '+list.length)+slip(hint),[
      ['Follow the thread',()=>visit(p),'go',short(p.place)],
      ...list.map((pin,j)=>pin.id===p.id?null:[j+1+' · '+short(pin.place),()=>visit(pin),'go-'+j,pin.at||pin.hint||sign(pin.place)]),
      manageLink(id),done]);
    A().map(root.querySelector('canvas'),list,w.tint);
  }
  function appointment(q,t=FarmDay.time()){
    const soon=q.day?((q.day-1-t.dayOfWeek+7)%7):0;
    const minutes=[t.minutes,540,870,1140,1350][q.time];
    const add=soon||Number(minutes<t.minutes)*(q.day?7:1);
    return Date.UTC(t.year,t.month,t.day+add)/60000+minutes;
  }
  function encounter(p){
    const q=visible(p),w=current();
    if(!q||!w||point(p.place)?.id!==p.id)return home();
    const due=atlas().matches(q),now=today(),kept=q.dates?.includes(now);
    const waiting=!due&&(p.name||p.ritual);
    const title=p.name&&due?q.who:p.item?q.thing:'A paper star';
    const root=panel(title,art('A folded paper star at '+short(p.place),91)+fine(w.title+' · '+sign(p.place))+
      (p.item&&p.name&&due?text(q.thing):'')+(p.story?text(q.about):'')+
      (p.line&&(!p.name||due)?slip(q.line):'')+
      (waiting?fine('Come back · '+atlas().schedule(q)):p.ritual?text(q.ritual):'')+
      (p.ritual&&kept&&due?fine('You were here together today.'):'')+
      (p.at?fine('First rubbing · '+p.at):''),[
        waiting&&['Visit at that hour',()=>{
          FarmDay.previewMoment(appointment(q));visit(p);
        },'wait','Preview the next visit. Your real clock stays put.'],
        p.ritual&&due&&!kept&&['Stay for this',()=>join(p),'stay'],
        ['Take a rubbing',()=>trace(p),'trace'],
        p.at&&[complete(w)?'Unfold the picture':'Follow the next thread',()=>follow(w.id),'follow'],
        ['Look at the route',()=>manage(w.id),'manage'],done
      ]);
    A().card(root.querySelector('canvas'),p,q,w.tint,due);
  }
  function join(p){
    const q=visible(p),now=today();
    if(!own()||!q||!p.ritual||!atlas().matches(q)||point(p.place)?.id!==p.id)return home();
    const dates=q.dates||[];
    if(!dates.includes(now)){
      const pages=records().map(row=>row.id===q.id?{...row,dates:[...dates,now].slice(-500)}:row);
      if(!FarmLife.merge({atlasPages:pages}))return;
    }
    const root=panel(atlas().schedule(q),art('A paper window opens into the original place.',87)+text(q.ritual)+
      fine('Marked on the same calendar as the original place. Once per day.'),[
      ['Take a rubbing',()=>trace(p),'trace'],['Back to the star',()=>encounter(p),'star'],done]);
    A().card(root.querySelector('canvas'),p,q,current().tint,true,true);
  }
  function trace(p){
    const q=visible(p),w=current();
    if(!q||!w)return home();
    const due=atlas().matches(q);
    const root=panel('A little graphite',art('A hidden picture. Swipe across the paper, or use the pencil below.',103)+note+
      fine('Rub from side to side. The paper remembers where you’ve been.'),[
      ['Use the side of the pencil',()=>{for(let j=0;j<3;j++)reveal(bits.indexOf(0));},'rub'],
      ['Back to the star',()=>encounter(p),'star'],done]);
    const el=root.querySelector('canvas'),bits=Array(12).fill(0),status=root.querySelector('[role=status]');
    const draw=A().rubbing(el,p,q,w.tint,due);
    el.classList.add('fw-rub');
    let prev=-1,ended=false;
    function reveal(i){
      if(i<0||i>=bits.length||ended||!own()||point(p.place)?.id!==p.id)return;
      bits[i]=1;draw(bits);
      const n=bits.filter(Boolean).length;
      status.textContent=n+' of 12 strokes';
      if(n<bits.length)return;
      ended=true;
      if((!stamp(p)||(!p.seen&&p.name&&due))&&!change(w.id,(_,map)=>{
        const pin=map.pins.find(a=>a.id===p.id);
        pin.at=pin.at||today();
        pin.seen=!!(p.name&&due);
      },'collect')){
        ended=false;bits.fill(0);draw(bits);status.textContent='No room to save this picture.';return;
      }
      status.textContent='A picture for the map.';
      const box=root.querySelector('.life-actions');
      box.replaceChildren();
      const all=complete(current());
      actions(bind([[all?'Unfold the picture':'Find the next star',()=>follow(w.id),'next'],
        ['Listen to this mark',()=>sound([p.tune]),'listen'],done]),box);
      if(get('score',{}).enabled)sound([p.tune]);
    }
    function stroke(e){
      const r=el.getBoundingClientRect(),i=Math.min(11,Math.max(0,Math.floor((e.clientX-r.left)*12/r.width)));
      if(prev<0)prev=i;
      for(let j=Math.min(prev,i);j<=Math.max(prev,i);j++)reveal(j);
      prev=i;
    }
    el.onpointerdown=e=>{prev=-1;el.setPointerCapture?.(e.pointerId);stroke(e);};
    el.onpointermove=e=>{if(prev>=0&&el.hasPointerCapture?.(e.pointerId))stroke(e);};
    el.onlostpointercapture=()=>prev=-1;
    draw(bits);status.textContent='0 of 12 strokes';
  }
  function panorama(id){
    const w=current();
    if(!w||w.id!==id||!complete(w))return home();
    const list=live(w),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root=panel(w.title,art('All the houses on this walk in one continuous paper town.',105)+group('view',3)+
      note+(w.message?slip(w.message):text('The end of the paper touches the beginning.'))+
      (w.reply?slip(w.reply):''),[
      ['Play the walk',()=>sound(list.map(p=>p.tune)),'listen'],
      ['Visit this stop again',()=>visit(list[i]),'again'],
      [w.reply?'Change the reply':'Leave a reply here',()=>reply(w),'reply','A note in this profile only.'],
      manageLink(id),done]);
    let i=0,auto=!reduce,n=0;
    const status=root.querySelector('[role=status]');
    const draw=A().panorama(root.querySelector('canvas'),list.map(p=>[p,visible(p)]),w.tint);
    function controls(){
      pad(root,'view',[['‹ Back',()=>turn(-1),'prev'],[auto?'Hold':'Move',()=>{auto=!auto;controls();},'move'],['Next ›',()=>turn(1),'next']]);
      status.textContent=short(list[i].place)+' · '+list[i].at;
      draw(i,0);
    }
    function turn(v){
      i=(i+v+list.length)%list.length;n=0;auto=false;controls();
    }
    controls();
    animate(root,()=>{
      if(!auto||!own())return;
      n++;
      if(n>=30){n=0;i=(i+1)%list.length;status.textContent=short(list[i].place)+' · '+list[i].at;}
      draw(i,n);
    },120);
  }
  function reply(w){
    const root=panel('On the back',text('These words stay inside the folded map.')+
      '<textarea maxlength="180" aria-label="A reply for this walk" rows="4"></textarea>',[
      ['Put it back',()=>{
        const line=limited(root.querySelector('textarea').value,180);
        if(change(w.id,(_,map)=>map.reply=line))panorama(w.id);
      },'keep'],['Cancel',()=>panorama(w.id),'cancel']]);
    root.querySelector('textarea').value=w.reply||'';
  }
  FarmLife.register({footsteps:home});
  return {prepare,paint,interact,link,words,sprite};
})();
