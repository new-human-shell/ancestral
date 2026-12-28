/* The blue biscuit tin. A second game for the things Doctor found
   outside the story. Turn the lid and a different set of brass seams
   stands up. The little object stays exactly where it is. */
'use strict';
window.FarmPawTin=(()=>{
  const delta={l:-1,r:1,u:-7,d:7},directions='lrudx',limit=96;
  const start=t=>({p:t.start,b:0,seen:0,done:false});
  const key=s=>s.p+35*(s.b+s.seen*2);
  const x=p=>p%7,y=p=>Math.floor(p/7);
  function wall(t,b,p,k){
    const dir=delta[k],next=p+dir;
    if(next<0||next>=35||Math.abs(x(p)-x(next))>1)return true;
    // East edges are numbered by the cell to their left. South edges
    // use 35 plus the cell above. A shared edge works from both sides.
    const edge=Math.min(p,next)+(Math.abs(dir)===7?35:0);
    return t.walls[b].includes(edge);
  }
  function step(t,s,k){
    if(s.done||!k||k.length!==1||!directions.includes(k))return null;
    let {p,b,seen}=s;
    if(k==='x')b=1-b;
    else if(wall(t,b,p,k))return null;
    const claim=()=>{if(p===t.stars[b])seen|=1<<b;};
    if(k==='x')claim();
    else while(!wall(t,b,p,k)){
      p+=delta[k];claim();
      if(seen===3&&p===t.end)break;
    }
    return {p,b,seen,done:seen===3&&p===t.end};
  }
  function load(t,film=''){
    let s=start(t),path='';
    for(const k of typeof film==='string'?film.slice(0,limit):''){
      const q=step(t,s,k);
      if(!q)break;
      s=q;path+=k;
    }
    return {s,path};
  }
  function solve(t,s=start(t)){
    const seen=new Set([key(s)]),queue=[[s,'']];
    for(let i=0;i<queue.length;i++){
      const [pos,path]=queue[i];
      if(pos.done)return path;
      for(const k of directions){
        const q=step(t,pos,k);
        if(!q||seen.has(key(q)))continue;
        seen.add(key(q));queue.push([q,path+k]);
      }
    }
    return null;
  }
  const boards=[
    {start:33,end:13,stars:[5,26],walls:[[5,14,16,24,28,41,49,58,60],[10,14,16,24,30,32,40,44,48,58]]},
    {start:29,end:0,stars:[30,33],walls:[[10,14,19,23,29,43],[9,11,23,39,49,53,59,60,62]]},
    {start:31,end:22,stars:[26,23],walls:[[2,17,18,35,37,38,40,61],[9,10,14,16,30,43,58]]},
    {start:2,end:5,stars:[19,28],walls:[[1,3,5,25,26,39,42,44],[2,28,39,40,41,46,51,53,55,56,58,59,61]]},
    {start:33,end:12,stars:[15,29],walls:[[0,9,14,18,29,32,35,41,47,54,57,62],[0,8,9,15,18,19,24,30,40,41,49]]},
    {start:23,end:15,stars:[3,10],walls:[[7,11,17,21,22,32,33,37,38,41,45,51,52,58,62],[0,4,11,12,25,26,40,43,55]]},
    {start:6,end:12,stars:[22,8],walls:[[5,10,11,30,35,38,49,54,55,56,60,62],[3,17,21,22,26,31,41,48,52,57,60]]},
    {start:28,end:32,stars:[14,34],walls:[[1,2,12,17,26,33,36,38,39,51,52,56],[0,15,17,19,22,33,48,62]]},
    {start:22,end:5,stars:[23,11],walls:[[9,12,22,25,33,39,40,43,44,50,58,62],[0,2,4,5,21,40,42,44,45,53,55,57,62]]}
  ];
  return {delta,directions,limit,start,key,x,y,wall,step,load,solve,boards};
})();

window.FarmPawDreams=(()=>{
  const G=FarmPawTin,S=FarmPawState,A=FarmPawPaint,H=FarmPawHand,M=FarmPawModel,R=FarmPawReels,T=FarmPawStages;
  const J=FarmPawSound;
  const {page,read,text,fine,label,grid,slot,status,tell,put,buttons,get,chunk}=H;
  const {night,black,wine,brick,red,vermilion,blush,ink,navy,slate,lavender,silk,mauve,plum,rain,sea,sky,pale,glass,
    teal,pool,fir,leaf,jade,mint,lime,aqua,wood,cocoa,oak,clay,honey,rust,amber,peach,gold,lemon,butter,milk,white}=A.p;
  const X=p=>46+G.x(p)*22,Y=p=>22+G.y(p)*22;
  const word=b=>b?'Midnight':'Daylight';
  const name=i=>i===8?'A little coil of orange thread':R[i].gift;
  const finished=(s,i)=>!!s.dreams[i]?.print;
  const full=s=>S.count(8).every(i=>finished(s,i));
  const ready=(s,i)=>i===8?full(s):!!s.outtakes[i];
  const cases=[
    ['The orchard in a saucer',
      'Doctor watches a woman put two halves of an orange next to one another on a plate. She walks off. He opens the door between them.',
      'A man with a long ladder is picking the very first orange in the world. It’s a long job. Every time he turns the orange round he finds another tree.'],
    ['Four tunnels',
      'Eli’s button has fallen into the speaking tube. Under the floor Doctor finds four round tunnels, all the same size.',
      'A voice is going through the little holes trying to get warm. Doctor turns the button over so the voice can come out the front of a coat.'],
    ['Half fare',
      'All night long the bus driver gives his passengers change. Before he can turn his head they drop it into a milk bottle by the door.',
      'At the next stop an old man tips the bottle out. A line of tiny silver moons leads him away through the park. The last moon stays behind to pay his fare.'],
    ['The end of the queue',
      'A cat is in line to see himself in a mirror. It’s a very long line of very similar cats. At the front somebody with a brush and a little pot of orange paint is waiting.',
      'Each cat gets another stripe. By the time Doctor reaches the front the brush is dry. The painter dips it in the sky and gives him a day to wear instead.'],
    ['The light that came home',
      'At the back of the train a red paper star has got its point stuck in the luggage rack. Three men in caps are trying to cut round it without losing the dark.',
      'They’ve left a hole the size of a paw in the ceiling. During the day you could think it was closed. At night a whole star gets in.'],
    ['Three performances',
      'At the first show the entire audience is asleep. At the second show the woman taking tickets is asleep. For the final performance they’re trying to get the building to sleep.',
      'The building has a dream about being a little shed at the edge of the woods with a bird on top of it. When the bird moves the whole audience turns over.'],
    ['A southbound crayon',
      'A crayon goes out for a walk. When it gets home there’s a clear record of its travels on the floor, all the way across the kitchen and up a wall.',
      'The woman who cleans the floor follows the crayon out into the garden. When she comes back the mop has flowers in it.'],
    ['What the border keeps',
      'The white edge comes off a photograph in Doctor’s mouth. For an instant the thing in the middle’s free to walk away.',
      'The cat in the photograph walks three times round the real cat. Then they change places and go home before anybody notices.'],
    ['A buttonhole in the sky',
      'Jing makes a loop of orange thread and slips it over the first star she sees. At the other end Doctor has the end of the world under one paw.',
      'They draw a line across the morning. Neither one can remember which of them let go. For quite a long time the line stays up by itself.']
  ];
  function item(a,i,x,y,scale=1){
    const {local,r,e,f,box,line,star}=a;
    local(x,y,scale,false,()=>{
      switch(i){
        case 0:
          e(0,0,5,6,wine);e(0,0,4,5,peach);r(-1,-3,1,6,honey);r(1,-2,1,3,milk);
          f([[0,-4],[1,-8],[5,-8],[4,-5]],jade);break;
        case 1:
          e(0,0,7,7,night);e(0,0,6,6,blush);e(0,0,5,5,red);
          for(const x of [-2,2])for(const y of [-2,2])r(x-1,y-1,2,2,wine);break;
        case 2:
          e(0,0,7,7,night);e(0,0,6,6,honey);e(0,0,5,5,gold);
          a.text(0,-2,'1',wood);r(-3,-3,1,3,milk);break;
        case 3:
          line(-1,2,4,6,night,3);line(0,2,5,7,honey);
          e(-1,-2,6,6,wood);e(-1,-2,5,5,sky);line(-4,-1,-1,-4,glass,2);break;
        case 4:
          f([[0,-8],[3,-3],[8,0],[3,3],[0,8],[-3,3],[-8,0],[-3,-3]],brick);
          star(0,0,vermilion,5);star(0,0,lemon,2);break;
        case 5:
          box(-7,-5,15,11,butter,wood,milk);r(0,-4,1,9,clay);e(-7,0,2,2,wine);r(3,-2,2,5,red);break;
        case 6:
          line(-6,3,3,-6,wine,4);line(-5,4,4,-5,red,2);line(-1,0,1,-2,blush,2);r(5,-6,2,2,lemon);break;
        case 7:
          box(-6,-7,13,14,butter,wood,milk);r(-3,-4,7,7,navy);star(0,-1,lemon,2);break;
        case 8:
          e(0,0,7,7,night);e(0,0,6,6,amber);e(0,0,4,4,wood);e(0,0,3,3,peach);r(0,4,8,1,amber);break;
      }
    });
  }
  function tin(a,i,s,old=s,t=1,trace=false){
    const {r,e,f,box,line,star,glow,text,cat,n}=a;
    const g=G.boards[i];
    const [back,base,trim,edge]=s.b?[ink,pool,teal,aqua]:[wood,'#925548','#a15f4e',gold];
    r(0,0,224,132,night);
    for(let j=0;j<6;j++)r(0,13+j*22,224,1,slate+'80');
    for(const j of [132,0]){
      e(112,j,88,13,black);
      e(112,j,79,10,slate);e(112,j,74,8,teal);
    }
    box(22,3,180,126,back,black,honey);
    box(26,5,172,122,slate,night,lavender);
    box(29,7,166,118,back,night,peach);
    box(32,9,160,114,base,black,edge);
    for(let p=0;p<35;p++){
      const x=X(p),y=Y(p);
      if((p+1)%2)r(x-10,y-10,21,21,trim);
      r(x-1,y-1,2,2,milk+'44');
    }
    function seam(v,here){
      const p=v%35,y=Y(p),x=X(p),horizontal=v>=35;
      if(here){
        if(horizontal){
          box(x-12,y+9,24,5,edge,black,milk);r(x-11,y+13,22,1,back);
        }else{
          box(x+9,y-12,5,24,edge,black);r(x+10,y-11,1,22,milk);
        }
      }else if(!g.walls[s.b].includes(v)){
        for(const off of [-8,-4,0,4,8])r(horizontal?x+off:x+11,horizontal?y+11:y+off,2,2,pale+'6e');
      }
    }
    if(trace)for(const v of g.walls[1-s.b])seam(v,false);
    for(const v of g.walls[s.b])seam(v,true);
    for(let j=0;j<2;j++){
      const p=g.stars[j],x=X(p),y=Y(p);
      const c=j?pale:lemon;
      if(j===s.b){
        if(s.seen&(1<<j)){e(x,y,4,4,back);star(x,y,c,1);}
        else{glow(x,y,c,10);e(x,y,7,7,night);star(x,y,c,n%8<5?5:4);}
      }else if(trace&&!(s.seen&(1<<j)))star(x,y,c,2);
      const u=j?212:11;
      e(u,23,8,8,j===s.b?edge:slate);e(u,23,6,6,j?navy:brick);
      star(u,23,s.seen&(1<<j)?white:back,4);
      text(u,38,j?'N':'D',j===s.b?white:lavender);
      if(s.seen&(1<<j))line(u-4,48,u,51,mint,2);
      if(s.seen&(1<<j))line(u,51,u+5,46,mint,2);
    }
    const u=X(g.end),v=Y(g.end);
    e(u,v,8,8,s.seen===3?mint:ink);e(u,v,7,7,wine);
    for(const d of [-1,1])f([[u+d*6,v-1],[u+d*5,v-7],[u,v-2]],peach);
    e(u,v,5,4,peach);r(u-3,v-1,2,1,night);r(u+2,v-1,2,1,night);r(u,v+1,1,1,rust);
    const x=X(old.p)*(1-t)+X(s.p)*t,y=Y(old.p)*(1-t)+Y(s.p)*t;
    e(x,y+6,7,2,night+'79');
    if(!s.done)item(a,i,x,y);
    else{glow(x,y,lemon,13);star(x-6,y-6,white,2);star(x+8,y+3,lemon,1);}
    if(trace&&!s.done){
      for(const k of 'lrud'){
        const next=G.step(g,s,k);
        if(!next)continue;
        star(X(next.p)+6,Y(next.p)+6,milk,1);
      }
    }
    for(const x of [12,211]){
      e(x,103,7,7,slate);e(x,103,5,5,night);e(x,103,2,2,lavender);
      r(x-1,67,3,23,teal);r(x,69,1,16,aqua);
    }
  }
  function lid(a,s){
    const {r,e,f,line,star,glow,cat,n,air,city}=a;
    air(0,93,[174,20,13]);city(94,navy,43,8);
    r(0,81,224,31,wood);r(0,82,224,2,clay);
    e(104,93,77,13,black);e(105,87,72,17,teal);e(105,80,72,15,sea);
    e(105,77,72,14,sky);e(105,77,69,13,pool);
    for(let i=0;i<8;i++){
      const x=104+Math.cos(i*Math.PI/4+n/77)*89,y=49+Math.sin(i*Math.PI/4+n/77)*34;
      if(s.outtakes[i]){
        e(x,y,10,10,night);
        if(finished(s,i))glow(x,y,lemon,13);
        item(a,i,x,y);
      }else star(x,y,lavender,1);
    }
    cat(105,78,{scale:3,turn:true,nap:true});
    if(full(s))line(110,67,182,26,peach);
  }

  function box(){
    const s=S.read(),keys=S.prints(s);
    const done=keys.filter(i=>finished(s,i)).length;
    const root=page('The blue biscuit tin',
      H.canvasAt('lid',224,112,'Doctor curls up in a biscuit tin. The things he found in the film circle him like planets.',true)+
      label(keys.length+' of 8 objects',done+' returned')+
      read('jing','If I aim a camera at him a minute too long, Doctor goes and does the most interesting thing you ever saw just outside the picture.')+
      text(keys.length?'Each object opens a little city. Tilt the tin to roll it home.':
        'Look on a playing strip for the button marked Hint. Ask for the outtake, or use Look to find a pink star and listen to the room.'),[
        full(s)&&['The last thing he found',()=>start(8),'extra'],
        finished(s,8)&&['The line across the sky',line,'line'],
        ...keys.map(i=>[name(i),()=>start(i),'tail-'+i,(finished(s,i)?'Returned · ':'')+cases[i][0]]),
        ...S.count(8).filter(i=>!s.outtakes[i]&&S.open(s,i)).map(i=>[
          T.titles[i],()=>FarmPaw.reel(i),'find-'+i,T.spec(i).tooth
        ]),
        H.street,H.room
      ]);
    const base=FarmPlacesArt.kit(get(root,'lid'));
    FarmPage.animate(root,(_,frame)=>lid(A.kit(base,frame),s),H.quiet()?0:128);
    return root;
  }
  function start(i){
    const s=S.read(),extra=i===8;
    if(!ready(s,i))return box();
    const win=finished(s,i);
    page(cases[i][0],label(extra?'Under the lining':'Outtake · '+T.titles[i],name(i))+text(cases[i][1])+
      (win?text(cases[i][2]):fine('Tilt the tin. Collect a star on each side and roll the object back to the cat.')),[
      [win?'Roll it again':s.dreams[i]?.film?'Keep rolling':'Open the city',()=>play(i,win),'roll'],
      win&&extra&&['The line across the sky',line,'line'],
      !extra&&['See where he found it',()=>{
        const q=s.outtakes[i];FarmPawProjection.watch(i,q.m,null,{strip:q.film});
      },'watch'],H.tin,H.room
    ],extra?{kind:'dawn',later:true}:{kind:'still',i,b:s.outtakes[i].m===1?1:0,alt:T.spec(i).tooth});
  }
  function play(i,reset=false){
    const data=S.read();
    if(!ready(data,i))return box();
    const t=G.boards[i],record=data.dreams[i]||{};
    let {s,path}=G.load(t,reset?'':record.film);
    let old=s,guide='',trace=false,frame=0,change=-12;
    const still=H.quiet();
    const root=page(name(i),
      slot('label')+H.canvasAt('tin',224,132,'A brass labyrinth with a second floor hidden under the lid.',true)+status('say')+
      grid('roll',4,'dp-pad')+grid('flip')+grid('more',3)+slot('read','dp-verbose')+
      chunk('The two faces of the tin',
        text('Each tilt rolls all the way to the next wall. Pass through the bright star once in daylight and once at midnight.')+
        text('Turn the lid to change which walls are raised. The object stays put. You can turn while sitting on a star.')+
        text('Once you have both stars the cat will catch the object as it rolls past. Nothing moves until you tilt the tin.')+
        fine('Swipe the tin or use the arrows. X turns the lid. Z takes back a move. H suggests a move.')),[
        ['The outtake',()=>start(i),'tail'],H.tin,H.room
      ],'','tin');
    const canvas=get(root,'tin'),base=FarmPlacesArt.kit(canvas);
    const position=p=>['top','second','middle','fourth','bottom'][G.y(p)]+' row, bay '+(G.x(p)+1);
    const stored=()=>{
      const d=S.read(),v=d.dreams[i]||{};
      d.dreams[i]={...v,film:path,...(s.done?{print:path}:{})};
      S.write(d);
      if(s.done&&i===8)S.event('lid','A line of orange thread once lay along the edge of the morning. I found the end of it.');
    };
    function draw(){
      const delta=frame-change,len=Math.max(Math.abs(G.x(s.p)-G.x(old.p)),Math.abs(G.y(s.p)-G.y(old.p)));
      const t=still?1:Math.min(1,(delta+1)/(2+len));
      tin(A.kit(base,frame),i,s,old,t,trace);
    }
    const verb=k=>k==='x'?'Turn the lid':M.names[k];
    function help(){
      if(s.done)return;
      const route=G.solve(t,s);
      guide=route?.[0]||'';
      refresh(guide?'Try '+verb(guide)+' next.':'Roll back to the beginning for a fresh try.');
    }
    function suggest(){if(guide){go(guide);if(!s.done)help();}}
    function go(k){
      if(s.done||path.length>=G.limit)return;
      const next=G.step(t,s,k);
      if(!next)return;
      old=s;s=next;guide='';change=frame;path+=k;
      J.cue(s.done?'win':old.seen!==s.seen?'secret':k==='x'?'p':k);
      stored();refresh();
    }
    function back(rewind=false){
      old=s;
      path=rewind?'':path.slice(0,-1);s=G.load(t,path).s;
      guide='';change=rewind?-12:frame;
      if(rewind)old=s;
      stored();J.cue('undo');refresh();
    }
    function refresh(note=''){
      draw();
      const top=(s.seen&1?'✓':'○')+' Day   '+(s.seen&2?'✓':'○')+' Night';
      put(root,'label',label(word(s.b),top));
      const say=s.done?'Home again.':path.length>=G.limit?'A full turn of the spool. Undo or start again.':
        s.seen===3?'Both stars lit. Roll to the cat.':s.seen&(1<<s.b)?'Turn the lid to find the other star.':
        'Roll over the bright star in '+word(s.b).toLowerCase()+'.';
      tell(root,'say',note||say);
      const readout=position(s.p)+'. Star at '+position(t.stars[s.b])+'. Cat at '+position(t.end)+'.';
      canvas.setAttribute('aria-label',word(s.b)+'. '+readout);
      put(root,'read',trace?text(readout)+fine('Dotted lines are walls on the other face. Small white crosses show where the object would stop.'):'');
      buttons(root,'roll',s.done?[]:Array.from('ludr',k=>
        [M.icons[k],()=>go(k),'roll-'+k,M.names[k],null,path.length>=G.limit||!G.step(t,s,k),guide===k?'guided':'cmd','Tilt '+M.names[k]]));
      buttons(root,'flip',s.done?[
        ['The rest of the dream',()=>start(i),'return',null,null,false,'go'],
        ['Start again',()=>back(true),'reset']
      ]:[
        ['Turn the lid',()=>go('x'),'lid','Go to '+word(1-s.b),null,path.length>=G.limit,guide==='x'?'guided':'go'],
        ['Undo',()=>back(),'undo',null,null,!path]
      ]);
      buttons(root,'more',s.done?[]:[
        [guide?'Try it':'Hint',guide?suggest:help,'hint',null,null,path.length>=G.limit],
        ['Look',()=>{trace=!trace;refresh();},'look',null,trace],
        ['Restart',()=>back(true),'again']
      ]);
    }
    let down=null;
    canvas.classList.add('dp-swipe');
    canvas.onpointerdown=e=>{down=[e.clientX,e.clientY];};
    canvas.onpointercancel=()=>{down=null;};
    canvas.onpointerup=e=>{
      if(!down)return;
      const x=e.clientX-down[0],y=e.clientY-down[1];
      down=null;
      if(Math.max(Math.abs(x),Math.abs(y))>14)go(Math.abs(x)>Math.abs(y)?x>0?'r':'l':y>0?'d':'u');
    };
    H.keys(root,(k,e)=>{
      const key=H.keymap[k];
      if(e.repeat)return false;
      if(k.toLowerCase()==='x')go('x');
      else if(key==='undo')back();
      else if(key==='hint')help();
      else if(key&&M.ways.includes(key))go(key);
      else return false;
      return true;
    });
    stored();refresh();
    FarmPage.animate(root,(_,n)=>{frame=n;draw();},still?0:58);
    return root;
  }
  function line(){
    if(!finished(S.read(),8))return box();
    page('The end of the thread',text('Jing holds the end of the thread between her finger and thumb. The other end leads out of the picture.')+
      read('jing','When I was making these I had to turn the camera on and leave the room. He’d be asleep on that chair in the time it took me to come back.')+
      text('On the last strip the chair is empty. In the dark between two frames, if you listen carefully, you can hear a footfall and the beginning of a purr.'),[
        ['Watch the last strip',()=>{J.cue('w');last();},'last'],H.tin,H.room
      ],{kind:'empty'});
  }
  function last(){
    page('After the end',text('One ear. Two ears. A whole head. Very, very close.')+
      read('jing','I was in the other room. I didn’t know he’d come looking for me.'),[
        H.sound(last),H.tin,H.room
      ],'cats');
  }
  FarmLife.register({'paw-tin':box});
  return {word,name,cases,finished,ready,full,item,tin,lid,box,start,play,line};
})();
