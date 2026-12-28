/* The roofs face the bridge. Each has an upper room. The two roads
   meet again inside, where the three houses share a long gallery. */
'use strict';
window.FarmHillMap=(()=>{
  const S=FarmHill,G=FarmHillSigns,L=FarmHillLives,A=FarmHillArt,N=FarmArt.noise;
  const {black,night,ink,wine,plum,berry,wood,oak,clay,rust,red,orange,apricot,pale,paper,milk,shine,yellow,sun,
    reed,lime,grass,leaf,fir,pine,water,aqua,mint,foam,sky,glass,indigo,deep,blue,iris,violet,rose,ash,stone,sand,dusk,cloud}=A.color;
  const props={
    goats:'SHEEP',sign:'CARVE',case:'ERRAND',atlas:'PLAN',market:'MARKET',letters:'POST',
    goods:'REST',cloth:'CLOTH',words:'PICTURES',lesson:'LESSONS',wire:'SIGNAL',glass:'WORDS',
    years:'YEARS',paper:'FIND',who:'PEOPLE'
  };
  const street=['west','stone','east'];
  const rooms=['shop','school','lamp'];
  const other={west:'shop',stone:'school',east:'lamp',shop:'west',school:'stone',lamp:'east'};
  const size=(x,y,w,h)=>({x:x-w/2,y:y-h,w,h});
  function make(area){
    const k=area.slice(5),s=S.read(),j=S.order.indexOf(k),out=j<3,info=S.places[k],sequence=out?street:rooms;
    if(FarmGame.inspect().area===area){L.cross(s,k);S.look(s,k);}
    const w=out?500:426,h=out?324:292,mid=out?201:173,x=w/2,top=out?143:117,side=out?86:72;
    const targets=[],blocks=[],seats=[],things=[],exits=[];
    function portal(to,x,y,dir,hitbox){
      const dx=dir==='left'?24:dir==='right'?-24:0,dy=dir==='down'?-22:dir==='up'?18:0;
      const row={id:dir==='down'?'exit':to,to:S.room(to),kind:'portal',label:S.village(s,to),x,y,dir,arrival:{x:x+dx,y:y+dy},hitbox};
      targets.push(row);exits.push({...row,key:to});
    }
    function look(id,label,x,y,hitbox){
      targets.push({id,label,x,y,hillScript:k,kind:'look',hitbox});
    }
    function set(id,label,u,v,width,height,depth=15){
      blocks.push({...size(u,v,width,depth),key:id});
      things.push({id,x:u,y:v,width,height});
      look(id,label,u,v+6,size(u,v,width,height));
    }
    const left=sequence[j%3-1],right=sequence[j%3+1];
    if(left)portal(left,15,mid,'left',size(19,mid+23,38,51));
    if(right)portal(right,w-15,mid,'right',size(w-19,mid+23,38,51));
    if(out){
      blocks.push({...size(x,top,135,19),key:other[k]});
      portal(other[k],x,top+6,'up',size(x,top,135,121));
      if(k==='stone')look('back','Back to Writing',x,h-10,size(x,h,76,24));
      else portal('stone',x,h-10,'down',size(x,h,66,24));
    }else{
      set('years','The seven dates',x,top,100,73);
      portal(other[k],x,h-10,'down',size(x,h,68,24));
    }
    set(info[2],info[3],side,top,out?119:104,out?87:86);
    set(info[4],info[5],w-side,top,out?119:104,out?87:86);
    set('paper','A slip for the museum',side+4,h-54,91,56);
    set('who','Find somebody',w-side-4,h-54,91,56);
    look('bell','The bell in my pocket',x,h-61,size(x,h-46,54,47));
    const paths=[[-64,-10],[65,-9],[-111,8],[112,9]];
    L.here(s,k).forEach((id,i)=>{
      const [dx,dy]=paths[i],u=x+dx,v=mid+dy,t=dx<0?1:-1;
      seats.push({x:u,y:v,face:t>0?'right':'left',
        path:[{x:u,y:v},{x:u+t*6,y:v+3},{x:u+t*15,y:v+7},{x:u+t*6,y:v-2}]});
    });
    const bg=Object.assign(document.createElement('canvas'),{width:w,height:h});
    const paint=build(bg,s,k,things,exits,out);
    return {name:S.village(s,k)+' · '+S.era(s),w,h,targets,blocks,seats,spots:{},paint,
      bounds:{x:6,y:top-20,w:w-12,h:h-top+16},spawn:{x,y:h-33}};
  }
  function paving(a,s,k,y){
    const {r,e,line,f,w,h}=a,stoneRoad=k==='stone'||S.now(s)>=4;
    const base=stoneRoad?sand:reed;
    r(0,y,w,h-y,base);
    for(let v=0;v<h-y;v+=13){
      for(let u=((v%2)*14)-25;u<w;u+=27){
        const color=stoneRoad?[sand,'#d7a37f','#ca9a79','#e9b88e'][N(u,v)%4]:[reed,'#c09d53','#daba67','#deb66a'][N(u,v)%4];
        r(u,y+v,26,12,color);r(u+2,y+v,21,1,'#fff4c948');
        r(u+N(u,v)%14,y+v+7,5,1,'#51223617');
      }
    }
    if(k==='stone'){
      for(const y0 of [y+11,h-21]){
        r(0,y0,w,6,wood);r(0,y0,1,2,paper);
        for(let i=0;i<w;i+=16){r(i,y0,14,4,stone);r(i,y0,14,1,paper);}
      }
      for(let i=0;i<w;i+=33)r(i,y+12,4,h-y-32,'#532d3330');
    }else{
      for(const u of [0,w-128]){
        f([[u,y],[u+128,y],[u+108,y+35],[u+33,y+31],[u,y+44]],grass);
        for(let j=0;j<100;j++){
          const x=u+N(j,4)%111,v=y+N(j,52)%31;
          r(x,v,2,2,N(j,55)%3===0?lime:leaf);if(j%6===0)r(x,v-2,2,2,paper);
        }
      }
    }
    for(let j=0;j<145;j++){
      const x=N(j,59)%w,v=y+N(j,20)%(h-y);
      r(x,v,2+N(j,y)%4,1,'#301b3520');
    }
  }
  function crossing(a,s,k){
    const {w,h,r,e,f,line,box,flag,tag,house,tower,lamp,pineTree,windowPane,shadow}=a,age=S.now(s),mid=w/2;
    const dark=S.dark(s),cold=S.climate(s)===4;
    A.skywork(a,s,105);
    for(let j=0;j<18;j++){
      pineTree(7+29*j,103+j%3,1+(j%3)*.3,j%2?leaf:fir,cold);
    }
    for(let j=0;j<age+2;j++){
      const x=46+j*57;
      house(x,112,.48+(j%2)*.37,j%2?deep:rust,dark);
    }
    if(age>=5)for(let j=0;j<3;j++)line(4,38+j*3,w,49+j*3,ink);
    A.canal(a,s,105,44,0);paving(a,s,k,133);
    if(k==='stone'){
      for(const start of [0,314]){
        r(start,112,186,21,ash);r(start,111,186,3,paper);
        for(let j=0;j<6;j++){
          const x=start+15+j*32;
          r(x,99,4,34,wood);box(x-2,96,8,5,orange,ink,paper);
        }
        line(start,104,start+185,104,wood,2);
        if(S.law(s,0)===1)line(start,108,start+185,108,wood);
      }
    }
    if(k==='west'&&age>=3){
      for(let i=0;i<5;i++)r(155,110+4*i,32+i*8,4,i%2?ash:sand);
      tower(168,113,1,s,dark,age>=5);
    }
    if(k==='east'&&age>3)house(332,130,1.16,wine,dark);
    shadow(mid,145,79,11);
    if(k==='east'){
      tower(mid,136,2.13,s,true,age>=5);
      box(mid-62,104,124,39,sand,ink,paper);
      for(const x of [mid-43,mid+19])windowPane(x,111,22,21,dark||age>=5);
      r(mid-64,98,130,9,ink);r(mid-62,99,126,4,orange);
      r(mid-62,103,125,1,paper);
    }else{
      const roof=k==='west'?rust:deep;
      house(mid,142,2.67,roof,dark);
      if(k==='west'){
        flag(mid+45,49,1.5,berry);
        for(let j=0;j<2;j++)potAt(a,mid-55+j*108,143,j,age);
      }else{
        flag(mid-42,56,1.35,sun);flag(mid+39,56,1.35,red);
        r(mid-33,56,66,21,paper);r(mid-33,55,66,2,ink);
        G.ink(a,2,mid-24,60,2,s,ink,null);G.ink(a,6,mid-6,60,2,s,ink,null);G.ink(a,7,mid+12,60,2,s,ink,null);
      }
    }
    box(mid-15,102,31,42,wood,ink,apricot);r(mid-11,108,23,35,night);r(mid+5,118,3,4,sun);
    for(let j=0;j<3;j++){
      r(mid-26-j*4,138+j*3,52+j*8,4,ash);r(mid-26-j*4,138+j*3,52+j*8,2,pale);
    }
    tag(mid,84,S.places[other[k]][1],k==='east'?wine:fir);
    const side=k==='west'?0:1;
    if(k!=='stone'){
      box(mid+66,91,24,50,wood,ink,orange);
      for(let j=0;j<2;j++)G.ink(a,s.coast[side][j],mid+71,96+22*j,2,s);
    }
    if(age>=5||s.final?.note){
      const lit=k!=='east'||S.law(s,5)===1||!!s.final?.note;
      for(const x of [18,w-18]){
        r(x-2,81,5,59,wood);r(x-1,81,1,59,sand);lamp(x,87,1.5,lit);
        line(x,77,mid,48,ink);
      }
    }
  }
  function potAt(a,x,y,i,age){
    const {r,e,line,pot}=a;
    for(let j=0;j<3+Math.min(5,age);j++){
      const u=x-13+N(j,i)%25,v=y-22-N(i,j)%21;
      line(x,y-5,u,v,fir,2);e(u,v,4,3,j%2?grass:leaf);r(u-1,v-2,3,2,i?yellow:red);
    }
    pot(x,y,1.11,i?blue:rust);
  }
  function inside(a,s,k){
    const {w,h,r,e,line,box,f,tag,windowPane,shadow}=a;
    const c=k==='shop'?rust:k==='school'?fir:deep,age=S.now(s),center=w/2;
    r(0,0,w,110,c);
    for(let x=-3;x<w;x+=17){r(x,0,2,122,'#2c173756');r(x+2,0,1,112,'#ffe9cb22');}
    for(let x=11;x<w;x+=65){
      box(x,0,9,108,oak,ink,apricot);r(x+3,0,2,108,clay);
    }
    r(0,0,w,13,wood);r(0,13,w,3,apricot);r(0,16,w,1,ink);
    for(let j=0;j<w;j+=12){
      f([[j,0],[j+6,8],[j+12,0]],j%3?paper:apricot);
    }
    for(const x of [119,270])windowPane(x,24,38,59,!S.dark(s));
    r(0,91,w,14,oak);r(0,93,w,2,apricot);r(0,103,w,2,ink);
    for(let y=105;y<h;y+=17){
      r(0,y,w,17,wood);r(0,y+1,w,15,clay);r(0,y+1,w,1,sand);
      for(let x=0;x<w;x+=60){
        r(x+(y%2)*30,y,2,17,wood);
        for(let i=0;i<3;i++)r(x+N(i,y)%40,y+5+i*3,12+N(y,x)%20,1,'#59234231');
      }
    }
    for(const x of [0,w-8])r(x,0,8,h,ink);
    const carpet=k==='shop'&&s.house.carpet===1?A.dyes[s.house.dye||0]:c;
    box(127,139,172,116,carpet,wood,pale);box(133,145,160,104,carpet,apricot,pale);
    for(let i=0;i<17;i++){
      const x=131+i*10;
      r(x,135,4,5,reed);r(x,253,4,5,reed);
      for(const y of [151,242])f([[x,y],[x+4,y-3],[x+8,y],[x+4,y+3]],pale);
    }
    if(k==='shop'){
      if(s.house.tree===1)potAt(a,122,122,2,age);
      if(s.house.mirror){box(3,23,24,48,glass,ink,pale);line(7,60,23,39,milk,2);}
      if(s.house.lamp===1)a.lamp(147,96,1.7);
      if(s.house.birds===1){a.bird(136,35,yellow);a.bird(289,37,apricot);}
      if(s.house.museum){box(287,86,29,29,sky,wood,pale);a.bell(301,110,1);}
      if(s.house.book===1)a.roll(129,110,1.27);
      if(s.backpage){e(304,112,12,4,milk);for(let j=0;j<3;j++)e(296+j*7,109-j%2*4,3,4,lime);}
    }else if(k==='lamp'){
      for(let i=0;i<4;i++){
        line(24,21+i*3,w-24,21+i*3,ink);
        if(age>=5)a.lamp(98+75*i,54,1.64,i!==1||S.law(s,5)===1);
      }
      a.flag(126,119,1.2,sun);
    }else{
      for(const x of [44,317])for(let j=0;j<3;j++){
        box(x+j*22,22,20,23,pale,ink,paper);
        G.ink(a,j+(x===44?0:4),x+j*22+3,27,2,s,ink,null);
      }
    }
  }
  function fixture(a,s,k,v){
    const {r,e,f,line,box,tag,shadow,bag,roll,child,pot,lamp,bell,windowPane,star}=a;
    const {id,x,y,width}=v,hw=Math.round(width*.46),age=S.now(s);
    const bench=()=>{
      shadow(x,y,hw+4,7);
      for(const u of [x-hw+5,x+hw-11])box(u,y-25,7,26,wood,ink,pale);
      box(x-hw,y-25,2*hw,13,oak,ink,apricot);r(x-hw+2,y-24,2*hw-4,4,sand);
    };
    function board(){
      for(const i of [-1,1])box(x+i*28-3,y-33,7,33,wood,ink,pale);
      box(x-hw,y-69,2*hw,55,oak,ink,pale);box(x-hw+3,y-66,2*hw-6,49,sand,wood,paper);
    }
    if(id==='goats'){
      shadow(x,y,hw,11);r(x-hw,y-31,2*hw,31,grass);
      for(let i=-2;i<=2;i++){const u=x+23*i;box(u-3,y-45,6,44,wood,ink,pale);}
      r(x-hw,y-38,2*hw,5,oak);r(x-hw,y-38,2*hw,1,paper);
      a.sheep(x-24,y-12,1.64);a.sheep(x+18,y-19,1.85,true);
      r(x-hw,y-10,2*hw,6,wood);r(x-hw,y-10,2*hw,2,apricot);
      for(let j=0;j<6;j++)e(x-32+j*12,y-6,3,3,j%2?paper:yellow);
    }else if(id==='sign'){
      shadow(x,y,43,5);
      f([[x-42,y],[x-39,y-58],[x-19,y-76],[x+29,y-71],[x+46,y]],ink);
      f([[x-40,y-2],[x-37,y-58],[x-18,y-74],[x+27,y-69],[x+42,y-2]],stone);
      f([[x-36,y-57],[x-18,y-74],[x+27,y-68],[x+13,y-55]],paper);
      box(x-26,y-58,51,51,sand,ash,pale);G.ink(a,27,x-18,y-50,5,s,ink,null);
      line(x+27,y-20,x+46,y-55,wood,3);line(x+35,y-58,x+49,y-49,ink,6);line(x+36,y-58,x+50,y-49,ash,3);
    }else if(id==='case'){
      bench();box(x-34,y-74,67,53,wood,ink,pale);box(x-27,y-69,54,46,paper,ink,milk);
      const mark=[0,1,25,8,7,2,27][age];G.ink(a,mark,x-11,y-60,3,s,ink,null);
      r(x-17,y-32,34,1,stone);e(x+24,y-28,5,5,rust);
      a.roll(x-39,y-21,1.3);bell(x+39,y-23,1.45);
    }else if(id==='atlas'){
      board();
      r(x-6,y-65,13,48,aqua);
      for(let n=0;n<2;n++)for(let j=-1;j<=1;j++){
        const u=x+30*j,v=y-54+23*n;
        r(u,v,3,18,ink);if(j!==1)r(u,v,30,2,wood);
        e(u,v,6,6,ink);e(u,v-1,5,5,j===0?sun:j>0?deep:rust);r(u-1,v-2,2,2,paper);
      }
    }else if(id==='market'){
      bench();
      for(let i=0;i<2;i++)box(x-48+i*90,y-75,6,49,oak,wood,pale);
      for(let j=0;j<10;j++){
        const u=x-55+j*11,c=j%2===0?rust:paper;
        f([[u+5,y-81],[u+16,y-81],[u+11,y-59],[u,y-59]],c);e(u+5,y-59,6,4,c);
      }
      bag(x-23,y-20,1.6);pot(x+8,y-20,1.45);lamp(x+29,y-20,1.48);
    }else if(id==='letters'){
      bench();box(x-34,y-74,67,51,deep,ink,pale);box(x-27,y-62,54,9,black,wood,sand);
      for(let i=0;i<3;i++)roll(x-23+i*24,y-22,1.17);
      r(x-39,y-75,78,5,ink);r(x-37,y-75,74,1,paper);
      a.flag(x+38,y-35,1.07,orange);
    }else if(id==='goods'){
      shadow(x,y,54,7);
      box(x-49,y-47,100,41,wood,ink,pale);box(x-48,y-42,96,28,milk,ink,paper);
      box(x-23,y-41,69,27,blue,deep,sky);
      for(let j=0;j<5;j++)r(x-17+j*13,y-41,3,26,glass);
      r(x-44,y-38,17,20,paper);r(x-42,y-36,12,2,shine);
      for(let j of [-1,1])box(x+j*46-2,y-17,6,17,oak,ink,pale);
      if(s.house.lamp===1)lamp(x-35,y-45,1.2);
    }else if(id==='cloth'){
      A.fabric(a,s,x,y-72,s.house.trim,s.house.dye,1.31);
      for(let j=0;j<5;j++)e(x-32+j*16,y-7,6,5,A.dyes[j]);
    }else if(id==='years'){
      board();
      for(let j=0;j<7;j++){
        const z=x-34+(j%4)*23+(j>=4?11:0),v=y-54+Math.floor(j/4)*22;
        e(z,v,9,9,wood);e(z,v-1,8,8,j===age?yellow:j>s.age?ash:paper);
        G.ink(a,j,z-3,v-4,1,s,ink,null);
      }
      if(s.scroll[6])star(x,y-13);
    }else if(id==='words'){
      bench();for(let j=0;j<8;j++){
        const u=x-32+j%4*21,v=y-56+Math.floor(j/4)*18;
        box(u-10,v-10,20,20,pale,ink,milk);G.ink(a,j,u-7,v-7,2,s,ink,null);
      }
    }else if(id==='lesson'){
      bench();box(x-42,y-67,84,45,fir,ink,apricot);
      for(let j=0;j<4;j++)G.ink(a,j+8,x-34+18*j,y-59,2,s,paper,null);
      r(x-33,y-41,53,1,paper);r(x-33,y-37,62,1,apricot);
      roll(x-27,y-22,1.13);roll(x+23,y-22,1.21);
    }else if(id==='wire'){
      bench();
      for(let j=0;j<4;j++){
        const u=x-33+j*22;r(u-1,y-46,3,25,ink);lamp(u,y-41,1.16,age>=5&&j!==2);
        e(u,y-21,6,4,ink);e(u,y-22,5,3,j%2?red:sun);
      }
    }else if(id==='glass'){
      bench();box(x-35,y-77,70,50,ash,black,pale);box(x-26,y-73,52,40,age===6?indigo:night,ink,stone);
      if(age===6){
        for(let j=0;j<4;j++)r(x-21+j*9,y-42-j*5,10,3,mint);
        child(x-16,y-42,.85,red);child(x+14,y-58,.68,blue,-1);
      }else r(x-19,y-55,28,1,ash);
      for(let j=0;j<10;j++)r(x-29+j*6,y-24,5,3,apricot);
    }else if(id==='paper'){
      bench();const done=!!s.notes[age+'/'+k];
      roll(x-12,y-21,1.39,done?pale:milk);bag(x+21,y-23,1.31);
      if(!done)star(x+7,y-40);
    }else if(id==='who'){
      bench();box(x-26,y-55,52,33,pale,ink,paper);
      child(x-11,y-24,1.33,rust);child(x+9,y-24,1.23,blue,-1);
    }
    const name=id==='paper'&&s.notes[age+'/'+k]?'ALBUM':props[id];
    tag(x,y-6,name,id==='paper'?wine:id==='who'?fir:night);
  }
  function build(bg,s,k,things,exits,out){
    const a=A.kit(FarmPlacesArt.kit(bg)),{r,e,f,box,tag,w,h,star,bell,glow}=a;
    if(out)crossing(a,s,k);else inside(a,s,k);
    for(const v of things)fixture(a,s,k,v);
    if(S.dark(s))r(0,0,w,h,out?'#160d553f':'#220c3421');
    for(const v of exits){
      if(v.dir==='up')continue;
      const name=S.places[v.key][1];
      if(v.dir==='down'){
        box(w/2-33,h-24,67,25,ink,black,apricot);a.text(w/2,h-18,name,paper);
        f([[w/2-6,h-9],[w/2+7,h-9],[w/2,h-2]],sun);
      }else{
        const t=v.dir==='left'?-1:1,x=v.x-t*5,y=v.y;
        box(x-15,y-12,31,26,night,black,apricot);
        f([[x+10*t,y],[x-5*t,y-8],[x-5*t,y+9]],yellow);tag(x,y-26,name,wine);
      }
    }
    if(k==='stone')tag(w/2,h-19,'WRITING',wine);
    const bx=w/2,by=h-53;
    e(bx,by,20,5,ink);e(bx,by-1,18,4,apricot);bell(bx,by,1.54);
    if(s.final?.note){a.lamp(bx-24,by,1.07);a.lamp(bx+24,by,1.07);}
    const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dark=S.dark(s),weather=S.climate(s),moving=things.filter(v=>v.id!=='paper'||!s.notes[S.now(s)+'/'+k]);
    return (d,b,time)=>{
      d.drawImage(bg,0,0);
      const n=quiet?0:Math.floor(time*8);
      if(out&&[1,4].includes(weather)){
        const snow=weather===4;
        for(let j=0;j<64;j++){
          const x=(N(j,37)+w-((n+j)%w)+2*Math.sin((n+j)/8))%w;
          const y=(N(j,23)+(snow?2:6)*n)%h;
          b.rect(x,y,snow?2:1,snow?2:5,snow?'#f5fffbbd':'#fff5e262');
        }
      }
      if(out)for(let j=0;j<22;j++){
        const x=(N(j,2)+n*2)%w;
        if(Math.abs(x-bx)<68||Math.abs(x-86)<60||Math.abs(x-(w-86))<60)continue;
        b.rect(x,109+j%19,7,1,dark?'#ffdf7986':'#b7fff786');
      }
      if(out&&dark)for(let j=0;j<15;j++){
        if((j+n)%8>2)continue;
        const x=N(j,65)%w+Math.sin(j+n*.2)*9,y=177+N(j,99)%85;
        b.ellipse(x,y,3,3,'#fce15d33');b.rect(x,y,1,1,yellow);
      }
      if(!out)for(let j=0;j<15;j++){
        const x=(j%2?137:289)+10*Math.cos((n+j)*.1),y=22+(j*17+n)%77;
        b.rect(x,y,1,1,'#fff8cc8b');
      }
      moving.forEach((v,j)=>{
        const x=v.x,y=v.y+12+2*Math.sin(.29*n+j);
        b.rect(x-3,y,7,1,ink);b.rect(x,y-3,1,7,ink);b.ellipse(x,y,2,2,sun);b.rect(x,y,1,1,milk);
      });
      b.rect(bx+1,by-17+3*Math.sin(n*.39),1,2,milk);
    };
  }
  return {make,build};
})();
