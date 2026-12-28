/* A rescue in three strokes. Ordinary strokes alone must always be
   sufficient. The crew can also work the rope and the wind for free.
   All of this is deterministic. Save an unfinished crossing verbatim. */
'use strict';
window.FarmSkyWake=(()=>{
  const W=9,H=6,N=W*H;
  const dir={w:-1,e:1,n:-W,s:W,o:0};
  const arrows={w:'←',e:'→',n:'↑',s:'↓',o:'·'};
  const words={w:'Left',e:'Right',n:'Up',s:'Down',o:'Wait'};
  const X=i=>i%W,Y=i=>Math.floor(i/W),key=(x,y)=>x+W*y;
  const taxi=(i,j)=>Math.abs(X(i)-X(j))+Math.abs(Y(i)-Y(j));
  const all=Array.from({length:N},(_,i)=>i);
  // Obstacles, cargo, a starting point and a way home. The marks
  // a..d form the teeth of the storm and bite in that order.
  const charts=[
    ['The laundry line','pegs','eewo',[
      '....a...D',
      '..#..#...',
      '..*.b..*.',
      '...#.....',
      '.P...c...',
      '.........']],
    ['School crossing','bells','nesw',[
      '.*..b..*.',
      '.##.a.##.',
      '...d.d...',
      '.b..#..c.',
      'P..#.#..D',
      '...c.a...']],
    ['Three strips of sky','reels','eeew',[
      '*..c#..*.',
      'b.#...#.a',
      'P.#.d.#.D',
      'c.#...#.b',
      '..#.*.#..',
      'd...#..ac']],
    ['The glass nursery','seeds','nsns',[
      '...P..a..',
      '#a.#.##.*',
      '..b..#..b',
      'c.#*.d.#.',
      '*.#.##..c',
      'd.....D..']],
    ['A flight of desks','slates','swwn',[
      'P#..*..#D',
      'a#.###.#d',
      'b..c#.b.c',
      'c.#...#.b',
      'd.#.#.#.a',
      '.*..#..*.']],
    ['A hole in the wind','kites','sewn',[
      '*..ab..D.',
      'c##..##.d',
      '..a#...b*',
      'b...#d#..',
      '.##c..#a.',
      '.P...*..c']],
    ['A tide of letters','pages','nswe',[
      '...*a...*',
      'b#c.##d#.',
      '.#.#.ca#d',
      '.#..D#.#.',
      'd#b.##c#b',
      '*...Pa..*']],
    ['At the mouth of the sky','weights','wnes',[
      '*..aDa..*',
      '#b##.##b#',
      '...c#c...',
      'a#d...d#c',
      '*##b.b##*',
      '...dPd...']],
    ['Inside the minute hand','pins','esenwnws',[
      '#*.a.a.*#',
      '*#b.#.b#*',
      '.a.cd.ca.',
      'b.#.D.#.b',
      'c.d.#.d.c',
      '.#*.P.*#.']]
  ];
  const maps=charts.map(([name,noun,tide,chart],index)=>{
    const cells=chart.join(''),s=i=>cells[i],items=all.filter(i=>s(i)==='*');
    const open=all.map(i=>s(i)!=='#');
    const storm='abcd'.split('').map(c=>all.filter(i=>s(i)===c));
    const dock=cells.indexOf('D'),start=cells.indexOf('P');
    const near=(i,j)=>j>=0&&j<N&&open[j]&&taxi(i,j)===1;
    const move=all.map(i=>Object.fromEntries(Object.entries(dir).map(([d,l])=>[d,near(i,i+l)?i+l:i])));
    return {name,noun,tide,index,chart,items,open,storm,dock,start,move,all:(1<<items.length)-1};
  });
  function begin(index,bonus=0){
    const ribs=5+Math.max(0,Math.min(3,bonus));
    return {index,i:maps[index].start,turn:0,mask:0,used:0,ribs,max:ribs,turns:0};
  }
  const map=q=>maps[q.index];
  const wake=q=>Math.floor(q.turn/3);
  const stage=q=>q.turn%3;
  const done=q=>q.ribs>0&&q.mask===map(q).all&&q.i===map(q).dock;
  const live=q=>q.ribs>0&&!done(q);
  const trouble=q=>q.clear?[]:map(q).storm[wake(q)%4];
  const left=q=>map(q).items.filter((_,j)=>!(q.mask&(1<<j)));
  function wind(q){
    if(q.hold)return 'o';
    const list=map(q).tide,c=list[wake(q)%list.length];
    return q.turns?({n:'s',s:'n',w:'e',e:'w',o:'o'})[c]:c;
  }
  function reach(q,i=q.i){
    const j=map(q).items.indexOf(i);
    if(j>=0)q.mask|=1<<j;
  }
  const tick=(q,field)=>{if(q[field])q[field]--;};
  // A third stroke into the harbor is safe, including just before a
  // breaking wave. Pickups count on either side of the drift.
  function stroke(q,d){
    if(!live(q)||!Object.hasOwn(dir,d))return;
    const m=map(q),i=m.move[q.i][d];
    if(i===q.i&&d!=='o')return;
    const z={...q,i};reach(z);
    if(done(z))return z;
    if(q.free){z.free=0;return z;}
    if(stage(q)===2){
      z.i=m.move[i][wind(q)];reach(z);
      if(!done(z)&&trouble(q).includes(z.i))z.ribs--;
      tick(z,'turns');tick(z,'hold');tick(z,'clear');
    }
    z.turn++;return z;
  }
  // Specials go between strokes. Each companion gets one, in any
  // order. A completed outing with that person gives a second use.
  const charge=(q,j)=>(q.used>>(2*j))&3;
  const aim=['draw','sail'];
  function trick(q,j,job,d='',times=1){
    if(!live(q)||j<0||j>2||charge(q,j)>=times)return;
    const m=map(q),z={...q,used:q.used+(1<<(2*j))};
    switch(job){
      case 'patch':if(z.ribs===z.max)return;z.ribs=Math.min(z.max,z.ribs+2);break;
      case 'hold':if(z.hold)return;z.hold=2;break;
      case 'turn':if(z.turns||z.hold)return;z.turns=2;break;
      case 'flash':if(z.clear)return;z.clear=2;break;
      case 'splice':if(z.free)return;z.free=1;break;
      case 'call':{
        const choices=left(q).filter(i=>taxi(i,q.i)<=2);
        if(!choices.length)return;
        reach(z,choices.sort((a,b)=>taxi(a,z.i)-taxi(b,z.i))[0]);break;
      }
      case 'draw':case 'sail':{
        if(!d||d==='o'||!Object.hasOwn(dir,d))return;
        if(job==='draw'){
          const v=q.i+dir[d]*2;
          if(!m.open[v]||taxi(v,q.i)!==2)return;
          z.i=v;reach(z);
        }else{
          let last;
          do{
            last=z.i;
            z.i=m.move[z.i][d];reach(z);
          }while(z.i!==last&&!done(z));
          if(z.i===q.i)return;
        }break;
      }
      default:return;
    }
    return z;
  }
  // Include the tide in the state hash. Search for a short safe
  // interval between two moorings. As a result a player can ask for
  // one stroke of help at any point, even in a replay on the last board.
  function plan(q,avoid=true){
    if(!live(q))return [];
    const m=map(q),period=m.tide.length*3;
    const queue=[{q}],seen=new Set();
    for(let n=0;n<queue.length;n++){
      const node=queue[n],v=node.q;
      if(done(v)||v.mask!==q.mask){
        const result=[];
        for(let p=node;p.prev;p=p.prev)result.push(p.d);
        return result.reverse();
      }
      const hash=((((((v.turn%period)*N+v.i)*3+(v.hold||0))*3+v.turns)*3+(v.clear||0))*2+(v.free||0));
      if(seen.has(hash))continue;
      seen.add(hash);
      for(let d of ['n','e','w','s','o']){
        const z=stroke(v,d);
        if(!z||z.ribs<=0||avoid&&z.ribs!==q.ribs)continue;
        queue.push({q:z,d,prev:node});
      }
    }
    return avoid?plan(q,false):[];
  }
  return {W,H,N,X,Y,key,taxi,dir,arrows,words,maps,begin,map,wake,stage,done,live,trouble,left,wind,stroke,charge,aim,trick,plan};
})();
