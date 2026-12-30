/* Only explicit transcriptions belong in @world. Register before visiting a
   room so a phone and a distant laptop see the same read-only collection. */
'use strict';
window.FarmWorldText=(()=>{
  const entries=new Map();
  const straight=s=>s.replace(/[‘’]/g,"'").replace(/[“”]/g,'"');
  // Aliases refer to one directory. Never duplicate its hits or follow
  // paths out to a device, a notebook, or the application bundle.
  function resolve(path){
    let p='/'+path.trim().replace(/^@world(?=\/|$)/i,'').split('/').filter(Boolean).join('/');
    p=p.replace(/^\/us\/nc\/(ilm|wilmington)(?=\/|$)/i,'/US/NC/Wilmington');
    return p.replace(/^(?:\/US\/NC\/Wilmington)?\/(?:3102[- ]Scarborough|Susie (?:and|&) Mark)(?=\/|$)/i,
      '/US/NC/Wilmington/Susie and Mark');
  }
  function register(path,text,{open}={}){
    const full=resolve(path),key=full.toLowerCase();
    if(entries.has(key))throw new Error('Duplicate world file '+full);
    entries.set(key,{path:full,text,open});
  }
  function files(){
    return Array.from(entries.values(),({path,text})=>({path:path.slice(1),text}));
  }
  function search(query='',{ignoreCase=false,path='/'}={}){
    const norm=s=>ignoreCase?straight(s).toLowerCase():straight(s);
    const needle=norm(query),scope=resolve(path).toLowerCase(),matches=[];
    for(const [key,entry] of entries){
      if(scope!=='/'&&key!==scope&&!key.startsWith(scope+'/'))continue;
      entry.text.split(/\r?\n/).forEach((line,i)=>{
        if(!line)return;
        const offset=norm(line).indexOf(needle);
        if(offset>=0)matches.push({path:entry.path,line,number:i+1,offset,open:entry.open});
      });
    }
    return matches;
  }
  return {register,files,resolve,search,straight};
})();
