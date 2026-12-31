/* Both towers of the San Diego temple, the round return of the Aventine
   and the bowed roof at One Del Mar are visible from the street. */
'use strict';
window.FarmLaJollaArt=(()=>{
  const ink='#28344c',deep='#24435e',glass='#428da7',aqua='#99dfdf',ice='#cdf5ed',gold='#ffd36a',
    white='#fffdf5',cream='#ffedc5',tan='#f0c094',clay='#d58160',red='#a05245',wine='#693b48',
    pine='#1d514b',teal='#19726a',leaf='#509859',lime='#a9c84d',peach='#eb945f',shade='#322b4845';
  const noise=FarmArt.noise,still=matchMedia('(prefers-reduced-motion: reduce)');
  function canvas(w,h){return Object.assign(document.createElement('canvas'),{width:w,height:h});}
  function sky(a,night){
    const {r,e,f,w,fade}=a;
    fade(0,140,night?['#172247','#27325c','#384877','#5d5d8f','#ad7391','#da937d']:
      ['#459dda','#60b7e4','#77cde9','#9adfed','#bbeae0','#ffedbf']);
    e(57,30,13,13,night?ice:'#ffeb9a');
    if(night){
      e(52,26,12,12,'#27325c');
      for(let i=0;i<77;i++)r(noise(i,1)%w,noise(i,2)%69,1,1,white);
    }else for(let x=9;x<w;x+=93){
      const y=12+noise(x,4)%32;
      e(x,y,32,2,ice);e(x-10,y-4,12,5,white);e(x+4,y-3,11,4,white);r(x+18,y+4,17,1,ice);
    }
    for(let i=0;i<3;i++){
      const ridge=[[0,144]];
      for(let x=0;x<w+7;x+=6)ridge.push([x,83+i*17+Math.round(Math.sin(x*.035+i*3)*8)+noise(i,x)%5]);
      ridge.push([w,144]);
      f(ridge,(night?['#56537b','#353860','#293b51']:['#80a5bc','#7eaa93','#678b69'])[i]);
    }
  }
  function palm(a,x,y,height,lean){
    const {line,r,e,f}=a,u=x+lean,v=y-height;
    e(x+3,y,10,2,shade);
    for(const [i,size,col] of [[-2,5,wine],[-1,3,clay],[-1,1,tan]])line(x+i,y-3,u+i,v,col,size);
    for(let j=5;j<height-4;j+=5)r(x-2+lean*j/height,y-j,4,1,red);
    for(const s of [-1,1])for(const [dx,dy] of [[6,-17],[16,-13],[23,-2],[20,10],[10,17],[4,14]]){
      const end=u+dx*s,peak=v+Math.floor(dy/2)-7,m=u+Math.round(dx*s*.53);
      f([[u,v],[m,peak],[end,v+dy],[m,v+dy*.5+1]],pine);
      line(u,v,m,peak+1,leaf,2);line(m,peak+1,end,v+dy,teal);
      for(let i=0;i<4;i++)r(m+(end-m)*i/4,peak+(v+dy-peak)*i/4+2,1,4,pine);
      if(dy<0)line(u,v,m,peak,lime);
    }
    e(u,v+1,3,3,red);r(u-2,v,2,2,peach);
  }
  function shrubs(a,x,y,w){
    for(let j=0;j<w;j+=4){
      const u=x+j,v=y+noise(u,y)%4;
      a.e(u,v,6,4,pine);a.e(u,v-3,5,3,j%8?leaf:teal);a.r(u-3,v-6,4,1,lime);
      if(j%12)a.r(u,v-4,2,2,[cream,'#f47677',gold][noise(j,x)%3]);
    }
  }
  // Keep the two long, faceted needles and the much shorter corner pinnacles
  // legible even when the same image is reduced for the airport walk.
  function temple(a,x,y,scale=1){
    const b=FarmPlacesArt.kit(canvas(140,120)),{r,e,f,line}=b;
    const pearl='#ecfbff',stone='#d4ebf6',shadow='#99bad7',blue='#5086a6';
    function lancet(u,v,h){
      f([[u-2,v+3],[u,v],[u+3,v+3],[u+3,v+h],[u-2,v+h]],blue);
      r(u-1,v+3,3,h-3,aqua);
      for(let i=v+5;i<v+h-2;i+=6){
        r(u,i,1,2,white);r(u-1,i+2,1,1,blue);r(u+1,i+2,1,1,blue);
      }
      r(u-2,v+h,5,1,shadow);
    }
    function spike(u,v,h,w){
      f([[u-w,v],[u,v-h],[u+w,v]],white);f([[u,v-h+1],[u+w,v],[u,v+3]],stone);
      line(u+w,v,u,v-h+3,shadow);
    }
    // Glass connecting gallery and its diamond lattice.
    r(4,83,132,33,stone);r(6,85,125,27,white);r(52,73,36,40,pearl);
    for(let u=54;u<90;u+=6)lancet(u,77,17);
    r(45,95,50,2,white);r(52,97,38,2,shadow);r(44,110,56,2,stone);
    r(57,113,26,6,pearl);r(57,119,26,1,shadow);
    for(const u of [65,71,77])lancet(u,100,17);
    for(const u of [35,105]){
      r(u-23,74,46,43,shadow);r(u-21,72,39,44,white);
      for(const side of [-1,1]){
        const j=u+side*21;
        r(j-5,70,10,47,pearl);r(j+2,70,4,47,stone);
        spike(j,71,18,6);spike(j+side*5,76,13,3);
        r(j-5,77,3,39,white);r(j+5,77,1,39,shadow);
      }
      f([[u-16,78],[u-10,63],[u-10,47],[u+10,47],[u+10,63],[u+17,78]],white);
      r(u-10,47,20,66,white);r(u+7,47,4,66,stone);r(u+10,47,1,67,shadow);
      spike(u,48,39,10);
      for(const s of [-1,1]){
        spike(u+s*8,50,16,3);spike(u+s*11,59,14,3);
        r(u+s*11-2,58,5,9,pearl);r(u+s*13,67,2,37,stone);
      }
      for(const dx of [-6,0,6])lancet(u+dx,53+Math.abs(dx)/3,16);
      for(let j=-2;j<=2;j++)lancet(u+j*6,76+Math.abs(j)*2,37-Math.abs(j)*2);
      r(u-17,114,35,3,white);r(u-17,117,35,2,shadow);
    }
    r(35,6,1,7,gold);e(105,8,1,1,gold);r(104,3,2,6,'#f3ac2b');
    r(104,1,2,2,gold);r(105,3,6,1,gold);r(110,2,2,3,'#f3ac2b');
    a.d.drawImage(b.d.canvas,Math.round(x-scale*70),Math.round(y-scale*120),Math.round(scale*140),Math.round(scale*120));
  }
  function gardens(a,night,x){
    const {r,e}=a;
    for(let i=4;i>0;i--)e(x,87,68+i*3,59+i*5,night?'#8ceaff10':'#fffde512');
    temple(a,x,132);
    e(x,141,87,16,pine);e(x,138,83,13,leaf);e(x,136,78,10,lime);
    for(let y=128;y<150;y+=3){
      const d=y-114;r(x-d,y,d*2,3,white);r(x-d,y+2,d*2,1,'#95b1be');
    }
    shrubs(a,x-72,144,44);shrubs(a,x+33,144,44);
  }
  function pane(a,night,x,y,w,h){
    const {box,r}=a,warm=night&&noise(x,y)%4===0;
    box(x,y,w,h,warm?peach:deep,ink,warm?cream:aqua);
    r(x+1,y+2,w-2,Math.floor(h*.44),warm?gold:glass);
    r(x+2,y+2,1,h-3,'#e2fff477');
  }
  function entry(a,x,y){
    a.box(x-13,y-26,27,26,deep,ink,aqua);
    for(const j of [-11,1]){
      pane(a,false,x+j,y-24,11,22);a.r(x+j+(j<0?8:2),y-12,1,5,gold);
    }
    a.r(x-16,y-2,33,2,cream);
  }
  function aventine(a,night){
    const {r,e,box,text,f,line}=a;
    box(291,43,83,102,clay,wine,tan);r(292,46,72,83,tan);
    box(307,25,48,14,red,wine,tan);
    for(let x=311;x<354;x+=6)r(x,27,3,9,ink);
    f([[299,27],[331,18],[363,27]],red);line(299,26,331,17,tan,2);line(331,17,363,26,tan,2);
    f([[285,46],[331,28],[378,46]],tan);
    line(285,44,331,27,wine,3);line(331,27,378,44,wine,3);
    line(284,43,331,26,clay,2);line(331,26,378,43,clay,2);
    text(330,47,'WEWORK',wine,2);
    for(let y=62;y<=95;y+=11)for(let x=295;x<365;x+=9)pane(a,night,x,y,7,7);
    for(let x=313;x<347;x+=9)pane(a,night,x,62,9,29);
    // Curved glass bay on the east side, with narrow windows at the edges.
    e(382,140,23,6,wine);r(359,49,47,91,wine);r(360,48,45,93,clay);
    r(361,49,10,92,tan);r(396,49,8,92,'#bb6759');
    e(382,49,25,6,red);e(382,46,25,6,peach);e(382,44,23,4,tan);
    r(365,49,1,89,'#ffdd9844');r(398,52,2,87,'#7b364144');
    for(let y=56;y<135;y+=13)for(const dx of [-18,-8,4,15])pane(a,night,382+dx,y+(Math.abs(dx)>10?0:2),Math.abs(dx)>10?5:8,9);
    box(286,104,78,41,red,wine,cream);
    for(const x of [291,341])pane(a,night,x,119,17,23);
    entry(a,324,145);box(292,103,65,15,deep,ink,aqua);text(324,108,'AICADIUM',white);
    shrubs(a,288,143,22);shrubs(a,345,143,55);
  }
  function market(a,night){
    const {r,box,text,f}=a;
    box(9,84,107,61,tan,wine,cream);
    f([[5,85],[16,71],[109,71],[120,85]],red);
    for(let i=0;i<4;i++)for(let j=13-2*i;j<110+i*2;j+=5)r(j,72+3*i,4,2,clay);
    box(28,76,77,20,pine,ink,lime);text(66,81,'WHOLE FOODS',white);text(66,88,'MARKET',lime);
    for(const x of [14,83])pane(a,night,x,106,28,37);
    entry(a,62,145);
    for(let x=7;x<116;x+=10){
      r(x,100,10,12,pine);r(x,100,5,11,ice);r(x+5,100,5,9,teal);
    }
    for(const x of [15,85]){
      box(x,135,25,10,clay,wine,tan);
      for(let j=0;j<12;j++){
        const u=x+3+j%4*6,v=128+Math.floor(j/4)*4;
        a.e(u,v,3,3,pine);a.e(u,v,2,2,x===15?lime:peach);a.r(u-1,v-1,1,1,cream);
      }
    }
  }
  function bluff(a,night){
    const {r,e,box,text}=a;
    for(let x=2;x<335;x+=12)e(x,104+noise(x,11)%19,10,10,x%8===2?teal:pine);
    box(43,49,250,92,'#a97d72',wine,cream);
    for(let y=57;y<=108;y+=24)for(let x=48;x<=272;x+=20){
      r(x,y-4,16,4,cream);pane(a,night,x,y,16,14);r(x+7,y,1,14,tan);
    }
    box(39,43,258,7,tan,wine,white);
    box(129,41,78,99,'#8e6866',wine,tan);
    for(const y of [38,71,98])for(let x=140;x<197;x+=14)pane(a,night,x,y,14,20);
    for(let x=137;x<=198;x+=19)box(x,35,7,24,cream,wine,white);
    e(168,37,44,10,ink);e(168,34,44,9,tan);e(168,31,44,8,cream);
    r(126,53,84,4,tan);r(126,52,84,2,white);text(168,60,'12544',cream);
    r(134,91,68,5,tan);r(134,91,68,2,cream);entry(a,168,138);
    for(let y=136;y<149;y+=3){r(141,y,54,3,cream);r(141,y+2,54,1,'#997d80');}
    box(131,105,74,13,ink,wine,clay);text(168,109,'AICADIUM',white);
    for(const x of [132,200])r(x,117,3,22,ink);
    for(const x of [24,203]){
      for(let i=0;i<8;i++){
        const u=x+i*14;
        r(u,137,15,10,leaf);
        for(let j=0;j<3;j++)e(u+noise(u,j)%9,131+j*4,6,6,j%2?lime:leaf);
      }
      shrubs(a,x-4,142,117);
    }
    for(const x of [28,98,237,310]){
      r(x-2,95,5,40,wine);
      for(let i=0;i<28;i++){
        const y=85+i,u=x+(noise(i,x)%21-10)*i/23;
        e(u,y,6,5,teal);e(u-2,y-2,5,4,i%3?leaf:lime);
      }
    }
  }
  function street(a,night,up){
    const {r,w,h,box,text}=a,m=w/2;
    sky(a,night);
    r(0,137,w,h-137,'#d6a381');
    for(let y=138;y<h;y+=9)for(let x=-(y%18);x<w;x+=18){
      r(x,y,17,8,noise(x,y)%3?tan:'#f2cda6');r(x+1,y,16,1,cream);
    }
    r(0,174,w,37,ink);r(0,176,w,33,'#606076');r(0,173,w,1,cream);r(0,211,w,1,cream);
    for(let x=1;x<w;x+=22)r(x,193,13,1,gold);
    for(let y=178;y<209;y+=5)r(m-18,y,36,3,'#f1e4ce');
    if(up)bluff(a,night);
    else{market(a,night);aventine(a,night);}
    if(night)r(0,0,w,h,'#19174940');
    if(!up)gardens(a,night,m);
    for(const x of up?[9,327]:[8,119,277,409]){
      const h=x===119?78:88;
      if(window.FarmMaterials?.prop('tree',x,147,{w:23,h:h+14,label:'Palm'})!==false)palm(a,x,147,h,x<m?-4:4);
    }
    for(const x of [0,w-70]){
      r(x,218,70,h-218,leaf);shrubs(a,x+3,223,64);shrubs(a,x+3,237,64);
    }
    for(const [x,s] of [[m-56,'STREETS'],[m+56,up?'NOBEL DR':'HIGH BLUFF']]){
      for(const i of [-25,22])box(x+i,224,4,13,clay,wine,cream);
      box(x-35,215,70,15,teal,ink,aqua);text(x-4,220,s,white);
      for(let j=0;j<5;j++)r(x+24-j,x<m||up?224-j:220+j,1+2*j,1,gold);
    }
    const u=m-86;
    r(u,155,3,16,ink);box(u-35,149,73,13,pine,ink,white);
    text(u+1,153,up?'HIGH BLUFF DR':'NOBEL DRIVE',white);
    if(!up)for(const x of [m-39,m+39]){
      r(x-1,148,3,9,ink);box(x-3,144,7,7,night?gold:cream,ink,white);
      if(night)a.e(x,147,8,8,'#fffda425');
    }
  }
  function plant(a,x,y){
    a.e(x,y,11,3,shade);a.box(x-6,y-12,13,12,clay,wine,cream);
    for(const [dx,dy] of [[-9,16],[10,14],[-6,25],[6,24],[1,30]]){
      a.line(x,y-10,x+dx,y-dy,pine);a.e(x+dx,y-dy,4,5,teal);a.e(x+dx-1,y-dy-2,3,3,leaf);
    }
  }
  function office(a,night,old){
    const {r,e,box,text}=a;
    if(old){
      a.plank(7,65,274,156,['#b2755a','#dc9970','#edb886']);
      e(144,136,118,53,deep);e(144,134,115,50,glass);e(141,135,95,39,'#66bac2');
      for(let x=15;x<=244;x+=32)pane(a,night,x,11,30,51);
      // A curved caramel banquette below the front glass.
      for(let x=1;x<=10;x++){
        const u=x*7+11,v=Math.round((x-5.5)**2*.7)+85;
        e(u,v,9,3,shade);box(u-5,v-25,12,26,red,wine,peach);box(u-5,v-11,12,8,clay,wine,tan);
      }
      for(const x of [44,69]){
        r(x-2,88,4,11,ink);e(x,99,7,2,ink);e(x,87,12,5,ink);e(x,85,12,4,tan);
      }
      plant(a,95,81);
    }else{
      r(8,66,272,155,'#a9c6c3');
      for(let x=9;x<272;x+=24)for(let y=66;y<215;y+=24)r(x,y,Math.min(23,280-x),Math.min(23,221-y),'#bad5cc');
      for(const x of [18,222])pane(a,night,x,13,48,43);
      box(24,20,78,40,white,deep,aqua);
      for(let j=0;j<10;j++)for(let i=0;i<5;i++)r(31+j*6,26+i*5,5,4,[ice,aqua,glass,teal][noise(j,i)%4]);
      box(15,65,80,33,deep,ink,aqua);box(13,56,84,21,white,deep,ice);
      for(const x of [26,52,78]){
        box(x-8,40,19,27,glass,ink,white);r(x-5,48,12,13,deep);r(x-3,50,8,3,aqua);
        r(x+6,63,2,2,lime);
      }
      plant(a,107,94);
    }
    box(108,16,101,37,deep,ink,aqua);text(158,23,'AICADIUM',white,2);
    text(158,40,old?'WEWORK  400':'SUITE 140',gold);
    for(const x of [39,250]){
      r(x-1,4,2,19,ink);e(x,24,9,5,ink);e(x,26,8,2,gold);e(x,27,4,1,cream);
    }
    a.table(231,100,73);
    for(const x of [210,245]){
      box(x-11,49,27,22,deep,ink,aqua);r(x,70,4,6,ink);r(x-5,76,14,2,ink);
      for(let j=0;j<3;j++){e(x-5+7*j,60,3,3,aqua);e(x-5+7*j,60,2,2,deep);r(x-6+7*j,59,2,2,ice);}
      r(x-10,79,24,4,deep);r(x-8,80,20,1,glass);
    }
    plant(a,276,95);
    for(const x of [26,71,201,246]){
      box(x-1,151,22,20,deep,ink,aqua);r(x+7,170,6,4,ink);
    }
    for(const x of [59,229]){
      a.table(x,190,86);
      for(const dx of [-25,20]){
        const u=x+dx;
        box(u-9,151,21,15,deep,ink,aqua);
        for(let i=0;i<4;i++)r(u-6,154+i*3,5+noise(x,i)%9,1,i%2?gold:ice);
        box(u-10,166,23,6,'#a6b1b9',ink,white);
      }
      r(x,160,7,7,white);r(x,160,7,2,red);r(x+7,162,2,3,cream);
    }
    plant(a,15,209);plant(a,272,209);
  }
  function produce(a,x,y,label,color,shine){
    const {r,e,box,text}=a;
    box(x-38,y-32,76,33,red,wine,tan);
    for(let i=0;i<21;i++){
      const u=x-30+i%7*10,v=y-34+Math.floor(i/7)*9;
      e(u,v,4,4,ink);e(u,v-1,4,3,color);r(u-2,v-3,2,1,shine);r(u+1,v-5,3,2,leaf);
    }
    box(x-30,y-11,60,12,pine,wine,lime);text(x,y-7,label,white);
  }
  function grocer(a){
    const {box,r,e,text}=a;
    a.plank(8,64,272,154);
    for(let x=18;x<245;x+=36){
      box(x,17,35,43,teal,pine,lime);
      for(let j=0;j<4;j++)for(let i=0;i<5;i++){
        const u=x+3+6*i,v=21+j*9;
        r(u,v,4,7,[gold,clay,lime,cream][noise(u,v)%4]);r(u,v+2,4,2,white);
      }
    }
    box(83,10,122,28,pine,ink,lime);text(144,15,'WHOLE FOODS',white,2);text(144,28,'MARKET',lime);
    produce(a,58,93,'CITRUS','#f89823',cream);produce(a,230,93,'AVOCADOS',teal,lime);
    produce(a,58,173,'BERRIES','#d83455','#ffb49a');
    box(192,149,78,24,teal,pine,lime);box(191,137,80,21,tan,wine,cream);
    for(let x=200;x<261;x+=14){
      e(x,143,6,5,clay);e(x,142,6,4,peach);r(x-2,139,1,5,cream);r(x+1,138,1,5,cream);
    }
    box(201,161,60,12,pine,wine,lime);text(231,165,'BAKERY',white);
  }
  function room(a,id,night){
    const {box,text}=a;
    box(0,0,288,230,deep,ink,glass);box(7,8,274,213,cream,ink,white);
    const old=id==='la-jolla-aventine',food=id==='la-jolla-market';
    if(food)grocer(a);else office(a,night,old);
    box(108,203,72,17,food?pine:deep,ink,aqua);text(144,209,food||old?'NOBEL DR':'HIGH BLUFF',white);
    a.f([[139,220],[149,220],[144,225]],gold);
  }
  // Tall screens reveal a little extra sky and the planted median.
  // These margins never change the player's walking or zoom bounds.
  function margins(a,night,pad){
    const {r,e,w,h}=a;
    a.fade(-pad,0,night?['#0b1838','#111f41','#172247']:['#3176c0','#3687ce','#459dda']);
    if(night){
      for(let j=0;j<95;j++)r(noise(j,1)%w,-noise(j,12)%pad-1,1,1,white);
    }else for(let j=0;j<5;j++){
      const x=noise(j,13)%w,y=-12-noise(j,23)%(pad-22);
      e(x,y,31,1,'#ddf7ff9a');e(x-8,y-3,11,3,'#ddf7ff9a');r(x+17,y+3,28,1,'#ddf7ff9a');
    }
    r(0,h,w,pad,leaf);
    for(let i=0;i<11;i++)shrubs(a,0,h+3+i*10,w);
    for(const x of [w/2-56,w/2+56]){
      r(x-19,h,38,pad,clay);
      for(let y=h;y<h+pad;y+=8)r(x-18,y,36,7,tan);
    }
    for(let i=0;i<85;i++){
      const x=noise(i,20)%w,y=h+25+noise(i,28)%(pad-20);
      e(x,y,18,12,pine);e(x-1,y-4,17,9,i%2?teal:leaf);
      for(let j=0;j<16;j++)r(x+noise(i,j)%23-12,y-noise(j,i)%11,3,2,i%2?'#b782bd':'#f28a72');
    }
    if(night){r(0,-pad,w,pad,'#19174940');r(0,h,w,pad,'#19174940');}
  }
  function map(id,w,h,night){
    const nobel=id==='la-jolla-nobel',up=id==='la-jolla-bluff',pad=nobel||up?146:0;
    const sheet=canvas(w,h+2*pad),a=FarmPlacesArt.kit(sheet);
    a.d.translate(0,pad);
    if(pad){
      a.h=h;
      street(a,night,up);
      margins(a,night,pad);
    }else room(a,id,night);
    return (d,p,s)=>{
      d.drawImage(sheet,0,-pad);
      if(still.matches)return;
      if(nobel){
        for(const [x,y] of [[173,20],[243,17],[152,83],[231,96],[274,100]]){
          const k=Math.round(Math.sin(2*s+x)*4);
          if(k>0){p.rect(x-k,y,k*2+1,1,white);p.rect(x,y-k,1,k*2+1,white);}
        }
      }else if(!up&&id!=='la-jolla-market'){
        const u=Math.floor(s*9)%21;
        p.rect(201+u,53,1,14,lime);p.rect(236+u,53,1,14,lime);
      }
    };
  }
  function photograph(a,night){
    sky(a,night);a.r(0,120,200,40,teal);gardens(a,night,100);
    palm(a,15,149,100,5);palm(a,184,149,87,-5);
  }
  function templeView(a,night){
    sky(a,night);
    for(const x of [3,237])palm(a,x,72,51,x===3?5:-5);
    a.r(0,57,240,39,night?pine:leaf);
    temple(a,120,61,.48);
    for(let y=60;y<96;y+=4){
      const w=y-52;
      a.r(120-w,y,2*w,4,cream);a.r(120-w,y+3,2*w,1,tan);
    }
    shrubs(a,0,64,111);shrubs(a,132,64,110);
  }
  function wasatchView(a,night){
    const {f,r}=a;
    a.horizon(59,night);
    for(const [x,y] of [[22,19],[72,28],[177,22],[132,9],[233,31]]){
      f([[x-70,70],[x-25,y+16],[x-16,y+14],[x,y],[x+57,70]],'#746b91');
      f([[x,y],[x+57,70],[x+20,70]],'#8e95b7');
      f([[x-25,y+16],[x-16,y+14],[x,y],[x+23,y+27],[x+6,y+16],[x+1,y+25],
        [x-5,y+12],[x-9,y+18],[x-14,y+16],[x-27,y+22]],white);
    }
    r(0,69,240,27,'#9ca7c8');
    for(let x=0;x<250;x+=6)for(let j=0;j<3;j++){
      const y=51+noise(x,3)%14+6*j;
      f([[x-6,y+10],[x,y-5],[x+6,y+10]],j?pine:teal);
      r(x-1,y-3,3,3,ice);
    }
    r(0,80,240,16,'#bdd9ec');r(0,80,240,4,white);
    if(night)r(0,0,240,96,'#20235677');
  }
  function paneraView({r,e,box,text,line}){
    r(0,0,240,96,'#f8cc89');
    for(let y=0;y<72;y+=8)for(let x=y%16?-10:0;x<240;x+=20)
      r(x,y,19,7,noise(x,y)%3?clay:'#c96c48');
    box(92,11,56,26,'#304b38',wine,gold);text(120,27,'PANERA',cream);
    e(120,20,12,4,'#da792d');e(120,19,11,3,gold);
    for(const x of [114,119,124])line(x,17,x+2,19,cream,2);
    for(const x of [24,216]){
      r(x,0,2,17,wine);e(x,21,9,8,red);r(x-9,21,19,7,'#de4835');r(x-8,27,17,2,gold);
      e(x,29,6,2,cream);e(x,30,20,19,'#ffde6633');
    }
    for(const y of [52,68,84]){
      box(0,y,240,17,wine,red,tan);
      for(let x=8;x<240;x+=18){
        e(x,y-4,8,4,red);e(x,y-5,7,3,peach);e(x,y-6,6,2,gold);
        for(const j of [-4,0,4])line(x+j,y-7,x+j+2,y-5,cream);
      }
    }
  }
  function missionary(a,person,speaking,t){
    const {d,r,e,f,line,box,text}=a;
    const {style:k,appearance,tieColor:tie}=person,coast=person.mission==='lajolla';
    const edge='#1a1f35',suit=appearance.shirtColor,seam='#57668c',
      dark='#542f35',skin=['#ffce9c','#ffdbad','#ffbf8c','#ffcc98'][k],
      blond=coast?appearance.hairColor:['#ffc451','#ffe189','#f5a950','#ffdb68'][k],low=['#bd7035','#d89a55','#bf6337','#d38c37'][k];
    // The shirt collar wraps over the lapels and the diagonal club stripe.
    f([[-30,68],[-26,30],[-22,26],[-7,19],[7,19],[22,26],[26,30],[30,68]],edge);
    for(const s of [-1,1]){
      d.save();d.scale(s,1);
      f([[1,68],[1,22],[10,22],[24,29],[28,68]],suit);
      f([[0,59],[12,22],[18,28],[14,30],[18,33]],edge);
      f([[0,54],[9,21],[16,28],[12,30],[16,33]],seam);
      line(19,47,21,68,edge,2);
      d.restore();
    }
    f([[-10,22],[0,17],[10,22],[0,53]],white);
    f([[-6,14],[6,14],[6,21],[0,25],[-6,21]],clay);
    f([[-5,24],[5,24],[2,30],[4,42],[0,53],[-4,42],[-2,30]],tie);
    for(let j=0;j<2;j++)line(-2,36+j*6,2,34+j*6,cream);
    line(-2,29,2,29,ink);r(-2,25,4,1,'#ffffff77');
    box(5,35,23,12,'#101524',speaking?gold:seam);
    text(16,37,'ELDER',white);r(9,44,15,1,speaking?gold:'#9da5bd');

    // Each smile stays in place between syllables.
    const jaw=coast?[19,16,18,21][k]:k===1?20:18;
    for(const x of [-17,17]){
      e(x,3,4,5,dark);e(x,3,3,4,skin);e(x,4,1,2,clay);
    }
    f([[-18,-13],[18,-13],[17,8],[13,14],[6,jaw+1],[-6,jaw+1],[-13,14],[-17,8]],dark);
    f([[-17,-12],[17,-12],[16,8],[12,13],[6,jaw],[-6,jaw],[-12,13],[-16,8]],clay);
    f([[-16,-11],[15,-11],[14,8],[10,13],[5,jaw-2],[-6,jaw-2],[-14,10],[-16,5]],skin);
    for(const s of [-1,1]){
      const x=s*7,blink=(t+k*.63)%3.3>3.12;
      e(s*11,5,3,1,'#f59573');
      if(appearance.detail===1)for(const i of [0,1,2])r(s*(8+i*2),4+i%2,1,1,red);
      if(blink||k===2&&!speaking){
        line(x-3,1,x,-1,dark,2);line(x,-1,x+2,1,dark,2);
      }else{
        e(x,0,4,4,white);e(x,0,3,4,ink);
        r(x-1,2,3,2,glass);r(x-1,-3,2,2,white);r(x+1,0,1,1,ice);
        r(x-3,-4,6,1,dark);
      }
      const brow=k===1?-10:-7;
      line(x-3,brow,x,brow-1,red,2);line(x,brow-1,x+3,brow,red,2);
      if(appearance.glasses){
        r(x-6,-6,13,2,ink);r(x-5,4,11,1,ink);
        for(const j of [-6,5])r(x+j,-5,2,9,ink);
        r(x+3,-3,2,1,white);r(x+2,-2,1,1,white);
      }
    }
    if(appearance.glasses){r(-2,-2,5,1,ink);r(-17,-5,5,2,ink);r(13,-5,4,2,ink);}
    r(-1,2,2,2,cream);r(-1,4,3,1,clay);
    const open=speaking?[1,3,1,0,2,3,0,0][Math.floor(t*9)%8]:0;
    f([[-10,6],[-4,7],[4,7],[10,6],[6,11+open],[3,13+open],[-3,13+open],[-6,11+open]],dark);
    f([[-8,7],[-4,8],[4,8],[8,7],[5,10],[-5,10]],white);
    r(-4,10,8,1,white);r(-3,11+open,6,1,'#ff7f80');

    // A quiff, curls and a pair of mirror-image side parts.
    d.save();
    if(coast?k===0:k===3)d.scale(-1,1);
    f([[-16,1],[-20,-11],[-16,-20],[-6,-23],[11,-22],[19,-15],[17,1],[13,-10],[2,-14],[-13,-11]],dark);
    f([[-16,-1],[-19,-11],[-15,-19],[-6,-22],[10,-21],[18,-15],[16,-1],[13,-12],[2,-15],[-13,-12]],low);
    if(k===1){
      f([[-16,-14],[-20,-24],[-13,-22],[-13,-28],[-6,-24],[4,-29],[6,-25],[15,-26],[17,-15],[9,-12],[-9,-12]],dark);
      f([[-15,-14],[-18,-22],[-10,-20],[-12,-26],[-6,-22],[3,-27],[5,-23],[14,-25],[16,-16],[8,-13],[-7,-13]],blond);
      for(const x of [-12,-7,0,6])line(x,-17,x+3,-21,cream,2);
    }else if(k===2){
      for(const [x,y] of [[-11,-17],[-4,-21],[5,-20],[13,-16],[-2,-16],[-10,-14]])
        e(x,y,7,6,dark);
      for(const [x,y] of [[-11,-17],[-4,-21],[5,-20],[13,-16],[-2,-16],[-10,-14]]){
        e(x,y,6,5,low);e(x,y-1,6,4,blond);
      }
      f([[-12,-20],[-5,-25],[5,-24],[11,-20],[4,-21],[-2,-19],[-1,-22]],gold);
      r(-14,-17,4,1,cream);r(-11,-18,3,1,cream);r(3,-22,5,1,cream);
    }else{
      f([[-18,-16],[-11,-23],[1,-26],[9,-23],[13,-19],[5,-12],[-6,-9],[-4,-13],[-14,-9],[-20,-10]],dark);
      f([[-17,-16],[-11,-22],[1,-25],[9,-22],[12,-19],[4,-13],[-4,-10],[-2,-15],[-14,-10],[-19,-11]],blond);
      f([[-16,-15],[-7,-22],[3,-23],[7,-21],[-4,-20],[-10,-16]],cream);
      f([[11,-19],[17,-15],[17,-9],[10,-16]],blond);
      line(4,-18,-3,-15,low);line(-5,-17,-13,-13,low);
    }
    d.restore();
  }
  const views=new Map();
  function missionaries(a,people,index,t,night,location='lajolla'){
    const {d,r}=a;
    const key=location+(night?'N':'D');
    if(!views.has(key)){
      const sheet=canvas(240,96),paint=location==='panera'?paneraView:location==='saltlake'?wasatchView:templeView;
      paint(FarmPlacesArt.kit(sheet),night);
      views.set(key,sheet);
    }
    d.drawImage(views.get(key),0,0);
    if(still.matches)t=0;
    const xs=people.length===2?[74,166]:people.length===3?[48,120,192]:[28,84,156,212];
    people.forEach((person,i)=>{
      const speaking=i===index,lift=speaking?3+Math.round(2*Math.sin(t*6)):0;
      d.save();d.translate(xs[i],(i%2?47:36)-lift);
      missionary(a,person,speaking,t);
      if(speaking)for(const s of [-1,1]){
        const y=-20+s*3,u=2+Math.round(Math.sin(t*8)*s);
        r(s*22-u,y,2*u+1,1,gold);r(s*22,y-u,1,2*u+1,gold);r(s*22-1,y-1,3,3,white);
        r(s*22,y,1,1,gold);
      }
      d.restore();
    });
  }
  function inspect(a,missing,marked){
    const {box,e,r,text}=a;
    box(0,0,180,66,deep,ink,aqua);
    for(let i=0;i<3;i++){
      const u=34+i*56;
      e(u,28,20,20,ink);e(u,28,19,19,marked&&i===missing?gold:aqua);e(u,28,17,17,teal);
      for(const [j,x,y] of [[0,0,-10],[1,10,0],[2,0,10],[3,-10,0]]){
        if(i===missing&&j===1)continue;
        e(u+x,28+y,5,5,ink);e(u+x,27+y,4,4,cream);r(u+x-3,27+y,7,1,red);
      }
      text(u,54,'ABC'[i],white);
    }
  }
  return {temple,map,photograph,missionaries,inspect};
})();
