/* All six trades can be put down mid-lesson. Hints solve from the
   player's position. No trial loses goods, time or silver. */
'use strict';
window.FarmRiverTrades=(()=>{
  const S=FarmRiver,C=()=>FarmRiverCity,H=()=>FarmRiverHouse;
  const {homes,read,save}=S;
  const dirs=['up','right','down','left'],vector=[[0,-1],[1,0],[0,1],[-1,0]],arrows=['↑','→','↓','←'];
  const courses=[
    ['..#....','..#..*.','@.v.#.F','....#..','...>...'],
    ['...#.*.','.#v#.#.','@#...#F','..>#.^.','.*.#...'],
    ['...#.*.','.#v#.##','@#...>F','.*##.#.','...>.*.']
  ];
  const stones=[
    ['######','#..+.#','#..O.#','#.@..#','######'],
    ['#######','#....+#','#..O..#','#.@#..#','#.....#','#######'],
    ['#######','#..+..#','#..O..#','#..O@.#','#..+..#','#######']
  ];
  function board(rows){
    const w=rows[0].length,h=rows.length,tiles=rows.join('');
    const match=c=>Array.from(tiles,(s,i)=>c===s?i:-1).filter(i=>i>=0);
    return {w,h,tiles,start:tiles.indexOf('@'),end:tiles.indexOf('F'),gems:match('*'),stones:match('O'),goals:match('+')};
  }
  const rivers=courses.map(board),yards=stones.map(board);
  function neighbor(b,idx,dir){
    const [dx,dy]=vector[dir],x=idx%b.w+dx,y=Math.floor(idx/b.w)+dy,j=y*b.w+x;
    if(x<0||x>=b.w||y<0||y>=b.h||b.tiles[j]==='#')return -1;
    return j;
  }
  function sail(j,v,dir){
    const b=rivers[j],code=dirs.indexOf(dir);
    let at=neighbor(b,v.at,code);
    if(at<0)return;
    const current='^>v<'.indexOf(b.tiles[at]);
    if(current>=0){
      const drift=neighbor(b,at,current);
      if(drift>=0)at=drift;
    }
    if(at===v.at)return;
    const grain=b.gems.indexOf(at);
    return {at,load:grain<0?v.load:v.load|(1<<grain)};
  }
  function push(j,v,dir){
    const b=yards[j],code=dirs.indexOf(dir);
    const at=neighbor(b,v.at,code);
    if(at<0)return;
    const blocks=v.blocks.slice(),k=blocks.indexOf(at);
    if(k>=0){
      const end=neighbor(b,at,code);
      if(end<0||blocks.includes(end))return;
      blocks[k]=end;blocks.sort((a,b)=>a-b);
    }
    return {at,blocks};
  }
  const jars=[[8,5,3],[10,7,3],[12,7,5]];
  const pourKeys=['01','02','10','12','20','21'];
  function pour(j,v,id){
    const from=+id[0],to=+id[1],n=Math.min(v[from],jars[j][to]-v[to]);
    if(n<=0)return;
    const result=v.slice();result[from]-=n;result[to]+=n;
    return result;
  }
  const grades=[[2,2,2],[4,5,3],[7,5,6]];
  const controls=['fire','flue','shut','wheel'];
  function heat(j,v,id){
    const [a,b,c]=v;
    const w=id==='fire'?[a+2,b+1,c]:
      id==='shut'?v.map(x=>Math.max(0,x-1)):
      id==='wheel'?[c,a,b]:
      [Math.max(0,a-1),Math.max(0,b-1)+Number(a>0),c+Number(b>0)];
    if(w.some(x=>x>8)||w.every((x,i)=>v[i]===x))return;
    return w;
  }
  const patterns=[
    ['0110','1001','1001','0110'],
    ['00100','01110','11111','00100','00100'],
    ['110011','011110','001100','001100','011110','110011']
  ].map(rows=>({w:rows.length,bits:rows.join('').split('').map(Number)}));
  function threadKeys(j){
    return Array.from({length:patterns[j].w*2},(_,i)=>String(i));
  }
  function invert(j,v,key){
    const n=patterns[j].w,k=+key;
    return v.map((b,i)=>b^Number(k<n?(i/n|0)===k:i%n===k-n));
  }
  function threadHint(j,v){
    const {w,bits}=patterns[j],toggle=v.map((x,i)=>x^bits[i]);
    let doNext;
    for(const a of [0,1]){
      const seq=[];
      for(let i=0;i<w;i++){
        if(toggle[i*w]^a)seq.push(String(i));
        if(toggle[i]^toggle[0]^a)seq.push(String(w+i));
      }
      if(!doNext||seq.length<doNext.length)doNext=seq;
    }
    return doNext;
  }
  // Directions up right down left. / swaps up with right and down
  // with left. A backslash swaps up with left and down with right.
  const optics=[
    [7,5,14,6,[17,3],[0,0],[15,10,5]],
    [7,5,21,27,[23,9,12,26],[0,0,1,1],[22,16,10,11,19]],
    [7,5,14,20,[16,2,5,33,31,17],[0,0,1,0,1,0],[15,9,3,4,12,26,32,24,18,19]]
  ].map(([w,h,start,end,mirrors,solution,trays])=>({w,h,start,end,mirrors,solution,trays}));
  function ray(j,v){
    const b=optics[j],path=[b.start],seen=new Set();
    let at=b.start,dir=1;
    while(at!==b.end){
      if(seen.has(at*4+dir))break;
      seen.add(at*4+dir);
      const x=at%b.w+vector[dir][0],y=Math.floor(at/b.w)+vector[dir][1];
      if(x<0||y<0||x>=b.w||y>=b.h)break;
      at=x+y*b.w;path.push(at);
      const i=b.mirrors.indexOf(at);
      if(i>=0)dir=v[i]?[3,2,1,0][dir]:[1,0,3,2][dir];
    }
    return {path,full:b.trays.every(k=>path.includes(k))&&path.at(-1)===b.end};
  }
  function mirror(j,v,key){
    return v.map((x,i)=>i===+key?1-x:x);
  }
  const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
  const jobs=[
    {begin:j=>({at:rivers[j].start,load:0}),keys:()=>dirs,next:sail,
      win:(j,q)=>q.at===rivers[j].end&&q.load===(1<<rivers[j].gems.length)-1,
      title:'A boatload of reeds',
      lead:'A boy sits on the last bundle. His legs go through the bottom of the boat and come out paddling.',
      task:'Collect each gold bundle and reach the red flag. A white arrow carries you one extra space. Tap a neighbor or an arrow.',
      titles:['The fish gate','Two crossings','The third mouth'],
      wins:['You pull half a bank of reeds into the yard. The boy asks whether you can keep the boat moving. He likes the breeze.',
        'Both loads make it ashore. The crew spreads out the wet reeds to dry. The lower layer has a little fish in it.',
        'Somebody asks if you could come back along the dry channel and show them where the water used to run.']},
    {begin:j=>[jars[j][0],0,0],keys:()=>pourKeys,next:pour,
      win:(j,v)=>v[0]===v[1]&&!v[2],
      title:'The unequal baskets',
      lead:'The white and the black hens have laid their eggs under the same millstone. Each family wants half the grain.',
      task:'Leave half in A and half in B. A pour stops only when the first basket empties or the other fills. Nothing gets thrown away.',
      titles:['Four for each','Five for each','Six for each'],
      wins:['Both bakers start counting at once. One goes up. The other counts down.',
        'On the left, five loaves come out thin and broad. On the right a girl makes one enormous round bread and fits the smaller children underneath it.',
        'The two households have knocked a door through the wall. Behind it is an oven just wide enough for twelve.']},
    {begin:()=>[0,0,0],keys:()=>controls,next:heat,
      win:(j,v)=>same(grades[j],v),
      title:'A different fire',
      lead:'One jar has a bird scratched in the wet clay. Below it, a nest. Below that, the hand of a potter.',
      task:'Bring all three shelves to the marked heat. Stoke adds 2 below and 1 in the middle. Draft lifts 1 from each warm lower shelf. Cool loses 1 each. Turn sends the top shelf to the bottom. No shelf goes over 8.',
      titles:['Three cups','Two shades of red','A roof of glazed tile'],
      wins:['Turn one of the cups over. A wet thumb left the shape of a little river on the bottom.',
        'One jar is a deep rust color. The other looks as if the sun just came out in the middle of the night.',
        'Three new roofs. One can be seen from the far end of the valley. Even the rain on it sounds expensive.']},
    {begin:j=>[[0,2,5],[1,3,4,6,9],[1,2,4,6,9,10]][j].reduce((a,k)=>invert(j,a,k),patterns[j].bits),
      keys:threadKeys,next:invert,win:(j,v)=>same(patterns[j].bits,v),solve:threadHint,
      title:'Two faces of the cloth',
      lead:'The dyed side is blue and the undyed side shows the color of the seed. Turn a thread and the other face comes through.',
      task:'Make the big loom look like the little one. Reverse a whole line by tapping a row number or a column letter.',
      titles:['The eye of a fish','A tree on the rise','The double stair'],
      wins:['Someone ties the cloth around the basket and says the eye can look after it now.',
        'Blue leaves on one side. On the right, the bright shape of the air they cut out.',
        'The stair rises on both sides. A child puts it on the floor to see if it will hold weight.']},
    {begin:j=>({at:yards[j].start,blocks:yards[j].stones}),keys:()=>dirs,next:push,
      win:(j,v)=>yards[j].goals.every(k=>v.blocks.includes(k)),
      title:'The oil underfoot',
      lead:'The millstone has been rolling ever so slowly downhill for years. Last night it turned into the courtyard.',
      task:'Push a stone onto each green mat of olives. You can push one at a time. You cannot pull. Undo a turn if it gets stuck.',
      titles:['At the foot of the hill','Behind the shed','Two stones in a row'],
      wins:['The first oil runs out the color of the leaves. Everyone dips something in it, even the dog.',
        'A lamp burns half the night in the courtyard. In its circle a child is tracing numbers.',
        'Two clear streams meet in the bowl. By morning you can see all the way to the bottom.']},
    {begin:j=>optics[j].solution.map((x,k)=>k%4===j?x:1-x),keys:j=>optics[j].mirrors.map((_,i)=>String(i)),next:mirror,
      win:(j,v)=>ray(j,v).full,solve:(j,v)=>optics[j].solution.flatMap((x,i)=>x===v[i]?[]:[String(i)]),
      title:'Salt and sunlight',
      lead:'The salt workers have set out the bronze mirrors. They’ll lend you one last hour of sun if you can get it around the hill.',
      task:'Tap a mirror to turn it. Run the beam through every blue brine cup and out to the red flag.',
      titles:['The near pans','Late sun','Half a hill'],
      wins:['The sun has left a white crust in each cup. Tap the bottom with your fingernail to get it loose.',
        'Someone has drawn your row of mirrors on the ground for the next person to follow.',
        'The ridge has gone black, but the workers on the other side of it are still walking in afternoon light.']}
  ];
  function solve(i,j,start){
    const job=jobs[i];
    if(job.solve)return job.solve(j,start);
    const seq=[{v:start,path:[]}],seen=new Set([JSON.stringify(start)]);
    for(let n=0;n<seq.length;n++){
      const {v,path}=seq[n];
      if(job.win(j,v))return path;
      for(const key of job.keys(j)){
        const next=job.next(j,v,key);
        if(!next)continue;
        const hash=JSON.stringify(next);
        if(seen.has(hash))continue;
        seen.add(hash);seq.push({v:next,path:[...path,key]});
      }
    }
    return null;
  }
  function description(i,j,key){
    if(i===1)return 'ABC'[+key[0]]+' → '+'ABC'[+key[1]];
    if(i===2)return ['Stoke','Draft','Cool','Turn'][controls.indexOf(key)];
    if(i===3)return +key<patterns[j].w?'Row '+(+key+1):'Column '+'ABCDEF'[+key-patterns[j].w];
    if(i===5)return 'Mirror '+(+key+1);
    return arrows[dirs.indexOf(key)]+' '+key;
  }
  function progress(i,j,v){
    if(i===0)return rivers[j].gems.filter((_,k)=>v.load&(1<<k)).length+' / '+rivers[j].gems.length+' bundles';
    if(i===1)return v.join(' · ')+' / '+jars[j].join(' · ');
    if(i===2)return 'Aim for '+grades[j].join(' · ');
    if(i===3)return 'Rows 1–'+patterns[j].w;
    if(i===4)return v.blocks.filter(k=>yards[j].goals.includes(k)).length+' / '+v.blocks.length+' on olives';
    const light=ray(j,v).path;
    return optics[j].trays.filter(k=>light.includes(k)).length+' / '+optics[j].trays.length+' sunlit';
  }
  const desk=['All six trades',()=>index(),'trades'];
  function index(){
    const c=C(),s=read(),total=s.mastery.reduce((u,v)=>u+v,0);
    c.page('Hands of the river',c.entry(s)+c.ribbon(total+' / 18 lessons',s.coins+' silver')+
      c.text('Borrow the tools. Keep the first bundle and every bundle after. Work takes a watch. A lesson can wait as long as you need.'),[
        ...homes.map((h,i)=>[h.exercise,()=>about(i),'trade-'+i,h.place+' · '+S.levels[S.level(s,i)]]),
        ['My basket',H().inventory,'basket'],c.objective,c.guide,c.close
      ],'trades');
  }
  function about(i){
    const c=C(),s=read(),h=homes[i],job=jobs[i],q=s.games[i];
    const level=S.level(s,i),unlocked=Math.min(level+1,3);
    c.page(h.place,c.ribbon(h.raw+' → '+h.good,S.levels[level])+c.text(job.lead)+
      c.fine(unlocked===3?'Three lessons. Revisit any of them.':'Finish a lesson to try the next one.'),[
        q&&['Resume the work',()=>start(i),'resume',job.titles[q.j]],
        ...job.titles.slice(0,unlocked).map((title,j)=>[(j<level?'✓ ':'')+title,()=>start(i,j),'learn-'+j,(j+1)+' · '+h.good]),
        ['Meet the family',()=>FarmRiverPeople.family(i),'family'],
        ['Go to the bench',c.go(h.shop),'bench'],['The stall',()=>H().stall(i),'stall'],
        desk,c.guide,c.close
      ],{kind:'trade',i});
  }
  function start(i,j){
    const c=C(),s=read(),job=jobs[i],q=s.games[i];
    j=j??q?.j??Math.min(2,S.level(s,i));
    const set=()=>{
      s.games[i]={j,v:job.begin(j),past:[],steps:0};
      save(s);play(i);
    };
    if(!q)return set();
    if(q.j===j)return play(i);
    if(!q.steps)return set();
    c.page('Set down the work?',c.text('You’re partway through '+job.titles[q.j]+'. Starting a different lesson here will put the pieces back where they started.'),[
      ['Start the other lesson',set,'replace'],['Keep going',()=>play(i),'resume'],desk,c.close
    ]);
  }
  function play(i){
    const c=C(),s=read(),q=s.games[i],j=q.j,job=jobs[i],h=homes[i];
    const image={kind:'job',i,j,q,w:192,h:i===3?110:106,alt:job.task};
    const dirsOnly=i===0||i===4;
    const title=job.titles[j];
    const root=c.page(title,c.line('bar')+c.grid('controls',i===1||i===5?3:i===3?patterns[j].w:4)+
      c.line('tip')+c.grid('tools')+c.fine(job.task),[
        ['The lessons',()=>about(i),'lessons'],['The case',FarmRiverStory.casePage,'case'],c.guide,c.close
      ],image);
    const won=()=>job.win(j,q.v);
    function render(tip=''){
      const done=won();
      c.put(root,'bar',c.ribbon(progress(i,j,q.v),q.steps+' moves'));
      c.buttons(root,'controls',done?[]:job.keys(j).map(key=>{
        const title=i===3?(+key<patterns[j].w?String(+key+1):'ABCDEF'[+key-patterns[j].w]):
          dirsOnly?arrows[dirs.indexOf(key)]:description(i,j,key);
        const detail=i===3?(+key<patterns[j].w?'Row':'Col.'):dirsOnly?key:'';
        return [title,()=>move(key),'move-'+key,detail];
      }));
      c.buttons(root,'tools',[
        done&&['Take '+(j+1)+' · '+h.good,finish,'finish','One watch'],
        !done&&['Show the next move',hint,'hint'],
        q.past.length&&['One step back',undo,'undo'],
        ['Start over',reset,'reset']
      ]);
      c.put(root,'tip',c.text(done?'Ready. Collect the finished work.':tip||job.title));
      root.redraw();
    }
    function hint(){
      const next=solve(i,j,q.v);
      render(!next?'A stone is stuck. Undo a move or reset the lesson.':
        'Try '+description(i,j,next[0])+'. '+(next.length===1?'One more move.':next.length+' moves from here.'));
    }
    function move(key){
      if(won())return;
      const next=job.next(j,q.v,key);
      if(!next)return render(['There’s no room for the boat that way.','That would move no grain.',
        'Nothing to change, or the shelf would be too hot.','','The stone needs a free space on its far side.'][i]);
      q.past.push(q.v);if(q.past.length>100)q.past.shift();
      q.v=next;q.steps++;save(s);render();
    }
    function undo(){
      if(!q.past.length)return;
      q.v=q.past.pop();q.steps--;save(s);render();
    }
    function reset(){
      q.v=job.begin(j);q.steps=0;q.past=[];save(s);render();
    }
    function finish(){
      if(!won()||!s.games[i])return;
      const score=(s.best??={}),id=i+'-'+j;
      score[id]=Math.min(score[id]??Infinity,q.steps);
      delete s.games[i];
      S.receive(s,i,j+1,j);
      c.page(h.good,c.ribbon((j+1)+' for your basket',S.levels[S.level(s,i)])+
        c.text(job.wins[j])+c.fine('Moves   ·   '+q.steps+'   ·   Best '+score[id]),[
        c.objective,['To the stall',()=>H().stall(i),'stall'],
        ['Take something home',H().inventory,'basket'],['Also at this bench',()=>about(i),'lessons'],desk,c.guide,c.close
      ],{kind:'trade',i});
    }
    if(dirsOnly||i===5)c.touch(root,(x,y)=>{
      const b=i===0?rivers[j]:i===4?yards[j]:optics[j];
      const {cell,left,top}=fit(b);
      const u=Math.floor((x-left)/cell),v=Math.floor((y-top)/cell);
      if(u<0||u>=b.w||v<0||v>=b.h)return;
      const idx=v*b.w+u;
      if(i===5){
        const k=b.mirrors.indexOf(idx);
        if(k>=0)move(String(k));
      }else{
        const dx=u-q.v.at%b.w,dy=v-Math.floor(q.v.at/b.w);
        const k=vector.findIndex(([x,y])=>x===dx&&y===dy);
        if(k>=0)move(dirs[k]);
      }
    });
    if(i===3)c.touch(root,(x,y)=>{
      const w=patterns[j].w,size=Math.floor(81/w);
      if(y<15&&x>12&&x<12+size*w)move(String(w+Math.floor((x-12)/size)));
      else if(x<12&&y>=15&&y<15+w*size)move(String(Math.floor((y-15)/size)));
    });
    render();
  }
  function fit(b){
    const cell=Math.floor(Math.min(174/b.w,102/b.h));
    return {cell,left:Math.floor((192-cell*b.w)/2),top:Math.floor((106-cell*b.h)/2)};
  }
  function draw(a,s,p,n){
    const {r,e,f,line,panel,box,text,tag,fade}=a;
    const ink='#261c37',lake='#2b7487',blue='#448fa6',white='#fff1c2',clay='#b65935',mint='#68bec2',
      sun='#ffd260',wheat='#e2a356',leaf='#729347',brick='#713331',jade='#38564b',foam='#a9e4c9';
    const {i,j,q}=p,v=q.v;
    fade(0,a.h,['#222744','#373259','#564068','#724663']);
    for(let x of [4,185])for(let y=0;y<105;y+=9)r(x,y,3,4,wheat);
    if(i===1){
      const max=jars[j][0];
      for(let k=0;k<3;k++){
        const x=13+k*58,full=jars[j][k],unit=Math.floor(72/max),y=83-unit*full;
        panel(x-1,y,52,87-y,clay);r(x+2,y+3,46,81-y,ink);
        for(let l=0;l<full;l++){
          const top=84-(l+1)*unit;
          r(x+1,top,5,1,white);
          if(l<v[k]){r(x+2,top,46,unit-1,wheat);r(x+4,top,42,1,sun);}
        }
        text(x+25,92,'ABC'[k]+' '+v[k],white,2);
      }
      return;
    }
    if(i===2){
      for(let k=0;k<3;k++){
        const y=75-30*k,aim=grades[j][k];
        tag(25,y,['LOW','MID','TOP'][k],brick);
        tag(165,y,v[k]+'-'+aim,brick);
        panel(45,y-3,100,20,ink);
        for(let j=0;j<8;j++){
          const x=48+j*12;
          r(x,y-1,10,14,j<v[k]?clay:'#55446e');
          r(x,y,10,2,j<v[k]?sun:white);
          if(aim===j+1)r(x,y-8,10,3,white);
        }
      }
      return;
    }
    if(i===3){
      const {w,bits}=patterns[j];
      function cloth(start,sz,values,labels){
        for(let k=0;k<values.length;k++){
          const x=start+k%w*sz,y=15+Math.floor(k/w)*sz;
          if(labels){
            if(k<w)text(x+sz/2,5,'ABCDEF'[k],white);
            if(k%w===0)text(7,y+sz/2-3,String(1+k/w),white);
          }
          r(x,y,sz-1,sz-1,values[k]?lake:wheat);
          r(x,y,sz-1,2,values[k]?mint:white);
        }
      }
      cloth(12,Math.floor(81/w),v,true);cloth(111,Math.floor(60/w),bits,false);
      tag(141,85,'PATTERN',jade);return;
    }
    const b=i===0?rivers[j]:i===4?yards[j]:optics[j];
    const {cell:z,left,top}=fit(b),off=Math.floor(z/2),size=Math.floor(z*.29);
    const pos=k=>[left+k%b.w*z+off,top+Math.floor(k/b.w)*z+off];
    const beam=i===5?ray(j,v).path:[];
    for(let k=0;k<b.w*b.h;k++){
      const [x,y]=pos(k),key=b.tiles?.[k];
      const bg=i===5?'#424165':key==='#'?i===4?brick:jade:i===4?clay:lake;
      r(x-off,y-off,z-1,z-1,bg);
      if(key==='#')e(x,y,size,Math.max(size-2,2),i===4?clay:leaf);
      if(k===b.end){r(x-4,y-6,2,13,white);r(x-2,y-6,8,6,'#ec553c');}
      if(i===0){
        const cur='^>v<'.indexOf(key);
        if(cur>=0){
          const [dx,dy]=vector[cur];line(x-4*dx,y-4*dy,x+5*dx,y+5*dy,white,2);
          for(let s of [-1,1])line(x+5*dx,y+5*dy,x+dx+s*dy*3,y+dy+s*dx*3,white,2);
        }
        if(key==='*'&&!(v.load&(1<<b.gems.indexOf(k)))){
          for(let a=-1;a<2;a++)r(x+4*a-1,y-6,3,12,sun);
          r(x-6,y-2,13,3,brick);
        }
        if(k===v.at){f([[x-8,y+1],[x+8,y+1],[x+4,y+6],[x-4,y+6]],clay);f([[x-6,y],[x+3,y],[x+3,y-7]],white);}
      }else if(i===4){
        if(key==='+'){r(x-6,y-6,12,12,leaf);e(x,y,3,3,jade);}
        if(k===v.at){r(x-4,y-1,9,7,blue);e(x,y-3,5,4,sun);r(x,y-2,4,1,ink);}
        if(v.blocks.includes(k)){e(x,y,6,6,ink);e(x,y,5,5,key==='+'?sun:white);e(x,y,2,2,brick);}
      }else{
        if(b.trays.includes(k))e(x,y,6,5,beam.includes(k)?white:blue);
        if(k===b.start)e(x,y,5,5,sun);
      }
    }
    if(i===5){
      for(let k=1;k<beam.length;k++)line(...pos(beam[k-1]),...pos(beam[k]),sun,2);
      b.mirrors.forEach((k,q)=>{
        const [x,y]=pos(k),d=v[q]?1:-1;
        line(x-7,y-7*d,x+7,y+7*d,ink,4);line(x-6,y-6*d,x+6,y+6*d,foam,2);
        text(x+6,y-8,String(q+1),white);
      });
    }
  }
  return {index,about,start,play,solve,jobs,description,rivers,yards,patterns,grades,jars,optics,ray,draw};
})();
