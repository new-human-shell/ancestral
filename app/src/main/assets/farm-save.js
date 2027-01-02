// A portable checkpoint of the game, never a dump of device storage.
// Keys are computed here, not taken from the file. The combined export is an explicit choice.
'use strict';
window.FarmSave=(()=>{
  const {show,text,fine}=FarmPage, limit=2000000, fields=['story','coins','pantry','refill'];
  const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const fits=s=>new Blob([s]).size<=limit;
  const canUse=()=>FarmGame.isOpen()&&!FarmLife.visiting;
  const cancel=()=>FarmNavigation.pop()||menu();
  let undo=null;
  function menu(){
    if(!canUse())return toast('Return to your farm to save or load a game.');
    show('Save / load game',text(FarmGame.inspect().place+' · '+FarmPocket.date()),[
      ['Back up game & family',()=>write(true),'export-both','One private file with your world, family profiles, notes, ideas and tasks.'],
      ['Save game only',()=>write(),'export-game','Includes your journal and pictures. Keep the file private.'],
      ['Load from a file',()=>native?.importBackup?native.importBackup():$('#backup-file').click(),'import-game','Choose a file to preview first.'],
      undo&&['Undo last load',()=>confirmUndo(),'undo-load','Available until you close the game.'],
      ['Save on this device','save-world','shelves','Keep up to three copies of your story.']],'transfer');
  }
  function keys(p){
    const id=JSON.stringify([p.id,p.name]);
    return {book:FarmLife.keyFor(p),friends:'ancestral.pixel.friends.'+id,career:'ancestral.pixel.career.'+id,mail:'ancestral.pixel.mail.'+FarmDay.role(p)};
  }
  function supplies(farm){
    const clean=Homestead.normalized(farm,[])||{};
    return Object.fromEntries(fields.filter(k=>k in clean).map(k=>[k,clean[k]]));
  }
  function portableBook(){
    const book=FarmLife.copy();
    for(const p of Object.values(book.visitsByAge||{})){
      if(!object(p))continue;
      if(p.house?.startsWith('kin:')){p.house=null;p.label='The farm';}
      else if(p.house==='home')p.label='Home';
    }
    for(const pic of book.roll||[]){
      if(pic.house?.startsWith('kin:')){pic.house=null;pic.title='The farm';pic.printOnly=true;}
      else if(pic.house==='home')pic.title='Home';
      // Keep the image and caption. A list of bystanders is device-specific.
      pic.friends=[];
    }
    return book;
  }
  function point(){
    const p=FarmDay.position();
    // Never use the name/id of a private household as the transfer address.
    delete p.label;
    if(p.house!=='home'&&p.house!=='story:parents')p.house=null;
    return p;
  }
  // Detect incomplete copies and accidental edits. This is not authentication.
  function check(data){
    const s=JSON.stringify(data);
    let n=0;
    for(let i=0;i<s.length;i++)n=(Math.imul(n,31)+s.charCodeAt(i))>>>0;
    return n;
  }
  function write(both=false){
    if(!canUse())return;
    try{
      const p=FarmLife.profile,k=keys(p),book=portableBook();
      const get=id=>JSON.parse(localStorage.getItem(k[id])||'null');
      const data={at:new Date().toISOString(),role:FarmLife.role,story:!!p.story,point:point(),
        book,friends:get('friends'),career:get('career'),mail:get('mail'),bed:FarmNight.bedState(),farm:supplies(state.farm)};
      if(both)data.family=state;
      const json=JSON.stringify({ancestralGame:1,data,check:check(data)});
      if(!fits(json))return toast('This game exceeds the 2 MB file limit. Use a local shelf for now.');
      if(native?.exportBackup)return native.exportBackup(json);
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));
      a.download='ancestral-game.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    }catch{toast('Couldn’t prepare the game file. Your progress is still here.');}
  }
  function safe(x,depth=0){
    if(depth>64)return false;
    if(!x||typeof x!=='object')return typeof x!=='number'||Number.isFinite(x);
    return Object.keys(x).every(k=>!['__proto__','prototype','constructor'].includes(k)&&safe(x[k],depth+1));
  }
  function valid(file){
    if(file?.ancestralGame!==1||!object(file.data)||!safe(file)||!fits(JSON.stringify(file)))return false;
    const d=file.data,p=d.point,b=d.book;
    const night=x=>x===null||(object(x)&&typeof x.inBed==='boolean'&&/^(story-)?home-/.test(x.night));
    return file.check===check(d)&&Number.isFinite(Date.parse(d.at))&&typeof d.story==='boolean'&&
      (d.role===''||Object.hasOwn(FarmLife.names,d.role))&&object(d.farm)&&object(d.bed)&&night(d.bed.saved)&&night(d.bed.preview)&&
      [d.mail,d.friends,d.career].every(x=>x===null||object(x))&&
      object(b)&&(!('age' in b)||[3,5,8,15,28].includes(b.age))&&
      ['journal','discoveries','letters'].every(k=>!(k in b)||Array.isArray(b[k]))&&
      object(p)&&['inside','outside'].includes(p.scene)&&typeof p.map==='string'&&/^[a-zA-Z0-9:_-]{1,100}$/.test(p.map)&&
      [null,'home','story:parents'].includes(p.house)&&['left','right','up','down'].includes(p.face)&&
      [p.x,p.y].every(n=>Number.isFinite(n)&&Math.abs(n)<1000000)&&
      (p.preview===null||Number.isInteger(p.preview)&&p.preview>=0&&p.preview<1440)&&
      (p.previewDate===null||/^\d{4}-\d\d-\d\d$/.test(p.previewDate)&&Number.isFinite(Date.parse(p.previewDate)));
  }
  function receive(file){
    if(!canUse()||!valid(file))return toast('Choose an intact Ancestral game file. Nothing was changed.');
    const d=file.data,name=FarmLife.names[d.role]||'Your farm';
    let family;
    if(Object.hasOwn(d,'family')){
      try{family=normalize(d.family);}catch{return toast('Invalid family data. Nothing was changed.');}
    }
    show(family?'Restore game & family?':'Load this game?',text(name+' · '+new Date(d.at).toLocaleString()+'\n'+(d.book.journal||[]).length+' journal entries · Luna at '+(d.book.age||3))+
      (family?text('Also replaces family profiles, private notes, ideas and tasks with the copy for '+family.profile.name+' ('+family.members.length+' family members).'):'')+
      fine('This replaces your saved game on this device. You can undo it until you close the game. Only load files you trust.'),[
      ['Load game',()=>load(d,family),'confirm-load'],['Cancel',cancel,'cancel-load']],'transfer-confirm');
  }
  function place(p){
    FarmDay.restoreClock(p);
    FarmLife.invalidate();
    Homestead.open({restoring:true});
    // A holiday visit can create the parents’ house even on a fresh farm.
    // Reopen it before placing the player back on the saved floor.
    if(p.house==='story:parents'&&['parents','parents-up','parents-loft','parents-yard'].includes(p.map))
      FarmGame.visitParents();
    if(!FarmGame.inspect().asleep&&!FarmGame.standWhere(p)){
      FarmGame.goHome();FarmGame.note('That room has changed. Welcome home.',5);
    }
  }
  function restore(snapshot){
    for(const [key,raw] of snapshot.entries)localStorage.removeItem(key);
    for(const [key,raw] of snapshot.entries)if(raw!==null)localStorage.setItem(key,raw);
    FarmNight.resumeBed(snapshot.bed);
    if(snapshot.family){
      state=snapshot.family;
      if(!save())throw Error('Family storage unavailable');
    }else updateFarm(snapshot.farm);
    place(snapshot.point);
  }
  function updateFarm(next){
    if(JSON.stringify(supplies(state.farm))===JSON.stringify(next))return;
    const old=state.farm,farm={version:1,...old};
    for(const k of fields)delete farm[k];
    state.farm={...farm,...next};
    if(!save()){state.farm=old;throw Error('Family storage unavailable');}
  }
  function capture(keyList){
    return {entries:keyList.map(k=>[k,localStorage.getItem(k)]),farm:supplies(state.farm),
      point:FarmDay.position(),bed:FarmNight.bedState()};
  }
  function transaction(keyList,run,success,both=false){
    if(!canUse())return;
    let prior;
    try{
      prior=capture(keyList);
      if(both)prior.family=structuredClone(state);
      run();success(prior);
    }catch{
      try{if(prior)restore(prior);}
      catch{return toast('Storage is full. Check device storage before loading again.');}
      toast('Couldn’t load that game. Kept the previous journey.');
    }
  }
  function load(d,family){
    // A fresh install can play a named role without creating a real contact.
    const profile=family?.profile||state.profile;
    const role=d.role&&(d.story||FarmDay.role(profile)!==d.role)?d.role:'';
    const k=keys(role?Homestead.actor(role):profile);
    transaction([...Object.values(k),Homestead.storyKey],()=>{
      for(const [id,key] of Object.entries(k)){
        if(d[id]===null)localStorage.removeItem(key);
        else localStorage.setItem(key,JSON.stringify(d[id]));
      }
      if(role)localStorage.setItem(Homestead.storyKey,'file:'+role);
      else localStorage.removeItem(Homestead.storyKey);
      FarmNight.resumeBed(d.bed);
      if(family){
        state=family;
        if(!save())throw Error('Family storage unavailable');
      }
      updateFarm(supplies({version:1,...d.farm}));
      place(d.point);
    },prior=>{undo=prior;toast('Game loaded. Undo is on the save page.');},!!family);
  }
  function confirmUndo(){
    show('Undo the last load?',text('You’ll lose any progress since you loaded this game.'),[
      ['Undo load',()=>transaction(undo.entries.map(([k])=>k),()=>restore(undo),()=>{undo=null;toast('Previous game restored.');},!!undo.family),'confirm-undo'],
      ['Cancel',cancel,'cancel']],'transfer-confirm');
  }
  FarmLife.register({transfer:menu});
  return {menu,receive,combined:()=>write(true)};
})();
