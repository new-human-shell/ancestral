/* Long Leaf Mall street elevation. Draw the lettering on the pixel grid so the
   name remains the same on the phone, the atlas and the browser. */
'use strict';
window.FarmLongLeaf=(()=>{
  const glyph={
    H:[99,34,34,62,34,34,99],a:[0,0,14,1,15,17,15],r:[0,0,23,25,16,16,24],
    i:[2,0,6,2,2,2,7],s:[0,0,15,16,14,1,30],T:[63,45,12,12,12,12,30],
    e:[0,0,14,17,31,16,15],t:[0,4,15,4,4,5,2]
  };
  function front(a,x,y,t){
    const {r,e,box,f,line,text}=a,ink='#382d36',milk='#fff7da',pine='#0c5545',shadow='#68373a';
    const brick=(u,v,w,h)=>{
      box(u,v,w,h,'#a7533b',ink);
      for(let j=2;j<h-2;j+=3){
        r(u+1,v+j,w-2,1,'#bd6b48');
        for(let i=j%2?1:4;i<w-4;i+=7)r(u+i,v+j+1,1,2,'#8c4439');
      }
    };
    e(x,y-3,57,7,'#24263c52');brick(x-55,y-48,110,43);
    for(const i of [-54,31]){
      box(x+i,y-29,23,21,pine,ink);
      for(let j=0;j<3;j++){
        r(x+i+2+7*j,y-27,5,16,t.night?'#ffcf79':'#7fb0b2');
        r(x+i+2+7*j,y-21,5,2,'#d0daab');
      }
      r(x+i-1,y-48,25,3,milk);r(x+i-1,y-45,25,2,ink);
      f([[x+i,y-35],[x+i+23,y-35],[x+i+25,y-27],[x+i-2,y-27]],pine);
      r(x+i-2,y-27,27,2,'#578455');
    }
    brick(x-34,y-69,68,64);
    for(let j=-27;j<28;j+=8)box(x+j,y-64,8,13,t.night?'#e6a862':'#527b85',ink);
    f([[x-40,y-66],[x-25,y-78],[x+25,y-78],[x+40,y-66]],ink);
    for(let j=0;j<9;j++)r(x-25-j,y-77+j,51+j*2,1,['#23645c','#184941','#205049'][j%3]);
    r(x-38,y-68,76,3,milk);
    for(const i of [-34,29]){
      r(x+i,y-65,5,59,'#d3996e');r(x+i,y-65,2,59,'#ffdea1');
      r(x+i-1,y-12,7,7,shadow);r(x+i-1,y-13,7,2,milk);
    }
    brick(x-45,y-53,90,21);
    let u=x-32;
    for(const ch of 'HarrisTeeter'){
      const rows=glyph[ch],w=Math.max(...rows).toString(2).length;
      for(let j=0;j<7;j++)for(let i=0;i<w;i++)if(rows[j]&(1<<i)){
        r(u+w-1-i,y-49+j,1,2,shadow);r(u+w-1-i,y-50+j,1,1,milk);
      }
      u+=w+1;
    }
    box(x-32,y-42,65,9,pine,ink);text(x,y-40,'LONG LEAF MALL',milk);
    // Green produce basket, red fruit, yellow loaf and leafy greens.
    for(let j=0;j<8;j++)r(x-42+Math.floor(j/3),y-45+j,9-Math.floor(j/3)*2,1,pine);
    line(x-42,y-46,x-34,y-46,milk);line(x-40,y-46,x-37,y-51,'#ffc751',2);
    e(x-36,y-48,2,2,'#98bf46');e(x-40,y-47,2,2,'#e7443d');
    box(x-26,y-32,52,27,ink);
    for(const i of [-24,-11,1,13]){
      box(x+i,y-30,11,24,t.night?'#ffda83':'#5f999e',pine);
      line(x+i+1,y-20,x+i+8,y-28,'#c9e2cf');
      r(x+i+1,y-15,9,2,'#ffeac3');
    }
    r(x-1,y-30,2,24,ink);r(x-13,y-6,26,3,'#aba794');r(x-11,y-4,22,2,pine);
    for(const i of [-30,28]){r(x+i,y-12,3,11,ink);r(x+i,y-12,2,9,'#ffcc59');}
    for(const i of [-49,39]){
      box(x+i,y-11,11,6,'#9c6750',ink);for(let j=0;j<3;j++)e(x+i+2+3*j,y-11,2,2,['#e8ac40','#e45637','#8ebb39'][j]);
    }
  }
  return {front};
})();
