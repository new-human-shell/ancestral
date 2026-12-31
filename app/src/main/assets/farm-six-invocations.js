/* The final battle. Each invocation is a seekable shot with the impact at
   78%. The battle owns time, skip, reduced motion, damage, captions, audio.
   No timers, downloads, randomness or mutations of the world behind it. */
'use strict';
window.FarmSixInvocations=(()=>{
  const {sin,cos,PI,min,max,abs,floor,hypot,atan2}=Math, tau=2*PI;
  const ice='#a0efff',ivory='#fff9dc',amber='#ffc462',red='#ff5539',
    ink='#08071a',silver='#c9d3ea',rose='#ff3774';
  const lengths={samson:32000,proxy:8300,goyslop:7100,idf:7700,mossad:6900,theft:6600,
    academic:7900,elsevier:7600,paywall:7200,bailiff:9200,typesetter:9400,chains:10200};
  const clamp=x=>min(1,max(0,x)),frac=x=>x-floor(x),seed=i=>frac(sin(i*17.17+13.8)*36171.133);
  const mix=(a,b,t)=>a+(b-a)*t;
  function ease(x){x=clamp(x);return x*x*(3-2*x);}
  // Looking down over the North Pacific puts all four locations in view.
  // Project once, including the terminator, then move the camera in 2D.
  const rad=PI/180,north=64*rad,centre=158;
  const sites=[[39.9,116.4],[17.4,78.5],[34.42,-119.7],[30.27,-97.74]].map(([lat,lon])=>{
    const a=lat*rad,b=(lon-centre)*rad;
    return [cos(a)*sin(b),cos(a)*cos(b)*sin(north)-sin(a)*cos(north)];
  });
  let earth,projection;
  // Spread texture preparation over earlier frames. Seeking straight to
  // orbit finishes any missing rows synchronously with the same image.
  function* surfaceRows(){
    const map=window.FarmLand?.(),size=448;
    const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
    const d=canvas.getContext('2d'),img=d.createImageData(size,size),data=img.data;
    const grain=new Float32Array(65536);
    for(let i=0;i<grain.length;i++)grain[i]=seed(i);
    function noise(x,y){
      const a=floor(x),b=floor(y),i=(a+b*256)&65535,u=x-a,v=y-b;
      return mix(mix(grain[i],grain[(i+1)&65535],u),mix(grain[(i+256)&65535],grain[(i+257)&65535],u),v);
    }
    const sn=sin(north),cs=cos(north);
    for(let j=0,k=0;j<size;j++){
      if(j&&j%12===0)yield;
      for(let i=0;i<size;i++,k+=4){
        const x=(2*i+1)/size-1,y=(2*j+1)/size-1,q=1-x*x-y*y;
        if(q<0)continue;
        const z=Math.sqrt(q),lat=Math.asin(z*sn-y*cs)/rad;
        const lon=(centre+Math.atan2(x,z*cs+y*sn)/rad+540)%360;
        const a=min(719,floor((90-lat)*4))*1440+floor(lon*4);
        const hill=noise(x*26,y*26),land=map?map[a]:noise(x*4,y*4)>.54;
        const sun=clamp(.28-x*.66-y*.75+z*.15),rim=(1-z)**3;
        const ice=lat+hill*8+noise(9*x,9*y)*6>86,night=land&&!ice&&lat<62&&hill>.52&&grain[k&65535]>.927;
        const warp=noise(7*x,7*y);
        const cloud=clamp((noise(16*x+2*warp,27*y+5*warp)+.6*noise(x*47,y*67)+.26*noise(x*147,y*141)-1.06)*2);
        const lit=.54+.44*hill;
        const haze=cloud*(.2+.8*sun);
        data[k]=(night?223:8)+sun*(ice?196:land?78*lit:12)+haze*143+rim*102;
        data[k+1]=(night?129:16)+sun*(ice?208:land?143*lit:82)+haze*155+rim*181;
        data[k+2]=(night?67:40)+sun*(ice?201:land?133*lit:109)+haze*141+rim*225;
        data[k+3]=255;
      }
    }
    d.putImageData(img,0,0);earth=canvas;
  }
  function globe(finish){
    if(!earth){
      projection??=surfaceRows();
      do{projection.next();}while(finish&&!earth);
      if(earth)projection=null;
    }
    return earth;
  }
  function draw(c,w,h,key,p,sky,drawCast){
    if(!(p>0&&p<1&&w>0&&h>0&&Object.hasOwn(lengths,key)))return;
    frame(c,w,h,key,p,sky,false,drawCast);
  }
  function giant(c,key,x,feetY,height,tSeconds=0){
    if(!(height>0)||(key!=='bailiff'&&key!=='typesetter'))return;
    c.save();
    try{
      c.translate(x-height/2,feetY-height);
      frame(c,height,height,key,tSeconds*.32,null,true);
    }finally{c.restore();}
  }
  function frame(c,w,h,key,p,sky,standing,drawCast){
    // The entire center square stays in view. The set extends on both axes
    // for portrait displays, landscape phones and ultrawide windows.
    const sets=window.FarmSixTableaux;
    const scale=min(w,h)/640,X=w/(2*scale),Y=h/(2*scale),R=hypot(X,Y);
    const ramp=(a,b)=>ease((p-a)/(b-a)),phase=(a,b)=>clamp((p-a)/(b-a));
    const hit=ramp(.755,.78)*(1-ramp(.78,.9));
    function at(x,y,s=1,angle=0,sy=s){
      c.save();c.translate(x,y);if(angle)c.rotate(angle);c.scale(s,sy);
    }
    function end(){c.restore();}
    function cast(){
      if(!drawCast)return;
      c.save();c.scale(1/scale,1/scale);c.translate(-w/2,-h/2);
      // The caster remains solid through the opening crossfade.
      if(p<.08)c.globalAlpha=1;
      try{drawCast(c,w,h,key,p);}finally{end();}
    }
    function stops(g,colors){
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
    }
    const grad=(x,y,u,v,...colors)=>stops(c.createLinearGradient(x,y,u,v),colors);
    const light=(x,y,r,...colors)=>stops(c.createRadialGradient(x,y,0,x,y,r),colors);
    const gold=(x,y,u,v)=>grad(x,y,u,v,'#502134','#a56034','#fff4bd','#ca7a32','#62303a',amber);
    const metal=(x,y,u,v)=>grad(x,y,u,v,'#1b1c39','#637395','#f2f5f6','#79819d','#24233c','#adbfe1');
    function box(x,y,a,b,f){c.fillStyle=f;c.fillRect(x,y,a,b);}
    function wash(f){box(-X,-Y,2*X,2*Y,f);}
    // The same opening in the clouds appears from different angles as the
    // spell leaves the arena. The invocation also runs without any images.
    function clouds(opacity,angle=0,size=1){
      if(!sky?.width||sky.complete===false||sky.naturalWidth===0)return;
      const r=R*size;
      at(0,0,1,angle);
      c.globalAlpha*=opacity;c.drawImage(sky,-r,-r,r*2,r*2);end();
    }
    function flare(x,y,len,tint){
      const brush=grad(x-len,y,x+len,y,tint+'00',tint+'b0',ivory,tint+'b0',tint+'00');
      oval(x,y,len,1.4,brush);
      oval(x,y,len*.75,4,grad(x-len*.75,y,x+len*.75,y,tint+'00',tint+'70',tint+'00'));
    }
    function paint(f,s,b){
      if(f){c.fillStyle=f;c.fill();}
      if(s){c.strokeStyle=s;c.lineWidth=b;c.stroke();}
    }
    function shape(f,...coords){
      c.beginPath();c.moveTo(coords[0],coords[1]);
      for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
      c.closePath();paint(f);
    }
    function line(x,y,u,v,f,b=2){
      c.beginPath();c.moveTo(x,y);c.lineTo(u,v);paint(null,f,b);
    }
    function oval(x,y,a,b,f,s,n=2,angle=0){
      c.beginPath();c.ellipse(x,y,max(.001,a),max(.001,b),angle,0,tau);paint(f,s,n);
    }
    function arc(r,a,b,f,n){
      c.beginPath();c.arc(0,0,r,a,b);paint(null,f,n);
    }
    function glow(x,y,r,tint,opacity=1){
      if(r<.2||opacity<=0)return;
      const alpha=c.globalAlpha;c.globalAlpha*=clamp(opacity);
      box(x-r,y-r,r*2,r*2,light(x,y,r,tint,tint+'55',tint+'00'));c.globalAlpha=alpha;
    }
    function shine(x,y,size,tint){
      if(size<.2)return;
      glow(x,y,size*1.3,tint,.52);
      shape(ivory,x-size,y,x-2,y-2,x,y-size*.6,x+2,y-2,x+size,y,x+2,y+2,x,y+size*.6,x-2,y+2);
    }
    function words(text,x,y,size,color,width=540,face='monospace'){
      c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px '+face;
      c.fillStyle=color;c.fillText(text,x,y,width);
    }
    function stars(t,tint=ice){
      for(let i=0;i<157;i++){
        const a=seed(i)*tau,d=frac(seed(i+41)+t*.31),v=d*d*R;
        const x=cos(a)*v,y=sin(a)*v;
        if(abs(x)>X+5||abs(y)>Y+5)continue;
        if(i%19===0)shine(x,y,11*d,tint);
        else box(x,y,2*d,2*d,i%3?tint:ivory);
      }
    }
    function debris(t,tint,count=66){
      for(let i=0;i<count;i++){
        const k=frac(seed(i)+t),z=k*k,x=seed(i+109)*2*X-X,y=(1-2*k)*Y;
        line(x,y,x-4*z,y+15*z,tint,z*4);
        if(i%13===0)glow(x,y,13*z,tint);
      }
    }
    function shock(t,tint,flat=.62){
      if(t<=0||t>=1)return;
      at(0,0);c.globalAlpha*=1-t*t;
      for(let i=0;i<3;i++){
        const r=max(0,t-.045*i)**.65*R;
        oval(0,0,r,r*flat,null,i?ivory:tint,i===0?12:2);
      }
      for(let i=0;i<84;i++){
        const a=2.4*i,s=seed(i),u=(.12+s)*R*t;
        line(cos(a)*u,sin(a)*u,cos(a)*u*(1-s*t*.4),sin(a)*u*(1-s*t*.4),i%3?tint:ivory,1+s*4);
      }
      glow(0,0,410*(1-t),tint);glow(0,0,230*(1-t),ivory);
      end();
    }
    function dial(radius,count,color,n=8){
      c.beginPath();
      for(let i=0;i<count;i++){
        const a=i*tau/count,d=radius-(i%5?1:2)*n;
        c.moveTo(cos(a)*d,sin(a)*d);c.lineTo(cos(a)*radius,sin(a)*radius);
      }
      paint(null,color,2);
    }
    function lightning(radius,count,tint){
      if(radius<=0)return;
      for(let i=0;i<count;i++){
        at(0,0,1,i*tau/count+.51*sin(i+p*3));
        c.beginPath();c.moveTo(0,0);
        for(let j=1;j<=14;j++){
          const bend=sin(i*15+j*5+p*37)*.4+seed(181*i+j)-.5;
          c.lineTo(j*radius/14,bend*radius*.119);
        }
        paint(null,tint+'40',10);paint(null,tint,3);paint(null,ivory,1);end();
      }
    }
    function pillar(side,t){
      at(side*(175+73*t),20+(Y*1.42+410)*t,side,-side*(.05+t*.75),1);
      box(-47,-230,94,1200,metal(-47,0,47,0));
      for(let i=0;i<7;i++)box(-38+i*11,-230,7,1200,grad(-38+i*11,0,-31+i*11,0,'#130d29dd','#69648933'));
      for(let k=0;k<6;k++){
        box(-52,k*140-212,104,12,gold(-53,0,53,0));box(-50,k*140-210,100,2,ivory);
      }
      shape(metal(-84,0,84,0),-80,-270,80,-270,49,-224,-49,-224);
      box(-83,-285,166,21,gold(-75,0,75,0));box(-84,-285,168,3,ivory);
      for(let i=0;i<6;i++)oval(-55+i*22,-246,9,9,ink,amber,3);
      shape(gold(-36,-47,43,2),-53,-97,0,-178,53,-97,0,-22);
      shape(ink,-37,-97,0,-157,37,-97,0,-39);
      shape(amber,-17,-97,0,-136,17,-97,0,-58);
      shine(0,-97,27,ivory);
      end();
    }
    // The ring of the eclipse, four matching watches, the ring around the
    // caster, then the limb of Earth. All cuts use the battle's clock.
    function samson(){
      if(p<.68)globe(false);
      if(p>=.08&&p<.68||p>=.75&&p<.885){
        // Compose the streets and all four feeds below the spell name.
        // On short phones the old banner hid the top of the watches.
        const top=min(42,h*.21)/scale,half=Y-top*.5;
        wash(ink);at(0,top*.5);
        if(p<.52){
          const track=(p-.08)/.11,city=min(3,floor(track));
          sets.walk(c,X,half,city,track-city);
        }else if(p<.61)sets.relay(c,X,half,phase(.52,.61));
        else if(p<.68)sets.align(c,X,half,phase(.61,.68));
        else sets.fallout(c,X,half,phase(.75,.885));
        end();
        return;
      }

      wash(grad(0,-Y,0,Y,'#060523','#171442','#902c5c','#141026'));
      clouds(p<.885?.52:.23,p*2.37,1.17);
      stars(p*.51);
      if(p<.08){
        const t=p/.08,approach=ease(t/.63),collapse=ease((t-.59)/.43);
        at(0,0,.66+.38*approach+.46*collapse,-.36*(1-approach));
        const r=117+approach*41;
        glow(0,0,r*2.5,red);glow(0,0,r*1.56,amber);
        oval(0,0,r,r,light(-r*.3,-r*.4,r*1.5,ivory,'#fff1b2',amber,red),ivory,4);
        const offset=-348*(1-approach);
        oval(offset,0,r*.96,r*.96,grad(0,-r,0,r,'#040720','#140922','#461125'));
        flare(offset+r*.69,-r*.664,210,amber);
        shine(offset+r*.69,-r*.664,135,amber);
        for(const side of [-1,1])pillar(side,collapse+1-approach);
        end();
        return;
      }
      if(p<.75){
        const power=ramp(.68,.735);
        cast();
        at(0,6,1,p*7);
        oval(0,0,239+power*51,239+power*51,null,amber,4);
        dial(238+power*51,60,ivory,11);
        end();
        debris(p*5,amber);
        glow(0,-52,136+power*251,amber,.73*power);
        flare(0,-52,power*287,ivory);
        lightning(power**3*432,9,'#de88ff');
        return;
      }
      // Ascend over the Pacific. Pressure fronts follow the sphere and
      // disappear behind the horizon before the final ring hits the arena.
      const t=phase(.885,1),pull=ease(t/.65),burn=ease(t/.51);
      const r=488-333*pull,y=374-371*pull;
      at(0,y,r/100,-.2+.35*t);
      oval(0,0,121,121,stops(c.createRadialGradient(0,0,99,0,0,121),
        ['#acf5ff','#409cf65a','#305afa00']));
      c.drawImage(globe(true),-100,-100,200,200);
      oval(0,0,100,100,null,'#c6faff',.55);
      for(let i=0;i<sites.length;i++){
        const [u,v]=sites[i],z=Math.sqrt(1-u*u-v*v),a=atan2(v,u);
        const energy=1-.69*burn,reach=.06+.72*burn;
        at(0,0,1,a);
        const x=hypot(u,v)*100;
        // Project a circle around the surface normal at the epicentre.
        for(let j=0;j<3;j++){
          const k=reach*(1-.078*j),cx=x*cos(k),b=100*sin(k);
          const edge=Math.acos(clamp(z*cos(k)*100/(x*sin(k))));
          c.beginPath();c.ellipse(cx,0,b*z,b,0,edge,tau-edge);
          paint(null,j===1?'#fff5b0':j?'#ff6331a6':'#ff962daa',j===1?.48:1.1);
        }
        glow(x,0,14+23*burn,'#fd3d1f',energy+.22);
        glow(x,0,8+11*burn,'#ff9c14',energy);
        glow(x,0,5+3*burn,ivory);
        for(let j=0;j<14;j++){
          const q=2.4*j,d=seed(i*16+j)*7;
          oval(x+cos(q)*d*z,sin(q)*d,1.2*z,1.1,j%3?amber:ivory);
        }
        end();
      }
      end();
      const wave=phase(.932,1);
      if(wave){
        at(0,y,1,-.27);shock(wave,amber,.34);end();
      }
      glow(0,y,r*1.43,red,.27*burn);
      flare(0,y,229*burn,ivory);
    }
    function chess(){
      const y0=-35,horizon=Y-y0;
      box(-X,y0,2*X,horizon,grad(0,y0,0,Y,'#180f2a','#5c355f','#130d23'));
      for(let i=0;i<10;i++){
        const t=(i+.2)/10,k=(i+1.2)/10,y=y0+t*t*horizon,v=y0+k*k*horizon;
        const a=26+300*t*t,b=26+300*k*k;
        for(let j=-16+i%2;j<15;j+=2)
          shape('#100f24',a*j,y,a*(j+1),y,b*(j+1),v,b*j,v);
      }
      box(-X,y0-20,X*2,200,grad(0,y0,0,y0+162,'#e1759388','#f2799800'));
    }
    function proxy(){
      wash(grad(-X,0,X,0,'#044568','#1c1738','#6c153e'));
      clouds(.4,-.35+p*.3,1.15);
      chess();debris(.65*p,amber,33);
      const lunge=ramp(.48,.755);
      sets.duel(c,X,Y,p);
      at(0,-50,1,p*5);
      for(let i=0;i<2;i++)arc(280-230*lunge,i*PI-1.2,i*PI+1.4,i?rose:ice,3+15*lunge);
      shock(phase(.746,.994),ivory);end();
    }
    function can(){
      const rim=metal(-80,0,80,0);
      oval(0,88,85,23,rim);
      box(-85,-92,170,180,rim);
      box(-84,-85,168,161,grad(-84,0,84,0,'#5c1336','#fe3c58','#ff9875','#f92150','#64173a'));
      oval(0,75,84,19,grad(-84,0,84,0,'#5c1336','#fe3c58','#ff9875','#f92150','#64173a'));
      oval(0,-92,85,24,ink,rim,9);
      oval(0,-92,85,24,rim,ivory);
      oval(0,-92,69,16,null,'#646786');oval(0,-92,23,8,ink,silver,6);
      box(-84,-52,168,72,grad(-84,0,84,0,'#937356','#fffde3','#ffd2ab','#936655'));
      words('SLOP',0,-13,45,'#a81042',143,'serif');
      words('ORIGINAL',0,50,17,ivory,130);
      line(-81,78,77,78,amber);
    }
    function goyslop(){
      wash(grad(0,-Y,0,Y,'#60185a','#fe456b','#ffbb83'));
      at(0,0,1,p*.58);
      for(let i=0;i<32;i++){
        const a=i*PI/16;
        shape('#ffba6a54',0,0,sin(a)*R,cos(a)*R,sin(a+.1)*R,cos(a+.1)*R);
      }
      end();
      // A shopping channel gives the tin a hero shot, then loses the feed.
      const open=ramp(.38,.62),launch=ramp(.58,.81);
      for(let i=0;i<16;i++){
        const a=i*tau/16+p*2,r=420-108*ramp(.07,.43)+300*launch;
        at(r*sin(a),r*cos(a),.51+.09*sin(a*2),-a-PI);can();end();
      }
      at(0,56+220*launch,1.67+.32*open,-.5+.68*ramp(.04,.48));
      sets.displayTin(c,X,Y,phase(.23,.74),open);
      if(open>0){
        const colors=['#ff8a9c','#cf4266','#ffccb1'];
        for(let i=0;i<48;i++){
          const a=seed(i)*2.15-1.075,k=frac(seed(i+96)+2*launch),r=open*(35+220*k);
          const x=sin(a)*r,y=-96-cos(a)*r+k*k*launch*380;
          const s=9+18*seed(i+88);
          oval(x,y,s,s*1.32,colors[i%3],'#9b274f',1,a);
          oval(x-s*.3,y-s*.67,s*.38,s*.24,'#fff2ca',null,0,a);
        }
      }
      end();
      const flood=ramp(.67,.95);
      if(flood){
        const y=Y+72-(2*Y+150)*flood;
        box(-X,y+9,2*X,Y-y,grad(0,y,0,Y,'#ffb6ab','#d33761','#741149'));
        for(let i=-X-30;i<X+50;i+=44){
          const v=y+17*sin(p*29+i*.021);
          oval(i,v,43,35,'#ffb6ab');oval(i,v-17,18,6,'#fff3c3');
        }
        for(let i=0;i<35;i++)oval(X*(2*seed(i)-1),y+44+seed(i+55)*2*Y,22,16,'#74083955');
      }
    }
    function idf(){
      const run=ramp(.31,.63),strike=ramp(.57,.793);
      wash(grad(0,-Y,0,Y,'#1c2151','#af5977','#fac681','#771939','#171731'));
      at(0,0,1,-.67+run*.81);
      glow(0,-110,444,amber);oval(0,-111,87,87,ivory);
      for(let i=0;i<(sky?.width?21:85);i++){
        const x=(frac(seed(i)+p*.6)*2-1)*R,y=seed(i+580)*R*.95-78;
        oval(x,y,50+180*seed(i+71),10+seed(i+10)*38,
          grad(0,y-22,0,y+40,'#ffeaafb8','#9a3a5bca','#3827509c'));
      }
      clouds(.52,.32-p*.42,1.32-p*.18);
      glow(0,-111,131,amber,.67);flare(0,-111,266,amber);
      sets.flyby(c,X,Y,phase(.168,.78));
      // Flares diverge first. The second wave closes in from both sides.
      if(p>.3)for(let i=0;i<16;i++){
        const k=phase(.31+i*.009,.73),x=(i%2?1:-1)*k*(150+i*33),y=-75+540*k*k;
        line(x*.48,-75+240*k*k,x,y,grad(x*.48,-75+240*k*k,x,y,'#ffeea100',ivory),3);
        shine(x,y,31*sin(k*PI),amber);
      }
      end();
      if(strike){
        for(let i=0;i<7;i++){
          const x=(i-3)*X*.37,y=mix(-Y,114-55*sin(i),ramp(.54+i*.013,.75+i*.008));
          line(x*2,-Y,x,y,red,16);line(x*2,-Y,x,y,ivory,5);
          glow(x,y,68+92*strike,amber);
          at(x,y,.5+.4*seed(i));shock(phase(.742+i*.007,.972),red);end();
        }
      }
    }
    function mossad(){
      wash('#04111e');
      if(p<.415){
        glow(0,0,440,ice,.69);
        sets.optic(c,X,Y,phase(.23,.415));
        return;
      }
      const zoom=ramp(.14,.5),close=ramp(.59,.786);
      at(0,0,.76+.7*zoom);
      for(const s of [-1,1]){
        at(288*s,-48,1,p*8*s);
        oval(0,0,161,161,'#32454f',ice,2);
        for(let i=0;i<6;i++){
          oval(104,0,39,34,ink,'#6e8b97',3);c.rotate(PI/3);
        }
        oval(0,0,53,53,metal(-40,0,40,0));oval(0,0,27,27,ink);end();
      }
      at(0,0,1,p*2);
      for(const [r,color] of [[207,'#4d5865'],[204,ink],[181,'#375066'],[171,ink],[156,'#446782']])
        oval(0,0,r,r,color);
      dial(202,120,ice,9);
      c.save();oval(0,0,155,155,'#0c1837');c.clip();
      for(let i=0;i<9;i++){
        c.rotate(tau/9);
        const v=99*(1-close);
        shape(grad(0,v,0,200,'#6083a2','#121c36','#637384'),-165,v,66,v,135,170,-121,185);
        line(-165,v,66,v,silver,1.6);
      }
      oval(0,0,99*(1-close),99*(1-close),light(0,0,96,ink,'#43234b','#009c99',ink),ice,2);
      end();
      glow(0,0,46+102*close,rose,.74);
      oval(-24,-28,13,7,ivory,null,0,-.66);
      end();end();
      // The scanner's trace is a sampled signal, drawn as one path.
      c.beginPath();
      for(let i=-X;i<=X;i+=5){
        const d=(1-abs(i)/X)*(1-close);
        c.lineTo(i,199+sin(i*.75+p*96)*sin(i*.047+p*25)*d*56);
      }
      paint(null,'#7dffdf',3);
      const y=Y*(phase(.08,.76)*2-1);
      box(-X,y-90,X*2,92,grad(0,y-90,0,y,'#3effcd00','#3effcd99'));line(-X,y,X,y,ice,2);
      if(p>.57)for(let i=0;i<13;i++){
        const w=2*X*ramp(.59+seed(i)*.14,.85);
        box(-X,Y*(i/6.5-1),w,Y/6.5-2,'#010515');
      }
      if(p>.73){
        at(0,0,ramp(.73,.83));
        box(-202,-43,404,86,rose);box(-198,-39,396,78,ink);
        words('REDACTED',0,0,58,rose);end();
      }
    }
    function coin(x,y,s,a){
      at(x,y,s,.42*sin(a),s);
      c.scale(.15+abs(cos(a))*.85,1);
      oval(0,4,27,27,'#944020',amber);
      oval(0,0,27,27,gold(-22,-22,22,22),ivory,2);
      oval(0,0,20,20,'#d3822c','#fff7a4',3);
      shape(ivory,-12,0,0,-18,12,0,0,18);end();
    }
    function theft(){
      wash(grad(0,-Y,0,Y,'#240a44','#582754','#101530'));
      at(0,-25,1+.33*ramp(.16,.64));
      glow(0,0,352,amber,.5);
      oval(0,0,183,183,ink,gold(-160,-150,170,150),27);dial(193,100,ivory,6);
      for(let i=0;i<7;i++){
        at(0,0,1,p*5+i*.89);
        arc(44+i*16,.5,4.3,i%2?amber:ivory,2);end();
      }
      sets.vault(c,X,Y,p);
      end();
      if(p>.24&&p<.8)for(let i=0;i<62;i++){
        const f=phase(.24+.18*seed(i+106),.77+.03*seed(i+77)),a=seed(i)*tau+f*4;
        const r=(1-f)**1.4*R*(.8+seed(i+50));
        if(r>6)coin(cos(a)*r,sin(a)*r-25,r/R*1.65+.22,i+p*15);
      }
      shock(phase(.78,.97),amber);
    }
    function page(x,y,size,a,detail=false){
      at(x,y,size,a);
      box(-81,-109,166,223,'#1f18357a');
      shape(grad(-69,-110,61,100,'#f5daae','#fffce5','#eac88f'),-80,-112,56,-112,80,-88,80,112,-80,112);
      shape('#a67b4c',56,-112,80,-88,56,-88);
      if(detail){
        words('JOURNAL OF',0,-83,14,'#3e2531',114,'serif');
        words('FREE INQUIRY',0,-62,17,'#3e2531',131,'serif');
      }else box(-55,-85,107,14,'#533542');
      line(-67,-48,67,-48,'#7f3842');
      for(let i=0;i<13;i++){
        box(-65,-37+i*10,i%4===3?37:60,4,'#664959');
        box(4,-37+i*10,i%5===4?29:60,4,'#664959');
      }
      end();
    }
    function archive(){
      wash(grad(0,-Y,0,Y,'#1d1024','#7f352b','#ecb65e','#311029'));
      glow(0,0,450,amber);
      for(const side of [-1,1]){
        at(0,0,side,0,1);
        // Receding stacks, different book spines on each shelf.
        for(let j=0;j<6;j++){
          const u=j/6,k=(j+1)/6,a=72+u*u*X,b=72+k*k*X;
          box(a,-Y,b-a,2*Y,'#2b1223');
          for(let i=-3;i<3;i++){
            shape('#4a2027',a,i*a*.67,b,i*b*.67,b,(i+1)*b*.67,a,(i+1)*a*.67);
            for(let n=0;n<4;n++){
              const t=a+(n+.1)*(b-a)/4,r=(b-a)/4-1;
              const y=(i+.8)*t*.67,height=(.37+.19*seed(i+j*6+n))*t;
              box(t,y-height,r,height,['#741934','#373151','#633334','#235059'][(n+j+i+4)%4]);
              box(t,y-height*.82,r,2,amber);
            }
            line(a,i*a*.67,b,i*b*.67,'#c48750',2);
          }
          box(a,-Y,2+j,Y*2,'#260f25');
        }
        end();
      }
      debris(.36*p,amber,31);
    }
    function academic(){
      archive();
      const slam=ramp(.69,.78);
      at(0,0,1+.22*hit);
      sets.paperStorm(c,X,Y,p,false);
      const come=ramp(.18,.54);
      at(0,0,.35+1.8*come,.6-.77*come);
      page(0,0,1,0,true);
      if(p<.69){
        const x=mix(-56,57,ramp(.4,.66)),y=45-8*cos(x*.17);
        at(x,y,.8,.46);
        shape('#110f33',0,0,-25,-83,-12,-186,11,-240,22,-104);
        for(let i=0;i<11;i++){
          line(-22+i*.84,-86-i*12,0,-55-i*12,'#65738a',2);
          line(0,-55-i*12,19,-89-i*12,'#6d6aa7',2);
        }
        line(0,0,5,-192,amber,2);end();
      }
      if(p>.68){
        at(0,6,1+2*(1-slam),-.15);
        box(-83,-23,166,46,'#ad1921');
        box(-79,-19,158,38,'#fbeacb');words('REJECTED',0,2,28,'#b21b2d',149);end();
      }
      end();end();
      if(p>.78){
        const f=phase(.78,.995);
        for(let i=0;i<49;i++){
          const a=i*2.4,r=f*R*seed(i);
          oval(r*cos(a),r*sin(a),4+seed(i+44)*9,2+12*f,'#9a122b',null,0,a);
        }
      }
    }
    function elsevier(){
      // Paper and ink close into a citation loop. Leaves become sharp type.
      wash(grad(0,-Y,0,Y,'#07102e','#194957','#ea7949','#540f3e'));
      clouds(.37,-.13-p*.47,1.1);
      const grow=ramp(.07,.48),spin=ramp(.4,.8);
      glow(0,-25,380,amber);
      stars(.37*p,ivory);
      at(0,0,1+.32*spin);
      for(let j=0;j<2;j++){
        const r=222+j*64;
        at(0,-9,1,(j?-1:1)*(p+spin*2));
        oval(0,0,r,r,null,ivory,1);dial(r,90,amber,5);
        end();
      }
      sets.paperStorm(c,X,Y,p,true);
      for(const s of [-1,1]){
        at(0,168,s,0,1);
        for(let k=0;k<6;k++){
          const y=178+k*15;
          shape(grad(0,0,y,0,'#825032','#fff6db','#ffb45a'),0,17-k*5,y,-k*13,y,20-k*13,0,27-k*5);
          line(0,21-k*5,y,13-k*13,ivory,2);
        }
        end();
      }
      at(0,149,grow,-PI*.5*spin,grow);
      function branch(n,l,id){
        const a=sin(id+p*2)*.11;
        c.save();c.rotate(a);
        shape('#191122',-n*4,2,-n*2,-l,n*2,-l,n*4,2);
        line(n*4,0,n*2,-l,amber,1.7);
        if(n>1)for(const s of [-1,1]){
          at(0,-l,.83,s*(.51+seed(n+id)*.38));branch(n-1,l*.83,id*2+s);end();
        }
        else{
          shape(ivory,0,0,-20,-53,1,-101,18,-50);
          line(0,0,2,-95,red,4);
          oval(0,0,9,9,amber);
        }
        end();
      }
      branch(6,111,2);
      end();end();
      if(p>.58){
        const cut=ramp(.64,.78);
        for(let i=0;i<12;i++){
          const a=i*PI/6+p;
          at(0,0,1,a);
          const y=(1-cut)*410;
          shape(ivory,0,y,31,y+138,0,y+234,-31,y+138);
          line(0,y,0,y+234,red,8);end();
        }
        shock(phase(.753,.98),amber);
      }
    }
    function lock(t){
      at(0,-22,1+hit*.16);
      at(0,-132+64*t);
      arc(79,PI,tau,ink,46);arc(79,PI,tau,silver,34);
      arc(79,PI,tau,ivory,7);
      for(const s of [-1,1])box(s*79-18,0,36,82,metal(s*79-19,0,s*79+18,0));
      end();
      for(const s of [1,.955,.895]){
        at(0,0,s);
        shape(s===1?ink:s>.9?gold(-132,-52,132,145):'#4c1930',-133,-3,133,-3,133,130,0,202,-133,130);
        end();
      }
      oval(0,78,73,73,gold(-55,22,42,148),amber,5);
      oval(0,67,24,24,ink);shape(ink,-15,66,15,66,24,126,-24,126);
      for(const s of [-1,1])for(const y of [20,112])oval(s*99,y,8,8,amber,ivory);
      shine(-87,-133+64*t,32,amber);end();
    }
    function paywall(){
      archive();
      const lockIn=ramp(.68,.78);
      for(let i=-floor(X/155)-1;i<=floor(X/155)+1;i++)for(let j=-floor(Y/218)-1;j<=floor(Y/218)+1;j++){
        const y=218*j-2*Y*(1-ramp(.045*abs(i)+seed(i+j*11)*.28,.57));
        if(y<-Y-115||y>Y+115)continue;
        page(i*155,y,1,0);
      }
      wash('#32194365');
      at(0,0,.3+1.3*ramp(.23,.58));
      sets.linked(c,X,Y,phase(.23,.78),false);
      end();
      if(p>.395){
        at(0,0,ramp(.4,.57)*(1.45-.23*lockIn));lock(lockIn);end();
      }
      if(p>.72)shock(phase(.778,.98),amber,.84);
    }
    function crypt(tint,t){
      wash(grad(0,-Y,0,Y,'#08071a','#382142','#6c4263','#170e2a',ink));
      clouds(.44,p*.34,1.13+.4*t);
      glow(0,-75,600,tint,.89);
      at(0,-35,.81+.33*t,p*.93);
      oval(0,0,248,248,null,ivory,4);oval(0,0,222,222,null,ivory,2);dial(246,99,ivory,6);
      for(let i=0;i<12;i++){
        shape('#fff4ceaa',-15,-249,0,-326,15,-249,0,-225);
        c.rotate(PI/6);
      }
      end();
      for(const s of [1,-1]){
        at(0,0,s,0,1);
        for(let i=0;i<9;i++){
          const x=135+i*59,y=85-seed(i+4)*125-i*26;
          box(x,y,60,Y-y,ink);shape(ink,x,y,x+21,y-104-i*7,x+60,y);
          for(let j=0;j<3;j++)box(x+10+j*13,y+9,5,39,tint);
        }
        at(286-48*t,0,1,.085);
        box(-22,-Y*2,86,Y*4,grad(-22,0,46,0,'#69466a','#282039',ink));
        for(let j=0;j<4;j++)box(-16+j*16,-Y*2,6,Y*4,ink);
        for(let j=-4;j<=4;j++){
          box(-37,j*202,103,21,metal(-45,0,48,0));
          shape(ink,-37,j*202,-78,j*202-57,-16,j*202);
        }
        end();end();
      }
      for(let i=0;i<4;i++){
        const r=160+63*i;
        oval(0,227,r,r*.19,'#190d27a1',tint,2);
      }
    }
    // Two animated suits of long-dead armor. Mirrored pauldrons, ribbed
    // breastplate, a pivoting visor and gauntlets with independent fingers.
    function suit(book,tint,t,slam){
      const trim=book?'#ffc358':'#bad2e0',dark=book?'#331934':'#14162e';
      const edge=(x,u)=>book?gold(x,0,u,0):metal(x,0,u,0);
      const armor=(x,u)=>book?grad(x,-15,u,0,'#10091f','#692435','#ac5542','#381533','#100621'):
        grad(x,0,u,12,dark,'#2b3155','#5b6194','#212249','#0b0b18');
      const rise=sin(t*PI);
      // Ragged mantle, visible under the plates.
      shape(grad(-98,0,86,0,dark,ink,dark),-72,-85,91,-88,116,172,58,265,22,218,0,285,-49,241,-90,289,-105,120);
      for(const s of [-1,1]){
        at(0,0,s,0,1);
        for(let i=0;i<9;i++){
          const x=22+i*22+14*sin(i*2+p*5+s),y=211+seed(i)*82;
          const silk=grad(0,-84,0,310,book?'#e34e31':'#258caa',dark,ink);
          shape(silk,36,-109,140,-116,x+35,y,x,y-61,33,160);
          shape('#14112698',79,-90,x+35,y,x,y-61,33,160);
          line(69,45,x+35,y,tint+'4a',1.25);
        }
        // Ribs and the articulated upper arm have different pivot points.
        const wrist=90+17*sin(p*5+s)-100*slam;
        line(158,-45,164,wrist-15,ink,72);
        for(let i=0;i<7;i++){
          const y=mix(-47,wrist-24,i/7);
          line(129,y,197,y+6,edge(130,201),6);
        }
        shape(armor(15,96),12,-100,110,-115,94,67,63,161,26,180,0,160);
        for(let i=0;i<5;i++){
          const y=33+i*21,u=73-4*i;
          shape(armor(0,u),-1,y+5,u,y-11,u+8,y+14,-1,y+38);
          line(1,y+36,u+8,y+13,trim,2);
          shape('#0c052799',0,y+14,u+3,y-8,u+6,y+5,0,y+26);
        }
        shape(edge(0,106),-1,-49,128,-102,99,-2,66,50,-1,87);
        shape(armor(0,105),-1,-52,123,-99,94,-2,61,43,-1,80);
        shape('#2d072747',2,-52,123,-99,46,4,1,30);
        for(let i=0;i<3;i++){
          shape('#09061a9c',11,46-i*16,87,-12-i*14,62,15-i*14);
          line(16,49-i*16,68,6-i*14,trim,2);
        }
        if(book){
          shape(edge(0,85),0,96,0,54,74,-6,27,96,0,121);
          shape('#3a0b1b',0,99,3,65,57,15,20,91);
        }
        // Shoulder spikes and overlapping plates.
        at(124,-81+10*rise,1,-.25+slam*.42);
        for(let i=0;i<(book?5:3);i++){
          const x=23+i*29,y=-49+i*15;
          if(book){
            at(i*16,y-7,1,.39+i*.22);
            shape(edge(-19,17),-20,26,-15,-91,0,-118,17,-91,20,26);
            shape('#5e0d28',0,20,0,-101,11,-88,18,13);
            line(-6,-74,-5,-26,ivory,2);end();
          }else{
            shape(edge(x,x+30),x-26,y+9,x+31+i*14,y-81+i*12,x+21,y+33);
            shape('#09061891',x,y+9,x+31+i*14,y-81+i*12,x+21,y+33);
          }
        }
        for(let i=2;i>=0;i--){
          at(14*i,31*i,1-i*.07,.16*i);
          shape(armor(-38,82),-49,-15,-26,-48,28,-72,87,-49,106,21,58,4,29,24,-35,28);
          shape('#02091ca8',-47,-15,-26,-48,28,-72,1,-32,-26,22);
          shape('#15032188',28,-72,87,-49,106,21,61,-14);
          line(-31,-49,30,-72,trim,4);line(30,-72,89,-49,trim,4);
          line(-28,23,31,18,tint,3);line(30,18,58,0,tint,3);
          for(let j=0;j<4;j++)oval(j*24-23,-7,4,4,edge(j*24-26,j*24-19),ink,1);
          if(i===0){
            shape(edge(1,46),-8,-35,29,-60,65,-34,30,10);
            shape(dark,2,-33,28,-53,51,-33,30,2);
            oval(27,-27,13,17,ink,trim,2);
            shape(tint,19,-26,28,-43,36,-27,28,-13);
            shine(28,-25,10,tint);
          }
          end();
        }
        end();
        at(161,wrist,.82+.34*slam,s*.1+.23);
        shape(armor(-43,44),-57,-81,38,-89,47,-4,-43,0);
        box(-51,-31,95,16,edge(-50,43));
        shape(edge(-45,-73),-42,-48,-76,-13,-68,10,-42,-7);
        shape(armor(-62,-23),-47,-42,-61,-21,-62,2,-26,-13);
        for(let i=0;i<4;i++){
          const x=i*23-43,y=12+abs(i-1)*8;
          shape(armor(x-12,x+13),x-13,-12,x+13,-12,x+11,y+20,x,y+36,x-10,y+20);
          line(x-9,y+3,x+7,y,trim,2);
          line(x-9,y+10,x+7,y+7,ink,3);
        }
        end();end();
      }
      // Empty throat below the sealed helm.
      oval(0,-86,75,44,ink,edge(-72,72),6);
      at(0,-99+22*(1-t)-6*slam+3*sin(6*p),1,0,.81+.19*t);
      for(const s of [-1,1]){
        at(0,0,s,0,1);
        if(book){
          shape(edge(25,75),20,-56,52,-139,53,-72,103,-104,63,-18);
          shape(dark,32,-55,47,-96,51,-30);
        }else{
          shape(edge(35,105),33,-52,90,-77,103,-107,105,-67,60,-12);
          shape(dark,39,-49,85,-68,46,-12);
        }
        shape(armor(-4,62),-1,-99,46,-76,62,-17,41,25,0,57);
        shape(ink,-1,-34,62,-51,53,-8,0,10);
        shape(tint,10,-20,51,-36,37,-18,14,-12);
        line(16,-19,42,-30,ivory,2);
        glow(24,-23,36,tint,t);
        if(book){
          shape(edge(0,51),0,-24,11,-5,51,-12,42,19,27,37,-1,64);
          shape(ink,4,-15,16,13,7,39);
          shape(dark,24,10,51,-12,34,35,6,57);
          line(27,12,45,-4,amber,2);
        }else{
          shape(edge(0,51),0,-24,14,-3,49,-9,31,25,-1,57);
          for(let i=0;i<4;i++)line(6+i*8,7-i*2,5+i*7,38-i*6,dark,4);
        }
        shape(edge(0,51),-1,-97,44,-83,60,-48,0,-24);
        shape(dark,3,-92,40,-76,55,-53,5,-34);
        shape(armor(0,45),4,-84,40,-76,31,-68,16,-54);
        line(12,-72,34,-63,trim,1);
        if(!standing)flare(24,-22,43+slam*61,tint);
        line(6,-33,52,-53,trim,2);end();
      }
      if(book){
        shape(edge(-22,24),-23,-71,0,-152,23,-71,0,-31);
        shape(tint,-9,-75,0,-115,9,-75,0,-59);
      }
      end();
      if(book){
        // A floating book, pages ruffled by the updraft.
        at(0,63-34*slam+8*sin(p*8),.66+.55*slam,-.08);
        for(const s of [-1,1]){
          at(0,0,s,0,1);
          shape('#581629',0,-37,135,-70,159,55,0,90);
          for(let i=0;i<5;i++){
            const v=-51-i*8-9*sin(22*p+i);
            shape(grad(0,0,128,0,'#ca8d57',ivory,'#b77e50'),0,-41,116,v,140,v+112,0,78);
          }
          for(let i=0;i<9;i++){
            const n=i%3===2?.62:1;
            line(16,-27+11*i,16+84*n,-27-29*n+11*i,dark,3);
          }
          line(2,-40,3,80,'#442735',2);
          end();
        }
        glow(0,-44,99,tint,.74);end();
      }else{
        sets.strand(c,-144,-93,106,91,.76,p);
        sets.strand(c,144,-93,-106,91,.76,p);
        at(0,5,.27+.05*slam);lock(1);end();
      }
    }
    function summon(book){
      const tint=book?'#ffa43e':'#35ffc7';
      const t=ramp(.13,.54),slam=ramp(.64,.775)*(1-ramp(.81,.96));
      crypt(tint,t);
      if(book)for(let i=0;i<10;i++){
        const a=i*1.47+p*3;
        page(244*cos(a),-336+frac(seed(i)+p)*692,.26+.13*cos(a),a);
      }
      if(p<.576){
        sets.guardian(c,X,Y,book,phase(.23,.576));
      }else{
        const close=ramp(.5,.69)*(1-ramp(.7,.775));
        at(0,66+(1-t)*(Y+176)+208*close,.74+.41*t+.24*slam+1.39*close,-.05*(1-t)+.12*close);
        suit(book,tint,t,slam);end();
      }
      if(p<.527){
        const gap=ramp(.26,.52);
        for(const s of [-1,1]){
          const x=s*gap*X*2.1;
          sets.strand(c,x-X,-s*X*.42,x+X,s*X*.42,1.36,p);
        }
      }
      box(-X,Y*.49,X*2,Y*.51,grad(0,Y*.49,0,Y,'#0c081900',ink));
      if(slam){
        for(const s of [-1,1]){
          at(s*147,94,.52);shock(phase(.746,.973),tint,.28);end();
        }
      }
      debris(p*.64,tint,78);
    }
    // The packing slip stays put while two identical trays change places.
    // Follow the centre receiver to the cafe by the sea.
    function pager(replacement,alert,active){
      function bezel(x,y,w,h,r,color){
        c.beginPath();c.roundRect(x,y,w,h,r);paint(color);
      }
      bezel(-126,-69,252,154,23,'#090c14');
      bezel(-125,-70,250,146,21,grad(-124,0,124,0,'#121624','#536270','#1e2330','#64676e','#12111b'));
      bezel(-124,-73,248,146,20,grad(0,-71,0,74,'#989ea4','#363e49','#18202b','#171822'));
      bezel(-120,-70,240,138,18,grad(-88,-75,71,73,'#4b5460','#242932','#141721'));
      line(-98,-70,86,-70,'#b5b9bd',1.7);
      bezel(-110,-46,220,80,9,'#555760');bezel(-110,-48,220,80,9,'#10151a');
      bezel(-101,-40,202,63,4,alert?grad(0,-40,0,24,'#90b872','#e6ffa2','#abdb76'):
        grad(0,-40,0,24,'#546054','#a2b3a0','#899988'));
      const text='#1c3028';
      if(active){
        for(let j=0;j<4;j++)box(-91+j*5,-23-j*3,3,4+j*3,text);
        box(74,-32,17,10,text);box(91,-29,2,4,text);
        line(76,-27,88,-27,'#b9d58e',5);
        words('15:30',0,-25,15,text);
        if(alert){
          box(-88,-8,25,18,text);
          line(-87,-7,-76,2,'#cfe792',2);line(-76,2,-64,-7,'#cfe792',2);
          words('1 NEW PAGE',15,1,23,text,148);
        }else words('17 SEP 2024',0,3,21,text);
      }else words(replacement?'B  ·  0924':'A  ·  0924',0,-7,24,text);
      shape('#fcffff26',-92,-39,11,-39,-21,22,-100,22,-100,-23);
      words('P A G E R',-67,-58,12,'#dadadd',73);
      for(let i=0;i<7;i++)line(-95+i*6,45,-95+i*6,57,'#0a0e17',3);
      for(let i=0;i<3;i++){
        const x=4+i*34;
        bezel(x,40,28,21,7,ink);bezel(x,39,28,18,7,grad(x,39,x,58,'#87919a','#252d35'));
        if(i<2){
          const s=i?1:-1;
          shape(silver,x+14+s*5,48,x+14-s*4,43,x+14-s*4,53);
        }else line(x+10,48,x+19,48,ivory,2);
      }
      const lamp=replacement?'#f14931':'#4ccdde';
      oval(94,-58,7,6,ink);oval(94,-58,5,4,alert?ivory:lamp);
      if(alert)glow(94,-58,33,red,.92);
      else if(!active)glow(94,-58,18,lamp,.63);
    }
    function consignment(){
      const turn=ramp(.273,.459),lift=sin(PI*turn),push=ramp(.452,.53);
      wash(grad(-X,-Y,X,Y,'#04101e','#335061','#091021'));
      at(0,22,1+.18*push,-.11+.14*turn);
      for(let i=-Math.ceil(R/57);i<=Math.ceil(R/57);i++){
        const x=i*57+57*frac(p*6);
        box(x,-R,46,2*R,grad(x,0,x+46,0,'#122330','#677381','#3e505d','#081523'));
      }
      box(-240,-205,480,437,'#311f1b');
      box(-235,-201,470,426,grad(-234,0,234,0,'#b17f50','#efd3a0','#aa7948'));
      box(-221,-187,442,335,'#422920');
      for(const s of [-1,1]){
        at(225*s,0,s,0,1);
        shape(grad(0,0,135,0,'#664127','#d09b61','#ac794c'),0,-198,108,-228,120,231,0,217);
        line(10,-197,10,214,'#f2c486',2);end();
      }
      function tray(x,y,second,scale){
        at(x,y,scale);
        box(-217,-183,434,326,'#151719');
        box(-213,-179,426,318,'#3b3d40');
        for(let i=0;i<9;i++){
          const a=(i%3-1)*140,b=(floor(i/3)-1)*105-21;
          box(a-67,b-49,134,98,'#080c13');
          at(a,b,.51);pager(second,false,false);end();
        }
        box(-211,-177,422,4,second?red:ice);
        end();
      }
      if(turn<1)tray(-turn*(X+360),-62*lift,false,1+.15*lift);
      if(turn>0)tray((1-turn)*(X+360),54*lift,true,1+.17*lift);
      box(-198,156,396,58,'#e9d9b8');
      words('PAGERS',-93,186,34,'#2b2420',165);
      for(let i=0;i<41;i++)box(22+i*4,165,1+floor(seed(i)*3),39,'#211c17');
      end();
      for(const s of [-1,1]){
        const y=s*(289+196*lift+210*push);
        sets.strand(c,-X-22,y-s*48,X+22,y+s*48,1.07,p);
      }
      if(push){
        at(0,0,.51+1.24*push,-.06*push);pager(true,false,false);end();
      }
    }
    function terrace(){
      // Rooftop water tanks, aerials and long reflections beyond the table.
      wash(grad(0,-Y,0,45,'#345869','#97c8c7','#ffd8a0','#b67956'));
      glow(194,-189,320,'#ffde9f',.66);
      box(-X,-111,2*X,157,grad(0,-111,0,34,'#6e9b9c','#e8bd91'));
      for(let j=0;j<53;j++){
        const y=-109+seed(j)*77,x=200+sin(j*8+p*7)*114;
        line(x,y,x+23+seed(j+9)*59,y,'#ffeaca9c',1.9);
      }
      for(let row=0;row<2;row++)for(let i=-Math.ceil(X/61)-1;i<=Math.ceil(X/61);i++){
        const x=i*61+row*31-p*row*16,y=-33-seed(i+row*33)*129+row*62;
        const tint=row?'#59484a':'#887675',sun=row?'#cb9261':'#e9be91';
        box(x,y,62,174,tint);box(x,y,18,174,sun);
        if(i%3){
          box(x+21,y-15,13,16,tint);line(x+44,y,x+44,y-34,tint,1.7);line(x+34,y-30,x+52,y-33,tint,1.7);
        }
        for(let k=0;k<6;k++){
          box(x+27,y+6+20*k,27,13,'#352f3f80');box(x+18,y+16+20*k,42,3,sun);
        }
      }
      box(-X,-179,2*X,234,grad(0,-176,0,12,'#ffe6b623','#ecb78560','#3a182350'));
      box(-X,30,2*X,Y,grad(0,30,0,Y,'#e9b37b','#936247','#583333','#211821'));
      for(let j=0;j<68;j++){
        const y=31+seed(j+22)*Y,x=2*X*seed(j)-X;
        line(x,y,x+seed(j+2)*241,y-2,'#3b18232c',seed(j+6)*5);
      }
      const cx=233+(p-.54)*168;
      oval(cx,77,106,26,'#381b27aa');oval(cx,62,105,24,'#e6bd99');
      oval(cx,57,103,24,'#fff6db');
      oval(cx-61,9,28,27,null,'#e2c4a3',11);
      shape(grad(cx-68,0,cx+68,0,'#ffe8bd','#fff7df','#aa775e'),cx-68,-26,cx+68,-26,cx+44,57,cx-44,57);
      oval(cx,56,44,9,'#d3a886');oval(cx,-26,68,19,'#fffce8');oval(cx,-25,61,14,'#472519');
      oval(cx,-23,55,10,'#2d1717');
      box(-X,-189,2*X,48,'#0b1927ce');
      words('BEIRUT  ·  17 SEP 2024',0,-165,25,ivory,475);
    }
    function chains(){
      if(p<.53){consignment();return;}
      const approach=ramp(.53,.732),alert=p>=.57,impact=phase(.78,1);
      if(p<.89){
        terrace();
        if(p<.78){
          const buzz=alert?sin((p-.57)*480)*(1-ramp(.68,.736)):0;
          const size=1.61+.42*approach;
          oval(2,150,142*size,44*size,'#1c0e1b8a');
          at(-14+3*buzz,48+2*buzz,size,-.087+.11*approach+.01*buzz);
          pager(true,alert,true);end();
          glow(162,-66,86,red,ramp(.708,.78)*.71);
          return;
        }
      }else wash(ink);
      const burn=1-ramp(.78,.876),spread=impact**.64;
      wash('rgba(6,8,24,'+ramp(.78,.887)+')');
      // The lit screen and buttons break off with the shell. Each piece
      // starts exactly where it was in the previous frame.
      if(impact<.34){
        at(-14,48,2.03,.023);
        c.globalAlpha*=1-ramp(.812,.851);
        for(let j=0;j<8;j++){
          const a=j*PI/4,b=a+PI/4,q=(a+b)/2,d=spread*(125+seed(j)*176);
          at(cos(q)*d,sin(q)*d+177*impact*impact,1,(j%2?1:-1)*4*impact);
          c.beginPath();c.moveTo(0,0);c.lineTo(185*cos(a),185*sin(a));
          c.lineTo(185*cos(b),185*sin(b));c.closePath();c.clip();
          pager(true,true,true);end();
        }
        end();
      }
      glow(0,50,1.8*R,'#ff6221',burn*.79);
      glow(0,50,60+600*ramp(.78,.809),ivory,burn*burn);
      for(let j=0;j<103;j++){
        const a=j*2.4,r=spread*(124+seed(j+14)*1.72*R);
        const x=cos(a)*r,y=47+sin(a)*r+298*impact*impact;
        if(j%3){
          line(x,y,x-cos(a)*67*burn,y-sin(a)*67*burn,j%2?'#ffd780':ivory,1+seed(j)*3);
          continue;
        }
        at(x,y,.38+seed(j)*1.6,a+impact*13);
        shape(j%4?'#18212e':'#719f85',-20,-12,23,-10,18,7,-6,11);
        line(-20,-12,23,-10,'#fdba68',2);end();
      }
      for(let j=0;j<19;j++){
        const a=j*2.4,r=spread*(91+seed(j+7)*307);
        const x=cos(a)*r,y=36+sin(a)*r-154*impact;
        glow(x,y,67+142*spread,j%3?'#493645':'#ffad48',sin(PI*impact)*.56);
      }
      flare(0,40,730*burn,ivory);
      shock(phase(.78,.913),amber,.77);
      sets.shackles(c,X,Y,phase(.79,.959));
    }
    // The first shot of each spell starts on the caster. The object
    // condenses in front of his chest, then fills the lens at the cut.
    function invocation(){
      const t=phase(0,.23),warm=['theft','typesetter','academic','elsevier','paywall','goyslop'].includes(key);
      const tint=warm?amber:ice;
      wash(grad(0,-Y,0,Y,'#060523','#321756',warm?'#913159':'#215384','#121124'));
      clouds(.73,.47-p*2.7,1.13);
      glow(0,-80,501,tint,.49);
      stars(.5*t);
      cast();
      const rise=ramp(.057,.21),zoom=.17+.67*rise+.62*ramp(.198,.23);
      const x=sin(t*PI)*118*(warm?1:-1),y=(1-rise)*Y*.46+68;
      at(x,y,zoom);
      glow(0,0,302,tint,.74);
      sets.token(c,X/zoom,Y/zoom,key,t);
      end();
      debris(p*2.1,tint,42);
      flare(x,y+134*zoom,213*zoom,tint);
    }
    at(w/2,h/2,scale);
    try{
      c.imageSmoothingEnabled=true;
      c.lineCap='round';c.lineJoin='round';
      if(standing){
        const book=key==='typesetter';
        c.translate(0,-24+7*sin(p*5));c.scale(.98,1.11);
        suit(book,book?'#ffa43e':'#35ffc7',1,0);
        return;
      }
      c.beginPath();c.rect(-X,-Y,X*2,Y*2);c.clip();
      c.globalAlpha*=ramp(0,.08)*(1-ramp(.9,1));
      if(key!=='samson'&&p<.23)invocation();
      else switch(key){
        case 'samson':samson();break;
        case 'proxy':proxy();break;
        case 'goyslop':goyslop();break;
        case 'idf':idf();break;
        case 'mossad':mossad();break;
        case 'theft':theft();break;
        case 'academic':academic();break;
        case 'elsevier':elsevier();break;
        case 'paywall':paywall();break;
        case 'bailiff':case 'typesetter':summon(key==='typesetter');break;
        case 'chains':chains();break;
      }
      wash(light(0,0,R,'#07061900','#07061900','#070619aa'));
    }finally{end();}
  }
  // Additional accents for the full-length cut only. A delayed frame
  // should play the latest accent, never a burst of stale audio.
  const cueSheet=[[.08,3],[.19,3],[.30,3],[.41,3],[.52,4],[.61,5],[.68,6],[.885,7]];
  function cues(shot,fx){
    if(!shot||shot.skip||shot.threat?.key!=='samson')return;
    let i=shot.samsonCue||0;
    while(i<cueSheet.length&&shot.p>=cueSheet[i][0])i++;
    if(i>(shot.samsonCue||0)){
      shot.samsonCue=i;
      if(shot.p<cueSheet[i-1][0]+.035)fx('invocation','samson',cueSheet[i-1][1]);
    }
  }
  return {draw,giant,cues,duration:key=>Object.hasOwn(lengths,key)?lengths[key]:0};
})();
