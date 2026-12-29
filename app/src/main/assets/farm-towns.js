/* The streets are deliberately short. The pins on the globe use geographic coordinates.
   Local airport links and walking routes share destinations without sharing a clock. */
'use strict';
window.FarmTowns=(()=>{
  const all=[
    ['edmonton','Edmonton','YEG',53.546,-113.494,'Edmonton, AB','ualberta','U ALBERTA','edmonton','LRT'],
    ['santabarbara','Santa Barbara','SBA',34.42,-119.698,'Santa Barbara, CA','iv-street','ISLA VISTA','cep-court','UCSB'],
    ['escondido','Escondido','SAN',33.119,-117.087,'Escondido, CA','cherokee-lane','CHEROKEE LN','escondido','ESCONDIDO'],
    ['austin','Austin','AUS',30.267,-97.743,'Austin, TX','outside','HOME','town','PFLUGERVILLE'],
    ['boone','Boone','CLT',36.217,-81.675,'Boone, NC','boone','APP STATE','boone','DUCK POND'],
    ['charlotte','Charlotte','CLT',35.227,-80.843,'Charlotte, NC','grandma','WAXHAW','briarwood','BRIARWOOD'],
    ['wilmington','Wilmington','ILM',34.225,-77.945,'Wilmington, NC','family-nc','FAMILY ST','food-row','FOOD ROW'],
    ['losangeles','Los Angeles','LAX',34.052,-118.244,'Los Angeles, CA','losangeles-street','GRIFFITH','losangeles-home','APARTMENT'],
    ['seattle','Seattle','SEA',47.606,-122.332,'Seattle, WA','seattle-street','PIKE PLACE','seattle-home','APARTMENT'],
    ['waterloo','Waterloo','YKF',43.465,-80.521,'Waterloo, ON','waterloo-campus','U WATERLOO','waterloo-home','APARTMENT'],
    ['newyork','New York','JFK',40.713,-74.006,'New York, NY','newyork-street','MANHATTAN','newyork-home','APARTMENT'],
    ['london','London','LHR',51.507,-.128,'London, England','london-street','LONDON','london-river','THAMES'],
    ['paris','Paris','CDG',48.857,2.352,'Paris, France','paris-street','PARIS','paris-river','SEINE'],
    ['hyderabad','Hyderabad','HYD',17.385,78.487,'Hyderabad, India','hyderabad-street','CHARMINAR','hyderabad-home','APARTMENT'],
    ['changchun','Changchun','CGQ',43.817,125.324,'Changchun, Jilin','changchun-city','TRAM 54','changchun-park','JINGYUE'],
    ['shanghai','Shanghai','PVG',31.230,121.474,'Shanghai, China','shanghai-bund','THE BUND','shanghai-garden','YU GARDEN'],
    ['fujian','Fujian','XMN',24.479,118.089,'Xiamen, Fujian','fujian-coast','XIAMEN','fujian-village','VILLAGE'],
    ['yunnan','Yunnan','KMG',25.038,102.718,'Kunming, Yunnan','yunnan-city','KUNMING','yunnan-hills','YUANYANG'],
    ['beijing','Beijing','PEK',39.904,116.407,'Beijing, China','beijing-square','TIANANMEN','beijing-lobby','APARTMENT'],
    ['sandiego','San Diego','SAN',32.716,-117.161,'San Diego, CA','san-diego-city','WATERFRONT','san-diego-zoo','ZOO']
  ].map(([id,name,code,lat,lon,place,left,l,right,r])=>({id,name,code,lat,lon,place,left,l,right,r}));
  const city=k=>all.find(c=>c.id===k);
  const here=()=>city(FarmLife.get('townId'))||city('austin');
  const set=k=>{if(city(k)&&here().id!==k)FarmLife.set('townId',k);};
  const has=k=>k==='crossroads'||k==='airport'||k==='town-walk';
  function coach(){set('boone');FarmGame.visitPlace('town-walk');}
  // Two or three signposts per junction. These are trails, not sort order:
  // even if the phone lists towns alphabetically, north stays up. Bearings
  // are clockwise from north on a local equirectangular projection.
  const links=[
    ['edmonton','santabarbara'],['santabarbara','losangeles'],['losangeles','escondido'],
    ['escondido','sandiego'],['escondido','austin'],['austin','edmonton'],
    ['austin','boone'],['boone','charlotte'],['charlotte','wilmington'],
    ['edmonton','seattle'],['wilmington','newyork'],['newyork','waterloo'],
    ['newyork','london'],['london','paris'],['paris','hyderabad'],['hyderabad','beijing'],
    ['hyderabad','yunnan'],['yunnan','fujian'],['fujian','shanghai'],['shanghai','beijing'],['beijing','changchun']
  ];
  const compassPoints=[
    ['north','N',0,-1],['northeast','NE',1,-1],['east','E',1,0],['southeast','SE',1,1],
    ['south','S',0,1],['southwest','SW',-1,1],['west','W',-1,0],['northwest','NW',-1,-1]
  ];
  function bearing(from,to){
    const east=(to.lon-from.lon)*Math.cos((from.lat+to.lat)*Math.PI/360),north=to.lat-from.lat;
    const angle=(Math.atan2(east,north)*180/Math.PI+360)%360;
    const [id,abbr,dx,dy]=compassPoints[Math.round(angle/45)%8];
    return {id,abbr,dx,dy,angle,length:Math.hypot(east,north)};
  }
  const trails=new Map(all.map(c=>[c.id,[]]));
  for(const [a,b] of links)for(const [start,end] of [[a,b],[b,a]]){
    trails.get(start).push({...bearing(city(start),city(end)),to:city(end)});
  }
  // Precompute the shortest walk once per origin. The map draws these same
  // legs, so the first turn on paper matches the sign in the street.
  const journeys=new Map();
  for(const source of all){
    const paths=new Map([[source.id,[]]]),costs=new Map([[source.id,0]]),unseen=new Set(trails.keys());
    while(unseen.size){
      const key=[...unseen].filter(k=>costs.has(k)).sort((a,b)=>costs.get(a)-costs.get(b))[0];
      if(!key)break;
      unseen.delete(key);
      for(const leg of trails.get(key)){
        const to=leg.to.id,cost=costs.get(key)+leg.length;
        if(cost>=(costs.get(to)??Infinity))continue;
        costs.set(to,cost);paths.set(to,[...paths.get(key),leg]);
      }
    }
    journeys.set(source.id,paths);
  }
  const route=(from,to)=>journeys.get(from)?.get(to)||[];
  const known={
    austin:/^(outside|rabbit|upstairs|yard|town|panera|school|heb|bbq|ihop|cowboys|jing-.*|call-.*|laptop-outlet|bus)$/,
    wilmington:/^(parents.*|neighbor.*|food-.*|family-nc)$/,
    charlotte:/^(briar.*|oakhurst|grandma|carolina)$/,
    santabarbara:/^(iv-.*|cep-.*|santabarbara|isla-vista|garden|campus-(courtyard|office|class|meeting|dig|tide))$/,
    edmonton:/^(ualberta.*|edmonton|campus-(snow|rink|shelves|glass|window))$/,
    losangeles:/^losangeles-/,seattle:/^seattle-/,waterloo:/^waterloo-/,newyork:/^(newyork-|trading$|exchange-(street|floor|balcony|darkroom|ferry)$)/,
    fujian:/^fujian-/,shanghai:/^shanghai-/,changchun:/^changchun-/,yunnan:/^yunnan-/,
    london:/^london-/,paris:/^paris-/,hyderabad:/^hyderabad-/,beijing:/^beijing-/,
    boone:/^boone.*/,escondido:/^(cherokee.*|escondido.*|safari-park)$/,sandiego:/^san-diego-/
  };
  const cityFor=k=>window.FarmWeRegion?.has(k||'')?k.slice(3):Object.keys(known).find(id=>known[id].test(k||'outside'))||'';
  function report(k){
    document.getElementById('farm-game')?.classList.toggle('at-crossroads',k==='crossroads'||k==='town-walk');
    if(has(k))return;
    const key=cityFor(k);
    if(key)set(key);
  }
  function walk(id=here().id){
    if(!city(id))return;
    set(id);FarmGame.visitPlace('crossroads');
  }
  function arrive(id){
    if(!city(id))return;
    set(id);FarmGame.visitPlace('airport');
  }
  const airport=()=>arrive(here().id==='boone'?'charlotte':here().id);
  // Work back from a shop, room or work table to its city's front doors.
  // The arrows point at real floor targets. Doors, story gates and transit
  // menus still decide what happens when the player reaches them.
  const parent=new Map(),via=new Map();
  function paths(from,children){
    for(const entry of children.split(' ')){
      const [child,target]=entry.split(':');parent.set(child,from);
      if(target)via.set(child,target);
    }
  }
  paths('outside','rabbit:home');
  paths('rabbit','yard upstairs');
  paths('london-street','london-city');
  paths('london-city','london-bank:bank london-room-arms:arms london-room-pub:pub london-room-city:city london-room-host:host london-room-jewry:jewry london-room-moorgate:moorgate london-room-lane:lane london-room-eat:eat london-room-ankles:ankles london-room-tower:tower london-room-bridge:bridge london-room-wick:wick');
  paths('town','call-street jing-landing school panera ihop cowboys heb bus:bus');
  paths('jing-landing','jing-flat:bell jing-club');
  paths('call-street','call-hall');
  paths('panera','laptop-outlet:work');
  paths('heb','bbq');
  paths('parents','parents-up parents-yard parents-loft');
  paths('neighbor-street','neighborhood neighbor-gage neighbor-music neighbor-yard neighbor-nash neighbor-scott neighbor-cutting');
  paths('neighbor-street','food-row');
  paths('food-row','food-star food-fries food-crown food-mall food-downtown food-pine-valley');
  paths('food-downtown','food-riverwalk');
  for(let i=1;i<FarmMall.route.length;i++)paths(FarmMall.route[i-1],FarmMall.route[i]);
  for(const [key,s] of Object.entries(FarmMall.stores))paths(s.wing,'food-'+key);
  paths('neighbor-gage','neighbor-campbell');
  paths('neighbor-yard','neighbor-screening:sheet');
  paths('neighbor-cutting','neighbor-shed neighbor-oven neighbor-glass neighbor-stairs');
  paths('grandma','oakhurst:album briar-pasture');
  paths('newyork-street','trading:exchange');
  paths('losangeles-street','losangeles-monterey');
  paths('losangeles-monterey','losangeles-elac');
  paths('fujian-village','fujian-home');
  paths('yunnan-city','yunnan-stone');
  paths('beijing-square','beijing-park beijing-palace');
  paths('beijing-lobby','beijing-home');
  paths('hyderabad-street','hyderabad-fish');
  paths('briarwood','briar-fields:field-map');
  paths('briar-fields','briar-barn briar-wire briar-signals briar-garden briar-woods briar-yard briar-kitchen');
  paths('boone','boone-walker boone-garwood');
  paths('boone-walker','boone-jeff boone-rick boone-vicky boone-eric');
  paths('edmonton','campus-snow:physics');
  paths('campus-snow','campus-rink campus-shelves campus-glass');
  paths('campus-shelves','campus-window:glass-pane');
  paths('ualberta','ualberta-churchill:lrt ualberta-legislature:lrt ualberta-cab');
  paths('iv-street','iv-abrego iv-houses iv-beehive iv-plaza iv-coast santabarbara');
  paths('iv-plaza','isla-vista:owner');
  paths('iv-coast','iv-labyrinth');
  paths('santabarbara','garden campus-courtyard:lecture');
  paths('campus-courtyard','campus-office campus-class campus-meeting campus-tide');
  paths('campus-class','campus-dig:trap');
  paths('cherokee-lane','cherokee-house cherokee-up cherokee-plaza safari-park');
  paths('cherokee-up','cherokee-top');
  paths('cherokee-plaza','cherokee-lisa cherokee-bar');
  paths('san-diego-zoo','san-diego-friends');
  paths('escondido','escondido-house');
  paths('escondido-house','escondido-low');
  const routable=k=>parent.has(k)||all.some(c=>c.left===k||c.right===k)||k==='parents';
  let guiding='',stop='',steps=[];
  function guide(id,place='',title=''){
    if(modal.open)closeModal();
    const c=city(id);
    guiding=c?.id||'';stop=has(place)||routable(place)&&cityFor(place)===id?place:'';
    steps=[];
    for(let k=stop;k;k=parent.get(k))steps.unshift(k);
    const first=route(here().id,guiding)[0];
    const message=first?'Walk '+first.abbr+' to '+first.to.name:'On foot to '+(stop&&title||c?.name);
    FarmGame.note(c?message:'Map folded.',3);
  }
  function waypoint(targets,k){
    if(!guiding)return null;
    k=k||'outside';
    const local=here().id===guiding;
    if(local&&(stop?k===stop:k==='crossroads')){
      guiding='';stop='';steps=[];return null;
    }
    const byId=id=>targets.find(t=>t.id===id);
    const toward=to=>to&&targets.find(t=>t.to===to);
    if(!local&&!has(stop)){
      const direct=toward(stop);
      if(direct)return direct;
    }
    if(k==='airport')return byId('exit');
    if(k==='town-walk')return byId(local&&stop==='airport'?'exit':'town');
    if(k==='crossroads'){
      if(local&&has(stop))return byId('airport');
      if(!local)return byId(route(here().id,guiding)[0]?.id);
      if(local&&steps.includes('food-row'))return byId('food-row');
      return byId(['parents','neighbor-street'].includes(steps[0])?'family-nc':steps[0]);
    }
    if(local&&stop){
      if(k==='london-river'&&stop==='london-city')return byId('london-city');
      if(k==='neighbor-street'&&steps[0]==='parents')return byId('family-nc');
      if(k==='parents'&&steps[0]==='neighbor-street')return byId('side-street');
      const i=steps.indexOf(k);
      for(let j=steps.length-1;j>i;j--){
        const dest=steps[j],door=toward(dest);
        if(door)return door;
        if(parent.get(dest)===k&&via.has(dest))return byId(via.get(dest));
      }
    }
    return byId('road-sign')||toward(parent.get(k))||byId('exit')||targets.find(q=>q.kind==='portal');
  }
  const main=new Set(['trading','town','boone','ualberta','edmonton','santabarbara','iv-street','neighbor-street','neighborhood','briarwood','cherokee-lane','escondido','cep-court','grandma']);
  const gate={kind:'portal',to:'crossroads',id:'road-sign',label:'Austin · airport & footpaths',x:6,y:229,dir:'down',arrival:{x:6,y:211},post:{x:24,y:229},hitbox:{x:14,y:208,w:20,h:24}};
  function addRoad(k,map){
    if(!main.has(k)||!map)return;
    const {bounds:b,spawn:s}=map;
    if(!s||!b)return;
    // Find the nearest clear walking point with a verge beside it. Keep
    // the clickable board separate from the point where the feet stop.
    let best,score=Infinity;
    for(let d=22;d<=82;d+=6)for(const [x,y] of [[s.x+d,s.y],[s.x-d,s.y],[s.x,s.y-d],[s.x,s.y+d]]){
      if(x<b.x+7||y<b.y+7||x>b.x+b.w-7||y>b.y+b.h-7||
        map.targets.some(q=>Math.hypot(q.x-x,q.y-y)<20)||
        map.blocks.some(q=>x>=q.x-6&&x<=q.x+q.w+6&&y>=q.y-7&&y<=q.y+q.h+6))continue;
      for(const [u,v] of [[x,y-15],[x,y+20],[x+17,y],[x-17,y]]){
        if(u<11||u>map.w-11||v<22||v>map.h-3||Math.hypot(u-s.x,v-s.y)<21)continue;
        const occupied=map.targets.some(q=>{
          const h=q.hitbox;
          return h?u+10>h.x&&u-10<h.x+h.w&&v+2>h.y&&v-21<h.y+h.h:Math.hypot(q.x-u,q.y-v)<21;
        });
        const edge=Math.min(Math.abs(u-b.x),Math.abs(b.x+b.w-u),Math.abs(v-b.y),Math.abs(b.y+b.h-v));
        const cost=d*.46+edge+(occupied?180:0)+(y===s.y&&x===u?0:4);
        if(cost<score){score=cost;best={...gate,x,y,dir:null,arrival:s,post:{x:u,y:v},
          label:here().name+' · airport & footpaths',hitbox:{x:u-10,y:v-21,w:20,h:24}};}
      }
    }
    if(best)map.targets.push(best);
  }
  function sign(p,s){
    const {rect:r,poly:f}=p,{x,y}=s.post||{x:s.x+18,y:s.y};
    p.ellipse(x,y,10,3,'#31584a');
    for(const dx of [-8,5,8]){r(x+dx,y-4,1,5,'#95c94a');r(x+dx-1,y-5,3,2,'#ffcf5b');}
    r(x-2,y-12,4,12,'#492639');r(x-1,y-9,2,8,'#c9854a');
    r(x-9,y-19,18,12,'#392339');r(x-8,y-18,16,10,'#286479');r(x-7,y-17,14,1,'#7ac4bd');
    f([[x-6,y-13],[x+5,y-13],[x+6,y-12],[x-5,y-11]],'#fff6cd');r(x-6,y-15,2,3,'#ffca5e');
    for(let i=0;i<4;i++)r(x-i,y-16+i,2,8-2*i,'#fff6cd');
  }
  function compass(p,player,targets,k,clock){
    const road=targets.find(q=>q.id==='road-sign');
    if(road)sign(p,road);
    if(!guiding)return;
    const goal=waypoint(targets,k);
    if(!goal)return;
    const x=Math.round(player.x),y=Math.round(player.y),{rect:r,poly:f}=p;
    const a=Math.atan2(goal.y-player.y,goal.x-player.x),dx=Math.cos(a),dy=Math.sin(a);
    const sx=player.face==='left'?-8:5;
    r(x+sx,y-15,5,8,'#26223c');r(x+sx+1,y-14,3,5,'#78e0e4');r(x+sx+2,y-8,1,1,'#ffeb9a');
    const at=(i,j)=>[Math.round(x+dx*i-dy*j),Math.round(y-14+dy*i+dx*j)];
    const n=(k==='crossroads'?18:22)+2*Math.round(Math.sin(clock*4));
    f([at(n+6,0),at(n-5,6),at(n-3,0),at(n-5,-6)],'#613339');
    f([at(n+4,0),at(n-3,4),at(n-1,0),at(n-3,-4)],'#ffdc53');
  }
  function use(t,time){
    if(t.townRoads&&t.id==='view')return FarmWalks.pause(time);
    if(t.next)walk(t.next);
    else if(t.to==='family-nc')FarmGame.inspect().area==='crossroads'?FarmGame.visitPlace('neighbor-street'):FarmGame.visitParents();
    else if(t.to==='airport')airport();
    else if(t.to==='outside')FarmGame.lane();
    else if(t.to==='crossroads')walk();
    else if(t.to)FarmGame.visitPlace(t.to,t.arriveAt);
  }
  function make(k,t){
    if(k==='airport')return FarmFlights.map(t);
    if(k==='town-walk')return FarmWalks.make(here(),t);
    const c=here(),adjacent=trails.get(c.id),w=364,h=282,spawn={x:182,y:190};
    const canvas=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const brush=FarmPlacesArt.kit(canvas),{r,box,text}=brush;
    const {move,blocks,doors}=FarmJunction.square(brush,c,t,adjacent,spawn);
    const shade='#46233a',cream='#fff3be',navy='#27455a';
    const targets=[];
    const labels=[[c.left,c.l],['airport',c.id==='boone'?'Charlotte airport bus':'Airport · '+c.code,'town-walk'],
      c.id==='boone'?['duck-pond','Duck Pond','boone']:[c.right,c.r]];
    for(const [i,{x,y}] of doors.entries()){
      const [id,label,to=id]=labels[i],wide=i===1?31:41;
      blocks.push({key:id,x:x-wide,y:y-47,w:wide*2,h:41});
      targets.push({kind:'portal',townLink:true,to,id,label,x,y,dir:'up',arrival:{x,y:y+16},
        hitbox:{x:x-wide,y:y-72,w:wide*2,h:75}});
      if(i===1)targets.at(-1).verb=c.id==='boone'?'Walk to bus':'Walk to airport';
      if(id==='duck-pond')targets.at(-1).arriveAt='pond';
    }
    // Both buildings are off-screen on a phone. These small trail signs
    // beside the landing let a player head straight for either entrance.
    if(c.id==='sandiego'){
      for(const [i,dx,half] of [[0,-1,31],[2,1,22]]){
        const gate=targets[i],x=spawn.x+dx*47,y=spawn.y;
        gate.arrival=spawn;
        brush.e(x,y,9,2,'#42664c');
        box(x-2,y-11,5,12,'#9f542d',shade,'#efb95c');
        box(x-half,y-22,half*2+1,16,i?'#236653':navy,shade,'#ffd873');
        text(x-dx*4,y-16,gate.label,cream);
        for(let j=0;j<5;j++)r(x+dx*(half-4-j),y-14-j,1,j*2+1,'#ffde76');
        targets.push({...gate,id:gate.id+'-sign',x,y,dir:dx<0?'left':'right',
          hitbox:{x:x-half-2,y:y-25,w:half*2+5,h:28}});
      }
    }
    // The portal stays on the trail, so a straight walk always works.
    // Its board has its own hit area on the grass beside the trail.
    const signposts=[];
    for(const {id,abbr,dx,dy,to} of adjacent){
      const x=spawn.x+dx*48,y=spawn.y+dy*48;
      const words=to.name.toUpperCase().split(' '),height=words.length===1?12:19;
      const length=Math.max(...words.map(v=>v.length*4+2*(v.match(/[MNW]/g)||[]).length));
      const half=Math.ceil((length+8)/2);
      const sx=spawn.x+(dx?dx*Math.min(58,78-half):dy<0?42:21);
      const top=spawn.y+(dy<0?-43:!dy?15:dx?-1:22);
      const foot=top+height+7;
      brush.e(sx,foot,11,3,'#42664c');
      for(const b of [-8,-5,5,8]){
        r(sx+b,foot-3,1,4,'#8dbc3f');r(sx+b-1,foot-4,3,2,b%2?cream:'#f3a445');
      }
      r(sx-2,foot-8,5,9,shade);r(sx-1,foot-8,2,8,'#c48047');
      box(sx-half,top,2*half+1,height,'#743826',shade,'#eeac62');
      words.forEach((name,j)=>text(sx,top+4+7*j,name,cream));
      const tab=abbr.length===1?6:8;
      box(sx-tab,top-9,2*tab+1,10,navy,shade,'#73bcaa');text(sx,top-6,abbr,'#ffdf81');
      signposts.push({x:sx,y:top+5,id,half});
      targets.push({kind:'portal',townLink:true,next:to.id,id,label:abbr+' · Walk to '+to.name,verb:'Walk to '+to.name,
        dir:dx?(dx>0?'right':'left'):dy>0?'down':'up',x,y,post:{x:sx,y:foot},
        hitbox:{x:sx-half,y:top-9,w:half*2+1,h:height+15},arrival:spawn});
    }
    return {name:c.place,w,h,targets,blocks,spots:{},seats:[],spawn,bounds:{x:6,y:87,w:w-12,h:h-94},
      paint(d,p,clock,now){d.drawImage(canvas,0,0);const next=route(c.id,guiding)[0];
        const post=next&&signposts.find(s=>s.id===next.id);
        if(post){
          const {x,y,half}=post;
          const h=Math.round(Math.sin(clock*5));
          for(const i of [-1,1])for(let j=0;j<4;j++){
            p.rect(x+i*(half+2+j+h),y-j,2,j*2+1,'#69353a');
            p.rect(x+i*(half+3+j+h),y-j+1,1,Math.max(1,j*2-1),'#ffe575');
          }
        }
        move(p,clock,now);}};
  }
  // At 4:11 pm Eastern on January 2 the return trip begins. Only a
  // completed trip on its own day may shorten a visit. Replaying a day in
  // December must still put the whole family at Mark and Susie's.
  const flightDay='2027-01-02',departure=16*60+11;
  function liveHoliday(){
    const now=FarmWorld.instant();
    return now>=Date.UTC(2026,11,20,5)&&now<Date.UTC(2027,0,2,5,departure)&&
      (now<Date.UTC(2027,0,2,5)||FarmLife.get('familyFlightLeg',0)!==2);
  }
  const holiday=(t,n=FarmDogs.day(t))=>{
    if(t.liveHoliday!=null&&FarmYears.age()===3)return t.liveHoliday;
    // A time-travel visit uses the time entered on the Wilmington clock.
    return n>=20261220&&(n<20270102||n===20270102&&t.minutes<departure&&FarmLife.get('familyFlightLeg',0)!==2);
  };
  const vacation=t=>!FarmLife.visiting&&FarmLife.household&&holiday(t);
  function sitters(t){
    const mother={...AvatarMaker.preset(7,'Female'),visualAge:32,skin:'#efb48a',eyes:'#412630',
      shirt:11,shirtColor:'#be4b42',hair:9,hairColor:'#291e28',glasses:0,hat:0};
    // Charlie has a short, straight fringe and overalls. Her card and walk
    // cycle deliberately share no template or accessories with Luna.
    const child={...AvatarMaker.preset(4,'Female',1),visualAge:3,skin:'#f2bc92',eyes:'#38202a',
      faceShape:0,eyeShape:3,brows:2,noseShape:2,expression:1,hair:7,hairColor:'#211b24',
      shirt:4,shirtColor:'#f8be45',pants:2,pantsColor:'#367d85',shoes:1,shoeColor:'#b04338',
      hat:0,glasses:0,detail:0,background:'#95cfc6'};
    return [
      {id:'austin:scarlet',name:'Scarlett',age:32,sex:'Female',appearance:mother,story:true,
        line:t.minutes<600?'I fed Solomon. He says I didn’t.':'He sits on the bag before I’ve even got it open.'},
      {id:'austin:charlie',name:'Charlie',age:3,sex:'Female',appearance:child,story:true,
        line:'Here, kitty. I saved you a seat.'}
    ];
  }
  return {all,here,has,report,bearing,route,cityFor,routable,waypoint,walk,airport,arrive,coach,guide,compass,gate,addRoad,use,make,locals:()=>[],holiday,vacation,sitters,
    liveHoliday,flightDay,get guiding(){return guiding;},get key(){return here().id;}};
})();
