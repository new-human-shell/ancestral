/* Cat perches in ABC House. Rows run from wall to tip. Each color has six
   cats, so a full row of one color always goes home and frees its perch. */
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
  function deal(level){
    if(level===1)return {
      rows:[[1,2,2],[0,0,0],[2,1,2,2,2],[1,1,1,1],[0,0,0]],
      queue:[0,1,2],hidden:[0,0,0,0,0],path:[[1,4],[2,0],[2,3],[0,2],[0,3]]
    };
    const pick=random(level);
    function shuffle(list){
      for(let i=list.length-1;i>0;i--){
        const j=pick(i+1);
        [list[i],list[j]]=[list[j],list[i]];
      }
      return list;
    }
    // Five-rung climbs alternate with short, less crowded breathers.
    const rung=(level-2)%5;
    const colors=Math.min(10,3+Math.floor((level-2)/3),6+rung+pick(2));
    const difficulty=Math.min(5,Math.floor(level/4),rung+1);
    const order=shuffle(Array.from({length:colors},(_,i)=>i));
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
      const targets=working.filter(open).sort((a,b)=>rows[a].length-rows[b].length);
      split(i,difficulty>=2?targets[0]:targets[pick(targets.length)]);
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
    if(level>=8&&rung!==0){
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
    return {rows:board,queue:order.reverse(),hidden,
      path:path.reverse().map(([a,b])=>[places.indexOf(a),places.indexOf(b)])};
  }
  function create(level=1){
    if(!Number.isSafeInteger(level)||level<1)level=1;
    const {rows,queue,hidden,path}=deal(level);
    const s={level,cap,colors:queue.length,rows,hidden,queue,homes:[],moves:0,extra:false,won:false};
    tracks.set(s,{history:[],path,index:0});
    return s;
  }
  function allowed(a,b){
    if(!a.length||b.length>=cap||(b.length&&tip(a)!==tip(b)))return 0;
    return Math.min(run(a),cap-b.length);
  }
  function count(s,from,to){
    if(s.won||from===to||!Number.isInteger(from)||!Number.isInteger(to))return 0;
    const a=s.rows[from],b=s.rows[to];
    return a&&b?allowed(a,b):0;
  }
  function move(s,from,to){
    const n=count(s,from,to);
    if(!n)return null;
    const a=s.rows[from],b=s.rows[to],color=tip(a),track=tracks.get(s);
    const {history,path,index}=track;
    const previous={from,to,color,n,hidden:s.hidden[from],path,index};
    history.push(previous);
    if(path&&path[index][0]===from&&path[index][1]===to)track.index++;
    else track.path=null;
    b.push(...a.splice(-n));
    if(a.length===s.hidden[from]&&a.length)s.hidden[from]-=run(a);
    const home=b.length===cap&&b[0]===color&&run(b)===cap;
    if(home){
      b.length=0;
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
    if(slot!==undefined){
      s.queue.splice(slot,0,s.homes.pop());
      s.rows[to].push(...Array(cap).fill(color));
    }
    s.rows[from].push(...s.rows[to].splice(-n));
    s.hidden[from]=hidden;
    track.path=path;track.index=index;
    s.moves--;s.won=false;
    return true;
  }
  function restart(s){
    const fresh=create(s.level);
    Object.assign(s,fresh);
    tracks.set(s,tracks.get(fresh));
    return true;
  }
  function add(s){
    if(s.extra||s.won)return false;
    s.rows.push([]);s.hidden.push(0);s.extra=true;
    return true;
  }
  // A small, replayable log saves both the board and its undo history.
  // No shelf contents, completed colors or executable solver state are trusted.
  function save(s){
    return {v:1,level:s.level,extra:s.extra,turns:tracks.get(s).history.map(h=>13*h.from+h.to)};
  }
  function restore(saved){
    const s=create(saved?.level);
    if(saved?.v!==1||saved.level!==s.level||typeof saved.extra!=='boolean'||
       !Array.isArray(saved.turns)||saved.turns.length>20000)return s;
    if(saved.extra===true)add(s);
    for(const x of saved.turns){
      if(!Number.isInteger(x)||x<0||x>=169||!move(s,Math.floor(x/13),x%13))return create(s.level);
    }
    return s;
  }
  // After a detour, search forward from the real board. Equivalent shelves
  // have one signature regardless of side. Search is bounded on phones.
  function solve(rows){
    const seen=new Set(),path=[];
    const board=rows.map(r=>r.join(''));
    let remaining=1400;
    function visit(){
      if(!remaining||path.length>96)return false;
      const key=board.filter(Boolean).sort().join('.');
      if(!key)return true;
      if(seen.has(key))return false;
      seen.add(key);remaining--;
      const moves=[],empty=board.indexOf('');
      for(let i=0;i<board.length;i++){
        const a=board[i];
        if(!a)continue;
        const size=run(a);
        for(let j=0;j<board.length;j++){
          const b=board[j];
          if(i===j||(!b&&(j!==empty||size===a.length)))continue;
          const n=allowed(a,b);
          if(!n)continue;
          const merged=b+a.slice(-n);
          const home=merged.length===cap&&run(merged)===cap;
          const score=home?10:!b?0:n<size?-1:n===a.length?6:run(b)===b.length?5:3;
          moves.push({i,j,score,src:a.slice(0,-n),dst:home?'':merged});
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
      track.path=solve(s.rows);track.index=0;
      if(!track.path)return {undo:true};
    }
    const [from,to]=track.path[track.index];
    return {from,to};
  }
  return {create,save,restore,run,count,move,undo,canUndo,restart,add,hint};
})();
