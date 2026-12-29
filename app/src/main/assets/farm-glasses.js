/* Render-only costumes for the people walking around town. All drawing
   stays on the original 24 × 32 foot grid, including steps and turns. */
'use strict';
window.FarmGlasses=(()=>{
  const modes=['skeletons','robots','zombies','binary'];
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const ink='#201a35',shadow='#4c496d',fog='#aaabc4',ivory='#fff8cf',white='#fffef1',
    ocean='#28628a',sky='#61bcce',ice='#bff7e5',ember='#e76429',gold='#ffdb55',
    plum='#683e81',violet='#aa70ba',moss='#377652',leaf='#86c561',lime='#c4ec85';
  function canvas(h=32){
    const c=document.createElement('canvas');c.width=24;c.height=h;
    c.setAttribute('aria-hidden','true');return c;
  }
  function brush(c){
    const d=c.getContext('2d');d.imageSmoothingEnabled=false;
    const r=(x,y,w,h,col)=>{d.fillStyle=col;d.fillRect(x,y,w,h);};
    const box=(x,y,w,h,col)=>{r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,col);};
    return {d,r,box};
  }
  function icon(){
    const c=canvas(24),{r}=brush(c);
    for(const x of [3,14]){
      r(x-1,7,9,9,ink);r(x,15,7,2,ink);r(x,9,7,6,ocean);
      r(x+1,9,6,5,sky);r(x+1,9,2,3,ice);r(x+3,9,2,1,white);
      r(x+5,12,2,3,ocean);r(x+1,15,5,1,shadow);
    }
    r(1,7,22,2,ink);r(10,10,4,1,ink);r(1,9,1,2,ink);r(22,9,1,2,ink);
    r(2,7,7,1,shadow);r(14,7,7,1,shadow);
    return c;
  }
  // A shared scrolling texture, masked by each actor's actual outline.
  // No pixel reads or new canvases per tick, even on a crowded street.
  const drops=new WeakMap();
  let sheet,lastTick=-1;
  function binary(src,tick){
    let item=drops.get(src);
    if(!item){item={canvas:canvas(),tick:-1};drops.set(src,item);}
    if(item.tick===tick)return item.canvas;
    if(!sheet)sheet=canvas();
    if(lastTick!==tick){
      const {r}=brush(sheet);
      r(0,0,24,32,'#041e1c');
      for(let col=0;col<6;col++){
        const s=tick*(col%3+1)+col*13;
        for(let i=0;i<6;i++){
          const x=col*4,y=(s+36-i*6)%36-4;
          const color=['#ceffc2','#78ff86','#3ee478','#22b767','#198957','#11533f'][i];
          if((i+col+Math.floor(s/36))%3===0){
            r(x+1,y,1,5,color);r(x,y+1,1,1,color);r(x,y+4,3,1,color);
          }else{
            r(x,y,3,5,color);r(x+1,y+1,1,3,'#041e1c');
          }
        }
      }
      lastTick=tick;
    }
    const d=item.canvas.getContext('2d');
    d.clearRect(0,0,24,32);d.drawImage(src,0,0,24,32);
    d.globalCompositeOperation='source-in';d.drawImage(sheet,0,0);
    d.globalCompositeOperation='source-over';item.tick=tick;return item.canvas;
  }
  function skull({r,box},side,back,phase){
    // Rounded crown and a little row of teeth.
    r(7,2,10,14,ink);r(5,4,14,10,ink);r(4,6,16,6,ink);
    r(7,3,10,11,fog);r(6,5,12,8,fog);r(5,6,14,6,fog);
    r(7,3,8,9,ivory);r(6,5,11,6,ivory);r(8,4,5,1,white);r(7,5,2,1,white);
    if(back){r(7,12,10,2,shadow);r(9,12,6,2,fog);return;}
    const dx=side?2:0;
    box(8+dx,12,8,5,ivory);
    for(const x of (side?[14]:[7,13])){
      r(x,7,4,4,ink);r(x+1,11,2,1,shadow);
      r(x+(phase===1?2:1),9,1,1,phase===3?ocean:sky);
    }
    r(side?18:11,11,2,2,ink);
    for(const x of [10,12,14])r(x+dx,14,1,2,shadow);
  }
  function robot({r,box},side,back,phase){
    r(11,1,2,5,ink);box(10,0,4,4,phase%2?gold:ember);
    box(3,7,18,7,ember);box(4,4,16,12,ocean);
    r(5,5,13,8,sky);r(6,5,10,1,ice);r(5,6,1,4,ice);
    if(back){
      box(8,7,8,6,ocean);
      r(9,8,6,1,sky);r(9,10,6,1,sky);r(7,13,2,1,gold);return;
    }
    const x=side?12:6;
    r(x,7,18-x+1,6,ink);r(x+1,8,17-x,1,shadow);
    for(const u of (side?[15]:[8,14]))r(u+(phase===2?1:0),9,2,2,phase===3?white:gold);
    if(side)box(5,8,5,5,ember);
    r(side?13:9,13,6,1,ice);
  }
  function zombie({r,box},side,back,phase){
    const dx=side?2:0;
    box(5,4,14,11,moss);box(4,8,16,5,moss);box(7+dx,7,10,10,moss);
    r(6,5,11,7,leaf);r(8+dx,10,8,5,leaf);r(9,5,7,1,lime);
    r(6,2,10,3,ink);r(4,4,5,4,ink);r(8,1,3,3,ink);r(12,2,2,4,ink);
    r(6,3,4,1,plum);r(8,2,2,1,violet);r(7,4,1,2,shadow);
    if(back){r(6,5,12,7,ink);r(8,11,5,2,ink);r(12,7,5,1,plum);return;}
    const x=side?14:7;
    box(x,7,5,5,ivory);
    r(x+2+(phase===1?1:0),9,1,2,ink);
    if(!side){r(14,8,3,3,moss);r(14,9,3,1,ink);r(15,8,1,1,ink);}
    r(10+dx,13,6,phase===2?3:2,ink);r(11+dx,13,1,1,ivory);r(14+dx,13,1,1,ivory);
    r(7+dx,12,2,1,moss);
    if(side){r(18,11,2,2,ink);r(6,10,2,2,lime);}
  }
  const heads={skeletons:skull,robots:robot,zombies:zombie};
  const sheets=new Map();
  function costume(mode,face,pose,phase,offset){
    const key=mode+face+pose+phase+':'+offset;
    if(sheets.has(key))return sheets.get(key);
    const c=canvas(),pens=brush(c),{d,r,box}=pens;
    const bone=mode==='skeletons',bot=mode==='robots',side=face==='left'||face==='right',back=face==='up';
    if(face==='left'){d.translate(24,0);d.scale(-1,1);}
    if(offset>0){d.translate(2,offset);d.scale(20/24,(32-offset)/32);}
    const step=[0,-1,0,1,0][pose]||0;
    const bob=(pose===2||pose===4)?-1:0;
    for(const k of [-1,1]){
      const x=side?10+k*(1+step*3):10+k*3;
      const lift=k*step>0?2:0;
      box(x,22,4,9-lift,bone?ivory:bot?ocean:plum);
      r(x+1,26,2,1,bone?fog:bot?gold:violet);
      box(x-(side?0:1),28-lift,6,4,bone?fog:shadow);
      r(x,29-lift,3,1,bone?ivory:bot?sky:plum);
    }
    d.translate(0,bob);
    if(bone){
      box(7,15,10,11,shadow);r(11,15,2,10,ivory);
      for(const y of [17,20,23]){r(8,y,8,1,ivory);r(8,y+1,1,1,fog);r(15,y+1,1,1,fog);}
    }else{
      box(7,15,10,11,bot?ocean:plum);r(8,16,6,7,bot?sky:violet);
      if(bot){
        box(9,17,6,5,shadow);r(10+phase,18,2,2,gold);
        r(8,23,8,1,ink);r(11,23,2,1,ember);
      }else{
        r(10,16,4,2,moss);r(11,18,2,1,leaf);r(11,20,1,4,plum);
        r(9,23,1,2,shadow);r(13,24,2,1,shadow);
      }
    }
    for(const k of (side?[-1]:[-1,1])){
      const dx=side?step*2:0,x=side?8:(k<0?4:16),sway=k*step;
      const reach=!bot&&!bone;
      const y=reach?18+(phase%2):22+sway;
      box(x,16,4,reach?6:8+sway,bone?ivory:bot?sky:plum);
      if(reach&&side){box(x+1,y-1,11,4,leaf);box(18,y-2,4,5,lime);}
      else{
        if(side&&dx)box(x+dx/2,19,4,5,bone?ivory:bot?sky:plum);
        box(x+dx,y,4,4,bone?fog:bot?ember:leaf);
        r(x+dx+1,y+1,2,1,bone?ivory:bot?gold:lime);
      }
    }
    heads[mode](pens,side,back,phase);
    sheets.set(key,c);return c;
  }
  function frame(src,actor,pose,time,offset){
    const mode=FarmKit.option('glasses'),seconds=still.matches?0:time;
    if(mode==='binary')return binary(src,Math.floor(seconds*8));
    const phase=Math.floor(seconds*3+(actor.seat||0))%4;
    return costume(mode,actor.face||'down',pose,phase,Math.max(0,Math.min(offset,13)));
  }
  function preview(mode){
    const c=canvas(),src=costume(mode==='binary'?'robots':mode,'down',0,0,0);
    c.getContext('2d').drawImage(mode==='binary'?binary(src,4):src,0,0);
    return c;
  }
  return {modes,icon,frame,preview};
})();
