/* The final battle. Each invocation is a seekable shot with the impact at
   78%. The battle owns time, skip, reduced motion, damage, captions, audio.
   No timers, downloads, randomness or mutations of the world behind it. */
'use strict';
window.FarmSixInvocations=(()=>{
  const {sin,cos,PI,min,max,abs,floor,hypot,atan2}=Math, tau=2*PI;
  const ice='#a0efff',ivory='#fff9dc',amber='#ffc462',red='#ff5539',
    ink='#08071a',silver='#c9d3ea',rose='#ff3774';
  const lengths={samson:32000,proxy:8300,goyslop:7100,idf:7700,mossad:6900,theft:6600,
    academic:7900,elsevier:7600,paywall:7200,bailiff:9200,typesetter:9400,chains:14100,
    association:12600,blew:8000,dentistry:9600,necromancy:6800,mowing:8000};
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
  function draw(c,w,h,key,p,sky,drawCast,subject){
    if(!(p>0&&p<1&&w>0&&h>0&&Object.hasOwn(lengths,key)))return;
    frame(c,w,h,key,p,sky,false,drawCast,subject);
  }
  function giant(c,key,x,feetY,height,tSeconds=0){
    if(!(height>0)||(key!=='bailiff'&&key!=='typesetter'))return;
    c.save();
    try{
      c.translate(x-height/2,feetY-height);
      frame(c,height,height,key,tSeconds*.32,null,true);
    }finally{c.restore();}
  }
  function frame(c,w,h,key,p,sky,standing,drawCast,subject){
    // The entire center square stays in view. The set extends on both axes
    // for portrait displays, landscape phones and ultrawide windows.
    const sets=window.FarmSixTableaux,forge=window.FarmSixForge;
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
        // Fan the discharges out from the shoulders.
        const side=i%2?1:-1;
        at(side*174,0,side,-1.52+floor(i/2)*2.91/(count/2-1)+.084*sin(i+p*8),1);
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
        at(0,6+42*power,1,p*7);
        oval(0,0,239+power*51,239+power*51,null,amber,4);
        dial(238+power*51,60,ivory,11);
        end();
        debris(p*5,amber);
        const flash=221+power*min(92,Y*.21);
        glow(0,flash,126+power*126,amber,.32*power);
        flare(0,flash,power*247,ivory);
        // Leave the eyes clear as the ring discharges.
        at(0,184);lightning(power**3*347,10,'#de88ff');end();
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
    function page(x,y,size,a){
      at(x,y,size,a);
      box(-81,-109,166,223,'#1f18357a');
      shape(grad(-69,-110,61,100,'#f5daae','#fffce5','#eac88f'),-80,-112,56,-112,80,-88,80,112,-80,112);
      shape('#a67b4c',56,-112,80,-88,56,-88);
      box(-55,-85,107,14,'#533542');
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
      sets.paperStorm(c,X,Y,p,false);
      forge.journal(c,X,Y,p);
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
      glow(0,-25,380,amber);
      stars(.37*p,ivory);
      sets.paperStorm(c,X,Y,p,true);
      forge.citations(c,X,Y,p);
      if(p>.753)shock(phase(.753,.98),amber);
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
        at(0,0,.01+ramp(.4,.57)*(1.07-.102*lockIn)+hit*.091);forge.padlock(c,X,Y,p);end();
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
    function summon(book){
      const tint=book?'#ffa43e':'#35ffc7';
      const t=ramp(.13,.54),slam=ramp(.64,.775)*(1-ramp(.81,.96));
      crypt(tint,t);
      if(book)for(let i=0;i<10;i++){
        const a=i*1.47+p*3;
        page(244*cos(a),-336+frac(seed(i)+p)*692,.26+.13*cos(a),a);
      }
      const close=ramp(.576,.69)*(1-ramp(.7,.775));
      forge.harness(c,X,Y,book,p,slam,close,false);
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
    function necromancy(){
      const t=phase(.23,1);
      crypt('#82efc4',t);
      forge.portal(c,X,Y,t);
      debris(p*.62,'#82efc4',61);
      if(p<.5){
        at(0,42,1.26*ramp(.23,.4));shock(phase(.23,.5),'#82efc4',.48);end();
        glow(0,21,452,'#76fec6',ramp(.25,.48));
        return;
      }
      // A still character portrait framed by the moving summoning seal.
      const portrait=subject?.portrait;
      glow(0,24,318,'#72fec1',.69);
      if(portrait?.naturalWidth)c.drawImage(portrait,-103,-104,206,309);
      else words('DAVID BEN-GURION',0,54,39,ivory);
      const reply=p>.754&&subject?.reply;
      const text=reply?subject.reply:subject?.line||'Who the hell are you?';
      const x=reply?41:-41;
      at(x,-151);
      c.beginPath();c.roundRect(-236,-34,472,68,13);paint('#0e0e29',reply?amber:ice,3);
      if(!reply)shape(ice,0,34,26,34,19,50);
      words(text,0,1,33,reply?amber:ivory,446);end();
      if(p>.769){at(0,198);shock(phase(.768,.943),'#83fcc9',.23);end();}
    }
    function chains(){
      wash(grad(-X,-Y,X,Y,'#04101e','#335061','#091021'));
      if(p<.386){
        const lift=sin(PI*ramp(.251,.359));
        forge.freight(c,X,Y,p);
        for(const s of [-1,1]){
          const y=s*(268+196*lift);
          sets.strand(c,-X-22,y-s*48,X+22,y+s*48,1.07,p);
        }
        return;
      }
      if(p>=.55&&p<.674){
        clouds(.46,-p);
        stars(p,ice);
        cast();
        return;
      }
      if(p>=.674&&p<.736){forge.receiver(c,X,Y,p);return;}
      forge.split(c,X,Y,p);
      if(p<.78)return;
      const burn=1-ramp(.78,.853);
      glow(0,0,1.43*R,'#ff9621',burn*.51);
      flare(0,0,705*burn,ivory);
      shock(phase(.78,.914),amber,.63);
      if(p>.826){
        wash('rgba(6,8,24,'+ramp(.826,.92)+')');
        sets.shackles(c,X,Y,phase(.826,.97));
      }
    }
    // The first shot of each spell starts on the caster. The object
    // condenses in front of his chest, then fills the lens at the cut.
    // A camera in the grass. The regimented stripes, daisies and clippings
    // are projected with the same moving horizon as the rotary machine.
    function mowing(){
      const v=phase(.23,.81),rush=v*v*v,dawn=-Y*.19;
      wash(grad(0,-Y,0,Y,'#100f36','#844064','#ffbd69','#ffd88c','#494230'));
      clouds(.31,.15-p*.45,1.6);
      const sunX=-165+115*v;
      glow(sunX,dawn-46,244,amber,.95);oval(sunX,dawn-46,54,54,'#fff9bd');
      for(let i=0;i<3;i++){
        const points=[];
        for(let j=0;j<122;j++){
          const x=X*(j/60-1);
          points.push(x,dawn+18*i-68+39*sin(x/137+i)+12*sin(.031*x)+9*seed(j+2*i));
        }
        shape(['#8b5a68','#594259','#263144'][i],-X,dawn+60,...points,X,dawn+60);
      }
      box(-X,dawn,2*X,Y-dawn,grad(0,dawn,0,Y,'#b5a54d','#487147','#154539','#092d27'));
      const cx=28*sin(v*5.28)-17;
      for(let j=-8;j<=8;j+=2)shape('#e6ce672e',cx+(j-.5)*7,dawn,cx+(j+.5)*7,dawn,
        (j+.5)*Y*.92,Y,(j-.5)*Y*.92,Y);
      const height=dawn+28+rush*Y*.97,k=.19+2.84*rush;
      function tuft(j){
        const f=(seed(j+40)+v*.141)%1,d=f*f;
        const x=(seed(j*8)-.5)*2*X;
        const y=dawn+(Y-dawn)*d;
        if(j%7===0&&y<height&&abs(x-cx)<k*168)return;
        const len=(6+63*d)*(.62+seed(j+9));
        const bend=sin(j+p*7)*len*.33;
        shape(['#213c2a','#76a34a','#456433','#d6c954','#96aa42'][j%5],
          x-1-d*4,y,x+bend,y-len,x+2+3*d,y);
        if(j%47===1){
          const r=3+7*d;
          for(let h=0;h<5;h++)oval(x+bend+r*cos(h*1.257),y-len+r*sin(h*1.257),r*.65,r*.73,ivory);
          oval(x+bend,y-len,r*.6,r*.6,'#f0a329');
        }
      }
      for(let i=0;i<810;i++)if(((seed(i+40)+v*.141)%1)**2<(height-dawn)/(Y-dawn))tuft(i);
      at(cx,height,k,.035*sin(p*74));
      oval(0,-6,188,19,'#110f22a6');
      for(const s of [-1,1]){
        line(s*120,-83,s*105,-272,ink,13);
        line(s*119,-83,s*104,-267,metal(s*117,-98,s*105,-274),7);
        at(s*146,-44,1);
        box(-23,-45,46,86,'#110d20');
        for(let j=0;j<7;j++){
          const y=-45+(j*12+v*122)%84;
          line(-19,y,0,y+5,'#50475c',5);line(19,y,0,y+5,'#50475c',5);
        }
        end();
      }
      line(-108,-272,108,-272,ink,17);line(-92,-275,92,-275,'#bf4c39',6);
      box(-89,-164,178,87,grad(-89,0,89,0,'#301c2b','#a04037','#4c2231'));
      for(let j=-6;j<=6;j++)box(j*12-3,-151,6,35,ink);
      oval(0,-160,92,17,ink);oval(0,-164,87,14,'#de4732');oval(0,-166,61,9,metal(-61,0,61,0));
      box(-119,-112,238,49,metal(-120,0,120,0));
      shape(grad(0,-112,0,-45,'#ffe19d','#db2823','#801025','#321529'),
        -180,-50,-143,-105,144,-105,180,-50,130,-35,-130,-35);
      line(-145,-95,145,-95,amber,3);
      for(let x=-123;x<135;x+=20)shape('#271728',x-10,-87,x+1,-87,x+8,-65,x-3,-65);
      oval(0,-29,133,24,'#130d26');
      at(0,-28,1,0,.18);
      for(let j=0;j<7;j++){
        at(0,0,1,p*109-j*.143);
        c.globalAlpha*=(1-j/7)*.9;
        shape(metal(-164,0,164,0),-169,-9,-148,-25,161,-17,169,9,148,25,-161,17);
        end();
      }
      end();oval(0,-28,21,8,gold(-20,-28,20,-28));shine(1,-32,8,ivory);
      end();
      for(let i=0;i<810;i++)if(((seed(i+40)+v*.141)%1)**2>=(height-dawn)/(Y-dawn))tuft(i);
      for(let i=0;i<125;i++){
        const side=i%2?1:-1,q=(seed(i*9)+p*2.9)%1;
        at(cx+side*(121*k+q*410),height-38*k-sin(PI*q)*(133+317*seed(i+13)),(.4+q)*k,11*q+i);
        shape(i%3?'#a7b844':'#ffd97b',-7,2,16,-3,-3,-3);end();
      }
      if(p>.745){
        const cut=ramp(.745,.8);
        wash(grad(-X,0,X,0,'#180a29cc','#820f37a8','#120621ef'));
        for(let n=0;n<7;n++)flare(-X+2*X*cut,Y*(n-3)*.23,X*.67,n%2?ice:amber);
        wash('rgba(255,246,201,'+.89*hit+')');
      }
    }
    function invocation(){
      const t=phase(0,.23),warm=['theft','typesetter','academic','elsevier','paywall','goyslop'].includes(key);
      const tint=warm?amber:ice;
      wash(grad(0,-Y,0,Y,'#060523','#321756',warm?'#913159':'#215384','#121124'));
      clouds(.73,.47-p*2.7,1.13);
      glow(0,-80,501,tint,.49);
      stars(.5*t);
      cast();
      if(key==='mowing'){
        // A single blade of grass turns into the whole field.
        for(let j=0;j<56;j++){
          const x=X*(seed(j)*2-1),k=ramp(.112,.229)*(73+seed(j+13)*113);
          shape(j%2?'#95b649':'#c1d45b',x-7,Y,x+k*.35,Y-k,x+11,Y);
        }
        return;
      }
      if(key==='necromancy'){
        at(0,min(262,Y*.64),.52);forge.portal(c,X,Y,t);end();
        return;
      }
      // Keep the moving props below the eyes and lips. Only let the
      // lens and book wipe over the face in the last frames of the cut.
      const rise=ramp(.057,.21),wipe=ramp(.208,.23);
      const coins=key==='theft',jets=key==='idf',tall=key==='mossad'||key==='typesetter';
      const zoom=coins?.14+.32*rise+.22*wipe:jets?.16+.56*rise+.39*wipe:
        tall?.17+.52*rise+.68*wipe:.17+.67*rise+.62*ramp(.198,.23);
      const lift=coins?min(.62*Y,274):jets?min(.61*Y,248):tall?min(.49*Y,193):92;
      const x=sin(t*PI)*118*(warm?1:-1),y=(1-rise)*Y*.46+lift-(tall?91*wipe:0);
      at(x,y,zoom);
      glow(0,0,302,tint,.74);
      if(key==='association')sets.optic(c,X/zoom,Y/zoom,t);
      else if(key==='blew'||key==='dentistry')window.FarmSixRevenant.token(c,X/zoom,Y/zoom,key,t);
      else sets.token(c,X/zoom,Y/zoom,key,t);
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
        c.translate(0,9+5*sin(p*5));c.scale(1.19,1.19);
        forge.harness(c,X,Y,book,p,0,0,true);
        return;
      }
      c.beginPath();c.rect(-X,-Y,X*2,Y*2);c.clip();
      c.globalAlpha*=ramp(0,.08)*(1-ramp(.9,1));
      if(key!=='samson'&&p<.23)invocation();
      else switch(key){
        case 'mowing':mowing();break;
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
        case 'necromancy':necromancy();break;
        case 'association':case 'blew':case 'dentistry':
          window.FarmSixRevenant.draw(c,X,Y,key,phase(.23,1),subject);break;
      }
      wash(light(0,0,R,'#07061900','#07061900','#070619aa'));
    }finally{end();}
  }
  // Additional accents for the full-length cut only. A delayed frame
  // should play the latest accent, never a burst of stale audio.
  const scores={
    samson:[[.08,3],[.19,3],[.30,3],[.41,3],[.52,4],[.61,5],[.68,6],[.885,7]],
    chains:[[.24,0],[.391,3],[.566,4],[.699,1]],
    association:[[.24,0],[.384,3],[.485,4],[.68,5],[.74,6],[.80,7]],
    blew:[[.35,0],[.56,1]],
    dentistry:[[.24,0],[.40,3],[.57,1],[.66,4]],
    necromancy:[[.24,0],[.5,1]]
  };
  function cues(shot,fx){
    const key=shot?.threat?.key;
    if(!shot||shot.skip||!Object.hasOwn(scores,key))return false;
    const sheet=scores[key],prev=shot.cueIndex||0;
    let i=prev;
    while(i<sheet.length&&shot.p>=sheet[i][0])i++;
    if(i>prev){
      shot.cueIndex=i;
      if(shot.p<sheet[i-1][0]+.035)fx('invocation',key,sheet[i-1][1]);
    }
    return true;
  }
  return {draw,giant,cues,duration:key=>Object.hasOwn(lengths,key)?lengths[key]:0};
})();
