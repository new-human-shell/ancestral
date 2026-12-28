/* Station Row. Nobody waits behind their counter for the player to
   arrive. At any particular time a person has at most one location.
   Characters, appointments, errands and dialogue here are all fictional. */
'use strict';
window.FarmRow=(()=>{
  const {open,get,set,show,scene,text,fine,animate,canvas,event,turn}=FarmPage;
  const A=()=>FarmRowArt;
  const areas={
    square:['Station Row','Main Street',[]],
    wash:['The wash house','Station Row',[['ink','A tray of paint'],['instructions','READ THIS FIRST'],['press','The little press'],['clock','A pumpkin timer'],['turtle','A small green turtle']]],
    signal:['Radio Room B','Station Row',[['voice','Sound booth'],['lights','On the air'],['spools','Sound archive'],['chime','Half a jingle'],['window','The weather report']]],
    lockup:['Unit 14','Station Row',[['tea','The electric kettle'],['crate','Things in pairs'],['measure','A complicated ruler'],['tags','Lost and kept'],['stool','Two odd legs']]],
    cinema:['The Interval','Station Row',[['pie','A rolling cart'],['film','The projection booth'],['plot','Movie endings'],['cart','The second aisle'],['photo','A frame on the wall']]],
    river:['Three Lines Footbridge','Station Row',[['post','A trail of signs'],['moon','The moon in the water'],['word','Three characters'],['supper','The dinner hunt'],['waves','What the river says']]],
    table:['The long table','Station Row',[['slides','The carousel'],['question','One question'],['paper','The seminar'],['cup','Five cups'],['course','Course numbers']]],
    studio:['The other photograph','Station Row',[['model','A prediction'],['hand','The edge of the picture'],['screen','Two photographs'],['case','Little green lights'],['print','Contact prints']]],
    roof:['Over the station','Station Row',[['wind','A paper windmill'],['bus','The night bus'],['stars','Point out a window'],['seats','Chairs in a row'],['bird','Listen to the town']]]
  };
  const room=id=>'row-'+id;
  const has=id=>typeof id==='string'&&id.startsWith('row-')&&Object.hasOwn(areas,id.slice(4));
  const read=()=>get('stationRow',{});
  const patch=values=>set('stationRow',{...read(),...values});
  const entry=k=>read()[k]||{};
  const remember=(k,data)=>patch({[k]:{...entry(k),...data}});
  const nameOf=id=>areas[id]?.[0]||'At home';
  const clock=FarmCallClock,day=t=>clock.day(t||FarmDay.time());
  const go=id=>()=>open(room(id));
  const back=['Leave it there',()=>closeModal(),'back'];
  const done=['I’ll see you around',()=>closeModal(),'done'];
  const times=[0,360,540,720,840,1020,1140,1260,1380];
  const places={s:'square',w:'wash',b:'signal',e:'lockup',a:'cinema',k:'river',l:'table',i:'studio',r:'roof'};
  const cast={
    debbie:['Debbie',31,4,8,'#78616a','#edb58c','#31628a','w','-swwweaar','-kwwwwsrr'],
    breezy:['Breezy',32,6,9,'#46293a','#b76a49','#c65556','b','-bwbbwa--','-wwwbwsr-'],
    erin:['Erin',33,5,10,'#5c3734','#ebb983','#4d8873','e','--eseelr-','--kleea--'],
    sakura:['Sakura',31,2,7,'#261f38','#f1b887','#cc6a52','k','--lkkkkrk','--skkawwk'],
    avery:['Avery',32,8,19,'#cc7041','#ffd0b4','#355d6c','a','a--iaaaar','a--akaar-'],
    leda:['Leda',62,11,17,'#a18168','#de986f','#963e50','l','-kllllee-','-kslllk--'],
    isha:['Isha',32,8,20,'#281b29','#b56546','#748042','i','--isiiiir','-seiiisrr']
  };
  const keys=Object.keys(cast);
  const name=k=>cast[k][0];
  const base=k=>places[cast[k][7]];
  const stateTime=(t=FarmDay.time())=>times.reduce((a,b,i)=>t.minutes>=b?i:a,0);
  function location(k,t=FarmDay.time()){
    const line=cast[k][t.weekday?8:9];
    return places[line[stateTime(t)]]||'';
  }
  const present=(id,t)=>keys.filter(k=>location(k,t)===id);
  function person(k,when=FarmYears.age()){
    const [name,years,no,hair,hairColor,skin,shirtColor]=cast[k];
    const sex='Female',age=years+when-3;
    const appearance={...AvatarMaker.preset(no,sex,age>59?4:3),hair,skin,hairColor:age>=57&&years<60?'#73616e':hairColor,
      shirtColor,visualAge:age,hat:0,facial:0,glasses:k==='erin'?1:k==='leda'?10:k==='isha'?11:0,detail:0};
    return {id:'row:'+k,name,sex,age,appearance,stationRow:k};
  }
  function locals(id,t){return present(id.slice(4),t).map(k=>person(k));}
  const names=['Wash house','Radio','Unit 14','Cinema','Bridge','Long table','Photos','Roof'];
  const order=['wash','signal','lockup','cinema','river','table','studio','roof'];
  const centers=order.map((_,i)=>73+120*i);
  const fixtures=[[56,110],[177,110],[298,110],[61,219],[290,219]];
  function make(id,t){
    const key=id.slice(4),square=key==='square',info=areas[key],namesHere=present(key,t);
    const w=square?986:354,h=265,targets=[],blocks=[],seats=[];
    function portal(id,label,to,x,y,dir,arrY,hitbox){
      targets.push({kind:'portal',id,label,to,x,y,dir,arrival:{x,y:arrY},hitbox});
    }
    function item(id,label,x,y,width,height,depth=19){
      const left=Math.round(x-width/2);
      targets.push({kind:'look',id,label,x,y:y+8,stationRow:key,hitbox:{x:left,y:y-height,w:width,h:height}});
      blocks.push({key:id,x:left,y:y-depth,w:width,h:depth});
    }
    function path(x,y,direction=1){
      return {x,y,face:direction===1?'right':'left',path:[{x,y},{x:x+direction*24,y:y+2},{x:x+direction*26,y:y+13},{x,y:y+11}]};
    }
    if(square){
      portal('exit',info[1],'town',130,252,'down',222,{x:96,y:227,w:68,h:38});
      for(const [i,to] of order.entries()){
        const x=centers[i],label=nameOf(to);
        portal(to,label,room(to),x,128,'up',146,{x:x-52,y:22,w:104,h:100});
        blocks.push({key:to,x:x-55,y:96,w:110,h:23});
        if(i%2===0)item('sign-'+i,'Around Station Row',x,216,55,48);
        else if(i===1)item('bus','The last bus',x,221,93,46,17);
        else item('seat-'+i,'Sit and listen',x,214,64,29);
      }
      portal('tram','Glass Market · Green Line','loop-market',962,171,'right',171,{x:928,y:140,w:56,h:48});
      targets.at(-1).arrival.x=931;
      namesHere.forEach((k,i)=>seats.push(path(107+i*49,164,i%2?-1:1)));
    }else{
      portal('exit',info[1],room('square'),177,252,'down',222,{x:144,y:237,w:66,h:28});
      info[2].forEach(([id,label],i)=>{
        const [x,y]=fixtures[i];item(id,label,x,y,i<3?85:89,i<3?94:55,i<3?22:27);
      });
      const spots=[[148,148,1],[209,161,-1],[61,146,1],[287,152,-1],[112,174,1],[247,137,-1],[161,182,1]];
      namesHere.forEach((k,i)=>seats.push(path(...spots[i])));
    }
    const c=Object.assign(document.createElement('canvas'),{width:w,height:h});
    return {name:info[0],w,h,targets,blocks,spots:{},seats,
      bounds:{x:9,y:square?105:93,w:w-18,h:square?153:165},spawn:targets[0].arrival,
      paint:A().room(c,key,t,{centers,names,order,fixtures,namesHere})};
  }
  // The next visit always moves forward on the preview clock. An entry
  // in the directory can never override an actual clock or device alarm.
  function next(k,place,from=FarmDay.time()){
    const now=clock.number(from);
    for(let d=0;d<=7;d++){
      const dayOfWeek=(from.dayOfWeek+d)%7,weekday=dayOfWeek>0&&dayOfWeek<6;
      for(const minutes of times){
        const n=(day(from)+d)*1440+minutes;
        if(n<=now)continue;
        const id=location(k,{minutes,weekday});
        if(id&&(!place||id===place))return {n,id};
      }
    }
  }
  function find(k,id=location(k),n){
    if(n)FarmDay.previewMoment(n);
    if(!id)return route(k);
    open(room(id));
    const who=FarmGame.inspect().actors.find(a=>a.id==='row:'+k);
    if(who)FarmGame.walkTo({kind:'person',id:who.id});
  }
  function directory(){
    const t=FarmDay.time();
    show('Station Row',fine(t.label+' · '+clock.date(clock.number(t)))+
      text('The old station clock runs a minute fast. People here still come out to wind it.'),[
      ['Step off at the wash house',room('square'),'row','The radio booth is next door.'],
      window.FarmThursday?.button?.(),
      ['The Green Line','green-line','tram','Cross the tracks at the far end of the platform.'],
      ...keys.map(k=>[name(k),()=>route(k),k,nameOf(location(k,t))]),
      ['The last bus',()=>FarmRowNight.board(),'bus','The sign on the windshield has seven windows cut out of it.'],
      ['Pear Tree Court','jing-landing','jing','Jing Lin · 2F'],back
    ],'station');
  }
  function route(k){
    const t=FarmDay.time(),id=location(k,t),meet=next(k,'',t),atWork=next(k,base(k),t);
    const others=present(id,t).filter(j=>j!==k);
    const where=id?nameOf(id)+(others.length?' · '+others.map(name).join(' and '):''):window.FarmFlatLife?.light(k)||'The last light is out.';
    const hour=s=>clock.date(s.n)+' · '+clock.display(s.n);
    const line=FarmRowDays.sign(k,id);
    show(name(k),'<div class="life-speaker">'+avatar(person(k),'life-portrait')+'<div>'+text(where)+fine(line)+'</div></div>',[
      id&&['Go and say hello',()=>find(k),'visit',t.label],
      !id&&['Visit when '+name(k)+' is out',()=>find(k,meet.id,meet.n+3),'wake',hour(meet)+' · '+nameOf(meet.id)],
      window.FarmFlats?.offer?.(k),window.FarmAlong?.offer?.(k),window.FarmWires?.offer?.(k),
      ['Meet at '+nameOf(base(k)),()=>find(k,atWork.id,atWork.n+3),'work',hour(atWork)+' · Visit in time'],
      window.FarmThursday?.option?.(k),
      ['Walk there now',room(base(k)),'door'],['The other doors',directory,'list'],
      FarmDay.away(FarmGame.inspect().area,t)&&['Return to the present',FarmDay.present,'present'],done
    ],'station');
  }
  function setPiece(k,detail){
    const old=entry(k).piece;
    remember(k,{piece:detail});
    if(!old)event('row-'+k,name(k)+' left something in the window of the last bus. '+detail);
  }
  function panel(k,words,choices,subtitle=''){
    const lines=Array.isArray(words)?words:[words];
    return show(name(k),'<div class="life-speaker">'+avatar(person(k),'life-portrait')+'<div>'+text(lines[0])+'</div></div>'+
      lines.slice(1).filter(Boolean).map(text).join('')+(subtitle?fine(subtitle):''),choices,'station');
  }
  function overhear(id=FarmGame.inspect().area.slice(4)){
    return FarmRowDays.overhear(id,present(id));
  }
  function meet(p){
    const k=p.stationRow,id=location(k);
    if(!id)return route(k);
    FarmRowDays.hello(k,id);
  }
  function use(t){
    if(t.id.startsWith('sign-'))return directory();
    if(t.id.startsWith('seat-'))return overhear();
    if(t.id==='bus'||t.stationRow==='roof')return FarmRowNight.use(t.id);
    FarmRowDays.use(t.stationRow,t.id);
  }
  FarmLife.register({'station-row':directory,'row-person':route,'last-bus':()=>FarmRowNight.board()});
  return {has,make,locals,use,meet,location,find,route,directory,day,read,patch,entry,remember,setPiece,panel,overhear,person,
    areas,room,name,nameOf,keys,base,present,next,go,back,done};
})();
