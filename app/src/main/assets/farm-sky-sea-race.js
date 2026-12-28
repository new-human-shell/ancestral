/* The Umbrella Cup. A fixed-step sailing game. The same boat, wind
   and tide are used in both modes. The quiet version advances a leg at
   a time. No real clock, leaderboard, network, input history or replay
   recording beyond one short line of quantized positions in this save. */
'use strict';
window.FarmSkySeaRace=(()=>{
  const G=()=>FarmSkySea,A=()=>FarmSkySeaArt;
  const W=224,H=184,step=1/60,tau=2*Math.PI;
  // Start, marks in order, tailwind bearing, swing, target seconds.
  // A gold patch gives a lift. A coral patch shelters the water.
  const courses=[
    {name:'The clothesline',path:[[46,138],[46,55],[174,55],[174,138]],wind:0,swing:26,gold:22,
      patches:[[107,56,19,1]],floats:[],
      tip:'The first mark is above you. The yellow water gives you a lift.',
      story:'There’s a red stripe across every clean sheet on the line. The woman on the roof waves one like a flag.'},
    {name:'Three bells',path:[[41,140],[107,44],[186,139],[116,102]],wind:200,swing:40,gold:21,
      patches:[[81,89,13,1],[149,86,16,-1]],floats:[[81,118,28,0,6]],
      tip:'A jelly drifts across the last leg. Reef the sail to turn tightly.',
      story:'Three bells on the way out. On the way home you can hear a fourth one, from under your seat.'},
    {name:'The figure eight',path:[[32,91],[83,42],[145,136],[193,94],[144,42],[75,139]],wind:120,swing:52,gold:25,
      patches:[[112,93,17,1],[52,125,12,-1]],floats:[[112,90,0,41,7]],
      tip:'The crossing in the middle goes both ways. Time it between the wings.',
      story:'From the projection booth the entire race looks like a pair of spectacles. Someone asks to see it in slow motion.'},
    {name:'The conservatory',path:[[50,138],[111,126],[113,73],[173,53],[176,143],[51,54]],wind:262,swing:37,gold:29,
      patches:[[79,103,17,-1],[144,107,18,1],[93,62,11,1]],floats:[[117,108,54,0,7],[158,91,0,28,6]],
      tip:'Slip between the two floating gardens. They never stay in one place.',
      story:'A cherry tomato bobs along in your wake. One of the judges takes it out and eats it.'},
    {name:'After the school bell',path:[[27,131],[62,50],[106,119],[151,50],[192,135],[103,151]],wind:172,swing:64,gold:28,
      patches:[[73,85,14,1],[135,88,16,-1],[158,120,14,1]],floats:[[83,91,35,8,6],[152,110,5,39,6]],
      tip:'The bright fish are on their way to school. Sail across their tails.',
      story:'A fat little fish has been following you the entire way. The children insist you came in second.'},
    {name:'The tailwind',path:[[106,149],[36,90],[110,42],[184,91],[85,106],[147,64],[165,148]],wind:40,swing:75,gold:36,
      patches:[[89,64,18,1],[130,91,16,-1],[159,120,11,1]],floats:[[77,88,39,19,7],[156,67,0,26,6]],
      tip:'Watch the wind arrow. Open the sail for the long reaches and reef it before the little turn.',
      story:'The shape of your wake keeps right on flying after you’ve stopped.'},
    {name:'The folded corner',path:[[34,52],[169,52],[192,84],[154,136],[45,143],[79,107],[145,86]],wind:92,swing:94,gold:30,
      patches:[[159,71,14,-1],[99,66,14,1],[92,122,13,-1],[51,108,11,1]],
      floats:[[114,57,28,16,7],[119,120,39,3,6],[50,98,10,29,6]],
      tip:'The owls leave little pockets of still water. Let them pass before you cross.',
      story:'The librarian holds up a card marked Shhh. Under it is another card marked Again.'},
    {name:'Where the water ends',path:[[112,148],[53,123],[77,53],[154,52],[180,128],[44,73],[182,78],[110,109]],wind:325,swing:118,gold:43,
      patches:[[95,87,13,-1],[160,109,12,-1],[118,64,13,1],[87,123,12,1]],
      floats:[[117,82,57,0,7],[132,99,0,49,6],[76,106,17,22,6]],
      tip:'The wind goes all the way around. The middle of the course is quicker on the second pass.',
      story:'You get to the last line. There isn’t anybody on the other side. Then a whale opens one eye.'}
  ];
  const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
  const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y);
  const angle=(p,q)=>Math.atan2(q.y-p.y,q.x-p.x);
  const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v));
  const mark=([x,y])=>({x,y});
  const chars='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  // One trail, no more than 192 characters. Targeting does not rely on
  // this picture, so old or abbreviated trails cannot alter the result.
  const sample=p=>chars[clamp(Math.round(p.x/4),0,63)]+chars[clamp(Math.round(p.y/3),0,63)];
  function ghost(path,t){
    const k=Math.floor(t*2)*2;
    if(typeof path!=='string'||k+1>=path.length)return;
    const pos=j=>({x:4*chars.indexOf(path[j]),y:3*chars.indexOf(path[j+1])});
    const a=pos(k),b=k+3<path.length?pos(k+2):a,u=t*2-k*.5;
    return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u};
  }
  function model(i,quiet=false,shadow=''){
    const c=courses[i];
    const path=[...c.path.slice(1),c.path[0]].map(mark),boat=mark(c.path[0]);
    const theta=angle(boat,path[0]);
    return {i,c,boat,path,theta,t:0,step:0,turn:0,quiet,leg:0,sail:true,heading:theta,
      target:null,vx:0,vy:0,active:false,finished:false,paused:false,wind:c.wind*Math.PI/180,
      wake:[],delay:0,splash:0,hit:0,boost:false,slow:false,shadow,trail:sample(boat)};
  }
  function drift(sim,k){
    const [x,y,dx,dy,r]=sim.c.floats[k],t=sim.t*(.74+k*.08)+2.2*k;
    return {x:x+dx*Math.sin(t),y:y+dy*Math.cos(t*.93),r};
  }
  function aim(sim,x,y){
    sim.target={x:clamp(x,10,214),y:clamp(y,32,156)};
    sim.active=true;
  }
  function steer(sim,x,y){
    sim.target=null;sim.heading=Math.atan2(y,x);sim.active=true;
  }
  // Longitudinal sail thrust, drag, a little crosswind leeway and
  // finite turning speed. The crew paddles through a headwind. There is
  // always a way out of a shoal. Nothing throws away a completed mark.
  function move(sim){
    if(sim.paused||sim.finished||(!sim.active&&(sim.quiet||!sim.step)))return;
    const p=sim.boat,c=sim.c,dt=step;
    sim.t=++sim.step*dt;
    sim.delay=Math.max(0,sim.delay-dt);
    sim.splash=Math.max(0,sim.splash-dt);
    const wave=sim.t*.33+sim.i;
    sim.wind=(c.wind+c.swing*(.73*Math.sin(wave)+.27*Math.cos(wave*2.3)))*Math.PI/180;
    sim.boost=false;sim.slow=false;
    for(const [x,y,r,d] of c.patches)if(Math.hypot(p.x-x,p.y-y)<r){
      if(d<0)sim.slow=true;else sim.boost=true;
    }
    if(!sim.active){
      if(sim.step%30===0&&sim.trail.length<192)sim.trail+=sample(p);
      return;
    }
    for(let j=0;j<c.floats.length;j++){
      const b=drift(sim,j);
      if(dist(p,b)<b.r+4&&sim.splash===0){sim.splash=1.18;sim.hit++;sim.vx*=.48;sim.vy*=.48;}
    }
    const q=sim.target;
    if(q)sim.heading=angle(p,q);
    const delta=wrap(sim.heading-sim.theta),reef=!sim.sail;
    sim.turn+=(clamp(delta*(reef?8:5),reef?-7:-4.8,reef?7:4.8)-sim.turn)*(reef?17:10)*dt;
    sim.theta=wrap(sim.theta+sim.turn*dt);
    const along=Math.cos(sim.wind-sim.theta),across=Math.sin(sim.wind-sim.theta);
    const trim=reef?.78+.13*along:.71+.32*along+.15*Math.abs(across);
    const drive=trim*(reef?22:32)*(sim.slow?.57:sim.boost?1.45:1)*(sim.splash>.55?.5:1);
    const speed=drive*Math.max(.16,(1+Math.cos(delta))*.5)*(q?clamp(dist(p,q)/13,.22,1):1);
    const driftSpeed=across*(reef?.35:1.45),h=Math.cos(sim.theta),v=Math.sin(sim.theta);
    sim.vx+=(speed*h-driftSpeed*v-sim.vx)*(reef?8:4.5)*dt;
    sim.vy+=(speed*v+driftSpeed*h-sim.vy)*(reef?8:4.5)*dt;
    p.x=clamp(p.x+sim.vx*dt,9,215);p.y=clamp(p.y+sim.vy*dt,31,157);
    if(sim.step%3===0){
      sim.wake.push({x:p.x,y:p.y,theta:sim.theta});
      if(sim.wake.length>18)sim.wake.shift();
    }
    if(sim.step%30===0&&sim.trail.length<192)sim.trail+=sample(p);
    const goal=sim.path[sim.leg];
    if(dist(p,goal)<=11){
      sim.leg++;sim.delay=.65;
      if(sim.leg===sim.path.length){sim.finished=true;sim.active=false;}
      if(q&&dist(q,goal)<=13){sim.active=false;sim.target=null;}
    }
    if(q&&dist(p,q)<=2)sim.active=false;
  }
  function advance(sim,x,y){
    // Choose a point in the step-by-step version. Stop at the chosen
    // point or at a mark. Advancing is bounded even if a hand taps the edge.
    aim(sim,x,y);const before=sim.leg;
    for(let j=0;j<2800&&sim.active&&sim.leg===before;j++)move(sim);
    sim.active=false;
  }
  function score(sim){
    return Math.round(sim.t*10);
  }

  const ink='#231e42',blue='#2a4385',berry='#8d2743',red='#e13540',white='#fff8da',peach='#f99b65',
    sun='#ffdf69',green='#4bb38c',foam='#9ef1df',sea='#277d9d',lilac='#ceadff',pink='#ff9299';
  const stamp=v=>Math.floor(v/10)+'.'+v%10+' s';
  function obstacle(a,k,x,y,n){
    const {e,r,f,line,box}=a;
    e(x,y+3,10,4,ink+'73');
    if(k===1){
      for(let j=-1;j<=1;j++)r(x+4*j+(n%4<2?0:1),y-3,1,8,lilac);
      e(x,y-5,7,6,ink);e(x,y-6,6,5,pink);r(x-6,y-3,13,2,lilac);r(x-3,y-8,4,2,white);
    }else if(k===2||k===6){
      const v=Math.round(3*Math.cos(n/4));
      f([[x-13,y-5+v],[x,y-3],[x+13,y-5+v],[x,y+4]],ink);
      f([[x-10,y-5+v],[x,y-4],[x+10,y-5+v],[x,y+2]],lilac);
      e(x,y-3,4,4,ink);for(const j of [-2,2])r(x+j,y-4,1,1,sun);
    }else if(k===3){
      e(x,y,8,4,ink);e(x,y-1,7,4,green);A().daisy(a,x-1,y-4);
    }else if(k===5){
      for(let j=0;j<6;j++){const v=y+Math.floor(2*Math.sin(n/4+j));e(x-5+j*2,v,3,3,peach);r(x-5+j*2,v-1,1,2,red);}
    }else{
      const c=k===7?blue:peach;
      e(x,y-1,8,5,ink);e(x,y-2,7,4,c);
      f([[x+5,y],[x+11,y-6],[x+10,y+4]],c);
      r(x-4,y-3,2,2,ink);r(x-4,y+1,7,1,white);
      if(k===7)r(x,y-8,1,3,white);
    }
  }
  function boat(a,p,theta,reef,n,ghost=false){
    const {e,r,f,line}=a;
    const x=p.x,y=p.y,co=Math.cos(theta),si=Math.sin(theta);
    const at=(dx,dy)=>[x+dx*co-dy*si,y+dx*si+dy*co];
    if(ghost){
      e(x,y,7,5,foam+'5b');e(x,y,5,4,white+'63');r(x-2,y-1,5,1,white);return;
    }
    const rsz=reef?6:8;
    e(x,y+2,rsz+2,7,ink+'7d');e(x,y,rsz+1,6,ink);e(x,y,rsz,5,red);
    f([at(-1,0),at(-rsz,rsz-2),at(-rsz+1,1)],berry);
    f([at(-1,0),at(rsz,rsz-3),at(rsz,-1)],peach);
    line(x,y,...at(rsz+2,0),white);
    for(let j=0;j<3;j++){
      const [u,v]=at(j===0?3:-3,j===0?0:j===1?-3:3);
      e(u,v-2,2,2,ink);r(u-1,v-2,2,2,j===1?peach:white);
    }
    if(!reef){line(x,y-4,x,y-11,ink);r(x+1,y-11,4,3,sun);}
  }
  function background(a,i){
    const {r,e,line,f}=a,[low,base,body,bright]=A().palette(i,false);
    const hash=(x,y)=>FarmArt.noise(x,y);
    r(0,0,W,H,base);
    for(let j=0;j<95;j++){
      const x=hash(i,j)%W,y=hash(j,1)%H;
      e(x,y,10+hash(j,i)%28,4+j%7,j%3?body+'50':low+'73');
    }
    for(let j=0;j<220;j++){
      const x=hash(j,7)%W,y=hash(j,13)%H;
      r(x,y,2+j%7,1,j%3?body:bright);
    }
    for(let x=0;x<W+12;x+=8){
      const v=hash(x,8)%10;
      e(x,180,14,7+v,low);e(x,183,10,7+v,bright);
      e(x,185,12,5+v,white);
    }
    const c=courses[i],path=c.path;
    for(let j=0;j<path.length;j++){
      const [x,y]=path[j],[u,v]=path[(j+1)%path.length];
      const length=Math.hypot(x-u,y-v);
      for(let l=0;l<length;l+=6)r(x+l*(u-x)/length,y+l*(v-y)/length,3,1,white+'87');
    }
    for(const [x,y,z,m] of c.patches){
      e(x,y,z,z,m>0?sun+'62':red+'61');e(x,y,z-4,z-4,m>0?sun+'58':ink+'42');
      for(let j=0;j<18;j++){
        const u=x+Math.sin(j*2.4)*z*.7,v=y+Math.cos(j*1.87)*z*.7;
        if(m>0)r(u,v,3,1,sun);else e(u,v,1,1,pink);
      }
    }
  }
  function draw(a,s,n=0,base){
    const {r,e,box,text}=a;
    if(base)a.d.drawImage(base,0,0);else background(a,s.i);
    for(const [x,y,z,m] of s.c.patches){
      if(m>0)for(let j=0;j<3;j++){
        const phase=n*.04+j*tau/3;
        A().star(a,x+Math.sin(phase)*z*.6,y+Math.cos(phase)*z*.6,white,2);
      }
    }
    for(let j=0;j<s.c.floats.length;j++){
      const b=drift(s,j);
      obstacle(a,s.i,b.x,b.y,n);
    }
    for(let j=0;j<s.path.length;j++){
      const {x,y}=s.path[j],next=j===s.leg,done=j<s.leg;
      if(next){e(x,y,13,13,white+'74');e(x,y,11,11,sun+'98');}
      if(j===s.path.length-1){
        r(x+4,y-11,1,10,ink);box(x+4,y-15,9,6,white,ink);
        for(let i=0;i<4;i++)r(x+5+i*2,y-14+(i%2)*2,1,2,ink);
      }
      e(x,y,7,7,ink);e(x,y,6,6,done?green:next?sun:blue);
      if(done){r(x-2,y-1,1,3,white);r(x-1,y+2,1,1,white);r(x,y,2,2,white);r(x+2,y-2,1,2,white);}
      else text(x,y-2,String(j+1),next?ink:white);
      if(next)A().arrow(a,x,y-14,Math.PI*.5,sun);
    }
    for(let j=0;j<s.wake.length;j++){
      const p=s.wake[j],e=1+(18-j)*.29;
      for(const d of [-1,1])r(p.x+d*Math.sin(p.theta)*e,p.y+d*Math.cos(p.theta)*e,j<8?1:3,1,j<8?foam:white);
    }
    const old=ghost(s.shadow,s.t);
    if(old)boat(a,old,0,false,n,true);
    if(s.target&&s.active)A().star(a,s.target.x,s.target.y,white,3);
    boat(a,s.boat,s.theta,!s.sail,n);
    if(s.active)A().arrow(a,s.boat.x+13*Math.cos(s.theta),s.boat.y+13*Math.sin(s.theta),s.theta,white);
    if(s.splash>.4)for(let j=0;j<6;j++)A().star(a,s.boat.x+13*Math.sin(j),s.boat.y+12*Math.cos(j),pink);
    box(0,0,W,20,ink,ink);
    A().arrow(a,13,10,s.wind,foam);text(43,8,'WIND',foam);
    text(97,8,s.finished?'HOME':String(s.leg+1)+' OF '+s.path.length,sun);
    text(150,8,s.paused?'PAUSE':s.slow?'LEE':s.boost?'LIFT':s.sail?'FULL':'REEF',white);
    if(s.quiet)text(198,8,'CALM',white);
    else{
      const t=score(s);
      text(193,8,String(Math.floor(t/10)).padStart(2,'0'),white);
      r(201,12,1,1,white);text(205,8,String(t%10),white);
    }
    if(s.paused){
      box(55,78,114,30,blue,ink,sun);
      text(112,88,'PAUSED',white,2);
    }
  }

  const pic=(i,label)=>({label,height:H,paint:(a,n)=>draw(a,model(i),n)});
  function open(i){
    const g=G(),s=g.state();
    if(!Number.isInteger(i)||i<0||i>g.limit())i=Math.min(g.limit(),FarmSky.port());
    const c=courses[i],best=s.times?.[i],won=g.have('cups',i);
    const prize=best&&best<=10*c.gold;
    const old=best?'Personal best · '+stamp(best)+(prize?' · Gold':''):'';
    g.panel('The Umbrella Cup',pic(i,c.name+'. Follow the numbered buoys, starting with 1.'),[
      c.tip,won?c.story:'Tap the water to steer through each number in turn. The checkered buoy brings you home.',
      old
    ],[
      ['Race the wind',()=>play(i,false),'race',c.gold+' seconds for gold · no time limit'],
      ['One leg at a time',()=>play(i,true),'lesson','Sail the course without a clock'],
      ['How to sail',()=>explain(i),'about'],
      ['Other courses',()=>roster(i),'courses'],
      won&&[s.pennant===i?'Take down this pennant':'Fly this pennant',()=>{g.write({pennant:s.pennant===i?null:i});open(i);},'pennant'],
      g.chartRow,g.done
    ],(i+1)+' · '+c.name+' · '+g.name(i),'updraft',200);
  }
  function roster(i){
    const g=G(),s=g.state();
    const n=courses.filter((_,j)=>g.have('cups',j)).length;
    g.panel('Eight ribbons',{label:'Eight ports on a rising tide.',paint:(a,n)=>A().atlas(a,n,i,g.limit(),s)},[
      n===8?'The wind turns every flag at once. For a moment they form a red stairway back to the wash house.':
        'At each port they cut a ribbon from the sail of the boat that got there first. Finish either way to take one home.'
    ],[
      ...courses.map((c,j)=>j<=g.limit()&&[c.name,()=>open(j),'course'+j,
        g.name(j)+(s.times?.[j]?' · '+stamp(s.times[j]):g.have('cups',j)?' · Pennant':'')]),
      g.chartRow,g.done
    ],n+' of 8 pennants','updraft',180);
  }
  function explain(i){
    const g=G();
    g.panel('Taking the tiller',pic(i,'The numbered buoys. The wind arrow is at top left.'),[
      'Tap or drag anywhere on the water to set your course. You can also use the arrow keys to point the boat. The little white arrow is your bow.',
      'Pass the numbered buoys in order. The yellow buoy is next. Aim for it with the button below the water, or find your own way around.',
      'The wind arrow shows the way the wind blows. Open your sail for speed. Reef it to turn quickly. Your crew paddles against the wind.',
      'Yellow water gives you a lift. Coral water is slow. Brush an animal and you lose a little speed. Nobody gets hurt.',
      'The clock starts on your first move. P pauses, F changes sail, N steers to the next number. Your last record leaves a short, pale wake on that course.'
    ],[['Back to the start',()=>open(i),'back'],g.done],'The step-by-step mode has no timer.','updraft');
  }
  function finish(s){
    const i=s.i,g=G(),q=g.state(),first=!g.have('cups',i),time=score(s);
    const previous=q.times?.[i],record=!s.quiet&&(!previous||time<previous);
    const changes={};
    if(first)changes.pennant=i;
    if(record){
      changes.times={...q.times,[i]:time};
      changes.shadow={i,path:s.trail};
    }
    if(Object.keys(changes).length)g.write(changes);
    if(first)g.claim('cups',i,true);
    if(first&&g.state().cups===255)FarmPage.event('sky-cup','All eight pennants took the wind at once.');
    const next=(i+1)%8;
    const gold=!s.quiet&&time<=s.c.gold*10;
    g.panel(gold?'The gold wind':'Across the line',
      {height:H,label:'Home at the checkered buoy.',paint:(a,n)=>draw(a,s,n)},[
        s.c.story,s.quiet?'A pennant for getting everyone home.':stamp(time)+(record?' · Personal best':'')+(s.hit?'':' · A clean crossing'),
        first?'A small pennant is flying from the umbrella.':''
      ],[
        ['Race again',()=>play(i,false),'again'],
        next<=g.limit()&&['Next · '+courses[next].name,()=>open(next),'next'],
        ['The pennants',()=>roster(i),'courses'],g.chartRow,g.done
      ],s.c.name,'updraft',150);
  }
  function play(i,quiet){
    const q=G().state(),shadow=q.shadow?.i===i&&!quiet?q.shadow.path:'';
    const s=model(i,quiet,shadow);
    const root=FarmPage.show(s.c.name,'<div class="ss-race" data-score="updraft">'+
      FarmPage.canvas(W,H,'Sail the umbrella through the numbered buoys. Use arrow keys or tap the water.')+
      '<div class="ss-readout" role="status" aria-live="polite"></div>'+
      '<div class="ss-deck">'+
        '<button type="button" data-helm="next"></button>'+
        '<button type="button" data-helm="sail">Reef sail</button>'+
        (!quiet?'<button type="button" data-helm="pause">Pause</button>':'')+
      '</div></div>',[
        ['Start over',()=>{stop();play(i,quiet);},'restart'],
        ['Back to the pier',()=>{stop();open(i);},'quit']
      ],'skysea');
    const get=k=>root.querySelector('[data-helm="'+k+'"]'),go=get('next'),trim=get('sail'),pause=get('pause');
    const status=root.querySelector('.ss-readout'),canvas=root.querySelector('.life-pixel');
    const back=Object.assign(document.createElement('canvas'),{width:W,height:H});
    background(FarmPlacesArt.kit(back),i);
    const a=FarmPlacesArt.kit(canvas);
    let request=0,alive=true,last=0,acc=0,n=0,prev=-1,held=null,nowLeg=0;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dialog=root.closest('dialog'),keys=new Set();
    const connected=()=>alive&&root.isConnected&&(!dialog||dialog.open);
    function stop(){
      alive=false;keys.clear();
      if(request)cancelAnimationFrame(request);
      window.removeEventListener('blur',blur);
      document.removeEventListener('visibilitychange',out);
    }
    function repaint(){
      if(!connected())return;
      if(s.leg!==nowLeg){
        nowLeg=s.leg;
        FarmScore.phrase([(nowLeg+1)%5],false);
      }
      if(s.finished){stop();finish(s);return;}
      if(prev!==s.leg){
        prev=s.leg;
        go.textContent=(quiet?'Sail to ':'Aim for ')+(s.leg+1);
      }
      const blocked=s.paused;
      go.disabled=trim.disabled=blocked;
      const line=s.paused?'Paused. Your place is safe.':quiet?'Choose a point or sail to buoy '+(s.leg+1)+'.':
        !s.step?'Tap the water or use arrows to start.':
        'Buoy '+(s.leg+1)+' of '+s.path.length+' · '+(s.sail?'Full sail':'Reefed')+(s.active?'':' · Set a course');
      if(status.textContent!==line)status.textContent=line;
      draw(a,s,reduced?0:n,back);
    }
    function toggle(){
      if(quiet||!connected())return;
      s.paused=!s.paused;keys.clear();last=0;acc=0;
      pause.textContent=s.paused?'Resume':'Pause';
      repaint();
    }
    const blur=()=>{if(connected()&&!s.paused&&s.step>0)toggle();};
    const out=()=>{if(document.hidden)blur();};
    function frame(ts){
      if(!connected()){stop();return;}
      if(!s.paused&&(s.step||s.active)){
        const dt=last?(ts-last)/1000:0;
        if(dt>.65&&s.step)toggle();
        else{
          acc+=Math.min(.2,dt);
          while(acc>=step){move(s);acc-=step;}
          n=Math.floor(s.t*12);
          repaint();
        }
      }
      last=ts;
      if(alive)request=requestAnimationFrame(frame);
    }
    function direct(x,y){
      if(s.paused||!connected())return;
      const next=s.path[s.leg];
      if(Math.hypot(x-next.x,y-next.y)<=15){x=next.x;y=next.y;}
      if(quiet)advance(s,x,y);else aim(s,x,y);
      repaint();
    }
    function pointer(e){
      if(!connected()||s.paused)return;
      const r=canvas.getBoundingClientRect();
      direct((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height);
    }
    canvas.tabIndex=0;
    canvas.onpointerdown=e=>{
      if(e.button!==0)return;
      e.preventDefault();canvas.focus({preventScroll:true});
      held=e.pointerId;canvas.setPointerCapture?.(held);pointer(e);
    };
    canvas.onpointermove=e=>{if(!quiet&&held===e.pointerId)pointer(e);};
    canvas.onpointerup=canvas.onpointercancel=()=>held=null;
    trim.onclick=()=>{
      s.sail=!s.sail;trim.textContent=s.sail?'Reef sail':'Full sail';repaint();
    };
    go.onclick=()=>{const p=s.path[s.leg];direct(p.x,p.y);};
    if(pause)pause.onclick=toggle;
    const arrows={ArrowRight:[1,0],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowUp:[0,-1]};
    function turn(){
      let x=0,y=0;
      for(const key of keys){x+=arrows[key][0];y+=arrows[key][1];}
      if(!x&&!y)return;
      if(quiet)direct(s.boat.x+x*16,s.boat.y+y*16);
      else steer(s,x,y);
    }
    root.addEventListener('keydown',e=>{
      if(!connected()||e.ctrlKey||e.altKey||e.metaKey)return;
      const k=e.key.toLowerCase();
      if(k==='p'&&!e.repeat){e.preventDefault();toggle();return;}
      if(s.paused)return;
      if(arrows[e.key]){
        e.preventDefault();keys.add(e.key);if(!e.repeat||quiet)turn();
      }else if(!e.repeat&&(k==='n'||k==='f')){
        e.preventDefault();if(k==='n')go.onclick();else trim.onclick();
      }
    });
    root.addEventListener('keyup',e=>{
      if(arrows[e.key]){keys.delete(e.key);if(!quiet&&!s.paused)turn();}
    });
    if(!quiet){
      window.addEventListener('blur',blur);
      document.addEventListener('visibilitychange',out);
      request=requestAnimationFrame(frame);
    }
    repaint();canvas.focus({preventScroll:true});
  }
  FarmLife.register({'sea-cup':()=>open()});
  return {open};
})();
