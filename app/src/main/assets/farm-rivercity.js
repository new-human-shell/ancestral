/* The Lower River. Three neighborhoods, a western archive and six
   households. The town can be entered at any point in the book. */
'use strict';
window.FarmRiverCity=(()=>{
  const S=FarmRiver,H=FarmRiverHouse,P=FarmRiverPeople,T=FarmRiverTrades,B=FarmRiverStory,V=FarmRiverVoyage;
  const {open,text,fine,canvas,animate,show,actions}=FarmPage;
  const {homes,read,save}=S;
  const mains=['ford','market','ridge','gate'];
  const doors={
    ford:['dock','sluice','kiln'],market:['oven','court','vat'],
    ridge:['press','well','pan'],gate:['archive','dig','road']
  };
  const maps={
    ford:{title:'The welcoming ford',sign:'FORD',features:['clock','guide']},
    market:{title:'The great market',sign:'MARKET',features:['requests','trade']},
    ridge:{title:'The high terraces',sign:'HILL',features:['work','land']},
    gate:{title:'The gate of copies',sign:'GATE',features:['tradition','cases']},
    sluice:{title:'The six sluices',sign:'WATER',features:['rope','sluice','basin','watermarks','raft']},
    court:{title:'The assembly steps',sign:'STEPS',features:['witness','issue','draft','rules','stone']},
    well:{title:'The gardeners’ well',sign:'WELL',features:['names','well','grove','feast','basket']},
    archive:{title:'The house of two fires',sign:'COPIES',features:['public','draft','homecopy','tradition','volumes']},
    dig:{title:'The street underneath',sign:'BELOW',features:['lamp','dig','cave','scrap','future']},
    road:{title:'The caravan yard',sign:'ROAD',features:['loads','caravan','tracks','friends','post']}
  };
  const names={
    clock:'A stone cut for six shadows',guide:'A plan of the Lower River',requests:'Requests from the houses',
    trade:'The stalls',work:'A wheel of six trades',land:'A place to live',tradition:'The two rolls',cases:'The assembly notice',
    rope:'The ferry rope',sluice:'Turn the water gates',basin:'The flood gauge',watermarks:'How the water runs',raft:'The tied boat',
    witness:'Who was there?',issue:'An open case',draft:'Between the copyists',rules:'The laws that survived',stone:'The oldest claim',
    names:'Another name for the same well',well:'Seven Wells',grove:'The tamarisk',feast:'A lentil bowl',basket:'The gathering',
    public:'The copy from the Steps',homecopy:'The copy from the Fire',volumes:'The copied seasons',lamp:'Name the marks',
    dig:'Lift out a potsherd',cave:'The underside of a door',scrap:'The first reader’s mark',future:'The last chamber',
    loads:'The caravan baskets',caravan:'Take the long road',tracks:'Read the trail',friends:'Who came through the gate?',
    post:'Letters under a stone',bench:'Take up a trade',raw:'The day’s material',sale:'The stall',master:'Who works here?',
    bed:'A mat under the roof',family:'People of the house',bowl:'Something left out for you',gift:'Requests and parcels',
    stool:'A place at the table',menu:'Your clay seal',river:'Back to the reading room'
  };
  for(const h of homes){
    maps[h.shop]={title:h.place,sign:h.sSign,shop:h.i,features:['raw','bench',h.home,'sale','master']};
    maps[h.home]={title:h.name,sign:h.hSign,home:h.i,features:['family','stool','bed','gift','bowl']};
  }
  for(const k of mains){
    const triple=doors[k];maps[k].front=triple;
    triple.forEach((side,i)=>{
      maps[side].back=k;
      maps[side].west=triple[i-1]||'';
      maps[side].east=triple[i+1]||'';
    });
  }
  for(const h of homes)maps[h.home].back=h.shop;
  const room=k=>'rivercity-'+k;
  const has=id=>typeof id==='string'&&id.startsWith('rivercity-')&&Object.hasOwn(maps,id.slice(10));
  const label=k=>maps[k]?.title||'The Lower River';
  const where=()=>FarmGame.inspect().area?.slice(10)||'';
  const go=k=>()=>open(room(k));
  const visit=k=>open(room(k));
  const close=['Back to the street',()=>closeModal(),'close'];
  const guide=['My clay seal',()=>menu(),'menu'];
  const objective=['The assembly',()=>B.casePage(),'case'];
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ribbon=(a,b='')=>'<div class="lr-ribbon"><b>'+esc(a)+'</b><span>'+esc(b)+'</span></div>';
  const slip=(title,body,cls='')=>'<div class="lr-slip '+cls+'"><b>'+esc(title)+'</b>'+text(body)+'</div>';
  const entry=s=>'<div class="lr-date">'+esc(S.time(s))+'</div>';
  function speak(id,line,s=read()){
    const p=P.actor(id,s);
    return '<div class="life-speaker lr-line">'+avatar(p,'life-portrait')+
      '<div><b>'+esc(p.name)+'</b>'+text('“'+line+'”')+'</div></div>';
  }
  function field(key,placeholder,limit,value=''){
    return '<input data-river="'+key+'" type="text" aria-label="'+escAttr(placeholder)+'" placeholder="'+
      escAttr(placeholder)+'" maxlength="'+limit+'" value="'+escAttr(value)+'">';
  }
  function artScore(image,s){
    const kind=image?.kind;
    if(['shards','archive','old','dig','last','secret'].includes(kind))return 'shards';
    if(S.flood(s)||['torrent','flood'].includes(kind))return 'torrent';
    return 'silt';
  }
  function page(title,body,options=[],pic=null){
    const s=read(),image=typeof pic==='string'?{kind:pic}:pic;
    const withImage=image?canvas(image.w||176,image.h||88,image.alt||title):'';
    const root=show(title,'<div class="lr" data-score="'+artScore(image,s)+'">'+withImage+
      body+'</div>',options,'rivercity');
    if(image){
      const base=FarmPlacesArt.kit(root.querySelector('.life-pixel'));
      let frame=0;
      root.redraw=()=>FarmRiverArt.picture(base,s,image,frame);
      animate(root,(_,n)=>{frame=n;root.redraw();},still()||image.fixed?0:155);
    }
    return root;
  }
  const line=k=>'<div class="lr-message" role="status" data-lr-line="'+k+'"></div>';
  function put(root,k,html){root.querySelector('[data-lr-line="'+k+'"]').innerHTML=html;}
  const grid=(k,n=2)=>'<div class="lr-grid lr-'+n+'" data-lr-grid="'+k+'"></div>';
  function buttons(root,key,rows){
    const el=root.querySelector('[data-lr-grid="'+key+'"]');
    const focus=el.contains(document.activeElement)?document.activeElement.dataset.choice:null;
    rows=rows.filter(Boolean);el.replaceChildren();actions(rows,el);
    rows.forEach((item,i)=>{
      const button=el.children[i];
      if(item[4]!=null)button.setAttribute('aria-pressed',String(!!item[4]));
      if(item[5])button.disabled=true;
      if(item[2]===focus)button.focus({preventScroll:true});
    });
    return el;
  }
  function touch(root,fn){
    const el=root.querySelector('.life-pixel');el.classList.add('lr-touch');
    el.onclick=e=>{
      const q=el.getBoundingClientRect();
      fn((e.clientX-q.left)*el.width/q.width,(e.clientY-q.top)*el.height/q.height);
    };
  }
  function walk(k,key,kind='look'){visit(k);FarmGame.walkTo({id:key,kind});}
  function route(k,key,title=names[key]){return [title,()=>walk(k,key),'walk-'+key,label(k)];}

  function arrive(){
    if(S.ready())return menu();
    const fold=S.book().fold||{},we=S.book().we||{};
    const origin=fold.well?'The water is coming out of the well called '+fold.well+'.':
      we.gloss?'Somebody has drawn an arrow beside the line you left in the margin.':'A line of wet footprints leads out of a book.';
    page('The Lower River',text(origin+' The last print is still filling with water.')+
      text('There are six houses below the bend. Twelve times, before the city is gone, someone will have to decide what happened here.')+
      fine('An invented city inside We · The Nameless. Work, trade, keep a room and see what survives into the next generation.'),[
        ['Put a foot in the water',()=>{const s=read();S.log(s,'The reader arrived with dry hands.');save(s);welcome();},'enter'],
        ['Turn the page back','we','we'],close
      ],'arrival');
  }
  function welcome(){
    const s=read(),id=P.who(s,0,2);
    page('Someone on the bank',speak(id,'Is that where you live? Up there? I thought that was the top of the sky.',s)+
      text('A child takes you by the wrist and presses your thumb into a lump of clay. “We use these to get home.”')+
      fine('Tap the seal in any street for the map and current business. The first order of business is a broken crossing.'),[
        ['Walk into the city',go('ford'),'ford'],['Where could I stay?',H.choose,'home'],
        ['About the crossing',B.casePage,'case'],guide
      ],{kind:'person',id});
  }
  function menu(){
    const s=read(),n=s.records.length,home=S.house(s),step=B.next(s);
    page('The Lower River',entry(s)+ribbon(S.era(s),n+' / 12 copies')+
      (s.absence?slip('While you were out',s.absence.delta+' watches passed. '+(s.news[0]?.line||'The river kept its hours.')):'')+
      (s.lens!=null?slip('Reading the '+B.hands[s.lens]+' roll','Some doors open onto a different street.'):'')+
      slip(step.title,step.tip),[
        [step.label,step.run,'next'],['The map',plan,'map','Walk to any of twenty-two places.'],
        [home?home.name:'Find a room',home?()=>H.room(home.i):H.choose,'home'],
        ['People',P.directory,'people','Who is here this watch?'],
        ['My basket',H.inventory,'basket',s.coins+' silver pieces'],
        ['The six trades',T.index,'trade'],['The assembly',B.casePage,'case'],
        ['Which story survived?',B.archive,'scroll',n+' seasons'],
        ['The water gates',V.water,'water'],['The caravan',V.caravan,'road'],
        ['Time and letters',clock,'time'],['The street underneath',B.excavate,'dig'],
        ['How to live here',help,'help'],['Back to We','we','we'],['Back to the family',FarmDay.present,'family'],close
      ],{kind:'town'});
    if(s.absence){delete s.absence;save(s);}
  }
  function help(){
    page('How to live here',slip('The seal','Walk by tapping a person or a place. The clay seal opens a map, a directory and this guide. Your room is free.')+
      slip('A day','Six watches. Working, resting and traveling move the shadow on the stone. A watch also passes every four hours outside the book. Only your choices can end a season.')+
      slip('The street','People keep moving as you read. Work at a bench for free. Take the goods home, sell them for silver or use them in an open case.')+
      slip('The two hands','After a ruling, the city and a household each make a copy. The one you keep will shape the streets that children grow up on. You can walk the other copy too.')+
      slip('Old age','After four seasons, twenty-two years pass. Each generation has its own faces. Their children will remember where you lived.'),[
        ['Where to begin',menu,'menu'],['Ask at the assembly',B.casePage,'case'],close
      ],'seal');
  }
  function plan(){
    const s=read();
    page('Four streets above the river',entry(s)+text('The blue road goes down to the ford. The stone marks the street you’re in.')+
      fine(B.road(s)),[
        ...mains.map(k=>[label(k),()=>district(k),'street-'+k,doors[k].map(key=>label(key).replace(/^The /,'')).join(' · ')]),
        ['All six houses',H.choose,'homes'],['The people',P.directory,'people'],guide,close
      ],{kind:'plan',where:where()});
  }
  function district(k){
    const s=read(),places=[k,...doors[k]];
    for(const key of doors[k])if(maps[key].shop!=null)places.push(homes[maps[key].shop].home);
    page(label(k),entry(s)+fine(B.road(s)),[
      ...places.map(id=>[label(id),go(id),'visit-'+id,P.here(id,s).map(P.name).join(', ')||'Open']),
      ['The other streets',plan,'map'],guide,close
    ],{kind:'district',key:k});
  }
  function clock(){
    const s=read(),w=S.watch(s),mail=s.mail||[];
    page('The six shadows',entry(s)+text('The city turns while we are away. It can wait a lifetime for an answer at the assembly.')+
      (mail.length?slip('A note from '+P.name(mail[0].from),mail[0].line):fine('After nightfall someone may leave you a note.'))+
      S.news(s).slice(0,3).map(fine).join(''),[
        ['Wait one watch',()=>{S.advance(s);clock();},'wait',S.watches[(w+1)%6]],
        ['Sleep until first light',()=>{S.advance(s,6-w);clock();},'rest'],
        ['Read all the letters',H.post,'post',mail.length+' notes'],
        ['Who is awake?',P.directory,'people'],guide,close
      ],'clock');
  }
  function edges(k,s){
    const map=maps[k],j=mains.indexOf(k),policy=S.gate(s);
    if(j<0){
      const shortcuts=policy<0?{}:policy===0?{pan:'dock',dock:'pan'}:{kiln:'press',press:'kiln'};
      const short=shortcuts[k]||'';
      return {west:map.west||(!map.east?'':short),east:map.east||(!map.west?'':short)};
    }
    return {west:mains[(j+3)%4],east:mains[(j+1)%4]};
  }
  function make(area,t){
    const k=area.slice(10),s=read(),map=maps[k],outside=!!map.front;
    if(FarmGame.inspect().area===area)S.keep(s,k);
    const targets=[],blocks=[],seats=[],objects=[],exits=[];
    const w=outside?512:402,h=outside?322:286,edge=edges(k,s),mid=outside?202:177;
    const roomBox=(x,y,width,height)=>({x:x-width/2,y:y-height,w:width,h:height});
    function portal(id,to,x,y,dir,hitbox){
      const a=dir==='left'?23:dir==='right'?-23:0;
      const b=dir==='down'?-25:dir==='up'?19:0;
      const z={kind:'portal',id,to:room(to),label:label(to),x,y,dir,arrival:{x:x+a,y:y+b},hitbox};
      targets.push(z);
      if(dir!=='up')exits.push({...z,key:to});
    }
    function look(key,x,y,hitbox,label=names[key]){
      targets.push({kind:'look',id:key,riverCity:k,x,y,label,hitbox});
    }
    function fixture(key,x,y,width,height,depth=18){
      const to=Object.hasOwn(maps,key)&&key!==k;
      const box=roomBox(x,y,width,height);
      blocks.push({...roomBox(x,y,width,depth),key});
      objects.push({key,x,y,width,height,to:to?key:null});
      if(to)portal(key,key,x,y+6,'up',box);
      else look(key,x,y+7,box,key==='bench'?homes[map.shop].exercise:names[key]);
    }
    if(edge.west)portal(edge.west,edge.west,16,mid,'left',roomBox(18,mid+20,36,48));
    if(edge.east)portal(edge.east,edge.east,w-16,mid,'right',roomBox(w-18,mid+20,36,48));
    if(outside){
      map.front.forEach((key,j)=>fixture(key,82+j*174,142,136,121,22));
      fixture(map.features[0],91,271,108,61);fixture(map.features[1],421,271,108,61);
      if(k==='ford')look('river',w/2,h-11,roomBox(w/2,h,63,23));
      else portal('exit','ford',w/2,h-10,'down',roomBox(w/2,h,62,24));
    }else{
      for(const [i,[x,y,wd,ht]] of [[65,119,98,93],[201,119,115,103],[337,119,98,93],[73,235,104,68],[329,235,104,68]].entries()){
        fixture(map.features[i],x,y,wd,ht);
      }
      portal('exit',map.back,w/2,h-10,'down',roomBox(w/2,h,66,24));
    }
    look('menu',w/2,h-61,roomBox(w/2,h-48,47,32));
    const locs=outside?[
      [-44,-8],[44,-8],[-128,0],[130,0],[-85,27],[85,27],[0,20],[-156,-25],[154,-25],[-13,-27]
    ]:[
      [-40,-13],[40,-13],[-113,-10],[113,-10],[-60,28],[60,28],[0,7],[-78,-31],[78,-31],[3,-31]
    ];
    P.here(k,s).forEach((v,i)=>{
      const [dx,dy]=locs[i%locs.length],f=dx<0?1:-1,x=w/2+dx,y=mid+dy;
      seats.push({x,y,face:f===1?'right':'left',path:[
        {x,y},{x:x+f*9,y:y-4},{x:x+f*17,y:y+5},{x:x+f*8,y:y+2}
      ]});
    });
    const bg=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const paint=FarmRiverWall.build(bg,k,map,s,{objects,exits});
    return {name:map.title,w,h,targets,blocks,spots:{},seats,bounds:{x:6,y:outside?119:99,w:w-12,h:h-(outside?123:103)},
      spawn:{x:w/2,y:h-34},paint};
  }
  function locals(area){
    const s=read();
    return P.here(area.slice(10),s).map(id=>P.actor(id,s));
  }
  function meet(person){P.meet(person.riverId);}
  function use(target){
    const k=target.riverCity,id=target.id,s=read(),map=maps[k],h=map.shop??map.home;
    S.keep(s,k,id);
    const call={
      menu,guide:menu,clock,river:()=>page('At the upper edge',text('You can just make out your hand holding the book open.'),[
        ['Back to We','we','we'],['The reading room','library','library'],guide,close
      ],'arrival'),
      requests:H.requests,trade:H.market,work:T.index,land:H.choose,
      tradition:B.lenses,cases:B.casePage,rope:V.boat,raft:V.boat,sluice:V.water,basin:V.flood,watermarks:V.gauge,
      witness:B.witnesses,issue:B.casePage,draft:B.copy,rules:B.laws,stone:B.origin,names:B.origin,well:B.well,
      grove:H.grove,feast:H.feast,basket:H.inventory,public:()=>B.roll(0),homecopy:()=>B.roll(1),
      volumes:B.archive,lamp:B.words,dig:B.excavate,cave:B.footprint,scrap:B.origin,future:B.ending,
      loads:V.load,caravan:V.caravan,tracks:V.atlas,friends:P.directory,post:H.post,
      raw:()=>T.about(h),bench:()=>T.start(h),sale:()=>H.stall(h),master:()=>P.family(h),
      family:()=>P.family(h),stool:()=>H.room(h),bed:()=>H.rest(h),gift:()=>H.request(h),bowl:()=>H.kin(h)
    }[id];
    call();
  }
  FarmLife.register({'river-arrive':arrive,'river-guide':menu,'river-map':plan,'river-assembly':B.casePage,
    'river-trades':T.index,'river-archive':B.archive,'river-people':P.directory,'river-person':P.person,'river-supper':H.feast});
  return {has,label,room,maps,make,locals,meet,use,edges,mains,doors,summary:S.summary,where,go,visit,walk,route,
    text,fine,entry,slip,ribbon,speak,field,page,grid,line,buttons,put,touch,still,guide,close,objective,
    menu,plan,district,clock,arrive,help};
})();
