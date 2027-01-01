// Fishing follows the water the player can reach. Backdrops have a walkable
// edge, while interior lakes share the footprints that keep feet on dry land.
'use strict';
window.FarmBanks=(()=>{
  const coast={
    wrightsville:['salt','Wrightsville Beach'], 'food-riverwalk':['tidal','Cape Fear'],
    'iv-coast':['salt','Del Playa'], 'campus-tide':['salt','Pacific Ocean'],
    'san-diego-city':['tidal','San Diego Bay'], 'london-river':['tidal','Thames'],
    'paris-river':['fresh','Seine'], 'shanghai-bund':['tidal','Huangpu'],
    'fujian-coast':['salt','Xiamen'], 'pyongyang-river':['fresh','Taedong'],
    'seoul-river':['fresh','Han River'], 'changchun-park':['fresh','Jingyue Lake'],
    'bodega-bay':['salt','Bodega Bay'], 'exchange-ferry':['tidal','New York Harbor'],
    'rockyriver-street':['fresh','Rocky River']
  };
  const walks={
    wilmington:coast['food-riverwalk'],boone:['fresh','Mill stream'],austin:['fresh','Colorado River'],
    sandiego:['tidal','San Diego Bay'],santabarbara:['salt','Stearns Wharf'],seattle:['salt','Puget Sound'],
    edmonton:['fresh','North Saskatchewan'],rockyriver:['fresh','Lake Erie'],greenville:['fresh','Tar River'],
    lajolla:['salt','Pacific Ocean'],waterloo:['fresh','Silver Lake'],seoul:coast['seoul-river'],
    shanghai:coast['shanghai-bund'],fujian:coast['fujian-coast'],beijing:['fresh','Beihai Lake']
  };
  const names={fresh:'Fresh water',tidal:'Tidal water',salt:'Seawater'};
  const placeTown=place=>place.startsWith('alumni-')?place:place.startsWith('bodega-')?'bodega':
    place.split('@')[1]||FarmTowns.cityFor(place)||'austin';
  // Use the nearest point of the shoreline for walking, aiming and contact.
  function point(t,p){
    const b=t.hitbox;
    return {x:Math.max(b.x,Math.min(p.x,b.x+b.w)),y:Math.max(b.y,Math.min(p.y,b.y+b.h)),resource:'bank'};
  }
  function make(place,map){
    const result=[];
    if(!map)return result;
    const townId=placeTown(place),[area]=place.split('@'),b=map.bounds;
    function add(rect,habitat='fresh',label='Park pond'){
      if(!FarmFish.list(townId,habitat).length)return;
      const {x,y,w,h}=rect;
      result.push({id:'bank:'+place+':'+result.length,kind:'yard',resource:'bank',
        label,habitat,townId,x:x+w/2,y:y+h/2,hitbox:{x,y,w,h}});
    }
    if(area==='crossroads'){
      for(const r of map.blocks){
        if(r.key==='water')add(r);
        if(r.key==='shore')add(r,...(coast[r.site]||[r.habitat,names[r.habitat]]));
      }
    }
    if(area==='yard'||area==='london-city'||area==='pyongyang-yalu'||area==='briarwood'||area==='boone'){
      for(const r of map.blocks){
        if(r.key==='creek')add(r,'fresh','Creek');
        if(r.key==='thames')add(r,'tidal','Thames');
        if(r.key==='water-west'||r.key==='water-east')add(r,'fresh','Yalu River');
        if(r.key==='pond')add(r,'fresh',area==='boone'?'Duck Pond':'Farm pond');
      }
    }
    if(area.startsWith('alumni-')){
      for(const r of map.blocks){
        if(r.key==='pond')add(r,'fresh',area==='alumni-miami'?'Coral Gables':map.name);
        if(area==='alumni-ilam'&&r.y===206)add(r,'fresh','Ilam stream');
        if(area==='alumni-hopkins'&&r.x===269&&r.y===191)add(r,'fresh','Baltimore');
      }
    }
    const shore=area==='town-walk'?walks[townId]:coast[area];
    if(shore){
      const [left,right]=({'bodega-bay':[155,292],'fujian-coast':[122,304],wrightsville:[104,546],
        'shanghai-bund':[120,410],'changchun-park':[92,338]})[area]||[b.x+4,b.x+b.w-4];
      const bottom=area==='iv-coast'||area==='rockyriver-street';
      add({x:left,y:bottom?b.y+b.h:b.y-46,w:right-left,h:bottom?68:46},...shore);
    }
    return result;
  }
  function find(place,spots,player){
    const townId=placeTown(place),town=FarmTowns.all.find(c=>c.id===townId);
    const nearest=(items,kind)=>items.filter(t=>(t.habitat||'fresh')===kind)
      .sort((a,b)=>dist(a)-dist(b))[0];
    function dist(t){
      const p=t.hitbox?point(t,player):t;
      return Math.hypot(p.x-player.x,p.y-player.y);
    }
    const options=[];
    for(const kind of ['fresh','tidal','salt']){
      if(!FarmFish.list(townId,kind).length)continue;
      const here=nearest(spots,kind);
      if(!here&&!town&&townId!=='bodega')continue;
      options.push([here?'Walk to '+here.label:'Go to '+(town?.name||'Bodega Bay')+' · '+names[kind],()=>{
        closeModal();
        if(!here){if(town)FarmTowns.walk(townId);else FarmGame.visitPlace('bodega-bay');}
        const t=here||nearest(FarmGame.inspect().targets.filter(t=>t.resource==='bank'),kind);
        if(t)FarmGame.walkTo(t);
        else FarmGame.note('Face the water and press Y.');
      },'water-'+kind,here?names[kind]:'Town map']);
    }
    FarmPage.scene('Fishing rod','Face the water and press Y. Or tap the water to walk over and cast.',
      [...options,['Stay here',closeModal,'leave']],'yard');
  }
  return {make,point,find,placeTown,coast};
})();
