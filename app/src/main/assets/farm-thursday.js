/* See you Thursday. The same table at five different suppers.
   Every supper can be a first visit. */
'use strict';
window.FarmThursday=(()=>{
  const {get,set,open,show,event,text,fine,canvas,animate}=FarmPage;
  const R=FarmRow,A=FarmThursdayArt;
  const {name,keys,done}=R;
  const state=()=>get('everyThursday',{});
  const update=bits=>set('everyThursday',{...state(),...bits});
  const marks=()=>state().marks||{};
  function mark(k,n){
    const m=marks();
    update({marks:{...m,[k]:n}});
    if(!Object.hasOwn(m,k))event('supper-'+k,name(k)+' · '+story[k][1]);
  }
  const age=()=>FarmYears.age();
  const served=()=>!!state().meal;
  const allowed=()=>FarmLife.household&&!FarmLife.visiting;
  const era=[3,5,8,15,28];
  const title=['The things in the icebox','The halfway mark','Somebody move','One last Thursday','Whose turn is it?'];
  const story={
    debbie:[3,'The book in the fridge','car'],breezy:[3,'The thing with the legs','car'],
    sakura:[5,'Meet me halfway','pier'],erin:[5,'The rounds','pier'],
    leda:[8,'The subject of the experiment','car'],isha:[8,'Running into a photograph','pier'],
    avery:[15,'The last table out','car']
  };
  const roster={
    3:[['debbie','breezy','avery','leda'],['sakura','isha','erin']],
    5:[['debbie','breezy','isha'],['sakura','avery','erin']],
    8:[['leda','erin','debbie','breezy'],['sakura','isha','avery']],
    15:[['breezy','avery','debbie'],['isha','sakura','erin']]
  };
  const has=id=>['thursday-pier','thursday-car','thursday-river'].includes(id);
  const map=()=>FarmGame.inspect().area;
  const at=k=>story[k][0]===age();
  const board=()=>open('thursday-car');
  const land=()=>open('thursday-pier');
  const exit=['Leave it there',()=>closeModal(),'leave'];
  const now=()=>FarmDay.present();
  const home=['Return to the present',now,'present','Today · Home'];
  const distant=()=>FarmDay.away(map(),FarmDay.time());
  const others=['The other Thursdays',album,'album'];
  function travel(n,place='car',person=''){
    if(n!==3&&!allowed())return;
    if(n!==age())return FarmVoid.ticket(n,()=>travel(n,place,person));
    open('thursday-'+place);
    if(person&&cast(place).includes(person))FarmGame.walkTo({kind:'person',id:'thursday:'+person});
  }
  function cast(place){
    const index=place==='pier'?1:0;
    if(age()===28)return index?[]:served()?keys.slice():(state().aboard||[]).slice();
    return roster[age()][index];
  }
  function locals(id){
    if(id==='thursday-river')return [];
    return cast(id.slice(9)).map(k=>{
      const p=R.person(k);delete p.stationRow;
      return {...p,id:'thursday:'+k,thursday:k};
    });
  }
  const features={
    car:[['debbie','The icebox',72,133,50,73],['breezy','One red bench',212,134,69,37],
      ['table','Supper',385,142,108,47],['leda','Three cups',546,133,62,51],
      ['avery','A missing reel',688,132,58,63],['phone','Ring somebody',789,130,50,68],
      ['clock','Other Thursdays',385,109,65,88]],
    pier:[['erin','A little red case',96,155,61,52],['seat','Sit here',257,155,65,50],
      ['sakura','Halfway',550,153,67,61],['isha','A camera on a timer',750,154,70,66],
      ['chart','Other Thursdays',309,234,54,48],['today','A supper outside',591,240,112,51]]
  };
  const seats={car:{debbie:[116,151],breezy:[253,164],sakura:[492,154],avery:[663,152],
    erin:[319,168],leda:[577,157],isha:[756,169]},pier:{erin:[138,164],isha:[697,168],sakura:[496,164],avery:[288,165]}};
  function make(id,t){
    if(id==='thursday-river')return FarmThursdayRiver.make();
    const place=id.slice(9),out=place==='pier',w=840,h=266;
    const targets=[],blocks=[];
    const gate=(id,label,to,x,y,next)=>targets.push({kind:'portal',id,label,to,x,y,dir:id==='exit'?'down':'up',
      arrival:{x,y:next},hitbox:{x:x-31,y:y-9,w:62,h:34}});
    if(out){
      gate('exit','Station Row','row-square',420,246,217);
      gate('car','The dining car','thursday-car',420,144,164);
    }else gate('exit','The pier','thursday-pier',385,235,210);
    const props=features[place];
    for(const [key,label,x,y,width,height] of props){
      const low=y>188,left=x-width/2;
      if(key!=='clock')blocks.push({key,x:left,y:y-19,w:width,h:19});
      targets.push({kind:'look',id:key,label,x,y:low?y-29:y+9,thursday:key,hitbox:{x:left,y:y-height,w:width,h:height}});
    }
    if(!out)Object.assign(targets.at(-1),{x:449,y:141,hitbox:{x:355,y:19,w:62,h:66}});
    const spots=cast(place).map(k=>{
      const [x,y]=seats[place][k];
      return {x,y,face:'down',path:[{x,y},{x:x+11,y:y+2},{x:x+13,y:y+12},{x,y:y+8}]};
    });
    const c=Object.assign(document.createElement('canvas'),{width:w,height:h});
    return {name:out?'The landing · Thursday':'Riverside · Thursday',w,h,targets,blocks,seats:spots,spots:{},
      bounds:{x:9,y:out?139:121,w:w-18,h:out?114:123},spawn:targets[0].arrival,paint:A.paint(c,out,age(),props)};
  }
  function page(title,lines,opts,draw,label,score,rate=135){
    const song=score||(age()===28?'supperbell':'thursdays');
    const words=(Array.isArray(lines)?lines:[lines]).filter(Boolean).map(text).join('');
    const root=show(title,'<span data-score="'+song+'"></span>'+(draw?canvas(202,106,label):'')+words,opts,'thursday');
    if(draw)animate(root,(_,n,d)=>draw(FarmPlacesArt.kit(d.canvas),n),
      matchMedia('(prefers-reduced-motion: reduce)').matches?0:rate);
    return root;
  }
  const caption=n=>n===3?'Luna at 3':'Luna at '+n+' · Imagined';
  function cover(a,n){
    const {r,w}=a,v=age();A.hills(a,v,72);r(0,72,w,34,'#427680');
    for(let i=0;i<30;i++)r((n+FarmArt.noise(i,87))%w,74+FarmArt.noise(7,i)%32,5,1,'#5c95a1');
    A.diner(a,101,87,v);r(0,87,202,6,'#24263b');
    for(let x of [12,44,143,191])r(x,92,5,15,'#442e3c');
    r(86,86,29,20,'#875046');
    for(let y=87;y<=105;y+=5)r(86,y,29,1,'#ffcc80');
    if(n%14<11)r(101,41,4,9,'#fff2cd');
  }
  function album(){
    page('See you Thursday',[
      'The clock over the table has said 6:18 for as long as anyone can remember.',
      'On the back of a menu Breezy has written “Bring whatever’s in your fridge.” Underneath in Debbie’s writing, “You are going to be sorry.”',
      allowed()?'Tonight’s supper is on the table. The other menus have tickets for the Void Diner.':'The car is on the siding past the river.'
    ],[
      [title[era.indexOf(age())],()=>travel(age(),age()===5?'pier':'car'),'supper'+age(),caption(age())+' · This year'],
      allowed()&&['The other menus',()=>FarmVoid.choose('Which Thursday shall I stamp?',era.filter(n=>n!==age()),n=>travel(n,n===5?'pier':'car')),'tickets','A ticket to the White Spot'],
      ['Walk down to the pier',land,'pier'],['Station Row',R.directory,'row'],distant()&&home,exit
    ],cover,'A blue railway car looking out over the river.');
  }
  function option(k){
    if(!Object.hasOwn(story,k))return;
    const [n,line,place]=story[k];
    return (n===3||allowed())&&[line,()=>travel(n,place,k),'thursday','Thursday at 6:18 · '+caption(n)];
  }
  const faces=(k,lines,choices,subtitle)=>R.panel(k,lines,choices,subtitle||'Thursday · '+caption(age()));
  function talk(k){
    const D=FarmThursdayTalk;
    const friend=D.pair(k);
    faces(k,D.greeting(k),[
      at(k)&&[story[k][1],()=>work(k),'work',marks()[k]===undefined?'':D.echo(k)],
      friend&&['Listen to the two of them',()=>D.overhear(k,friend),'both',name(friend)],
      age()===28&&!served()&&['About next Thursday…',()=>FarmThursdayEnd.phone(k),'call'],
      !at(k)&&option(k),['How about here?',supper,'eat'],others,done
    ]);
  }
  function work(k){
    if(!at(k))return page(story[k][1],[
      FarmThursdayTalk.object(k),age()<story[k][0]?'Come back another Thursday.':'You can see the ring left by the glass that was sitting on it.'
    ],[option(k),age()===28&&['Lift the receiver',()=>FarmThursdayEnd.phone(k),'call'],others,exit]);
    if(k==='debbie'||k==='breezy')return FarmThursdayKitchen.play(k);
    if(k==='erin'||k==='sakura')return FarmThursdayWalk.play(k);
    if(k==='leda'||k==='isha')return FarmThursdayPhoto.play(k);
    return FarmThursdayEnd.movie();
  }
  function use(t){
    const k=t.thursday;
    if(k==='route'||k==='passenger')return FarmThursdayRiver.use(k==='route'?k:t.id);
    if(story[k])return work(k);
    if(k==='clock'||k==='chart')return album();
    if(k==='phone')return age()===28?FarmThursdayEnd.phone():FarmThursdayTalk.message();
    if(k==='seat')return FarmThursdayWalk.seat();
    supper();
  }
  function supper(){
    if(age()===28)return FarmThursdayEnd.table();
    FarmThursdayTalk.supper(age());
  }
  function nextYear(){
    const i=era.indexOf(age())+1,n=era[i];
    return n&&allowed()&&[title[i],()=>travel(n,n===5?'pier':'car'),'next',caption(n)];
  }
  const button=()=>['See you Thursday',album,'thursday','Riverside · The old dining car'];
  FarmLife.register({'see-you-thursday':album});
  return {has,make,locals,meet:p=>talk(p.thursday),use,travel,board,land,age,state,update,marks,mark,served,allowed,story,album,option,button,
    page,faces,talk,work,supper,nextYear,cover,home,others,exit,now,cast,caption};
})();
