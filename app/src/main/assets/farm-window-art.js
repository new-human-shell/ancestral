/* Small illustrations in two inks. A view uses only the 176 × 104 pixels
   of the foldout, including the touch surfaces of the working models. */
'use strict';
window.FarmWindowArt=(()=>{
  const ink='#231f38',black='#16192e',night='#2e3455',iris='#514774',violet='#745285',rose='#c16679',
    bark='#6b3941',wood='#9b5041',rust='#bf6044',peach='#e99556',orange='#ffb355',amber='#ffd576',
    paper='#fff1bf',milk='#fffade',red='#b64444',jade='#288579',leaf='#567645',green='#8db051',
    teal='#285969',blue='#47739a',wave='#57a2b9',sky='#85c7d1',mint='#ade4c9',sand='#ecb675';
  const noise=(i,j)=>FarmArt.noise(i,j),cache=new Map();
  function draw(a,o,t){
    const {r,e,f,d,box,line,star,actor,cat,tea,lamp,smoke,gradient,print}=a;
    const {n,j}=o,passed=o.finished,waver=Math.floor(t/5)%2,shift=Math.round(2*Math.sin(t*.21));
    const sign=(str,x,y,col=paper,k=1)=>print(str,x-(String(str).length*4-1)*k/2,y,col,k);
    const cloud=(x,y,w,c)=>{e(x,y,w,1,c);e(x+3,y-2,w*.5,1,c);};
    function dot(x,y,c){
      e(x,y,5,5,'#ffec9832');e(x,y,3,3,c);r(x-1,y-2,2,1,milk);
    }
    function bird(x,y,col=ink){
      line(x-3,y-waver,x,y+1,col);line(x,y+1,x+4,y-1-waver,col);
    }
    function sunset(pal,level=63,sx=135,sy=20){
      gradient(pal,level+1);
      for(let i=0;i<23;i++){
        const x=noise(i,21)%176,y=noise(i,99)%(level-8);
        if(i%5===0)cloud((x+Math.floor(t*.25))%204-14,y,7+i%10,'#fff7ba44');else r(x,y,1,1,'#ffdfb780');
      }
      for(let k=0;k<3;k++)e(sx,sy,20-5*k,20-5*k,'#ffe49626');
      e(sx,sy,7,7,amber);e(sx,sy-1,5,5,paper);
      for(let m=0;m<2;m++){
        const p=[[0,level]];
        for(let x=0;x<189;x+=8)p.push([x,level-5-noise(x,m)%9-6*(1-m)+5*Math.sin(.067*x+m+3)]);
        f([...p,[176,level]],m?'#504263':'#9e626e');
      }
      r(0,level-1,176,2,blue);
    }
    function ocean(y,h,col=blue){
      r(0,y,176,h,col);
      for(let i=0;i<h*3;i++){
        const x=(Math.floor(t*.8)+noise(i,18))%193-16,v=y+noise(47,i)%h;
        r(x,v,3+i%13,1,i%7?'#9fdfd966':'#ffe9b088');
      }
    }
    function palm(x,y,h=36){
      line(x-1,y,x+3,y-h,bark,4);line(x,y,x+4,y-h,peach,1);
      for(let i=0;i<5;i++){
        const z=i-2;
        line(x+3,y-h,x+3+z*7,y-h-9+Math.abs(z)*4,teal,3);
        line(x+3+z*7,y-h-8+Math.abs(z)*4,x+4+z*10,y-h+Math.abs(z)*4,jade,2);
      }
      e(x+5,y-h,3,2,rust);
    }
    function city(y,from=2,to=174){
      for(let x=from;x<to;x+=14){
        const h=8+noise(x,y)%15;
        box(x,y-h,14,h,wood,bark);r(x+1,y-h+1,12,2,peach);
        r(x+3,y-h+5,3,3,noise(x,43)%2?amber:ink);
        box(x+8,y-6,4,6,ink,bark);
        if(x%3)r(x+1,y-h-2,3,2,bark);
      }
    }
    function human(id,x,y,dir='down',k=1,age=30){
      const key=id+age;
      if(!cache.has(key)){
        const variant=id==='jason'?{hair:3,shirtColor:'#4d596b'}:id==='mei'?{hair:8,shirtColor:'#bd504f'}:
          id==='ramya'?{shirtColor:'#36847d'}:{};
        cache.set(key,FarmSprites.create({...AvatarMaker.namedPreset(id,id==='jason'?'Male':'Female'),visualAge:age,...variant}));
      }
      const source=cache.get(key).frame(dir,0);
      d.drawImage(source,x-12*k,y-31*k,24*k,32*k);
    }
    function page(x,y,w,h,col=paper){
      box(x,y,w,h,col,bark);box(x-2,y-2,w+4,4,sand,bark);box(x-2,y+h-2,w+4,4,sand,bark);
      for(let j=0;j<h-8;j+=4)r(x+3,y+4+j,w-7-j%6,1,'#ad6b55');
    }
    function basket(x,y,w,col=wood){
      f([[x-w,y-11],[x+w,y-11],[x+w-3,y],[x-w+3,y]],bark);
      for(let k=0;k<3;k++){r(x-w+1+k,y-10+3*k,2*(w-1-k),2,col);r(x-w+3+k,y-10+3*k,w-4,1,peach);}
      for(let u=-w+5;u<w-2;u+=4)r(x+u,y-9,1,8,bark);
    }
    function robe(x,y,k=1,col=red){
      d.save();d.translate(x,y);d.scale(k,k);
      f([[-9,-16],[-3,-18],[3,-18],[9,-16],[12,-8],[8,-6],[6,-10],[8,0],[-8,0],[-6,-10],[-8,-6],[-12,-8]],ink);
      f([[-8,-15],[-3,-17],[0,-14],[3,-17],[8,-15],[10,-9],[9,-8],[5,-13],[6,-1],[-6,-1],[-5,-13],[-9,-8],[-10,-9]],col);
      r(-5,-5,11,2,amber);line(-3,-16,2,-9,paper);line(3,-16,-3,-8,orange);
      d.restore();
    }
    function pot(x,y,k=1,col=rust){
      d.save();d.translate(x,y);d.scale(k,k);
      e(0,-5,6,6,bark);e(0,-5,5,5,col);box(-3,-13,7,5,col,bark);r(-5,-14,11,3,bark);r(-4,-14,9,1,amber);
      r(-5,-6,11,2,peach);r(-2,-10,2,3,orange);
      d.restore();
    }
    function loaf(x,y){
      e(x,y,7,3,rust);e(x,y-1,6,2,amber);for(let i=-1;i<2;i++)line(x+i*3,y-2,x+i*3-1,y,rust);
    }
    function drawTable(x,y,w){
      e(x,y+3,w/2,4,'#2c112744');
      for(let i of [-1,1])box(x+i*(w/2-6)-2,y-13,5,16,bark);
      box(x-w/2,y-22,w,14,peach,bark);box(x-w/2-2,y-24,w+4,14,sand,wood);r(x-w/2,y-23,w,1,paper);
    }
    function furniture(key){
      if(key==='lamp'){lamp(47,21);lamp(129,21);}
      if(key==='draw'){
        box(24,25,36,25,paper,wood);r(26,26,11,2,amber);e(51,32,4,4,orange);
        for(let i=0;i<4;i++){r(30+i*7,38+i%2*3,3,5,[jade,violet,blue,red][i]);e(31+i*7,36+i%2*3,2,2,bark);}
      }
      if(key==='pot'){pot(151,54,1,jade);for(let i=-2;i<=2;i++){line(151,41,151+i*4,31+i,leaf);e(151+i*4,31+i,3,2,i%2?green:mint);}}
    }

    function family(){
      const late=o.kind==='future',light=late||o.final?7:n;
      const palettes=[
        [black,night,iris,'#a66889','#f38e72'],[night,iris,'#b6687a','#ff9471','#ffd689'],
        [iris,violet,'#d97477','#ffac6d','#ffda95'],['#486a9a','#a6749b','#ed8e74','#ffbc73','#ffe098'],
        ['#725884','#b86b81','#f99176','#ffc476','#ffdca2'],[blue,'#98a2c5','#eca990','#ffcd92','#ffe9ae'],
        ['#5885b3','#7eb7cf','#e0b6ad','#ffc188','#ffde9a'],['#6a9db6','#87c1d0','#a6d5d2','#ffdb96','#ffe7a8']
      ];
      const wander=o.anchor==='star'?shift:0;
      sunset(palettes[light],55,110+light*4,45-4*light);
      star(81+(o.anchor==='star'?0:shift),16,sky);
      for(let i=0;i<3;i++)bird(47+i*6+shift,26-i*3,bark);
      for(let x=0;x<176;x+=14){e(x,54,12,5,teal);e(x+2,51+noise(x,8)%6,8,4,jade);}
      for(const x of [-2,151]){r(x+wander,0,27,80,bark);r(x+wander+5,4,14,73,wood);}
      for(const x of [18,64,111,153]){
        box(x+wander,0,5,55,bark);r(x+wander+2,1,1,54,peach);
      }
      for(let y of [1,31,53])box(17+wander,y,143,4,wood);
      for(let i=0;i<5;i++){
        const x=19+27*i+wander;
        f([[x,4],[x+30,4],[x+23,11],[x+7,11]],i%2?red:rust);r(x+8,10,14,1,peach);
      }
      box(0,55,176,49,wood,bark);
      for(let x=0;x<176;x+=8)r(x,57,1,48,bark);
      box(3,54,170,6,wood,ink);r(5,55,166,1,orange);
      for(let k=0;k<2;k++)f([[45+k*67,32],[73+k*67,32],[44+k*67,100],[11+k*67,100]],'#ffe38b22');
      furniture(n===6?'draw':n===5?'pot':'lamp');
      if(n===0)box(o.decision===1?62:88,o.decision===1?72:22,9,8,paper);
      for(const x of [24,53,121,146]){box(x-8,54,16,41,wood);r(x-6,56,12,5,rust);}
      if(late){
        human('luna',75,81,'right',2,28);page(114,44,17,11);
        if(shift===2)star(120,49,paper);
      }else{
        human('jason',30,82,'right',2);human('ramya',144,83,'left',2);
        human('mei',106,78,'left',2);human('luna',70,72,'right',2,Math.min(8,o.year||3));
      }
      box(18,62,140,35,peach);box(20,64,136,24,sand,bark);
      for(let u=23;u<157;u+=9)r(u,65,1,21,'#be784455');
      for(let u=27;u<156;u+=28){r(u,89,4,5,wood);r(u,90,4,1,amber);}
      for(let x of [41,132]){tea(x,74);smoke(x+1,68);}
      if(n===1)robe(86,84,1,red);
      else if(n===5){pot(92,81,1,jade);r(94,67,10,2,sky);}
      else if(n===7&&o.decision){e(91,75,19,6,wood);e(91,74,18,6,paper);loaf(90,72);}
      else{
        page(69,69,35,13);line(99,73,111,78,blue,2);r(99,73,2,2,paper);
      }
      if(o.final&&!late){
        e(88,36+shift,11,11,'#ffba6144');e(88,36+shift,8,8,amber);
        r(84,34+shift,2,3,bark);r(90,34+shift,2,3,bark);r(86,40+shift,4,1,bark);
      }
      cat(150,101);
    }
    function icon(k,x,y){
      if(k===0){e(x,y,6,6,amber);r(x-10,y+3,21,4,wave);r(x-4,y+4,8,1,paper);}
      if(k===1)robe(x,y+7,.76,red);
      if(k===2){for(let i=0;i<6;i++)box(x-11+(i%3)*7,y+1-5*(i>>2),8,7,peach,bark);}
      if(k===3){box(x-7,y-8,15,17,rust);box(x-4,y-5,9,14,ink);r(x-2,y-3,3,11,amber);}
      if(k===4){e(x,y,10,5,paper);e(x,y,4,5,teal);e(x,y,2,3,ink);r(x-1,y-2,1,1,milk);}
      if(k===5){box(x-9,y-7,18,14,green);r(x-2,y-6,3,12,blue);r(x-8,y-1,16,3,blue);}
      if(k===6)page(x-7,y-6,15,13);
      if(k===7){e(x,y,10,6,sand);e(x,y-1,9,5,paper);loaf(x,y-2);}
    }
    function map(){
      gradient([night,iris,rose,peach]);
      r(0,87,176,17,bark);
      for(let i=0;i<8;i++){
        const x=12+38*(i%4),y=10+39*(i>>2);
        box(x-2,y-2,41,42,wood);
        box(x+1,y+1,35,36,i<o.next?teal:i===o.next?'#b3655c':night,ink);r(x+3,y+2,31,1,peach);
        if(i<=o.next){
          icon(i,x+18,y+20);sign(i+1,x+6,y+6,paper);
          if(i===o.next)star(x+30,y+7+shift,milk);
          else{line(x+27,y+8,x+29,y+10,mint);line(x+29,y+10,x+32,y+6,mint);}
        }else{
          for(let v=0;v<6;v++)r(x+6+noise(i,v)%22,y+8+noise(v,i)%22,1,1,v%2?sky:violet);
          sign(i+1,x+18,y+16,peach);
        }
      }
      box(4,88,168,7,wood,ink);r(5,89,166,2,peach);cat(30,99);tea(143,97);smoke(144,90);
    }
    function desk(){
      gradient([ink,night,iris,violet]);r(0,28,176,76,wood);
      for(let i=0;i<8;i++){r(0,29+i*11,176,1,bark);r(0,30+i*11,176,1,rust);}
      for(let x of [19,157]){r(x,0,1,17,bark);lamp(x,21);}
      if(o.kind==='pair'){
        for(let i=0;i<2;i++){
          const x=47+i*81;
          page(x-34,35,68,52,i===o.first?sand:paper);
          box(x-27,40,54,32,i?teal:iris,bark);
          if(i===0)icon(n,x,56);else{
            e(x+10,48,5,5,amber);f([[x-24,69],[x-8,48],[x+6,69]],blue);
            f([[x-3,69],[x+12,55],[x+23,69]],jade);bird(x+4,48,ink);
          }
          sign(i?'B':'A',x,75,bark);
        }
      }else{
        page(31,19,104,68);
        for(let v=0;v<3;v++)for(let i=0;i<4;i++)box(38+19*i,24+v*17,17,15,paper,peach);
        for(let i=0;i<(o.letters||1);i++){
          const x=42+i%4*19,y=29+17*(i>>2);
          box(x,y,9,7,red,bark);r(x+2,y+2,5,2,amber);
        }
        line(133,77,157,43,ink,4);line(133,77,157,43,peach,2);e(133,78,3,4,ink);pot(154,84,1,jade);
      }
    }


    function journey(){
      const shade=n===3&&!j||n===4&&j||n===6||n===7&&j;
      const pal=shade?[black,night,iris,violet,rose]:j?[iris,rose,peach,orange,paper]:[blue,sky,'#a7cfca','#f6cf91',amber];
      sunset(pal,57,39+85*j,passed?17:27);
      if(n!==0||j)city(60,5,89);
      r(0,60,176,44,shade?bark:peach);
      for(let k=0;k<200;k++)r(noise(k,1)%176,60+noise(k,2)%44,k%5+1,1,k%2?'#ffcf7638':'#35163330');
      for(const x of [10,158])palm(x,75,x===10?33:45);
      if(n===0&&!j){
        ocean(59,46);
        e(37,91,32,7,teal);e(37,88,31,6,green);actor(32,88,red,bark,sand,2);
        for(let k=0;k<6;k++){
          const x=(k*13+68+Math.floor(t*.6))%146+20;
          bird(x,17+k%3*5+k*2);
          if(passed)bird(x,70+k%3*5,teal);
        }
        if(!passed){
          f([[88,0],[131,0],[105,104],[66,104]],'#1a1d4444');
          line(88,0,66,104,amber);line(131,0,105,104,amber);
        }else{
          for(let k=0;k<6;k++)star(38+noise(k,31)%106,71+noise(k,11)%29,paper);
        }
      }else if(n===0){
        actor(40,85,jade,ink,sand,2);drawTable(105,92,78);
        page(82,57,46,20);
        for(let x=86;x<126;x+=6)r(x,61,3,12,red);
        if(passed)box(107,64,8,8,teal,milk);
        basket(145,88,18);loaf(145,76);loaf(137,73);loaf(151,72);
      }else if(n===1&&!j){
        for(const x of [14,158])box(x,26,4,53,wood);
        line(17,30,158,30,bark,2);
        for(let i=0;i<6;i++){const x=25+20*i;box(x,31,16,24,[teal,iris,red,jade,bark,blue][i]);r(x+2,49,12,3,amber);}
        actor(45,92,teal,bark,sand,2);actor(123,84,red,ink,peach,1);
        drawTable(82,95,54);robe(82,84,1.5,red);r(88,73,4,5,bark);
        if(passed)actor(149,67,blue,ink,sand);
      }else if(n===1){
        ocean(60,43,wave);
        for(const x of [27,146]){e(x,88,38,14,bark);e(x,83,34,14,sand);}
        if(passed){
          for(let i=0;i<15;i++)e(93+Math.sin(i)*2,60+i*3,10,4,sand);
        }
        const x=passed?138:37;
        actor(x,85,blue,bark,peach,2,true);robe(x+13,87,1,iris);
        if(!passed)for(let i=0;i<9;i++)r(84+Math.sin(i*2)*10,57-i*6,7,1,paper);
      }else if(n===2){
        if(j){
          f([[60,17],[161,17],[171,68],[51,68]],bark);
          for(let x=63;x<156;x+=8)line(x,20,x-5,65,x%3?red:rust,5);
          for(let x of [59,113,164])box(x,17,5,58,peach,bark);
          r(59,16,110,5,amber);r(59,25,100,3,amber);
          for(let k=0;k<(passed?3:9);k++)e(83+8*k,80-k%3*4,6,5,[milk,peach,rose,mint][k%4]);
          actor(39,92,iris,ink,peach,2);actor(130,89,jade,ink,peach,1);
          if(passed)actor(153,92,red,bark,sand,1);
        }else{
          for(let k=0;k<5;k++)for(let i=0;i<(passed?8:7-k%3);i++)box(19+14*i+k%2*5,61-8*k,15,9,i%3?rust:peach,bark);
          actor(31,87,blue,bark,sand,2);actor(75,76,red,ink,sand);
          drawTable(138,93,48);page(120,60,32,21);pot(103,93,1,jade);
          for(let k=0;k<3;k++)box(54+k*13,88,14,8,sand,bark);
        }
      }else if(n===3&&!j){
        r(0,0,52,103,bark);r(113,0,64,103,bark);
        box(46,-3,11,105,wood);box(112,-3,11,105,wood);box(44,9,83,10,wood);
        r(57,12,56,2,red);r(55,18,2,32,red);r(112,18,2,32,red);
        for(const x of [26,144])lamp(x,38);
        for(let k=0;k<3;k++)actor(67+k*16,65+k*9,[blue,iris,red][k],ink,peach,1,k===1);
        if(passed)box(57,19,47,81,wood,bark);
        else{actor(108,92,jade,bark,sand);lamp(97,84);basket(35,98,19);}
      }else if(n===3){
        ocean(59,45);
        f([[70,57],[98,57],[139,104],[31,104]],sand);
        for(let k=0;k<6;k++)actor(84+6*shift+k%3*10,58+k*7,[red,blue,iris][k%3],ink,peach,1,k%2);
        for(let k=0;k<(passed?12:4);k++){
          const x=132+noise(k,4)%33,y=94-k*2;
          e(x,y,8,5,bark);e(x,y-2,7,4,k%2?peach:rust);
        }
      }else if(n===4&&!j){
        city(58,83,166);palm(136,58,21);
        for(let i=0;i<5;i++)e(5+i*50,102,52,21,i%2?leaf:green);
        actor(53,88,red,bark,sand,2,true);actor(121,88,blue,ink,sand,2,true);
        line(45,56,131,56,wood,3);
        for(let i=0;i<5;i++)for(let k=0;k<=4-i;k++)e(73+8*k+4*i,62+i*6,4,4,k%2?violet:iris);
        if(passed){page(9,76,22,17);line(18,81,16,91,red);}
      }else if(n===4){
        for(let x of [11,56,119,162])box(x,0,8,70,bark);
        box(58,5,63,7,wood);box(56,40,68,5,wood);
        box(20,73,56,18,teal);r(22,75,52,2,mint);box(23,72,21,9,paper);
        actor(87,91,red,ink,peach);actor(142,89,iris,'#dcc3ab',peach,2);
        lamp(105,72);e(105,73,13+shift,14,'#ffb23d28');
        if(passed)for(let i=0;i<4;i++)star(112-i*7,38+i*4,amber);
      }else if(n===5){
        for(let k=0;k<4;k++){
          f([[k*41,57],[k*41+37,57],[k*47+42,104],[k*47-3,104]],k%2?leaf:green);
          for(let m=0;m<15;m++){
            const x=k*42+5+noise(m,k)%33,y=68+noise(k,m)%31;
            r(x,y-6,1,6,leaf);e(x,y-7,2,3,amber);
          }
        }
        if(j){
          for(let k=0;k<5;k++)actor(34+k*24,86-8*(k%2),[red,teal,iris,bark,blue][k],ink,sand);
          page(55,84,70,14);
          if(passed)for(let k=0;k<5;k++)r(65+k*12,87,2,8,red);
        }else{
          palm(60,97,46);pot(78,92,1.5,red);actor(110,91,teal,bark,sand,2);
          if(passed)r(72,70,11,2,sky);
        }
      }else if(n===6){
        if(j){
          for(const x of [4,25,116,155]){
            box(x,14,15,49,wood);box(x-2,9,19,7,sand);
          }
          box(0,3,176,8,wood);
          actor(44,87,red,ink,sand,2);actor(129,86,teal,bark,peach,2,true);
          box(37,47,16,6,amber,bark);drawTable(90,94,64);page(67,49,41,32);
          if(passed)line(40,61,48,72,ink,2);
        }else{
          for(let k=0;k<11;k++)actor(13+k*14,62+noise(4,k)%11,k%2?blue:jade,ink,peach);
          actor(61,91,red,bark,sand);actor(125,94,iris,ink,peach);
          page(72,74,31,18);
          if(passed)page(112+shift,19,18,12);
        }
      }else if(n===7&&!j){
        ocean(63,19);
        for(let i=0;i<7;i++){e(i*27,98,19,9,leaf);e(i*27,93,15,6,green);}
        actor(passed?80:48,91,red,ink,peach,2);actor(passed?95:125,91,jade,bark,sand,2);
        if(passed)line(72,75,103,75,teal,4);
      }else{
        for(let x of [12,160]){box(x,4,8,81,wood);lamp(x+4,27);}
        actor(53,78,teal,bark,sand,2);if(passed)actor(123,79,blue,'#9e7b6e',peach,2);
        drawTable(88,94,115);loaf(50,77);pot(78,79,1,jade);
        e(123,78,15,4,paper);if(passed)loaf(124,76);
      }
    }


    function game(){
      const s=o.state;
      if(n===0){
        sunset([black,night,iris,rose,peach],96,151,16);
        for(let k=0;k<2;k++){
          const y=31+36*k;box(5,y-13,166,28,'#282745bb',ink);
          for(let i=0;i<7;i++){
            const x=19+23*i;
            sign(i+1,x,y+3,s[k]===i?paper:mint);
            if(o.aim[k]===i)box(x-9,y-11,19,22,'#523c4f',amber);
            if(s[k]===i){
              if(!j&&k){bird(x,y-4,paper);r(x-2,y-3,4,1,amber);}
              else if(j)star(x,y-4,k?mint:amber);
              else dot(x,y-4,amber);
            }
          }
        }
      }else if(n===1){
        const cols=j?[blue,mint,jade]:[red,peach,rose];
        r(0,0,176,104,bark);
        for(let i=0;i<20;i++)r(21+i*7,0,2,104,i%2?peach:sand);
        for(let i=0;i<3;i++){
          const y=14+i*29,p=s[i];
          box(12,y,152,25,j?teal:wood,ink);
          sign(i+1,6,y+10);
          for(let k=0;k<6;k++){
            const x=24+26*k,col=(k-p+3)%3;
            f([[x-10,y+12],[x,y+2],[x+10,y+12],[x,y+22]],cols[col]);
            if(col===0)star(x,y+12,milk);
            else r(x-1,y+10,3,5,bark);
            if(k%3===0)for(let m of [-1,1]){
              line(x-11,y+12,x,y+12+11*m,paper);line(x,y+12+11*m,x+11,y+12,paper);
            }
          }
        }
        box(5,3,166,8,peach);box(5,98,166,6,peach);
      }else if(n===2||n===3){
        const [at,b,...loads]=s;
        r(0,0,176,104,night);
        for(let i=0;i<30;i++){
          const x=16+24*(i%6),y=9+18*(i/6>>0),block=o.pages[b][i]==='x';
          if(i<6)sign('ABCDEF'[i],x+12,2,mint);
          if(i%6===0)sign((i/6>>0)+1,9,y+7,mint);
          box(x,y,25,19,b?teal:wood,ink);
          r(x+2,y+2,21,1,b?jade:rust);r(x+6,y+11,6,1,b?blue:peach);
          if(block){
            if(n===2){box(x+1,y+1,23,17,ink,bark);box(x+2,y+1,10,6,violet);box(x+13,y+1,10,6,violet);box(x+6,y+7,11,8,iris);}
            else{
              r(x+1,y+1,23,17,blue);
              for(let k=0;k<4;k++)r(x+3+(noise(i,k)%9)+shift,y+4+3*k,9,1,k%2?sky:wave);
            }
          }else if(o.goals.includes(i)){
            box(x+2,y+2,21,15,amber,bark);r(x+4,y+4,17,11,orange);
            if(n===3)lamp(x+12,y+8);
          }
          if(loads.includes(i)){
            if(j){
              box(x+6,y+4,13,11,paper,bark);r(x+11,y+4,3,11,red);
            }else{box(x+5,y+4,14,11,rust,bark);box(x+6,y+4,12,5,peach,bark);r(x+11,y+8,1,6,bark);}
            if(o.goals.includes(i))star(x+18,y+5,paper);
          }
        }
        actor(28+24*(at%6),25+18*Math.floor(at/6),red,ink,paper);
        if(n===3)sign(b?'B':'A',168,49,paper,2);
      }else if(n===4){
        gradient([night,iris,violet,bark]);r(0,81,176,23,wood);
        for(let k=0;k<4;k++){
          const x=25+42*k;
          box(x-19,17,39,67,s.includes(k)?mint:sand,bark);
          box(x-16,21,33,44,j?night:sky,bark);
          if(j){
            if(k===0){
              for(let u=0;u<3;u++)e(x+(u%2?4:-3),52-u*9,3,5,peach);
            }else if(k===1){lamp(x,45);smoke(x,42);}
            else if(k===2){
              actor(x-6,54,jade,ink,peach);
              for(let i=0;i<3;i++)line(x+1,43+i,x+10,38+i*7,amber);
            }else{e(x,36,7,7,paper);e(x+3,33,6,6,night);r(x-9,55,19,1,blue);}
          }else{
            r(x-14,53,29,10,leaf);
            if(k===0)for(let i=0;i<3;i++)for(let u=0;u<3;u++)box(x-13+i*9,32+u*8,10,8,peach,bark);
            if(k===1)f([[x-15,54],[x,30],[x+15,54]],teal);
            if(k===2)for(let i=0;i<4;i++)for(let u=0;u<4-i;u++)e(x-10+6*u+i*3,32+i*6,4,4,i%2?iris:violet);
            if(k===3)for(let i=0;i<9;i++)e(x+Math.sin(i)*4,28+i*4,8,3,blue);
          }
          sign(s.includes(k)?s.indexOf(k)+1:'-',x,70,bark,2);
        }
      }else if(n===5){
        gradient([blue,sky,mint]);
        for(let x=0;x<176;x+=12){e(x,41+noise(x,30)%30,18,5,leaf);e(x,65,19,6,green);}
        r(0,67,176,37,leaf);palm(153,70,41);palm(17,91);
        r(0,18,43,10,blue);r(0,20,43,2,sky);pot(22,23,1.2);
        r(133,78,43,10,o.won?wave:bark);
        for(let i=0;i<9;i++){
          const x=43+i%3*30,y=8+Math.floor(i/3)*30;
          box(x,y,31,31,s[i]?sand:wood,bark);
          if(!s[i]){e(x+15,y+17,11,6,bark);e(x+15,y+14,9,6,rust);continue;}
          const color=o.wet.includes(i)?wave:bark;
          for(let k=0;k<4;k++)if(s[i]&(1<<k)){
            const u=x+15+[0,15,0,-15][k],v=y+15+[-15,0,15,0][k];
            line(x+10,y+10,u-5,v-5,color,10);
            if(o.wet.includes(i))line(x+13,y+13,u-2,v-2,mint,2);
          }
          e(x+15,y+15,6,6,ink);sign(i+1,x+15,y+13,paper);
        }
      }else if(n===6){
        gradient([black,iris,night]);
        for(let i=0;i<3;i++){
          const y=10+i*27;
          box(17,y-1,143,28,paper,bark);
          sign(i+1,9,y+10,amber);
          for(let m=0;m<3;m++){
            const template=o.patterns[i*3+m];
            for(let k=0;k<9;k++)if(template[k]==='1'){
              const x=48+9*k,b=y+m*9;
              r(x,b,9,9,'#dfb483');
              r(x+[0,10,-20,-10][s[i]],b,9,9,s[i]?ink:jade);
            }
          }
        }
        for(let x of [17,159])box(x-3,4,7,94,wood,ink);
      }else if(n===7){
        gradient([ink,night,violet]);
        for(let k=0;k<32;k++)r(noise(86,k)%176,noise(k,50)%64,1,1,mint);
        e(88,57,72,41,bark);e(88,53,70,40,wood);e(88,53,66,36,rust);
        e(88,53,50,27,sand);e(88,53,44,22,wood);
        for(let i=0;i<5;i++){
          const x=[88,142,122,54,34][i],y=[17,39,82,82,39][i],v=s[i];
          e(x,y,18,14,bark);e(x,y-2,17,13,paper);
          if(j&&v===0)loaf(x,y);
          else if(j&&v===2||!j&&v===1)pot(x,y+6,1,blue);
          else if(j&&v===4||!j&&v===2)robe(x,y+5,.89,violet);
          else actor(x,y+7,[red,jade,violet,blue,iris][v],ink,peach);
          box(x+7,y,12,11,night);sign(i+1,x+13,y+3);
        }
        lamp(88,53);
      }
      if(o.won)for(const x of [8,167])star(x,88+shift,amber);
    }
    if(o.kind==='family'||o.kind==='future')return family();
    if(o.kind==='map')return map();
    if(o.kind==='journey')return journey();
    if(o.kind==='instrument')return game();
    return desk();
  }
  return {draw};
})();
