/* The pencil marks are part of the grain. Both views use the same small
   piece of the rail, at different scales. No lettering font is involved. */
'use strict';
window.FarmFoosballRail=(()=>{
  let detail;
  function drawing(){
    if(detail)return detail;
    const c=document.createElement('canvas');c.width=960;c.height=320;
    const d=c.getContext('2d');
    let seed=20031023;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    d.fillStyle='#dfb37c';d.fillRect(0,0,960,320);
    for(let i=0;i<480;i++){
      const y=random()*330,x=random()*1100-350;
      d.strokeStyle=i%3?'#78442218':'#fff6c836';d.lineWidth=random()*2.4;
      d.beginPath();d.moveTo(x,y);
      d.bezierCurveTo(x+90,y-8,x+305,y+random()*16-8,x+410,y-3);d.stroke();
    }
    for(let i=0;i<9;i++){
      d.strokeStyle='#7d431f32';d.beginPath();
      d.ellipse(909,209,6+i*i*1.9,3+i*2,-.055,0,2*Math.PI);d.stroke();
    }
    d.translate(41,56);d.rotate(-.048);
    // Trace each pen lift separately. Uneven graphite pressure and skips
    // leave the wood visible through the strokes, even on the close-up.
    const path=document.createElementNS('http://www.w3.org/2000/svg','path');
    d.lineCap='round';
    function sketch(line,width=5){
      for(const part of line.split('M').slice(1)){
        path.setAttribute('d','M'+part);
        const n=path.getTotalLength();
        for(let k=0;k<3;k++){
          let p=path.getPointAtLength(0);
          for(let i=2;i<n+2;i+=2){
            const q=path.getPointAtLength(i),x=q.x+random()*2-1,y=q.y+random()*2-1;
            d.lineWidth=width*(.28+.6*random());
            d.strokeStyle='rgba(42,36,42,'+(.12+.47*random())+')';
            d.beginPath();d.moveTo(p.x,p.y);d.lineTo(x,y);d.stroke();p={x,y};
          }
        }
      }
    }
    // Joey and Chandler
    sketch('M21 19L91 15 M65 18Q59 88 43 104Q21 121 9 87 M103 49C70 42 64 105 98 93C120 86 125 42 98 53 M125 77Q172 57 148 48C119 40 109 115 156 83 M169 44Q159 117 210 48C203 101 182 163 157 130Q150 120 207 92');
    sketch('M295 53C279 22 231 83 258 96Q270 102 297 43Q284 96 302 92 M317 40L309 92Q348 12 346 64Q338 107 359 88 M399 59C356 24 344 129 381 85Q398 65 411 8Q390 96 401 97L415 87');
    sketch('M529 37C533 -3 475 32 466 76C459 118 508 103 522 79 M553 13Q531 117 537 92C576 9 570 80 571 91L583 85 M622 59C596 29 567 119 604 88L626 52Q616 102 638 90 M651 50L644 94Q691 5 678 82Q678 101 690 95 M734 58C705 30 680 109 711 92Q734 79 747 16Q717 108 748 92 M759 85Q789 -18 775 29Q744 119 787 86 M788 77C846 54 809 36 798 55Q770 122 825 84 M844 48L836 98Q859 43 880 57');
    // were here
    d.translate(133,125);
    sketch('M2 16C-6 102 27 52 32 31Q45 99 68 19 M76 50C121 29 99 6 81 27C62 62 84 86 113 56 M130 20L122 68Q144 8 169 24 M172 49C214 31 192 10 181 25Q152 86 210 57 M273 -16L250 74C289 0 290 27 286 59L296 62 M308 53Q361 28 334 23C305 14 291 95 350 54 M369 20L358 68Q381 16 397 23 M403 51Q449 33 429 22C407 7 373 94 447 55');
    sketch('M52 92Q266 72 450 87M300 88L420 91',2.5);
    d.translate(478,76);d.rotate(.08);d.scale(.63,.63);
    sketch('M43 4C6 -7 -12 67 21 62C49 61 59 -1 34 7 M82 27C58 6 33 87 80 53 M112 4Q82 78 115 53 M89 26L128 20 M149 21C178 -18 206 15 145 59L180 55 M195 11Q259 -6 206 29C255 26 214 77 190 53 M270 18C311 -17 317 15 264 62L303 57 M341 4C316 1 302 72 333 60C361 45 361 -3 340 7 M387 5C369 -2 340 62 373 60C393 61 408 6 387 5 M415 13Q473 -6 424 32C470 34 421 78 408 53',5);
    detail=c;return c;
  }
  function wood(c){
    const d=c.getContext('2d');d.save();
    d.fillStyle='#dfb37c';d.fillRect(18,26,288,18);
    for(let i=0;i<125;i++){
      d.fillStyle=i%3?'#7e421618':'#fff9bc47';
      d.fillRect(18+i*37%251,26+i*7%18,4+i*13%33,1);
    }
    d.imageSmoothingEnabled=true;d.imageSmoothingQuality='high';
    d.globalAlpha=.54;d.drawImage(drawing(),119,26,54,18);
    d.restore();
  }
  function attach(root,change){
    const b=document.createElement('button');
    b.type='button';b.className='foosball-rail';
    function show(zoom){
      b.setAttribute('aria-expanded',String(zoom));
      b.setAttribute('aria-label',zoom?'Joey and Chandler were here · Oct 23 2003. Zoom out':'Look closely at the marks in the wood');
      b.style.backgroundImage=zoom?'url('+drawing().toDataURL()+')':'';
    }
    b.onclick=()=>{const zoom=b.getAttribute('aria-expanded')!=='true';show(zoom);change?.(zoom);};
    show(false);root.append(b);
  }
  return {wood,attach};
})();
