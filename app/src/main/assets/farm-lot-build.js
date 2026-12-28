/* A town can change its mind. The value of the timber and paint is
   returned in full, and a plot can trade places with another for free. */
'use strict';
window.FarmLotBuild=(()=>{
  const G=FarmLotGoods,T=FarmLotTown,H=FarmLotFolk;
  const own=()=>!!FarmLife.profile&&FarmLife.household&&!FarmLife.visiting;
  const key='stationLot';
  function blank(){
    return {day:0,coins:43,sites:Array(20).fill(null),stock:G.stock({fruit:2,wood:2,paper:2,cloth:2}),
      projects:{},help:{},nights:[],arrivals:0,title:'The lot behind the station'};
  }
  const state=()=>own()?FarmLife.get(key)||blank():blank();
  const save=(q,delta={})=>own()&&FarmLife.merge({[key]:{...q,...delta,started:true}});
  const stamp=(id,s)=>FarmLife.event('lot-'+id,s);
  const started=()=>!!state().started;
  const site=(i,q=state())=>q.sites[i];
  const count=(q=state())=>q.sites.filter(Boolean).length;
  const amount=(q=state())=>Object.keys(q.help).length;
  const works=(q=state())=>Object.keys(q.projects).length;
  const has=(k,q=state())=>H.has(k)&&!!q.help[k];
  const granted=(m,q=state())=>q.projects[m]!=null;
  const visited=(q=state())=>q.nights.length>0;
  const first=k=>state().sites.findIndex(b=>b?.type===k);
  const current=()=>FarmGame.inspect().area||'';
  const onLot=()=>G.areas.includes(current());
  const back=['Return to the present',()=>FarmDay.present(),'present'];
  const close=['Back outside',()=>closeModal(),'close'];
  const refresh=()=>{if(onLot())FarmGame.recast();};
  function start(i){
    if(started()||![0,1,2,3].includes(i))return false;
    const q=blank();
    for(let j=0;j<2;j++){
      const type=G.keys[i+4*j];
      q.sites[j?12:7]={type,level:1,color:(i+j*2)%6};
    }
    if(i===2){
      q.sites[11]={type:'mill',level:1,color:4};q.coins-=G.price('mill');
    }
    const ok=save(q,{pair:i,chosen:7});
    if(ok)stamp('open','Two awnings and a key to the ticket office.');
    return ok;
  }
  function change(i,fn){
    if(!G.inside(i))return false;
    const q=state();
    if(!q.started)return false;
    const sites=q.sites.slice(),patch=fn(q,sites[i]?{...sites[i]}:null,sites);
    if(!patch)return false;
    const ok=save(q,{sites,chosen:i,...patch});
    if(ok)refresh();
    return ok;
  }
  function build(i,type){
    return change(i,(q,b,sites)=>{
      if(b||!G.valid(type)||q.coins<G.price(type))return;
      sites[i]={type,level:1,color:(i+G.idx(type))%6};
      return {coins:q.coins-G.price(type)};
    });
  }
  function up(i){
    return change(i,(q,b,sites)=>{
      if(!b||b.level>2)return;
      const cost=G.price(b.type,b.level+1);
      if(q.coins<cost)return;
      b.level++;sites[i]=b;
      return {coins:q.coins-cost};
    });
  }
  function alter(i,key,v){
    return change(i,(q,b,sites)=>{
      if(!b)return;
      if(key==='color'&&Number.isInteger(v)&&G.colors[v])b.color=v;
      else if(key==='closed'&&typeof v==='boolean')b.closed=v;
      else return;
      sites[i]=b;
      return {};
    });
  }
  function remove(i){
    return change(i,(q,b,sites)=>{
      if(!b)return;
      sites[i]=null;
      return {coins:q.coins+G.value(b)};
    });
  }
  function move(i,j){
    return change(i,(q,b,sites)=>{
      if(!b||!G.inside(j)||i===j)return;
      sites[i]=sites[j];sites[j]=b;
      return {chosen:j};
    });
  }
  function clean(s){
    return typeof s==='string'?[...s.replace(/[\u0000-\u001f\u007f]/g,' ').replace(/\s+/g,' ').trim()].slice(0,32).join(''):'';
  }
  function rename(s){
    const q=state(),title=clean(s);
    if(!q.started||!title)return false;
    return save(q,{title});
  }
  function grant(k){
    const q=state();
    if(!H.has(k)||!q.started||has(k,q)||!G.covers(q.stock,H.gift(k)))return false;
    const stock={...q.stock};G.add(stock,H.gift(k),-1);
    const ok=save(q,{stock,help:{...q.help,[k]:{day:q.day}},coins:q.coins+5,last:k});
    if(ok){
      stamp('neighbor-'+k,H.name(k)+' · '+H.people[k][5]);
      if(amount()===40)stamp('forty','The station is keeping all forty things on the wall.');
      refresh();
    }
    return ok;
  }
  function project(m,i){
    const q=state();
    if(!q.started||!Number.isInteger(m)||m<0||m>Math.min(11,q.day)||![0,1].includes(i)||granted(m,q))return false;
    const cost=T.plan(m)[1];
    if(!G.covers(q.stock,cost))return false;
    const stock={...q.stock};G.add(stock,cost,-1);
    const ok=save(q,{stock,projects:{...q.projects,[m]:i},coins:q.coins+8});
    if(ok){stamp('plan-'+m,T.issue(m)[6]+' · '+T.plan(m)[0]);refresh();}
    return ok;
  }
  return {own,key,blank,state,save,stamp,started,site,count,amount,works,has,granted,visited,first,current,onLot,back,close,
    refresh,start,build,up,alter,remove,move,clean,rename,grant,project};
})();
