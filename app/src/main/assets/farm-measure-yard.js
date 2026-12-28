/* Nine rooms around a tiled courtyard. The actual adjacent-room doors
   make the graph used in the night porter's walk. A lower pool is behind
   the last ticket. The floors in this file do not advance any clocks. */
'use strict';
window.FarmMeasureYard=(()=>{
  const S=FarmMeasureState,H=FarmMeasureHand,M=FarmMeasureMachines,C=FarmMeasureCast;
  const A=FarmMeasureArt,T=FarmMeasureBell,W=FarmMeasureBath,N=FarmArt.noise;
  const {black,ink,dusk,delft,blue,sea,teal,wave,mint,foam,ice,shine,paper,cream,gold,lemon,peach,orange,red,brick,
    rust,berry,plum,brown,wood,clay,brass,pewter,steel,chalk,mist,violet,rose,grass,sage,leaf,fir,pool,water,slate}=A.palette;
  const w=472,h=336,x=w/2,y=146,side=86,floor=282,mid=208;
  const rect=(u,v,width,height)=>({x:Math.round(u-width/2),y:v-height,w:width,h:height});
  const schemes={
    steps:[clay,wood,paper,red,'#bd7555'],wheels:[sea,pool,foam,mint,'#6299a0'],wash:[brass,rust,cream,brick,'#d28b59'],
    strings:[violet,dusk,rose,gold,'#906b95'],hall:[teal,water,foam,gold,'#598e96'],lift:[blue,delft,mist,peach,'#6586a9'],
    tank:[teal,fir,mint,orange,'#63948b'],wheel:[rust,plum,peach,gold,'#a95f56'],drive:[wood,brown,brass,teal,'#b06a49'],
    below:[sea,pool,ice,wave,'#658bb0']
  };
  const vista=['Two lamps on a bridge','A wheel with very little bicycle','Wind in the sheets','The night service',
    'A page on its way','An old water meter','The smoked glass'];
  const upper={
    hall:[['rack','The seven instruments','TOOLS'],['wall','Wall of good mistakes','CHALK']],
    wheel:[['ride','The midnight wheel','RIDE'],['chimes','Music in the gears','CHIMES']],
    below:[['boats','Fold a ticket','BOATS'],['mirror','The long mirror','MIRROR']]
  };
  const lower={
    hall:[['lab','The workroom','INVENT'],['people','Meet the night shift','PEOPLE']],
    wheel:[['orders','The night orders','ORDERS'],['water','A sound under the floor','BELOW']],
    below:[['free','Take a boat anywhere','DRIFT'],['song','On the other side','SONG']]
  };
  function make(area){
    const s=S.read(),k=area.slice(8),id=S.floor.indexOf(k),i=S.bench(k),t=S.tools[i],all=S.openBath(s);
    if(FarmGame.inspect().area===area){
      if(!s.on){s.on=true;S.write(s);}
      T.ring(s,k);S.visit(s,k);
    }
    const targets=[],blocks=[],seats=[],goods=[],exits=[];
    function look(id,label,u,v,hitbox){
      targets.push({kind:'look',id,label,measure:k,x:u,y:v,hitbox});
    }
    function prop([name,label,tag],u,v,size=111,height=85){
      const item={id:name,label,tag,u,v,width:size,height};
      goods.push(item);blocks.push({...rect(u,v,size-16,13),key:name});
      look(name,label,u,v+8,rect(u,v+1,size,height));
    }
    function portal(to,u,v,dir,width,height,extra=false){
      const dx=dir==='right'?-28:dir==='left'?28:0,dy=dir==='up'?19:dir==='down'?-24:0;
      const hitbox=rect(u,v+(dir==='up'?0:dir==='down'?12:height/2),width,height);
      const info={kind:'portal',id:extra?'roof':to,to:S.room(to),label:(extra?'Roof to ':'')+S.label(to),x:u,y:v,arrival:{x:u+dx,y:v+dy},dir,hitbox};
      targets.push(info);exits.push({...info,key:to,roof:extra});
    }
    if(id>=0){
      if(id%3!==0)portal(S.floor[id-1],16,mid,'left',32,58);
      if(id%3!==2)portal(S.floor[id+1],w-16,mid,'right',32,58);
      if(id>=3)portal(S.floor[id-3],x,y+6,'up',77,84);
      if(id<=5)portal(S.floor[id+3],x,h-12,'down',85,32);
      else if(k==='wheel'&&all)portal('below',x,h-12,'down',85,32);
      else look('book','Back to Burn Math Class',x,h-12,rect(x,h,93,25));
    }else portal('wheel',x,h-12,'down',85,32);
    const roof=T.roof(s,k);
    if(roof)portal(roof,165,y+6,'up',36,47,true);
    const a=t?[['bench',t.lesson,t.short],['window',vista[i],'LOOK']]:upper[k];
    const b=t?t.pair.map((key,p)=>[p?'second':'first',C.name(key)+'   ·   '+FarmMeasureCases.at(i,p+1).name,C.name(key).toUpperCase()]):lower[k];
    const locked=k==='below'&&!all;
    if(locked){
      prop(['water','Fourteen little locks','LOCKS'],x,y);
    }else{
      prop(a[0],side,y,k==='wheel'?131:114,k==='wheel'?135:100);
      prop(a[1],w-side,y,114,100);
      prop(b[0],side,floor,102,57);prop(b[1],w-side,floor,102,57);
    }
    look('key','The hanging key',x,268,rect(x,282,60,52));
    look('map','Plan of the baths',307,288,rect(307,300,43,39));
    look('bell','The closing bell',165,288,rect(165,300,43,39));
    const places=[[-57,-12],[60,-10],[-118,9],[115,10],[-158,-10],[158,-10]];
    C.here(s,k).forEach((key,i)=>{
      const [dx,dy]=places[i],u=x+dx,v=mid+dy,dir=dx<0?1:-1;
      seats.push({x:u,y:v,face:dir<0?'left':'right',
        path:[{x:u,y:v},{x:u+dir*10,y:v-5},{x:u+dir*17,y:v+4},{x:u-7*dir,y:v+7}]});
    });
    const bg=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const paint=build(bg,s,k,goods,exits,locked);
    return {name:S.label(k)+'   ·   '+S.hour(S.watch(s)),w,h,targets,blocks,seats,spots:{},
      bounds:{x:5,y:y-8,w:w-10,h:h-y+4},spawn:{x,y:h-36},paint};
  }

  function tiles(a,s,k){
    const [main,dark,high,accent,base]=schemes[k],{r,e,line,f,box}=a;
    r(0,y-13,w,h-y+13,dark);
    for(let j=0;j<13;j++)for(let i=-1;i<30;i++){
      const u=i*17-2,v=y-12+j*16,col=N(i,j,89)%13;
      const fill=col<3?base:main;
      r(u,v,16,15,fill);
      r(u,v,16,1,'#fee5af48');r(u,v,1,15,'#fee5af48');
      if((i+j)%2===0){
        f([[u+8,v+4],[u+12,v+8],[u+8,v+12],[u+4,v+8]],'#1f245325');
        r(u+7,v+7,2,2,'#ffd4a324');
      }
      if(col===12)r(u+6,v+11,5,1,'#32163536');
    }
    const rail=(u,v,d)=>{
      for(let m=0;m<6;m++){
        const z=u+Math.round((m-2.5)*10);
        line(z,v,z+d*2,v+11,dark,2);
      }
    };
    // The mosaic continues through all four doors. The center is a compass.
    const pave=(u,v,dx,dy)=>{
      const c=(x,y,width,height,col)=>r(u+x*dx+y*dy,v+y*dx+x*dy,width*dx+height*dy,height*dx+width*dy,col);
      c(-15,0,31,13,dark);c(-13,0,27,12,base);c(-12,1,25,10,main);c(-9,1,18,9,base);
      c(-15,1,2,10,high);c(14,1,2,10,high);
    };
    for(let u=2;u<w;u+=13)pave(u,mid,0,1);
    for(let v=y-4;v<h;v+=13)pave(x,v,1,0);
    for(let j=0;j<4;j++){
      const a=33-j*3,b=20-j*2;
      e(x,mid,a,b,[ink,brass,paper,dark][j]);
    }
    for(let j=0;j<8;j++){
      const q=j*A.TAU/8,u=x+Math.round(Math.cos(q)*21),v=mid+Math.round(Math.sin(q)*13);
      line(x,mid,u,v,j%2?main:high,2);
    }
    e(x,mid,6,5,brass);e(x,mid,3,2,lemon);
    for(const v of [y+3,h-9])for(let j=0;j<40;j++){
      if(Math.abs(j*13-x)<47)continue;
      box(j*13-4,v,14,9,j%2?main:high,dark,base);r(j*13+1,v+3,3,3,j%2?high:accent);
    }
    for(const u of [12,w-12]){
      for(const v of [y+17,h-48])rail(u,v,0);
    }
    if(k==='steps'){
      const paths=s.jobs.erin?.choice===1;
      for(let i=0;i<15;i++){
        const u=48+25*i,v=mid-28;
        if(paths)r(u,v-4,25,2,i<8?red:blue);
        e(u,v+(i%2?4:-4),5,2,'#622d3e9e');e(u+5,v+(i%2?4:-4),1,2,'#622d3e9e');
      }
    }
    if(k==='drive'&&s.jobs.vanessa?.choice===0){
      for(let k=0;k<12;k++)for(let j=0;j<2;j++){
        const u=34+k*16,v=242+j*16;
        box(u,v,17,17,(k+j)%2?plum:violet,black,rose);
      }
    }
  }
  function pillar(a,u,v,R,shade=brick){
    const {r,box}=a;
    box(u-6,v-R,13,R,shade,ink,peach);r(u-3,v-R+3,3,R-6,clay);
    for(let j=0;j<4;j++){
      const y=j<2?v-R+j*6:v-(j-1)*6;
      box(u-11+j%2*2,y,23-j%2*4,7,brown,black,brass);
    }
  }
  function hedge(a,x,y,size=1){
    const {e,r,box}=a;
    for(let i=0;i<11;i++){
      const u=x+(N(i,x)%23-11)*size,v=y-(N(i,y)%21+4)*size;
      e(u,v,7*size,6*size,fir);e(u-1,v-2,5*size,5*size,i%3?sage:leaf);
      r(u-3,v-5,5*size,2*size,grass);if(i%5===0)r(u-1,v-3,2*size,2*size,peach);
    }
    box(x-14*size,y-10*size,29*size,11*size,rust,black,orange);
    box(x-16*size,y-12*size,33*size,5*size,clay,ink,paper);
  }
  function pipe(a,u,v,w,h,col=teal){
    const {r,box}=a;
    box(u,v,w,h,col,black,mint);
    if(w>h){
      r(u+1,v+h-3,w-2,2,pool);
      for(let i=u+4;i<u+w-3;i+=29)box(i,v-2,5,h+4,brass,ink,paper);
    }else{
      r(u+w-3,v+1,2,h-2,pool);r(u+2,v+1,1,h-2,mint);
      for(let i=v+4;i<v+h-3;i+=29)box(u-2,i,w+4,5,brass,ink,paper);
    }
  }
  function factory(a,s,k){
    const [main,dark,high,accent]=schemes[k],{r,e,f,line,box,lantern,gear}=a;
    const glass=['hall','lift','wash','tank','drive','below'];
    A.sky(a,s,131,58);A.buildings(a,s,103,0,w,1.28);A.canal(a,s,102,39);
    if(glass.includes(k)){
      for(let i=0;i<5;i++){
        const u=47+i*94;
        r(u-46,0,93,90,'#8ad4dc27');
        for(let j=0;j<4;j++)r(u-34+j*23,6,3,96,ink);
        for(let j=0;j<4;j++)box(u-46,2+j*26,93,4,dark,ink,brass);
        for(let j=0;j<2;j++)line(u-28+j*27,23,u-39+j*27,45,'#f6ffe580',2);
        pillar(a,u-47,134,145,dark);
      }
      box(0,-5,w,18,dark,black,high);
      for(let i=-1;i<39;i++)box(i*13,8,14,7,i%2?main:high,ink,brass);
      box(-1,102,w+3,32,dark,black,main);
    }else{
      for(let u=-34;u<w+64;u+=59){
        box(u,74,9,60,clay,ink,brass);
        line(u+3,95,u+19,75,brown,4);line(u+3,95,u-14,75,brown,4);
        box(u-5,118,19,11,rust,ink,brass);
      }
      box(-1,70,w+2,7,brick,ink,paper);r(0,47,w,1,black);
      if(k!=='wheel')A.tram(a,k==='strings'?280:353,70,k==='steps'?3:2);
      if(k==='steps'){
        A.dome(a,162,49,18);
        A.dome(a,302,39,27,teal);
        r(193,71,86,33,ink);
        const c=paper;
        for(let j=0;j<5;j++)A.arch(a,203+j*17,99,5,23,rust,clay,c);
        for(let j=0;j<3;j++)box(161+j*50,99-j*9,52,12,wood,ink,brass);
      }
      if(k==='wheels'){
        for(let j=0;j<3;j++){
          const u=166+j*65,v=61+j%2*22;
          r(u-18,0,2,v,ink);r(u+18,0,2,v,ink);
          a.bike(u,v,11,j*.23,j===1?teal:orange,true);
          box(u-29,v+11,58,5,wood,ink,brass);
        }
      }
      if(k==='strings'){
        for(let j=0;j<29;j++){
          const u=34+j*15,dy=17+Math.sin(j*.57)*7;
          r(u,0,1,dy,ink);
          if(j%5===0)lantern(u,dy+10,1.22);
          else box(u-2,dy,5,8+(j%4)*6,j%2?brass:steel,black,paper);
        }
      }
    }
    const center=k==='hall';
    if(center||k==='wheel'||k==='below'){
      for(let j=0;j<7;j++){
        const u=149+j*29,v=Math.round(27+8*Math.sin(j*Math.PI/6));
        if(j===0)r(149,v,174,2,black);
        r(u,4,1,v,black);a.lantern(u,v,1.31,!!S.complete(s,j));
        if(j!==6)line(u,v-13,u+29,Math.round(14+8*Math.sin((j+1)*Math.PI/6)),brass);
      }
      if(k==='below'){
        A.canal(a,s,75,62);
        for(let j=0;j<5;j++)r(0,81+j*12,w,1,'#a1efeb6f');
        W.boat(a,247,110,s.bath.colors||0,-1,1.7);
        W.boat(a,186,90,3,1,1.15);W.boat(a,303,98,1,-1,1.26);
      }
    }
    if(k==='drive'||k==='tank'||k==='lift'){
      pipe(a,0,18,w,10,k==='drive'?clay:teal);
      for(let j=0;j<6;j++)pipe(a,31+j*81,29,9,94,k==='drive'?brass:sea);
      if(k==='tank'){
        for(let u=22;u<w;u+=79){
          box(u,40,29,13,teal,ink,mint);
          for(let i=0;i<9;i++)r(u+4+i*3,54,2,49,i%2?wave:foam);
          e(u+15,103,21,5,water);e(u+15,101,17,4,mint);
        }
      }else if(k==='drive'){
        for(let j=0;j<9;j++)gear(25+j*51,63+15*(j%2),24,.31*j,j%3?clay:teal,13,6);
      }else{
        for(const u of [147,325]){
          gear(u,31,17,.2,brass,9,5);
          r(u-13,32,2,82,paper);r(u+13,32,2,82,paper);
          box(u-16,u===147?90:64,33,33,brick,black,peach);
          r(u-12,u===147?94:68,25,22,gold);
          for(let j=0;j<4;j++)line(u-13+j*6,u===147?94:68,u-8+j*6,u===147?116:90,ink);
        }
      }
    }
    if(k==='wash'){
      for(let j=0;j<3;j++){
        const v=42+j*24;
        line(4,v-15,231,v+5,black,2);line(231,v+5,w-3,v-15,black,2);
        for(let i=0;i<20;i++){
          const u=i*24,vv=v-14+Math.round(Math.min(u,w-u)*20/231);
          box(u,vv,17,21,[paper,foam,red,teal][(i+j)%4],brown,cream);r(u+6,vv-3,3,6,brass);
          r(u+2,vv+15,12,2,i%2?teal:rose);
        }
      }
    }
    if(k!=='below')for(let j=0;j<38;j++){
      const u=j*13;
      box(u,125,14,9,j%2?main:dark,ink,j%2?high:accent);
    }
    for(const u of [13,w-13])pillar(a,u,y,103,dark);
    for(const u of [23,w-21])hedge(a,u,y,.78);
    if(k!=='below')for(const u of [166,306])hedge(a,u,140,.87);
  }


  function ticket(a,x,y,size=1,col=cream){
    const {r,box}=a;
    box(x-10*size,y-14*size,21*size,14*size,col,brown,paper);
    for(let i=0;i<3;i++)r(x-7*size,y-10*size+i*2*size,(9+i%2*4)*size,size,steel);
    r(x+4*size,y-10*size,3*size,3*size,red);
  }
  function bell(a,x,y,col=brass,scale=1){
    const {d,r,disk,box,e,line}=a;
    d.save();d.translate(x,y);d.scale(scale,scale);
    disk(0,-17,3,ink,brass);r(-1,-14,3,8,ink);
    e(0,-8,7,7,ink);e(0,-8,6,6,col);r(-6,-8,13,6,col);
    box(-9,-4,19,5,col,ink,lemon);r(-3,-12,2,7,paper);disk(0,1,2,brass,ink);
    d.restore();
  }
  function book(a,x,y,color=brick){
    a.box(x-15,y-13,31,12,color,ink,paper);
    for(let j=0;j<3;j++)a.r(x-11,y-10+j*3,19,1,paper);
    a.r(x+3,y-12,3,15,gold);
  }
  function tubes(a,x,y,n=8){
    for(let j=0;j<n;j++){
      const v=y-(n-j)*4;
      a.box(x+j*6,v,6,y-v+5,[teal,brass,wood][j%3],black,paper);
      a.disk(x+j*6+2,v,2,ink,brass);
    }
  }
  function bench(a,s,k,v){
    const {r,e,f,line,box,board,disk,badge,tag,gear,star,lantern,ring}=a;
    const {id,u:x,v:y}=v,i=S.bench(k),t=S.tools[i],[main,dark,high,accent]=schemes[k];
    if(id==='ride'){
      box(x-64,y-15,129,17,dark,black,brass);e(x,y-10,64,8,ink);
      for(let j=0;j<4;j++)box(x-57+j*35,y-8,11,14,wood,ink,brass);
      return;
    }
    const lockbox=id==='water',u=y-19;
    if(id==='bench'||id==='rack'||id==='wall'||id==='window'||id==='chimes'||id==='mirror'||lockbox){
      box(x-54,y-91,109,74,dark,black,high);
      box(x-49,y-86,99,69,ink,brown,brass);
      for(const p of [-1,1])pillar(a,x+48*p,u,73,dark);
      box(x-59,y-98,118,12,dark,ink,high);
      for(let j=0;j<9;j++)box(x-55+j*12,y-90,12,8,j%2?main:high,brown,j%2?accent:cream);
    }
    e(x,y,60,10,'#1d173b60');
    box(x-49,y-16,99,17,wood,black,clay);
    for(let j=0;j<12;j++)r(x-45+j*8,y-13,5,11,brown);
    box(x-54,y-22,109,8,clay,ink,peach);
    if(id==='bench'){
      A.device(a,i,x,u-3,1.23,false);
      if(s.learn[i])badge(x+36,y-85,i,s.learn[i].glyph);
      for(let j=0;j<2;j++){
        const who=t.pair[j],done=!!s.jobs[who];
        lantern(x+(j?38:-38),u-4,1.22,done);
      }
    }else if(id==='window'){
      e(x,u-27,35,27,water);
      ring(x,u-29,27,brass,2);
      if(i===0){
        A.arch(a,x-5,u,19,42,wood,brass,pool);
        for(let j=0;j<4;j++){
          const v=x-27+j*18;r(v,u-32,2,31,black);lantern(v,u-28);
        }
      }
      if(i===1){
        for(const [v,p] of [[-10,21],[22,9]]){
          const u0=u-p-3;
          ring(x+v,u0,p,black,3);ring(x+v,u0,p-1,brass,2);
          for(let j=0;j<12;j++)line(x+v,u0,...A.ray(x+v,u0,p-2,j*A.TAU/12),steel);
          disk(x+v,u0,2,paper,ink);line(x+v,u0,x-10,u-46,brick,3);
        }
        box(x-13,u-49,18,5,brown,ink,brass);r(x-19,u-53,2,15,black);r(x-24,u-54,11,3,clay);
      }
      if(i===2){
        box(x-27,u-48,55,44,teal,black,foam);ring(x,u-26,17,ink,4);disk(x,u-26,14,pool,brass);
        for(let j=0;j<6;j++){
          const [p,q]=A.ray(x,u-26,8,j*A.TAU/6);
          e(p,q,5,4,[paper,brick,mint][j%3]);
        }
        r(x-19,u-44,8,3,ink);disk(x+16,u-43,2,gold,ink);
      }
      if(i===3){
        box(x-30,u-36,60,34,wood,black,brass);
        for(let j=0;j<8;j++)r(x-26+j*4,u-31,2,25,brown);
        disk(x+14,u-19,9,ink,brass);disk(x+14,u-19,5,teal,brass);
        line(x-12,u-36,x-21,u-61,steel,2);disk(x-21,u-61,2,red,black);
        r(x+4,u-32,19,3,lemon);
      }
      if(i===4){
        ticket(a,x,u-13,1.94);r(x-30,u-3,61,2,brass);
        for(let j=0;j<4;j++)r(x-21+j*14,u-2,2,4,brass);
        line(x-26,u-45,x+21,u-11,peach);line(x-21,u-10,x+27,u-48,foam);
      }
      if(i===5){
        disk(x,u-29,23,brass,black);disk(x,u-29,20,cream,ink);
        for(let j=0;j<11;j++)line(...A.ray(x,u-29,14,j*.3+Math.PI),...A.ray(x,u-29,19,j*.3+Math.PI),ink);
        line(x,u-29,x+8,u-43,brick,2);disk(x,u-29,3,gold,ink);
        box(x-9,u-23,19,8,ink,brown);a.text(x,u-21,'00',gold);
      }
      if(i===6){
        gear(x-8,u-21,17,.1,brass,12,6);gear(x+7,u-45,11,.2,clay,8,4);
        box(x-28,u-52,55,52,'#29243d75',black,mist);
        line(x-18,u-30,x-7,u-47,'#d2d4ec80',2);line(x-16,u-21,x,u-44,'#d2d4ec80',2);
      }
    }else if(id==='rack'||id==='wall'){
      const rack=id==='rack';
      box(x-39,u-55,79,52,wood,black,brass);
      box(x-36,u-52,73,46,rack?ink:fir,black,brass);
      for(let i=0;i<7;i++){
        const px=x+(i<4?i-1.5:i-5)*17,v=u-(i<4?39:19);
        const have=rack?s.learn[i]:s.wrong[i];
        if(rack)badge(px,v,i,s.learn[i]?.glyph||0,1,!!have);
        else{
          a.seal(px,v,i,0,1,have?foam:teal);
          if(have)line(px-6,v+6,px+6,v-6,orange,2);
        }
      }
      if(!rack&&s.stubs.author)chair(a,x+38,u+2);
    }else if(id==='chimes'){
      tubes(a,x-34,u-6,11);
      for(let j=0;j<7;j++)r(x-33+j*9,u-4,8,4,s.learn[j]?A.bright[j]:pewter);
    }else if(id==='boats'){
      W.boat(a,x,u-3,s.bath.colors||0,1,3.6);ticket(a,x+26,u-5);
    }else if(id==='mirror'){
      disk(x,u-29,26,brass,ink);disk(x,u-29,23,sea,black);
      line(x-18,u-27,x+2,u-48,foam,2);line(x-19,u-20,x+8,u-48,mint);
      W.boat(a,x+6,u-18,1,-1,1.61);
    }else if(lockbox){
      for(let j=0;j<14;j++){
        const p=x-31+j%7*10,v=u-34+(j>6?13:0);
        box(p,v,8,8,brass,ink,paper);disk(p+4,v+4,1,ink);
      }
    }
    tag(x,y-14,v.tag,dark);
  }
  function chair(a,x,y){
    a.box(x-9,y-22,18,18,brick,black,peach);a.box(x-12,y-9,24,6,rust,ink,clay);
    for(const u of [-9,6])a.r(x+u,y-4,4,6,ink);
  }
  function prop(a,s,k,v){
    const {r,e,f,line,box,board,disk,badge,tag,gear,star,lantern,ring}=a;
    const {id,u:x,v:y}=v,i=S.bench(k),t=S.tools[i],[main,dark,high,accent]=schemes[k];
    const j=id==='second'?1:0,key=t?.pair[j],old=s.jobs[key],y0=y-18;
    e(x,y+2,53,9,'#1c133a62');
    for(const dx of [-39,26])box(x+dx,y-15,13,18,wood,black,clay);
    box(x-44,y-16,89,14,dark,ink,brass);
    box(x-48,y-21,97,8,clay,black,peach);
    if(t){
      const choice=old?.choice,other=choice===1,done=!!old,del=y0-4;
      if(!done){
        ticket(a,x-8,del,1.63,paper);lantern(x+21,del-1,1.35,false);
      }else if(key==='erin'){
        if(!other){
          r(x-2,del-35,5,35,brown);lantern(x,del-20,1.65);
        }else{
          for(let l=0;l<7;l++)box(x-34+l*10,del-13,11,14,l<3?mist:l===3?paper:peach,black,cream);
          for(let l=0;l<6;l++)e(x-26+l*10,del-8+2*(l%2),3,1,l<3?blue:red);
        }
      }else if(key==='diana'){
        box(x-14,del-33,29,33,brick,black,red);box(x-17,del-35,35,7,brick,black,orange);
        box(x-10,del-24,22,5,black,ink,brass);
        if(!other){ticket(a,x-1,del-15,.7);r(x-9,del-19,19,1,peach);}
        else badge(x,del-10,0,2);
      }else if(key==='jocelyn'){
        if(!other){box(x-19,del-29,38,29,wood,brown,peach);box(x-14,del-23,28,18,brass,ink,lemon);a.text(x,del-19,'28',ink,2);}
        else{a.bike(x,del-10,10,0,orange,true);a.text(x-17,del-29,'28',ink);}
      }else if(key==='max'){
        if(!other)bell(a,x,del-5,gold,1.5);
        else{box(x-22,del-12,44,13,teal,black,foam);box(x-27,del-18,54,9,brown,black,brass);ticket(a,x,del-17);}
      }else if(key==='kathy'){
        box(x-31,del-23,62,23,cream,brown,lemon);
        for(let j=0;j<4;j++)r(x-26,del-19+j*4,(j%2?23:29)+(other?0:12),1,other?brass:slate);
        e(x+21,del-11,7,4,gold);disk(x+21,del-13,4,orange);
      }else if(key==='debbie'){
        if(!other){
          for(let l=0;l<7;l++)box(x-35+l*10,del-19-(l%2)*3,13,18,l%2?cream:brick,ink,paper);
        }else{
          box(x-24,del-27,48,27,foam,ink,cream);
          e(x-3,del-13,13,8,fir);e(x-3,del-15,10,5,sage);disk(x+12,del-13,4,grass,leaf);r(x+13,del-14,1,1,ink);
          for(const l of [-10,4])r(x+l,del-8,4,3,leaf);
        }
      }else if(key==='breezy'){
        box(x-25,del-27,50,27,ink,black,brass);
        for(let j=0;j<18;j++){
          const u=x-21+j*2.4;
          r(u,del-13,1,4+N(j,5)%7,mint);
          if(other)r(u,del-23,1,4+N((j+15)%18,5)%6,rose);
        }
        if(!other){r(x-14,del-20,4,3,peach);r(x-5,del-23,4,3,peach);}
      }else if(key==='nazanin'){
        A.device(a,3,x-12,del,.78,true);A.device(a,3,x+15,del-(other?10:0),.54,true);
      }else if(key==='amelie'){
        box(x-24,del-30,48,30,sea,ink,foam);
        if(other)for(let z=0;z<40;z++){
          const v=z/7-2.4;
          r(x-20+z,del-10-2*v*v-v,1,2,lemon);r(x-20+z,del-10-v,1,2,peach);
        }
        else line(x-15,del-5,x-1,del-26,foam,3);
      }else if(key==='tracy'){
        if(!other)chair(a,x,del);
        else{r(x-20,del-34,2,34,brown);r(x+18,del-34,2,34,brown);ticket(a,x,del-9,1.65);}
      }else if(key==='isha'){
        box(x-16,del-34,32,34,mist,cream,ink);
        r(x-4,del-16,8,13,ink);disk(x,del-20,4,ink);
        if(other){e(x-2,del-25,11,5,slate);r(x-3,del-23,1,13,black);}
        else for(let j=0;j<6;j++)line(x-9+j*4,del-28,x-12+j*4,del-21,cream);
      }else if(key==='tadeg'){
        if(!other){disk(x-3,del-15,13,brass,black);disk(x-3,del-15,9,clay,brown);box(x+10,del-18,21,5,wood,ink,brass);}
        else{e(x,del-2,22,4,mist);ring(x+10,del-10,6,cream,2);box(x-12,del-15,23,14,teal,black,cream);e(x,del-15,11,3,cream);e(x,del-15,9,2,brown);}
      }else if(key==='vanessa'){
        if(other){box(x-24,del-31,48,28,cream,black,paper);r(x-2,del-5,5,6,ink);}
        else{a.walker(x-10,del,null,violet,1);a.walker(x+9,del,null,orange,2,-1);}
      }else{
        bell(a,x-10,del-4,brass,1.2);if(!other)bell(a,x+10,del-4,teal,.95);
        else{r(x+13,del-31,2,30,brown);f([[x+15,del-31],[x+33,del-28],[x+15,del-18]],red);}
      }
      if(done)star(x+37,del-20,gold,4);
    }else if(id==='lab'){
      ticket(a,x-12,y0-6,1.62);gear(x+21,y0-16,11,.19,brass,9,5);
    }else if(id==='people'){
      for(let j=0;j<4;j++)a.walker(x-27+j*18,y0-3,null,[brick,teal,violet,blue][j],0,j<2?1:-1,1.25);
    }else if(id==='orders'){
      for(let j=0;j<3;j++)book(a,x+(j%2-.5)*7,y0-3-j*10,[rust,teal,berry][j]);
    }else if(id==='water'){
      box(x-22,y0-30,44,29,sea,black,brass);
      for(let j=0;j<14;j++)disk(x-16+j%7*5,y0-20+9*Math.floor(j/7),2,s.jobs[S.crew[j]]?gold:ink,brown);
    }else if(id==='free')W.boat(a,x,y0-8,2,-1,2.14);
    else if(id==='song')tubes(a,x-22,y0-9,7);
    tag(x,y-14,v.tag,dark);
  }


  function doors(a,s,k,exits){
    const {r,e,f,line,box,disk,badge,tag,gear,star,lantern,ring}=a,[main,dark,high,accent]=schemes[k];
    const b=s.bell;
    const here=S.floor.indexOf(k),passed=b?.live||b?.won?T.used(b.path,b.bridge):[];
    for(const exit of exits){
      const {x:u,y:v,dir,key,roof}=exit;
      const label=S.houses[key][1],j=T.door(here,S.floor.indexOf(key),b?.bridge);
      const color=roof?berry:passed.includes(j)?wood:dark;
      const trim=passed.includes(j)?lemon:roof?rose:gold;
      if(roof){
        box(u-17,v-50,35,53,berry,black,rose);
        for(let i=0;i<6;i++)box(u-14+i,v-45+i*7,25,8,i%2?rust:brick,ink,rose);
        tag(u,v-59,'ROOF',berry);a.arrow(u,v-13,-Math.PI/2,rose);
      }else if(dir==='up'){
        const base=v-8;
        // The dark center is the path into the next room.
        e(u,base-47,38,38,ink);e(u,base-47,35,35,main);
        e(u,base-47,31,31,brass);e(u,base-47,27,27,black);
        r(u-36,base-47,73,51,ink);r(u-29,base-48,59,51,black);
        r(u-25,base-38,50,41,pool);
        for(let i=0;i<6;i++)box(u-25-i*2,base-25+i*6,50+i*4,7,i%2?clay:brown,ink,brass);
        for(const d of [-1,1]){
          pillar(a,u+d*35,base+2,54,dark);lantern(u+d*32,base-28,1.27,true);
        }
        tag(u,base-69,label,color);
        a.arrow(u,base-12,-Math.PI/2,ink,8);a.arrow(u,base-13,-Math.PI/2,trim,6);
      }else if(dir==='down'){
        f([[u-24,v-15],[u+24,v-15],[u+40,h],[u-40,h]],ink);
        for(let i=0;i<4;i++)box(u-22-i*4,v-14+i*7,44+i*8,6,wood,black,brass);
        tag(u,v-22,label,color);a.arrow(u,v+3,Math.PI/2,ink,7);a.arrow(u,v+2,Math.PI/2,trim,5);
      }else{
        const t=dir==='left'?1:-1,q=u+t*4;
        box(q-15,v-15,31,31,color,black,brass);
        box(q-12,v-12,25,25,ink,brown,clay);
        a.arrow(q,v,t===1?Math.PI:0,trim,8);
        tag(q+t*5,v-31,label,color);
      }
    }
    if(!exits.some(e=>e.dir==='down')){
      book(a,x,h-3,dark);tag(x,h-29,'BOOK',rust);
    }
  }
  function keyring(a,s,k){
    const {r,e,f,line,box,disk,tag,gear,ring,halo}=a;
    const dark=schemes[k][1],u=165,v=307;
    for(const z of [x,u,v]){
      const h=z===x?268:288;
      e(z,h+1,z===x?24:16,6,'#24153477');
      e(z,h,z===x?22:15,5,ink);
      e(z,h-2,z===x?21:14,4,brass);
      e(z,h-3,z===x?18:12,3,dark);
    }
    ring(x-8,252,9,ink,4);ring(x-8,252,9,gold,2);ring(x-8,252,8,paper);
    box(x-1,250,22,6,gold,ink,cream);
    for(const z of [x+10,x+16])box(z,254,5,7,gold,ink,lemon);
    tag(x,270,'KEY',dark);
    bell(a,u,282,s.bell?.won?lemon:brass);
    tag(u,291,'BELL',dark);
    box(v-12,267,25,16,paper,ink,cream);
    for(let j=0;j<3;j++){
      const t=v-9+8*j;
      for(let i=0;i<3;i++)r(t,270+i*4,3,2,i===1?brick:teal);
    }
    tag(v,291,'PLAN',dark);
  }
  function build(bg,s,k,goods,exits,locked=false){
    const {kit}=FarmPlacesArt;
    const a=A.kit(kit(bg));
    tiles(a,s,k);factory(a,s,k);
    for(const g of goods)if(g.v===y)bench(a,s,k,g);
    for(const g of goods)if(g.v===floor)prop(a,s,k,g);
    doors(a,s,k,exits);keyring(a,s,k);
    const quiet=H.quiet(),weather=S.weather(s),air=['steps','wheel','strings'].includes(k);
    const lit=S.lampsOn(s),moving=S.canRide(s),glows=goods.filter(v=>!['first','second'].includes(v.id)||!s.jobs[S.tools[S.bench(k)].pair[v.id==='first'?0:1]]);
    const reel=[];
    function carousel(n){
      const frame=moving?n%48:0;
      if(reel[frame])return reel[frame];
      const cv=Object.assign(document.createElement('canvas'),{width:132,height:143});
      const a=A.kit(kit(cv),n);
      a.wheel(65,70,57,frame*A.TAU/48,true,lit);
      a.tag(65,129,'RIDE',rust);
      return reel[frame]=cv;
    }
    return (d,b,time)=>{
      d.drawImage(bg,0,0);
      const n=quiet?0:Math.floor(time*8),{rect:r,ellipse:e}=b;
      if(k==='wheel'){
        d.drawImage(carousel(n),side-65,1);
        if(moving)for(let i=0;i<41;i++){
          const q=(i*27+n*3)%35,u=side+41+q*.6,v=110+q*.21+q*q*.015+N(i,7)%12;
          r(u,v,2,3,foam);
        }
      }
      if(air&&(weather===1||weather===4))for(let i=0;i<57;i++){
        const u=(N(i,19)+w-(n*2)%w)%w,v=(N(i,54)+n*(weather===1?7:2))%h;
        r(u,v,weather===1?1:4,weather===1?5:1,weather===1?'#e8ffff72':'#ffd29e75');
      }
      if(k==='tank'||k==='lift'||k==='wash'||k==='below'){
        for(let i=0;i<33;i++){
          if(k==='tank'){
            const u=26+(i%6)*79+N(i,15)%15,v=54+(n*5+i*13)%46;
            r(u,v,2,4,foam);
          }else if(k==='below'){
            const u=148+(i*23+n)%157,v=80+i*39%42;
            r(u,v,5,1,'#beffdaaf');
          }else if(k==='lift'&&i<6){
            const u=(i%2?175:296)+Math.sin(n*.26+i)*6,v=33+(n*2+i*47)%96;
            r(u,v,8,5,cream);r(u+1,v+2,6,1,steel);
          }else if(k==='wash'&&i<14){
            const u=12+i*34,v=29+N(i,28)%29;
            r(u,v+Math.sin(n*.43+i)*3,4,2,'#fcffd2ba');
          }
        }
      }
      if(weather===3||weather===6){
        for(let i=0;i<38;i++){
          if((n+i*3)%11>4)continue;
          const u=N(i,70)%w+11*Math.sin(i+n*.16),v=86+N(i,2)%222+9*Math.cos(n*.21);
          e(u,v,3,3,'#ffdd4c45');r(u,v,2,2,lemon);
        }
      }
      if(air||k==='below')for(let j=0;j<19;j++){
        const u=(j*57+n*2)%w;
        if(Math.abs(u-x)>63&&k!=='below')continue;
        r(u,105+j%10,7,1,'#b9fde395');
      }
      for(let i=0;i<glows.length;i++){
        const p=glows[i],u=p.u,v=p.v+11+2*Math.sin(.4*n+i);
        r(u-3,v,7,1,black);r(u,v-3,1,7,black);
        e(u,v,2,2,lemon);r(u,v,1,1,shine);
      }
      if(s.bell?.live||s.bell?.won){
        const u=165,v=260+2*Math.sin(n*.4);e(u,v,3,2,'#ffe47988');r(u,v,1,2,cream);
      }
      r(x-11,245+Math.sin(n*.35),2,2,shine);
    };
  }
  return {make,build,tiles,factory,doors,prop,bench,keyring,vista,schemes,w,h};
})();
