/* Seekable scenery for the last battle. The projected meshes share the
   cartridge's canvas so they also work offline in a WebView with no WebGL.
   Use metres for the couriers, arbitrary stage units for the other sets. */
'use strict';
window.FarmSixTableaux=(()=>{
  const {sin,cos,PI,min,max,hypot,abs,floor,round}=Math,TAU=PI*2;
  const lerp=(a,b,t)=>a+(b-a)*t,frac=n=>n-floor(n);
  const sat=q=>min(1,max(0,q)),rand=n=>frac(sin(381.8*n+1.62)*13657.56);
  const smooth=q=>(q=sat(q),q*q*(3-2*q));
  const plus=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t];
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const normalize=a=>{const m=hypot(...a)||1;return [a[0]/m,a[1]/m,a[2]/m];};
  const rgb=(r,g,b)=>'rgb('+min(255,round(r))+','+min(255,round(g))+','+min(255,round(b))+')';
  const lit=new Map();
  function paint(color,level){
    const k=color*64+level;
    if(lit.has(k))return lit.get(k);
    const f=.44+level*.052;
    const value=rgb((color>>16)*f+level*1.5,((color>>8)&255)*f+level*.95,(color&255)*f+10);
    lit.set(k,value);return value;
  }
  const dark=0x14132b,iron=0x354369,pale=0xf3e9cf,brass=0xe89840;
  const white='#fff9de',gold='#ffcd68',ice='#9cffff',night='#08091d';
  const cities=['Beijing','Hyderabad','Santa Barbara','Austin, TX'];
  const skins=[0xb06549,0x8b503b,0xedac7b,0xd58b61];
  const colors=['#ff8e62','#ffc365','#8aeed8','#92c4ff'];
  function camera(c,X,Y,target,d,yaw,pitch,f=700,x0=0,y0=0){
    const u=cos(yaw),v=sin(yaw),m=cos(pitch),n=sin(pitch);
    const polys=[];
    function proj([px,py,pz]){
      const x=px-target[0],y=py-target[1],z=pz-target[2];
      const h=x*v+z*u,dist=d-h*m-y*n,k=f/max(.025,dist);
      return [x0+k*(x*u-z*v),y0+k*(h*n-y*m),dist,k];
    }
    function face(tint,points,bias=0,side=0){
      let z=0,loX=Infinity,loY=Infinity,hiX=-Infinity,hiY=-Infinity;
      const pp=[];
      for(const q of points){
        const pt=proj(q);
        if(pt[2]<.025)return;
        // Closed solids can drop the rear faces before lighting, sorting
        // or emitting a path. Cloth and paper remain two-sided.
        if(side&&pp.length===2){
          const [a,b]=pp;
          if(side*((b[0]-a[0])*(pt[1]-a[1])-(b[1]-a[1])*(pt[0]-a[0]))>=0)return;
        }
        loX=min(loX,pt[0]);loY=min(loY,pt[1]);hiX=max(hiX,pt[0]);hiY=max(hiY,pt[1]);z+=pt[2];pp.push(pt);
      }
      if(loX>X||hiX<-X||loY>Y||hiY<-Y)return;
      let color=tint;
      if(typeof tint==='number'){
        const [a,b,e]=points;
        // Winding-independent shading of thin, two-sided triangles.
        const normal=cross(plus(b,a,-1),plus(e,a,-1)),[nx,ny,nz]=normal;
        const front=(nx*v+nz*u)*m+ny*n;
        const s=front<0?-1:1;
        const value=s*(-nx*.54+ny*.79+nz*.3)/(hypot(nx,ny,nz)||1);
        color=paint(tint,round(5+10*value+5*value*value));
      }
      polys.push([z/pp.length-bias,pp,color]);
    }
    function flush(){
      polys.sort((a,b)=>b[0]-a[0]);
      for(const [,points,tint] of polys){
        c.beginPath();c.moveTo(points[0][0],points[0][1]);
        for(let i=1;i<points.length;i++)c.lineTo(points[i][0],points[i][1]);
        c.closePath();c.fillStyle=tint;c.fill();
      }
      polys.length=0;
    }
    function block(x,y,z,w,h,b,tint,angle=0){
      const a=cos(angle)*w/2,k=sin(angle)*w/2,l=sin(angle)*b/2,r=cos(angle)*b/2;
      const p=[[x-a+l,y-h/2,z+k+r],[x+a+l,y-h/2,z-k+r],[x+a-l,y-h/2,z-k-r],[x-a-l,y-h/2,z+k-r]];
      const q=p.map(pt=>[pt[0],pt[1]+h,pt[2]]);
      face(tint,p,0,-1);face(tint,q,0,1);
      for(let j=0;j<4;j++){const k=(j+1)%4;face(tint,[p[j],p[k],q[k],q[j]],0,1);}
    }
    function tube(a,b,r,R,color,N=7,angle=0,depth=1){
      const axis=normalize(plus(b,a,-1)),right=normalize(cross(axis,abs(axis[2])>.98?[0,1,0]:[0,0,1]));
      const lateral=cross(axis,right),low=[],high=[];
      for(let i=0;i<N;i++){
        const phi=angle+i*TAU/N,co=cos(phi),si=sin(phi)*depth;
        const dir=[right[0]*co+lateral[0]*si,right[1]*co+lateral[1]*si,right[2]*co+lateral[2]*si];
        low.push(plus(a,dir,r));high.push(plus(b,dir,R));
      }
      for(let i=0;i<N;i++){
        const j=(i+1)%N;face(color,[low[i],low[j],high[j],high[i]],0,1);
      }
      if(r)face(color,low,0,-1);if(R)face(color,high,0,1);
    }
    function lathe(x,y,z,rows,N=10,depth=1){
      for(let j=1;j<rows.length;j++){
        const [lo,r]=rows[j-1],[hi,R,tint]=rows[j];
        tube([x,y+lo,z],[x,y+hi,z],r,R,tint,N,PI/N,depth);
      }
    }
    function ring(center,radius,r,tint,tilt=0,spin=0,N=32,link=false){
      const a=sin(tilt),b=cos(tilt),m=sin(spin),n=cos(spin);
      function point(q,r){
        const u=cos(q)*r,v=sin(q)*r*(link?1.6:1);
        return plus(center,[u*n*b-v*m,v*n+u*m*b,u*a]);
      }
      for(let i=0;i<N;i++){
        const q=i*TAU/N,p=(i+1)*TAU/N;
        const metal=i===1||i===N-2?0xe2eeff:i===N/2?0x48556d:tint;
        const left=point(q,radius-r),right=point(p,radius-r);
        face(metal,[left,right,point(p,radius+r),point(q,radius+r)]);
        if(link)face(0x202139,[left,right,plus(right,[0,0,-r*1.4]),plus(left,[0,0,-r*1.4])]);
      }
    }
    return {proj,face,flush,block,tube,lathe,ring};
  }

  function disk(c,x,y,r,tint,h=r){
    c.fillStyle=tint;c.beginPath();c.ellipse(x,y,max(.01,r),max(.01,h),0,0,TAU);c.fill();
  }
  function glow(c,x,y,r,tint,a=1){
    if(r<=0||a<=0)return;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,tint);g.addColorStop(.28,tint+'92');g.addColorStop(1,tint+'00');
    c.save();c.globalAlpha*=sat(a);c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
  }
  function path(c,tint,pts,width=0){
    c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
    for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);
    if(width){c.lineWidth=width;c.strokeStyle=tint;c.stroke();}
    else {c.fillStyle=tint;c.closePath();c.fill();}
  }
  function gradient(c,a,b,...colors){
    const g=c.createLinearGradient(0,a,0,b);
    colors.forEach((v,j)=>g.addColorStop(j/(colors.length-1),v));return g;
  }
  function label(c,name,x,y,size,width,color=white){
    c.font='600 '+size+'px monospace';c.textBaseline='middle';c.textAlign='center';
    c.fillStyle=night;c.fillText(name,x+1.5,y+2,width);c.fillStyle=color;c.fillText(name,x,y,width);
  }

  // Ground contact fixes each planted shoe in world space for half a
  // stride. A two-link leg solves the knee from the hip and ankle, and the
  // free hand comes up to touch the earpiece as the courier stops.
  function courier(cam,city,stride,call,detail=false){
    const {block,tube,face,lathe,flush,proj}=cam,skin=skins[city];
    const bob=-.017*cos(2*stride),hips=.897+bob,throat=hips+.63;
    const tilt=.023*sin(stride),suit=[0x1b2036,0x302433,0x274050,0x25233c][city];
    if(!detail){
      for(const side of [-1,1]){
        const k=frac(stride/TAU+(side<0?.5:0)),swing=sat(2*k-1);
        const ankle=[.295*(k<=.5?1-4*k:2*smooth(swing)-1),.093+.088*sin(PI*swing),.105*side];
        const hip=[-.02,hips,side*.089],dx=ankle[0]-hip[0],dy=hip[1]-ankle[1],len=hypot(dx,dy);
        const reach=Math.sqrt(max(.001,.428**2-len*len/4))/len;
        const knee=[(hip[0]+ankle[0])*.5+dy*reach,(ankle[1]+hips)/2+dx*reach,side*.10];
        tube(hip,knee,.108,.079,suit,7);
        tube(knee,ankle,.082,.065,dark,7);
        // The toe trails low after push-off, then tips up before contact.
        const roll=-.31*sin(TAU*swing),co=cos(roll),si=sin(roll);
        const shoe=(x,y,z)=>plus(ankle,[x*co-y*si,x*si+y*co,z]);
        const sole=[[-.084,-.093],[.154,-.093],[.183,-.057],[.147,-.027],[.055,.008],[-.084,.008]];
        const sides=[-.071,.071].map(z=>sole.map(([x,y])=>shoe(x,y,z)));
        for(const s of sides)face(0x121121,s);
        for(let i=0;i<sole.length;i++){
          const j=(i+1)%sole.length;
          face(i===2?0x38374e:0x131421,[sides[0][i],sides[1][i],sides[1][j],sides[0][j]]);
        }
      }
    }
    // Coat tails, lapels and white collar above the shirt.
    const head=throat+.159,neck=[.065,throat,0];
    tube([-.04,hips-.12,0],[.015,hips+.17,0],.173,.139,suit,8,.27,1.46);
    tube([.015,hips+.17,0],neck,.144,.158,suit,8,.27,1.6);
    tube(neck,[.1,throat+.162,0],.079,.084,skin);
    for(const s of [-1,1]){
      face(suit,[[-.09,hips+.21,.173*s],[-.224-.05*sin(stride+s),hips-.24,.193*s],[.046,hips-.17,.221*s],[.105,hips+.18,.17*s]]);
      face(pale,[[.131,throat+.025,0],[.202,throat-.03,s*.093],[.176,throat-.265,.015*s]]);
      face(iron,[[.13,throat+.022,s*.117],[.191,throat-.088,.138*s],[.207,throat-.097,.096*s],[.177,throat-.392,.01*s]]);
    }
    tube([.196,throat-.042,0],[.196,throat-.24,0],.028,.012,0x9f273d,4);
    // The head has a bevelled chin, distinct nose, temples and glasses.
    lathe(.111,head,0,[[-.116,.06],[-.102,.104,skin],[-.037,.13,skin],[.078,.137,skin],[.123,.09,skin]],9,.85);
    const hair=[0x201728,0x301f1d,0xa27049,0x594451][city];
    lathe(.089,head,0,[[.032,.14],[.105,.15,hair],[.154,.115,hair],[.173,.056,hair]],8,.88);
    block(.015,head+.034,0,.101,.144,.189,hair);
    face(skin,[[.231,head+.048,.018],[.274,head-.024,0],[.223,head-.044,.031]]);
    face(skin,[[.231,head+.048,-.018],[.274,head-.024,0],[.223,head-.044,-.031]]);
    for(const side of [-1,1]){
      block(.088,head-.004,side*.108,.046,.077,.03,skin);
      const q=side*.102;
      face(0x111129,[[.258,head+.047,0],[.211,head+.048,q],[.208,head-.019,q*.91],[.248,head-.025,0]],.012);
      face(colors[city],[[.255,head+.041,0],[.211,head+.043,q],[.228,head+.028,q*.72]],.025);
      tube([.112,head+.021,.126*side],[.216,head+.04,q],.008,.008,iron,4);
      tube([.087,head,.122*side],[.087,head,.143*side],.025,.025,dark);
      tube([.088,head-.01,.14*side],[.137,head-.10,.095*side],.006,.006,iron,5);
    }
    // Bridge and lips read even on the tightest front three-quarter cut.
    if(detail){
      tube([.252,head+.019,-.042],[.252,head+.019,.042],.013,.013,0x242234,5);
      face(0x763333,[[.232,head-.063,-.042],[.243,head-.055,.032],[.237,head-.069,.019]]);
      face(skin,[[.238,head+.019,.013],[.27,head-.021,0],[.246,head-.046,-.018],[.235,head-.048,.016]],.024);
      tube([.082,head-.003,.142],[.095,head+.021,.152],.016,.018,iron,6);
    }
    // Case arm trails at the near hip. Luggage turns on its axle with
    // ground speed, telescoping handle terminates inside the hand.
    for(const s of [-1,1]){
      const shoulder=[.054+s*tilt,throat-.046,s*.203],lift=s===1?call:0;
      const arc=sin(PI*lift);
      const hand=[lerp(s===1?-.285:.068+.33*cos(stride),.106,lift)+.176*arc,
        lerp(.924-.017*cos(2*stride),head-.113,lift),s*(.303-.076*lift+.224*arc)];
      let elbow=[s===1?-.169:-.061+.19*cos(stride),throat-.298+.018*cos(stride),s*.249];
      if(detail&&s===1){
        // Swing outside the shoulder, keeping the two arm lengths fixed
        // as the fingertip finds the receiver.
        const d=plus(hand,shoulder,-1),bend=normalize(cross(cross(d,[1,-1,.45]),d));
        elbow=plus(plus(shoulder,d,.5),bend,Math.sqrt(max(0,.34**2-(hypot(...d)/2)**2)));
      }
      tube(shoulder,elbow,.099,.077,suit,8);tube(elbow,hand,.083,.051,suit,7);
      const wrist=plus(hand,plus(elbow,hand,-1),.22);
      tube(wrist,plus(hand,plus(elbow,hand,-1),.107),.062,.06,pale);
      if(detail&&s===1){
        const knuckle=plus(hand,[.006,.052,-.031]);
        tube(hand,knuckle,.056,.047,skin,8);
        const joint=plus(knuckle,[-.009,.037,-.019]),tip=plus(joint,[-.016,.024,-.034]);
        tube(knuckle,joint,.016,.014,skin);tube(joint,tip,.014,.011,skin);
        for(let i=1;i<=3;i++){
          const finger=plus(knuckle,[.006,-i*.017,-.026]);
          tube(finger,plus(finger,[.041,.007,-.012]),.013,.01,skin);
        }
      }else tube(hand,plus(hand,[-.023,.03,.012]),.06,.057,skin);
      if(s===1&&!detail){
        const axle=[-.77,.052,.298],grip=hand,delta=plus(grip,axle,-1);
        const wheel=-stride*1.18/(TAU*.052);
        const unit=normalize(delta),offset=[unit[1],-unit[0],0];
        const point=(h,t,w)=>plus(plus(plus(axle,unit,h),offset,t),[0,0,w]);
        // Rounded corners, rails, red leather tag and two rubber wheels.
        for(const s of [-1,1]){
          tube(point(.45,0,s*.068),plus(grip,[0,0,s*.068]),.012,.012,0xa6acbc,6);
          const hub=point(0,0,s*.165);
          tube(hub,plus(hub,[0,0,.035*s]),.052,.052,dark,9,wheel);
          tube(plus(hub,[0,0,.035*s]),plus(hub,[0,0,.039*s]),.026,.026,0x9697ae,6,wheel);
        }
        const p0=point(.055,0,0),p1=point(.587,0,0);
        tube(p0,p1,.133,.133,0x3c465b,8,PI/8,1.51);
        for(const h of [.068,.548])tube(point(h,0,0),point(h+.026,0,0),.138,.138,0x7c8193,8,PI/8,1.57);
        for(const j of [-1,0,1]){
          tube(point(.12,j*.049,.19),point(.544,j*.049,.19),.011,.011,iron,4);
        }
        face(colors[city],[point(.405,.013,.215),point(.524,.013,.215),point(.523,.088,.215),point(.405,.088,.215)],.01);
        tube(plus(grip,[0,0,-.088]),plus(grip,[0,0,.088]),.021,.021,dark);
      }
    }
    flush();
    return proj([.087,head,.143]);
  }

  // Four original little city sets. Distant buildings are silhouettes,
  // the landmarks in front of them are solid and viewed on a tracking arc.
  function skyline(c,X,Y,city,t,horizon,drift){
    const palette=[
      ['#292850','#cc5961','#ffa45b','#fed596','#642443'],
      ['#301741','#a04b70','#ff9457','#ffdc9f','#6f3457'],
      ['#1c527e','#40aabc','#ffc8a0','#ffe19e','#355274'],
      ['#0b0c34','#191c5c','#543a8f','#fc7092','#211e52']
    ][city];
    const x=(city%2?147:-132)+drift,y=horizon-132-39*sin(.32*t+city);
    c.fillStyle=gradient(c,-Y,horizon+55,...palette.slice(0,4));c.fillRect(-X,-Y,X*2,Y*2);
    glow(c,x,y,239,colors[city],.67);
    disk(c,x,y,city===3?29:54,white);
    for(let i=0;i<26;i++){
      const r=rand(i+57)*178+30,u=(rand(i)*2-1)*X+drift,v=horizon-77-rand(i+125)*300;
      path(c,i%3?'#ffeaca32':'#67245638',[[u-r,v],[u-r*.38,v-r*.064],[u-r*.19,v-r*.056],[u+r*.12,v-r*.091],[u+r,v+4]]);
    }
    if(city===3){
      for(let j=0;j<110;j++)disk(c,(rand(j)*2-1)*X,horizon-rand(j+79)*Y,rand(j+41)*1.22,white);
    }
    if(city===2){
      for(let j=0;j<3;j++){
        const pts=[[-X,horizon+120]];
        for(let i=-X-65;i<=X+65;i+=38)pts.push([i+drift,horizon-90+38*j+23*sin(.017*i+j)+34*rand(i+j)]);
        pts.push([X,horizon+120]);path(c,['#91678777','#7250768f','#5f456d'][j],pts);
      }
      c.fillStyle=gradient(c,horizon,horizon+101,'#5dd3da','#12375e');
      c.fillRect(-X,horizon,2*X,174);
      for(let j=0;j<60;j++){
        const u=(rand(j)*2-1)*X,v=horizon+78*rand(j+531);
        path(c,'#ffe5ab96',[[u,v],[u+rand(j+29)*40,v]],1.4);
      }
    }else{
      for(let n=0;n<2;n++){
        c.save();c.globalAlpha*=n?.98:.53;
        for(let i=-Math.ceil(X/32)-4;i<=X/32+4;i++){
          const u=i*32+drift*(1+n)+n*17,r=rand(i+71*n+60);
          const v=horizon+37*n-r*r*(city===3?224:city===0?155:90),w=28+rand(i+22)*26;
          c.fillStyle=palette[4];c.fillRect(u,v,w,horizon-v+175);
          if(i%3===0)c.fillRect(u+6,v-9,w*.6,13);
          if(i%4===2)c.fillRect(u+8,v-29,2,29);
          c.fillStyle=city===3?'#a7f8ffd6':'#ffbe8c66';
          for(let j=0;j<12&&v+j*10<horizon+32;j++)if(rand(i+j+n)>.4)c.fillRect(u+4,v+5+j*10,w*.68,2);
        }
        c.restore();
      }
    }
    // Distant birds, bats over Congress Avenue.
    for(let i=0;i<(city===3?31:9);i++){
      const u=-192+rand(i)*378+t*25,v=horizon-218-45*sin(i*6+t*.3)-32*rand(i);
      const r=3+rand(i)*7,b=sin(t*5.66+i)*r*.59;
      path(c,night,[[u-r,v-b],[u,v],[u+r,v-b],[u+r*.38,v-b*.21+1],[u,v+2],[u-r*.48,v-b*.21+1]]);
    }
  }
  function landmark(cam,city,x,z){
    const {block,tube,lathe,face,flush}=cam;
    function arch(u,y,v,r,h,material){
      const points=[[u-r,y,v],[u-r,y+h,v]];
      for(let k=1;k<=10;k++)points.push([u-r*cos(k*PI/10),y+h+r*sin(k*PI/10),v]);
      points.push([u+r,y,v]);
      face(material,points,.045);
    }
    function bell(u,y,v){
      lathe(u,y,v,[[0,.285],[.074,.273,brass],[.12,.207,brass],[.35,.169,brass],[.434,.08,brass]],8);
      tube([u,y-.08,v],[u,y+.08,v],.049,.049,dark);
    }
    if(city===0){
      // Beijing, vermilion walls and three layers of upturned eaves.
      block(x,.822,z,25,1.64,2.5,0xa32633);flush();
      for(let j=-6;j<=6;j++)arch(x+1.92*j,0,z+1.265,.47,.71,0x441531);
      for(let j=-12;j<=12;j++)block(x+j*.92,1.87,z+1.24,.19,.63,.2,pale);
      block(x,1.95,z+1.26,24,.13,.14,0xe2c4a4);
      for(let j=0;j<3;j++){
        const y=2+1.1*j,w=4.93-j*.91;
        block(x,y+.41,z,2*w-.93,.91,1.91,0x971428);flush();
        for(let i=-3;i<=3;i++){
          const xx=x+i*(w-.48)/3;
          block(xx,y+.37,z+.97,.18,.94,.21,0xc53925);
          if(i<3)block(xx+(w-.48)/6,y+.46,z+.977,(w-.48)*.22,.42,.06,0x295466);
        }
        for(let i=-5;i<5;i++){
          const left=x+w*i/5,right=x+w*(i+1)/5,rise=.39*(i/5)**4,rise2=.39*((i+1)/5)**4;
          const a=[left,y+.81+rise,z+1.73],b=[right,y+.81+rise2,z+1.73];
          face(0xae5625,[a,b,plus(b,[0,-.14,0]),plus(a,[0,-.14,0])]);
          face(0xf5a144,[a,b,[x+(right-x)*.78,y+1.52,z],[x+(left-x)*.78,y+1.52,z]]);
          tube(a,b,.049,.049,0xffce64,4);
        }
        block(x,y+1.52,z,w*1.76,.126,.11,brass);
      }
      flush();
      for(let i=-3;i<=3;i++)lathe(x+i*1.38,2.18,z+1.32,[[0,.046],[.085,.137,brass],[.23,.19,0xe63320],[.38,.135,0xe63320],[.44,.068,brass]],6);
    }else if(city===1){
      // Hyderabad, the four minarets and an arched gallery.
      block(x,1.72,z,5.87,3.44,3.6,0xddae84);flush();
      arch(x,0,z+1.816,1.34,1.45,0x56334a);
      arch(x,0,z+1.824,1.22,1.39,0x241831);
      for(let j=-7;j<=7;j++)arch(x+j*.33,2.91,z+1.817,.115,.277,0x70455a);
      block(x,2.878,z+1.843,5.51,.105,.19,brass);
      block(x,3.475,z+1.822,5.79,.111,.2,pale);
      for(const s of [-1,1])for(const depth of [-1,1]){
        const xx=x+s*2.72,v=z+1.78*depth;
        lathe(xx,0,v,[[0,.66],[2.82,.59,0xcd885b],[3.20,.62,0xe9b58a],[3.54,.49,brass],
          [4.36,.39,0xf6d7b2],[4.45,.55,brass],[4.56,.55,pale],[4.64,.36,0xc29a71],
          [5.19,.35,pale],[5.39,.48,brass],[5.46,.48,pale],[5.64,.33,0xbb7e50],
          [5.85,.43,0xf1b490],[6.12,.31,0xf5cca1],[6.31,.04,pale],[6.59,.006,brass]],8);
        for(let i=-1;i<=1;i++)arch(xx+i*.16,4.72,v+.345-abs(i)*.042,.043,.323,0x653646);
      }
    }else if(city===2){
      // Santa Barbara, a stucco mission, bell towers and terra cotta.
      block(x,1.22,z,8.28,2.44,2.73,0xffdaa2);flush();
      for(let i=-3;i<=3;i++)arch(x+i*1.08,.11,z+1.382,.4,1.13,0x482740);
      face(0xffdfab,[[x-2.79,2.39,z+1.38],[x,3.77,z+1.38],[x+2.79,2.39,z+1.38]]);
      for(const s of [-1,1]){
        const u=x+3.45*s;
        tube([x,3.77,z+1.43],[x+s*2.69,2.434,z+1.43],.091,.091,0xcf4926,6);
        block(u,3.31,z,1.655,2.25,2.58,0xffdda7);
        block(u,4.45,z,1.9,.167,2.78,0xcc542d);
        lathe(u,4.53,z,[[0,1.20],[.64,.42,0xdc6634],[.86,.094,0x823a28]],8);
        block(u,5.54,z,.063,.53,.068,dark);block(u,5.62,z,.32,.06,.058,dark);
        for(let j=0;j<2;j++){
          arch(u,2.695+j*.89,z+1.309,.34,.373,0x462438);
          bell(u,2.81+j*.89,z+1.46);
        }
      }
      tube([x,2.896,z+1.39],[x,2.896,z+1.447],.267,.267,0x624765,10);
    }else{
      // Austin, copper-lit dome set against the blue of the glass towers.
      block(x,.981,z,13,1.962,3.18,0xce7b66);
      for(let i=-12;i<=12;i++)arch(x+i*.49,.83,z+1.61,.125,.575,'#ffbd70');
      for(let i=-3;i<=3;i++)block(x+.47*i,1.03,z+1.91,.178,2.06,.318,pale);
      face(0xeaa583,[[x-2.26,1.91,z+2.194],[x,2.962,z+2.194],[x+2.26,1.91,z+2.194]]);
      lathe(x,1.94,z,[[0,1.72],[.34,1.52,0xffb085],[1.39,1.335,0xac5b57],[1.5,1.59,0xffc27d],
        [1.72,1.25,0xd17872],[1.95,1.25,0xeaa886],[2.37,1.123,0xe99979],
        [2.82,.913,0xdf825e],[3.16,.482,0xa44d43],[3.21,.396,0xffca72],
        [3.62,.255,0xa04d4d],[3.88,.04,brass],[4.16,.012,white]],12);
      for(let i=-4;i<=4;i++){
        const u=x+1.444*sin(i*.34),v=z+1.444*cos(i*.34);
        tube([u,2.28,v],[u,3.332,v],.077,.077,pale,5);
      }
    }
    flush();
  }
  function palm(cam,x,z,h,t){
    const {face,tube}=cam;
    const top=[x+.41,h,z];
    tube([x,0,z],top,.132,.077,0x623341);
    for(let j=0;j<12;j++){
      const a=j*2.4,dx=cos(a),dz=sin(a),r=1.15+rand(j)*.62;
      const peak=plus(top,[r*.44*dx,.18+sin(a+t)*.23,r*.45*dz]);
      const tip=plus(top,[r*dx,-.29-rand(j+19)*.47,r*dz]);
      for(const s of [-1,1]){
        const side=plus(peak,[s*dz*.174,-.073,-s*dx*.174]);
        face(0x176556,[top,peak,side]);face(0x0e4d53,[peak,side,tip]);
      }
    }
  }

  function walk(c,X,Y,city,t){
    // Match cut on the same heel strike. Each 3.52-second shot takes
    // exactly six steps, with the next camera starting where this one ends.
    const u=t*.11*32,travel=3*t*1.18,zoom=smooth(t),short=sat((405-Y)/134);
    const join=values=>lerp(values[city],values[city+1],zoom);
    const aim=.91-.158*short,tilt=join([.08,-.035,-.06,.09,.056]);
    const angle=join([.42,.21,.44,.19,.57]),x0=join([-23,36,6,29,39]);
    const distance=join([4.45,3.48,3.92,3.61,3.24])+.34*short;
    const cam=camera(c,X,Y,[0,aim,0],distance,angle,tilt,709,x0,0);
    const {block,face,flush,proj,tube,lathe}=cam;
    const horizon=18-709*Math.tan(tilt),drift=12-38*t;
    skyline(c,X,Y,city,u,horizon,drift);
    const base=proj([0,0,-10.8])[1];
    c.fillStyle=gradient(c,base,Y,'#d47e76','#625471','#191932');c.fillRect(-X,base,X*2,Y-base);
    for(let j=0;j<4;j++){
      const z=[-11,-4.3,-1.62,.9,2.2][j],v=[-4.3,-1.62,.9,2.2][j];
      for(let i=-15;i<15;i++){
        const x=i*1.29-travel;
        face((i+j)%2?'#29254266':'#71648266',[[x,0,z],[x+1.286,0,z],[x+1.286,0,v],[x,0,v]]);
      }
    }
    flush();
    landmark(cam,city,-2.75-travel*.84,-11.45);
    if(city===2){
      palm(cam,-3.56-travel,-4.35,3.93,u);palm(cam,2.547-travel,-3.8,3.44,u);palm(cam,5.28-travel,-4.42,4.14,u);flush();
    }
    // Balustrade on the far side of the pavement.
    for(let i=-8;i<=11;i++){
      const x=1.18*i-travel;
      block(x,.253,-2.97,.12,.506,.13,city===2?pale:iron);
      block(x+.59,.489,-2.97,1.2,.062,.087,city===2?0xbb5351:iron);
      if(i%4===0&&city!==2){
        tube([x,0,-2.97],[x,2.87,-2.97],.058,.021,dark);
        if(city===0){
          tube([x-.46,2.825,-2.97],[x+.46,2.825,-2.97],.031,.029,brass,5);
          for(const s of [-1,1]){
            lathe(x+.345*s,2.236,-2.97,[[0,.027],[.167,.03,brass],[.252,.137,0xf34317],[.435,.143,'#ff5727'],[.512,.035,0xf34317],[.59,.016,brass]],8);
          }
        }else{
          lathe(x,2.72,-2.97,[[0,.061],[.12,.181,brass],[.411,.205,white],[.54,.021,dark]],6);
        }
      }
    }
    flush();
    for(let j=-2;j<4;j++){
      const [x,y,,k]=proj([4*1.18*j-travel,city===0?2.53:2.96,-2.97]);
      if(city!==2)glow(c,x,y,.8*k,city===3?'#96b4ff':gold,.58);
    }
    const [sx,sy,,k]=proj([-.11,0,0]);
    disk(c,sx,sy,.65*k,'#100f2978',k*.079);
    for(const side of [-1,1]){
      const [x,y,,r]=proj([-.77,0,.298+.165*side]);
      disk(c,x,y,.147*r,'#110c25a4',r*.029);
    }
    courier(cam,city,t*3*TAU,0);
    // Rack across reflected street lights on the close edge of the shot.
    for(let j=0;j<6;j++){
      const x=(frac(rand(j+73)-.5*t)*2.5-1.25)*X;
      glow(c,x,Y*(.57+.34*rand(j+110)),56+rand(j)*72,colors[city],.19);
    }
    const y=Y-72;
    c.fillStyle=gradient(c,y-58,Y,'#05061600','#090919dc','#040414');c.fillRect(-X,y-58,2*X,142);
    c.fillStyle=colors[city];c.fillRect(-X+35,y-16,4,55);
    c.textAlign='left';c.textBaseline='middle';c.font='700 31px sans-serif';c.fillStyle=white;
    c.fillText(cities[city].toUpperCase(),-X+53,y,451);
    c.font='bold 16px monospace';c.fillStyle=colors[city];c.fillText('MOSSAD    /    0'+(city+1),-X+54,y+30);
    c.fillStyle=gradient(c,-Y,-Y+114,'#08081b9a','#08081b00');c.fillRect(-X,-Y,2*X,114);
  }

  function wrist(c,X,Y,city,t){
    const color=colors[city],turn=smooth(t/.79);
    const theta=(city%2?1:-1)*.67*(1-turn)*320/X;
    const {tube,block,face,flush,proj}=camera(c,X,Y,[0,0,0],4.08-.67*turn,theta,-.34*(1-turn),680,0,-14);
    c.fillStyle=gradient(c,-Y,Y,night,'#172840','#252741',night);c.fillRect(-X,-Y,2*X,2*Y);
    const dial=z=>[0,0,z],point=(r,angle,z=.252)=>[r*sin(angle),r*cos(angle),z];
    // Extend the receding end beyond the panel. Keep the nearer end
    // short enough to stay in front of the camera on the first frame.
    tube([-1.56,0,-1.11],[city%2?4:14,0,-1.11],1.34,1.28,skins[city],16);
    tube([-2,0,-1.11],[-1.46,0,-1.11],1.48,1.44,pale,12);
    tube([city%2?-14:-4,0,-1.11],[-1.88,0,-1.11],1.65,1.57,dark,12);
    flush();
    // The metal links wrap behind the wrist as it rotates into view.
    for(const sign of [-1,1]){
      block(0,sign*.994,-.182,.89,.285,.22,iron);
      const link=(a,x,r)=>[x,r*sin(a)*sign,r*cos(a)-1.11];
      for(let j=0;j<5;j++){
        const a=.821+.202*j,b=a+.186;
        for(const [w,r,tint] of [[.446,1.40,iron],[.275,1.419,0x7794ae]])
          face(tint,[link(a,-w,r),link(b,-w,r),link(b,w,r),link(a,w,r)],r-1.4);
      }
    }
    flush();
    tube(dial(-.172),dial(.15),1.16,1.16,iron,36);
    tube([1,0,0],[1.29,0,0],.14,.14,brass,8);
    tube(dial(.149),dial(.212),1.159,1.068,0xf1c487,36);
    flush();
    tube(dial(.216),dial(.22),1.05,1.05,'#0e1730',36);flush();
    for(let j=0;j<60;j++){
      const a=j*TAU/60,r=j%5?.889:.788,b=j%5?.009:.034;
      face(j%5?'#aec2df':color,[point(r,a-b),point(.979,a-b),point(.979,a+b),point(r,a+b)]);
    }
    // Nearly half a turn separates the hands until the four pieces lock.
    const align=smooth((t-.17)/.58),second=(city*1.41-1.9+.26*(t-.75))*(1-align);
    for(const [angle,r,b,tint] of [[-1.072,.48,.093,white],[1.44,.717,.057,white],[second,.913,.048,'#ff543b']]){
      face(tint,[point(-.21,angle),point(.28,angle-b),point(r,angle),point(.28,angle+b)]);
    }
    tube(dial(.253),dial(.306),.067,.056,brass,9);flush();
    const [x,y]=proj(point(1.077,-.78*(1-align),.22));
    glow(c,x,y,69,color,.69);disk(c,x,y,21,white,1.8);
    if(t>.75){
      // A single shared tick at twelve. Hold until the reverse shot.
      const tick=sin((t-.75)*PI/.25);
      glow(c,x,y,106,color,.8*tick);disk(c,x,y,16+45*tick,white,2+2*tick);
      glow(c,0,-14,327,color,.29*tick);
    }
  }

  function earpiece(c,X,Y,city,t){
    const v=smooth((t-city*.083)*2.24),tone=colors[city];
    c.fillStyle=gradient(c,-Y,Y,'#060d27',tone,'#13142b');c.fillRect(-X,-Y,2*X,2*Y);
    for(let i=0;i<14;i++){
      const x=rand(i+city*21)*X*2-X,y=rand(i+city*73)*Y*2-Y;
      glow(c,x,y,37+rand(i)*100,i%3?tone:white,.51);
    }
    const listen=smooth((t-.57)/.38);
    const cam=camera(c,X,Y,[.104,1.633,0],1.08-.27*smooth(t),.59+smooth(t)*.57+city*.033,.139-.225*listen,673);
    const [x,y]=courier(cam,city,1.58+sin(t*4)*.34,v,true);
    glow(c,x,y,46,tone,v);disk(c,x,y,4.4,white);
    for(let j=0;j<3;j++){
      const r=(13+frac(2*t+j/3)*94)*v;
      c.beginPath();c.arc(x,y,r,2.42,3.96);c.lineWidth=2.48;c.strokeStyle=tone;c.stroke();
    }
    for(let i=0;i<7;i++){
      const bar=(5+rand(i)*21)*(.54+sin(23*t+i*.714+city)*.44);
      c.fillStyle=tone;c.fillRect(X-85+8*i,-Y+95-bar,5,bar+1);
    }
    for(let j=-Y;j<Y;j+=6){c.fillStyle='#05152818';c.fillRect(-X,j,2*X,2);}
  }

  function eruption(c,X,Y,city,t){
    const blast=sat((t-2/9)/(7/9)),lift=blast**.54;
    const yaw=-.276+.48*t;
    const cam=camera(c,X,Y,[0,2.94,0],9.55+5.33*lift,yaw,.062+.08*t,564,0,87);
    skyline(c,X,Y,city,t*4,126,38*t-19);
    c.fillStyle=gradient(c,-Y,Y,'#24164030','#ff755138','#450f3466',night);
    c.fillRect(-X,-Y,X*2,Y*2);
    const x=[115,-104,41,-71][city]*(1-.21*t),y=186-401*lift;
    glow(c,x,136,109+683*lift,'#ff4119',sat(t*4));
    if(blast>0){
      // Fused core rises through boiling smoke. Each lobe rolls up the
      // outside of the cap, while a torus of dust expands horizontally.
      const r=233*lift;
      for(let j=0;j<54;j++){
        const u=frac(j*.268+blast*.8),v=y+(172-y)*u,w=(.17+.27*u*u)*r;
        const a=x+(rand(j)*2-1)*w*.61;
        disk(c,a,v,w*(.4+.38*rand(132+j)),j%3?'#923032':'#ff7133',w*.79);
      }
      path(c,gradient(c,y,176,'#e5441f',gold,white,'#ffffca'),[[x-r*.264,y],[x+r*.25,y],[x+r*.126,98],[x+r*.34,182],[x-r*.46,182],[x-r*.118,97]]);
      disk(c,x,y,r*.847,gradient(c,y-r*.567,y+r*.5,'#4a2135','#852032','#ff7e32',white),r*.54);
      glow(c,x,y+r*.27,r*1.15,'#fe921b',.92);
      for(let j=0;j<69;j++){
        const a=TAU*j/69,ph=frac(blast*.64+rand(j+318+city*17)),v=y+r*sin(a)*.379+r*(.51-ph)*.27;
        const u=x+r*cos(a)*(.72+.26*sin(ph*PI)),s=r*(.15+.13*rand(j+881));
        const g=c.createRadialGradient(u,v+s*.157,0,u,v,s);
        const hot=v>y-.09*r;
        g.addColorStop(0,hot?'#fff5bb':'#654044');g.addColorStop(.6,hot?'#ff9d44':'#742932');
        g.addColorStop(.931,hot?'#ff6323':'#bb351e');g.addColorStop(1,'#ff652400');
        disk(c,u,v,s,g);
      }
      for(let i=0;i<3;i++){
        const q=sat(blast*1.52-.14*i),v=y+r*.46+i*r*.246;
        c.beginPath();c.ellipse(x,v,392*q,57*q,0,0,TAU);
        c.strokeStyle=i?'#fff6b8a1':'#ffe8a5ed';c.lineWidth=i?3:6;c.stroke();
      }
      glow(c,x,y+r*.55,r*1.29,white,.665);
      disk(c,x,171,123+358*lift,'#ffdc8add',35*lift);
    }
    landmark(cam,city,-.848,0);
    if(city===2){palm(cam,-4.28,.717,4.26,t*5);palm(cam,3.66,1.58,3.97,t*5);cam.flush();}
    c.fillStyle=gradient(c,164,Y,'#3e183500',night,'#080310');c.fillRect(-X,135,2*X,Y);
    glow(c,x,61,652,'#ff7340',.295*lift);
    if(blast>0){
      for(let i=0;i<102;i++){
        const q=rand(i+188),u=(rand(i+21)*2-1)*X,v=Y-frac(q+blast)*2*Y;
        path(c,i%2?gold:white,[[u,v],[u+(u-x)*.07,v-8*rand(i)]],q*4);
      }
      c.fillStyle='#fff9cb';c.save();c.globalAlpha*=.84*(1-smooth(blast*4));c.fillRect(-X,-Y,X*2,Y*2);c.restore();
    }
  }
  function split(c,X,Y,t,shot){
    const wide=X>1.91*Y,rx=wide?X/4:X/2,ry=wide?Y:Y/2,k=min(rx,ry)/320;
    c.fillStyle=night;c.fillRect(-X,-Y,2*X,2*Y);
    for(let i=0;i<4;i++){
      const u=wide?(i*2-3)*rx:i%2?rx:-rx,v=wide?0:i>1?ry:-ry;
      c.save();c.translate(u,v);c.beginPath();c.rect(-rx+1,-ry+1,2*rx-2,2*ry-2);c.clip();
      c.scale(k,k);shot(c,rx/k,ry/k,i,t);
      const h=ry/k,w=rx/k;
      c.fillStyle=gradient(c,h-107,h,'#09061500','#050514');c.fillRect(-w,h-107,2*w,107);
      label(c,cities[i].toUpperCase(),0,h-49,35,2*w-38,colors[i]);
      c.restore();
    }
  }
  function relay(c,X,Y,t){split(c,X,Y,t,earpiece);}
  function align(c,X,Y,t){split(c,X,Y,t,wrist);}
  function fallout(c,X,Y,t){split(c,X,Y,t,eruption);}


  // A wing of machines in a banking turn. Model positions include the
  // exhaust nozzles, so their trails stay attached in the reverse angle.
  function flyby(c,X,Y,t){
    const bank=.65*sin(t*3.8),rush=smooth((t-.31)/.62);
    const cam=camera(c,X,Y,[0,0,0],8.42-2.27*t,.38-1.26*t,.24+sin(t*2.5)*.76,676,0,48-144*t);
    const {face,tube,proj,flush}=cam;
    for(let i=0;i<5;i++){
      const j=(i%2?-1:1)*Math.ceil(i/2),s=j*.19+bank;
      const origin=[j*(2.48+2.8*rush),.27*j+1.18*rush,6.2*rush-abs(j)*2.27-1.63];
      const q=(x,y,z)=>plus(origin,[x*cos(s)-y*sin(s),y*cos(s)+x*sin(s),z]);
      if(proj(origin)[2]<1.9)continue;
      tube(q(0,0,-1.1),q(0,0,.9),.221,.168,0x8390a4,8);
      tube(q(0,0,.9),q(0,0,1.88),.168,.005,0xb2ab9f,8);
      tube(q(0,.174,.25),q(0,.146,1.04),.15,.03,0x344473,7);
      for(const a of [-1,1]){
        face(0xb3bdc6,[q(a*.118,0,.81),q(a*1.48,0,-.62),q(a*1.51,0,-.918),q(a*.117,0,-.671)]);
        face(0x4a5278,[q(a*.136,.01,.418),q(a*1.067,.01,-.574),q(a*.738,.01,-.504)]);
        face(iron,[q(a*.154,.01,-.589),q(a*.459,.478,-1.26),q(a*.417,.381,-1.36),q(a*.123,.02,-1.23)]);
        face(0x969fb6,[q(a*.111,0,-.661),q(a*.779,0,-1.295),q(a*.166,0,-1.269)]);
        tube(q(a*.138,0,-.48),q(a*.138,0,-1.173),.115,.11,dark,6);
        tube(q(a*1.482,0,-.93),q(a*1.482,0,-.319),.029,.022,iron,5);
        const [x,y,,k]=proj(q(a*.138,0,-1.18)),p=proj(q(a*.138,0,-21));
        path(c,'#ffe4ce56',[[x-.11*k,y],[x+.11*k,y],[p[0]+10,p[1]],[p[0]-10,p[1]]]);
        glow(c,x,y,.44*k,'#ff613c');disk(c,x,y,.088*k,white);
      }
    }
    flush();
  }

  function blade(cam,hilt,tip,r,tint){
    const {face,tube}=cam,d=normalize(plus(tip,hilt,-1)),crossbar=[d[1],-d[0],0];
    const guard=plus(hilt,d,r*2.2),ridge=plus(guard,[0,0,r]);
    tube(plus(hilt,d,-r*1.8),guard,r*.496,r*.388,iron,6);
    tube(plus(guard,crossbar,-r*3),plus(guard,crossbar,r*3),r*.38,r*.34,brass,6);
    for(const s of [-1,1]){
      const corner=plus(guard,crossbar,r*s);
      face(s===1?0xaec0dc:0x505983,[corner,ridge,tip]);
      face(tint,[corner,plus(guard,crossbar,r*s*.77),tip]);
    }
  }

  // Spiked helmets, ribbed pauldrons and articulated sword arms. In the
  // archive and the crypt the same armour grows to fill the screen before
  // cutting to the separately engraved close-up.
  function effigy(cam,x,y,z,tint,book,slash,side,puppet){
    const {tube,lathe,face,block,proj}=cam,plate=book?0x823535:0x39447a,trim=book?brass:0xadb4cd;
    const q=(a,b,h)=>[x+side*a,y+b,z+h];
    for(const s of [-1,1]){
      const knee=q(s*.236+.115*slash,-.72,.182),foot=q(s*(.286+.107*slash),-1.179,-.141*s);
      tube(q(s*.177,-.217,0),knee,.179,.122,plate);
      tube(knee,foot,.169,.117,iron);
      block(...foot,.309,.185,.469,dark);
      tube(q(s*.21,-.72,.293),q(s*.21,-.72,.402),.146,.078,trim,6);
      face(plate,[q(0,.589,-.239),q(s*.602,.52,-.26),q(s*(.762+.341*slash),-1.182,-.483),q(0,-.911,-.618)]);
    }
    lathe(x,y,z,[[-.456,.475],[-.298,.37,plate],[-.231,.408,trim],[.079,.381,iron],[.527,.574,plate],[.667,.411,trim]],8,.671);
    for(let j=0;j<3;j++)for(const s of [-1,1]){
      const a=.341-j*.127;
      face(j?trim:tint,[q(0,a-.198,.398),q(s*.418,a+.082,.215),q(s*.41,a+.146,.216),q(0,a-.105,.401)],.08);
    }
    lathe(x,y,z,[[.574,.176],[.79,.342,plate],[1.023,.326,iron],[1.238,.158,trim],[1.302,.046,plate]],7,.962);
    for(const s of [-1,1]){
      face(night,[q(0,.723,.33),q(s*.316,.843,.145),q(s*.291,1.003,.176),q(0,.958,.363)],.028);
      face(tint,[q(0,.801,.354),q(.247*s,.921,.237),q(0,.869,.382)],.042);
      tube(q(.188*s,1.041,.021),q((book?.38:.51)*s,1.386,.007),.113,.001,trim,5);
      const xx=x+s*.555;
      for(let i=0;i<3;i++){
        const a=.251+i*.116;
        lathe(xx,y+a,z,[[0,.331-i*.022],[.108,.251-i*.028,plate],[.131,.21-i*.028,trim]],6);
      }
      tube([xx,y+.634,z],[xx+s*.231,y+.949,z-.06],.121,.003,trim,5);
    }
    const hand=q(.646+.104*slash,.04+.164*slash,.442+.38*slash);
    tube(q(.531,.377,0),hand,.139,.105,iron);
    tube(q(-.531,.377,0),q(-.439,.02,.406),.154,.104,plate);
    tube(...[.353,.456].map(d=>q(-.48,.014,d)),.415,.427,trim,9);
    tube(...[.457,.492].map(d=>q(-.48,.014,d)),.383,.343,plate,9);
    face(tint,[q(-.48,.223,.501),q(-.332,.003,.511),q(-.48,-.214,.52),q(-.621,.003,.511)],.099);
    blade(cam,hand,plus(hand,[side*(-.544+1.66*slash),1.47-.91*slash,.022]),.108,tint);
    if(puppet)for(const hook of [q(0,1.28,0),q(-.628,.637,0),hand]){
      const a=proj(hook),b=proj(plus(hook,[side*.53,9,-1.18]));
      path(puppet,tint,[a,b],1.4);disk(puppet,a[0],a[1],3,white);
    }
  }
  function duel(c,X,Y,t){
    const slash=smooth((t-.46)/.31),fall=smooth((t-.78)/.217),jump=.3*sin(PI*slash);
    const cam=camera(c,X,Y,[0,0,0],7.54-1.71*t,.63-1.2*t,.28-.49*slash,674,0,24);
    for(const s of [-1,1]){
      const d=1.54-.546*slash+3.7*fall;
      effigy(cam,d*s,jump-.83*fall,-s*.41,s<0?'#ff447d':ice,s<0,slash,-s,c);
    }
    cam.flush();
  }
  function guardian(c,X,Y,book,t){
    const q=smooth(t),cam=camera(c,X,Y,[0,.22,0],6.46-3.21*q,(book?1:-1)*(1.56-1.54*q),-.057-.18*q,671,0,43);
    effigy(cam,0,-1.59*(1-q),0,book?gold:ice,book,.32*q,book?1:-1,null);cam.flush();
  }

  // The lens has a rotating bevel and a closing aperture. Its travelling
  // glint stays on a point of the rim through the entire orbit.
  function optic(c,X,Y,t){
    const cam=camera(c,X,Y,[0,0,0],5.78-1.95*t,1.31*(1-t),.36*cos(PI*t),732);
    const {block,tube,face,flush,proj}=cam,ax=z=>[0,0,z];
    block(0,.065,-1.16,3.343,2.304,1.143,iron);
    block(0,1.268,-1.18,1.329,.44,.989,dark);
    block(-1.079,.89,-.551,.547,.195,.191,'#ff3961');
    tube(ax(-.612),ax(.411),1.023,1.013,0x202d4c,28);flush();
    for(let j=0;j<3;j++)tube(ax(-.33+.266*j),ax(-.275+.266*j),1.073,1.062,0x68819c,28);
    tube(ax(.431),ax(.529),1.06,.91,0x6785a2,28);flush();
    tube(ax(.53),ax(.54),.899,.876,night,28);flush();
    const point=(r,a)=>[r*sin(a),r*cos(a),.56];
    for(let j=0;j<11;j++){
      const a=j*TAU/11+t*1.25,b=a+TAU/11,r=.712-.43*t;
      face(j%2?0x31486a:0x45647a,[point(.889,a),point(.889,b),point(r,b-.469),point(r,a-.469)]);
    }
    flush();
    const [x,y,,k]=proj(ax(.558));glow(c,x,y,.526*k,'#00dbff',.67);
    const [u,v]=proj(point(.84,4.2+t*.941));glow(c,u,v,83,ice);disk(c,u,v,52,white,1.4);
  }

  function volumes(c,X,Y,key,t){
    const cam=camera(c,X,Y,[0,0,0],5.354-1.027*t,1.016-1.38*t,.76-.69*t,721);
    const {face,block,tube,flush}=cam;
    if(key==='paywall'){
      const close=smooth((t-.26)/.61);
      for(const side of [-1,1]){
        const x=side*(.681+1.49*(1-close));
        block(x,0,0,1.351,3.701,.514,0x541834);
        for(const y of [-1.68,-1.52,.91,1.52,1.68])block(x,y,.275,1.364,.054,.056,brass);
        for(const s of [-1,1])block(x+s*.587,0,.294,.033,3.46,.023,brass);
      }
      tube([0,0,.263],[0,0,.425],.38,.333,brass,8);
    }else{
      const open=smooth(t*1.38);
      for(const side of [-1,1]){
        const a=side*open*1.38,top=[1.35*sin(a),1.35*cos(a),0];
        for(const j of [0,1,2,3,4,5]){
          const v=j*.041;
          const pt=(u,z)=>[(top[0]-v*side)*u,-.45+v+top[1]*u+.05*u,z];
          face(j?pale:0x6f2239,[pt(0,-.938),pt(1,-.938),pt(1,.938),pt(0,.938)]);
          face(j?brass:iron,[pt(0,.938),pt(1,.938),pt(1,.938+.014),pt(0,.938+.014)]);
        }
      }
      for(let j=0;j<6;j++){
        const angle=sin(t*2+j*.49)*1.54;
        const pt=(u,z)=>[u*sin(angle)*1.15,-.21+u*cos(angle)*1.18,z+.043*sin(j+t*3)];
        face(j%2?0xe9cb96:0xffefdc,[pt(0,-.92),pt(1,-.92),pt(1,.92),pt(0,.92)]);
      }
    }
    flush();
  }
  function linked(c,X,Y,t,flag){
    const cam=camera(c,X,Y,[0,0,0],5.15-1.09*t,1.037-.874*t,.43-.35*t,660);
    const {ring,block,tube,flush}=cam;
    for(const side of [-1,1]){
      for(let i=-9;i<=9;i++){
        const x=(i+2*frac(t*1.18))*.317;
        ring([x,side*x*.67,.13*side+.079*sin(x*4+t*8)],.155,.043,i%2?0x607593:0xafc5cd,i%2?.89:-.54,side>0?-.979:.979,14,true);
      }
    }
    if(flag){
      block(0,0,.306,.936,.761,.287,brass);
      tube([0,0,.473],[0,0,.54],.126,.125,dark,8);
      ring([0,.411,.251],.342,.081,0x8fa5cc,0,0,18);
    }
    flush();
  }
  function pile(c,X,Y,t){
    const {tube,flush,face}=camera(c,X,Y,[0,0,0],5.03,1.135*t-.39,.11+.47*t,680);
    for(let i=0;i<27;i++){
      const a=2.4*i+t*4,r=.47+rand(i)*1.73,b=.377*rand(i+44)+.102;
      const center=[r*cos(a),4.33*frac(t+rand(21+i))-2.15,r*sin(a)],turn=i+t*8;
      const n=[cos(turn),.23,sin(turn)];
      tube(center,plus(center,n,.055),b,b,brass,11);
      tube(plus(center,n,.061),plus(center,n,.074),b*.817,b*.813,0xffcc6a,11);
      face(white,[plus(center,n,.075),plus(center,[0,b*.62,0]),plus(center,[b*.49,0,0])]);
    }
    flush();
  }
  function tins(c,X,Y,t){
    const {lathe,tube,flush}=camera(c,X,Y,[0,0,0],5.794,1.63*t,.47-.61*t,660);
    for(let i=0;i<9;i++){
      const a=i*TAU/9+t*4.85,x=1.779*sin(a),z=1.779*cos(a),y=.67*sin(a*2+t*9);
      lathe(x,y,z,[[-.494,.388],[-.439,.389,0xa5adc4],[-.196,.364,0xd52045],[.186,.369,pale],
        [.447,.364,0xe73256],[.489,.381,0xbcc4cd]],11);
      tube([x,y+.489,z],[x,y+.511,z],.094,.097,iron,8);
    }
    flush();
  }
  function paperStorm(c,X,Y,p,wheel){
    // Each sheet has two creases, independently tilting in the draft.
    // The two citation rings turn in opposite directions in Elsevier.
    const cam=camera(c,X,Y,[0,0,0],6.41,.31*sin(p*8),.26*cos(p*9),709);
    const {face,flush}=cam;
    for(let i=0;i<(wheel?26:23);i++){
      const row=i%2,z=frac(rand(i+11)+p*1.42);
      const a=wheel?floor(i/2)*TAU/13+(row?-1:1)*p*4.27:i*2.4+p*4;
      const r=wheel?2.04+row*.637:1.31+1.17*z;
      const origin=[r*cos(a),r*sin(a),wheel?sin(3*a)*.386:8.34*z-4.68];
      const b=wheel?a-PI/2+.19*sin(i+p*13):a*.67+p*1.4,flap=sin(13*p+i*2.2);
      const point=(u,v)=>plus(origin,[u*cos(b)-v*sin(b),u*sin(b)+v*cos(b),flap*u+abs(u)*.292]);
      const w=wheel?.244:.351,h=w*1.39;
      for(const sign of [-1,1]){
        face(pale,[point(0,h),point(w*sign,h),point(w*sign,-h),point(0,-h)]);
        for(let j=0;j<4;j++){
          const y=h*(.61-.355*j),u=sign*w*(j===3?.44:.74),left=w*.087*sign;
          face(j?'#8c685f':'#59203a',[point(left,y),point(u,y),point(u,y-.029),point(left,y-.029)],.061);
        }
      }
    }
    flush();
  }
  function vault(c,X,Y,p){
    // All hardware turns around the hinge on the left of the door.
    const t=smooth((p-.216)/.143)*(1-smooth((p-.694)/.086)),a=t*2.213;
    const cam=camera(c,X,Y,[0,0,0],4.19,-.038,.026,672);
    const {tube,flush,proj}=cam;
    const pt=(x,y,z)=>[-1.048+(x+1.048)*cos(a)-z*sin(a),y,(x+1.048)*sin(a)+z*cos(a)];
    tube(pt(0,0,0),pt(0,0,.219),1.024,1.001,0x6b83a1,32);
    tube(pt(0,0,.223),pt(0,0,.302),.916,.829,0xf79a55,32);
    tube(pt(0,0,.304),pt(0,0,.321),.776,.765,0x1e2947,32);
    if(a<1.32)flush();
    for(let j=0;j<10;j++){
      const angle=j*TAU/10+4*p,x=cos(angle),y=sin(angle);
      tube(pt(0,0,.362),pt(x*.836,y*.836,.362),.037,.047,0xbecae1,5);
      tube(pt(x*.861,y*.861,.328),pt(x*.86,y*.86,.411),.067,.045,brass,7);
    }
    tube(pt(0,0,.311),pt(0,0,.533),.225,.165,brass,12);
    flush();
    const [u,v]=proj(pt(-.71,.639,.306));glow(c,u,v,71,gold);disk(c,u,v,44,white,1.2);
  }
  function displayTin(c,X,Y,t,open){
    const f=538;
    const cam=camera(c,X,Y,[0,0,0],5.58,.023,.39-.22*t,f);
    const {tube,lathe,flush,proj}=cam;
    lathe(0,0,0,[[-.941,.861],[-.887,.872,0xd3d3d6],[-.251,.837,0xc01044],[.441,.837,0xf4d6a0],[.86,.852,0xe62238],[.913,.864,0xb5bfd1]],32);
    flush();
    tube([0,.915,0],[0,.925,0],.785,.785,night,32);flush();
    // The brand is painted as raised letters on the front of the can.
    const [x,y]=proj([0,.081,.869]);
    label(c,'SLOP',x,y,46,147,'#f52940');label(c,'ORIGINAL',x,y+69,17,128,white);
    if(open<1){
      const a=open*3.58,center=[open*1.17,.929+open*3.41,.21*open],axis=[sin(a),cos(a),0];
      tube(center,plus(center,axis,.051),.841,.841,0xb9bace,27);
      tube(plus(center,axis,.055),plus(center,axis,.068),.737,.729,0x68768e,27);
      tube(plus(center,axis,.078),plus(center,axis,.131),.219,.192,0xc0c9cf,12,.11,.67);flush();
    }
  }
  function shackles(c,X,Y,t){
    const cam=camera(c,X,Y,[0,0,0],5.31-.86*t,1.014*(1-t),-.51+t*.781,701);
    const {ring,tube,flush,proj}=cam,tips=[];
    for(let i=0;i<8;i++){
      const a=i*2.4+t*.41,k=smooth((t-.042*i)/.49);
      if(!k)continue;
      const r=4.7*(1-k)-.21*k;
      const at=(u,z)=>[u*cos(a),u*sin(a),z+(1-k)*.54];
      for(let j=0;j<10;j++){
        const dist=r+.295+j*.326;
        if(dist>6.4)break;
        ring(at(dist,0),.145,.037,j%2?0xbcd5ee:0x8095b4,j%2?1.061:-.244,a+PI/2,10,true);
      }
      tube(at(r+.277,0),at(r-.111,0),.177,0,0x8bacce,6);
      tips.push(proj(at(r-.111,0)));
    }
    flush();
    for(const [x,y] of tips){glow(c,x,y,48,ice);disk(c,x,y,22,white,1.7);}
  }
  function token(c,X,Y,key,t){
    switch(key){
      case 'idf':flyby(c,X,Y,t*.55);break;
      case 'mossad':optic(c,X,Y,t);break;
      case 'academic':case 'elsevier':case 'paywall':volumes(c,X,Y,key,t);break;
      case 'chains':case 'bailiff':linked(c,X,Y,t,key==='bailiff');break;
      case 'proxy':duel(c,X,Y,t*.37);break;
      case 'typesetter':volumes(c,X,Y,key,t);break;
      case 'theft':pile(c,X,Y,t);break;
      case 'goyslop':tins(c,X,Y,t);break;
    }
  }

  return {walk,relay,align,fallout,duel,guardian,flyby,optic,token,paperStorm,vault,displayTin,shackles,linked};
})();
