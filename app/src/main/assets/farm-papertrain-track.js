/* A paper railway runs on a square grid. The same edges determine what
   gets drawn, how the points direct a train, and what counts as arrival. */
'use strict';
window.FarmPaperTrack=(()=>{
  const cols=8,rows=6,inside=n=>Number.isInteger(n)&&n>=0&&n<cols*rows;
  const square=s=>(s.charCodeAt(0)-65)+cols*(Number(s[1])-1);
  const name=n=>String.fromCharCode(65+n%cols)+(1+Math.floor(n/cols));
  const list=sequence=>sequence?sequence.split(' ').map(square):[];
  const dist=(a,b)=>Math.abs((a%cols)-(b%cols))+Math.abs(Math.floor(a/cols)-Math.floor(b/cols));
  const near=a=>[a+1,a-cols,a+cols,a-1].filter(n=>inside(n)&&dist(a,n)===1);
  function chain(path){
    const pts=list(path),out=[pts.shift()];
    for(const n of pts){
      const v=out.at(-1),across=v%cols!==n%cols;
      const step=Math.sign(n-v)*(across?1:cols);
      if(!step||across&&Math.floor(v/cols)!==Math.floor(n/cols))throw Error('Invalid paper rail');
      for(let i=v+step;i!==n+step;i+=step)out.push(i);
    }
    return out;
  }
  const sheets=[
    {id:'yard',name:'Across the hall',color:0,theme:'hall',
      from:'B4',to:'G3',via:'E3',blocks:'D4 G5 B2',
      message:'Pip has made a platform. Pick up the red block at E3 and take it to the cubbies at G3.',
      short:'The first little train · Pip',
      arrival:'Pip and Luna have pushed a red block all the way to the coat hooks without getting up.'},
    {id:'long',name:'One finger taller',color:1,theme:'sea',from:'A5',to:'H5',via:'C3',
      water:'E2 E3 E4 E6',blocks:'B2 D4 G1 G4',tunnel:'E5',animal:true,
      message:'Daisy has promised the giraffe a window. Pick her up at C3. The tunnel at E5 is low. Where else can you cross?',
      short:'A special passenger · Daisy',arrival:'The giraffe did not have to put her head down once. Daisy has drawn the view on both sides of the ticket.'},
    {id:'drums',name:'Feet on the roof',color:2,theme:'rain',from:'B5',to:'H4',via:'B2 D3 F1',
      blocks:'B3 C3 F4 G3 H1 D5 A6',water:'E1 E4 E6',
      message:'Miko has left three lids out in the rain. Play them from left to right. Start at B2.',
      short:'Three stops in the rain · Miko',arrival:'All three lids have played. Miko has left a little room at the end for thunder.'},
    {id:'bridge',name:'The thread bridge',color:3,theme:'sea',from:'A2',to:'H3',via:'C4 D4 F2',
      water:'D1 D2 D3 D5 D6',blocks:'B3 C5 G2 H5',bridge:'D4',ramp:'C4',
      message:'Nell and Sal are making a bridge out of thread. Pick up the roll at C4, cross at D4 and collect the flags at F2.',
      short:'Across the water · Nell and Sal',
      arrival:'Sal has folded the platform into a bird. Nell is holding one wing, trying not to laugh.'},
    {id:'points',name:'The short way home',color:1,theme:'hall',mode:'switch',
      trains:[['A4','H2',0]],rails:['A4 D4 H4','D4 D2 F2 H2','F2 F1'],
      switches:[['D4','point','E4 D3'],['F2','point','F1 G2']],
      stops:'F1 H4',blocks:'C2 B5 E6 H5 G3',
      message:'The red train wants H2. Turn the two points. The light rails show where the front wheels will go.',
      short:'Two sets of points · Pip and Daisy',arrival:'At the end of the line Daisy and Pip get off together, still arguing about whether the stairs belong on the map.'},
    {id:'wheel',name:'A lid that turns',color:2,theme:'rain',mode:'switch',
      trains:[['B6','A1',2]],rails:['B6 B4 E4 H4','E4 E1','E3 C3 A3','C3 C1 A1','E4 E6'],
      switches:[['E4','wheel','F4 E5 E3'],['E3','point','E2 D3'],['C3','point','B3 C2']],
      stops:'H4 E6 E1 A3',blocks:'B2 D6 F2 G5 H1',
      message:'Turn the tin lid at E4 to face the next track. Two points will take you the rest of the way to A1.',
      short:'Ivo and a drummer with a better idea',arrival:'Ivo slips a little leather washer under the lid. Every time it turns, there’s the softest possible drumroll.'},
    {id:'cross',name:'Both ways at once',color:0,theme:'sea',mode:'switch',
      trains:[['A4','H4',0],['D1','D6',1]],rails:['A4 H4','D1 D6'],delay:4,
      water:'A3 B3 C3 E3 F3 G3 H3',blocks:'C5 F2',cross:'D4',
      message:'The blue train must let the red train and its last car go by. Give blue a few beats at the station. Nothing will crash.',
      short:'One crossing · Miko and Nell',arrival:'Two trains, one bridge and the space of a single breath between them. Nell keeps the little paper timetable.'},
    {id:'lantern',name:'The cubby express',color:3,theme:'dusk',mode:'switch',
      trains:[['A5','H3',0],['E1','H6',1]],rails:['A5 C5 G5','C5 C3 H3','E1 E6 H6','E5 B5','E5 E6'],
      cross:'E3',delay:5,boarding:4,
      switches:[['C5','point','D5 C4'],['E5','wheel','F5 D5 E6']],
      stops:'G5',blocks:'B2 D4 F1 B6 D2',animal:true,
      message:'Red goes to H3 with the giraffe. Blue boards for four beats, then goes to H6. Turn the lid, set the point and give the last car room to clear E3.',
      short:'The evening train · everyone',arrival:'The train has made it all the way around the table. The grown-ups pull in their chairs. Somebody puts a ticket under the door.'},
    {id:'blank',name:'A fresh roll of paper',color:3,theme:'garden',
      from:'A6',to:'H1',via:'',blocks:'',free:true,
      message:'It’s your railway now. Draw from A6 to any square you like. Run it and give the line a name.',
      short:'Make your own railway',arrival:'The rails are still warm. There’s room for another drawing on the back.'}
  ];
  function prepare(src){
    const m={...src};
    m.trains=(m.trains||[[m.from,m.to,m.color]]).map(([a,b,c])=>({from:square(a),to:square(b),color:c}));
    const main=m.trains[0];m.from=main.from;m.to=main.to;
    m.water=list(m.water);m.blocks=list(m.blocks);m.via=list(m.via);
    m.stops=list(m.stops);m.cross=m.cross?square(m.cross):null;
    m.tunnel=m.tunnel?square(m.tunnel):null;
    m.switches=(m.switches||[]).map(([place,type,options])=>({at:square(place),type,options:list(options)}));
    m.lines=(m.rails||[]).map(chain);
    const table={};
    for(const line of m.lines)for(let i=0;i<line.length-1;i++){
      const a=line[i],b=line[i+1];
      (table[a]??=new Set()).add(b);(table[b]??=new Set()).add(a);
    }
    m.table=table;
    return m;
  }
  const plans=sheets.map(prepare),byId=Object.fromEntries(plans.map(m=>[m.id,m]));
  const blocked=(m,at)=>m.blocks.includes(at)||m.water.includes(at)||m.tunnel===at;
  const outstanding=(m,path)=>m.via.filter(n=>!path.includes(n));
  const wanted=(m,path)=>outstanding(m,path)[0]??m.to;
  const arrived=(m,path)=>m.free?path.length>=2:path.at(-1)===m.to&&!outstanding(m,path).length;
  function lay(m,path,n){
    const here=path.at(-1);
    if(!inside(n))return 'That’s the edge of the paper.';
    if(here===n)return '';
    if(n===path.at(-2)){path.pop();return '';}
    if(!m.free&&here===m.to)return 'We’ve reached the platform. Time for the train.';
    if(dist(here,n)!==1)return 'Add track one square at a time, starting at '+name(here)+'.';
    if(path.includes(n))return 'There’s track here. Go back one square to lift the last piece.';
    if(m.blocks.includes(n))return 'There’s a chair leg here. We’ll have to go round it.';
    if(m.water.includes(n))return 'Blue crayon. The paper would get wet. Look for a crossing.';
    if(m.tunnel===n)return 'Her neck comes up through the roof. Try the bridge on the top edge.';
    if(!m.free&&(n===m.to||m.via.includes(n))&&n!==wanted(m,path))return 'The next stop is '+name(wanted(m,path))+'.';
    path.push(n);return '';
  }
  // Search simple paths through the next stations. A short first segment
  // can cut off the last stop, so keep alternatives in play.
  function hint(m,path){
    if(!m.free&&arrived(m,path))return null;
    if(m.free)return near(path.at(-1)).find(n=>!path.includes(n));
    let left=18000;
    const q=[...path],seen=new Set(path);
    function find(){
      if(arrived(m,q))return true;
      if(left--<=0)return false;
      const n=q.at(-1),to=wanted(m,q);
      const choices=near(n).filter(k=>!seen.has(k)&&!blocked(m,k)&&(k===to||k!==m.to&&!m.via.includes(k)));
      choices.sort((a,b)=>dist(a,to)-dist(b,to));
      for(const i of choices){
        q.push(i);seen.add(i);
        if(find())return true;
        q.pop();seen.delete(i);
      }
      return false;
    }
    return find()?q[path.length]:undefined;
  }
  function empty(m,rec={}){
    const path=[m.from];
    if(Array.isArray(rec.path))for(const n of rec.path.slice(1,48))if(lay(m,path,n))break;
    return {path,turns:m.switches.map(({options},i)=>Number.isInteger(rec.turns?.[i])?Math.abs(rec.turns[i])%options.length:0),
      wait:Number.isInteger(rec.wait)?Math.max(0,Math.min(m.delay||0,rec.wait)):0,
      color:rec.color>=0&&rec.color<4?rec.color:m.color};
  }
  const active=(m,q,i)=>m.switches[i].options[q.turns[i]];
  function route(m,q,train){
    if(!m.mode)return q.path.slice();
    const path=[train.from];
    for(let step=0;step<48;step++){
      const n=path.at(-1),last=path.at(-2),switchId=m.switches.findIndex(s=>s.at===n);
      if(n===train.to||m.stops.includes(n))break;
      const openings=[...(m.table[n]||[])].filter(k=>k!==last);
      const b=switchId>=0?active(m,q,switchId):openings.length===1?openings[0]:2*n-last;
      if(!openings.includes(b)||path.includes(b))break;
      path.push(b);
    }
    return path;
  }
  function test(m,q){
    const tracks=m.trains.map((train,i)=>({path:route(m,q,train),delay:i?q.wait+(m.boarding||0):0,color:m.free?q.color:train.color}));
    const duration=Math.max(...tracks.map(t=>t.path.length-1+t.delay));
    let stop=duration,reason='',at=null;
    if(tracks.length===2){
      const [one,two]=tracks;
      for(let j=0;j<one.path.length;j++){
        const cell=one.path[j],i=two.path.indexOf(cell);
        if(i===-1)continue;
        if(Math.abs(j-(i+two.delay))<2){
          stop=Math.min(stop,Math.max(j,i+two.delay)-1);
          at=cell;reason='The two trains need '+name(cell)+' at nearly the same time. Leave room for the last car. Change the blue train’s wait.';break;
        }
      }
    }
    if(!reason){
      for(const [i,t] of tracks.entries()){
        if(!m.mode&&!arrived(m,t.path)){
          at=t.path.at(-1);reason=m.free?'Lay another length of track.':'The rails run out at '+name(at)+'. The next stop is '+name(wanted(m,t.path))+'.';break;
        }
        if(!m.free&&t.path.at(-1)!==m.trains[i].to){
          at=t.path.at(-1);
          reason=(t.color===0?'Red':t.color===1?'Blue':'The train')+' stopped at '+name(at)+'. It wants '+name(m.trains[i].to)+'. Try another setting.';break;
        }
      }
    }
    return {tracks,stop,reason,at,good:!reason};
  }
  return {plans,byId,empty,name,square,near,inside,dist,wanted,outstanding,arrived,lay,hint,active,test};
})();
