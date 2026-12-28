/* A little stage above each open page. One art pixel is one canvas pixel. */
'use strict';
window.FarmBookArt=(()=>{
  const ink='#26233b',plum='#4c3151',wood='#804435',oak='#b76b40',peach='#ffbd76',gold='#ffda71',
    cream='#fff3cf',leaf='#568648',moss='#2d5f48',grass='#9fbe56',sea='#256378',mint='#94e0cb',ice='#c2e7e4',
    red='#c4484e',rose='#f18280',teal='#2b958b',indigo='#3b4274',slate='#667aa2',night='#1c2038';
  function draw(canvas,kind,o,tick){
    const ctx=canvas.getContext('2d'),{rect:r,ellipse:e,poly:f}=FarmArt.brush(ctx);
    const noise=FarmArt.noise,bob=tick%6<3?0:1,wind=Math.round(Math.sin(tick*.29)*2);
    function box(x,y,w,h,c,b=ink){r(x,y,w,h,b);r(x+1,y+1,w-2,h-2,c);}
    function line(x,y,X,Y,c){
      const n=Math.max(1,Math.abs(X-x),Math.abs(Y-y));
      for(let i=0;i<=n;i++)r(x+(X-x)*i/n,y+(Y-y)*i/n,1,1,c);
    }
    function star(x,y,c=cream){r(x-2,y,5,1,c);r(x,y-2,1,5,c);r(x,y,1,1,cream);}
    function stripe(colors,h=70){
      colors.forEach((color,i)=>r(0,Math.floor(i*h/colors.length),160,Math.ceil(h/colors.length)+1,color));
    }
    function sky(dusk=false){
      stripe(dusk?['#504b82','#755498','#c37088','#f69f79','#fbc15f']:['#5688b1','#6eb3cd','#84cad8','#acdad5','#ffdb9e'],42);
      r(0,42,160,28,dusk?'#916979':mint);
      e(124,18,11,11,'#ffe9a236');e(124,18,8,8,'#ffdf89');e(124,17,6,6,cream);
      for(const [x,y] of [[9,14],[48,6],[96,24],[139,10],[61,25]]){
        r(x+wind,y,20,2,cream);r(x+3+wind,y-2,12,2,cream);r(x+8+wind,y-4,5,3,cream);
      }
      for(let i=0;i<10;i++){
        const x=i*21-7,y=21+noise(i,1)%15;
        f([[x-24,45],[x,y],[x+27,45]],dusk?'#865b74':'#63929a');
        f([[x-23,45],[x,y],[x+4,45]],dusk?'#674964':'#497a81');
      }
    }
    function lawn(){
      sky();r(0,41,160,29,leaf);
      for(let i=0;i<26;i++)e(i*7,41,5,1+noise(i,3)%5,i%2?moss:leaf);
      r(0,46,160,24,grass);r(0,60,160,10,'#7ea247');
      for(let i=0;i<70;i++){
        const x=noise(i,9)%160,y=47+noise(i,8)%22;
        r(x,y,2,1,i%2?'#cad668':'#648d3c');
        if(i%6===0){r(x,y-1,1,2,leaf);r(x-1,y-2,2,1,i%3?gold:cream);}
      }
    }
    function tree(x,y,h){
      r(x-2,y-h,5,h,wood);r(x,y-h,2,h,oak);
      for(const [dx,dy,n] of [[-6,2,7],[7,1,8],[0,-5,10]]){
        e(x+dx,y-h+dy,n,n,moss);e(x+dx-1,y-h+dy-2,n-1,n-1,leaf);
        e(x+dx-2,y-h+dy-5,n-3,n-4,grass);
      }
      r(x-5,y-1,11,2,moss);
    }
    function water(y){
      r(0,y,160,70-y,sea);r(0,y,160,2,teal);
      for(let i=0;i<53;i++){
        const py=y+1+noise(i,0)%(69-y);
        r((noise(i,5)%164+Math.floor(tick/3))%164-4,py,2+i%6,1,i%6?teal:mint);
      }
    }
    function person(x,y,color=red,hair=ink,skin=peach){
      e(x,y,6,2,'#26233b44');
      for(const k of [-2,2]){r(x+k-1,y-5,3,5,ink);r(x+k-1,y-1,3,1,cream);}
      box(x-4,y-12,9,9,color);r(x-3,y-10,1,6,'#ffffff52');
      for(const k of [-5,4]){r(x+k,y-11,2,5,color);r(x+k,y-7,2,2,skin);}
      e(x,y-15,5,5,hair);r(x-4,y-16,9,5,skin);r(x-3,y-12,7,2,skin);
      r(x-4,y-17,4,2,hair);r(x-2,y-19,5,1,'#ffffff47');
      for(const k of [-2,2])r(x+k,y-15,1,2,ink);
      r(x,y-12,2,1,wood);
    }
    function dark(){
      stripe([night,'#262947','#323663','#494674']);
      for(let i=0;i<76;i++){
        const x=noise(i,1)%160,y=noise(i,6)%69;
        if((tick+i)%47===0)star(x,y,ice);else r(x,y,1,1,i%3?slate:cream);
      }
    }
    function study(){
      r(0,0,160,70,'#87574e');
      for(let x=0;x<160;x+=7){r(x,0,1,48,'#73484a');r(x+1,0,1,48,'#ad6c50');}
      for(let j=0;j<5;j++){r(0,45+j*5,160,5,oak);r(0,45+j*5,160,1,wood);r(0,46+j*5,160,1,'#d58b51');}
      box(110,4,38,35,peach,plum);r(112,6,34,31,'#5a7197');
      e(135,15,5,5,cream);e(133,13,4,4,'#5a7197');
      for(let i=0;i<10;i++)r(114+noise(i,4)%28,9+noise(i,2)%17,1,1,cream);
      for(let i=0;i<6;i++){const x=114+5*i;f([[x-2,37],[x+2,22+i%3*2],[x+7,37]],moss);}
      r(128,5,2,33,oak);r(111,21,36,2,oak);r(108,37,42,3,wood);
    }
    function bookcase(x,y,w,n=3){
      box(x,y,w,14*n+4,wood);r(x+1,y+1,w-2,2,peach);
      for(let j=0;j<n;j++){
        const a=y+3+14*j;
        r(x+3,a,w-6,12,plum);r(x+2,a+12,w-4,1,oak);
        for(let i=4;i<w-7;i+=4){
          const h=6+noise(i,j)%6,col=[rose,teal,slate,peach,gold,cream][noise(j,i)%6];
          r(x+i,a+12-h,3,h,col);r(x+i,a+13-h,2,1,cream);r(x+i,a+10,3,1,'#692a4955');
        }
      }
    }
    function table(){
      r(0,56,160,14,wood);r(0,57,160,3,oak);r(0,57,160,1,peach);
      for(let i=0;i<20;i++)r(noise(i,4)%160,60+i%10,i%7+3,1,'#975537');
    }
    function tea(x,y){
      e(x,y,8,2,plum);e(x+6,y-4,3,3,cream);e(x+6,y-4,2,2,wood);
      r(x-5,y-7,10,6,cream);r(x-4,y-2,8,2,ice);r(x-3,y-6,6,1,wood);
      for(let i=1;i<6;i++)r(x+Math.round(Math.sin(tick*.56+i)),y-7-i*2,1,2,'#ffeedb80');
    }
    function spread(x,y){
      e(x,y+18,37,4,'#41273766');
      for(const d of [-1,1]){
        f([[x,y+2],[x+28*d,y-2],[x+34*d,y+17],[x,y+21]],ink);
        f([[x,y+2],[x+27*d,y-2],[x+31*d,y+15],[x,y+19]],cream);
        for(let j=0;j<5;j++)line(x+3*d,y+5+j*2,x+(17+noise(d,j)%9)*d,y+2+j*2,j===0?red:'#be9d6b');
      }
      r(x,y+3,1,16,'#d5ab6f');r(x+3,y+12,2,11,red);
    }
    function cover(){
      study();bookcase(4,2,42);bookcase(46,2,43);table();
      e(81,37,39,30,'#ffbe6030');spread(80,37);tea(125,57);
      r(31,30,5,25,cream);r(30,52,7,3,oak);e(33,29,3,5,gold);r(33,22+bob,1,7,cream);
      const marks=o.done||[];
      marks.forEach((on,i)=>{if(on)star(8+i*11,8+Math.round(Math.sin(i+tick/4)),gold);});
    }
    function ship(x,y,small=false){
      f([[x-11,y-3],[x+12,y-3],[x+7,y+3],[x-7,y+3]],ink);
      r(x-8,y-2,17,3,oak);r(x-10,y-3,21,1,peach);
      if(!small){r(x,y-19,1,16,wood);f([[x-1,y-18],[x-9,y-5],[x-1,y-5]],cream);f([[x+1,y-16],[x+10,y-5],[x+1,y-5]],rose);}
      r(x-10,y+3,19,1,mint);
    }
    function sheep(x,y,col=cream){
      for(const i of [-3,2])r(x+i,y-3,1,4,ink);
      e(x,y-4,5,3,col);r(x+2,y-6,4,4,plum);r(x+3,y-5,1,1,cream);r(x-2,y-7,2,1,cream);
    }
    function fabric(x,y,w,h,unit=1){
      for(let j=0;j<h;j+=unit)for(let i=0;i<w;i+=unit){
        const index=Math.floor(j/unit)%8*8+Math.floor(i/unit)%8;
        const bit=Number(o.design[index]);
        const color=o.colors[bit];
        r(x+i,y+j,unit,unit,color);
        if(unit>2)r(x+i,y+j,bit?unit:1,bit?1:unit,'#fff4df38');
      }
    }
    switch(kind){
      case 'library':cover();break;
      case 'letter':
        study();table();spread(79,36);person(35,55,red);person(123,55,teal);
        if(o.fire){
          e(78,29,18,18,'#ffde7025');r(77,20,3,14,gold);
          for(let i=0;i<5;i++)r(72+i*3,25+Math.round(3*Math.cos(i+tick/4)),3,2,cream);
          star(79,20+bob,gold);
        }
        break;
      case 'bridge':
        lawn();water(43);r(0,43,34,28,leaf);r(126,43,34,28,leaf);
        tree(9,46,19);tree(148,46,21);person(24,44,red);person(137,44,teal);
        for(const y of [44,54])r(27,y,108,2,wood);
        for(const x of [29,60,91,122]){box(x,37,5,22,oak);r(x+1,38,3,2,peach);}
        for(let i=0;i<o.rows*2;i++){
          const x=34+i*15;
          box(x,43,15,14,i>=6?red:oak);r(x+2,44,11,2,peach);r(x+4,49,6,1,wood);r(x+7,53,2,2,ink);
        }
        break;
      case 'motion':{
        dark();const X=x=>14+25*x,Y=x=>59-2*x*x;
        for(let i=0;i<=5;i++){r(X(i),6,1,55,'#45547e');r(X(i)-1,59,3,3,cream);}
        r(11,59,139,1,cream);r(14,5,1,58,cream);
        for(let i=0;i<138;i++){const x=i/25;r(X(x),Y(x),2,2,mint);}
        line(X(3),Y(3),X(3+o.h),Y(3+o.h),gold);
        for(const a of [3,3+o.h]){e(X(a),Y(a),3,3,red);e(X(a),Y(a),1,1,cream);}
        const x=3+(Math.sin(tick*.32)+1)*o.h/2,y=Y(x);
        box(X(x)-5,y-7,10,5,peach);for(const i of [-3,3])r(X(x)+i,y-3,2,2,ink);
        break;
      }
      case 'sail':{
        const Y=y=>42-5*y;
        water(0);r(0,0,160,3,teal);
        for(let i=0;i<9;i++)r(12+17*i,0,1,70,'#b7fff024');
        for(let j=-4;j<=4;j++)r(0,Y(j),160,1,'#b7fff02d');
        for(let x=120;x<160;x+=5)box(x,33,6,7,oak,wood);
        r(131,15,2,20,wood);f([[133,15],[145,19],[133,23]],gold);
        for(const [i,[x,y]] of o.steps.entries()){
          if(i)line(12+o.steps[i-1][0]*17,Y(o.steps[i-1][1]),12+x*17,Y(y),cream);
          if(i===o.steps.length-1)ship(12+x*17,Y(y)+bob);
        }
        for(let i=0;i<3;i++){let x=6+i*19+wind;r(x,7,13,1,cream);line(x+9,4,x+12,7,cream);line(x+9,10,x+12,7,cream);}
        break;
      }
      case 'turn':
        dark();e(80,35,31,31,slate);e(80,35,30,30,night);
        r(49,35,63,1,indigo);r(80,4,1,63,indigo);
        for(let i=0;i<4;i++){
          const [x,y]=o.path[i],[xx,yy]=o.path[i+1];
          line(80+x*12,35-y*12,80+xx*12,35-yy*12,teal);
        }
        star(68,11,gold);
        for(const i of [0,1]){const [x,y]=o.path[i];line(80,35,80+x*12,35-y*12,i?rose:cream);e(80+x*12,35-y*12,2,2,i?red:cream);}
        e(80,35,2,2,gold);
        break;
      case 'stairs':
        dark();
        for(let i=0;i<6;i++){
          if(i===3&&!o.fire)continue;
          const x=12+22*i,y=58-8*i;
          box(x,y,23,8,i===3?red:slate);r(x+1,y+1,21,2,i===3?gold:ice);
        }
        person(23+o.stair*22,57-o.stair*8,rose);
        if(!o.fire){r(84,57,13,8,cream);r(86,59,9,1,red);if(o.found)star(90,51+bob,gold);}
        break;
      case 'bits':case 'computer':{
        dark();const b=kind==='bits';
        box(23,6,114,54,'#665967');box(26,9,108,46,'#233948');
        r(19,60,122,4,slate);r(18,64,124,2,ink);
        if(b){
          for(let i=o.n===4?2:0;i<(o.n===4?6:8);i++){
            const lit=o.bits&(1<<((o.n===4?5:7)-i));
            box(35+i*12,21,8,13,lit?gold:slate);r(37+i*12,lit?23:29,4,3,lit?cream:ink);
            r(37+i*12,39,4,2,lit?mint:moss);
          }
        }else{
          for(let i=0;i<o.boot;i++){
            const y=16+7*i;r(33,y,3,2,mint);r(40,y,13+noise(i,0)%42,2,i===3&&o.broken?rose:mint);r(40,y+3,30,1,moss);
          }
          if(tick%6<4)r(34,45,4,5,cream);
          box(93,16,12,17,ink,rose);box(96,19,6,11,'#233948',rose);
          r(113,16,3,17,cream);r(111,18,2,2,cream);r(110,31,9,2,cream);
          if(o.two){r(104,36,10,2,ice);r(112,38,2,4,ice);r(104,42,10,2,ice);r(104,44,2,5,ice);r(104,49,10,2,ice);}
        }
        break;
      }
      case 'town':
        sky(true);r(0,42,160,28,'#d69c5f');r(0,59,160,13,'#e4b273');
        for(const [i,x] of [5,46,84,122].entries()){
          const y=24+noise(i,4)%11;
          box(x,y,31,54-y,peach,wood);r(x-1,y-1,33,4,wood);r(x,y-2,31,2,gold);
          for(const j of [4,22])r(x+j,y+6,5,6,plum);
          r(x+11,40,9,14,wood);e(x+15,40,4,4,wood);
          if(i===1)tree(x,55,14);
          if(o.sites.includes(i)){
            if(!o.found.includes(i))star(x+15,y-7+bob,gold);
            else {r(x+10,y-11,11,8,cream);r(x+12,y-8,7,1,red);}
          }
        }
        person(80,64,teal);break;
      case 'boats':
        sky(true);water(50);
        for(let i=0;i<2;i++){
          const x=10+i*79;
          f([[x-5,42],[x+66,42],[x+56,55],[x+4,55]],ink);
          r(x,43,60,6,oak);r(x,44,60,1,peach);r(x+5,50,51,2,wood);
          for(let j=0;j<o.pairs[i];j++){
            const u=x+8+(j%4)*14,v=41-(j>>2)*10;
            sheep(u-2,v,peach);sheep(u+3,v+1);
          }
        }
        for(let i=0;i<22;i++)r(noise(i,0)%160,(tick*2+noise(i,6)%66)%66,1,3,'#ffffff8a');
        break;
      case 'scroll':
        study();table();
        for(const [i,x] of [12,86].entries()){
          box(x,9,59,48,cream,wood);
          for(const y of [7,54]){box(x-3,y,65,7,peach,wood);r(x,y+1,59,1,gold);}
          for(let y=18;y<50;y+=4){
            const w=22+noise(x,y)%24;
            for(let j=0;j<w;j+=4)r(x+50-j,y,2+noise(j,y)%2,2,y===18?(i?teal:red):oak);
          }
          if(o.ink)e(x+47,49,4,4,i?teal:red);
        }
        break;
      case 'dawn':{
        dark();
        if(o.tick>=4)r(0,19,160,33,['#8a517f','#b76274','#ea8564','#f3a55b','#f9c873'][o.tick-4]);
        if(o.tick===8)e(106,37,12,12,cream);
        if(o.streak){const x=90+(tick%11)*5,y=6+(tick%11)*2;line(x-14,y-6,x,y,ice);star(x,y,gold);}
        for(let i=0;i<16;i++){
          const x=i*11,y=30+noise(i,4)%16;
          f([[x-10,53],[x,y],[x+9,53]],i%2?indigo:ink);
        }
        r(0,49,160,21,night);
        if(o.inside){for(const x of [0,44,148])r(x,0,10,54,wood);r(0,50,160,5,oak);}
        table();if(o.tea||o.inside)tea(65,57);
        if(o.tea===2||o.guest)tea(92,57);
        if(o.guest)person(121,56,teal);
        if(o.light){e(30,33,38,38,'#ffc46833');e(30,37,18,20,'#ffbf6644');box(24,34,13,20,oak);r(26,37,9,13,gold);r(29,39+bob,3,10,cream);}
        break;
      }
      case 'flock':
        lawn();tree(23,45,23);tree(134,42,19);
        for(let i=0;i<3;i++)sheep(44+i*19,42+(i%2)*5);
        for(let i=0;i<o.n;i++)e(24+i*12,60,4,3,slate);
        if(o.mark){box(99,34,24,25,peach);if(o.mark==='sheep')sheep(110,51,cream);else{e(111,47,6,7,wood);r(107,38,8,4,wood);}}
        break;
      case 'clay':case 'house':case 'hebrew':case 'han':{
        study();table();
        box(32,7,96,54,'#df965d',wood);r(34,9,92,49,'#eeb76f');r(35,10,90,1,gold);
        for(let i=0;i<37;i++)r(36+noise(i,4)%87,13+noise(i,9)%42,1,1,'#d39354');
        if(kind==='clay'){
          for(const i of o.wedges){
            if(i===3){f([[54,29],[65,34],[54,39]],wood);r(56,33,46,2,wood);continue;}
            const x=i?88:69,y=i===2?35:16;
            f([[x-7,y],[x+7,y],[x,y+11]],wood);r(x-1,y+4,2,i?12:31,wood);r(x-6,y-1,13,1,cream);
          }
        }else if(kind==='house'){
          for(let i=0;i<6;i++)line(40+i*6,29+i%2*7,46+i*6,29+(i+1)%2*7,o.ripple?teal:wood);
          box(87,21,30,24,'#edb56b',wood);box(88,22,28,22,'#edb56b',wood);r(95,42,8,4,'#edb56b');
        }else if(kind==='hebrew'){
          Array.from(o.letters).forEach((ch,i)=>{
            const x=98-25*i;
            r(x,23,ch==='י'?9:17,4,ink);
            if(ch==='י')r(x+5,25,4,8,ink);
            else {r(x+13,24,4,20,ink);if(ch==='ב')r(x-1,41,21,4,ink);else{r(x+2,25,4,18,ink);r(x-2,41,8,4,ink);}}
          });
        }else{
          Array.from(o.signs).forEach((ch,i)=>{
            const x=54+27*i;
            if(ch==='木'){r(x+9,17,3,32,ink);r(x,26,21,3,ink);for(const dx of [-10,10])line(x+10,27,x+10+dx,43,ink);}
            else{
              r(x,20,19,3,ink);r(x,21,3,25,ink);r(x+16,21,3,27,ink);r(x,32,18,2,ink);
              if(ch==='日')r(x,44,18,3,ink);else{r(x,39,18,2,ink);line(x,44,x-3,49,ink);r(x+12,46,6,2,ink);}
            }
          });
        }
        break;
      }
      case 'school':
        study();if(o.rooms.includes(2))bookcase(5,5,34);
        if(o.rooms.includes(1)){
          box(44,5,59,29,oak);r(47,8,53,23,moss);
          for(let i=0;i<o.classes.length;i++){r(53+i*11,14,7,1,cream);r(53+i*11,18,4,4,[gold,rose,mint,peach][i]);}
        }
        if(o.rooms.includes(3)){box(106,43,44,9,wood);r(106,42,44,3,teal);r(109,51,4,5,wood);r(143,51,4,5,wood);}
        if(o.rooms.length)person(95,53,teal);
        if(o.rooms.includes(0)){box(32,49,64,8,oak);r(33,50,62,2,peach);for(const x of [37,87])r(x,57,4,7,wood);}
        o.classes.forEach((_,i)=>person(28+18*i,63,[red,teal,indigo,rose][i],i%2?wood:ink));
        if(o.future){person(123,61,rose,plum);star(124,34+bob,gold);}
        break;
      case 'rocks':
        lawn();tree(80,45,24);person(79,57,red);
        for(let i=0;i<5;i++){const x=i<o.n?13+i*11:145-(4-i)*11;e(x,56,5,4,indigo);e(x-1,54,4,3,slate);r(x-3,52,3,1,ice);}
        break;
      case 'orbit':{
        dark();e(80,35,11,11,'#ffdb7055');e(80,35,7,7,gold);
        let x=58,y=o.angle===270?57:13,angle=0;
        for(let i=0;i<4;i++){
          const a=x+Math.round(44*Math.cos(angle)),b=y+Math.round(44*Math.sin(angle));
          line(x,y,a,b,slate);
          if(Math.floor(tick/6)%4===i)e(x+Math.round((a-x)*(tick%6)/6),y+Math.round((b-y)*(tick%6)/6),3,3,mint);
          x=a;y=b;angle+=o.angle*Math.PI/180;
        }
        break;
      }
      case 'shapes':
        study();for(let i=0;i<4;i++){const x=25+36*i,col=i<2?red:teal;box(x-16,14,32,42,cream);if(i%2)r(x-9,22,18,18,col);else e(x,31,9,9,col);if(o.examples.includes(i))r(x-12,47,24,5,leaf);}
        break;
      case 'robot':
        dark();for(let i=0;i<9;i++){
          const x=35+i%3*30,y=5+Math.floor(i/3)*20;
          box(x,y,29,19,i===2||i===7?wood:i===8?teal:slate);
          if(i===2||i===7)r(x+1,y+2,27,3,oak);if(i===8)star(x+14,y+9,cream);
        }
        for(const [i,[x,y]] of o.steps.entries()){
          if(!o.run&&i)continue;
          e(49+x*30,14+y*20,2,2,cream);
          if(!o.run||i===o.steps.length-1){
            box(41+30*x,9+20*y,16,10,o.run&&o.failed?red:gold);r(44+x*30,12+y*20,10,2,cream);
            for(const dx of [43,52])r(dx+30*x,18+20*y,3,3,ink);
          }
        }
        break;
      case 'score':
        study();box(6,6,148,53,moss);
        for(let i=0;i<8;i++){
          const x=17+i*18;
          r(x-6,10,1,44,i%2?'#537967':'#86ad8a');
          for(const [j,row] of [o.rhythm,o.duet].entries()){
            if(!row)continue;
            const y=26+j*20;
            if(row[i]==='1'){e(x,y,4,3,j?gold:cream);r(x+3,y-12,1,12,j?gold:cream);}
            else r(x-2,y,5,1,'#8eae93');
          }
        }
        break;
      case 'fabric':
        study();table();box(34,4,92,60,plum);
        fabric(36,6,88,56,4);
        for(let i=0;i<22;i++)r(36+4*i,62,2,5+i%2,o.colors[1]);
        break;
      case 'loom':
        study();for(const x of [24,130])box(x,5,7,61,oak);
        for(const y of [7,56])box(18,y,125,7,oak);
        for(let i=0;i<24;i++)r(33+i*4,14,2,42,o.colors[0]);
        fabric(33,56-o.rows*4,96,o.rows*4,4);
        {const x=(o.rows%2?94:36)+wind;box(x,42-o.rows*4,32,6,peach);r(x+5,44-o.rows*4,22,2,o.colors[1]);}
        break;
      case 'wrap':
        lawn();tree(25,53,30);tree(130,51,27);
        e(75,22,16,18,ink);r(59,21,33,36,ink);e(75,24,12,11,peach);r(62,11,25,9,ink);
        for(const x of [70,81])r(x,24,2,3,plum);r(74,30,5,1,wood);box(57,36,37,34,teal);
        e(89,39,10,10,plum);e(89,42,9,7,peach);r(82,34,14,4,plum);
        for(const x of [84,92])r(x,42,3,1,ink);
        fabric(67,48,32,22,2);r(61,53,8,5,peach);r(97,53,6,5,peach);break;
    }
  }
  return {draw};
})();
