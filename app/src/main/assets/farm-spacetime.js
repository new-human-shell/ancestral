/* Space Time. Keep destinations tied to the live map so story doors and
   personal rooms follow the same rules as the pocket atlas. */
'use strict';
window.FarmSpaceTime=(()=>{
  function allowed(){
    if(FarmLife.visiting)return false;
    if(window.FarmNameless?.active)return true;
    if(FarmYears.future())return false;
    // The four household characters carry Space Time on their own phones,
    // even offline. Live following still checks the joined player's seat.
    return (FarmLife.household&&FarmFamilyKeys.authorized())||FarmAccess.allowed();
  }
  const fold=v=>String(v).normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f'’]/g,'').replace(/[^a-z0-9\u0c00-\u0c7f\u1100-\u11ff\u3400-\u9fff]+/g,' ').trim();
  const pad=n=>String(n).padStart(2,'0');
  const dateOf=t=>t.year+'-'+pad(t.month+1)+'-'+pad(t.day);
  const hm=n=>pad(Math.floor(n/60))+':'+pad(n%60);
  // The one-tap @ and named bookmarks use the same save and travel checks.
  // The source is the player on the ground, never a destination in the picker.
  function setAt(name=''){
    if(!allowed()||!FarmGame.isOpen())return false;
    const t=FarmDay.time();
    const point={...FarmDay.position(),townId:FarmTowns.key,age:FarmYears.age(),
      previewDate:dateOf(t),preview:t.minutes,ticking:!t.preview||t.ticking};
    const drive=FarmReturnTrip.routeBookmark(point.map,t);
    if(drive)point.drive=drive;
    if(point.map==='london-city'){
      const district=FarmLondon.here();
      point.label=FarmLondon.nodes.find(s=>s.id===district)?.name||point.label;
    }
    const saved=FarmLife.merge({visitsByAge:{...FarmLife.get('visitsByAge',{}),[name?'@:'+name:'@']:point}});
    if(saved)FarmGame.releaseTravelStage();
    return saved;
  }
  function at(name=''){
    if(!allowed()||!FarmGame.isOpen())return;
    const p=FarmLife.get('visitsByAge')?.[name?'@:'+name:'@'];
    if(!name&&p===undefined&&FarmLife.household){
      const stage=FarmReturnTrip.live();
      if(stage)return {...stage,home:true,age:3,travel:true};
      const away=FarmTowns.scheduledHoliday()||FarmWilmingtonVisit.liveStay();
      return {home:true,age:3,townId:away?'wilmington':'austin',map:away?'parents-yard':'outside',
        label:away?'Wilmington':'Pflugerville'};
    }
    if(!p||!['inside','outside'].includes(p.scene)||typeof p.map!=='string'||typeof p.label!=='string'||
      !['up','down','right','left'].includes(p.face)||![p.x,p.y].every(n=>Number.isFinite(n)&&Math.abs(n)<1000000)||
      !FarmTowns.all.some(c=>c.id===p.townId)||![3,5,8,15].includes(p.age)||
      !Number.isInteger(p.preview)||p.preview<0||p.preview>=1440||
      typeof p.previewDate!=='string'||!/^\d{4}-\d\d-\d\d$/.test(p.previewDate)||!FarmVoid.plan(p.previewDate))return;
    return p;
  }
  function resetAt(){
    if(!allowed()||!FarmLife.household||!FarmGame.isOpen())return false;
    // Legacy automatic departures look just like saved trips. Only an
    // explicit reset clears one, and the absence of @ always means home now.
    const marks={...FarmLife.get('visitsByAge',{})};
    if(Object.hasOwn(marks,'@')){
      delete marks['@'];
      if(!FarmLife.merge({visitsByAge:marks}))return false;
    }
    return goAt();
  }
  function goAt(name=''){
    const point=at(name);
    if(!point)return false;
    FarmFollow.end();
    const before=FarmDay.position(),age=FarmYears.age();
    if(age!==point.age){FarmDay.rememberVisit();FarmLife.set('age',point.age);}
    if(point.home){
      // The default follows the present household. A preview or a distant
      // departure must never pin an old address or an old clock here.
      if(modal.open)closeModal();
      FarmDay.restoreClock({preview:null,previewDate:null});
      if(FarmTowns.guiding)FarmTowns.guide('');
      if(point.travel)return FarmGame.enterTravelStage(point);
      FarmGame.returnHomeNow({frontDoor:point.map});
      FarmGame.note('Home · '+point.label,3);
      return true;
    }
    FarmGame.releaseTravelStage();
    if(point.drive&&FarmReturnTrip.resumeDrive(point,before))return true;
    FarmDay.restoreClock(point);
    FarmGame.recast();
    // Use the same locks and walkable floor as a saved photograph.
    if(!FarmGame.standWhere(point)){
      if(age!==point.age)FarmLife.set('age',age);
      FarmDay.restoreClock(before);
      FarmGame.recast();
      return false;
    }
    if(FarmTowns.guiding)FarmTowns.guide('');
    FarmGame.note('@ · '+point.label+' · '+hm(point.preview),4);
    return true;
  }
  function bookmarks(){
    if(!allowed()||!FarmGame.isOpen())return;
    const names=Object.keys(FarmLife.get('visitsByAge',{})).filter(key=>key.startsWith('@:')&&key.length>2).map(key=>key.slice(2));
    const root=FarmPage.show('Saved places and times',
      '<div class="st-names"><input maxlength="48" placeholder="Name this spot" aria-label="Bookmark name">'+
      '<button class="life-option" type="button">Save here</button></div><small role="status" class="life-note"></small><div class="st-saved"></div>',[],'bookmarks');
    const input=root.querySelector('input'),message=root.querySelector('small'),list=root.querySelector('.st-saved');
    const save=()=>{
      const name=input.value.trim();
      if(!name){message.textContent='Give this spot a name.';return input.focus();}
      if(Object.hasOwn(FarmLife.get('visitsByAge',{}),'@:'+name)){message.textContent='That name is taken. Try a different one.';return;}
      if(!setAt(name)){message.textContent='Couldn’t save this spot.';return;}
      FarmNavigation.replace();bookmarks();
    };
    root.querySelector('button').onclick=save;
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();save();}};
    message.textContent=names.length?'Tap a name to go back.':'Save today’s place and time. Reset @ leaves these bookmarks alone.';
    for(const name of names.reverse()){
      const point=at(name),row=document.createElement('div');
      row.className='st-names';
      const visit=document.createElement('button'),caption=document.createElement('small'),remove=document.createElement('button');
      visit.type=remove.type='button';visit.className=remove.className='life-option';
      caption.textContent=point?point.label+' · '+point.previewDate+' · '+hm(point.preview):'Unavailable';
      visit.append(name,caption);visit.disabled=!point;
      visit.onclick=()=>{if(!goAt(name))message.textContent='That spot is unavailable.';};
      remove.textContent='Remove';remove.setAttribute('aria-label','Remove '+name);
      remove.onclick=()=>FarmPage.show('Remove bookmark?',FarmPage.text(name),[
        ['Remove',()=>{
          const marks={...FarmLife.get('visitsByAge',{})};
          delete marks['@:'+name];
          if(FarmLife.merge({visitsByAge:marks})){row.remove();FarmNavigation.pop();}
        },'remove-bookmark'],
        ['Cancel',()=>FarmNavigation.pop(),'cancel']
      ]);
      row.append(visit,remove);list.append(row);
    }
  }
  const globe=[
    ['North America','United States','austin boone carlsbad chapel charlotte escondido greenville lajolla losangeles newyork pasadena rockyriver saltlake sandiego santabarbara seattle wilmington woodstock','USA US America'],
    ['North America','Canada','edmonton waterloo'],
    ['Europe','United Kingdom','london','UK England Britain'],
    ['Europe','France','paris'],
    ['Asia','China','beijing fujian shanghai changchun yunnan','中国'],
    ['Asia','North Korea','pyongyang','조선 북한 조선민주주의인민공화국 DPRK'],
    ['Asia','South Korea','seoul','한국'],
    ['Asia','India','hyderabad','भारत']
  ];
  const localNames={pyongyang:'Pyongyang North Korea DPRK 북한',seoul:'서울 BTS',beijing:'北京',hyderabad:'హైదరాబాద్',fujian:'福建 厦门 Xiamen',shanghai:'上海',changchun:'长春 吉林 Jilin',yunnan:'云南 昆明 Kunming'};
  function arrive(id){
    // Resolve after any date change, using the same schedule as the cast.
    if(id==='losangeles'){
      const stop=FarmFamilyHistory.residence('mei',FarmDay.time());
      if(FarmMonterey.has(stop))return FarmGame.visitPlace(stop);
    }
    if(id!=='london')return FarmTowns.walk(id);
    const stop=FarmFamilyHistory.residence('ramya',FarmDay.time());
    if(stop==='london-street'||stop==='london-river')return FarmGame.visitPlace(stop);
    FarmLondon.travel('westminster');
  }
  function directory(){
    const entries=new Map();
    function add(parent,id,name,visit,terms='',type='stop'){
      const path=parent?.parent?[...parent.path,parent.name]:[];
      const row={parent,id,name,visit,type,path,children:[],key:fold(name),terms:fold(terms+' '+id),context:fold(path.join(' '))};
      entries.set(id,row);
      if(parent)parent.children.push(row);
      return row;
    }
    const earth=add(null,'earth','Earth');
    for(const [region,name,ids,aliases] of globe){
      const continent=entries.get(region)||add(earth,region,region,null,'','region');
      const country=add(continent,name,name,null,aliases,'region');
      for(const id of ids.split(' ')){
        const c=FarmTowns.all.find(city=>city.id===id);
        if(!c)continue;
        const city=add(country,id,c.name,()=>arrive(id),c.place+' '+c.code+' '+(localNames[id]||''),'city');
        add(city,'air-'+id,c.code+' · '+(id==='pyongyang'?'평양국제비행장':id==='boone'?'Charlotte airport':'Airport'),()=>FarmTowns.arrive(id==='boone'?'charlotte':id),'flights plane','air');
        add(city,'walk-'+id,id==='pyongyang'?'비행장 가는 길':'Airport footpath',()=>{FarmTowns.walk(id);FarmGame.visitPlace('town-walk');},'walk trail');
        add(city,'road-'+id,id==='pyongyang'?'평양 거리':'Crossroads',()=>FarmTowns.walk(id),'junction roads');
      }
    }
    if(FarmReturnTrip.eligible()){
      for(const [city,map,label] of [['wilmington','return-aa6089','Airplane · AA6089 to Charlotte'],
        ['charlotte','return-aa1847','Airplane · AA1847 to Austin']]){
        add(entries.get(city),map,label,()=>FarmReturnTrip.board(map),'aircraft cabin seat map','air');
      }
    }
    add(entries.get('wilmington'),'jarrod-christmas','Jarrod’s house · Christmas 2026',
      ()=>FarmGame.visitPlace('neighbor-jarrod-up'),
      'Jarrod Jason Six Feet Apart quest RPG Christmas upstairs bedroom').preset='2026-12-25 17:59';
    add(entries.get('wilmington'),'pine-foosball','Foosball',()=>FarmFoosball.visit('food-pine-valley'),
      'Pine Valley table soccer table football');
    if(FarmLife.household)add(entries.get('austin'),'home-foosball','Foosball · Yayayay House',()=>FarmFoosball.visit('rabbit'),
      'Yayaya House Pflugerville library table soccer table football');
    const london=entries.get('london');
    const city=add(london,'square-mile','City of London',()=>FarmLondon.travel('city'),'financial district square mile','city');
    for(const s of FarmLondon.nodes){
      const district=FarmLondon.underfoot(s)?city:london;
      add(district,'ldn-'+s.id,s.id==='moorgate'?'WeWork Moorgate':s.name,()=>FarmLondon.travel(s.id),s.station?'Tube station '+s.station:'');
    }
    const w=FarmOverworld.world();
    for(const p of w.byId.values()){
      if(p.personal||p.id==='london-city')continue;
      const cityId=FarmTowns.cityFor(p.id)||(p.id.startsWith('exchange-')?'newyork':'');
      if(!cityId&&p.visit&&!FarmElsewhere.isArea(p.id))continue;
      let parent=entries.get(cityId);
      if(!parent){
        const extras=entries.get('else')||add(earth,'else','Other worlds',null,'stories','region');
        const key='district-'+p.district.id;
        parent=entries.get(key)||add(extras,key,p.district.label,null,p.district.terms,'region');
      }
      const name=p.id==='london-street'?'Westminster · Under the clock':p.id==='san-diego-zoo'?'Zoo':
        p.title.startsWith(parent.name+' · ')?p.title.slice(parent.name.length+3):p.title;
      const trip=p.id==='london-street'||p.id==='london-river'?' Ramya 2023':'';
      add(parent,'place-'+p.id,name,()=>{
        const live=FarmOverworld.world().byId.get(p.id);
        if(!live)return toast('That door is closed at this time.');
        if(live.visit)return live.visit();
        FarmPage.open(live.id);
      },p.label+' '+p.terms+' '+p.title+trip).icon='map:'+p.icon+':'+p.id.length;
    }
    // A typed search from the opening tab reaches every Key location,
    // including the college visits that have no airport of their own.
    for(const place of FarmSpaceAtlas.places()){
      const id='place-'+place.id,old=entries.get(id);
      const extra=[place.name,place.hint,place.terms].filter(Boolean).join(' ');
      if(old){old.terms+=' '+fold(extra);continue;}
      const key=entries.get('key')||add(earth,'key','Key locations',null,'','region');
      add(key,id,place.name,()=>FarmSpaceAtlas.door(place.id),extra).icon=place.icon;
    }
    for(const row of entries.values())row.children.sort((a,b)=>Number(!a.children.length)-Number(!b.children.length)||a.name.localeCompare(b.name));
    return {earth,entries,w};
  }
  // The Narrative uses the same shell, history button and search field.
  function page(view){
    if(!allowed())return false;
    if(!modal.open||!modal.querySelector('#st')?.chapter)open();
    return modal.querySelector('#st').chapter(view);
  }
  function open(start='space'){
    if(!allowed())return false;
    const {earth,entries,w}=directory(),t=FarmDay.time();
    const initialClock=t.returnTrip&&!t.preview&&t.wilmington?t.wilmington:t;
    const search=FarmSpaceSearch.create(entries,w,fold);
    let matches=new Map();
    showModal('Space Time','spacetime',`<div id="st">
      <div class="st-tabs" role="group" aria-label="Space Time"></div>
      <div class="st-tools">
        <div class="st-find"><button type="button" data-st="back">‹ Back</button><input type="search" autocomplete="off" aria-label="Person, place or time" placeholder="Person, place or time" enterkeyhint="go" spellcheck="false"><button type="button" data-st="follow">Follow</button></div>
        <div class="st-at"><button type="button" id="st-jump" data-st="at" aria-label="Go to @" aria-describedby="st-mark" title="Go to @">Go to @</button>
          <button type="button" data-st="set-at" title="Save your current place and time">Save @</button>
          <button type="button" data-st="bookmarks" title="Name and revisit places and times" aria-label="Named bookmarks">★</button>
          <button type="button" data-st="reset-at" title="Reset @ and go home now" hidden>Reset @</button>
          <label id="st-mark" for="st-jump"><span></span><time></time></label></div>
        <div class="st-time"><input type="date" aria-label="Travel date" min="1900-01-01" max="2199-12-31" value="${dateOf(initialClock)}">
        <input type="time" aria-label="Travel time" value="${hm(initialClock.minutes)}">
        <button type="button" data-st="now">Now</button></div>
        <div class="st-clock"><button type="button" data-st="run" aria-pressed="${!t.preview||t.ticking}">Keep clock running</button><small data-trip-zone hidden>Jan 2 · All times here are Eastern</small></div>
        <div class="st-trip"><div><small></small><strong></strong></div><button type="button" data-st="go">Teleport</button></div>
        <div class="st-msg" role="status"></div>
      </div><div class="st-pages">
      <div class="st-views" role="group" aria-label="Browse places">
        <button type="button" data-st="cities">Cities</button>
        <button type="button" data-st="key">Key locations</button>
        <button type="button" data-st="folders">Folders</button>
        <button type="button" data-st="globe">Earth</button>
      </div>
      <div class="st-list"></div>
      <div class="st-orbit" hidden>
        <canvas width="256" height="160" tabindex="0"></canvas>
        <small>Drag to spin · Pinch to zoom · Tap a pin</small>
        <div><select aria-label="Space Time city"></select><button type="button" data-st="explore">Explore ›</button></div>
      </div></div></div>`,()=>{});
    const root=modal.querySelector('#st'),get=s=>root.querySelector(s);
    if(FarmTowns.key==='pyongyang')FarmPyongyangText.travel(root,true);
    const find=get('[type=search]'),date=get('[type=date]'),time=get('[type=time]'),list=get('.st-list');
    const back=get('[data-st=back]'),go=get('[data-st=go]'),msg=get('.st-msg'),run=get('[data-st=run]');
    const atlas=FarmSpaceAtlas,icon=FarmSpaceIcons.create(),views=get('.st-views');
    const tabs=[['space','Space','space'],['time','Time','clock'],['people','People','people'],
      ['skills','Skills','skills'],['narrative','Narrative','book']];
    for(const [id,name,art] of tabs){
      const b=document.createElement('button');b.type='button';b.dataset.stTab=id;
      const span=document.createElement('span');span.textContent=name;b.append(icon(art),span);
      b.onclick=()=>{if(id!==root.dataset.panel||view?.back||find.value||id==='space'&&(!overview||view||!orbit.hidden)){rememberTab();select(id);}};get('.st-tabs').append(b);
    }
    const summon=()=>{
      if(!allowed()||!FarmGame.isOpen())return;
      closeModal();
      FarmGame.summonYahweh();
    };
    const jump=get('[data-st=at]'),reset=get('[data-st=reset-at]');
    get('[data-st=bookmarks]').onclick=bookmarks;
    function showAt(){
      const p=at();
      jump.disabled=!p;
      reset.hidden=!FarmLife.household;
      get('#st-mark span').textContent=p?p.label:'No saved spot';
      get('.st-at time').textContent=p?.travel?'Travel day · Now':p?.home?'Home · Now':p?p.previewDate+' · '+hm(p.preview):'Save here to return';
      jump.title=p?'Go to @ · '+p.label:'Save a spot first';
    }
    reset.onclick=()=>{
      if(!resetAt())msg.textContent='Couldn’t reset @ on this device.';
    };
    get('[data-st=set-at]').onclick=()=>{
      const saved=setAt();
      showAt();
      msg.textContent=saved?'Saved @. Tap ★ to name more spots.':'Couldn’t save @ on this device.';
    };
    jump.onclick=()=>{if(!goAt())msg.textContent='That spot is unavailable. Try setting @ again.';};
    showAt();
    let row=earth,stamp='',history=[],beforeOrbit,pickCity,overview=true,cityScroll=0;
    const orbit=get('.st-orbit'),globeButton=get('[data-st=globe]'),citySelect=get('select');
    const citiesButton=get('[data-st=cities]'),foldersButton=get('[data-st=folders]'),follow=get('[data-st=follow]');
    const stops=FarmTowns.all.filter(t=>entries.has(t.id)).sort((a,b)=>a.name.localeCompare(b.name));
    for(const town of stops)citySelect.add(new Option(town.name,town.id));
    // Keep each city on the same page. The directory owns the names,
    // groupings and actual trips, including London's date-sensitive arrival.
    const sheet=document.createElement('div');
    sheet.className='st-cities';
    for(const region of new Set(globe.map(([name])=>name))){
      const towns=stops.filter(town=>entries.get(town.id).parent.parent.name===region);
      if(!towns.length)continue;
      const heading=document.createElement('h3'),tiles=document.createElement('div');
      heading.textContent=region;tiles.className='st-tiles';
      for(const town of towns){
        const b=document.createElement('button'),icon=document.createElement('canvas');
        b.type='button';b.dataset.city=town.id;b.title=town.place;
        if(town.id===FarmTowns.key)b.setAttribute('aria-current','location');
        icon.setAttribute('aria-hidden','true');
        FarmCityIcons.draw(icon,town.id);
        b.append(icon,town.name);tiles.append(b);
      }
      sheet.append(heading,tiles);
    }
    list.onscroll=()=>{if(sheet.isConnected)cityScroll=list.scrollTop;};
    function browse(cities){
      activate('space');
      orbit.hidden=true;list.hidden=false;
      overview=cities;row=earth;find.value='';history=[];
      display();
    }
    // A tab owns its own folder trail, current search, and scroll position.
    // Suspend that whole view when changing tabs, including from a deep link.
    const sections=[];
    function rememberTab(){
      const state={tab:root.dataset.panel,view,row,history,beforeOrbit,overview,cityScroll,
        orbit:!orbit.hidden,query:find.value,top:list.scrollTop};
      sections.push(state);
      if(sections.length>64)sections.shift();
      history=[];
    }
    function restoreTab(){
      const s=sections.pop();
      if(!s)return false;
      activate(s.tab,s.view);
      ({row,history,beforeOrbit,overview,cityScroll}=s);
      find.value=s.query;
      if(s.orbit){orbit.hidden=false;list.hidden=true;pickCity(row.id);}
      display(s.top);list.scrollTop=s.top;return true;
    }
    citiesButton.onclick=()=>{if(citiesButton.ariaPressed!=='true'){rememberTab();browse(true);}};
    foldersButton.onclick=()=>{if(foldersButton.ariaPressed!=='true'||row!==earth){rememberTab();browse(false);}};
    get('[data-st=key]').onclick=()=>{if(!view||get('[data-st=key]').ariaPressed!=='true'){rememberTab();select('key');}};
    function folders(restore){
      if(orbit.hidden)return;
      orbit.hidden=true;list.hidden=false;
      if(restore)[row,find.value,,overview]=beforeOrbit;
      else {overview=false;history.push(beforeOrbit);}
      display(restore?beforeOrbit[2]:0);
    }
    globeButton.onclick=()=>{
      if(view){rememberTab();browse(true);}
      if(!orbit.hidden){folders(true);return;}
      beforeOrbit=[row,find.value,list.scrollTop,overview];find.value='';
      orbit.hidden=false;list.hidden=true;
      let city=row;
      while(city&&!stops.some(t=>t.id===city.id))city=city.parent;
      row=city||entries.get(FarmTowns.here().id)||entries.get(stops[0].id);
      citySelect.value=row.id;
      if(pickCity)pickCity(row.id);
      else pickCity=FarmGlobe.picker(orbit.querySelector('canvas'),row.id,town=>{
        if(!entries.has(town.id))return;
        row=entries.get(town.id);citySelect.value=row.id;display();
      });
      citySelect.onchange=()=>pickCity(citySelect.value);
      display();
    };
    get('[data-st=explore]').onclick=()=>folders(false);
    const people=FarmFollow.roles;
    function command(q){
      if(/^(unfollow|stop following|stop follow|follow off)( |$)/.test(q))return [''];
      if(!/^follow( |$)/.test(q))return null;
      const key=q.slice(7).split(' ')[0];
      return people.filter(k=>key?k.startsWith(key):k!==FarmLife.role);
    }
    let waiting=false;
    async function execute(role){
      if(waiting||!allowed())return;
      if(!role){
        const stopped=FarmFollow.stop();
        find.value='';display();msg.textContent=stopped?'Stopped following.':'You’re walking on your own.';
        return;
      }
      waiting=true;msg.textContent='Checking for '+FarmFollow.name(role)+'…';
      const value=find.value,panel=root.dataset.panel;
      const reason=await FarmFollow.start(role,()=>root.isConnected&&modal.open&&find.value===value&&panel===root.dataset.panel);
      waiting=false;
      if(reason&&root.isConnected&&modal.open)msg.textContent=reason;
    }
    function action(role){
      const b=document.createElement('button');b.type='button';b.dataset.follow=role;
      b.textContent=role?'Follow '+FarmFollow.name(role)+(role===FarmLife.role?' · You':''):'Stop following';
      b.prepend(icon(role?'portrait:'+role:'people'));b.onclick=()=>execute(role);
      return b;
    }
    find.onkeydown=e=>{
      if(e.key!=='Enter'||e.isComposing||!fold(find.value))return;
      const choices=!view&&command(fold(find.value));
      e.preventDefault();e.stopPropagation();
      if(choices){
        if(choices.length===1)list.querySelector('[data-follow]')?.click();
        else if(choices.length)msg.textContent='Choose a name below.';
        return;
      }
      const rows=[...list.querySelectorAll('[data-destination]')];
      const exact=rows.filter(b=>fold(matches.get(b.dataset.destination)?.name||'')===fold(find.value));
      if(rows.length===1||exact.length===1)(exact[0]||rows[0]).click();
      else if(rows.length){
        msg.textContent='Choose a match below.';
        rows[0].focus();
      }
    };
    function clockDestination(){
      if(date.value==='2027-01-02'&&stamp&&stamp!=='home'&&FarmReturnTrip.eligible()&&!FarmDay.time().wilmingtonStay){
        const stage=FarmReturnTrip.at(Date.parse(date.value+'T'+time.value+'-05:00'));
        if(stage)return stage.label;
      }
      if(stamp==='home'&&FarmReturnTrip.live())return FarmReturnTrip.live().label;
      return 'Stay right here';
    }
    function display(scroll=0){
      get('[data-trip-zone]').hidden=date.value!=='2027-01-02'||!FarmReturnTrip.eligible();
      matches.clear();
      const q=fold(find.value),choices=command(q);
      root.classList.toggle('st-searching',!!q);
      if(view)return showPage(q,scroll);
      const grid=overview&&!q&&orbit.hidden;
      citiesButton.ariaPressed=String(grid);
      foldersButton.ariaPressed=String(!overview&&!q&&orbit.hidden);
      globeButton.ariaPressed=String(!orbit.hidden);
      back.hidden=grid;
      follow.textContent=FarmFollow.target?'Stop':'Follow';
      follow.title=FarmFollow.target?'Stop following':'Follow someone';
      get('.st-trip').hidden=!q&&row===earth&&!stamp;
      if(choices){
        get('.st-trip small').textContent='Move with someone';
        get('strong').textContent='Who do you want to follow?';
        go.hidden=true;msg.textContent=choices.length?'':'No match. Try a first name.';
        list.replaceChildren(...choices.map(action));list.scrollTop=0;
        return;
      }
      const results=q?search(find.value,date.value,time.value):row.children;
      if(q)for(const result of results)matches.set(result.id,result);
      const temporal=!q&&!row.visit&&stamp;
      get('.st-trip small').textContent=q?'Tap to go':row.path.slice(-2).join(' › ')||'Space Time';
      get('strong').textContent=q?(results.length===1?'1 result':results.length+' results'):row.visit?'Go to '+row.name+'?':temporal?clockDestination():row.name;
      go.textContent=temporal?'Set time':'Teleport';
      go.hidden=!!q||(!row.visit&&!stamp);
      msg.textContent=stamp==='home'?'Return to the live clock':stamp?stamp+(run.ariaPressed==='true'?' · Running':' · Paused'):'';
      if(grid){
        if(!sheet.isConnected){list.replaceChildren(sheet);list.scrollTop=cityScroll;}
        return;
      }
      const fragment=document.createDocumentFragment();
      for(const r of results){
        const b=document.createElement('button');
        b.type='button';b.dataset.destination=r.id;b.className='st-'+(r.children.length?'folder':r.type);
        const label=document.createElement('span');
        label.textContent=r.name;
        const image=r.icon||(r.type==='person'?r.role?'portrait:'+r.role:'people':
          r.type==='city'?'city:'+r.id:r.type==='air'?'flight':r.type==='moment'?'clock':
          r.children.length?'folder':r.id.startsWith('walk-')?'map:path':'map:street');
        b.append(icon(image),label);
        if(q&&r.path.length){
          const hint=document.createElement('small');
          hint.textContent=r.path.slice(-2).join(' › ');label.append(hint);
        }
        fragment.append(b);
      }
      if(!results.length&&q)fragment.append('No match. Try a name, city or date.');
      list.replaceChildren(fragment);list.scrollTop=scroll;
    }
    function openRow(r){
      history.push([row,find.value,list.scrollTop,overview]);
      overview=false;row=r;find.value='';display();
    }
    list.onclick=e=>{
      const button=e.target.closest('button');
      if(!button)return;
      const {city,destination}=button.dataset;
      if(view){
        const hit=matches.get(destination);
        if(hit&&allowed())hit.visit();
      }else if(entries.has(city))depart(entries.get(city));
      else if(matches.has(destination)){
        const hit=matches.get(destination);
        if(hit.type==='moment'){
          if(hit.stamp==='home')get('[data-st=now]').click();
          else {
            stamp=hit.stamp;
            [date.value,time.value]=stamp.split(' ');
          }
          depart(earth);
        }else if(hit.visit)depart(hit);
        else openRow(hit);
      }else if(entries.has(destination))openRow(entries.get(destination));
    };
    find.oninput=()=>{if(!orbit.hidden)folders(false);else display();};
    follow.onclick=()=>{
      if(FarmFollow.target)return execute('');
      if(view){rememberTab();browse(true);}
      find.value='follow';find.oninput();
    };
    function up(){
      if(!orbit.hidden){folders(true);return true;}
      if(find.value){find.value='';display();return true;}
      if(view?.back){view.back();return true;}
      if(view||!history.length)return restoreTab();
      const [prev,q,scroll,wasOverview]=history.pop();
      overview=wasOverview;row=prev;find.value=q;display(scroll);return true;
    }
    back.onclick=()=>handleBack();
    FarmNavigation.onBack(up,root);
    date.oninput=time.oninput=()=>{stamp=date.value+' '+time.value;display(list.scrollTop);};
    run.onclick=()=>{
      run.ariaPressed=run.ariaPressed!=='true'?'true':'false';
      time.oninput();
    };
    get('[data-st=now]').onclick=()=>{
      const d=window.FarmWorld?.now?.()||new Date();
      date.value=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
      time.value=pad(d.getHours())+':'+pad(d.getMinutes());
      run.ariaPressed='true';
      stamp='home';display(list.scrollTop);
    };
    go.onclick=()=>{if(!go.hidden)depart(view?earth:row);};
    function depart(destination){
      if(!allowed())return;
      // Dated stops use the same clock and age transition as an explicit trip.
      if(destination.preset){
        stamp=destination.preset;
        [date.value,time.value]=stamp.split(' ');
      }
      const trip=stamp&&stamp!=='home'?FarmVoid.plan(stamp):null;
      if(stamp&&stamp!=='home'&&(!time.value||!date.value||!trip)){msg.textContent='Choose a valid date and time, 1900–2199.';return;}
      FarmFollow.end();
      if(!FarmLife.household&&!at())setAt();
      if(stamp){
        FarmGame.releaseTravelStage();
        FarmReturnTrip.cancelDrive();
        // A specific destination always wins over the family's travel rehearsal.
        if(FarmYears.age()!==3&&(stamp==='home'||date.value!==dateOf(t))){
          FarmDay.rememberVisit();FarmLife.set('age',3);FarmGame.recast();
        }
        if(stamp==='home')FarmDay.localTime();
        else FarmDay.previewMoment(trip.date.getTime()/60000,run.ariaPressed==='true');
      }
      if(modal.open)closeModal();
      if(FarmTowns.guiding)FarmTowns.guide('');
      if(destination.visit)destination.visit();
      else if(stamp){
        const stage=FarmDay.time().returnTrip;
        if(stage)FarmGame.enterTravelStage(stage);
        else if(t.returnTrip&&FarmReturnCabins.has(FarmGame.inspect().area))FarmGame.returnHomeNow();
      }
    }
    let view=null;
    function activate(tab,next=null){
      view=next;root.dataset.panel=tab;
      const inSpace=tab==='space',clock=inSpace||tab==='time';
      for(const button of get('.st-tabs').children)button.ariaPressed=String(button.dataset.stTab===tab);
      views.hidden=!inSpace;get('.st-at').hidden=!inSpace;
      get('.st-clock').hidden=get('.st-time').hidden=!clock;
      follow.hidden=!inSpace&&tab!=='people';
      follow.textContent=FarmFollow.target?'Stop':'Follow';
      const key=get('[data-st=key]');
      key.ariaPressed=String(!!view&&inSpace);
      if(view)for(const b of [citiesButton,foldersButton,globeButton])b.ariaPressed='false';
      find.value='';find.placeholder=view?.placeholder||'Person, place or time';
      find.setAttribute('aria-label',find.placeholder);
      orbit.hidden=true;list.hidden=false;msg.textContent='';
    }
    function menu(tab,options,query='',scroll=0){
      activate(tab,options);find.value=query;display(scroll);return true;
    }
    root.chapter=options=>menu('narrative',options);
    function previous(){
      const tab=root.dataset.panel,old=view,q=find.value,scroll=list.scrollTop;
      return ()=>menu(tab,old,q,scroll);
    }
    function showPage(q,scroll){
      const words=q.split(' ');
      const haystack=q&&view.search?view.search():view.rows;
      const rows=haystack.filter(r=>{
        const key=fold([r.name,r.terms,r.hint,r.id].filter(Boolean).join(' '));
        return words.every(w=>key.includes(w));
      });
      if(q&&root.dataset.panel==='time'){
        const dates=search(find.value,date.value,time.value).filter(r=>r.type==='moment');
        for(const r of dates.reverse())rows.unshift({...r,icon:'clock',hint:'Stay here',visit:()=>when(r)});
      }
      back.hidden=!q&&!view.back;
      const temporal=stamp&&['time','space'].includes(root.dataset.panel);
      get('.st-trip').hidden=!temporal;
      if(temporal){
        get('.st-trip small').textContent=stamp==='home'?'Return to the live clock':stamp;
        get('.st-trip strong').textContent=clockDestination();
        go.hidden=false;go.textContent='Set time';
      }
      msg.textContent='';
      const frag=document.createDocumentFragment();
      if(view.title){
        const h=document.createElement('h3');h.textContent=view.title;frag.append(h);
      }
      let lastSection='';
      for(const r of rows){
        if(root.dataset.panel==='narrative'&&r.section&&r.section!==lastSection){
          const h=document.createElement('h3');h.textContent=r.section;h.className='st-chapter';
          frag.append(h);lastSection=r.section;
        }
        matches.set(r.id,r);
        const b=document.createElement('button'),label=document.createElement('span');
        b.type='button';b.dataset.destination=r.id;
        label.textContent=r.name;
        if(r.hint){
          const hint=document.createElement('small');hint.textContent=r.hint;label.append(hint);
        }
        if(r.id==='summon'){
          b.dataset.st='yahweh';b.setAttribute('aria-label','Summon YHWH here');
        }
        b.append(icon(r.icon),label);frag.append(b);
      }
      if(!rows.length)frag.append('No matches. Try another search.');
      list.replaceChildren(frag);list.scrollTop=scroll;
    }
    function when(r){
      if(r.stamp==='home')get('[data-st=now]').click();
      else {stamp=r.stamp;[date.value,time.value]=stamp.split(' ');}
      depart(r.place?{visit:()=>visit(r.place)}:earth);
    }
    function visit(place){
      if(place.startsWith('alumni-'))return atlas.door(place);
      if(place==='end-of-time')return FarmEndOfTime.enter();
      FarmGame.visitPlace(place);
    }
    const trip=r=>({...r,visit:()=>when(r)});
    const keyRows=()=>atlas.places().map(r=>({...r,visit:()=>depart({visit:()=>atlas.door(r.id)})}));
    const personRows=()=>atlas.people().map(p=>({...p,visit:()=>person(p)}));
    function person(p){
      const {id,name}=p,rows=[];
      if(FarmFollow.roles.includes(id)&&id!==FarmLife.role){
        const live=search(FarmFollow.name(id),date.value,time.value).find(r=>r.role===id);
        if(live)rows.push({id:'meet',name:'Go to '+FarmFollow.name(id),hint:live.path[0],icon:p.icon,visit:()=>depart(live)});
        rows.push({id:'trail',name:'Follow '+FarmFollow.name(id),icon:'people',visit:()=>execute(id)});
      }
      if(id==='yhwh')rows.push(callCloud);
      const place=atlas.visits[id],home=FarmPeople.profile(id).home;
      if(place&&FarmElsewhere.isArea(place)){
        const hit=w.byId.get(place);
        rows.push({id:'local',name:hit?.title||home?.place||'Visit',icon:hit?'map:'+hit.icon:'home',visit:()=>depart({visit:()=>visit(place)})});
      }else if(home?.city&&entries.has(home.city)){
        rows.push({id:'local',name:home.place,icon:'city:'+home.city,visit:()=>depart(entries.get(home.city))});
      }
      if(atlas.campus[id]){
        const campus=keyRows().find(r=>r.id===atlas.campus[id]);
        if(campus)rows.push({...campus,hint:'Visit campus · Selected date'});
      }
      rows.push({id:'face',name:'View in Faces',icon:p.icon,visit:()=>FarmFaces.open(id)});
      rows.push(...atlas.memories().filter(r=>r.characters.includes(id)).map(trip));
      menu('people',{title:name,placeholder:'Search visits',rows,back:previous()});
    }
    const callCloud={id:'summon',name:'Summon YHWH',hint:'Bring the black cloud here.',terms:'Yahweh',icon:'cloud',visit:summon};
    function chooseForm(){
      const rows=[{id:'self',name:'Return to myself',icon:'home',visit:()=>FarmSixChurch.restoreSelf()}];
      for(const id of FarmSixChurch.forms()){
        rows.push({id:'form-'+id,name:FarmSixChurch.formName(id),hint:FarmSixChurch.form()===id?'Current form':undefined,
          icon:id==='yhwh'?'cloud':'portrait:'+id,visit:()=>FarmSixChurch.selectForm(id)});
      }
      return menu('skills',{title:'Change form',placeholder:'Find a person',rows,back:previous()});
    }
    function skills(){
      const form=FarmSixChurch.form();
      return [
        ...(form?[{id:'self',name:'Return to myself',hint:'Keep your location and time',icon:'home',visit:()=>FarmSixChurch.restoreSelf()}]:[]),
        ...(FarmSixChurch.forms().length?[{id:'form',name:'Change form',terms:'transubstantiate transmogrify transform become person',icon:'people',visit:chooseForm}]:[]),
        callCloud,
        {id:'follow',name:FarmFollow.target?'Stop following':'Follow someone',hint:'Travel together.',icon:'people',visit:()=>follow.click()},
        {id:'mark',name:'Save @',hint:'Remember this place and time.',icon:'bookmark',visit:()=>get('[data-st=set-at]').click()},
        {id:'bookmarks',name:'Named bookmarks',hint:'Save and revisit several places and times.',icon:'bookmark',visit:bookmarks},
        {id:'return',name:'Go to @',hint:'Return to your saved spot.',icon:'home',visit:()=>{if(jump.disabled)msg.textContent='Save a spot first.';else jump.click();}},
        ...(FarmLife.household?[{id:'reset-at',name:'Reset @',hint:'Clear your saved spot and go home now.',icon:'home',visit:()=>reset.click()}]:[]),
        {id:'live',name:'Return to the present',icon:'clock',visit:()=>when({stamp:'home'})},
        {id:'cloud-form',name:'We the Nameless',hint:FarmSixChurch.canPlay()?'Change form · YHWH':'See your books',icon:'book',visit:()=>FarmSixChurch.open()}];
    }
    function times(){
      const memories=atlas.memories().map(trip);
      const events=atlas.world.map(trip),decades=atlas.decades().map(d=>({...d,
        visit:()=>menu('time',{title:d.name,rows:atlas.decade(d.year).map(trip),placeholder:'Search years',back:previous()})}));
      const mail=FarmVoid.postmarks().map((m,i)=>trip({id:'letter-'+i,name:m.title,hint:m.names+' · '+m.date+' · Stay here',
        stamp:m.date+' 12:00',icon:'bookmark'}));
      const folder=(id,name,hint,icon,rows)=>({id,name,hint,icon,visit:()=>menu('time',{title:name,rows,placeholder:'Search dates',back:previous()})});
      const rows=[
        folder('history','World history','Calendar landmarks · Stay here','space',events),
        folder('years','Decades','1900–2199 · Choose a year','calendar',decades),
        folder('cast','People and places','Birthdays, schools and visits','people',memories)
      ];
      if(FarmReturnTrip.eligible()){
        const stops=[
          ['14:10','ILM · Check in','2:10 PM'],
          ['16:15','AA6089 · Wilmington to Charlotte','4:15 PM'],
          ['17:37','CLT · Change planes','5:37 PM'],
          ['19:15','AA1847 · Charlotte to Austin','7:15 PM'],
          ['21:59','AUS · Baggage claim','9:59 PM']
        ].map(([time,name,hour])=>trip({id:'jan2-'+time.replace(':',''),name,hint:hour+' Eastern',
          stamp:'2027-01-02 '+time,icon:'flight'}));
        rows.unshift(folder('jan2','Fly home · January 2, 2027','Wilmington → Charlotte → Austin','flight',stops));
      }
      if(mail.length)rows.push(folder('letters','Postmarks','Dates from your letters','bookmark',mail));
      for(const n of [5,8,15,28])if(FarmLife.household)rows.push({id:'luna-'+n,name:'Luna at '+n,
        hint:'A possible future',icon:'luna:'+n,visit:()=>FarmVoid.warp('luna '+n)});
      return {placeholder:'Name, year or date',rows,search:()=>[...rows,...memories,...mail,...events,...decades]};
    }
    function select(tab){
      if(!allowed())return;
      switch(tab){
        case 'time':return menu(tab,times());
        case 'people':return menu(tab,{placeholder:'Name, city or school',rows:personRows()});
        case 'narrative':return FarmNarrative.open();
        case 'skills':return menu(tab,{placeholder:'Search skills',rows:skills()});
        case 'key':return menu('space',{placeholder:'Find a landmark',rows:keyRows()});
        default:return browse(true);
      }
    }

    select(start);
    return true;
  }
  return {allowed,open,setAt,at,goAt,resetAt,page,school:FarmSpaceAtlas.school,key:FarmSpaceAtlas.door};
})();

