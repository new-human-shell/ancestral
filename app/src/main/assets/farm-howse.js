/* Yayayay House, Pflugerville. All coordinates are relative to the front door's
   x on Homestead Lane. The lane, masonry, windows and oak have separate depths. */
'use strict';
window.FarmHowse=(()=>{
  const {noise}=FarmArt;
  const oak={x:26,y:122},toolBin=[112,116];
  const cache=new Map();
  function layer(d,x,paint,night=false){
    const key=paint.name+(night?'Night':'');
    if(!cache.has(key)){
      const c=document.createElement('canvas');
      c.width=170;c.height=168;
      const ctx=c.getContext('2d');
      ctx.translate(64,20);
      paint(FarmArt.brush(ctx),ctx);
      // The foreground tree sorts in front of the lane's dusk wash.
      if(night){
        ctx.globalCompositeOperation='source-atop';
        ctx.fillStyle='rgba(28,24,78,.49)';ctx.fillRect(-64,-20,c.width,c.height);
      }
      cache.set(key,c);
    }
    d.drawImage(cache.get(key),x-64,-20);
  }
  function howseSign(p){
    const {rect:r,poly:f}=p;
    // Two split-oak boards with an uneven bark edge, brass nails, and lettering
    // at sprite resolution. The lower line has a slight tilt.
    f([[35,58],[48,59],[54,58],[70,58],[72,62],[71,67],[69,68],[72,70],
       [70,78],[63,78],[60,79],[45,79],[36,80],[35,76],[36,72],[34,69],[37,68],[34,63]],'#4c2328');
    r(36,59,34,9,'#bb652e');r(36,60,34,7,'#f6ba60');
    r(36,69,34,9,'#b9562a');r(37,70,32,7,'#f0ad55');
    for(const i of [0,10]){
      r(38,59+i,23,1,'#ffd67b');r(64,59+i,5,1,'#ffe2a1');
      for(let j=0;j<10;j++){
        const a=38+noise(i,j)%27;
        r(a,61+i+noise(j,i)%5,2+j%3,1,'#df8843');
      }
      for(const a of [36,69]){
        r(a,62+i,1,3,'#6e3529');r(a,62+i,1,1,'#fff0af');
      }
    }
    // A row is a bit mask. Ascenders on both b's and the drop in the
    // apostrophe stay clear of the wood grain even on the smallest phone.
    const letters={
      R:[4,14,9,14,10,9],a:[3,0,6,3,5,7],b:[3,4,4,6,5,6],
      i:[1,1,0,1,1,1],t:[3,2,7,2,2,3],"'":[1,1,1,0,0,0],
      s:[3,0,3,6,1,6],H:[4,9,9,15,9,9],O:[4,6,9,9,9,6],
      W:[5,17,17,21,21,10],S:[4,7,8,6,1,14],E:[4,15,8,14,8,15]
    };
    function line(x,y,text){
      for(const ch of text){
        const [width,...rows]=letters[ch];
        for(const [j,bits] of rows.entries())for(let i=0;i<width;i++)
          if(bits&(1<<(width-1-i)))r(x+i,y+j,1,1,'#532224');
        x+=width+1;
      }
    }
    line(39,61,"Rabbit's");line(41,71,'HOWSE');
  }
  const ink='#502b30',cream='#fff1c4',honey='#edaa52';
  // Stagger the mortar and vary the sizes of the limestone blocks. A gable
  // starts at one stone wide and grows downwards to the width of its wall.
  function wall({rect:r},left,right,top,bottom,brick,peak=0){
    const colors=brick?['#af4a30','#c95832','#db6937','#b95235','#e77a46']:
      ['#efab57','#ffcf79','#f3b862','#df9143','#ffd788'];
    const step=brick?3:5;
    for(let y=top,row=0;y<bottom;y+=step,row++){
      const inset=Math.max(0,peak-y),end=right-inset,h=Math.min(step,bottom-y);
      let x=left+inset;
      r(x,y,end-x,h,brick?'#ed9b61':'#ca7c39');
      while(x<end){
        const n=noise(x,y),w=Math.min(end-x,brick?x===left+inset&&row%2?4:8:5+n%7);
        r(x,y,w-1,h-1,colors[n%colors.length]);
        if(w>2&&!brick)r(x,y,w-2,1,'#ffdc89');
        x+=w;
      }
    }
  }
  function roof({rect:r},l,rim,top,base,slope){
    for(let y=top;y<=base;y++){
      const k=Math.floor((base-y)*slope),left=l+k,right=rim-k;
      r(left-1,y,right-left+2,1,ink);
      const row=Math.floor((y-top)/4),seam=(y-top)%4;
      for(let x=left+1;x<right-1;x++){
        const col=x+row%2*5+110;
        const c=['#978281','#ad9283','#938586','#bda08a'][noise(Math.floor(col/10),row)%4];
        r(x,y,1,1,seam===3?'#675563':col%10===0?'#78606a':!seam?'#efc99e':c);
      }
    }
    r(l,base,rim-l,4,ink);r(l,base,rim-l,1,cream);r(l+1,base+1,rim-l-2,1,honey);
  }
  function gable(p,x,y,half,brick){
    const {rect:r}=p;
    wall(p,x-half,x+half+1,y,105,brick,y+half);
    for(let i=-half-4;i<=half+4;i++){
      const a=x+i,b=y+Math.abs(i);
      r(a,b-5,1,9,ink);r(a,b-4,1,5,i>0?'#b27347':'#c28049');
      r(a,b-3,1,3,cream);r(a,b-2,1,2,i>0?'#e6ac68':'#ffd994');
      r(a,b+3,1,2,'#70282773');
    }
    r(x-half,104,half*2+1,2,ink);
  }
  // Window coordinates are shared by the masonry and the night light pass.
  function windows(p,light=false){
    const {rect:r,ellipse:e}=p;
    function panes(x,top,base,half,arch=true){
      function shape(w,dy,color){
        if(arch)e(x,top,w,w,color);
        r(x-w,top-(arch?0:dy),2*w+1,base-top+dy,color);
      }
      if(!light){
        shape(half+2,2,ink);shape(half+1,1,cream);shape(half,0,'#153947');
        r(x-half-2,base+1,half*2+5,2,'#834630');r(x-half-2,base+1,half*2+4,1,cream);
      }else e(x,top+3,half+5,half+6,'#ffb45726');
      const high=arch?top-half:top;
      for(let y=high;y<base;y++){
        const w=y<top?Math.round(Math.sqrt(half*half-(top-y)**2)):half;
        for(let u=-w;u<=w;u++){
          const bar=u%5===0||(y-top)%6===0;
          if(light&&bar)continue;
          const glint=(u+y+11)%9<2;
          const glass=y<top+6?glint?'#90dcde':'#3c8caa':glint?'#44897b':'#24595e';
          r(x+u,y,1,1,light?(glint?'#fff4a2':'#ffbd54'):bar?'#ffe6b3':glass);
        }
      }
    }
    for(const x of [-31,-16,-1])panes(x,40,49,4);
    panes(-32,70,98,7,false);
    panes(27,71,98,9);
    panes(67,56,63,3);
    if(light){e(-11,80,6,7,'#ffbd6038');r(-12,78,3,5,'#ffef95');}
  }
  function lamplight(p){windows(p,true);}
  function facade(p,ctx){
    const {rect:r,poly:f,ellipse:e}=p;
    e(15,105,76,5,'#39513668');
    r(-40,30,93,74,ink);wall(p,-39,52,31,63,true);
    roof(p,-45,69,13,30,1.55);r(-20,12,64,2,ink);r(-19,12,62,1,'#e7bb91');
    r(-39,33,82,2,'#6d322ba0');
    r(-52,60,75,45,ink);wall(p,-50,20,62,102,false);
    gable(p,27,37,17,false);
    r(38,56,38,46,'#834b37');
    gable(p,67,43,24,true);
    // Header course of bricks laid on end above the double garage.
    for(let i=-20;i<=20;i++){
      const y=66+Math.floor(i*i/95);
      r(67+i,y,1,5,i%3===0?'#f99f60':'#963e2a');r(67+i,y-1,1,1,'#ffd08a');
    }
    r(46,74,43,32,ink);r(47,75,41,29,'#bd8264');
    for(let y=76;y<103;y+=7)for(let x=48;x<87;x+=10){
      r(x,y,9,6,'#ffdda4');r(x,y,9,1,'#ffefc4');
      r(x+1,y+1,7,4,'#d4966e');r(x+2,y+2,6,3,'#f5c992');
    }
    r(47,104,41,1,'#89553e');
    // Low porch eaves and the braces beneath them.
    roof(p,-57,13,52,61,2);
    r(-53,64,66,5,'#7c3a29');r(-52,64,64,1,'#c67436');r(-50,69,61,3,'#75342a5e');
    for(const x of [-50,-15,11]){
      for(const s of [-1,1]){
        if(x===-50&&s===-1||x===11&&s===1)continue;
        f([[x,68],[x+s*12,68],[x,82]],ink);
        f([[x,69],[x+s*10,69],[x,79]],'#ab5629');
      }
      r(x-2,65,5,40,ink);r(x-1,67,3,36,'#964924');r(x-1,68,1,35,'#e89a45');
      r(x-3,100,7,4,ink);r(x-2,100,5,2,'#c78447');
    }
    windows(p);
    r(-9,72,19,32,ink);r(-8,73,17,31,'#ad5927');r(-7,74,15,30,'#582c25');
    r(-6,75,13,28,'#8a4124');
    for(const x of [-5,1]){r(x,93,5,9,'#582826');r(x+1,94,3,7,'#a35425');}
    e(0,84,5,8,'#52252a');e(0,84,4,7,'#dfa046');e(0,84,3,6,'#215965');
    for(let i=-4;i<=4;i++)r(i%3,84+i,1,1,'#aeeddb');
    r(5,91,2,2,'#ffde65');r(-13,76,5,9,ink);r(-12,78,3,5,'#ffe687');
    r(-51,103,65,4,ink);r(-50,103,63,2,'#f5bf84');
    for(let i=0;i<3;i++){
      const x=-9-i*2,y=104+i*3;
      r(x,y,1-2*x,3,'#82503b');r(x,y,1-2*x,1,'#ffe0a1');r(x+1,y+1,-2*x-1,1,'#cb8b59');
    }
    // The original pair of boards hangs clear of the door cursor.
    ctx.save();ctx.translate(-60,-10);howseSign(p);ctx.restore();
    for(const x of [-51,-17,11,39,90]){
      const y=102;
      e(x,y,6,4,'#245236');e(x-1,y-2,4,4,'#467321');
      for(let i=0;i<22;i++){
        const u=x-5+noise(i,x)%10,v=y-1-noise(x,i)%5;
        r(u,v,2,2,v<99?'#9fb82b':'#528621');r(u,v-1,1,1,v<99?'#e5d843':'#a9c52d');
      }
    }
    // A curled-up ginger cat in the sun on the left-hand porch.
    e(-32,101,8,2,ink);e(-34,99,6,3,ink);e(-34,99,5,2,'#ef8629');
    r(-37,97,2,2,'#aa4520');r(-34,97,1,2,'#aa4520');r(-36,101,9,1,cream);
    e(-29,99,4,3,ink);r(-32,95,2,3,ink);r(-27,95,2,3,ink);r(-32,97,7,4,'#f99330');
    r(-31,99,2,1,ink);r(-28,99,2,1,ink);r(-30,100,4,2,cream);
  }
  function flowers({rect:r,ellipse:e},x,y,n){
    for(let j=0;j<n;j++){
      const a=x+j*3,b=y+noise(x,j)%3;
      e(a,b,3,2,'#285a32');r(a-2,b-1,4,1,'#7eab2c');r(a+1,b-2,1,2,'#b0ce34');
      if(j%4===2)continue;
      const h=b-3-noise(j,y)%6,red=j%5===1;
      r(a,h,1,b-h,'#275741');r(a-1,h,3,4,red?'#bc3223':'#303997');
      r(a-1,h,2,2,red?'#ff602d':'#637df3');r(a,h+2,2,1,red?'#ff9c2e':'#9abaff');
      r(a,h-1,1,2,red?'#ffc432':'#fffee8');
    }
  }
  function verge(p){
    const {ellipse:e,rect:r,poly:f}=p;
    // The drive flares to the east and meets the top edge of the lane.
    f([[46,103],[88,103],[104,142],[61,142]],'#9a7059');
    f([[47,104],[87,104],[103,141],[62,141]],'#f5ce9f');
    f([[47,104],[87,104],[89,108],[49,108]],'#ac8177');
    for(let y=109;y<141;y++){
      const dx=Math.floor((y-104)*.42);
      r(67+dx,y,1,1,'#ce9e80');
      if(y===120||y===136){r(48+dx,y,38,1,'#c89377');r(49+dx,y+1,38,1,'#ffe3b0');}
      if(y%2)r(49+dx+noise(y,4)%34,y,2,1,'#ffe2b5');
    }
    // Flagstones arc around the bed, ending level with the lane's footpath.
    for(const [x,y,w] of [[-1,115,6],[-6,120,6],[-10,125,7],[-9,131,8],[-4,137,8],[3,143,8]]){
      e(x,y+1,w+1,2,'#896442');e(x,y,w,2,'#e8ab74');e(x-1,y-1,w-1,1,'#ffdea1');
      r(x-3,y,3,1,'#fff1bb');r(x+3,y,2,1,'#d9935d');
    }
    for(const [x,y,n] of [[-54,109,14],[14,108,10],[89,108,4],[-47,124,5],[35,129,6],[-25,134,3],[14,135,5]]){
      e(x+n,y+2,n*2,2,'#506931');
      for(let j=0;j<n;j+=2){e(x+j*3,y+3,3,1,'#935c3c');e(x+j*3-1,y+2,2,1,'#e9b273');}
      flowers(p,x,y,n);
    }
    e(26,120,17,5,'#426433');e(26,119,16,5,'#77492d');e(26,118,14,4,'#583832');
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9,x=Math.round(26+15*Math.cos(a)),y=Math.round(119+5*Math.sin(a));
      e(x,y,3,1,'#804e38');e(x,y-1,2,1,i%2?'#c78453':'#de9c65');r(x-1,y-2,3,1,'#ffe4a5');
    }
  }
  function shade({rect:r,ellipse:e}){
    // Dappled light from the oak across the roll-up door and paving.
    e(23,128,17,2,'#27385145');
    for(let i=0;i<205;i++){
      const y=78+noise(i,3)%63,x=(y>104?50+Math.floor((y-105)*.52):48)+noise(i,7)%26;
      if(noise(x>>2,y>>2)%3)r(x,y,2+noise(i,22)%4,1+i%2,'#4731593b');
    }
  }
  function liveOak(p){
    const {rect:r,ellipse:e}=p;
    // Branch diameters taper independently. The two main forks pass above
    // the house sign and the garage arch, leaving both legible at 1x.
    function limb(points){
      const pixels=[];
      for(let j=1;j<points.length;j++){
        const [x,y,w]=points[j-1],[a,b,h]=points[j],steps=Math.max(Math.abs(a-x),Math.abs(b-y));
        for(let i=0;i<steps;i++){
          const t=i/steps;
          pixels.push([Math.round(x+t*(a-x)),Math.round(y+t*(b-y)),Math.round(w+t*(h-w))]);
        }
      }
      for(const [x,y,w] of pixels)e(x,y,w,w,'#42252c');
      for(const [x,y,w] of pixels){
        e(x,y,w-1,w-1,'#814226');
        r(x-Math.floor(w*.6),y-1,Math.max(1,w>>1),1,'#c37436');
        if(w>2){
          const u=noise(y>>2,x)%w;
          r(x+u-1,y,1,2,'#592c26');r(x+1-w,y-1,1,2,'#e49548');
        }
      }
    }
    limb([[31,64,5],[24,55,4],[14,50,3],[9,39,3],[-2,33,2],[-9,24,1],[-20,21,1]]);
    limb([[11,43,2],[4,28,2],[3,12,1],[-4,8,1]]);
    limb([[32,53,5],[27,38,4],[20,32,3],[17,21,3],[6,14,2],[3,4,1]]);
    limb([[31,47,4],[35,29,4],[30,20,3],[32,8,3],[26,-3,2],[26,-11,1]]);
    limb([[33,28,3],[44,15,2],[57,10,2],[59,-1,1]]);
    limb([[32,63,4],[43,52,4],[49,40,3],[62,34,3],[74,23,2],[85,22,1]]);
    limb([[39,53,3],[44,32,2],[48,27,1],[50,13,1]]);
    limb([[56,36,2],[69,35,2],[80,39,1],[87,49,1]]);
    limb([[16,119,2],[23,116,4],[26,109,6],[29,88,5],[33,65,5],[30,47,4],[35,29,3]]);
    limb([[25,112,4],[29,118,3],[36,120,1]]);
    // Knots and broken ridges on the sunward side of the trunk.
    for(let j=0;j<28;j++){
      const y=41+j,x=31+Math.round(2*Math.sin(j*.3));
      if(j%9<6)r(x-2,y,1,2,'#b76229');
      if(j%11<7)r(x+1,y,1,1,'#552a23');
    }
    for(let j=0;j<45;j++){
      const y=68+j,x=32-Math.floor(j*.15);
      r(x-2+Math.round(Math.sin(j*.21)),y,1,1,j%9<6?'#dd8c40':'#ab5d30');
      if(j%13<10)r(x+1+Math.round(Math.sin(j*.26)),y,1,1,'#51282a');
    }
    e(29,86,2,4,'#cc7634');e(29,86,1,3,'#512626');r(29,86,1,2,'#a45329');
    flowers(p,13,119,2);flowers(p,36,119,2);
    const tufts=[[-21,26,7],[-13,19,10],[-4,22,9],[3,12,11],[9,18,7],[16,8,11],
      [22,0,10],[32,-4,13],[40,4,11],[53,1,13],[62,10,10],[74,11,11],[85,18,8],
      [73,22,7],[57,20,8],[87,31,10],[94,38,8],[18,24,6],[34,13,6],[1,30,5]];
    for(const [x,y,w] of tufts){
      e(x,y,w+3,w,'#1b4f39');
      for(let i=0;i<18;i++){
        const a=x-w+noise(i,x)%(w*2),b=y+noise(y,i)%w;
        e(a,b,3,2,'#1b4f39');r(a-2,b,3,2,'#30652a');r(a,b-1,2,1,'#598d29');
      }
    }
    for(const [x,y,w] of tufts){
      for(let i=0;i<w*5;i++){
        const a=x+noise(i,x)%(2*w+1)-w,b=y+noise(i,y,4)%(w+2)-w+2;
        const col=['#23623b','#39832c','#699e27','#95bc25','#cddc44','#ffec70'];
        const k=Math.min(4,Math.floor((y+3-b)*4/w)+noise(i,x,9)%2);
        e(a,b,3,2,col[Math.max(0,k-2)]);r(a-2,b-1,4,2,col[k]);r(a-1,b-2,2,1,col[k+1]);
        if(i%3===0){r(a+2,b,1,2,col[k+1]);r(a-3,b-2,2,1,col[k]);}
      }
    }
  }
  function path(d,x){layer(d,x,verge);}
  function exterior(d,drawables,x,player,night,standing){
    const dx=player.x-x,behind=player.y<104&&dx> -56&&dx<97;
    function building(paint){
      d.save();if(behind)d.globalAlpha=.64;layer(d,x,paint);d.restore();
    }
    drawables.push({y:104,draw:()=>{
      building(facade);
      if(standing&&!night)layer(d,x,shade);
    }});
    if(night)drawables.push({y:105.5,draw:()=>building(lamplight)});
    if(standing)drawables.push({y:oak.y-3,draw:()=>{
      d.save();
      if(player.y<oak.y-3&&(Math.abs(dx-30)<17||player.y<77&&dx> -33&&dx<102))d.globalAlpha=.56;
      layer(d,x,liveOak,night);d.restore();
    }});
  }
  return {oak,toolBin,path,exterior};
})();
