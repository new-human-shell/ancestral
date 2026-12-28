/* All the pictures in Four Lights are cut from the same little nighttime
   street. A page, a hotel window and a paper lamp use the same four inks. */
'use strict';
window.FarmLaterArt=(()=>{
  const night='#211f40',ink='#372742',wine='#643954',birch='#d18057',peach='#ffb568',gold='#ffdf85',cream='#fff2c5';
  const inks=['#dd5252','#4ca39a','#cf813a','#8961ae'];
  const light=['#ffb482','#9debcc','#ffde79','#e6abec'];
  const wave=(n,a=2)=>Math.round(Math.sin(n)*a),grain=(a,b)=>FarmArt.noise(a,b);
  function lettering(d,line,x,y,color=cream,size=6){
    d.save();d.font='bold '+size+'px monospace';d.fillStyle=color;d.textAlign='center';d.fillText(line,x,y);d.restore();
  }
  function sky({rect:r,ellipse:e},n){
    r(0,0,164,86,night);
    for(let i=0;i<5;i++)r(0,13+i*9,164,10,['#30294c','#453153','#643c5f','#854760','#b46664'][i]);
    for(let i=0;i<48;i++){
      const x=grain(6,i)%164,y=grain(8,i)%43;
      r(x,y,1,1,(n+i*3)%33<9?'#ffebba':'#9897b0');
      if((n+i*3)%70===0){r(x-1,y,3,1,cream);r(x,y-1,1,3,cream);}
    }
    e(135,16,10,10,'#ffe59030');e(135,16,7,7,gold);e(132,14,7,7,'#2e2649');
    for(let i=0;i<18;i++){
      const x=10*i-5,y=34+grain(19,i)%19;
      r(x,y,12,27,'#40294e');
      if(i%4===0)r(x+3,y-5,3,6,'#40294e');
      for(let j=0;j<4;j++)if(grain(i,j)%3===0)r(x+2+4*(j%2),y+2+5*(j>>1),2,3,'#f29b5b');
    }
  }
  function icon({rect:r,ellipse:e,poly:f},i,x,y,c=cream,dark=ink){
    if(i===0){
      e(x-3,y+4,3,2,c);r(x-1,y-5,1,9,c);r(x,y-5,4,1,c);r(x+3,y-4,2,2,c);r(x+4,y-3,2,2,c);
    }else if(i===1){
      r(x-6,y-6,13,11,c);r(x-5,y-5,5,9,dark);r(x+1,y-5,5,9,dark);
      for(let j=0;j<3;j++)r(x-4+6*(j%2),y-3+2*j,3,1,c);
      r(x+1,y+5,2,2,c);
    }else if(i===2){
      for(const k of [-1,1]){r(x+k*5,y-5,1,11,c);r(x-5,y+k*5,11,1,c);}
      r(x-3,y-3,7,7,c);r(x-2,y-2,5,5,dark);r(x-1,y-1,3,3,c);
    }else{
      f([[x-7,y-5],[x-1,y-3],[x+7,y-6],[x+3,y+4],[x,y+6],[x-4,y+4]],c);
      r(x-4,y,3,2,dark);r(x+1,y,3,2,dark);r(x,y+3,1,1,dark);
    }
  }
  function lamp(p,n,x,y,i,lit=true){
    const {rect:r,ellipse:e}=p;
    e(x,y+2,11,2,'#261c364d');
    if(lit){e(x,y-8,15,13,'#ffc2641b');e(x,y-8,11,11,'#ffc56731');}
    r(x-6,y-17,13,17,ink);r(x-8,y-14,17,11,ink);
    r(x-5,y-16,11,15,inks[i]);r(x-7,y-13,15,9,inks[i]);
    r(x-5,y-13,11,9,lit?light[i]:'#a66e72');
    r(x-3,y-12,7,6,lit?(wave(n*.15)>1?cream:gold):wine);
    r(x-2,y-18,5,2,ink);r(x-3,y,7,2,ink);
    r(x-4,y+2,1,3,peach);r(x,y+2,1,5,gold);r(x+4,y+2,1,3,peach);
    if(lit)r(x+5*wave(n*.1),y-23-n%8,1,2,gold);
  }
  function windows(p,n,d,s){
    const {rect:r,ellipse:e,poly:f}=p;
    sky(p,n);
    r(0,68,164,18,night);
    r(14,29,136,41,ink);r(16,31,132,38,'#a05b54');
    r(26,13,9,13,ink);r(24,13,13,3,wine);
    f([[7,31],[27,19],[138,19],[157,31]],night);
    for(let j=0;j<3;j++)r(27-j*5,21+j*3,110+j*10,2,'#633451');
    r(10,29,144,2,'#ac6051');r(12,31,140,3,'#4b2c45');r(13,67,138,2,'#bd7558');
    for(let i=0;i<4;i++){
      const x=20+32*i,lit=s[i],c=lit?light[i]:'#586088';
      r(x,35,28,29,ink);r(x+1,36,26,27,'#743f4b');r(x+3,38,22,23,c);
      r(x+3,38,22,3,lit?cream:'#787a98');
      for(let j=0;j<3;j++){r(x+3,41+4*j,6-j,4,lit?inks[i]:'#3c355b');r(x+19+j,41+4*j,6-j,4,lit?inks[i]:'#3c355b');}
      icon(p,i,x+14,51,lit?ink:'#b9bad0',c);
      r(x+2,60,24,2,lit?gold:'#9699ae');r(x-1,64,30,2,birch);
      if(lit)for(let j=0;j<4;j++)r(x+3+j*3+wave(n*.11+i+j),71+j*3,19-j*3,1,light[i]+'80');
    }
    for(let i=0;i<3;i++){
      const a=n+i*7;
      e(30+wave(a*.18),(13-a%20),2+(a%20>>3),2,'#d3b1a86b');
    }
    for(let j=0;j<24;j++)r(grain(0,j)%164,(grain(3,j)+n*2)%87,1,3,'#cee7ff3d');
  }
  // A side-scrolling strip seen through a train window. Each shop has an
  // independent little routine. The traveller can wait inside any frame.
  function shop(p,d,i,x,y,n){
    const {rect:r,ellipse:e,poly:f}=p,c=inks[i],pale=light[i];
    r(x-37,y-38,74,45,night);r(x-35,y-35,70,42,wine);r(x-33,y-31,66,36,pale);
    r(x-36,y-40,72,5,c);r(x-37,y-38,74,2,pale);
    for(let j=0;j<11;j++)r(x-33+j*6,y-32,6,5,j%2?c:cream);
    r(x-36,y+2,72,4,ink);
    if(i===0){
      // Bakery, with a last rack of rolls going in for the night.
      for(let k=0;k<2;k++){
        const a=x-31+k*43;
        r(a,y-21,19,21,'#994a40');r(a+1,y-20,17,18,ink);
        for(let j=0;j<3;j++){
          const b=y-16+j*6;
          r(a,b+1,19,2,peach);for(let t=0;t<3;t++)e(a+4+t*5,b,2,1,gold);
        }
      }
      const dx=wave(n*.12,5);
      r(x-4+dx,y-15,8,15,c);e(x+dx,y-18,4,4,'#7c4843');
      r(x-6+dx,y-23,12,4,cream);r(x-4+dx,y-25,8,4,cream);
      r(x-10+dx,y-7,20,2,ink);for(let j=0;j<4;j++)e(x-8+dx+5*j,y-8,2,2,cream);
    }else if(i===1){
      // A runner at the public pool. The tiled edge stays; the water moves.
      r(x-33,y-26,66,28,'#458792');r(x-33,y-20,66,22,'#286881');
      for(let j=0;j<23;j++)r(x-29+grain(i,j)%51+wave(n*.27+j),y-18+grain(j,i)%20,5,1,'#91cfbb');
      for(let j=0;j<15;j++)for(const v of [3,19])r(x-30+4*j,y-v,3,1,j%2?gold:cream);
      const u=x+Math.abs(n%106-53)-26;bubble(p,u,y-8,n);e(u,y-10,4,3,cream);
      e(u-1,y-12,4,2,'#c43d52');r(u+1,y-10,4,1,ink);r(u-10,y-9+wave(.35*n),6,2,cream);
    }else if(i===2){
      // Laundromat. A red sock never makes quite the same orbit.
      for(let j=0;j<3;j++){
        const a=x-21+j*21,b=y-11;
        r(a-10,b-12,20,24,'#77494c');r(a-9,b-11,18,22,cream);r(a-8,b-10,6,2,ink);
        e(a,b+1,8,8,'#ad8069');e(a,b+1,6,6,ink);
        e(a+wave(n*.25+j*2,3),b+wave(n*.25+1+j*2,3),2,3,j===1?'#e04b45':gold);
      }
    }else{
      for(let j=0;j<4;j++){
        const a=x-24+j*16;
        r(a,y-27,2,22,ink);r(a-3,y-5,7,3,ink);
        e(a,y-4,2,1,gold);
        for(let k=0;k<5;k++)r(a-5+k,y-5-k*2,11-2*k,2,'#ad5966');
      }
      const a=x+wave(n*.055,20);
      e(a,y-5,7,4,night);e(a+5,y-9,4,4,night);
      r(a+2,y-14,2,4,night);r(a+7,y-14,2,4,night);r(a+7,y-10,1,1,gold);
      r(a-8,y-11+wave(n*.15),2,7,night);r(a-11,y-11+wave(n*.15),4,2,night);
    }
  }
  function bubble({rect:r},u,y,n){
    for(let i=1;i<=3;i++)r(u-5*i,y-wave(i+n*.2),2,1,cream);
  }
  function street(p,n,d,x,selected,still){
    const {rect:r,ellipse:e}=p;
    sky(p,n);
    r(0,63,164,23,'#51334a');r(0,72,164,14,'#332943');
    for(let j=-1;j<5;j++){
      const a=82+j*80-x;
      if(a<-37||a>201)continue;
      const k=(j+4)%4;
      shop(p,d,k,a,63,n);
      for(let v=0;v<4;v++)r(a-21+5*v+wave(v+n*.19),69+2*v,34-6*v,1,light[k]+'72');
    }
    for(let j=0;j<36;j++)r(grain(j,0)%164,(n*2+grain(j,1))%86,1,3,'#fffde937');
    for(const a of [0,158])r(a,0,6,86,night);
    for(const b of [0,80])r(0,b,164,6,night);
    for(const [a,dx] of [[42,1],[123,-1]])for(const [b,dy] of [[15,1],[71,-1]]){
      r(a,b,1,dy>0?7:1,cream);r(a,b-(dy<0?7:0),1,7,cream);r(a-(dx<0?7:0),b,8,1,cream);
    }
    for(let i=0;i<4;i++)r(68+8*i,81,5,2,selected.includes(i)?gold:'#7b5260');
    if(still)r(0,0,164,86,'#fff0bb6e');
  }
  function scene(p,n,d,i,turn=0){
    const {rect:r,ellipse:e,poly:f}=p;
    sky(p,n);
    const a=inks[i],b=light[i];
    r(0,0,11,65,ink);r(64,0,100,60,wine);r(67,0,97,58,'#974e50');
    for(let j=0;j<8;j++){r(70+j*13,0,1,59,'#80434c');r(74+j*13,0,2,59,'#ac5d54');}
    r(34,0,4,57,wine);r(9,26,57,3,wine);r(6,56,66,3,birch);
    for(let j=0;j<2;j++){
      const x=8+j*48;
      r(x,0,11,54,a);r(x+3,0,4,52,'#4f2c47aa');
    }
    for(let j=0;j<28;j++)r(20+grain(0,j)%36,(grain(2,j)+n)%55,1,2,'#cee7ff50');
    r(0,60,164,26,ink);r(0,62,164,24,'#774044');r(0,62,164,2,birch);
    for(let j=0;j<30;j++)r(grain(j,8)%155,64+grain(8,j)%23,7,1,'#4a2c43aa');
    f([[131,24],[140,24],[161,66],[61,66]],'#ffcc7244');
    e(132,64,13,3,ink);r(131,22,3,41,night);r(128,22,1,36,gold);
    f([[120,9],[144,9],[153,30],[111,30]],wine);f([[122,10],[142,10],[150,28],[114,28]],b);
    f([[125,10],[133,10],[128,27],[117,27]],cream);r(110,29,44,3,ink);e(132,32,6,2,gold);
    e(25,69,14,3,'#38263b70');e(35,58,6,6,cream);e(35,58,4,4,wine);
    r(14,50,18,18,a);e(23,49,9,3,cream);e(23,49,7,2,ink);r(15,52,2,14,b);
    for(let j=0;j<4;j++)e(22+wave(n*.18+j),45-((n+4*j)%17),2,2,'#ffe4be51');
    if(i===0){
      r(43,41,73,30,ink);r(45,43,69,26,'#e89063');r(48,45,63,20,'#633f4b');
      for(const x of [63,94]){
        e(x,55,11,11,night);e(x,55,8,8,cream);e(x,55,6,6,ink);
        for(let j=0;j<3;j++)e(x+wave(n*.15+j*2,4),55+wave(n*.15+j*2+1.6,4),1,1,peach);
        e(x,55,2,2,cream);
      }
      r(59,69,12,3,gold);r(74,69,12,3,a);r(90,69,12,3,light[1]);
      for(let j=0;j<4;j++)icon(p,i,47+j*14,11+wave(n*.15+j*2,5)+j*4,b);
    }else if(i===1){
      r(50,17,64,46,night);r(53,20,58,37,'#1b3948');r(48,62,69,7,ink);r(45,68,75,4,night);
      for(let j=0;j<8;j++){
        const v=26+j*4;
        r(57,v,2,1,cream);r(62,v,grain(i,j)%16+5,1,j===3?'#e67556':b);r(84,v,grain(j,i)%18+5,1,j===3?b:'#72b99d');
      }
      r(91,54,2,2,n%9>3?cream:night);
      for(let j=0;j<12;j++)r(52+j*5,65,3,2,birch);
      r(103,24,6,2,cream);
    }else if(i===2){
      for(let j=0;j<5;j++)r(41+grain(j,3)%6,50+j*5,67,4,j%2?b:'#cd7543');
      r(85,44,36,27,ink);r(87,45,32,25,cream);
      for(let j=0;j<4;j++)r(90,51+j*4,grain(i,j)%19+6,1,birch);
      r(67,22,15,29,b);r(69,24,11,25,cream);icon(p,i,74,36,a,b);
      for(let j=0;j<28;j++)r(126+j,74-Math.floor(j/3),2,3,j>25?ink:gold);
    }else{
      const x=turn?82:78;
      r(x-27,27,54,41,ink);r(x-25,29,50,37,'#d26d73');r(x-24,31,46,33,a);
      r(x-27,28,3,38,night);r(x-23,44,48,4,b);r(x+12,42,7,8,ink);r(x+14,43,3,4,cream);
      icon(p,i,x-7,38,cream,a);
      for(let j=0;j<5;j++)r(x+14-j*5,66,2,3,light[j%4]);
      for(const v of [0,1]){e(120+v*11,60,5,5,ink);e(120+v*11,60,3,3,b);}
    }
  }
  function bars(p,n,d,high,low,beat){
    const {rect:r,ellipse:e}=p;
    r(0,0,164,86,'#3d2942');r(0,0,164,2,'#b86449');r(0,78,164,8,'#7f3f49');
    for(let i=0;i<8;i++){
      const x=15+19*i,on=i===beat,both=high[i]&&low[i];
      r(x-8,7,17,65,on?'#865260':'#27223f');
      for(let j=0;j<10;j++)r(x-6,14+5*j,12,1,j===5?'#ebaf733d':'#65567e45');
      for(let row=0;row<2;row++){
        const a=row?low[i]:high[i],y=row?59:24,shade=row?light[1]:light[0];
        if(a){
          const h=4+a;
          r(x-5,y-h,10,h*2,shade);r(x-4,y-h-2,2,h*2+4,shade);r(x+3,y-h+1,2,h*2-2,on?cream:'#ffe6bf88');
          r(x-6,y,13,1,cream);
        }else r(x-3,y,7,1,'#afa3b7');
      }
      if(both){r(x-5,38,10,7,'#bd4451');r(x-3,41,6,1,cream);}
      else if(high[i]||low[i]){e(x,41,2,2,gold);r(x-1,40,1,1,cream);}
      lettering(d,String(i+1),x,82,on?gold:cream);
    }
  }
  function papers(p,n,d,left,right,active){
    const {rect:r,ellipse:e}=p;
    r(0,0,164,86,night);r(0,0,164,5,wine);r(0,4,164,1,peach);
    for(let j=0;j<2;j++){
      const x=5+79*j,stack=j?right:left;
      r(x,11,74,71,'#764650');r(x,9,73,69,j?'#f5c691':cream);
      r(x+4,7,10,4,inks[1]);r(x+59,7,10,4,inks[1]);
      for(let k=0;k<4;k++){
        const a=stack[k],y=19+16*k;
        r(x+3,y-6,67,14,j&&k===active?'#ed9e6c':'#fff9dc87');
        r(x+5,y+6,63,1,'#905a535c');
        if(j===0)lettering(d,String(k+1),x+7,y+2,wine);
        for(let v=0;v<3;v++){
          let width=grain(v+3,a+6*j)%20+16;
          r(x+(j?24:14),y-3+3*v,width,1,ink);
        }
        icon(p,a,x+(j?11:61),y,inks[a],j?'#f5c691':cream);
      }
    }
    for(let i=0;i<4;i++)if(left[i]===right[i]){
      const y=19+16*i;
      r(75,y,14,2,inks[1]);e(82,y,3,3,inks[1]);r(81,y-1,2,2,gold);
    }
  }
  function square(p,n,d,side,pieces,active){
    const {rect:r}=p;
    r(0,0,164,86,'#994d43');
    for(let j=1;j<86;j+=10)r(0,j,164,1,'#733949');
    r(5,4,82,79,ink);r(6,3,80,78,cream);
    const step=Math.floor(66/side),x0=46-Math.floor(side*step/2),y0=41-Math.floor(side*step/2);
    const shade=['#4c3750','#418c8f','#d55052','#c78232','#7460a6'];
    for(let i=0;i<side;i++)for(let j=0;j<side;j++){
      const k=pieces.findIndex(a=>a.some(([u,v])=>u===i&&v===j));
      const x=x0+i*step,y=y0+j*step;
      r(x,y,step-1,step-1,k<0?'#dcb681':shade[k]);
      r(x+1,y+1,step-3,1,k<0?'#f7d49c':'#fff8c588');
      if(k===active&&wave(n*.22)>0)r(x+step-4,y+step-4,2,2,cream);
    }
    r(94,9,64,63,ink);r(96,11,60,58,'#eec588');
    for(let k=0;k<side;k++){
      const y=16+k*10;
      if(k===active)r(98,y-1,55,9,cream);
      for(let j=0;j<2*k+1;j++){r(101+j*5,y+1,4,5,shade[k]);r(102+j*5,y+2,2,1,'#ffffff7c');}
    }
    lettering(d,pieces.filter(q=>q.length).map(a=>a.length).join('+'),126,65,ink,7);
    r(106,77,38,3,peach);r(103,77,4,3,cream);r(101,78,2,1,ink);
  }
  function sampler(p,n,d,notes,beat){
    const {rect:r,ellipse:e}=p;
    r(0,0,164,86,night);r(4,5,156,76,wine);r(6,7,152,71,ink);
    for(let i=0;i<4;i++){
      const x=11+i*37,on=beat>=0&&notes[beat]===i;
      r(x,13,31,31,'#211f35');r(x,11+(on?2:0),31,29,on?light[i]:inks[i]);
      r(x+1,12+(on?2:0),29,2,on?cream:light[i]);
      icon(p,i,x+15,26+(on?2:0),on?ink:cream,on?light[i]:inks[i]);
    }
    for(let i=0;i<8;i++){
      const x=13+i*18,k=notes[i],selected=beat===i;
      r(x,53,13,15,night);
      if(k!==undefined){r(x+1,54,11,13,selected?light[k]:inks[k]);r(x+2,55,9,1,cream);}
      if(selected||notes.length===i&&n%10<5)r(x,70,13,2,gold);
      lettering(d,String(i+1),x+6,50,cream);
    }
    r(138,8,12,1,n%12<8?light[0]:wine);
  }
  function accordion(p,n,d,order,share,open,beat=-1,travel=0){
    const {rect:r,ellipse:e,poly:f}=p;
    sky(p,n);
    r(0,60,164,26,ink);r(0,62,164,24,'#8a4548');
    for(let v=0;v<5;v++)r(0,63+v*5,164,1,'#d87852');
    const spread=Math.round(8+27*open),left=82-Math.round(spread*order.length/2);
    e(82,72,15+Math.floor(open*60),5,'#341e37aa');
    for(let j=0;j<order.length;j++){
      const i=order[j],x=left+spread*j,y=20+wave(n*.09+j)*Number(travel>0),rise=j%2?5:-5;
      const color=share[i]?(j===beat?cream:light[i]):'#ceb794';
      const points=[[x,y+rise],[x+spread,y-rise],[x+spread,y-rise+45],[x,y+rise+45]];
      f(points.map(([u,v])=>[u+1,v+3]),night);f(points,color);
      for(let k=0;k<spread;k++){
        const v=y+rise-Math.round(2*rise*k/spread);
        r(x+k,v+4,1,1,inks[i]);r(x+k,v+41,1,2,inks[i]);
        if(k<3)r(x+k,v,1,44,'#5e384e2e');
      }
      if(spread>=16){
        const a=Math.floor(x+spread/2);
        icon(p,i,a,y+21,share[i]?inks[i]:wine,color);
        if(share[i]){
          r(a-6,y+31,13,1,ink);r(a-5,y+34,10,1,ink);
          if(beat===j)e(a,y-9,3,3,gold);
        }else for(let t=0;t<spread;t++)r(x+t,y+20-Math.floor(t/spread*8),1,3,'#8d5a55');
      }
    }
    if(!order.length)lamp(p,n,82,67,2);
    if(travel)for(let i=0;i<8;i++)r(12+grain(i,2)%142,71-(n+13*i)%76,1,3,light[i%4]);
  }
  function letter(p,n,d,seal,open=false){
    const {rect:r,ellipse:e,poly:f}=p;
    r(0,0,164,86,wine);
    for(let j=0;j<10;j++)r(0,3+j*9,164,1,ink);
    e(81,74,60,5,'#32274088');r(22,23,120,51,night);r(23,22,118,50,'#db9c62');
    f([[24,22],[82,52],[140,22]],ink);f([[24,22],[82,49],[140,22]],open?'#76464a':cream);
    if(open){
      const h=Math.min(18,n);
      r(30,17-h/2,104,38,cream);r(34,20-h/2,2,30,'#bc694f');
      for(let j=0;j<4;j++)r(42,22+5*j-h/2,25+grain(2,j)%61,1,'#ae6d51');
    }
    f([[24,23],[82,49],[140,23],[140,71],[24,71]],'#f4c686');
    f([[24,71],[82,42],[140,71]],cream);
    if(!open)f([[24,22],[82,52],[140,22]],cream);
    const x=open?137:82,y=open?62:42;
    for(let j=0;j<3;j++)e(x,y+1,13-j*2,12-j*2,[ink,inks[seal],light[seal]][j]);
    icon(p,seal,x,y,ink,light[seal]);
  }
  function mailSlot(p,n,x,y,k){
    const {rect:r,poly:f}=p;
    r(x-8,y-12,17,12,ink);r(x-7,y-11,15,10,cream);r(x-7,y-2,15,1,'#dab574');
    f([[x-7,y-11],[x+8,y-11],[x,y-5]],'#df9966');
    r(x-2,y-8,5,4,inks[k]);r(x-1,y-8,2,1,light[k]);
    if(n%18<6){r(x+5,y-19,1,5,gold);r(x+3,y-17,5,1,gold);}
  }
  function sign(p,n,x,y){
    const {rect:r,ellipse:e}=p;
    e(x,y,10,2,'#2a224256');r(x-2,y-22,4,22,wine);r(x-1,y-21,1,20,peach);
    r(x-13,y-24,27,15,ink);r(x-12,y-23,25,12,peach);r(x-10,y-21,21,8,night);
    for(let i=0;i<4;i++)r(x-9+i*5,y-20,4,6,(n>>2)%4===i?cream:light[i]);
    r(x-8,y-14,18,1,gold);
    for(const i of [-1,1])e(x+i*8,y-11,2,2,ink);
  }
  function walk(p,n,d,s){
    const {rect:r,ellipse:e}=p;
    const {x,step,time,flash,face,friend,luna}=s;
    sky(p,n);
    r(0,59,164,27,'#65425c');r(0,61,164,16,'#94545e');
    r(0,73,164,1,'#502f4d');r(0,75,164,2,'#d2936a');
    const view=Math.max(0,Math.min(204,x-82));
    for(let j=0;j<4;j++){
      const a=52+j*88-view;
      if(a<-50||a>211)continue;
      shop(p,d,j,a,56,n);
      r(a-41,58,80,2,night);
      for(let v=0;v<5;v++)r(a-18+4*v+wave(v+n*.17),60+3*v,28-v*4,1,light[j]+'9c');
      r(a-44,9,3,56,ink);r(a-45,9,5,8,peach);r(a-44,10,3,5,cream);
      if(j===0&&time===0)for(let u=0;u<3;u++)e(a-4+5*u+wave(n*.15+u),27-(n+u*7)%21,2,2,'#ffeeb998');
      if(j===1&&time===3){r(a-28,25,13,2,gold);r(a-24,27,4,4,gold);e(a-22,31,3,2,gold);}
      if(j===2&&time===2){r(a+14,15,15,16,cream);icon(p,0,a+21,23,inks[0]);}
      if(j===3&&time===1){
        r(a-25,20,9,14,cream);r(a-26,20,11,3,wine);r(a-24,23,7,7,gold);
        for(let u=0;u<3;u++)r(a-25+u*4,34,2,3,cream);
      }
      if(s.marked.includes(j))e(a,13,2,2,gold);
      if(s.meet===j&&friend){
        const u=a+(j===3?-23:23);
        e(u,70,10,2,'#241d4277');
        d.drawImage(friend.frame(j===3?'right':'left',0),u-12,39);
        r(u-5,37+wave(n*.22),11,6,cream);r(u-1,38+wave(n*.22),2,4,inks[0]);
      }
    }
    const a=x-view;
    e(a,71,9,2,'#241d4277');
    d.imageSmoothingEnabled=false;
    d.drawImage(luna.frame(face,step?[0,1,0,2][(n>>1)%4]:0),a-12,40);
    r(0,0,164,3,night);r(0,80,164,6,night);
    for(let j=0;j<16;j++)r(13+16*j-(x*2%16),79,5,5,'#34213d');
    r(0,78,164,1,gold);
    e(13,12,11,11,ink);e(13,12,9,9,cream);
    for(let i=0;i<4;i++)e(13+7*[0,1,0,-1][i],12+7*[-1,0,1,0][i],1,1,wine);
    r(9,14,4,2,ink);r(12,12,2,3,ink);
    for(let j=0;j<7;j++)r(13+j*[0,1,0,-1][time],12+j*[-1,0,1,0][time],1,1,ink);
    if(flash)r(0,0,164,86,'#fff1c8ba');
  }
  return {inks,light,icon,windows,lamp,scene,street,bars,papers,square,sampler,accordion,letter,mailSlot,sign,walk};
})();
