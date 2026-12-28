/* A weather vane you can put in your pocket. Two long lunches. Four
   plants that each have an opinion about where a window ought to be. */
'use strict';
window.FarmDayOffGarden=H=>{
  const {A,D,begin,paint,notes,press}=H;
  const V=FarmDayOffViews,I=FarmDayOffInteriors;
  const {w,h,wave,pi,fit,rnd,mod}=A;
  const {ink,black,navy,denim,blue,lake,sea,cyan,sky,iris,mist,ice,cream,white,lemon,sun,honey,rust,orange,red,
    coral,rose,pink,shell,violet,blush,bark,wood,clay,sand,beige,pine,deep,teal,grass,green,bud,lime}=A.C;
  const names=['North','East','South','West'];
  const dirs=[[0,-1],[1,0],[0,1],[-1,0]];
  const paths=[
    'A yellow gate. Behind it another yellow gate, for a dog.',
    'A strawberry plant has got as far as the drainpipe.',
    'You hear water running. Then someone turns it off.',
    'A little door in the gate. A little gate in the door.',
    'Someone’s baby is making an admirable effort at a siren.',
    'An apple turns gently in an upstairs window.',
    'A ball comes over the wall. You send it back.',
    'Two pairs of gardening gloves wave from a clothesline.',
    'The path you started on. It looks quite different from this end.',
    'A pigeon practicing leaving. It keeps coming back for another go.',
    'There’s a fern in the gap where a brick was.',
    'A cat has just got off the warm bit of path.',
    'A sign for the morning glories. The morning glories are behind you.',
    'Someone is telling a story with their hands in an upstairs window.',
    'A kettle starts to whistle. A whole house goes quiet.',
    'A row of six tiny footsteps in the old cement.',
    'The horse chestnut is at exactly the right height to climb.',
    'A small yellow flower growing out of the foot of a streetlight.',
    'A thin patch of hedge. Something bright behind it.',
    'Warm air coming up from a grating. It smells like a loaf.',
    'A knot in a railing has worn shiny from all the hands.',
    'Your shoes on gravel. Another pair of shoes falls in beside you.',
    'The house number is a fraction. Sakura is very pleased.',
    'A curtain lifts an inch, then another. You wave.',
    'A light-green bench in a dark-green hedge. Only the legs show.'
  ];
  function feather(k){
    const {s,root,update,finish}=begin(k,'A little garden with paths going every way. Carry a feather to any thin spot in the hedge.',
      'Take a few turns together. Follow the feather or take a different path. Stop at any thin patch in the hedge when you like.',
      {x:2,y:2,walk:[],drift:0});
    const vane=()=>mod(9+s.walk.length*3+s.x+s.y+s.drift,4);
    const at=()=>s.x+s.y*5;
    const index=()=>s.walk.length;
    const ready=()=>index()>=3&&(s.x===0||s.x===4||s.y===0||s.y===4||index()>=7);
    const directions=()=>dirs.map(([x,y],i)=>[i,s.x+x,s.y+y]).filter(([,x,y])=>x>=0&&x<5&&y>=0&&y<5);
    function follow(i){
      const row=directions().find(r=>r[0]===i);
      if(!row||index()>=24)return;
      s.walk.push(at());s.x=row[1];s.y=row[2];s.drift=0;notes([i*2+3]);sync();
    }
    function breeze(){
      const i=vane();
      const order=directions().slice().sort(([,x,y],[,u,v])=>Math.hypot(u-2,v-2)-Math.hypot(x-2,y-2));
      const d=order.find(p=>p[0]===i);
      follow(d&&index()<4?i:order[0][0]);
    }
    function sync(){
      const enough=ready(),limit=index()>=24,breezeNow=names[vane()];
      const options=directions().map(([i])=>[names[i],()=>follow(i),'path'+i,i===vane()?'The feather':'']);
      update((index()?paths[at()]:'It’s pointing '+breezeNow.toLowerCase()+'. Shall we?')+(enough?' A gap in the hedge.':''),
        limit?[]:options,[
          enough&&finish('Look behind the hedge','We went '+index()+' turns together. '+paths[at()]),
          !limit&&['Follow the wind',breeze,'assist'],!limit&&['Turn your hand',()=>{s.drift++;sync();},'turn']
        ],2);
    }
    sync();
    const c=paint(root,(a,raw)=>{
      const {e,r,line,box,text}=a,n=A.frame(raw),X=i=>21+i%5*32,Y=i=>16+Math.floor(i/5)*28;
      V.grassFloor(a,0,0,w,h);
      for(let i=0;i<5;i++){
        r(20,Y(i*5)-4,129,9,beige);r(X(i)-4,16,9,113,beige);
      }
      for(let i=0;i<25;i++){
        const x=X(i),y=Y(i);
        if(i%5!==4&&i<20){e(x+15,y+15,10,8,deep);e(x+15,y+13,9,7,green);e(x+11,y+11,4,3,bud);}
        e(x,y,8,6,beige);if(s.walk.includes(i))e(x,y,5,4,rose);
      }
      const walk=s.walk.concat(at());
      for(let i=1;i<walk.length;i++){
        const j=walk[i-1],u=walk[i];
        line(X(j),Y(j),X(u),Y(u),coral,2);
      }
      const x=X(at()),y=Y(at());
      A.sprite(a,D.actor(k),x,y+8,'down',0,.8);
      const rot=vane()*pi/2+.06*wave(n*.2,2);
      box(162,6,67,134,beige,bark,cream);
      text(196,17,'THE WIND',ink);
      e(196,72,31,31,wood);e(196,72,29,29,cream);e(196,72,25,25,sky);
      const dx=Math.sin(rot),dy=-Math.cos(rot),X0=196,Y0=72;
      line(X0-21*dx,Y0-21*dy,X0+22*dx,Y0+22*dy,bark,2);
      for(let i=-12;i<20;i+=2)for(const j of [-1,1]){
        const u=X0+i*dx,v=Y0+i*dy,l=(7-Math.abs(i-3)*.35)*j;
        line(u,v,u+dy*l+5*dx,v-dx*l+5*dy,j<0?white:cream,2);
      }
      text(196,113,names[vane()].toUpperCase(),pine);
      if(ready())A.sparkle(a,x+12,y-6,4+wave(n*.1),lemon);
    });
    press(c,(x,y)=>{
      if(x>=161)return breeze();
      const dx=x-(21+s.x*32),dy=y-(16+s.y*28);
      follow(Math.abs(dx)>Math.abs(dy)?dx<0?3:1:dy<0?0:2);
    });
  }

  function lunch(k){
    const {s,root,update,finish}=begin(k,'A sandwich ten slices long with one last crust. Take small bites or large ones so you both get the same amount.',
      'You and Sakura take turns eating one or two pieces from opposite ends. Give each of you five pieces. Save the crust.',
      {left:0,right:0,sizes:[],finished:false});
    function eat(i){
      if(s.finished)return;
      const key=s.sizes.length%2?'right':'left';
      if(s[key]+i>5)return sync('A slightly smaller bite.');
      s[key]+=i;s.sizes.push(i);s.finished=s.right===5&&s.left===5;
      notes([4+s.sizes.length]);sync();
    }
    function back(){
      if(!s.sizes.length)return;
      const size=s.sizes.pop();s[s.sizes.length%2?'right':'left']-=size;s.finished=false;sync();
    }
    function sync(hint){
      const whom=s.sizes.length%2?'Sakura':'You';
      let current=whom==='You'?s.left:s.right;
      const other=whom==='You'?s.right:s.left;
      const suggested=other>current?Math.min(2,other-current):1;
      update(s.finished?'Two hands. One last bit of crust.':hint||'You · '+s.left+' pieces. Sakura · '+s.right+'. '+(whom==='You'?'Your turn.':'Sakura’s turn.'),
        s.finished?[]:[current<5&&['One piece',()=>eat(1),'small'],current<4&&['Two',()=>eat(2),'big'],
          !s.finished&&['Pass it',()=>{s.sizes.push(0);if(s.sizes.length>24)s.sizes.splice(0,2);sync();},'pass']],
        s.finished?[finish('Hold the crust','Five pieces each and one last dry bit.')]:
          [s.sizes.length&&['Back a bite',back,'undo'],['Share the next bite',()=>current===5?(s.sizes.push(0),sync()):eat(suggested),'assist']]);
    }
    sync();
    const c=paint(root,(a,raw)=>{
      const {e,r,line,box,text,f}=a,n=A.frame(raw);
      A.skybox(a,87,w,.2*n);A.tree(a,32,88,1.5,bud,true);A.tree(a,211,87,1.1);
      A.hedge(a,0,88,w);V.grassFloor(a,0,86,w,60);
      box(5,72,222,58,wood,bark,sand);for(let j=0;j<5;j++)r(8,78+j*11,217,2,bark);
      V.rug(a,13,80,206,41,rose);
      A.sprite(a,D.actor(k),181,77+wave(n*.16),'left',0,2);
      I.tea(a,54,87);
      for(let j=0;j<11;j++){
        const x=22+j*17;
        if(j<s.left||j>10-s.right){
          for(let i=0;i<3;i++)e(x+3+i*4,98+wave(i*1.4+j,7),1,1,cream);
          continue;
        }
        box(x,90,18,23,honey,bark,cream);r(x+2,92,14,9,beige);
        r(x+1,101,16,4,j%2?red:green);r(x+1,105,16,2,lemon);e(x+8,91,8,4,j===5?honey:sand);
        r(x+3,89,7,1,cream);
      }
      if(!s.finished){
        const x=s.sizes.length%2?201-s.right*17:31+s.left*17;
        f([[x-6,128],[x+7,128],[x,118+wave(.23*n,2)]],lemon);
      }else A.sparkle(a,116,88+wave(.2*n),5,lemon);
    });
    press(c,(x,y)=>eat(x<w/2?1:2));
  }

  function toast(k){
    const {s,root,update,finish}=begin(k,'Six pieces from half a tomato. Give the two slices of toast equal weight.',
      'Tap a piece to move it to the other side. Match the two totals without moving the funny little nose on yours.',
      {moved:[false,false,false,false,false,false]});
    const weight=[3,1,2,6,5,7],pos=['Nose','Seed','Tip','Heart','Skin','Heel'];
    const total=()=>weight.reduce((t,n,i)=>t+(s.moved[i]?n:0),0);
    function shift(i){
      if(i===0||total()===12)return;
      s.moved[i]=!s.moved[i];notes([weight[i]]);sync();
    }
    function help(){
      const options=[];
      for(let i=1;i<32;i++){
        const picked=weight.map((_,j)=>j>0&&!!(i&(1<<j-1)));
        if(weight.reduce((t,x,j)=>t+(picked[j]?x:0),0)!==12)continue;
        options.push(picked.map((p,j)=>p!==s.moved[j]?j:-1).filter(j=>j>=0));
      }
      options.sort((a,b)=>a.length-b.length);shift(options[0][0]);
    }
    function sync(){
      const sum=total(),done=sum===12;
      update(done?'Exactly enough for two.':(24-sum)+' on yours · '+sum+' on Avery’s. Get twelve each.',
        done?[]:weight.map((v,i)=>i&&[pos[i]+' · '+v,()=>shift(i),'part'+i,s.moved[i]?'Avery’s':'Yours']),
        done?[finish('Eat it while it’s hot','Two slices of hot toast. We each had half.')]:
          [['Move one together',help,'assist']],3);
    }
    const location=i=>[s.moved[i]?140+i%2*39:37+i%2*39,43+Math.floor(i/2)*30];
    sync();
    const c=paint(root,(a,raw)=>{
      const {r,e,box,text,line}=a,n=A.frame(raw);
      V.rug(a,0,0,w,h,teal);
      for(const x of [56,159]){
        e(x,73,55,68,lake);e(x,70,54,65,white);e(x,71,49,62,ice);
        box(x-40,37,81,85,clay,bark,sand);
        e(x,37,43,15,clay);box(x-36,40,72,76,beige,sand,cream);e(x,39,38,13,beige);
        for(let i=0;i<24;i++)e(x+wave(i*6.93,34),76+wave(i*9.52,33),2,1,sand);
        for(let j=0;j<2;j++)line(x+j*13-7,27,x+j*13-6+wave(.2*n+j,3),9,'#fff7e4b3',3);
      }
      for(let i=0;i<6;i++){
        const [x,y]=location(i);
        e(x,y,11+weight[i],13,red);e(x-1,y-1,10+weight[i],11,coral);
        if(i===0)e(x-15,y,6,5,red);
        for(let j=0;j<3;j++)e(x+9*Math.sin(j*2),y+Math.cos(j*2)*8,2,1,lemon);
        text(x,y-2,String(weight[i]),ink);
      }
    });
    press(c,(x,y)=>{
      const dist=weight.map((_,i)=>{const [u,v]=location(i);return Math.hypot(x-u,y-v);});
      if(Math.min(...dist)<22)shift(dist.indexOf(Math.min(...dist)));
    });
  }

  function sunlight(k){
    const {s,root,update,finish}=begin(k,'Four little tomato plants on four steps. Every morning a different step gets the sun.',
      'Move any two pots to trade places. Put a plant that still needs light on the yellow step. Watch how the light moves each time.',
      {row:[0,1,2,3],count:[0,0,0,0],turn:0,swap:-1});
    const labels=['Plum','Cherry','Pear','Stripe'],needs=[1,3,2,2];
    const open=()=>mod([1,3,1,0,1,3,0,0][s.turn%8],4);
    const full=i=>s.count[i]>=needs[i];
    const finished=()=>needs.every((_,i)=>full(i));
    function trade(j){
      if(finished())return;
      if(s.swap<0)s.swap=j;
      else{[s.row[s.swap],s.row[j]]=[s.row[j],s.row[s.swap]];s.swap=-1;}
      sync();
    }
    function day(){
      if(finished())return;
      const i=s.row[open()];if(!full(i))s.count[i]++;
      notes([5+i,8+i]);s.swap=-1;s.turn++;sync();
    }
    function assist(){
      if(finished())return;
      s.swap=s.row.findIndex(i=>!full(i));trade(open());day();
    }
    function sync(){
      const plant=s.row[open()],done=finished();
      update(done?'Everybody’s looking up at the sky.':
        'Step '+(open()+1)+' has the sun. '+labels[plant]+(full(plant)?' has enough.':' wants '+(needs[plant]-s.count[plant])+' more.'),
        done?[]:s.row.map((i,j)=>[(j+1)+' · '+labels[i],()=>trade(j),'pot'+j,s.count[i]+' of '+needs[i]]),
        done?[finish('Look from the street',s.turn+' mornings of sunlight for four plants.')]:
          [['Let the sun move',day,'day'],['Share out one morning',assist,'assist']],2,[s.swap]);
    }
    sync();
    const c=paint(root,(a,raw)=>{
      const {r,e,f,text,box,line}=a,n=A.frame(raw);
      r(0,106,w,40,wood);A.skybox(a,110,w,n*.15);A.house(a,23,99,78,48,sand);A.tree(a,210,116,1.5);
      const x=35+open()*52;
      f([[x-10,0],[x+10,0],[x+32,130],[x-32,130]],'#fff9b5a2');
      for(let j=0;j<4;j++){
        const i=s.row[j],u=35+j*52,v=117-j*9;
        box(u-26,v,54,66,j===open()?honey:wood,bark,sand);
        I.tomato(a,u,v,n+j,.8+.2*s.count[i]);
        box(u-15,v+2,31,14,j===s.swap?lemon:cream,ink,white);
        text(u,v+7,String(j+1),ink);
        for(let d=0;d<needs[i];d++)e(u+12*d-6*(needs[i]-1),25,5,5,d<s.count[i]?sun:navy);
        if(full(i))A.sparkle(a,u+13,v-43+wave(.3*n),4,lemon);
      }
    });
    press(c,x=>trade(fit(Math.round((x-35)/52),0,3)));
  }
  return {sakura:[feather,lunch],avery:[toast,sunlight]};
};
