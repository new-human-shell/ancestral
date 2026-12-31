/* Mark and Susie's Christmas display. Bake the bulbs onto the finished
   night scene, so the blue wash dims the house but not the lights. */
'use strict';
window.FarmWilmingtonLights=(()=>{
  const pink='#ff3975',red='#ff4140',gold='#ffb348',ice='#8eefff',mint='#3dffba',
    warm='#fff2bb',white='#fffef4',bulbs=[red,pink,gold,red,mint,pink,ice,red,warm];
  function kit({d,r,e,line},small){
    // Soft reflected light on the siding behind sharp, pixel-sized bulbs.
    function glow(x,y,radius,color,alpha){
      const g=d.createRadialGradient(x,y,0,x,y,radius);
      g.addColorStop(0,color+alpha);g.addColorStop(1,color+'00');
      r(x-radius,y-radius,2*radius,2*radius,g);
    }
    function bulb(x,y,c,star=false){
      if(small){
        glow(x,y,3,c,'bc');r(x,y,1,2,c);r(x,y,1,1,star?white:c);
      }else{
        glow(x,y,6,c,'aa');e(x,y,1,1,c);
        if(star){r(x-2,y,5,1,white);r(x,y-2,1,5,white);}
        r(x,y,1,1,white);
      }
    }
    // The top string traces the peak. Icicles hang vertically, even on
    // the two sloping runs, with an irregular line of white tips.
    function strand(points){
      let i=0;
      for(let j=1;j<points.length;j++){
        const [x,y]=points[j-1],[u,v]=points[j];
        const count=Math.round(Math.hypot(u-x,v-y)/(small?3:5));
        line(x,y,u,v,'#ff657d99');
        for(let k=j===1?0:1;k<=count;k++,i++){
          const a=Math.round(x+(u-x)*k/count),b=Math.round(y+(v-y)*k/count);
          const n=FarmArt.noise(i,y),drop=small?2+n%2:4+n%6;
          glow(a,b,small?6:15,i%4?pink:gold,'37');
          r(a,b+1,1,drop,'#fff0da64');
          if(!small&&drop>=7)r(a,b+4,1,2,ice);
          if(!small||i%2===0)bulb(a,b+drop,n%3?warm:ice,n%11===1);
          bulb(a,b,bulbs[i%bulbs.length],i%9===1);
        }
      }
    }
    return {glow,bulb,strand};
  }
  function yard(a,hasPalm){
    const {glow,bulb,strand}=kit(a,false);
    strand([[292,374],[366,374],[406,340],[446,374],[554,374]]);
    strand([[194,412],[324,412]]);
    strand([[311,430],[hasPalm?565:611,430]]);
    if(hasPalm)strand([[597,430],[611,430]]);
    // Lit dormer, porch lamps, and the window behind the rocking chairs.
    for(const [x,y] of [[254,381],[493,454],[379,449],[434,449]]){
      glow(x,y,31,gold,'56');glow(x,y,13,warm,'73');
    }
    for(const x of [379,434])bulb(x,449,gold);
    glow(406,452,20,warm,'33');
    for(const x of [381,432])glow(x,523,18,gold,'48');
    // The little white tree and two net-lit shrubs left of the steps.
    glow(348,514,37,gold,'69');
    a.line(333,528,333,501,'#f9deb8');
    for(let i=0;i<5;i++)bulb(333,526-i*4,i%2?ice:warm);
    for(const [dx,dy] of [[-9,0],[-8,-6],[-4,-10],[1,-11],[6,-8],[10,-3],[8,2]]){
      const x=333+dx,y=506+dy;
      a.line(333,510,x,y,'#e3c5a4');
      bulb(x,y,dx%2?ice:warm,dx===-4||dx===8);
      bulb(333+Math.round(dx*.55),506+Math.round(dy*.5),warm);
    }
    for(const x of [355,369]){
      glow(x,523,16,gold,'66');
      for(let j=0;j<3;j++)for(let i=0;i<3;i++){
        const offset=FarmArt.noise(x+i,j)%3-1;
        bulb(x-5+i*5+j%2,518+j*4+Math.abs(i-1)*2+offset,(i+j)%2?gold:warm);
      }
    }
    if(!hasPalm)return;
    // White lights spiral up the leaning trunk. Green and turquoise tips
    // follow the fans, leaving the darker fronds visible between them.
    glow(574,530,22,gold,'76');
    for(let i=0;i<=60;i+=6){
      const x=574+Math.round(i*8/79),y=528-i;
      a.line(x-4,y,x+4,y-4,'#fff2d9');
      bulb(x-4,y,ice);bulb(x,y-2,warm,i%24===6);bulb(x+4,y-4,warm);
    }
    glow(582,451,35,mint,'47');
    for(const [dx,dy] of [[-22,11],[-24,-2],[-14,-13],[1,-19],[15,-14],[23,0],[21,13],[9,20],[-7,21]]){
      for(let i=1;i<=4;i++){
        const x=582+Math.round(dx*i/4),y=451+Math.round(dy*i/4)-[0,2,4,3,0][i];
        bulb(x,y,i%3?mint:ice,i===4&&dy>0);
      }
    }
    bulb(582,452,warm,true);
  }
  function street(a,x,y){
    const {glow,bulb,strand}=kit(a,true);
    strand([[x-27,y-52],[x-12,y-52],[x,y-63],[x+12,y-52],[x+39,y-52]]);
    strand([[x-49,y-33],[x-24,y-33]]);
    strand([[x-22,y-28],[x+24,y-28]]);
    strand([[x+42,y-28],[x+48,y-28]]);
    glow(x-39,y-42,9,gold,'90');
    for(const dx of [-8,8]){glow(x+dx,y-20,7,gold,'81');bulb(x+dx,y-20,warm,true);}
    glow(x-16,y-5,10,gold,'73');
    for(const [u,v] of [[-20,-11],[-18,-13],[-16,-10],[-18,-8],[-18,-5],[-14,-5],[-12,-4],[-10,-5]])
      bulb(x+u,y+v,warm,true);
    for(let j=0;j<20;j+=2)bulb(x+32+j%4,y-4-j,j%4?ice:warm,true);
    glow(x+33,y-28,10,mint,'79');
    for(const side of [-1,1])for(let i=0;i<4;i++){
      bulb(x+33+side*(2+i*2),y-31+i%2,mint);
      bulb(x+33+side*(1+i*2),y-27+i,i%2?mint:ice);
    }
  }
  return {yard,street};
})();
