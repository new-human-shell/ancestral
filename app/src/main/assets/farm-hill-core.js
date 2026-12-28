/* The Hill That Calls Back. An invented history of two settlements in
   Writing. Each dated printing is kept even if you later recut the type. */
'use strict';
window.FarmHill=(()=>{
  const title='The Hill That Calls Back';
  const names=['The first bell','The toll house','The name of a stranger','A small knife','The travelling page','Four lamps','The keeper in the glass'];
  const years=[1,24,121,145,323,514,632];
  const months=['Snowmelt','The red leaves','Clear weather','The first frost','The hot road','The storm','The long night'];
  const times=['First light','High sun','The supper bell','Dark'];
  const materials=['Pebble','Picture','Spoken name','Letter','Type','Wire','Program'];
  const order=['west','stone','east','shop','school','lamp'];
  const places={
    west:['The western roofs','WEST','goats','The stock pen','sign','The stone cutter'],
    stone:['The bridge of names','BRIDGE','case','The year’s errand','atlas','A bird’s view'],
    east:['The eastern stairs','EAST','market','The stalls under the willow','letters','A small white envelope'],
    shop:['A borrowed room','LODGE','goods','A bed by the door','cloth','The cloth on the wall'],
    school:['The room with the long table','SCHOOL','words','The eight pictures','lesson','Marks for a stranger'],
    lamp:['The signal house','LAMP','wire','The four lamps','glass','A shopful of moving shadows']
  };
  const roles=['West bank','East bank','Up the hill','Beside the bell'];
  const roots=[
    ['ma','Sheep','Wool','A horn and a short leg','m'],
    ['ri','Grain','Barley','One head and two leaves','r'],
    ['lu','Lamp','Light','Flame and a dish','l'],
    ['no','Spool','Thread','Two caps joined by a twist','n'],
    ['ta','Boat','Passage','The sail of a ferry','t'],
    ['so','Drum','Music','Two sticks and a drumhead','s'],
    ['pe','Roof','Shelter','A door under a pitch','p'],
    ['ki','Reed','Writing','Three sharp tips','k']
  ].map(([sound,name,gift,clue,onset],i)=>({sound,name,gift,clue,onset,i}));
  const vowels='aiuoe',letters=roots.map(r=>r.onset).join('')+vowels;
  const amount=i=>20+i;
  const letter=c=>8+letters.indexOf(c);
  const sounds=ids=>ids.map(i=>roots[i].sound).join('');
  const spelling=ids=>Array.from(sounds(ids),letter);
  const printed=ids=>ids.map(i=>roots[i].sound.toUpperCase()).join(' · ');
  const where=k=>places[k][0];
  const room=k=>'hill-'+k;
  const book=()=>FarmLife.get('books',{});
  const river=()=>FarmLife.get('lowerRiver',null);
  const seed=()=>{
    const file=book().writing||{},water=river();
    return {
      age:0,step:0,coast:[[2,0],[5,1]],marks:{},seen:{},scroll:[],wins:{},notes:{},talk:{},
      sketch:{},chimes:2,money:7,works:{},meters:[0,0],tokens:{},post:{},wires:{},saved:{},letter:{},
      sound:false,known:[],house:{},
      trace:{sheep:file.mark==='sheep',byte:file.bits===66,
        river:water?.final?.title||water?.lastCopy||''}
    };
  };
  const ready=()=>FarmLife.get('signalHill',null);
  const read=()=>ready()||seed();
  const write=s=>FarmLife.set('signalHill',s);
  const award=(k,v)=>FarmLife.event('hill-'+k,v);
  const now=s=>s.view??s.age;
  const past=s=>now(s)!==s.age;
  const slot=s=>s.step%4;
  const day=s=>1+Math.floor(s.step/4);
  const dark=s=>slot(s)===3;
  const stage=s=>now(s);
  const climate=s=>(day(s)*5+2*stage(s)+(s.scroll[4]?.law===1?1:0))%6;
  const forecast=s=>['North wind','Rain','Low cloud','Sun','Snow','Wind from the sea'][climate(s)];
  const bell=s=>times[slot(s)];
  const era=s=>'Year '+years[stage(s)];
  const caption=s=>era(s)+'   ·   '+months[stage(s)]+'   ·   '+bell(s);
  const turnName=s=>names[now(s)];
  const law=(s,n)=>s.scroll[n]?.law;
  const has=(s,n)=>n<=s.age;
  const side=(s,i)=>sounds(s.coast[i]).replace(/^./,c=>c.toUpperCase());
  const sideLabel=(s,i)=>side(s,i)+(i?' · East':' · West');
  const village=(s,k)=>k==='east'?side(s,1):k==='west'?side(s,0):where(k);
  const direction=s=>s.customDir??law(s,3)??0;
  const readAcross=(s,ids)=>direction(s)?ids.slice().reverse():ids.slice();
  const cue=(s,kind)=>['answer','door','last','page','lantern','sheet'].includes(kind)?'signs':'signalhill';
  const max=6;
  const city=()=>FarmHillScript;
  function sync(){
    if(city().has(FarmGame.inspect().area))FarmGame.recast();
  }
  function step(s,n=1){
    s.step+=n;
    write(s);sync();
  }
  function look(s,id){
    const key=stage(s)+'/'+id;
    if(s.seen[key])return;
    s.seen[key]=true;s.trace.firstRoom??=id;write(s);
  }
  function remember(s,text){
    s.known.unshift({age:stage(s),step:s.step,text});
    if(s.known.length>28)s.known.length=28;
  }
  function reward(s,key,amount=2,bank=0){
    if(s.tokens[key])return false;
    s.tokens[key]=1;s.money+=amount;s.meters[bank]+=1;return true;
  }
  function future(s){
    delete s.view;write(s);sync();
  }
  function visitYear(s,j){
    if(j<0||j>s.age)return;
    if(j===s.age)delete s.view;else s.view=j;
    write(s);sync();
  }
  function stakes(s,age){
    return [
      ['Tie the stones to one rope','Raise a new span from the western bank. Every third crossing brings a parcel from the gate.','Keep two strings','Let each village name a guest. Their two tallies appear side by side under the bridge.'],
      ['Issue a common receipt','A crisper shape survives the rain. The western market pays for faster deliveries.','Leave space for a picture','A second hand adds a drawing in the margin. Neighbors will pay extra to collect it.'],
      ['The mouth comes first','Say a name before you count its bags. A mark at the head of the line warns the next reader.','The mouth comes last','Hear everything through to the end. A mark at the tail of the line sends you back to the beginning.'],
      ['Read toward the east','Start every row on the left. The sun moves the other way above the road.','Read toward the west','Start on the right. Every book from this press will open on the other side.'],
      ['Keep the vowels','Spend ink on the softer sounds. The press keeps every letter.','Let the readers supply them','Make twice as many copies. At the wire you may have to ask for a name again.'],
      ['Let one lamp light the others','The high signal house gets a roof made of copper. The westerly road is lit at night.','Teach both houses to answer','Two families exchange watch. Even at night somebody can answer the bell on either bank.'],
      ['Set a place for a reader','Put the first page by the bridge with its letters showing.','Leave the book open at the last line','The keeper will listen for an answer from the road.']
    ][age];
  }
  function summary(){
    const s=ready();
    return {entered:!!s,age:s?.age??0,view:s?now(s):0,finished:!!s?.final?.note,
      names:s?[side(s,0),side(s,1)]:[],marks:Object.keys(s?.marks||{}).length,
      years:s?.scroll?.length||0,memories:Object.keys(s?.notes||{}).length,programs:s?.machine?.solved?.length||0};
  }
  return {title,names,years,months,times,materials,order,places,roles,roots,vowels,letters,amount,letter,sounds,spelling,
    printed,where,room,book,river,ready,read,write,award,now,past,slot,day,dark,stage,climate,forecast,bell,era,caption,
    turnName,law,has,side,sideLabel,village,direction,readAcross,cue,max,city,sync,step,look,remember,reward,future,visitYear,stakes,summary};
})();
