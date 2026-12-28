/* Two independent pilots share one lamp. A postmark is earned on landing,
   then each pilot waits at the lamp until both sacks can change hands.
   Mooring for one beat is always legal, so an early boat can synchronize
   with a later one. This lets us plan each half of the relay separately. */
'use strict';
window.FarmBottlePilots=(()=>{
  const maxTurns=32,dirs='neswdm',icons=['↑','→','↓','←','·','⚓'],names=['North','East','South','West','Drift','Moor'];
  const v=[[0,-1],[1,0],[0,1],[-1,0],[0,0],[0,0]];
  const windCode='neswd',all=[0,1,2,3,4,5],xy=k=>[k%9,Math.floor(k/9)];
  const cell=c=>c.charCodeAt(0)-65+9*(Number(c[1])-1);
  const name=i=>String.fromCharCode(65+i%9)+(Math.floor(i/9)+1);
  const boat=['Red','Green'];
  const letters=list=>list.filter(k=>k!=null).map(name).join(', ');
  const breeze=(q,b,t)=>dirs.indexOf(q.wind[b][t%q.wind[b].length]);
  const goal=(q,s,b)=>s.exchanged?q.flags[b]:(q.stops[b][s.k[b]]??q.lamp);
  const docked=(q,s,b)=>s.exchanged?s.at[b]===q.flags[b]:s.at[b]===q.lamp&&s.k[b]===q.stops[b].length;
  const initial=q=>({at:[...q.start],k:[0,0],exchanged:false,shell:false,t:0,won:false});
  function validate(q){
    if(!Number.isInteger(q.budget)||q.budget<3||q.budget>maxTurns)return 'Choose between 3 and '+maxTurns+' beats.';
    if(q.wind.some(w=>!w||w.length>10||[...w].some(k=>!windCode.includes(k))))return 'One of the winds has no direction.';
    if(q.stops.some(list=>list.length>3))return 'A boat can visit three piers before the lamp.';
    const spots=[...q.start,...q.flags,...q.stops.flat(),q.lamp,...q.rocks,...q.foam];
    if(q.shell!=null)spots.push(q.shell);
    if(spots.some(k=>!Number.isInteger(k)||k<0||k>44))return 'One of the marks fell off the chart.';
    if(new Set(spots).size!==spots.length)return 'Two marks are on the same square. Move one of them first.';
    return '';
  }
  function landing(q,p,t,b,d){
    if(d===5)return p;
    const [x,y]=xy(p),[u,w]=v[breeze(q,b,t)],[j,k]=v[d];
    const a=x+u+j,c=y+w+k,next=a+9*c;
    if(a<0||a>=9||c<0||c>=5)return -1;
    if(q.rocks.includes(next))return -2;
    if(next!==p&&(t+1)%2&&q.foam.includes(next))return -3;
    return next;
  }
  function step(q,s,pair){
    if(s.won||s.t>=q.budget)return null;
    const at=[],k=[...s.k];
    for(let b=0;b<2;b++){
      const d=pair[b];
      if(!all.includes(d)||d!==5&&docked(q,s,b))return null;
      const x=landing(q,s.at[b],s.t,b,d);
      if(x<0)return null;
      at.push(x);
      if(!s.exchanged&&q.stops[b][k[b]]===x)k[b]++;
    }
    const exchanged=s.exchanged||at.every((p,b)=>p===q.lamp&&k[b]===q.stops[b].length);
    const shell=s.shell||!s.exchanged&&q.shell!=null&&at.includes(q.shell);
    const won=exchanged&&at.every((p,b)=>p===q.flags[b]);
    return {at,k,exchanged,shell,t:s.t+1,won};
  }
  function play(q,strip){
    const history=[initial(q)];
    for(let i=0;i<strip.length;i+=2){
      const pair=[dirs.indexOf(strip[i]),dirs.indexOf(strip[i+1])];
      const next=step(q,history.at(-1),pair);
      if(!next)break;
      history.push(next);
    }
    return history;
  }

  // Finite, time-expanded route tables. Earlier arrival is always at least
  // as good as a later one since a boat can stay in place at no cost beyond
  // the tick. Results are cached for this exact immutable chart only.
  const plans=new WeakMap();
  function planner(q){
    if(plans.has(q))return plans.get(q);
    const invalid=validate(q);
    if(invalid)throw Error(invalid);
    const after=4;
    const memo=new Uint8Array((q.budget+1)*2*5*45*2),never=254;
    const waters=q.wind.map((w,b)=>Array.from({length:q.budget},(_,t)=>
      Array.from({length:45},(_,p)=>Array.from(new Set(all.map(d=>landing(q,p,t,b,d)).filter(n=>n>=0))))));
    function eta(b,p,t,k,want=false){
      const post=k===after,last=post?q.flags[b]:q.lamp;
      if((post||k===q.stops[b].length)&&p===last)return want?Infinity:t;
      if(t>=q.budget)return Infinity;
      const id=(((t*2+b)*5+k)*45+p)*2+Number(want),cached=memo[id];
      if(cached)return cached===never?Infinity:cached-1;
      let end=Infinity;
      for(const dest of waters[b][t][p]){
        const mark=!post&&dest===q.stops[b][k];
        const result=eta(b,dest,t+1,k+Number(mark),want&&dest!==q.shell);
        if(result<end)end=result;
        if(end===t+1)break;
      }
      memo[id]=end===Infinity?never:end+1;
      return end;
    }
    function estimate(s,seek=-1){
      if(s.exchanged){
        const times=s.at.map((p,b)=>eta(b,p,s.t,after));
        return {finish:seek>=0&&!s.shell?Infinity:Math.max(...times),times};
      }
      const times=s.at.map((p,b)=>eta(b,p,s.t,s.k[b],seek===b&&!s.shell));
      const meet=Math.max(...times);
      const finish=meet===Infinity?Infinity:Math.max(eta(0,q.lamp,meet,after),eta(1,q.lamp,meet,after));
      return {finish,times};
    }
    function shellBoat(s,prefer=1){
      if(q.shell==null||s.exchanged||s.shell)return -1;
      const t0=estimate(s,prefer).finish,t1=estimate(s,1-prefer).finish;
      return Math.min(t0,t1)===Infinity?-1:t0<=t1?prefer:1-prefer;
    }
    function fastest(s=initial(q),want=false){
      const seeker=want?shellBoat(s):-1;
      return want&&seeker===-1&&!s.shell?Infinity:estimate(s,seeker).finish;
    }
    const result={estimate,fastest,shellBoat};
    plans.set(q,result);return result;
  }
  const stroke=(a,b)=>dirs[a]+dirs[b];
  const measure=(p,q)=>Math.abs(p%9-q%9)+Math.abs(Math.floor(p/9)-Math.floor(q/9));
  const less=(a,b)=>{
    if(!b)return true;
    for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]<b[i];
    return false;
  };
  // Compare all legal pairs. The planner supplies a small table of advice
  // to each partner. No actions are taken until the player makes a move.
  function advise(q,s,active=0,profile='pilot',school=null,override=null){
    const plan=planner(q),other=1-active,seek=profile==='scout'?plan.shellBoat(s,other):-1;
    const byMove=Array(6).fill(null);
    let best=null;
    const teacher=school?.orders;
    const gust=breeze(q,other,s.t);
    const preferred=teacher?.[gust]??'';
    for(let i of all)for(let j of all){
      if(override!=null&&override!==j)continue;
      const pair=active?[j,i]:[i,j],next=step(q,s,pair);
      if(!next)continue;
      const plan0=plan.estimate(next),desired=seek<0?plan0:plan.estimate(next,seek);
      const viable=plan0.finish!==Infinity,canFollow=desired.finish!==Infinity,use=canFollow?desired:plan0;
      const distances=next.at.map((p,b)=>measure(p,canFollow&&seek===b&&!next.shell?q.shell:goal(q,next,b)));
      const credit=profile==='student'?preferred.indexOf(dirs[j]):-1;
      const style=credit<0?7:credit;
      // Arrival guarantees outrank style. Among ties the student uses the
      // order of strokes learned from the chart in the schoolroom.
      const rank=[viable?0:1,canFollow?0:1,use.finish,Math.max(...use.times),
        use.times[other],use.times[active],style,distances[other]+distances[active],distances[other],
        Number(j===5)+Number(i===5),j,i];
      const choice={rank,pair,next,finish:plan0.finish,strokes:stroke(...pair)};
      if(less(rank,byMove[i]?.rank))byMove[i]=choice;
      if(less(rank,best?.rank))best=choice;
    }
    return {byMove,best,seek};
  }
  function course(q,profile='pilot',school=null,prefix=''){
    const history=play(q,prefix);
    if(history.length*2-2!==prefix.length)return null;
    let state=history.at(-1),strip=prefix;
    if(planner(q).fastest(state)===Infinity)return null;
    while(!state.won&&state.t<q.budget){
      const {best}=advise(q,state,0,profile,school);
      if(!best||best.finish===Infinity)return null;
      strip+=best.strokes;state=best.next;
    }
    return state.won?strip:null;
  }
  function learn(q,strip){
    const counts=Array.from({length:5},()=>Array(6).fill(0)),history=play(q,strip);
    for(let t=0;t<strip.length/2;t++)for(let b=0;b<2;b++){
      if(docked(q,history[t],b))continue;
      counts[breeze(q,b,t)][dirs.indexOf(strip[2*t+b])]++;
    }
    return {orders:counts.map(row=>all.filter(i=>row[i]).sort((i,j)=>row[j]-row[i]||i-j).map(i=>dirs[i]).join(''))};
  }
  function turnOver(q,strip,vertical=false){
    const mirror=p=>vertical?(4-Math.floor(p/9))*9+p%9:Math.floor(p/9)*9+8-p%9;
    const swap=vertical?'senwdm':'nwsedm';
    const transform=s=>Array.from(s,k=>swap[dirs.indexOf(k)]).join('');
    const chart={...q,start:q.start.map(mirror),flags:q.flags.map(mirror),lamp:mirror(q.lamp),
      stops:q.stops.map(ports=>ports.map(mirror)),rocks:q.rocks.map(mirror),foam:q.foam.map(mirror),
      shell:q.shell==null?null:mirror(q.shell),wind:q.wind.map(transform)};
    return {chart,strip:transform(strip)};
  }
  const clone=q=>JSON.parse(JSON.stringify(q));
  function landmarks(layout){
    const parse=s=>s?s.split(' ').map(cell):[];
    const [start,flags,lamp,red,green,rocks,foam,shell,r,g]=layout;
    return {start:parse(start),flags:parse(flags),lamp:cell(lamp),stops:[parse(red),parse(green)],rocks:parse(rocks),foam:parse(foam),
      shell:shell?cell(shell):null,wind:[r,g],budget:24};
  }
  function trim(q,slack=2){
    const plan=planner(q),plain=plan.fastest(),special=q.shell==null?plain:plan.fastest(initial(q),true);
    if(special===Infinity)return null;
    return {...q,budget:Math.min(q.budget,Math.max(plain+slack,special))};
  }
  function spin(seed){
    let x=(seed+5421)>>>0;
    return n=>{
      x=(Math.imul(x,1664525)+1013904223)>>>0;
      return Math.floor(x/4294967296*n);
    };
  }
  const winds=['d','ed','wsd','dne','ews','sewn','ndesw','eswdne'];
  function generate(seed,hard=1){
    const rnd=spin(seed);
    for(let count=0;count<18;count++){
      const pool=Array.from({length:45},(_,i)=>i);
      function take(ok=()=>true){
        const choices=pool.filter(ok),p=choices[rnd(choices.length)];
        pool.splice(pool.indexOf(p),1);return p;
      }
      const left=p=>p%9<3,right=p=>p%9>=6,middle=p=>p%9>=3&&p%9<=5;
      const start=[take(left),take(right)],flags=[take(right),take(left)],lamp=take(middle);
      const stops=[[take(left)],[take(right)]],shell=take(middle);
      const rocks=Array.from({length:4+hard*2},()=>take()),foam=Array.from({length:hard+1},()=>take());
      const breeze=()=>winds[rnd(Math.min(winds.length,3+hard*2))];
      const q=trim({start,flags,lamp,stops,rocks,foam,shell,wind:[breeze(),breeze()],budget:23},Math.max(1,4-hard));
      if(q)return q;
    }
    return trim(landmarks(['A3 I3','I1 A1','E3','C3','G3','B1 H1','','D4','d','d']));
  }
  return {maxTurns,dirs,names,icons,xy,cell,name,boat,letters,breeze,goal,docked,initial,landing,step,validate,play,
    planner,advise,course,learn,turnOver,clone,landmarks,trim,generate,winds};
})();
