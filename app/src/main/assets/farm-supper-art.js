/* The night kitchen. Objects keep their colors when they move from the
   cutting board to a plate, a little tin or a page in the notebook. */
'use strict';
window.FarmSupperArt=(()=>{
  const ink='#321f35',plum='#593249',ruby='#ac3b42',rose='#e75c5c',apron='#db805c',saffron='#f4aa49',
    honey='#ffd773',custard='#ffe6ab',milk='#fff6d7',teal='#215758',pine='#214444',jade='#529174',
    leaf='#b4c85b',deep='#23304a',slate='#46607a',tin='#7092a5',foam='#aacdbd',violet='#916e91',
    bark='#73382f',oak='#994d36',bread='#c27547',sand='#e4a776';
  const w=182,h=112,noise=(x,y)=>FarmArt.noise(x,y),round=Math.round;
  const wave=(v,s=1)=>round(Math.sin(v)*s);
  function wood(a,x=0,y=0,width=w,height=h){
    const {r}=a;
    r(x,y,width,height,bread);
    for(let i=0;i<height-1;i+=13){
      r(x,y+i,width,1,oak);r(x,y+i+1,width,1,sand);
      for(let j=0;j<width-9;j+=11){
        const k=noise(x+j,y+i);
        r(x+j,y+i+3+k%9,2+k%7,1,k%2?'#efd08a73':'#8d453544');
      }
    }
  }
  function cloth(a,x,y,width,height,c=teal){
    a.r(x,y,width,height,c);
    for(let i=x+1;i<x+width-1;i+=8)a.r(i,y,3,height,'#fff8c52b');
    for(let i=y+2;i<y+height-1;i+=8)a.r(x,i,width,3,'#fff8c52d');
    for(let i=y+2;i<y+height-1;i+=5)a.r(x+2,i,1,3,milk);
  }
  function steam(a,x,y,n){
    for(let j=0;j<3;j++)for(let i=0;i<11;i++){
      const d=(i+Math.floor(n/3)+j*4)%12;
      a.r(x+9*j-9+wave(n*.13+j+d*.44,2),y-d*2,2+(d>>2),3,d>6?'#fffadc59':'#fffadca8');
    }
  }
  function saucer(a,x,y,b=22,t=12,c=foam){
    const {e}=a;
    e(x+1,y+4,b,t,'#321f3566');e(x,y+2,b,t,ink);e(x,y,b,t,c);e(x,y-1,b-2,t-1,milk);
    e(x,y-1,b-5,t-3,c);e(x,y,b-6,t-4,custard);
  }
  function cup(a,x,y,c=teal){
    a.e(x,y,10,3,'#321f3555');a.e(x+8,y-7,5,5,plum);a.e(x+8,y-7,4,4,c);a.e(x+8,y-7,2,3,oak);
    a.box(x-7,y-14,15,14,c,plum,milk);a.r(x-5,y-8,10,2,honey);
    a.e(x,y-13,7,3,milk);a.e(x,y-13,6,2,bark);
  }
  function room(a,n,day=false){
    const {r,e,f,box,line}=a;
    r(0,0,w,h,teal);
    for(let j=0;j<=w;j+=10){r(j,0,1,h,pine);r(j+2,0,1,h,jade);}
    box(52,-6,78,68,bread,bark,sand);box(56,-3,70,61,day?foam:deep,oak);
    for(let i=0;i<15;i++){
      const x=57+noise(i,3)%67,y=3+noise(99,i)%31;
      if(!day)r(x,y,i%3?1:2,1,i===n%15?honey:custard);
      e(60+4*i,41+noise(i,2)%8,7,9,day?jade:slate);e(60+4*i,47+noise(i,2)%8,9,10,pine);
    }
    e(109,15,8,8,day?milk:honey);if(!day)e(106,13,7,7,deep);
    r(89,0,4,58,bread);r(56,29,70,4,bread);box(49,56,84,8,oak,bark,sand);
    for(const k of [-1,1]){
      const x=k===1?130:51;
      f([[x,0],[x+18*k,0],[x+3*k,33],[x+7*k,57],[x,57]],ruby);
      for(let j=1;j<5;j++)line(x+k*j*4,0,x+k*(j-1),32,j%2?rose:oak,2);
      r(x+(k===1?-1:-8),32,10,3,honey);
    }
    box(0,22,36,6,oak,bark,sand);r(3,28,3,7,bark);r(27,28,3,7,bark);
    for(const k of [7,20])cup(a,k,21,k===7?rose:jade);
    box(151,5,24,29,bread,bark,honey);r(154,8,18,23,custard);
    r(156,16,14,9,jade);f([[154,17],[163,11],[172,17]],ruby);r(161,20,3,5,plum);
    wood(a,0,64,w,h-64);
    cloth(a,72,64,39,h-64,ruby);
  }
  function tinBox(a,x,y,col=teal,open=false){
    const {box,r,e,line}=a;
    e(x,y+1,27,4,'#321f3555');
    if(open){box(x-26,y-43,53,25,ruby,ink,rose);box(x-23,y-40,47,19,rose,ink,custard);a.text(x,y-34,'OPEN',milk);}
    box(x-25,y-21,51,21,col,ink,foam);box(x-26,y-24,53,7,ruby,ink,honey);
    if(open)r(x-22,y-23,45,4,plum);
    box(x-14,y-16,29,14,custard,oak,milk);
    for(const i of [-1,1])e(x+4*i,y-12,2,4,rose);
    e(x,y-8,6,4,rose);r(x-3,y-9,1,2,ink);r(x+2,y-9,1,2,ink);r(x-1,y-7,2,1,ink);
  }
  function start(a,n,s){
    room(a,n,false);
    tinBox(a,91,93,teal,!!s.count);
    cup(a,23,88,ruby);steam(a,23,70,n);
    a.box(128,72,41,31,bark,ink,honey);a.box(130,68,36,30,milk,oak);
    for(let i=0;i<3;i++){
      a.r(135,74+7*i,4,4,i<(s.count||0)?jade:rose);a.r(142,75+7*i,17-i*3,2,bread);
    }
    for(let i=0;i<7;i++)a.e(30+wave(i*9,21),100+wave(i*.7,4),3,2,i%2?honey:leaf);
  }
  const swatch={apple:rose,chive:jade,carrot:saffron,berry:ruby,ginger:honey,greens:leaf,toast:bread,
    rice:milk,cocoa:bark,pear:leaf,red:rose,green:jade,'two-color':rose,bean:apron,potato:custard};
  function food(a,x,y,id,size=1){
    const {r,e,line,box}=a,k=swatch[id]||saffron,s=size;
    if(['red','green','apple','pear','two-color','berry'].includes(id)){
      e(x-3*s,y,5*s,7*s,oak);e(x+3*s,y,5*s,7*s,oak);
      e(x-3*s,y-1,5*s,7*s,k);e(x+3*s,y-1,5*s,7*s,id==='two-color'?jade:k);
      r(x-5*s,y-5*s,s*2,s*2,milk);line(x,y-5*s,x+s*2,y-10*s,ink,s);e(x-3*s,y-9*s,s*4,s*2,leaf);return;
    }
    if(id==='carrot'){
      a.f([[x-7*s,y+7*s],[x-1*s,y-6*s],[x+6*s,y+1*s]],saffron);
      line(x-6*s,y+6*s,x+6*s,y,apron,s);line(x+s*2,y-s*2,x+s*6,y-s*7,jade,2*s);
      line(x+s*2,y-s*2,x+s*9,y-s*4,jade,2*s);return;
    }
    if(id==='chive'||id==='greens'){
      for(let i=0;i<4;i++)line(x-6*s,y+(6-i)*s,x+(3+i)*s,y+(-6+i*2)*s,i%2?jade:leaf,2*s);
      line(x-3*s,y+2*s,x+s,y+5*s,honey,s);return;
    }
    if(id==='toast'){
      box(x-s*6,y-s*3,s*13,s*9,honey,bark);e(x,y-s*3,s*8,s*4,bark);e(x,y-s*3,s*6,s*3,honey);
      r(x-s*4,y,s*3,s*2,custard);return;
    }
    for(let i=0;i<6;i++){
      const u=wave(i*2.4,6)*s,v=wave(i*4.5,5)*s;
      e(x+u,y+v,4*s,3*s,bark);e(x+u,y+v-1,3*s,2*s,k);
    }
  }
  function ingredients(a,n,k,side){
    wood(a);cloth(a,0,0,43,h);cloth(a,138,0,45,h,ruby);
    saucer(a,91,67,51,35);
    food(a,91,63+wave(n*.18),k,3);
    food(a,20,52,side[0]);food(a,161,52,side[1]);a.text(91,12,'A LITTLE EXTRA',milk);
    for(const i of [0,1,2])a.e(28+i*9,95+wave(i*2,4),4,3,leaf);
  }
  function moon(a,n,steps,guide,extra){
    const {r,e,box,line,f,text}=a;
    wood(a);cloth(a,0,0,w,21,teal);
    box(8,18,166,88,sand,bark,custard);r(12,22,158,80,'#fff0b738');
    for(let i=0;i<70;i++)r(14+noise(4,i)%150,26+noise(i,9)%70,noise(3,i)%4+1,1,'#fffef974');
    e(92,68,65,24,'#53334073');e(91,59,66,27,bread);e(91,58,65,27,custard);
    for(let i=0;i<12;i++){
      const x=43+i*8,y=56+noise(i,1)%9;
      e(x,y,6,5,i%3?swatch[extra]:jade);
    }
    for(let j=0;j<7;j++){
      const ix=steps.indexOf(j),u=31+j*20,v=37+round(Math.pow((j-3)*1.45,2)),selected=j===guide;
      if(ix!==-1){
        const dir=ix&&steps[ix-1]>j?-1:1;
        f([[u-12,v-1],[u+10,v+1],[u+11,v+17],[u+6,78],[u-7,78],[u-11,v+16]],custard);
        line(u-10,v,u+8,v+2,milk,3);line(u,v,u+7*dir,v+17,sand,2);
        e(u,v,5,5,oak);e(u,v-1,4,4,jade);text(u,v-3,String(ix+1),milk);
      }else{
        e(u,v,selected?9:7,selected?9:7,selected?honey:bread);
        e(u,v-1,6,6,selected?teal:oak);text(u,v-3,String(j+1),milk);
      }
      if(selected)f([[u-5,v-17],[u+5,v-17],[u,v-12]],rose);
    }
    e(91,78,40,7,custard);
    text(91,8,'LEFT        PINCH        RIGHT',milk);
    text(91,93,steps.length===7?'TO THE STEAMER':'FOLD FROM THE MIDDLE',bark);
  }
  function pancake(a,x,y,b,t,brown,flavor){
    const {e,r}=a,sides=[custard,honey,'#feb554','#ed9049','#c66a37','#984c31',bark];
    e(x,y+2,b,t,oak);e(x,y,b,t,sides[Math.min(6,brown)]);
    for(let j=0;j<25;j++){
      const u=noise(9,j)%(b*2)-b,v=noise(j,5)%(t*2)-t;
      if((u/b)**2+(v/t)**2>.76)continue;
      e(x+u,y+v,Math.max(1,b>>4),Math.max(1,t>>3),j%4?j%2?custard:bread:swatch[flavor]);
    }
  }
  function skillet(a,n,s,goal,extra,flip){
    const {r,e,line,box,text}=a;
    wood(a);cloth(a,128,0,54,h,ruby);
    box(15,5,110,102,slate,deep,tin);
    for(let j=0;j<4;j++)box(25+j*24,94,17,9,deep,ink,tin);
    e(72,74,46,21,ink);
    for(let i=0;i<10;i++)e(31+9*i,73+wave(i*.48,9),4,6+wave(n*.7+i,1),i%2?tin:foam);
    line(97,73,161,86,ink,12);line(97,72,162,85,oak,9);line(102,73,163,86,sand,2);
    e(72,69,47,22,deep);e(72,62,47,22,tin);e(72,62,45,20,ink);e(72,65,40,14,plum);
    // A pan tap launches the cake. Its center follows a parabola while
    // the exposed top changes and the thin edge turns past the viewer.
    const age=Math.min(1,Math.max(0,flip));
    const side=age<.5?1-s.side:s.side;
    const height=round(4*age*(1-age)*42);
    pancake(a,72+round(8*Math.sin(2*Math.PI*age)),63-height,32,Math.max(1,round(12*Math.abs(Math.cos(Math.PI*age)))),s.heat[1-side],extra);
    if(!height)steam(a,71,50,n);
    for(let i=0;i<2;i++){
      const x=143+i*21;
      box(x-9,9,18,56,deep,ink,tin);
      for(let j=1;j<=6;j++)r(x-5,54-j*6,11,4,s.heat[i]>=j?j>4?rose:honey:slate);
      r(x-8,53-goal[i]*6,3,6,milk);r(x+6,53-goal[i]*6,3,6,milk);
      text(x,54,i?'B':'A',s.side===i?honey:milk);
      if(i===s.side)r(x-3,67,7,3,honey);
    }
  }
  function iron(a,n,v,goal,extra){
    const {box,r,e,line,text}=a;
    wood(a);cloth(a,113,0,69,h,teal);box(6,4,104,104,tin,deep,foam);box(11,9,94,94,slate,deep);
    for(let j=0;j<16;j++){
      const x=14+j%4*22,y=12+Math.floor(j/4)*22;
      box(x,y,22,22,v[j]===2?bread:v[j]?honey:deep,ink,v[j]?milk:slate);
      box(x+5,y+5,12,12,v[j]===2?oak:v[j]?saffron:slate,plum,v[j]?custard:tin);
      if(v[j]&&noise(j,52)%4===1)e(x+8,y+7,3,2,swatch[extra]);
      const u=126+j%4*11,z=35+Math.floor(j/4)*11;
      box(u,z,11,11,goal[j]===2?bread:goal[j]?honey:deep,pine,v[j]===goal[j]?jade:rose);
      if(goal[j]===2)r(u+4,z+3,3,5,milk);
    }
    text(147,24,'PATTERN',milk);text(147,85,'2 COATS',honey);
    for(let i=0;i<9;i++){
      const x=35+22*(i%3),y=33+22*Math.floor(i/3);
      e(x,y,6,6,ink);text(x,y-2,String(i+1),milk);
    }
  }
  function soup(a,n,p,goal,extra,spin){
    const {box,r,e,line,text}=a;
    wood(a);cloth(a,0,0,40,h,teal);cloth(a,141,0,41,h,teal);
    e(93,80,62,22,'#301f3766');box(28,35,125,54,ruby,ink,rose);
    e(90,84,61,16,bark);e(91,79,62,17,ruby);r(36,45,6,37,rose);
    for(const x of [20,160])e(x,52,11,6,deep);
    e(91,48,65,33,ink);e(91,46,65,33,custard);
    e(91,46,62,30,bark);e(91,48,60,27,extra==='bean'?'#c8733e':'#db8646');
    for(let j=0;j<35;j++){
      const u=noise(j,2)%102-51,v=noise(j,4)%44-22;
      if((u/55)**2+(v/22)**2<1)e(91+u,49+v,2+wave(n*.2+j),1,custard);
    }
    for(let i=0;i<3;i++){
      const y=19+i*38;
      if(p.mins[i]==null){
        const x=i===1?161:17;
        e(x,y,12,12,milk);food(a,x,y,p.ids[i]);
      }else for(let j=0;j<9;j++){
        const theta=n*.01+spin+i*2.2+j*.4,dist=15+noise(i,j)%30;
        const x=91+wave(theta,dist),v=47+wave(theta+1.57,dist*.47);
        e(x,v,5,3,oak);e(x,v-1,4,3,swatch[p.ids[i]]);
      }
    }
    const x=100+wave(spin,37),y=45+wave(spin+1.57,17);
    line(x,y,147,8,ink,6);line(x,y,147,8,sand,4);e(x,y,11,7,bark);e(x,y-2,9,6,sand);e(x,y-1,6,4,saffron);
    steam(a,69,33,n);text(91,85,'STIR '+p.stirs,milk);
  }
  function mini(a,x,y,plate){
    const {box,e,r,line}=a,{dish,extra}=plate;
    if(dish==='moon'){
      for(let j=-1;j<2;j++){
        const u=x+j*12,v=y-3+Math.abs(j)*4;
        e(u,v,9,6,oak);e(u,v-1,8,5,honey);e(u,v-2,7,4,custard);
        for(let k=-1;k<2;k++)line(u+k*4,v-5,u+k*4+1,v-1,bread,1);
        r(u-5,v,7,1,milk);
      }
    }else if(dish==='pan'){
      for(let j=0;j<3;j++)pancake(a,x,y-j*4,18,7,plate.result?.[j%2]||3,extra);
      box(x-4,y-11,9,5,honey,saffron,milk);
    }else if(dish==='iron'){
      const v=plate.result||[];
      for(let i=0;i<16;i++){
        const u=x-14+i%4*7,z=y-11+Math.floor(i/4)*5;
        if(v[i]||!plate.result)box(u,z,7,5,v[i]===2?bread:honey,oak,sand);
      }
    }else{
      e(x,y,18,12,teal);e(x,y-5,19,10,foam);e(x,y-5,17,8,milk);e(x,y-5,16,7,apron);
      for(let i=0;i<9;i++)e(x+wave(i*2,10),y-5+wave(i*4,5),2,2,i%2?honey:leaf);
    }
    for(let i=0;i<3;i++)e(x-11+i*8,y+3+wave(i*2,3),2,1,swatch[extra]||jade);
  }
  function served(a,n,p,packed=false){
    room(a,n,p.dish==='pan');
    if(packed)tinBox(a,141,97,teal,true);else cup(a,146,92,ruby);
    saucer(a,76,81,43,23,teal);mini(a,76,82,p);steam(a,73,61,n);
    a.line(20,67,31,90,bark,3);a.e(18,65,5,7,sand);a.line(21,67,32,90,sand,2);
  }
  const positions={
    4:[[22,62],[91,19],[160,62],[91,94]],
    6:[[46,93],[18,56],[46,19],[138,19],[164,56],[138,93]]
  };
  const heads={Pip:[7,'Male',4],Nell:[10,'Female',30],Daisy:[13,'Female',4],Sal:[8,'Male',31],
    Chef:[4,'Male',42],Jo:[12,'Female',27],Cal:[10,'Male',32],Rose:[3,'Female',37],Mara:[13,'Female',41]};
  const portraits=new Map();
  function person(a,d,name,x,y,n,facing='down',tall=34){
    if(!portraits.has(name)){
      const [id,sex,age]=heads[name]||[name==='Susie'?'susie-older':name.toLowerCase(),['Jason','Mark'].includes(name)?'Male':'Female',name==='Luna'?3:name==='Mark'||name==='Susie'?60:34];
      const profile=typeof id==='string'?AvatarMaker.namedPreset(id,sex):AvatarMaker.preset(id,sex,3);
      portraits.set(name,FarmSprites.create(profile,0,age,false));
    }
    const frame=portraits.get(name).frame(facing,0);
    d.imageSmoothingEnabled=false;
    const wide=round(.75*tall);
    d.drawImage(frame,x-(wide>>1),y-tall+wave(n*.17+x),wide,tall);
  }
  function table(a,n,d,plate,list,mode,highlight=[],trail,side){
    const {e,r,box,line}=a,l=list.length,seats=positions[l];
    wood(a);cloth(a,0,0,w,12);cloth(a,0,h-12,w,12);
    function draw(i){
      const [x,y]=seats[i],on=highlight.includes(i);
      if(on){e(x,y,16,16,saffron);e(x,y-1,15,15,honey);}
      else e(x,y+4,14,11,bark);
      const name=list[i],child=['Pip','Daisy','Luna'].includes(name);
      person(a,d,name,x,y+16,n,y<32?'down':y>82?'up':x<91?'right':'left',child?39:33);
      const col=mode==='talk'&&l===6?(i<3?teal:ruby):on?teal:plum;
      const left=x<91?-29:29,tagX=y<32?x+left:x,tagY=y<32?y-6:y+8;
      box(tagX-15,tagY,31,9,col,ink);
      a.text(tagX,tagY+2,name.toUpperCase(),milk);
    }
    for(let i=0;i<l;i++)if(seats[i][1]<36)draw(i);
    e(91,63,65,35,ink);e(91,59,65,35,oak);e(91,55,65,34,sand);
    e(91,54,61,31,bread);e(91,53,59,30,custard);
    cloth(a,76,22,30,64,ruby);
    if(l>4&&mode==='talk')for(const x of [61,121]){
      const chosen=(x===61?0:1)===side;
      e(x,55,28,23,chosen?honey:foam);e(x,55,25,20,custard);
    }
    const inside=seats.map(([x,y])=>[91+round((x-91)*.64),54+round((y-55)*.62)]);
    for(const [x,y] of inside)saucer(a,x,y,10,6);
    if(trail?.length){
      for(let k=1;k<trail.length;k++){
        const [x,y]=inside[trail[k-1]],[u,v]=inside[trail[k]];
        for(let i=1;i<10;i++){
          const s=(i+n%6/6)/10;
          r(round(x+s*(u-x))-1,round(y+s*(v-y))-1,2,2,plum);
        }
      }
      const [x,y]=inside[trail.at(-1)];e(x,y-4,9,4,teal);e(x,y-6,10,4,milk);e(x,y-6,8,3,saffron);
    }
    if(mode!=='pass'){
      saucer(a,91,56,23,12,teal);mini(a,91,56,plate);
    }
    for(let i=0;i<l;i++)if(seats[i][1]>=36)draw(i);
  }
  function boxVisit(a,n,d,name,p,returned=false){
    room(a,n,true);
    person(a,d,name,123,88,n,'left',77);
    wood(a,0,72,w,41);cloth(a,88,72,51,41,teal);
    tinBox(a,46,92,ruby,!returned);saucer(a,119,89,29,12);
    if(!returned)mini(a,118,87,p);else{
      a.box(102,78,32,16,milk,oak);a.line(102,79,118,88,sand);a.line(133,79,118,88,sand);
      a.e(118,88,3,3,ruby);
    }
  }
  function card(a,n,p,future=false){
    const {r,box,line,e}=a;
    wood(a);cloth(a,0,0,w,20,ruby);
    box(10,10,161,97,ink,plum);box(12,7,157,96,custard,bark,milk);
    r(16,9,150,90,milk);r(89,8,3,92,sand);
    for(let i=0;i<7;i++)line(86,15+i*13,95,15+i*13,ink,2);
    box(21,16,60,48,sand,oak,custard);cloth(a,24,19,54,42,teal);
    saucer(a,51,43,24,12);mini(a,51,43,p);
    for(let i=0;i<4;i++)r(21,70+i*6,40+noise(i,29)%19,1,bread);
    food(a,129,31,p.extra,1);
    for(let j=0;j<9;j++)r(100,47+5*j,40+noise(j,14)%19,1,tin);
    if(future)for(let i=0;i<8;i++)e(124+wave(i*2,21),73+wave(i*3.4,11),3,2,'#cc7a4355');
    const len=p.steps?.length||0;
    for(let i=0;i<Math.min(len,24);i++){
      const x=100+i%8*8,y=51+13*Math.floor(i/8);
      box(x,y,7,11,teal,ink);a.text(x+3,y+3,String(p.steps[i]+1),milk);
    }
  }
  function hatch(a,n,opened,late=false){
    const {e,r,line,box,text}=a;
    wood(a);cloth(a,0,0,w,16,teal);
    r(0,25,w,66,bread);r(0,87,w,7,bark);box(26,18,130,72,oak,ink,sand);
    box(32,23,118,64,plum,bark);box(35,26,112,57,late?deep:teal,ink);
    if(opened){
      for(let j=0;j<32;j++)r(41+noise(4,j)%102,30+noise(j,2)%37,1,1,creamStar(j,n));
      for(let j=0;j<3;j++)e(54+j*35,34+wave(1+j,3),3,4,honey);
      tinBox(a,77,79,ruby);cup(a,122,77,teal);steam(a,121,62,n);
      for(const i of [-1,1]){
        const x=i<0?8:149;
        box(x,23,25,64,bread,bark,sand);box(x+4,28,17,52,oak,bark);e(x+12,52,3,3,honey);
      }
    }else for(const x of [32,91]){
      box(x,23,59,64,bread,bark,sand);box(x+4,28,51,54,oak,bark);
      e(x===32?81:101,53,3,3,honey);
    }
    box(50,4,83,16,rose,bark,honey);text(91,9,opened?'OPEN ALL NIGHT':'BACK SOON',milk);
    saucer(a,91,98,28,7);
  }
  function creamStar(j,n){return j===n%32?honey:'#ffe8ab88';}
  return {w,h,room,wood,cloth,cup,steam,tinBox,ingredients,food,start,moon,skillet,iron,soup,served,mini,card,table,positions,person,boxVisit,hatch};
})();
