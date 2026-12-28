/* The Upstairs Ocean. The sea has its own time. Opening this book never
   moves the farm clock, edits a person or changes a household's age. */
'use strict';
window.FarmSky=(()=>{
  const H=FarmSkyHands,A=FarmSkyArt,R=FarmSkyRace;
  const {get,show,text,fine,canvas,animate,open,event}=FarmPage;
  const ports=['The Roofs','Bell Buoy','Cinema Reef','The Glasshouse','Treetop School','The Kite Works','The Last Library','The High and Dry'];
  const {keys,name,actor,byPort,trick,at,stories}=H;
  const own=()=>!!FarmLife.profile&&!FarmLife.visiting;
  const state=()=>own()?get('upstairsOcean',{}):{};
  const update=changes=>!!own()&&FarmLife.merge({upstairsOcean:{...state(),...changes}});
  const dock=n=>'sky-dock'+n;
  const port=()=>state().port||0;
  const group=(k,n,v)=>update({[k]:{...state()[k],[n]:v}});
  const found=k=>Object.hasOwn(state().objects||{},k);
  const cleared=n=>!!R.best(n);
  const begun=()=>!!state().started;
  const first=['debbie','breezy','erin'];
  const valid=k=>Object.hasOwn(stories,k);
  const crew=()=>[...new Set([...(state().crew||[]),...first].filter(valid))].slice(0,3);
  const mark=(id,label)=>event('upstairs-'+id,label);
  function furthest(){
    let n=0;while(n<7&&state().ports?.[n])n++;
    return n;
  }
  function reward(n,k){
    const id=n+'-'+k;
    if(!own()||Object.hasOwn(state().rewards||{},id))return false;
    const saved=group('rewards',id,true);
    if(saved&&bounty()===6)mark('finds','The red umbrella has grown a sixth rib.');
    return saved;
  }
  const bounty=()=>Object.keys(state().rewards||{}).length;
  const portraits=new Map();
  function person(a,k,x,y,face='down',step=0,scale=1){
    if(!valid(k))return;
    const key=k+FarmYears.age();
    if(!portraits.has(key)){
      const p=actor(k);
      if(portraits.size>96)portraits.clear();
      portraits.set(key,FarmSprites.create(p.appearance,0,p.age,false));
    }
    const c=portraits.get(key).frame(face,step),w=Math.round(24*scale),h=Math.round(32*scale);
    a.d.drawImage(c,Math.round(x-w/2),Math.round(y-h),w,h);
  }
  const area=()=>FarmGame.inspect().area;
  const has=id=>id==='sky-sea'||/^sky-(dock|upper|deep)[0-7]$/.test(id);
  const travel=id=>{if(own()&&has(id))open(id);};
  function land(n){
    if(!Number.isInteger(n)||n<0||n>furthest()||!own())return log();
    const arrived=!state().visits?.[n];
    update({started:true,port:n,visits:{...state().visits,[n]:true}});
    travel(dock(n));
    if(arrived)FarmSkyTale.arrive(n);
  }
  function sail(){
    if(!own())return;
    if(!begun())return start();
    FarmSkySea.start();
  }
  function battle(n=port()){
    if(own())R.begin(n);
  }
  function after(n,team,first){
    if(!own())return;
    if(n!==8&&n!==port())land(n);
    FarmSkyTale.shore(n,team,first);
  }
  const home=()=>FarmDay.present();
  const pick=callback=>FarmSkyCrew.pick(typeof callback==='function'?callback:log);
  const leave=['Look around',()=>closeModal(),'leave'];
  const now=['Return to the present',home,'present','Today · Home'];
  const book=['The ship’s log',()=>log(),'log'];
  const aboard=()=>has(area());
  // Speaker names and captions are encoded separately from the canvas.
  function quote(k,s){
    const p=actor(k);
    return '<div class="life-speaker">'+avatar(p,'life-portrait')+'<div><b>'+esc(p.name)+'</b>'+
      text('“'+s+'”')+'</div></div>';
  }
  function page(title,body,choices,pic,opts={}){
    const {score='teacup',caption=title,width=210,height=113,rate=135,note=''}=opts;
    const words=(Array.isArray(body)?body:[body]).filter(Boolean).map(x=>typeof x==='string'?text(x):quote(x[0],x[1])).join('');
    const root=show(title,'<span data-score="'+score+'"></span>'+(pic?canvas(width,height,caption):'')+words+(note?fine(note):''),choices,'sky');
    if(pic){
      let kit;animate(root,(_,n,d)=>{kit??=FarmPlacesArt.kit(d.canvas);pic(kit,n);},A.motion()?rate:0);
    }
    return root;
  }
  const film=(id,team=crew(),level=port())=>(a,n)=>FarmSkyFilm.draw(a,n,id,team,level);
  function aboardKey(k){
    return crew().includes(k);
  }
  const amount=()=>Object.keys(state().objects||{}).length;
  const mission=n=>FarmSkyTale.guide(n);
  function log(){
    if(!own())return;
    if(!begun())return start();
    const p=port(),cast=crew(),v=state(),op=aboard();
    const trips=Object.keys(v.crossings||{}).map(Number);
    const title=ports[p];
    page('The Upstairs Ocean',[
      mission(p),
      'Aboard · '+cast.map(name).join(' · '),
      v.ending?'The new tide · '+FarmSkyTale.tides[v.ending-1]:null
    ],[
      ...trips.map(n=>['Keep rowing',()=>battle(n),'resume'+n,FarmSkyWake.maps[n].name]),
      ['What’s happening here?',()=>FarmSkyTale.next(p),'again',title],
      op&&leave,!op&&['Go back aboard',()=>land(p),'board',title],
      ['Take the umbrella',sail,'sail','Sail the Upstairs Ocean'],
      ['Change the crew',()=>pick(),'pick','Forty people · Three places'],
      ['Lost at sea',()=>FarmSkyCrew.lost(p),'lost',amount()+' of 40 back home'],
      ['The midnight shipping forecast',()=>FarmSkyLoft.radio(),'radio',FarmSkyLoft.count()+' of 8 reports · Breezy’s show'],
      ['The landings',itinerary,'ports','Revisit a port or follow the tide'],
      ['The crossing book',regatta,'race','Practice · Best crossings'],
      ['The wash house',()=>FarmSkyTale.first(0),'story','How it started'],
      now,!op&&['Close',()=>closeModal(),'close']
    ],film('ocean'),{score:'updraft',note:bounty()+' discoveries at sea · '+(5+Math.min(3,Math.floor(bounty()/6)))+' ribs in the umbrella'});
  }
  function itinerary(){
    const n=furthest(),visits=state().visits||{};
    page('Over the chimneys',[
      'The tide is carrying the red umbrella up past the last row of roofs.',
      n===7?'You can see the white salt bed at the other end of the sea.':mission(n)
    ],[
      ...ports.slice(0,n+1).map((title,j)=>[title,()=>land(j),'dock'+j,visits[j]?(byPort(j).filter(found).length+' things brought back'):'Catch the next current']),
      ['Steer it yourself',sail,'sail'],book,now
    ],film('ocean'),{score:'updraft'});
  }
  function regatta(){
    page('Crossing book','The water stays still until you move. Bring any three people. Pick up the gold pieces and make for the lamp.',[
      ...FarmSkyWake.maps.map((m,i)=>{
        const record=R.best(i);
        return (i<=furthest()||i===8&&state().ports?.[7])&&[m.name,()=>battle(i),'race'+i,
          record?record.count+' strokes · '+record.crew.map(name).join(', '):m.noun];
      }),
      ['Choose three',()=>pick(regatta),'pick'],book,now
    ],film('lift'),{score:'brasswater'});
  }
  function start(){
    if(!own())return;
    if(begun())return log();
    FarmSkyTale.first(0);
  }
  const entry=()=>own()&&['The Upstairs Ocean',start,'upstairs-ocean',begun()?ports[port()]:'It’s raining up at the wash house.'];
  function use(t){
    if(!own())return;
    if(t.skyPort==='sea')return FarmSkySea.use(t);
    FarmSkyDocks.use(t);
  }
  function phone(){
    if(area()==='sky-sea')return FarmSkySea.phone();
    log();
  }
  const make=id=>id==='sky-sea'?FarmSkySea.make():FarmSkyDocks.make(id);
  const locals=id=>id==='sky-sea'?[]:FarmSkyDocks.locals(id);
  const meet=p=>FarmSkyCrew.speak(p.skyPort);
  FarmLife.register({'upstairs-ocean':start,'ocean-log':log});
  return {state,own,update,group,ports,area,dock,home,land,sail,log,phone,travel,battle,port,crew,aboard,aboardKey,actor,person,
    has,use,locals,make,meet,page,quote,film,name,mark,book,leave,now,mission,after,furthest,pick,entry,found,cleared,amount,
    start,begun,bounty,reward,itinerary,regatta};
})();
