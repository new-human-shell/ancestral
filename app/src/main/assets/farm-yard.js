// Nothing in the yard buys access to a story. Returning tomorrow works;
// sticking around to see the first green leaf works too.
'use strict';
window.FarmYard=(()=>{
  const {get,show,scene,fine}=FarmPage;
  const tools={
    phone:['Phone','Y · Open your phone'],
    axe:['Axe','Chop trees, benches and furniture'],pick:['Pickaxe','Break stone or strip a square of grass'],
    hoe:['Hoe','Till a square of dirt or turf'],
    can:['Watering can','Water soil or pots · Face water to refill'],
    sickle:['Scythe','Sweep grass or bring in a ripe crop'],line:['Fishing rod','Y · Cast or find water'],
    sword:['Short sword','Y · Swing in front of you'],
    seeds:['Seeds','Y · Sow now. Tap the soil to choose a crop.'],card:['Contact card','Y · Add someone nearby to Contacts'],
    glasses:['They Live glasses','G · Show automated characters · Tap again to take off'],pack:['Backpack','Supplies and rest']
  };
  const shortcuts={axe:'1',pick:'2',can:'3',sickle:'4',line:'5',seeds:'6',pack:'7',card:'8',phone:'9',hoe:'0',glasses:'G',sword:'J'};
  const crops={turnip:'Turnip',sunflower:'Sunflower',bean:'Bean',carrot:'Carrot',wild:'Wildflowers',pumpkin:'Pumpkin',tomato:'Tomato',
    corn:'Corn',soybean:'Soybean',rice:'Rice',wheat:'Wheat',strawberry:'Strawberry',pepper:'Pepper',
    pea:'Pea',millet:'Millet',cucumber:'Cucumber',cabbage:'Cabbage',potato:'Potato'};
  // Keep the crop rotation independent of weather and dialogue rolls.
  const mix=['carrot','wild','sunflower','bean','pumpkin','turnip','tomato',
    'corn','soybean','rice','wheat','strawberry','pepper','pea','millet','cucumber','cabbage','potato'];
  const original=['turnip','sunflower','bean'];
  const seedName=k=>k==='wild'?'Wild seeds':crops[k]+' seeds';
  // Old saves kept a single total. Any untyped seeds still plant the original three crops.
  const loose=q=>q.stuff.seeds-mix.reduce((n,key)=>n+(q.seedKinds[key]||0),0);
  const availableSeeds=(q,key)=>(q.seedKinds[key]||0)+(original.includes(key)?loose(q):0);
  const names={seeds:'Seeds',wood:'Wood',stone:'Stone',grass:'Grass',fish:'Fish',...crops};
  const full=12,capacity=5,minute=60000;
  let belt,meter,water,seeds,buttons,selected='phone',glasses=false,last='',visible=false,redrawAt=Infinity;
  const clock=()=>{
    const t=FarmDay.time();
    return Date.UTC(t.year,t.month,t.day)/86400000;
  };
  function read(){
    const saved=get('yard',{}),now=Date.now();
    const gained=Math.max(0,Math.floor((now-(saved.rested||now))/minute));
    // Preserve the old starter packet on farms that predate counted inventory.
    return {water:capacity,...saved,stuff:{seeds:saved.stuff?3:0,...saved.stuff},seedKinds:{...saved.seedKinds},plots:{...saved.plots},
      energy:Math.min(full,(saved.energy??full)+gained),rested:gained||!saved.rested?now:saved.rested};
  }
  // The paired board knows only the original garden on Homestead Lane.
  // Home plots have persistent map-qualified IDs, even while paired.
  const personal=id=>id?.startsWith('plot:')||id?.startsWith('prop:');
  const carried=k=>k==='phone'||k==='pack'||!get('yard',{}).stowed?.includes(k);
  function visual(t){
    const q=get('yard',{}),shared=!personal(t.id)&&window.FarmSharedYard?.garden();
    if(t.resource==='prop')return {removed:q.damage?.[t.id]===-1};
    const v=shared?shared[t.id]:q.plots?.[t.id];
    if(t.resource==='bench')return {built:shared?!!v?.built:!!q.built};
    if(['earth','turf','soil'].includes(t.resource)&&!v?.crop){
      const wet=q.damp?.[t.id];
      const watered=wet&&wet.day===clock()&&(!shared||wet.tag===(v?.tag||''));
      return {...(t.resource==='soil'?{stage:'bare'}:{}),...(watered?{watered:true}:{})};
    }
    if(!v)return {};
    if(t.resource==='soil'){
      const ms=v.wet?Date.now()-v.wet:0;
      const duration=FarmSoils.season(t.id,v.crop).seconds*1000;
      const ripe=!!v.wet&&(!shared&&clock()>v.day||ms>=duration);
      if(v.wet&&!ripe)redrawAt=Math.min(redrawAt,v.wet+(ms<15000?15000:duration));
      return {crop:v.crop,watered:!!v.wet,stage:ripe?'ripe':ms>=15000?'sprout':'seed'};
    }
    // A broken rock stays gone. Wild grass returns sooner than trees.
    if(t.resource==='rock')return {removed:true};
    const days=t.resource==='grass'?1:6;
    const until=v.cut+days*3*minute;
    const removed=(shared||clock()-v.day<days)&&Date.now()<until;
    if(removed)redrawAt=Math.min(redrawAt,until);
    return {removed};
  }
  const say=line=>FarmGame.note(line,3.5);
  function choose(tool,cycle=false){
    if(FarmHands.busy||!tools[tool])return;
    if(!carried(tool))return say(tools[tool][0]+' is in the tool bin.');
    // Glasses are worn, leaving both hands and the current tool available.
    if(tool==='glasses'){
      glasses=!glasses;
      update();say(glasses?'Glasses on · Live players stay the same':'Glasses off');return;
    }
    if(!cycle&&tool==='pack')return pack();
    if(!cycle&&tool==='card'&&selected===tool)return FarmCards.book();
    // The phone tile is a shortcut, like the backpack. Cycling to it
    // still puts it in hand for Y without interrupting the game.
    if(!cycle&&tool==='phone')return FarmLife.open('phone');
    selected=tool;
    update();say(tools[selected][0]+' · '+tools[selected][1]);
  }
  function cycle(step){
    const ids=Object.keys(tools).filter(k=>k!=='glasses'&&carried(k)),i=ids.indexOf(selected);
    choose(ids[(i+step+ids.length)%ids.length],true);
  }
  function mount(){
    FarmHands.cancel();glasses=false;if(belt){last='';selected='phone';redrawAt=Infinity;return;}
    const stage=document.querySelector('.farm-stage');
    belt=document.createElement('div');belt.className='yard-belt';belt.role='group';
    belt.setAttribute('aria-label','Yard tools');belt.hidden=true;
    meter=document.createElement('div');meter.className='yard-meter';meter.hidden=true;
    buttons={};
    for(const [key,[title,hint]] of Object.entries(tools)){
      const b=document.createElement('button');b.type='button';b.dataset.tool=key;
      b.setAttribute('aria-label',title);b.title=title+' · '+hint;
      if(shortcuts[key])b.setAttribute('aria-keyshortcuts',shortcuts[key]);
      b.append(key==='glasses'?FarmGlasses.icon():FarmYardArt.icon(key));b.onclick=()=>choose(key);
      belt.append(b);buttons[key]=b;
    }
    toggle=document.createElement('button');toggle.type='button';toggle.className='belt-latch';
    toggle.onclick=()=>FarmKit.toggleBelt();
    belt.append(toggle);
    water=document.createElement('small');buttons.can.append(water);stage.append(meter,belt);
    seeds=document.createElement('small');buttons.seeds.append(seeds);
    window.addEventListener('keydown',e=>{
      if(!visible||!FarmGame.isOpen()||modal.open||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
      // Let the walking view consume a zoom reset without switching tools.
      if(e.defaultPrevented||e.isComposing||e.target.closest?.('input,textarea,select,[contenteditable]'))return;
      if(e.key==='0'&&(FarmGame.zoom!==1||window.FarmDesktop?.enabled))return;
      const tool=Object.keys(shortcuts).find(id=>shortcuts[id]===e.key.toUpperCase());
      if(tool){e.preventDefault();choose(tool,tool==='phone'&&selected!=='phone');}
    });
    setInterval(()=>{
      if(!visible||!FarmGame.isOpen()||document.hidden||modal.open)return;
      if(Date.now()>=redrawAt)refresh();
      update();
    },1000);
  }
  function update(){
    if(!visible||!belt)return;
    const q=read(),label='Energy '+q.energy+' / '+full+'   ·   Water '+q.water+' / '+capacity+'   ·   Seeds '+q.stuff.seeds;
    const held=Object.keys(buttons).filter(k=>carried(k));
    const key=label+selected+glasses+held.join(',');
    if(last===key)return;
    last=key;meter.title=label;meter.setAttribute('aria-label',label);
    meter.textContent='⚡ '+q.energy+' / '+full;
    meter.classList.toggle('tired',q.energy<3);
    if(selected==='can'){
      const level=document.createElement('span');
      level.className='water-level';level.textContent='Water '+q.water+'/'+capacity;
      level.style.setProperty('--wet',100*q.water/capacity+'%');
      meter.append(level);
    }
    water.textContent=q.water;
    seeds.textContent=q.stuff.seeds;
    buttons.seeds.setAttribute('aria-label','Seeds · '+q.stuff.seeds+' left');
    buttons.can.setAttribute('aria-label','Watering can · '+q.water+' of '+capacity);
    for(const [k,b] of Object.entries(buttons)){
      b.hidden=!held.includes(k);
      b.setAttribute('aria-pressed',String(k==='glasses'?glasses:k===selected));
    }
    preference();
    const button=document.getElementById('farm-telephone');
    button?.setAttribute('aria-label','Y · Use tool · '+tools[selected][0]);
  }
  let toggle;
  function preference(){
    if(!belt||!toggle)return;
    const mode=FarmKit.option('belt'),folded=mode==='small';
    const count=1+Object.entries(buttons).filter(([k,b])=>!b.hidden&&(!folded||k===selected)).length;
    const rows=folded?1:Number(FarmKit.option('beltRows'));
    const cols=Math.ceil(count/rows);
    belt.dataset.mode=mode;
    belt.dataset.rows=String(rows);
    belt.style.setProperty('--cols',cols);
    belt.classList.toggle('folded',folded);
    // Occupy the rest of the last row when some tools are in storage.
    toggle.style.gridColumn='span '+(cols-(count-1)%cols);
    toggle.setAttribute('aria-expanded',String(!folded));
    toggle.title=folded?'Show all tools':'Tuck away tools';
    toggle.setAttribute('aria-label',toggle.title);
    belt.parentNode.classList.toggle('belt-folded',folded);
  }
  function hud(scene,near){
    if(!belt)return;
    const outdoors=scene==='outside'&&!FarmLife.visiting;
    const active=!FarmLife.visiting;
    meter.hidden=!outdoors&&(!active||!FarmHands.physical(selected));
    belt.classList.toggle('away',!outdoors);
    if(visible!==active||!last){
      visible=active;belt.hidden=!visible;
      belt.parentNode.classList.toggle('yard-open',visible);
      if(visible){last='';update();}
    }
  }
  function refresh(repaint=false){
    redrawAt=Infinity;
    if(FarmGame.refreshYard)FarmGame.refreshYard(repaint===true);
    update();
  }
  const away=['Step away',()=>closeModal(),'leave'];
  function rest(){
    const q=read();q.energy=full;q.rested=Date.now();
    if(!FarmLife.merge({yard:q}))return;
    closeModal();update();say('A minute in the shade. Energy restored.');
  }
  function pour(mei){
    const q=read();
    supply(q,'coffee',1);
    if(mei)supply(q,'pastry',1);
    return FarmLife.merge({yard:q});
  }
  function eat(key){
    const q=read();if(!(q.stuff[key]>0))return pack();
    q.stuff[key]--;q.energy=Math.min(full,q.energy+(key==='coffee'?3:key==='smoked'?6:key==='soup'?9:5));
    if(FarmLife.merge({yard:q})){update();pack();}
  }
  function snack(food){
    if(FarmLife.visiting||![...Object.values(FarmLondon.snacks),...Object.values(window.FarmTeeter?.snacks||{}),...(window.FarmKeepsakes?.meals||[])].includes(food))return;
    const before=state.farm,bag=before?.pantry;
    if(!bag)return;
    // Finish an open packet before starting another. Splitting in place
    // lets even a packed 100-slot bag hold the remaining pie.
    const single=food.single||food.item;
    let i=bag.lastIndexOf(single);
    if(i<0)i=bag.lastIndexOf(food.item);
    if(i<0)return;
    const q=read(),gain=Math.min(full-q.energy,food.energy);
    if(!FarmOutings.persist(f=>{
      if(f.pantry[i]===single)f.pantry.splice(i,1);
      else f.pantry[i]=single;
    }))return;
    q.energy+=gain;
    if(gain&&!FarmLife.merge({yard:q})){
      state.farm=before;save();return;
    }
    update();
    toast(single+(gain?' · +'+gain+' energy':food.drink?' · Last sip.':' · Just crumbs.'));
    return true;
  }
  function pack(){
    const q=read();
    const stock=Object.fromEntries(Object.entries(names).filter(([k])=>!(k in crops)||q.stuff[k]));
    const cells=Object.entries({...stock,...(q.stuff.coffee?{coffee:'Coffee'}:{}),...(q.stuff.pastry?{pastry:'Pastry'}:{})}).map(([k,label])=>'<div>'+label+' <b>'+Number(q.stuff[k]||0)+'</b></div>').join('');
    const packets=mix.filter(k=>q.seedKinds[k]).map(k=>seedName(k)+' × '+q.seedKinds[k]);
    if(loose(q)>0)packets.push('Mixed seeds × '+loose(q));
    const root=show('Backpack',fine('Strength '+FarmMaterials.strength(q)+'   ·   Energy '+q.energy+' / '+full+'   ·   Water '+q.water+' / '+capacity)+
      '<div class="yard-counts">'+cells+'</div>'+(packets.length?fine(packets.join(' · ')):'')+
      fine(FarmIV.keys(FarmDay.time()).map(k=>'Key · '+k).join('   '))+
      fine(visual({id:'bench:94:130',resource:'bench'}).built?'There’s room for two on the bench.':'A bench for two takes 4 wood and 2 stone. Look for the boards by the house.'),[
      !FarmLife.visiting&&['Make, cook or sell',FarmKeepsakes.workshop,'workbench','$'+(state.farm?.coins??1000)+' in game money'],
      ['Field notes',FarmForage.guide,'field-notes','Fish, trees and rocks'],
      !FarmLife.visiting&&['Things worth keeping',FarmKeepsakes.cabinet,'collection',FarmKeepsakes.collection().size+' collected'],
      FarmPage.group('Take a break',[
        q.stuff.smoked>0&&['Eat smoked fish',()=>eat('smoked'),'smoked','+6 energy'],
        q.stuff.soup>0&&['Eat garden soup',()=>eat('soup'),'soup','+9 energy'],
        q.stuff.coffee>0&&['Drink coffee',()=>eat('coffee'),'drink','+3 energy'],
        q.stuff.pastry>0&&['Eat a pastry',()=>eat('pastry'),'pastry','+5 energy'],
        q.energy<full&&['Take a breather',rest,'rest']]),FarmPage.group('Help and saves',[['Tools and planting',help,'help'],['Save / load game',()=>FarmSave.menu(),'save']])],'yard');
    const counts=root.querySelector('.yard-counts');
    if(!FarmLife.visiting){
      const bin=document.createElement('button');
      bin.type='button';bin.className='life-option';bin.dataset.bin='open';
      bin.textContent='Tool bin'+(q.stowed?.length?' · '+q.stowed.length+' stored':'');
      bin.onclick=()=>storage(pack);
      counts.before(FarmKit.beltRows(),bin);
    }
    counts.before(FarmKit.purchases(pack));
  }
  function storage(back=closeModal){
    if(FarmLife.visiting)return;
    const root=show('Tool bin',fine('Tap a tool to move it. All your bins hold the same tools.')+
      '<div class="yard-storage"></div>',[[back===pack?'Backpack':'Done',back,'done']],'yard');
    const panel=root.querySelector('.yard-storage');
    function render(){
      panel.replaceChildren();
      for(const holding of [true,false]){
        const title=document.createElement('h3'),row=document.createElement('div');
        title.textContent=holding?'On your belt':'In the bin';
        panel.append(title,row);
        for(const [key,[name]] of Object.entries(tools)){
          if(key==='phone'||key==='pack'||carried(key)!==holding)continue;
          const b=document.createElement('button');
          b.type='button';b.className='life-option';b.dataset.moveTool=key;b.title=(holding?'Store ':'Retrieve ')+name;
          b.setAttribute('aria-label',b.title);
          b.append(key==='glasses'?FarmGlasses.icon():FarmYardArt.icon(key),name);
          b.onclick=()=>{
            if(!b.isConnected||FarmLife.visiting)return;
            const q=read(),stowed=new Set(q.stowed);
            if(holding)stowed.add(key);else stowed.delete(key);
            q.stowed=[...stowed];
            if(!FarmLife.merge({yard:q}))return;
            if(!carried(selected))selected='phone';
            if(!carried('glasses'))glasses=false;
            last='';update();render();
          };
          row.append(b);
        }
        if(!row.childElementCount)row.textContent=holding?'Phone and backpack only.':'Empty';
      }
    }
    render();
  }
  function help(){
    scene('Tools and planting','Tap a tool, then tap where you want to use it. Or switch tools with L and R, face your target and press Y or C. Tap the phone anytime to open it.',[
      ['Plant something',()=>scene('A handful of seeds','Collect YHWH’s seeds. Look for grass tufts along city streets. Hoe a square, then water the soil before or after planting. A pickaxe levels an empty tilled square. Tap a bed with Seeds to compare crops. Y repeats your choice. Water indoor pots and dry basins once. Elsewhere the rain takes care of it. Harvest with the scythe.',[['Back',()=>FarmNavigation.pop()||help()],away]),'plant'],
      ['Gather or fish',()=>scene('What you can keep','Chop wood with the axe or break stone with the pickaxe. Tough pieces take more hits. You get stronger at 24 and 80 hits. Walk near logs and stones to gather them. Use the rod to find water. Hold to cast, release, then tap when the float dives. Hold to lift the net and release to sink. You can always stop for a rest.',[['Back',()=>FarmNavigation.pop()||help()],away]),'gather'],
      ['Back to the bag',()=>FarmNavigation.pop()||pack(),'pack']],'yard');
  }
  function commit(q,cost,msg,start,action,repaint=false){
    if(q.energy<cost)return scene('In the shade','Your arms could use a moment.',[['Rest',rest,'rest'],away],'yard');
    q.energy-=cost;q.rested=Date.now();
    if(start){
      if(!FarmSharedYard.commit(start,action,q,cost))return;
    }else if(!FarmLife.merge({yard:q}))return;
    if(modal.open)closeModal();
    refresh(repaint);say(msg);
    if(navigator.vibrate)navigator.vibrate(18);
    return true;
  }
  function supply(q,k,n){q.stuff[k]=(q.stuff[k]||0)+n;}
  // A falling packet is a preview, not a save. Carry its starting variety
  // through to collection, even if the player picks up a later packet first.
  function seedPacket(count,offset=read().seedOffset||0){
    const kinds=Array.from({length:Math.min(count,mix.length)},(_,i)=>mix[(offset+i)%mix.length]);
    return {kinds,offset,next:(offset+count)%mix.length,label:kinds.map(k=>crops[k]).join(' · ')};
  }
  function addSeeds(count,offset){
    if(FarmLife.visiting||!Number.isSafeInteger(count)||count<=0)return false;
    const q=read();
    if(!Number.isSafeInteger(q.stuff.seeds+count))return false;
    const start=q.seedOffset||0;
    const {kinds}=seedPacket(count,offset??start);
    kinds.forEach((key,i)=>{
      const n=Math.floor(count/mix.length)+(i<count%mix.length?1:0);
      q.seedKinds[key]=(q.seedKinds[key]||0)+n;
    });
    q.seedOffset=(start+count)%mix.length;
    supply(q,'seeds',count);
    if(!FarmLife.merge({yard:q}))return false;
    update();return true;
  }
  function needs(t){
    if(t?.resource==='prop')return t.tool;
    if(t?.resource==='bank')return selected==='line'?'line':'can';
    if(t?.resource==='grass'&&['pick','sword'].includes(selected))return selected;
    if(t?.resource==='turf')return ['hoe','can','sword','sickle'].includes(selected)?selected:'pick';
    if(t?.resource==='earth'&&selected==='can')return 'can';
    if(t?.resource==='bench'&&selected==='axe'&&visual(t).built)return 'axe';
    if(t?.resource==='soil'){
      const v=visual(t);
      if(v.stage==='bare'&&selected==='can')return 'can';
      if(v.stage==='bare'&&selected==='pick'&&t.id.startsWith('plot:')&&!t.pot&&t.soilY===t.y-1)return 'pick';
      return v.stage==='bare'?'seeds':v.stage==='ripe'?'sickle':v.watered?undefined:'can';
    }
    return {earth:'hoe',tree:'axe',grass:'sickle',rock:'pick',well:'can',pond:selected==='line'?'line':'can'}[t?.resource];
  }
  function action(t){
    if(t.resource==='bin')return 'Open';
    if(['turf','grass','soil'].includes(t.resource)&&selected==='pick')return 'Clear';
    if(t.resource==='bench')return visual(t).built?selected==='axe'?'Chop':'Sit':'Build';
    const tool=needs(t);
    if(!tool||tool!==selected)return 'Check';
    return {hoe:'Till',axe:'Chop',pick:'Break',seeds:'Plant',line:'Fish',
      sword:'Slash',sickle:t.resource==='soil'?'Harvest':'Cut',can:['soil','earth','turf'].includes(t.resource)?'Water':'Refill'}[tool];
  }
  // Most gardens get enough water between visits. Old, unwatered outdoor
  // saves get a start time once. Paired beds queue a free, replay-safe shower.
  function rain(time){
    if(FarmLife.visiting)return;
    const board=window.FarmSharedYard?.garden(),plots=get('yard',{}).plots||{};
    let local,changed=false;
    for(const [id,v] of Object.entries(plots)){
      if(!v?.crop||v.wet||(!personal(id)&&(board||!id.startsWith('soil:')))||FarmSoils.climate(id).dry)continue;
      local??=read();
      local.plots[id]={...v,wet:Date.now(),day:clock()};
    }
    if(local)changed=FarmLife.merge({yard:local});
    if(board)for(const [id,v] of Object.entries(board)){
      if(!id.startsWith('soil:')||!v?.crop||v.wet)continue;
      const start=FarmSharedYard.begin(id);
      if(start&&FarmSharedYard.commit(start,'water',read(),0))changed=true;
    }
    if(changed)refresh();
  }
  function plant(t,crop,start){
    const bag=read();
    if(!carried('seeds')||!bag.stuff.seeds||availableSeeds(bag,crop)<=0||visual(t).stage!=='bare')return false;
    if(bag.seedKinds[crop]){
      bag.seedKinds[crop]--;
      if(start)start.seedKind=crop;
    }
    bag.stuff.seeds--;bag.sowing=crop;selected='seeds';
    const {dry,seconds}=FarmSoils.season(t.id,crop);
    const needsWater=dry&&!visual(t).watered;
    if(bag.damp?.[t.id]){bag.damp={...bag.damp};delete bag.damp[t.id];}
    if(!start)bag.plots[t.id]=needsWater?{crop}:{crop,wet:Date.now(),day:clock()};
    const ok=commit(bag,1,crops[crop]+(needsWater?' · Water once.':' · Ready in '+seconds+'s'),start,crop);
    if(start&&ok)rain();
    return ok;
  }
  function strike(t,q,start){
    const prop=t.resource==='prop',bench=t.resource==='bench';
    const profile=prop?t:FarmMaterials.garden(t);
    if(!profile||profile.tool!==selected||bench&&!visual(t).built)return;
    const {work,drop,amount}=profile;
    // Positive numbers store work done. A -1 hides a permanent prop. Each
    // new shared tree or bench has a distinct predecessor after a rebuild.
    const key=t.id,damage=q.damage={...q.damage},prior=start?.prior||'';
    const old=start?q.sharedBlows?.[key]:null;
    const done=start?(old?.tag===prior?old.work:0):damage[key]||0;
    if(done<0)return;
    const level=FarmMaterials.strength(q),left=work-done-level;
    q.blows=(q.blows||0)+1;
    const power=FarmMaterials.strength(q),up=level<power?' · Strength '+power:'';
    if(start)q.sharedBlows={...q.sharedBlows};
    if(left>0){
      if(start)q.sharedBlows[key]={tag:prior,work:work-left};
      else damage[key]=work-left;
      const n=Math.ceil(left/power);
      return commit(q,1,profile.label+' · '+n+' more '+(n===1?'hit':'hits')+up);
    }
    if(start){
      delete q.sharedBlows[key];
      return commit(q,1,'Gathering '+drop+'…'+up,start,bench?'salvage':'cut');
    }
    if(prop)damage[key]=-1;
    else{
      delete damage[key];
      if(bench)q.built=false;
      else q.plots[key]={cut:Date.now(),day:clock()};
    }
    if(profile.natural){
      FarmForage.scatter(q,t,profile);
      return commit(q,1,profile.label+' · '+(drop==='wood'?(profile.hardwood?'Hardwood':'Wood'):'Stone')+up,null,null,prop);
    }
    supply(q,drop,amount);
    return commit(q,1,profile.label+' · +'+amount+' '+names[drop]+up,null,null,prop);
  }
  function use(t,quick=false){
    if(!visible||FarmLife.visiting||!t||visual(t).removed)return;
    const tool=needs(t);
    if(tool&&tool!==selected)return say('Choose '+tools[tool][0]+', then tap again.');
    const q=read(),v=visual(t),id=t.id,start=!personal(id)&&window.FarmSharedYard?.begin(id);
    if(selected==='can'&&['soil','earth','turf'].includes(t.resource)&&!v.crop){
      if(v.watered)return say('The soil is already wet.');
      if(!q.water)return say('Empty can · Face water and press Y.');
      // The shared server only stores planted beds. Tie a pre-soak to the
      // predecessor so a different harvest cannot reuse yesterday’s water.
      q.damp={...q.damp,[id]:{day:clock(),tag:start?.prior||''}};
      q.water--;
      return commit(q,1,'Watered · '+q.water+' / '+capacity);
    }
    switch(t.resource){
      case 'bin':return storage();
      case 'prop':case 'rock':case 'tree':return strike(t,q,start);
      case 'turf':
        if(!personal(id)||q.plots[id])return;
        if(selected==='hoe'){
          q.plots[id]={tilled:true};
          return commit(q,1,FarmSoils.climate(id).soil+' · Ready to plant');
        }
        q.plots[id]={cleared:true};
        if(selected==='sickle'||selected==='sword'){
          supply(q,'grass',1);
          return commit(q,0,'+1 Grass');
        }
        return commit(q,1,FarmSoils.climate(id).soil+' · Hoe the dirt.');
      case 'earth':
        if(!personal(id)||q.plots[id]&&!q.plots[id].cleared)return;
        q.plots[id]={tilled:true};
        return commit(q,1,'Soil ready · Equip seeds and press Y.');
      case 'grass':
        if(selected==='pick'){
          const square='plot:outside:'+id.slice(6);
          if(q.plots[square])return;
          q.plots[square]={cleared:true};
          return commit(q,1,FarmSoils.climate(square).soil+' · Hoe the dirt.');
        }
        if(start)return commit(q,0,'Gathering grass…',start,'cut');
        q.plots[id]={cut:Date.now(),day:clock()};supply(q,'grass',1);
        return commit(q,0,'+1 Grass   ·   '+q.stuff.grass+' in the bag');
      case 'well':return refill();
      case 'pond':case 'bank':
        if(selected==='line')return cast(t);
        return refill();
      case 'soil':
        if(selected==='pick'&&v.stage==='bare'){
          q.plots[id]={cleared:true};
          return commit(q,1,'Soil leveled');
        }
        if(v.stage==='bare'&&!q.stuff.seeds)return scene('Out of seeds','Call the black cloud. Walk over a falling seed or tap it to collect it.',[
          ['Call YHWH',()=>{closeModal();FarmGame.summonYahweh();},'summon'],
          away],'yard');
        if(v.stage==='bare'){
          if(quick){
            const crop=q.sowing&&availableSeeds(q,q.sowing)>0?q.sowing:mix.find(k=>availableSeeds(q,k)>0);
            return crop?plant(t,crop,start):false;
          }
          const here=FarmSoils.climate(id);
          const options=Object.keys(crops).filter(k=>availableSeeds(q,k)>0)
            .map(k=>[k,FarmSoils.season(id,k)]).sort((a,b)=>b[1].fit-a[1].fit);
          const root=show(here.soil,fine(here.dry?'Water once after planting.':'Rain takes care of the watering.')+
            '<div class="yard-varieties"></div>',[away],'yard');
          FarmPage.actions(options.map(([k,season])=>[crops[k]+' × '+availableSeeds(q,k),
            ()=>plant(t,k,start),k,season.description]),root.querySelector('.yard-varieties'));
          return root;
        }
        if(v.stage==='ripe'){
          if(start)return commit(q,0,'Gathering '+v.crop+'…',start,'harvest:'+v.crop);
          supply(q,v.crop,1);
          if(personal(id))q.plots[id]={tilled:true};else delete q.plots[id];
          return commit(q,0,'+1 '+crops[v.crop]+'   ·   Ready to plant again');
        }
        if(v.watered){
          const bed=start?FarmSharedYard.garden()[id]:q.plots[id];
          const left=Math.max(1,Math.ceil(FarmSoils.season(id,v.crop).seconds-(Date.now()-bed.wet)/1000));
          return say(crops[v.crop]+' · '+left+'s to harvest');
        }
        if(!q.water)return say('The can is empty. Refill it at the well or pond.');
        q.water--;
        if(!start)q.plots[id]={crop:v.crop,wet:Date.now(),day:clock()};
        return commit(q,1,'Watered   ·   '+q.water+' left in the can',start,'water');
      case 'bench':
        if(v.built)return selected==='axe'?strike(t,q,start):FarmBench.sit();
        return scene('A place for two','Two boards, still the length of the tree. Someone’s marked where the legs should go.',[
          q.stuff.wood>=4&&q.stuff.stone>=2&&['Build a bench',()=>{
            const bag=read();
            if(!(bag.stuff.wood>=4&&bag.stuff.stone>=2))return pack();
            supply(bag,'wood',-4);supply(bag,'stone',-2);
            if(!start)bag.built=true;
            if(commit(bag,2,'Room for two.',start,'build'))FarmBench.sit();
          },'build','4 wood · 2 stone'],
          ['Look in the bag',pack,'pack',(q.stuff.wood||0)+' / 4 wood · '+(q.stuff.stone||0)+' / 2 stone'],away],'yard');
    }
  }
  function refill(){
    selected='can';const q=read();q.water=capacity;
    return commit(q,0,'Watering can full   ·   '+capacity+' / '+capacity);
  }
  function cast(t){
    if(!read().energy)return scene('Gone fishing','Your hands are tired.',[['Take a breather',rest,'rest'],away],'yard');
    const townId=t.townId||'austin',habitat=t.habitat||'fresh';
    const town=townId==='bodega'?'Bodega Bay':FarmTowns.all.find(c=>c.id===townId)?.name||t.label;
    const label=(t.label==='Park pond'||t.label==='The pond'||t.label==='Seawater'||t.label==='Tidal water'?town:t.label)+
      ' · '+({fresh:'Fresh water',tidal:'Tidal water',salt:'Salt water'})[habitat];
    return FarmAngling.cast({townId,habitat,label},name=>{
      const q=read();
      supply(q,'fish',1);
      FarmForage.record(q,town+' · '+habitat,name,1,townId,'fish');
      return commit(q,1,'+1 '+name);
    });
  }
  return {crops,read,mount,pour,use,rain,hud,preference,refresh,visual,pack,snack,cycle,needs,action,choose,addSeeds,
    seedPacket,seedLabel:count=>seedPacket(count).label,
    get selected(){return selected;},get glasses(){return glasses&&!FarmLife.visiting;}};
})();
