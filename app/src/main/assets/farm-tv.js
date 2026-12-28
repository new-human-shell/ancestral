/* Close-ups between the establishing shots on the 40 × 22 bedroom TV.
   All coordinates are local to the glass, including on the scrolling shots. */
'use strict';
window.FarmTV=(()=>{
  const white='#fffbe6',ink='#211637',gold='#ffd449';
  function reef(r,e,t){
    const tick=Math.floor(t*7);
    r(0,0,40,22,'#17bddc');r(0,5,40,11,'#0aa1cf');r(0,11,40,7,'#1469aa');
    for(let y=0;y<4;y++)for(let x=0;x<3;x++)r(6+11*x-2*y,y,4,1,'#61e8ea');
    for(const x of [2,20,36]){
      const k=Math.round(Math.sin(t*3+x));
      r(x,10,2,8,'#126870');r(x-1+k,7,2,6,'#1dba91');r(x+1,12,2,3,'#61ce55');
    }
    r(0,17,40,5,'#f6b864');r(0,17,40,2,'#ffefae');
    e(11,18,8,1,'#d69058');e(29,19,6,1,'#d69058');
    // A square of porous gold sponge with two chimneys blowing bubble rings.
    for(const [x,y] of [[6,5],[12,3]]){
      r(x,y,4,6,'#e59822');r(x,y,3,6,gold);
      r(x,y,4,1,'#fff383');r(x+1,y,2,1,'#bb5d25');
    }
    r(5,7,12,12,'#c67226');r(5,7,11,11,gold);r(5,7,11,1,'#fff488');r(5,8,1,9,'#ffeb80');
    for(const [x,y,w] of [[6,9,2],[12,8,1],[14,10,1],[10,11,2],[7,13,1],[13,15,2],[9,16,1]]){
      r(x,y+1,w,w,'#ffee88');r(x,y,w,w,'#ed9515');
    }
    // The tide lifts a five-armed sea star off the sand.
    const y=12-Math.round(4*Math.abs(Math.sin(t*1.9))),x=29+Math.round(Math.cos(t*1.9)*2);
    for(const [i,w] of [1,1,3,3,5,15,13,11,9,9].entries()){
      const h=w>>1;
      r(x-h,y+i-6,w,1,'#b02264');
      r(x-h+(h?1:0),y+i-6,Math.max(1,w-2),1,'#ff679f');
    }
    for(let i=0;i<3;i++)for(const d of [-1,1]){
      const a=x+(2+i)*d;
      r(a-1,y+4+i,3,1,'#b02264');r(a-1,y+4+i,2,1,'#ff679f');
    }
    for(const [a,b] of [[0,-4],[3,-1],[-4,-1],[2,3],[-2,3],[0,1]])r(x+a,y+b,1,1,'#fff2bb');
    for(let i=0;i<6;i++){
      const cx=[7,14,22,37,3,19][i],cy=[5,3,15,12,10,9][i]-(tick+3*i)%16;
      if(cy>0){e(cx,cy,1,1,'#97edff');r(cx,cy,1,1,'#169fd6');r(cx,cy-1,1,1,white);}
    }
  }
  const skaters=[
    ['#983758','#ffd148','#f4b183'],['#137077','#ff9551','#ab614b'],
    ['#8859c7','#85ebef','#ffd39a'],['#dd4562','#fff0bd','#a76546'],
    ['#2058aa','#ef83b9','#e8a27a']
  ];
  function snow(r,e,t){
    r(0,0,40,22,'#98ddf9');
    for(let i=0;i<12;i++)for(const x of [4,19,36]){
      const y=i+(x===19?0:3);
      const left=Math.max(x-i,0),right=Math.min(x+i,39);
      r(left,y,right-left+1,1,i<3?'#fffdfb':'#857198');
      if(i>3)r(x,y,right-x+1,1,'#aa8bb2');
    }
    r(0,12,40,10,'#fffcff');
    for(let i=0;i<4;i++){
      const x=(i*12+45-Math.floor(t*4))%48-4;
      for(let j=0;j<8;j++){
        const w=j>>1,a=Math.max(0,x-w),b=Math.min(40,x+w+1);
        if(b>a)r(a,5+j,b-a,1,j%3?'#287262':'#dfedf7');
      }
    }
    const tick=Math.floor(t*5);
    // Cut-paper parade. Alternate the boots, shift the knees, trail the scarves.
    for(let i=0;i<5;i++){
      const [coat,trim,skin]=skaters[i],x=5+i*7+Math.round(Math.sin(t*2+i)*.7);
      const step=(tick+i)%4,base=18+(i%2)*2,y=base-9-(step%2);
      e(x,base,3,1,'#c2cfe2');
      for(const d of [-1,1])r(x-1+(step%2?1:2)*d,base-1-(step===1+d?1:0),3,2,ink);
      r(x-2,y+4,5,5,coat);r(x-3,y+6,7,2,coat);r(x+2,y+7,2,1,trim);r(x,y+7,1,1,white);
      r(x-3,y+5,7,1,trim);r(x-4,y+4+step%2,2,1,trim);
      e(x,y+2,3,2,skin);r(x-3,y+2,1,2,ink);r(x,y+2,1,1,ink);r(x+2,y+2,1,1,ink);
      r(x+1,y+4,1,1,'#943d4b');
      if(i===0||i===4){
        e(x,y-1,3,2,coat);r(x-3,y,7,1,trim);
        for(const d of [-2,2])r(x+d-1,y-4,2,2,coat);
      }else if(i===1){
        r(x-3,y-2,6,3,trim);r(x-3,y,7,1,coat);r(x-3,y+1,2,3,coat);
      }else if(i===2){
        e(x-1,y-1,3,2,trim);r(x-3,y,7,1,coat);r(x+1,y-3,1,1,coat);
      }else{
        r(x-2,y-2,5,3,ink);r(x-3,y,7,1,ink);r(x-3,y-1,7,1,trim);r(x-3,y+1,2,3,trim);
      }
    }
    for(let i=0;i<19;i++)r((i*13+Math.floor(t*3))%40,(i*7+tick)%18,1,1,'#fff');
  }
  function school(r,e,t){
    const tick=Math.floor(t*6);
    r(0,0,40,22,'#231d4f');
    // The arched window, the moon and the candles hovering above the desks.
    e(20,9,8,8,'#b25242');e(20,9,7,7,'#5650a5');e(22,6,3,3,white);
    r(19,2,1,14,ink);r(13,9,15,1,ink);r(11,15,19,2,'#a15245');
    for(const x of [2,10,29,37]){
      const y=1+Math.round(Math.cos(t*3+x));
      r(x,y,1,1,white);r(x-1,y+1,3,1,gold);r(x,y+2,1,3,'#ffdfad');
    }
    // A pair of students practising a levitation charm.
    for(const i of [0,1]){
      const x=i?33:6,y=11+Math.round(Math.sin(t*2+i*3)),skin=i?'#b96c4c':'#fbc697';
      const hair=i?'#371e42':'#62ccbc',suit=i?'#247575':'#94449b';
      r(x-5,y+4,11,16-y,suit);
      for(let j=0;j<4;j++)r(x-3+j,y+4+j,7-j*2,1,white);
      r(x,y+5,1,4,gold);r(x-1,y+8,3,1,gold);
      e(x,y,5,5,ink);r(x-4,y-3,9,6,skin);r(x-3,y+3,7,1,skin);r(x-2,y+4,5,1,skin);
      if(i){
        for(const k of [-3,3]){e(x+k,y-4,2,2,hair);r(x+k-1,y-3,3,1,gold);}
        r(x-4,y-3,9,1,hair);r(x,y-2,5,1,hair);
        for(const k of [-2,2]){r(x+k-1,y,2,2,ink);r(x+k,y,1,1,white);}
      }else{
        r(x-4,y-4,8,2,hair);r(x-4,y-2,4,1,hair);r(x+3,y-2,2,2,hair);
        r(x-2,y-5,4,1,'#b0f5d1');r(x-3,y,7,1,ink);
        for(const k of [-2,2]){
          e(x+k,y,2,2,ink);e(x+k,y,1,1,'#bbf3ff');
          r(x+k,y,1,1,ink);r(x+k-1,y-1,1,1,white);
        }
      }
      r(x-1,y+2,2,1,'#8f2948');
      const d=i?-1:1;
      for(let a=0;a<6;a++)r(x+d*(5+a),17-a,1,2,'#df8748');
      r(x+5*d-1,17,3,2,skin);
      r(x+10*d,11,1,2,(tick+i)%2?gold:white);
    }
    r(0,20,40,2,'#713747');r(0,20,40,1,'#bc6944');
    const h=11+Math.round(Math.cos(t*2)*5);
    for(let j=0;j<4;j++){
      const rise=j<2?1:0;
      for(const x of [16+j,23-j]){
        r(x,h-rise,1,4,'#bb395c');r(x,h-1-rise,1,3,white);
        if(j%2)r(x,h-rise,1,1,'#bd846a');
      }
    }
    for(let j=0;j<7;j++){
      const x=13+(j*5+tick)%14,y=2+(j*9+17-tick%17)%17;
      if(j===tick%7){r(x-1,y,3,1,gold);r(x,y-1,1,3,gold);}
      r(x,y,1,1,white);
    }
  }
  return [reef,snow,school];
})();
