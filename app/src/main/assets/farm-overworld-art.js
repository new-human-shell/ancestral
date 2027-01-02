/* Tiny relief maps, painted at one pixel per tile. A landscape has a static
   plate and a transparent moving layer for weather, water and the way home. */
'use strict';
window.FarmOverworldArt=(()=>{
  const ink='#293551',navy='#243049',bark='#713c3b',cedar='#a05a40',wall='#ffda90',
    pearl='#fff7cc',milk='#fffbea',shade='#cf8556',sun='#ffca57',red='#c84944',pink='#ff8570',
    water='#3595ac',foam='#b6f1e1',turquoise='#6ccac6',blue='#577790',cloud='#d4f4ee',
    fir='#24624e',pine='#378261',mint='#75bb62',lime='#bade73',grass='#95c866',plum='#7c4972',
    lilac='#af77a2',grey='#968372',rail='#654441';
  const noise=FarmArt.noise;
  const roofs=[[red,pink,bark],['#34726d','#62ae8f','#1e4c4f'],['#cc7434','#ffb854','#944333'],
    [plum,lilac,'#513357'],['#45678b','#7fb2ba','#293c60']];
  const rotate=(d,x,y,fn)=>{
    d.save();d.translate(Math.round(x),Math.round(y));fn();d.restore();
  };
  function layout(count,seed=0){
    const rows=[[1],[2],[2,1],[2,2],[2,1,2],[2,2,2],[2,3,2],[3,2,3],[3,3,3],[3,2,2,3],[3,3,2,3],[3,3,3,3]][count-1];
    const compact=rows.length>3,step=compact?70:rows.length<=2?96:78;
    const h=Math.max(175,Math.min(320,step*rows.length+15));
    const points=[];
    rows.forEach((n,j)=>{
      const y=rows.length===1?104:rows.length===2?64:52;
      const center=n===3?[40,114,188]:n===2?[58,167]:[114];
      center.forEach((x,i)=>{
        const k=points.length;
        const dx=n===3?noise(seed,k)%5-2:noise(seed,k)%9-4,dy=(i+j)%2?4:-3;
        points.push({x:x+dx,y:y+j*step+dy,row:j});
      });
    });
    return {w:228,h,points,step};
  }
  function tree(a,x,y,n,snow=false){
    const {r,f,e}=a,s=n%3+3;
    e(x,y,s,1,'#24463f59');r(x-1,y-6,2,7,bark);
    if(snow||n%6<2){
      for(let j=0;j<3;j++){
        const z=y-j*3-2,b=s+1-j;
        f([[x-b,z],[x,z-8],[x+b,z]],j?pine:fir);
        f([[x-b,z-1],[x,z-8],[x+1,z-5],[x-2,z-2]],snow?cloud:mint);
      }
    }else{
      const fall=n%19===0,lo=fall?'#b55136':fir,hi=fall?'#ffc559':lime;
      e(x,y-s-2,s,s,lo);e(x-1,y-s-4,s-1,s-1,fall?pink:mint);
      e(x-2,y-s-5,s-2,s-2,hi);r(x,y-s-2,1,2,hi);
    }
  }
  function hill(a,x,y,t,bright){
    const {r,f}=a;
    f([[x-t,y],[x,y-t],[x+t,y]],bright?'#4e8996':'#41717e');
    f([[x-t,y],[x,y-t],[x-4,y-7],[x-2,y-9],[x+1,y]],bright?'#8ec1bd':'#6599a6');
    f([[x-t*.6,y-t*.4],[x,y-t],[x+t*.57,y-t*.43],[x+3,y-t*.54],[x,y-t*.35],[x-2,y-t*.6]],cloud);
    if(t>18)r(x-5,y-3,4,2,turquoise);
  }
  function sunburst(a,x,y,c){
    a.r(x-2,y,5,1,c);a.r(x,y-2,1,5,c);a.r(x,y,1,1,milk);
  }
  function glow(a,x,y,c=sun){
    a.e(x,y,7,7,c+'26');a.e(x,y,3,3,c+'69');a.e(x,y,1,1,pearl);
  }
  function building(a,icon,i,night,snow){
    const {r,e,f,box,line}=a;
    const [roof,light,low]=roofs[i%roofs.length],pane=night?sun:'#98d6d2';
    const windowAt=(x,y,size=4)=>{
      box(x,y,size,6,pane,ink,milk);r(x,y+5,size,1,low);
      if(size>5)r(x+3,y,1,6,ink);
    };
    function entrance(x=0,y=0){
      box(x-4,y-10,8,11,low,ink);r(x-2,y-9,4,9,cedar);r(x+1,y-5,1,1,sun);
      r(x-5,y,10,1,pearl);r(x-6,y+1,12,1,bark);
    }
    function base(width=30,height=14,color=wall){
      const x=-width/2;
      box(x,-height,width,height,color,ink,milk);
      r(-x-6,-height+1,5,height-2,shade);r(x+1,-3,width-2,2,grey);
      r(x+1,-height,width-2,3,cedar);
    }
    function tiles(x,y,w,s=10){
      f([[x-1,y],[x+4,y-s-1],[x+w-6,y-s-1],[x+w+1,y]],ink);
      f([[x,y-1],[x+5,y-s],[x+w-7,y-s],[x+w,y-1]],roof);
      r(x+5,y-s,w-11,2,snow?milk:light);
      for(let j=0;j<3;j++){
        const left=x+5-j;
        for(let u=0;u<w-9+j*2;u+=4)r(left+u,y-s+3+j*2,2,1,j%2?low:light);
      }
      r(x,y-2,w,1,low);
    }
    function gable(x,y,w=10){
      f([[x-w,y+2],[x,y-w+1],[x+w,y+2]],pearl);
      line(x-w,y+1,x,y-w+1,ink,2);line(x,y-w+1,x+w,y+1,ink,2);
      line(x-w,y,x,y-w,snow?milk:light);line(x,y-w,x+w,y,snow?milk:light);
      e(x,y-3,2,2,low);r(x,y-4,1,2,pane);
    }
    const paneRow=(x,y,n,gap=6)=>{for(let b=0;b<n;b++)windowAt(x+b*gap,y);};
    function clock(x,y){
      e(x,y,5,5,ink);e(x,y,4,4,pearl);r(x,y-3,1,4,bark);r(x,y,3,1,bark);
    }
    function bunting(x,y,w){
      for(let b=0;b<w;b+=4){r(x+b,y,3,2,b%8?red:pearl);r(x+b+1,y+2,1,1,b%8?red:pearl);}
    }
    function palms(x,y){
      line(x,y,x+2,y-19,bark,2);line(x,y,x+2,y-19,shade);
      for(let b of [-1,1]){
        f([[x+2,y-18],[x+b*4,y-23],[x+10*b,y-25],[x+7*b,y-20]],pine);
        f([[x+2,y-19],[x+b*7,y-20],[x+12*b,y-14],[x+6*b,y-17]],fir);
      }
      e(x+2,y-18,2,2,cedar);
    }
    e(0,0,20,4,'#263c405f');e(-1,-2,18,3,'#263c406d');
    if(icon==='citygate'||icon==='terrace'){
      // Flat roofs, stepped walls, poles carrying narrow pennants.
      const gate=icon==='citygate';
      if(gate){
        box(-20,-12,40,13,shade,bark,wall);
        e(0,-6,6,7,ink);r(-6,-6,13,7,ink);r(-6,0,13,1,sun);
        box(-10,-20,20,6,wall,bark,pearl);r(-9,-17,18,2,roof);
      }else{
        for(let i=0;i<3;i++){
          const w=42-i*11,left=-Math.floor(w/2),y=-9-i*8;
          box(left,y,w,10,wall,bark,pearl);
          r(left+1,y+2,w-2,2,shade);
          for(let j=0;j<w-6;j+=6)r(left+j+3,y+4,2,5,cedar);
        }
        entrance();
      }
      for(const sign of [-1,1]){
        const x=sign*(gate?14:7),y=gate?-25:-24;
        if(gate){
          box(x-6,y,12,26,shade,bark,wall);r(x-5,y+2,5,22,wall);
          for(const v of [-5,-1,3])r(x+v,y-3,3,5,bark);
          r(x-1,y+5,3,6,cedar);r(x-1,y+15,3,6,bark);
        }
        r(x,y-10,1,12,bark);
        f([[x+1,y-10],[x+9,y-8],[x+1,y-5]],red);
      }
    }else if(icon==='kiln'){
      e(0,-10,15,13,bark);e(-1,-10,14,12,shade);e(-3,-13,10,8,wall);
      box(-6,-27,12,7,cedar,bark,wall);r(-7,-28,14,3,bark);
      e(1,-5,7,7,ink);r(-6,-5,14,6,ink);
      f([[-4,-1],[-1,-10],[1,-6],[4,-8],[6,-1]],red);
      r(-2,-4,4,4,sun);glow(a,1,-5);
      for(let i=0;i<3;i++)e(1+i*4,-30-i*3,3+i,2,'#fff1c9b3');
    }else if(icon==='awning'){
      box(-14,-12,29,13,cedar,bark,wall);
      for(const x of [-14,12])r(x,-20,3,19,ink);
      for(let j=0;j<7;j++){
        const x=-17+j*5,c=j%2?pearl:red;
        f([[x,-21],[x+5,-21],[x+8,-14],[x-2,-14]],c);e(x+2,-14,3,3,c);
        e(x+2,-9,3,3,[pine,pink,sun][j%3]);
      }
      r(-18,-6,35,3,wall);r(-18,-3,35,2,bark);
    }else if(icon==='vat'||icon==='well'){
      e(0,-3,14,5,bark);r(-14,-14,29,12,cedar);
      for(let i=-11;i<14;i+=4)r(i,-12,1,11,wall);
      e(0,-14,15,6,ink);e(0,-14,14,5,wall);e(0,-13,12,3,icon==='well'?water:roof);
      r(-6,-14,7,1,pearl);r(4,-13,5,1,wall);
      if(icon==='well'){
        for(const x of [-12,10])r(x,-28,3,20,bark);
        r(-14,-28,28,3,bark);r(-2,-27,2,11,cedar);
        box(-5,-21,9,7,shade,bark,pearl);
      }else{
        line(5,-14,15,-27,cedar,3);line(5,-14,15,-27,sun);
      }
    }else if(icon==='crop'){
      for(let j=0;j<3;j++)for(let k=0;k<6;k++){
        const x=-17+7*k+j%2*2,y=-13+6*j;
        r(x,y-10,1,11,bark);
        for(let v=0;v<3;v++)e(x-2+(v%2)*4,y-4-v*3,2,2,v===1?shade:wall);
        e(x,y-11,2,3,sun);r(x,y-12,1,2,pearl);
      }
    }else if(icon==='bike'){
      for(const x of [-12,12]){
        e(x,-7,10,10,ink);e(x,-7,8,8,wall);
        for(let j=0;j<6;j++)line(x,-7,x+8*Math.sin(j*Math.PI/3),-7+8*Math.cos(j*Math.PI/3),shade);
        e(x,-7,2,2,bark);
      }
      for(const [x,y,u,v] of [[-12,-7,-6,-20],[-6,-20,0,-7],[0,-7,7,-19],[-6,-18,7,-18],[12,-7,6,-23],[-12,-7,0,-7]])line(x,y,u,v,red,2);
      r(-10,-21,9,3,ink);r(4,-24,7,2,ink);e(0,-7,3,3,bark);r(-1,-8,2,2,sun);
      box(10,-23,12,7,shade,bark,pearl);r(14,-29,2,6,bark);r(16,-29,6,3,red);
    }else if(['boat','port','bridge'].includes(icon)){
      e(0,-2,23,7,water);r(-19,0,12,1,foam);r(4,1,11,1,foam);
      if(icon==='bridge'){
        for(let j=0;j<2;j++){
          const x=-10+j*20;
          box(x-5,-22,10,20,wall,bark);tiles(x-6,-21,12,8);windowAt(x-2,-19);
          r(x-6,-5,12,4,grey);
        }
        box(-23,-9,46,5,grey,bark,pearl);r(-23,-12,46,1,bark);
        for(let j=-21;j<=21;j+=3)r(j,-12,1,4,bark);
      }else{
        const x=icon==='port'?-5:0;
        if(x){
          box(7,-28,10,25,pearl,ink);r(8,-16,8,6,red);r(8,-26,8,5,sun);
          r(5,-21,14,2,ink);f([[4,-28],[12,-36],[20,-28]],red);glow(a,12,-24);
        }
        f([[x-16,-7],[x+16,-7],[x+10,0],[x-11,0]],bark);r(x-13,-5,24,2,shade);
        r(x-1,-30,2,25,bark);f([[x-2,-27],[x-14,-9],[x-2,-9]],pearl);
        f([[x+1,-23],[x+1,-10],[x+12,-10]],milk);r(x,-30,7,3,red);
      }
    }else if(icon==='peak'||icon==='dig'){
      hill(a,-4,0,21,true);hill(a,11,0,15,false);
      if(icon==='dig'){
        box(-10,-13,20,13,cedar,bark);box(-7,-10,14,10,ink,grey);
        r(-16,-14,32,3,shade);glow(a,5,-9);line(-5,-1,-9,4,bark);line(5,-1,9,4,bark);
      }
      tree(a,13,1,2,true);tree(a,18,-1,1,true);
    }else if(['tram','bus','car'].includes(icon)){
      const small=icon==='car',paint=small?red:icon==='bus'?sun:pine;
      if(icon==='tram'){
        r(-22,-1,44,1,ink);r(-22,2,44,1,ink);
        for(let j=-22;j<22;j+=4)r(j,-2,1,5,bark);
        line(-7,-21,0,-26,ink);line(0,-26,7,-21,ink);r(-16,-27,32,1,ink);
      }
      if(small){
        box(-17,-12,34,10,paint,ink,pink);box(-10,-20,21,11,red,ink,pink);
        windowAt(-8,-18,7);windowAt(1,-18,7);
      }else{
        box(-19,-19,38,17,paint,ink,wall);r(-18,-21,36,3,ink);r(-16,-21,32,1,pearl);
        for(let j=-16;j<16;j+=6){box(j,-16,5,7,pane,ink);r(j+1,-11,3,2,ink);}
        r(-18,-8,36,2,icon==='tram'?sun:red);
      }
      for(let x of [-11,11]){e(x,-2,3,3,ink);e(x,-2,1,1,shade);}
      glow(a,16,-8);
    }else if(icon==='path'||icon==='garden'||icon==='palm'||icon==='lantern'){
      if(icon==='palm'){
        e(0,-3,21,6,wall);palms(-8,-1);palms(9,-4);r(-2,-4,7,2,pink);
      }else if(icon==='lantern'){
        r(-2,-13,4,14,bark);
        for(let j=0;j<4;j++){
          const w=15-3*j,y=-4-6*j;
          f([[-w,y],[0,y-14],[w,y]],fir);f([[-w+1,y-1],[0,y-14],[w-1,y-1],[0,y-6]],cloud);
          for(let u=-w+3;u<w;u+=6)glow(a,u,y-2,u%2?red:sun);
        }
        sunburst(a,0,-36,milk);glow(a,0,-36,sun);box(6,-6,8,7,red,ink);
      }else{
        for(let j=0;j<4;j++)tree(a,-16+j*10,-2-j%2*6,5+j,snow);
        if(icon==='garden'){
          box(-11,-10,24,9,'#84bfac',ink,pearl);f([[-12,-10],[1,-18],[14,-10]],foam);
          line(-12,-10,1,-18,ink);line(1,-18,13,-10,ink);
          for(let j=-10;j<14;j+=4)r(j,-9,1,7,pearl);
          for(let j=-14;j<15;j+=4)e(j,0,2,2,j%3?pink:sun);
        }else{
          box(-2,-19,4,20,bark,ink);box(-13,-19,22,6,wall,bark);box(-7,-12,21,6,shade,bark);
          r(-8,-17,9,1,cedar);r(0,-10,7,1,bark);
        }
      }
    }else if(icon==='city'||icon==='flat'||icon==='street'){
      for(let i=0;i<3;i++){
        const x=i*12-12,h=(icon==='city'?27:17)+(i===1?9:0);
        box(x-7,-h,14,h,[cedar,blue,shade][i],ink,pearl);
        r(x-6,-h-2,12,2,bark);
        for(let j=-h+4;j<-3;j+=6)for(let p of [-4,1])box(x+p,j,4,4,night&&((i+j+p)%3)?sun:pane,ink);
        if(icon==='street')tiles(x-9,-h,18,7);
      }
      entrance(0,-1);tree(a,19,0,2);
    }else if(icon==='radio'||icon==='kite'){
      base(26,12);tiles(-15,-11,30);entrance(0);
      const x=-11;
      if(icon==='radio'){
        line(x-6,-4,x,-35,ink,2);line(x,-35,x+6,-4,ink,2);
        for(let u=0;u<3;u++)line(x-2-u,-28+u*7,x+2+u,-21+u*7,red,2);
        glow(a,x,-35,red);r(x,-36,2,2,red);
        for(let j of [4,8])for(let s of [-1,1]){r(x+j*s,-36,1,5,milk);r(x+(j-1)*s,-37,1,1,milk);}
      }else{
        line(-11,-11,6,-34,ink);line(-11,-11,7,-23,plum);
        f([[5,-39],[14,-33],[7,-22],[-3,-30]],red);
        f([[5,-39],[14,-33],[6,-32],[-3,-30]],sun);
        f([[6,-32],[14,-33],[7,-22]],pink);line(5,-39,7,-22,pearl);
        bunting(-13,-12,24);
      }
    }else if(icon==='stadium'){
      return FarmSeoul.exterior(a,0,0,{small:true});
    }else if(icon==='dome'||icon==='tower'){
      if(icon==='dome'){
        e(0,-12,15,15,ink);e(0,-12,14,14,blue);e(-3,-13,11,12,'#94b6bd');
        base(32,13,blue);r(-14,-12,28,3,foam);paneRow(-10,-8,4);
        line(4,-19,16,-31,ink,6);line(5,-19,17,-31,grey,4);line(15,-32,22,-25,ink,2);
      }else{
        base(16,29);tiles(-11,-28,22,10);clock(0,-21);entrance();
        r(-8,-12,16,2,low);bunting(-9,-11,18);
      }
    }else if(icon==='arcade'||icon==='school'||icon==='library'||icon==='station'){
      base(36,17);tiles(-21,-16,42,10);
      if(icon==='station'||icon==='school'){
        paneRow(-15,-12,5);box(-7,-25,14,25,pearl,ink);gable(0,-21,9);
        clock(0,-18);entrance();
      }else{
        for(let i=-15;i<15;i+=8){e(i+3,-10,3,4,low);r(i,-10,7,9,low);r(i+2,-8,3,7,ink);}
        r(-19,-15,38,2,pearl);r(-19,-3,38,2,pearl);
        if(icon==='library')gable(0,-19,16);
        else bunting(-16,-16,32);
      }
    }else if(['shop','grill','cafe','diner','press','cinema','books','loom','photo','music'].includes(icon)){
      base(32,18,icon==='cinema'?plum:wall);tiles(-18,-17,36,8);
      windowAt(-13,-9,7);windowAt(6,-9,7);entrance();
      const c=icon==='cafe'||icon==='books'||icon==='diner'?red:roof;
      for(let i=-18;i<18;i+=4){
        const t=i%8===-2||i%8===6?pearl:c;
        r(i,-16,4,5,t);e(i+2,-11,2,1,t);
      }
      if(icon==='cinema'||icon==='press'||icon==='photo'){
        box(-11,-30,22,13,ink,wall);
        if(icon==='photo'){e(0,-24,5,5,foam);e(0,-24,3,3,ink);r(1,-26,1,1,milk);}
        else{for(let j=-8;j<9;j+=4){r(j,-28,1,1,sun);r(j,-20,1,1,sun);}r(-7,-25,13,3,icon==='press'?pearl:pink);}
      }else if(icon==='books'){
        for(let j=0;j<4;j++)box(-8+j%2*3,-24-j*3,16-j,4,pearl,[red,pine,plum,bark][j]);
      }else if(icon==='music'){
        line(-3,-34,7,-37,ink,3);r(-3,-33,2,9,ink);r(7,-36,2,9,ink);
        e(-5,-24,3,2,ink);e(5,-27,3,2,ink);
      }else if(icon==='loom'){
        for(let j=-10;j<11;j+=3){r(j,-29,3,11,[red,sun,foam,pearl][Math.abs(j)%4]);r(j,-30,2,1,low);}
      }else if(icon==='cafe'||icon==='diner'||icon==='grill'){
        e(6,-27,4,4,pearl);e(6,-27,2,2,roof);r(-7,-31,13,9,pearl);r(-5,-31,9,2,bark);r(-9,-22,19,1,pearl);
      }
    }else if(icon==='hospital'){
      base(34,14);paneRow(-14,-11,5);box(-9,-28,18,28,milk,ink);r(-8,-26,16,2,blue);
      r(-2,-23,4,12,red);r(-6,-19,12,4,red);entrance();
    }else if(icon==='barn'){
      box(8,-26,11,26,wall,bark);tiles(6,-25,16,8);
      box(-18,-17,29,17,red,ink);gable(-4,-15,16);
      box(-11,-12,14,12,bark,pearl);line(-10,-11,2,-2,pearl);line(-10,-2,2,-11,pearl);
    }else{
      const h=icon==='attic'?22:15;
      base(30,h,icon==='house'?wall:pearl);box(-12,-h-12,5,9,bark,ink);tiles(-18,-h+1,36);
      windowAt(-12,-10);windowAt(7,-10);entrance();
      if(h>15)paneRow(-12,-18,4);
      gable(0,-h+1,9);tree(a,17,0,2,snow);
    }
    if(night&&!['dig','garden','boat','bridge','path','lantern','palm','peak'].includes(icon))glow(a,-8,-7);
  }
  function plate(canvas,spots,{style,night,here,whole,seed}){
    const a=FarmPlacesArt.kit(canvas),{w,h,d,r,e,line}=a;
    const silt=style==='silt',snow=style==='snow',shore=silt||style==='port'||style==='coast',field=style==='field',
      dark=night||style==='dusk',town=style==='town',railway=style==='rail'||town;
    const ground=silt?['#dfa364','#eab86e','#f8d688','#ca8954']:snow?['#cfe9e8','#b4d2d7','#dcf2ec','#9fbdd0']:field?[lime,'#b6d86c','#c8db7d','#9eca64']:
      style==='dusk'?['#a49fb3','#9299a3','#bba7a9','#829889']:['#9bc75c','#91c064','#afd467','#7cb864'];
    const end=shore?20:13;
    // A river, a headland and a dozen small islands. A little topographic
    // noise softens the water's edge without changing a single button.
    const river=x=>Math.round(h*(spots.length<5?.51:.575)+Math.sin(x*.032+seed)*8+x*.033);
    const coast=y=>Math.round(w-end+7*Math.sin(y*.04+seed)+5*Math.sin(y*.083));
    const bank=(x,y)=>Math.min(coast(y)-x,Math.abs(y-river(x))-(shore?9:5),
      y<h-13?50:h-y-4-4*Math.sin(x*.066+seed));
    const wave=[];
    for(let y=0;y<h;y++){
      let start=0,prev;
      for(let x=0;x<=w;x++){
        const t=noise(x>>1,y>>1,seed),b=bank(x,y)+(t%5===0?1:0);
        let c=b< -9?'#30799d':b< -4?water:b< -1?turquoise:b<0?foam:b===0?pearl:b===1?shade:b===2?wall:
          ground[(noise((x+Math.round(3*Math.sin(y*.26)))>>4,(y+Math.round(4*Math.sin(x*.29)))>>4,seed)%3)];
        if(silt&&b<-1)c=b< -6?'#336d81':b< -3?'#3b918a':'#94caaa';
        if(b< -3&&t%17===0){c='#8cd9d6';if(t%5===0)wave.push([x,y]);}
        if(c!==prev||x===w){
          if(x>start)r(start,y,x-start,1,prev);
          start=x;prev=c;
        }
      }
    }
    for(let j=0;j<380;j++){
      const x=noise(j,seed)%w,y=noise(j,seed+10)%h;
      if(bank(x,y)<6)continue;
      if(j%3===1){r(x,y,2,1,ground[3]);r(x+2,y-1,2,1,ground[3]);}
      else{r(x,y,2,1,j%2?pearl:ground[2]);r(x+2,y+1,1,1,ground[3]);}
    }
    for(let j=0;j<24;j++){
      const x=noise(j,seed+7)%w,y=28+noise(j,seed+6)%(h-38);
      if(bank(x,y)<10||spots.some(p=>Math.hypot(p.x-x,p.y-y+10)<26))continue;
      if(j%3)for(let k=0;k<3;k++){
        const q=4+5*k;e(x,y+q-4,12,2,ground[k%2?3:2]);r(x-6,y+q-5,10,1,ground[0]);
      }
      else e(x,y,7,4,ground[1]);
    }
    // A sliver of another country beyond the hills.
    a.fade(0,14,dark?[navy,ink,'#495576']:silt?[plum,pink,sun]:style==='dawn'?[pink,'#fcbb83',wall]:['#73b8d8','#92d4da',cloud]);
    if(dark){
      for(let j=0;j<35;j++)r(noise(j,11)%w,noise(j,12)%13,1,1,pearl);
      e(17,9,7,7,pearl);e(20,7,6,6,ink);
    }else{
      e(17,10,7,7,pearl);e(17,10,5,5,sun);
      for(let j=0;j<4;j++){const x=46+j*62;e(x,6,14,2,cloud);e(x+5,4,6,3,milk);}
    }
    if(silt)for(let j=0;j<14;j++){
      const x=j*18,y=9+noise(j,seed)%8;
      r(x-4,y+3,26,13,bark);r(x,y,18,13,cedar);r(x+1,y+1,16,6,shade);
      r(x+3,y+2,8,2,wall);
    }
    else for(let j=0;j<17;j++)hill(a,4+j*15,17,8+noise(j,seed)%10,j%2===1);
    for(let j=0;j<18;j++)e(j*14,20+noise(j,seed)%4,13,7,ground[j%2]);
    const rows=[...new Set(spots.map(p=>p.row))].map(j=>spots.filter(p=>p.row===j));
    const rowY=group=>Math.round(group.reduce((v,p)=>v+p.y,0)/group.length)-4;
    const path=[],tiles=(x,y,u,v)=>{
      const n=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)));
      for(let i=0;i<=n;i++)path.push([Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n)]);
    };
    rows.forEach(group=>{
      const y=rowY(group),left=group[0].x,right=group.at(-1).x;
      tiles(left-15,y,right+15,y);
    });
    for(let i=1;i<rows.length;i++){
      const left=i%2===1,prev=rows[i-1][left?0:rows[i-1].length-1],next=rows[i][left?0:rows[i].length-1];
      const y=rowY(rows[i-1]),b=rowY(rows[i]),turn=10+(i%3)*8;
      const x=left?Math.min(prev.x,next.x)-16:Math.max(prev.x,next.x)+16;
      tiles(prev.x,y,x,y);tiles(x,y,x,y+turn);tiles(x,y+turn,x+(left?6:-6),y+turn+8);tiles(x+(left?6:-6),y+turn+8,x,b);
      tiles(x,b,next.x,b);
    }
    path.forEach(([x,y])=>r(x-4,y-4,9,10,'#9a7049'));
    path.forEach(([x,y])=>r(x-3,y-3,7,7,railway?'#c88c5b':snow?'#edd7b8':'#edd280'));
    path.forEach(([x,y],i)=>{
      if(bank(x,y)<3){r(x-4,y,9,1,i%3===0?bark:'#c88c5b');r(x-4,y,1,2,ink);r(x+4,y,1,2,ink);}
      else if(i%7===0)r(x-1,y+1,3,1,railway?bark:'#d7a451');
    });
    if(railway){
      for(const group of rows){
        const y=rowY(group),x=group[0].x-15,w=group.at(-1).x-x+15;
        for(let i=0;i<w;i+=4)r(x+i,y-3,2,7,rail);
        r(x,y-2,w,1,ink);r(x,y+2,w,1,ink);
      }
    }
    for(let j=0;j<240;j++){
      const x=noise(j,seed+3)%w,y=16+noise(j,seed+2)%(h-27);
      if(bank(x,y)<5||spots.some(p=>Math.abs(p.x-x)<24&&y>p.y-32&&y<p.y+26))continue;
      if(path.some(([u,v])=>Math.abs(x-u)<9&&y-v<15&&y-v>-5))continue;
      if(silt){
        if(j%5===0){
          line(x,y,x+2,y-10,bark,2);
          for(const v of [-1,1]){
            line(x+2,y-10,x+2+5*v,y-12,pine,2);
            line(x+2,y-10,x+2+7*v,y-7,fir,2);
          }
        }else{
          e(x,y,5,1,ground[3]);r(x,y-2,4,2,ground[2]);
        }
      }else tree(a,x,y,j,snow);
    }
    for(let i=0;i<spots.length;i++){
      const p=spots[i];
      e(p.x,p.y,24,9,ground[1]);e(p.x,p.y,21,7,snow?cloud:'#dac879');
      for(let j=0;j<4;j++){const x=p.x-20+j*14;r(x,p.y+4,4,1,pearl);}
      if(whole&&!['city','bridge','tram','peak','port'].includes(p.icon)){
        tree(a,p.x-17,p.y-7,i+2,snow);tree(a,p.x+18,p.y-3,i+8,snow);
      }
      rotate(d,p.x,p.y,()=>building(a,p.icon,i+seed,dark,snow));
    }
    if(dark){
      r(0,0,w,h,'#19245260');
      for(const p of spots){
        glow(a,p.x-8,p.y-7);
        if(!['boat','bridge','path','peak','palm'].includes(p.icon))glow(a,p.x+9,p.y-7);
      }
    }
    // Embossed compass rose in the north-east corner.
    const x=w-14,y=15;
    e(x,y,11,11,ink);e(x,y,10,10,sun);e(x,y,9,9,'#2c5361');
    for(let v of [-1,1]){
      a.f([[x+10*v,y],[x,y-2],[x,y+3]],wall);
      a.f([[x,y+12*v],[x-3,y],[x+4,y]],v<0?pink:pearl);
      a.f([[x,y+12*v],[x,y],[x+4,y]],v<0?red:shade);
    }
    e(x,y,2,2,ink);e(x,y,1,1,sun);
    const place=spots.find(p=>p.id===here);
    return (t,n)=>{
      for(const [j,[x,y]] of wave.entries())if((j+n)%11<3)t.r(x,y,2,1,cloud);
      if(railway){
        const group=rows[rows.length-1],left=group[0].x-14,right=group.at(-1).x+14,
          u=left+Math.round(((Math.sin(n*.06)+1)/2)*(right-left)),v=rowY(group);
        if(group.every(p=>Math.abs(p.x-u)>16)){
          t.box(u-5,v-5,12,7,pine,ink,wall);t.r(u-3,v-3,3,2,sun);t.r(u+2,v-3,3,2,cloud);
        }
      }
      if(shore||whole){
        const u=5+((n*2+seed*2)%(w-12)),v=river(u);
        if(spots.every(p=>Math.abs(p.y-v)>10||Math.abs(p.x-u)>20)){
          t.r(u-5,v,10,2,bark);t.r(u-4,v+2,7,1,cedar);t.r(u,v-8,1,8,bark);t.f([[u-1,v-7],[u-5,v-1],[u-1,v-1]],milk);
        }
      }
      if(snow)for(let j=0;j<42;j++)t.r((noise(j,3)+n*.5)%w,(noise(j,6)+n*(j%3+1))%h,1,1,milk);
      if(dark)for(const [j,p] of spots.entries())if((j+n)%8<4)glow(t,p.x+9,p.y-7);
      if(place){
        const x=place.x+13,y=place.y-30+Math.round(Math.sin(n*.45));
        t.e(x,y,7,7,ink);t.f([[x-7,y+1],[x+7,y+1],[x,y+12]],ink);
        t.e(x,y,6,6,red);t.f([[x-6,y+1],[x+6,y+1],[x,y+10]],red);
        t.e(x,y,4,4,pearl);t.e(x,y,2,2,ink);
      }
    };
  }
  function paint(canvas,marks,config){
    const seed=[...config.id].reduce((n,c)=>n+c.codePointAt(0),0);
    const l=layout(marks.length,seed);
    canvas.width=l.w;canvas.height=l.h;
    const points=marks.map((p,i)=>({...p,...l.points[i]}));
    const base=Object.assign(document.createElement('canvas'),{width:l.w,height:l.h});
    const dynamic=plate(base,points,{...config,seed});
    const a=FarmPlacesArt.kit(canvas);
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function frame(n){
      if(!canvas.isConnected||!modal.open)return;
      a.d.drawImage(base,0,0);dynamic(a,n);
      if(!still)setTimeout(()=>frame(n+1),145);
    }
    frame(0);return l;
  }
  // Space Time uses the actual map landmarks at their native pixel scale.
  function stamp(canvas,icon,variant=0){
    canvas.width=canvas.height=48;
    const a=FarmPlacesArt.kit(canvas);
    rotate(a.d,24,41,()=>building(a,icon,variant,false,false));
  }
  return {paint,stamp};
})();

