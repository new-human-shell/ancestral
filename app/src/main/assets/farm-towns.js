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
    ['wilmington','Wilmington','ILM',34.225,-77.945,'Wilmington, NC','family-nc','MARK SUSIE','neighbor-street','SIDE STREET'],
    ['losangeles','Los Angeles','LAX',34.052,-118.244,'Los Angeles, CA','losangeles-street','GRIFFITH','losangeles-home','APARTMENT'],
    ['seattle','Seattle','SEA',47.606,-122.332,'Seattle, WA','seattle-street','PIKE PLACE','seattle-home','APARTMENT'],
    ['waterloo','Waterloo','YKF',43.465,-80.521,'Waterloo, ON','waterloo-campus','U WATERLOO','waterloo-home','APARTMENT'],
    ['newyork','New York','JFK',40.713,-74.006,'New York, NY','newyork-street','MANHATTAN','newyork-home','APARTMENT'],
    ['london','London','LHR',51.507,-.128,'London, England','london-street','LONDON','london-river','THAMES'],
    ['paris','Paris','CDG',48.857,2.352,'Paris, France','paris-street','PARIS','paris-river','SEINE'],
    ['hyderabad','Hyderabad','HYD',17.385,78.487,'Hyderabad, India','hyderabad-street','CHARMINAR','hyderabad-home','APARTMENT'],
    ['beijing','Beijing','PEK',39.904,116.407,'Beijing, China','beijing-square','TIANANMEN','beijing-lobby','APARTMENT']
  ].map(([id,name,code,lat,lon,place,left,l,right,r])=>({id,name,code,lat,lon,place,left,l,right,r}));
  const city=k=>all.find(c=>c.id===k);
  const here=()=>city(FarmLife.get('townId'))||city('austin');
  const set=k=>{if(city(k)&&here().id!==k)FarmLife.set('townId',k);};
  const has=k=>k==='crossroads'||k==='airport';
  // Two or three signposts per junction. These are trails, not sort order:
  // even if the phone lists towns alphabetically, north stays up. Bearings
  // are clockwise from north on a local equirectangular projection.
  const links=[
    ['edmonton','santabarbara'],['santabarbara','losangeles'],['losangeles','escondido'],
    ['escondido','austin'],['austin','edmonton'],
    ['austin','boone'],['boone','charlotte'],['charlotte','wilmington'],
    ['edmonton','seattle'],['wilmington','newyork'],['newyork','waterloo'],
    ['newyork','london'],['london','paris'],['paris','hyderabad'],['hyderabad','beijing']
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
    austin:/^(outside|rabbit|upstairs|yard|town|panera|school|heb|bbq|ihop|jing-.*|call-.*|laptop-outlet|bus)$/,
    wilmington:/^(parents.*|neighbor.*)$/,
    charlotte:/^(briar.*|oakhurst|grandma|carolina)$/,
    santabarbara:/^(iv-.*|cep-.*|santabarbara|isla-vista|garden|campus-(courtyard|office|class|meeting|dig|tide))$/,
    edmonton:/^(ualberta.*|edmonton|campus-(snow|rink|shelves|glass|window))$/,
    losangeles:/^losangeles-/,seattle:/^seattle-/,waterloo:/^waterloo-/,newyork:/^(newyork-|trading$|exchange-(street|floor)$)/,
    london:/^london-/,paris:/^paris-/,hyderabad:/^hyderabad-/,beijing:/^beijing-/,
    boone:/^boone.*/,escondido:/^(cherokee.*|escondido.*)$/
  };
  const cityFor=k=>Object.keys(known).find(id=>known[id].test(k||'outside'))||'';
  function report(k){
    document.getElementById('farm-game')?.classList.toggle('at-crossroads',k==='crossroads');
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
  paths('town','call-street jing-landing school panera ihop heb bus:bus');
  paths('jing-landing','jing-flat:bell jing-club');
  paths('call-street','call-hall');
  paths('panera','laptop-outlet:work');
  paths('heb','bbq');
  paths('parents','parents-up parents-yard parents-loft');
  paths('neighbor-street','neighborhood neighbor-gage neighbor-music neighbor-yard neighbor-campbell neighbor-nash neighbor-scott neighbor-cutting');
  paths('neighbor-yard','neighbor-screening:sheet');
  paths('neighbor-cutting','neighbor-shed neighbor-oven neighbor-glass neighbor-stairs');
  paths('grandma','oakhurst:album briar-pasture');
  paths('newyork-street','trading:exchange');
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
  paths('cherokee-lane','cherokee-house cherokee-up cherokee-plaza');
  paths('cherokee-up','cherokee-top');
  paths('cherokee-plaza','cherokee-lisa cherokee-bar');
  paths('escondido','escondido-house');
  paths('escondido-house','escondido-low');
  const routable=k=>parent.has(k)||all.some(c=>c.left===k||c.right===k)||k==='parents';
  let guiding='',stop='',steps=[];
  function guide(id,place='',title=''){
    if(modal.open)closeModal();
    const c=city(id);
    guiding=c?.id||'';stop=routable(place)&&cityFor(place)===id?place:'';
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
    if(k==='crossroads'){
      if(!local)return byId(route(here().id,guiding)[0]?.id);
      return byId(steps[0]==='parents'?'family-nc':steps[0]);
    }
    if(local&&stop){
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
  const gate={kind:'portal',to:'crossroads',id:'road-sign',label:'Austin · airport & footpaths',x:6,y:229,dir:'down',arrival:{x:6,y:211}};
  function addRoad(k,map){
    if(!main.has(k)||!map)return;
    const {bounds:b,spawn:s}=map;
    if(!s||!b)return;
    for(let d=22;d<=64;d+=6)for(const [x,y] of [[s.x+d,s.y],[s.x-d,s.y],[s.x,s.y-d],[s.x,s.y+d]]){
      if(x<b.x+7||y<b.y+7||x>b.x+b.w-7||y>b.y+b.h-7||
        map.targets.some(q=>Math.hypot(q.x-x,q.y-y)<20)||
        map.blocks.some(q=>x>=q.x-6&&x<=q.x+q.w+6&&y>=q.y-7&&y<=q.y+q.h+6))continue;
      map.targets.push({...gate,x,y,dir:null,arrival:s,label:here().name+' · airport & footpaths',hitbox:{x:x-9,y:y-21,w:18,h:24}});
      return;
    }
  }
  function sign(p,s){
    const {rect:r,poly:f}=p,{x,y}=s;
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
  function use(t){
    if(t.next)walk(t.next);
    else if(t.to==='family-nc')FarmGame.visitParents();
    else if(t.to==='airport')airport();
    else if(t.to==='outside')FarmGame.lane();
    else if(t.to==='crossroads')walk();
    else if(t.to)FarmGame.visitPlace(t.to);
  }
  function make(k,t){
    if(k==='airport')return FarmFlights.map(t);
    const c=here(),adjacent=trails.get(c.id),w=300,h=247,spawn={x:150,y:179};
    const canvas=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const {r,e,f,box,line,stamp,text}=FarmPlacesArt.kit(canvas);
    const snow=c.id==='edmonton'&&[10,11,0,1,2].includes(t.month),coast=['wilmington','santabarbara'].includes(c.id);
    const sky=t.night?'#455285':'#83cfe2',grass=snow?'#deefe9':'#91c557',path=snow?'#bfd8de':'#eab36b';
    const shade='#46233a',cream='#fff3be',navy='#27455a';
    r(0,0,w,h,sky);e(236,26,12,12,t.night?'#f6efc7':'#ffdc73');
    for(let i=0;i<7;i++){
      const x=(i*79)%w,y=7+(i*23)%17;
      e(x,y,11,3,'#ffffff9c');e(x+6,y+2,15,2,'#ffffff9c');
    }
    for(let i=0;i<=10;i++){
      const x=i*32-5,y=22+(i*13)%30;
      if(coast){r(0,45,w,36,'#4ba9ba');r(x,48+i,18,1,cream);}
      else if(['boone','escondido'].includes(c.id)){f([[x-51,76],[x,y],[x+58,76]],i%2?'#397572':'#569182');}
      else{r(x,y,27,58,'#568492');for(let n=0;n<5;n++)r(x+3,y+4+n*6,19,2,'#8eb6b3');}
    }
    r(0,74,w,h-74,grass);
    for(let i=0;i<185;i++){
      const x=FarmArt.noise(i,3)%w,y=78+FarmArt.noise(4,i)%(h-78);
      if(y>114&&y<150||x>130&&x<170)continue;
      r(x,y,3,1,snow?'#fafffe':'#70a946');if(i%5===0)r(x+1,y-1,1,2,i%2?'#fff8ba':'#e66742');
    }
    // The fork sits below the storefronts, in reach of both thumbs. Ink
    // the paths before trees and buildings so no trail covers a doorway.
    function lane(x,y,u,v,n=15){
      const half=n>>1;
      line(x-half-1,y-half-1,u-half-1,v-half-1,snow?'#95b5cf':'#ad8c53',n+2);
      line(x-half,y-half,u-half,v-half,path,n);
    }
    for(const {dx,dy} of adjacent)lane(spawn.x,spawn.y,spawn.x+dx*115,spawn.y+dy*88,20);
    lane(49,123,251,123,20);
    lane(150,123,150,179,21);
    e(150,179,39,26,'#aa8159');e(150,179,37,24,'#f9de9b');e(150,179,33,21,path);
    for(const [x,y] of [[18,157],[281,164],[35,217],[267,219]])stamp(snow?'pine':'tree',x,y);
    for(const x of [8,99,201,292])stamp(snow?'pine':'tree',x,94);
    const targets=[],blocks=[];
    function door(x,to,name,color){
      r(x-9,95,19,32,path);
      e(x,100,37,5,'#352a3c66');
      box(x-31,56,62,46,'#e6b167',shade,cream);
      for(let n=0;n<6;n++)r(x-30,63+n*6,60,1,'#b37042');
      const airport=to==='airport';
      if(!airport){
        f([[x-38,58],[x-29,37],[x+29,37],[x+38,58]],shade);
        for(let n=0;n<5;n++)r(x-28-n,39+3*n,56+2*n,3,n%2?color:'#ac4834');
      }else{
        box(x-34,38,68,22,navy,shade,cream);
        for(let n=-3;n<=3;n++)box(x+n*9-4,42,9,13,'#83bfc4',navy,'#d9fbd6');
        r(x-11,25,22,14,shade);text(x,29,c.code,cream);r(x-1,16,2,10,navy);r(x,15,2,2,'#fa4e33');
      }
      box(x-33,57,66,13,color,shade,'#ffca71');text(x,61,name,cream);
      for(const dx of [-20,20]){box(x+dx-7,74,14,16,navy,shade,cream);r(x+dx-5,77,10,9,'#82c6d4');r(x+dx,77,1,10,navy);}
      box(x-8,74,17,28,airport?navy:'#6b3630',shade,cream);r(x-6,77,12,9,'#92c3bb');r(x+4,93,2,2,'#ffda61');
      blocks.push({key:to,x:x-31,y:58,w:62,h:43});
      targets.push({kind:'portal',townLink:true,to,id:to,label:name,x,y:107,dir:'up',arrival:spawn,hitbox:{x:x-32,y:37,w:64,h:76}});
    }
    door(53,c.left,c.l,'#883a31');door(150,'airport',c.id==='boone'?'TO CLT':'AIRPORT','#285378');door(247,c.right,c.r,'#275650');
    // Both endpoints of a trail are mirrored compass points. All arrivals
    // stand in the central plaza rather than behind a sign or in a door.
    const signposts=[];
    for(const {id,abbr,dx,dy,to} of adjacent){
      const x=spawn.x+dx*(dy?47:49),y=spawn.y+(dy<0?-40:dy*36);
      const name=to.name.toUpperCase();
      const length=name.length*4+2*(name.match(/[MNW]/g)||[]).length;
      const half=Math.ceil((length+7)/2);
      // Center the long southbound sign between the two diagonals.
      const sx=spawn.x+dx*Math.min(51,78-half);
      const top=y-16;
      r(x-2,top+12,5,10,shade);r(x-1,top+12,2,9,'#c48047');
      box(sx-half,top,2*half+1,13,'#803e2e',shade,'#eeac62');
      text(sx,top+4,name,cream);
      const tab=abbr.length===1?6:8;
      box(sx-tab,top-9,2*tab+1,10,navy,shade,'#73bcaa');text(sx,top-6,abbr,'#ffdf81');
      signposts.push({x:sx,y:top+5,id,half});
      const left=Math.min(x-14,sx-half),right=Math.max(x+14,sx+half);
      targets.push({kind:'portal',townLink:true,next:to.id,id,label:abbr+' · Walk to '+to.name,
        dir:dx?(dx>0?'right':'left'):dy>0?'down':'up',x,y,
        hitbox:{x:left,y:top-9,w:right-left+1,h:29},arrival:spawn});
    }
    box(111,2,78,13,navy,shade,cream);text(150,6,c.name.toUpperCase(),cream);
    return {name:c.place,w,h,targets,blocks,spots:{},seats:[],spawn,bounds:{x:6,y:87,w:w-12,h:h-94},
      paint(d,p,clock){d.drawImage(canvas,0,0);const next=route(c.id,guiding)[0];
        const post=next&&signposts.find(s=>s.id===next.id);
        if(post){
          const {x,y,half}=post;
          const h=Math.round(Math.sin(clock*5));
          for(const i of [-1,1])for(let j=0;j<4;j++){
            p.rect(x+i*(half+2+j+h),y-j,2,j*2+1,'#69353a');
            p.rect(x+i*(half+3+j+h),y-j+1,1,Math.max(1,j*2-1),'#ffe575');
          }
        }
        const x=Math.floor(clock*13)%350-24;
        p.rect(x,22,14,2,cream);p.rect(x+3,19,4,7,cream);p.rect(x,20,2,3,'#b44c39');}};
  }
  // Only the return flight on its own date can shorten the holiday.
  // An old boarding pass must never move the family out of a December visit.
  const holiday=t=>{
    const n=FarmDogs.day(t);
    return n>=20261220&&(n<20270102||n===20270102&&t.minutes<720&&FarmLife.get('familyFlightLeg',0)!==2);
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
  return {all,here,has,report,bearing,route,cityFor,routable,waypoint,walk,airport,arrive,guide,compass,gate,addRoad,use,make,locals:()=>[],holiday,vacation,sitters,
    get guiding(){return guiding;},get key(){return here().id;}};
})();
