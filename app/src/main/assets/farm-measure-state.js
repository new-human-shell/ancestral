/* A night folded into the first leaf of Burn Math Class. The baths use
   their own clock. A visit leaves all the daytime schedules alone. */
'use strict';
window.FarmMeasureState=(()=>{
  const title='The Night School of Measurement';
  const rows=[
    ['steps','The long terrace','STEPS','Two sets of footprints','Stride','erin','diana','two boots','length','calipers'],
    ['wheels','The spoke shed','BIKES','A bicycle in a box','Roll','jocelyn','max','a circle','distance','calipers'],
    ['wash','The drying room','WASH','A great many napkins','Hem','kathy','debbie','a table edge','perimeter','calipers'],
    ['strings','The singing balcony','STRINGS','One string and a bent nail','Voice','breezy','nazanin','a bridge','frequency','calipers'],
    ['lift','The paper lift','LIFT','On the wing','Speed','amelie','tracy','a tangent','velocity','calipers'],
    ['tank','The rain house','WATER','The water between the marks','Catch','isha','tadeg','a bucket','accumulation','waterwheel'],
    ['drive','The winding room','BELTS','The contrary wheel','Turn','vanessa','madeleine','a crossed belt','direction','waterwheel']
  ];
  const tools=rows.map(([k,title,short,lesson,word,a,b,icon,idea,cue],i)=>({i,k,title,short,lesson,word,pair:[a,b],icon,idea,cue}));
  const floor=['steps','wheels','wash','strings','hall','lift','tank','wheel','drive'];
  const halls={
    hall:['The tiled hall','HALL'],wheel:['The great waterwheel','RIDE'],below:['The old swimming bath','BELOW']
  };
  const houses={...Object.fromEntries(tools.map(t=>[t.k,[t.title,t.short]])),...halls};
  const crew=tools.flatMap(t=>t.pair);
  const lamps=['The peach sky','Lanterns','Kitchen hour','The last tram','Milk in the dark','Midnight','The long watch','Stars on the rail'];
  const nights=['Clear','A little rain','Low cloud','Fireflies','Wind','Fog on the water','The lantern fair'];
  const room=k=>'measure-'+k;
  const label=k=>houses[k]?.[0]||title;
  const bench=k=>tools.findIndex(t=>t.k===k);
  const index=k=>Math.floor(crew.indexOf(k)/2);
  const partner=k=>crew[crew.indexOf(k)^1];
  const other=(i,j)=>tools[i].pair[j-1];
  const tool=(s,i)=>s.learn[i]?.word||tools[i].word;
  const complete=(s,i)=>tools[i].pair.filter(k=>s.jobs[k]).length;
  const lampsOn=s=>tools.filter(t=>complete(s,t.i)>0).length;
  const jobs=s=>crew.filter(k=>s.jobs[k]).length;
  const known=s=>Object.keys(s.learn).length;
  const canRide=s=>lampsOn(s)===7;
  const openBath=s=>jobs(s)===14;
  const detours=s=>Object.keys(s.wrong).length;
  const watch=s=>s.clock%8;
  const night=s=>Math.floor(s.clock/8)+1;
  const weather=s=>(night(s)*5+2)%7;
  const climate=s=>nights[weather(s)];
  const hour=i=>String((19+i+24)%24).padStart(2,'0')+':00';
  const caption=s=>'Night '+night(s)+'   ·   '+hour(watch(s))+'   ·   '+climate(s);
  const midday=()=>FarmYears.age();
  const trace=()=>{
    const math=FarmLife.get('books',{}).math||{};
    return {planks:math.word||''};
  };
  function empty(){
    return {clock:0,on:false,sound:false,trace:trace(),learn:{},jobs:{},visits:{},sheets:{},records:[],wrong:{},
      talk:{},names:{},boards:{},notes:[],nightly:{},rounds:0,stubs:{},
      papers:[],serial:0,light:{},pass:{},ride:{},bath:{},house:{},ink:{},offers:{}};
  }
  const saved=()=>FarmLife.get('nightMeasure',null);
  const read=()=>saved()||empty();
  const write=s=>FarmLife.set('nightMeasure',s);
  const award=(k,what)=>FarmLife.event('measure-'+k,what);
  const has=area=>typeof area==='string'&&area.startsWith('measure-')&&Object.hasOwn(houses,area.slice(8));
  const present=()=>{
    const area=FarmGame.inspect().area;return has(area)?area.slice(8):'';
  };
  function refresh(){if(present())FarmGame.recast();}
  function step(s,n=1){
    s.clock+=n;write(s);refresh();
  }
  function note(s,line,key=''){
    if(key&&s.ink[key])return;
    if(key)s.ink[key]=1;
    s.notes.unshift({line,time:s.clock});
    if(s.notes.length>42)s.notes.length=42;
  }
  function visit(s,k){
    if(s.visits[k])return;
    s.visits[k]=s.clock+1;
    write(s);
  }
  function next(s){
    if(!s.on)return ['Knock at the tiled door','measure-arrive'];
    for(let i=0;i<7;i++){
      if(!s.learn[i])return [tools[i].lesson,()=>FarmMeasureBench.begin(i,0)];
      if(!complete(s,i))return ['Take the '+tool(s,i)+' to work',()=>FarmMeasureCases.visit(i,1)];
    }
    if(!s.ride.home)return ['Board the midnight wheel','measure-ride'];
    if(!openBath(s)){
      const k=crew.find(k=>!s.jobs[k]);
      return ['An errand for '+FarmMeasureCast.name(k),()=>FarmMeasureCases.visit(index(k),crew.indexOf(k)%2+1)];
    }
    if(!s.bath.done)return ['There’s water under the floor','measure-bath'];
    if(detours(s)<7)return ['The wall of good mistakes','measure-wall'];
    if(!s.stubs.author)return ['A letter under the chalk','measure-wall'];
    if(!s.little?.kept?.[midday()])return ['A receipt for the Reader','measure-receipt'];
    if(!s.stubs.same)return ['Two strips of moving glass','measure-lantern'];
    if(!s.bell?.won&&!Object.keys(s.bell?.tunes||{}).length)return ['The closing bell','measure-bell'];
    if(!s.stubs.hour)return ['The borrowed hour','measure-duets'];
    return ['The night orders','measure-round'];
  }
  function summary(){
    const s=saved();
    return {entered:!!s?.on,tools:s?known(s):0,repairs:s?jobs(s):0,lights:s?lampsOn(s):0,
      mistakes:s?detours(s):0,finished:!!s?.ride.home,below:!!s?.bath.done,rounds:s?.rounds||0,
      notes:s?.papers?.length||0,night:s?night(s):1};
  }
  return {title,tools,floor,lamps,houses,crew,room,label,bench,index,partner,other,tool,complete,lampsOn,jobs,known,
    canRide,openBath,detours,watch,night,weather,climate,hour,caption,midday,saved,read,write,award,has,present,
    refresh,step,note,visit,next,summary};
})();
