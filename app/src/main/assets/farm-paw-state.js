/* Doctor’s Other Morning • A philosophy film in eight double exposures.
   All of the film, including rewinds, belongs to this profile. Stories in
   the darkroom can look at discoveries, never change a neighbour's save. */
'use strict';
window.FarmPawState=(()=>{
  const storage='otherMorning',length=8,limit=160;
  const count=n=>Array.from({length:n},(_,i)=>i);
  const cuts=['A','B','AB'];
  const key=(i,mode=0)=>String(i)+cuts[mode];
  const legal=(i,mode=0)=>Number.isInteger(i)&&i>=0&&i<length&&[0,1,2].includes(mode);
  const fresh=()=>({clips:{},notes:{},outtakes:{},visits:{},lists:{},dreams:{},endings:{},studio:{},tick:0});
  function read(){
    const p=FarmLife.get(storage,null),s=fresh();
    if(p&&typeof p==='object'){
      for(const [k,v] of Object.entries(p)){
        if(Object.hasOwn(s,k)&&k!=='tick'&&(!v||typeof v!=='object'||Array.isArray(v)))continue;
        s[k]=v;
      }
    }
    return s;
  }
  function write(s){
    s.tick=(s.tick||0)+1;
    FarmLife.set(storage,s);
    return s;
  }
  const event=(k,line)=>FarmLife.event('paw-'+k,line);
  const youngest=()=>window.FarmYears?.age?.()||3;
  function echoes(){
    const books=FarmLife.get('books',{}),forest=FarmLife.get('quietForest',{}),leaf=books.fold?.paths?.morning;
    const got=k=>FarmLife.get('discoveries',[]).includes(k);
    return {years:youngest(),cups:!!(got('book-two-cups')||books.radical?.guest||books.radical?.cups===2),
      seen:!!(books.radical?.seen||books.radical?.done),miss:books.radical?.dawn>1||leaf?.missed,
      frame:books.fold?.frame||leaf?.frame||'',loan:forest.loan,returned:!!forest.returned,
      answers:count(3).map(i=>forest.answers?.[i]?.answer),hair:!!forest.paws,guest:forest.guest};
  }
  function clip(s,i,m){
    const c=s.clips[key(i,m)];
    return c&&typeof c.film==='string'?c:{film:''};
  }
  const finished=(s,i,m)=>!!clip(s,i,m).best;
  const paired=(s,i)=>finished(s,i,0)&&finished(s,i,1);
  const seen=(s,i)=>finished(s,i,0)||finished(s,i,1);
  const watched=s=>count(length).filter(i=>seen(s,i));
  const marked=s=>count(length).filter(i=>s.notes[i]);
  const prints=s=>count(length).filter(i=>s.outtakes[i]);
  const doubles=s=>count(length).filter(i=>finished(s,i,2));
  const both=s=>count(length).filter(i=>paired(s,i));
  const endings=s=>count(3).filter(i=>s.endings[i]);
  function open(s,i,m=0){
    if(!legal(i,m))return false;
    if(m===2)return paired(s,i);
    if(seen(s,i)||i===0)return true;
    if(i<4)return !!s.notes[0];
    if(i<7)return marked(s).length>=3;
    return marked(s).length>=6;
  }
  function next(s){
    const p=marked(s);
    for(const i of watched(s))if(!s.notes[i])return i;
    if(s.active&&open(s,s.active.i,s.active.m)&&!finished(s,s.active.i,s.active.m))return s.active.i;
    if(s.notes[7]&&!endings(s).length)return -1;
    for(const i of count(length))if(open(s,i)&&!p.includes(i))return i;
    for(const i of count(length))if(!paired(s,i)||!finished(s,i,2))return i;
    return -1;
  }
  function annotate(s,i,choice,from){
    if(!legal(i,from)||!finished(s,i,from)||![0,1].includes(choice))return;
    const old=s.notes[i];
    s.notes[i]={choice,from,first:old?.first??choice,changed:!!old&&(old.changed||old.choice!==choice)};
    write(s);
    if(i===0)event('second','Doctor held a spare cup steady with both front paws. Jing turned the first photograph over.');
    if(i===7)event('camera','In a picture of an empty room we found the place a photographer must have stood.');
  }
  function end(s,n){
    if(!s.notes[7]||![0,1,2].includes(n))return;
    const prev=s.endings[n];
    s.endings[n]={print:count(length).map(i=>s.notes[i]?.choice??null),visits:(prev?.visits||0)+1};
    s.last=n;
    write(s);
    event('supper','Jing showed her film in the reading room. The most important part happened after the projector went off.');
  }
  function save(s,i,m,film,boards,action,future=''){
    const k=key(i,m),old=clip(s,i,m),win=boards.every(s=>s.done);
    const keep={...old,film,future};
    if(win){
      keep.best=!old.best||old.best.length>film.length?film:old.best;
      keep.print=film;
      if(action==='take')keep.views=(keep.views||0)+1;
    }
    s.clips[k]=keep;
    s.active={i,m};
    if(boards.some(board=>board.secret)&&!s.outtakes[i])s.outtakes[i]={m,film};
    write(s);
    if(i===0&&win)event('first','I took a part in Jing’s new film. The part is a cat.');
    if(doubles(s).length===length)event('both','One route through two mornings, eight times over. Doctor found an answer that works either way.');
    if(prints(s).length===length)event('tails','I saw what Doctor did whenever the camera turned away.');
  }
  function summary(s=read()){
    return {entered:!!s.opened,seen:watched(s).length,notes:marked(s).length,both:both(s).length,
      doubles:doubles(s).length,tails:prints(s).length,finished:!!endings(s).length,ending:s.last};
  }
  return {read,write,count,length,key,cuts,limit,legal,event,echoes,clip,finished,paired,seen,watched,marked,prints,doubles,
    both,endings,open,next,annotate,end,save,summary};
})();
