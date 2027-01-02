/* Shared phone inbox controls. The two providers keep their own messages,
   permissions and actions. */
'use strict';
window.FarmInbox=(()=>{
  function node(parent,tag,css,text){
    const element=document.createElement(tag);
    if(css)element.className=css;
    if(text!==undefined)element.textContent=text;
    parent?.append(element);
    return element;
  }
  function button(parent,text,click,css=''){
    const b=node(parent,'button',css,text);
    b.type='button';
    b.onclick=click;
    return b;
  }
  function when(at){
    if(!at)return '';
    const d=new Date(at);
    return d.toDateString()===new Date().toDateString()?d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):
      d.toLocaleDateString([],{month:'short',day:'numeric'});
  }
  function tabs(box,label,prefix,world,change){
    const tabs=node(box,'div','em-tabs');
    tabs.setAttribute('role','tablist');
    tabs.setAttribute('aria-label',label);
    for(const [key,name] of [['new','New World'],['old','Old World']]){
      const tab=button(tabs,name,()=>{
        if(world===key)return;
        change(key);
        box.querySelector('#'+prefix+'-'+key)?.focus({preventScroll:true});
      });
      tab.id=prefix+'-'+key;
      tab.setAttribute('role','tab');
      tab.setAttribute('aria-controls',prefix+'-messages');
      tab.setAttribute('aria-selected',String(world===key));
      tab.tabIndex=world===key?0:-1;
      tab.onkeydown=e=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
        e.preventDefault();
        const next=e.key==='Home'?'new':e.key==='End'?'old':world==='new'?'old':'new';
        if(world!==next)box.querySelector('#'+prefix+'-'+next).click();
      };
    }
    return tabs;
  }
  function star(parent,on,click){
    const b=button(parent,'',click,'em-star');
    b.setAttribute('aria-label',on?'Unstar':'Star');
    b.setAttribute('aria-pressed',String(!!on));
    return b;
  }
  // Drafts and pending messages belong only to this installation. Keep
  // them outside localStorage, exported saves and the shared family record.
  let database;
  async function privateStore(slot,value){
    if(!database)database=new Promise((resolve,reject)=>{
      const req=indexedDB.open('ancestral-private-inbox',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('private');
      req.onerror=()=>reject(req.error);
      req.onsuccess=()=>resolve(req.result);
    });
    const db=await database,write=arguments.length===2;
    return new Promise((resolve,reject)=>{
      const t=db.transaction('private',write?'readwrite':'readonly'),store=t.objectStore('private');
      const r=write?(value===null?store.delete(slot):store.put(value,slot)):store.get(slot);
      t.oncomplete=()=>resolve(r.result);
      t.onabort=()=>reject(t.error);
    });
  }
  return {node,button,when,tabs,star,privateStore};
})();
