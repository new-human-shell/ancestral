/* The Lower River, a fictional city in the margin of We. Six four-hour
   watches to a day. Only a reader's choices can end a season. */
'use strict';
window.FarmRiver=(()=>{
  const homes=[
    ['reed','dock','House of Reeds','The boatyard','Boatmen','Reed mat','Reeds','Cross the current','REEDS','BOATS','#258687'],
    ['grain','oven','The round house','The bread ovens','Bakers','Flatbread','Barley','Measure the grain','BREAD','OVENS','#be6136'],
    ['clay','kiln','The house with blue doors','The potters’ yard','Potters','Painted jar','River clay','Carry fire','CLAY','KILN','#944347'],
    ['flax','vat','The house of a hundred knots','The dyers’ steps','Dyers','Blue cloth','Flax','Weave both faces','KNOTS','DYE','#435399'],
    ['fruit','press','The house in the branches','The olive terraces','Pressers','Oil flask','Olives','Roll a millstone','OLIVE','PRESS','#576838'],
    ['salt','pan','The low house','The salt pans','Salt gatherers','Salt cake','Brine','Follow the light','SALT','PANS','#885285']
  ].map(([home,shop,name,place,trade,good,raw,exercise,hSign,sSign,shade],i)=>
    ({home,shop,name,place,trade,good,raw,exercise,hSign,sSign,shade,i}));
  const watches=['First light','The market opens','High sun','Long shadows','Lamps','Deep night'];
  const seasons=['First rain','Green month','Cutting time','The long dry'];
  const ages=['The first roofs','The white stair','The lower river'];
  const levels=['Learner','Hand','Teacher','Master'];
  const monikers=['The gates','The price of a loaf','A share of water','The public roll'];
  const C=()=>FarmRiverCity,P=()=>FarmRiverPeople;
  const day=s=>1+Math.floor(s.step/6);
  const watch=s=>s.step%6;
  const night=s=>watch(s)>=4;
  const gen=s=>Math.min(2,Math.floor(s.records.length/4));
  const season=s=>s.records.length>=12?Math.floor(s.step/18)%4:s.records.length%4;
  const era=s=>ages[gen(s)];
  const flood=s=>[3,7,10].includes(s.records.length)&&!s.ruling?.done;
  const time=s=>seasons[season(s)]+'   ·   Day '+day(s)+'   ·   '+watches[watch(s)];
  const book=()=>FarmLife.get('books',{});
  const slot=()=>Math.floor(Date.now()/14400000);
  const blank=()=>Array(6).fill(0);
  const log=(s,line)=>{
    s.news.unshift({step:s.step,line});
    if(s.news.length>18)s.news.length=18;
  };
  const add=(s,i,n=1)=>s.pack[i]+=n;
  const finished=s=>s.records.length===12;
  const house=s=>s.house==null?null:homes[s.house];
  const ready=()=>FarmLife.get('lowerRiver',null);
  function seed(){
    const we=book().we||{},fold=book().fold||{};
    return {step:0,stamp:slot(),house:null,records:[],ruling:{},seen:{},talk:{},visits:{},friends:{},
      news:[],homeStories:{},furnish:{},games:{},gifts:{},voyage:{},
      mastery:blank(),trust:blank(),wealth:blank(),skill:blank(),stock:[3,5,4,2,5,3],pack:blank(),
      water:[1,1,1,1,1,1],coins:8,publicWorks:blank(),digest:{},
      trace:{reader:FarmLife.profile?.name||'Reader',first:we.found?.[0],stone:we.who||'',well:fold.well||'',
        note:we.gloss||'',recipe:!!fold.paths?.we?.recipe,footsteps:0}};
  }
  const save=s=>FarmLife.set('lowerRiver',s);
  const event=(id,caption)=>FarmLife.event('river-'+id,caption);
  function read(){
    const s=ready()||seed(),n=slot();
    if(!s.trace.recipe&&book().fold?.paths?.we?.recipe){
      s.trace.recipe=true;if(ready())save(s);
    }
    if(n>s.stamp){
      const delta=Math.min(42,n-s.stamp),was=s.step;
      for(let j=0;j<delta;j++)tick(s);
      s.absence={was,delta};
      s.stamp=n;save(s);
    }
    return s;
  }
  // The hand is the version that survived. Looking through another
  // roll changes the physical city but never the original record.
  function source(s,index){
    const r=s.records[index];
    if(!r)return -1;
    return s.lens!=null?s.lens:r.hand;
  }
  function indexOf(s,domain){
    for(let i=s.records.length-1;i>=0;i--)if(i%4===domain)return i;
    return -1;
  }
  function law(s,domain){return source(s,indexOf(s,domain));}
  const gate=s=>law(s,0);
  const priceRule=s=>law(s,1);
  const share=s=>law(s,2);
  const roll=s=>law(s,3);
  function waterFor(s,i){
    const policy=share(s);
    const bonus=policy<0?0:Number(policy===0?i%2===0:i%2===1);
    return s.water[i]+bonus+Number(!!s.furnish[i]?.goods.includes(2));
  }
  function current(s){
    return {hand:s.lens,turn:s.records.length,season:season(s),age:gen(s),phase:watch(s),night:night(s),flood:flood(s),gate:gate(s)};
  }
  const rawPrices=[4,3,5,6,4,5];
  function price(s,i){
    const common=rawPrices[i]+Math.floor((5-s.stock[i])/2);
    const wet=season(s)===0&&i===0||season(s)===3&&i===5;
    const fair=(day(s)+2*gen(s))%6===i;
    const bias=priceRule(s);
    const toll=bias===0&&i!==1?1:bias===1&&s.trust[i]>=2?-1:0;
    const buy=Math.max(2,common+Number(wet)-Number(fair)+toll);
    return {buy,sell:Math.max(1,buy-1)};
  }
  function wanted(s,i){
    const n=(i+1+(day(s)+gen(s)+i)%5)%6;
    return {item:n,reward:rawPrices[n]+4+Math.min(2,Math.floor(s.trust[i]/4))};
  }
  function tick(s){
    s.step++;
    const w=watch(s),d=day(s),g=gen(s),old=s.stock.slice();
    for(const h of homes){
      const i=h.i,water=waterFor(s,i),opens=(i*3+g)%4+1;
      if(w===opens&&water+(s.publicWorks[i]?1:0)>0){
        s.stock[i]=Math.min(12,s.stock[i]+1+Number(water>1)+Number((d+i)%4===0));
      }
      if(w===5){
        const need=wanted(s,i).item;
        if(s.stock[need]>1){
          s.stock[need]--;
          s.wealth[i]++;
          s.digest[i]={need,day:d};
        }
      }
    }
    const index=(d+g+w)%6;
    if(w===0){
      const demand=(index+2)%6;
      s.stock[index]=Math.min(12,s.stock[index]+2);
      s.stock[demand]=Math.max(1,s.stock[demand]-2);
      log(s,'The caravan brought '+homes[index].good.toLowerCase()+' and asked for '+homes[demand].good.toLowerCase()+'.');
    }
    if(w===1||w===4){
      const i=s.stock.findIndex((v,i)=>v>old[i]);
      const h=homes[i<0?index:i];
      const person=P().name(P().who(s,h.i,w===1?1:2));
      log(s,i>=0?person+' took '+(s.stock[i]-old[i])+' more bundles to market for '+h.name.toLowerCase()+'.':
        person+' carried an empty basket all the way to '+homes[(h.i+3)%6].name.toLowerCase()+' and came back with it almost too heavy to lift.');
    }
    if(w===5){
      const h=homes[(d+2)%6],from=P().who(s,h.i,0);
      const mail=(s.mail??=[]);
      mail.unshift({from,day:d,step:s.step,line:P().postcard(s,h.i)});
      if(mail.length>18)mail.length=18;
    }
  }
  function advance(s,n=1){
    for(let j=0;j<n;j++)tick(s);
    save(s);rebuild();
  }
  function rebuild(){
    if(C().has(FarmGame.inspect().area))FarmGame.recast();
  }
  function receive(s,i,count,j){
    const first=s.skill[i]===0;
    s.skill[i]++;s.trust[i]++;add(s,i,count);
    if(first)event('hand-'+i,'We learned to make '+homes[i].good.toLowerCase()+' beside the Lower River.');
    if(j===s.mastery[i]){
      s.mastery[i]++;
      if(j===2)event('teacher-'+i,'Someone in the city calls us a teacher now.');
    }
    s.trace.firstTrade??=i;
    log(s,'At '+homes[i].place.toLowerCase()+', you made '+count+' · '+homes[i].good.toLowerCase()+'.');
    advance(s);
  }
  const level=(s,i)=>s.mastery[i];
  function transfer(s,i,action){
    const {buy,sell}=price(s,i);
    if(action==='buy'){
      if(!s.stock[i])return 'The stall is empty. Make one at the workshop or come back after the next delivery.';
      if(s.coins<buy)return 'You need '+(buy-s.coins)+' more silver pieces. A workshop will pay in goods.';
      s.coins-=buy;s.stock[i]--;add(s,i);
    }else{
      if(!s.pack[i])return 'There is none in your basket. The workers will show you how to make one.';
      if(s.stock[i]>=12)return 'This stall is full. A neighbor may still have a use for one.';
      s.coins+=sell;s.stock[i]++;add(s,i,-1);
    }
    s.sales=(s.sales||0)+1;save(s);
    return action==='buy'?'Bought for '+buy+' silver.':'Sold for '+sell+' silver.';
  }
  function keep(s,id,obj){
    const key=s.records.length+':'+id;
    if(s.seen[key]&&(!obj||s.trace.firstLook))return;
    if(!s.seen[key]){s.seen[key]=true;s.trace.footsteps++;s.trace.firstRoom??=id;}
    if(obj)s.trace.firstLook??=obj;
    save(s);
  }
  const news=s=>s.news.slice(0,6).map(x=>watches[x.step%6]+'   ·   '+x.line);
  function summary(){
    const s=ready();
    return {entered:!!s,term:s?.records.length||0,settled:s?.house!=null,home:s&&house(s)?.name||'',
      day:s?day(s):0,finished:!!s&&finished(s),copy:s?.lastCopy||'',crafts:s?s.skill.filter(Boolean).length:0};
  }
  return {homes,ages,seasons,watches,levels,monikers,watch,day,gen,season,era,flood,night,time,book,finished,house,
    log,news,save,read,ready,event,current,source,indexOf,law,gate,priceRule,share,roll,waterFor,price,wanted,tick,advance,
    rebuild,level,add,receive,transfer,keep,summary};
})();
