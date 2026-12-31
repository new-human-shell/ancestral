/* In the bowl by the door. Facts are always re-read from this profile, so
   older saves and restored copies get accurate invitations too. No timer,
   clock change or story action happens merely by opening the drawer. */
'use strict';
window.FarmBowl=(()=>{
  const {show,scene,text,fine,get,open,canvas,today}=FarmPage;
  const catalog=new Map(),orderKey='bowlRecent',limit=6;
  const own=()=>!!FarmLife.profile&&!FarmLife.visiting&&FarmGame.isOpen();
  const data=()=>own()?get('doorBowl',{}):{};
  const art=()=>FarmBowlArt;
  const choices=['Bowl','Pocket','Shelf'];
  const snippet=s=>typeof s==='string'?Array.from(s.trim().replace(/[\x00-\x1f\x7f]/g,' ')).slice(0,120).join(''):'';
  // register({key: save key or keys, id: stable short slug, icon, name:
  // physical object, title: story, place, district: map ID, read(save,ctx)})
  // read is pure, returns null for untouched, or {what,hint,action,route,
  // finished}. A route is a trusted function or FarmLife.open ID.
  function register(entry){
    if(!entry||typeof entry.read!=='function'||!(/^[a-z][a-z0-9-]{0,39}$/).test(entry.id)||Object.hasOwn(Object.prototype,entry.id))return;
    const keys=[entry.key].flat().filter(k=>typeof k==='string'&&k);
    if(!keys.length)return;
    const provider={...entry,keys};
    catalog.set(entry.id,provider);
    return ()=>{if(catalog.get(entry.id)===provider)catalog.delete(entry.id);};
  }
  let ready=false;
  function install(){
    if(ready||!window.FarmBowlStories)return;
    ready=true;
    FarmBowlStories.install(p=>{if(!catalog.has(p.id))register(p);});
  }
  // Called inside a save. Keep an ordered set, not a history, and do not
  // call story providers here. Their read methods run only from the bowl.
  function mark(book,keys){
    if(!FarmLife.profile||FarmLife.visiting)return;
    install();
    const ids=[];
    for(const [id,p] of catalog)if(p.keys.some(k=>keys.includes(k)))ids.push(id);
    if(!ids.length)return;
    const old=Array.isArray(book[orderKey])?book[orderKey]:[];
    book[orderKey]=[...new Set([...ids,...old])].slice(0,72);
  }
  function context(){
    return {time:FarmDay.time(),age:FarmYears.age(),role:FarmLife.role,family:FarmLife.household,today:today(),get};
  }
  function read(p,c){
    if(!own()||!p)return;
    const items=p.keys.map(k=>get(k));
    if(!items.some(s=>s&&typeof s==='object'&&Object.keys(s).length))return;
    const r=p.read(items[0]||{},c);
    if(!r?.route)return;
    return {...p,...r};
  }
  function collect(){
    if(!own())return {sets:[[],[],[]],all:[]};
    install();
    const c=context(),s=data(),recent=get(orderKey,[]);
    const order=[...new Set([...(s.pocket||[]),...recent,...catalog.keys()])];
    const all=order.map(id=>read(catalog.get(id),c)).filter(Boolean);
    const sets=[[],[],[]];
    for(const q of all){
      const held=s.pocket?.includes(q.id);
      if(held)sets[1].push(q);
      if(s.shelf?.includes(q.id)||q.finished&&!held)sets[2].push(q);
      else sets[0].push(q);
    }
    return {sets,all};
  }
  function change(f){
    if(!own())return false;
    const s=data(),copy={pocket:[...(s.pocket||[])],shelf:[...(s.shelf||[])],notes:{...s.notes}};
    f(copy);
    return FarmLife.merge({doorBowl:copy});
  }
  function guarded(fn){
    const p=FarmLife.profile;
    return ()=>{if(own()&&FarmLife.profile===p)fn();};
  }
  function button(label,id,press,desc=''){
    return [label,guarded(typeof press==='string'?()=>open(press):press),id,desc];
  }
  const back=(mode,page)=>button('Back to the bowl','back',()=>FarmNavigation.pop()||home(mode,page));
  const close=()=>button('Leave it here','done',()=>closeModal());
  const top=(title,body,list)=>show(title,'<div class="db">'+body+'</div>',list,'bowl');
  const picture=(alt,h=56)=>canvas(184,h,alt);
  const starter=[
    ['ticket','The last bus','See which of the seven windows is lit.','last-bus'],
    ['book','The Bookbindery','A pair of scissors. A book twice as long as it should be.','bindery-guide'],
    ['photo','Briarwood Farm','An empty frame and six missing negatives.','briar-map'],
    ['boat','The school model','Five children have plans for a town.','reach-guide'],
    ['clock','Five to twelve','A lunch invitation, five minutes from now.','noon-walk'],
    ['wheel','A bicycle ride','An evening invitation on blue paper.','ride-invite']
  ];
  function first(){
    const root=top('A few places to start',picture('A bowl waiting for keys and coins.')+
      text('Bring home a bus ticket, a pair of scissors or an old photograph. Each one remembers what happened and how to get back.')+
      fine('Choose a place to begin.'),[
      ...starter.map(([icon,title,line,id])=>button(title,'try-'+icon,id,line)),
      back(0,0)]);
    art().draw(root.querySelector('canvas'));
  }
  function home(mode=0,page=0){
    if(!own())return scene('Back at home','Your own bowl is by the door at home.');
    const {sets,all}=collect(),count=sets[mode].length,pages=Math.max(1,Math.ceil(count/limit));
    const at=Math.max(0,Math.min(pages-1,page)),part=sets[mode].slice(at*limit,at*limit+limit);
    // The three drawers and their pages share a title. Count each real
    // change once while keeping a second tap on the current tab a no-op.
    function browse(next,index=0){
      if(mode===next&&at===index)return;
      FarmNavigation.push();home(next,index);
    }
    const messages=[
      count?'Pick something up to see how you left it.':'A good place to leave something you’ll want again.',
      count?'These two places in the bowl stay at the front.':'Pick up an object. Keep it in your pocket to find it first next time.',
      count?'Things set aside and stories you can visit again.':'Finished stories and things you put away will wait here.'
    ];
    const tabs='<div class="db-tabs" role="group" aria-label="Where to look">'+choices.map((label,i)=>
      '<button type="button" data-drawer="'+i+'" aria-pressed="'+(mode===i)+'">'+label+' · '+sets[i].length+'</button>').join('')+'</div>';
    const root=top('In the bowl by the door',picture('Cool blue pottery, a coat on its hook and sunlight across the hall table.',46)+
      tabs+fine(messages[mode])+'<div class="db-objects"></div>'+
      (pages>1?fine('Page '+(at+1)+' of '+pages):'')+
      (!all.length?text('You just got here. On your way back from town, check again.'):''),
      [at+1<pages&&button('More objects ›','next',()=>browse(mode,at+1)),
        at>0&&button('‹ Earlier page','prev',()=>browse(mode,at-1)),
        !count&&mode!==2&&sets[2].length&&button('Look on the shelf','shelf',()=>browse(2)),
        button('Start something new','start',first),button('Things worth keeping','journal','journal'),
        button('Open the map','map','overworld'),close()]);
    art().draw(root.querySelector('canvas'),part.map(p=>p.icon));
    for(const b of root.querySelectorAll('[data-drawer]'))b.onclick=guarded(()=>browse(+b.dataset.drawer));
    const box=root.querySelector('.db-objects'),s=data();
    const before=JSON.stringify(s);
    root.closest('#editor').addEventListener('farm-resume',()=>{
      if(JSON.stringify(data())!==before){FarmNavigation.replace();home(mode,at);}
    });
    for(const p of part){
      const b=document.createElement('button'),icon=document.createElement('canvas'),words=document.createElement('span');
      b.type='button';b.dataset.pick=p.id;
      icon.width=46;icon.height=39;icon.setAttribute('aria-hidden','true');
      const name=document.createElement('b'),title=document.createElement('small');
      name.textContent=p.name;
      title.textContent=(s.pocket?.includes(p.id)?'★ ':'')+p.title;
      words.append(name,title);b.append(icon,words);
      b.onclick=guarded(()=>pick(p.id,mode,at));
      box.append(b);art().object(icon,p.icon,!!s.notes?.[p.id]);
    }
  }
  const without=(list,id)=>list.filter(k=>k!==id);
  function pick(id,mode=0,page=0){
    const p=read(catalog.get(id),context());if(!p)return home(mode,page);
    const s=data(),note=snippet(s.notes?.[id]),kept=s.pocket?.includes(id),hidden=s.shelf?.includes(id);
    const put=()=>{
      if(!kept&&s.pocket?.length>=2)return swap(id,mode,page);
      if(change(d=>{
        d.pocket=kept?without(d.pocket,id):[id,...d.pocket];
        d.shelf=without(d.shelf,id);
      }))home();
    };
    function shelf(){
      if(change(d=>{
        d.shelf=hidden?without(d.shelf,id):[id,...d.shelf];
        d.pocket=without(d.pocket,id);
      }))home(hidden?0:mode,page);
    }
    function resume(){
      const now=read(catalog.get(id),context());
      if(!now)return home();
      if(typeof now.route==='function')now.route();else open(now.route);
    }
    const root=top(p.name,picture(p.name+' on the hall table.')+
      fine(p.title+' · '+p.place)+text(p.what)+
      (note?'<article class="life-paper">'+fine('In my own hand')+text(note)+'</article>':'')+
      '<div class="db-tip">'+text(p.hint)+'</div>',[
      button(p.action,'resume',resume),button(kept?'Take out of my pocket':'Keep in my pocket','pocket',put,kept?'':'Keep up to two objects at the front.'),
      button(note?'Change my note':'Leave myself a note','note',()=>edit(id,mode,page)),
      p.district&&window.FarmOverworld&&button('Show the area','area',()=>FarmOverworld.open(p.district)),
      (!p.finished||kept)&&button(hidden?'Return to the bowl':'Put on the shelf','tuck',shelf),back(mode,page)]);
    art().still(root.querySelector('canvas'),p.icon,kept);
  }
  function swap(id,mode,page){
    const held=data().pocket||[];
    function replace(k){
      if(change(d=>{
        d.pocket=[id,...without(d.pocket,k)];
        d.shelf=without(d.shelf,id);
      }))home();
    }
    top('Two pockets',text('Which object do you want to put back? Your notes stay with it.'),[
      ...held.map(k=>button(catalog.get(k)?.name||'A saved object','swap-'+k,()=>replace(k))),
      button('Keep these two','cancel',()=>pick(id,mode,page))]);
  }
  function edit(id,mode,page){
    const old=snippet(data().notes?.[id]),done=()=>pick(id,mode,page);
    const root=top('A note to myself',fine('Up to 120 characters. Anyone using this profile can see this note.')+
      '<textarea rows="3" maxlength="120" aria-label="A reminder for next time" placeholder="Next time, try…"></textarea>',[
      button('Fold it up','keep',()=>{
        const note=snippet(field.value);
        if(change(d=>{if(note)d.notes[id]=note;else delete d.notes[id];}))done();
      }),old&&button('Erase this note','erase',()=>{if(change(d=>delete d.notes[id]))done();}),button('Cancel','cancel',done)]);
    const field=root.querySelector('textarea');field.value=old;
  }
  FarmLife.register({bowl:()=>home()});
  return {mark,register};
})();
