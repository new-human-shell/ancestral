/* Luna's travel tablet. The seated three-year-old sprite's chin ends
   three pixels above the seat, so the white bezel starts just below it. */
'use strict';
window.FarmReturnPixel=(()=>{
  const letters=[['25755','#ff99ab'],['65656','#ffdc61'],['34443','#91ffd4']];
  function draw(d,x,y,clock,app){
    const ink='#242139',white='#fffdf6',rim='#c2d0de';
    const r=(u,v,w,h,color)=>{d.fillStyle=color;d.fillRect(x+u,y+v,w,h);};
    d.save();
    // Rounded porcelain shell, a cool lower edge and a pinhole camera.
    r(-7,-2,14,11,ink);r(-9,0,18,7,ink);r(-8,-1,16,9,ink);
    r(-7,-1,14,9,white);r(-8,0,16,7,white);
    r(-7,7,14,1,rim);r(0,-1,1,1,'#7c8294');
    r(-6,0,12,7,'#272052');
    if(app==='abc'){
      // The same three block letters as the ABC House icon, one hopping.
      const beat=Math.floor(clock*3)%6;
      letters.forEach(([rows,color],i)=>{
        const top=beat===i*2?0:1;
        for(let j=0;j<5;j++)for(let k=0;k<3;k++)
          if(rows[j]&(4>>k))r(-6+i*4+k,top+j,1,1,color);
      });
    }else{
      // LuTube's play mark over a moving sky and a tiny playback bar.
      r(-6,0,12,5,'#5875cc');r(-6,3,12,2,'#6ed9e7');
      const cloud=Math.floor(clock*3)%10-5;
      r(cloud,1,2,1,'#e1f4ff');
      r(-2,0,1,5,'#ffdc67');r(-1,1,2,3,'#ffdc67');r(1,2,1,1,'#ffdc67');
      r(-6,6,12,1,'#716397');r(-6,6,1+Math.floor(clock*2)%12,1,'#ffdc67');
    }
    // Both thumbs curl around the glass. A little tap from the right.
    const tap=clock%4<.25?1:0;
    for(const left of [true,false]){
      const u=left?-10:6-tap;
      r(u,1,4,4,'#683647');r(u+1,1,2,3,'#f3be98');
      r(u+(left?2:0),1,2,2,'#ffdab0');
    }
    d.restore();
  }
  return {draw};
})();
