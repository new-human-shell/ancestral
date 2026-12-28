/* Reach is a town the children built under the long table. A second dial
   belongs to their model alone. The family clock is left exactly as it was. */
'use strict';
window.FarmReach=(()=>{
  const {get,set,show,scene,text,fine,event,actions,animate,canvas,open}=FarmPage;
  const A=FarmReachArt,L=FarmReachLabs,T=FarmReachTown;
  const read=()=>get('reach',{});
  const write=patch=>set('reach',{...read(),...patch});
  const day=()=>{const t=FarmDay.time();return Date.UTC(t.year,t.month,t.day)/86400000;};
  const later=()=>read().later??(FarmYears.age()>=15||!!get('graduate'));
  const hasHome=k=>(read().homes||[]).includes(k);
  const id=k=>'reach-'+k;
  const go=k=>()=>open(id(k));
  const back=['Step away',()=>closeModal(),'back'];
  const status=(group,key)=>!!read()[group]?.[key];
  const update=(group,key,v)=>write({[group]:{...read()[group],[key]:v}});
  const kit=el=>FarmPlacesArt.kit(el);
  const moving=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw=(root,fn,delay=180)=>animate(root,(_,n,d)=>fn(kit(d.canvas),n),moving()?delay:0);
  const showPage=(title,html,list)=>show(title,html,list,'reach');
  const row=(root,tag,list)=>actions(list,root.querySelector('[data-'+tag+']'));
  const check=(buttons,idx)=>[...buttons].forEach((b,j)=>{
    b.setAttribute('aria-pressed',String(j===idx));b.classList.toggle('chosen',j===idx);
  });
  const branches={
    dock:{name:'The ferry works',child:'Nellie',grown:'Moss',mentor:'Jason',thing:'a balance beam',
      activity:'Balance the cargo',hint:'The ferry lists to starboard, even with equal weight on either side.',
      designs:['A red paddle wheel','A blue paddle wheel'],learn:'平衡',word:'balance'},
    press:{name:'The little press',child:'Lin',grown:'Penny',mentor:'Mei',thing:'an invitation',
      activity:'Set the type',hint:'The invitations came out backwards. Every one of them.',
      designs:['A red awning','A striped blue awning'],learn:'书',word:'book'},
    tram:{name:'Lantern Railway',child:'Pip',grown:'Bo',mentor:'Ramya',thing:'a signal box',
      activity:'Wire the signal',hint:'Two platforms and a single track. One lamp tells the driver when to start.',
      designs:['A tangerine car','A pine green car'],learn:'电车',word:'tram'},
    loft:{name:'The sail loft',child:'Ada',grown:'Sage',mentor:'Mei',thing:'a lantern',
      activity:'Stitch the frame',hint:'Each seam needs one pass. Every extra knot leaves a hole in the paper.',
      designs:['A row of pink lights','A row of gold lights'],learn:'灯笼',word:'lantern'},
    song:{name:'The bandstand',child:'Ari',grown:'Wren',mentor:'Mark',thing:'a string telephone',
      activity:'Find a harmony',hint:'Two strings can fit three vibrations into the time it takes the other to do two.',
      designs:['A plum roof','A peacock roof'],learn:'音乐',word:'music'}
  };
  const keys=Object.keys(branches);
  const title=(k)=>branches[k]?.name||({square:'Reach',hall:'The long room',isle:'The far bank',summit:'The observatory',orchard:'The enormous garden'})[k];
  const names={
    Ari:[8,'Female',3],Pip:[7,'Male',12],Nellie:[9,'Female',8],Ada:[11,'Female',2],Lin:[10,'Male',9],
    Wren:[8,'Female',4],Bo:[8,'Male',13],Moss:[9,'Male',5],Sage:[8,'Female',11],Penny:[8,'Female',7],
    Aster:[56,'Female',10],Sol:[40,'Male',3],June:[12,'Female',7],Mei:[35,'Female','mei'],
    Ramya:[35,'Female','ramya'],Mark:[69,'Male','mark'],Jason:[40,'Male','jason'],Luna:[3,'Female','luna']
  };
  const keyFor=n=>keys.find(k=>[branches[k].child,branches[k].grown].includes(n));
  const has=k=>typeof k==='string'&&k.startsWith('reach-')&&!!title(k.slice(6))&&
    (keys.includes(k.slice(6))||['square','hall','isle','summit','orchard'].includes(k.slice(6)));
  function attendance(area,t){
    const k=area.slice(6),f=later(),s=read(),homes=s.homes||[],b=branches[k],guests=[];
    if(b){
      guests.push(b.child,f?b.grown:b.mentor);
    }else if(k==='square'){
      const shift=Math.floor(t.minutes/180),pick=(shift+t.day)%keys.length;
      guests.push(t.night?'Sol':'June');
      if(homes.length){
        const j=branches[homes[pick%homes.length]];
        guests.push(f?j.grown:j.child);
      }
      if(homes.length>=3)guests.push('Luna');
    }else if(k==='orchard')guests.push('Luna','Mei');
    else if(k==='hall')guests.push('Aster',t.night?'Sol':'June');
    else if(k==='isle')guests.push('Sol',f?'Moss':'Nellie');
    else guests.push('Jason',f?'Wren':'Ari');
    return guests;
  }
  function locals(area,t,local){
    const k=area.slice(6),f=later();
    return attendance(area,t).map(n=>{
      const [age,sex,preset]=names[n];
      const grown=f&&keys.some(k=>branches[k].child===n);
      const years=n==='Luna'?(f?15:Math.max(3,Math.min(8,FarmYears.age()))):age+(grown?12:0);
      const person=local('reach-'+n.toLowerCase()+(grown?'-teacher':''),n,years,sex,preset);
      return {...person,reach:n,reachArea:k,teacher:grown};
    });
  }
  function make(area,t){
    const k=area.slice(6),b=branches[k],isSquare=k==='square',wide=['orchard','isle'].includes(k);
    const w=isSquare?686:wide?488:366,h=isSquare?308:266;
    const s=read(),f=later(),targets=[],blocks=[],points=[];
    function way(key,to,label,x,y,hitbox,up=true){
      targets.push({kind:'portal',id:key,to,label,x,y,dir:up?'up':'down',hitbox,arrival:{x,y:y+(up?17:-21)}});
    }
    way('exit',isSquare?'annex':id('square'),isSquare?'New Human School':'Town square',w/2,h-22,{x:w/2-32,y:h-34,w:64,h:27},false);
    function point(key,label,x,y,width=76,height=58,to){
      const left=x-width/2;
      const box={x:left,y:y-height,w:width,h:height};
      points.push({key,x,y});blocks.push({key,x:left,y:y-22,w:width,h:22});
      if(to)way(key,id(to),label,x,y+6,box);
      else targets.push({kind:'look',id:key,label,x,y:y+6,hitbox:box,reach:true});
    }
    if(isSquare){
      keys.forEach((g,i)=>point(g,branches[g].name,83+i*130,127,106,119,g));
      point('hall',title('hall'),61,266,88,77,'hall');
      point('isle',title('isle'),174,266,82,59,hasHome('dock')?'isle':null);
      point('clock','The two faces of the clock',269,263,56,66);
      point('map','The map on the wall',413,263,64,66);
      point('orchard',title('orchard'),512,266,84,67,'orchard');
      point('summit',title('summit'),621,266,94,90,(s.homes?.length===5)?'summit':null);
    }else if(b){
      point('portrait',b.child+'’s workbench',57,118,84);
      point('lab',b.activity,183,117,106,92);
      point('mentor',f?'A page from the first year':'A visit with '+b.mentor,307,117,90,86);
      point('copy','The book on loan',62,221,88,52);
      point('trade','What this room makes',303,221,83,57);
    }else if(k==='hall'){
      point('books','The lending desk',58,116,90,76);
      point('post','The letter rack',183,116,97,81);
      point('model','The whole town',303,116,79,67);
      point('clock','A small hourglass',60,222,71);
      point('meeting','A question left on the table',306,222,80);
    }else if(k==='orchard'){
      point('gallery','Art tied between the trees',75,118,93,79);
      point('tree','A giant seed',244,118,116,103);
      point('hanging','A row of lanterns',413,118,98,90);
      point('words','A language of her own',84,222,92);
      point('kite','The patchwork kite',408,222,94,80);
    }else if(k==='isle'){
      point('dory','The school boat',73,117,98,64);
      point('wheels','A wall full of wheels',244,116,116,99);
      point('shelf','A shelf in the rain',415,117,88,73);
      point('pocket','The little post office',79,222,88,73);
      point('songbook','A tune in a bottle',406,222,82,59);
    }else{
      point('chime','The town in miniature',55,116,80);
      point('eye','The telescope',184,116,107,95);
      point('lens','A bright point',306,116,80,73);
      point('choir','The music stand',61,223);
      point('scrap','Under the table',304,221);
    }
    const y=isSquare?183:163;
    const seats=[{x:w/2-63,y,path:[{x:w/2-63,y},{x:w/2-32,y:y+4}]},
      {x:w/2+64,y:y+1,path:[{x:w/2+64,y:y+1},{x:w/2+100,y:y-12}]},
      {x:w/2-125,y:y+23,face:'right',fixed:true}].slice(0,attendance(area,t).length);
    return {name:title(k)+(f?' · twelve years on':''),w,h,targets,blocks,spots:{},seats,
      bounds:{x:10,y:isSquare?107:97,w:w-20,h:h-(isSquare?116:106)},spawn:targets[0].arrival,
      paint:A.make(k,w,h,points,s,f,t)};
  }
  function meet(person){T.talk(person.reach,person.reachArea);}
  function use(target){
    const key=typeof target==='string'?target:target.id;
    const k=FarmGame.inspect().area?.slice(6),b=branches[k];
    const calls={lab:()=>L.start(k),portrait:()=>T.talk(b.child,k),mentor:()=>T.teacher(k),
      copy:()=>T.shelf(k),trade:()=>T.give(k),books:()=>T.shelf(),post:T.post,model:T.map,
      clock:T.clock,map:T.map,meeting:T.questions,isle:()=>T.plan('dock'),summit:T.tower,
      gallery:T.gallery,tree:T.tree,hanging:()=>T.give('loft'),words:T.words,kite:()=>L.start('loft'),
      dory:()=>L.start('dock'),wheels:T.waterworks,shelf:()=>T.shelf('dock'),pocket:T.post,songbook:T.band,
      chime:T.map,eye:T.tower,lens:T.window,choir:T.band,scrap:T.letter};
    calls[key]?.();
  }
  function finish(k,work,advanced=false){
    const b=branches[k];
    if(advanced){
      update('returned',k,work);
      event('reach-second-'+k,b.child+' came back to school to teach '+b.grown+'. The lesson was a surprise to both of us.');
      return T.returning(k);
    }
    update('work',k,work);
    if(hasHome(k))return T.give(k);
    return T.raise(k);
  }
  function pageOption(q){
    const k=keyFor(q.with);if(!k)return;
    return ['Find '+q.with+' in Reach',()=>{write({later:true});go(k)();},'reach','The town twelve years later'];
  }
  function lessonOption(name){
    const k=keyFor(name)||keys.find(k=>branches[k].mentor===name);
    if(k)return ['Under the long table',go(k),'reach',branches[k].name];
  }
  function gallery(page){
    return ['Send a copy to Reach',()=>T.sendArt(page),'reach-art','The children built a town under a table.'];
  }
  function ferry(){
    return {open:hasHome('dock'),taught:status('returned','dock'),later:later(),
      wheel:read().paint?.dock?'blue':'red',supplied:status('delivered','loft'),lights:!!read().festival};
  }
  FarmLife.register({'reach-guide':T.map});
  return {has,locals,make,meet,use,pageOption,lessonOption,gallery,ferry,read,write,update,status,day,later,
    hasHome,keys,branches,keyFor,names,title,id,go,back,showPage,row,check,kit,draw,moving,finish};
})();
