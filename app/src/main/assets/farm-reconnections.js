/* A private page in the journal. The cast IDs, never faces, phone numbers
   or matching first names, tell us which contact someone represents.
   The record stays on this device and out of visits and game exports. */
'use strict';
window.FarmReconnections=(()=>{
  const core=new Set(['jason','mei','luna','ramya','mark','susie']);
  // People Jason explicitly recognizes, across their different scenes.
  const known={avery:'Avery',debbie:'Debbie',bagel:'Bagel',erin:'Erin',breezy:'Breezy',
    emily:'Emily',isha:'Isha',leda:'Leda',john:'John',kite:FarmPeople.profile('kite').first,'daniel-sneezer':'Daniel Sneezer'};
  function familiar(key){
    if(FarmLife.role!=='jason')return '';
    return Object.hasOwn(known,key)?known[key]:FarmCoffee.contactName(key);
  }
  const here=()=>FarmLife.profile&&!FarmLife.visiting;
  const slot=()=>FarmLife.keyFor(FarmLife.profile)+'.private-connections.v1';
  const read=()=>{
    if(!here())return [];
    try{
      const list=JSON.parse(localStorage.getItem(slot()));
      return Array.isArray(list)?list.filter(x=>x&&typeof x.key==='string'&&Number.isFinite(x.at)):[];
    }catch{return [];}
  };
  function contacts(){
    const joined=new Set(FarmTogether.members()),evidence=new Map();
    // Only device links with explicit character IDs can connect a local
    // scene to an imported contact. Unlinked namesakes stay separate.
    for(const row of FarmContactImport.list())if(row.character)evidence.set(row.character,row.name);
    if(FarmLife.household)for(const k of core)evidence.set(k,FarmLife.names[k]);
    return key=>joined.has(key)?FarmLife.names[key]:evidence.get(key)||familiar(key);
  }
  function day(d){return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();}
  function save(row){
    const list=read();
    // A visit is one memory, even when someone has many lines of dialogue.
    const same=q=>q.key===row.key&&q.kind===row.kind&&q.date===row.date&&day(new Date(q.at))===day(new Date(row.at));
    const prev=list.find(same);
    if(prev&&(prev.at>row.at&&row.action!=='exchange'||prev.action===row.action&&prev.place===row.place))return;
    if(prev?.action==='exchange'&&row.kind==='player')return;
    if(prev?.appearance&&!row.appearance)Object.assign(row,{appearance:prev.appearance,sex:prev.sex,place:prev.place});
    const newer=[row,...list.filter(q=>!same(q))].sort((a,b)=>b.at-a.at).slice(0,500);
    try{localStorage.setItem(slot(),JSON.stringify(newer));}
    catch{toast('The journal is full. Free some space to save new memories.');}
  }
  function story(key,action='talk',person){
    if(!here()||!key||key===FarmLife.role||!contacts()(key))return;
    const t=FarmDay.time(),now=FarmWorld.now()||new Date();
    const date=(t.year+FarmYears.age()-3)*10000+(t.month+1)*100+t.day;
    const kind=date<day(now)?'past':date>day(now)?'future':'avatar';
    const look=familiar(key)&&person?.appearance?{appearance:AvatarMaker.normalize(person.appearance),sex:person.sex}:null;
    save({key,kind,at:Date.now(),date,action,place:action==='talk'?FarmGame.inspect().place:'',...look});
  }
  function meet(actor){
    if(!here()||!actor?.person||actor.species||actor.person.pet||actor.asleep||actor.carried||actor.online)return;
    story(actor.role||FarmCards.characterKey(actor.person),'talk',actor.person);
  }
  function live(key){
    if(!here()||!key||key===FarmLife.role||!FarmTogether.members().includes(key)||
      !FarmTogether.peerRole().split(',').includes(key))return;
    save({key,kind:'player',action:'meet',at:Date.now(),place:FarmGame.inspect().place});
  }
  // Read confirmed receipts only. Opening a conversation, typing, being
  // online, an unaccepted invitation and a failed send create no entry.
  function letters(me,key,rows){
    if(!here()||me!==FarmLife.role||me===key||!FarmTogether.members().includes(key)||!Array.isArray(rows))return;
    const byDate=new Map();
    for(const e of rows){
      if(!Number.isSafeInteger(e?.at)||e.at<=0||!['note','wave','memory'].includes(e.kind))continue;
      const out=e.who===me&&(!e.to||e.to===key),received=e.who===key&&(!e.to||e.to===me);
      if(!out&&!received)continue;
      const d=day(new Date(e.at)),item=byDate.get(d)||{at:0};
      if(item.at<e.at){item.at=e.at;item.action=(out?'sent-':'got-')+e.kind;}
      item.out||=out;item.received||=received;
      if(e.agreed||item.out&&item.received)item.both=true;
      byDate.set(d,item);
    }
    for(const item of byDate.values())save({key,kind:'player',at:item.at,action:item.both?'exchange':item.action});
  }
  function entries(){
    if(!here())return [];
    const person=contacts(),me=FarmLife.names[FarmLife.role]||FarmLife.profile.name;
    const date=n=>new Date(Math.floor(n/10000),Math.floor(n/100)%100-1,n%100,12);
    const format=d=>d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
    return read().flatMap(row=>{
      const {kind,action,key}=row,who=person(key);
      if(!who||key===FarmLife.role)return [];
      const tag={player:'Real player',past:'Memory',avatar:'Avatar',future:'Future avatar'}[kind];
      if(!tag)return [];
      const on=format(row.date?date(row.date):new Date(row.at));
      let caption;
      if(kind==='player'){
        caption=({meet:me+' met '+who+' in Ancestral.',exchange:me+' reconnected with '+who+'.',
          'sent-note':me+' wrote to '+who+'.','got-note':who+' wrote to '+me+'.',
          'sent-wave':me+' waved to '+who+'.','got-wave':who+' waved to '+me+'.',
          'sent-memory':me+' shared a memory with '+who+'.','got-memory':who+' shared a memory with '+me+'.'})[action];
      }else{
        const subject=kind==='past'?'a memory of '+who:who+'’s '+(kind==='future'?'future ':'')+'avatar';
        caption=me+({talk:' talked to ',write:' wrote to ',call:' called '}[action]||' met ')+subject+'.';
      }
      return caption?[{kind,tag,caption,day:on,place:row.place||''}]:[];
    });
  }
  // Leave the original exchange accessible without copying a phone number
  // or a private photograph into a shared game.
  function met(){
    const seen=new Set();
    return read().flatMap(({key,date,place,appearance,sex})=>{
      const name=familiar(key);
      if(!name||seen.has(key))return [];
      if(!appearance)return [];
      seen.add(key);return [{key,name,year:Math.floor(date/10000),place,appearance,sex}];
    });
  }
  return {meet,live,story,letters,entries,met,familiar};
})();
