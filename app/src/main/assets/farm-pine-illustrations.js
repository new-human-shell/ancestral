/* Pine Valley's own illustrated reading prompts. Each triptych is a
   binding, then two little scenes for the reader to explore. */
'use strict';
window.FarmPineIllustrations=(()=>{
  const ink='#35283f',wood='#864343',rose='#c64750',salmon='#f77d66',gold='#ffbc4b',lemon='#ffe286',
    ivory='#fff4ce',white='#fffff4',sky='#8ce0ec',blue='#457caf',navy='#253760',
    leaf='#406c50',teal='#237369',mint='#75ce96',lime='#bfd969',violet='#8961a8';
  const noise=FarmArt.noise;
  function draw(canvas,id,page){
    const a=FarmPlacesArt.kit(canvas),{r,e,f,box,line,text}=a;
    const seed=page*13+id.charCodeAt(0);
    // A short visual description belongs to the image. The separate words
    // beneath it are original little stories and questions from the library.
    function scene(alt,words=''){
      canvas.setAttribute('aria-label',alt);
      return words;
    }
    function glint(x,y,c=ivory){
      r(x-2,y,5,1,c);r(x,y-3,1,7,c);r(x,y,1,1,white);
    }
    function bead(x,y,size,c){
      e(x,y,size+1,size+1,ink);e(x,y,size,size,c);
      e(x-1,y-1,size-1,size-1,'#ffffff39');r(x-2,y-2,2,2,ivory);
    }
    function air(hour='day'){
      const night=hour==='night',dusk=hour==='dusk';
      const colors=night?['#222647','#2f3263','#414b83','#716798','#bd8090']:
        dusk?['#665396','#b56b95','#e98282','#ffae79','#ffde96']:
        ['#438dca','#64b6e3','#89d6e9','#b6e8e4','#fbeec1'];
      a.fade(0,55,colors);
      for(let i=0;i<95;i++){
        const x=noise(i,seed)%144,y=11+11*(i%4);
        r(x,y-1,1+i%4,1,colors[1+i%4]);r(x+4,y,2,1,colors[i%4]);
      }
      if(night){
        for(let i=0;i<50;i++)r(noise(i,seed)%144,noise(seed+9,i)%43,1,1,ivory);
        e(114,16,9,9,lemon);e(118,13,8,8,colors[1]);
      }else{
        e(112,dusk?34:16,10,10,lemon);e(112,dusk?34:16,8,8,ivory);
        for(const [x,y] of [[14,12],[52,24],[131,19]]){
          e(x,y,17,2,'#f1e2ce');e(x-5,y-3,7,4,ivory);e(x+4,y-2,8,3,ivory);r(x-21,y+4,10,1,white);
        }
      }
      for(let x=0;x<160;x+=13)e(x,54,18,7+noise(x,seed)%9,night?'#343857':dusk?'#885478':'#568d99');
    }
    function land(hour='day',snow=false){
      air(hour);
      const night=hour==='night',dusk=hour==='dusk';
      const c=snow?'#b3d5ec':night?'#254051':dusk?'#935465':'#5c9853';
      const light=snow?'#fffaf5':night?'#365565':dusk?'#db8957':'#9fc75c';
      r(0,51,144,29,c);e(28,61,88,16,light);e(126,74,83,21,c);e(19,88,112,26,light);
      for(let i=0;i<80;i++)r(noise(seed,i)%144,56+noise(i,81)%24,1+i%4,1,i%3?'#162f4630':'#fff8cc66');
      if(!night&&!snow){a.flowers(1,68,5);a.flowers(117,75,8);}
    }
    function pine(x,y,h=29,frost=false){
      r(x-1,y-10,3,11,wood);
      for(let i=3;i>0;i--){
        const v=y-h+(i-1)*6,b=v+Math.round(h*.42),u=4+i*2;
        f([[x-u,b],[x,v],[x+u,b]],ink);
        f([[x-u+1,b-1],[x,v+1],[x+u-2,b-1]],teal);
        f([[x-u+2,b-2],[x,v+1],[x-1,b-4]],frost?white:'#77bb79');
      }
    }
    function tree(x,y,c=leaf,light=mint){
      r(x-2,y-26,5,27,wood);r(x-2,y-26,1,26,gold);
      for(const side of [-1,1])line(x,y-9,x+side*8,y-19,wood,2);
      for(const [u,v,s] of [[-8,-23,9],[7,-24,10],[0,-31,11]]){
        e(x+u,y+v,s,s,ink);e(x+u,y+v-1,s,s-1,c);e(x+u-3,y+v-4,s-4,s-5,light);
      }
    }
    function cottage(x,y,night=false){
      e(x,y,27,3,'#20273955');
      box(x-19,y-24,39,25,ivory,ink);r(x+11,y-21,8,20,'#e29d68');
      for(let i=0;i<5;i++)r(x-18,y-18+i*4,36,1,'#a955483a');
      box(x+9,y-37,7,18,rose,ink);box(x+8,y-39,9,5,salmon,ink);
      f([[x-25,y-20],[x-5,y-41],[x+5,y-41],[x+25,y-20]],ink);
      f([[x-22,y-22],[x-4,y-39],[x+4,y-39],[x+22,y-22]],rose);
      for(let i=0;i<5;i++)r(x-4-i*3,y-38+i*3,9+6*i,1,salmon);
      box(x-4,y-16,9,16,teal,ink,mint);r(x+1,y-8,2,2,lemon);
      for(const u of [-14,8]){
        box(x+u,y-17,8,9,night?gold:sky,wood,ivory);
        r(x+u+3,y-16,1,7,wood);r(x+u,y-13,8,1,wood);
        r(x+u-1,y-8,10,2,rose);
      }
      e(x,y-28,4,4,wood);e(x,y-28,3,3,night?lemon:ivory);
    }
    function city(hour='day'){
      air(hour);
      for(let i=0;i<10;i++){
        const x=i*16-5,y=18+noise(seed,i)%25;
        const c=[rose,blue,'#a55e5c',teal,violet][i%5];
        box(x+6,y-5,5,10,c);box(x,y,16,58-y,c,ink);
        r(x-1,y,18,3,ivory);r(x,y+3,16,1,ink);
        for(let k=y+7;k<53;k+=8)for(const u of [3,9]){
          box(x+u,k,5,6,(k+i)%3?lemon:sky,navy);
        }
      }
      r(0,56,144,24,'#8ea9c6');r(0,59,144,21,'#d0e2e6');
    }
    function water(hour='day'){
      air(hour);
      const night=hour==='night';
      r(0,48,144,32,night?navy:teal);
      for(let i=0;i<86;i++){
        const x=noise(seed,i)%144,y=49+noise(i,seed+3)%31;
        r(x,y,2+i%10,1,night?['#516d9f','#8784aa','#3e5983'][i%3]:[sky,'#4caca9','#86dcbd'][i%3]);
      }
      for(let y=49;y<78;y+=3)r(103+noise(y,2)%8,y,6+noise(y,8)%12,1,lemon);
    }
    function room(wall='#ba7666',night=false){
      r(0,0,144,80,wall);
      for(let x=2;x<144;x+=9){
        r(x,0,1,55,'#57314933');
        for(let y=4;y<49;y+=11){r(x+3,y,3,1,'#ffe7ad80');r(x+4,y-1,1,3,'#ffe7ad80');}
      }
      a.plank(0,52,144,32,['#7e4740','#c3754a','#ebae6e']);box(-2,50,148,5,wood,ink,gold);
      a.window(9,7,36,34,night);a.window(101,7,35,34,night);
    }
    function counter(wall=teal){
      room(wall);box(-2,39,148,47,ivory,wood,white);
      for(let x=0;x<144;x+=9)for(let y=42;y<82;y+=7)
        if((x/9+y/7)%2)r(x,y,9,7,'#ebaa8b');
      r(0,74,144,6,wood);r(0,75,144,2,gold);
      e(72,61,44,9,'#5d2d484f');
    }
    function chair(x,y,c=rose){
      e(x,y,26,4,'#46273852');
      for(const u of [-17,12])box(x+u,y-10,6,11,wood,ink);
      box(x-19,y-45,39,33,c,ink,salmon);box(x-16,y-48,33,27,c,ink,salmon);
      for(let j=0;j<3;j++)for(let i=0;i<4;i++){
        const u=x-11+i*7,v=y-43+j*7;
        r(u-1,v,3,1,lemon);r(u,v-1,1,3,ivory);r(u+1,v+2,2,1,mint);
      }
      box(x-18,y-23,37,18,c,ink);box(x-15,y-22,31,10,salmon,ink,lemon);
      for(const u of [-22,14]){
        box(x+u,y-26,9,20,c,ink,salmon);e(x+u+4,y-25,5,5,ink);e(x+u+4,y-25,4,4,salmon);
        e(x+u+3,y-26,2,2,ivory);
      }
    }
    function lamp(x,y){
      e(x,y,11,3,ink);e(x,y-1,9,2,gold);r(x-2,y-27,4,26,ink);r(x-1,y-23,2,21,gold);
      f([[x-15,y-19],[x-9,y-39],[x+9,y-39],[x+15,y-19]],ink);
      f([[x-13,y-21],[x-8,y-38],[x+8,y-38],[x+13,y-21]],gold);
      f([[x-8,y-21],[x-5,y-38],[x+2,y-38],[x+4,y-21]],lemon);
      r(x-13,y-22,27,2,ivory);r(x+9,y-18,1,7,wood);r(x+8,y-12,3,3,lemon);
    }
    function stars(x,y,count){
      for(let i=0;i<count;i++)glint(x+noise(i,seed)%55,y+noise(seed,i)%29,i%2?lemon:white);
    }
    function jar(money){
      box(49,23,46,41,'#59889c',navy,sky);box(53,16,38,10,sky,navy,white);
      r(53,23,38,39,'#8cdae2');r(57,23,29,38,'#669bb4');
      for(let i=0;i<27;i++){
        const x=56+noise(i,8)%32,y=57-Math.floor(i/5)*4-noise(i,9)%4;
        if(money){e(x,y,6,3,wood);e(x,y-1,5,2,gold);r(x-3,y-2,5,1,lemon);}
        else bead(x,y,3,[salmon,violet,gold,teal][i%4]);
      }
      box(49,12,46,7,rose,ink,salmon);
      for(let x=52;x<94;x+=4)r(x,14,1,3,ivory);
      r(53,27,2,18,white);r(55,27,4,2,white);r(90,46,1,12,ivory);glint(86,29);
    }
    function stack(x,y){
      for(let i=0;i<4;i++){
        const u=x+i%2*4,v=y-i*9;
        box(u,v,44,10,[teal,rose,blue,violet][i],ink,gold);r(u+4,v+3,39,4,ivory);
        r(u+7,v+5,34,1,'#ce9964');r(u+32,v+4,4,10,salmon);
      }
    }
    function sock(x,y,c){
      box(x,y,14,24,c,ink);box(x-9,y+16,23,12,c,ink);r(x+1,y+14,12,6,c);
      box(x-1,y-2,16,7,ivory,ink);r(x,y+1,14,2,c);r(x-7,y+18,5,8,lemon);
      for(let i=0;i<2;i++)r(x+1,y+8+i*4,12,2,lemon);
    }
    function flurry(){
      for(let i=0;i<80;i++)r(noise(i,23)%144,noise(seed,i)%79,i%2+1,i%2+1,white);
    }
    function snow(){
      city('night');e(102,61,65,9,white);e(32,67,62,11,white);r(0,65,144,15,white);
      pine(14,65,37,true);pine(133,65,32,true);flurry();
    }
    function cheese(x,y){
      f([[x,y-12],[x+32,y-31],[x+44,y-23],[x+44,y-3],[x,y+6]],ink);
      f([[x+1,y-11],[x+43,y-22],[x+43,y-4],[x+1,y+4]],gold);
      f([[x+1,y-12],[x+32,y-30],[x+43,y-23]],lemon);
      for(const [u,v,s] of [[9,-5,2],[22,-8,4],[37,-13,3],[29,-2,2],[28,-22,2]]){
        e(x+u,y+v,s,s,'#c9752c');r(x+u-1,y+v+s,3,1,ivory);
      }
    }
    function sprig(x,y){
      box(x-4,y-18,9,19,lime,leaf);r(x-3,y-16,2,14,lemon);
      for(const u of [-11,11])line(x,y-9,x+u,y-22,lime,3);
      for(const [u,v] of [[-12,-23],[12,-23],[0,-27],[-5,-31],[6,-31]]){
        e(x+u,y+v,8,8,ink);e(x+u,y+v,7,7,teal);e(x+u-1,y+v-2,6,5,leaf);
        for(let j=0;j<9;j++)e(x+u-5+noise(j,u)%9,y+v-6+noise(v,j)%6,1,1,j%3?mint:lime);
      }
    }
    function rainbow(x,y){
      for(let j=0;j<6;j++)for(let i=0;i<104;i++){
        const angle=i*Math.PI/103;
        r(x+(44-j*4)*Math.cos(angle),y-(44-j*4)*Math.sin(angle),4,5,[rose,salmon,gold,lime,sky,violet][j]);
      }
    }
    function crown(x,y){
      e(x,y,37,8,ink);e(x,y-2,36,7,rose);e(x,y-4,30,5,salmon);
      const points=[[x-21,y-4],[x-27,y-35],[x-11,y-22],[x,y-41],[x+12,y-22],[x+27,y-35],[x+21,y-4]];
      f(points,ink);f(points.map(([u,v])=>[x+Math.round((u-x)*.91),v+2]),gold);
      box(x-22,y-15,45,11,lemon,wood,white);
      for(const u of [-15,-5,5,15])bead(x+u,y-10,3,u%3?teal:rose);
      for(const i of [1,3,5])bead(...points[i],3,lemon);
      glint(x-4,y-28);
    }
    function hall(){
      land('dusk');
      for(const x of [34,110]){
        box(x-13,24,27,36,ivory,wood,gold);e(x,23,13,11,teal);e(x-2,21,10,9,mint);
        r(x-14,23,29,4,gold);r(x,7,1,7,ink);r(x+1,7,7,4,rose);
        box(x-4,32,9,9,blue);box(x-6,45,13,15,teal);
      }
      box(47,31,51,29,lemon,wood);f([[44,34],[72,14],[101,34]],rose);
      r(46,33,53,4,ivory);for(let i=0;i<4;i++)box(50+i*13,37,6,21,ivory,wood);
      for(let i=0;i<3;i++)box(48-i*3,58+i*3,50+i*6,4,ivory,wood);
    }
    function arch(){
      r(0,0,144,80,'#783d49');
      for(let i=0;i<8;i++)for(let j=0;j<6;j++)box(-15+i*27+12*(j%2),j*11,27,11,['#af6750','#c37e5b','#ad5a4d'][(i+j)%3],wood);
      for(const [s,c] of [[40,ink],[38,gold],[34,ink],[32,navy]]){
        e(72,43,s,s,c);r(72-s,43,s*2+1,33,c);
      }
      for(let i=0;i<3;i++)box(17-i*8,70+i*4,110+i*16,5,'#bc785b',ink,lemon);
    }
    function road(){
      land('day');f([[70,45],[79,45],[127,80],[15,80]],'#655566');
      for(let i=0;i<3;i++)r(73,49+i*i*4,1+i,2+i*2,ivory);
      for(const x of [3,25,111,139])pine(x,58+x%5,24);
    }
    function tracks(webbed){
      for(let i=0;i<8;i++){
        const x=30+i*11,y=68-Math.round(Math.sin(i*.42)*11)+(i%2)*4;
        if(webbed){f([[x-4,y],[x-3,y-4],[x,y-2],[x+3,y-4],[x+4,y],[x,y+3]],wood);r(x,y+3,1,3,wood);}
        else{e(x,y,3,5,'#779eca');r(x-2,y-1,5,2,sky);r(x-3,y+5,7,1,ivory);}
      }
    }
    function bridge(){
      water();
      for(let i=0;i<2;i++){
        const h=39+i*8;
        e(53,h,53,17,i?teal:ink);e(53,h+1,52,16,i?'#5597a5':'#c36a4e');
      }
      for(let x=4;x<107;x+=9){
        const y=28+Math.round((x-53)**2/185);
        box(x,y-13,4,13,rose,ink);line(x,y-11,x+9,17+Math.round((x-44)**2/185),gold,2);
      }
      r(0,46,110,5,teal);tree(127,51);e(130,51,22,4,leaf);
    }
    switch(id){
      case 'love':
        if(page===0){
          land('night');pine(18,62,38);pine(33,61);pine(128,64,38);cottage(72,62,true);
          for(let i=0;i<4;i++)e(73-i*3,66+i*4,5,1,lemon);
          return scene('A path to a cottage with glowing windows under a crescent moon.');
        }
        room('#995169',true);
        if(page===1){
          a.rug(19,53,107,21);chair(58,63);lamp(100,57);
          return scene('A rose armchair and a warm lamp.','The light in this room stays on until the last sleepy head nods. What sound helps you fall asleep?');
        }
        line(3,13,70,26,navy);line(70,26,141,12,navy);
        sock(48,20,blue);sock(76,24,rose);sock(108,18,teal);
        stack(51,63);
        return scene('Three striped socks hang above a stack of books.','The little socks have been put away for years. Which bedtime story would you pass on to someone smaller?');
      case 'unicorns':
        if(!page){counter(violet);rainbow(70,53);jar(false);stars(15,14,9);stars(78,9,6);return scene('A glass jar catches the colors of a rainbow.');}
        if(page===1){
          counter(violet);stack(19,57);stack(81,53);stars(47,17,10);glint(58,64);
          return scene('Gold sparks hover over two stacks of books.','When the library glitter jar tipped over, a single speck rolled out the door. Where did it go?');
        }
        water('dusk');rainbow(54,46);e(87,60,14,4,leaf);e(86,59,13,3,mint);glint(83,56,white);
        return scene('A spark shines on a lily pad beneath a rainbow.','It landed on a lily pad. All evening, the pond had one extra star.');
      case 'cheese':
        if(!page){counter();e(72,55,44,12,navy);e(72,54,42,11,ivory);cheese(51,52);
          for(const x of [54,68,80])for(let i=0;i<15;i++)r(x+3*Math.sin(i*.45),19-i,2,1,lemon);
          return scene('A wedge of holey cheese with three curling wisps.');}
        if(page===1){
          counter();e(42,54,32,12,blue);e(42,53,30,11,white);
          for(let i=0;i<17;i++)r(38+i*6,53+4*Math.sin(i),2+i%3,3,i%2?wood:gold);
          return scene('A trail of crumbs leads away from an empty plate.','Someone’s snack has gone missing. Which way do the crumbs lead?');
        }
        room(blue);box(8,8,128,62,wood,ink,gold);box(12,13,120,51,ink,wood);
        stack(18,50);cheese(64,53);box(114,23,11,39,teal,ink,lemon);
        return scene('Cheese squeezed into a gap on a bookshelf.','If you found a wedge filed between two fairy tales, what would you call the next story?');
      case 'broccoli':
        counter('#7f9370');
        if(!page){e(72,53,45,13,blue);e(72,52,43,12,ivory);sprig(72,55);
          line(120,26,120,65,navy,3);for(const u of [116,120,124])r(u,15,2,16,navy);r(116,29,10,4,navy);
          return scene('A very large broccoli floret on a plate beside a fork.');}
        if(page===1){
          for(const [x,y] of [[30,47],[64,45],[99,46],[122,56],[42,63],[91,65]])sprig(x,y);
          return scene('Six broccoli florets stand like trees in a forest.','Look at dinner from the height of an ant. How many trees are in this forest?');
        }
        e(88,52,34,13,navy);e(88,48,34,13,rose);e(88,47,31,10,ivory);
        for(let i=0;i<11;i++)r(68+noise(i,7)%40,43+noise(i,13)%10,2,2,leaf);
        sprig(39,56);
        return scene('A floret at the edge of a bowl of dip.','There’s a lake beside the forest. Which vegetable would make a good boat?');
      case 'tollbooth':
        road();
        if(!page){
          box(26,20,34,45,rose,ink,lemon);box(30,27,26,20,sky,ink,white);
          r(42,27,2,20,ink);box(22,16,42,8,teal,ink,mint);
          box(54,43,67,7,ivory,ink);for(let x=57;x<117;x+=11)line(x,44,x+4,48,rose,3);
          text(43,54,'TOLL',lemon);
          return scene('A little tollbooth with a striped gate across a country road.');
        }
        if(page===1){
          box(69,9,6,52,wood,ink,gold);
          for(const [x,y,s,c] of [[27,12,'MAYBE',blue],[59,31,'WHY',teal]]){
            box(x,y,57,16,c,ink,ivory);text(x+28,y+3,s,ivory,2);
          }
          return scene('Two wooden signs say Maybe and Why.','Two roads have names that sound like questions. Where would you go first?');
        }
        for(let i=0;i<7;i++){
          const x=11+i*19,y=10+noise(i,14)%24;
          box(x-6,y-5,16,19,[rose,teal,violet][i%3],ink,lemon);text(x+2,y,'A7B2Z93'[i],white,2);
        }
        return scene('Tiles carrying letters and numbers float over a road.','A truck has spilled its load of letters and numbers. Can you make a new license plate?');
      case 'clown':
        if(page===1){
          city('dusk');for(const x of [16,38,61,84,106,129]){r(x,34,2,35,ink);box(x-4,24,10,13,lemon,ink,ivory);}
          return scene('Six lanterns shine in a town square at dusk.','The market has packed up for the day. What could you perform in the empty square?');
        }
        arch();
        if(!page){
          for(let i=0;i<5;i++)bead(48+i*12,44-5*(4-(i-2)**2),5,[rose,gold,mint,sky,salmon][i]);
          glint(72,53);
          return scene('Five colorful juggling balls in a high arch.');
        }
        for(let i=0;i<10;i++){
          const t=i*Math.PI/5;bead(72+Math.cos(t)*20,39+Math.sin(t)*20,5,i%2?rose:sky);
        }
        bead(72,39,11,gold);glint(72,39);
        for(const x of [9,19,29,115,125,135]){r(x,53,4,15,ivory);e(x+1,50,2,4,gold);}
        return scene('Candlelight glows below a round stained glass window.','One bright circle sits in the center. What small gift would you put beneath that window?');
      case 'worst':
        if(!page){land();rainbow(76,51);tree(10,61);tree(134,61);
          for(let i=0;i<4;i++){e(44+i*15,64-i%2*7,6,4,wood);e(44+i*15,63-i%2*7,4,3,lime);glint(44+i*15,63-i%2*7);}
          return scene('Four sparkling hoofprints cross a meadow beneath a rainbow.');}
        if(page===1){
          land();e(72,59,55,14,wood);e(71,55,50,10,'#bb714d');stars(39,39,8);
          return scene('Glitter floats over a very muddy puddle.','Imagine a muddy puddle that sparkles. What would your boots look like after a jump?');
        }
        room('#785c95');a.rug(26,50,94,18);stars(36,36,6);
        line(51,58,96,7,wood,4);f([[35,59],[52,47],[62,55],[52,73]],gold);
        for(let i=0;i<6;i++)line(35+i*3,59+i*2,45+i*2,53+i,wood);
        return scene('A broom and flecks of glitter on a rug.','The broom missed a few specks. Where would you hide the glitter so it could twinkle all winter?');
      case 'babar':
        if(!page){
          land();for(const [x,y] of [[22,56],[122,58],[5,70],[137,70]])tree(x,y);
          e(71,61,30,4,leaf);e(69,59,29,4,gold);box(52,40,36,20,lemon,wood,ivory);r(53,52,34,6,rose);
          return scene('A straw hat with a red ribbon rests in a clearing.');
        }
        if(page===1){
          land();f([[43,80],[66,45],[74,45],[93,80]],gold);
          for(const x of [8,30,114,137])tree(x,x%2?64:57);
          a.flowers(12,79,7);a.flowers(104,77,7);
          return scene('A path disappears behind the trees.','At the end of a shady path, a whole new place might begin. What would you take along?');
        }
        city();box(33,5,74,65,'#b45250',ink,gold);box(39,23,62,39,navy,ink);
        for(let x=29;x<112;x+=10){r(x,12,10,11,x%4===1?teal:ivory);e(x+5,23,5,4,x%4===1?teal:ivory);}
        e(70,56,22,3,lemon);box(57,38,27,18,gold,ink,lemon);r(58,49,25,5,rose);
        return scene('A straw hat in a shop window under a striped awning.','Window after window, and then a familiar hat! What other things might remind you of home?');
      case 'travels':
        if(!page){
          water('dusk');
          for(const x of [55,76])line(x,34,65+Math.sign(x-65)*4,56,ink);
          e(65,23,24,21,ink);e(65,23,23,20,rose);e(65,23,17,20,lemon);e(65,23,10,20,teal);
          e(65,23,4,20,sky);box(58,53,15,11,wood,ink,gold);
          for(const y of [57,60])r(59,y,13,1,salmon);
          return scene('A striped balloon lifts off over a sunset sea.');
        }
        if(page===1){
          water();e(23,49,26,4,lemon);pine(21,47);
          f([[54,52],[114,52],[100,63],[66,63]],wood);r(54,51,59,3,rose);
          r(83,8,2,44,ink);f([[81,11],[81,48],[55,48]],ivory);f([[87,16],[87,48],[108,48]],gold);
          r(84,10,10,5,rose);
          return scene('A sailboat passes a tiny green island.','The wind has changed. What would you look for on that little island?');
        }
        a.plank(0,0,144,83);box(13,8,113,61,lemon,ink,ivory);
        for(let x=17;x<120;x+=18)r(x,9,1,59,'#cc9446');
        for(const [x,y] of [[44,24],[70,49],[105,30]]){e(x,y,12,8,teal);e(x,y-1,10,6,mint);}
        for(let i=0;i<22;i++)r(40+i*3,34+10*Math.sin(i*.47),2,2,rose);
        bead(30,54,16,gold);e(30,54,12,12,ivory);
        f([[24,62],[28,52],[37,44],[32,56]],rose);glint(109,25);
        return scene('A dotted red route and a brass compass on a map.','Make up a name for each island. Which one gets the first postcard?');
      case 'king':
        if(!page){arch();crown(72,61);return scene('A gold crown with red and green jewels on a velvet cushion.');}
        hall();
        if(page===1){
          e(73,67,37,7,navy);e(73,65,35,5,sky);
          for(const s of [-1,1])for(let i=0;i<27;i++){
            const y=37+i*i/26; r(72+i*s,y,2,3,sky);r(72+i*s,y,1,1,ivory);
          }
          box(68,45,9,20,ivory,wood);e(72,45,12,3,blue);e(72,43,11,2,sky);
          return scene('Two arcs of water fall into a palace fountain.','A kingdom needs places where everyone can meet. What would you build beside the fountain?');
        }
        box(52,6,4,66,wood,ink,gold);bead(54,6,3,gold);
        f([[56,9],[108,15],[96,26],[109,36],[56,33]],teal);
        r(58,11,3,21,mint);glint(77,22,lemon);glint(68,22,lemon);glint(86,22,lemon);
        return scene('A green flag with three stars flies above the palace.','Three stars for three good ideas. What promises would you make if you wore the crown?');
      case 'children':
        room('#7e789f');a.rug(9,49,126,23);
        if(!page){
          for(let i=0;i<3;i++){
            const x=40+i*32,y=i===1?44:50;
            f([[x-13,y],[x+13,y],[x,y+15]],ink);f([[x-10,y],[x+10,y],[x,y+13]],gold);
            e(x,y,14,5,ink);e(x,y-1,13,5,[rose,mint,sky][i]);box(x-2,y-11,5,10,gold);
            r(x-9,y-2,5,2,ivory);
          }
          return scene('Three bright spinning tops balance on a rug.');
        }
        if(page===1){
          for(let i=0;i<3;i++){
            const x=17+i*35;
            box(x,40,35,17,[rose,teal,blue][i],ink,lemon);
            for(const u of [7,26])bead(x+u,58,5,navy);
            if(i<2)for(let j=0;j<3;j++)box(x+4+j*9,44,7,8,sky);
          }
          box(89,21,18,21,rose,ink,salmon);box(92,24,11,12,sky);box(112,28,7,13,navy);
          return scene('A toy engine pulls two carriages.','A train is leaving the rug at noon. Where could it stop on the way to the front door?');
        }
        for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
          const x=44+j*19+i*9,y=46-i*18;
          box(x,y,19,19,[rose,teal,violet][(i+j)%3],ink,lemon);text(x+9,y+4,'ABCDEF'[i*3-i*(i-1)/2+j],white,2);
        }
        return scene('A pyramid of six painted alphabet blocks.','Six blocks, three builders. How many blocks could each builder put in the tower?');
      case 'christmas':
        if(page===2){snow();tracks(false);return scene('Footprints lead along a snowy street at night.','Those prints weren’t there at bedtime. What could have left them?');}
        room(teal,true);
        if(!page){
          for(let j=0;j<4;j++){
            const x=71,y=9+j*10,s=11+j*5;
            f([[x-s,y+21],[x,y],[x+s,y+21]],ink);f([[x-s+2,y+20],[x,y],[x+s-2,y+20]],leaf);
            for(let k=0;k<3;k++)bead(x+(k-1)*(s-7),y+16-k,2,[gold,sky,salmon][(k+j)%3]);
          }
          r(68,60,7,9,wood);glint(71,8,lemon);e(71,8,2,2,lemon);
          return scene('A decorated evergreen lit by a bright star.');
        }
        box(40,8,61,51,rose);box(50,17,41,42,ink);box(35,6,71,8,wood,ink,gold);
        for(let j=0;j<5;j++)e(56+j*7,49,5,6+noise(j,3)%13,j%2?gold:salmon);
        for(const [x,c] of [[21,blue],[68,leaf],[91,rose]]){
          box(x,47,23,21,c,ink);box(x-2,44,27,6,c,ink,white);r(x+10,45,4,22,lemon);
          for(const u of [7,16])e(x+u,42,5,3,gold);
        }
        return scene('Three parcels beside the fire.','One parcel rattles, one jingles, and one makes no sound at all. What might be inside?');
      case 'parenting':
        if(!page){
          land();for(const x of [15,129])box(x,8,4,56,wood,ink,gold);
          line(17,12,72,21,ink);line(72,21,130,12,ink);
          sock(38,16,rose);sock(67,21,teal);sock(99,16,rose);
          return scene('A clothesline with two red socks and one green sock.');
        }
        if(page===1){
          counter();stack(48,56);sock(85,15,teal);
          return scene('A striped sock pokes out of a library book.','The baby had lost a green sock. The big kids looked everywhere. Then a book on the return cart sneezed.');
        }
        counter();sock(65,20,teal);
        for(const x of [38,97]){line(x,19,x+5,11,gold,3);line(x,29,x+9,29,rose,3);}
        return scene('One small green sock on the table.','Out popped the sock and a pinch of dust. At home the kids gave the sock one last job before laundry. It waved good night.');
      case 'snow':
        if(!page){snow();return scene('Snow falls on a quiet row of brightly lit houses.');}
        if(page===1){snow();tracks(false);return scene('A zigzag line of boot prints in fresh snow.','Walk heel to toe, then take a sideways step. What pattern would your boots leave behind?');}
        room('#627289',true);a.window(27,2,91,62,true);
        for(let i=0;i<35;i++)r(32+noise(i,4)%80,7+noise(i,14)%47,2,2,white);
        box(19,59,105,10,wood,ink,ivory);
        e(65,59,25,4,blue);e(64,58,20,3,sky);r(54,57,9,1,white);e(64,53,9,5,white);
        return scene('A little mound of snow melts on a windowsill.','The windowsill is warm. What will be left of the snow in the morning?');
      case 'chair':
        if(!page){room('#72a583');a.rug(17,51,112,20);lamp(34,59);chair(80,66);return scene('A flowered red armchair on a sunny rug.');}
        if(page===1){counter(rose);jar(true);return scene('A jar slowly filling with coins.','One coin clinks against another. What would you save up for to make someone’s day easier?');}
        room('#678979');chair(71,63);
        for(let i=0;i<3;i++){
          const x=29+i*37;
          box(x,54,17,17,[blue,teal,violet][i],ink);r(x-2,52,21,4,lemon);r(x-2,69,21,4,lemon);
          for(let j=0;j<4;j++)r(x+2,58+3*j,12,1,ivory);
        }
        return scene('Three spools of thread beside an armchair.','Pick a color for a cushion. What would you stitch into it for someone you love?');
      case 'ducklings':
        if(!page){bridge();return scene('A low footbridge arches over a sunny pond.');}
        if(page===1){
          city();r(0,47,144,33,'#efca8c');tracks(true);
          return scene('Eight webbed prints cross the path.','These little marks begin at the curb. Can you follow all eight to the water?');
        }
        water();tree(7,51);e(12,51,17,3,leaf);
        for(let i=0;i<8;i++){
          const x=15+i*16,y=60+Math.round(7*Math.sin(i));
          e(x,y,7,3,ivory);e(x,y,6,2,teal);r(x-3,y,5,1,sky);
        }
        return scene('Eight little ripples spread across the pond.','The path is quiet again. If one more splash joined this line, how many rings would you see?');
      case 'house':
        if(page===1){city('night');cottage(71,68,true);return scene('A cottage surrounded by tall city buildings.','Count the windows around the cottage. What would you hear from the front steps at night?');}
        land(page?'dusk':'day');
        for(const x of [20,119])tree(x,61,page?rose:leaf,page?gold:mint);
        f([[65,59],[72,59],[89,80],[53,80]],lemon);cottage(70,60);
        for(const x of [0,95])a.flowers(x,74,11);
        if(!page)return scene('A cottage between two fruit trees on a green hill.');
        for(let i=0;i<31;i++)r(noise(i,8)%144,63+noise(i,5)%17,3,2,i%2?rose:gold);
        return scene('Scarlet trees frame the cottage in autumn.','One leaf has landed on the doorstep. Which color would you paint this hill in spring?');
    }
  }
  return {draw};
})();
