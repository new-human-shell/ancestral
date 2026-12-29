/* The recording sits in the 200 × 200 aperture of a wooden TV cabinet.
   This backdrop never covers any part of the actual player. */
'use strict';
window.FarmSixTV=(()=>{
  function attach(host){
    const canvas=document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');host.prepend(canvas);
    const d=canvas.getContext('2d');
    function paint(){
      const w=host.clientWidth,h=host.clientHeight;
      if(w<200||h<200)return;
      canvas.width=w;canvas.height=h;
      const x=Math.floor((w-200)/2),y=Math.floor((h-200)/2);
      d.translate(x,y);
      const r=(x,y,w,h,c)=>{d.fillStyle=c;d.fillRect(x,y,w,h);};
      const ink='#17152a',wood='#8e4939',oak='#bb6847',trim='#eb9e61';
      const b=(x,y,w,h,base,light,shade)=>{
        r(x,y,w,h,shade);r(x,y,w-2,h-2,light);r(x+2,y+2,w-4,h-4,base);
      };
      const circle=(x,y,s,c)=>{
        for(let i=-s;i<=s;i+=2){
          const a=Math.round(Math.sqrt(s*s-i*i)/2)*2;
          r(x-a,y+i,2*a,2,c);
        }
      };
      r(-x,-y,w,h,'#331d30');
      // Recessed game shelves. Sparse highlights break up the book spines.
      const spines=['#98504c','#3f7290','#b78a50','#535a86','#785878','#48766b','#3b435c','#ac6d4b'];
      for(let j=0;j<5;j++){
        const top=201-58*j;
        r(-x,top-54,w,52,'#482a38');r(-x,top-54,w,10,'#301c30');
        for(let i=-18;i<18;i++){
          const u=100+i*14,v=Math.abs(47*i+j*7+31),n=32+v%7*2;
          if(v%11===0)continue;
          b(u,top-n,12,n,spines[v%8],'#927765','#25192a');
          r(u+2,top-n+6,6,4,'#edbe80');r(u+2,top-n+12,4,2,'#d39f78');
          r(u+2,top-6,6,2,ink);
        }
        b(-x,top,w,12,wood,trim,'#2c1926');
      }
      // Matched walnut sides, cream trim, recessed graphite glass.
      const side=Math.max(7,Math.min(x-2,40)),top=Math.max(4,Math.min(y-2,16));
      r(-side-6,-top+6,212+2*side,204+2*top,'#100c1f88');
      b(-side,-top,200+2*side,200+2*top,wood,trim,ink);
      b(2-side,3-top,196+2*side,194+2*top,oak,'#d38d57','#65302f');
      for(let i=2;i<200;i+=6){
        r(3-side,i,side-5,2,wood);r(202,i,side-5,2,wood);
      }
      b(-9,-10,218,220,'#3a3c50','#f2b978','#472333');
      b(-7,-8,214,216,'#252537','#171526','#787281');
      r(-3,-3,206,206,'#0a0a13');
      if(side>=28){
        for(const u of [-side+6,213]){
          const gap=side-19,c=u+Math.floor(gap/2);
          b(u-2,-5,gap+4,210,'#332939','#613732','#d6935e');
          if(side>=36){
            for(const v of [13,39]){
              circle(c,v+2,10,ink);circle(c,v,10,'#edd09c');circle(c,v,8,'#777588');
              circle(c,v,6,'#383647');r(c-1,v-8,2,7,'#ffefc8');
            }
          }
          for(let v=side>=36?59:5;v<187;v+=5){
            r(u+1,v,gap-2,3,'#1a1424');r(u+1,v+3,gap-2,1,'#74515a');
          }
          r(c-5,193,10,4,'#110f21');r(c-3,193,6,2,'#ffc561');
        }
      }
      r(-x,200+top,w,4,'#542c30');r(-x,204+top,w,4,ink);
    }
    const resize=new ResizeObserver(paint);resize.observe(host);
    return ()=>resize.disconnect();
  }
  return {attach};
})();
