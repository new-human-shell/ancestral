/* East end of Head. Extend the hall in place so old saves, the elevator
   and the route to the street all keep their original coordinates. */
'use strict';
window.FarmStrokeWard=(()=>{
  const ink='#273046',navy='#214455',teal='#216463',mint='#8dd6b6',cream='#fff9d7',
    gold='#ffcc62',wood='#915339',amber='#d68646',rose='#e46159',shadow='#37425c42';
  function extend(map,f,time,names,add){
    const start=map.w,spacing=90,width=spacing*(names.length-1)+8,layer=document.createElement('canvas');
    layer.width=width;layer.height=map.h;
    const {d,r,box,e,line,text}=FarmPlacesArt.kit(layer);
    r(0,0,width,75,'#f4d8ac');r(0,0,width,6,wood);r(0,1,width,2,gold);
    r(0,54,width,21,teal);r(0,55,width,3,mint);r(0,71,width,4,navy);
    for(let j=0;j<11;j++)for(let x=0;x<width;x+=20){
      const y=74+13*j;
      r(x,y,20,13,'#bba480');r(x,y,19,12,(x/20+j)%2?'#efdeb6':'#e5d6aa');r(x,y,19,1,cream);
    }
    // Keep a clear corridor and a continuous stripe back to the lift.
    r(0,134,width,19,teal);r(0,136,width,15,mint);r(0,138,width,11,'#e1eac3');
    r(width-8,0,8,214,navy);
    for(let i=1;i<names.length;i++){
      const x=(i-1)*spacing+45,c=[null,mint,'#aba0e7','#86c3ff','#ffac73','#fa90a8','#caa7df'][i];
      const dusk=time.night||i===2;
      box(x-39,9,78,49,navy,ink,gold);
      for(let j=0;j<4;j++)r(x-37,11+j*11,74,11,(dusk?['#323363','#444d80','#645c96','#a88392']:['#73c3d9','#9fdde6','#bfedf2','#ffebbe'])[j]);
      e(x+21,23,7,7,cream);if(dusk)e(x+18,21,6,6,'#444d80');
      for(let j=0;j<12;j++){
        const u=x-36+j*6,h=4+FarmArt.noise(u,i)%13;
        r(u,53-h,6,h,navy);r(u+1,55-h,2,2,dusk?gold:mint);
      }
      for(const k of [-1,1]){
        r(x+24*k,10,3,45,ink);r(x+24*k,10,1,45,cream);
        r(x+35*k-2,11,5,43,c);r(x+35*k-2,31,5,2,wood);
      }
      box(x-23,13,46,13,navy,ink,c);text(x,17,'WARD 2'+String.fromCharCode(64+i),cream);
      box(x-10,55,22,30,teal,ink,c);
      const face=document.createElement('canvas');face.width=40;face.height=44;
      FarmHospitalArt.portrait(face,f,i);
      d.drawImage(face,4,1,31,42,x-10,50,21,29);
      // Paperwork and the little objects that identify each workstation.
      box(x-29,66,13,13,cream,wood);r(x-26,65,7,4,ink);
      for(let j=0;j<3;j++)r(x-26,71+j*3,7,1,teal);
      if(i===1||i===6){
        box(x+15,61,18,14,navy,ink,cream);r(x+18,65,10,1,mint);r(x+18,68,7,1,mint);r(x+22,74,4,5,ink);
      }else if(i===2){
        for(const u of [x+14,x+26]){box(u+6,70,5,6,navy,ink);box(u,68,8,11,cream,ink,c);r(u+2,65,2,2,cream);}
      }else if(i===3){
        box(x+20,65,8,7,teal,ink,cream);box(x+14,69,20,10,rose,ink,gold);r(x+22,73,4,3,cream);
      }else if(i===4){
        box(x+17,61,14,18,teal,wood,gold);e(x+24,70,4,4,gold);for(const u of [20,28])e(x+u,68,2,3,amber);
        r(x+23,71,3,2,ink);
      }else{
        box(x+15,63,18,16,navy,ink,cream);e(x+21,72,4,4,ink);e(x+21,72,2,2,c);
        line(x+30,64,x+34,54,ink);r(x+27,68,4,2,gold);
      }
      r(x-38,104,79,6,shadow);box(x-38,80,76,27,wood,ink,amber);
      box(x-36,85,72,18,navy,ink,c);text(x,92,names[i].toUpperCase(),cream);
      box(x-40,77,80,7,amber,wood,gold);
      map.blocks.push({key:'ward-desk-'+i,x:start+x-38,y:78,w:76,h:29});
      add(i,start+x);
      for(let j=0;j<4;j++)r(x-23+j,143-j,2,1+j*2,teal);
      text(x+2,141,i%2?'LIFT':'STROKE',navy);
      // Pairs of chairs under the opposite rail.
      const pair=x-23;
      for(const u of [pair,pair+24]){
        r(u,196,23,6,shadow);box(u,173,20,23,teal,ink,c);box(u,186,20,10,c,ink,cream);
        for(const b of [u-1,u+16])box(b,182,5,17,wood,ink,gold);
      }
      map.blocks.push({key:'ward-chairs-'+i,x:start+pair-1,y:177,w:46,h:22});
    }
    const base=map.paint;
    map.w+=width;map.bounds.w+=width;
    map.paint=(ctx,p,clock)=>{
      base(ctx,p,clock);ctx.drawImage(layer,start,0);
      const art=FarmArt.brush(ctx);
      art.rect(292,134,8,19,teal);art.rect(292,136,8,15,mint);art.rect(292,138,8,11,'#e1eac3');
    };
  }
  return {extend};
})();
