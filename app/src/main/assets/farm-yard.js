// Nothing in the yard buys access to a story. Returning tomorrow works;
// sticking around to see the first green leaf works too.
'use strict';
window.FarmYard=(()=>{
  const {get,show,scene,text,fine,canvas,animate}=FarmPage;
  const tools={
    phone:['Phone','Y · Open your phone'],
    axe:['Axe','Chop a tree for wood'],pick:['Pickaxe','Break a rock for stone'],
    hoe:['Hoe','Y · Till open ground in the garden'],
    can:['Watering can','Water a bed or refill at the well or pond'],
    sickle:['Sickle','Cut grass or bring in a ripe crop'],line:['Fishing line','Cast at the pond'],
    seeds:['Seeds','Y · Sow now. Tap the soil to choose a crop.'],card:['Contact card','Y · Add someone nearby to Contacts'],
    glasses:['They Live glasses','G · Show automated characters · Tap again to take off'],pack:['Backpack','Supplies and rest']
  };
  const shortcuts={axe:'1',pick:'2',can:'3',sickle:'4',line:'5',seeds:'6',pack:'7',card:'8',phone:'9',hoe:'0',glasses:'G'};
  const crops={turnip:'Turnip',sunflower:'Sunflower',bean:'Bean',carrot:'Carrot',wild:'Wildflowers',pumpkin:'Pumpkin',tomato:'Tomato'};
  // Keep the crop rotation independent of weather and dialogue rolls.
  const mix=['carrot','wild','sunflower','bean','pumpkin','turnip','tomato'];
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
  const personal=id=>id?.startsWith('plot:');
  const carried=k=>k==='phone'||k==='pack'||!get('yard',{}).stowed?.includes(k);
  function visual(t){
    const q=get('yard',{}),shared=!personal(t.id)&&window.FarmSharedYard?.garden();
    const v=shared?shared[t.id]:q.plots?.[t.id];
    if(t.resource==='bench')return {built:shared?!!v?.built:!!q.built};
    if(!v||t.resource==='soil'&&!v.crop)return t.resource==='soil'?{stage:'bare'}:{};
    if(t.resource==='soil'){
      const ms=v.wet?Date.now()-v.wet:0;
      const ripe=!!v.wet&&(!shared&&clock()>v.day||ms>=minute);
      if(v.wet&&!ripe)redrawAt=Math.min(redrawAt,v.wet+(ms<15000?15000:minute));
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
      if(visible&&modal.open&&modal.dataset.kind==='life-yard'&&!e.repeat&&
          !e.altKey&&!e.ctrlKey&&!e.metaKey&&['y','c'].includes(e.key.toLowerCase())){
        const pull=modal.querySelector('[data-choice=pull]');
        if(pull){e.preventDefault();pull.click();}
        return;
      }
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
    meter.hidden=!outdoors;
    belt.classList.toggle('away',!outdoors);
    if(visible!==active||!last){
      visible=active;belt.hidden=!visible;
      belt.parentNode.classList.toggle('yard-open',visible);
      if(visible){last='';update();}
    }
  }
  function refresh(){
    redrawAt=Infinity;
    if(FarmGame.refreshYard)FarmGame.refreshYard();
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
    const cells=Object.entries({...names,...(q.stuff.coffee?{coffee:'Coffee'}:{}),...(q.stuff.pastry?{pastry:'Pastry'}:{})}).map(([k,label])=>'<div>'+label+' <b>'+Number(q.stuff[k]||0)+'</b></div>').join('');
    const packets=mix.filter(k=>q.seedKinds[k]).map(k=>seedName(k)+' × '+q.seedKinds[k]);
    if(loose(q)>0)packets.push('Mixed seeds × '+loose(q));
    const root=show('Backpack',fine('Energy '+q.energy+' / '+full+'   ·   Water '+q.water+' / '+capacity)+
      '<div class="yard-counts">'+cells+'</div>'+(packets.length?fine(packets.join(' · ')):'')+
      fine(FarmIV.keys(FarmDay.time()).map(k=>'Key · '+k).join('   '))+
      fine(visual({id:'bench:94:130',resource:'bench'}).built?'There’s room for two on the bench.':'A bench for two takes 4 wood and 2 stone. Look for the boards by the house.'),[
      !FarmLife.visiting&&['Make, cook or sell',FarmKeepsakes.workshop,'workbench','$'+(state.farm?.coins??1000)+' in game money'],
      !FarmLife.visiting&&['Things worth keeping',FarmKeepsakes.cabinet,'collection',FarmKeepsakes.collection().size+' collected'],
      FarmPage.group('Take a break',[
        q.stuff.smoked>0&&['Eat smoked fish',()=>eat('smoked'),'smoked','+6 energy'],
        q.stuff.soup>0&&['Eat garden soup',()=>eat('soup'),'soup','+9 energy'],
        q.stuff.coffee>0&&['Drink coffee',()=>eat('coffee'),'drink','+3 energy'],
        q.stuff.pastry>0&&['Eat a pastry',()=>eat('pastry'),'pastry','+5 energy'],
        q.energy<full&&['Take a breather',rest,'rest']]),FarmPage.group('Help and saves',[['How to tend the yard',help,'help'],['Save / load game',()=>FarmSave.menu(),'save']])],'yard');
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
    scene('Outside the house','Tap a tool, then tap where you want to use it. Or switch tools with L and R, face your target and press Y or C. Tap the phone anytime to open it.',[
      ['Plant something',()=>scene('A handful of seeds','Walk over a packet dropped by YHWH. The shape tells you what’s inside. Hoe the lawn or use a ready bed. Y plants one seed. Tap the soil to pick a crop for this and future plantings. Water once or wait for rain. Sprouts take 15 seconds. Harvest with the sickle after a minute. Refill at the well, pond or rain barrel.',[['Back',()=>FarmNavigation.pop()||help()],away]),'plant'],
      ['Gather or fish',()=>scene('What you can keep','Use the axe on a tree, the pickaxe on stone, or the sickle on long grass. Cast at the pond and pull when the float dips. You can always stop for a rest.',[['Back',()=>FarmNavigation.pop()||help()],away]),'gather'],
      ['Back to the bag',()=>FarmNavigation.pop()||pack(),'pack']],'yard');
  }
  function commit(q,cost,msg,start,action){
    if(q.energy<cost)return scene('In the shade','Your arms could use a moment.',[['Rest',rest,'rest'],away],'yard');
    q.energy-=cost;q.rested=Date.now();
    if(start){
      if(!FarmSharedYard.commit(start,action,q,cost))return;
    }else if(!FarmLife.merge({yard:q}))return;
    if(modal.open)closeModal();
    refresh();say(msg);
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
    if(t?.resource==='soil'){
      const v=visual(t);
      return v.stage==='bare'?'seeds':v.stage==='ripe'?'sickle':'can';
    }
    return {earth:'hoe',tree:'axe',grass:'sickle',rock:'pick',well:'can',pond:selected==='line'?'line':'can'}[t?.resource];
  }
  function action(t){
    if(t.resource==='bin')return 'Open';
    if(t.resource==='bench')return visual(t).built?'Sit':'Build';
    const tool=needs(t);
    if(!tool||tool!==selected)return 'Check';
    return {hoe:'Till',axe:'Chop',pick:'Break',seeds:'Plant',line:'Fish',
      sickle:t.resource==='grass'?'Cut':'Harvest',can:t.resource==='soil'?'Water':'Refill'}[tool];
  }
  function raining(id,time){
    const place=personal(id)?id.split(':')[1]:'outside';
    return FarmClimate.local(FarmClimate.cityId(place),time).kind==='rain';
  }
  // Water once, including when a shower starts after sowing. Never use
  // the player's can, or reset a plant's growth clock on later showers.
  function rain(time){
    if(FarmLife.visiting)return;
    const board=window.FarmSharedYard?.garden(),plots=get('yard',{}).plots||{};
    let local,changed=false;
    const dry=v=>v?.crop&&!v.wet;
    for(const [id,v] of Object.entries(plots)){
      if(!dry(v)||(!personal(id)&&(board||!id.startsWith('soil:')))||!raining(id,time))continue;
      local??=read();
      local.plots[id]={...v,wet:Date.now(),day:clock()};
    }
    if(local)changed=FarmLife.merge({yard:local});
    if(board)for(const [id,v] of Object.entries(board)){
      if(!id.startsWith('soil:')||!dry(v)||!raining(id,time))continue;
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
    const wet=raining(t.id,FarmDay.time());
    if(!start)bag.plots[t.id]=wet?{crop,wet:Date.now(),day:clock()}:{crop};
    const ok=commit(bag,1,crops[crop]+(wet?' planted · Rain watered it.':' planted. A little water next.'),start,crop);
    if(start&&ok&&wet)rain(FarmDay.time());
    return ok;
  }
  function use(t,quick=false){
    if(!visible||FarmLife.visiting||!t||visual(t).removed)return;
    const tool=needs(t);
    if(tool&&tool!==selected)return say('Choose '+tools[tool][0]+', then tap again.');
    const q=read(),v=visual(t),id=t.id,start=!personal(id)&&window.FarmSharedYard?.begin(id);
    switch(t.resource){
      case 'bin':return storage();
      case 'earth':
        if(!personal(id)||q.plots[id])return;
        q.plots[id]={tilled:true};
        return commit(q,1,'Soil ready · Equip seeds and press Y.');
      case 'tree':case 'rock':case 'grass':{
        const [drop,amount,cost]={
          tree:['wood',3,2],rock:['stone',2,2],grass:['grass',1,1]
        }[t.resource];
        if(start)return commit(q,cost,'Gathering '+drop+'…',start,'cut');
        q.plots[id]={cut:Date.now(),day:clock()};supply(q,drop,amount);
        return commit(q,cost,'+'+amount+' '+names[drop]+'   ·   '+q.stuff[drop]+' in the bag');
      }
      case 'well':return refill();
      case 'pond':
        if(selected==='line')return cast();
        return refill();
      case 'soil':
        if(v.stage==='bare'&&!q.stuff.seeds)return scene('Out of seeds','Call the black cloud. Walk over a falling seed or tap it to collect it.',[
          ['Call YHWH',()=>{closeModal();FarmGame.summonYahweh();},'summon'],
          away],'yard');
        if(v.stage==='bare'){
          if(quick){
            const crop=q.sowing&&availableSeeds(q,q.sowing)>0?q.sowing:mix.find(k=>availableSeeds(q,k)>0);
            return crop?plant(t,crop,start):false;
          }
          return scene('A little patch of earth',q.stuff.seeds+(q.stuff.seeds===1?' seed':' seeds')+' · What would grow here?',
            Object.entries(crops).filter(([key])=>availableSeeds(q,key)>0).map(([crop,label])=>[
              (crop==='wild'?'Wild seeds':label)+' × '+availableSeeds(q,crop),()=>plant(t,crop,start),crop]),'yard');
        }
        if(v.stage==='ripe'){
          if(start)return commit(q,1,'Gathering '+v.crop+'…',start,'harvest:'+v.crop);
          supply(q,v.crop,1);
          if(personal(id))q.plots[id]={tilled:true};else delete q.plots[id];
          return commit(q,1,'+1 '+crops[v.crop]+'   ·   Ready to plant again');
        }
        if(v.watered)return say(v.stage==='seed'?'The ground is damp. Give it a moment.':'A little '+v.crop+' is coming up.');
        if(!q.water)return say('The can is empty. Refill it at the well or pond.');
        q.water--;
        if(!start)q.plots[id]={crop:v.crop,wet:Date.now(),day:clock()};
        return commit(q,1,'Watered   ·   '+q.water+' left in the can',start,'water');
      case 'bench':
        if(v.built)return FarmBench.sit();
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
    commit(q,0,'Watering can full   ·   '+capacity+' / '+capacity);
  }
  function cast(){
    if(!read().energy)return scene('Beside the pond','Your hands are tired.',[['Take a breather',rest,'rest'],away],'yard');
    let phase=0;
    const root=show('At the pond',canvas(160,55,'A striped float resting on the water')+
      '<p role="status">Wait for the float to dip…</p>',[['Pull the line',pull,'pull'],away],'yard');
    const line=root.querySelector('p');
    const active=()=>root.isConnected&&modal.open;
    animate(root,(b,n,d)=>FarmYardArt.draw(b,n,d,'fish',phase),115);
    const wait=1350+Math.floor(Math.random()*900);
    setTimeout(()=>{if(active()){phase=1;line.textContent='A ripple. Hold still…';}},wait);
    setTimeout(()=>{if(active()){
      phase=2;line.textContent='It’s under! Pull now!';
      root.querySelector('[data-choice=pull]').classList.add('chosen');
    }},wait+950);
    setTimeout(()=>{if(active()&&phase===2)miss('The float pops back up.');},wait+4400);
    function miss(line){scene('A silver flash',line,[['Cast again',cast,'again'],away],'yard');}
    function pull(){
      if(!active())return;
      if(phase!==2)return miss('Too soon. A little ring of water widens around the hook.');
      const q=read();supply(q,'fish',1);
      if(commit(q,1,'+1 Fish')){
        const done=show('A sunfish',canvas(160,55,'A bright little sunfish on the line')+text('A whole sunset in the palm of your hand.'),[
          ['Cast again',cast,'again'],['Head back',()=>closeModal(),'done']],'yard');
        animate(done,(b,n,d)=>FarmYardArt.draw(b,n,d,'fish',3),120);
      }
    }
  }
  return {read,mount,pour,use,rain,hud,preference,refresh,visual,pack,snack,cycle,needs,action,choose,addSeeds,
    seedPacket,seedLabel:count=>seedPacket(count).label,
    get selected(){return selected;},get glasses(){return glasses&&!FarmLife.visiting;}};
})();
