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
  const skins=[0xf1b08b,0x995736,0xe6a268,0xce8652];
  const colors=['#ff8e62','#ffc365','#8aeed8','#92c4ff'];
  function camera(c,X,Y,target,d,yaw,pitch,f=700,x0=0,y0=0){
    const u=cos(yaw),v=sin(yaw),m=cos(pitch),n=sin(pitch);
    const polys=[];
    function proj([px,py,pz]){
      const x=px-target[0],y=py-target[1],z=pz-target[2];
      const h=x*v+z*u,dist=d-h*m-y*n,k=f/max(.025,dist);
      return [x0+k*(x*u-z*v),y0+k*(h*n-y*m),dist,k];
    }
    // A screen-space contact (the earpiece) at a known camera depth.
    function unproject(x,y,depth){
      const dx=(x-x0)*depth/f,dy=(y-y0)*depth/f;
      const h=(d-depth)*m+dy*n;
      return plus(target,[dx*u+h*v,(d-depth)*n-dy*m,h*u-dx*v]);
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
    function ring(center,radius,r,tint,tilt=0,spin=0,N=32){
      const a=sin(tilt),b=cos(tilt),m=sin(spin),n=cos(spin);
      function point(q,r){
        const u=cos(q)*r,v=sin(q)*r;
        return plus(center,[u*n*b-v*m,v*n+u*m*b,u*a]);
      }
      for(let i=0;i<N;i++){
        const q=i*TAU/N,p=(i+1)*TAU/N;
        const metal=i===1||i===N-2?0xe2eeff:i===N/2?0x48556d:tint;
        const left=point(q,radius-r),right=point(p,radius-r);
        face(metal,[left,right,point(p,radius+r),point(q,radius+r)]);
      }
    }
    // Stadium-shaped forged links. The plane of the next link is a quarter
    // turn away, so the far side passes through the opening of its neighbour.
    // Draw the three bevels facing the camera in the same depth sort as the lock.
    function steel(center,r,roll,spin){
      const a=sin(roll),b=cos(roll),sm=sin(spin),cn=cos(spin);
      const axis=[-sm,cn,0],across=[cn*b,sm*b,a],normal=[cn*a,sm*a,-b];
      const [cx,cy,dist,k]=proj(center);
      if(dist<=.025||abs(cx)>X+2.3*k*r||abs(cy)>Y+2.3*k*r)return;
      const sign=normal[0]*v*m+normal[1]*n+normal[2]*u*m>0?1:-1;
      const near=mul=>plus(center,normal,mul*sign*r);
      const band=[near(-.145),near(.218),near(.218),near(-.145)],radii=[.71,.91,1.09,1.29];
      const steps=k*r<10?4:7;
      let prev,first;
      for(let i=0;i<=2*steps+2;i++){
        const side=i>steps?-1:1,q=(i%(steps+1))*PI/steps;
        const next=i===2*steps+2?first:band.map((point,j)=>
          plus(plus(point,axis,side*r*(.6+radii[j]*sin(q))),across,side*r*radii[j]*cos(q)));
        if(i===0)first=next;
        else{
          const glint=sin((i-.5)*PI/(steps+1)+spin+.42*roll);
          for(let j=0;j<3;j++){
            const tint=j===1?(glint>.83?0xe8f4ff:0x9eafc3):j===0?0x576b89:0x7a90ab;
            face(tint,[prev[j],next[j],next[j+1],prev[j+1]]);
          }
        }
        prev=next;
      }
    }
    return {proj,unproject,face,flush,block,tube,lathe,ring,steel};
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

  // 我很中国. The strokes are filled shapes with tapered exits, including
  // the little hook on 我. Keep the deliberately awkward wording intact.
  const printStrokes=[
    'M6 21Q28 14 35 5L45 12Q29 22 6 24Z M2 36Q30 33 84 27L96 32L92 36Q54 35 7 44Z M23 19L34 17L33 82Q33 95 25 97L10 83Q23 87 24 81Z M3 63Q25 56 48 45Q36 58 8 73Z M46 3L57 6Q55 59 83 81L93 65L94 90Q93 100 82 94Q50 76 46 3Z M66 8Q84 10 82 23L76 24Z M77 40L85 47Q67 78 38 87Q63 70 77 40Z',
    'M25 3L34 9Q17 27 2 29Q18 16 25 3Z M25 27L34 32Q18 54 1 58Q18 42 25 27Z M15 49L24 44L23 92L18 98L14 91Z M39 11L48 14L47 80L65 73L42 94L37 87Z M44 13L80 7L87 12L83 51L76 54L75 16L45 20Z M43 29L78 25L78 31L43 36Z M43 46L79 41L81 48L45 53Z M57 50Q75 75 98 84L85 92Q64 77 54 52Z M84 53L92 60L70 70Z',
    'M6 26L16 29L19 70L13 75L9 69Z M13 28L84 22L94 28L86 69L78 73L80 31L14 36Z M15 60L84 56L83 64L14 68Z M43 4L55 7L52 91L48 98L44 91Z',
    'M6 7L16 10L17 92L11 97L7 91Z M14 10L84 5L93 11L89 91L83 97L79 91L82 14L14 18Z M13 85L85 81L85 89L14 93Z M24 30L69 24L74 29L69 32L27 37Z M44 33L54 31L53 68L44 70Z M26 48L66 43L71 48L29 55Z M22 68L72 64L77 70L25 76Z M61 52Q74 53 73 62L68 64Z'
  ];
  // నేను చాలా భారతీయుడు — intentionally missing the first-person ending.
  // Three shaped words, Noto Sans Telugu Bold (© 2019 Google LLC, SIL OFL 1.1).
  const teluguInk=[
    [257,122,'M70 122q-6 0-11-2t-11-6-13-12q-4-5-7-6-2-2-4-2t-3 2q-2 1-2 4 0 7 7 16L6 122q-2-5-4-11t-2-12 3-11 9-8 12-3q9 0 16 4 6 5 13 12 4 5 7 7t5 4q3 1 5 1 5 0 7-3t3-9q0-7-3-13t-10-10-15-5H40V50H55L58 53q21 4 31 13 11 10 11 25t-8 22q-8 9-22 9ZM93 43q0 5-2 10t-5 6q-4 3-9 5t-13 1H44V50H64q4 0 6-1t3-1q1-2 1-4 0-4-1-5t-3-2q-3 0-7 0H7V21H54q-1-2-1-4 0-7 6-12t17-5q9 0 14 4 6 3 9 10L85 18q-3-5-9-5-3 0-5 1t-2 4 0 3q6 1 10 2t7 4 5 7 2 9ZM178 122q-6 0-11-2t-11-6-13-12q-4-5-6-6t-5-2q-2 0-3 2-2 1-2 4 0 7 7 16L114 122q-2-5-4-11t-2-12 3-11 9-8 12-3q9 0 16 4 6 5 13 12 4 5 7 7t5 4q3 1 6 1t7-3q2-3 2-9t-4-14q-4-6-12-11t-20-4H142q-10 0-16-5t-9-17L136 37q2 7 4 10t5 3 4-2q2-1 6-6L161 35q4-6 9-10 4-3 9-5t13-2L193 34q-8 1-12 4t-9 8L169 50q19 4 29 15t10 26-8 22q-7 9-22 9ZM227 122q-11 0-18-5t-14-13L206 92q4 5 9 9t12 4q5 0 8-3t2-9-3-11-7-9-11-8L228 50q8 4 14 10 7 7 11 14t4 18q0 13-8 21-7 9-22 9Z'],
    [322,72,'M80 72q-8 0-13-3t-10-9q-5 7-11 9-7 3-14 3-11 0-18-6t-7-14q0-4 2-8 1-3 4-6H0V21H39V36q-7 1-10 4t-3 7 3 6 6 2q6 0 9-4t4-9H66q1 5 3 8t5 4 5 1q6 0 9-4 2-3 2-8 0-9-6-16t-17-11H34V0H123q8 0 14 0t10 2 7 4q4 3 6 7t2 10q0 9-6 15t-17 6q-6 0-10-2t-7-5-3-6-1-6 0-5 1-4H97q6 4 9 11t3 15q0 13-7 22t-22 8ZM132 23q0 3 2 5t5 3q5 0 6-2t2-5q0-5-3-6t-9-2H133q-1 3-1 7ZM218 72q-16 0-27-6-12-5-17-14t-6-20q0-10 4-17t11-11 16-4 14 3 7 8 2 9q0 10-6 16t-17 5q-4 0-7-1-2 0-5-1 1 4 5 7 3 4 10 6 6 3 16 3 13 0 21-5 9-4 9-15 0-6-4-11t-10-8H226V0H283q8 0 14 0t10 2 7 4 5 7q3 4 3 10 0 9-6 15t-17 6q-6 0-11-2t-6-5q-3-3-4-6t-1-6 1-5 1-4H260q7 8 7 20 0 10-5 18t-16 13-28 5ZM198 14q-5 0-8 3t-3 8q1 1 3 2t5 0q4 0 7-1 2-2 2-6 0-2-1-4t-5-2ZM291 23q0 3 3 5 2 3 5 3t6-2 2-5q0-5-3-6t-9-2H293q-2 3-2 7Z'],
    [761,141,'M75 123q-8 0-13-3t-9-9q-6 7-12 9t-15 3-14-3q-6-3-9-7-2-5-2-10t2-9 7-8 13-6q5-2 8-4t3-5-2-4q-1-2-5-2t-6 2-2 4 1 3 1 2L3 81q-1-2-2-6t-1-6q0-7 7-13 6-5 20-5 10 0 16 3 5 2 8 7 2 4 2 9t-2 8q-1 4-6 8t-15 7q-5 2-7 4-3 1-3 4t2 4 7 1 8-2 5-5 2-6H62q0 5 2 8t5 4 6 1q6 0 8-3t2-8q0-9-5-16t-13-12H59V51H118q9 0 14 1 6 0 10 1t7 4 6 7 2 10q0 9-6 15t-17 6q-6 0-10-1t-7-5q-2-3-3-7t-1-6 0-5q1-2 2-4H94q5 5 8 12t3 14q0 14-8 22t-22 8ZM127 74q0 3 2 6t6 2 6-2 2-5-4-6-9-2H129q-2 3-2 7ZM43 141 44 120H61L62 141ZM164 88q0-10 4-18 5-9 13-14t22-5 21 5q9 5 14 13t4 19q0 10-4 18t-13 13-22 4-22-5-13-12-4-18ZM183 86q0 9 5 14t15 6 15-5 5-14-5-14-15-6q-7 0-11 3-5 2-7 7t-2 9ZM197 66q-10 0-16-5t-10-18L190 38q2 7 4 10t5 3 4-1q2-2 6-6L214 36q5-6 10-9 4-4 9-6t12-1L247 36q-8 0-12 3t-9 8L222 53q-4 5-11 9t-14 4ZM306 123q-19 0-31-5t-18-13-6-19q0-8 4-14t10-10q7-3 15-3 12 0 18 5t6 15-6 15-18 5q-2 0-4-1t-4-1q3 5 12 7t22 2q18 0 27-3 10-2 14-8-3 2-7 3t-8 1q-6 0-10-2t-8-6-3-12q0-5 2-10t8-8 14-3q5 0 10 2-2-7-7-12-6-6-14-9 0 2 0 4 0 8-5 13-6 4-15 4t-16-5-6-14q0-5 3-10t9-7 17-3q15 0 27 6 11 5 18 15t7 24q0 3-1 6 2 3 3 7t1 8q0 12-7 20t-19 12-34 4ZM297 42q0 5 6 5 3 0 5-1t2-4-1-3q0-2-1-3H307q-5 0-7 1-3 2-3 5ZM327 79q0 4 3 5 2 2 6 2t6-2q3-3 4-6-1-3-4-4t-6-2-6 2q-3 1-3 5ZM280 72q-4 0-7 3t-5 8q2 1 4 2t5 1 7-2 3-5-2-5-5-2ZM310 0q9 0 15 4 5 3 8 10L319 18q-3-5-9-5-3 0-5 1t-2 4 2 5 4 4L295 32q-3-2-5-6t-2-9q0-7 5-12t17-5ZM375 88q0-10 4-18 5-9 13-14t22-5 21 5q9 5 13 13t5 19q0 4-1 7 5 5 9 8t11 3q10 0 10-11t-6-17q-5-7-14-12-9-1-14-6t-9-17L458 38q2 7 4 10t5 3 4-1q2-2 5-6L482 36q5-6 10-9 4-4 9-6t12-1L514 36q-7 0-11 3t-9 8L489 53q-1 2-2 3-2 2-3 3 8 7 13 15t5 19q0 1 0 2 4 5 8 8t11 3q10 0 10-11 0-7-3-12t-7-9-10-7L522 51q8 5 14 11t11 14 4 17q0 14-8 22t-22 8q-8 0-14-3t-11-7q-4 5-10 7t-14 3q-9 0-15-3t-12-9q-5 6-12 9t-19 3-22-5q-9-4-13-12t-4-18ZM394 87q0 8 5 14t15 5 15-5 5-13-5-14-15-6q-7 0-11 3-5 2-7 7t-2 9ZM570 123q-11 0-18-5t-14-12L549 94q4 5 9 8t12 4q5 0 8-3t2-8q0-7-3-12t-7-9-11-7L570 51q9 5 15 11t11 14 4 17q0 14-8 22t-22 8ZM687 123q-12 0-19-3t-11-8q-5 7-10 9t-13 2q-11 0-18-8t-7-22 6-23 19-14 28-5q9 0 16 1t13 3 14 5L697 76q-8-4-14-6-5-1-10-2t-12-1q-11 0-19 3-7 4-10 9-4 6-4 12 0 8 3 12 2 3 7 3t7-3q3-4 4-10H666q0 4 2 7t4 4q0-2 0-5 0-8 5-13t15-6q7 0 11 3t8 7q2 5 2 10t-2 11-8 9-16 3ZM685 102q0 3 2 5 1 0 2 0 4 0 6-1 3-2 3-5t-2-4-4-2q-3 0-5 2t-2 5ZM657 66q-10 0-16-5t-9-18L651 38q1 7 3 10t5 3 4-1q2-2 6-6L675 36q5-6 9-9t9-6q5-1 13-1L707 36q-8 0-12 3t-9 8L682 53q-4 5-10 9t-15 4ZM732 123q-11 0-18-5t-14-12L711 94q4 5 9 8t12 4q5 0 7-3t3-8q0-7-3-12t-8-9-10-7L732 51q8 5 15 11t10 14 4 17q0 14-7 22t-22 8Z']
  ];
  // The prints are transparent swatches in shirt coordinates. Keep only
  // the four unposed designs, never a frame from the walk or the call.
  const prints=[];
  function shirtInk(city){
    if(prints[city])return prints[city];
    const g=surface(640,640);
    g.translate(320,320);g.fillStyle=white;
    function line(words,y,height,width,color=white){
      g.save();g.font='900 '+height+'px sans-serif';
      g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;
      g.scale(width/g.measureText(words).width,1);
      g.fillText(words,0,y);g.restore();
    }
    if(city===0){
      printStrokes.forEach((d,i)=>{
        g.save();g.translate(i%2?11:-295,i<2?-293:10);
        g.scale(2.84,2.87);g.rotate([-.028,.013,.017,-.016][i]);
        outline(g,d,white,white,.85);g.restore();
      });
    }else if(city===1){
      let y=-231;
      teluguInk.forEach(([w,h,d],i)=>{
        const size=612*[.55,.7,1][i],k=size/w;
        g.save();g.translate(-size/2,y);g.scale(k,k);
        outline(g,d,white);g.restore();y+=h*k+46;
      });
    }else if(city===2){
      // Raglan tee. Two rows of angular tour lettering share one bolt.
      const ink='#181725';
      const letters={
        M:'M0 0H15L25 25L35 0H50L46 7V58L51 65H30L34 58V25L25 44L16 25V58L20 65H0L4 58V7Z',
        U:'M0 0H22L18 7V50L25 55L32 50V7L28 0H50L45 7V56L25 68L5 56V7Z',
        S:'M46 19L34 11H17V24L45 32V56L34 65H5L2 47L17 55H32V41L4 33V10L16 0H43Z',
        I:'M12 0H38L32 7V58L38 65H12L18 58V7Z',
        C:'M46 21L32 11H18V54H31L46 44L43 65H15L4 54V11L15 0H43Z',
        B:'M0 0H35L46 10V25L39 32L46 39V55L35 65H0L5 58V7ZM18 11V27H28L33 22V15L28 11ZM18 38V54H28L33 50V42L28 38Z',
        A:'M0 65L4 58L17 6L14 0H36L33 6L46 58L50 65H30L33 58L31 49H19L17 58L20 65ZM21 39H29L25 18Z',
        N:'M0 0H17L33 37V7L29 0H50L45 7V65H32L17 30V58L21 65H0L5 58V7Z',
        D:'M0 0H30L46 12V53L30 65H0L5 58V7ZM18 11V54H25L33 48V17L25 11Z'
      };
      for(const [word,y] of [['MUSIC',-218],['BAND',68]]){
        g.save();g.translate(-277,y);g.scale(554/(word.length*53),2.35);
        for(const ch of word){
          g.fillStyle=ink;g.fill(new Path2D(letters[ch]),'evenodd');g.translate(53,0);
        }
        g.restore();
      }
      outline(g,'M-228 22L41-56L11-9L228-23L-44 57L-14 10Z',ink);
    }else{
      line('How do you spell',-238,81,605);
      line('ostentatious?',-152,88,565);
      line('A U S T I N',91,143,604,'#ffce70');
      line('T E X A S',224,143,548);
    }
    prints[city]=g.canvas;
    return g.canvas;
  }

  // Map the graphic to the turning chest. A shallow arc runs across the
  // ribs and the moving fold shares its phase with the two side seams.
  function screenPrint(c,city,front,roll,fold){
    const source=shirtInk(city);
    const width=(city===0?275:299)*(.25+.75*front);
    const height=[258,283,292,298][city];
    const x0=104*(1-front)+15+5*roll,y0=198+fold*4;
    c.save();c.translate(x0,y0);c.imageSmoothingQuality='medium';
    c.transform(1,.027*roll,.024*fold,1,0,0);
    for(let i=0;i<32;i++){
      const u=(i+.5)/16-1,curve=8*(1-u*u)+3*fold*sin(3*u+roll);
      const h=height*(1-.021*roll*u);
      c.drawImage(source,i*20,0,20,640,(i-16)*width/32,curve-h/2,width/32+.72,h);
    }
    c.restore();
  }
  // Only static outlines go in this cache. Pose and camera transforms
  // are applied at draw time, so neither the cache nor the scene grows.
  const clothPaths=new Map();
  function outline(c,d,fill,stroke,width=1){
    if(!clothPaths.has(d))clothPaths.set(d,new Path2D(d));
    const p=clothPaths.get(d);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
  }
  const complexion=[
    ['#ffdcbd','#e8a57b','#b2634f','#6d3936','#241d27','#57404a'],
    ['#efb47e','#b56f48','#814333','#4d2630','#191522','#44303b'],
    ['#ffdbb0','#da9968','#a05b4b','#663538','#30232b','#67433c'],
    ['#ffd1a3','#c8885e','#914e37','#512c32','#2a2530','#706a72']
  ];
  // The same earpiece anchor drives the hand and the radio ripple.
  function courierHead(c,city,[x,y,,k],nod,turn){
    const [light,skin,shade,deep,hair,glint]=complexion[city];
    const ink='#111324',rim=['#81f4fd','#ffcf85','#acede5','#9ebffa'][city];
    c.save();c.translate(x,y);c.rotate(nod);c.scale(k/1000,k/1000);
    const draw=(...a)=>outline(c,...a);
    draw('M-96 12Q-121-103-29-117Q68-127 84-53L61 54L-72 62Z',hair);
    draw('M-75-25Q-56-114 56-90Q90-77 86-23L82-9L94 10L85 36L80 69Q68 106 37 104L-18 88L-60 45Z',gradient(c,-69,100,light,skin,shade),deep,3);
    draw('M-66-8L-24 14L-12 52L36 97L-4 92L-53 52Z',shade);
    draw('M-25 15L48-3L58 20L18 35Z',light+'63');
    draw('M-18 19Q5 21 27 14L4 30L10 56Z',shade+'69');
    draw('M14 74Q39 66 67 72L58 81Q38 78 14 74Z',light+'65');
    draw('M-57-35Q-20-76 16-79L51-70L26-69Q0-67-15-43L-35 5Z',deep+'54');
    draw('M-87 19Q-122-92-43-114Q18-137 78-87L58-72L19-78L-14-55L-27-20L-36 26L-62 43L-88 65Z',hair);
    draw('M-92-26Q-74-84-35-90L-51-71L-7-87L-44-57L-82-39Z',glint);
    if(city===0){
      draw('M-81-71Q-37-124 24-120L80-128L69-113L99-119Q101-68 31-70L-5-76Z',hair);
      draw('M-56-84Q-27-112 21-111L63-115Q39-99 9-101L58-88Q26-81-6-93Z',glint);
      draw('M-44 15Q-6 54 9 68L44 63L76 71Q71 111 36 110L-8 95L-46 56Z',hair);
      draw('M-23 61L9 88L6 76L29 94L60 92L45 101L14 96Z',glint);
    }else if(city===1){
      for(let i=0;i<12;i++){
        const a=i*.247+3.02,u=-5+82*cos(a),v=-40+65*sin(a),r=17+i%3*4;
        disk(c,u,v,r,hair);disk(c,u-3,v-7,r*.71,glint,r*.29);
      }
      draw('M-46 19L-14 64Q36 104 78 64Q72 115 31 111L-12 96L-46 61Z',hair);
      draw('M-25 62L-1 85L27 99',null,glint,4);
    }else if(city===2){
      draw('M-86-17Q-89 51-114 70L-82 67L-93 86Q-44 84-40 33Z',hair);
      draw('M-90 61Q-71 50-78 32L-60 52L-72 67Z',glint);
      draw('M-115-40Q-97-133-12-139Q60-142 88-69L81-44L34-49L32-66Q14-67 1-46Z',gradient(c,-144,-46,'#ff7158','#bd2632','#7c2030'),deep,3);
      draw('M-58-49L-174-53Q-173-29-98-26Z','#af2936',deep,4);
      draw('M-99-78Q-34-124 68-95M-43-52Q-70-78-16-135',null,'#f97b635e',4);
      draw('M5-43L79-45L82-55L4-56Z','#e24842');
      for(let i=0;i<5;i++)disk(c,17+i*11,-50,2.4,deep);
    }else{
      draw('M-91-35Q-69-109-18-105L-41-89L14-106L-16-77L-37-52L-42 13L-72 27Z',glint);
      draw('M-72-55L-39-75L-60-46L-43-52L-60-18Z','#b0a4a0');
      draw('M-50-90Q-2-147 60-107L79-99Q69-71 44-76L11-89L-8-74Z',hair);
      draw('M-27-96Q1-124 56-99L18-102L27-96Z',glint);
    }
    if(city===2){
      draw('M-112-43Q-24-59 66-46M-168-50L-102-48',null,'#ff9476a1',2.3);
      draw('M-101-73Q-77-127-19-136Q-71-124-87-76Z','#ffba8b52');
      disk(c,-15,-138,7,'#e74a43',4);
    }else{
      draw('M-88-37Q-81-61-53-76M-76-40Q-56-60-32-63M-65-24L-47-39',null,glint,3);
      draw('M-46 33L-26 61M-38 32L-15 57M-34 23L-23 33',null,hair+'95',2.6);
      if(city===0)draw('M-43-100Q-4-114 36-106Q74-101 92-111M5-88L41-81',null,'#e9b99f4c',3);
      if(city===3)draw('M-84-58Q-61-100-32-99M-74-48L-54-69M-58-19L-49-45',null,'#c9bfb677',3.2);
    }
    // Slide the bridge of the glasses toward the nose in profile. The
    // far lens shortens independently of the near one.
    c.save();c.translate(22*(1-turn),0);
    draw('M-42-26L34-36L79-34L74 2Q65 11 62 15L43 4L30 14L-23 7Z',shade+'91');
    draw('M35-17L46 14L39 27L57 31L73 25L55-19Z',shade);
    draw('M49-13L53 19L71 25L78 20L57-17Z',light);
    draw('M43 24L51 26L58 31L45 30Z',deep);
    if(city!==2)draw('M4 49Q29 29 50 35L69 34L75 45L57 43L30 49L12 57Z',hair);
    draw('M24 51L55 47L69 50L52 53L36 54ZM41 62L61 59L58 63Z',deep);
    draw('M-9-35Q19-48 38-36L37-30L4-33L-8-28Z',hair);
    c.save();c.translate(56,-1);c.scale(.28+.72*turn,1);
    draw('M-3-25L35-26L31 3Q17 22 5 6Z',ink,ink,3);
    draw('M2-21L30-21L22-13L5-8Z',rim+'96');
    c.restore();
    draw('M-74-12L-20-27L37-28L45-22L58-25L59-17L44-14L-20-16L-72-5Z',ink);
    const lens=['M-22-25L45-26L42-2Q39 20 9 18Q-20 16-22-25Z',
      'M-21-23Q-4-33 39-24L41-5Q38 27 7 19Q-21 13-21-23Z',
      'M-19-25Q11-30 44-24L37 7Q30 21 1 13Q-15 8-19-25Z',
      'M-22-24L43-25L40 1Q38 15 27 16L-1 14Q-17 13-22-24Z'][city];
    draw(lens,gradient(c,-28,16,'#365070','#111425','#212742'),ink,5);
    draw('M-15-20L35-21L22-13L-11-6Z',rim+'c2');
    c.save();c.clip(clothPaths.get(lens));
    c.translate(20*(1-turn)+nod*72,0);
    draw('M7-21L15-21L-3 5L-9 2ZM19-22L22-22L-4 14L-7 14Z',white+'9f');
    c.restore();
    draw('M-16-25L26-26',null,'#c5dfed',1.7);
    c.restore();
    draw('M-37 20Q-35-20-66-13Q-86-9-73 22Q-51 62-37 20Z',skin,shade,4);
    draw('M-65 8Q-59-12-45 7L-58 21',null,deep,4);
    const rx=-56,ry=9;
    draw('M-55 16L-54 38Q-48 74-35 84',null,ink,5);
    disk(c,rx,ry,15,ink);disk(c,rx,ry,11,gradient(c,-3,20,'#afc2d4','#49536e','#21253d'));
    disk(c,rx,ry,7,ink);disk(c,rx,ry,4,rim);disk(c,rx-1,ry-2,2,white);
    c.restore();
    return [x+k/1000*(rx*cos(nod)-ry*sin(nod)),y+k/1000*(ry*cos(nod)+rx*sin(nod))];
  }

  // Perspective anchors in metres, with tapered limbs painted in each
  // bone's local plane so joints stay closed through a full stride.
  function courier(c,cam,city,stride,call,angle,detail=false){
    const {tube,face,flush,proj}=cam;
    const [light,skin,shade,deep]=complexion[city];
    const [shadow,cloth,lit]=[
      ['#712d36','#be3d39','#ff7552'],['#135355','#268084','#74c8b4'],
      ['#827e8c','#dcd9d3','#fff2dc'],['#10223e','#254774','#5e8aac']
    ][city];
    const [cuff,pants,seam]=[
      ['#182136','#293851','#596682'],['#392338','#523343','#896054'],
      ['#694430','#bc8753','#ffe0a1'],['#152344','#254367','#537ba1']
    ][city];
    c.save();c.lineJoin='round';c.lineCap='round';
    const breadth=[1,1.05,.96,1.035][city];
    const sway=.024*sin(stride),twist=.022*cos(stride);
    const hips=.946-.019*cos(stride*2-.47),chest=hips+.535;
    const head=proj([.092+.007*sin(2*stride),chest+.207-.007*sin(2*stride),sway*.39]);
    function limb(a,b,r,R,base,tone,highlight){
      const [x,y,,k]=a,[u,v,,l]=b,L=hypot(u-x,v-y);
      r*=k;R*=l;
      c.save();c.translate(x,y);c.rotate(-Math.atan2(u-x,v-y));
      disk(c,0,0,r,base);disk(c,0,L,R,base);
      path(c,base,[[-r,0],[r,0],[R,L],[-R,L]]);
      path(c,tone,[[-r*.53,-r*.65],[r*.73,-r*.35],[R*.96,L*.97],[R*.42,L+R*.52],[-R*.55,L],[-r*.28,L*.51]]);
      path(c,highlight,[[r*.8,-r*.39],[r,0],[R,L],[R*.66,L*.79],[r*.59,L*.36]]);
      if(L>3*r){
        path(c,base+'9e',[[-.95*R,L*.73],[.53*R,L*.89],[-.76*R,L*.83],[.1*R,L*.95],[-R,L*.9]]);
        path(c,highlight+'78',[[-.6*R,L*.72],[.73*R,L*.84],[.57*R,L*.86]]);
        path(c,base+'be',[[r*.51,0],[R*.64,L*.87]],k*.005);
      }
      c.restore();
    }
    function leg(s){
      // The heel strikes first. The sole stays fixed in world space
      // for 60% of a gait cycle, then the back foot rolls over the toe.
      const k=frac(stride/TAU+(s<0?.5:0)),swing=sat((k-.6)/.4);
      const roll=.16*(1-smooth(k/.09))-.62*smooth((k-.45)/.15)+.78*smooth(swing/.85);
      const pivot=roll>0?-.078:.153;
      const x=.331-1.18*k+1.18*smooth(swing);
      const shoe=(u,v)=>[x+pivot+(u-pivot)*cos(roll)-v*sin(roll),
        (u-pivot)*sin(roll)+v*cos(roll)+.077*sin(PI*swing)**2,s*.096];
      const hip=[s*twist,hips,s*.086+sway],ankle=shoe(0,.082);
      const dx=ankle[0]-hip[0],dy=hip[1]-ankle[1],L=hypot(dx,dy);
      const bend=Math.sqrt(max(.0001,.444**2-L*L*.25))/L;
      const knee=[hip[0]+dx*.5+dy*bend,hips-dy*.5+dx*bend,s*.105+sway*.45];
      const sole=[[.188,.019],[.143,0],[-.078,0],[-.078,.083],[-.042,.123],[.047,.104],[.101,.057],[.168,.043]];
      const upper=(tint,pts,z=.035)=>path(c,tint,pts.map(([a,b])=>proj(plus(shoe(a,b),[0,0,z]))));
      upper('#171725',sole,-.035);
      upper(s===1?'#352c39':'#211c30',sole);
      upper(city===2?'#ffdfaf':'#121326',sole.slice(0,3).concat([[-.078,.018],[.147,.016],[.172,.031]]));
      upper(s===1?'#ac9ca2':'#726e80',[[-.075,.023],[.134,.023],[.169,.036],[.138,.014],[-.075,.014]]);
      upper('#665868',[[-.074,.083],[-.065,.031],[.08,.039],[.006,.048]]);
      for(let j=0;j<3;j++){
        const a=.047+.017*j,b=.096-.016*j;
        upper('#d7c3ab',[[a,b],[a+.01,b-.009],[a-.019,b-.015]]);
      }
      const P=s===1?[cuff,pants,seam]:['#13172c',cuff,pants];
      limb(proj(hip),proj(knee),.102,.074,...P);
      limb(proj(knee),proj(ankle),.075,.052,...P);
    }
    const front=sin(angle),roll=cos(stride-.15),fold=sin(stride+.54);
    const shoulder=s=>[.051-s*twist,chest-.018+.007*s*fold,s*.202*breadth+sway*.5];
    function shirt(){
      const [x,y,,k]=proj([.049,chest,sway*.5]);
      c.save();c.translate(x,y);c.rotate(-.021*fold+.021*(1-front));
      c.scale(k*breadth*(.69+.31*front)/1000,k/1000);
      const draw=(...a)=>outline(c,...a);
      const torso='M-208 20Q-212-48-75-67L71-68Q208-55 211 21L193 156Q170 272 166 370L181 441L175 477L192 538Q38 573-180 543L-169 495L-178 452L-162 355L-172 208Z';
      const tint=c.createLinearGradient(-192,0,194,0);
      tint.addColorStop(0,shadow);tint.addColorStop(.24,cloth);
      tint.addColorStop(.68,cloth);tint.addColorStop(1,lit);
      draw(torso,tint,shadow,3);
      c.save();c.clip(clothPaths.get(torso));
      draw('M-199 96L-117 155L-163 141L-110 233L-137 215L-152 306L-121 394L-159 376L-105 448L-174 414Z',shadow+'90');
      draw('M185 117L141 201L166 183L139 260L158 239L111 383L178 308L203 171Z',lit+'70');
      c.save();c.translate(fold*6,roll*6);
      draw('M-196 33Q-165 0-95-29L-158 15L-113 6Q-151 20-196 56ZM167-16L81-25L166 1Z',lit+'52');
      draw('M-120-32Q-85 53 39 30L-52 29L-87 62L-78 19Z',shadow+'4d');
      draw('M-154 153Q-66 199-24 190Q-71 191-155 176ZM134 282L77 326L139 294Z',shadow+'44');
      draw('M-195 332Q-133 390-12 401L-138 393L-49 456L-152 408L-179 478Z',shadow+'89');
      draw('M193 310L103 399L152 374L95 448L164 402L200 425Z',shadow+'66');
      draw('M-171 464Q-74 512 110 454Q28 502-117 495L-29 520L-166 507Z',shadow+'77');
      draw('M109 437L174 398L130 438L181 427L87 465Z',lit+'90');
      draw('M-118 446Q-78 474 29 469Q-84 489-118 446Z',lit+'55');
      c.restore();
      // Red raglan seams run from the collar to both sleeves.
      if(city===2){
        draw('M-73-65L-220 113L-236-83ZM70-68L222 110L246-87Z','#a92732');
      }
      screenPrint(c,city,front,roll,fold);
      draw('M-177 514Q-44 543 173 517',null,lit+'73',2.5);
      draw('M-186 530Q26 557 193 529',null,shadow+'b3',4);
      c.restore();
      c.save();c.translate(21*(1-front),0);
      draw('M-55-155L56-146L60-89L83-64Q58-4 0 0Q-55-7-83-64L-62-83Z',gradient(c,-128,-16,deep,shade,skin));
      draw('M-64-116Q-19-74 64-91L14-48L-47-68Z',deep+'82');
      draw('M-55-106L-14-23L-40-46ZM43-61L16-23L44-42Z',light+'36');
      draw('M-84-63Q-6 55 84-63',null,city===2?'#ac2733':shadow,17);
      draw('M-84-64Q-6 51 84-64',null,city===0?white:city===2?'#e94643':lit,7);
      c.restore();c.restore();
    }

    // The arm carrying the case bends behind and outside the rib cage.
    // Solve the elbow from two bone lengths and the shoulder-to-grip axis.
    const grip=[-.197-.023*roll,hips+.005+.009*cos(2*stride),.288+sway*.6];
    function carryingElbow(a,b,reach){
      const axis=plus(b,a,-1),d=hypot(...axis),u=normalize(axis);
      const pole=[-1+1.15*reach,-1.28*reach,.34+.48*reach**3],v=normalize(cross(cross(u,pole),u));
      const along=(d*d+.315**2-.296**2)/(2*d);
      return plus(plus(a,u,along),v,Math.sqrt(max(0,.315**2-along**2)));
    }
    // Taper around the elbow and wrist instead of drawing straight rods.
    function armSegment(a,b,r,R,tones,sleeve=false){
      const [x,y,,k]=a,[u,v,,l]=b,L=hypot(u-x,v-y);
      r*=k;R*=l;
      c.save();c.translate(x,y);c.rotate(-Math.atan2(u-x,v-y));
      const base=c.createLinearGradient(-r,0,r,0);
      base.addColorStop(0,tones[0]);base.addColorStop(.43,tones[1]);
      base.addColorStop(.8,tones[1]);base.addColorStop(1,tones[2]);
      c.beginPath();c.moveTo(-r,0);
      c.bezierCurveTo(-r,-1.19*r,r,-1.19*r,r,0);
      c.bezierCurveTo(1.09*r,.34*L,R,.72*L,R,L);
      c.quadraticCurveTo(0,L+R*(sleeve?.19:1.57),-R,L);
      c.bezierCurveTo(-R,L*.66,-1.18*r,L*.5,-r,0);
      c.fillStyle=base;c.fill();
      if(sleeve){
        path(c,tones[0]+'a4',[[-r*.9,L*.42],[r*.33,L*.78],[-R*.96,L*.58],[-R*.61,L*.78],[-R,L]]);
        path(c,tones[2]+'68',[[.87*r,L*.12],[-.55*r,L*.58],[.67*r,L*.26],[.57*r,L*.54]]);
        path(c,tones[2]+'8e',[[-R*.88,L*.85],[0,L*.85+.09*R],[R*.94,L*.85]],k*.003);
        c.beginPath();c.moveTo(-R,L*.92);c.quadraticCurveTo(0,L*.92+.2*R,R,L*.92);
        c.lineWidth=k*.005;c.strokeStyle=tones[0];c.stroke();
      }else{
        path(c,tones[2]+'88',[[r*.58,0],[r*.91,L*.2],[R*.8,L*.78],[r*.44,L*.32]]);
        path(c,tones[0]+'62',[[-r*.87,L*.05],[-.41*r,L*.27],[-R*.27,L*.92],[-R*.6,L*.62]]);
      }
      c.restore();
    }
    function arm(s,ear){
      const load=s===1,root=shoulder(s);
      const sweep=.37*cos(stride-.23);
      let elbow,hand;
      if(load){
        hand=grip;
        if(detail){
          // The fingertip sits 32 mm right and 130 mm above the wrist.
          // Follow an outward arc as the forearm folds toward the receiver.
          const depth=head[2]-.16,k=head[3]*head[2]/depth;
          const target=cam.unproject(ear[0]-.032*k,ear[1]+.13*k,depth);
          const arc=sin(PI*call);
          hand=plus(grip.map((v,i)=>lerp(v,target[i],call)),[.32,-.064,.146],arc);
        }
        elbow=carryingElbow(root,hand,call);
      }else{
        elbow=plus(root,[.306*sin(sweep-.18),-.306*cos(sweep-.18),-.048]);
        hand=plus(elbow,[.286*sin(sweep+.37),-.286*cos(sweep+.37),-.014]);
      }
      const a=proj(root),b=proj(elbow),d=proj(hand);
      const sleeve=city===2?['#711d32','#c12b39','#ff7259']:[shadow,cloth,lit];
      const tones=load?[shade,skin,light]:[deep,shade,skin];
      armSegment(a,b,.061,.044,tones);
      armSegment(a,a.map((v,i)=>lerp(v,b[i],.50)),.070,.072,sleeve,true);
      armSegment(b,d,.046,.029,tones);
      if(!load){
        const band=f=>d.map((v,i)=>lerp(v,b[i],f));
        limb(band(.08),band(.16),.036,.038,'#1c1d36','#697694','#d4e1ee');
        const [x,y,,k]=band(.12);
        disk(c,x,y,k*.024,'#b3bacc');disk(c,x,y,k*.019,night);
        path(c,colors[city],[[x-k*.011,y+k*.005],[x,y],[x+k*.005,y-k*.013]],k*.004);
      }
      const [x,y,,k]=d;
      c.save();c.translate(x,y);c.scale(k/1000,k/1000);
      if(!load)c.rotate(-sweep-.27);
      if(detail&&load&&call>.42){
        const extend=smooth((call-.42)/.37);
        c.rotate(.77*(1-call));c.scale(1,.54+.85*extend);
        outline(c,'M-33 21L-42-26Q-45-50-30-49L-18-41L21-92Q35-107 41-88L17-42L44-31Q60-23 44 9L10 30Z',skin,deep,3);
        outline(c,'M32-79L-2-26M19-39L40-31M10-24L39-12M6-8L35 6',null,shade,5);
        outline(c,'M-32 15Q-16-8-30-41L-19-33L-1-54L-9-11L10 23Z',shade+'81');
        outline(c,'M22-81Q31-97 37-90L32-79ZM22-36L44-30L24-29ZM17-21L38-14L19-15Z',light+'d4');
      }else{
        outline(c,'M-27-24Q-39 3-42 19L-35 35Q-28 49-13 46L21 39Q35 30 37 5L27-23Z',gradient(c,-24,45,skin,skin,shade),deep,3);
        outline(c,'M-40 18L-23 24L31 5L16 38L-17 46L-35 36Z',shade);
        outline(c,'M-30 17L-23 34M-15 19L-9 37M1 16L8 32',null,skin,10);
        outline(c,'M-34 8L-24 15M-19 5L-11 13M-4 3L6 10',null,light+'b9',4);
        outline(c,'M10-16Q36-16 36 5L24 19Q13 21 13 13L19 2Z',skin,shade,3);
        outline(c,'M23 6L32 7L24 15L18 13ZM5-14L20-15L31-8Z',light+'dd');
      }
      c.restore();
    }
    if(!detail){leg(-1);leg(1);}
    arm(-1);shirt();
    const ear=courierHead(c,city,head,.023*sin(stride*2-.4)+.085*call,front);
    if(!detail){
      const axle=[-.77,.052,.298],delta=plus(grip,axle,-1);
      const wheel=-stride*1.18/(TAU*.052);
      const unit=normalize([delta[0],delta[1],0]),offset=[unit[1],-unit[0],0];
      const point=(h,t,w)=>plus(plus(plus(axle,unit,h),offset,t),[0,0,w]);
      // Both tyres stay on the pavement. Only the upper telescoping
      // tubes follow the small side-to-side movement of the wrist.
      const shell=[0x475472,0x664557,0x345c60,0x35466a][city];
      const chrome=0xb3bdcb,edge=0x717b95;
      for(const s of [-1,1]){
        const rail=h=>point(h,0,s*.068),end=plus(grip,[0,0,s*.068]);
        tube(rail(.57),rail(.812),.014,.014,edge,7);
        tube(rail(.798),rail(.825),.016,.016,dark,7);
        tube(rail(.82),end,.01,.01,chrome,7);
        tube(rail(.57),rail(.608),.024,.021,dark);
        tube(rail(.602),rail(.613),.021,.021,chrome);
        tube(plus(grip,[0,0,.049*s]),plus(grip,[0,0,.079*s]),.022,.022,iron);
        tube(plus(grip,[0,0,.079*s]),plus(grip,[0,0,.085*s]),.022,.018,chrome);
        const hub=point(0,0,s*.165);
        tube(hub,point(.083,0,s*.165),.034,.045,dark,6);
        const cap=z=>plus(hub,[0,0,z*s]);
        tube(cap(-.004),cap(.039),.052,.052,0x141724,12,wheel);
        tube(cap(.039),cap(.044),.037,.032,edge,12,wheel);
        tube(cap(.044),cap(.047),.023,.022,dark,8,wheel);
        tube(cap(.047),cap(.05),.012,.012,chrome,6,wheel);
        const spoke=(a,r)=>plus(cap(.048),[r*cos(a+wheel),r*sin(a+wheel),0]);
        for(let j=0;j<3;j++){
          const a=j*TAU/3;
          face(chrome,[spoke(a,.007),spoke(a-.15,.027),spoke(a+.34,.026)]);
        }
      }
      tube(plus(grip,[0,0,-.05]),plus(grip,[0,0,.05]),.021,.021,dark);
      // Bevel the protective end caps into the moulded shell. All the
      // details share its local coordinates as the case rocks on its axle.
      let last;
      for(const [h,r,tint] of [[.054,.82,dark],[.074,.97,edge],[.098,1,dark],
        [.53,1,shell],[.55,1,edge],[.567,.96,dark],[.583,.85,shell]]){
        const ring=[[-.099,-.20],[.099,-.20],[.131,-.168],[.131,.168],
          [.099,.20],[-.099,.20],[-.131,.168],[-.131,-.168]].map(([a,b])=>point(h,a*r,b*r));
        if(!last)face(dark,ring,0,1);
        else for(let i=0;i<8;i++){
          const j=(i+1)%8;
          face(tint,[last[i],last[j],ring[j],ring[i]],0,-1);
        }
        last=ring;
      }
      face(shell,last,0,-1);
      flush();
      // Raised ribs wrap onto the narrow side where the two halves meet.
      for(const j of [-3,-1,1,3]){
        const rib=(t,w)=>tube(point(.124,t,w),point(.506,t,w),.009,.009,edge,5);
        rib(j*.025,.201);
        rib(.132,j*.042);
      }
      tube(point(.075,.13,0),point(.552,.13,0),.014,.014,dark,6);
      for(const h of [.13,.47])tube(point(h,.146,-.028),point(h,.146,.028),.011,.011,chrome,5);
      for(const s of [-1,1])tube(point(.582,.067,s*.074),point(.616,.067,s*.074),.014,.014,dark);
      tube(point(.616,.067,-.08),point(.616,.067,.08),.014,.014,dark);
      flush();
      // A swinging paper tag loops through the carry handle.
      const flap=.016*sin(2*stride-.82),tag=(h,u)=>point(h,u+(.55-h)*(.38+flap*12),.219+flap*.4);
      tube(point(.61,.067,.067),point(.577,.023,.207),.006,.006,brass,5);
      tube(point(.577,.023,.207),tag(.514,0),.006,.006,brass,5);
      const strip=(h,H,w,tint,bias)=>face(tint,[tag(h,-w),tag(h,w),tag(H,w),tag(H,-w)],bias);
      strip(.391,.517,.038,colors[city],.01);
      strip(.408,.483,.029,white,.06);
      for(const h of [.418,.43,.445,.453])strip(h,h+.005,.023,night,.12);
      flush();
    }
    arm(1,ear);
    c.restore();
    return ear;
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
    // Cut on the same heel strike. Each 3.52-second shot takes six steps.
    const u=t*.11*32,travel=3*t*1.18,zoom=smooth(t),short=sat((405-Y)/134);
    const join=values=>lerp(values[city],values[city+1],zoom);
    // Give each print a beat of its own before pulling back to the case.
    // The Austin question and answer get an extra 0.39 seconds.
    const close=1-smooth((t-(city===3?.43:.32))/.33);
    const crop=smooth((382-Y)/54);
    const aim=lerp(.948-.132*short,1.432-.191*crop,close),tilt=join([.08,-.035,-.06,.09,.056])*(1-close);
    const angle=lerp(join([.42,.21,.44,.19,.57]),1.508,close),x0=lerp(join([-23,36,6,29,39]),-5,close);
    const distance=lerp(join([3.75,3.21,3.42,3.18,3.14])+.38*short,.966-.19*crop,close);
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
    const [sx,sy,,k]=proj([-.025,0,0]);
    disk(c,sx,sy,.65*k,'#100f2978',k*.079);
    for(const side of [-1,1]){
      const [x,y,,r]=proj([-.77,0,.298+.165*side]);
      disk(c,x,y,.147*r,'#110c25a4',r*.029);
    }
    courier(c,cam,city,t*3*TAU,0,angle);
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
    tube([city%2?-14:-4,0,-1.11],[-1.46,0,-1.11],1.65,1.44,skins[city],12);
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
    const angle=.96+smooth(t)*.31+city*.021;
    const cam=camera(c,X,Y,[.069,1.465,0],1.16-.096*smooth(t),angle,.139-.225*listen,673);
    const [x,y]=courier(c,cam,city,1.58+sin(t*4)*.34,v,angle,true);
    glow(c,x,y,34,tone,v*.81);disk(c,x,y,4.4,white);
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

  // The four skyline shots share the same little bank of hand-lit smoke
  // textures. Build once, before the flash. No particles survive a seek.
  const facades=[],billows=[],skies=[];
  function surface(w,h){
    const el=document.createElement('canvas');
    el.width=w;el.height=h;
    return el.getContext('2d');
  }
  function prepareBlast(city){
    if(facades[city])return;
    // Bake the original meshes as two exposures for the reverse light.
    const lit=surface(768,384),shade=surface(768,384);
    lit.translate(384,192);lit.scale(.75,.75);
    const cam=camera(lit,512,256,[0,3,0],14,[.12,-.26,.16,-.14][city],.034,562);
    landmark(cam,city,0,0);
    if(city===2){palm(cam,-4.95,.8,4.85,0);palm(cam,4.2,1.12,4.38,0);cam.flush();}
    shade.drawImage(lit.canvas,0,0);
    shade.globalCompositeOperation='source-in';
    shade.fillStyle=gradient(shade,54,343,'#381226','#170d22','#070719');
    shade.fillRect(0,0,768,384);
    facades[city]=[lit.canvas,shade.canvas];
    if(billows.length)return;
    // Four octaves of turbulence distort the silhouette and light the
    // smaller folds of each lobe. The strongest light comes from below.
    const N=96,noise=new Float32Array(1024);
    for(let i=0;i<noise.length;i++)noise[i]=rand(i+102)-.5;
    function sample(x,y){
      const u=floor(x),v=floor(y),a=smooth(x-u),b=smooth(y-v),i=u+v*32;
      return lerp(lerp(noise[i],noise[i+1],a),lerp(noise[i+32],noise[i+33],a),b);
    }
    const palettes=[
      [0x681724,0xd93216,0xff7217,0xffb529,0xffef89,0xfffedb],
      [0x180e23,0x44131d,0x922115,0xe44710,0xff9320,0xffed87],
      [0x120d20,0x251529,0x431c24,0x773122,0xb54924,0xe98435]
    ];
    const sprites=palettes.map(()=>surface(N,N)),maps=sprites.map(ctx=>ctx.createImageData(N,N));
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const u=x/N,v=y/N,dx=u*2-1,dy=v*2-1,d=hypot(dx,dy);
      if(d>=1)continue;
      const n=sample(3*u,3*v)+.62*sample(7*u,7*v)+.31*sample(14*u,14*v)+.17*sample(28*u,28*v);
      const r=d+.29*n,alpha=smooth((.89-r)*7)*smooth((1-d)*9);
      const value=4.999*sat(.53+.46*dy+.72*n+.14*smooth((r-.64)*8));
      const j=floor(value),f=value-j,k=4*(y*N+x);
      for(let b=0;b<maps.length;b++){
        const pixels=maps[b].data,A=palettes[b][j],B=palettes[b][j+1];
        for(let i=0;i<3;i++)pixels[k+i]=lerp(A>>>(16-8*i)&255,B>>>(16-8*i)&255,f);
        pixels[k+3]=255*alpha;
      }
    }
    sprites.forEach((ctx,i)=>{ctx.putImageData(maps[i],0,0);billows.push(ctx.canvas);});
  }

  function eruption(c,X,Y,city,t){
    prepareBlast(city);
    const blast=sat((t-2/9)/(7/9)),lift=blast**.61;
    const side=city%2?-1:1,offset=city*536;
    const arrival=sat((blast-.23)/.31),kick=arrival<1?sin(arrival*PI):0;
    const from=side*95,base=Y*.38-6,skyHeight=base+Y;
    const x=from*(1-lift*.75),y=base-skyHeight*(.607+.018*cos(city))*lift;
    const r=min(X*.78,skyHeight*.61)*lift;
    const exposure=smooth(t*6)*(1-smooth((blast-.03)/.55)*.18);
    const dust=(u,v,w,h,kind)=>c.drawImage(billows[kind],u-w,v-h,w*2,h*2);
    c.save();c.imageSmoothingEnabled=true;
    // A deepening sky leaves the buildings backlit.
    // One small cached backdrop per city, even after rotating the phone.
    if(skies[city]?.X!==X||skies[city].Y!==Y){
      const w=X+12,k=512/max(w,Y);
      const sky=surface(Math.ceil(w*2*k),Math.ceil(Y*2*k));
      sky.scale(k,k);sky.translate(w,Y);
      skyline(sky,w,Y,city,.5,base,0);
      skies[city]={X,Y,image:sky.canvas};
    }
    c.drawImage(skies[city].image,-X-12+side*(14*t-7),-Y,2*X+24,2*Y);
    c.save();c.globalAlpha*=.18+.72*exposure;
    const zenith=['#130a28','#2a0928','#031837','#060419'][city];
    c.fillStyle=gradient(c,-Y,base,zenith,'#321326','#7d1e18','#ff6213');
    c.fillRect(-X,-Y,2*X,skyHeight+104);c.restore();
    c.fillStyle=gradient(c,base-33,base+103,'#40132800','#3e1129','#100719');c.fillRect(-X,base-33,2*X,Y-base+33);
    glow(c,x,base,240+670*lift,'#ff6613',exposure);
    if(blast>0){
      const rise=smooth(blast/.36),wave=sat((blast-.055)*2.35);
      const flash=1-smooth(blast/.42),fire=1-smooth((blast-.46)/.52);
      // Radial shafts give way to a bright hemispherical front.
      if(flash){
        c.save();c.globalAlpha*=flash;
        for(let j=0;j<34;j++){
          const a=PI*rand(j+offset),l=(270+rand(j+18)*730)*Math.sqrt(blast);
          const u=x+l*cos(a),v=base-l*sin(a);
          const shaft=c.createLinearGradient(x,base,u,v);
          shaft.addColorStop(0,'#fff9c1c0');shaft.addColorStop(1,'#ffe3a500');
          path(c,shaft,[[x,base],[u,v],[u+sin(a)*16,v+cos(a)*16]]);
        }
        c.restore();
        const radius=(18+258*smooth(blast/.31))*(1-.51*rise);
        glow(c,x,base-18,3*radius,'#ff8412',flash*1.25);
        c.save();c.globalAlpha*=flash;c.beginPath();c.rect(-X,-Y,2*X,skyHeight);c.clip();
        disk(c,x,base,radius,gradient(c,base-radius,base,'#fff4a5','#ffffee',white),radius*.91);
        c.restore();
      }
      if(wave>0&&wave<1){
        const a=.98*wave**.71,b=a*(X+200);
        c.save();c.globalAlpha*=sin(PI*wave);
        c.beginPath();c.ellipse(x,base,b,b*.69,0,PI,TAU);
        c.lineWidth=18;c.strokeStyle='#ffe19944';c.stroke();
        c.lineWidth=2;c.strokeStyle='#fff7bc';c.stroke();c.restore();
      }
      // Hot column. The thinner waist is revealed as the cap rises.
      const span=base-y;
      for(let j=0;j<20;j++){
        const f=frac(j*.618-blast*.92),w=r*(.21+.28*(2*f-1)**2)*smooth((1-abs(2*f-1))*4);
        const u=x+(rand(offset+j)-.5)*w*1.48,v=y+f*span;
        dust(u,v,w,w*1.56,j%4===0?2:1);
      }
      for(let j=0;j<13;j++){
        const f=frac(j*.618-blast*1.21),w=r*(.15+.14*(2*f-1)**2)*smooth((1-abs(2*f-1))*4);
        dust(x+sin(j+offset+blast*8)*w*.48,y+f*span,w,w*1.65,0);
      }
      glow(c,x,y+span*.58,r*.65,'#ffcd4e',.76*fire);
      // A broad crown rolls out over the stem. Clusters climb the outer
      // curve, cool to charcoal on top, then curl under into the glow.
      glow(c,x,y,r*1.84,'#ff6816',.83);
      disk(c,x,y,r*.81,gradient(c,y-r*.39,y+r*.4,'#4d1423','#d5390d','#ffcb33'),r*.34);
      for(let row=0;row<3;row++)for(let j=0;j<15;j++){
        const id=j+row*15+offset,h=j/7-1;
        const a=blast*4.7+rand(id+119)*TAU;
        const u=x+r*h*(.74+.17*rise+.065*cos(a));
        const v=y+r*((row-1)*.176+.116*h*h+.065*sin(a)+.105*(rand(id)-.5));
        const s=r*(.24+.16*rand(id+114))*(1-.24*abs(h));
        dust(u,v,s,s*(.75+.22*rand(id+17)),2-row);
      }
      // Fire rolls out in bright pockets through the near side.
      for(let j=0;j<18;j++){
        const id=offset+j+83,h=rand(id)*2-1,s=r*(.09+.12*rand(id+451));
        dust(x+r*h*.87,y+r*(.08+.13*sin(j+blast*6)+.14*h*h),s,s,j%3?1:0);
      }
      glow(c,x,y+.35*r,r*1.07,'#ffcb37',.82*fire+.18);
      glow(c,x,y+.31*r,r*.72,'#fffbd8',.78*fire);
      glow(c,x,y+.32*r,r*.39,'#fffed5',.95*fire);
      glow(c,x,y+r*.19,r*1.1,'#ff5c13',.28*(1-fire));
      // Winds shear a thin, transient condensation collar around the stem.
      c.save();c.globalAlpha*=sin(PI*blast)**.7;
      for(let j=0;j<2;j++){
        const v=y+r*(.58+j*.14),w=r*(1.51-j*.24);
        c.beginPath();c.ellipse(x,v,w,w*.091,0,-.45,PI+.45);
        c.lineWidth=j?2.4:7;c.strokeStyle=j?'#fff2aeba':'#ffecb97a';c.stroke();
      }
      c.restore();
      for(let j=0;j<40;j++){
        const id=j+offset,u=(frac(j*.618)-.5)*(2*X+242)*wave;
        const s=(.12+rand(id)*.31)*r,v=base+(28+rand(id+88)*68)*wave;
        dust(x+u,v,s*1.61,s*.87,j%5?2:1);
      }
      glow(c,x,base,270,'#ffac37',.87*fire);
      glow(c,x,y,r*2.7,'#ffef9a',flash);glow(c,x,y,r*1.6,'#fffde3',flash);
    }
    c.save();
    const zoom=(1.31-.62*lift)*min(1.17,Y/320);
    c.translate(-side*(38+72*lift)+kick*11*sin(t*136),base-14+45*lift+kick*9*sin(t*93));
    c.scale(zoom,zoom);
    if(blast>0)c.drawImage(facades[city][0],-512,-259,1024,512);
    c.drawImage(facades[city][0],-512,-256,1024,512);
    c.globalAlpha*=smooth(blast*19)*(.94-lift*.14);
    c.drawImage(facades[city][1],-512,-256,1024,512);c.restore();
    c.fillStyle=gradient(c,base+6,base+132,'#210f2200','#160b2099',night);c.fillRect(-X,base,2*X,Y-base);
    if(blast>0){
      // Dust only strikes the camera after the pressure front arrives.
      c.save();c.globalAlpha*=.50*kick;
      for(let j=0;kick&&j<19;j++){
        const u=(j/9-1)*(X+42),s=80+rand(j+offset)*99;
        dust(u,base+104-kick*54+rand(j+211)*45,s,s,j%4?2:1);
      }
      c.restore();
      c.save();c.globalAlpha*=smooth(blast*6);
      for(let i=0;i<55;i++){
        const v=rand(i+offset),a=frac(rand(i+39)-blast*(.52+.48*v));
        const u=(rand(i+99+offset)*2-1)*X+(a-.5)*v*67;
        const b=-Y+2*Y*a,dx=(u-x)*(.012+.12*kick);
        path(c,i%4?'#ffac46':white,[[u,b],[u+dx,b-1-v*6]],v*3+.52);
      }
      c.restore();
    }
    const flash=smooth((t-.196)/.026)*(1-smooth(blast/.186));
    c.globalAlpha*=.86*flash;c.fillStyle='#fffad9';c.fillRect(-X,-Y,2*X,2*Y);
    c.restore();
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

  // Articulated shadow puppets for Proxy War.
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
  // The bailiff's harness and the chains opening the crypt share the
  // projected links of the spell. Here one stage unit is one canvas unit.
  function strand(c,x,y,u,v,size,t){
    const d=hypot(u-x,v-y),count=max(1,round(d/(size*32))),r=d/(2.45*count);
    const cam=camera(c,d+50,d+50,[0,0,0],4000,0,0,4000,(x+u)/2,(y+v)/2);
    const a=Math.atan2(v-y,u-x);
    for(let i=0;i<=count;i++){
      const k=i/count-.5;
      cam.steel([(u-x)*k,(y-v)*k,0],r,-.44+(i%2)*PI/2+.09*sin(5*t+2*k),PI/2-a);
    }
    cam.flush();
  }
  function linked(c,X,Y,t,flag){
    const cam=camera(c,X,Y,[0,0,0],5.15-1.09*t,1.037-.874*t,.43-.35*t,660);
    const {ring,steel,block,tube,flush}=cam;
    for(const side of [-1,1]){
      for(let i=-12;i<=12;i++){
        const x=(i+2*t*1.18)*.317;
        steel([x,side*x*.67,.18*side+.045*sin(x*3+t*8)],.155,(i%2?PI/2:0)-.54,side>0?-.979:.979);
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
    const {steel,tube,flush,proj}=cam,tips=[];
    for(let i=0;i<8;i++){
      const a=i*2.4+t*.41,k=smooth((t-.042*i)/.49);
      if(!k)continue;
      const r=4.7*(1-k)-.21*k;
      const at=(u,z)=>[u*cos(a),u*sin(a),z+(1-k)*.54];
      for(let j=0;j<10;j++){
        const dist=r+.295+j*.326;
        if(dist>6.4)break;
        steel(at(dist,0),.135,(j%2?PI/2:0)-.36,a+PI/2);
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

  return {camera,disk,path,glow,gradient,label,walk,relay,align,fallout,duel,flyby,optic,token,paperStorm,vault,displayTin,shackles,linked,strand};
})();
