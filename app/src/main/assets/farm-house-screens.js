/* House screens share a clock, so walking away and returning doesn't restart a shot.
   These are the supplied stills on the actual screens, not a streaming player. */
'use strict';
window.FarmHouseScreens=(()=>{
  const pictures={},reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let start;
  function frame(name){
    if(!pictures[name]){
      const img=new Image();img.src='art/scarborough/'+name+'.webp';pictures[name]=img;
    }
    return pictures[name];
  }
  function paint(d,kind,x,y,w,h){
    const now=performance.now()/1000;
    if(start===undefined)start=now;
    const t=reduced.matches?0:now-start;
    const earlier=kind==='aristocats',second=earlier&&t%8>5.2;
    const img=frame(earlier?(second?'dance':'doorway'):kind==='tv'?'babe':'pigs');
    if(!img.naturalWidth){
      // First frame while the local title card decodes.
      if(kind==='tv'){
        d.save();d.fillStyle='#a5170d';d.fillRect(x,y,w,h);
        d.fillStyle='#ffe49d';d.font='italic bold '+Math.round(h*.62)+'px serif';
        d.textBaseline='middle';d.textAlign='center';d.fillText('Babe',x+w/2,y+h/2,w*.84);d.restore();
      }
      return;
    }
    d.save();
    d.imageSmoothingEnabled=w<img.naturalWidth;
    d.fillStyle='#9bdbff24';d.fillRect(x-2,y-1,w+4,h+3);
    // The title and tablet gently move. The earlier movie cycles through two shots.
    const q=earlier?(second?1-(t%8-5.2)/2.8:(t%8)/5.2):(1-Math.cos(t*(kind==='tv'?.85:2)))/2;
    const z=q*(earlier?.084:.05),u=img.naturalWidth,v=img.naturalHeight;
    d.drawImage(img,u*z*.55,v*z*.64,u*(1-z),v*(1-z),x,y,w,h);
    d.fillStyle='#28093c17';
    for(let j=1;j<h;j+=Math.max(2,Math.floor(h/120)))d.fillRect(x,y+j,w,1);
    if(!reduced.matches){
      d.fillStyle='#fffcff12';d.fillRect(x,y+Math.floor(t*17)%h,w,1);
    }
    d.restore();
  }
  return {paint};
})();
