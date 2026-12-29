/* Space Time. Keep destinations tied to the live map so story doors and
   personal rooms follow the same rules as the pocket atlas. */
'use strict';
window.FarmSpaceTime=(()=>{
  const allowed=()=>!FarmLife.visiting&&!FarmYears.future()&&FarmAccess.allowed();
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
    ['North America','United States','austin boone charlotte escondido losangeles newyork santabarbara seattle wilmington','USA US America'],
    ['North America','Canada','edmonton waterloo'],
    ['Europe','United Kingdom','london','UK England Britain'],
    ['Europe','France','paris'],
    ['Asia','China','beijing fujian shanghai changchun yunnan','中国'],
    ['Asia','India','hyderabad','भारत']
  ];
  const localNames={beijing:'北京',hyderabad:'హైదరాబాద్',fujian:'福建 厦门 Xiamen',shanghai:'上海',changchun:'长春 吉林 Jilin',yunnan:'云南 昆明 Kunming'};
  function arrive(id){
    if(id!=='london')return FarmTowns.walk(id);
    // Resolve after any date change, using the same schedule as the cast.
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
      const name=p.id==='london-street'?'Westminster · Under the clock':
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
    return {earth,entries};
  }
  function search(entries,q){
    const words=q.split(' ');
    function score(r){
      if(r.key===q)return 0;
      if(r.key.startsWith(q))return 1;
      if(r.key.includes(q))return 2;
      if(words.every(w=>r.key.includes(w)))return 3;
      if(words.every(w=>r.terms.includes(w)))return 4;
      if(words.every(w=>(r.key+' '+r.terms+' '+r.context).includes(w)))return 5;
      return 6;
    }
    return [...entries.values()].filter(r=>r.parent).map(r=>[score(r),r]).filter(([n])=>n<6)
      .sort(([i,a],[j,b])=>i-j||a.path.length-b.path.length||a.name.localeCompare(b.name)).map(([,r])=>r);
  }
  function open(){
    if(!allowed())return false;
    const {earth,entries}=directory(),t=FarmDay.time();
    showModal('Space Time','spacetime',`<div id="st">
      <div class="st-tools">
        <div class="st-find"><button type="button" data-st="back">‹ Back</button><input type="search" autocomplete="off" aria-label="Find anywhere" placeholder="Place or follow Ramya" enterkeyhint="go" spellcheck="false"><button type="button" data-st="globe" aria-pressed="false">Earth</button></div>
        <div class="st-at"><button type="button" data-st="at" aria-label="Go to @" title="Go to @">@</button>
          <div aria-live="polite"><span></span><time></time></div>
          <button type="button" data-st="set-at" title="Save your current place and time">Set @</button>
          <button type="button" data-st="reset-at" title="Reset @ to home" hidden>Reset @</button></div>
        <div class="st-time"><input type="date" aria-label="Travel date" min="1900-01-01" max="2199-12-31" value="${dateOf(t)}">
        <input type="time" aria-label="Travel time" value="${hm(t.minutes)}">
        <button type="button" data-st="now">Now</button></div>
        <div class="st-clock"><button type="button" data-st="run" aria-pressed="${!t.preview||t.ticking}">Keep clock running</button>
          <button type="button" data-st="yahweh" aria-label="Summon YHWH here" title="Summon YHWH here"><img alt="">YHWH</button></div>
        <div class="st-trip"><div><small></small><strong></strong></div><button type="button" data-st="go">Teleport</button></div>
        <div class="st-msg" role="status"></div>
      </div><div class="st-list"></div>
      <div class="st-orbit" hidden>
        <canvas width="256" height="160" tabindex="0"></canvas>
        <small>Drag to spin · Pinch to zoom · Tap a pin</small>
        <div><select aria-label="Space Time city"></select><button type="button" data-st="explore">Explore ›</button></div>
      </div></div>`,()=>{});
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
      get('.st-at span').textContent=p?p.label:'No @ yet';
      get('.st-at time').textContent=p?.home?'Home · Now':p?p.previewDate+' · '+hm(p.preview):'Save this spot in time';
      jump.title=p?'Go to @ · '+p.label:'Set @ first';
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
    let row=earth,stamp='',history=[],beforeOrbit,pickCity;
    const orbit=get('.st-orbit'),globeButton=get('[data-st=globe]'),citySelect=get('select');
    const stops=FarmTowns.all.filter(t=>entries.has(t.id)).sort((a,b)=>a.name.localeCompare(b.name));
    for(const town of stops)citySelect.add(new Option(town.name,town.id));
    function folders(restore){
      if(orbit.hidden)return;
      orbit.hidden=true;list.hidden=false;globeButton.textContent='Earth';globeButton.ariaPressed='false';
      if(restore)[row,find.value]=beforeOrbit;
      else history.push(beforeOrbit);
      display(restore?beforeOrbit[2]:0);
    }
    globeButton.onclick=()=>{
      if(!orbit.hidden){folders(true);return;}
      beforeOrbit=[row,find.value,list.scrollTop];find.value='';
      globeButton.textContent='Folders';globeButton.ariaPressed='true';
      orbit.hidden=false;list.hidden=true;
      let city=row;
      while(city&&!stops.some(t=>t.id===city.id))city=city.parent;
      row=city||entries.get(FarmTowns.here().id)||entries.get(stops[0].id);
      citySelect.value=row.id;
      if(pickCity)pickCity(row.id);
      else pickCity=FarmGlobe.picker(get('canvas'),row.id,town=>{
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
    function identify(b){
      const role=b.dataset.follow;
      const mode=role===FarmLife.role?'self':FarmTogether.pose(role)?'live':'zombie';
      if(b.dataset.mode===mode)return;
      b.dataset.mode=mode;
      const label=document.createElement('span'),status=document.createElement('small');
      label.textContent='Follow '+(mode==='zombie'?'Zombie ':'')+FarmFollow.name(role);
      status.textContent=mode==='self'?'You':mode==='live'?'● Live':'Computer-controlled · Local routine';
      label.append(status);b.replaceChildren(label);
    }
    // Refresh presence only while the list of players is open.
    let timer;
    function watch(){
      if(!root.isConnected||!modal.open)return;
      for(const b of list.querySelectorAll('[data-follow]:not([data-follow=""])'))identify(b);
      timer=setTimeout(watch,750);
    }
    function action(role){
      const b=document.createElement('button');b.type='button';b.dataset.follow=role;
      if(role)identify(b);
      else b.textContent='Stop following';
      b.onclick=()=>{
        if(role&&b.dataset.mode==='zombie'&&FarmTogether.pose(role)){
          identify(b);msg.textContent=FarmFollow.name(role)+' is live now. Tap again to follow live.';
          return;
        }
        execute(role);
      };
      return b;
    }
    find.onkeydown=e=>{
      if(e.key!=='Enter'||e.isComposing)return;
      const choices=command(fold(find.value));
      if(!choices)return;
      e.preventDefault();e.stopPropagation();
      if(choices.length===1)list.querySelector('[data-follow]')?.click();
      else msg.textContent='Try follow Ramya, Mei, Jason or Luna.';
    };
    function display(scroll=0){
      clearTimeout(timer);
      const q=fold(find.value),choices=command(q);
      if(choices){
        get('small').textContent='Live players and local characters';
        get('strong').textContent='Follow through space and time';
        go.hidden=true;msg.textContent=choices.length?'':'No such player. Try follow Ramya.';
        list.replaceChildren(...choices.map(action));list.scrollTop=0;
        if(choices.some(Boolean))timer=setTimeout(watch,750);
        return;
      }
      const results=q?search(entries,q):row.children;
      const temporal=!q&&!row.visit&&stamp;
      get('small').textContent=q?'Across all worlds':row.path.slice(-2).join(' › ')||'Space Time';
      get('strong').textContent=q?results.length+' results':row.visit?'Go to '+row.name+'?':temporal?'Stay right here':row.name;
      go.textContent=temporal?'Set time':'Teleport';
      go.hidden=!!q||(!row.visit&&!stamp);
      msg.textContent=stamp==='home'?'Return to the live clock':stamp?stamp+(run.ariaPressed==='true'?' · Running':' · Paused'):'';
      const fragment=document.createDocumentFragment();
      if(!q&&FarmFollow.target)fragment.append(action(''));
      if(!q&&row===earth){
        const b=document.createElement('button');
        b.type='button';b.dataset.st='follow';b.textContent='Follow someone';
        b.onclick=()=>{find.value='follow';display();};
        fragment.append(b);
      }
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
      if(!results.length&&q)fragment.append('No stops found. Try a city, airport code or street.');
      list.replaceChildren(fragment);list.scrollTop=scroll;
    }
    list.onclick=e=>{
      const id=e.target.closest('button')?.dataset.destination;
      if(!entries.has(id))return;
      history.push([row,find.value,list.scrollTop]);
      row=entries.get(id);find.value='';display();
    };
    find.oninput=()=>{if(!orbit.hidden)folders(false);else display();};
    back.onclick=()=>{
      if(!orbit.hidden){folders(true);return;}
      if(find.value){find.value='';display();return;}
      if(!history.length)return closeModal();
      const [prev,q,scroll]=history.pop();
      row=prev;find.value=q;display(scroll);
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
    go.onclick=()=>{
      if(!allowed()||go.hidden)return;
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
      row.visit?.();
    };
    display();
    return true;
  }
  return {allowed,open,setAt,at,goAt};
})();
