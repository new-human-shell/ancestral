/* One clock at the house, even when the two phones travel separately.
   The private time-machine preview is applied by FarmDay after this clock. */
'use strict';
window.FarmWorld=(()=>{
  let offset=0,format,minute,wall;
  const stamp=id=>'ancestral.lastWalk.'+id;
  const book=id=>'ancestral.stars.'+id;
  function now(){
    if(!window.FarmTogether?.worldId?.())return;
    const instant=Date.now()+offset,key=Math.floor(instant/60000);
    if(minute!==key){
      try{
        format??=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',hourCycle:'h23',
          year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'});
        const part=Object.fromEntries(format.formatToParts(instant).map(p=>[p.type,Number(p.value)]));
        wall=new Date(part.year,part.month-1,part.day,part.hour,part.minute);
        minute=key;
      }catch{return new Date(instant);}
    }
    return new Date(wall);
  }
  function clock(server){
    if(Number.isSafeInteger(server))offset=server-Date.now();
  }
  function mark(id){
    try{localStorage.setItem(stamp(id),String(Date.now()));}catch{}
  }
  function resume(id,role){
    let away=false;
    try{away=Date.now()-Number(localStorage.getItem(stamp(id)))>=8000;}catch{}
    mark(id);
    if(away)FarmGame.takeTurn(role);
  }
  function remember(id,entries){
    try{localStorage.setItem(book(id),JSON.stringify(entries.filter(e=>e.agreed)));}catch{}
  }
  function read(id){
    try{
      const saved=JSON.parse(localStorage.getItem(book(id)));
      if(Array.isArray(saved))return saved;
    }catch{}
    return [];
  }
  function forget(id){
    offset=0;
    try{localStorage.removeItem(book(id));localStorage.removeItem(stamp(id));}catch{}
    FarmSharedYard.leave(id);
  }
  // An itinerary is anchored to an instant, even when the device and
  // the shared house display different civil clocks.
  const instant=()=>Date.now()+(window.FarmTogether?.worldId?.()?offset:0);
  return {now,instant,clock,mark,resume,remember,read,forget};
})();
