/* The little world's save file. Separate from real family contacts, the relay,
   device mail and public visits. Games can share consequences without touching
   one another's saves. Nothing in here is sent to a server. */
'use strict';
window.FarmLife=(()=>{
  let storage='',book={},role='',visiting=false,household=false,profile=null;
  const limits={words:40,lines:60};
  const names={jason:'Jason',mei:'Mei',ramya:'Ramya',luna:'Luna',mark:'Mark',susie:'Susie'};
  const keyFor=(p,guest=false)=>'ancestral.little-world.v1.'+JSON.stringify([guest?'visit':'home',p.id||'self',p.invited?'account':FarmDay.role(p)||p.name]);
  function start(model){
    role=FarmDay.role(model.profile);profile=model.profile;visiting=model.visiting;
    household=visiting?model.houseKey:role==='nameless'||['jason','mei','ramya','luna'].includes(role);
    const id=keyFor(profile,visiting);
    if(storage===id)return;
    window.FarmMediaDock?.stop();
    window.FarmNavigation?.reset();
    storage=id;book={};
    try{const v=JSON.parse(localStorage.getItem(id));if(v&&typeof v==='object'&&!Array.isArray(v))book=v;}catch{}
  }
  function storyActor(k){
    const custom=window.FarmJoin?.actor(k);
    if(custom)return custom;
    const sex=['mark','jason'].includes(k)?'Male':'Female';
    return {id:'story:'+k,story:true,name:names[k],sex,appearance:AvatarMaker.namedPreset(k==='susie'?'susie-older':k,sex)};
  }
  function cast(houses){
    if(visiting||!(role==='nameless'||role==='jason'&&(profile.story||get('storyFamily'))||profile.story&&['mei','ramya','luna'].includes(role)))return houses;
    const seen=FarmDay.cast(houses.flatMap(h=>h.residents)),result=houses.map(h=>({...h,residents:[...h.residents]}));
    const reserved=result.find(h=>h.id==='home');
    if(!reserved)return houses;
    if(profile.story)reserved.name='Yayayay House';
    // A story role can already have a local card. Don't seat them twice.
    if(profile.story&&seen[role])for(const h of result)h.residents=h.residents.filter(p=>FarmDay.role(p)!==role);
    for(const k of ['jason','mei','ramya','luna'])if(k!==role&&!seen[k])reserved.residents.push(storyActor(k));
    if(!houses.some(h=>h.residents.some(p=>p.name?.trim().toLowerCase()==='solomon'))){
      reserved.residents.push({id:'story:solomon',story:true,name:'Solomon',pet:{species:'cat',breed:'orange-tabby'}});
    }
    const adults=['mark','susie'].filter(k=>!seen[k]).map(storyActor);
    if(adults.length){
      const h=result.find(h=>h.residents.some(p=>FarmDay.parents(FarmDay.role(p))));
      if(h)h.residents.push(...adults);
      else result.push({id:'story:parents',name:'Susie & Mark’s house',residents:adults});
    }
    return result;
  }
  // Per-player checkpoints cannot be loaded into another profile or visit.
  const slotKey=i=>storage+'.shelf.'+i;
  function snapshot(i,write=false){
    try{
      if(write)localStorage.setItem(slotKey(i),JSON.stringify({at:new Date().toISOString(),data:book}));
      return JSON.parse(localStorage.getItem(slotKey(i)));
    }catch{toast('Could not access this shelf. Check available storage.');return null;}
  }
  function restore(i){
    const slot=snapshot(i);if(!slot?.data)return false;
    try{
      // A story shelf doesn't restore the cash in the household pocket.
      // Keep its matching ledger too. Full game imports restore both together.
      if(Object.hasOwn(book,'londonAccount'))slot.data.londonAccount=book.londonAccount;
      else delete slot.data.londonAccount;
      const saved=JSON.stringify(slot.data);
      if(!snapshot('undo',true))return false;
      localStorage.setItem(storage,saved);book=slot.data;
      if(visiting)FarmGame.recast();else FarmGame.refresh({houses:Homestead.layout()});
      return true;
    }catch{toast('The shelf couldn’t be restored.');return false;}
  }
  function get(key,fallback){return Object.hasOwn(book,key)?book[key]:fallback;}
  function merge(values){
    const next={...book,...values};
    window.FarmBowl?.mark?.(next,Object.keys(values));
    try{localStorage.setItem(storage,JSON.stringify(next));book=next;return true;}
    catch{toast('The device is full. Nothing was imported.');return false;}
  }
  function set(key,value){
    book[key]=value;
    window.FarmBowl?.mark?.(book,[key]);
    try{localStorage.setItem(storage,JSON.stringify(book));return true;}
    catch{toast('Storage full. Your last change will last until you close the app.');return false;}
  }
  function today(t=FarmDay.time()){return new Date(t.year,t.month,t.day,12).toDateString();}
  function event(id,caption){
    const list=get('discoveries',[]);
    if(list.includes(id))return false;
    book.discoveries=[...list,id];
    set('journal',[{id,caption,day:today()},...get('journal',[])]);
    return true;
  }
  const routes=new Map();
  function register(table){for(const [name,method] of Object.entries(table))routes.set(name,method);}
  function open(id,...args){
    if(routes.has(id))return routes.get(id)(...args);
    if(window.FarmElsewhere?.isArea?.(id))return FarmGame.visitPlace(id);
    if(window.FarmBooks&&['library','math','sudo','we','radical','writing','school','workshop'].includes(id))return FarmBooks.open(id);
    if(window.FarmDesk&&['desktop','mail','drafts','company','terminal','files','editor','projects','forge','gates','contracts','recursive'].includes(id))return FarmDesk.open(id);
    if(id==='clock')return FarmDay.showClock();
    if(id==='housephone')return Homestead.phone();
    if(id==='laptop')return FarmLaptop.open('Office',profile);
    toast('That door is closed for now.');
  }
  return {keyFor,copy:()=>JSON.parse(JSON.stringify(book)),invalidate:()=>{storage='';},start,cast,storyActor,limits,snapshot,restore,get,set,merge,event,today,open,register,names,get role(){return role;},get visiting(){return visiting;},get household(){return household;},get profile(){return profile;}};
})();

// Tiny pages use the game's own Back/close handling. Bind handlers directly
// so player text never becomes commands or markup.
window.FarmPage=(()=>{
  const {get,set,open,event,today}=FarmLife;
  const names=FarmLife.names;
  const text=s=>'<p>'+esc(String(s))+'</p>';
  const fine=s=>'<small class="life-note">'+esc(String(s))+'</small>';
  const jump=id=>()=>open(id);
  const button=(label,click,id)=>[label,click,id];
  const {group,arrange}=FarmWays;
  function option(row){
    if(row.ways)return group(row.label,row.ways.filter(Boolean).map(option),row.caption);
    const [label,click,key,caption]=row;
    const b=document.createElement('button');b.type='button';b.textContent=label;b.className='life-option';
    if(key)b.dataset.choice=key;
    if(click===closeModal||/^(step away|walk away|walk on|go on walking|leave|close|done|see you later|see you at lunch|see you around|leave it there|put it down|put it back)$/i.test(label))b.dataset.dismiss='';
    if(row[4]==='instrument')b.dataset.instrument='true';
    if(caption){const s=document.createElement('small');s.textContent=caption;b.appendChild(s);}
    b.onclick=()=>typeof click==='function'?click():open(click);
    return b;
  }
  function actions(list,container){
    const rows=list.filter(Boolean).map(option);
    // Custom game pads, instruments and tools have positional controls.
    if(container.classList.contains('life-actions')||rows.some(row=>row.ways)){
      arrange(container,[...FarmWays.previous(container),...rows],container.closest('dialog')?.dataset.kind);
    }else container.append(...rows);
  }
  function show(title,html='',list=[],kind='page'){
    showModal(esc(title),'life-'+kind,'<section class="little-life">'+html+'<div class="life-actions"></div></section>',()=>{});
    const root=modal.querySelector('.little-life');
    if(root.querySelector(':scope > p,:scope > .life-speaker')&&!root.querySelector(':scope > :not(p,.life-note,.life-speaker,.life-actions)'))root.classList.add('farm-dialogue');
    actions(list,root.querySelector('.life-actions'));
    if(['flights','directions','globe','overworld','videos'].includes(kind)&&window.FarmTowns?.key==='pyongyang')
      window.FarmPyongyangText?.travel(root,kind==='globe'||kind==='overworld');
    // Branches can hide a scene’s own goodbye. Keep a thumb exit below
    // the choices without making it a story action or a numbered reply.
    if(root.classList.contains('farm-dialogue')&&(root.querySelector('.way-choice')||!root.querySelector('[data-dismiss]')))
      root.insertAdjacentHTML('beforeend',btn('Step away','close-modal','','dialogue-exit'));
    modal.scrollTop=0;modalContent.scrollTop=0;
    return root;
  }
  function scene(title,lines,list,kind){
    return show(title,(Array.isArray(lines)?lines:[lines]).map(text).join(''),list,kind);
  }
  function portrait(key){
    const resident=window.FarmJoin?.actor(key);
    if(resident)return avatar(resident,'life-portrait');
    const sex=['mark','jason'].includes(key)?'Male':'Female';
    return avatar({id:'life:'+key,name:names[key],sex,appearance:FarmYears.visual({appearance:AvatarMaker.namedPreset(key==='susie'?'susie-older':key,sex)},key).appearance},'life-portrait');
  }
  function say(key,line){
    return '<div class="life-speaker">'+portrait(key)+'<div><b>'+esc(names[key])+'</b>'+text(line)+'</div></div>';
  }
  function turn(key,entries){
    const i=get('turn.'+key,0);set('turn.'+key,i+1);return entries[i%entries.length];
  }
  function canvas(w,h,label){return '<canvas class="life-pixel" width="'+w+'" height="'+h+'" aria-label="'+escAttr(label)+'"></canvas>';}
  function animate(root,draw,rate=100){
    const el=root.querySelector('.life-pixel'),d=el.getContext('2d'),brush=FarmArt.brush(d);
    let frame=0,timer;
    function render(){
      timer=null;
      if(!el.isConnected||!modal.open)return;
      draw(brush,frame++,d);
      if(rate)timer=setTimeout(render,rate);
    }
    // A child menu can outlive the last scheduled frame. Resume the drawing
    // only, without replaying the action that opened the parent.
    if(rate)root.closest('form')?.addEventListener('farm-resume',()=>{if(timer==null)render();});
    render();return el;
  }
  return {get,set,open,event,today,text,fine,jump,button,group,arrange,actions,show,scene,portrait,say,turn,canvas,animate};
})();

// One reading preference for the whole game, outside individual saves.
// Honor a previous opt-out until a player picks a mode here.
window.FarmGrug=(()=>{
  const key='ancestral.grug';
  let fallback=true;
  function enabled(){
    try{
      const value=localStorage.getItem(key)??localStorage.getItem('ancestral.wobot.grug')??
        localStorage.getItem('ancestral.cloudflare.grug')??localStorage.getItem('ancestral.cloudflare.grog');
      return value===null?fallback:value!=='0';
    }catch{return fallback;}
  }
  const words=(short,full)=>enabled()?short:full;
  function bind(box,paint){
    box.checked=enabled();
    box.onchange=()=>{
      fallback=box.checked;
      try{localStorage.setItem(key,box.checked?'1':'0');}catch{}
      paint();
    };
    // Back restores the actual form, including its former checkbox state.
    const form=box.closest('form')||box.closest('dialog')?.querySelector('form');
    form?.addEventListener('farm-resume',()=>{
      if(box.isConnected&&box.checked!==enabled()){box.checked=enabled();paint();}
    });
  }
  return {enabled,words,bind};
})();
