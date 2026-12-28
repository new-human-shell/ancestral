/* Two people leaving a bright restaurant. Moving along the street never
   spends another minute of the visit. The person beside you can stop to
   look at the same thing and talk, or walk the whole way in silence. */
'use strict';
window.FarmBoothLane=(()=>{
  const A=FarmBoothArt;
  const {ink,night,lake,tile,sky,mist,pine,leaf,sage,plum,red,rose,wood,cedar,flax,gold,lemon,cream,sun,paper,slate}=A.colors;
  const noise=FarmArt.noise;
  const w=1024,h=267;
  const places=[
    ['receipt','The glowing sign',57,120,96,88],
    ['puddle','Water on the brick',181,216,82,19],
    ['bus','The last bus',308,120,107,70],
    ['shop','A light in the back',459,120,124,92],
    ['middle','Halfway',572,225,84,41],
    ['tree','A low branch',717,121,101,90],
    ['porch','A kitchen window',862,120,100,75],
    ['home','Go in quietly',989,125,65,90]
  ];
  function tree(a,x,y,s){
    const {r,e,line}=a;
    e(x,y,44*s,6*s,'#2019377f');r(x-4*s,y-45*s,9*s,46*s,ink);
    r(x-3*s,y-38*s,2*s,37*s,wood);
    for(let j=0;j<6;j++){
      const u=x+(j*15-37)*s,v=y-(40+noise(j,44)%30)*s;
      line(x,y-25*s,u,v,ink,4*s);
      e(u,v,17*s,18*s,ink);e(u,v-4*s,15*s,14*s,pine);
      e(u+4*s,v-11*s,9*s,9*s,leaf);
      for(let i=0;i<9;i++){
        const dx=noise(i,x+j)%34-18,dy=noise(i,j+y)%21-11;
        r(u+dx*s,v+(dy-7)*s,4*s,2*s,i%3?pine:leaf);
      }
    }
  }
  function windowLight(a,x,y,w,h,light=true){
    const {box,r,line}=a;
    box(x,y,w,h,light?flax:lake,ink,sky);
    if(light){
      r(x+2,y+2,w-4,h-5,lemon);r(x+3,y+h-12,w-6,8,gold);
      r(x+2,y+2,4,h-4,cedar);r(x+w-6,y+2,4,h-4,cedar);
    }
    line(x+7,y+h-8,x+12,y+5,light?cream:sky,2);
    r(x+w/2-1,y,2,h,ink);r(x,y+9,w,2,ink);
    r(x-1,y+h,w+2,2,paper);
  }
  function cafe(a){
    const {box,r,f,e}=a;
    box(-11,43,125,78,sky,ink,cream);
    f([[-11,63],[55,13],[121,63],[112,63],[55,33],[0,63]],lake);
    f([[4,60],[55,29],[107,60]],mist);
    a.line(-14,64,54,13,ink,3);a.line(54,13,121,64,ink,3);
    box(24,39,64,24,lake,ink,mist);a.text(56,45,'IHOP',cream,2);
    for(const x of [0,40,80])windowLight(a,x,72,33,37);
    r(0,113,115,5,plum);r(0,113,115,1,rose);
    r(9,95,16,4,wood);r(17,84,3,11,wood);
    e(18,84,5,3,cream);
    for(const x of [18,91])e(x,91,24,19,'#ffcb4621');
  }
  function shelter(a){
    const {r,e,box}=a;
    for(let j=0;j<3;j++){
      const x=257+j*35;
      box(x,65,34,48,'#4356849a',ink,mist);
      a.line(x+13,100,x+26,69,'#b6e4fa5c',2);
    }
    box(250,57,119,11,leaf,ink,mist);box(264,50,90,12,pine,ink,sky);
    a.text(309,54,'STATION ROW',cream);
    for(const x of [256,358]){
      r(x,69,4,51,ink);r(x+1,69,1,51,sky);
    }
    box(272,78,22,20,cream,wood);
    for(let j=0;j<4;j++)r(275,81+4*j,13,2,wood);
    FarmLoopArt.seat(a,319,113,pine);
    box(365,71,17,26,plum,ink,gold);a.text(373,81,'14',lemon);
    r(372,97,3,21,plum);
  }
  function shop(a){
    const {r,box,e}=a;
    box(396,36,131,84,wood,ink,cedar);
    for(let i=0;i<13;i++)r(396+10*i,36,2,84,plum);
    box(390,29,142,17,ink,plum,cedar);a.text(461,35,'THE LITTLE PRESS',cream);
    for(let i=0;i<7;i++){
      const x=396+i*18,c=i%2?red:paper;
      r(x,48,18,15,c);e(x+9,61,9,6,c);
    }
    for(let i=0;i<3;i++)windowLight(a,406+i*36,70,35,36,i===2);
    r(399,110,125,8,plum);
    for(let j=0;j<3;j++)FarmNoonArt.stack(a,422+j*28,108,1+j);
    box(482,89,27,11,slate,ink,cream);a.text(495,92,'LATE',cream);
  }
  function home(a){
    const {r,f,e,box,line}=a;
    box(803,52,235,67,plum,ink,rose);
    for(let i=0;i<9;i++)r(803,52+7*i,240,6,wood);
    f([[787,62],[853,11],[922,62]],ink);
    f([[796,58],[853,17],[913,58]],cedar);
    for(let j=0;j<8;j++)r(850-j*6,24+j*4,7+12*j,1,wood);
    r(909,17,126,43,tile);r(908,10,124,9,ink);
    for(let j=0;j<8;j++)r(910,17+5*j,130,2,slate);
    r(803,57,236,8,ink);
    windowLight(a,823,70,63,37);
    windowLight(a,904,70,29,36,false);
    box(957,66,43,54,cedar,ink,gold);
    box(961,71,35,44,wood,plum,flax);
    r(966,90,3,3,lemon);r(962,115,33,2,sun);
    e(944,79,12,12,'#ffdb8844');e(944,79,3,4,lemon);
    r(941,74,7,2,ink);
    for(let j=0;j<3;j++)box(951-3*j,116+4*j,56+j*6,5,j===2?plum:cedar,ink,flax);
    a.text(939,44,'HOME',lemon);
    for(let j=0;j<5;j++){
      const x=811+j*13;
      r(x,109,4,9,pine);e(x,109,7,5,leaf);
    }
  }
  function lamp(a,x,y){
    const {r,f,e,box}=a;
    r(x-2,y-97,5,99,ink);r(x-1,y-97,1,98,tile);
    r(x-11,y-92,23,4,ink);
    box(x-7,y-91,15,15,cream,ink,sun);
    r(x-1,y-91,2,14,wood);
    f([[x-12,y-91],[x,y-103],[x+12,y-91]],ink);
    e(x,y-84,18,18,'#ffae5824');
    f([[x-7,y-78],[x+7,y-78],[x+55,y+29],[x-55,y+29]],'#ffd78119');
    e(x,y+29,57,8,'#ffca612f');
  }
  function still(a,rain){
    const {r,e,f,line,box}=a;
    a.horizon(88,true);
    for(let i=0;i<65;i++){
      const x=i*16,y=38+noise(i,76)%33;
      r(x,y,17,101-y,lake);
      for(let j=0;j<4;j++)r(x+3+8*(j%2),y+4+Math.floor(j/2)*9,4,5,noise(i,j)%5?night:flax);
    }
    r(0,92,w,h,night);r(0,112,w,53,lake);
    for(let i=0;i<7;i++)for(let j=0;j<38;j++){
      const x=28*j-(i%2)*14,y=121+i*10;
      r(x,y,27,9,[tile,slate,lake][noise(i,j)%3]);r(x,y,27,1,'#7d8ba145');
    }
    r(0,193,w,75,lake);r(0,194,w,2,sky);r(0,197,w,2,slate);
    for(let i=0;i<27;i++)r(7+i*39,247,21,2,sky);
    for(let i=0;i<90;i++)r(noise(i,75)%w,126+noise(i,6)%108,4+noise(i,3)%9,1,'#82b8ea36');
    for(const x of [155,209,387,542,622,740,780])tree(a,x,111,.79);
    cafe(a);shelter(a);shop(a);tree(a,716,118,1.15);home(a);
    for(const x of [121,240,401,560,688,800,942])lamp(a,x,115);
    box(534,200,77,17,plum,ink,cedar);box(531,214,83,8,wood,ink,flax);
    r(535,221,3,6,ink);r(606,221,3,6,ink);
    for(const x of [558,579,596])r(x,202,1,12,wood);
    e(181,216,39,8,sky);e(175,213,23,4,lake);
    for(let j=0;j<5;j++)r(183+noise(j,41)%5,210+j*3,7,1,flax);
    r(181,211,6,3,lemon);
    for(const x of [118,307,496,685,874]){
      r(x,181,25,1,'#c6d6e659');f([[x+20,179],[x+25,181],[x+20,184]],'#dee2e699');
    }
    r(0,0,w,h,rain?'#1a194323':'#20213d17');
  }
  function make(id,t){
    const ticket=FarmBooth.eligible()?FarmBooth.current():null,rain=ticket?.rain!==false;
    const canvas=Object.assign(document.createElement('canvas'),{width:w,height:h});
    still(FarmPlacesArt.kit(canvas),rain);
    const targets=[],blocks=[];
    function exit(){
      return {kind:'portal',id:'exit',to:'ihop',x:16,y:163,dir:'left',label:'Back inside IHOP',
        arrival:{x:51,y:160},hitbox:{x:0,y:131,w:28,h:57}};
    }
    targets.push(exit());
    for(const [key,label,x,y,width,height] of places){
      const top=y<200;
      const box={x:x-width/2,y:y-height,w:width,h:height};
      if(key!=='puddle')blocks.push({x:box.x,y:y-17,w:width,h:17});
      targets.push({kind:'look',id:key,label,x,y:top?y+9:y-height+6,hitbox:box,booth:key});
    }
    const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const visible=quiet?0:1;
    const seats=[{x:60,y:145,face:'right',fixed:true}];
    const marks=['receipt','puddle','bus','shop','middle','tree','porch','home'];
    let destination=0;
    const say=[
      'You have your charger?','Look down for a second.','That one goes all the way around.',
      'Still there.','Can we sit for a minute?','Duck.','She left it on.','I’ve got the key.'
    ];
    function stepActor(person,{player,dt,clock,pathTo,travel,animate,dist,note}){
      if(!person.person.booth)return false;
      // There is always a free strip from the restaurant to the porch.
      const x=Math.max(31,Math.min(w-32,player.x+(player.x<90?9:-10)));
      const y=Math.min(181,Math.max(137,player.y+(player.y>166?-12:10)));
      const far=dist(person,player)>28;
      if(dist(player,person)>12&&Math.hypot(person.x-x,person.y-y)>1){
        let d=travel(person,x,y,dt*(far?97:69),true);
        if(d<.01&&far){
          const goal={x,y};
          if(!person.extra?.length||clock>(person.renew||0)){
            person.extra=pathTo(goal,null,person);person.renew=clock+.42;
          }
          const p=person.extra?.[0];
          if(p){
            d=travel(person,p.x,p.y,dt*84,true);
            if(dist(person,p)<.1||d<.01)person.extra.shift();
          }
        }
        animate(person,d);
      }else{
        animate(person,0);
        if(!player.walking)person.face=person.x>player.x?'left':'right';
      }
      if(destination<places.length&&player.x>=places[destination][2]-22){
        if(!ticket?.quiet&&!ticket?.stops?.includes(marks[destination]))note('Ramya · '+say[destination],1.65);
        destination++;
      }
      return true;
    }
    function paint(d,p,time,now,sprites){
      const n=Math.floor(visible*time*14);
      d.drawImage(canvas,0,0);
      if(!quiet){
        const x=(n*4)%(w+143)-68;
        const a=FarmPlacesArt.kit(d.canvas);
        if(n%250<65&&x>0){
          const u=990-((n*2.3)%180);
          p.rect(u,231,29,2,sky);p.rect(u+12,236,13,1,mist);
        }
        if(x<1085)FarmLoopArt.smallCar(a,x,259,red);
        p.rect(462+Math.sin(n/19)*3,87,3,16,wood);
        if(n%17<14)p.rect(36,57,42,1,lemon);
        if(n%67<48)p.rect(976,115,18,2,cream);
        if(n%140>82){
          p.ellipse(871,86,5,6,plum);p.rect(865,91,12,11,plum);
        }
      }
      if(rain)sprites.push({y:h+1,draw:()=>{
        for(let j=0;j<(quiet?120:302);j++){
          const v=(noise(j,6)+n*5)%h,u=(noise(j,4)+w-(n*2)%w)%w;
          p.rect(u,v,1,3,'#bedbfe7a');p.rect(u-1,v+3,1,2,'#9ecff773');
        }
        if(!quiet)for(let j=0;j<42;j++){
          const u=noise(j,7)%w,v=133+noise(j,48)%116;
          if((j+n)%8<2)p.rect(u,v,4,1,'#cbe1f86b');
        }
      }});
    }
    return {name:'On the way home',w,h,targets,blocks,seats,spots:{},
      bounds:{x:6,y:116,w:w-12,h:114},spawn:targets[0].arrival,paint,stepActor};
  }
  function locals(id,t,local){
    if(!FarmBooth.eligible()||FarmBooth.current()?.phase!=='lane')return [];
    const p=local('booth-ramya','Ramya',34,'Female','ramya');
    return [Object.assign(p,{booth:'ramya'})];
  }
  return {make,locals,places};
})();
