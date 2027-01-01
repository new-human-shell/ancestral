/* Cat perches in ABC House. Rows run from wall to tip. Starting at 26,
   families nap on their perches and chairs can hold one cat apiece. */
'use strict';
window.ABCCatEngine=(()=>{
  const cap=6,tracks=new WeakMap();
  const tip=row=>row[row.length-1];
  function run(row){
    if(!row.length)return 0;
    let n=1;
    while(n<row.length&&row[row.length-1-n]===tip(row))n++;
    return n;
  }
  function random(level){
    let seed=(level^Math.imul(Math.floor(level/4294967296),0x9e3779b9))>>>0;
    return n=>{
      seed=(seed+0x6d2b79f5)>>>0;
      let t=Math.imul(seed^seed>>>15,1|seed);
      t^=t+Math.imul(t^t>>>7,61|t);
      return Math.floor(((t^t>>>14)>>>0)*n/4294967296);
    };
  }
  // Five opening moves lead into the photographed position. Four hidden
  // cats supply the two missing greens and pinks. The spare row stays locked.
  function showcase(){
    return {
      rows:['27100','92227','55555','66666','288886','73899','485','3333',
        '44444','333337','','111114','77777','744444','370000','273999']
        .map(row=>Array.from(row,Number)),
      hidden:[2,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1],locked:10,
      queue:[3,1,5,6,4,7,0,4,8,3,2,9,7],
      path:[[1,20],[6,2],[4,3],[11,8],[9,12],
        [6,21],[7,9],[13,6],[21,4],[14,0],[15,5],[0,14],
        [13,21],[0,13],[0,11],[14,13],[20,0],[21,0],[0,14],
        [0,1],[1,0],[1,15],[4,1],[0,4],[5,0],[5,1],
        [15,0],[7,5],[15,5],[14,15],[5,14],[15,5],[4,15]]
    };
  }
  function deal(level,advanced,pending=null,turn=0){
    if(level===1)return {
      rows:[[1,2,2],[0,0,0],[2,1,2,2,2],[1,1,1,1],[0,0,0]],
      queue:[0,1,2],hidden:[0,0,0,0,0],path:[[1,4],[2,0],[2,3],[0,2],[0,3]]
    };
    if(advanced&&level===88&&!pending)return showcase();
    const pick=random(level+turn*7919);
    function shuffle(list){
      for(let i=list.length-1;i>0;i--){
        const j=pick(i+1);
        [list[i],list[j]]=[list[j],list[i]];
      }
      return list;
    }
    // Five-rung climbs alternate with short, less crowded breathers.
    const rung=(level-2)%5;
    const difficulty=pending?1:advanced?2+Math.min(rung,3):Math.min(5,Math.floor(level/4),rung+1);
    let order;
    if(pending){
      // Interleave duplicate families. A single remaining pair gets two
      // separate empty perches so neither run merges in the backwards deal.
      const unique=shuffle([...new Set(pending)]);
      const twice=unique.filter(c=>pending.indexOf(c)!==pending.lastIndexOf(c));
      if(tip(unique)===twice[0])unique.reverse();
      order=unique.concat(twice);
    }else if(advanced){
      const groups=level<34?9:level<62?10:level<69?11:level<76?12:13;
      const unique=shuffle(Array.from({length:Math.min(groups,10)},(_,i)=>i));
      order=unique.concat(unique.slice(0,groups-unique.length));
    }else{
      // Preserve the random stream for all existing version 1 replay logs.
      const size=Math.min(10,3+Math.floor((level-2)/3),6+rung+pick(2));
      order=shuffle(Array.from({length:size},(_,i)=>i));
    }
    const colors=order.length;
    const rows=order.map(c=>Array(cap).fill(c));
    rows.push([],[]);
    const path=[];
    // Build backwards from full solid perches. Always leave at least one
    // cat of the moved color on its old perch. Cover only a different color
    // (or a blank). Reversing the step now moves exactly this whole group.
    // The first split of each solid is its homecoming in the forward game.
    function split(from,to){
      const a=rows[from],b=rows[to];
      const limit=Math.min(cap-b.length,run(a)-1);
      const n=difficulty>=2?limit:1+pick(limit);
      b.push(...a.splice(-n));
      path.push([to,from]);
    }
    const open=i=>rows[i].length<cap;
    const indexes=rows.map((_,i)=>i);
    const useLastPerch=difficulty>=4&&pick(2)===1;
    const working=indexes.slice(0,-1);
    for(let i=0;i<colors;i++){
      const targets=working.filter(j=>open(j)&&(!advanced||tip(rows[j])!==order[i]))
        .sort((a,b)=>rows[a].length-rows[b].length);
      if(!targets.length)split(i,colors+1);
      else split(i,difficulty>=2?targets[0]:targets[pick(targets.length)]);
    }
    const goal=colors+Math.round(colors*(.45+.85*difficulty))+pick(colors);
    // Most boards leave a blank. In the trickier deals the same space can
    // be spread across more perches, so freeing one becomes a small puzzle.
    while(path.length<goal){
      if(useLastPerch&&working.length<indexes.length&&path.length>=colors+2)working.push(colors+1);
      const sources=working.filter(i=>run(rows[i])>1);
      let changed=false;
      while(sources.length){
        const from=sources.splice(pick(sources.length),1)[0];
        const targets=working.filter(i=>open(i)&&tip(rows[i])!==tip(rows[from]));
        if(!targets.length)continue;
        const ranked=shuffle(targets).sort((a,b)=>run(rows[a])-run(rows[b])||rows[a].length-rows[b].length);
        split(from,ranked[0]);
        changed=true;
        break;
      }
      if(!changed)break;
    }
    const places=shuffle(indexes);
    const board=places.map(i=>rows[i]);
    const hidden=board.map(()=>0);
    if(!pending&&level>=8&&rung!==0){
      // Cover only complete runs. The next run always wakes up together,
      // preserving every legal transfer in the recorded solution.
      let budget=Math.min(colors,1+Math.floor((level-8)/5),rung*2);
      for(const i of shuffle(board.map((_,i)=>i))){
        const r=board[i],cuts=[];
        for(let j=1;j<r.length;j++)if(r[j-1]!==r[j])cuts.push(j);
        if(!cuts.length)continue;
        hidden[i]=cuts[pick(cuts.length)];
        if(!--budget)break;
      }
    }
    const locked=advanced&&!pending&&level>=42?Math.floor((board.length+1)/2)+2:-1;
    if(locked!==-1){
      board.splice(locked,0,[]);hidden.splice(locked,0,0);places.splice(locked,0,-1);
    }
    return {rows:board,queue:order.reverse(),hidden,locked,
      path:path.reverse().map(([a,b])=>[places.indexOf(a),places.indexOf(b)])};
  }
  function create(level=1,legacy=false){
    if(!Number.isSafeInteger(level)||level<1)level=1;
    const advanced=!legacy&&level>=26;
    const {rows,queue,hidden,path,locked=-1}=deal(level,advanced);
    const chairs=Array(!advanced?0:level<34?1:level<50?2:level<58?3:4).fill(null);
    const s={level,cap,colors:queue.length,rows,hidden,queue,homes:[],moves:0,extra:false,won:false,
      advanced,locked,chairs,unlockedChairs:Math.min(3,chairs.length),sleep:rows.map(()=>null)};
    tracks.set(s,{history:[],path,index:0,locked});
    return s;
  }
  function allowed(a,b){
    if(!a.length||b.length>=cap||(b.length&&tip(a)!==tip(b)))return 0;
    return Math.min(run(a),cap-b.length);
  }
  // IDs 20–23 are stable across a perch purchase, including in old moves.
  function stack(s,i){
    if(!Number.isInteger(i))return null;
    if(i>=20&&i<20+s.unlockedChairs){
      const c=s.chairs[i-20];
      return c===null?[]:[c];
    }
    return i===s.locked||s.sleep[i]!==null?null:s.rows[i];
  }
  function count(s,from,to){
    if(s.won||from===to||!Number.isInteger(from)||!Number.isInteger(to))return 0;
    const a=stack(s,from),b=stack(s,to);
    if(to>=20)return a?.length&&b&&!b.length?1:0;
    return a&&b?allowed(a,b):0;
  }
  function move(s,from,to){
    const n=count(s,from,to);
    if(!n)return null;
    const a=stack(s,from),b=stack(s,to),color=tip(a),track=tracks.get(s);
    const {history,path,index}=track;
    const previous={from,to,color,n,hidden:s.hidden[from],path,index};
    history.push(previous);
    if(path&&path[index][0]===from&&path[index][1]===to)track.index++;
    else track.path=null;
    b.push(...a.splice(-n));
    if(to>=20)s.chairs[to-20]=color;
    if(from>=20)s.chairs[from-20]=null;
    else if(a.length===s.hidden[from]&&a.length)s.hidden[from]-=run(a);
    const home=b.length===cap&&b[0]===color&&run(b)===cap;
    if(home){
      b.length=0;
      if(s.advanced)s.sleep[to]=color;
      previous.slot=s.queue.indexOf(color);
      s.queue.splice(previous.slot,1);
      s.homes.push(color);
      s.won=!s.queue.length;
    }
    s.moves++;
    return {from,to,color,count:n,home};
  }
  function canUndo(s){return s.moves>0;}
  function undo(s){
    const track=tracks.get(s),prev=track.history.pop();
    if(!prev)return false;
    const {from,to,color,n,hidden,path,index,slot}=prev;
    if(prev.shuffle){
      s.rows=prev.rows;s.hidden=prev.hidden;s.chairs=prev.chairs;
      if(s.rows.length<s.sleep.length){s.rows.push([]);s.hidden.push(0);}
    }else{
      if(slot!==undefined){
        s.queue.splice(slot,0,s.homes.pop());
        s.sleep[to]=null;
        s.rows[to].push(...Array(cap).fill(color));
      }
      if(to>=20)s.chairs[to-20]=null;
      else s.rows[to].splice(-n);
      if(from>=20)s.chairs[from-20]=color;
      else{
        s.rows[from].push(...Array(n).fill(color));
        s.hidden[from]=hidden;
      }
    }
    track.path=path;track.index=index;
    s.moves--;s.won=false;
    return true;
  }
  function restart(s){
    const fresh=create(s.level);
    if(s.advanced){
      if(s.extra)add(fresh);
      if(s.locked===-1)unlock(fresh);
      if(s.unlockedChairs===4)seat(fresh);
    }
    Object.assign(s,fresh);
    tracks.set(s,tracks.get(fresh));
    return true;
  }
  function add(s){
    if(s.extra||s.won)return false;
    s.rows.push([]);s.hidden.push(0);s.sleep.push(null);s.extra=true;
    return true;
  }
  function unlock(s){
    if(s.locked===-1||s.won)return false;
    s.locked=-1;
    return true;
  }
  function seat(s){
    if(s.unlockedChairs>=s.chairs.length||s.won)return false;
    s.unlockedChairs++;
    return true;
  }
  function shuffle(s){
    if(!s.advanced||s.won)return false;
    const track=tracks.get(s);
    const {rows,hidden,path}=deal(s.level,true,s.queue,s.moves+1);
    // Keep sleeping families on their original shelves. Do not depend on
    // optional slots: these may have been acquired later in the replay.
    const open=s.rows.map((_,i)=>i).filter(i=>s.sleep[i]===null&&i!==track.locked&&
      i<s.rows.length-Number(s.extra));
    track.history.push({shuffle:true,rows:s.rows,hidden:s.hidden,chairs:s.chairs,
      path:track.path,index:track.index});
    s.rows=s.rows.map(()=>[]);s.hidden=s.hidden.map(()=>0);s.chairs=s.chairs.map(()=>null);
    rows.forEach((r,j)=>{s.rows[open[j]]=r;s.hidden[open[j]]=hidden[j];});
    track.path=path.map(([a,b])=>[open[a],open[b]]);track.index=0;
    s.moves++;
    return true;
  }
  // A small, replayable log saves both the board and its undo history.
  // No shelf contents, completed colors or executable solver state are trusted.
  function save(s){
    const {history,locked}=tracks.get(s);
    if(!s.advanced)return {v:1,level:s.level,extra:s.extra,turns:history.map(h=>13*h.from+h.to)};
    return {v:2,level:s.level,extra:s.extra,seat:s.unlockedChairs===4,open:locked!==s.locked,
      turns:history.map(h=>h.shuffle?576:24*h.from+h.to)};
  }
  function restore(saved){
    const s=create(saved?.level,saved?.v===1);
    if(saved?.v!==(s.advanced?2:1)||saved.level!==s.level||typeof saved.extra!=='boolean'||
       !Array.isArray(saved.turns)||saved.turns.length>20000)return s;
    if(s.advanced){
      if(typeof saved.seat!=='boolean'||typeof saved.open!=='boolean'||
        (saved.open&&!unlock(s))||(saved.seat&&!seat(s)))return create(s.level);
    }
    if(saved.extra===true)add(s);
    const base=s.advanced?24:13;
    for(const x of saved.turns){
      if(x===576&&shuffle(s))continue;
      if(!Number.isInteger(x)||x<0||x>=base*base||!move(s,Math.floor(x/base),x%base))return create(s.level);
    }
    return s;
  }
  // After a detour, search forward from the real board. Equivalent shelves
  // have one signature regardless of side. Search is bounded on phones.
  function solve(s){
    const seen=new Set(),path=[];
    const ids=s.rows.map((_,i)=>i).filter(i=>stack(s,i));
    for(let j=0;j<s.unlockedChairs;j++)ids.push(20+j);
    const board=[];
    for(const i of ids)board[i]=stack(s,i).join('');
    let remaining=1400;
    function visit(){
      if(!remaining||path.length>96)return false;
      const perches=board.slice(0,20).filter(Boolean).sort().join('.');
      const seated=board.slice(20).filter(Boolean).sort().join('');
      if(!perches&&!seated)return true;
      const key=perches+'|'+seated;
      if(seen.has(key))return false;
      seen.add(key);remaining--;
      const moves=[],empty=board.indexOf(''),chair=board.indexOf('',20);
      for(const i of ids){
        const a=board[i];
        if(!a)continue;
        const size=run(a);
        for(const j of ids){
          const b=board[j];
          if(j>=20){
            if(i<20&&j===chair&&size===1)
              moves.push({i,j,score:-2,src:a.slice(0,-1),dst:tip(a)});
            continue;
          }
          if(i===j||b===null||(!b&&(j!==empty||(i<20&&size===a.length))))continue;
          const n=allowed(a,b);
          if(!n)continue;
          const merged=b+a.slice(-n);
          const home=merged.length===cap&&run(merged)===cap;
          const score=home?10:!b?0:n<size?-1:n===a.length?6:run(b)===b.length?5:3;
          moves.push({i,j,score,src:a.slice(0,-n),dst:home?(s.advanced?null:''):merged});
        }
      }
      moves.sort((a,b)=>b.score-a.score);
      for(const {i,j,src,dst} of moves){
        if(!remaining)break;
        const a=board[i],b=board[j];
        board[i]=src;board[j]=dst;path.push([i,j]);
        if(visit())return true;
        board[i]=a;board[j]=b;path.pop();
      }
      return false;
    }
    return visit()?path:null;
  }
  function hint(s){
    if(s.won)return null;
    const track=tracks.get(s);
    if(!track.path){
      track.path=solve(s);track.index=0;
      if(!track.path)return {undo:true};
    }
    const [from,to]=track.path[track.index];
    return {from,to};
  }
  return {create,save,restore,run,stack,count,move,undo,canUndo,restart,add,unlock,seat,shuffle,hint};
})();
