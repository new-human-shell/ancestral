/* The flooded amphitheater. Both scenes share the same lamps and waterline. Time is in seconds. */
'use strict';
window.FarmSixStorm=(()=>{
  const {sin,cos,round,PI}=Math,clamp=k=>Math.min(1,Math.max(0,k));
  const ease=k=>{const f=clamp(k);return f*f*(3-2*f);};
  const midnight='#101026',shadow='#201b38',stone='#34345b',slate='#554c75',
    rim='#8b7fa0',steel='#788acc',ivory='#fffbd1',ochre='#bd7650',amber='#ffbf61';
  const sheet=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  const overscan=160;
  let backdrop,reflection,glows;
  function glow(c){
    const tile=sheet(65,65),d=tile.getContext('2d'),g=d.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,c+'da');g.addColorStop(.4,c+'50');g.addColorStop(1,c+'00');
    d.fillStyle=g;d.fillRect(0,0,65,65);return tile;
  }
  function stonework(){
    const tile=sheet(352,216+overscan*2),d=tile.getContext('2d');
    d.translate(0,overscan);
    const {rect:r,ellipse:e,poly:p}=FarmArt.brush(d),n=FarmArt.noise;
    glows=[glow('#188cfd'),glow('#ff993d'),glow('#8bcfff')];
    reflection=sheet(352,111);
    const night=['#0a0c25','#101234','#191a43','#25204f','#34255c','#542e69','#78376b','#b75568','#e87a69'];
    night.forEach((c,i)=>r(0,i*10,352,11,c));
    // As the camera opens vertically, the broken tops of the columns
    // lead upward to a band of stars. The moon stays behind the cloud.
    r(0,-overscan,352,overscan,night[0]);
    for(let j=0;j<8;j++)r(0,-overscan+j*17,352,17,['#302653','#252048','#1c1b45','#161a40','#15193a','#121437','#101135','#0c0d2b'][j]);
    for(let i=0;i<240;i++){
      const x=n(i,17)%352,y=n(i,23)%overscan-overscan;
      r(x,y,1,1,i%3?'#8d90cd':'#3a386e');
      if(i%22===0){r(x-2,y,5,1,steel);r(x,y-2,1,5,steel);r(x,y,1,1,ivory);}
    }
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
      // The two arches have crumbled at different heights.
      for(const [x,h] of [[103,-51],[145,-118]]){
        const y=h+(s===1?28:0),width=x===103?17:24;
        p([[x,83],[x,y+9],[x+7,y],[x+12,y+8],[x+width,y+4],[x+width,83]],midnight);
        r(x+1,y+11,width-3,72-y,shadow);r(x+2,y+10,2,72-y,slate);
        for(let yy=y+14;yy<42;yy+=17){
          r(x,yy,width,3,midnight);r(x+1,yy+3,width-4,1,stone);
          r(x+1,yy+4,2,1,ochre);r(x+6,yy+4,2,13,stone);
        }
        for(let i=0;i<7;i++)r(x+3+n(i,x)%16,y-8-n(i,s)%32,3,3,stone);
      }
      p([[103,-22],[103,-9],[70,-18],[33,-18],[33,-25],[53,-29],[53,-35],[75,-30]],midnight);
      r(58,-21,55,2,stone);r(97,-19,29,4,stone);r(97,-19,29,1,ochre);
      for(let x=63;x<94;x+=9){
        const y=-11+n(x,s)%18;
        r(x,-19,1,y+19,ochre);p([[x-2,y],[x,y-5],[x+3,y],[x,y+6]],ochre);
        r(x-1,y-1,3,2,amber);
      }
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
    // A near ledge, high enough to see the large foreground lanterns in
    // portrait. The central pool reaches the edge of the shorter frame.
    r(0,216,352,overscan,'#11172f');
    for(let i=0;i<190;i++)r(n(i,12)%352,216+n(i,13)%57,2+n(i,2)%16,1,i%2?stone:'#182044');
    for(let i=0;i<7;i++){
      const y=181+12*i;
      for(let x=0;x<352;x++){
        const k=round(y+81*Math.sqrt(1-((x-176)/197)**2));
        r(x,k,1,12,i%2?shadow:midnight);r(x,k,1,2,stone);
        if(i%3===0)r(x,k,1,1,ochre);
        if((x+33*i)%61===0)r(x,k+2,1,9,'#070820');
      }
    }
    r(0,346,352,30,midnight);
    return tile;
  }
  // The flames narrow as they rise. Each slice inherits the wind a little
  // later than the one below it, so the tips trail the moving base.
  function brazier(d,r,x,y,h,t,index,lit,gust=0){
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
      const a=x+round(u*(5*sin(flow)+3*cos(flow*.53))+u*u*gust*19);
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
  function stage(d,t,age,gust=0){
    if(!backdrop)backdrop=stonework();
    const {rect:r}=FarmArt.brush(d);
    const margin=(d.canvas.height-216)/2;
    d.drawImage(backdrop,0,-overscan);
    if(margin>0){
      const m=(t%5.6)/1.5;
      if(m<1)for(let j=0;j<26;j++){
        const x=round(283-231*m+j*1.7),y=round(-158+132*m-j);
        r(x,y,2,1,j<4?ivory:j<13?steel:slate);
      }
    }
    const bowls=[[140,71,22],[97,75,31],[53,84,37],[14,91,45]];
    for(let i=0;i<8;i++){
      const [x,y,h]=bowls[i>>1];
      const k=i%2?1:-1,lit=ease((age-.25-i*.31)/.42);
      brazier(d,r,176+k*(176-x),y,h*(1+.55*gust),t,i,lit,k*gust);
    }
    // Reflect the lit masonry across the waterline, bending strips of
    // actual firelight with the two wave trains passing through the bowl.
    reflection.getContext('2d').drawImage(d.canvas,d.canvas.sixLeft||0,margin,352,111,0,0,352,111);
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
    if(margin>0){
      for(const k of [-1,1]){
        d.save();d.translate(176+k*133,291);d.scale(2,2);
        brazier(d,r,0,0,31+7*gust,t,k+12,ease((age-.45)/.5),-k*.3);
        d.restore();
      }
      for(let j=0;j<34;j++){
        const u=(t*.22+j*.281)%1;
        r(176+(j%2?1:-1)*(124-u*77+13*sin(t+j)),285-u*123,1,j%2?3:1,j%3?ochre:amber);
      }
    }
    for(let i=0;i<50;i++){
      const y=round((t*72+i*51)%213),x=(i*97+round(t*6))%352;
      if(y<110)r(x,y,1,4,'#8fa6dc45');
      else if(y<128)r(x-3,114+i*11%98,7,1,'#77b1d477');
    }
  }
  // Alternating strands pass in front of and behind the mantle. Each
  // carries a bright seed, which blows away as the wind subsides.
  function wind(d,t,x,y,radius,force,front){
    if(force<=0)return;
    const {rect:r}=FarmArt.brush(d);
    for(let j=0;j<8;j++){
      const a=j*PI/4+t*(j%2?3.9:4.4);
      const v=(Math.floor(j/2)-1.5)*radius*.24;
      const len=round(force*31);
      for(let k=0;k<len;k++){
        const p=a-k*.039,b=radius*(.74+j%3*.14),h=sin(p);
        if((h>0)!==front)continue;
        const u=x+round(cos(p)*b),z=y+round(v+h*b*.18+cos(p)*v*.53);
        const w=round(1+3*force*(1-k/len));
        r(u-2,z-w,5,w*2+1,'#090820');
        r(u-2,z-w,5,1,j%2?slate:'#9a72a5');
        if(k<4)r(u-1,z,3,2,k?ochre:ivory);
      }
    }
  }
  function arena(d,t,gust=0){
    d.save();d.imageSmoothingEnabled=false;stage(d,t,9,gust);d.restore();
  }
  function entrance(d,age){
    const t=Math.max(0,age),arrival=ease((t-.42)/2.6),split=clamp((t-3.38)/1.33);
    const gust=ease((t-5)/.84)*(1-ease((t-8.05)/.8));
    const margin=(d.canvas.height-216)/2;
    const {rect:r,ellipse:e}=FarmArt.brush(d);
    d.save();d.imageSmoothingEnabled=false;
    stage(d,t,t,gust);
    // The storm arrives in silence. The first crest in the recording
    // lands 3.3 seconds after the wind starts, on the second ripple.
    for(const at of [3.02,8.3]){
      const u=t-at;
      if(u<0||u>1.5)continue;
      d.save();d.globalAlpha=1-u/1.5;
      for(let i=0;i<132;i++){
        const a=i*PI/66;
        r(176+180*u*cos(a),177+34*u*sin(a),3,1,i%3?steel:ivory);
      }
      d.globalAlpha*=.26*clamp(1-u*3);r(0,-margin,352,d.canvas.height,'#cafaff');d.restore();
    }
    if(arrival>0){
      d.save();d.globalAlpha=clamp(arrival*2);
      const y=round(182-(1-arrival)*(172+margin));
      e(176,183,round(58*arrival),5,'#0a0c24a6');
      d.drawImage(glows[2],64,y-205,224,224);
      // Keep his back to the party through the line. The hem still moves
      // in the wind when the entrance pauses to let the player read.
      wind(d,t,176,y-76,143,gust,false);
      const glance=ease((t-4.52)/.28)*(1-ease((t-5.18)/.34));
      const casting=t>5.67&&t<8.24;
      FarmSixArt.draw(d,'cloud',176,y,t,{scale:2,face:'left',reveal:split,glance,
        progress:casting?(t-5.67)/2.57:undefined,pose:casting?'cast':'idle'});
      wind(d,t,176,y-76,143,gust,true);
      d.restore();
    }
    const dark=1-ease(t/.9);
    if(dark){d.globalAlpha=dark;r(0,-margin,352,d.canvas.height,midnight);}
    d.restore();
  }
  // The pay phone line opens into a portal large enough to pull someone through.
  // The same strip winds out of the doorway after it shuts.
  function rift(d,t){
    const {r,e,line}=FarmPlacesArt.kit(d.canvas);
    const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const open=ease(t/1.05),pull=ease((t-1.1)/2.37),gone=ease((t-3.25)/.56);
    const reach=ease(t/.8),fall=ease((t-2.1)/.9);
    const size=open*(1-ease((t-3.7)/.65)),cx=262,cy=82;
    const jarrod=[round(146+116*pull),round(150-44*pull-18*sin(PI*pull))];
    const jason=[round(75+36*reach+53*pull-26*fall),round(158+7*fall)];
    arena(d,t,size*.53);
    d.save();d.imageSmoothingEnabled=false;
    const margin=(d.canvas.height-216)/2;
    d.globalAlpha=.4*size;r(0,-margin,352,d.canvas.height,midnight);d.globalAlpha=1;
    if(size>.01){
      d.drawImage(glows[2],cx-88*size,cy-88*size,176*size,176*size);
      e(cx,cy,64*size,64*size,'#8cc6f7');
      e(cx,cy,61*size,61*size,'#170f32');
      for(let i=0;i<4;i++)for(let j=0;j<83;j++){
        const u=j/83,angle=i*PI/2+u*6.9-(reduced?0:t*3.2),rad=(5+53*u)*size;
        const x=cx+cos(angle)*rad,y=cy+sin(angle)*rad;
        r(x,y,1+u*4,1+u*3,j%8===0?ivory:['#408ad6','#756fee','#b293f2','#83dcff'][i]);
      }
      for(let i=0;i<23;i++){
        const q=(t*.64+.137*i)%1,z=q*q,a=i*2.4;
        const x=cx+cos(a)*(111-90*z),y=cy+sin(a)*(111-90*z);
        if(x<349&&y>0)r(x,y,3,2,i%2?amber:ivory);
      }
    }
    const person=(id,[x,y],pose,face)=>{
      d.save();d.translate(x,y);d.scale(2,2);
      FarmSixArt.draw(d,id,0,0,t,{pose,face});d.restore();
    };
    person('yhwh',[60,120],'cast','right');
    if(gone<1){
      d.save();d.globalAlpha=1-gone;
      person('jarrod',jarrod,pull>.18?'hit':'idle','left');
      const [x,y]=jarrod;
      // His cuff catches on a length of telephone cord.
      for(let j=0;j<56;j++){
        const u=j/56;
        const a=x+10+(cx-10-x)*u,b=y-23+(cy+23-y)*u+(12-10*pull)*sin(5*PI*u+t*6);
        r(a,b,4,3,midnight);r(a,b,3,1,j%7?steel:ivory);
      }
      d.restore();
    }
    d.save();
    if(fall>0){
      d.translate(...jason);d.transform(1,0,-fall*.18,1-fall*.25,0,0);
      d.translate(-jason[0],-jason[1]);
    }
    person('jason',jason,t<.8?'walk':'idle','right');
    d.restore();
    if(pull<.5){
      const [x,y]=jason,[u,v]=jarrod;
      const arm=(a,b,c,h,skin)=>{
        line(a,b,c,h,shadow,6);line(a,b-1,c,h-1,skin,4);
      };
      const grip=Math.min(x+23,round((x+u)/2)),height=y-26-round(14*pull);
      arm(x+9,y-24,grip,height,'#edac83');
      arm(u-9,v-22,Math.max(grip,u-21),Math.min(v-14,height),'#fac59d');
    }
    const length=round(62*ease((t-3.52)/.7));
    for(let i=0;i<length;i++){
      const x=241-i,y=166-11*sin(.05*i)+4*sin(i*.18);
      r(x,y,2,3,midnight);r(x,y,2,1,steel);
    }
    d.restore();
  }
  return {entrance,arena,wind,rift};
})();
