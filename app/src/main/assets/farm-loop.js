/* The Green Line is a circle of four stops, connected by a tram and
   by ordinary streets. The stops do not have visiting hours. The people do. */
'use strict';
window.FarmLoop=(()=>{
  const {open,get,set,show,text,scene,fine,actions,animate,canvas,turn,event,group}=FarmPage;
  const clock=FarmCallClock;
  const read=()=>get('greenLine',{});
  const write=part=>set('greenLine',{...read(),...part});
  const book=k=>read()[k]||{};
  const save=(k,data)=>write({[k]:{...book(k),...data}});
  const day=()=>clock.day(FarmDay.time());
  const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stops=['market','wye','strand','quay'];
  const maps={
    market:['Glass Market','MARKET','counter','garden'],
    counter:['The extra place','LUNCH','market','Who’s cooking?','A green apple','One place by the window','A row of lunch pails','The early menu'],
    garden:['The winter garden','HOTHOUSE','market','A bottle full of spoons','Small tracks','The high shelf','A basket with a handle','The night garden'],
    wye:['Bell Street Junction','JUNCTION','tower','garage'],
    tower:['The signal tower','SIGNALS','wye','The order of the bells','Dispatch desk','Messages in a roll','Lost property','Three colored lights'],
    garage:['The long way round','WHEELS','wye','A fat tire','The road on the wall','A handset on a cord','A distant light','The return ticket'],
    strand:['The Strand','STRAND','hall','booth'],
    hall:['Riverside dance hall','DANCE','strand','Pick a record','A phrase of movement','The painted backcloth','A step you left here','A light in the wings'],
    booth:['Eight or nine','PHOTOS','strand','Strip of faces','The darkroom','Mirror','Curtain','The lost flash'],
    quay:['Black Kite Quay','QUAY','book','steps'],
    book:['The open dictionary','BOOKS','quay','The foot of the stairs','Unfinished translations','A balcony','The wrong shelf','A new word'],
    steps:['Sea stairs','SEA STEPS','quay','Paper boats','Street music','A long blue table','A cold stone step','A light in the water']
  };
  const room=k=>'loop-'+k;
  const label=k=>maps[k]?.[0]||'Home';
  const go=k=>()=>open(room(k));
  const has=k=>typeof k==='string'&&k.startsWith('loop-')&&Object.hasOwn(maps,k.slice(5));
  const home=k=>stops.includes(k)?k:maps[k][2];
  const ahead=(k,n=1)=>stops[(stops.indexOf(home(k))+n+4)%4];
  // Midnight, six, nine, noon, three, five, seven, nine and eleven.
  const hours=[0,6,9,12,15,17,19,21,23];
  const routes={m:'market',c:'counter',g:'garden',w:'wye',t:'tower',j:'garage',s:'strand',h:'hall',b:'booth',q:'quay',d:'book',p:'steps'};
  const cast={
    hayley:['Hayley',31,4,7,'#a2482d','#f4b989','#478956','-mcccph--','-pgccbm--','c','A red apple and a green one'],
    emily:['Emily',30,9,9,'#704b32','#f4c594','#a24745','--scmdch-','--gchhcp-','c','The very long lunch break'],
    michelle:['Michelle',33,11,10,'#322735','#ce8558','#4d6d9d','-gcmccpg-','--mccchp-','c','The chair at the end'],
    rae:['Rae',32,7,13,'#393b48','#e2a580','#3e8c89','-mcmgtq--','-mcgmbs--','m','Nine in the morning'],
    madeleine:['Madeleine',34,4,20,'#412e38','#d89264','#46688a','tttwjtt--','t-whtmtw-','t','An absolutely unmistakable chime'],
    jocelyn:['Jocelyn',32,10,8,'#2f2730','#c27854','#b55840','--jtsjjp-','--wjmjhp-','j','The long answer'],
    marjorie:['Marjorie',36,8,6,'#bc6442','#ffca9c','#bd5578','-jwwbjj--','--pbcjbw-','j','Twenty-five minutes to go'],
    kara:['Elsa',31,1,19,'#92543e','#e5a976','#815397','--hdshhhs','--qhhshhh','h','A dance for somebody else'],
    rachel:['Rachel',35,5,8,'#754533','#ffc4a1','#368578','-sbbsbh--','--bcmbbq-','b','Eight or nine'],
    serina:['Serina',33,9,21,'#301e2f','#e49d5d','#8b5083','-ggcmghg-','-mgmgsgg-','g','Showtime before ten'],
    michael:['Michael',38,3,4,'#4d3941','#e99d74','#3d5b8a','--ddqtdd-','--dppdbd-','d','A word nobody can translate'],
    nazanin:['Nazanin',32,7,8,'#2d2530','#df966b','#ad4643','p--qddppd','p--mddppq','p','The music from the balcony']
  };
  const keys=Object.keys(cast),name=k=>cast[k][0],base=k=>routes[cast[k][9]];
  const note=k=>cast[k][10];
  const place=(k,t=FarmDay.time())=>routes[cast[k][t.weekday?7:8][hours.reduce((a,h,i)=>t.minutes>=h*60?i:a,0)]]||'';
  const here=(id,t)=>keys.filter(k=>place(k,t)===id);
  function next(k,where='',from=FarmDay.time()){
    const now=clock.number(from);
    for(let d=0;d<8;d++)for(const h of hours){
      const n=(clock.day(from)+d)*1440+h*60+2;
      if(n<=now)continue;
      const wd=(from.dayOfWeek+d)%7;
      const id=place(k,{minutes:h*60,weekday:wd>0&&wd<6});
      if(id&&(!where||where===id))return {n,id};
    }
  }
  function actor(k,opts){
    const [name,years,preset,hair,hairColor,skin,shirtColor]=cast[k];
    const age=years+(opts?.atAge??FarmYears.age())-3,sex=k==='michael'?'Male':'Female';
    const appearance={...AvatarMaker.preset(preset,sex,3),hair,skin,shirtColor,visualAge:age,
      hairColor:age>55?'#806969':hairColor,hat:k==='madeleine'?13:0,hatColor:'#34526b',
      glasses:['michael','emily'].includes(k)?1:0,facial:k==='michael'?3:0,detail:k==='rachel'?1:0};
    if(k==='rachel')appearance.pendant='chai';
    return {id:'tram:'+k,tram:k,name,sex,age,appearance};
  }
  const locals=(area,t)=>here(area.slice(5),t).map(actor);
  const back=['Leave it there',()=>closeModal(),'back'];
  const bye=['See you around',()=>closeModal(),'bye'];
  function bubbles(lines){
    return lines.map(line=>typeof line==='string'?text(line):
      '<div class="life-speaker">'+avatar(actor(line[0]),'life-portrait')+'<div><b>'+esc(name(line[0]))+'</b>'+
      text('“'+line[1]+'”')+'</div></div>').join('');
  }
  function story(title,lines,choices){
    return show(title,bubbles(lines),choices,'green');
  }
  function panel(title,alt,lines,choices,draw,rate=0,score=''){
    const root=show(title,(score?'<span data-score="'+escAttr(score)+'"></span>':'')+
      canvas(192,100,alt)+bubbles(lines),choices,'green');
    animate(root,(_,n,d)=>draw(FarmPlacesArt.kit(d.canvas),n,d),still()?0:rate);return root;
  }
  function mark(k,detail){
    if(!book(k).piece)event('loop-'+k,name(k)+' · '+detail);
    save(k,{piece:detail,when:day()});
  }
  function arrive(k,there){
    if(there){if(!FarmDay.waitUntil(there.n))return;}
    const id=place(k);
    if(!id)return route(k);
    open(room(id));FarmGame.walkTo({kind:'person',id:'tram:'+k});
  }
  function route(k){
    const id=place(k),soon=next(k),onDuty=next(k,base(k)),stamp=({n})=>clock.date(n)+' · '+clock.display(n)+' · Visit in time';
    const who=id?here(id).filter(p=>p!==k).map(name):[];
    story(name(k),[id?label(id)+(who.length?' · '+who.join(', '):''):'Gone home for the day.',book(k).piece||note(k)],[
      id?['Catch up',()=>arrive(k),'visit',FarmDay.time().label]:
      ['Next time they’re out',()=>arrive(k,soon),'visit',label(soon.id)+' · '+stamp(soon)],
      group('Make plans with '+name(k),[
        ['Meet at '+label(base(k)),()=>arrive(k,onDuty),'work',stamp(onDuty)],
        group('Go for a visit or a walk',[window.FarmFlats?.offer?.(k),window.FarmAlong?.offer?.(k)]),
        window.FarmWires?.offer?.(k)
      ]),
      group('Back to the street',[
        ['Walk to '+label(base(k)),go(base(k)),'walk'],['Who’s around?',people,'people'],
        FarmDay.time().preview&&['Return to the present',FarmDay.present,'present']
      ]),bye
    ]);
  }
  function people(stop){
    const t=FarmDay.time();
    // Each person gets a permanent place on the board, even after
    // closing time. The line below their name follows today's schedule.
    const list=names=>names.map(k=>[name(k),()=>route(k),k,label(place(k,t))+' · '+note(k)]);
    const board=stops.map(id=>{
      const regulars=keys.filter(k=>home(base(k))===id);
      const doors=[id,...maps[id].slice(2)].map(room=>{
        const groupHere=regulars.filter(k=>base(k)===room);
        return group(label(room),list(groupHere),groupHere.map(name).join(' · '));
      });
      return group(label(id),regulars.length>3?doors:list(regulars),regulars.map(name).join(' · '));
    });
    // In person, each notice board points to its own pair of doors.
    // A visitor can walk to either one without looking up a name first.
    const nearby=stops.includes(stop)?maps[stop].slice(2).map(id=>['Walk to '+label(id),()=>{
      closeModal();FarmGame.walkTo({kind:'portal',id});
    },'near-'+id,here(id,t).map(name).join(' · ')]):[];
    const all=[
      group('Find a neighbor',board),
      ['Where the tram goes',()=>FarmTram.guide(),'line'],
      ['Station Row','station-row','row'],back
    ];
    show('The Green Line',fine(t.label+' · '+clock.date(clock.number(t))),
      nearby.length?[...nearby,group('Read the notice board',all,'Neighbors and tram stops')]:all,'green');
  }
  function make(area,t){
    const id=area.slice(5),out=stops.includes(id),street=home(id),map=maps[id];
    const w=out?518:394,h=out?322:286;
    const targets=[],blocks=[],spots={},seats=[],fixtures=[];
    function door(key,to,label,x,y,hitbox,dir='up'){
      const down=dir==='down',across=dir==='left'||dir==='right';
      const arrival=across?{x:x+(dir==='right'?-26:26),y}:{x,y:y+(down?-24:17)};
      targets.push({kind:'portal',id:key,to,label,x,y,dir,arrival,hitbox});
    }
    function object(key,title,x,y,width,height,depth=20,to){
      const left=Math.floor(x-width/2),box={x:left,y:y-height,w:width,h:height};
      fixtures.push({key,x,y,width,height});
      blocks.push({key,x:left,y:y-depth,w:width,h:depth});
      if(to)return door(key,room(to),title,x,y+7,box);
      targets.push({kind:'look',id:key,label:title,x,y:y+7,tram:id,hitbox:box});
    }
    if(out){
      door('exit','row-square','Station Row',w/2,h-13,{x:w/2-31,y:h-31,w:62,h:31},'down');
      for(const i of [-1,1]){
        const right=i===1,other=ahead(street,i);
        door(right?'east':'west',room(other),label(other),right?w-16:16,202,{x:right?w-36:0,y:160,w:36,h:76},right?'right':'left');
      }
      object(map[2],label(map[2]),92,143,140,117,23,map[2]);
      object('tram','Ride the Green Line',259,143,136,64,25);
      object(map[3],label(map[3]),426,143,140,117,23,map[3]);
      if(id==='quay')door('bindery','bindery-yard','The Bookbindery',204,284,{x:176,y:262,w:56,h:44},'down');
      object('table','Sit down',117,275,111,57,22);
      if(t.christmas&&window.FarmWinter)object('lantern','A Christmas lantern',310,271,40,58,13);
      object('notice','Today on the Green Line',399,275,85,65,23);
    }else{
      door('exit',room(street),label(street),w/2,h-12,{x:w/2-27,y:h-29,w:54,h:29},'down');
      if(id==='book')door('stacks','bindery-stacks','The lending library',143,252,{x:117,y:234,w:52,h:32},'down');
      [[67,124,96,94],[197,124,112,105],[327,124,96,94],[71,237,100,59],[323,237,100,59]]
        .forEach(([x,y,wd,ht],i)=>object('object'+i,map[i+3],x,y,wd,ht));
    }
    const center=w/2,baseY=out?186:162;
    const bench=out?[[-55,0],[52,8],[-143,15],[130,-5],[-96,46],[86,45],[0,34],[-190,-7],[171,30]]:
      [[-43,0],[45,7],[-132,10],[124,-5],[-75,39],[95,38],[1,52],[-158,28],[154,24]];
    here(id,t).forEach((k,i)=>{
      const [dx,dy]=bench[i],x=center+dx,y=baseY+dy,j=dx<0?1:-1;
      seats.push({x,y,face:j===1?'right':'left',path:[{x,y},{x:x+j*13,y:y+6},{x:x+j*24,y:y-2},{x:x+j*10,y:y-7}]});
    });
    const c=Object.assign(document.createElement('canvas'),{width:w,height:h});
    return {name:label(id),w,h,targets,blocks,spots,seats,
      bounds:{x:7,y:out?121:102,w:w-14,h:h-(out?125:106)},spawn:targets[0].arrival,
      paint:FarmLoopArt.map(c,id,t,{fixtures,out})};
  }
  function meet(person){
    const k=person.tram;
    if(!place(k))return route(k);
    FarmTram.hello(k);
  }
  function use(t){
    const id=t.tram;
    if(t.id==='tram')return FarmTram.guide(id);
    if(t.id==='lantern')return FarmWinter.stop(id);
    if(t.id==='notice')return people(id);
    if(t.id==='table')return FarmTram.sit(id);
    return FarmTram.object(id,+t.id.slice(6));
  }
  FarmLife.register({'green-line':()=>FarmTram.guide(),'green-people':people,'green-stop':route});
  return {has,make,meet,locals,use,actor,base,stops,keys,ahead,home,place,here,next,maps,label,name,note,room,go,read,write,
    book,day,save,mark,route,arrive,people,back,bye,bubbles,panel,story,still};
})();
