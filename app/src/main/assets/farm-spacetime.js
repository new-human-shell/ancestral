/* Space Time. Keep destinations tied to the live map so story doors and
   personal rooms follow the same rules as the pocket atlas. */
'use strict';
window.FarmSpaceTime=(()=>{
  const allowed=()=>!FarmLife.visiting&&!FarmYears.future()&&['jason','mei','ramya'].includes(FarmLife.role);
  const fold=v=>String(v).normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f'’]/g,'').replace(/[^a-z0-9\u0c00-\u0c7f\u3400-\u9fff]+/g,' ').trim();
  const pad=n=>String(n).padStart(2,'0');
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
      const district=s.x>=1350&&s.x<2175&&s.y>=265?city:london;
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
        <div class="st-find"><button type="button" data-st="back">‹ Back</button><input type="search" autocomplete="off" aria-label="Find anywhere" placeholder="Find anywhere" spellcheck="false"></div>
        <div class="st-time"><input type="date" aria-label="Travel date" min="1900-01-01" max="2199-12-31" value="${t.year}-${pad(t.month+1)}-${pad(t.day)}">
        <input type="time" aria-label="Travel time" value="${pad(Math.floor(t.minutes/60))}:${pad(t.minutes%60)}">
        <button type="button" data-st="now">Now</button></div>
        <div class="st-trip"><div><small></small><strong></strong></div><button type="button" data-st="go">Teleport</button></div>
        <div class="st-msg" role="status"></div>
      </div><div class="st-list"></div></div>`,()=>{});
    const root=modal.querySelector('#st'),get=s=>root.querySelector(s);
    const find=get('[type=search]'),date=get('[type=date]'),time=get('[type=time]'),list=get('.st-list');
    const back=get('[data-st=back]'),go=get('[data-st=go]'),msg=get('.st-msg');
    let row=earth,stamp='',history=[];
    function display(scroll=0){
      const q=fold(find.value),results=q?search(entries,q):row.children;
      const temporal=!q&&!row.visit&&stamp;
      get('small').textContent=q?'Across all worlds':row.path.slice(-2).join(' › ')||'Space Time';
      get('strong').textContent=q?results.length+' results':row.visit?'Go to '+row.name+'?':temporal?'Travel in time?':row.name;
      go.hidden=!!q||(!row.visit&&!stamp);
      msg.textContent=stamp==='home'?'Returning to local time':stamp?'Arriving '+stamp:'';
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
      if(!results.length&&q)fragment.append('No stops found. Try a city, airport code or street.');
      list.replaceChildren(fragment);list.scrollTop=scroll;
    }
    list.onclick=e=>{
      const id=e.target.closest('button')?.dataset.destination;
      if(!entries.has(id))return;
      history.push([row,find.value,list.scrollTop]);
      row=entries.get(id);find.value='';display();
    };
    find.oninput=()=>display();
    back.onclick=()=>{
      if(find.value){find.value='';display();return;}
      if(!history.length)return closeModal();
      const [prev,q,scroll]=history.pop();
      row=prev;find.value=q;display(scroll);
    };
    date.oninput=time.oninput=()=>{stamp=date.value+' '+time.value;display(list.scrollTop);};
    get('[data-st=now]').onclick=()=>{
      const d=new Date();
      date.value=d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
      time.value=pad(d.getHours())+':'+pad(d.getMinutes());
      stamp='home';display(list.scrollTop);
    };
    go.onclick=()=>{
      if(!allowed()||go.hidden)return;
      if(stamp){
        if(stamp!=='home'&&(!time.value||!date.value||!FarmVoid.plan(stamp))){msg.textContent='Choose a valid date and time, 1900–2199.';return;}
        const result=FarmVoid.warp(stamp);
        if(result!==true){msg.textContent=result||'Unable to travel.';return;}
      }
      if(modal.open)closeModal();
      if(FarmTowns.guiding)FarmTowns.guide('');
      row.visit?.();
    };
    display();
    return true;
  }
  return {allowed,open};
})();
