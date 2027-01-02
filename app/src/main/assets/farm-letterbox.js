/* A deliberately small, readable interchange file. Only story objects that a
   person explicitly selects may leave the device. Imports add to the archive.
   They cannot replace a household, send mail, run commands or request URLs. */
'use strict';
window.FarmLetterbox=(()=>{
  const {get,set,text,show,scene,fine}=FarmPage;
  const types={atlasPages:'Walkable places',letters:'Letters to Luna',drawings:'Drawings',roll:'Photographs in the game',keptWords:'Words on the tape sleeve',lines:'In our own words',flowers:'Pressed flowers and their notes',reels:'Projector films'};
  const ages=[3,5,8,15,28];
  const back=['‹ High shelf','save-world'];
  const limit=1800000;
  function requireThat(ok){if(!ok)throw new Error('Invalid keepsake');}
  function string(v,max){requireThat(typeof v==='string'&&v.length<=max);return v;}
  function one(v,values){requireThat(values.includes(v));return v;}
  const year=n=>one(n,ages);
  function clean(kind,x){
    if(kind==='atlasPages'){
      // Deliberately omit source, IDs, notes and all visit metadata. Imported
      // rooms receive a local UUID and can never point into someone else's map.
      requireThat(x&&typeof x.title==='string'&&x.title.trim()&&typeof x.where==='string');
      const q=FarmAtlas.clean(x);delete q.source;
      requireThat(q.where===x.where&&q.title);
      return q;
    }
    if(kind==='keptWords')return string(x,40);
    if(kind==='lines')return {k:one(x.k,Object.keys(FarmLife.names)),when:one(x.when,['Any time','Morning','Evening','In bed']),s:string(x.s,500)};
    if(kind==='flowers'){
      requireThat(Number.isSafeInteger(x.day)&&Math.abs(x.day)<=100000000);
      const v={age:year(x.age),day:x.day,kind:one(x.kind,['poppy','daisy','lupine','rosemary','sunflower'])};
      for(const key of ['line','later'])if(Object.hasOwn(x,key))v[key]=string(x[key],400);
      return v;
    }
    if(kind==='reels'){
      requireThat(Array.isArray(x.frames)&&x.frames.length>=2&&x.frames.length<=8);
      const frames=x.frames.map(f=>{
        requireThat(Array.isArray(f)&&f.length===2);
        return [one(f[0],[0,1,2]),one(f[1],[0,1,2,3])];
      });
      return {title:string(x.title,55),by:string(x.by,64),who:one(x.who,[0,1,2]),frames};
    }
    const date=string(x.date,48);
    if(kind==='letters'){
      requireThat(x.from<x.to);
      return {...FarmYears.attachments(x),author:string(x.author,35),date,from:year(x.from),to:year(x.to),location:one(x.location,['book','fridge','shelf','car']),body:string(x.body,6000)};
    }
    const age=year(x.age),caption=string(x.caption,140);
    if(kind==='drawings'){
      requireThat(/^[0-7]{1536}$/.test(string(x.cells,1536)));
      return {cells:x.cells,caption,age,date};
    }
    // Fixed-size in-game frames only. Never pass a borrowed file path or
    // contact ID to the map. Imported pictures are prints, not travel links.
    requireThat(/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(string(x.src,110000)));
    const raw=atob(x.src.slice(22)),header=raw.slice(0,24);
    requireThat(header.length===24&&btoa(header)==='iVBORw0KGgoAAAANSUhEUgAAAIgAAABs');
    return {src:x.src,caption,date,age,title:string(x.title,150),hour:string(x.hour,48),friends:[],printOnly:true};
  }
  function collect(){
    const lines=Object.keys(FarmLife.names).flatMap(k=>get('told.'+k,[]).map(({when,s})=>({k,when,s})));
    return {atlasPages:get('atlasPages',[]).filter(v=>!v.stored),letters:get('letters',[]),drawings:get('drawings',[]),roll:get('roll',[]),keptWords:get('keptWords',[]),lines,
      flowers:FarmElsewhere.ui.get('gardenVisits',[]),reels:get('reels',[])};
  }
  function label(k,v){
    if(k==='atlasPages')return [v.title,v.year,v.who].filter(Boolean).join(' · ');
    if(k==='flowers')return 'Luna at '+v.age+' · '+v.kind+' · '+new Date(v.day*86400000).toISOString().slice(0,10)+(v.line?' · '+v.line.slice(0,48):'')+(v.later?' · includes a later note':'');
    if(k==='reels')return v.title+' · '+v.by;
    return k==='keptWords'?v:k==='lines'?FarmLife.names[v.k]+' · '+v.s.slice(0,60):
      k==='letters'?v.author+' · '+v.date+' · '+v.body.slice(0,48):v.date+' · '+(v.caption||v.title);
  }
  function box(){
    if(!FarmLife.household||FarmLife.visiting)return;
    const all=collect(),rows=[];
    for(const k of Object.keys(types)){
      if(all[k].length)rows.push('<h3>'+types[k]+'</h3>');
      all[k].forEach((v,i)=>rows.push('<label class="keepsake-row"><input type="checkbox" data-list="'+k+'" value="'+i+'"><span>'+esc(label(k,v))+'</span></label>'));
    }
    const notice=all.atlasPages.length?fine('Places include the person, their words, object, details and ritual. The original description, notes and visits stay here.'):'';
    const root=show('For another day',notice+fine('Choose the pieces to keep. The file is readable by anyone with a copy, including sealed letters. Selected letters include any photo and voice note inside. Your mailbox and contacts stay private.')+
      (rows.join('')||text('Your first letters, drawings and photographs will appear here.')),[
      rows.length&&['Save selected pieces as a file',()=>{
        const data={ancestralKeepsakes:1};let count=0;
        for(const el of root.querySelectorAll('input:checked')){
          const k=el.dataset.list;
          (data[k]??=[]).push(clean(k,all[k][+el.value]));count++;
        }
        if(!count)return toast('Choose something to put in the envelope.');
        const raw=JSON.stringify(data,null,2);
        if(new Blob([raw]).size>limit)return toast('Choose fewer pieces for this file.');
        if(window.AncestralNative?.exportBackup)window.AncestralNative.exportBackup(raw);
        else{
          const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
          a.download='ancestral-keepsakes.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
        }
      },'export','ancestral-keepsakes.json'],
      ['Open a keepsake file',()=>window.AncestralNative?.importBackup?window.AncestralNative.importBackup():document.querySelector('#backup-file').click(),'import'],
      back],'letterbox');
  }
  function receive(data){
    if(!FarmGame.isOpen()||!FarmLife.household||FarmLife.visiting)return toast('Open Keepsakes in the family game first.');
    const here=collect(),additions={};let count=0;
    try{
      for(const k of Object.keys(types)){
        if(!Object.hasOwn(data,k))continue;
        requireThat(Array.isArray(data[k])&&data[k].length<=500);
        const known=new Set(here[k].map(v=>JSON.stringify(clean(k,v))));
        for(const raw of data[k]){
          const v=clean(k,raw),signature=JSON.stringify(v);
          if(known.has(signature))continue;
          known.add(signature);count++;
          (additions[k]??=[]).push(v);
        }
      }
    }catch{return toast('One of these keepsakes is unreadable. Nothing changed.');}
    if(!count)return toast('No new pieces in this file.');
    if(here.drawings.length+(additions.drawings?.length||0)>24||here.roll.length+(additions.roll?.length||0)>12)
      return scene('A full album','Keep the file. There’s no room for these pictures without losing an earlier one.',[['Close',closeModal]]);
    if(additions.reels&&here.reels.length+additions.reels.length>12)
      return scene('The case is full','The projector case holds twelve films. Nothing changed.',[['Close',closeModal]]);
    if(additions.keptWords&&here.keptWords.length+additions.keptWords.length>FarmLife.limits.words)
      return scene('A full sleeve','There’s no room on the tape sleeve for that many new words. Keep the file. Nothing changed.',[['Close',closeModal]]);
    if(additions.lines)for(const k of new Set(additions.lines.map(x=>x.k))){
      const extra=additions.lines.filter(x=>x.k===k).length;
      if(get('told.'+k,[]).length+extra>FarmLife.limits.lines)
        return scene('Full pages',FarmLife.names[k]+' has too many lines to fit. Make room under “In our own words”, then open the file again. Nothing changed.',[['Close',closeModal]]);
    }
    const lines=Object.entries(additions).map(([k,rows])=>types[k]+' · '+rows.length);
    show('Add these to my story?',text(lines.join('\n'))+fine('These will join the pieces on this device. You can return to the previous story with Undo on the high shelf.'),[
      ['Add to this story',()=>{
        if(!FarmLife.snapshot('undo',true))return;
        const changes={};
        for(const [k,values] of Object.entries(additions)){
          if(k==='lines'){
            for(const {k:who,s,when} of values){
              const key='told.'+who;
              (changes[key]??=[...get(key,[])]).push({s,when});
            }
          }else if(k==='atlasPages'){
            const copies=values.map(q=>({...q,source:'',stored:false,created:FarmLife.today(),id:uid().replace(/[^a-zA-Z0-9_-]/g,'').slice(0,50)}));
            changes.atlasPages=[...copies,...get('atlasPages',[])];
          }else if(k==='flowers'){
            // A second writer can add a note on another device. Keep both
            // versions as separate pages if they differ, never overwrite one.
            changes.elsewhere={...get('elsewhere',{}),gardenVisits:[...here.flowers,...values]};
          }else if(k==='letters'||k==='reels')changes[k]=[...here[k],...values];
          else changes[k]=[...values,...here[k]];
        }
        if(changes.drawings)changes.art=true;
        if(FarmLife.merge(changes))scene('On the shelf','All the pieces fit.',[
          changes.atlasPages&&['Walk into a place','atlas','places'],
          changes.reels&&['Open the projector case','seminar','projector'],
          changes.elsewhere&&['Visit the garden','garden','garden'],
          changes.letters&&['See the letters','capsule'],changes.roll&&['See the album','roll'],
          changes.drawings&&['See the drawings','gallery'],changes.keptWords&&['See the tape sleeve','recording'],back]);
      },'add'],['Cancel',closeModal]]);
  }
  FarmLife.register({'letterbox':box});
  return {receive};
})();
