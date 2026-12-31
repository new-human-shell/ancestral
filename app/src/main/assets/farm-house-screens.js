/* House screens share a clock, so walking away and returning doesn't restart a shot.
   TV and tablet use the same illustrated frames as the close-up viewer. */
'use strict';
window.FarmHouseScreens=(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let start;
  function paint(d,kind,x,y,w,h,level){
    const now=performance.now()/1000;
    if(start===undefined)start=now;
    const t=reduced.matches?0:now-start;
    const earlier=kind==='aristocats',second=earlier&&t%8>5.2;
    const id=earlier?(second?'waltz':'aristocats'):kind==='tv'?'broadcast':'peppa-show';
    const img=FarmLoftArt.get(id,level||(w>500?3:w>250?2:1));
    d.save();
    d.imageSmoothingEnabled=false;
    d.fillStyle='#9bdbff24';d.fillRect(x-2,y-1,w+4,h+3);
    // The title and tablet gently move. The earlier movie cycles through two shots.
    const q=earlier?(second?1-(t%8-5.2)/2.8:(t%8)/5.2):(1-Math.cos(t*(kind==='tv'?.85:2)))/2;
    const z=q*(earlier?.084:.05),u=img.width,v=img.height;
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
