/* Decorations in the sitting room. Keep the red linen, cut felt and
   cross-stitch on the same grid as the toy shelves upstairs. */
'use strict';
window.FarmHomeChristmas=(id,k)=>{
  const {r,poly:p,frame,oval:o,line,text,ink,cream,level}=k;
  const bark='#653646',wood='#91513d',pine='#134749',fir='#23604d',mint='#77a963',
    gold='#f8ae42',light='#ffdc76',wine='#751832',red='#bc213c',poppy='#ef4545',
    shadow='#3b253c',snow='#fff5dc',denim='#374961',leaf='#539851';
  const star=(x,y,z,c)=>{
    const points=[];
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5-Math.PI/2,j=i%2?.47*z:z;
      points.push([x+Math.cos(a)*j,y+Math.sin(a)*j]);
    }
    p(points,c);
  };
  function panel(){
    r(0,0,240,240,'#d9b685');
    for(let j=0;j<240;j+=20){r(j,0,1,240,'#c49573');r(j+1,0,1,240,'#eac697');}
  }
  if(id==='advent'){
    panel();
    line(20,31,121,4,wine,2);line(121,4,219,31,wine,2);
    o(121,5,5,2,bark);r(117,3,4,1,light);
    frame(19,31,206,201,shadow,wood,3);
    frame(14,29,206,201,pine,wine,4);
    r(8,25,218,6,wine);r(10,25,214,2,poppy);
    p([[79,31],[152,31],[167,46],[213,62],[213,142],[18,142],[18,65],[57,48]],red);
    r(105,117,20,24,bark);
    for(let i=0;i<4;i++){
      const x=115,y=36+19*i,w=38+15*i;
      p([[x,y],[x-w,y+35],[x-18,y+31],[x,y+36],[x+32,y+31],[x+w,y+34]],ink);
      p([[x,y],[x-w+6,y+33],[x,y+29],[x+w-5,y+33]],fir);
      for(let j=-2;j<=2;j++){
        const a=x+j*w*.34,b=y+25+Math.round(2*Math.sin(j*2+i));
        o(a,b,8,4,shadow);o(a,b-1,7,3,[light,cream,poppy,'#65beb0',mint][(j+2+i)%5]);
        r(a-4,b-3,3,1,snow);
      }
    }
    star(115,44,15,gold);star(115,43,9,light);
    // A little white-bearded Santa made of several pieces of felt.
    o(121,60,16,8,snow);o(121,58,12,5,'#e78b64');
    o(114,58,2,1,ink);o(128,58,2,1,ink);r(114,61,14,1,wine);
    p([[100,54],[119,47],[148,52],[138,56]],red);r(104,54,32,2,snow);
    for(let i=0;i<24;i++){
      const x=22+(i%6)*32,y=146+Math.floor(i/6)*20;
      frame(x,y,31,18,i%2?fir:pine,wine,1);
      r(x+1,y,30,1,poppy);text(String(i+1),x+2,y+3,27,12,i===23?light:'#ff7e68');
      if(level>1)for(let j=1;j<29;j+=3)r(x+j,y+16,1.5,.5,'#bd5b47');
    }
  }else if(id==='flower'){
    panel();frame(8,5,224,230,cream,bark,5);
    frame(13,10,214,220,'#e5ceb0',gold,2);
    const petals=['#b3aa83','#df9576','#bb7653','#807274','#efa344','#d8c2a4','#7c6970'];
    function leafPrint(x,y,rx,ry,phase){
      for(let j=-ry;j<=ry;j++){
        const w=Math.floor(rx*Math.sqrt(1-j*j/(ry*ry)));
        r(x-w,y+j,2*w,1,petals[(Math.floor((j+ry)*.17)+phase)%7]);
        if(level>1&&w>3)r(x-w+3+(j*j)%(2*w-6),y+j,1,1,'#f2d29a');
      }
    }
    leafPrint(120,59,76,42,0);
    for(const s of [-1,1])leafPrint(120+s*57,104,41,22,2);
    p([[78,72],[120,116],[153,76],[120,132]],cream);r(117,86,6,49,cream);
    frame(15,133,210,94,denim,ink,1);
    for(let i=0;i<7;i++)r(16,145+i*12,208,1,'#819197');
    ['HE SAID,','WRITE IT ON','YOUR HEART','THAT EVERY DAY','IS THE BEST DAY','IN THE YEAR.'].forEach((s,i)=>text(s,29,137+i*14,181,10,cream));
  }else if(id==='banner'){
    panel();frame(3,9,234,222,wine,bark,6);frame(11,19,218,202,red,light,2);
    for(const x of [27,211]){
      for(let i=0;i<6;i++)line(x,109,x+(i%2?-1:1)*(6+i),51+i*23,pine,4);
      o(x,109,5,18,light);o(x,109,3,12,wine);
    }
    text('Peace on Earth',47,79,144,76,light);
    for(let i=0;i<16;i++)star(50+i*9,i%2?46:184,4,cream);
  }else if(id==='stocking'){
    panel();frame(18,85,202,168,bark,wood,6);frame(26,95,186,161,ink,shadow,5);
    for(let i=0;i<11;i++)r(32,102+5*i,174,2,'#4a3542');
    for(let i=0;i<8;i++){
      const x=17+i*30,y=26+i%2*5;
      line(x,y-14,x,y+11,wood,1);o(x,y+13,6,10,i%2?gold:fir);o(x-2,y+8,2,3,cream);
      o(x+14,10,9,8,pine);o(x+21,14,7,8,fir);star(x+16,15,4,light);
    }
    for(const [x,y,col] of [[4,5,ink],[0,0,wine],[-2,-2,red]]){
      p([[144+x,46+y],[181+x,66+y],[158+x,182+y],[143+x,204+y],
         [109+x,212+y],[71+x,194+y],[64+x,176+y],[70+x,157+y],[111+x,157+y]],col);
    }
    p([[70,156],[92,156],[87,177],[75,190],[63,175]],pine);
    p([[134,45],[186,64],[181,94],[127,75]],cream);
    'LUNA'.split('').forEach((c,i)=>text(c,134+11*i,55+4*i,9,13,red));
    o(141,124,13,19,snow);o(144,106,10,12,snow);r(135,101,17,3,ink);r(139,94,11,7,pine);
    r(139,106,2,3,ink);r(146,106,2,3,ink);r(135,110,8,3,gold);r(131,118,22,4,fir);
    for(let j=0;j<3;j++)r(140,125+j*6,3,3,bark);
    for(let i=0;i<8;i++)star(96+i*7,163+i%3*9,4,light);
  }else if(id==='side-table'){
    r(0,0,240,240,denim);
    for(let i=0;i<6;i++){r(0,12+i*11,230,2,'#9291a0');r(0,14+i*11,230,3,'#534867');}
    r(0,0,13,240,cream);r(192,0,7,90,cream);
    p([[2,131],[125,66],[240,108],[240,240],[0,240]],bark);
    for(let j=0;j<6;j++)line(3,133+j*19,165,74+j*19,wood,2);
    o(128,106,46,11,ink);frame(91,52,71,51,denim,ink,3);
    r(103,51,9,51,'#5d6c74');o(127,55,38,9,ink);
    for(let i=0;i<15;i++){
      const x=44+(i*39)%172,y=6+(i*29)%56;
      line(126,59,x,y,fir,3);
      p([[x,y-5],[x-20,y+4],[x-12,y+17],[x+7,y+21],[x+15,y+5]],i%2?leaf:pine);
      line(x,y-4,x+6,y+20,mint,2);
    }
    frame(32,122,76,83,'#33577b',ink,3);star(70,160,25,mint);
    for(let i=0;i<5;i++)star(44+i*12,135+i%2*6,3,light);
    frame(122,137,99,92,cream,wine,3);r(126,210,91,14,red);
    text('Merry',133,151,78,15,pine);text('Christmas',130,170,83,12,wine);
    text('with love',135,190,74,10,wood);star(174,216,6,light);
  }else return false;
  return true;
};
window.FarmHomeChristmas.ratios={advent:.46,flower:.67,banner:4,stocking:1.65,'side-table':.92};
