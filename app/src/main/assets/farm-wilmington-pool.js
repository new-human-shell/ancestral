/* The deep end runs toward the street. The shallow end bends round the
   garage toward the back steps. Leave the concrete inside the elbow open. */
'use strict';
window.FarmWilmingtonPool=a=>{
  const {canvas,r,e,f,frame,noise,shade,block,front,look,box,motion,time}=a;
  const {line}=FarmPlacesArt.kit(canvas);
  const white='#fffef0',steel='#718a98',silver='#c8dae0',rim='#34506b';
  // Inset the same footprint for the coping, the liner and the waterline.
  // The kick at the right is the little recess for the entry steps.
  function outline(d,top,color){
    const x=50+d,y=78+top,u=274-d,v=162-d,b=296-d,w=137-d;
    f([[x+12,y],[u-10,y],[u-4,y+2],[u,y+8],[u,v-14],[u-12,v-14],
       [u-12,v-8],[u-16,v-3],[u-23,v],[u-39,v],[u-68,v-5],[w+9,v-5],
       [w+3,v-3],[w,v+3],[w,b-16],[w-3,b-8],[w-10,b-2],[w-18,b],
       [x+18,b],[x+10,b-2],[x+3,b-8],[x,b-16],[x,y+9],[x+4,y+3]],color);
  }
  outline(-1,-1,'#907f77');outline(0,0,white);outline(2,2,silver);outline(3,3,'#224668');
  for(let x=61;x<264;x+=7){
    r(x,83,5,1,'#659cc1');r(x+1,82,3,3,'#659cc1');r(x+2,83,1,1,silver);
  }
  for(let y=92;y<278;y+=7)r(54,y,1,4,'#659cc1');
  outline(5,8,'#145687');outline(6,10,'#236da4');
  // Dappled light on the floor fades to cobalt below the diving board.
  const blues=['#20568a','#225f9c','#246fab','#2181b7','#2899c4','#39aec9'];
  for(let y=89;y<284;y++){
    const edge=y<141?267:y<150?254:130;
    for(let x=58;x<edge;x+=4){
      const depth=Math.min(5,Math.floor((x+245-y+noise(x,y)%22)/70));
      r(x,y,Math.min(4,edge-x),1,blues[depth]);
    }
  }
  for(let i=0;i<540;i++){
    const x=60+noise(i,9)%189,y=92+noise(i,14)%(x<119?184:55);
    r(x,y,3+i%6,1,i%3?'#94edff47':'#102f6247');
    if(i%4===0)r(x+4,y-1,3,1,'#b8fff963');
  }
  for(let i=0;i<4;i++){
    const x=240+i*7;
    r(x,108,7,33,['#58c3d2','#76d5d7','#96e2dc','#b4eee0'][i]);
    r(x,109,1,31,'#e1fff0');r(x+6,108,1,33,'#277ea390');
  }
  // Polished handrail beside the stairs and ladder against the west wall.
  function rail(x,y){
    e(x,y,4,2,rim);e(x,y-1,3,1,silver);
    line(x-23,y+3,x,y+3,'#14284c55',2);
    for(const [c,k] of [[rim,3],[white,1]]){
      line(x,y,x,y-9,c,k);line(x,y-9,x-4,y-12,c,k);
      line(x-4,y-12,x-17,y-12,c,k);line(x-17,y-12,x-22,y-4,c,k);
      line(x-22,y-4,x-22,y+3,c,k);
    }
  }
  rail(276,143);
  r(58,181,2,20,silver);r(62,181,2,20,'#e9fffd88');
  for(const y of [179,199]){
    e(45,y,3,2,steel);r(44,y-1,3,1,white);
    for(const [c,k] of [[rim,3],[white,1]]){
      line(44,y,47,y-8,c,k);line(47,y-8,54,y-8,c,k);line(54,y-8,59,y,c,k);
      line(59,y,59,y+5,c,k);
    }
  }
  // Slight diagonal keeps the mesh visible in the overhead view.
  for(let j=0;j<=12;j++){
    const x=122+3*j,y=48+8*j;
    r(x,y,1,24,'#eefaf897');
    if(j===12)break;
    for(let k=0;k<=4;k++)line(x,y+6*k,x+3,y+6*k+8,k===0||k===4?white:'#dff9ff99');
    line(x+9,y+28,x+12,y+36,'#173c6455',2);
  }
  for(const [x,y] of [[122,72],[158,168]]){
    e(x+2,y+2,9,3,shade);e(x,y,8,3,steel);e(x,y-1,8,2,white);
    r(x-1,y-25,3,24,steel);r(x-1,y-26,2,24,white);
    block('net',x-8,y-3,16,6);
  }
  const flashes=[];
  for(let i=0;i<84;i++){
    const x=65+noise(6,i)%185,y=94+noise(7,i)%(x<115?167:50);
    if(x<118||x>161&&x<232)flashes.push([x,y,i]);
  }
  const glow=time.night?'#aadaff7f':'#e7ffffcc';
  motion.push(({rect},clock)=>{
    for(const [x,y,i] of flashes){
      const wave=Math.sin(clock*1.3+i);
      if(wave>0)rect(x+wave*3,y,1+Math.round(wave*5),1,glow);
    }
  });
  block('water',50,78,224,84);block('water',50,162,87,134);
  look('wilm-pool',243,173,'Swimming pool','The volleyball net casts a perfectly straight shadow until a ripple goes by.',box(49,77,226,85));

  // Diving board and dark storage chest by the arbor.
  r(87,282,21,35,'#24344555');frame(82,300,23,18,silver,steel);
  frame(85,269,17,43,white,steel);r(99,270,2,40,silver);r(86,270,13,1,'#daeceb');
  for(const x of [88,97])for(const y of [303,308])r(x,y,2,1,steel);
  block('board',82,296,23,22);
  frame(40,301,34,21,'#2a2a39','#191d2b');frame(39,300,36,9,'#454957','#191d2b');
  r(41,301,32,1,'#6a6a71');r(54,308,6,2,'#9dacbc');
  block('chest',40,309,34,13);front(39,322,36,22);
  look('wilm-board',115,311,'Diving board','The tip of the board casts a blue shadow on the deep end.',box(49,162,89,157));

  // Pair of woven loungers tucked into the inside corner.
  for(const x of [177,202]){
    if(window.FarmMaterials?.prop('chair',x,202,{block:'chair',w:21,h:29,label:'Lounger'})===false)continue;
    e(x+2,200,12,4,shade);frame(x-9,173,19,26,'#c7a46f','#624848');
    for(let j=0;j<5;j++)r(x-7,175+j*3,15,1,'#ffdda0');
    frame(x-10,184,21,14,'#d7b57d','#624848');
    for(let j=-7;j<=7;j+=2)r(x+j,186,1,10,'#ac7e59');
    for(const u of [x-10,x+8]){
      r(u,188,3,14,'#6c534b');r(u,180,3,10,'#f6d290');
    }
    block('chair',x-10,176,21,26);
  }
  // Teak armchairs, striped cushions, ottomans and the square side table.
  const teak='#795040',light='#e6b375';
  function cushion(x,y,w,h){
    frame(x,y,w,h,'#ad4440',teak);
    for(let j=2;j<h-2;j+=5){
      r(x+1,y+j,w-2,2,'#ee8650');r(x+1,y+j,w-2,1,'#ffc768');
    }
  }
  for(const y of [106,148]){
    if(window.FarmMaterials?.prop('chair',305,y+8,{block:'chair',w:41,h:29,material:'teak',label:'Armchair'})===false)continue;
    e(307,y+6,21,4,shade);cushion(285,y-11,14,16);cushion(300,y-14,23,19);
    cushion(316,y-21,9,21);
    for(const u of [286,296,302,322])r(u,y+4,2,5,teak);
    for(const v of [y-16,y]){
      frame(300,v,26,4,light,teak);r(303,v+1,16,1,'#ffe1a0');
    }
    for(let j=0;j<3;j++)r(323,y-20+j*7,3,6,teak);
    block('chair',285,y-11,41,19);front(285,y+8,42,29);
  }
  if(window.FarmMaterials?.prop('table',313,133,{block:'table',w:15,h:18,size:.6,material:'teak',label:'Side table'})!==false){
    frame(306,115,15,13,light,teak);
    for(let x=308;x<321;x+=4)r(x,116,1,11,'#b07851');
    for(const x of [307,318])r(x,128,2,5,teak);
    block('table',306,117,15,16);
  }
};
