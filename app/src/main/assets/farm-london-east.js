/* London from pavement level. All buildings share a baseline at row 112.
   Glass, masonry and lead roofs borrow their colours from the same sky. */
'use strict';
window.FarmLondonEast=(()=>{
  const ink='#282338',deep='#29364d',slate='#465571',zinc='#73869a',grey='#968587',
    shadow='#675967',stone='#d3b599',sand='#eed5ae',cream='#fff1cc',glass='#42819a',
    sky='#84cccf',ice='#d1f2e9',gold='#ffd164',honey='#e49240',brick='#af5641',
    wine='#772f42',scarlet='#dc4844',pine='#175150',mint='#3b9281',blue='#2069a8',
    green='#446e42',leaf='#8bb450',noise=FarmArt.noise;
  function tools(a,t){
    const {r,e,f,line,text}=a;
    const b=(x,y,w,h,c,lit,edge=ink)=>a.box(x,y,w,h,c,edge,lit);
    function wall(x,y,w,h,c=stone){
      const red=c===brick||c===wine;
      b(x,y,w,h,c,red?'#e28257':cream);
      for(let j=y+3;j<y+h-2;j+=4){
        r(x+1,j,w-2,1,red?'#64183245':'#83585a30');
        for(let i=x+3+(j-y)%8;i<x+w-4;i+=10){
          r(i,j-3,1,3,'#412b4036');
          if(noise(i,j)%4===0)r(i+1,j-3,3,2,'#fff1ce46');
        }
      }
      r(x+w-6,y+1,5,h-2,'#32223955');r(x+1,y+1,2,h-2,'#fff3d646');
    }
    function sill(x,y,w,c=sand){
      r(x,y,w,5,ink);r(x+1,y+1,w-2,2,c);r(x+1,y+1,w-2,1,cream);r(x+3,y+4,w-5,2,'#31254050');
    }
    function window(x,y,w=9,h=13,arch=false){
      const lit=t.night&&noise(x,y)%4!==1;
      if(arch){
        const cx=x+(w>>1),v=y+4;
        e(cx,v,(w>>1)+1,5,shadow);e(cx,v,w>>1,4,ink);e(cx,v,(w>>1)-1,3,lit?gold:glass);
        y+=4;h-=4;
      }else r(x-1,y-1,w+2,2,sand);
      b(x,y,w,h,lit?honey:deep,lit?cream:glass);
      r(x+1,y+1,w-2,Math.floor(h*.5),lit?gold:glass);
      r(x+2,y+2,1,h-4,lit?cream:sky);
      r(x+(w>>1),y+1,1,h-2,stone);r(x+1,y+4,w-2,1,stone);
      r(x-1,y+h,w+2,2,shadow);r(x-1,y+h,w+2,1,sand);
    }
    function door(x,y,bottom,c=pine){
      e(x,y,9,8,ink);e(x,y,7,6,t.night?gold:sky);
      for(const i of [-4,0,4])line(x,y,x+i,y-5,ink);
      b(x-9,y,19,bottom-y,c,gold);r(x,y+1,1,bottom-y-1,ink);
      for(const i of [-7,2]){
        b(x+i,y+3,6,8,deep,t.night?gold:sky);
        r(x+i,y+13,5,1,gold);
      }
    }
    function steps(w){
      for(let i=0;i<3;i++){
        const l=(w>>1)+3*i;
        r(80-l,103+i*3,l*2,3,shadow);r(80-l,103+i*3,l*2,2,i?stone:sand);
      }
    }
    function tree(x,y){
      e(x,y-1,10,2,'#291c364a');r(x-2,y-15,4,14,ink);r(x-1,y-13,1,11,stone);
      for(let j=0;j<3;j++){
        e(x,y-12-j*6,10-j*2,9,pine);
        e(x-2,y-14-j*6,8-j*2,7,green);
        e(x-4+j,y-17-j*6,5-j,4,leaf);
      }
      for(let j=0;j<30;j++)r(x-5+noise(x,j)%12,y-9-noise(y,j)%18,2,1,[leaf,pine,'#e2dc68'][j%3]);
    }
    function lamp(x,y){
      r(x-1,y-21,3,20,ink);r(x,y-21,1,18,zinc);b(x-3,y-6,7,6,slate);
      if(t.night)e(x,y-22,11,12,'#ffae492e');
      b(x-4,y-25,9,8,t.night?gold:sand,cream);r(x,y-24,1,6,shadow);
      f([[x-6,y-25],[x,y-30],[x+6,y-25]],ink);r(x,y-30,1,2,gold);
    }
    function columns(x,y,w,h,num){
      for(let i=0;i<num;i++){
        const u=x+Math.round((w-7)*i/(num-1));
        b(u,y,7,h,stone,sand,shadow);r(u+1,y+1,2,h-2,cream);
        r(u+4,y+1,1,h-2,grey);r(u-1,y,9,3,sand);r(u-1,y+h-3,9,2,cream);
      }
    }
    function pediment(x,y,w,h){
      f([[x-w,y],[x,y-h],[x+w,y]],ink);
      f([[x-w+4,y],[x,y-h+2],[x+w-4,y]],cream);
      f([[x-w+12,y],[x,y-h+5],[x+w-12,y]],shadow);
      for(let i=-2;i<=2;i++){
        e(x+i*6,y-4,2,2,sand);r(x+i*6-2,y-3,5,3,stone);
      }
      e(x,y-6,4,4,gold);r(x-1,y-8,3,4,wine);sill(x-w,y,w*2);
    }
    function roof(x,y,w,h){
      f([[x,y],[x+9,y-h],[x+w-9,y-h],[x+w,y]],ink);
      f([[x+3,y-1],[x+11,y-h+2],[x+w-11,y-h+2],[x+w-3,y-1]],slate);
      for(let j=3;j<h-1;j+=4){
        const dx=Math.round(j*8/h)+2;
        r(x+dx,y-j,w-2*dx,1,deep);
        for(let i=x+dx+2;i<x+w-dx-2;i+=7)r(i,y-j-2,3,1,zinc);
      }
      r(x,y,w,3,ink);r(x+1,y,w-2,1,zinc);
    }
    return {r,e,f,b,line,text,wall,sill,window,door,steps,tree,lamp,columns,pediment,roof};
  }
  function cathedral(p){
    const {r,e,f,b,wall,window,columns,sill,steps,door,pediment,lamp,line}=p;
    // The lantern, drum and projecting portico of St Paul's west front.
    e(80,43,27,28,ink);e(80,43,25,26,slate);e(75,39,19,21,zinc);
    for(let i=-3;i<=3;i++){
      line(80+i*2,18,80+i*6,29,deep);line(80+i*6,29,80+i*8,43,deep);
      line(81+i*6,29,81+i*8,43,sky);
    }
    b(75,8,11,12,stone,cream);r(79,10,3,8,deep);
    e(80,8,6,4,ink);e(79,7,4,3,slate);r(80,0,1,7,gold);r(78,2,5,1,gold);
    sill(72,17,17);sill(51,39,59);b(52,43,57,21,shadow);
    columns(53,44,55,16,7);sill(49,58,63);
    wall(18,63,124,42);sill(15,78,130);
    for(const x of [28,132]){
      wall(x-12,47,25,58);b(x-9,34,19,17,sand,cream);window(x-5,36,11,12,true);
      e(x,34,9,6,ink);e(x-1,33,7,5,zinc);
      f([[x-7,29],[x,17],[x+7,29]],deep);r(x,13,1,8,ink);e(x,15,1,2,gold);
      sill(x-13,48,27);sill(x-14,70,29);
      e(x,61,8,8,shadow);e(x,61,6,6,deep);line(x,61,x+4,59,gold);r(x,56,1,6,cream);
      window(x-5,80,11,19,true);
    }
    b(42,65,77,40,shadow);for(const x of [51,64,76,88,100])window(x,66,9,11,true);
    columns(43,65,75,15,6);pediment(80,62,42,17);sill(37,77,86);
    for(const x of [57,80,103])door(x,88,104,deep);
    columns(40,82,28,22,3);columns(93,82,28,22,3);steps(87);lamp(10,110);lamp(150,110);
  }
  function bank(p){
    const {r,b,wall,columns,sill,window,door,pediment,steps,lamp,roof,tree,text}=p;
    wall(26,20,108,47,sand);roof(21,21,118,13);
    for(let i=0;i<8;i++)window(31+i*13,27,8,14);
    wall(7,48,146,56);sill(5,45,150);
    for(const x of [14,31,117,134]){
      window(x,55,11,19,true);window(x,81,11,15,true);
    }
    for(const x of [11,129])sill(x,77,24);
    b(42,54,76,50,shadow);door(80,83,104,deep);
    columns(41,58,27,46,3);columns(93,58,27,46,3);
    b(37,48,86,14,sand,cream);text(80,53,'BANK OF ENGLAND',deep);
    pediment(80,44,46,20);steps(83);
    for(const x of [11,148])tree(x,108);
    for(const x of [32,128])lamp(x,110);
  }
  function office(p,id,t){
    const {r,b,f,window,sill,wall,roof,door,steps,tree,lamp,text,line}=p;
    if(id==='jewry'){
      // The alley remains visible between the brick and Portland stone bays.
      for(let i=0;i<3;i++){
        const x=[6,55,104][i],y=[32,21,38][i];
        wall(x+6,y-15,7,18,brick);wall(x,y,49,106-y,i===1?sand:brick);roof(x-2,y,53,14);
        for(let j=0;j<3;j++){
          const v=y+7+17*j;
          if(v>71)break;
          for(let k=0;k<3;k++)window(x+6+k*14,v,9,12,j===0);
        }
        sill(x-1,78,51);
        if(i!==1)for(let k=0;k<2;k++)window(x+7+k*20,85,14,16,true);
      }
      b(54,73,52,12,deep,gold);text(80,77,'OLD JEWRY',cream);
      door(80,89,106,wine);steps(31);
      for(const x of [14,143])lamp(x,109);
      return;
    }
    const court=id==='lane';
    if(court){
      wall(8,35,144,66);roof(5,34,150,16);
      for(const x of [14,127])for(const y of [42,62,82])window(x,y,16,14,true);
    }
    const l=court?37:18,w=160-l*2;
    b(l,10,w,94,deep,cream);
    for(let j=0;j<5;j++)for(let x=l+3;x<160-l-8;x+=10){
      const y=14+j*15,lit=t.night&&noise(x,j)%3===0;
      r(x,y,8,13,lit?gold:glass);r(x,y,8,6,lit?cream:sky);
      r(x+2,y+10,5,3,slate);r(x+3,y+8,1,3,slate);
      if((x+j*10)%50<24)line(x+1,y+6,x+6,y+1,ice);
    }
    for(let x=l+1;x<159-l;x+=20)r(x,12,2,91,court?grey:zinc);
    if(court){
      b(24,49,111,17,deep,zinc);text(80,55,'NEW COURT',cream);
      for(const x of [36,117])b(x,63,8,41,slate,zinc);
    }else{
      r(15,6,130,6,ink);r(16,6,128,2,sky);
      for(let i=0;i<6;i++)b(20+21*i,72,15,31,slate,zinc);
      b(13,41,70,20,ink,slate);text(48,46,'WEWORK',cream,2);
    }
    b(56,78,49,28,deep,zinc);door(80,87,105,glass);steps(46);
    for(const x of [12,148])tree(x,110);
    for(const x of [40,120])lamp(x,108);
  }
  function shops(p,id){
    const {r,b,e,f,line,window,wall,roof,sill,door,lamp,text,tree}=p;
    const [label,trim,base]={
      pub:['COCK AND GOBBLER',wine,sand],arms:['QUEENS ARMS',pine,brick],
      ankles:['SHAKESPEARES ANKLES',deep,sand],host:['YOUTH HOSTEL',mint,brick],
      eat:['EAT',honey,stone],islington:['ANGEL',scarlet,brick]
    }[id];
    const arch=id==='islington',food=id==='eat',tudor=id==='pub'||id==='ankles',host=id==='host';
    const y=arch?48:food?37:host?24:32;
    for(const x of [29,117]){
      wall(x,y-18,13,22,brick);
      for(let i=0;i<2;i++)b(x+i*7,y-22,6,8,brick,stone);
    }
    wall(18,y,124,105-y,base);roof(14,y,132,16);
    if(tudor){
      for(const x of id==='pub'?[44,80,116]:[37,123]){
        const peak=id==='pub'?9:3;
        f([[x-22,y+5],[x,peak],[x+22,y+5]],ink);
        f([[x-18,y+5],[x,peak+5],[x+18,y+5]],sand);
        r(x-2,peak+3,4,30,ink);r(x-10,peak+17,21,2,ink);
      }
      for(let x=19;x<=140;x+=20){
        r(x,y,3,42,ink);if(x>125)break;
        line(x+2,44,x+20,63,ink,2);line(x+2,63,x+20,44,ink,2);
      }
      r(17,47,126,3,ink);
    }
    if(arch){
      for(let i=0;i<5;i++)window(25+i*24,51,15,13,true);
      e(80,34,21,21,ink);e(80,34,19,19,scarlet);e(80,34,12,12,cream);
      b(51,27,59,14,blue,sky);text(80,32,label,cream);
    }else{
      for(let i=0;i<6;i++){
        const u=24+i*20;
        window(u,y+7,13,host?12:18,!tudor);
        if(host)window(u,48,13,12);
        b(u-1,60,15,5,trim,gold);
        for(let k=0;k<6;k++)e(u+2*k,59-noise(i,k)%3,2,2,[green,leaf,scarlet,gold][k%4]);
      }
    }
    sill(14,64,132);b(15,67,130,39,trim,stone);
    b(13,65,134,14,trim,gold);text(80,70,arch?'UNDERGROUND':label,food?ink:cream);
    for(const x of [21,96]){
      b(x,81,42,20,deep,cream);
      for(let i=0;i<4;i++){
        const u=x+3+i*10;
        r(u,83,7,14,arch?glass:honey);r(u,83,7,7,arch?sky:gold);r(u,87,7,1,trim);
        if(food){
          f([[u,97],[u+6,91],[u+6,97]],cream);r(u,96,7,1,pine);r(u,98,7,1,stone);
        }else if(!arch){
          r(u+2,94,3,4,i%2?pine:wine);r(u+3,92,1,2,pine);r(u+2,96,3,1,cream);
        }
      }
      if(food||host||id==='arms'){
        for(let i=0;i<9;i++){
          const col=i%2?cream:trim;
          r(x-1+5*i,79,5,6,col);e(x+1+5*i,85,2,2,col);
        }
      }
    }
    door(80,86,107,arch?deep:trim);
    r(68,105,25,4,shadow);r(68,105,25,2,stone);
    if(arch){for(let i=0;i<5;i++)r(73,94+i*2,15,1,zinc);}
    if(food){b(58,57,45,22,honey,cream);text(80,63,label,ink,2);r(94,71,2,2,ink);}
    if(tudor||id==='arms'){
      // Hanging sign, each with its own gilded pictogram.
      r(5,56,18,2,ink);r(8,58,1,6,ink);r(17,58,1,6,ink);
      b(3,62,20,26,trim,gold);r(5,64,16,1,gold);r(5,85,16,1,gold);
      if(id==='pub'){
        e(13,73,4,3,cream);e(16,70,2,2,cream);r(16,67,2,2,scarlet);
        r(18,70,2,1,gold);line(7,68,10,73,pine,2);r(13,76,1,3,gold);
        text(13,79,'1531',gold);
      }else if(id==='arms'){
        f([[6,70],[11,74],[13,68],[16,74],[20,70],[18,79],[8,79]],gold);
        r(9,80,9,2,gold);e(13,76,1,2,wine);
      }else{
        line(17,68,8,80,gold);f([[11,74],[13,69],[19,67],[16,72]],cream);r(7,81,11,1,gold);
      }
    }else tree(10,108);
    if(host)for(let i=0;i<7;i++){
      const x=24+i*17,v=16-Math.floor((i-3)**2/2);
      line(x-5,v-1,x+13,v,ink);f([[x,v],[x+7,v],[x+4,v+7]],[mint,gold,scarlet][i%3]);
    }
    lamp(150,109);
    if(!arch&&!food){
      b(26,96,15,14,deep,honey);
      for(let j=0;j<3;j++)r(29,99+j*3,8-j,1,j?cream:gold);
    }
    if(id==='arms'||tudor){
      for(const x of [47,120]){
        e(x,105,10,2,ink);b(x-6,96,13,11,brick,sand);
        r(x-5,99,11,2,ink);r(x-5,104,11,1,ink);
      }
    }
  }
  function tower(p){
    const {r,e,b,wall,sill,window,f,lamp}=p;
    function parapet(x,y,w){
      sill(x-1,y,w+2);
      for(let i=x;i<=x+w-5;i+=8)b(i,y-6,6,8,stone,cream);
    }
    function turret(x,y){
      wall(x-9,y,19,39,sand);e(x,y,10,8,ink);e(x-1,y,9,7,slate);
      e(x-4,y-2,4,4,zinc);r(x,y-16,1,10,ink);r(x-1,y-15,3,2,gold);
      sill(x-10,y+2,21);window(x-3,y+9,7,14,true);
    }
    for(const x of [48,111])turret(x,17);
    wall(37,33,86,58,sand);parapet(36,32,88);
    for(let i=0;i<5;i++)for(const y of [41,58])window(47+14*i,y,8,12,true);
    for(const x of [36,124])turret(x,34);
    wall(9,76,142,28);parapet(9,75,142);
    for(const x of [21,139,60,100]){
      wall(x-11,62,23,44,sand);parapet(x-12,62,25);
      for(const y of [71,87]){r(x-1,y,3,10,ink);r(x-3,y+3,7,1,ink);}
      sill(x-12,99,25);
    }
    f([[68,106],[68,88],[80,78],[92,88],[92,106]],ink);
    for(let i=0;i<5;i++)r(71+4*i,89,1,17,slate);
    for(let j=0;j<3;j++)r(70,90+j*5,20,1,grey);
    r(79,91,2,2,gold);r(77,77,6,6,scarlet);r(79,77,2,6,cream);r(77,79,6,1,cream);
    r(66,106,28,3,grey);lamp(40,110);lamp(120,110);
  }
  function bridge(p){
    const {r,e,f,line,b,sill,window,wall}=p;
    // Bridge deck runs north/south. Leave the centre 27 pixels open.
    r(61,0,39,112,ink);r(65,0,31,112,grey);r(68,0,24,112,stone);
    for(let y=1;y<110;y+=5){r(68,y,24,1,'#775d5a40');r(69+(y%7),y+2,6,1,sand);}
    for(const x of [62,96]){
      r(x,0,3,112,blue);
      for(let y=1;y<111;y+=8)r(x,y,3,2,ice);
    }
    for(const side of [-1,1]){
      const x=80+side*32;
      for(let i=0;i<42;i++){
        const u=x+side*i,v=34+Math.round(39*(1-(1-i/42)**2));
        if(i%6===0)r(u,v,2,77-v,ice);
        r(u,v,2,5,blue);r(u,v,2,1,ice);
      }
      r(side<0?0:100,75,60,6,deep);r(side<0?0:100,76,60,3,sky);
      e(x,81,19,6,'#16455a99');sill(x-18,77,36);
      wall(x-15,29,31,48,sand);
      f([[x-17,31],[x,11],[x+17,31]],ink);f([[x-13,30],[x,14],[x+13,30]],slate);
      for(const j of [-12,12]){
        b(x+j-3,20,7,47,stone,cream);f([[x+j-5,21],[x+j,8],[x+j+5,21]],deep);
        r(x+j,6,1,5,gold);r(x+j-1,24,2,7,ink);
      }
      sill(x-17,32,34);window(x-7,39,14,16,true);
      sill(x-17,56,34);e(x,69,9,8,ink);r(x-9,68,19,9,ink);
      r(x-8,69,17,8,glass);r(x-8,72,16,1,sky);
      r(x,1,1,16,ink);r(x+1,2,8,5,cream);r(x+3,2,1,5,scarlet);r(x+1,4,8,1,scarlet);
    }
  }
  function dragon({r,b,e,f,line}){
    // A silver dragon holding a St George shield atop its stone plinth.
    b(3,35,22,5,grey,cream);b(6,29,16,7,stone,sand);b(4,27,20,4,grey,cream);
    f([[10,20],[11,9],[23,0],[19,7],[26,6],[20,12],[25,12],[16,20]],ink);
    f([[12,16],[13,9],[20,3],[17,9],[22,8],[17,14],[21,13],[15,18]],zinc);
    line(12,16,19,5,ice);line(12,18,21,9,stone);
    e(14,20,5,6,deep);e(13,20,4,5,zinc);
    line(12,17,9,8,ink,4);line(12,17,9,8,ice,2);
    f([[1,10],[7,7],[5,2],[10,6],[13,2],[12,10],[2,14]],ink);
    r(3,9,8,3,zinc);r(6,8,5,2,ice);r(7,9,2,1,scarlet);
    r(1,12,5,1,scarlet);line(15,22,21,24,slate,2);
    line(22,24,26,19,deep,2);r(25,17,2,3,zinc);
    r(14,23,3,5,ink);r(11,26,5,1,ice);
    f([[1,16],[13,16],[11,24],[7,28],[3,24]],ink);
    f([[2,17],[12,17],[10,24],[7,26],[4,24]],cream);
    r(6,17,2,9,scarlet);r(3,20,8,2,scarlet);
  }
  function eye(p,t){
    const {r,b,line,e,lamp,tree}=p;
    for(let i=0;i<72;i++){
      const q=i*Math.PI/36,u=(i+1)*Math.PI/36;
      const point=(angle,radius)=>[80+Math.round(radius*Math.cos(angle)),50+Math.round(radius*Math.sin(angle))];
      for(const [radius,col,size] of [[45,deep,3],[45,ice,1],[41,slate,2],[41,cream,1]])
        line(...point(q,radius),...point(u,radius),col,size);
      line(...point(q,i%2?41:45),...point(u,i%2?45:41),zinc);
      if(i%3===0)line(...point(q,41),80,50,t.night?'#fde2a7ab':'#3d4c68b5');
    }
    for(const x of [54,104]){
      line(x,103,78,49,ink,5);line(x+1,102,79,50,ice,3);
    }
    e(80,50,7,7,deep);e(80,50,5,5,cream);e(80,50,3,3,scarlet);
    b(30,98,100,10,slate,cream);
    for(let i=0;i<10;i++)r(33+10*i,101,5,4,t.night?gold:sky);
    for(const x of [15,144])tree(x,109);
    lamp(37,110);lamp(122,110);
  }
  const shopsList=['islington','host','eat','pub','arms','ankles'];
  function draw(a,id,x,y,t){
    const small=id==='dragon',p=tools(a,t);
    a.d.save();a.d.translate(x-(small?14:80),y-(small?40:112));
    if(!small&&id!=='bridge')a.e(80,105,77,6,'#301f3b4a');
    if(id==='city')cathedral(p);
    else if(id==='bank')bank(p);
    else if(['jewry','moorgate','lane'].includes(id))office(p,id,t);
    else if(shopsList.includes(id))shops(p,id);
    else if(id==='tower')tower(p);
    else if(id==='bridge')bridge(p);
    else if(id==='eye')eye(p,t);
    else if(small)dragon(p);
    a.d.restore();
  }
  function motion(a,id,x,y,t,n){
    const {r,e,line}=a;
    if(id==='eye'){
      for(let i=0;i<20;i++){
        const q=n*.055+i*Math.PI/10,cx=x+Math.round(46*Math.cos(q)),cy=y-62+Math.round(46*Math.sin(q));
        e(cx,cy,5,3,ink);e(cx,cy-1,4,2,i===0?scarlet:t.night?gold:sky);
        r(cx-2,cy-2,4,1,ice);r(cx,cy-1,1,2,deep);
      }
    }else if(id==='tower'){
      // Raven on the battlement. Every so often he spreads one wing.
      const u=x+15+Math.round(12*Math.sin(n*.7)),v=y-39;
      e(u,v,4,2,ink);e(u+2,v-3,2,2,ink);r(u+3,v-4,1,1,cream);r(u+4,v-3,2,1,deep);
      line(u-2,v,u-7,v-(n%6<.45?6:1),ink,2);
    }else if(id==='bridge'){
      for(const dx of [-66,-48,48,66])r(x+dx+Math.round(Math.sin(n+dx)*5),y-29,7,1,ice);
    }else if(shopsList.includes(id)&&id!=='islington'){
      const chimney=id==='host'?2:id==='eat'?15:10;
      for(let i=0;i<3;i++){
        const h=(n*5+i*4)%12;
        e(x+42+Math.floor(h*.7),y-112+chimney*(1-h/12),2+i,1,'#fff1d363');
      }
    }
  }
  return {draw,motion};
})();
