/* The Green Line. A barrel roof in the market, cable wheels above the
   junction, a riverside marquee and the uneven steps of the old quay. */
'use strict';
window.FarmLoopArt=(()=>{
  const ink='#262339',pitch='#141b30',slate='#424865',plum='#64425b',berry='#873c56',red='#c4433e',
    pink='#e98972',rose='#bb736f',peach='#ffba7c',gold='#ea9c45',sun='#ffda7a',cream='#ffefd0',
    white='#fcfff9',sage='#abc073',green='#3d855e',pine='#225252',foam='#a8d2ba',sea='#499a91',lake='#39739a',
    dusk='#5b6292',purple='#8871a1',brown='#603545',wood='#995743',cedar='#c67548',flax='#edb36f';
  const paint=[berry,green,lake,red,slate,plum,sea,cedar,sage,pink];
  const noise=FarmArt.noise;
  function ring(a,x,y,rx,ry,c,edge=ink){
    a.e(x,y,rx,ry,edge);a.e(x,y,rx-1,ry-1,c);
  }
  function arch(a,x,y,w,h,c,d){
    a.e(x,y,w,h,c);a.r(x-w,y,w*2+1,h,c);
    a.e(x,y,w-4,h-5,d);a.r(x-w+4,y,w*2-7,h,d);
  }
  function sign(a,x,y,label,color=berry,scale=1){
    const width=label.length*5*scale+12;
    a.box(x-width/2,y,width,11+5*scale,color,ink,sun);
    a.text(x,y+6,label,cream,scale);
  }
  function clock(a,x,y,r,t){
    const hand=(m,l,c,s)=>{
      const theta=m*Math.PI*2;
      a.line(x,y,x+Math.sin(theta)*l,y-Math.cos(theta)*l,c,s);
    };
    ring(a,x,y,r+2,r+2,gold);ring(a,x,y,r,r,cream,wood);
    for(let i=0;i<12;i++){
      const theta=i*Math.PI/6;
      a.r(x+(r-3)*Math.sin(theta),y-(r-3)*Math.cos(theta),1,2,ink);
    }
    hand(t.minutes/720,r*.44,ink,2);hand(t.minutes/60,r*.71,berry,1);
  }
  function vines(a,x,y,n,potted=false){
    const {r,e,box,f}=a;
    if(potted){
      f([[x-13,y-12],[x+14,y-12],[x+9,y+4],[x-9,y+4]],wood);
      box(x-15,y-16,30,6,cedar,ink,flax);
      r(x-7,y-10,3,11,gold);y-=16;
    }
    for(let i=0;i<n;i++){
      const v=noise(i+3,11),u=x+(v%25)-12,h=y-5-v%19;
      a.line(x,y,u,h,pine,2);e(u,h,6,6,pine);
      e(u,h-2,5,4,i%3?green:sea);e(u-2,h-3,3,2,sage);
      if(i%3===0){e(u+4,h,3,3,i%2?pink:gold);r(u+3,h-1,2,2,sun);}
    }
  }
  function seat(a,x,y,c=sea){
    const {r,box}=a;
    box(x-27,y-20,54,16,c,ink,foam);r(x-20,y-14,40,1,ink);
    box(x-28,y-7,56,6,c,ink,cream);
    for(const u of [-24,21])r(x+u,y-2,4,6,ink);
  }
  function tram(a,x,y,t={},color=pine,doors=false,light=0){
    const {r,e,box}=a;
    for(const i of [-1,1]){
      a.line(x,y-54,x+i*12,y-63,ink,2);
      a.line(x+i*12,y-63,x,y-71,ink,2);
      ring(a,x+i*41,y-1,7,7,slate);
      r(x+i*41-3,y-2,6,2,gold);
    }
    r(x-13,y-71,27,2,ink);r(x-67,y-6,134,2,ink);
    box(x-62,y-50,124,46,color,ink,cream);
    box(x-65,y-53,130,6,wood,ink,peach);box(x-48,y-57,96,5,slate,ink,peach);
    r(x-60,y-46,120,21,cream);r(x-61,y-21,122,2,sun);
    r(x-61,y-8,122,2,red);
    for(let j=0;j<7;j++){
      const u=x-59+j*17,board=j===3;
      box(u,y-44,16,board?39:18,board&&doors?pitch:t.night?gold:lake,ink,board?flax:foam);
      if(!board||!doors){
        const h=noise(j,10)%4;
        r(u+1,y-42,14,10,t.night?sun:sea);r(u+2,y-41,3,9,cream);
        if(!board&&h){
          e(u+6+h,y-34,4,4,slate);e(u+7+h,y-33,3,3,brown);r(u+3+h,y-30,9,3,ink);
        }
        if(board){r(u+1,y-26,14,19,brown);r(u+7,y-44,2,38,ink);}
      }else{r(u+1,y-11,14,5,slate);r(u+1,y-7,14,2,sun);}
      if(!board)r(u+1,y-15,14,1,green);
    }
    if(light)e(x+62,y-14,9,6,'#fff2a554');
    ring(a,x+60,y-14,4,4,cream);ring(a,x-60,y-14,3,3,red);
    a.text(x-32,y-16,'GREEN',cream);a.text(x+29,y-16,'14',cream);
  }
  function railway(a,x,y,t){
    const {r,line}=a;
    r(x-100,y-71,200,1,ink);r(x-100,y-68,200,1,ink);
    for(const i of [-1,1]){
      r(x+82*i,y-86,3,87,ink);r(x+82*i-7,y-79,18,3,ink);
      r(x+82*i-3,y-57,9,4,sun);
    }
    for(let j=0;j<24;j++)r(x-96+j*8,y+1,5,8,wood);
    r(x-96,y+3,192,3,ink);r(x-96,y+4,192,1,foam);
    tram(a,x,y-3,t,pine,true,1);
    r(x-75,y+7,150,4,gold);
  }
  function masonry(a,x,y,w,h,c){
    a.box(x,y,w,h,c,ink,cream);
    for(let j=0;j<Math.floor(h/6);j++)for(let i=0;i<Math.floor(w/11)-1;i++){
      a.r(x+3+11*i+5*(j%2),y+j*6+2,9,4,noise(i,j)%3?'#260f301b':'#ffedab17');
    }
  }
  function shop(a,x,y,key,t){
    const {r,e,f,box,line}=a;
    const title=FarmLoop.maps[key][1],pair=['counter','tower','hall','book'].includes(key);
    const c=({counter:red,garden:pine,tower:slate,garage:wood,hall:berry,booth:plum,book:lake,steps:pine})[key];
    if(key==='steps'){
      for(let j=0;j<14;j++)box(x-32-j*2,y-97+j*7,64+j*4,10,j%2?slate:dusk,ink,foam);
      for(const u of [-1,1]){
        line(x+u*28,y-112,x+u*60,y-21,ink,3);
        for(let j=0;j<4;j++)r(x+u*(31+8*j),y-112+24*j,4,27,brown);
      }
      sign(a,x,y-78,title,c);return;
    }
    masonry(a,x-68,y-87,136,88,pair?cedar:rose);
    if(key==='garden'||key==='counter'){
      e(x,y-87,69,42,ink);e(x,y-87,67,40,sea);r(x-67,y-86,134,58,sea);
      for(let i=0;i<13;i++){
        const dx=i*10-60,h=Math.floor(38*Math.sqrt(1-dx*dx/(65*65)));
        r(x+dx,y-87-h,2,95+h,pine);r(x+dx+2,y-87-h,3,h+45,'#dcfff456');
      }
      for(let j=0;j<24;j++)vines(a,x-55+5*j,y-14,2);
      for(let j=0;j<3;j++)r(x-68,y-87+32*j,136,4,pine);
    }else{
      if(key==='tower'){
        masonry(a,x-26,y-125,52,61,slate);clock(a,x,y-106,16,t);
      }else if(key==='booth'){
        box(x-38,y-119,76,25,plum,ink,cream);ring(a,x,y-106,18,18,lake);ring(a,x,y-106,13,13,ink);
        e(x-6,y-111,4,3,white);
      }else{
        f([[x-78,y-85],[x-49,y-117],[x+47,y-117],[x+78,y-85]],ink);
        for(let i=0;i<6;i++)r(x-48-4*i,y-116+i*5,96+8*i,4,c);
      }
      box(x-71,y-91,142,7,c,ink,sun);
      for(const i of [-1,1]){
        arch(a,x+43*i,y-42,20,29,ink,t.night?gold:lake);
        r(x+43*i-1,y-69,3,57,brown);r(x+43*i-18,y-49,36,3,brown);
        r(x+43*i-13,y-44,4,23,t.night?sun:foam);
      }
    }
    box(x-20,y-51,40,51,c,ink,flax);
    box(x-16,y-47,32,42,t.night?gold:slate,ink);
    r(x-15,y-16,30,11,brown);r(x-1,y-47,2,42,ink);r(x+2,y-24,3,3,sun);
    if(key==='garage'){
      box(x-49,y-55,98,55,ink,brown);
      for(let j=0;j<7;j++)r(x-47,y-54+j*5,94,4,j<4?slate:dusk);
      for(const i of [-1,1])ring(a,x+17*i,y-12,10,10,slate);
      line(x-15,y-10,x+17,y-21,sun,2);
    }
    if(key==='counter'||key==='book'||key==='hall'){
      for(let j=0;j<14;j++){
        const u=x-70+j*10,b=j%2?c:cream;
        r(u,y-68,10,12,b);e(u+5,y-55,5,5,b);
      }
    }
    if(key==='hall'||key==='booth')for(let i=0;i<13;i++){
      r(x-60+i*10,y-78,5,5,sun);r(x-59+i*10,y-77,2,2,white);
    }
    sign(a,x,y-89,title,c,2);
    vines(a,x-60,y-4,6,true);vines(a,x+60,y-4,5,true);
  }
  function plaza(a,id,t){
    const {r,e,f,box,w,h,line}=a;
    const deck=id==='quay',glass=id==='market',paving=deck?wood:id==='strand'?rose:glass?flax:slate;
    a.horizon(105,t.night);
    if(deck||id==='strand'){
      r(0,69,w,68,lake);
      for(let i=0;i<127;i++)r(noise(i,5)%w,70+noise(i,1)%64,1+noise(i,13)%10,1,i%2?foam:sea);
      for(const x of [12,239,484]){
        const y=x===239?85:106;
        r(x,y,41,6,brown);r(x+18,y-33,2,33,wood);
        f([[x+16,y-32],[x-2,y-4],[x+15,y-4]],cream);f([[x+20,y-24],[x+39,y-4],[x+21,y-4]],sun);
      }
    }else FarmRowArt.skyline(a,109,t);
    r(0,126,w,h-126,paving);
    for(let y=126;y<h;y+=deck?10:14){
      r(0,y,w,2,'#3d223446');r(0,y+2,w,1,'#ffe9a04e');
      for(let x=noise(2,y)%42;x<w;x+=deck?127:34){
        r(x,y,2,deck?10:14,'#3919354d');
        if(deck){r(x+3,y+5,1,1,cream);r(x-3,y+5,1,1,cream);}
      }
    }
    if(glass){
      for(let j=0;j<=14;j++){
        const x=259-266*Math.cos(Math.PI*j/14),y=114-112*Math.sin(Math.PI*j/14);
        if(j<14){
          const u=259-266*Math.cos(Math.PI*(j+1)/14),v=114-112*Math.sin(Math.PI*(j+1)/14);
          f([[x,y],[u,v],[u,125],[x,125]],j%2?'#aff7da35':'#ccfdd255');
          line(x,y,u,v,pine,5);line(x,y,u,v,foam,2);
        }
        r(x,y,2,125-y,pine);
      }
    }else if(id==='wye'){
      for(const i of [-1,1]){
        const x=259+105*i;
        r(x,50,4,93,ink);r(x-14,47,31,5,slate);
        for(let j=-1;j<=1;j++)r(x+j*11,42,3,8,brown);
        line(x,42,x+i*104,30,ink);line(x+i*104,30,x+i*169,13,ink);
      }
    }else if(id==='strand'){
      for(let i=0;i<34;i++){
        const x=15*i,y=21+21*Math.sin(i*Math.PI/33);
        line(x,y,x+16,21+21*Math.sin((i+1)*Math.PI/33),ink);
        f([[x,y+1],[x+12,y+2],[x+4,y+13]],paint[i%9]);
      }
    }
    for(const [j,side] of [-1,1].entries()){
      shop(a,259+167*side,143,FarmLoop.maps[id][2+j],t);
      const x=259+215*side;
      sign(a,x,153,FarmLoop.maps[FarmLoop.ahead(id,side)][1],pine);
      for(let i=0;i<3;i++){
        const u=259+side*(205+i*15);
        line(u,191,u+side*7,199,sun,2);
        line(u,205,u+side*7,199,sun,2);
      }
    }
    railway(a,259,140,t);
    if(id==='wye')clock(a,259,42,18,t);
    if(glass)sign(a,259,32,'GLASS MARKET',pine);
    if(id==='strand')sign(a,259,16,'THE STRAND',berry);
    r(0,235,w,1,'#361e421f');
    for(let x=10;x<w;x+=12)if(x<60||x>452)vines(a,x,272+noise(x,71)%19,7);
    seat(a,88,270,slate);seat(a,149,270,pine);
    box(102,237,34,14,cedar,brown,sun);r(116,249,5,24,brown);
    cup(a,110,238,red);cup(a,125,238,lake);
    r(395,248,9,27,ink);box(360,214,78,43,wood,ink,gold);box(365,218,68,35,cream,ink);
    a.text(399,221,'WHO IS HERE',ink);
    for(let j=0;j<4;j++){
      r(371,230+j*5,9,3,paint[j]);r(383,231+j*5,25+noise(j,3)%14,1,ink);
    }
    sign(a,259,302,'STATION ROW',pine);
    for(const x of [211,307]){
      r(x,237,3,53,ink);r(x-4,287,11,4,ink);
      box(x-6,227,15,19,t.night?sun:foam,ink,flax);
      r(x+1,227,1,18,ink);r(x-8,225,19,3,ink);
    }
  }
  function cup(a,x,y,c=cream){
    a.e(x,y,8,2,ink);a.e(x+5,y-4,4,3,c);a.e(x+5,y-4,2,1,wood);
    a.box(x-5,y-9,11,10,c,brown,sun);a.r(x-3,y-8,7,2,brown);
  }
  function apple(a,x,y,redder=true,scale=1){
    const {r,e,line}=a;
    for(const q of [-1,1]){
      e(x+q*3*scale,y-6*scale,6*scale,8*scale,redder?red:green);
      e(x+q*3*scale,y-8*scale,5*scale,6*scale,redder?'#ea5c3a':sage);
    }
    r(x-5*scale,y-11*scale,3*scale,5*scale,cream);
    line(x,y-12*scale,x+2*scale,y-19*scale,brown,scale);
    e(x+6*scale,y-16*scale,4*scale,2*scale,pine);
  }
  function plate(a,x,y,n){
    ring(a,x,y,23,8,foam);a.e(x,y-1,21,6,cream);
    if(n%3===0){
      a.f([[x-15,y],[x-3,y-12],[x+15,y]],wood);a.r(x-14,y-3,29,4,green);
      a.f([[x-15,y-5],[x-3,y-18],[x+15,y-5]],flax);
      for(let i=0;i<5;i++)a.r(x-9+i*3,y-7-noise(i,2)%6,2,1,cream);
    }else if(n%3===1){
      for(let j=-1;j<2;j++)ring(a,x+j*10,y-5+Math.abs(j)*2,6,8,j===0?gold:white,brown);
      a.r(x-4,y-6,7,2,green);
    }else{
      for(let j=0;j<6;j++)a.e(x+j*4-12,y-5+noise(j,8)%4,5,6,j%2?sage:green);
      a.e(x+7,y-6,4,3,red);a.e(x-3,y-9,3,2,gold);
    }
  }
  function smallCar(a,x,y,c=red,lights=false){
    const {r,box,e}=a;
    if(lights)a.f([[x+26,y-7],[x+83,y-18],[x+85,y+1],[x+22,y]],'#fff49352');
    for(const i of [-17,17])ring(a,x+i,y,6,6,slate);
    box(x-16,y-22,33,19,c,ink,cream);r(x-13,y-19,25,10,lake);r(x-3,y-20,3,13,c);
    box(x-26,y-11,54,10,c,ink,pink);r(x-25,y-8,4,4,sun);r(x+22,y-9,5,5,cream);
    r(x-10,y-9,6,1,ink);r(x-25,y-4,50,1,brown);
  }
  function marquee(a,x,y,t){
    const {r,box,e}=a;
    box(x-32,y-51,64,51,berry,ink,flax);box(x-26,y-44,52,44,plum,ink);
    for(const q of [-1,1]){
      for(let i=0;i<4;i++)a.line(x+(23-i*6)*q,y-43,x+(25-i*3)*q,y-1,i%2?rose:red,4);
      e(x+q*15,y-43,16,8,red);
    }
    for(let i=0;i<8;i++)r(x-29+i*8,y-56,3,3,sun);
    r(x-31,y-4,62,4,flax);
  }
  function floor(a,id,t){
    const {r,e,w,h,box,line}=a;
    const isSea=id==='steps',glass=id==='garden',shop=id==='counter',stage=id==='hall';
    const c=({garden:pine,tower:slate,garage:dusk,hall:berry,booth:plum,counter:sea,book:wood,steps:lake})[id];
    if(glass||isSea||id==='tower'){
      a.horizon(79,t.night);
      r(0,66,w,65,isSea?sea:glass?green:lake);
      for(let j=0;j<45;j++){
        const u=noise(j,15)%w,y=72+noise(j,18)%43;
        if(glass)vines(a,u,y,7);else r(u,y,18,2,j%2?lake:foam);
      }
      if(!isSea)for(let j=0;j<9;j++){
        r(3+48*j,0,4,111,ink);line(7+48*j,42,45+48*j,0,'#fffed955',5);
      }
      box(0,isSea?87:36,w,5,c,ink,cream);
      box(0,99,w,5,wood,ink,gold);
    }else{
      r(0,0,w,109,c);
      for(let j=0;j<40;j++)r(10*j,0,4,109,'#1b0d2618');
      for(let j=0;j<3;j++){
        const x=67+j*130;
        if(id==='book'){
          box(x-61,7,122,94,brown,ink,peach);
          for(let v=0;v<4;v++){
            FarmRowArt.books(a,x-56,29+21*v,28,10*v);
            box(x-60,29+21*v,120,4,wood,ink,flax);
          }
        }else if(stage)marquee(a,x,72,t);
        else{
          box(x-31,18,62,59,t.night?slate:lake,ink,cream);
          r(x-29,21,58,30,t.night?dusk:foam);
          for(const u of [-17,1,19])r(x+u,19,3,57,ink);
          r(x-29,43,59,2,ink);
          if(t.night)for(let v=0;v<8;v++)r(x-24+v*6,57+noise(v,j)%8,2,4,sun);
        }
      }
      r(0,99,w,10,wood);
      r(0,103,w,3,ink);
    }
    const tiles=shop||id==='booth',wooden=!glass&&!shop&&!tiles;
    r(0,107,w,h-107,glass?pine:wooden?wood:slate);
    for(let y=109;y<h;y+=tiles?18:11){
      const j=Math.floor((y-109)/(tiles?18:11));
      if(tiles)for(let x=0;x<=w;x+=18)r(x,y,17,17,(j+x/18)%2?shop?foam:rose:shop?cream:plum);
      else if(glass)for(let x=(j%2)*-12;x<w;x+=24){
        r(x,y,23,10,noise(j,Math.abs(x))%2?sea:green);
        r(x,y,23,1,foam);
      }else{
        r(0,y,w,10,stage?cedar:isSea?dusk:cedar);
        for(let x=noise(j,4)%48;x<w;x+=54){
          r(x,y,2,10,brown);r(x+3,y+4,2,1,flax);r(x+8,y+6,noise(x,j)%27+5,1,'#572d322b');
        }
      }
    }
    if(stage){
      for(let i=0;i<3;i++)for(let j=0;j<5;j++){
        const x=123+j*37,y=153+29*i;
        a.f([[x,y-13],[x-17,y],[x,y+13],[x+17,y]],i===1?flax:gold);
        r(x-1,y-1,3,3,berry);
      }
    }
    if(glass)for(const u of [0,w-2])for(let i=0;i<15;i++)vines(a,u,134+i*11,5);
    if(!isSea)for(const u of [137,257]){
      r(u,0,2,19,ink);a.f([[u-14,32],[u-4,17],[u+4,17],[u+14,32]],gold);e(u,32,10,3,sun);
      a.f([[u-10,33],[u+10,33],[u+40,176],[u-40,176]],'#fffcc11b');
    }
    sign(a,w/2,h-20,FarmLoop.maps[FarmLoop.home(id)][1],pine);
  }
  function object(a,k,j,x,y,t){
    const {r,e,f,box,line}=a;
    const c=paint[(FarmLoop.maps[k][1].length+j)%9];
    if(j>=3){
      if(j===3&&['steps','book','garden'].includes(k)){seat(a,x,y-8,c);vines(a,x+34,y-6,4,true);return;}
      if(j===4&&k==='hall'){r(x-2,y-55,4,52,ink);box(x-13,y-10,26,8,slate,ink);ring(a,x,y-54,16,16,gold);e(x+1,y-54,12,11,sun);return;}
      box(x-36,y-38,72,36,wood,ink,flax);box(x-40,y-44,80,14,cedar,ink,peach);
      r(x-32,y-25,64,1,brown);r(x-32,y-16,64,1,brown);
      for(let i=0;i<3;i++){
        if(k==='counter'&&j===3){
          box(x-31+22*i,y-51,19,15,paint[i],ink,cream);r(x-26+22*i,y-58,8,7,brown);
        }else if(k==='booth'||k==='book'||k==='tower'||k==='garage'){
          box(x-34+22*i,y-52+i*3,23,15,cream,brown);
          if(k==='tower'&&j===4)ring(a,x-22+22*i,y-44+i*3,5,5,[red,sun,sage][i]);
          else for(let l=0;l<3;l++)r(x-30+22*i,y-49+i*3+3*l,15-l*3,1,slate);
        }else cup(a,x-20+20*i,y-37,paint[j+i]);
      }
      return;
    }
    const water=k==='steps';
    if(k!=='hall'&&!water){
      box(x-42,y-32,84,31,wood,ink,flax);
      box(x-46,y-36,92,9,cedar,ink,flax);
      r(x-38,y-23,76,15,brown);r(x-36,y-21,72,11,wood);
      r(x-2,y-21,3,11,brown);r(x-9,y-17,4,3,gold);r(x+6,y-17,4,3,gold);
    }
    const mid=y-34;
    if(k==='counter'){
      if(j===1){
        apple(a,x-17,mid,true,1.7);apple(a,x+18,mid,false,1.7);
        sign(a,x,15,'FAVORITES',red);
      }else if(!j){
        sign(a,x,14,'MENU',pine);plate(a,x-10,mid,1);cup(a,x+23,mid,pine);
      }else{
        seat(a,x,mid-3,pine);r(x-36,y-62,14,30,cream);cup(a,x-31,mid,sun);
      }
    }else if(k==='garden'){
      if(!j){
        box(x-13,mid-28,27,27,sea,ink,foam);
        for(let i=-2;i<3;i++){
          line(x+i*3,mid-18,x+i*9,mid-45,ink,2);e(x+i*9,mid-46,4,7,cream);
        }
      }else if(j===1){
        e(x,mid-12,38,16,wood);e(x,mid-16,38,15,sage);
        for(let i=0;i<4;i++)for(let q=-1;q<=1;q++)r(x-24+i*15+q*3,mid-21+(i%2)*6+Math.abs(q)*3,2,6,wood);
      }else{
        r(x-34,mid-63,5,61,brown);r(x+32,mid-63,5,61,brown);
        for(let v=0;v<2;v++){r(x-39,mid-4-v*35,78,4,wood);for(const q of [-1,1])vines(a,x+20*q,mid-5-v*35,6);}
      }
    }else if(k==='tower'){
      if(j===0)for(let i=-1;i<2;i++){
        const u=x+i*22,v=mid-33+i*8;
        e(u,v,8,10,gold);r(u-9,v,18,7,gold);e(u,v+7,12,3,sun);r(u-1,v+9,3,4,ink);r(u,0,2,v-8,ink);
      }else if(j===1){
        clock(a,x,32,22,t);box(x-38,mid-24,76,23,slate,ink,cream);
        for(let i=0;i<5;i++)ring(a,x-28+i*14,mid-11,5,5,i%2?green:sun);
      }else for(let i=-1;i<2;i++){
        box(x+i*22-9,mid-35,18,33,cream,brown);e(x+i*22,mid-35,9,3,flax);
        for(let j=0;j<5;j++)r(x+i*22-5,mid-28+j*5,10,1,plum);
      }
    }else if(k==='garage'){
      if(!j){ring(a,x,mid-23,26,26,slate);ring(a,x,mid-23,17,17,foam);ring(a,x,mid-23,5,5,wood);}
      else if(j===1){
        box(x-48,mid-62,96,55,cream,ink,gold);
        for(let i=0;i<6;i++){
          const v=mid-41+noise(i,4)%28,u=mid-41+noise(i+1,4)%28;
          line(x-40+i*13,v,x-27+i*13,u,red,2);
        }
        smallCar(a,x,mid-5);
      }else{
        box(x-21,mid-43,42,43,green,ink,sun);ring(a,x,mid-22,12,12,foam);e(x,mid-22,6,6,ink);
        box(x-28,mid-50,56,9,ink,brown);r(x-28,mid-45,13,9,ink);r(x+17,mid-45,12,9,ink);
        for(let i=0;i<11;i++)e(x+29+Math.sin(i)*3,mid-36+i*4,5,2,pitch);
      }
    }
    else if(k==='hall'){
      if(j===1){
        marquee(a,x,mid-6,t);
        box(x-49,y-32,98,31,brown,ink,peach);
        for(let j=0;j<5;j++)r(x-48,y-28+j*6,96,2,cedar);
        sign(a,x,8,'STEPS',red);
      }else if(j===0){
        box(x-34,y-42,68,39,wood,ink,flax);
        ring(a,x,y-45,29,10,ink);ring(a,x,y-46,7,4,red);
        r(x+19,y-64,5,19,wood);
        f([[x+19,y-60],[x+1,y-94],[x+33,y-102],[x+24,y-61]],gold);ring(a,x+16,y-97,19,6,wood,gold);
      }else{
        box(x-39,y-93,78,91,purple,ink,gold);
        e(x,y-62,18,18,sun);r(x-36,y-46,72,41,lake);
        for(let i=0;i<16;i++)r(x-34+noise(i,3)%54,y-43+noise(i,5)%36,13,1,foam);
      }
    }else if(k==='booth'){
      if(j===0)for(let i=0;i<3;i++){
        box(x-34+22*i,mid-62+i*4,21,52,cream,ink);
        for(let n=0;n<3;n++){
          const u=x-24+22*i,v=mid-54+i*4+16*n;
          r(u-8,v-6,16,14,slate);e(u,v,4,5,gold);e(u,v-2,4,3,pitch);
        }
      }
      else if(j===1){FarmRowArt.camera(a,x,mid-4);sign(a,x,13,'ONE MINUTE',red);}
      else{
        ring(a,x,mid-34,28,36,lake,wood);line(x-14,mid-21,x+8,mid-55,foam,5);line(x-8,mid-15,x+14,mid-49,cream,2);
      }
    }else if(k==='book'){
      if(j===0)for(let i=0;i<5;i++)box(x-36+i*12,mid-14-i*9,22,15,wood,ink,flax);
      else if(j===1){
        for(let q of [-1,1]){
          box(x+q*19-19,mid-41,39,43,cream,brown,sun);
          for(let i=0;i<7;i++)r(x+q*19-14,mid-35+i*5,29-noise(i,q+2)%11,2,slate);
        }
      }else{vines(a,x,mid-5,10,true);sign(a,x,16,'UPSTAIRS',pine);}
    }else if(k==='steps'){
      if(j===0){
        f([[x-26,y-23],[x,y-44],[x+28,y-23]],cream);
        f([[x-34,y-32],[x,y-22],[x+33,y-32],[x+21,y-12],[x-22,y-12]],flax);
      }else if(j===1){
        box(x-40,y-84,80,75,slate,ink,foam);
        for(let i=0;i<12;i++){
          r(x-36+i*6,y-38,5,22,cream);
          if(![1,4].includes(i%7))r(x-32+i*6,y-38,4,11,ink);
        }
        for(const q of [-1,1])ring(a,x+q*18,y-62,14,14,ink);
      }else{box(x-48,y-19,96,20,brown);box(x-48,y-33,96,18,lake,ink,foam);plate(a,x,y-32,0);}
    }
  }
  function map(c,id,t,{fixtures,out}){
    const a=FarmPlacesArt.kit(c),{r,w,h}=a;
    if(out)plaza(a,id,t);
    else{
      floor(a,id,t);
      fixtures.forEach(({x,y},i)=>object(a,id,i,x,y,t));
    }
    if(t.night){
      r(0,0,w,h,out?'#25174d44':'#200e5025');
      if(out)for(const x of [211,307]){
        a.e(x+1,236,28,31,'#ffb9431c');a.e(x+1,236,14,15,'#ffbe4633');a.e(x+1,236,6,7,sun);
        a.e(x+1,286,32,10,'#ffe86735');
      }
    }
    if(id==='quay'||id==='book'){
      const back=id==='book',x=back?143:204,y=back?240:269;
      for(let i=0;i<3;i++)a.line(x-7,y-12+i*4,x+7,y-12+i*4,cream,2);
      sign(a,x,y,back?'STACKS':'BINDERY',pine);
      a.f([[x-4,y+18],[x+4,y+18],[x,y+22]],cream);
    }
    const quiet=FarmLoop.still();
    return (d,p,time)=>{
      d.drawImage(c,0,0);
      if(out&&t.christmas)window.FarmWinter?.paint?.(d,id,quiet?0:time);
      if(quiet)return;
      const n=Math.floor(time*9);
      if(out){
        p.ellipse(254,120,2,2,n%20>14?sun:gold);
        for(let i=0;i<15;i++){
          const x=192+noise(i,17)%130,y=72+Math.sin(i+time)*3;
          if((n+i)%17<=3)p.rect(x,y,1,2,cream);
        }
        if(id==='strand')for(let i=0;i<13;i++)p.rect(32+i*10,65,5,5,Math.floor(time*3+i)%3?gold:cream);
      }
      if(id==='garden'||id==='market')for(let i=0;i<11;i++){
        const u=(i*103+time*8)%w,v=90+(time*18+i*38)%179;
        p.rect(u+7*Math.sin(v/14),v,2+i%3,2,i%2?cream:sun);
      }
      if(id==='steps')for(let i=0;i<20;i++)p.rect((i*93+time*8)%w,70+noise(i,1)%15,6,1,cream);
      if(id==='hall')for(let i=0;i<3;i++)p.ellipse(200+Math.sin(i*2+time)*95,182+22*Math.cos(time*1.2+i),32,18,'#ffe38432');
      if(id==='tower')for(let i=0;i<5;i++)p.rect(169+14*i,77,4,3,n%15===i*3?cream:gold);
    };
  }
  return {map,tram,sign,seat,clock,plate,apple,cup,smallCar,marquee,vines,ring,paint,
    colors:{ink,pitch,slate,plum,berry,red,pink,rose,peach,gold,sun,cream,white,sage,green,pine,foam,sea,lake,dusk,purple,brown,wood,cedar,flax}};
})();
