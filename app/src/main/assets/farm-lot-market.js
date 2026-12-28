/* All the work on a Saturday, from deliveries through sundown, is one
   local save transaction. A preview uses the very same computation. */
'use strict';
window.FarmLotMarket=(()=>{
  const G=FarmLotGoods,T=FarmLotTown,B=FarmLotBuild,H=FarmLotFolk;
  const cost=(k,d)=>G.item(k)[2]+Number(T.issue(d)[3]===k)*2;
  const sell=(k,d)=>cost(k,d)-1;
  function buy(k,n){
    const q=B.state(),stock={...q.stock};
    if(!q.started||!G.goods.includes(k)||!Number.isInteger(n)||!n||Math.abs(n)>999||stock[k]+n<0)return false;
    const coins=q.coins-n*(n>0?cost:sell)(k,q.day);
    if(coins<0)return false;
    stock[k]+=n;return B.save(q,{stock,coins});
  }
  function place(q,i){
    return q.sites[i]&&!q.sites[i].closed;
  }
  function linked(q,i){
    if(!place(q,i))return false;
    const partner=G.partner(q.sites[i].type);
    return q.sites.some((b,j)=>b?.type===partner&&place(q,j)&&G.distance(i,j)===1);
  }
  const forecast=q=>T.issue(q.day);
  function regulars(q,t){
    return H.keys.filter(k=>H.job(k)===t&&B.has(k,q));
  }
  const bonus=(q,t)=>Number(regulars(q,t).length>0);
  function task(q,i){
    const b=q.sites[i];
    if(!b)return null;
    const {type,level,closed}=b,phase=G.stage(type),out=G.output(type);
    const near=linked(q,i),guest=bonus(q,type);
    const [,,,sought,favored,weather]=forecast(q);
    const sun=phase===0&&['Sun','Snow','Breeze','Rain'][G.idx(type)]===weather;
    const yieldPerRun=G.batch(type);
    return {i,type,level,phase,out,near,guest,sun,sought,favored,per:yieldPerRun,closed:!!closed,
      wants:G.need(type),runs:0,batch:0,coins:0,people:0,needs:{},used:{},bonus:0};
  }
  // Give each open stall one batch before giving anybody a second.
  // Ties for scarce ingredients are settled west to east on each row.
  function run(q=B.state()){
    const rows=q.sites.map((s,i)=>task(q,i)),stock={...q.stock},made=G.stock(),used=G.stock();
    const rent=6+B.works(q),donations=Math.floor(B.amount(q)/4);
    let income=rent+donations,people=0,connections=0;
    for(let phase=0;phase<3;phase++){
      for(let turn=0;turn<3;turn++){
        for(let r of rows){
          if(!r||r.phase!==phase||r.closed||r.level<=turn)continue;
          if(!G.covers(stock,r.wants)){
            r.needs=G.short(r.wants,stock);
            continue;
          }
          G.add(stock,r.wants,-1);G.add(r.used,r.wants);G.add(used,r.wants);
          r.runs++;
          let coins=0,crowd=0,extra=0;
          if(phase<2){
            extra=turn===0?Number(r.near)+r.guest+Number(r.sun):0;
            const units=r.per+extra;
            r.batch+=units;r.bonus+=extra;made[r.out]+=units;stock[r.out]+=units;
            crowd=1+extra;
            coins=1+Number(r.out===r.sought)*2;
          }else{
            extra=Number(r.type===r.favored)*6+Number(r.near)*4+r.guest*2;
            r.bonus+=extra;coins=r.per+extra;crowd=Math.floor(coins/3);
          }
          if(turn===0&&r.near)connections++;
          r.coins+=coins;r.people+=crowd;income+=coins;people+=crowd;
        }
      }
    }
    const bottlenecks=rows.filter(r=>r&&!r.closed&&r.runs<r.level);
    const gain=G.stock(),loss=G.stock();
    for(let k of G.goods){
      const diff=stock[k]-q.stock[k];
      gain[k]=Math.max(0,diff);loss[k]=Math.max(0,-diff);
    }
    return {before:q.stock,rows,day:q.day,stock,made,used,people,connections,bottlenecks,income,rent,donations,gain,loss,coins:q.coins+income};
  }
  function advance(day){
    const q=B.state();
    if(!q.started||q.day!==day)return false;
    const {income,people,connections,gain,loss,stock,coins,bottlenecks}=run(q);
    const record={day,income,people,connections,gain,loss,stalls:B.count(q),missing:bottlenecks.length};
    const photo=day===11?{day,title:q.title,sites:q.sites,projects:q.projects,help:q.help,arrivals:q.arrivals+people}:q.photo;
    const ok=B.save(q,{photo,stock,coins,day:day+1,arrivals:q.arrivals+people,nights:[record,...q.nights].slice(0,12),
      record:people>(q.record?.people??-1)?record:q.record});
    if(!ok)return false;
    if(!day)B.stamp('first','A first Saturday on the station lot.');
    if(day===11)B.stamp('year','A whole year of Saturdays.');
    if(connections>=12)B.stamp('neighbors','Twelve interlocking awnings.');
    if(people>=100)B.stamp('crowd','One hundred people at the station.');
    B.refresh();
    return true;
  }
  function sentence(r){
    if(!r)return 'An open patch of grass.';
    if(r.closed)return 'Taking the day off.';
    const result=r.out?r.batch+' '+G.title(r.out).toLowerCase():r.coins+' coins';
    const first=r.runs?(G.sum(r.used)?G.words(r.used)+' → ':'')+result:'';
    return [first,r.runs<r.level?'Short '+G.words(r.needs):''].filter(Boolean).join(' · ');
  }
  return {cost,sell,buy,place,linked,forecast,regulars,bonus,task,run,advance,sentence};
})();
