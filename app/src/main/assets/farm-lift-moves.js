/* On three. Two castors, two people and a small upright. A turn
   sweeps a whole corner. A foot on the brass button holds the lift.
   Turning the brass key changes only this landing, never the town. */
'use strict';
window.FarmLiftMoves=(()=>{
  const labels=['Up','Right','Down','Left'];
  const low=['up','right','down','left'];
  const dx=[0,1,0,-1],dy=[-1,0,1,0];
  const alphabet='0123456789abcdefghij';
  const marked=b=>b.notes|b.coin;
  const dir=(b,from,to)=>to===from-b.w?0:to===from+1?1:to===from+b.w?2:3;
  const code=(n,use=false)=>alphabet[n+(use?10:0)];
  function read(grid,title='',backwards=false,red=false){
    const rows=grid.split('/'),w=rows[0].length,h=rows.length,land=rows.join(''),size=w*h;
    if(w<4||rows.some(s=>s.length!==w)||/[^.RBG#*+o@~:012X]/.test(land))throw Error('Bad landing '+title);
    const goal=[],bells=[],brass=[],timers=[];
    const bits=new Uint16Array(size);
    let notes=0,coin=0,penny=-1;
    for(let i=0;i<size;i++){
      const c=land[i];
      if(c==='G')goal.push(i);
      if(c==='*'){bits[i]=1<<bells.length;notes|=bits[i];bells.push(i);}
      if(c==='+')brass.push(i);
      if(c==='@')penny=i;
      if(c>='0'&&c<='2')timers.push(i);
    }
    if(penny!==-1){coin=1<<bells.length;bits[penny]=coin;}
    const x=i=>i%w,y=i=>Math.floor(i/w);
    const distance=(u,v)=>Math.abs(x(u)-x(v))+Math.abs(y(u)-y(v));
    const step=(i,d)=>x(i)+dx[d]<0||x(i)+dx[d]>=w||y(i)+dy[d]<0||y(i)+dy[d]>=h?-1:
      i+dx[d]+w*dy[d];
    const initial={a:land.indexOf('R'),b:land.indexOf('B'),y:backwards?1:0,t:0,k:0,used:0};
    if(goal.length!==2||initial.a<0||initial.b<0||distance(initial.a,initial.b)!==1||distance(...goal)!==1)throw Error('Missing ends '+title);
    const level={w,h,size,title,x,y,land,step,bits,notes,coin,penny,goal,bells,brass,timers,initial,red,
      years:brass.length>0,pulse:timers.length>0};
    return level;
  }
  function open(g,q,i,t=q.t,y=q.y){
    if(i<0||i>=g.size)return false;
    const k=g.land[i];
    if(k==='#'||k===':'&&y===1||k==='~'&&y===0)return false;
    if(k==='X'&&(q.k&g.notes)!==g.notes)return false;
    return k!==String(t);
  }
  const end=(g,q)=>q.a===g.goal[0]&&q.b===g.goal[1]||!g.red&&q.a===g.goal[1]&&q.b===g.goal[0];
  const won=(g,q,full=false)=>end(g,q)&&(q.k&g.notes)===g.notes&&(!full||!g.coin||!!(q.k&g.coin));
  const hasPenny=(g,q)=>g.coin>0&&!!(q.k&g.coin);
  function turn(g,q,n){
    const moved=n<6?q.a:q.b,heel=n<6?q.b:q.a;
    const d=(dir(g,heel,moved)+(n%2===0?1:3))%4;
    return {to:g.step(heel,d),across:g.step(moved,d),d,heel};
  }
  // Steps 0-3 move both hands. 4-5 pivot red, 6-7 pivot blue,
  // 8 changes landings and 9 rests for one beat. A letter spends a
  // helper's turn, usable for a blocked corner, a key, or a held beat.
  function apply(g,q,n,aid=false){
    const {a,b,y,t,k,used}=q;
    let left=a,right=b,year=y,next=g.pulse?(t+1)%3:0,edge=-1;
    if(n<0||n>9)return null;
    if(n<4){
      left=g.step(a,n);right=g.step(b,n);
    }else if(n<8){
      const p=turn(g,q,n);
      edge=p.across;
      if(edge<0||p.to<0)return null;
      if(n<6)left=p.to;else right=p.to;
      if(g.land[p.heel]!=='o'&&!open(g,q,edge)&&!aid)return null;
    }else if(n===8){
      if(!g.years||!aid&&g.land[a]!=='+'&&g.land[b]!=='+')return null;
      year=1-y;
    }else if(!g.pulse||aid)return null;
    if(aid&&n<8&&g.pulse)next=t;
    if(!open(g,q,left,next,year)||!open(g,q,right,next,year))return null;
    return {a:left,b:right,t:next,y:year,k:k|g.bits[left]|g.bits[right],used:used+(aid?1:0)};
  }
  function move(g,q,ch,supply=1){
    const index=alphabet.indexOf(ch);
    if(index<0)return null;
    const n=index%10,aid=index>=10;
    if(aid&&(q.used>=supply||apply(g,q,n)))return null;
    return apply(g,q,n,aid);
  }
  const describe=(g,q,n,aid=false)=>{
    if(n<4)return (aid?'Hold · ':'')+labels[n];
    if(n===8)return aid?'Borrow a key':'Turn the key';
    if(n===9)return 'Wait one beat';
    const p=turn(g,q,n);
    return (aid?'Lift ':'')+(n<6?'Red':'Blue')+' '+low[p.d];
  };
  function choices(g,q,supply=1){
    const safe=[],extra=[];
    for(let n=0;n<10;n++){
      const normal=apply(g,q,n);
      const next=normal||(q.used<supply?apply(g,q,n,true):null);
      if(!next)continue;
      const aid=!normal;
      const click=n<8?[next.a,next.b].filter(i=>i!==q.a&&i!==q.b):[];
      (aid?extra:safe).push({title:describe(g,q,n,aid),key:code(n,aid),n,aid,next,click});
    }
    return {safe,extra};
  }
  function replay(g,tape='',supply=1){
    let q=g.initial;
    for(const ch of tape){
      const t=move(g,q,ch,supply);
      if(!t)return null;
      q=t;
    }
    return q;
  }
  function path(nodes,j){
    let result='';
    for(;j>0;j=nodes[j].p)result=nodes[j].c+result;
    return result;
  }
  // A shortest route from the current position, independent of a
  // player's other stories. A guide can always finish with two hands.
  // Collection and direction are part of the state, not a global flag.
  function solve(g,from=g.initial,full=false){
    if(won(g,from,full))return '';
    const seen=new Set(),mask=full?marked(g):g.notes;
    const tag=q=>((((q.k&mask)*2+q.y)*3+q.t)*g.size+q.a)*g.size+q.b;
    const nodes=[{q:from,p:-1,c:''}];
    seen.add(tag(from));
    for(let j=0;j<nodes.length;j++){
      const q=nodes[j].q;
      for(let n=0;n<10;n++){
        const next=apply(g,q,n);if(!next)continue;
        const id=tag(next);if(seen.has(id))continue;
        seen.add(id);nodes.push({q:next,p:j,c:code(n)});
        if(won(g,next,full))return path(nodes,nodes.length-1);
      }
    }
    return null;
  }
  function guide(g,tape='',full=false,supply=1){
    const q=replay(g,tape,supply);
    const route=q?solve(g,q,full):null;
    if(route!==null)return {path:route,back:0};
    // Some choices deliberately strand a piano. Never require the
    // player to guess which past move to undo.
    for(let j=tape.length-1;j>=0;j--){
      const prev=replay(g,tape.slice(0,j),supply);
      const retry=prev?solve(g,prev,full):null;
      if(retry!==null)return {path:retry,back:tape.length-j};
    }
    return null;
  }
  return {labels,low,dir,read,won,hasPenny,end,open,turn,apply,move,describe,choices,replay,solve,guide};
})();
