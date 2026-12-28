/* In Passing. Read only small decisions that already happened during
   play. No new people or dates are made here. The cast is the visible
   cast of this room and every name in a line belongs to the story. */
'use strict';
window.FarmPassingData=(()=>{
  const family=['jason','mei','ramya','luna','mark','susie'];
  const base={
    rabbit:'home',upstairs:'home',parents:'home','parents-up':'home','parents-loft':'home','parents-yard':'garden',
    yard:'garden',town:'town',school:'town',heb:'town',panera:'town',ihop:'town',bbq:'town',
    'jing-landing':'jing','jing-flat':'jing','jing-club':'jing','call-street':'mark','call-hall':'mark'
  };
  const regions={
    row:['square','wash','signal','lockup','cinema','river','table','studio','roof'],
    loop:['market','counter','garden','wye','tower','garage','strand','hall','booth','quay','book','steps'],
    noon:['arcade','hall','office','press','tower','club','roof','lunch'],
    bindery:['yard','edit','wire','press','loft','stacks','garden','letter','stage','dinner']
  };
  for(const [region,rooms] of Object.entries(regions))for(const k of rooms)base[region+'-'+k]=region;
  const openAir=new Set(['town','yard','parents-yard','jing-landing','call-street','row-square','row-roof','row-river',
    'loop-market','loop-wye','loop-strand','loop-quay','loop-steps','noon-arcade','noon-roof','bindery-yard','bindery-garden','bindery-letter']);
  const cast={
    'walk:June':'june','walk:Kit':'kit','walk:Olive':'olive','walk:Finn':'finn',
    'walk:Ms. Rose':'rose','walk:Pip':'pip','walk:Daisy':'daisy','walk:Jo':'jo',
    'walk:Window seat':'window','walk:Headset':'headset','walk:Tuesday regular':'tuesday',
    'walk:Cashier':'cashier','walk:Pharmacist':'pharmacist','walk:Pitmaster':'pit','walk:Chef':'chef',
    'walk:Trivia host':'host','walk:Team 1':'team1','walk:Team 2':'team2','walk:Team 3':'team3',
    'walk:Bea':'bea','walk:Tess':'tess','walk:Cal':'cal','walk:Mara':'mara','walk:Sid':'sid',
    'past:jing':'jing','past:doctor':'doctor','past:reading-mira':'mira','past:eli':'eli',
    'past:call-mark':'mark','past:call-volunteer':'ruth','past:call-driver':'leon',
    'past:call-clerk':'pat','past:call-reader':'reader','story:solomon':'solomon'
  };
  const colors=['#b85247','#3d7e69','#9467a2','#6277ad','#c56635','#987038'];
  const mod=(t,n)=>(t%n+n)%n;
  const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
  const mix=(a,b,r)=>a+r*(b-a);
  function hash(key){
    let v=5381;
    for(let i=0;i<key.length;i++)v=(v*33^key.charCodeAt(i))>>>0;
    return v;
  }
  const select=(v,list)=>list.length?list[mod(Math.trunc(v),list.length)]:null;
  const has=(obj,key)=>!!obj&&Object.hasOwn(obj,key);
  const inTown=k=>has(window.FarmDayOffData?.friends,k);
  const areas=(id)=>has(base,id)?base[id]:'';
  const minDistance=(x,y,u,v)=>(x-u)*(x-u)+(y-v)*(y-v);

  function identity(a){
    // Never infer a sibling, friend or spouse from an appearance, name
    // fragment, or gender. An ordinary household can have any other cast.
    if(!a)return '';
    const p=a.person||{};
    if(family.includes(a.role))return a.role;
    const who=p.stationRow||p.tram||p.noon||p.bindery;
    if(inTown(who))return who;
    if(has(cast,a.id))return cast[a.id];
    if(/^(sibling|sister|brother)$/i.test(p.relation||''))return 'sibling';
    if(a.species==='cat'||p.pet?.species==='cat')return 'cat';
    if(a.species==='dog'||p.pet?.species==='dog')return 'dog';
    return '';
  }
  function weather(t,seen){
    const month=t.month||0,minute=t.minutes||0;
    const day=Math.round(Date.UTC(t.year||2000,month,t.day||1)/86400000);
    const season=['spring','summer','fall','winter'][Math.floor(mod(month-2,12)/3)];
    const shift=minute<390?'night':minute<585?'morning':minute<690?'day':minute<840?'noon':
      minute<1040?'day':minute<1185?'dusk':'night';
    const hours=minute/60;
    // Follow a day’s sun and the player’s chosen weather in Dawn Chorus.
    // Other days get small local changes of light on the same farm clock.
    const declared=t.weather||t.sky;
    let sky=['rain','fog','clear','wind','snow','sun'].includes(declared)?declared:null;
    if(!sky&&seen.started&&['clear','fog','rain'].includes(seen.sky)&&(hours<10||shift==='dusk'))sky=seen.sky;
    const pane=mod(day*11+Math.floor(day/4)*3,19);
    if(sky==='sun')sky='clear';
    if(!sky)sky=pane<3?'rain':pane<=5&&minute<625?'fog':
      season==='winter'&&pane===7?'snow':pane===10||pane===11?'wind':'clear';
    const sun=clamp((hours-5.5)/13.5,0,1),night=!!t.night||hours<5.5||hours>=19;
    const angle=sun*2-1;
    const wind=sky==='wind'?3:sky==='rain'||sky==='snow'?2:sky==='fog'?0:1;
    return {month,minute,day,weekday:t.dayOfWeek??mod(day+4,7),season,shift,sky,sun,angle,night,
      morning:shift==='morning',lunch:shift==='noon',late:minute>=1250||minute<360,
      nightfall:shift==='dusk',wind,wet:sky==='rain',fog:sky==='fog',sunny:!night&&sky==='clear',
      snow:sky==='snow',cold:season==='winter',air:wind*(day%2?1:-1),hour:Math.floor(hours)};
  }

  // A scene specification is [gesture, object, first line, next line,
  // optional second object]. Some moments are completely silent.
  const solo={},twos={},details={},responses={},links={};
  function duo(x,y,...moments){
    const id=[x,y].sort().join('|');
    const q=twos[id]??=[];
    for(const scene of moments)q.push({a:x,b:y,scene});
  }
  function when(x,y,predicate,...moments){
    const id=[x,y].sort().join('|'),q=twos[id]??=[];
    for(const scene of moments)q.push({a:x,b:y,scene,predicate});
  }
  const joint=(x,y)=>twos[x<y?x+'|'+y:y+'|'+x];
  function thread(x,y,item,from,to,beat){
    // A small observation comes back on the route somebody else takes.
    (links[x]??=[]).push({x,y,item,from,to,beat});
  }
  const data=(key,def={})=>FarmLife.get(key,def)??def;
  function visit(key){
    if(!inTown(key))return null;
    const old=data('dayOff').book?.[key];
    if(!old||(old.i!==0&&old.i!==1))return null;
    return {i:old.i,after:old.after?.i,waved:!!old.waved,together:!!old.spot?.b,count:old.visits||1};
  }
  function previous(weather,t){
    const dawn=data('dawnwatch'),jing=data('quietForest');
    const shift=window.FarmCallClock?.state?.(t),n=shift?.a?.n;
    const street=data('regulars');
    const family=!!FarmLife.household&&!FarmLife.visiting;
    const house=k=>family?data(k):{};
    const loom=house('loomRoom'),early=house('duetHours');
    const pager=n===undefined?{}:data('markEvenings')[n]||{};
    return {
      clock:street.coffee==='clock',chalk:street.coffee==='chalk',dots:street.lesson==='dots',
      seat:street.lesson==='seat',wall:!!street.hung,fold:street.fold==='boat'?'boat':street.fold==='hat'?'hat':'',
      cake:street.novel==='cake',stop:street.novel==='stop',published:!!street.published,
      five:!!street.five,chair:!!street.twoCups,pinned:!!street.pinned,
      dawn:!!dawn.started,bird:!!dawn.reunion||!!dawn.marked,glass:!!dawn.sun,
      forest:!!jing.name,met:!!jing.met,bell:!!jing.chime,cat:!!jing.cat,
      book:jing.loan?.stop,returned:!!jing.returned,rang:!!jing.rang,bench:!!jing.again,
      answered:!!pager.waited,second:!!pager.tea,leftOn:!!pager.light,coffee:!!pager.coffee,sat:!!pager.sat,space:!!pager.space,
      shift:shift?.phase||'',hard:!!shift?.hard,echo:!!shift?.echo,away:!!shift?.away,
      stayed:!!pager.stayed,morning:!!pager.morning,
      rail:!!house('papertrain').ran,receiver:!!house('longReceiver').started,
      supper:!!house('familySupper').last,loom:!!loom.design||!!loom.worn||!!loom.orders,
      paws:!!house(FarmYears.future()?'paws-film':'paws').started,
      future:!!house('fourLights').sent,mei:!!early.mei?.begun,ramya:!!early.ramya?.begun,
      redLight:!!data('dayOff').picnic?.a,weekday:weather.weekday
    };
  }

  function profile(area,t){
    const actual=['town','yard','parents-yard','call-street','jing-landing'].includes(area)&&!t.weather&&!t.sky?
      FarmClimate.local(FarmClimate.cityId(area),t).kind:null;
    const climate=weather(actual?{...t,weather:actual==='cloud'?'clear':actual}:t,data('dawnwatch'));
    const kind=areas(area),seed=hash(area);
    return {area,t,kind,outside:openAir.has(area),seed,climate,lived:previous(climate,t),
      age:FarmYears.age(),role:FarmYears.future()?'luna':FarmLife.role,home:kind==='home',district:has(regions,kind)};
  }
  function names(s){
    if(!s)return [];
    return Array.isArray(s[0])?s:[s];
  }
  function active(a,clock){
    return a&&!a.carried&&!a.trip&&!a.asleep&&!a.bed&&!a.task?.secret&&!a.task?.pair&&!a.task?.shimmer&&
      !(a.touchUntil>clock)&&!a.tender&&!a.bubble&&!a.lean;
  }
  function near(a,b,max){
    return minDistance(a.x,a.y,b.x,b.y)<=max*max;
  }
  // Test the sight line rather than drawing a gesture through a cabinet
  // or between two rooms separated by a wall.
  function sharesFloor(a,b,map){
    const startX=a.x,startY=a.y-3,dx=b.x-startX,dy=b.y-3-startY;
    const pieces=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/5);
    for(let j=2;j<pieces-1;j++){
      const x=startX+dx*j/pieces,y=startY+dy*j/pieces;
      for(const block of map.blocks)if(x>=block.x&&x<block.x+block.w&&y>=block.y&&y<block.y+block.h)return false;
    }
    return true;
  }
  return {family,base,regions,colors,mod,clamp,mix,hash,select,has,inTown,areas,minDistance,identity,weather,
    solo,twos,details,responses,links,duo,when,joint,thread,data,visit,profile,previous,names,active,near,sharesFloor};
})();
