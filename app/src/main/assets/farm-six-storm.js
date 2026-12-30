/* The flooded amphitheater. Both scenes share the same lamps and waterline. Time is in seconds. */
'use strict';
window.FarmSixStorm=(()=>{
  const {sin,cos,round,PI}=Math,clamp=k=>Math.min(1,Math.max(0,k));
  const ease=k=>{const f=clamp(k);return f*f*(3-2*f);};
  const midnight='#101026',shadow='#201b38',stone='#34345b',slate='#554c75',
    rim='#8b7fa0',steel='#788acc',ivory='#fffbd1',ochre='#bd7650',amber='#ffbf61';
  const sheet=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  let backdrop,reflection,glows;
  function glow(c){
    const tile=sheet(65,65),d=tile.getContext('2d'),g=d.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,c+'da');g.addColorStop(.4,c+'50');g.addColorStop(1,c+'00');
    d.fillStyle=g;d.fillRect(0,0,65,65);return tile;
  }
  function stonework(){
    const tile=sheet(352,216),d=tile.getContext('2d');
    const {rect:r,ellipse:e,poly:p}=FarmArt.brush(d),n=FarmArt.noise;
    glows=[glow('#188cfd'),glow('#ff993d'),glow('#8bcfff')];
    reflection=sheet(352,111);
    const night=['#0a0c25','#101234','#191a43','#25204f','#34255c','#542e69','#78376b','#b75568','#e87a69'];
    night.forEach((c,i)=>r(0,i*10,352,11,c));
    for(let i=0;i<240;i++){
      const x=n(i,1)%352,y=n(i,2)%82;
      r(x,y,1,1,i%3?'#999adb':'#ffe3a9');
      if(i%15===0){r(x-1,y,3,1,steel);r(x,y-1,1,3,steel);r(x,y,1,1,ivory);}
    }
    // An eclipsed moon hangs over the gap in the last tier.
    d.drawImage(glows[1],89,-28,174,174);
    e(176,59,51,51,'#feb06e');e(176,59,49,49,ivory);
    e(176,58,47,47,'#442e60');e(176,57,46,46,'#211937');
    for(let i=0;i<60;i++){
      const a=i*PI/30;
      r(176+cos(a)*55,59+sin(a)*55,i%5?1:2,i%5?1:2,i%5?amber:ivory);
    }
    for(const s of [-1,1]){
      d.save();d.translate(176,0);d.scale(s,1);
      for(let k=0;k<14;k++){
        const x=10+k*15,y=74-n(k,s)%25;
        p([[x-26,89],[x,y],[x+13,y+6],[x+44,89]],'#342447');
        p([[x-26,89],[x,y],[x+8,y+4],[x-2,y+3]],'#634169');
      }
      for(let i=0;i<6;i++){
        const x=35+i*28,h=[51,35,69,49,76,97][i],y=99-h;
        const w=10+2*i;
        r(x,y,w,h,midnight);r(x+2,y,w-5,h,stone);
        r(x+2,y,2,h,slate);r(x+5,y,2,h,shadow);
        for(let j=y+6;j<99;j+=12){
          r(x,j,w,2,shadow);r(x+1,j+2,w-7,1,slate);
          r(x,j+2,1,9,ochre);
        }
        r(x-3,y-3,w+6,6,shadow);r(x-4,y-4,w+8,2,slate);r(x-3,y-4,5,1,amber);
        if(i%2===0){
          p([[x+3,y+1],[x+w-3,y+1],[x+w-4,y+29],[x+w/2,y+24],[x+3,y+30]],'#8c3258');
          r(x+5,y+2,2,17,'#cb5361');
        }
      }
      d.restore();
    }
    // Elliptical tiers, each casting a narrow shadow onto the one below.
    r(0,83,352,133,shadow);
    for(let k=0;k<7;k++){
      const y=127+k*7;
      e(176,y,214,55,midnight);e(176,y+2,214,55,slate);
      e(176,y+4,214,55,stone);
      for(let j=0;j<30;j++){
        const a=(j+.5*(k%2))*PI/30;
        r(176+214*cos(a),y+2-55*sin(a),2,5,shadow);
      }
    }
    r(0,111,352,105,'#11172f');
    for(let i=0;i<420;i++){
      const x=n(i,8)%352,y=111+n(i,9)%104;
      r(x,y,1+n(i,2)%15,1,i%3?'#182044':'#21305a');
    }
    for(const radius of [143,138,79]){
      for(let j=0;j<720;j++){
        const a=j*PI/360;
        r(176+radius*cos(a),160+radius*.29*sin(a),2,1,j%11?slate:ochre);
      }
    }
    for(let j=0;j<24;j++){
      const a=j*PI/12,x=176+126*cos(a),y=160+37*sin(a);
      p([[x-4,y],[x,y-2],[x+4,y],[x,y+2]],j%3?rim:amber);
    }
    return tile;
  }
  // The flames narrow as they rise. Each slice inherits the wind a little
  // later than the one below it, so the tips trail the moving base.
  function brazier(d,r,x,y,h,t,index,lit){
    const phase=t*8+index*2.1;
    r(x-7,y+2,15,18,midnight);r(x-4,y,9,19,stone);r(x-4,y+4,2,13,slate);
    r(x-9,y+15,19,5,shadow);r(x-8,y+15,17,1,ochre);
    for(let k=0;k<6;k++)r(x-11+k,y+k,23-2*k,1,k%3?shadow:ochre);
    r(x-12,y-2,25,3,midnight);r(x-11,y-2,23,1,rim);
    if(!lit)return;
    const peak=round(h*lit*(1+.09*sin(phase)+.05*cos(1.7*phase)));
    const shade=lit<.7?0:1;
    d.drawImage(glows[shade],x-34,y-peak-30,68,peak+48);
    for(let k=0;k<peak;k++){
      const u=k/peak,flow=phase-6*u;
      const a=x+round(u*(5*sin(flow)+3*cos(flow*.53)));
      const w=round((1-u)*(8+2*sin(flow+.5)));
      const c=lit<.7||u<.22?'#2589ff':u<.48?'#ed6234':'#ff943c';
      r(a-w,y-k-3,2*w+1,1,c);
      if(w>1)r(a-w+2,y-k-3,2*w-2,1,lit<.7||u<.27?'#68f1ff':'#ffcd49');
      if(w>3)r(a-w+4,y-k-3,2*w-6,1,ivory);
      if(k<peak*.53){
        const side=round(9+2*sin(flow)-6*u);
        r(x-side,y-k-2,2,1,'#ffb041');r(x+side,y-k-2,1,1,'#ff7954');
      }
    }
    r(x-10,y,21,1,amber);r(x-5,y+4,1,10,'#bf5949');r(x+2,y+5,1,8,ochre);
    for(let j=0;j<8;j++){
      const u=(t*(.61+.06*j)+j*.37+index*.76)%1;
      r(x+12*sin(4*u+j+index)*u,y-u*(peak+17),1,1+(j%2),j%2?amber:ivory);
    }
  }
  function stage(d,t,age){
    if(!backdrop)backdrop=stonework();
    const {rect:r}=FarmArt.brush(d);
    d.drawImage(backdrop,0,0);
    const bowls=[[140,71,22],[97,75,31],[53,84,37],[14,91,45]];
    for(let i=0;i<8;i++){
      const [x,y,h]=bowls[i>>1];
      brazier(d,r,i%2?352-x:x,y,h,t,i,ease((age-.25-i*.31)/.42));
    }
    // Reflect the lit masonry across the waterline, bending strips of
    // actual firelight with the two wave trains passing through the bowl.
    reflection.getContext('2d').drawImage(d.canvas,0,(d.canvas.height-216)/2,352,111,0,0,352,111);
    d.save();d.globalAlpha=.36;
    for(let j=0;j<104;j+=2){
      const drift=round((sin(j*.47+t*3)+cos(j*.28-t*2))*(1+j*.035));
      d.drawImage(reflection,0,109-j,352,2,drift,111+j,352,2);
    }
    d.restore();
    for(let i=0;i<85;i++){
      const x=(i*233+round(sin(t+i)*6))%352,y=112+i*43%99;
      if(sin(t*2+i)>.23)r(x,y,2+i%8,1,i%5?'#629ed272':'#f3ab6b9b');
    }
    for(let i=0;i<50;i++){
      const y=round((t*72+i*51)%213),x=(i*97+round(t*6))%352;
      if(y<110)r(x,y,1,4,'#8fa6dc45');
      else if(y<128)r(x-3,114+i*11%98,7,1,'#77b1d477');
    }
  }
  function arena(d,t){
    d.save();d.imageSmoothingEnabled=false;stage(d,t,9);d.restore();
  }
  function entrance(d,age){
    const t=Math.max(0,age),arrival=ease((t-1.6)/1.66),split=clamp((t-6.43)/1.08);
    const {rect:r,ellipse:e}=FarmArt.brush(d);
    d.save();d.imageSmoothingEnabled=false;
    stage(d,t,t);
    // Two waves in the supplied recording crest at 3.3 and 7.1 seconds.
    for(const at of [3.22,7.07]){
      const u=t-at;
      if(u<0||u>1.5)continue;
      d.save();d.globalAlpha=1-u/1.5;
      for(let i=0;i<132;i++){
        const a=i*PI/66;
        r(176+180*u*cos(a),177+34*u*sin(a),3,1,i%3?steel:ivory);
      }
      d.globalAlpha*=.26*clamp(1-u*3);r(0,0,352,216,'#cafaff');d.restore();
    }
    if(arrival>0){
      d.save();d.globalAlpha=clamp(arrival*2);
      const y=round(179-(1-arrival)*172);
      e(176,183,round(58*arrival),5,'#0a0c24a6');
      d.drawImage(glows[2],64,y-205,224,224);
      FarmSixArt.draw(d,'cloud',176,y,t,{scale:2,face:'left',reveal:split,pose:t>5.45&&split<.65?'cast':'idle'});
      d.restore();
    }
    const dark=1-ease(t/.9);
    if(dark){d.globalAlpha=dark;r(0,0,352,216,midnight);}
    d.restore();
  }
  return {entrance,arena};
})();
