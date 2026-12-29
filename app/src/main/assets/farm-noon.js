/* The west arcade is behind the salt-stained map. Work, laughter, lunch.
   People have regular hours. The clockmaker's five-minute walk can be
   replayed even when everyone has gone home for the night. */
'use strict';
window.FarmNoon=(()=>{
  const {get,set,show,open,text,fine,canvas,animate,event,group}=FarmPage;
  const C=FarmCallClock;
  const read=()=>get('westArcade',{});
  const change=part=>set('westArcade',{...read(),...part});
  const book=k=>read()[k]||{};
  const keep=(k,part)=>change({[k]:{...book(k),...part}});
  const day=()=>C.day(FarmDay.time());
  const rooms={
    arcade:['The west arcade','CLOCK WALK'],
    hall:['The last row','LECTURE',['Folding seats','The loudspeakers','A spool of cable','Screen tests','The call sheet']],
    office:['A light under the door','OFFICE',['Keys on string','Mail slots','The copy of the key','An empty chair','Stacks of work']],
    press:['Read twice','PRINT',['Paper to spare','The question','In the margins','Ink bottle','Two possible answers']],
    tower:['The seven doors','TOWER',['An invitation','Clock face','Receipt book','A pocket watch','A lift for a plate']],
    club:['The back of the journal','REVIEW',['Slips of paper','Two printers','A new word','A lamp left on','Drafts']],
    roof:['Mending the sky','ROOF',['A knotted line','The kite string','Three windsocks','A funny challenge','The window below']],
    lunch:['A brown paper bag','LUNCH',['Share a sandwich','Lunch list','The end seat','Who’s missing?','Take lunch upstairs']]
  };
  const gates=['hall','office','press','tower','club','roof','lunch'];
  const room=k=>'noon-'+k;
  const label=k=>rooms[k]?.[0]||'Off campus';
  const go=k=>()=>open(room(k));
  const has=id=>typeof id==='string'&&id.startsWith('noon-')&&Object.hasOwn(rooms,id.slice(5));
  const order='ahoptcrl',zones=['arcade','hall','office','press','tower','club','roof','lunch'];
  // Name, base, adult portrait, hairstyle, hair, skin, shirt, ordinary
  // day and weekend stops, and the line written on the back of the door.
  // Midnight, 7, 9, 11, 11:55, noon, 1, 3, 5, 7, 9, 11.
  const slots=[0,420,540,660,715,720,780,900,1020,1140,1260,1380];
  const cast={
    tadeg:   ['Tadeg',   'tower', 7,5, '#442d29','#f5ba8e','#c4633e','-ttaallott--','---talltr---','Five to twelve'],
    joel:    ['Joel',    'office',2,2, '#84422e','#edb47b','#50688b','-aoooooocoo-','--loool-oo--','His own invitation'],
    jami:    ['Jami',    'office',1,13,'#30263b','#9e5e40','#b64a52','-oohollto---','--hool-aa---','The doors lock early'],
    danielle:['Danielle','hall',  9,9, '#694033','#d79166','#287b6e','-ahhhhlhhoa-','-----lhaah--','All the way in the back'],
    vanessa: ['Vanessa', 'hall',  8,9, '#55293a','#e3a476','#4f649d','--hhalhphl--','---hallh----','Twenty-five seats'],
    tamsin:  ['Tamsin',  'press', 6,10,'#af733f','#fac694','#6e6b9e','--ppalppc---','--apppcl----','The missing word'],
    chris:   ['Chris',   'press', 4,17,'#322535','#be7654','#368395','---palhpprp-','--lpaapr----','Both answers'],
    jaimie:  ['Jaimie',  'club',  4,8, '#583230','#eab680','#8d5442','--coallccpc-','----clcccor-','Reviewer two'],
    daniel:  ['Daniel',  'club',  3,0, '#553a39','#ffd09a','#b04d43','r--callrrccc','r---clacccc-','The person you mean'],
    janelle: ['Janelle', 'club',  5,15,'#47283b','#fcbe88','#39837c','-rcclllclcr-','--rccllaar--','Happy almost'],
    andy:    ['Andy',    'roof',  8,3, '#87542d','#ffcf99','#674875','---raltrrrrt','----rllrrart','A challenge in writing'],
    amelie:  ['Amelie',  'roof', 10,19,'#36262e','#ad714f','#b64d51','c--rrlrcccrr','r----lrrccrr','One side of the sky']
  };
  const keys=Object.keys(cast),name=k=>cast[k][0],base=k=>cast[k][1];
  function place(k,t=FarmDay.time()){
    const i=slots.reduce((acc,n,j)=>t.minutes>=n?j:acc,0);
    return zones[order.indexOf(cast[k][t.weekday?7:8][i])]||'';
  }
  const here=(id,t)=>keys.filter(k=>place(k,t)===id);
  function shift(k,stop='',from=FarmDay.time()){
    const now=C.number(from);
    for(let d=0;d<=7;d++)for(const min of slots){
      const n=(C.day(from)+d)*1440+min+1;
      if(n<=now)continue;
      const dow=(from.dayOfWeek+d)%7;
      const id=place(k,{minutes:min,weekday:dow>0&&dow<6});
      if(id&&(!stop||stop===id))return {n,id};
    }
  }
  function actor(k,opts){
    const [title,id,preset,hair,hairColor,skin,shirtColor]=cast[k];
    const sex=['joel','daniel','andy','tadeg','chris'].includes(k)?'Male':'Female';
    const age=27+keys.indexOf(k)%7+(opts?.atAge??FarmYears.age())-3;
    const appearance={...AvatarMaker.preset(preset,sex,3),skin,shirtColor,hair,hairColor:age>=55?'#756972':hairColor,hat:0,
      facial:k==='daniel'||k==='joel'?1:0,glasses:['jami','tadeg','amelie','chris'].includes(k)?1:0,visualAge:age,detail:0};
    if(k==='danielle')appearance.stature='tall';
    return {id:'noon:'+k,noon:k,name:title,sex,age,appearance};
  }
  const locals=(area,t)=>here(area.slice(5),t).map(actor);
  const back=['Put it down',()=>closeModal(),'back'],bye=['See you at lunch',()=>closeModal(),'bye'];
  function words(lines){
    return lines.filter(Boolean).map(row=>typeof row==='string'?text(row):
      '<div class="life-speaker">'+avatar(actor(row[0]),'life-portrait')+'<div><b>'+esc(name(row[0]))+'</b>'+
      text('“'+row[1]+'”')+'</div></div>').join('');
  }
  const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function panel(title,lines,list,draw,alt='',rate=0,music=''){
    const root=show(title,(music?'<span data-score="'+music+'"></span>':'')+
      (draw?canvas(192,100,alt):'')+words(lines),list,'noon');
    if(draw)animate(root,(_,n,d)=>draw(FarmPlacesArt.kit(d.canvas),n),quiet()?0:rate);
    return root;
  }
  function finish(k,detail){
    const prior=book(k);
    if(!prior.done)event('noon-'+k,name(k)+' · '+detail);
    keep(k,{done:detail,day:day()});
  }
  function visit(k,moment){
    if(moment){if(!FarmDay.waitUntil(moment.n))return;}
    const id=place(k);
    if(!id)return find(k);
    open(room(id));FarmGame.walkTo({kind:'person',id:'noon:'+k});
  }
  function find(k){
    const id=place(k),t=FarmDay.time(),s=shift(k),work=shift(k,base(k));
    const stamp=v=>C.date(v.n)+' · '+C.display(v.n)+' · Visit in time';
    panel(name(k),[id?label(id)+' · '+t.label:'Off campus for now.',book(k).done||cast[k][9]],[
      id?['Say hi',()=>visit(k),'visit']:['Catch up next time',()=>visit(k,s),'visit',stamp(s)],
      group('Make plans',[
        ['Meet at '+label(base(k)),()=>visit(k,work),'work',stamp(work)],
        window.FarmFlats?.offer?.(k),window.FarmAlong?.offer?.(k),window.FarmWires?.offer?.(k)
      ]),
      group('Around campus',[
        ['Look around '+label(base(k)),go(base(k)),'walk'],['Office hours',directory,'directory'],
        t.preview&&['Return to the present',FarmDay.present,'present']
      ]),bye]);
  }
  function directory(){
    const t=FarmDay.time();
    panel('Office hours',[t.label+' · '+C.date(C.number(t)),
      'Someone has asked the whole building to come to lunch. His own name is in the last column.'],[
        ['The west arcade',go('arcade'),'street'],['Five to twelve',()=>FarmNoonBell.start(),'bell','Take the walk with Tadeg'],
        ...keys.map(k=>[name(k),()=>find(k),k,label(place(k,t))+' · '+cast[k][9]]),
        ['Walk to the courtyard','campus-courtyard','campus'],back]);
  }
  function make(area,t){
    const id=area.slice(5),street=id==='arcade';
    const w=street?728:416,h=street?340:297;
    const targets=[],blocks=[],seats=[],objects=[];
    function door(key,to,title,x,y,w,h,up=true){
      const arrival={x,y:y+(up?18:-24)};
      targets.push({kind:'portal',id:key,to,label:title,x,y,dir:up?'up':'down',arrival,
        hitbox:{x:x-w/2,y:up?y-h:y-17,w,h}});
    }
    function prop(key,title,x,y,w,h,depth=18){
      const l=x-w/2;
      blocks.push({key,x:l,y:y-depth,w,h:depth});
      objects.push({x,y,w,h,key});
      targets.push({kind:'look',id:key,noon:id,label:title,x,y:y+6,hitbox:{x:l,y:y-h,w,h}});
    }
    if(street){
      door('exit','campus-courtyard','The courtyard',364,h-16,68,33,false);
      for(let i=0;i<7;i++){
        const k=gates[i],x=64+i*100;
        door(k,room(k),label(k),x,156,88,107);
        blocks.push({x:x-44,y:128,w:88,h:22});
      }
      prop('roster','Office hours',269,288,66,64);
      prop('bell','Five to twelve',459,288,66,64);
      prop('wheels','The handcart',89,283,100,65);
      prop('tree','The jacaranda',642,282,115,92);
    }else{
      door('exit',room('arcade'),label('arcade'),208,h-16,74,33,false);
      const things=[[72,125,108,93],[208,125,120,110],[344,125,108,93],[75,246,110,57],[341,246,110,57]];
      things.forEach(([x,y,w,h],i)=>prop('object'+i,rooms[id][2][i],x,y,w,h));
    }
    const bench=street?[[-63,0],[51,7],[-148,-4],[144,5],[-226,7],[228,4],[1,27],[-87,20],[87,24],[-292,5],[290,7],[-199,33]]:
      [[-46,0],[43,9],[-134,9],[132,0],[-69,46],[75,45],[3,43],[-162,41],[163,40],[1,-6],[-105,35],[107,28]];
    here(id,t).forEach((k,i)=>{
      const [dx,dy]=bench[i],x=w/2+dx,y=(street?197:162)+dy,d=dx<0?1:-1;
      seats.push({x,y,face:d===1?'right':'left',path:[{x,y},{x:x+d*11,y:y+4},{x:x+d*18,y:y-1},{x:x+d*9,y:y-8}]});
    });
    const c=Object.assign(document.createElement('canvas'),{width:w,height:h});
    return {name:label(id),w,h,targets,blocks,spots:{},seats,
      bounds:{x:7,y:street?130:104,w:w-14,h:h-(street?135:109)},spawn:targets[0].arrival,
      paint:FarmNoonArt.map(c,id,t,objects)};
  }
  function section(k){
    return ['hall','press'].includes(k)?FarmNoonClass:
      ['club','roof'].includes(k)?FarmNoonClub:FarmNoonBell;
  }
  function meet(p){
    const k=p.noon,v=book(k),n=v.met||0,id=place(k);
    if(!id)return find(k);
    const [lines,title,question,other,ask,next]=section(base(k)).people[k];
    const following=v.done&&v.day<day()&&v.last!==day();
    keep(k,{met:n+1,last:day()});
    const pair=section(base(k)).pair?.(k,here(id));
    const line=following?next:lines[n%lines.length];
    panel(name(k),[[k,typeof line==='function'?line():line]],[
      [title,question,'talk'],
      group('Stay and talk',[
        [other,ask,'more'],pair&&[pair[0],pair[1],'pair'],
        ['What time are you here?',()=>find(k),'find'],window.FarmWires?.offer?.(k)
      ]),
      group('Make plans',[
        ['The lunch walk',()=>FarmNoonBell.start(),'bell'],
        window.FarmFlats?.offer?.(k),window.FarmAlong?.offer?.(k),
        group('A day out',[window.FarmDayOff?.invite?.(k),window.FarmSkyTown?.offer?.(k)])
      ]),bye
    ]);
  }
  function use(t){
    const id=t.noon;
    if(id==='arcade')return ({roster:directory,bell:FarmNoonBell.start,wheels:FarmNoonClass.seats,tree:FarmNoonClub.tree})[t.id]();
    section(id).object(id,Number(t.id.slice(6)));
  }
  FarmLife.register({'noon-people':directory,'noon-find':find,'noon-walk':()=>FarmNoonBell.start()});
  return {has,make,locals,meet,use,read,change,book,keep,day,rooms,gates,room,label,go,slots,cast,keys,name,base,place,here,shift,
    actor,back,bye,words,panel,finish,find,directory,visit};
})();
