/* The printed log uses the chapter artist's brush and actors. On the chart
   the nine columns and five rows line up with the tap targets exactly. */
'use strict';
window.FarmVoyageArt=(()=>{
  const ink='#172037',plum='#442e4e',navy='#203653',paper='#ffedbc',ivory='#fffdea',gold='#ffcd57',
    coral='#ff7858',red='#bc3948',rose='#df7f8d',sky='#86cfeb',sea='#37768a',foam='#91e8d7',teal='#227873',
    mint='#51b98b',sage='#819f59',wood='#9a4c39',oak='#ce7750',tan='#eeaa68',night='#151833',steel='#626889';
  const alph={D:'110101101101110',F:'111100110100100',G:'111100101101111',H:'101101111101101',I:'111010010010111'};
  const paints=[
    ['#423363','#9a5276','#f08e72','#ffd26a','#8b5786','#573e73','#293267'],
    ['#725474','#d57562','#ffbd67','#ffe696','#738976','#537576','#344e65'],
    ['#1a4259','#236a73','#31af8f','#ffe395','#287171','#1d5662','#263a52'],
    ['#506e9a','#8d9bb9','#c1cfdd','#eee6c4','#517d9a','#376482','#264767'],
    ['#272745','#514881','#c25f87','#f89887','#665088','#45376e','#26254b'],
    ['#151632','#252049','#403569','#78507c','#464272','#2e365f','#192541']
  ];
  const X=i=>16+(i%9)*18,Y=i=>24+Math.floor(i/9)*17;
  function draw(p,o,t){
    const {r,e,f,d,box,line,print,gradient,star,actor,cat,tea,lamp,house,smoke,sheep,scope}=p;
    const rnd=FarmArt.noise,sway=Math.round(Math.sin(t*.23)*2),bob=t%6<3?0:1;
    const colors=paints[o.night?5:o.part];
    function moon(x,y,w){
      e(x,y,w+7,w+7,'#ffc76b12');e(x,y,w+3,w+3,'#ffdd7244');e(x,y,w,w,paper);
      e(x+Math.round(w*.3),y-2,Math.max(1,w-2),Math.max(1,w-2),ivory);
      if(w>=10){e(x-3,y+4,3,2,'#ebbc7244');e(x+1,y-6,2,1,'#ebbc7233');}
    }
    function lights(h){
      for(let i=0;i<47;i++){
        const x=rnd(i,3)%176,y=rnd(i,9)%h;
        if((i+t)%66===0)star(x,y,paper);
        else r(x,y,1,1,i%5?'#fff9cf99':paper);
      }
    }
    function shore(y,xmoon=132){
      gradient(colors.slice(0,4),y);
      if(o.night||o.part===4)lights(y);
      moon(xmoon,Math.floor(y*.47),Math.max(5,Math.floor(y*.2)));
      if(!o.night&&o.part!==4)for(const [i,x] of [4,38,88,140].entries()){
        const u=x+sway,v=5+Math.floor(y*.21)+(i%3)*5;
        r(u,v,24,1,'#ffecc688');r(u+8,v-1,14,1,'#ffecc655');r(u+16,v-2,4,1,'#ffecc655');
      }
      for(let i=0;i<3;i++)for(let k=0;k<10;k++){
        const x=k*22-14,y1=y-3-rnd(k,i)%Math.floor(y*.35)+i;
        f([[x-20,y],[x,y1],[x+28,y]],[colors[4],colors[5],colors[6]][i]);
      }
      water(y);
      for(let j=y+2;j<104;j+=3){
        const w=2+rnd(j,t>>2)%9;
        r(xmoon-w+(j%3-1)*2,j,w*2+1,1,'#ffda885a');
      }
    }
    function water(y){
      gradient(colors.slice(4),104-y,y);r(0,y,176,1,'#ffffff5a');
      for(let i=0;i<132;i++){
        const u=(rnd(i,4)%195+Math.floor(t/(2+i%4)))%195-12,v=y+1+rnd(i,3)%(104-y);
        r(u,v,2+i%7,1,i%5?'#cbe8ef22':'#d8e2fa44');
      }
    }
    function post(x,y,h=18){
      box(x-2,y-h,6,h,wood,plum);r(x-1,y-h+1,2,h-2,oak);r(x-2,y-h,6,2,tan);
      r(x-2,y-h+3,6,1,paper);
    }
    function dock(x,y,w=96){
      for(let u=x+6;u<x+w;u+=27)post(u,y+30,31);
      box(x,y,w,13,wood);r(x+1,y+1,w-2,6,oak);r(x+1,y+1,w-2,1,tan);
      for(let u=x+3;u<x+w-6;u+=8){r(u,y,1,7,wood);r(u+2,y+3,1,1,ink);}
    }
    function roof(x,y,w,h,j){
      const wall=j%2?wood:plum;
      box(x,y-h,w,h,wall);r(x+1,y-h,w-2,2,oak);
      f([[x-3,y-h],[x+3,y-h-5],[x+w-3,y-h-5],[x+w+3,y-h]],ink);
      r(x+3,y-h-5,w-6,1,coral);
      for(let i=0;i<2;i++)r(x+3+i*5,y-h+4,3,3,(j+i)%3?gold:ink);
      r(x+5,y-4,4,4,ink);
    }
    function beacon(x,y,h){
      const v=y-h;
      f([[x-6,y],[x-3,v],[x+4,v],[x+7,y]],ink);
      f([[x-4,y],[x-2,v],[x+3,v],[x+5,y]],paper);
      r(x-3,v+6,7,4,red);r(x-4,v+14,9,4,red);
      r(x-1,y-5,3,5,ink);
      box(x-5,v-7,11,8,plum);r(x-3,v-5,7,4,gold);r(x-1,v-5,3,4,ivory);
      f([[x-6,v-7],[x,v-13],[x+7,v-7]],red);
      const reach=Math.round(Math.cos(t*.13)*38);
      f([[x,v-4],[x+reach,v-11],[x+reach,v+3]],'#fff2a833');
    }
    function tinyBoat(x,y,green=false){
      const c=green?mint:coral;
      e(x,y+3,7,1,foam);f([[x-8,y-1],[x+8,y-1],[x+4,y+4],[x-4,y+4]],ink);
      r(x-5,y,11,2,c);r(x-1,y-10,2,9,ink);
      f([[x-2,y-10],[x-7,y-2],[x-2,y-2]],green?mint:paper);
      f([[x+1,y-9],[x+7,y-2],[x+1,y-2]],green?paper:coral);
      r(x-1,y-11,4,2,c);
    }
    function boat(x,y,green=false,small=false){
      const c=green?mint:coral,h=green?teal:red;
      if(!small){
        e(x,y+4,27,2,'#bdeee47f');e(x,y+3,22,2,sky);
        f([[x-25,y-7],[x+26,y-7],[x+15,y+4],[x-17,y+4]],ink);
        f([[x-22,y-5],[x+22,y-5],[x+13,y+2],[x-15,y+2]],h);
        r(x-23,y-7,48,2,c);r(x-15,y,31,2,c);
        for(let i=-13;i<15;i+=7)r(x+i,y-4,3,2,gold);
        r(x-2,y-37,3,30,wood);f([[x-3,y-36],[x-22,y-11],[x-3,y-11]],paper);
        f([[x+1,y-32],[x+19,y-11],[x+1,y-11]],c);
        f([[x-3,y-35],[x-8,y-12],[x-3,y-12]],tan);
        r(x-2,y-38,10+sway,3,h);r(x,y-38,5,1,gold);
        if(o.picks[5]===1)r(x-15,y-17,5,4,teal);
      }else tinyBoat(x,y,green);
    }
    function snail(x,y){
      e(x,y,10,2,'#372f5377');r(x-8,y-3,18,3,ink);
      r(x-6,y-3,15,2,mint);e(x-1,y-6,6,6,ink);e(x-1,y-6,5,5,tan);
      e(x-1,y-6,3,3,wood);r(x-2,y-7,3,3,gold);r(x-1,y-6,1,1,wood);
      r(x+6,y-6,4,5,mint);for(const u of [6,9]){r(x+u,y-9-bob,1,5,mint);r(x+u,y-10-bob,2,2,ink);}
    }
    function suitcase(x,y){
      box(x-4,y-12,8,6,wood);box(x-8,y-9,16,10,oak);
      for(const dx of [-5,3])r(x+dx,y-8,2,8,wood);r(x-2,y-6,4,3,paper);
    }
    function bus(x,y){
      box(x,y-25,60,22,tan);r(x+1,y-23,58,12,wood);
      for(let j=0;j<6;j++){const u=x+2+j*9;r(u,y-22,8,9,j%3?gold:steel);r(u,y-22,8,2,paper);}
      r(x+2,y-10,56,2,red);for(const u of [10,48]){e(x+u,y-3,4,4,ink);e(x+u,y-3,2,2,steel);}
      r(x+58,y-9,2,4,ivory);
    }
    function port(){
      water(0);
      for(let i=0;i<4;i++){
        const [x,y]=o.islands[i],[u,v]=o.islands[i+1];
        for(let j=0;j<10;j++){
          const a=x+(u-x)*j/10,b=y+(v-y)*j/10+Math.sin(j*.314)*5;
          r(a,b,2,2,i<o.active?gold:steel);
        }
      }
      for(const [i,[x,y]] of o.islands.entries()){
        const lit=i<=o.active;
        if(i===o.selected)e(x,y-1,25,21,'#ffdb7240');
        e(x,y+3,21,9,sky);e(x,y+2,20,8,teal);e(x,y,19,8,wood);e(x,y-2,19,7,lit?sage:steel);
        if(i===0){roof(x-12,y,16,11,1);post(x+7,y+1,14);r(x+6,y-11,8+sway,4,red);}
        if(i===1){for(let u=-10;u<=10;u+=10)palm(x+u,y,12+Math.abs(u));}
        if(i===2){box(x-13,y-16,26,17,plum);for(const u of [-6,6]){e(x+u,y-8,5,5,oak);e(x+u,y-8,3,3,ink);r(x+u-1,y-9,2,2,paper);}}
        if(i===3){tinyBoat(x-7,y-4);tinyBoat(x+7,y-2,true);}
        if(i===4)beacon(x,y,22);
        if(!lit)e(x,y-7,21,18,'#1221438c');
        box(x-5,y+3,11,11,i===o.selected?gold:plum);print(i+1,x-1,y+6,i===o.selected?ink:paper);
        if(i*3+3<=o.n)star(x+14,y-12+bob,gold);
      }
      for(let j=0;j<15;j++){
        box(15+j*10,90,7,8,j<o.n?gold:navy);
        if(o.back>j)r(17+j*10,92,3,4,sky);
      }
    }
    function palm(x,y,h=15){
      line(x,y,x-2,y-h,wood,2);
      for(const u of [-9,9])for(const v of [-4,3])f([[x-1,y-h],[x+u/2,y-h+v-4],[x+u,y-h+v]],v<0?sage:teal);
    }
    function sail(){
      const {q,history}=o;
      const last=history.at(-1),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
      const end=history.length-1;
      o.started??=performance.now();
      const elapsed=performance.now()-o.started;
      const start=last.won||o.locked&&q.loop?0:Math.max(0,end-1);
      const frame=still?end:Math.min(end,start+Math.floor(elapsed/175));
      const state=history[frame],current=state.blue;
      shore(17);
      if(current)r(0,14,176,90,'#136ea789');
      for(let u=0;u<=8;u++){
        const x=X(u),ch=String.fromCharCode(65+u);
        r(x,15,1,87,'#bdeaff24');box(x-3,3,8,9,current?navy:plum);
        if(alph[ch]){
          for(let k=0;k<15;k++)if(alph[ch][k]==='1')r(x-1+k%3,5+Math.floor(k/3),1,1,paper);
        }else print(ch,x-1,5,paper);
      }
      for(let j=0;j<5;j++){
        const y=Y(j*9);
        r(7,y,164,1,'#dafbff33');box(0,y-4,8,9,current?navy:plum);print(j+1,3,y-2,paper);
      }
      for(let i=0;i<45;i++)r(X(i)-1,Y(i)-1,2,2,'#e4fffaaf');
      const path=(key,c)=>{
        for(let j=1;j<=frame;j++){
          const a=history[j-1][key],b=history[j][key];
          line(X(a),Y(a),X(b),Y(b),c);
          r(X(a)-1,Y(a)-1,3,3,c);
        }
      };
      path('at',gold);
      if(q.other)path('other',foam);
      for(const target of q.rocks[Number(current)]){
        const x=X(target),y=Y(target);
        e(x,y+1,7,3,foam);f([[x-8,y+2],[x-3,y-6],[x+2,y-4],[x+7,y+2]],ink);
        f([[x-6,y+1],[x-3,y-5],[x+2,y+1]],steel);r(x-4,y-5,4,1,sky);
      }
      function flag(at,color){
        const x=X(at),y=Y(at);
        box(x-7,y+1,15,5,oak,wood);r(x-5,y+1,11,1,gold);
        r(x-1,y-10,2,12,ink);
        f([[x+1,y-10],[x+9,y-8],[x+1,y-4]],color);r(x+1,y-10,4,1,ivory);
      }
      for(const [i,site] of q.sites.entries()){
        if(site.blue!==current)continue;
        const x=X(site.cell),y=Y(site.cell);
        if(i===q.sites.length-1)flag(site.cell,coral);
        else if(state.n>i)star(x,y,foam);
        else{
          const lit=i===state.n;
          e(x,y,7,7,ink);e(x,y,6,6,lit?gold:plum);
          print(i+1,x-1,y-2,lit?ink:paper);
          if(lit)star(x-5,y-6+bob);
        }
      }
      if(q.other)flag(q.other.end,mint);
      if(frame===end)for(const [k,next] of o.moves){
        if(next.fault||k==='p')continue;
        const x=X(next.at),y=Y(next.at);
        if(!q.sites.some(site=>site.cell===next.at&&site.blue===current)){
          e(x,y,4,4,'#ffecaba0');e(x,y,2,2,paper);
        }else star(x+6,y+5,ivory);
      }
      tinyBoat(X(state.at),Y(state.at)+bob);
      if(q.other)tinyBoat(X(state.other),Y(state.other)+bob,true);
      if(state.won){
        for(const u of [-5,5])star(X(state.at)+u,Y(state.at)-10+bob,gold);
        if(q.other)star(X(state.other)+5,Y(state.other)-9-bob,gold);
      }
    }
    function logbook(){
      gradient(['#652e42','#78403c','#88463b','#9c5740']);
      for(let j=0;j<8;j++)r(0,8+j*13,176,1,wood);
      for(const x of [12,84]){
        box(x,15,75,78,ink);box(x+2,12,71,78,oak);box(x+3,11,69,76,paper);
        for(let j=0;j<16;j++)r(x+8,18+j*4,59,1,'#a2533e44');
      }
      for(let j=0;j<o.count;j++){
        const x=29+(j%3)*17,y=22+Math.floor(j/3)*13;
        e(x,y,6,5,red);e(x,y,5,4,paper);r(x-3,y,7,1,red);r(x,y-3,1,6,red);
      }
      for(let j=0;j<12;j++)r(96,19+j*5,17+rnd(j,8)%32,2,j===0?red:navy);
      r(82,67,3,28,red);
      e(145,73,16,16,ink);e(145,73,14,14,gold);e(145,73,11,11,teal);
      line(142+sway,65,148-sway,81,ivory,2);e(145,73,2,2,red);
      r(7,6,5,64,oak);r(7,7,2,56,gold);f([[7,70],[12,70],[9,78]],tan);
    }
    function table(){
      for(const x of [30,126])box(x,76,8,23,wood);
      box(18,68,130,12,oak);r(19,69,128,4,tan);
      e(47,69,11,2,wood);r(41,60,11,9,paper);r(43,61,7,2,wood);smoke(46,59);
    }
    function stage(){
      const land=o.scene==='landing',n=o.index;
      shore(n===2||n===5||n===7||n===10?62:53,n%2?38:132);
      if(n===0){
        dock(-5,75,101);bus(-5,74);post(88,77,35);lamp(88,42);boat(134,81+bob);
        if(o.final){actor(68,73,teal,ink,tan,2,true);suitcase(87,76);snail(107,89);}
        else{
          snail(68,75);suitcase(83,73);
          if(land){line(33,68,85,71,paper);e(82,72,5,5,gold);r(80,70,1,2,ink);r(83,70,1,2,ink);}
        }
      }else if(n===1){
        for(let j=0;j<6;j++)roof(62+20*j,53,18,9+rnd(j,5)%16,j);
        boat(81+sway,78+bob);
        dock(121,73,60);actor(147,73,rose);
        if(land)for(let j=1;j<10;j++)r(38-j,87-j*2,j*2,1,paper);
      }else if(n===2||n===5||n===7||n===10){
        for(const x of [0,132]){
          r(x,0,44,80,plum);
          for(let j=0;j<5;j++)r(x+3+j*9,0,2,77,wood);
        }
        for(const x of [41,86,132])r(x,0,4,70,wood);
        r(42,27,91,4,wood);r(39,59,101,7,oak);r(0,78,176,26,wood);
        lamp(18,23);lamp(156,23);
        if(n===2||n===5){actor(48,71,teal,ink,tan,2);actor(118,72,rose,ink,oak,2);}
        else if(n===10){actor(115,71,teal,ink,tan,2);lamp(67,61);}
        else{cat(84,66);box(55,42,29,26,navy);print('1',65,48,mint,3);box(88,42,29,26,navy);print('0',98,48,gold,3);}
        table();
        if(n===2){tea(83,68);tea(104,68);actor(84,99,rose,ink,paper);}
        if(n===5){box(82,73,28,18,wood);r(82,87,28,5,oak);r(83,89,3,14,ink);r(105,89,3,14,ink);}
        if(n===7){box(88,57,26,13,plum);for(const x of [94,107])e(x,63,4,4,paper);}
        if(n===10){box(38,45,32,26,ink);box(40,47,28,20,sea);r(42,50,9,2,foam);line(52,72,148,89,ink,2);r(141,84,16,8,tan);}
      }else if(n===3){
        boat(125+sway,67+bob,true,true);
        f([[0,16],[96,6],[106,86],[11,98]],plum);f([[4,18],[94,9],[103,84],[13,95]],paper);
        f([[10,23],[90,15],[96,70],[17,81]],steel);roof(17,58,28,18,1);roof(49,58,32,24,2);
        r(16,58,78,12,wood);actor(37,65,red);actor(57,65,teal);
        line(24,86,71,80,red);if(land)line(48,88,91,82,navy);
        if(o.night)star(78,80+bob,gold);
      }else if(n===4){
        for(let j=0;j<7;j++)roof(2+25*j,53,20,10+rnd(j,0)%13,j);
        dock(72,84,123);actor(115,83,teal);if(land)actor(151,83,red);
        const x=48+sway,y=27+bob;
        line(112,76,x,y,paper);if(land)line(150,76,x,y,foam);
        f([[x,y-14],[x+12,y],[x,y+17],[x-12,y]],paper);f([[x,y-14],[x+12,y],[x,y+17]],coral);
        r(x-1,y-9,2,22,wood);r(x-7,y,14,1,wood);e(x,y,2,2,ink);
        for(let i=0;i<4;i++)r(x+sway+i*2,y+17+i*4,3,3,i%2?sky:rose);
      }else if(n===6||n===8){
        dock(-3,80,183);actor(34,76,teal,steel,tan,2);
        box(58,28,97,55,navy);r(60,30,93,2,steel);
        for(const x of [85,127]){
          e(x,51,18,18,ink);e(x,51,16,16,steel);e(x,51,12,12,navy);e(x,51,5,5,gold);
          for(let j=0;j<3;j++)line(x,51,x+15*Math.cos(j*2.094+t*.21),51+15*Math.sin(j*2.094+t*.21),paper,2);
        }
        r(69,74,73,3,ink);r(70,75,20,1,coral);r(123,75,18,1,mint);
        if(n===8)for(let j=0;j<16;j++)r(65+j*5,95-rnd(j,2)%7,3,4,j%4===3?sky:gold);
      }else if(n===9){
        if(land){
          dock(37,80,104);
          for(const [x,c] of [[69,rose],[108,teal]]){
            actor(x,79,c,ink,x===69?tan:oak,2);line(x-12,34,x-12,65,wood,2);
            e(x-12,34,21,12,c);r(x-33,35,43,3,plum);
          }
        }else{boat(51+sway,84+bob);boat(123-sway,82-bob,true);}
        for(let i=0;i<60;i++)line(rnd(i,7)%176,(rnd(i,4)%104+t*5)%104,rnd(i,7)%176+1,(rnd(i,4)%104+t*5)%104+4,'#d7f6ff77');
      }else if(n===11){
        dock(66,84,122);boat(32,82+bob);
        for(const x of [128,145])r(x,40,3,45,plum);
        for(let i=0;i<6;i++)r(129,45+i*6,16,2,oak);
        line(130,40,86,80,ink,5);line(130,40,86,80,coral,3);
        actor(land?90:134,land?82:40,rose);actor(159,84,teal);r(151,72,4,6,ink);
      }else if(n===12){
        dock(25,89,122);post(85,87,73);r(50,16,72,3,wood);
        f([[56,27],[82,20],[105,25],[127,49],[113,56],[104,46],[108,81],[62,81],[66,46],[52,58],[41,50]],navy);
        box(63,27,43,55,sea);r(84,27,2,55,navy);
        for(const x of [67,90]){box(x,53,12,14,sky,navy);r(x,53,12,3,teal);}
        if(land){box(71,42,11,17,paper);box(91,39,10,18,paper);}
        for(let i=0;i<4;i++)r(83,33+i*10,3,3,gold);
      }else if(n===13){
        for(let i=0;i<(land?8:3);i++){
          const y=87-i*8,x=32+i*13;box(x,y,19,6,oak);r(x+2,y+1,16,1,tan);r(x+3,y+6,5,99-y,plum);
        }
        actor(66,72,rose);if(land)actor(92,56,teal);
        boat(148+sway,74+bob,false,true);
      }else{
        boat(land?65:37+sway,82+bob);boat(land?113:139-sway,83-bob,true);
        if(land){actor(79,76,sky);actor(99,76,teal);star(89,69+bob,gold);}
      }
    }
    if(o.scene==='port')port();
    else if(o.scene==='sail')sail();
    else if(o.scene==='book')logbook();
    else if(o.scene==='first'){
      shore(56);lights(47);boat(84+sway,79+bob);actor(99+sway,72+bob,teal,ink,tan,1,true);
      for(let i=0;i<16;i++)r(47-i*3,81+(i%3),5,1,i%2?foam:sky);
    }else stage();
  }
  return {draw};
})();
