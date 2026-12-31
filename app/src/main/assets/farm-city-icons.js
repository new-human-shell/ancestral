/* Space Time postcards. Each landmark is drawn on the same 80 × 48 integer
   grid as its sky and enamel flag. Dates, saved games and the network don't
   affect a tile, so a favorite city is easy to pick out at a glance. */
'use strict';
window.FarmCityIcons=(()=>{
  const ink='#22253f',slate='#3e4464',berry='#643451',brick='#bc4544',red='#f44d42',
    coral='#ff8867',orange='#e77a38',ochre='#b56136',gold='#ffbb44',lemon='#ffe68a',
    ivory='#fff3cd',snow='#fffdf3',ice='#b5efee',aqua='#64c8c8',sea='#3185ab',
    fir='#194453',pine='#25736a',leaf='#67ac54',lime='#bfd968',walnut='#733e38';
  const skies={
    noon:['#388bcc','#59b1de','#8ad9eb','#b9efee','#ffeac5'],
    dawn:['#6460ac','#927bbb','#d287a0','#ffb078','#ffe396'],
    peach:['#617fc6','#9eb6df','#ffc0ad','#ffd699','#fff6be'],
    plum:['#322958','#5e428e','#a55896','#eb7885','#ffb974'],
    night:['#171d45','#283066','#474c95','#7e76b2','#ee9d9c'],
    frost:['#5478af','#769cd0','#98c2e0','#cff3fa','#fff3db']
  };
  const badges={
    edmonton:'ca',waterloo:'ca',austin:'tx',boone:'nc',charlotte:'nc',wilmington:'nc',
    santabarbara:'cal',escondido:'cal',sandiego:'cal',lajolla:'cal',carlsbad:'cal',losangeles:'cal',newyork:'us',seattle:'us',
    saltlake:'us',pasadena:'cal',woodstock:'us',rockyriver:'us',chapel:'nc',greenville:'nc',
    pyongyang:'kp',seoul:'kr',london:'uk',paris:'fr',hyderabad:'in',beijing:'cn',yunnan:'cn',shanghai:'cn',fujian:'cn',changchun:'cn'
  };
  function draw(canvas,id){
    canvas.width=80;canvas.height=48;
    const {noise,brush}=FarmArt,{rect:r,ellipse:e,poly:f}=brush(canvas.getContext('2d'));
    const dot=(x,y,c)=>r(x,y,1,1,c);
    function line(x,y,u,v,c){
      const n=Math.max(Math.abs(u-x),Math.abs(v-y),1);
      for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,c);
    }
    function spark(x,y,c){r(x-1,y,3,1,c);r(x,y-1,1,3,c);}
    function sky(time,x,y,size=6){
      const colors=skies[time];
      for(let i=0;i<5;i++)r(0,[0,6,12,18,26][i],80,48,colors[i]);
      if(time==='night'||time==='plum'){
        for(let i=0;i<25;i++)dot(noise(i,17)%80,noise(i,13)%18,i%2?ivory:'#aba2d2');
        spark(8,6,ice);spark(52,13,lemon);
      }
      if(size){
        e(x,y,size+2,size+2,'#ffdc8a3b');e(x,y,size,size,ivory);
      }
      const cloud=time==='night'?'#afa9f046':time==='plum'?'#ffc6af82':'#fff7de99';
      for(const [u,v,w] of [[2,12,8],[31,7,5],[66,19,10],[45,23,9],[15,20,6]]){
        r(u-w,v,w*2,1,cloud);r(u-w+4,v-2,w,2,cloud);r(u+2,v+2,w,1,cloud);
      }
    }
    function water(y,deep=sea,light=aqua,glint=ivory){
      r(0,y,80,48-y,deep);r(0,y,80,1,light);
      for(let j=y+1;j<48;j++)for(let i=0;i<6;i++){
        const n=noise(i,j);
        r(n%80,j,2+n%5,1,n%6?light:glint);
      }
    }
    function city(y,height,wall,shade,lit){
      for(let x=-2;x<80;){
        const n=noise(x,y),w=4+n%5,h=4+n%height;
        r(x,y-h,w,h,wall);r(x+w-2,y-h,2,h,shade);
        if(n%2)r(x+1,y-h-2,w-3,2,wall);
        for(let j=y-h+2;j<y-1;j+=3)for(let i=x+1;i<x+w-1;i+=2)if(noise(i,j)%3)dot(i,j,lit);
        x+=w+1;
      }
    }
    function arch(x,y,w,bottom,c){
      e(x,y,w,w,c);r(x-w,y,w*2+1,bottom-y,c);
    }
    function spruce(x,y,h,c=fir,tip=pine){
      for(let i=0;i<3;i++){
        const top=y-h+i*Math.round(h/5),b=top+Math.round(h*.56),w=2+i;
        f([[x-w,b],[x,top],[x+w+1,b]],c);
        f([[x-w,b-1],[x,top],[x,b-3]],tip);
      }
    }
    function palm(x,y,h){
      const t=y-h;
      line(x-1,y,x+2,t,walnut);line(x,y,x+3,t,ink);
      for(const d of [-1,1]){
        for(const [w,v] of [[5,-4],[9,0],[5,5]]){
          const b=x+2+w*d;
          f([[x+2,t],[b-3*d,t+v-3],[b,t+v-2],[b+d,t+v+2],[b-d,t+v],[x+1,t+2]],fir);
          line(x+2,t-1,b-3*d,t+v-3,pine);
        }
      }
      r(x+2,t,2,2,ochre);
    }
    function ridge(y,c,offset=0){
      const path=[[0,48]];
      for(let x=0;x<=80;x+=5)path.push([x,y+Math.round(4*Math.cos((x+offset)*.14))+noise(x,offset)%4]);
      f([...path,[80,48]],c);
    }
    function dome(x,y,w){
      e(x,y,w,w,ink);e(x,y,w-1,w-1,pine);e(x-2,y,w-3,w-1,aqua);
      r(x-1,y-w,2,w,sea);r(x-w,y,2*w+1,2,ink);r(x-w,y+1,2*w+1,1,ivory);
    }
    function badge(code){
      const blue='#193982',scarlet='#df2334',x=57,y=4;
      r(x-1,y,22,13,ink);r(x,y-1,20,15,ink);r(x,y,20,13,ivory);
      const b=(i,j,w,h,c)=>r(x+1+i,y+1+j,w,h,c);
      function star(i,j,c){
        b(i+2,j,1,3,c);b(i,j+2,5,1,c);b(i+1,j+3,3,1,c);b(i+1,j+4,1,1,c);b(i+3,j+4,1,1,c);
      }
      b(0,0,18,11,snow);
      switch(code){
        case 'uk':
          b(0,0,18,11,blue);
          for(let i=0;i<7;i++){
            const j=Math.floor(i/2);
            for(const u of [i,17-i]){
              b(u,j,1,2,snow);b(u,9-j,1,2,snow);
              b(u,j,1,1,scarlet);b(u,10-j,1,1,scarlet);
            }
          }
          b(7,0,4,11,snow);b(0,3,18,5,snow);
          b(8,0,2,11,scarlet);b(0,4,18,3,scarlet);break;
        case 'fr':b(0,0,6,11,blue);b(12,0,6,11,scarlet);break;
        case 'kp':
          b(0,0,18,2,blue);b(0,9,18,2,blue);b(0,3,18,5,scarlet);
          e(x+6,y+6,3,3,snow);star(3,3,scarlet);break;
        case 'kr':
          e(x+10,y+6,4,4,blue);b(6,2,7,3,scarlet);b(7,1,5,1,scarlet);
          b(6,5,4,2,scarlet);b(10,4,3,2,blue);
          for(const i of [1,14])for(const j of [1,7]){
            b(i,j,2,1,ink);b(i+1,j+2,2,1,ink);
          }
          break;
        case 'cn':
          b(0,0,18,11,scarlet);
          star(1,1,lemon);
          for(const [u,v] of [[7,0],[9,2],[9,4],[7,6]])b(u,v,1,1,lemon);
          break;
        case 'in':
          b(0,0,18,3,'#ff942d');b(0,8,18,3,'#168246');
          e(x+10,y+6,2,2,blue);spark(x+10,y+6,snow);dot(x+10,y+6,blue);break;
        case 'ca':
          b(0,0,4,11,scarlet);b(14,0,4,11,scarlet);
          for(const [i,bits] of ['0001000','0011100','1011101','1111111','0111110','0011100','0001000','0001000'].entries())
            [...bits].forEach((v,j)=>{if(v==='1')b(5+j,i+1,1,1,scarlet);});
          break;
        case 'cal':
          b(0,9,18,2,scarlet);spark(x+3,y+3,scarlet);
          b(3,8,13,1,pine);b(6,4,8,2,walnut);b(8,3,5,1,walnut);
          b(4,5,3,1,walnut);b(6,6,2,2,walnut);b(11,6,3,2,walnut);b(5,4,2,1,walnut);break;
        case 'tx':case 'nc':
          b(7,code==='nc'?0:5,11,code==='nc'?5:6,scarlet);
          b(0,0,7,11,blue);star(1,3,snow);
          if(code==='nc'){b(1,1,5,1,gold);b(1,9,5,1,gold);}
          break;
        case 'us':
          for(let i=0;i<11;i+=2)b(0,i,18,1,scarlet);
          b(0,0,8,6,blue);
          for(let j=0;j<3;j++)for(let i=0;i<3;i++)b(i*2+1+j%2,j*2+1,1,1,snow);
      }
    }
    switch(id){
      case 'saltlake':
        sky('frost',48,9);
        for(const [x,y] of [[4,8],[45,10],[20,4],[65,13]]){
          f([[x-28,33],[x,y],[x+31,33]],slate);
          f([[x-26,33],[x,y],[x-5,29]],sea);
          f([[x-10,y+10],[x,y],[x+11,y+10],[x+2,y+5],[x,y+8],[x-3,y+5]],snow);
        }
        city(41,18,walnut,ink,lemon);r(0,41,80,7,ice);
        for(const x of [3,11,55,70,76])spruce(x,45,10+x%12);
        break;
      case 'pasadena':
        sky('peach',18,8);ridge(17,slate,4);ridge(32,pine,8);ridge(37,leaf,12);
        for(let x=0;x<80;x++){
          const y=22+Math.floor(12*(((x%26)-13)/13)**2);
          if(x%26<3)r(x,18,3,24,ochre);
          if(x%4===0)r(x,16,1,y-16,ivory);
          r(x,y,1,4,walnut);r(x,y-1,1,3,gold);
        }
        r(0,14,80,4,walnut);r(0,14,80,1,ivory);r(0,16,80,1,coral);
        palm(5,46,25);palm(64,48,20);palm(74,48,27);
        break;
      case 'woodstock':
        sky('dawn',48,13);ridge(18,slate,6);ridge(26,pine,2);ridge(36,leaf,8);
        r(3,29,73,16,berry);r(4,30,72,14,brick);
        for(let i=0;i<8;i++){r(6+i*9,32,4,7,ink);r(7+i*9,33,2,5,lemon);}
        r(19,16,18,29,ochre);r(20,17,16,27,ivory);
        f([[17,17],[28,3],[39,17]],ink);
        e(28,23,5,5,walnut);e(28,23,4,4,snow);line(28,20,28,23,ink);r(28,23,3,1,ink);
        arch(28,36,4,44,walnut);r(0,45,80,3,slate);
        for(const x of [6,51,73])spruce(x,47,17,walnut,orange);
        break;
      case 'rockyriver':
        sky('noon',38,12);ridge(24,fir,2);water(24);
        for(let i=0;i<2;i++){
          const x=17+i*29,y=39-i*7;
          r(x,y-27,1,27,ink);f([[x-1,y-24],[x-1,y-3],[x-12,y-3]],snow);
          f([[x+2,y-20],[x+11,y-3],[x+2,y-3]],i?gold:coral);
          r(x-13,y-2,26,2,ink);r(x-10,y,20,2,ochre);r(x-8,y+2,17,1,ice);
        }
        for(let i=0;i<8;i++)e(57+i*4,42,6,5+i%3,slate);
        break;
      case 'chapel':
        sky('noon',17,12);ridge(23,fir);r(0,31,80,17,leaf);
        for(let i=0;i<5;i++)r(9+i*2,45-i*2,44-i*4,2,i%2?ochre:ivory);
        for(const x of [15,21,39,45]){r(x,20,4,17,sea);r(x,20,3,17,snow);}
        e(31,20,19,13,sea);e(30,19,16,11,aqua);r(31,3,1,6,ink);e(31,3,2,2,gold);
        r(13,20,37,12,fir);r(11,17,41,5,ink);r(12,18,39,3,ivory);
        for(const x of [15,21,39,45])r(x,22,3,15,ivory);
        r(29,29,5,8,slate);r(26,28,11,2,ice);
        for(const x of [4,62,76])spruce(x,46,18+x%10);
        break;
      case 'greenville':
        sky('plum',17,14);city(28,12,berry,ink,gold);water(28,slate,sea,coral);
        for(const x of [4,26,48,70]){r(x,26,4,10,ink);r(x,35,6,1,lemon);}
        r(0,25,80,4,ink);r(0,25,80,1,ivory);
        for(let x=0;x<80;x+=3)r(x,22,1,4,ink);r(0,22,80,1,berry);
        for(const x of [6,73]){r(x,12,2,30,fir);e(x,21,10,9,pine);e(x-1,19,8,6,leaf);r(x,16,3,1,lime);}
        break;
      case 'london':{
        sky('peach',42,17,7);city(40,12,'#9c7580','#806782',lemon);
        // The palace's river facade, belfry and illuminated clock face.
        r(0,31,55,9,walnut);
        for(let x=0;x<54;x+=4){
          const y=x%12?30:26;
          r(x,y,3,39-y,ochre);r(x,y-2,1,40-y,gold);r(x+1,33,1,4,lemon);
        }
        r(15,15,13,25,ink);r(16,16,10,23,'#d08343');r(17,26,8,13,lemon);
        for(let i=0;i<3;i++)r(18+i*2,27,1,11,walnut);
        r(20,2,2,11,ink);dot(20,1,lemon);
        f([[14,14],[21,3],[29,14]],ink);f([[16,13],[21,4],[21,13]],pine);
        r(17,11,9,5,walnut);r(17,11,9,1,gold);
        for(let x=18;x<26;x+=2)r(x,13,1,2,lemon);
        r(14,15,15,2,ink);r(14,15,14,1,lemon);r(14,25,15,1,ink);
        r(16,17,11,8,walnut);e(21,21,5,5,ink);e(21,21,4,4,ivory);
        r(21,18,1,4,ink);line(21,21,24,22,ink);
        water(40,slate,'#7573ac',gold);
        r(16,41,11,1,gold);r(18,43,7,1,coral);r(15,46,8,1,gold);
        // Tiny wayfinding sign, lettered pixel by pixel.
        e(55,31,15,15,ink);e(55,31,14,14,snow);e(55,31,13,13,'#e62936');e(55,31,9,9,snow);
        r(30,26,50,11,ink);r(31,27,48,9,'#213c8a');
        const glyphs=['10101 11111 10101 10101 10101','111 010 010 010 111','1001 1101 1011 1001 1001',
          '110 101 101 101 110','0 0 0 0 0','111 010 010 010 010','101 101 111 101 101','111 100 110 100 111',
          '0 0 0 0 0','111 100 101 101 111','010 101 111 101 101','111 101 111 100 100'];
        let left=32;
        for(const glyph of glyphs){
          const rows=glyph.split(' ');
          rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')dot(left+i,j+29,snow);}));
          left+=rows[0].length+1;
        }
        break;
      }
      case 'paris':
        sky('plum',13,11,5);e(15,9,4,4,skies.plum[1]);
        city(40,9,'#684f75','#523e65',lemon);
        water(38,'#38446f','#6864a1',coral);
        // The Seine and a stone bridge below the lattice tower.
        for(let x=0;x<80;x+=17){
          r(x,36,2,7,ink);
          for(let i=0;i<8;i++)r(x+i+1,37,16-i*2,1+Math.round((8-i)*.4),slate);
          r(x,36,17,1,coral);r(x,35,17,1,ink);
          r(x,32,1,3,ink);r(x,31,2,2,lemon);
        }
        r(33,3,1,9,ink);spark(33,3,lemon);
        for(const d of [-1,1]){
          const p=(dx,y)=>[33+d*dx,y];
          f([p(0,6),p(6,25),p(16,39),p(10,39),p(3,26),p(0,15)],ink);
          line(33,9,33+d*5,26,gold);line(33+d*5,26,33+d*13,38,orange);
          for(let i=0;i<5;i++)line(33+d*(4+i),24+i*3,33+d*(6+i*2),26+i*3,ink);
          line(33+d*6,26,33+d*15,39,lemon);
        }
        for(const [w,y] of [[3,10],[7,22],[11,30]]){
          r(33-w,y,w*2+1,2,ink);r(33-w,y,w*2+1,1,orange);
          for(let i=1;i<w*2;i+=3)dot(33-w+i,y,lemon);
        }
        for(let x=24;x<=42;x++)dot(x,32+Math.round((x-33)**2/14),gold);
        for(const x of [20,42])r(x,42,4,1,gold);
        break;
      case 'pyongyang':
        sky('dawn',11,14);city(36,12,slate,berry,lemon);
        // Three wings of the Ryugyong and the flame across the Taedong.
        f([[9,36],[25,7],[30,7],[47,36]],ink);
        f([[11,36],[26,9],[27,9],[24,36]],aqua);
        f([[28,9],[29,9],[45,36],[32,36]],sea);
        for(let i=0;i<9;i++){
          const w=Math.floor(i*1.6);r(27-w,11+3*i,2*w+1,1,slate);
        }
        line(28,8,31,35,ice);line(27,8,25,35,ivory);
        for(let i=0;i<3;i++)r(25,4+2*i,6,1,lemon);
        r(27,1,1,3,ink);dot(27,1,red);
        r(50,15,5,21,ink);r(51,16,3,20,ivory);r(53,16,1,20,coral);
        for(let i=0;i<4;i++)r(50-i,31+i,5+i*2,1,i%2?ochre:lemon);
        f([[51,15],[48,11],[51,5],[52,9],[54,6],[55,12],[53,15]],red);
        r(51,10,2,4,lemon);
        water(36,slate,sea,gold);
        for(let i=0;i<5;i++){r(21+i,37+i*2,13-i*2,1,aqua);r(50,37+i*2,4,1,i%2?orange:lemon);}
        break;
      case 'seoul':
        sky('plum',15,10,6);city(37,13,slate,ink,gold);
        e(33,35,19,10,ink);r(32,5,2,26,ivory);r(31,9,4,5,coral);
        r(28,14,10,6,ink);r(29,15,8,3,lemon);r(31,20,4,8,ice);spark(33,4,coral);
        r(0,36,80,12,sea);r(0,38,80,2,berry);
        for(let x=3;x<80;x+=12){r(x,40,2,4,slate);r(x,45,4,1,ice);dot(x,37,lemon);}
        break;
      case 'hyderabad':{
        sky('dawn',9,16,7);city(41,11,'#b15d5d','#854559',gold);
        // Charminar, with four minarets framing a pointed arch.
        function minaret(x,y,bottom){
          r(x-4,y+3,9,bottom-y-3,walnut);r(x-3,y+3,6,bottom-y-3,'#df8749');
          r(x-3,y+4,2,bottom-y-4,ivory);r(x,y+4,1,bottom-y-4,gold);
          r(x,y-4,1,6,walnut);e(x,y+2,4,3,walnut);e(x-1,y+1,3,2,lemon);dot(x,y-4,lemon);
          for(let j=y+5;j<bottom-1;j+=7){
            r(x-5,j,11,3,walnut);r(x-5,j,10,1,ivory);r(x-4,j+1,8,1,gold);
          }
        }
        minaret(22,6,29);minaret(44,6,29);
        r(12,19,42,24,walnut);r(14,21,38,21,'#f2aa58');
        for(let x=16;x<=50;x+=5){
          r(x-1,17,3,4,ivory);dot(x,16,lemon);
          arch(x,24,1,27,walnut);
        }
        r(14,27,37,1,ivory);r(14,28,37,1,walnut);
        for(const [w,y,c] of [[11,27,ivory],[9,28,walnut],[7,30,berry]]){
          f([[33,y-2],[33-w,y+6],[33-w,44],[34+w,44],[34+w,y+6]],c);
        }
        minaret(12,10,43);minaret(54,10,43);
        r(0,43,80,5,ochre);r(2,43,59,1,lemon);
        for(let i=0;i<5;i++){
          const x=i*17,c=[red,sea,orange,pine,red][i];
          r(x,39,2,8,ink);r(x+9,39,2,8,ink);r(x-2,39,15,2,walnut);
          f([[x-3,39],[x+5,34],[x+14,39]],c);r(x+2,42,7,4,walnut);r(x+3,43,5,1,gold);
        }
        break;
      }
      case 'beijing':
        sky('noon',13,14);r(0,31,80,17,brick);
        for(let x=0;x<80;x+=4)r(x,30,2,2,ochre);
        // Two tiers of gold glazed tile over the vermilion gate.
        for(const [x,y,w] of [[10,9,47],[5,19,57]]){
          r(x+6,y+4,w-12,9,berry);
          for(let u=x+7;u<x+w-5;u+=5){
            r(u,y+7,2,6,red);r(u+2,y+8,2,3,gold);
          }
          f([[x-4,y+5],[x+4,y+5],[x+10,y],[x+w-10,y],[x+w-4,y+5],[x+w+5,y+5],
             [x+w-1,y+8],[x,y+8]],walnut);
          f([[x-3,y+4],[x+4,y+4],[x+10,y],[x+w-10,y],[x+w-4,y+4],[x+w+4,y+4],
             [x+w-2,y+6],[x+1,y+6]],orange);
          r(x+8,y,w-16,1,lemon);r(x+1,y+5,w-2,1,gold);
          for(let i=7;i<w-5;i+=3)line(x+i,y+4,x+i+Math.sign(20-i),y+2,gold);
          for(const i of [x-4,x+w+3])r(i,y+2,2,3,gold);
        }
        r(0,31,80,2,ivory);r(0,33,80,1,walnut);
        for(let x=10;x<70;x+=12)arch(x,39,x===34?4:2,44,berry);
        r(0,44,80,4,'#e5b887');r(0,43,80,1,ivory);
        for(let x=2;x<80;x+=6)r(x,41,1,3,ivory);
        r(34,3,1,6,walnut);r(35,3,7,4,red);dot(36,4,lemon);
        break;
      case 'shanghai':
        sky('night',11,10,4);city(38,15,'#5a5188',slate,'#f6a88d');
        // Lujiazui, seen over the Huangpu.
        f([[38,38],[40,12],[48,10],[53,38]],ink);
        f([[39,38],[41,13],[47,11],[43,38]],aqua);
        for(let i=0;i<12;i++)line(Math.floor(41-i*.2),14+i*2,47+(i>>2),12+i*2,sea);
        r(52,19,7,18,ink);r(53,20,5,3,'#978bc9');r(53,25,1,10,aqua);
        city(39,6,ink,slate,lemon);
        for(const d of [-1,1]){
          line(24,23,24+7*d,38,ink);line(24,23,24+6*d,38,ice);
        }
        r(22,10,5,26,ink);r(23,10,1,26,ice);r(25,11,1,26,'#fa84ba');
        r(24,2,1,11,snow);dot(24,1,red);
        for(const [y,w] of [[9,2],[16,4],[28,6]]){
          e(24,y,w+1,w,ink);e(24,y,w,w-1,'#cd427f');r(24-w,y,w*2+1,1,'#ffb3cd');
          r(23-w/2,y-2,2,1,snow);
        }
        water(39,'#262450','#4752a4','#df76bb');
        for(let i=0;i<4;i++){r(22+i%2,40+i*2,6-i,1,'#f668a1');r(41-i%2,40+i*2,3+i,1,aqua);}
        break;
      case 'changchun':
        sky('frost',45,12,5);city(35,13,'#8193b8','#56678c',ivory);
        for(let x=2;x<80;x+=8)spruce(x,38,14+x%11,fir,ice);
        r(0,37,80,11,snow);r(0,40,80,2,'#adc7e8');
        line(0,43,79,41,slate);line(0,47,79,43,slate);
        // Snowy Route 54. Wire, diamond pantograph and lit windows.
        line(0,5,79,9,slate);line(26,7,34,11,ink);line(34,11,26,15,ink);
        line(26,15,18,11,ink);line(18,11,26,7,ink);
        r(9,19,50,20,ink);r(12,16,44,26,ink);r(11,18,46,20,pine);
        r(12,16,44,2,ivory);r(10,20,48,12,'#ffdb89');
        for(let x=12;x<56;x+=6){r(x,21,5,9,ink);r(x+1,22,3,6,gold);r(x+1,22,3,2,ivory);}
        r(42,20,1,19,ink);r(45,21,10,9,ink);r(46,22,8,6,sea);r(47,22,2,6,aqua);
        r(44,14,11,7,ink);
        for(const j of [0,2,4])r(45,15+j,4,1,lemon);
        r(45,15,1,3,lemon);r(48,17,1,3,lemon);r(53,15,1,5,lemon);r(50,15,1,3,lemon);r(50,17,3,1,lemon);
        for(const x of [45,54]){e(x,35,2,2,ochre);e(x,35,1,1,ivory);}
        r(11,38,47,1,red);r(10,39,48,1,slate);
        for(let i=0;i<53;i++){
          const x=noise(i,41)%80,y=noise(i,67)%44;
          if(x<44||x>55||y<14||y>20)dot(x,y,snow);
        }
        break;
      case 'fujian':
        sky('peach',13,8,5);
        for(let i=0;i<9;i++)e(i*10,39,13,13+i*9%19,i%2?'#4b9f89':pine);
        r(0,36,80,12,leaf);
        // A walled round tulou, open at the center.
        e(35,37,30,8,fir);e(35,35,27,8,ochre);r(8,24,55,12,ochre);
        e(35,33,24,9,'#f2b65a');r(11,26,49,8,'#f2b65a');
        for(let j=0;j<2;j++)for(let x=10;x<62;x+=4)r(x,31+j*4-Math.round((35-x)**2/110),2,2,walnut);
        e(35,22,30,10,ink);e(35,21,30,9,walnut);e(35,20,28,8,brick);
        for(let i=0;i<40;i++){
          const a=i*Math.PI/20;
          line(35+Math.sin(a)*20,20+Math.cos(a)*5,35+Math.sin(a)*28,20+Math.cos(a)*8,ochre);
        }
        e(35,20,20,6,walnut);e(35,21,18,5,orange);e(35,23,16,3,ivory);
        for(let x=20;x<53;x+=4)r(x,16+Math.round((x-35)**2/85),1,4,walnut);
        arch(35,37,4,44,walnut);r(31,34,9,1,red);r(32,44,7,4,lemon);
        for(const x of [28,42]){e(x,36,2,2,red);r(x,35,1,4,gold);}
        for(const x of [1,4,64,71,79])spruce(x,49,12+x%13,fir,leaf);
        break;
      case 'yunnan':
        sky('dawn',29,15,7);
        f([[0,28],[0,9],[8,16],[14,14],[27,24],[48,11],[56,19],[69,15],[80,18],[80,32]],'#8c6280');
        f([[0,31],[0,17],[19,23],[34,28],[54,16],[68,24],[81,20],[80,37]],fir);
        // Curved rice paddies catching the sunrise.
        r(0,28,80,20,pine);
        for(let y=25;y<55;y+=6)for(const x of [-4,84]){
          const w=40+Math.round(9*Math.cos(y*.4+(x>0?2:0)));
          e(x,y+1,w+2,4,fir);e(x,y,w,4,leaf);e(x,y,w-1,3,lime);
          e(x,y-1,w-2,3,x>0?aqua:gold);e(x,y-2,w-4,3,x>0?ice:lemon);
        }
        for(const [x,y] of [[54,25],[65,29],[46,30]]){
          r(x-4,y,9,5,ivory);r(x,y+1,2,4,walnut);r(x+3,y,2,5,ochre);
          f([[x-7,y],[x-3,y-4],[x+4,y-4],[x+8,y+1]],ink);r(x-4,y-2,9,1,slate);
        }
        for(const x of [2,7,74,78])spruce(x,48,10+x%9);
        break;
      case 'edmonton':
        sky('night',9,10,3);
        // Aurora over the river valley and Muttart glass pyramids.
        for(let x=0;x<80;x++){
          const y=11+Math.round(4*Math.cos(x*.17)),h=noise(x,16)%6;
          r(x,y-h-6,1,h+4,'#5d90ce55');r(x,y-h-1,1,h+3,'#63dec399');dot(x,y+2,aqua);
        }
        city(34,15,slate,ink,gold);
        r(0,34,80,14,'#879bd4');r(0,36,80,12,ice);
        for(const [x,y,w] of [[11,37,10],[31,36,17],[54,40,14],[24,43,11]]){
          const t=y-w-2;
          f([[x-w,y],[x,t],[x+w+2,y]],ink);
          f([[x-w+2,y-1],[x,t+2],[x+3,y-1]],aqua);
          f([[x+3,y-1],[x,t+1],[x+w,y-1]],sea);
          for(let i=1;i<w;i+=4)line(x-i,y,x+1,t+2,'#267896');
          for(let i=3;i<w;i+=4)r(x-i,t+i+2,i*2,1,'#5287ae');
          line(x-w+1,y-1,x,t,snow);
        }
        for(const x of [0,5,68,74,79])spruce(x,48,13+x%9,fir,ice);
        break;
      case 'waterloo':
        sky('noon',12,11);ridge(25,leaf,6);
        // Campus clock, waterside maples and a Canada goose on patrol.
        r(28,23,52,14,walnut);r(29,24,51,11,brick);
        for(let x=31;x<80;x+=5){r(x,26,3,7,ink);r(x,27,2,2,aqua);r(x,30,2,2,ice);}
        r(39,14,13,22,walnut);r(40,15,10,19,red);
        f([[37,15],[45,5],[54,15]],fir);r(38,15,15,1,ivory);
        e(45,21,5,5,walnut);e(45,21,4,4,ivory);line(45,21,45,18,ink);line(45,21,43,22,ink);
        arch(45,30,2,36,walnut);
        for(const x of [3,9,60,67,78]){
          r(x,25,2,12,walnut);e(x,27,6,6,brick);e(x-2,26,5,5,orange);e(x-3,24,3,3,gold);
        }
        water(36,sea,aqua);
        e(24,41,17,1,ice);e(23,37,13,5,ink);e(21,38,12,3,snow);e(20,36,11,4,walnut);
        e(18,35,8,3,'#c59d78');r(17,35,6,1,ivory);
        f([[28,34],[26,20],[32,19],[32,28],[37,36],[34,40],[29,39]],ink);
        e(29,20,5,4,ink);r(32,19,7,2,ink);r(29,21,5,2,snow);r(29,22,2,2,snow);dot(31,18,snow);
        break;
      case 'santabarbara':
        sky('noon',14,13);ridge(18,'#8e9cb0',16);ridge(23,pine,10);
        // Twin bell towers and terracotta steps at the mission.
        r(0,32,80,16,leaf);r(18,28,35,15,ochre);r(20,29,31,14,ivory);
        for(const x of [20,50]){
          r(x-5,19,11,23,ochre);r(x-4,19,8,23,ivory);
          e(x,17,5,5,walnut);e(x,17,4,4,brick);r(x-3,15,2,2,coral);
          r(x,8,1,6,walnut);r(x-2,10,5,1,walnut);
          for(const y of [17,26,35]){
            r(x-6,y,13,2,walnut);r(x-6,y,12,1,coral);
            if(y<35){arch(x,y+5,2,y+8,walnut);r(x-1,y+5,3,2,gold);}
          }
        }
        f([[21,29],[35,19],[50,29]],brick);f([[24,29],[35,22],[47,29]],ivory);
        r(35,15,1,6,walnut);r(33,17,5,1,walnut);
        r(23,29,24,1,ochre);e(35,26,2,2,walnut);arch(35,37,4,43,ochre);arch(35,37,3,43,walnut);
        for(const x of [26,43])r(x,32,2,10,'#efb25b');
        for(let i=0;i<3;i++)r(23-i*2,42+i*2,25+i*4,2,i%2?ochre:coral);
        palm(6,47,27);palm(66,47,20);palm(77,45,16);
        break;
      case 'lajolla':
        sky('dawn',13,15);ridge(29,slate,12);ridge(33,fir,6);
        r(16,26,41,14,ice);r(19,25,32,13,snow);
        for(const [x,h] of [[18,17],[54,17],[35,22],[26,6],[46,6]]){
          f([[x-6,33],[x,4+h],[x+6,33]],snow);
          r(x-4,24,9,13,ice);r(x-3,22,5,15,snow);r(x,27,1,8,slate);
          for(let j=-1;j<=1;j++){
            const u=x+4*j,y=h+5*Math.abs(j);
            f([[u-3,25],[u,y],[u+3,25]],j===1?ice:snow);
            r(u,y-2,1,5,ivory);
          }
          dot(x,h-3,gold);
        }
        for(const x of [23,31,40,49])arch(x,32,1,37,sea);
        for(let i=0;i<3;i++)r(13-i*2,37+2*i,47+4*i,2,i%2?ice:ivory);
        palm(6,47,24);palm(67,45,21);r(0,43,80,6,pine);
        for(let i=0;i<18;i++)r(noise(i,6)%80,43+i%4,2,1,i%3?lime:coral);
        break;
      case 'carlsbad':
        sky('peach',48,12);water(22);ridge(30,pine,6);ridge(33,leaf,4);
        // Ranunculus rows above the Pacific, a windmill behind the fields.
        for(let j=0;j<10;j++)f([[20+j*4,32],[-25+j*15,48],[-17+j*15,48]],[lemon,red,coral,ivory][j%4]);
        f([[14,35],[18,16],[25,16],[30,35]],ivory);
        r(24,22,2,12,ochre);arch(20,31,2,35,walnut);
        f([[14,20],[21,11],[29,20]],brick);
        for(const [u,v] of [[11,7],[33,9],[32,31],[10,29]]){
          line(21,19,u,v,ink);line(22,19,u+1,v,ink);
          line((21+u)/2,(19+v)/2,u,v,ivory);
        }
        e(21,19,2,2,gold);palm(72,43,21);
        break;
      case 'sandiego':
        sky('noon',22,10,7);city(29,9,sea,slate,ice);water(29);
        // The bridge rises over the harbor behind a red-sailed boat.
        for(let x=0;x<80;x++){
          const y=30-Math.round(8*Math.sin(x/28));
          if(x%10===0)r(x,y,2,33-y,slate);
          r(x,y,1,3,ink);dot(x,y,ivory);
        }
        r(40,5,1,34,ink);f([[41,5],[50,7],[41,9]],gold);
        f([[39,8],[39,35],[22,35]],snow);f([[37,16],[37,33],[27,33]],ice);
        f([[42,12],[56,35],[42,35]],red);f([[42,18],[47,26],[42,26]],lemon);
        f([[20,36],[59,36],[51,42],[26,42]],ink);r(24,37,31,2,coral);
        r(19,42,36,1,ivory);r(30,44,12,1,ice);r(46,44,7,1,ice);
        palm(6,48,33);palm(73,48,23);
        break;
      case 'escondido':
        sky('peach',46,13,7);ridge(22,'#a76c75',7);ridge(28,pine,4);ridge(33,leaf,12);
        // Balloon riding the warm air above rows of citrus.
        for(let x=-50;x<139;x+=26)f([[41,30],[x,48],[x+10,48]],lime);
        for(const [x,y,w] of [[9,41,8],[64,40,8],[76,38,9],[55,46,5],[20,46,5]]){
          r(x-1,y,3,7,walnut);e(x,y,w,w,pine);e(x-1,y-2,w-1,w-2,leaf);
          for(const j of [-1,0,1]){e(x+j*4,y+(j?0:3),2,2,orange);dot(x+j*4-1,y+(j?-1:2),lemon);}
        }
        for(const [w,c] of [[12,berry],[11,red],[8,lemon],[5,sea],[2,aqua]]){
          e(25,15,w,11,c);
          f([[25-w,15],[25+w+1,15],[26+Math.round(w/3),28],[25-Math.round(w/3),28]],c);
        }
        r(14,15,23,2,lemon);r(16,17,19,1,orange);
        line(22,27,23,31,walnut);line(28,27,27,31,walnut);
        r(22,31,7,4,walnut);r(23,32,4,2,gold);
        break;
      case 'losangeles':
        sky('plum',10,17,7);ridge(23,'#8b4d7e',4);
        city(39,9,'#553359',slate,gold);
        // Griffith Observatory on the ridge.
        dome(33,22,10);dome(15,28,6);dome(51,28,6);
        r(9,29,49,13,ink);r(10,30,47,10,'#e5ac91');
        r(22,23,23,17,walnut);r(23,24,20,14,ivory);
        for(let x=25;x<43;x+=4)r(x,25,2,12,'#bf8166');
        for(let x=14;x<55;x+=4)r(x,32,2,4,berry);
        r(20,30,27,2,ivory);r(27,32,13,7,walnut);r(29,33,9,6,gold);r(33,33,1,6,walnut);
        r(8,39,51,3,berry);ridge(42,ink,1);palm(69,47,21);palm(2,47,19);
        break;
      case 'austin':
        sky('dawn',48,14,8);city(38,14,'#754c76',slate,lemon);
        // Sunset on the granite dome, with bats leaving Congress Avenue.
        r(21,16,13,19,walnut);e(27,18,6,8,walnut);e(26,18,5,7,coral);
        r(26,7,3,5,ochre);r(27,4,1,16,lemon);spark(27,4,lemon);
        for(let i=0;i<3;i++){
          r(18-i*3,18+5*i,19+6*i,5,brick);r(18-i*3,18+5*i,19+6*i,1,lemon);
          for(let x=20-i*3;x<36+i*3;x+=3)r(x,19+i*5,1,4,'#ffca85');
        }
        r(6,31,43,7,ochre);r(5,31,45,1,lemon);
        for(let x=8;x<49;x+=4)r(x,33,2,4,coral);
        for(const [x,y] of [[56,24],[41,10],[11,12],[67,20],[48,16]]){
          line(x-3,y-1,x,y+1,ink);line(x,y+1,x+3,y-1,ink);r(x-1,y,3,1,ink);
        }
        water(39,'#4a447e','#91619a',gold);
        r(0,37,80,3,ink);r(0,37,80,1,gold);
        for(let x=0;x<85;x+=19){r(x-2,39,4,6,ink);r(x-5,39,10,2,ink);}
        break;
      case 'boone':
        sky('peach',33,11);ridge(17,'#7e93b9',18);ridge(22,'#447898',2);ridge(27,fir,20);
        // A high country cabin under the autumn maples.
        for(let x=0;x<80;x+=6)spruce(x,37,7+x%7,pine,leaf);
        r(0,36,80,12,orange);r(0,38,80,10,gold);
        r(25,30,27,12,walnut);r(46,19,4,6,berry);
        r(46,17,5,2,slate);r(47,14,6,2,ivory);r(50,12,4,2,ivory);
        f([[20,31],[33,19],[48,19],[57,31]],ink);f([[24,31],[34,21],[44,31]],ochre);
        for(let y=32;y<42;y+=3)r(26,y,25,1,ochre);
        for(const x of [28,45]){r(x,33,5,5,berry);r(x+1,33,3,4,lemon);r(x+2,33,1,4,orange);}
        r(35,33,6,9,ink);r(36,34,4,8,brick);dot(39,38,lemon);
        for(const x of [2,13,18,64,73,80]){
          const y=21+x%13;
          r(x-1,y,3,44-y,walnut);e(x,y,7,11,brick);e(x-2,y-2,6,8,orange);e(x-3,y-4,4,5,gold);
        }
        spruce(6,46,22);spruce(72,48,19);
        f([[36,42],[41,42],[43,44],[51,48],[37,48],[39,45]],ochre);
        break;
      case 'charlotte':
        sky('night',44,12,4);city(41,19,'#675c96',slate,'#c3b5ea');
        // Queen City skyline with its illuminated crown and blue light rail.
        for(const [x,y,w] of [[5,18,9],[17,26,9],[25,14,14],[43,22,7],[54,25,12],[68,20,10]]){
          r(x,y,w,41-y,ink);r(x+1,y+1,2,40-y,'#394d91');r(x+1,y,w-2,1,aqua);
          for(let j=y+2;j<39;j+=3)for(let i=x+2;i<x+w-1;i+=3)if(noise(i,j)%3)r(i,j,1,2,noise(j,i)%3?ice:gold);
        }
        for(let y=0;y<4;y++){
          r(25+y*2,14-y*3,14-y*4,3,ink);r(26+y*2,14-y*3,12-y*4,1,'#f4adf1');
          if(y<3)for(let x=26+y*2;x<38-y*2;x+=3)r(x,12-y*3,1,2,'#df5ca6');
        }
        r(32,2,1,4,lemon);spark(32,2,ivory);
        r(0,38,80,10,ink);r(0,45,80,1,sea);r(0,47,80,1,slate);
        r(3,35,49,9,ink);r(3,36,46,7,ice);r(3,41,48,2,sea);
        for(let i=5;i<44;i+=6){r(i,37,5,3,slate);r(i+1,37,3,2,lemon);}
        f([[43,36],[49,36],[56,41],[56,43],[43,43]],sea);r(46,37,4,3,ink);r(52,42,3,1,lemon);
        break;
      case 'wilmington':
        sky('peach',15,12);
        // Cape Fear Memorial Bridge and the battleship on the opposite bank.
        for(const x of [15,57]){
          r(x,17,7,23,slate);r(x+2,17,3,23,ice);
          for(let j=16;j<33;j+=4){line(x+1,j,x+5,j+4,slate);line(x+1,j+4,x+5,j,slate);}
          r(x-1,15,9,2,ink);r(x+1,12,5,3,slate);
        }
        for(let i=0;i<80;i+=8){
          line(i,26,i+4,22,slate);line(i+4,22,i+8,26,slate);
        }
        r(0,27,80,2,ink);r(0,23,80,1,slate);
        water(33,sea,aqua);
        f([[5,35],[72,35],[63,42],[12,42]],ink);r(10,37,56,2,slate);r(14,40,49,1,brick);
        r(19,31,38,5,slate);r(19,31,38,1,ivory);r(32,26,11,8,ink);
        r(30,25,13,2,'#52708a');r(34,21,6,5,ink);r(34,22,6,1,ivory);
        r(36,11,1,12,ink);r(33,17,8,1,ink);r(37,11,6,4,red);r(37,13,6,1,snow);
        for(const x of [18,48,56]){r(x,32,6,3,ink);line(x+4,32,x+10,30,ink);}
        for(let x=14;x<60;x+=4)dot(x,37,ice);
        r(9,42,54,1,snow);
        break;
      case 'seattle':
        sky('noon',12,11,5);
        // A clear view of Rainier behind the Space Needle.
        f([[5,37],[33,21],[42,13],[49,13],[59,23],[77,32],[80,39]],'#5476ab');
        f([[27,24],[43,12],[49,12],[65,28],[55,23],[54,25],[47,18],[42,26],[42,20],[32,26],[36,21]],snow);
        f([[49,13],[60,24],[52,21]],ice);
        ridge(30,pine);city(40,10,'#3e617d',slate,aqua);
        water(40,sea,aqua);
        for(const x of [1,8,69,77])spruce(x,49,14+x%8);
        for(const d of [-1,1]){
          line(23+4*d,17,23,30,ink);line(23,30,23+6*d,44,ink);
          line(23+3*d,17,23,29,ivory);line(23,30,23+5*d,44,ivory);
        }
        r(22,15,3,28,slate);r(22,15,1,28,snow);
        r(23,2,1,12,ink);r(21,8,5,5,ink);
        e(23,15,11,4,ink);e(23,14,10,3,orange);e(23,13,8,2,ivory);
        r(12,15,23,1,ink);r(17,17,13,1,ice);
        break;
      case 'newyork':
        sky('dawn',13,15,7);city(37,13,'#95617b',slate,gold);
        r(44,17,11,21,slate);r(46,13,7,7,slate);r(48,10,3,6,ink);r(49,5,1,6,ink);
        r(47,14,5,1,lemon);r(45,18,1,16,coral);r(48,17,1,15,gold);
        city(39,7,'#463652',ink,coral);water(39,'#364777','#95679a',gold);
        // Liberty's torch, crown, book and verdigris folds.
        r(11,44,26,4,ink);r(15,38,18,7,walnut);r(17,39,14,5,ochre);
        for(let i=17;i<32;i+=4)r(i,39,2,4,slate);
        f([[16,39],[20,22],[12,13],[15,10],[23,19],[30,21],[31,39]],fir);
        f([[18,38],[22,22],[14,12],[16,12],[25,21],[28,23],[24,37]],aqua);
        f([[19,38],[25,26],[22,38]],pine);line(26,30,29,38,leaf);
        e(25,16,5,6,fir);r(23,14,5,5,aqua);r(24,16,1,2,pine);
        for(let i=-3;i<=3;i++)line(25+i,14,25+i*3,6+Math.abs(i)*2,fir);
        r(20,13,11,1,ice);r(11,10,7,2,fir);r(13,8,3,5,pine);
        e(14,6,3,3,orange);r(14,2,2,5,gold);r(13,5,2,3,lemon);
        f([[27,25],[34,22],[35,30],[29,32]],fir);line(28,25,33,23,ice);
        break;
      default:
        sky('noon',15,16);city(40,13,sea,slate,lemon);water(40);
    }
    if(Object.hasOwn(badges,id))badge(badges[id]);
  }
  return {draw};
})();
