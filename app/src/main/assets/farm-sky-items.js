/* The same small things appear under glass in the sea, in the log
   and on the streets at home. Coordinates in these stamps are relative
   to their centers. Every object has a silhouette of its own. */
'use strict';
window.FarmSkyItems=(()=>{
  const {C,pulse,sparkle}=FarmSkyArt,H=FarmSkyHands;
  const {ink,black,shadow,violet,grape,iris,royal,sea,blue,pool,teal,deep,pine,pearl,cream,white,mist,mint,
    green,lime,rust,wine,red,pink,orange,gold,sand,wood,plum,silver,cloud,sky,bright}=C;
  const cache=new Map();
  const {noise}=FarmArt;
  function stamp(k,phase){
    const c=document.createElement('canvas');c.width=c.height=24;
    const a=FarmPlacesArt.kit(c);
    const r=(x,y,w,h,v)=>a.r(12+x,12+y,w,h,v),e=(x,y,w,h,v)=>a.e(12+x,12+y,w,h,v),
      l=(x,y,u,v,col,w=1)=>a.line(12+x,12+y,12+u,12+v,col,w),b=(x,y,w,h,v,light)=>a.box(12+x,12+y,w,h,v,ink,light),
      f=(p,v)=>a.f(p.map(([x,y])=>[12+x,12+y]),v);
    const eye=(x,y)=>{r(x,y,1,2,ink);r(x+1,y,1,1,white);};
    const clock=(x=0,y=0)=>{
      e(x,y,8,8,ink);e(x,y,7,7,gold);e(x,y,6,6,pearl);
      for(let j=0;j<4;j++)r(x+Math.round(5*Math.cos(j*Math.PI*.5)),y+Math.round(5*Math.sin(j*Math.PI*.5)),1,1,plum);
      l(x,y,x+3,y-2,red);l(x,y,x-2+phase*2,y-4,ink);
    };
    function slip(x=-7,y=-8,v=pearl){
      b(x,y,15,17,v,white);r(x+1,y+15,12,1,sand);
      for(let j=3;j<11;j+=3)r(x+3,y+j,j===6?6:9,1,silver);
    }
    function book(v){
      b(-9,-6,10,15,v,cream);b(0,-6,10,15,v,cream);
      r(-8,-7,7,13,pearl);r(2,-7,7,13,cream);
      for(let j=0;j<4;j++){r(-7,j*3-5,4,1,wood);r(3,j*3-5,5,1,wood);}
    }
    const apple=(x,y,v)=>{
      r(x,y-7,2,6,plum);e(x+3,y-5,2,1,green);e(x,y,5,5,ink);e(x,y,4,4,v);r(x-2,y-3,2,2,pearl);
    };
    function chair(x,y,v){
      b(x-5,y-10,11,10,v,cream);r(x-4,y-7,9,4,ink);b(x-6,y-1,13,4,v);
      r(x-5,y+3,2,6,ink);r(x+4,y+3,2,6,ink);
    }
    function pageMark(v,x=0,y=0){
      r(x-1,y-8,3,10,v);b(x-2,y-9,5,5,v,white);
      e(x,y+5,3,3,v);r(x,y+6,1,2,white);
    }
    switch(k){
      case 'debbie':
        for(let j of [-5,4])b(j+phase,3,3,5,green);
        e(-2,0,8,6,ink);e(-2,0,7,5,green);e(-3,-2,4,2,lime);r(-7,3,12,1,gold);
        e(7,phase,4,4,ink);e(7,phase,3,3,lime);eye(8,-1+phase);r(1,-3,2,4,pine);break;
      case 'breezy':
        r(-10,-9,21,3,ink);r(-9,-9,19,1,gold);
        for(let i=0;i<4;i++){
          const x=i*5-8,u=x+(i%2?phase:-phase),v=6-(i%3)*2;
          l(x,-6,u,v,ink);b(u-1,-2,4,v+4,i%2?gold:orange,pearl);r(u,v+2,2,2,ink);
        }break;
      case 'erin':
        b(-9,-6,13,14,gold,pearl);e(-3,0,5,5,wood);e(-3,0,3,3,cream);b(-2,3,13,5,gold);
        for(let j=0;j<5;j++)r(2*j,4,1,1+j%2,ink);r(9,4,2,5,silver);break;
      case 'sakura':
        l(-8,-3,-1,-10,ink,2);l(-1,-10,7,-4,ink,2);
        f([[-9,-5],[10,-5],[6,9],[-5,9]],ink);f([[-7,-4],[8,-4],[5,8],[-4,8]],pearl);
        r(-6,-3,13,2,sand);e(0,3,3,3,red);r(-1,1,1,4,gold);r(1,2,1,3,cream);break;
      case 'avery':
        e(-2,-1,9,9,ink);e(-2,-1,8,8,silver);e(-2,-1,3,3,white);
        for(let [u,v] of [[-2,-6],[3,-1],[-2,4],[-7,-1]])e(u,v,2,2,ink);
        b(-1,4,12,6,plum);for(let x=0;x<10;x+=4)r(x,5,2,4,cream);break;
      case 'leda':
        slip();
        for(let j=-4;j<7;j+=3)r(j,-7,1,14,mist);
        for(let i=-6;i<7;i++)r(i,Math.round(Math.cos(i*.62+phase)*3),1,2,blue);break;
      case 'isha':
        b(-9,-5,19,13,deep,mist);b(-6,-8,6,4,silver);e(1,1,6,6,ink);e(1,1,4,4,pool);e(1,1,3,3,royal);
        r(0,-1,2,2,pearl);e(7,-7,3,3,ink);e(7,-7,2,2,phase?lime:green);break;
      case 'hayley':l(-5,-4,0,-9,cream);l(0,-9,5,-3,cream);apple(-5,2,red);apple(5,4,lime);break;
      case 'emily':
        b(-10,-6,21,15,wine,cream);b(-4,-9,9,5,gold);r(-9,0,19,1,pink);r(-2,-1,5,4,gold);
        e(5,2,5,5,ink);e(5,2,4,4,pearl);r(5,0,1,3,red);r(5,2,3,1,ink);break;
      case 'michelle':
        chair(0,1,red);r(4,5,2,6,wood);r(2,8,6,2,pearl);r(2,7,5,1,cream);break;
      case 'rae':
        for(let j of [-1,1]){e(j*6,-6,4,3,ink);e(j*6,-6,3,2,red);r(j*5,5,2,6,ink);}
        clock(0,1);break;
      case 'madeleine':
        e(0,-7,3,3,ink);e(0,6,3,3,ink);e(0,7,2,1,orange);e(0,0,7,7,ink);e(0,-1,6,5,gold);
        b(-9,2,19,5,orange,bright);r(-4,-4,2,5,pearl);r(3,-4,1,6,wood);break;
      case 'jocelyn':
        l(-7,5,5,-5,ink,3);b(1,-8,10,6,silver,pearl);e(-5,5,4,4,ink);e(-5,5,2,2,gold);
        for(let i=2;i<=8;i+=3)r(i,-6,1,3,ink);break;
      case 'marjorie':
        for(let q of [1,-1]){
          l(-q*8,-8,q*8,8,ink,3);l(-q*8,-8,q*7,8,silver,1);
          l(0,0,q*6,6,q===1?red:gold,4);
        }break;
      case 'kara':
        for(let j=0;j<4;j++){b(-9+j,-8+j*4,18,5,j===1?cream:wood);r(-4,-7+j*4,7,1,sand);}
        for(let [x,y] of [[-4,-3+phase],[4,3-phase]]){e(x,y,2,3,plum);r(x-1,y+4,3,1,ink);}break;
      case 'rachel':
        b(-9,-8,14,15,white);r(-7,-6,10,10,ink);b(-4,-4,14,15,white);r(-2,-2,10,10,royal);
        e(3,1,3,3,gold);r(-1,5,9,2,pool);break;
      case 'serina':
        e(0,3,6,7,ink);e(0,3,5,6,sand);
        for(let d of [-1,1]){
          e(6*d,-6,4,4,ink);e(6*d,-6,3,3,orange);
          e(4*d,7,3,3,ink);e(4*d,7,2,2,orange);
        }
        e(0,-3,7,6,ink);e(0,-3,6,5,sand);eye(-3,-5);eye(2,-5);
        e(0,-1,3,2,cream);r(-1,-2,3,2,plum);break;
      case 'michael':
        book(iris);a.text(8,10,'Q',royal);a.text(17,10,'R',wine);break;
      case 'nazanin':
        b(-9,6,19,4,wood,cream);b(-7,-3,15,7,plum);
        for(let j=0;j<5;j++)r(j*4-8,-1,2,9,ink);
        r(-10,-2,21,2,gold);r(-1,-7,3,6,white);e(0,-8,1,1+phase,gold);break;
      case 'tadeg':
        clock();l(-5,6,5+phase,-7,wine,2);e(0,0,1,1,gold);break;
      case 'joel':
        b(-10,-6,21,14,cream,pearl);l(-9,-5,0,2,wood);l(9,-5,0,2,wood);e(0,2,3,3,wine);e(0,2,2,2,red);r(-1,0,2,1,pink);break;
      case 'jami':
        e(-4,-4,6,6,ink);e(-4,-4,5,5,blue);e(-4,-4,2,2,deep);l(0,0,6,6,ink,4);l(0,0,7,7,pool,2);
        l(4,3,6,1,pool,2);l(7,6,9,4,blue,2);r(-6,-8,4,1,mist);break;
      case 'danielle':
        b(-10,-5,9,11,orange,cream);f([[-5,-4],[4,-10],[4,10],[-5,4]],ink);f([[-4,-3],[3,-8],[3,8],[-4,3]],gold);
        for(let i=0;i<3;i++)r(5+i%2*2+phase,i*6-7,3,2,cream);break;
      case 'vanessa':
        b(-7,0,16,5,wood);r(-7,4,3,6,ink);r(5,4,3,6,ink);b(-10,-3,21,5,sand,gold);
        b(-7,-7,11,6,pearl);l(5,-8,4,-2,ink,2);l(5,-7,4,-2,red);break;
      case 'tamsin':
        slip();l(-5,6,7,-6,ink,3);l(-4,6,8,-6,blue,2);l(-2,5,7,-4,mint);r(8,-6,3,3,pink);break;
      case 'chris':
        b(-10,-7,20,15,pine,lime);l(-7,-3,-3,1,pearl);l(-3,1,0,-4,pearl);l(1,2,5,2,pearl);l(1,0,5,0,pearl);
        b(0,5,11,4,cream,white);break;
      case 'jaimie':
        b(-8,-5,16,15,wood,sand);r(-6,-2,12,11,sand);b(-9,-6,18,5,sand,cream);
        for(const [x,y] of [[-3,3],[4,-8+phase]]){e(x,y,2,2,royal);l(x+1,y+1,x-2,y+5,royal,2);}break;
      case 'daniel':
        book(wine);
        for(let u of [-5,5]){e(u,-3,2,2,u<0?orange:blue);r(u-1,-1,3,4,u<0?red:teal);}
        break;
      case 'janelle':
        e(0,-3,7,7,ink);e(0,-3,6,6,red);e(0,-3,5,5,gold);r(-4,-5,3,2,cream);
        for(let j=0;j<3;j++)r(-9+j*2,3+j*2,18-j*2,2,j===1?mist:pool);break;
      case 'andy':
        b(-4,3,10,7,cream,white);
        for(let j=-2;j<2;j++){const y=j===-2?-6:j===1?-7:-9;b(j*3,y,5,13,pearl,white);}
        e(0,1,6,5,pearl);l(-5,3,-9,-2,ink,4);l(-5,2,-9,-2,pearl,3);r(-5,6,13,2,mist);break;
      case 'amelie':
        for(let j=0;j<2;j++){
          e(5*j*2-5,0,5,6,ink);e(j*10-5,0,4,5,j?pink:pool);e(j*10-5,0,2,3,royal);
        }
        l(-3,-4,3,4,pink,2);l(-3,4,3,-4,mint,2);break;
      case 'charles':
        b(-9,-4,19,14,wood,sand);b(-5,-9,11,7,gold);r(-3,-7,7,3,ink);
        for(let j of [-5,5])b(j-1,-4,4,14,plum,gold);
        r(-2,0,5,3,cream);break;
      case 'max':
        b(-10,-6,10,14,teal,pool);b(0,-6,11,14,rust,pink);
        for(let j of [-5,5]){r(j-3,-3,6,1,cream);r(j-2,-1,4,1,cream);e(j,3,2,1,gold);}break;
      case 'tracy':
        b(-10,-9,19,20,green,lime);r(-8,-7,2,16,pine);clock(1,0);break;
      case 'eva':
        b(-9,-6,19,14,cream,white);r(-7,-4,14,3,wine);
        for(let i=0;i<3;i++)r(-6,i*2+1,12,1,wood);r(1,0,1,6,silver);break;
      case 'kira':
        for(let j=0;j<=2;j++){b(-3-j*3,-7+j*5,7+j*6,7,silver,mist);r(-1-j,-5+j*5,3+j*2,2,deep);}break;
      case 'linn':
        a.text(12,2,'?',ink,4);a.text(11,1,'?',gold,4);break;
      case 'kathy':
        b(-7,1,15,9,wood);r(-6,4,11,6,plum);b(-10,-5,21,11,pearl);
        for(let j=-2;j<=2;j++)r(j*4-1,-4,2,9,pink);
        r(-9,2,19,2,rust);r(-10,-5,21,2,cream);break;
      case 'diana':
        b(-5,-3,8,14,wood);b(-10,-7,21,10,red,pink);r(-8,-5,8,6,rust);r(-7,-4,6,3,ink);
        r(3,-9,2,8,gold);r(5,-9,4,3,gold);r(-10,0,9,4,pearl);break;
      case 'jenni':
        apple(0,3,lime);e(-1,-1,4,4,lime);l(0,-3,3,-8,wood,2);e(-2,-6,4,1,green);
        r(-2,0,1,4,white);r(2,3,2,2,gold);break;
    }
    return c;
  }
  function object(a,k,x,y,n=0,scale=1){
    const phase=n%16<8?0:1,id=k+phase;
    if(!cache.has(id))cache.set(id,stamp(k,phase));
    a.d.drawImage(cache.get(id),Math.round(x-12*scale),Math.round(y-12*scale),24*scale,24*scale);
  }
  return {object};
})();
