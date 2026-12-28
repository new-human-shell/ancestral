/* Single deterministic turn model for the game, the editing table,
   playback and the route finder. The only record needed is a row of
   seven possible actions. No collision or movement uses a wall clock. */
'use strict';
window.FarmPawModel=(()=>{
  const T=FarmPawStages,S=FarmPawState;
  const delta={l:-1,r:1,u:7,d:-7};
  const order='plrudwm',ways='lrud',valid=/^[plrudwm]*$/;
  const names={p:'Paw',l:'Left',r:'Right',u:'Up',d:'Down',w:'Wait',m:'Call'};
  const icons={p:'✦',l:'←',r:'→',u:'↑',d:'↓',w:'◷',m:'♪'};
  const glyphs=str=>Array.from(str,k=>icons[k]).join(' ');
  const clean=str=>typeof str==='string'&&valid.test(str)?str.slice(0,S.limit):'';
  const bays=['left end','second bay','third bay','middle','fifth bay','sixth bay','right end'];
  const place=c=>['floor','shelf','roof'][T.level(c)]+' · '+bays[T.xs(c)];
  const clone=s=>({...s});
  const initial=g=>({...g.seed,done:0,secret:0,line:'',face:1});
  function next(g,s,k){
    if(s.done)return -1;
    const special=g.move?.(s,k);
    if(special!==undefined)return special;
    const a=s.c,v=a+delta[k];
    if(!g.floor.includes(v)||g.block?.(s,a,v))return -1;
    if(k==='l'||k==='r')return T.level(a)===T.level(v)?v:-1;
    if(k==='u'||k==='d')return g.stairs.includes(Math.min(a,v))?v:-1;
    return -1;
  }
  function can(g,s,k){
    if(s.done)return false;
    if(k==='m'||k==='w')return true;
    if(k==='p')return !!g.paw(s);
    return next(g,s,k)>=0;
  }
  function advance(g,old,k){
    if(old.done)return old;
    const s=clone(old);
    let line='';
    if(g.secret&&old.c===g.secret[0]&&k===g.secret[1])s.secret=1;
    if(ways.includes(k)){
      s.c=next(g,old,k);
      if(k==='l'||k==='r')s.face=k==='l'?-1:1;
      line=g.enter?.(s,old.c,k);
    }else if(k==='p')line=g.press(s);
    else if(k==='m')line=g.call?.(s);
    const tick=!s.done&&g.tick?.(s,old,k);
    s.line=tick||line||(k==='m'?'A very small noise. Two ears wait for a reply.':'');
    if(s.secret&&!old.secret)s.line='A curl of film falls out. There’s an outtake in the biscuit tin.';
    return s;
  }
  const group=(i,m)=>m===2?[T.spec(i),T.spec(i,1)]:[T.spec(i,m)];
  function shoot(specs,boards,k){
    if(!k||k.length!==1||!order.includes(k))return null;
    const yes=boards.map((v,j)=>can(specs[j],v,k));
    if(!yes.some(Boolean))return null;
    return boards.map((v,j)=>advance(specs[j],v,yes[j]?k:'w'));
  }
  function run(specs,commands=''){
    let boards=specs.map(initial);
    let film='';
    for(const k of clean(commands)){
      const newBoards=shoot(specs,boards,k);
      if(!newBoards)break;
      boards=newBoards;
      film+=k;
    }
    return {boards,film};
  }
  function transfer(specs,commands){
    let boards=specs.map(initial);
    let film='',changes=0,difference=-1;
    for(const k of clean(commands)){
      const next=shoot(specs,boards,k);
      if(next){
        boards=next;
        film+=k;
      }else{
        const wait=shoot(specs,boards,'w');
        if(!wait)break;
        if(difference<0)difference=film.length;
        film+='w';boards=wait;changes++;
      }
    }
    return {boards,film,changes,difference};
  }
  const all=boards=>boards.every(s=>s.done);
  // Static key fields come from the seed. Face, subtitles and outtakes
  // never affect the next move and never belong in a search key.
  function index(specs,secret=false){
    const fields=specs.map(g=>Object.keys(g.seed));
    return boards=>{
      let out='';
      for(let j=0;j<boards.length;j++){
        const s=boards[j];
        if(secret)out+=s.secret?'y':'n';
        if(s.done){out+='#';continue;}
        out+='.';
        const keys=fields[j];
        for(let k=0;k<keys.length;k++){
          const value=s[keys[k]];
          if(Array.isArray(value)){
            for(let h=0;h<value.length;h++)out+=String.fromCharCode(64+value[h]);
          }else out+=String.fromCharCode(64+value);
        }
      }
      return out;
    };
  }
  function search(specs,boards,goal=all,limit=48000,secret=false,keys=order){
    if(goal(boards))return {path:'',visits:0};
    const id=index(specs,secret),seen=new Set([id(boards)]);
    const q=[{b:boards,p:''}];
    for(let j=0;j<q.length&&seen.size<=limit;j++){
      const node=q[j];
      q[j]=null;
      const g=specs[0],a=node.b[0];
      const scripted=!secret&&goal===all&&keys===order;
      const sequence=scripted&&specs.length===1&&g.sequence?g.sequence(a):
        scripted&&g.i===2?'wplrdum':keys;
      for(let i=0;i<sequence.length;i++){
        const k=sequence[i],b=shoot(specs,node.b,k);
        if(!b)continue;
        if(goal(b))return {path:node.p+k,visits:seen.size};
        const tag=id(b);
        if(seen.has(tag))continue;
        seen.add(tag);q.push({b,p:node.p+k});
      }
    }
    return {path:null,visits:seen.size};
  }
  function seek(specs,boards,index,c){
    const g=specs[index],s=boards[index];
    if(s.done)return '';
    if(s.c===c)return can(g,s,'p')?'p':'';
    return search(specs,boards,b=>b[index].c===c,3200,false,'lrudw').path||'';
  }
  function steps(specs,boards,bonus=false){
    const goal=bonus?b=>b.some(v=>v.secret):all;
    const quick=search(specs,boards,goal,7000,bonus);
    if(quick.path!==null||specs.length===1)return quick;
    // In a double projection, once a camera clicks its strip freezes.
    // This gives a second finite route even for a very long reel.
    let v=boards,path='';
    for(let j=0;j<specs.length;j++){
      if(goal(v))break;
      if(v[j].done)continue;
      const one=search([specs[j]],[v[j]],goal,16000,bonus);
      if(one.path===null)continue;
      path+=one.path;
      for(const k of one.path)v=shoot(specs,v,k);
    }
    return {path:goal(v)?path:null,visits:quick.visits};
  }
  return {delta,order,ways,names,icons,glyphs,clean,place,initial,next,can,group,shoot,run,transfer,all,index,search,seek,steps};
})();
