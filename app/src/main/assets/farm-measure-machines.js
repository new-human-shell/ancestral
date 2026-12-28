/* Seven little models. These functions also run the experiments left on
   the breakfast table for a neighbor. A witness is a possible construction,
   or null when the request cannot be met by the apparatus on the table.
   Nothing in this file uses the DOM, wall time or a household save. */
'use strict';
window.FarmMeasureMachines=(()=>{
  const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  const wrap=(v,n)=>(v+n)%n;
  const sum=row=>row.reduce((a,b)=>a+b,0);
  const same=(p,q)=>p.length===q.length&&p.every((v,i)=>v===q[i]);
  const list=n=>Array.from({length:n},(_,i)=>i);
  const copy=x=>JSON.parse(JSON.stringify(x));
  const show=x=>String(Number(x.toFixed(5))).replace('-','−');
  const label=c=>c?'Blue':'Red';
  const signed=n=>n>0?'+'+show(n):show(n);
  const ratio=(a,b)=>{
    const gcd=(x,y)=>y?gcd(y,x%y):x;
    const m=gcd(a,b);
    return (a/m)+' : '+(b/m);
  };
  const straight=(a,b,g,back=false,trim=false)=>({a,b,g,back,trim});
  const rolling=(rim,load,marks)=>({rim,load,marks});
  const drying=(need,edge,peg,holes=[])=>({need,edge,peg,holes});
  const music=(open,line)=>({open,line});
  const paper=(a,b,t)=>({a,b,t});
  const water=rates=>({rates});
  const belt=(want,first,locks=[])=>({want,first,locks});
  const originals=[
    [straight(2,3,12),straight(4,3,12,true),straight(4,5,15,false,true)],
    [rolling(8,0,[16]),rolling(10,2,[6,18,28]),rolling(9,3,[3,10.5,15,21])],
    [drying(3,8,11),drying(6,10,7,[0,8,14,17]),drying(7,14,16,[1,6,8,12,18])],
    [music(24,[24,12]),music(24,[24,16,12,18,16,24]),music(18,[24,16,12,8,12,16])],
    [paper(1,0,3),paper(1,2,3),paper(-1,5,4)],
    [water([0,1,2,2,2,3,4,2,0]),water([2,3,4,3,2,1,0,2,4]),water([2,5,2,2,2,3,6,4,2])],
    [belt([1,-1,1],[1,0,0]),belt([1,-1,0,1,-1],[0,1,0,1,0],[3]),
      belt([1,0,-1,1,0,-1],[1,1,0,1,0,0],[0,4])]
  ];
  // Use the night number as the seed. Pick lengths from the construction,
  // never the other way around, so even an unfamiliar order has a witness.
  function alternate(i,seed){
    const v=(k,n)=>FarmArt.noise(seed,k,13+i)%n;
    if(i===0){
      const p=[[2,4,8],[3,4,12],[3,5,15],[2,3,18],[3,6,12],[4,5,20]][v(2,6)];
      return straight(p[0],p[1],p[2],p[2]===12&&!!v(1,2),true);
    }
    if(i===1){
      const r=6+v(2,5),load=1+v(3,3);
      return rolling(r+load,load,[2+v(1,4),7+v(2,4),13+v(3,3)].map(x=>x*r/4));
    }
    if(i===2){
      const pile=[v(7,20)];
      while(pile.length<5+v(2,4)){
        const empty=neighborsOf(pile).filter(x=>!pile.includes(x));
        pile.push(empty[v(17*pile.length,empty.length)]);
      }
      return drying(pile.length,edges(pile),pile[0],list(20).filter(x=>!pile.includes(x)&&v(x+20,4)===0));
    }
    if(i===3){
      const open=[24,18,21,15][v(1,4)];
      const good=list(19).map(x=>24-x).filter(l=>l*open%24===0&&l*open>=144);
      return music(open,[24,...list(4+v(7,4)).map(x=>good[v(41+x,good.length)])]);
    }
    if(i===4)return paper([-2,-1,1,2][v(1,4)],v(8,10)-3,1+v(9,4));
    if(i===5)return water(list(9).map(j=>v(12+j,7)));
    const n=4+v(0,4),directions=[1,...list(n-1).map(k=>v(1+k,2)?1:-1)];
    const locks=[1,v(17,n-2)+2];
    const first=directions.map((dir,k)=>locks.includes(k)?Number(dir!==directions[(k+1)%n]):v(k+30,2));
    first[0]=Number(directions[1]===1);
    return belt(directions.map((d,j)=>j>1&&v(j+20,3)===0?0:d),first,locks);
  }
  const layout=(i,j=0,seed=1)=>j===4?alternate(i,seed):copy(originals[i][j<3?j:1]);

  // Two people can take the same number of steps and go quite different
  // distances. If the little heel is available it shortens every stride.
  const stride=(d,q,j)=>(j?d.b:d.a)-Number(!!q.heel[j]);
  const place=(d,q,j)=>j&&d.back?24-stride(d,q,j)*q.n[j]:stride(d,q,j)*q.n[j];
  function paces(d,q){
    const pos=[0,1].map(j=>place(d,q,j)),done=pos.every(x=>x===d.g);
    const wrong=q.n[0]===q.n[1]&&q.n[0]>=2&&stride(d,q,0)!==stride(d,q,1)&&!d.back;
    const trail=pos.map((x,j)=>(j&&d.back?'24 − ':'')+q.n[j]+' × '+stride(d,q,j)+' = '+x).join('     ');
    return {pos,done,wrong,trail,answer:d.g+' paving stones',note:done?'The two shadows meet right under the lamp.':
      pos[0]===pos[1]&&q.n[0]?'Together. Now look for the lamp, and move each pair nearer to it.':
      pos.some((p,j)=>j&&d.back?p<d.g:p>d.g)?'A boot went right over the brass line. Back up one footprint.':
      d.trim&&d.g%d.a?'The red boots keep missing the line. Slip in a shorter heel.':
      'Try matching distance, even if you have to take a different number of steps.'};
  }
  function shoeWitness(d){
    const result={heel:[],n:[]};
    for(let j=0;j<2;j++){
      const size=j?d.b:d.a,g=j&&d.back?24-d.g:d.g;
      const a=[0,...(d.trim?[1]:[])].find(x=>g%(size-x)===0);
      if(a==null)return null;
      result.heel.push(a);result.n.push(g/(size-a));
    }
    return result;
  }
  function paceStep(d,q,k,j){
    if(k==='heel'&&d.trim)q.heel[j]^=1;
    if(k==='walk')q.n[j]++;
    if(k==='back')q.n[j]--;
    q.n[j]=clamp(q.n[j],0,Math.floor(24/stride(d,q,j)));
  }
  function paceHint(d,q,w){
    for(let i=0;i<2;i++){
      if(q.heel[i]!==w.heel[i])return ['heel',i];
      if(q.n[i]!==w.n[i])return [q.n[i]<w.n[i]?'walk':'back',i];
    }
  }

  // The white stripe passes the ground once per revolution. A loaded
  // tire has its own measured rollout. Distances are in painted slats.
  const roll=d=>d.rim-d.load;
  const location=(d,q)=>roll(d)*q.u/4;
  function ride(d,q){
    const actual=location(d,q),dial=q.u*q.dial/4,goal=d.marks[q.at],done=q.at===d.marks.length;
    const wrong=q.u>=4&&q.dial===d.rim&&d.load>0;
    return {actual,dial,goal,done,wrong,trail:show(q.u/4)+' turns × '+q.dial+' = '+show(dial)+' slats',
      answer:d.marks.map(show).join(' · ')+' slats',note:done?'The painted stripe is exactly where the parcel ought to be.':
        actual!==goal?actual<goal?'The next stop is ahead.':'You’ve gone past. Back up a little.':
        q.dial!==roll(d)?'The wheel is here and the dial is somewhere else. Count the slats under one turn of the loaded tire.':
        'The front wheel and the dial agree. Leave a parcel here.'};
  }
  function rideWitness(d){
    const ticks=d.marks.map(mark=>mark*4/roll(d));
    return ticks.every((v,i)=>Number.isInteger(v)&&v>0&&v<=32&&(!i||v>ticks[i-1]))?{dial:roll(d),ticks}:null;
  }
  function rideStep(d,q,k,j){
    if(q.at===d.marks.length&&k!=='return'&&k!=='roll')return;
    if(k==='spin'){
      const start=q.at?d.marks[q.at-1]*4/roll(d):0;
      q.u=clamp(q.u+j,start,32);
    }
    if(k==='gear')q.dial=clamp(q.dial+j,3,14);
    if(k==='mark'&&q.at<d.marks.length&&location(d,q)===d.marks[q.at]&&q.dial===roll(d))q.at++;
    if(k==='roll')q.tried=true;
    if(k==='return'&&q.at>0)q.at--;
  }
  function rideHint(d,q,w){
    if(q.dial!==w.dial)return ['gear',Math.sign(w.dial-q.dial)];
    const left=w.ticks[q.at]-q.u;
    return left?['spin',Math.sign(left)*(Math.abs(left)>=4?4:1)]:['mark',0];
  }

  // Each seam takes two sides out of the clothesline. A napkin hangs
  // straight down an edge, so the two sides of an inside corner both count.
  const around=k=>[k>=5?k-5:-1,k%5<4?k+1:-1,k<15?k+5:-1,k%5?k-1:-1];
  const adj=list(20).map(i=>around(i).filter(v=>v>=0));
  const neighborsOf=p=>Array.from(new Set(p.flatMap(k=>adj[k])));
  const seams=p=>sum(p.map(i=>adj[i].filter(k=>k<i&&p.includes(k)).length));
  const edges=p=>4*p.length-2*seams(p);
  function joined(p){
    if(p.length<2)return true;
    const start=new Set(p.slice(0,1));
    for(const i of start)for(const j of adj[i])if(p.includes(j))start.add(j);
    return start.size===p.length;
  }
  function linen(d,q){
    const p=q.p,n=p.length,j=seams(p),edge=4*n-2*j,chain=joined(p);
    const wrong=n>=3&&j>0&&n===d.need&&chain&&edge!==d.edge;
    const done=n===d.need&&edge===d.edge&&chain;
    return {n,j,edge,chain,done,wrong,trail:'4 × '+n+' − 2 × '+j+' = '+edge,
      answer:n+' tables · '+edge+' linen squares',
      note:!chain?'The benches should meet edge to edge. A corner can’t hold the clip.':
        n!==d.need?'Bring another table up against this one.':done?'Every napkin has its own little stretch of line.':
        edge>d.edge?'Too much line. Make two edges meet by bringing the tables closer together.':
        'Short of line. Try opening the shape out so fewer edges touch.'};
  }
  // Enumerate connected groups, starting at the only fixed table. A bit
  // mask remembers each set once even if we reached it in different orders.
  function linenWitness(d,p=[]){
    if(d.holes.includes(d.peg)||d.edge<4||d.edge%2||d.edge>2*d.need+2)return null;
    const seen=new Set();
    const inventory=[d.peg];let best=null,fit=-1;
    function visit(mask){
      if(seen.has(mask)||fit>=p.length)return;
      seen.add(mask);
      if(inventory.length===d.need){
        if(edges(inventory)!==d.edge)return;
        const keep=p.filter(x=>inventory.includes(x)).length;
        if(keep>fit){best=inventory.slice();fit=keep;}
        return;
      }
      const choices=neighborsOf(inventory).filter(v=>!(mask&(1<<v))&&!d.holes.includes(v));
      for(const v of choices.sort((a,b)=>Number(p.includes(b))-Number(p.includes(a)))){
        inventory.push(v);visit(mask|(1<<v));inventory.pop();
        if(fit===p.length)break;
      }
    }
    visit(1<<d.peg);return best;
  }
  function linenStep(d,q,k,j){
    if(k==='move'){
      const x=wrap(q.at%5+(j===1?1:j===3?-1:0),5),y=wrap((q.at/5|0)+(j===2?1:j===0?-1:0),4);
      q.at=y*5+x;
    }else if(k==='place'){
      q.at=j;
      if(j===d.peg||d.holes.includes(j))return;
      if(q.p.includes(j))q.p=q.p.filter(v=>v!==j);
      else if(q.p.length<d.need)q.p.push(j);
    }
  }
  function linenHint(d,q,w){
    const k=q.p.find(v=>!w.includes(v))??w.find(v=>!q.p.includes(v));
    return ['place',k];
  }

  // Keep the same tension and mass per unit length. The pitch of this
  // ideal string is 4320 Hz times one notch divided by the playing length.
  const hz=l=>4320/l;
  const target=d=>d.line.map(x=>x*d.open/24);
  const heard=q=>q.p.map(k=>Math.round(hz(k)));
  function string(d,q){
    const line=target(d),done=same(line,q.p),at=line.findIndex((l,i)=>l!==q.p[i]);
    const wrong=q.p.length>1&&q.p[0]!==q.p[1]&&line[1]<line[0]&&q.p[1]>q.p[0]||
      d.open!==24&&q.p.length>0&&q.p[0]===24;
    const last=at===-1?line.length-1:at;
    return {line,done,at,wrong,trail:'4320 ÷ '+q.l+' ≈ '+show(hz(q.l))+' Hz',answer:heard(q).join(' · ')+' Hz',
      note:done?'The two voices fit into the same tune.':
        !q.p.length?'Try the bottom of the tune first.':q.p.length>last?(
          q.p[last]>line[last]?'The string at place '+(last+1)+' sounds low. Take a little length off it.':
          'The note at place '+(last+1)+' is high. A little more string will help.'):
        q.l===line[last]?'That one fits. Pluck it into the next space.':q.l>line[last]?'Try a shorter piece of string.':'Try a longer piece of string.'};
  }
  function stringWitness(d){
    const w=target(d);
    return w.every(k=>Number.isInteger(k)&&k>=6&&k<=24)?w:null;
  }
  function stringStep(d,q,k,j){
    if(k==='length')q.l=clamp(j,6,24);
    if(k==='pluck'&&q.p.length<d.line.length)q.p.push(q.l);
    if(k==='lift')q.p.pop();
    if(k==='clear')q.p=[];
  }
  function stringHint(d,q,w){
    const i=w.findIndex((n,k)=>n!==q.p[k]);
    if(i<0)return;
    if(i<q.p.length)return ['lift',0];
    if(w[i]!==q.l)return ['length',w[i]];
    return ['pluck',0];
  }

  // Motion of the packet and the blue shelf. Both pass through (T,f(T)).
  // At T a smooth handoff also requires their velocities to agree.
  const height=(d,t)=>d.a*t*t+d.b*t;
  const slope=(d,t=d.t)=>2*d.a*t+d.b;
  const beltAt=(d,q,t)=>height(d,d.t)+(t-d.t)*q.v;
  const small=q=>2/2**q.zoom;
  const chord=(d,q,side)=>slope(d)+d.a*side*small(q);
  function lift(d,q){
    const speed=slope(d),left=chord(d,q,-1),right=chord(d,q,1),average=height(d,d.t)/d.t;
    const wrong=q.launch>0&&q.v===average&&speed!==average;
    const done=q.v===speed&&q.launch>0&&q.landed;
    return {speed,left,right,average,done,wrong,trail:'Δ height ÷ Δ time   ·   '+show(left)+' | '+show(right),
      answer:show(speed)+' floors a beat at beat '+d.t,
      note:done?'For one instant the paper rests still between the two shelves.':
        q.v===speed?'Try the handoff at this speed.':
        q.v===average?'That fits the whole trip from home. What happens in the last little bit?':
        !q.zoom?'Look at the packet just before and after the bell. Try a smaller interval.':
        q.v<Math.min(left,right)?'The blue shelf is going too slowly upward, or too fast downward.':
        q.v>Math.max(left,right)?'The blue shelf is going too fast upward, or too slowly downward.':
        'Keep shrinking the two intervals. Where would the two speeds meet?'};
  }
  const liftWitness=d=>Math.abs(slope(d))<=24?{v:slope(d)}:null;
  function liftStep(d,q,k,j){
    if(k==='zoom')q.zoom=clamp(q.zoom+j,0,6);
    if(k==='side')q.side*=-1;
    if(k==='v'){q.v=clamp(q.v+j,-24,24);q.landed=false;}
    if(k==='set'){q.v=clamp(j,-24,24);q.landed=false;}
    if(k==='launch'){q.launch++;q.landed=q.v===slope(d);}
  }
  function liftHint(d,q,w){
    if(q.zoom<3)return ['zoom',1];
    if(q.v!==w.v)return ['set',w.v];
    return ['launch',0];
  }

  // A half-minute with linear flow from a to b delivers (a+b)/4 cups.
  // Store heights in half units, volumes in quarters. Exact integer
  // comparisons work even at the small hinge in a steep section.
  function cuts(d,q){
    const rows=[];
    for(let j=0;j<8;){
      const start=d.rates[j],stop=d.rates[j+1],end=d.rates[j+2];
      const step=q.split[j>>1]?1:2;
      const bent=step===2&&2*stop!==start+end;
      const amount=step===1?start+stop:start+2*stop+end;
      const h=q.h[j],capacity=step*h;
      rows.push({j,step,bent,amount,h,capacity,fit:capacity===amount&&!bent,left:start,right:step===1?stop:end});
      j+=step;
    }
    return rows;
  }
  const catchment=d=>sum(d.rates.slice(0,-1).map((k,i)=>k+d.rates[i+1]))/4;
  function rain(d,q){
    const rows=cuts(d,q),capacity=sum(rows.map(x=>x.capacity))/4,actual=catchment(d),done=rows.every(x=>x.fit);
    const selected=rows.find(r=>r.j===q.at)||rows[0];
    const wrong=!done&&(actual===capacity||rows.every(r=>r.h===r.left*2)&&rows.some(r=>r.left!==r.right));
    const bad=selected.fit?rows.find(r=>!r.fit):selected;
    const more=bad&&bad.capacity<bad.amount;
    return {rows,selected,capacity,actual,done,wrong,trail:'Catch '+show(capacity)+'   ·   Rain '+show(actual)+' cups',
      answer:show(actual)+' cups in four minutes',
      note:done?'Every little roof catches exactly its share of the rain.':
        selected.fit?'This tray fits. Look for an empty line or a little spill.':
        bad.bent?'There’s a bend under this tray. Split it at the half-minute.':
        more?'The water will run over here. Slide the tray up toward the middle of the slope.':
        'This tray has room left over. Slide it down a little.'};
  }
  function rainWitness(d){
    const split=list(4).map(j=>Number(2*d.rates[j*2+1]!==d.rates[j*2]+d.rates[j*2+2]));
    const h=d.rates.slice(0,8).map((x,j)=>!split[j>>1]&&j%2===0?x+d.rates[j+2]:x+d.rates[j+1]);
    return {split,h};
  }
  function rainStep(d,q,k,j){
    if(k==='select')q.at=q.split[j>>1]?j:j&~1;
    if(k==='draw'){
      q.at=q.split[j[0]>>1]?j[0]:j[0]&~1;
      q.h[q.at]=j[1];
    }
    if(k==='next'){
      const cols=cuts(d,q),pos=cols.findIndex(r=>r.j===q.at);
      q.at=cols[wrap(pos+j,cols.length)].j;
    }
    if(k==='hinge'){
      const t=j>>1,base=t*2;
      q.split[t]^=1;q.at=base;
      if(q.split[t])q.h[base+1]=q.h[base];
    }
    if(k==='up')q.h[q.at]=clamp(q.h[q.at]+j,0,12);
    if(k==='set')q.h[q.at]=clamp(j,0,12);
    if(k==='left')q.h=d.rates.slice(0,8).map(x=>2*x);
    if(k==='right')cuts(d,q).forEach(v=>q.h[v.j]=2*v.right);
  }
  function rainHint(d,q){
    const v=rain(d,q);
    const first=v.rows.find(r=>!r.fit);
    if(first.j!==q.at)return ['select',first.j];
    if(first.bent)return ['hinge',first.j];
    return ['set',first.left+first.right];
  }

  // Carry an arrow once around a closed line of axles. A crossed belt
  // reverses it. A working return must agree with the driven wheel.
  function drive(d,q){
    const n=d.want.length;
    const turns=[1];
    for(let k=0;k<n;k++)turns.push(turns[k]*(q.cross[k]?-1:1));
    const wrong=turns[n]===-1;
    const miss=d.want.findIndex((v,i)=>v&&v!==turns[i]);
    const done=!wrong&&miss===-1,flips=sum(q.cross);
    return {turns,flips,miss,done,wrong,trail:'(−1) raised to '+flips+'   =   '+signed(turns[n]),
      answer:turns.slice(0,-1).map(v=>v>0?'↻':'↺').join('   '),
      note:done?'The last wheel returns the first arrow the way it found it.':
        wrong?'The return belt wants the first axle to turn both ways. Try changing one crossing.':
        'The belt turns, but wheel '+(miss+1)+' needs to go the other way. Switch the two belts on either side of it.'};
  }
  function driveWitness(d,q){
    let best=null,dist=Infinity;
    const n=d.want.length;
    for(let m=0;m<(1<<n);m++){
      const cross=list(n).map(i=>(m>>i)&1);
      if(d.locks.some(i=>cross[i]!==d.first[i]))continue;
      if(!drive(d,{cross}).done)continue;
      const moves=cross.filter((v,i)=>v!==(q?.cross||d.first)[i]).length;
      if(moves<dist){best=cross;dist=moves;}
    }
    return best;
  }
  function driveStep(d,q,k,j){
    if(k==='swap'&&!d.locks.includes(j))q.cross[j]^=1;
    if(k==='test')q.test++;
  }
  const driveHint=(d,q,w)=>['swap',w.findIndex((v,i)=>v!==q.cross[i])];

  const blank=(i,d)=>[
    ()=>({n:[0,0],heel:[0,0]}),
    ()=>({u:0,dial:d.rim,at:0,tried:false}),
    ()=>({p:[d.peg],at:d.peg}),
    ()=>({l:24,p:[]}),
    ()=>({v:0,zoom:0,side:1,launch:0,landed:false}),
    ()=>({at:0,split:[0,0,0,0],h:Array(8).fill(0)}),
    ()=>({cross:d.first.slice(),test:0})
  ][i]();
  const models=[paces,ride,linen,string,lift,rain,drive];
  const actions=[paceStep,rideStep,linenStep,stringStep,liftStep,rainStep,driveStep];
  const witnesses=[shoeWitness,rideWitness,(d,q)=>linenWitness(d,q?.p),stringWitness,liftWitness,rainWitness,driveWitness];
  const hints=[paceHint,rideHint,linenHint,stringHint,liftHint,rainHint,driveHint];
  const inspect=(i,d,q)=>models[i](d,q);
  const solve=(i,d,q)=>witnesses[i](d,q);
  const start=(i,d)=>({i,d:copy(d),q:blank(i,d),steps:0});
  function move(card,key,j=0){
    actions[card.i](card.d,card.q,key,j);
    card.steps++;
    return inspect(card.i,card.d,card.q);
  }
  function hint(card){
    const {i,d,q}=card;
    if(inspect(i,d,q).done)return;
    // Keep one construction throughout a run of hints. This matters if
    // two different table layouts preserve the same amount of your work.
    if(!card.witness)card.witness=solve(i,d,q);
    if(card.witness)return hints[i](d,q,card.witness);
  }
  function trial(i,d){
    const card=start(i,d),path=[];
    let v=inspect(i,d,card.q);
    for(let k=0;k<96&&!v.done;k++){
      const a=hint(card);if(!a)break;
      path.push(a);v=move(card,...a);
    }
    return {path,card,result:v};
  }
  function why(i,d){
    const out=[
      ()=>d.trim?'Even with the short heels a boot passes the line without landing there.':'Neither boot can take part of a step. Try a different line or fit a short heel.',
      ()=>'The dial stops at quarter turns. The stripe comes round every '+roll(d)+' slats. The requested stops must go forward and lie on quarter marks within eight turns.',
      ()=>'No connected group of '+d.need+' tables can leave '+d.edge+' free edges here. Every seam takes a pair. The chair marked with brass must stay.',
      ()=>'The new voice needs a bridge at part of a notch or beyond the end of the string. The workshop can only cut whole notches from 6 to 24.',
      ()=>'The blue shelf can move at up to 24 floors a beat. The paper gets there at '+slope(d)+'.',
      ()=>'Following every bend and using the middle of each slope will give the amount.',
      ()=>'The pinned belts fix some of the arrows. Even changing every loose belt cannot give all those directions at once.'
    ];
    return out[i]();
  }
  return {clamp,wrap,sum,same,list,copy,show,label,signed,ratio,originals,layout,alternate,stride,place,roll,location,around,
    seams,edges,joined,hz,target,heard,height,slope,beltAt,small,chord,cuts,catchment,inspect,solve,start,move,hint,trial,why};
})();
