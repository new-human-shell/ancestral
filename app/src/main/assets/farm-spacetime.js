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
  const fold=v=>String(v).normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f'’]/g,'').replace(/[^a-z0-9\u0c00-\u0c7f\u3400-\u9fff]+/g,' ').trim();
  const pad=n=>String(n).padStart(2,'0');
  const dateOf=t=>t.year+'-'+pad(t.month+1)+'-'+pad(t.day);
  const hm=n=>pad(Math.floor(n/60))+':'+pad(n%60);
  // Keep one working bookmark alongside the household's other saved visits.
  // The source is the player on the ground, never a destination in the picker.
  function setAt(){
    if(!allowed()||!FarmGame.isOpen())return false;
    const t=FarmDay.time();
    const point={...FarmDay.position(),townId:FarmTowns.key,age:FarmYears.age(),
      previewDate:dateOf(t),preview:t.minutes,ticking:!t.preview||t.ticking};
    if(point.map==='london-city'){
      const district=FarmLondon.here();
      point.label=FarmLondon.nodes.find(s=>s.id===district)?.name||point.label;
    }
    return FarmLife.set('visitsByAge',{...FarmLife.get('visitsByAge',{}),'@':point});
  }
  function at(){
    if(!allowed()||!FarmGame.isOpen())return;
    const p=FarmLife.get('visitsByAge')?.['@'];
    if(p===undefined&&FarmLife.household){
      const away=FarmTowns.liveHoliday();
      return {home:true,age:3,townId:away?'wilmington':'austin',map:away?'parents':'rabbit',
        label:away?'Wilmington':'Austin'};
    }
    if(!p||!['inside','outside'].includes(p.scene)||typeof p.map!=='string'||typeof p.label!=='string'||
      !['up','down','right','left'].includes(p.face)||![p.x,p.y].every(n=>Number.isFinite(n)&&Math.abs(n)<1000000)||
      !FarmTowns.all.some(c=>c.id===p.townId)||![3,5,8,15].includes(p.age)||
      !Number.isInteger(p.preview)||p.preview<0||p.preview>=1440||
      typeof p.previewDate!=='string'||!/^\d{4}-\d\d-\d\d$/.test(p.previewDate)||!FarmVoid.plan(p.previewDate))return;
    return p;
  }
  function goAt(){
    const point=at();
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
      FarmGame.returnHomeNow();
      FarmGame.note('Home · '+point.label,3);
      return true;
    }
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
  const globe=[
    ['North America','United States','austin boone chapel charlotte escondido greenville losangeles newyork pasadena rockyriver saltlake sandiego santabarbara seattle wilmington woodstock','USA US America'],
    ['North America','Canada','edmonton waterloo'],
    ['Europe','United Kingdom','london','UK England Britain'],
    ['Europe','France','paris'],
    ['Asia','China','beijing fujian shanghai changchun yunnan','中国'],
    ['Asia','India','hyderabad','भारत']
  ];
  const localNames={beijing:'北京',hyderabad:'హైదరాబాద్',fujian:'福建 厦门 Xiamen',shanghai:'上海',changchun:'长春 吉林 Jilin',yunnan:'云南 昆明 Kunming'};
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
        add(city,'air-'+id,c.code+' · '+(id==='boone'?'Charlotte airport':'Airport'),()=>FarmTowns.arrive(id==='boone'?'charlotte':id),'flights plane','air');
        add(city,'walk-'+id,'Airport footpath',()=>{FarmTowns.walk(id);FarmGame.visitPlace('town-walk');},'walk trail');
        add(city,'road-'+id,'Crossroads',()=>FarmTowns.walk(id),'junction roads');
      }
    }
    add(entries.get('wilmington'),'jarrod-christmas','Jarrod’s house · Christmas 2026',
      ()=>FarmGame.visitPlace('neighbor-jarrod-up'),
      'Jarrod Jason Six Feet Apart quest RPG Christmas upstairs bedroom').preset='2026-12-25 17:59';
    add(entries.get('wilmington'),'pine-foosball','Foosball',()=>{
      FarmGame.visitPlace('food-pine-valley','foosball');
      FarmFoosball.table();
    },'Pine Valley table soccer table football');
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
      },p.label+' '+p.terms+' '+p.title+trip);
    }
    for(const row of entries.values())row.children.sort((a,b)=>Number(!a.children.length)-Number(!b.children.length)||a.name.localeCompare(b.name));
    return {earth,entries,w};
  }
  function open(){
    if(!allowed())return false;
    const {earth,entries,w}=directory(),t=FarmDay.time();
    const search=FarmSpaceSearch.create(entries,w,fold);
    let matches=new Map();
    showModal('Space Time','spacetime',`<div id="st">
      <div class="st-tools">
        <div class="st-find"><button type="button" data-st="back">‹ Back</button><input type="search" autocomplete="off" aria-label="Person, place or time" placeholder="Person, place or time" enterkeyhint="go" spellcheck="false"><button type="button" data-st="follow">Follow</button></div>
        <div class="st-at"><button type="button" data-st="at" aria-label="Go to @" aria-describedby="st-mark" title="Go to @">Go to @<span id="st-mark"><span></span><time></time></span></button>
          <button type="button" data-st="set-at" title="Save your current place and time">Save @</button>
          <button type="button" data-st="reset-at" title="Reset @ to home" hidden>Reset @</button></div>
        <div class="st-time"><input type="date" aria-label="Travel date" min="1900-01-01" max="2199-12-31" value="${dateOf(t)}">
        <input type="time" aria-label="Travel time" value="${hm(t.minutes)}">
        <button type="button" data-st="now">Now</button></div>
        <div class="st-clock"><button type="button" data-st="run" aria-pressed="${!t.preview||t.ticking}">Keep clock running</button>
          <button type="button" data-st="yahweh" aria-label="Summon YHWH here" title="Summon YHWH here"><img alt="">YHWH</button></div>
        <div class="st-trip"><div><small></small><strong></strong></div><button type="button" data-st="go">Teleport</button></div>
        <div class="st-msg" role="status"></div>
      </div><div class="st-pages">
      <div class="st-views" role="group" aria-label="Browse places">
        <button type="button" data-st="cities">Cities</button>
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
    const find=get('[type=search]'),date=get('[type=date]'),time=get('[type=time]'),list=get('.st-list');
    const back=get('[data-st=back]'),go=get('[data-st=go]'),msg=get('.st-msg'),run=get('[data-st=run]');
    const summon=get('[data-st=yahweh]'),cloud=document.createElement('canvas');
    cloud.width=48;cloud.height=18;FarmWeather.icon(cloud);
    summon.querySelector('img').src=cloud.toDataURL();
    summon.onclick=()=>{
      if(!allowed()||!FarmGame.isOpen())return;
      closeModal();
      FarmGame.summonYahweh();
    };
    const jump=get('[data-st=at]'),reset=get('[data-st=reset-at]');
    function showAt(){
      const p=at();
      jump.disabled=!p;
      reset.hidden=!FarmLife.household||p?.home===true;
      get('#st-mark span').textContent=p?p.label:'No saved spot';
      get('.st-at time').textContent=p?.home?'Home · Now':p?p.previewDate+' · '+hm(p.preview):'Save here to return';
      jump.title=p?'Go to @ · '+p.label:'Save a spot first';
    }
    // Older devices saved the first departure and Set @ identically. Let
    // the owner choose to restore home without touching other bookmarks.
    reset.onclick=()=>{
      if(!allowed()||!FarmLife.household||!FarmGame.isOpen())return;
      const marks={...FarmLife.get('visitsByAge',{})};
      delete marks['@'];
      const saved=FarmLife.set('visitsByAge',marks);
      showAt();
      msg.textContent=saved?'Tap @ to go home.':'Couldn’t reset @ on this device.';
    };
    get('[data-st=set-at]').onclick=()=>{
      const saved=setAt();
      showAt();
      msg.textContent=saved?'Saved your current place and time.':'Couldn’t save @ on this device.';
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
      orbit.hidden=true;list.hidden=false;
      overview=cities;row=earth;find.value='';history=[];
      display();
    }
    citiesButton.onclick=()=>browse(true);
    foldersButton.onclick=()=>browse(false);
    function folders(restore){
      if(orbit.hidden)return;
      orbit.hidden=true;list.hidden=false;
      if(restore)[row,find.value,,overview]=beforeOrbit;
      else {overview=false;history.push(beforeOrbit);}
      display(restore?beforeOrbit[2]:0);
    }
    globeButton.onclick=()=>{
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
      const value=find.value;
      const reason=await FarmFollow.start(role,()=>root.isConnected&&modal.open&&find.value===value);
      waiting=false;
      if(reason&&root.isConnected&&modal.open)msg.textContent=reason;
    }
    function action(role){
      const b=document.createElement('button');b.type='button';b.dataset.follow=role;
      b.textContent=role?'Follow '+FarmFollow.name(role)+(role===FarmLife.role?' · You':''):'Stop following';
      b.onclick=()=>execute(role);
      return b;
    }
    find.onkeydown=e=>{
      if(e.key!=='Enter'||e.isComposing||!fold(find.value))return;
      const choices=command(fold(find.value));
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
    function display(scroll=0){
      matches.clear();
      const q=fold(find.value),choices=command(q);
      root.classList.toggle('st-searching',!!q);
      const grid=overview&&!q&&orbit.hidden;
      citiesButton.ariaPressed=String(grid);
      foldersButton.ariaPressed=String(!overview&&!q&&orbit.hidden);
      globeButton.ariaPressed=String(!orbit.hidden);
      back.hidden=grid;
      follow.textContent=FarmFollow.target?'Stop':'Follow';
      follow.title=FarmFollow.target?'Stop following':'Follow someone';
      get('.st-trip').hidden=!q&&row===earth&&!stamp;
      if(choices){
        get('small').textContent='Move with someone';
        get('strong').textContent='Who do you want to follow?';
        go.hidden=true;msg.textContent=choices.length?'':'No match. Try a first name.';
        list.replaceChildren(...choices.map(action));list.scrollTop=0;
        return;
      }
      const results=q?search(find.value,date.value,time.value):row.children;
      if(q)for(const result of results)matches.set(result.id,result);
      const temporal=!q&&!row.visit&&stamp;
      get('small').textContent=q?'Tap to go':row.path.slice(-2).join(' › ')||'Space Time';
      get('strong').textContent=q?(results.length===1?'1 result':results.length+' results'):row.visit?'Go to '+row.name+'?':temporal?'Stay right here':row.name;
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
        b.append(label);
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
      if(entries.has(city))depart(entries.get(city));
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
      find.value='follow';find.oninput();
    };
    back.onclick=()=>{
      if(!orbit.hidden){folders(true);return;}
      if(find.value){find.value='';display();return;}
      if(!history.length)return browse(true);
      const [prev,q,scroll,wasOverview]=history.pop();
      overview=wasOverview;row=prev;find.value=q;display(scroll);
    };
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
    go.onclick=()=>{if(!go.hidden)depart(row);};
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
        // Unlike the terminal's album itinerary, a clock-only jump never
        // picks a city. A destination, if selected, resolves after the clock.
        if(FarmYears.age()!==3&&(stamp==='home'||date.value!==dateOf(t))){
          FarmDay.rememberVisit();FarmLife.set('age',3);FarmGame.recast();
        }
        if(stamp==='home')FarmDay.localTime();
        else FarmDay.previewMoment(trip.date.getTime()/60000,run.ariaPressed==='true');
      }
      if(modal.open)closeModal();
      if(FarmTowns.guiding)FarmTowns.guide('');
      destination.visit?.();
    }
    display();
    return true;
  }
  return {allowed,open,setAt,at,goAt};
})();
