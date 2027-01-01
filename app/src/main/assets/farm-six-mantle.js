/* YHWH, at the end of Gift of Yahweh. The skull, teeth, feathers and
   jewellery are generated once. All three cuts share the same 3-D rig. */
'use strict';
window.FarmSixMantle=(()=>{
  const {min,max,sin,cos,abs,PI,exp,sqrt,hypot,round}=Math,T=PI*2;
  const sat=x=>min(1,max(0,x)),ease=v=>(v=sat(v),v*v*(3-2*v));
  const vertex=`
    attribute vec3 p,n;
    attribute vec4 pigment,info;
    uniform vec4 camera,pose,gesture,acting;
    uniform float t;
    varying vec3 N,C,P;
    varying vec4 uv;
    mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
    void main(){
      vec3 v=p,m=n;
      float kind=pigment.w,part=info.z;
      C=pigment.rgb;P=p;
      uv=vec4(info.xy,kind,info.w);
      if(part>0.5 && part<6.5){
        float x=abs(v.x),s=sign(v.x);
        // The upper lids track each globe. A little of the brow motion
        // travels into the forehead and wrinkles the inner corners.
        float lift=acting.z+s*acting.w;
        if(part==1. && v.z>0.){
          float brow=(1.-smoothstep(18.,55.,abs(x-51.)))*(1.-smoothstep(3.,39.,abs(v.y+26.)));
          v.y-=lift*brow;
          v.x+=s*brow*lift*.19;
          m.y-=.012*lift*brow;
          v.y+=acting.x*5.*brow;
          v.y-=.52*lift*(1.-smoothstep(3.,18.,abs(x-23.)))*(1.-smoothstep(2.,14.,abs(p.y+5.)));
        }
        if(part==3. || part==1.){
          float jaw=part==3.?info.w:smoothstep(77.,116.,v.y);
          v.y+=jaw*acting.y;
          v.z-=jaw*acting.y*.21;
          v.x*=1.-jaw*acting.y*.001;
          v.y+=gesture.w*smoothstep(31.,60.,x)*(1.-smoothstep(9.,44.,abs(v.y-74.)));
        }
        if(part==5.){
          float tip=info.y*info.y;
          float gust=sin(p.y*.024+t*2.42)+.46*sin(p.x*.073-t*3.14)+.32*cos(p.z*.071+t*2.7);
          v.x-=tip*(10.+gust*14.);
          v.y+=tip*gust*4.7;
          v.z+=tip*6.*sin(v.x*.026+t*1.84);
          m.x+=tip*gust*.078;
        }
        if(part==6.){
          vec2 pivot=vec2(119.,23.);
          v.xy=pivot+spin(.065*sin(t*3.6)+.48*pose.x)*(v.xy-pivot);
          m.xz=spin(.38*sin(t*2.6))*m.xz;
        }
        v.z-=12.;
        v.xy=spin(pose.z)*v.xy;m.xy=spin(pose.z)*m.xy;
        v.yz=spin(pose.y)*v.yz;m.yz=spin(pose.y)*m.yz;
        v.xz=spin(-pose.x)*v.xz;m.xz=spin(-pose.x)*m.xz;
        v.z+=12.;
        v.y*=.964;v.y+=1.85*sin(t*1.85)+pose.w;
      }else if(part>6.5){
        float f=part>7.5?clamp(1.-(v.y-8.)/25.,0.,1.):1.;
        v.xy=spin(gesture.z*f)*v.xy;m.xy=spin(gesture.z*f)*m.xy;
        v+=vec3(-22.+gesture.x*f,38.+gesture.y*f+max(0.,gesture.y-6.)*(1.-f),23.);
        v*=7.;
      }else{
        float wind=kind==4.?info.y*info.y:0.;
        v.y+=wind*8.*sin(t*2.17+v.x*.029)+(.6*pose.w+2.3*sin(t*1.85-.43))*clamp((550.-p.y)*.0027,0.,1.);
      }
      N=m;
      float w=1.-v.z/1130.;
      gl_Position=vec4(camera.xy*w+vec2(1.,-1.)*camera.zw*v.xy,-v.z/730.,w);
    }`;
  const fragment=`
    precision highp float;
    varying vec3 N,C,P;
    varying vec4 uv;
    uniform vec4 gaze,acting;
    uniform sampler2D grain;
    const vec3 lamp=vec3(-.464,-.692,.55);
    float rnd(vec2 a){return texture2D(grain,a/256.).r-.5;}
    float spot(vec2 delta,vec2 scale){
      vec2 v=delta/scale;
      return exp(-dot(v,v));
    }
    float gloss(vec3 n,float a){
      return pow(max(0.,dot(normalize(vec3(-.34,-.38,.86)),n)),a);
    }
    vec3 eye(vec3 n){
      // Refraction, radial iris fibres, limbal ring and tear-film glints.
      float s=sign(P.x);
      vec2 q=(P.xy-vec2(56.*s,1.))/21.4;
      float r=length(q);
      vec2 k=q-vec2(gaze.x+s*.133,gaze.y);
      float d=length(k),a=atan(k.y,k.x);
      float fibres=rnd(vec2(a*53.,d*4.))*.44+rnd(vec2(a*27.,d*8.))*.26;
      float v=.76+.15*sin(5.*a+6.*d)+fibres+.13*sin(105.*a+2.*sin(d*12.+a));
      vec3 gold=mix(vec3(.72,.30,.037),vec3(1.11,.91,.52),v-.23*d);
      gold+=vec3(.22,.20,.068)*smoothstep(.34,.5,d)*(1.-smoothstep(.51,.77,d));
      gold*=1.-.51*smoothstep(.79,1.01,r);
      vec3 pupil=mix(vec3(.013,.006,.029),vec3(.20,.048,.018),smoothstep(.12,.42,d));
      vec3 c=mix(pupil,gold,smoothstep(gaze.z-.023,gaze.z+.019,d));
      c*=.41+.59*smoothstep(-.93,.09,q.y);
      c*=1.-.26*smoothstep(.78,1.,r);
      c+=vec3(.24,.24,.28)*spot(q-vec2(.15,.83),vec2(.35,.072));
      c+=vec3(.28,.13,.032)*spot(q-vec2(.16,.63),vec2(.41,.23));
      c+=vec3(.74,.79,1.)*(gloss(n,18.)*.26+gloss(n,222.)*.86
         +.94*spot(q-vec2(-.23,-.31),vec2(.056,.048))+.63*spot(q-vec2(.48,.38),vec2(.035)));
      c=mix(c,vec3(.026,.019,.045),smoothstep(.86,1.024,r));
      // The lids sweep across the cornea. Keep the iris round in a blink.
      float arc=sqrt(max(0.,1.-q.x*q.x));
      float fold=.08+.074*arc;
      float lid=min(q.y-fold+1.26*arc*(1.-acting.x),fold-q.y+1.1*arc*(1.-acting.x));
      vec3 skin=vec3(.25,.22,.37)*(.43+.65*max(0.,dot(n,lamp))+.14*rnd(P.xy));
      skin+=gloss(n,15.)*.09;
      skin*=.48+.52*smoothstep(0.,.093,abs(q.y-fold));
      c*=.58+.42*smoothstep(.0,.18,lid);
      return mix(c,skin,smoothstep(-.016,.017,-lid)*smoothstep(.002,.12,acting.x));
    }
    void main(){
      vec3 n=normalize(N);
      float m=uv.z;
      if(m>1.5&&m<2.5){gl_FragColor=vec4(eye(n),1.);return;}
      vec3 c=C;
      float rough=.085,ao=1.,metal=0.;
      float edge=pow(1.-clamp(abs(n.z),0.,1.),2.);
      float shine=0.;
      if(m<.5){
        // Layer cool bruising, warm translucency, contact shadows and fine
        // cracks over the rounded planes of the orbital ridge and muzzle.
        float x=abs(P.x),y=P.y;
        vec2 p=vec2(x,y),o=p-vec2(56.,1.);
        float r=length(o),v=length(o*vec2(.93,1.06));
        float marbling=rnd(P.xy*.19+P.z*.09)*.047+rnd(P.xy*.058)*.071;
        vec3 pores=texture2D(grain,P.xy*.0067+P.z*.0028).rgb-.5;
        n=normalize(n+.081*pores);
        c+=marbling*1.4+pores.r*.06;
        float dent=spot(vec2(x-24.,y-33.+.49*(x-24.)),vec2(5.,12.));
        c*=1.-.33*dent;
        float hue=rnd(p*.037+vec2(33.5,0.))*.094;
        c+=hue*vec3(1.,.52,.15);
        c*=1.-.17*spot(p-vec2(6.,32.),vec2(24.,12.));
        float line=y-(46.+.82*(x-27.)+marbling*31.);
        float groove=spot(vec2(x-38.,line),vec2(11.,2.6));
        c*=1.-.19*groove+.11*spot(vec2(x-38.,line+2.),vec2(13.,1.2));
        float arch=y+28.+.38*(x-36.)+marbling*15.;
        c*=1.-.25*spot(vec2(x-41.,arch),vec2(20.,1.86))-.23*spot(vec2(x-46.,arch+3.),vec2(19.,.86));
        float furrow=x-13.+.39*(y+21.)+marbling*8.;
        c*=1.-.29*spot(vec2(furrow,y+16.),vec2(1.54,8.));
        c*=1.-.32*spot(vec2(x-61.,y-55.+.84*(x-65.)),vec2(19.,9.1));
        c*=1.-.25*spot(vec2(x-50.,y-108.+.4*(x-50.)),vec2(17.,17.));
        c*=1.-.24*spot(vec2(x-31.,y-150.-.32*(x-30.)),vec2(18.,2.1));
        c=mix(c,vec3(.34,.32,.57),spot(o-vec2(0.,19.),vec2(43.,23.))*.68);
        c+=vec3(.083,.084,.07)*spot(p-vec2(44.,51.),vec2(33.,15.));
        float mask=1.-smoothstep(22.,29.+3.2*cos(o.x*.18)+max(0.,o.x*.17),r+marbling*33.);
        float bridge=spot(p-vec2(24.,6.-.28*x),vec2(24.,4.2));
        float canthus=spot(p-vec2(80.,-8.-1.87*(x-82.)),vec2(7.,21.));
        float ring=1.-smoothstep(.4,2.1,abs(v-31.+.03*o.x+marbling*11.));
        float smile=spot(p-vec2(62.,79.-.53*(x-51.)-.013*pow(max(0.,x-59.),2.)+gaze.w),vec2(26.,2.9));
        float eyeBag=spot(vec2(o.x,o.y-28.+.013*o.x*o.x-1.3*cos(o.x*.54+marbling*7.)),vec2(26.,2.));
        float nostril=spot(vec2(x-10.-(y-27.)*.52,y-31.),vec2(6.5,9.));
        c*=1.-.31*eyeBag-.44*nostril;
        float chin=spot(p-vec2(0.,138.),vec2(13.,7.1));
        float dye=max(mask,max(bridge,canthus));
        float slope=abs(x-61.);
        float rightEdge=spot(vec2(x-78.,y+8.+.62*(x-78.)),vec2(12.,3.));
        dye=max(dye,rightEdge);
        ao*=1.-.26*spot(vec2(x-63.,y-22.+slope*.23),vec2(34.,12.));
        c=mix(c,vec3(.068,.047,.135),min(1.,dye+.87*smile+.93*chin));
        ao-=.25*ring*smoothstep(6.,18.,o.y)+.27*spot(p-vec2(0.,130.),vec2(48.,5.));
        ao*=1.-.46*spot(p-vec2(0.,-67.-.79*x),vec2(102.,19.));
        ao*=1.-.39*smoothstep(71.,96.,x);
        rough=.059;
        shine=gloss(n,31.)*.062;
      }else if(m<1.5){
        // Curved lip and wet socket rims.
        rough=.11;shine=gloss(n,75.)*.13;
        c*=.87+.23*rnd(P.xy*1.8)+.12*rnd(vec2(P.x*.97,P.y*.084));
        c*=.56+.44*smoothstep(.1,.8,abs(n.z));
      }else if(m<3.5){
        c*=vec3(.65,.41,.28)+vec3(.27,.42,.55)*smoothstep(.11,.79,uv.y);
        c*=.83+.31*max(0.,n.z)+rnd(P.xy)*.09;
        c+=vec3(.13,.10,.067)*smoothstep(.61,1.,uv.y);
        rough=.11;shine=.17*gloss(n,48.);
      }else if(m<4.5){
        // The barbs and flyaways have a moving, anisotropic reflection.
        float u=uv.x,v=uv.y;
        float k=u*66.+uv.w*63.+.49*sin(8.*v+u*12.);
        float thread=.29*rnd(vec2(k*2.4,v*2.))+.28*rnd(vec2(k*.73,v*4.))+.10*cos(6.28*k);
        float glint=pow(.5+.5*cos(11.1*v+1.41*n.x+1.19*n.y+uv.w*3.6),7.);
        c*=.92+thread*1.4;
        c+=vec3(.15,.17,.32)*(.65+thread)*glint;
        c*=.48+.52*smoothstep(0.,.32,v);
        rough=.046;
        shine=(.34+thread)*gloss(n,28.);
        edge*=.36;
      }else if(m<5.5){
        metal=1.;
        vec3 k=reflect(vec3(0.,0.,-1.),n);
        c*=.27+.7*smoothstep(-.1,.25,k.y)+1.05*spot(k.xy-vec2(.36,-.36),vec2(.52,.135))
           +1.3*smoothstep(.39,.63,-k.y);
        shine=gloss(n,11.)*.4+gloss(n,150.);
        rough=.32;
      }else if(m<6.5){
        c*=.96+.088*rnd(P.xy*1.71)+.077*rnd(P.xy*.14);
        c*=1.-.31*spot(P.xy-vec2(0.,169.),vec2(89.,38.));
        c*=1.-.68*spot(P.xy-vec2(0.,129.),vec2(113.,78.));
      }else{
        rough=.014;edge*=.32;
        if(P.y>75. && P.y<124. && abs(P.x)<54.){
          c*=.56+.4*smoothstep(0.,38.,abs(P.x));
          c+=vec3(.27,.034,.028)*spot(P.xy-vec2(3.,106.),vec2(31.,5.5));
        }
      }
      float d=dot(n,lamp),diffuse=clamp((d+.34)/1.34,0.,1.);
      vec3 lit=vec3(.242,.262,.441)+diffuse*vec3(.94,.917,.819);
      lit+=max(0.,dot(n,vec3(.67,.52,.34)))*vec3(.18,.123,.16);
      lit+=pow(max(0.,dot(n,vec3(.80,-.47,-.36))),2.)*vec3(.65,.45,.44);
      vec3 rim=mix(vec3(.41,.48,.78),vec3(1.,.60,.32),smoothstep(-.7,.68,n.x));
      vec3 outColor=c*ao*mix(lit,vec3(1.),metal)+rim*edge*.56+
        vec3(.8,.83,1.)*(rough*gloss(n,9.)+shine);
      gl_FragColor=vec4(outColor,1.);
    }`;
  const norm=a=>{const k=hypot(...a)||1;return a.map(v=>v/k);};
  const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
  function model(emit){
    let data=[],idx=[],part=0,state=45213;
    const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    const skin=0xadb6de,shade=0x737fac,blue=0x242552,ink=0x0b091a,
      raven=0x101027,steel=0x9aa4d6,fold=0x444975,gold=0xebb462,silver=0xe2daca;
    function flush(){
      emit(new Float32Array(data),new Uint16Array(idx));data=[];idx=[];
    }
    // Wrap each section with a duplicate UV seam. Positions and normals on
    // that seam are shared, even on WebGL 1 phones with 16-bit indices.
    function surface(rows,sides,c,mat,fn,weight=0){
      if(data.length/14+(rows+1)*(sides+1)>64000)flush();
      const start=data.length/14,pts=[],stride=sides+1;
      const r=(c>>16)/255,g=(c>>8&255)/255,b=(c&255)/255;
      for(let j=0;j<=rows;j++)for(let i=0;i<sides;i++)pts.push(fn(T*i/sides,j/rows));
      for(let j=0;j<=rows;j++)for(let i=0;i<=sides;i++){
        const col=i%sides,k=j*sides+col,p=pts[k],prev=pts[j*sides+(i+sides-1)%sides];
        const dx=sub(pts[j*sides+(i+1)%sides],prev);
        const dy=sub(pts[min(j+1,rows)*sides+col],pts[max(0,j-1)*sides+col]);
        const radial=sub(p,pts[j*sides+(col+(sides>>1))%sides]);
        const n=norm(cross(dx,dy));
        const sign=n[0]*radial[0]+n[1]*radial[1]+n[2]*radial[2]<0?-1:1;
        data.push(p[0],p[1],p[2],sign*n[0],sign*n[1],sign*n[2],r,g,b,mat,i/sides,j/rows,part,weight);
        if(j===rows||i===sides)continue;
        const a=start+j*stride+i;
        idx.push(a,a+1,a+stride,a+1,a+stride+1,a+stride);
      }
    }
    function ball(x,y,z,w,h,d,c,mat=6,angle=0,res=16,weight=0){
      surface(round(res*.65),res,c,mat,(a,v)=>{
        const f=sin(.001+(PI-.002)*v),X=w*cos(a)*f,Y=-h*cos(PI*v);
        return [x+X*cos(angle)-Y*sin(angle),y+X*sin(angle)+Y*cos(angle),z+d*sin(a)*f];
      },weight);
    }
    function sweep(path,c,mat=6,depth=1,steps=12,sides=10,weight=0){
      const at=t=>{
        const h=1-t;
        return path[0].map((p,i)=>p*h*h*h+3*h*t*(path[1][i]*h+path[2][i]*t)+path[3][i]*t*t*t);
      };
      let last=-1,p,U,V;
      surface(steps,sides,c,mat,(a,t)=>{
        if(t!==last){
          p=at(t);last=t;
          const dir=norm(sub(at(t+.001),at(t-.001)));
          U=norm(cross(dir,[0,0,1]));V=cross(dir,U);
        }
        return [0,1,2].map(i=>p[i]+p[3]*(U[i]*cos(a)+depth*V[i]*sin(a)));
      },weight);
    }
    // Cross sections through the cheekbones, flat upper jaw and pointed chin.
    const skull=[[-145,3,5],[-127,69,57],[-94,97,80],[-60,101,85],[-25,97,86],
      [0,96,84],[30,93,87],[49,87,90],[69,77,96],[90,69,95],
      [112,63,92],[126,56,94],[143,50,89],[158,39,84],[168,21,74],[173,1,60]];
    function profile(y,i){
      let j=1;while(j<skull.length-1&&skull[j][0]<y)j++;
      const a=skull[j-1],b=skull[j],d=skull[max(0,j-2)],e=skull[min(skull.length-1,j+1)];
      const h=b[0]-a[0],v=(y-a[0])/h;
      return a[i]+(b[i]-a[i])*ease(v)+h*v*(1-v)*
        ((1-v)*(b[i]-d[i])/(b[0]-d[0])-v*(e[i]-a[i])/(e[0]-a[0]));
    }
    part=1;
    surface(134,168,skin,0,(a,u)=>{
      const y=-145+318*u,w=profile(y,1),x=w*sin(a),f=cos(a);
      let z=profile(y,2)*max(0,f)**.55;
      if(f<0)return [x,y,93*f];
      const X=abs(x),h=(cx,cy,s,t)=>exp(-(((X-cx)/s)**2+((y-cy)/t)**2));
      // Relief merges into the skin rather than sitting on a second shell.
      const brow=-22-.22*(X-33),line=68-.82*(X-62);
      z+=14*h(48,brow,44,13)-20*h(56,1,31,27)+10*h(65,29,20,12)
         +13*h(10,22,11,17)+4*h(0,-6,9,26)-6*h(0,23,6,10)
         -9*h(61,51,11,19)+5*h(31,54,16,13)+6*h(7,64,21,13)
         -8*h(62,line,18,5)+5*h(0,145,28,13)-4*h(0,132,35,5)
         -27*h(0,95,60,16)-7*h(39,96,18,17);
      z-=4.8*h(12,32,5.5,11)+2.5*h(18,-17,4,11);
      return [x,y,z];
    });
    for(const s of [-1,1]){
      ball(104*s,6,5,17,27,12,shade,6,.44*s,26);
      ball(105*s,6,13,11,20,6,blue,7,.41*s);
      sweep([[95*s,16,20,5],[104*s,-14,19,4],[124*s,-17,11,4],[109*s,14,23,.48]],steel);
      ball(111*s,21,16,6,7,5,s>0?silver:steel,5);
      // Orbital lining with a folded lower lid and vein-like outer corners.
      ball(56*s,1,70,31,29,15,ink,7,-s*.17,38);
      for(let k=0;k<3;k++){
        sweep([[s*31,13+k*3,83,.16],[s*44,32+k*4,88,2-k*.45],
          [s*72,34+k*2,75,2.6-k*.55],[s*84,9+k*4,61,.08]],k===0?ink:0x646190,7,.62,22);
      }
      sweep([[5*s,4,90,.8],[22*s,1,95,5],[26*s,-7,87,4],[38*s,-10,86,.4]],ink,7,.6);
      part=2;
      ball(56*s,1,82,21.7,21.7,19,0xffca5b,2,0,54);
      part=1;
      // Narrow louvered nasal cavities.
      sweep([[s*6,23,99,.4],[s*12,23,102,3.2],[s*12,33,100,4.9],[s*18,39,97,.49]],ink,7,.79,17);
      sweep([[s*15,20,98,.1],[s*17,25,96,2],[s*20,39,97,2.1],[s*23,42,95,.1]],0x7b80ad,6);
    }
    part=3;
    const top=x=>78.4-1.6*(x/52)**2,base=x=>112-6.5*(x/52)**4,z=x=>100-19*(x/55)**2;
    // Interior, gums, then individual enamel crowns rooted along both arches.
    surface(62,28,0x381321,7,(a,q)=>{
      const x=(q-.5)*111,f=.055+.945*(1-(2*q-1)**8)**.46;
      return [x,(top(x)+base(x))*.5+f*20*cos(a),z(x)-13+f*9*sin(a)];
    },.46);
    for(const row of [0,1]){
      const line=row?base:top,dir=row?-1:1;
      surface(54,18,0x9e3837,7,(a,t)=>{
        const x=(t-.5)*99;
        return [x,line(x)+dir*1.65+4.6*cos(a),z(x)-4+5*sin(a)];
      },row);
      const count=row?12:11;
      for(let i=0;i<count;i++){
        const x=(i-(count-1)*.5)*(91/count),height=(row?9:11)+rand()*4.7+3*+(abs(x)>25&&abs(x)<35);
        const skew=rand()*4.6-2.3;
        surface(12,12,i%3===0?0xe6b779:0xe5c68d,3,(a,t)=>{
          const w=(.062+.95*(1-t**1.32))*(.77+.23*ease(t/.21));
          const dx=(4+1.1*(1-row))*cos(a)*w;
          return [x+dx+t*skew,line(x)+dir*(height*t-.1),z(x+dx)-4+w*3.8*sin(a)+1.65*t];
        },row);
      }
      surface(88,24,row?0x302e61:0x25213f,1,(a,t)=>{
        const q=t*2-1,x=q*55,f=.081+.919*(1-q**8)**.6;
        return [x,line(x)-dir*(row?4:3.9)+(row?7.9:6)*f*cos(a)-(row?16.:0.)*abs(q)**11,z(x)+7*f*sin(a)];
      },row);
      if(!row)for(const s of [-1,1]){
        sweep([[41*s,77,90,5],[60*s,75,83,6.2],[79*s,55,65,6],[88*s,35,47,.1]],0x161229,7,.75,16,10,0);
        sweep([[41*s,115,87,6.1],[54*s,108,82,7.2],[52*s,87,82,7],[56*s,68,82,4]],0x231e43,1,.77,16,10,.4);
      }
    }
    // Centre peak and swept layers. A broad lock carries the shadow,
    // finer neighbouring strands break its edge and catch the backlight.
    function quill(path,index,fly){
      const palette=[0x191832,0x202044,0x0e0f26,0x161a32,0x242549];
      sweep(path,palette[index%5],4,.58,part===0?10:14,8,rand());
      for(let k=0;k<fly;k++){
        const side=k%2?-1:1,drift=rand()*10+4;
        const strand=path.map(([x,y,z,r],j)=>[x+side*(drift*j*.61+(k%3===1?.41:.89)*r),y-j*rand()*8,
          z+.39*r+rand()*5,[.11,.22+rand()*1.29,.17+rand()*.69,.04][j]]);
        sweep(strand,k%4?0x343659:0x515477,4,.65,12,4,rand());
      }
    }
    part=5;
    ball(0,-102,-31,101,107,87,ink,7,0,30);
    for(const s of [-1,1]){
      for(let j=0;j<22;j++){
        const a=(j+.27)/22,k=(j%2?1:-1)*rand();
        const x=s*(a*92+1),y=-52-55*sin(PI*a)+29*a**4+6*k,z=96-a*a*42-7*sin(PI*a);
        const length=118+rand()*180+40*(1-a);
        quill([[x,y,z,.29],[x*.94+s*8,y-29,z+17,14+7*rand()],
          [x*1.35-21+28*k,y-length*.67,z+rand()*51-71,14+13*rand()],
          [x*1.58+68*k-68,y-length,z-50-57*rand(),.08]],j,3);
      }
      for(let j=0;j<17;j++){
        const f=j/16;
        quill([[s*(89+rand()*7),-7-f*69,30+10*f,.63],
          [s*101,-19-83*f,29,13],[s*(114+63*rand()),-71-f*98,8,21],
          [s*(148+80*rand())-16,-91-f*126+rand()*49,-71,.05]],j,2);
      }
    }
    // The dark root follows the centre peak under the finer, loose strands.
    part=1;
    surface(8,90,0x121123,7,(a,v)=>{
      const x=96*sin(a),f=abs(x)/96;
      const y=-60-57*sin(PI*f)+25*f**4;
      return [x,y-112*v,(90-46*v)*Math.sign(cos(a))*abs(cos(a))**.45];
    });
    // A second, irregular fringe sweeps over the roots. Individual hairs
    // follow their lock on the gust, but not on its exact phase.
    part=5;
    for(const s of [-1,1]){
      for(let i=0;i<29;i++){
        const f=(i+rand()*.85)/29,x=s*(91*f+1.2);
        const y=-47-56*sin(PI*f)+21*f**4+6*rand();
        const z=96-36*f*f;
        const d=rand()*58-40;
        const lock=[[x,y,z,.14],[x+s*8,y-29,z+27,5.3+rand()*6],
          [x*1.29+d*.8,y-61-rand()*53,z+41,6+rand()*7],[x*1.52+d*1.46,y-128-85*rand(),z-20,.04]];
        sweep(lock,i%4?0x15152d:0x23223a,4,.51,16,8,rand());
        for(let j=0;j<2;j++){
          const a=rand()*11-5;
          sweep(lock.map(([x,y,z,w],k)=>[x+a*(.46+k*.4),y+4,z+w*.39+1,[.03,.27+rand()*.35,.38,.01][k]]),
            j?0x424364:0x55567b,4,.78,11,4,rand());
        }
      }
    }
    part=0;
    // Tendons, raised collar, mantle and the silver staples at the seam.
    surface(60,72,0x8f94cb,6,(a,v)=>{
      const y=8+630*v,splay=ease((y-68)/162),r=76+splay*135-104*ease((y-205)/68);
      const x=r*sin(a),X=abs(x);
      let z=(53+71*splay-43*ease((y-211)/57))*cos(a)-6;
      if(cos(a)>0){
        const g=(u,b,w,h)=>exp(-(((X-u)/w)**2+((y-b)/h)**2));
        z+=25*g(78-.34*(y-88),156,12,74)+13*g(18,177,16,35)+13*g(128,143,27,33)-12*g(0,225,28,19)
          +16*g(98,311,91,48)-16*g(0,305,11,61)-17*g(99,363-.0014*X*X,73,13);
        for(let j=0;j<4;j++)z+=11*g(36,393+j*52,34,19);
      }
      return [x,y,z];
    });
    surface(58,76,0x363960,6,(a,v)=>{
      const y=125+123*abs(cos(a))+v*420,k=ease((y-259)/196),f=cos(a),w=205+18*sin(PI*v*3)-60*k;
      const x=w*sin(a),X=abs(x);
      let z=(125-9*k)*f;
      if(f>0){
        const g=(u,b,w,h)=>exp(-(((X-u)/w)**2+((y-b)/h)**2));
        z+=30*g(109,296,82,73)-14*g(0,298,12,58)-24*g(101,370-.0019*X*X,92,14);
        for(let j=0;j<4;j++)z+=13*g(37,395+j*52,30,19);
      }
      return [x,y,z];
    });
    for(const s of [-1,1]){
      ball(188*s,261,-24,92,105,85,blue,6,0,30);
      sweep([[202*s,203,-11,64],[249*s,298,-12,100],[247*s,403,0,68],[204*s,544,31,51]],raven,6,1,28,24);
      for(let j=0;j<31;j++){
        const f=j/30,reach=282+rand()*185;
        quill([[79*s,97+f*140,-18,11],[144*s,94+f*117,23,49],
          [248*s,13+f*193,33,36],[reach*s,-89+f*439+rand()*110,-38+f*52,.5]],j,1);
      }
      for(let j=0;j<14;j++){
        const f=j/13;
        quill([[164*s,146+f*128,35,6],[232*s,103+f*175,80,38],
          [273*s,123+f*147,114,48],[(312+120*rand())*s,136+f*321,19,.2]],j,2);
      }
      for(let i=0;i<10;i++){
        const a=.08+i*.156,x=sin(a)*198*s,y=132+119*cos(a)+3*sin(i*2.1),z=cos(a)*131+7;
        ball(x,y,z-5,9,6,6,ink,7);
        sweep([[x-8*s,y-10,z-14,3],[x-12*s,y-18,z+18,6],[x+s*9,y+17,z+24,6],[x+9*s,y+13,z-14,3]],silver,5,1,15);
      }
    }
    // Shadow featherlets overlap the lower armhole of the mantle.
    for(const s of [-1,1]){
      for(let i=0;i<21;i++){
        const a=i*.07,x=198*sin(a)*s,y=132+119*cos(a),z=121*cos(a)+5;
        sweep([[x,y+3,z,1],[x-3*s,y+31,z+9,23],[x+35*s,y+57,z+15,21],
          [x+49*s,y+65+rand()*60,z-19,.2]],i%3?0x1a1b36:0x252442,4,.52,12,8,rand());
      }
    }
    // Linked chain and double-lobed pendant. Suspended from the right ear.
    part=6;
    ball(114,21,23,5,6,5,silver,5);
    for(let j=0;j<5;j++){
      surface(18,8,silver,5,(a,u)=>{
        const b=u*T,f=3.25+1.4*cos(a);
        return [115+(j%2?.42:1)*f*sin(b),29+j*11+(7.4+1.6*cos(a))*cos(b),
          24+j*2+1.4*sin(a)+(j%2?f:1)*sin(b)];
      });
    }
    surface(20,40,silver,5,(a,u)=>{
      const h=sin(PI*u)*.999+.001;
      return [115+13*sin(a)**3*h,87-h*(10*cos(a)-4.4*cos(2*a)-2*cos(3*a)-cos(4*a)),36-6*cos(PI*u)];
    });
    const ribbon=(path,c)=>sweep(path,c,6);

    // A blue-grey glove viewed from the thumb side. The four fingertips
    // turn back into the palm at slightly different heights.
    part=8;
    ribbon([[0,5,0,4.8],[-1,13,0,7],[2,28,-5,10],[10,45,-12,11]],raven);
    part=7;
    for(const [y,r,c] of [[10,6.9,gold],[9,7.1,fold],[7.4,6.7,steel],[6.5,6.5,gold]]){
      ball(0,y,0,r,1.4,r,c,5);
    }
    ball(0,0,0,6.1,8,4.9,shade);
    for(let i=0;i<4;i++){
      const y=-5.7+i*3,r=1.7-i*.09,x=-4.6+i*.39;
      ribbon([[x,y,-2,r],[x-4,y-.5,5,r*1.22],[x+1,y-1,8,r],[1+i*.34,y-.6,5,r*.76]],i%2?steel:skin);
      ball(1+i*.34,y-.6,5,r*.76,r*.78,r*.84,steel);
    }
    ribbon([[4,4,0,2.9],[7,-2,4,3.5],[3,-8.8,8,2.2],[-.4,-5.5,8.6,1.74]],skin);
    ball(-.4,-5.5,8.6,1.73,1.74,1.74,skin);
    flush();
  }
  function build(){
    const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl',{alpha:true,antialias:true});
    if(!gl)return null;
    const program=gl.createProgram();
    for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))return null;
      gl.attachShader(program,s);gl.deleteShader(s);
    }
    gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
    gl.useProgram(program);
    const batches=[];
    model((data,idx)=>{
      const buffer=(target,array)=>{
        const b=gl.createBuffer();
        gl.bindBuffer(target,b);gl.bufferData(target,array,gl.STATIC_DRAW);return b;
      };
      batches.push([buffer(gl.ARRAY_BUFFER,data),buffer(gl.ELEMENT_ARRAY_BUFFER,idx),idx.length]);
    });
    const grain=new Uint8Array(256*256*4);
    let seed=4219;
    for(let i=0;i<grain.length;i++)grain[i]=(seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>24;
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,grain);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    const fields=['p','n','pigment','info'].map((key,i)=>{
      const loc=gl.getAttribLocation(program,key);gl.enableVertexAttribArray(loc);
      return [loc,i<2?3:4,[0,3,6,10][i]];
    });
    const loc=k=>gl.getUniformLocation(program,k),camera=loc('camera'),time=loc('t'),
      pose=loc('pose'),gaze=loc('gaze'),acting=loc('acting'),gesture=loc('gesture');
    gl.enable(gl.DEPTH_TEST);
    canvas.addEventListener('webglcontextlost',()=>{paint=null;});
    return (c,w,h,t,shot,reaction)=>{
      const q=min(2,sqrt(1100000/(w*h)));
      if(canvas.width!==round(w*q)||canvas.height!==round(h*q)){
        canvas.width=round(w*q);canvas.height=round(h*q);
      }
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const name=shot==='name',last=shot==='reaction';
      const at=(a,b)=>ease((t-a)/(b-a)),bump=(a,b,k)=>at(a,a+k)*(1-at(b,b+k));
      const blink=a=>at(a,a+.079)*(1-at(a+.084,a+.189));
      const breath=reaction?.breath??-5,speech=reaction?.speech??-5;
      const inhale=ease((breath+.29)/.38),out=ease((breath-.062)/.88);
      const settle=ease((speech+.38)/.57);
      const look=at(1.34,2.25),lift=bump(.42,1.48,.4),flick=bump(.69,.85,.16)+.82*bump(1.09,1.23,.16);
      const push=last?at(0,2.06):0;
      const unit=name?min(w/615,h/688):last?min(w/294,h/507)*(1+.096*push):min(w/466,h/648);
      gl.uniform4f(camera,name?.168:-.026,name?.207:last?.244:.319,2*unit/w,2*unit/h);
      gl.uniform1f(time,t+(name?0:last?8:5));
      // Pupils find the next listener before the neck follows. Shoulders
      // drop on the exhale. Hold the last stare after delivering the line.
      const scan=at(.31,.63),back=at(.96,1.18),turn=at(.42,.93),returning=at(1.06,1.49);
      const yaw=last?-.143+.282*turn-.136*returning-.053*out+.072*settle:name?-.47+.35*look:-.106+.22*at(.21,1.12);
      const pitch=last?.021-.1*inhale+.285*out-.15*settle:name?.079+.13*lift-.17*look:.045-.1*at(.1,.56);
      const roll=last?-.062+.103*turn-.043*returning+.045*out:name?.036-.11*look:.035;
      gl.uniform4f(pose,yaw,pitch,roll,-6*inhale+13*out-4*settle);
      const gazeX=last?-.265+.565*scan-.283*back-.083*out+.09*settle:name?-.12+.32*at(1.32,1.56):-.17+.31*at(.11,.32);
      const gazeY=last?.008+.062*scan-.213*inhale+.426*out-.245*settle:name?.15-.16*look:.077;
      gl.uniform4f(gaze,gazeX,gazeY,.374+.028*scan+.018*inhale,last?4*out:0);
      const syllable=(v,span)=>exp(-(((v-span)/.089)**2));
      const say=last?syllable(speech,.12)*.58+syllable(speech,.31)+syllable(speech,.54)*.53+
        syllable(speech,.77)*.37+syllable(speech,1.02)+syllable(speech,1.24)*.71:
        name?bump(.15,.34,.17)+bump(.53,.66,.15)+bump(.86,1,.16):bump(.08,.23,.14)+bump(.36,.43,.14)+bump(.59,.76,.15);
      const eyelid=last?bump(1.53,1.97,.164):name?blink(1.82):blink(.97);
      const slack=last?6*inhale-11*out:0;
      gl.uniform4f(acting,max(eyelid,blink(5.34)),say*9.6+slack,
        last?3+5*turn-8*out:3*look,last?6-12*returning+6*out:4*look);
      // Keep the two quick wrist beats low and just clear of the centered
      // caption as the frame widens. The cuff follows the same arc.
      const handX=name?-5-10*sat(w/h-1):.5;
      gl.uniform4f(gesture,handX+2*lift-1.85*flick,name?9-7*lift-4.8*flick+68*at(2.53,3.77):68,
        -.26-(name?.21:.15)*flick+.18*lift,last?4*out:0);
      for(const [vertices,faces,count] of batches){
        gl.bindBuffer(gl.ARRAY_BUFFER,vertices);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,faces);
        for(const [index,length,offset] of fields)gl.vertexAttribPointer(index,length,gl.FLOAT,false,56,offset*4);
        gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
      }
      c.imageSmoothingEnabled=true;
      c.drawImage(canvas,0,0,w,h);
    };
  }
  let paint,warming=false;
  // Construct the mesh between lines, never during the timed reaction.
  function prepare(){
    if(warming||paint!==undefined)return;
    warming=true;
    const warm=()=>{if(paint===undefined)paint=build();warming=false;};
    if(window.requestIdleCallback)window.requestIdleCallback(warm,{timeout:1200});
    else setTimeout(warm,48);
  }
  function draw(c,w,h,{t=0,shot='name',reaction=null,still=false}={}){
    if(still){t=2.2;reaction=null;}
    if(paint===undefined)paint=build();
    if(paint)paint(c,w,h,t,shot,reaction);
    else{
      // Use the matching gold-eyed field portrait on a lost context.
      const scale=min(w,h)/(shot==='reaction'?45:shot==='pun'?68:90);
      FarmSixArt.draw(c,'cloud',w*.5,h*.39+61*scale,t,{scale,glimpse:true,reveal:1});
    }
  }
  return {draw,prepare};
})();
