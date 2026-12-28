/* The spare projector. A small game one can make for another reader.
   Stamps describe sets, never executable instructions. Each box has
   fixed limits, its own film and room for two cuts. */
'use strict';
window.FarmPawStudio=(()=>{
  const S=FarmPawState,T=FarmPawStages,M=FarmPawModel;
  const count=10;
  const fields=['c','x','bed','nest'];
  const stamps={
    c:'Doctor',x:'Solomon',bed:'Gold rug',nest:'Blue rug',
    stair:'Ladder',hole:'Gap',put:'Plank'
  };
  const laws=['Opposite sides of a pane','One is on the ceiling','The room turns over'];
  const looks=['Gingerbread','Winter garden','Last train','After the rain'];
  const rules=['Together in both directions','Left and right exchanged','Up and down exchanged','All directions exchanged'];
  const defaultSet={title:'A small house',c:6,x:1,bed:19,nest:15,law:0,look:0,gaps:[10],stairs:[1,2,4,5,7,13]};
  const allowed=k=>Number.isInteger(k)&&k>=0&&k<=20;
  const name=v=>typeof v==='string'?v.trim().slice(0,42):'';
  const valid=s=>s&&fields.every(k=>allowed(s[k]))&&s.c!==s.x&&s.bed!==s.nest;
  function tidy(raw=defaultSet){
    const s=valid(raw)?raw:defaultSet;
    const gaps=T.all.filter(k=>!fields.some(m=>s[m]===k)&&s.gaps?.includes?.(k));
    const stairs=T.all.filter(k=>k<14&&!gaps.includes(k)&&!gaps.includes(k+7)&&s.stairs?.includes?.(k));
    const law=[0,1,2].includes(s.law)?s.law:0,look=[0,1,2,3].includes(s.look)?s.look:0;
    const {c,x,bed,nest}=s;
    return {title:name(s.title)||'A small house',c,x,bed,nest,law,look,gaps,stairs};
  }
  function stamp(old,k,p){
    const s=tidy(old);
    if(!allowed(p)||!Object.hasOwn(stamps,k))return {s,error:'Choose a stamp and a bay.'};
    const reject=error=>({s,error});
    const raise=pos=>{s.gaps=s.gaps.filter(q=>q!==pos);};
    if(k==='hole'){
      if(fields.some(key=>s[key]===p))return reject('Move the cats and rugs off this plank before lifting it.');
      s.gaps.push(p);
    }else if(k==='put')raise(p);
    else if(k==='stair'){
      if(p>=14)return reject('Put the foot of a ladder on one of the lower floors.');
      if(s.stairs.includes(p))s.stairs=s.stairs.filter(q=>q!==p);
      else{raise(p);raise(p+7);s.stairs.push(p);}
    }else{
      const other={c:'x',x:'c',bed:'nest',nest:'bed'}[k];
      if(s[other]===p)s[other]=s[k];
      s[k]=p;raise(p);
    }
    return {s:tidy(s)};
  }
  const mirror=(k,law)=>[
    'lrud','rlud','lrdu','rldu'
  ][law][M.ways.indexOf(k)];
  function spec(source,b){
    const s=tidy(source);
    const law=b?s.law+1:0;
    const floor=T.all.filter(k=>!s.gaps.includes(k)),stairs=s.stairs;
    function move(pos,k){
      const to=pos+M.delta[k];
      if(!floor.includes(to))return pos;
      if(k==='l'||k==='r')return T.level(pos)===T.level(to)?to:pos;
      return stairs.includes(Math.min(pos,to))?to:pos;
    }
    const second=(p,k)=>move(p.x,mirror(k,law));
    const cosy=p=>p.c===s.bed&&p.x===s.nest;
    return {
      i:8,b,studio:s,title:s.title,at:'After tea',floor,stairs,seed:{c:s.c,x:s.x},exit:s.bed,law,second,cosy,
      move(p,k){
        const n=move(p.c,k);
        return n===p.c&&second(p,k)===p.x?-1:n;
      },
      enter(p,from,k){
        p.x=second(p,k);
        if(cosy(p))return 'Two warm rugs. Use Paw to tuck them in.';
        if(p.c===p.x)return 'How many cats have I got? asks Jing.';
        if(p.c===from)return 'Solomon goes on alone.';
      },
      paw:p=>cosy(p)?'Tuck in':'',
      press(p){p.done=1;return 'One cat turns clockwise, the other anticlockwise. Both fit.';},
      call:p=>p.c===p.x?'A noise like a zipper going both ways.':'A reply from the '+M.place(p.x)+'.',
      caption:p=>p.done?'Two cats asleep':cosy(p)?'Paw to tuck them in':rules[law],
      feel:p=>'Doctor at '+M.place(p.c)+'. Solomon at '+M.place(p.x)+'. Gold rug at '+M.place(s.bed)+'. Blue rug at '+M.place(s.nest)+'.',
      points:p=>[p.c!==s.bed&&s.bed,p.x!==s.nest&&s.nest].filter(v=>v!==false),
      help:['Your arrows move both cats. The cat wearing gold is Doctor. The blue neckerchief belongs to Solomon.',
        'Doctor obeys the arrows. Solomon '+['copies him.','swaps left and right.','swaps up and down.','goes the opposite way.'][law]+
        ' If a cat runs into a gap, that cat waits. The other can go on.',
        'Get Doctor to the gold striped rug and Solomon to the blue dotted rug at the same time. Then Paw. They can share any plank along the way.']
    };
  }
  function group(source,m){
    return m===2?[spec(source,0),spec(source,1)]:[spec(source,m)];
  }
  // There are at most 21 × 21 positions per single cut. Test the actual
  // prop layout before saying it works. A short search cannot rule out
  // a longer film in the double projection, so that case stays open.
  function test(source){
    return S.count(2).map(b=>{
      const list=group(source,b);
      return M.steps(list,M.run(list).boards).path;
    });
  }
  const commissions=[
    {title:'Sunday local',c:1,x:3,bed:19,nest:20,law:1,look:2,gaps:[15],stairs:[0,1,2,3,4,9,10,13],person:'Tadeg',question:'I left a rug out on the platform. People stand on it, waiting. I don’t know which train they think they’ll get.',reply:'I took a ride to find out. The end of that line smells of apples.'},
    {title:'Perennials',c:5,x:1,bed:18,nest:11,law:2,look:1,gaps:[4,19],stairs:[0,1,5,6,11,13],person:'Isha',question:'On the way up to my window the ivy has learned where seven people live. I’d like a cutting of the part that knows my address.',reply:'It’s come up in my neighbour’s pot. Well, she feeds it.'},
    {title:'In the puddle',c:2,x:0,bed:19,nest:10,law:0,look:3,gaps:[5,15],stairs:[0,1,2,3,6,10,11],person:'Kira',question:'I’ve been doing the history of this street. Nobody kept any accounts of what was in the puddles.',reply:'The old theatre’s there, if you stand on the brick I marked.'},
    {title:'The inside of the cake',c:2,x:6,bed:15,nest:17,law:1,look:0,gaps:[],stairs:[4,7,8,9,10],person:'Kathy',question:'I had the very best plan for a cake and now everybody thinks it’s a plan for an apartment building.',reply:'We ate the west wing. It’s a courtyard now.'},
    {title:'The first conductor',c:4,x:2,bed:19,nest:17,law:2,look:2,gaps:[0,10,14,16],stairs:[4,8,11,13],person:'Eli',question:'The train I took at six this morning was full of people trying to finish their dreams. Let’s give them a little longer.',reply:'I’m going to find out if those seats lie flat.'},
    {title:'Trees in slippers',c:0,x:5,bed:18,nest:12,law:1,look:1,gaps:[7,19],stairs:[2,3,8],person:'Vanessa',question:'We’re moving the plants indoors. The description I have of that fern does not prepare you for the back of it.',reply:'The chair was for the fern. I’ll sit here with you.'},
    {title:'A wet afternoon',c:5,x:0,bed:18,nest:12,law:0,look:3,gaps:[8,9],stairs:[3,4,6,13],person:'Breezy',question:'I want to be the person who gets home from a walk in the rain and discovers somebody put a towel on the radiator.',reply:'I did it before I left. By the time I got back I’d forgotten. Excellent service.'},
    {title:'Sugar mice',c:0,x:3,bed:16,nest:18,law:1,look:0,gaps:[4,6,8],stairs:[2,3,5,12,13],person:'Tracy',question:'I have read every sentence in this book at least once beginning at the wrong end. I need a friend to tell me what happens.',reply:'Wait. I think I want to know the long way.'},
    {title:'The wheel shop',c:2,x:0,bed:19,nest:16,law:2,look:2,gaps:[7,9,11,20],stairs:[5,12],person:'Jocelyn',question:'Which way does a sleeping cat point on a train that’s backing into a station? I’ve got a sketch.',reply:'Can I borrow the film? My sketch has entirely too many feet.'},
    {title:'The pears upstairs',c:6,x:1,bed:16,nest:13,law:2,look:1,gaps:[4],stairs:[1,2,3,6,10,13],person:'Mira',question:'I have offered to answer every question about fruit in the library. So far I have been asked where to mail a letter.',reply:'There’s a red box under that pear tree. I can count it.'},
    {title:'After the party',c:3,x:1,bed:16,nest:20,law:0,look:0,gaps:[8,10],stairs:[0,5,9,12],person:'Ramya',question:'Both staircases are made of biscuits. I can get someone to do the sound if you can get two cats to come in on cue.',reply:'It’s done. What you hear when they sit down is me closing a big book.'},
    {title:'Double feature',c:3,x:1,bed:17,nest:12,law:2,look:3,gaps:[4,14],stairs:[1,6,10],person:'Jing',question:'When I close my eyes, the room stops. There. A theory that’s worked every single night for me.',reply:'Doctor has a few objections. Before you hear them, can I have another minute?'}
  ];
  const house=(s,n)=>Number.isInteger(n)&&n>=0&&n<count;
  const publicSet=n=>Number.isInteger(n)&&n>=count&&n<count+commissions.length;
  function source(s,n){
    if(house(s,n))return tidy(s.studio[n]?.set);
    if(publicSet(n))return tidy(commissions[n-count]);
    return null;
  }
  const id=(n,m)=>'s'+n+S.cuts[m];
  const film=(s,n,m)=>s.lists[id(n,m)]||{film:''};
  function place(s,n,stage){
    if(!house(s,n))return;
    const old=s.studio[n]?.set,set=tidy(stage);
    const same=old&&[...fields,'law','stairs','gaps'].every(v=>String(old[v])===String(set[v]));
    if(!same)for(let i=0;i<3;i++)delete s.lists[id(n,i)];
    s.studio[n]={set};
    s.slot=n;
    S.write(s);
  }
  function save(s,n,m,strip,boards,future=''){
    const old=film(s,n,m),done=M.all(boards);
    s.lists[id(n,m)]={...old,film:strip,future,...(done?{best:!old.best||old.best.length>strip.length?strip:old.best,print:strip}:{})};
    s.slot=n;s.slotMode=m;
    S.write(s);
    if(done&&house(s,n))S.event('theatre','I made a little room for Doctor and Solomon. They tried it out and stayed.');
  }
  const complete=(s,n)=>!!film(s,n,0).best&&!!film(s,n,1).best;
  const dual=s=>S.count(commissions.length).filter(i=>complete(s,count+i));
  return {count,fields,stamps,laws,looks,rules,defaultSet,tidy,stamp,spec,group,test,commissions,house,publicSet,source,film,place,save,complete,dual};
})();
